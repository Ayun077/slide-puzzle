-- 昭和遊技場 · 帳號（匿名登入）與排位綁定
-- 使用方式：先跑過 ladder.sql，再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
--
-- 做了什麼：
--   * vs_players 多一欄 auth_uid：排位資料綁到 Supabase 登入帳號（匿名或已綁 Google 都是同一個 uid）。
--   * 已綁帳號的排位資料只認登入身分，舊的密鑰失效（防止別人拿到舊存檔冒用）；還沒綁的照舊用密鑰。
--   * vs_claim：舊玩家把「ID＋密鑰」的排位資料搬到自己的帳號，只能搬一次。
--   * vs_register_auth：新玩家用登入帳號建立排位資料；同一個帳號重複呼叫會拿回同一筆。

alter table public.vs_players add column if not exists auth_uid uuid;
create unique index if not exists vs_players_auth_uid_idx on public.vs_players (auth_uid) where auth_uid is not null;

-- 驗證「這個請求是不是 p_id 本人」：綁了帳號就看登入身分，沒綁就看密鑰
create or replace function public.vs_check(p_id uuid, p_secret text)
returns boolean language sql stable security definer set search_path = public, extensions as $$
  select exists (
    select 1 from public.vs_players
    where id = p_id
      and case
            when auth_uid is not null then auth_uid = auth.uid()
            else secret_hash = encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex')
          end
  );
$$;

create or replace function public.vs_player_json(r public.vs_players)
returns json language sql immutable as $$
  select json_build_object('id', r.id, 'name', r.name, 'rating', r.rating, 'games', r.games, 'wins', r.wins);
$$;

create or replace function public.vs_register_auth(p_name text)
returns json language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_uid uuid := auth.uid();
  r public.vs_players;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  select * into r from public.vs_players where auth_uid = v_uid;
  if found then return public.vs_player_json(r); end if;
  insert into public.vs_players (name, secret_hash, auth_uid)
  values (public.vs_clean_name(p_name), encode(extensions.digest(encode(extensions.gen_random_bytes(24), 'hex'), 'sha256'), 'hex'), v_uid)
  returning * into r;
  return public.vs_player_json(r);
end $$;

create or replace function public.vs_claim(p_id uuid, p_secret text)
returns json language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_uid uuid := auth.uid();
  r public.vs_players;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  -- 這個帳號已經有排位資料（例如用 Google 登入找回的帳號）：以帳號上的為準
  select * into r from public.vs_players where auth_uid = v_uid;
  if found then return public.vs_player_json(r); end if;
  update public.vs_players
     set auth_uid = v_uid, updated_at = now()
   where id = p_id
     and auth_uid is null
     and secret_hash = encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex')
  returning * into r;
  if not found then raise exception 'cannot claim'; end if;
  return public.vs_player_json(r);
end $$;

revoke execute on function public.vs_check(uuid, text) from public, anon, authenticated;
revoke execute on function public.vs_player_json(public.vs_players) from public, anon, authenticated;
revoke execute on function public.vs_register_auth(text) from public, anon;
revoke execute on function public.vs_claim(uuid, text) from public, anon;
-- 匿名登入的使用者角色也是 authenticated
grant execute on function public.vs_register_auth(text) to authenticated;
grant execute on function public.vs_claim(uuid, text) to authenticated;
