-- 昭和遊技場 · 自動配對、替身、每月賽季
-- 使用方式：先跑過 ladder.sql、account.sql、wallet.sql（有用驗證的再加 verify.sql），再到 Supabase 後台 → SQL Editor → 貼上全部 → Run。可重複執行。
-- 注意：之後若重跑 ladder.sql，這個檔要再跑一次（vs_me、vs_leaderboard 會被舊版蓋掉）。
--
-- 配對：手機每 2 秒呼叫一次 vs_queue_poll。找分數最近、等最久的人；等越久，接受的分差越大（一開始 150 分，每秒 +40）。
--       配到就發一個猜不到的房號，兩邊用原本的線上對戰連線。5 秒沒再呼叫的視為離開，不會被配到。
--       模擬版本不同、24 小時內已經打滿 5 場計分的兩個人不互配。
-- 替身：等不到真人時，拿別的玩家的「出場名片」（外觀、彈珠、御守、魂）給電腦操作。2026-12-18 起算排位（見下方「替身對局算排位」）。
-- 賽季：每月 1 日台北時間零點換季。不用排程：換季後第一個來查排行、配對或結算的人會觸發結算。
--       結算＝留下名次 → 發季末外觀 → 所有人的積分往 1000 拉近一半。獎勵看這一季到過的最高分，不看最後一天。
--       打滿 5 場、最高到二等以上：當季頭銜；到名人以上：當月花札珠紋；
--       全季至少 20 人打滿 5 場時，前 10 名另外拿「十傑」，第 1 名拿「優勝」。

-- ---------- 資料表 ----------
create table if not exists public.vs_queue (
  player_id uuid primary key references public.vs_players(id) on delete cascade,
  rating    int not null,
  ver       int not null,
  joined_at timestamptz not null default now(),
  seen_at   timestamptz not null default now(),
  room      text,
  role      text,
  opp       uuid
);
create table if not exists public.vs_cards (
  player_id  uuid primary key references public.vs_players(id) on delete cascade,
  card       jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.vs_season_state (
  id     boolean primary key default true check (id),
  season text not null
);
create table if not exists public.vs_season_results (
  season    text not null,
  player_id uuid not null references public.vs_players(id) on delete cascade,
  rank      int not null,
  total     int not null,
  rating    int not null,
  peak      int not null,
  games     int not null,
  items     text[] not null default '{}',
  primary key (season, player_id)
);
-- 替身加分：今天加過幾場、最近一次配到替身的時間（刪除帳號時跟著刪）
create table if not exists public.vs_shadow_days (
  player_id uuid primary key references public.vs_players(id) on delete cascade,
  day       date,
  wins      int not null default 0,
  issued_at timestamptz
);
alter table public.vs_shadow_days enable row level security;
revoke all on public.vs_shadow_days from public, anon, authenticated;
alter table public.vs_queue enable row level security;
alter table public.vs_cards enable row level security;
alter table public.vs_season_state enable row level security;
alter table public.vs_season_results enable row level security;
revoke all on public.vs_queue, public.vs_cards, public.vs_season_state, public.vs_season_results from public, anon, authenticated;

-- 第一次安裝：本月已經打過的場次算進這一季
do $$
begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'vs_players' and column_name = 'season_games') then
    alter table public.vs_players add column season_games int not null default 0;
    alter table public.vs_players add column season_peak int not null default 0;
    update public.vs_players p set
      season_games = (select count(*) from public.vs_matches m
                       where (m.player_a = p.id or m.player_b = p.id)
                         and to_char(m.created_at at time zone 'Asia/Taipei', 'YYYY-MM') = public.sp_season()),
      season_peak = p.rating;
  end if;
end $$;
insert into public.vs_season_state (id, season) values (true, public.sp_season()) on conflict (id) do nothing;

-- ---------- 賽季 ----------
-- 每打完一場（games 變多）就更新本季場數與最高分；做成觸發器，結算函式怎麼改都不會漏
create or replace function public.vs_season_track()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.games > old.games then
    new.season_games := old.season_games + 1;
    new.season_peak := greatest(old.season_peak, new.rating);
  end if;
  return new;
