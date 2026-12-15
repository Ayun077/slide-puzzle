-- 方塊森林：最基本的數據紀錄（2026-11-28）
-- 在 Supabase「SQL Editor」貼上整份按 Run（要先跑過 schema.sql）。重複執行也不會出錯。
--
-- 遊戲（scripts/core/analytics.gd）送匿名事件：
--   open  開遊戲（value = 主線已過關數）
--   win   過關、lose 失敗、quit 玩到一半離開（mode = a 主線 / h 困難 / p 推動 / d 每日 / e 無限 / t 探險 / f 祭典 / n 營火，
--         level = 第幾關，value = 花了幾毫秒）
--   探險整趟（mode = trun，2026-12-15）：open 出發、win 登頂、lose 生命用完、quit 自己結束；
--         level = 爬到第幾層，extra = 帶的料理（0 沒帶、1 烤魚串、2 野莓松果塔、3 雪絨花魚湯、4 森林大餐）
-- 不含個人資料：user_id 是排行榜同一個訪客 id。玩家只能新增自己的事件，看不到任何人的（只有你在後台看得到）。

create table if not exists public.events (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('open', 'win', 'lose', 'quit')),
  mode text not null default '' check (char_length(mode) <= 8),
  level integer not null default 0 check (level between 0 and 9999),
  value integer not null default 0 check (value between 0 and 86400000),
  extra integer not null default 0 check (extra between -1000 and 100000),
  platform text not null default '' check (char_length(platform) <= 16),
  ver text not null default '' check (char_length(ver) <= 16),
  client_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists events_kind_level on public.events (kind, mode, level);
create index if not exists events_created on public.events (created_at);
create index if not exists events_user on public.events (user_id, created_at);

alter table public.events enable row level security;
grant insert (kind, mode, level, value, extra, platform, ver, client_at) on public.events to authenticated;
grant usage, select on sequence public.events_id_seq to authenticated;

drop policy if exists "events insert own" on public.events;
create policy "events insert own" on public.events
  for insert to authenticated with check (user_id = auth.uid());
-- 沒有 select 規則：遊戲端讀不到

-- ===================== 常用報表（在 SQL Editor 執行，不用改） =====================
--
-- 1) 主線每一關：玩過幾人、過關幾人、過關率、失敗次數、中途離開次數（找出卡關的關卡）
-- select level,
--        count(distinct user_id) as players,
--        count(distinct user_id) filter (where kind = 'win') as cleared,
--        round(100.0 * count(distinct user_id) filter (where kind = 'win') / nullif(count(distinct user_id), 0)) as clear_pct,
--        count(*) filter (where kind = 'lose') as loses,
--        count(*) filter (where kind = 'quit') as quits
-- from public.events where mode = 'a' and kind in ('win', 'lose', 'quit')
-- group by level order by level;
--
-- 2) 玩家最後停在第幾關（流失點）：每個人最後一次過關的關卡，人數分布
-- select last_level, count(*) as players from (
--   select user_id, max(level) as last_level from public.events where mode = 'a' and kind = 'win' group by user_id
-- ) t group by last_level order by last_level;
--
-- 3) 隔天回來率（D1）：第一天開遊戲的人，隔天還有開的比例（台灣時間）
-- with first_day as (
--   select user_id, min((created_at at time zone 'Asia/Taipei')::date) as d0 from public.events where kind = 'open' group by user_id
-- )
-- select f.d0, count(*) as new_players,
--        count(*) filter (where exists (select 1 from public.events e where e.user_id = f.user_id and e.kind = 'open'
--                         and (e.created_at at time zone 'Asia/Taipei')::date = f.d0 + 1)) as came_back_d1
-- from first_day f group by f.d0 order by f.d0 desc;
--
-- 4) 每天有幾個人玩（DAU）、各平台
-- select (created_at at time zone 'Asia/Taipei')::date as day, platform, count(distinct user_id) as players
-- from public.events where kind = 'open' group by 1, 2 order by 1 desc, 2;
--
-- 5) 森林探險：帶不同料理的出發次數、登頂率、平均爬到第幾層
-- select extra as dish, count(*) filter (where kind = 'open') as starts,
--        count(*) filter (where kind = 'win') as summits,
--        round(avg(level) filter (where kind <> 'open'), 1) as avg_floor
-- from public.events where mode = 'trun' group by extra order by extra;
--
-- 6) 資料太多時清掉 90 天前的（免費方案資料庫 500 MB）
-- delete from public.events where created_at < now() - interval '90 days';
