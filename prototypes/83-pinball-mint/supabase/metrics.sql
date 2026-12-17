-- 昭和遊技場 · 遊玩紀錄（看大家卡在哪一關）
-- 使用方式：1) 先把新版隱私權說明部署到 Netlify；2) 再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run；
--           3) 把 delete.sql 也重跑一次（刪除帳號時才會一併刪掉這些紀錄）。可重複執行。
-- 沒跑這個檔之前，手機送來的紀錄會直接丟掉，遊戲照常。
--
-- 每筆只有這些欄位：帳號代碼、日期、事件（開遊戲／打完一局）、模式、關卡、第幾波、有沒有過、加倍等級、秒數。
-- 不收：名字、電子郵件、廣告識別碼、位置、手機型號。超過 180 天的自動刪。
--
-- 看報表：SQL Editor 直接查
--   select * from sp_v_stages;      每一關：多少人打過、過關率、最常倒在第幾波
--   select * from sp_v_fail_waves;  每一關每一波各倒了幾次
--   select * from sp_v_return;      每天的新玩家，隔天／第 7 天回來多少
--   select * from sp_v_reach;       玩家最遠停在第幾關

create table if not exists public.sp_runlog (
  id      bigint generated always as identity primary key,
  uid     uuid not null,
  day     date not null,
  kind    text not null,
  mode    text not null default '',
  stage   int  not null default 0,
  wave    int  not null default 0,
  won     boolean not null default false,
  tier    int  not null default 0,
  secs    int  not null default 0,
  at      timestamptz not null default now()
);
alter table public.sp_runlog enable row level security;
revoke all on public.sp_runlog from public, anon, authenticated;
create index if not exists sp_runlog_uid_idx on public.sp_runlog (uid, at);
create index if not exists sp_runlog_day_idx on public.sp_runlog (day);

-- 手機整批送來（一次最多 60 筆）；一個帳號 24 小時最多收 400 筆，超過的直接丟掉
create or replace function public.sp_log(p_items jsonb)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid  uuid := auth.uid();
  v_room int;
  v_n    int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) > 60 then raise exception 'bad items'; end if;
  select 400 - count(*) into v_room from public.sp_runlog where uid = v_uid and at > now() - interval '24 hours';
  insert into public.sp_runlog (uid, day, kind, mode, stage, wave, won, tier, secs)
  select v_uid, (x->>'day')::date, x->>'k',
         case when x->>'mode' in ('campaign', 'daily', 'endless', 'weekly') then x->>'mode' else '' end,
         least(greatest(coalesce((x->>'stage')::numeric, 0), 0), 99)::int,
         least(greatest(coalesce((x->>'wave')::numeric, 0), 0), 999)::int,
         coalesce((x->>'won')::boolean, false),
         least(greatest(coalesce((x->>'tier')::numeric, 0), 0), 3)::int,
         least(greatest(coalesce((x->>'secs')::numeric, 0), 0), 7200)::int
    from jsonb_array_elements(p_items) with ordinality as t(x, n)
   where x->>'k' in ('run', 'open')
     and x->>'day' ~ '^\d{4}-\d{2}-\d{2}$'
     and (x->>'day')::date between (now() - interval '15 days')::date and (now() + interval '1 day')::date
   order by n
   limit greatest(v_room, 0);
  get diagnostics v_n = row_count;
  delete from public.sp_runlog where at < now() - interval '180 days';
  return json_build_object('ok', true, 'n', v_n);
end $$;
revoke execute on function public.sp_log(jsonb) from public, anon;
grant execute on function public.sp_log(jsonb) to authenticated;

create or replace view public.sp_v_fail_waves with (security_invoker = on) as
  select stage as "關卡", tier as "加倍等級", wave as "倒在第幾波", count(*) as "次數", count(distinct uid) as "人數"
    from public.sp_runlog where kind = 'run' and mode = 'campaign' and not won
   group by stage, tier, wave order by stage, tier, wave;

create or replace view public.sp_v_stages with (security_invoker = on) as
  select stage as "關卡", count(distinct uid) as "打過的人",
         count(distinct uid) filter (where won) as "過關的人",
         count(*) as "總局數", round(100.0 * count(*) filter (where won) / count(*), 1) as "每局過關率",
         mode() within group (order by wave) filter (where not won) as "最常倒在第幾波",
         round(avg(secs)) as "平均秒數"
    from public.sp_runlog where kind = 'run' and mode = 'campaign' and tier = 0
   group by stage order by stage;

create or replace view public.sp_v_reach with (security_invoker = on) as
  select s as "最遠過到第幾關", count(*) as "人數" from (
    select uid, greatest(coalesce(max(stage) filter (where kind = 'open'), 0), coalesce(max(stage) filter (where won and mode = 'campaign'), 0)) as s
      from public.sp_runlog group by uid) q
   group by s order by s;

create or replace view public.sp_v_return with (security_invoker = on) as
  with first_day as (select uid, min(day) as d0 from public.sp_runlog group by uid),
       days as (select distinct uid, day from public.sp_runlog)
  select f.d0 as "第一天", count(*) as "新玩家",
         count(*) filter (where exists (select 1 from days x where x.uid = f.uid and x.day = f.d0 + 1)) as "隔天回來",
         count(*) filter (where exists (select 1 from days x where x.uid = f.uid and x.day = f.d0 + 7)) as "第7天回來"
    from first_day f group by f.d0 order by f.d0 desc;

revoke all on public.sp_v_fail_waves, public.sp_v_stages, public.sp_v_reach, public.sp_v_return from public, anon, authenticated;
