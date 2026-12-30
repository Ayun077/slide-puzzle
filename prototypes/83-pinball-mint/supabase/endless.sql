-- 昭和遊技場 · 無盡千本排行榜
-- 使用方式：先跑過 ladder.sql、account.sql，再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
--
-- 設計：
--   * 每個登入帳號（匿名或已綁 Google）只留一筆最佳紀錄：先比波數、同波再比結算金額。
--   * 表開 RLS 且不給 policy，前端只能透過下面的 security definer 函式讀寫。
--   * 分數由手機回報，伺服器只能做「合不合理」的檢查，擋不住改過的用戶端，只能擋掉離譜的數字：
--       - 波數 1～150；
--       - 結算金額不能超過該波帳單的 4 倍（帳單 = 300 × 1.7^波數，跟 game.js 的 currentWaveBill 一致，輸掉時手上的錢一定比帳單少）；
--       - 一場的秒數至少要 波數 × 5 秒（三倍速也夠）；
--       - 同一個帳號 20 秒內只收一次。
--   * 想要真正防作弊，要改成上傳種子＋操作紀錄、由伺服器重跑（對戰已經有 sim/headless.mjs 可以參考）。

create table if not exists public.endless_scores (
  auth_uid   uuid primary key,
  name       text not null default '無名氏',
  best_wave  int  not null default 0,
  best_cash  bigint not null default 0,
  runs       int  not null default 0,
  best_at    timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.endless_scores enable row level security;
create index if not exists endless_scores_rank_idx on public.endless_scores (best_wave desc, best_cash desc, best_at asc);

create or replace function public.endless_submit(p_name text, p_wave int, p_cash bigint, p_secs int)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid  uuid := auth.uid();
  v_name text;
  r      public.endless_scores;
  v_new  boolean := false;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_wave is null or p_wave < 1 or p_wave > 150 then raise exception 'bad wave'; end if;
  if p_cash is null or p_cash < 0 or p_cash > 4 * 300 * power(1.7, p_wave) then raise exception 'bad cash'; end if;
  if p_secs is null or p_secs < p_wave * 5 then raise exception 'too fast'; end if;

  -- 有排位名札就用排位的名字，否則用傳進來的
  select name into v_name from public.vs_players where auth_uid = v_uid;
  if v_name is null then v_name := public.vs_clean_name(p_name); end if;

  select * into r from public.endless_scores where auth_uid = v_uid for update;
  if found then
    if r.updated_at > now() - interval '20 seconds' then raise exception 'too often'; end if;
    v_new := p_wave > r.best_wave or (p_wave = r.best_wave and p_cash > r.best_cash);
    update public.endless_scores
       set name = v_name,
           runs = runs + 1,
           updated_at = now(),
           best_wave = case when v_new then p_wave else best_wave end,
           best_cash = case when v_new then p_cash else best_cash end,
           best_at   = case when v_new then now() else best_at end
     where auth_uid = v_uid
    returning * into r;
  else
    v_new := true;
    insert into public.endless_scores (auth_uid, name, best_wave, best_cash, runs)
    values (v_uid, v_name, p_wave, p_cash, 1)
    returning * into r;
  end if;
  return json_build_object('best_wave', r.best_wave, 'best_cash', r.best_cash, 'new_best', v_new,
    'rank', (select count(*) + 1 from public.endless_scores q
              where q.best_wave > r.best_wave or (q.best_wave = r.best_wave and (q.best_cash > r.best_cash or (q.best_cash = r.best_cash and q.best_at < r.best_at)))),
    'total', (select count(*) from public.endless_scores));
end $$;

create or replace function public.endless_board(p_limit int default 50)
returns table (name text, best_wave int, best_cash bigint)
language sql stable security definer set search_path = public as $$
  select s.name, s.best_wave, s.best_cash
  from public.endless_scores s
  order by s.best_wave desc, s.best_cash desc, s.best_at asc
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;

-- 自己的名次（沒登入或沒紀錄回傳 null）
create or replace function public.endless_me()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('name', r.name, 'best_wave', r.best_wave, 'best_cash', r.best_cash, 'runs', r.runs,
    'rank', (select count(*) + 1 from public.endless_scores q
              where q.best_wave > r.best_wave or (q.best_wave = r.best_wave and (q.best_cash > r.best_cash or (q.best_cash = r.best_cash and q.best_at < r.best_at)))),
    'total', (select count(*) from public.endless_scores))
  from public.endless_scores r where r.auth_uid = auth.uid();
$$;

revoke execute on function public.endless_submit(text, int, bigint, int) from public, anon;
grant execute on function public.endless_submit(text, int, bigint, int) to authenticated;
grant execute on function public.endless_board(int) to anon, authenticated;
grant execute on function public.endless_me() to authenticated;
