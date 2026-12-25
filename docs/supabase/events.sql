-- 方塊森林：最基本的數據紀錄（2026-11-28）
-- 在 Supabase「SQL Editor」貼上整份按 Run（要先跑過 schema.sql）。重複執行也不會出錯。
--
-- 遊戲（scripts/core/analytics.gd）送匿名事件：
--   open  開遊戲（value = 主線已過關數）
--   win   過關、lose 失敗、quit 玩到一半離開（mode = a 主線 / h 困難 / p 推動 / d 每日 / e 無限 / t 探險 / f 祭典 / n 營火，
--         level = 第幾關，value = 花了幾毫秒）
--   step  教學走到哪一步（2026-12-25）：level = 第幾關，value = 這一關過了幾毫秒，extra = 步驟：
--         1 進第 1 關、2 開場演完可以點、3 滑出第一塊、4 第一次消除、5 引導結束；11 教提示、12 教撤銷、13 教托盤 +1
--   err   程式錯誤（2026-12-25）：msg = 訊息 @ 檔案:行；mode、level = 當時在玩哪一關。
--         「上次突然關掉」＝Android 閃退、卡死或玩到一半被強制關閉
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

-- 2026-12-25 加 step、err 和錯誤訊息（舊的表重跑也會補上）
alter table public.events add column if not exists msg text not null default '';
alter table public.events drop constraint if exists events_kind_check;
alter table public.events add constraint events_kind_check check (kind in ('open', 'win', 'lose', 'quit', 'step', 'err'));
alter table public.events drop constraint if exists events_msg_check;
alter table public.events add constraint events_msg_check check (char_length(msg) <= 260);

alter table public.events enable row level security;
grant insert (kind, mode, level, value, extra, platform, ver, client_at, msg) on public.events to authenticated;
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
-- 6) 教學每一步剩幾人（看人數在哪一步掉最多）
-- select extra as step, count(distinct user_id) as players,
--        round((percentile_cont(0.5) within group (order by value) / 1000)::numeric, 1) as seconds
-- from public.events where kind = 'step' group by extra order by extra;
--
-- 7) 最近 14 天的程式錯誤，影響的人多的在前
-- select msg, count(distinct user_id) as players, count(*) as times, max(ver) as ver, max(created_at) at time zone 'Asia/Taipei' as last_seen,
--        mode() within group (order by mode || ' ' || level) as at_level
-- from public.events where kind = 'err' and created_at > now() - interval '14 days' group by msg order by players desc, times desc;
--
-- 8) 資料太多時清掉 90 天前的（免費方案資料庫 500 MB）
-- delete from public.events where created_at < now() - interval '90 days';
