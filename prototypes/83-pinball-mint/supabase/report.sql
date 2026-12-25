-- 四款網頁遊戲的程式錯誤與匿名遊玩紀錄（2026-12-25）
-- 使用方式：1) 先把新版隱私權說明部署到 Netlify；2) 再到昭和那個 Supabase 專案 → SQL Editor → 貼上整份按 Run。可重複執行。
-- 沒跑之前，手機只會每天送一個空的探問，任何紀錄都不會送出。
--
-- 每筆只有：日期、哪款遊戲、版本、事件、模式、關卡、停在哪、結局、秒數、第一次玩到現在隔幾天；錯誤則是訊息和第幾行。
-- 不記帳號、裝置代碼、IP、存檔。超過 180 天的自動刪。遊戲只能投進來，讀不到。
--
-- 看報表：SQL Editor 直接查
--   select * from rp_v_errors;   最近 14 天的錯誤，次數多的在前
--   select * from rp_v_stages;   每一關：開始幾次、過關、失敗、中途離開
--   select * from rp_v_return;   每天新玩家，隔天／第 7 天回來多少

create table if not exists public.rp_log (
  id    bigint generated always as identity primary key,
  at    timestamptz not null default now(),
  day   date not null,
  game  text not null,
  ver   text not null default '',
  kind  text not null,
  mode  text not null default '',
  stage text not null default '',
  stop  text not null default '',
  note  text not null default '',
  secs  int  not null default 0,
  age   int  not null default 0,
  msg   text not null default '',
  src   text not null default ''
);
create index if not exists rp_log_at on public.rp_log (at);
create index if not exists rp_log_game on public.rp_log (game, kind, day);
alter table public.rp_log enable row level security;
revoke all on public.rp_log from public, anon, authenticated;

-- 回傳 'ok' 收到、'busy' 收太多了請晚點再送。空陣列＝探問有沒有裝好
create or replace function public.report_log(p_game text, p_items jsonb)
returns text language plpgsql volatile security definer set search_path = '' as $$
begin
  if p_game is null or p_game not in ('showa', 'shimenawa', 'monster', 'darwin') then raise exception 'bad game'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) > 40 then raise exception 'bad items'; end if;
  if jsonb_array_length(p_items) = 0 then return 'ok'; end if;
  -- 防灌水：全部加起來一小時 1500 筆、一天 8000 筆
  if (select count(*) from public.rp_log where at > now() - interval '1 hour') >= 1500
     or (select count(*) from public.rp_log where at > now() - interval '1 day') >= 8000 then
    return 'busy';
  end if;
  insert into public.rp_log (day, game, ver, kind, mode, stage, stop, note, secs, age, msg, src)
  select date '1970-01-01' + (x->>'day')::int, p_game, left(coalesce(x->>'ver', ''), 16), x->>'k',
         left(coalesce(x->>'mode', ''), 16), left(coalesce(x->>'stage', ''), 24), left(coalesce(x->>'at', ''), 24), left(coalesce(x->>'note', ''), 24),
         case when x->>'secs' ~ '^\d{1,4}$' then least((x->>'secs')::int, 7200) else 0 end,
         case when x->>'age' ~ '^\d{1,4}$' then (x->>'age')::int else 0 end,
         left(coalesce(x->>'msg', ''), 160), left(coalesce(x->>'src', ''), 60)
    from jsonb_array_elements(p_items) as t(x)
   where x->>'k' in ('err', 'open', 'start', 'win', 'lose')
     and case when x->>'day' ~ '^\d{5}$' then date '1970-01-01' + (x->>'day')::int between (now() - interval '15 days')::date and (now() + interval '1 day')::date else false end;
  delete from public.rp_log where at < now() - interval '180 days';
  return 'ok';
end $$;
revoke all on function public.report_log(text, jsonb) from public;
grant execute on function public.report_log(text, jsonb) to anon, authenticated;

create or replace view public.rp_v_errors with (security_invoker = on) as
  select game as "遊戲", msg as "錯誤", src as "位置", count(*) as "次數", max(ver) as "版本", max(at) at time zone 'Asia/Taipei' as "最近一次"
    from public.rp_log where kind = 'err' and at > now() - interval '14 days'
   group by game, msg, src order by count(*) desc;

create or replace view public.rp_v_stages with (security_invoker = on) as
  select game as "遊戲", mode as "模式", stage as "關卡",
         count(*) filter (where kind = 'start') as "開始",
         count(*) filter (where kind = 'win') as "過關",
         count(*) filter (where kind = 'lose') as "失敗",
         greatest(count(*) filter (where kind = 'start') - count(*) filter (where kind in ('win', 'lose')), 0) as "中途離開",
         mode() within group (order by stop) filter (where kind = 'lose') as "最常停在",
         percentile_cont(0.5) within group (order by secs) filter (where kind = 'win') as "過關秒數中位數"
    from public.rp_log where kind in ('start', 'win', 'lose')
   group by game, mode, stage order by game, mode, count(*) filter (where kind = 'start') desc;

create or replace view public.rp_v_return with (security_invoker = on) as
  select game as "遊戲", day - age as "第一天",
         count(*) filter (where age = 0) as "新玩家",
         count(*) filter (where age = 1) as "隔天回來",
         count(*) filter (where age = 7) as "第7天回來"
    from public.rp_log where kind = 'open'
   group by game, day - age order by day - age desc, game;

revoke all on public.rp_v_errors, public.rp_v_stages, public.rp_v_return from public, anon, authenticated;