end $$;
drop trigger if exists vs_season_track on public.vs_players;
create trigger vs_season_track before update on public.vs_players for each row execute function public.vs_season_track();

create or replace function public.vs_season_tier(p_rating int)
returns int language sql immutable set search_path = public as $$
  select case when p_rating >= 1700 then 6 when p_rating >= 1500 then 5 when p_rating >= 1350 then 4
              when p_rating >= 1200 then 3 when p_rating >= 1050 then 2 when p_rating >= 900 then 1 else 0 end;
$$;

create or replace function public.vs_season_roll()
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  v_now text := public.sp_season();
  v_old text;
  r     record;
  v_t   int;
  v_items text[];
  v_tag text;
  v_item text;
  v_full int;
begin
  select season into v_old from public.vs_season_state where id;
  if v_old is null or v_old >= v_now then return; end if;
  perform pg_advisory_xact_lock(hashtext('vs_season_roll'));
  select season into v_old from public.vs_season_state where id for update;
  if v_old >= v_now then return; end if;

  v_tag := replace(v_old, '-', '');
  select count(*) into v_full from public.vs_players where season_games >= 5;
  for r in
    select p.id, p.auth_uid, p.rating, p.season_peak, p.season_games,
           rank() over (order by p.rating desc, p.season_games desc, p.id)::int as pos,
           count(*) over ()::int as n
    from public.vs_players p where p.season_games > 0
  loop
    v_items := '{}';
    if r.season_games >= 5 then
      v_t := public.vs_season_tier(greatest(r.season_peak, r.rating));
      if v_t >= 2 then v_items := v_items || format('title:z_%s_%s', v_tag, v_t); end if;
      if v_t >= 4 then v_items := v_items || ('crest:m_' || right(v_tag, 2)); end if;
      if v_full >= 20 and r.pos = 1 then v_items := v_items || format('title:z_%s_9', v_tag);
      elsif v_full >= 20 and r.pos <= 10 then v_items := v_items || format('title:z_%s_8', v_tag); end if;
    end if;
    insert into public.vs_season_results (season, player_id, rank, total, rating, peak, games, items)
    values (v_old, r.id, r.pos, r.n, r.rating, greatest(r.season_peak, r.rating), r.season_games, v_items)
    on conflict do nothing;
    if r.auth_uid is not null then
      foreach v_item in array v_items loop perform public.sp_give(r.auth_uid, v_item, 'season'); end loop;
    end if;
  end loop;

  update public.vs_players set rating = 1000 + round((rating - 1000) / 2.0)::int where games > 0;
  update public.vs_players set season_games = 0, season_peak = rating;
  delete from public.vs_queue;
  update public.vs_season_state set season = v_now where id;
end $$;

-- 跨零點才結算的那一場：先換季，再把分數算進新的一季
create or replace function public.vs_season_before_match()
returns trigger language plpgsql security definer set search_path = public as $$
begin perform public.vs_season_roll(); return new; end $$;
drop trigger if exists vs_season_before_match on public.vs_matches;
create trigger vs_season_before_match before insert on public.vs_matches for each row execute function public.vs_season_before_match();

-- 自己的排位＋本季＋上一季結果（覆蓋 ladder.sql 的 vs_me）
drop function if exists public.vs_me(uuid);
create function public.vs_me(p_id uuid)
returns json language plpgsql volatile security definer set search_path = public as $$
begin
  perform public.vs_season_roll();
  perform public.vs_settle_stale();
  return (
    select json_build_object(
      'name', p.name, 'rating', p.rating, 'games', p.games, 'wins', p.wins, 'losses', p.losses, 'draws', p.draws,
      'rank', case when p.season_games > 0 then (select count(*) + 1 from public.vs_players q where q.season_games > 0 and q.rating > p.rating) else null end,
      'total', (select count(*) from public.vs_players q where q.season_games > 0),
      'season', public.sp_season(),
      'ends', extract(epoch from (date_trunc('month', now() at time zone 'Asia/Taipei') + interval '1 month') at time zone 'Asia/Taipei')::bigint,
      's_games', p.season_games, 's_peak', p.season_peak,
      'last', (select json_build_object('season', r.season, 'rank', r.rank, 'total', r.total, 'peak', r.peak, 'rating', r.rating, 'games', r.games, 'items', r.items)
                 from public.vs_season_results r where r.player_id = p.id order by r.season desc limit 1)
    )
    from public.vs_players p where p.id = p_id
  );
