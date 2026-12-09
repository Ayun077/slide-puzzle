-- 方塊露營：關卡排行改成「用時 − 連消加分」（2026-12-09）
-- 在 Supabase「SQL Editor」貼上整份按 Run（要先跑過 schema.sql、player_names.sql）。重複執行也不會出錯。
-- 這一段也已經併進 player_names.sql（之後重跑 player_names.sql 不會改回舊排法）。

-- 2026-12-09 排行成績 = 第一次完美通關用時 − 連消加分（每 1 分算 1 秒）：加 chain 欄位（舊成績當 0）
alter table public.level_times add column if not exists chain integer not null default 0;
alter table public.level_times drop constraint if exists level_times_chain_range;
alter table public.level_times add constraint level_times_chain_range check (chain between 0 and 100);
grant insert (level_key, ms, name, chain) on public.level_times to authenticated;

-- 排行榜改成優先顯示自訂名字；名次看用時減掉連消加分，預設只取前 10 名（自己另外回傳）
drop function if exists public.level_board(text, int);
create or replace function public.level_board(p_key text, p_limit int default 10)
returns json
language sql
stable
as $$
  with ranked as (
    select t.user_id, coalesce(pn.name, t.name) as name, t.ms, t.chain,
           greatest(t.ms - t.chain * 1000, 0) as rank_ms, t.created_at,
           rank() over (order by greatest(t.ms - t.chain * 1000, 0)) as rk
    from public.level_times t
    left join public.player_names pn on pn.user_id = t.user_id
    where t.level_key = p_key
  ),
  top as (
    select * from ranked order by rk, created_at limit least(greatest(p_limit, 1), 100)
  )
  select json_build_object(
    'entries', coalesce((select json_agg(json_build_object(
        'rank', rk, 'name', name, 'ms', ms, 'chain', chain, 'rank_ms', rank_ms, 'me', user_id = auth.uid()) order by rk, created_at) from top), '[]'::json),
    'me', (select json_build_object('rank', rk, 'ms', ms, 'chain', chain, 'rank_ms', rank_ms) from ranked where user_id = auth.uid()),
    'total', (select count(*) from ranked)
  );
$$;

grant execute on function public.level_board(text, int) to anon, authenticated;
