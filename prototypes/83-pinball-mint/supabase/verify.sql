-- 昭和遊技場 · 排位賽後驗證（伺服器重跑對局）
-- 使用方式：先跑過 ladder.sql、account.sql、wallet.sql，再到 Supabase 後台 → SQL Editor → 貼上全部 → Run。可重複執行。
--
-- 流程：
--   1. 打完一場，房主上傳整份操作紀錄（種子、盤面、雙方御守、每個操作），加入者上傳自己送出的操作（vs_upload_log）。
--   2. 驗證伺服器（verifier/）每幾秒用 service_role 領一批待驗證的對局（vs_verify_next），
--      用跟手機同一份 game.js 重跑，把結果寫回來（vs_verify_done）。排位積分只依重跑結果結算。
--   3. 房主回報的勝負跟重跑不同 → 照重跑結算並記下房主作弊；紀錄被竄改（插入加入者沒送的操作、
--      拖延套用、帶了沒擁有的御守）→ 本場作廢不計分，記下是誰。
--
-- 開關：sp_config 的 verify_matches。預設關閉（照舊「雙方回報一致就計分」）。
--   關閉時是「觀察期」：驗證伺服器照樣重跑每一場、把裁定記在 vs_verdicts，但不影響計分。
--   可以先看一陣子有沒有誤判：select status, reason, count(*) from public.vs_verdicts group by 1, 2;
--   確定沒問題再打開：
--   update public.sp_config set val = true where key = 'verify_matches';
--   打開後：
--     * 雙方回報一致不再直接計分，要等伺服器重跑。
--     * 有交紀錄的對局一律由伺服器裁定。
--     * 加入者交了紀錄、房主 3 分鐘內都沒交 → 房主判負（不交紀錄等同認輸，免得輸的房主故意不交）。
--     * 雙方都沒交紀錄（舊版手機）又都回報了 → 本場不計分。
--     * 中途斷線（雙方都沒交紀錄、只有一方回報）照舊：3 分鐘後以那一份回報結算。

insert into public.sp_config (key, val) values ('verify_matches', false) on conflict (key) do nothing;

create table if not exists public.vs_logs (
  match_id   text not null,
  player_id  uuid not null references public.vs_players(id) on delete cascade,
  role       text not null check (role in ('host', 'guest')),
  payload    jsonb not null,
  created_at timestamptz not null default now(),
  primary key (match_id, player_id)
);
create index if not exists vs_logs_created_idx on public.vs_logs (created_at);

-- 每場的驗證狀態：running（伺服器領走了）、ok（跟房主回報一致）、overturned（推翻房主回報）、
-- invalid（紀錄有問題，作廢）、incomplete（交上來的紀錄重跑打不完，作廢）、forfeit（房主沒交紀錄判負）、version（模擬版本不同，退回雙方回報）、
-- error（重跑出錯，可重試）
create table if not exists public.vs_verdicts (
  match_id     text primary key,
  status       text not null,
  host_id      uuid,
  guest_id     uuid,
  winner_id    uuid,
  cheater_id   uuid,
  reason       text,
  detail       jsonb,
  tries        int not null default 0,
  claimed_at   timestamptz,
  done_at      timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists vs_verdicts_cheater_idx on public.vs_verdicts (cheater_id) where cheater_id is not null;

alter table public.vs_logs enable row level security;
alter table public.vs_verdicts enable row level security;
revoke all on public.vs_logs, public.vs_verdicts from anon, authenticated;

-- ---------- 內部工具 ----------
create or replace function public.vs_verify_on()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select val from public.sp_config where key = 'verify_matches'), false);
$$;

-- 結算結果多帶 winner：手機以伺服器裁定的勝負發通行證點數與連勝，不用自己看到的
create or replace function public.vs_result_json(p_match text, p_id uuid)
returns json language plpgsql stable security definer set search_path = public as $$
declare
  m public.vs_matches;
  me public.vs_players;
begin
  select * into m from public.vs_matches where match_id = p_match;
  select * into me from public.vs_players where id = p_id;
  return json_build_object(
    'status', 'done',
    'delta', case when p_id = m.player_a then m.delta_a else m.delta_b end,
    'before', case when p_id = m.player_a then m.rating_a_before else m.rating_b_before end,
    'rating', me.rating,
    'games', me.games,
    'wins', me.wins,
    'capped', m.capped,
    'winner', m.winner_id
  );
end $$;