end $$;

-- 本季排行：這一季打過的人（覆蓋 ladder.sql 的版本，欄位不變，舊版手機照用）
create or replace function public.vs_leaderboard(p_limit int default 50)
returns table (name text, rating int, games int, wins int)
language sql stable security definer set search_path = public as $$
  select p.name, p.rating, p.games, p.wins
  from public.vs_players p
  where p.season_games > 0
  order by p.rating desc, p.season_games desc, p.id
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;
-- 同一份排行，多帶頭銜與珠紋（前三名掛出來給大家看）
create or replace function public.vs_board(p_limit int default 50)
returns json language plpgsql volatile security definer set search_path = public as $$
begin
  perform public.vs_season_roll();
  return coalesce((select json_agg(x) from (
    select p.name, p.rating, p.games, p.wins, c.card->'cos'->>'title' as title, c.card->'cos'->>'crest' as crest
    from public.vs_players p left join public.vs_cards c on c.player_id = p.id
    where p.season_games > 0
    order by p.rating desc, p.season_games desc, p.id
    limit least(greatest(coalesce(p_limit, 50), 1), 100)) x), '[]'::json);
end $$;

-- ---------- 出場名片 ----------
-- 季末外觀是名次的證明：名片上寫了但伺服器沒發過的，改回沒掛
create or replace function public.vs_card_save(p_id uuid, p_card jsonb)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid;
  v_c   jsonb := p_card;
begin
  if v_c is null or jsonb_typeof(v_c) <> 'object' or octet_length(v_c::text) > 4000 then return; end if;
  select auth_uid into v_uid from public.vs_players where id = p_id;
  if v_c->'cos'->>'title' like 'z\_%' and not exists (select 1 from public.sp_owned where uid = v_uid and item = 'title:' || (v_c->'cos'->>'title')) then
    v_c := jsonb_set(v_c, '{cos,title}', '"none"');
  end if;
  if v_c->'cos'->>'crest' like 'm\_%' and not exists (select 1 from public.sp_owned where uid = v_uid and item = 'crest:' || (v_c->'cos'->>'crest')) then
    v_c := jsonb_set(v_c, '{cos,crest}', '"none"');
  end if;
  insert into public.vs_cards (player_id, card) values (p_id, v_c)
  on conflict (player_id) do update set card = excluded.card, updated_at = now();
end $$;

-- ---------- 配對 ----------
create or replace function public.vs_queue_poll(p_id uuid, p_secret text, p_ver int, p_new boolean default false, p_card jsonb default null)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  me   public.vs_queue;
  o    public.vs_queue;
  v_r  int;
  v_room text;
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  perform public.vs_season_roll();
  if p_card is not null then perform public.vs_card_save(p_id, p_card); end if;
  select rating into v_r from public.vs_players where id = p_id;

  perform pg_advisory_xact_lock(hashtext('vs_queue'));
  delete from public.vs_queue where seen_at < now() - interval '60 seconds' or (p_new and player_id = p_id);
  insert into public.vs_queue (player_id, rating, ver) values (p_id, v_r, coalesce(p_ver, 0))
  on conflict (player_id) do update set seen_at = now()
  returning * into me;

  if me.room is null then
    select q.* into o from public.vs_queue q
    where q.player_id <> p_id and q.room is null and q.ver = me.ver
      and q.seen_at > now() - interval '5 seconds'
      and abs(q.rating - me.rating) <= 150 + 40 * extract(epoch from now() - least(q.joined_at, me.joined_at))
      and (select count(*) from public.vs_matches m
            where m.player_a = least(q.player_id, p_id) and m.player_b = greatest(q.player_id, p_id)
              and not m.capped and m.created_at > now() - interval '24 hours') < 5
    order by abs(q.rating - me.rating), q.joined_at
    limit 1;
    if not found then
      return json_build_object('status', 'waiting', 'waited', floor(extract(epoch from now() - me.joined_at)));
    end if;
    v_room := 'q' || replace(gen_random_uuid()::text, '-', '');
    update public.vs_queue set room = v_room, role = 'host', opp = p_id where player_id = o.player_id;
    update public.vs_queue set room = v_room, role = 'guest', opp = o.player_id where player_id = p_id returning * into me;
  end if;
  return (select json_build_object('status', 'matched', 'room', me.room, 'role', me.role, 'name', p.name, 'rating', p.rating)
            from public.vs_players p where p.id = me.opp);
