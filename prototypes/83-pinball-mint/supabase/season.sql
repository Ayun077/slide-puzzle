-- 昭和遊技場 · 自動配對、替身、每月賽季
-- 使用方式：先跑過 ladder.sql、account.sql、wallet.sql（有用驗證的再加 verify.sql），再到 Supabase 後台 → SQL Editor → 貼上全部 → Run。可重複執行。
-- 注意：之後若重跑 ladder.sql，這個檔要再跑一次（vs_me、vs_leaderboard 會被舊版蓋掉）。
--
-- 配對：手機每 2 秒呼叫一次 vs_queue_poll。找分數最近、等最久的人；等越久，接受的分差越大（一開始 150 分，每秒 +40）。
--       配到就發一個猜不到的房號，兩邊用原本的線上對戰連線。5 秒沒再呼叫的視為離開，不會被配到。
--       模擬版本不同、24 小時內已經打滿 5 場計分的兩個人不互配。
-- 替身：等不到真人時，拿別的玩家的「出場名片」（外觀、彈珠、御守、魂）給電腦操作。不算排位。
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

-- 替身：分數最近的 10 張名片隨機一張（60 天內出過場的）。沒有就回 null，手機改派店內師傅
create or replace function public.vs_shadow(p_id uuid, p_secret text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_r int;
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  select rating into v_r from public.vs_players where id = p_id;
  insert into public.vs_shadow_days (player_id, issued_at) values (p_id, now())
    on conflict (player_id) do update set issued_at = now();
  return (
    select json_build_object('name', x.name, 'rating', x.rating, 'card', x.card) from (
      select p.name, p.rating, c.card from public.vs_cards c join public.vs_players p on p.id = c.player_id
      where c.player_id <> p_id and c.updated_at > now() - interval '60 days'
      order by abs(p.rating - v_r), p.id limit 10) x
    order by random() limit 1);
end $$;

-- 打贏配對來的替身或師傅：+5 分，一天最多 3 場，加到「一等」（1200）前為止；輸了不扣。
-- 電腦對戰沒有對手能作證，只能信手機說贏了，所以給得少、有上限，而且不算場數：排行榜、賽季獎勵都碰不到。
-- 每次配到替身只能領一次，開打不到 60 秒就說贏的不給。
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
revoke execute on function public.vs_season_track(), public.vs_season_before_match(), public.vs_season_roll(),
  public.vs_season_tier(int), public.vs_card_save(uuid, jsonb) from public, anon, authenticated;
revoke execute on function public.vs_me(uuid), public.vs_leaderboard(int), public.vs_board(int),
  public.vs_queue_poll(uuid, text, int, boolean, jsonb), public.vs_queue_leave(uuid, text), public.vs_shadow(uuid, text) from public;
grant execute on function public.vs_me(uuid), public.vs_leaderboard(int), public.vs_board(int),
  public.vs_queue_poll(uuid, text, int, boolean, jsonb), public.vs_queue_leave(uuid, text), public.vs_shadow(uuid, text) to anon, authenticated;
