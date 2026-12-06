-- 昭和遊技場 · 線上排位（ELO）
-- 使用方式：Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
--
-- 安全設計：
--   * 三張表都開 RLS 且不給任何 policy，前端（anon / publishable key）無法直接讀寫，
--     只能透過下面幾個 security definer 函式操作。
--   * 玩家密鑰只存 SHA-256 雜湊；建檔時回傳一次，存在玩家本機。
--   * 一場比賽要「雙方各自回報、內容一致」才計分，單方無法替別人記輸贏。
--   * 同一對玩家 24 小時內只有前 5 場計分（防止開兩個帳號互刷）。

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.vs_players (
  id          uuid primary key default gen_random_uuid(),
  name        text not null default '無名氏',
  secret_hash text not null,
  rating      int  not null default 1000,
  games       int  not null default 0,
  wins        int  not null default 0,
  losses      int  not null default 0,
  draws       int  not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.vs_reports (
  match_id    text not null,
  player_id   uuid not null references public.vs_players(id) on delete cascade,
  opponent_id uuid not null references public.vs_players(id) on delete cascade,
  winner_id   uuid,
  created_at  timestamptz not null default now(),
  primary key (match_id, player_id)
);

create table if not exists public.vs_matches (
  match_id        text primary key,
  player_a        uuid not null,
  player_b        uuid not null,
  winner_id       uuid,
  rating_a_before int  not null,
  rating_b_before int  not null,
  delta_a         int  not null,
  delta_b         int  not null,
  capped          boolean not null default false,
  created_at      timestamptz not null default now()
);

create index if not exists vs_players_rating_idx on public.vs_players (rating desc) where games > 0;
create index if not exists vs_matches_pair_idx on public.vs_matches (player_a, player_b, created_at);

alter table public.vs_players enable row level security;
alter table public.vs_reports enable row level security;
alter table public.vs_matches enable row level security;
revoke all on public.vs_players, public.vs_reports, public.vs_matches from anon, authenticated;

-- ---------- 內部工具 ----------
create or replace function public.vs_clean_name(p_name text)
returns text language sql immutable set search_path = public as $$
  select coalesce(nullif(left(regexp_replace(trim(coalesce(p_name, '')), '[[:cntrl:]<>&]', '', 'g'), 12), ''), '無名氏');
$$;

create or replace function public.vs_check(p_id uuid, p_secret text)
returns boolean language sql stable security definer set search_path = public, extensions as $$
  select exists (
    select 1 from public.vs_players
    where id = p_id and secret_hash = encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex')
  );
$$;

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
    'capped', m.capped
  );
end $$;

-- ---------- 對外函式 ----------
create or replace function public.vs_register(p_name text)
returns json language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_secret text := encode(extensions.gen_random_bytes(24), 'hex');
  v_id uuid;
begin
  insert into public.vs_players (name, secret_hash)
  values (public.vs_clean_name(p_name), encode(extensions.digest(v_secret, 'sha256'), 'hex'))
  returning id into v_id;
  return json_build_object('id', v_id, 'secret', v_secret, 'rating', 1000);
end $$;

create or replace function public.vs_rename(p_id uuid, p_secret text, p_name text)
returns json language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  update public.vs_players set name = public.vs_clean_name(p_name), updated_at = now() where id = p_id;
  return json_build_object('ok', true);
end $$;

create or replace function public.vs_me(p_id uuid)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'name', p.name, 'rating', p.rating, 'games', p.games, 'wins', p.wins, 'losses', p.losses, 'draws', p.draws,
    'rank', case when p.games > 0 then (select count(*) + 1 from public.vs_players q where q.games > 0 and q.rating > p.rating) else null end,
    'total', (select count(*) from public.vs_players q where q.games > 0)
  )
  from public.vs_players p where p.id = p_id;
$$;

create or replace function public.vs_leaderboard(p_limit int default 50)
returns table (name text, rating int, games int, wins int)
language sql stable security definer set search_path = public as $$
  select p.name, p.rating, p.games, p.wins
  from public.vs_players p
  where p.games > 0
  order by p.rating desc, p.games desc
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;

create or replace function public.vs_report(p_match text, p_id uuid, p_secret text, p_opp uuid, p_winner uuid)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  mine  public.vs_reports;
  other public.vs_reports;
  pa public.vs_players;
  pb public.vs_players;
  v_a uuid;
  v_b uuid;
  ea float8;
  sa float8;
  da int;
  db int;
  v_capped boolean;
begin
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

  select * into mine  from public.vs_reports where match_id = p_match and player_id = p_id;
  select * into other from public.vs_reports where match_id = p_match and player_id = p_opp;
  if not found then return json_build_object('status', 'pending'); end if;
  if mine.opponent_id <> p_opp or other.opponent_id <> p_id or mine.winner_id is distinct from other.winner_id then
    return json_build_object('status', 'disputed');
  end if;

  -- 兩邊同時回報時只讓一個人結算
  perform pg_advisory_xact_lock(hashtext(p_match));
  if exists (select 1 from public.vs_matches where match_id = p_match) then
    return public.vs_result_json(p_match, p_id);
  end if;

  v_a := least(p_id, p_opp);
  v_b := greatest(p_id, p_opp);
  select * into pa from public.vs_players where id = v_a for update;
  select * into pb from public.vs_players where id = v_b for update;

  ea := 1.0 / (1.0 + power(10.0, (pb.rating - pa.rating) / 400.0));
  sa := case when mine.winner_id = v_a then 1.0 when mine.winner_id = v_b then 0.0 else 0.5 end;
  da := round((case when pa.games < 20 then 40 else 24 end) * (sa - ea));
  db := round((case when pb.games < 20 then 40 else 24 end) * ((1.0 - sa) - (1.0 - ea)));

  select count(*) >= 5 into v_capped
  from public.vs_matches
  where player_a = v_a and player_b = v_b and not capped and created_at > now() - interval '24 hours';
  if v_capped then da := 0; db := 0; end if;

  insert into public.vs_matches (match_id, player_a, player_b, winner_id, rating_a_before, rating_b_before, delta_a, delta_b, capped)
  values (p_match, v_a, v_b, mine.winner_id, pa.rating, pb.rating, da, db, v_capped);

  update public.vs_players set
    rating = greatest(100, rating + da), games = games + 1,
    wins = wins + (sa = 1.0)::int, losses = losses + (sa = 0.0)::int, draws = draws + (sa = 0.5)::int,
    updated_at = now()
  where id = v_a;
  update public.vs_players set
    rating = greatest(100, rating + db), games = games + 1,
    wins = wins + (sa = 0.0)::int, losses = losses + (sa = 1.0)::int, draws = draws + (sa = 0.5)::int,
    updated_at = now()
  where id = v_b;

  return public.vs_result_json(p_match, p_id);
end $$;

-- 權限：內部工具不給前端呼叫，對外函式開放給 anon
revoke execute on function public.vs_check(uuid, text) from public, anon, authenticated;
revoke execute on function public.vs_result_json(text, uuid) from public, anon, authenticated;
revoke execute on function public.vs_clean_name(text) from public, anon, authenticated;
grant execute on function public.vs_register(text) to anon, authenticated;
grant execute on function public.vs_rename(uuid, text, text) to anon, authenticated;
grant execute on function public.vs_me(uuid) to anon, authenticated;
grant execute on function public.vs_leaderboard(int) to anon, authenticated;
grant execute on function public.vs_report(text, uuid, text, uuid, uuid) to anon, authenticated;