end $$;

create or replace function public.vs_queue_leave(p_id uuid, p_secret text)
returns json language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  delete from public.vs_queue where player_id = p_id and room is null;
  return json_build_object('ok', true);
end $$;

-- ---------- 替身對局算排位（2026-12-18）----------
-- 等不到真人時，伺服器發一局「替身對局」：對手是別人的出場名片（沒有名片就是店內師傅），由電腦照名片打。
-- 跟真人對戰一樣算排位：贏加分、輸扣分、算場數，賽季獎勵也算。
--   * 種子、電腦難度、名片都由伺服器決定並存下來，手機改不了；開打後 20 分鐘沒回報＝判輸（打輸了關掉遊戲沒用）。
--   * 算分時對手分數用電腦難度的名目分（NOMINAL），不是名片主人的分數：
--     電腦強度固定，一直打電腦只會停在自己真正的勝率對應的分數，不會一路刷上去。
--   * 驗證：手機交整份操作紀錄，驗證伺服器只拿玩家的操作重跑（電腦自己重新思考），勝負以重跑為準。
--     sp_config 的 verify_matches 關著（觀察期）時照手機回報先結算，重跑結果只記錄在 vs_shadow_matches.verdict。
--   * 名片主人的分數不受影響（他本人沒有在打）。
create table if not exists public.vs_shadow_matches (
  match_id      text primary key,
  player_id     uuid not null references public.vs_players(id) on delete cascade,
  opp_id        uuid references public.vs_players(id) on delete set null,
  level         text not null,
  opp_rating    int not null,
  seed          text not null,
  card          jsonb not null default '{}'::jsonb,
  issued_at     timestamptz not null default now(),
  started_at    timestamptz,
  reported_at   timestamptz,
  payload       jsonb,
  claim         int,
  status        text not null default 'issued',   -- issued 發局 / started 開打 / verifying 等重跑 / done 結算 / void 作廢
  winner        int,                              -- 0 玩家、1 電腦、-1 和局
  rating_before int,
  delta         int,
  verdict       text,                             -- 重跑結果：ok / overturned / invalid / incomplete / version / error / running
  reason        text,
  tries         int not null default 0,
  claimed_at    timestamptz,
  done_at       timestamptz
);
create index if not exists vs_shadow_matches_player_idx on public.vs_shadow_matches (player_id, issued_at);
alter table public.vs_shadow_matches enable row level security;
revoke all on public.vs_shadow_matches from public, anon, authenticated;

-- 電腦難度：照玩家自己的分數挑；名目分是算分用的對手分數
create or replace function public.vs_shadow_level(p_rating int)
returns text language sql immutable set search_path = public as $$
  select case when p_rating < 1000 then 'novice' when p_rating < 1150 then 'skilled' when p_rating < 1300 then 'master' else 'shihan' end;
$$;
create or replace function public.vs_shadow_nominal(p_level text)
returns int language sql immutable set search_path = public as $$
  select case p_level when 'novice' then 950 when 'skilled' then 1050 when 'master' then 1150 else 1250 end;
$$;
create or replace function public.vs_shadow_verify_on()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select val from public.sp_config where key = 'verify_matches'), false);
$$;

create or replace function public.vs_shadow_json(p_match text)
returns json language plpgsql stable security definer set search_path = public as $$
declare
  m public.vs_shadow_matches;
  me public.vs_players;
begin
  select * into m from public.vs_shadow_matches where match_id = p_match;
  if m.status = 'void' then return json_build_object('status', 'void'); end if;
  if m.status <> 'done' then return json_build_object('status', case when m.status = 'verifying' then 'verifying' else 'pending' end); end if;
  select * into me from public.vs_players where id = m.player_id;
  return json_build_object('status', 'done', 'winner', m.winner, 'delta', m.delta, 'before', m.rating_before,
    'rating', me.rating, 'games', me.games, 'wins', me.wins);
