-- 昭和遊技場 · 請大家看花火（草稿：開發者同意前不要貼到後台）
-- 使用方式：先跑過 ladder.sql、account.sql、wallet.sql，再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
--
-- 設計：
--   * 花火用金錠付，金錠只存在手機，所以伺服器看不到有沒有真的扣。改過的用戶端能白放，
--     擋法是每天的上限：一個帳號一天放 3 發、領 5 次，最多就是這麼多。御用金完全不碰。
--   * 打賞是固定人數的紅包，先到先領。人數 × 50 只有價錢的一半，小號互領也賺不到。
--   * 加成是全服共用的一個結束時間，接著放就往後延，最多到現在起 60 分鐘。
--   * 放和領都可以重送：斷線重試不會變成兩發，也不會多佔一個名額。
--   * 表開 RLS 且不給 policy，只能透過下面的函式讀寫。帳號刪除時跟著 auth.users 一起刪。

create table if not exists public.hanabi_shots (
  id         uuid primary key,
  auth_uid   uuid not null references auth.users(id) on delete cascade,
  name       text not null default '無名氏',
  kind       text not null,
  seats      int  not null,
  taken      int  not null default 0,
  at         timestamptz not null default now(),
  buff_until timestamptz not null
);
create table if not exists public.hanabi_takes (
  shot_id  uuid not null references public.hanabi_shots(id) on delete cascade,
  auth_uid uuid not null references auth.users(id) on delete cascade,
  at       timestamptz not null default now(),
  primary key (shot_id, auth_uid)
);
alter table public.hanabi_shots enable row level security;
alter table public.hanabi_takes enable row level security;
create index if not exists hanabi_shots_at_idx on public.hanabi_shots (at desc);
create index if not exists hanabi_shots_uid_idx on public.hanabi_shots (auth_uid, at);
create index if not exists hanabi_takes_uid_idx on public.hanabi_takes (auth_uid, at);

-- 放一發。p_id 由手機產生，重送同一個 id 不會變兩發
create or replace function public.hanabi_fire(p_id uuid, p_kind text, p_name text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); v_name text; v_seats int; v_mins int; v_until timestamptz; r public.hanabi_shots;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_id is null then raise exception 'bad id'; end if;
  case p_kind when 'kiku' then v_seats := 30; v_mins := 10;
              when 'senrin' then v_seats := 60; v_mins := 20;
              when 'shaku' then v_seats := 120; v_mins := 30;
              else raise exception 'bad kind'; end case;
  perform pg_advisory_xact_lock(hashtext('hanabi')); -- 一次處理一發，加成才接得起來、上限才算得準
  select * into r from public.hanabi_shots where id = p_id;
  if found then
    if r.auth_uid <> v_uid then raise exception 'bad id'; end if;
    return json_build_object('ok', true, 'until', r.buff_until);
  end if;
  if (select count(*) from public.hanabi_shots where auth_uid = v_uid and at >= public.sp_day_start()) >= 3 then raise exception 'daily limit'; end if;
  select name into v_name from public.vs_players where auth_uid = v_uid;
  if v_name is null then v_name := public.vs_clean_name(p_name); end if;
  select greatest(now(), coalesce(max(buff_until), now())) into v_until from public.hanabi_shots;
  v_until := least(v_until + make_interval(mins => v_mins), now() + interval '60 minutes');
  delete from public.hanabi_shots where at < now() - interval '30 days';
  insert into public.hanabi_shots (id, auth_uid, name, kind, seats, buff_until) values (p_id, v_uid, v_name, p_kind, v_seats, v_until);
  return json_build_object('ok', true, 'until', v_until);
end $$;

-- 現在的加成到幾點、十分鐘內放過哪幾發。回主頁時問一次，待在主頁每分鐘問一次
create or replace function public.hanabi_now()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('now', now(),
    'until', (select max(buff_until) from public.hanabi_shots where buff_until > now()),
    'shots', coalesce((select json_agg(json_build_object('id', s.id, 'name', s.name, 'kind', s.kind, 'at', s.at,
        'left', s.seats - s.taken, 'mine', s.auth_uid is not distinct from auth.uid(),
        'took', exists (select 1 from public.hanabi_takes t where t.shot_id = s.id and t.auth_uid = auth.uid())) order by s.at desc)
      from (select * from public.hanabi_shots where at > now() - interval '10 minutes' order by at desc limit 5) s), '[]'::json));
$$;

-- 領打賞。領過的重送照樣回 ok（again = true），手機用花火的 id 記自己加過沒有
create or replace function public.hanabi_take(p_id uuid)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); r public.hanabi_shots;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  perform pg_advisory_xact_lock(hashtext('hanabi:' || v_uid::text)); -- 同一人同時領兩發，每日上限才不會漏
  select * into r from public.hanabi_shots where id = p_id for update;
  if not found or r.at < now() - interval '10 minutes' then raise exception 'gone'; end if;
  if r.auth_uid = v_uid then raise exception 'own'; end if;
  if exists (select 1 from public.hanabi_takes where shot_id = p_id and auth_uid = v_uid) then return json_build_object('ok', true, 'again', true, 'gems', 50); end if;
  if r.taken >= r.seats then raise exception 'full'; end if;
  if (select count(*) from public.hanabi_takes where auth_uid = v_uid and at >= public.sp_day_start()) >= 5 then raise exception 'daily limit'; end if;
  insert into public.hanabi_takes (shot_id, auth_uid) values (p_id, v_uid);
  update public.hanabi_shots set taken = taken + 1 where id = p_id;
  return json_build_object('ok', true, 'again', false, 'gems', 50);
end $$;

revoke execute on function public.hanabi_fire(uuid, text, text) from public, anon;
revoke execute on function public.hanabi_take(uuid) from public, anon;
grant execute on function public.hanabi_fire(uuid, text, text) to authenticated;
grant execute on function public.hanabi_take(uuid) to authenticated;
grant execute on function public.hanabi_now() to anon, authenticated;
