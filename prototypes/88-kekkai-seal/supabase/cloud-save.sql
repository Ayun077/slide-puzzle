-- 百鬼注連 · 雲端存檔（綁定 Google 帳號）
-- 使用方式：Supabase 後台（跟昭和遊技場同一個專案）→ SQL Editor → New query → 貼上全部 → Run。可重複執行。
--
-- 做了什麼：
--   * kekkai_saves：每個登入帳號一份存檔（整包 localStorage 快照，jsonb）。
--     不開任何 RLS policy，玩家只能透過下面三個函式讀寫「自己的」那一份。
--   * rev：每次上傳 +1。上傳時要帶「上次看到的 rev」，對不上（別支手機先傳了）就回 conflict，讓遊戲請玩家選要留哪一份。
--   * kekkai_delete_account()：Google Play 規定遊戲內要能刪帳號與資料。
--     先刪這款遊戲的存檔；同一個登入帳號在昭和遊技場沒有資料的話，連登入帳號（auth.users）一起刪。
--     昭和遊技場那邊還有資料就只刪存檔，不刪帳號，免得把另一款遊戲的排位、御用金一起刪掉。
-- 注意：昭和遊技場的 sp_delete_account() 會刪 auth.users，這張表會跟著刪（on delete cascade）。

create table if not exists public.kekkai_saves (
  uid uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  summary jsonb not null default '{}'::jsonb,
  rev integer not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.kekkai_saves enable row level security;
revoke all on public.kekkai_saves from anon, authenticated;

create or replace function public.kekkai_save_get()
returns json language plpgsql stable security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  r public.kekkai_saves;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  select * into r from public.kekkai_saves where uid = v_uid;
  if not found then return null; end if;
  return json_build_object('rev', r.rev, 'data', r.data, 'summary', r.summary, 'updated_at', r.updated_at);
end $$;

create or replace function public.kekkai_save_put(p_data jsonb, p_summary jsonb, p_base_rev integer)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  r public.kekkai_saves;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'bad data'; end if;
  if octet_length(p_data::text) > 500000 then raise exception 'save too large'; end if;

  select * into r from public.kekkai_saves where uid = v_uid for update;
  if not found then
    insert into public.kekkai_saves (uid, data, summary)
    values (v_uid, p_data, coalesce(p_summary, '{}'::jsonb))
    on conflict (uid) do nothing
    returning * into r;
    if not found then
      -- 同時有另一支手機剛建立：當作衝突，讓遊戲重新比對
      return json_build_object('conflict', true);
    end if;
  else
    if p_base_rev is distinct from r.rev then
      return json_build_object('conflict', true, 'rev', r.rev);
    end if;
    update public.kekkai_saves
       set data = p_data, summary = coalesce(p_summary, '{}'::jsonb), rev = r.rev + 1, updated_at = now()
     where uid = v_uid
     returning * into r;
  end if;
  return json_build_object('ok', true, 'rev', r.rev, 'updated_at', r.updated_at);
end $$;

create or replace function public.kekkai_delete_account()
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_other boolean := false;
begin
  if v_uid is null then raise exception 'not signed in'; end if;

  delete from public.kekkai_saves where uid = v_uid;

  -- 昭和遊技場的表（沒跑過那邊 SQL 的伺服器沒有這些表）
  if to_regclass('public.vs_players') is not null then
    execute 'select exists (select 1 from public.vs_players where auth_uid = $1)' into v_other using v_uid;
  end if;
  if not v_other and to_regclass('public.sp_wallets') is not null then
    execute 'select exists (select 1 from public.sp_wallets where uid = $1)' into v_other using v_uid;
  end if;
  if not v_other and to_regclass('public.endless_scores') is not null then
    execute 'select exists (select 1 from public.endless_scores where auth_uid = $1)' into v_other using v_uid;
  end if;

  if not v_other then
    delete from auth.users where id = v_uid;
  end if;
  return json_build_object('ok', true, 'account_deleted', not v_other);
end $$;

revoke execute on function public.kekkai_save_get() from public, anon;
revoke execute on function public.kekkai_save_put(jsonb, jsonb, integer) from public, anon;
revoke execute on function public.kekkai_delete_account() from public, anon;
grant execute on function public.kekkai_save_get() to authenticated;
grant execute on function public.kekkai_save_put(jsonb, jsonb, integer) to authenticated;
grant execute on function public.kekkai_delete_account() to authenticated;