-- 驗證開著時的逾時處理（vs_settle_stale 會呼叫）
create or replace function public.vs_verify_settle_stale()
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  r record;
begin
  if not public.vs_verify_on() then return; end if;
  -- 加入者交了紀錄、房主 3 分鐘都沒交 → 房主判負
  for r in
    select g.match_id, g.player_id as guest_id, s.opponent_id as host_id
    from public.vs_logs g
    join public.vs_starts s on s.match_id = g.match_id and s.player_id = g.player_id
    where g.role = 'guest'
      and g.created_at < now() - interval '3 minutes'
      and g.created_at > now() - interval '7 days'
      and not exists (select 1 from public.vs_matches m where m.match_id = g.match_id)
      and not exists (select 1 from public.vs_logs h where h.match_id = g.match_id and h.role = 'host')
      and exists (select 1 from public.vs_starts s2 where s2.match_id = g.match_id and s2.player_id = s.opponent_id)
    limit 20
  loop
    insert into public.vs_verdicts (match_id, status, host_id, guest_id, winner_id, reason, done_at)
    values (r.match_id, 'forfeit', r.host_id, r.guest_id, r.guest_id, 'host did not upload log', now())
    on conflict (match_id) do nothing;
    perform public.vs_finalize(r.match_id, r.guest_id, r.guest_id, r.host_id);
  end loop;
end $$;

-- 斷線逾時結算：驗證開著時，有交紀錄的對局一律交給驗證伺服器（中途斷線的人不會交紀錄，照舊走這條）
create or replace function public.vs_settle_stale()
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  r public.vs_reports;
  v_on boolean := public.vs_verify_on();
begin
  perform public.vs_verify_settle_stale();
  for r in
    select rp.* from public.vs_reports rp
    where rp.created_at < now() - interval '3 minutes'
      and rp.created_at > now() - interval '7 days'
      and not exists (select 1 from public.vs_matches m where m.match_id = rp.match_id)
      and not exists (select 1 from public.vs_reports o where o.match_id = rp.match_id and o.player_id = rp.opponent_id)
      and exists (select 1 from public.vs_starts s where s.match_id = rp.match_id and s.player_id = rp.player_id and s.opponent_id = rp.opponent_id)
      and exists (select 1 from public.vs_starts s where s.match_id = rp.match_id and s.player_id = rp.opponent_id and s.opponent_id = rp.player_id)
      and (not v_on
           or not exists (select 1 from public.vs_logs l where l.match_id = rp.match_id))
    order by rp.created_at
    limit 20
  loop
    perform public.vs_finalize(r.match_id, r.winner_id, r.player_id, r.opponent_id);
  end loop;
end $$;

-- ---------- 給手機呼叫 ----------
create or replace function public.vs_upload_log(p_match text, p_id uuid, p_secret text, p_role text, p_payload jsonb)
returns json language plpgsql volatile security definer set search_path = public as $$
begin
  if p_match is null or length(p_match) < 6 or length(p_match) > 64 then raise exception 'bad match id'; end if;
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  if p_role not in ('host', 'guest') then raise exception 'bad role'; end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then raise exception 'bad payload'; end if;
  if octet_length(p_payload::text) > 400000 then raise exception 'payload too large'; end if;
  -- 只收有登記開打的人，而且一場只能有一個房主
  if not exists (select 1 from public.vs_starts where match_id = p_match and player_id = p_id) then raise exception 'not started'; end if;
  if exists (select 1 from public.vs_logs where match_id = p_match and role = p_role and player_id <> p_id) then raise exception 'role taken'; end if;
  insert into public.vs_logs (match_id, player_id, role, payload)
  values (p_match, p_id, p_role, p_payload)
  on conflict (match_id, player_id) do nothing;
  return json_build_object('ok', true);
end $$;

create or replace function public.vs_report(p_match text, p_id uuid, p_secret text, p_opp uuid, p_winner uuid)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  mine  public.vs_reports;
  other public.vs_reports;
  v     public.vs_verdicts;
