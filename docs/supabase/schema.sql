-- 方塊森林：Supabase 資料表（2026-11-27）
-- 在 Supabase 後台「SQL Editor」貼上整份按 Run。重複執行也不會出錯。
--
-- 關卡最快完美通關排行榜：每位玩家每關只記「第一次」完美過關的耗時（毫秒），之後不能改。
-- 玩家用匿名登入（不用帳號密碼），user_id 由 Supabase 給。
-- name 存暱稱代號 "n:形容詞:名詞:數字"（遊戲端依語言顯示成「勇敢的松鼠 23」），不能自由輸入文字。

create table if not exists public.level_times (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  level_key text not null check (level_key ~ '^[a-z]{1,8}:[0-9]{1,3}$'),
  ms integer not null check (ms between 3000 and 3600000),  -- 3 秒～1 小時：太快的一定是作弊
  name text not null check (name ~ '^n:[0-9]{1,2}:[0-9]{1,2}:[0-9]{1,2}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, level_key)
);

create index if not exists level_times_rank on public.level_times (level_key, ms, created_at);

alter table public.level_times enable row level security;

-- 明確開放資料表給 API（建專案時沒勾「Grant API access to new tables automatically」也能用；
-- 實際能做什麼仍由下面的 RLS 規則限制）
grant select on public.level_times to anon, authenticated;
grant insert (level_key, ms, name) on public.level_times to authenticated;

-- 誰都能看排行；只能新增自己的成績；不能修改、不能刪除（沒有 update／delete 規則）
drop policy if exists "level_times read" on public.level_times;
create policy "level_times read" on public.level_times
  for select using (true);

drop policy if exists "level_times insert own" on public.level_times;
create policy "level_times insert own" on public.level_times
  for insert to authenticated with check (user_id = auth.uid());

-- 讀取某一關的排行：前 p_limit 名＋自己的名次＋總人數（同秒數同名次，先完成的排前面）
create or replace function public.level_board(p_key text, p_limit int default 50)
returns json
language sql
stable
as $$
  with ranked as (
    select user_id, name, ms, created_at,
           rank() over (order by ms) as rk
    from public.level_times
    where level_key = p_key
  ),
  top as (
    select * from ranked order by rk, created_at limit least(greatest(p_limit, 1), 100)
  )
  select json_build_object(
    'entries', coalesce((select json_agg(json_build_object(
        'rank', rk, 'name', name, 'ms', ms, 'me', user_id = auth.uid()) order by rk, created_at) from top), '[]'::json),
    'me', (select json_build_object('rank', rk, 'ms', ms) from ranked where user_id = auth.uid()),
    'total', (select count(*) from ranked)
  );
$$;

grant execute on function public.level_board(text, int) to anon, authenticated;
