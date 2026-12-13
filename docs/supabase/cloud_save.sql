-- 方塊露營：雲端存檔（綁定 Google 帳號，2026-12-13）
-- 在 Supabase「SQL Editor」貼上整份按 Run（要先跑過 schema.sql）。重複執行也不會出錯。
--
--   * bf_saves：每個帳號一份存檔。沒有任何 RLS 規則，玩家只能透過下面兩個函式讀寫「自己的」那一份。
--   * rev：每次上傳 +1。上傳要帶「上次看到的 rev」，對不上（別支手機先傳了）就回 conflict，由遊戲請玩家選要留哪一份。
--   * 只收綁定過 Google 的帳號；訪客身分換手機就找不回來，存了也沒用。
--   * 刪除：delete.sql 的 bf_delete_account() 會刪 auth.users，這張表跟著刪（on delete cascade），不用改。

create table if not exists public.bf_saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data text not null,
  rev integer not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.bf_saves enable row level security;
revoke all on public.bf_saves from anon, authenticated;

-- 讀自己的存檔；沒有存過回 {"found": false}
create or replace function public.bf_save_get()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  r public.bf_saves;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  select * into r from public.bf_saves where user_id = v_uid;
  if not found then return json_build_object('found', false); end if;
  return json_build_object('found', true, 'rev', r.rev, 'data', r.data);
end $$;

-- 上傳：p_base_rev 是上次看到的 rev（第一次上傳帶 0）
create or replace function public.bf_save_put(p_data text, p_base_rev integer)
returns json
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_rev integer;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'not linked'; end if;
  if p_data is null or octet_length(p_data) > 1000000 then raise exception 'bad save'; end if;

  if coalesce(p_base_rev, 0) = 0 then
    insert into public.bf_saves (user_id, data) values (v_uid, p_data)
    on conflict (user_id) do nothing
    returning rev into v_rev;
  else
    update public.bf_saves set data = p_data, rev = rev + 1, updated_at = now()
    where user_id = v_uid and rev = p_base_rev
    returning rev into v_rev;
  end if;
  if v_rev is null then return json_build_object('ok', false, 'conflict', true); end if;
  return json_build_object('ok', true, 'rev', v_rev);
end $$;

revoke execute on function public.bf_save_get() from public, anon;
revoke execute on function public.bf_save_put(text, integer) from public, anon;
grant execute on function public.bf_save_get() to authenticated;
grant execute on function public.bf_save_put(text, integer) to authenticated;