begin
  perform public.vs_settle_stale();
  if p_match is null or length(p_match) < 6 or length(p_match) > 64 then raise exception 'bad match id'; end if;
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  if p_opp is null or p_opp = p_id then raise exception 'bad opponent'; end if;
  if p_winner is not null and p_winner <> p_id and p_winner <> p_opp then raise exception 'bad winner'; end if;

  if exists (select 1 from public.vs_matches where match_id = p_match) then
    return public.vs_result_json(p_match, p_id);
  end if;

  insert into public.vs_reports (match_id, player_id, opponent_id, winner_id)
  values (p_match, p_id, p_opp, p_winner)
  on conflict (match_id, player_id) do nothing;

  if public.vs_verify_on() then
    select * into v from public.vs_verdicts where match_id = p_match;
    -- 紀錄有問題、或紀錄根本沒打完卻交上來：作廢
    if found and v.status in ('invalid', 'incomplete') then return json_build_object('status', 'void'); end if;
    -- 模擬版本不同、沒辦法重跑：退回下面「雙方回報一致才計分」
    if not found or v.status <> 'version' then
      if exists (select 1 from public.vs_logs where match_id = p_match and role = 'host') then
        return json_build_object('status', 'verifying');
      end if;
      select * into mine  from public.vs_reports where match_id = p_match and player_id = p_id;
      select * into other from public.vs_reports where match_id = p_match and player_id = p_opp;
      if not found then return json_build_object('status', 'pending'); end if;
      -- 雙方都回報了但房主沒交紀錄：加入者有交就等逾時判房主負，都沒交（舊版手機）就不計分
      if exists (select 1 from public.vs_logs where match_id = p_match and role = 'guest') then
        return json_build_object('status', 'verifying');
      end if;
      if least(mine.created_at, other.created_at) < now() - interval '1 minute' then
        return json_build_object('status', 'disputed');
      end if;
      return json_build_object('status', 'pending');
    end if;
  end if;

  select * into mine  from public.vs_reports where match_id = p_match and player_id = p_id;
  select * into other from public.vs_reports where match_id = p_match and player_id = p_opp;
  if not found then return json_build_object('status', 'pending'); end if;
  if mine.opponent_id <> p_opp or other.opponent_id <> p_id or mine.winner_id is distinct from other.winner_id then
    return json_build_object('status', 'disputed');
  end if;

  perform public.vs_finalize(p_match, mine.winner_id, p_id, p_opp);
  return public.vs_result_json(p_match, p_id);
end $$;

-- ---------- 給驗證伺服器（service_role）呼叫 ----------
-- 領一批待驗證的對局：房主交了紀錄、還沒結算、雙方都回報了或紀錄已經放了 1 分鐘以上。
-- 領走的標成 running；2 分鐘沒寫回結果（伺服器當掉）就可以再被領。重跑出錯的最多試 3 次。
create or replace function public.vs_verify_next(p_limit int default 5)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  out_rows json;
  v_test boolean := coalesce((select val from public.sp_config where key = 'test_mode'), false);
  v_on boolean := public.vs_verify_on();
begin
  perform public.vs_settle_stale();
  with cand as (
    select h.match_id, h.player_id as host_id, h.payload as host_payload, h.created_at
    from public.vs_logs h
    where h.role = 'host'
      and h.created_at > now() - interval '7 days'
      -- 觀察期（開關關著）已經照雙方回報結算的也要驗，正式開啟後只驗還沒結算的
      and (not v_on or not exists (select 1 from public.vs_matches m where m.match_id = h.match_id))
      and not exists (
        select 1 from public.vs_verdicts v
        where v.match_id = h.match_id
          and (v.status in ('ok', 'overturned', 'invalid', 'incomplete', 'version', 'forfeit')
               or (v.status = 'running' and v.claimed_at > now() - interval '2 minutes')
               or (v.status = 'error' and v.tries >= 3))
      )
      and (
        h.created_at < now() - interval '1 minute'
        or (select count(*) from public.vs_reports r where r.match_id = h.match_id) >= 2
      )
    order by h.created_at
    limit least(greatest(coalesce(p_limit, 5), 1), 20)
    for update skip locked
  ),
  claimed as (
    insert into public.vs_verdicts (match_id, status, host_id, tries, claimed_at)
    select match_id, 'running', host_id, 1, now() from cand
    on conflict (match_id) do update set status = 'running', tries = public.vs_verdicts.tries + 1, claimed_at = now()
    returning match_id
  )
  select coalesce(json_agg(json_build_object(
    'match_id', c.match_id,
    'host_id', c.host_id,
    'guest_id', s.opponent_id,
    'host', c.host_payload,
    'guest', (select g.payload from public.vs_logs g where g.match_id = c.match_id and g.role = 'guest'),
    'host_claim', (select r.winner_id from public.vs_reports r where r.match_id = c.match_id and r.player_id = c.host_id),
    'guest_claim', (select r.winner_id from public.vs_reports r where r.match_id = c.match_id and r.player_id = s.opponent_id),
    'host_reported', exists (select 1 from public.vs_reports r where r.match_id = c.match_id and r.player_id = c.host_id),
    'test_mode', v_test,
    -- 雙方在伺服器上擁有的御守與回饋零件（沒綁帳號的舊排位玩家一律沒有）
    'owned', json_build_array(
      coalesce((select json_agg(o.item) from public.vs_players p join public.sp_owned o on o.uid = p.auth_uid
                where p.id = c.host_id and (o.item like 'charm:%' or o.item like 'gpart:%')), '[]'::json),
      coalesce((select json_agg(o.item) from public.vs_players p join public.sp_owned o on o.uid = p.auth_uid
                where p.id = s.opponent_id and (o.item like 'charm:%' or o.item like 'gpart:%')), '[]'::json)
    )
  ) order by c.created_at), '[]'::json) into out_rows
  from cand c
  join claimed cl on cl.match_id = c.match_id
  left join public.vs_starts s on s.match_id = c.match_id and s.player_id = c.host_id;
  return out_rows;