end $$;

-- 結算一局：ELO 只動玩家；games 變多會觸發 vs_season_track，本季場數與最高分跟著算
create or replace function public.vs_shadow_finalize(p_match text, p_winner int)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  m  public.vs_shadow_matches;
  pl public.vs_players;
  ea float8;
  sa float8;
  d  int;
begin
  perform public.vs_season_roll();
  select * into m from public.vs_shadow_matches where match_id = p_match for update;
  if m.match_id is null or m.status in ('done', 'void') then return; end if;
  select * into pl from public.vs_players where id = m.player_id for update;
  ea := 1.0 / (1.0 + power(10.0, (m.opp_rating - pl.rating) / 400.0));
  sa := case when p_winner = 0 then 1.0 when p_winner = 1 then 0.0 else 0.5 end;
  d := round((case when pl.games < 20 then 40 else 24 end) * (sa - ea));
  update public.vs_players set
    rating = greatest(100, rating + d), games = games + 1,
    wins = wins + (sa = 1.0)::int, losses = losses + (sa = 0.0)::int, draws = draws + (sa = 0.5)::int,
    updated_at = now()
  where id = pl.id;
  update public.vs_shadow_matches set status = 'done', winner = p_winner, rating_before = pl.rating,
    delta = greatest(100, pl.rating + d) - pl.rating, done_at = now()
  where match_id = p_match;
end $$;

-- 開打後 20 分鐘還沒回報：判輸（中途關掉遊戲等同認輸）
create or replace function public.vs_shadow_settle_stale()
returns void language plpgsql volatile security definer set search_path = public as $$
declare r record;
begin
  for r in
    select match_id from public.vs_shadow_matches
    where status = 'started' and started_at < now() - interval '20 minutes'
    order by started_at limit 20
  loop
    perform public.vs_shadow_finalize(r.match_id, 1);
  end loop;
end $$;

-- 發一局替身對局。舊版手機只看 name／rating／card，照樣能用
drop function if exists public.vs_shadow(uuid, text);
create function public.vs_shadow(p_id uuid, p_secret text)
returns json language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_r     int;
  v_level text;
  v_match text := 's' || replace(gen_random_uuid()::text, '-', '');
  v_seed  text := encode(extensions.gen_random_bytes(9), 'hex');
  o       record;
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  perform public.vs_season_roll();
  perform public.vs_shadow_settle_stale();
  select rating into v_r from public.vs_players where id = p_id;
  v_level := public.vs_shadow_level(v_r);
  -- 舊版手機的「贏了 +5」還在用這張表
  insert into public.vs_shadow_days (player_id, issued_at) values (p_id, now())
    on conflict (player_id) do update set issued_at = now();
  select x.id, x.name, x.rating, x.card into o from (
    select p.id, p.name, p.rating, c.card from public.vs_cards c join public.vs_players p on p.id = c.player_id
    where c.player_id <> p_id and c.updated_at > now() - interval '60 days'
    order by abs(p.rating - v_r), p.id limit 10) x
  order by random() limit 1;
  -- 一個人最多同時掛 3 局沒打完的（防止一直發局挑名片），多的直接作廢
  update public.vs_shadow_matches set status = 'void', done_at = now()
  where player_id = p_id and status = 'issued' and match_id not in (
    select match_id from public.vs_shadow_matches where player_id = p_id and status = 'issued' order by issued_at desc limit 2);
  insert into public.vs_shadow_matches (match_id, player_id, opp_id, level, opp_rating, seed, card)
  values (v_match, p_id, o.id, v_level, public.vs_shadow_nominal(v_level), v_seed, coalesce(o.card, '{}'::jsonb));
  return json_build_object('match_id', v_match, 'seed', v_seed, 'level', v_level,
    'name', o.name, 'rating', coalesce(o.rating, public.vs_shadow_nominal(v_level)), 'card', o.card);
end $$;

