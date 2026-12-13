-- 昭和遊技場 · 本週名台排行榜
-- 使用方式：先跑過 ladder.sql、account.sql，再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
-- 跑完後請把 delete.sql 也重跑一次（刪除帳號時才會一併刪掉名台成績）。
--
-- 設計：
--   * 一個帳號一週一筆最高總營收；舊的週次留著，名次頭銜隨時查得回來。
--   * 一週從台灣時間星期一零點開始，week 存那個星期一的日期，和手機算法相同。
--   * 只收這一週的成績；換週後 30 分鐘內還收上一週的（讓跨零點打完的那場算數），過了才算定案、發頭銜。
--   * 表開 RLS 且不給 policy，只能透過下面的函式讀寫。
--   * 分數由手機回報，這裡只能擋離譜的數字（金額上限、最短秒數、20 秒限流），擋不住改過的用戶端。
--   * 金額上限 2,000,000：sim/week-fit.bench.mjs 跑 420 組自動玩家，最強的一局是 $569,777，
--     最難那一週的第三段目標是 $277,500，留三倍以上的空間給真人。改盤面或彈珠數值後重跑模擬再對一次。

create table if not exists public.weekly_scores (
  week       date not null,
  auth_uid   uuid not null,
  name       text not null default '無名氏',
  cash       bigint not null default 0,
  runs       int  not null default 0,
  best_at    timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (week, auth_uid)
);
alter table public.weekly_scores enable row level security;
create index if not exists weekly_scores_rank_idx on public.weekly_scores (week, cash desc, best_at asc);
create index if not exists weekly_scores_uid_idx on public.weekly_scores (auth_uid);

create or replace function public.weekly_now()
returns date language sql stable set search_path = public as $$
  select date_trunc('week', now() at time zone 'Asia/Taipei')::date;
$$;

create or replace function public.weekly_submit(p_name text, p_week date, p_cash bigint, p_secs int)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid  uuid := auth.uid();
  v_now  date := public.weekly_now();
  v_name text;
  r      public.weekly_scores;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_week is null or not (p_week = v_now or (p_week = v_now - 7
     and (now() at time zone 'Asia/Taipei') < v_now + interval '30 minutes')) then raise exception 'bad week'; end if;
  if p_cash is null or p_cash < 1 or p_cash > 2000000 then raise exception 'bad cash'; end if;
  if p_secs is null or p_secs < 30 then raise exception 'too fast'; end if;

  -- 有排位名札就用排位的名字，否則用傳進來的
  select name into v_name from public.vs_players where auth_uid = v_uid;
  if v_name is null then v_name := public.vs_clean_name(p_name); end if;

  select * into r from public.weekly_scores where week = p_week and auth_uid = v_uid for update;
  if found then
    if r.updated_at > now() - interval '20 seconds' then raise exception 'too often'; end if;
    update public.weekly_scores
       set name = v_name, runs = runs + 1, updated_at = now(),
           best_at = case when p_cash > cash then now() else best_at end,
           cash = greatest(cash, p_cash)
     where week = p_week and auth_uid = v_uid
    returning * into r;
  else
    insert into public.weekly_scores (week, auth_uid, name, cash, runs)
    values (p_week, v_uid, v_name, p_cash, 1)
    returning * into r;
  end if;
  return json_build_object('cash', r.cash,
    'rank', (select count(*) + 1 from public.weekly_scores q where q.week = r.week and (q.cash > r.cash or (q.cash = r.cash and q.best_at < r.best_at))),
    'total', (select count(*) from public.weekly_scores where week = r.week));
end $$;

-- p_back：0 這週、1 上週
create or replace function public.weekly_board(p_back int default 0, p_limit int default 50)
returns table (name text, cash bigint)
language sql stable security definer set search_path = public as $$
  select s.name, s.cash from public.weekly_scores s
  where s.week = public.weekly_now() - 7 * least(greatest(coalesce(p_back, 0), 0), 1)
  order by s.cash desc, s.best_at asc
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;

-- 自己這週的名次，加上歷週已定案的最好名次（best_rank，手機拿它發頭銜）
create or replace function public.weekly_me()
returns json language sql stable security definer set search_path = public as $$
  with mine as (
    select r.week, r.name, r.cash,
      (select count(*) + 1 from public.weekly_scores q where q.week = r.week and (q.cash > r.cash or (q.cash = r.cash and q.best_at < r.best_at))) as rank
    from public.weekly_scores r where r.auth_uid = auth.uid()
  ), cur as (select * from mine where week = public.weekly_now())
  select json_build_object(
    'week', public.weekly_now(),
    'name', (select name from cur), 'cash', (select cash from cur), 'rank', (select rank from cur),
    'total', (select count(*) from public.weekly_scores where week = public.weekly_now()),
    'best_rank', (select min(rank) from mine
                   where (now() at time zone 'Asia/Taipei') >= week + 7 + interval '30 minutes'));
$$;

revoke execute on function public.weekly_submit(text, date, bigint, int) from public, anon;
revoke execute on function public.weekly_me() from public, anon;
grant execute on function public.weekly_now() to anon, authenticated;
grant execute on function public.weekly_submit(text, date, bigint, int) to authenticated;
grant execute on function public.weekly_board(int, int) to anon, authenticated;
grant execute on function public.weekly_me() to authenticated;