end $$;

-- 寫回重跑結果。p_winner_side / p_cheater_side：0 = 房主（紅方）、1 = 加入者（藍方）、-1 或 null = 無（和局／沒人作弊）
create or replace function public.vs_verify_done(p_match text, p_status text, p_winner_side int, p_cheater_side int, p_reason text, p_detail jsonb)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_host uuid;
  v_guest uuid;
  v_winner uuid;
  v_cheater uuid;
  mine public.vs_reports;
  other public.vs_reports;
begin
  if p_status not in ('ok', 'overturned', 'invalid', 'incomplete', 'version', 'error') then raise exception 'bad status'; end if;
  select player_id into v_host from public.vs_logs where match_id = p_match and role = 'host';
  if v_host is null then raise exception 'no host log'; end if;
  select opponent_id into v_guest from public.vs_starts where match_id = p_match and player_id = v_host;
  if v_guest is null then raise exception 'no guest'; end if;
  v_winner := case p_winner_side when 0 then v_host when 1 then v_guest else null end;
  v_cheater := case p_cheater_side when 0 then v_host when 1 then v_guest else null end;

  insert into public.vs_verdicts (match_id, status, host_id, guest_id, winner_id, cheater_id, reason, detail, done_at)
  values (p_match, p_status, v_host, v_guest, v_winner, v_cheater, left(p_reason, 300), p_detail, now())
  on conflict (match_id) do update set
    status = excluded.status, guest_id = excluded.guest_id, winner_id = excluded.winner_id, cheater_id = excluded.cheater_id,
    reason = excluded.reason, detail = excluded.detail, done_at = excluded.done_at;

  -- 觀察期：只記錄裁定，不動計分
  if not public.vs_verify_on() then
    return json_build_object('ok', true, 'winner', v_winner, 'shadow', true);
  end if;

  if p_status in ('ok', 'overturned') then
    perform public.vs_finalize(p_match, v_winner, v_host, v_guest);
  elsif p_status = 'version' then
    -- 模擬版本不同：雙方回報都在而且一致才計分
    select * into mine  from public.vs_reports where match_id = p_match and player_id = v_host;
    select * into other from public.vs_reports where match_id = p_match and player_id = v_guest;
    if mine.match_id is not null and other.match_id is not null and mine.winner_id is not distinct from other.winner_id then
      perform public.vs_finalize(p_match, mine.winner_id, v_host, v_guest);
    end if;
  end if;
  return json_build_object('ok', true, 'winner', v_winner);
end $$;

-- 被抓到的次數（給後台查：select * from public.vs_cheaters;）
create or replace view public.vs_cheaters as
  select v.cheater_id as player_id, p.name, p.auth_uid, count(*) as times, max(v.done_at) as last_at,
         array_agg(distinct v.reason) as reasons
  from public.vs_verdicts v left join public.vs_players p on p.id = v.cheater_id
  where v.cheater_id is not null
  group by v.cheater_id, p.name, p.auth_uid;
revoke all on public.vs_cheaters from anon, authenticated;

-- ---------- 權限 ----------
revoke execute on function public.vs_verify_on() from public, anon, authenticated;
revoke execute on function public.vs_verify_settle_stale() from public, anon, authenticated;
revoke execute on function public.vs_settle_stale() from public, anon, authenticated;
revoke execute on function public.vs_result_json(text, uuid) from public, anon, authenticated;
revoke execute on function public.vs_verify_next(int) from public, anon, authenticated;
revoke execute on function public.vs_verify_done(text, text, int, int, text, jsonb) from public, anon, authenticated;
grant execute on function public.vs_upload_log(text, uuid, text, text, jsonb) to anon, authenticated;
grant execute on function public.vs_report(text, uuid, text, uuid, uuid) to anon, authenticated;
-- service_role 是 Supabase 內建角色（測試環境可能沒有）
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.vs_verify_next(int) to service_role';
    execute 'grant execute on function public.vs_verify_done(text, text, int, int, text, jsonb) to service_role';
  end if;
end $$;