-- 進到發射階段：從這一刻起中途離開算輸
create or replace function public.vs_shadow_start(p_id uuid, p_secret text, p_match text)
returns json language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  update public.vs_shadow_matches set status = 'started', started_at = now()
  where match_id = p_match and player_id = p_id and status = 'issued' and issued_at > now() - interval '1 hour';
  return json_build_object('ok', found);
end $$;

-- 打完回報：交整份紀錄（{ v, seed, stage, charms, souls, log, end, claim }，claim 0 自己贏、1 電腦贏、-1 和局）
create or replace function public.vs_shadow_report(p_id uuid, p_secret text, p_match text, p_payload jsonb)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  m public.vs_shadow_matches;
  v_claim int;
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  perform public.vs_shadow_settle_stale();
  select * into m from public.vs_shadow_matches where match_id = p_match and player_id = p_id for update;
  if m.match_id is null then raise exception 'no such match'; end if;
  if m.status in ('done', 'void', 'verifying') then return public.vs_shadow_json(p_match); end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' or octet_length(p_payload::text) > 400000 then raise exception 'bad payload'; end if;
  v_claim := case p_payload->>'claim' when '0' then 0 when '1' then 1 when '-1' then -1 else null end;
  if v_claim is null then raise exception 'bad claim'; end if;
  -- 沒開打就說打完了（沒登記開打又不到 1 分鐘）：不收
  if m.started_at is null and m.issued_at > now() - interval '1 minute' then raise exception 'too fast'; end if;
  update public.vs_shadow_matches set payload = p_payload, claim = v_claim, reported_at = now(),
    status = case when public.vs_shadow_verify_on() then 'verifying' else status end
  where match_id = p_match;
  if not public.vs_shadow_verify_on() then perform public.vs_shadow_finalize(p_match, v_claim); end if;
  return public.vs_shadow_json(p_match);
end $$;

-- 等重跑結果時，手機隔幾秒問一次
create or replace function public.vs_shadow_poll(p_id uuid, p_secret text, p_match text)
returns json language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  if not exists (select 1 from public.vs_shadow_matches where match_id = p_match and player_id = p_id) then raise exception 'no such match'; end if;
  return public.vs_shadow_json(p_match);
end $$;

-- ---------- 給驗證伺服器（service_role）----------
create or replace function public.vs_shadow_verify_next(p_limit int default 5)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  out_rows json;
  v_test boolean := coalesce((select val from public.sp_config where key = 'test_mode'), false);
begin
  with cand as (
    select match_id from public.vs_shadow_matches
    where payload is not null and reported_at > now() - interval '7 days'
      and (verdict is null
           or (verdict = 'running' and claimed_at < now() - interval '2 minutes')
           or (verdict = 'error' and tries < 3))
    order by reported_at
    limit least(greatest(coalesce(p_limit, 5), 1), 20)
    for update skip locked
  ), claimed as (
    update public.vs_shadow_matches m set verdict = 'running', tries = m.tries + 1, claimed_at = now()
    from cand where m.match_id = cand.match_id
    returning m.*
  )
  select coalesce(json_agg(json_build_object(
    'match_id', c.match_id, 'level', c.level, 'seed', c.seed, 'card', c.card, 'payload', c.payload, 'test_mode', v_test,
    'owned', coalesce((select json_agg(o.item) from public.vs_players p join public.sp_owned o on o.uid = p.auth_uid
                       where p.id = c.player_id and (o.item like 'charm:%' or o.item like 'gpart:%')), '[]'::json)
  ) order by c.reported_at), '[]'::json) into out_rows
  from claimed c;
  return out_rows;
end $$;

