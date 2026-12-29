-- 昭和遊技場 · 每日番付排行榜
-- 使用方式：先跑過 ladder.sql、account.sql，再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
-- 想讓玩家點榜上的名字看到對方名札，再把 plate.sql 重跑一次（不跑也不會壞，只是看不到花紋和頭銜）。
--
-- 設計：
--   * 比「賺到帳單的幾倍」，不比總額：每個人的帳單照自己的進度算，新手和全破的人才能放在同一張榜。
--     pct 存百分比整數，×1.35 就是 135。
--   * 一個帳號一天一筆最高；隔天自動是新的榜，超過 60 天的順手清掉。
--   * 日期用玩家手機的日期（遊戲換台也是看它），所以只收「現在地球上某處正是那一天」的日期，零點過後多給 30 分鐘。
--   * 帳號刪除時跟著 auth.users 一起刪，不用重跑 delete.sql。
--   * 表開 RLS 且不給 policy，只能透過下面的函式讀寫。
--   * 分數由手機回報，這裡只能擋離譜的數字（最多 100 倍、至少打 10 秒、10 秒限流），擋不住改過的用戶端。

create table if not exists public.daily_scores (
  day        date not null,
  auth_uid   uuid not null references auth.users(id) on delete cascade,
  name       text not null default '無名氏',
  pct        int  not null default 0,
  runs       int  not null default 0,
  best_at    timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (day, auth_uid)
);
alter table public.daily_scores enable row level security;
create index if not exists daily_scores_rank_idx on public.daily_scores (day, pct desc, best_at asc);
create index if not exists daily_scores_uid_idx on public.daily_scores (auth_uid);

create or replace function public.daily_submit(p_name text, p_day date, p_pct int, p_secs int)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid  uuid := auth.uid();
  v_utc  timestamp := now() at time zone 'UTC';
  v_name text;
  r      public.daily_scores;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_day is null or p_day < (v_utc - interval '12 hours 30 minutes')::date
     or p_day > (v_utc + interval '14 hours')::date then raise exception 'bad day'; end if;
  if p_pct is null or p_pct < 1 or p_pct > 10000 then raise exception 'bad score'; end if;
  if p_secs is null or p_secs < 10 then raise exception 'too fast'; end if;

  -- 有排位名札就用排位的名字，否則用傳進來的
  select name into v_name from public.vs_players where auth_uid = v_uid;
  if v_name is null then v_name := public.vs_clean_name(p_name); end if;

  select * into r from public.daily_scores where day = p_day and auth_uid = v_uid for update;
  if found then
    if r.updated_at > now() - interval '10 seconds' then raise exception 'too often'; end if;
    update public.daily_scores
       set name = v_name, runs = runs + 1, updated_at = now(),
           best_at = case when p_pct > pct then now() else best_at end,
           pct = greatest(pct, p_pct)
     where day = p_day and auth_uid = v_uid
    returning * into r;
  else
    delete from public.daily_scores where day < p_day - 60;
    insert into public.daily_scores (day, auth_uid, name, pct, runs)
    values (p_day, v_uid, v_name, p_pct, 1)
    returning * into r;
  end if;
  return json_build_object('pct', r.pct,
    'rank', (select count(*) + 1 from public.daily_scores q where q.day = r.day and (q.pct > r.pct or (q.pct = r.pct and q.best_at < r.best_at))),
    'total', (select count(*) from public.daily_scores where day = r.day));
end $$;

create or replace function public.daily_board(p_day date, p_limit int default 50)
returns table (name text, pct int)
language sql stable security definer set search_path = public as $$
  select s.name, s.pct from public.daily_scores s
  where s.day = p_day
  order by s.pct desc, s.best_at asc
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;

create or replace function public.daily_me(p_day date)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('day', r.day, 'name', r.name, 'pct', r.pct,
    'rank', (select count(*) + 1 from public.daily_scores q where q.day = r.day and (q.pct > r.pct or (q.pct = r.pct and q.best_at < r.best_at))),
    'total', (select count(*) from public.daily_scores where day = r.day))
  from public.daily_scores r where r.day = p_day and r.auth_uid = auth.uid();
$$;

revoke execute on function public.daily_submit(text, date, int, int) from public, anon;
revoke execute on function public.daily_me(date) from public, anon;
grant execute on function public.daily_submit(text, date, int, int) to authenticated;
grant execute on function public.daily_board(date, int) to anon, authenticated;
grant execute on function public.daily_me(date) to authenticated;