-- 寫回重跑結果。p_winner_side：0 玩家、1 電腦、-1 和局
create or replace function public.vs_shadow_verify_done(p_match text, p_status text, p_winner_side int, p_reason text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare m public.vs_shadow_matches;
begin
  if p_status not in ('ok', 'overturned', 'invalid', 'incomplete', 'version', 'error') then raise exception 'bad status'; end if;
  update public.vs_shadow_matches set verdict = p_status, reason = left(p_reason, 300)
  where match_id = p_match returning * into m;
  if m.match_id is null then raise exception 'no such match'; end if;
  -- 觀察期（開關關著）：已經照手機回報結算過了，只記錄
  if m.status <> 'verifying' then return json_build_object('ok', true, 'observe', true); end if;
  if p_status in ('ok', 'overturned') then
    perform public.vs_shadow_finalize(p_match, coalesce(p_winner_side, -1));
  elsif p_status = 'version' then
    perform public.vs_shadow_finalize(p_match, m.claim);   -- 模擬版本不同、沒辦法重跑：照回報
  elsif p_status in ('invalid', 'incomplete') then
    -- 紀錄是玩家自己交的：交壞的、沒打完的都判輸（不然輸了就故意交半份紀錄來作廢）
    perform public.vs_shadow_finalize(p_match, 1);
  end if;
  return json_build_object('ok', true);
end $$;

-- 舊版手機：打贏配對來的替身或師傅 +5 分，一天最多 3 場，加到「一等」（1200）前為止；輸了不扣。
-- 新版手機改走上面的 vs_shadow_report（輸贏都算），這個留給還沒更新的人。
create or replace function public.vs_shadow_win(p_id uuid, p_secret text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  d public.vs_shadow_days;
  v_today date := (now() at time zone 'Asia/Taipei')::date;
  v_before int;
  v_gain int := 0;
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  select * into d from public.vs_shadow_days where player_id = p_id for update;
  select rating into v_before from public.vs_players where id = p_id for update;
  if d.player_id is null or d.issued_at is null or d.issued_at > now() - interval '60 seconds' or d.issued_at < now() - interval '3 hours' then
    return json_build_object('rating', v_before, 'delta', 0, 'why', 'none');
  end if;
  if d.day is distinct from v_today then d.wins := 0; end if;
  if v_before >= 1199 then
    update public.vs_shadow_days set issued_at = null where player_id = p_id;
    return json_build_object('rating', v_before, 'delta', 0, 'why', 'high');
  end if;
  if d.wins >= 3 then
    update public.vs_shadow_days set issued_at = null where player_id = p_id;
    return json_build_object('rating', v_before, 'delta', 0, 'why', 'day');
  end if;
  v_gain := least(5, 1199 - v_before);
  update public.vs_players set rating = rating + v_gain where id = p_id;
  update public.vs_shadow_days set day = v_today, wins = d.wins + 1, issued_at = null where player_id = p_id;
  return json_build_object('rating', v_before + v_gain, 'delta', v_gain, 'left', 2 - d.wins);
end $$;

-- ---------- 權限 ----------
revoke execute on function public.vs_shadow_win(uuid, text) from public;
grant execute on function public.vs_shadow_win(uuid, text) to anon, authenticated;
revoke execute on function public.vs_shadow_level(int), public.vs_shadow_nominal(text), public.vs_shadow_verify_on(), public.vs_shadow_json(text),
  public.vs_shadow_finalize(text, int), public.vs_shadow_settle_stale(),
  public.vs_shadow_verify_next(int), public.vs_shadow_verify_done(text, text, int, text) from public, anon, authenticated;
revoke execute on function public.vs_shadow_start(uuid, text, text), public.vs_shadow_report(uuid, text, text, jsonb), public.vs_shadow_poll(uuid, text, text) from public;
grant execute on function public.vs_shadow_start(uuid, text, text), public.vs_shadow_report(uuid, text, text, jsonb), public.vs_shadow_poll(uuid, text, text) to anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.vs_shadow_verify_next(int) to service_role';
    execute 'grant execute on function public.vs_shadow_verify_done(text, text, int, text) to service_role';
  end if;
end $$;
revoke execute on function public.vs_season_track(), public.vs_season_before_match(), public.vs_season_roll(),
  public.vs_season_tier(int), public.vs_card_save(uuid, jsonb) from public, anon, authenticated;
revoke execute on function public.vs_me(uuid), public.vs_leaderboard(int), public.vs_board(int),
  public.vs_queue_poll(uuid, text, int, boolean, jsonb), public.vs_queue_leave(uuid, text), public.vs_shadow(uuid, text) from public;
grant execute on function public.vs_me(uuid), public.vs_leaderboard(int), public.vs_board(int),
  public.vs_queue_poll(uuid, text, int, boolean, jsonb), public.vs_queue_leave(uuid, text), public.vs_shadow(uuid, text) to anon, authenticated;
