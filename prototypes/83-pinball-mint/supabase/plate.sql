-- 昭和遊技場 · 展示名札
-- 使用方式：先跑過 ladder.sql、account.sql、wallet.sql、season.sql（有週榜、無盡榜的再加 weekly.sql、endless.sql），
--           再到 Supabase 後台 → SQL Editor → 貼上全部 → Run。可重複執行。
--
-- 名札＝愛用彈珠、珠紋、頭銜、名札款式。手機換了外觀就上傳一次；排行榜與好友名冊點名字時來查。
-- 最高位階由伺服器自己算，不收手機報的數字。
-- 對戰配對時雙方互亮名札走對戰連線，不經過這裡；這個檔還沒跑，配對照樣亮得出來。

create table if not exists public.vs_plates (
  player_id  uuid primary key references public.vs_players(id) on delete cascade, -- 刪除帳號時跟著刪
  crest      text not null default 'none',
  title      text not null default 'none',
  plate      text not null default 'wood',
  mar        text not null default 'brass',
  updated_at timestamptz not null default now()
);
alter table public.vs_plates enable row level security;
revoke all on public.vs_plates from public, anon, authenticated;

-- 一個外觀代號：格式不對、或是要買／要掙而伺服器沒發過的，一律換回預設
create or replace function public.vs_plate_pick(p_uid uuid, p_cat text, p_id text, p_base text)
returns text language sql stable security definer set search_path = public as $$
  select case
    when p_id is null or p_id !~ '^[a-z0-9_]{1,24}$' then p_base
    when (exists (select 1 from public.sp_items i where i.item = p_cat || ':' || p_id) or (p_cat = 'title' and p_id like 'z\_%') or (p_cat = 'crest' and p_id like 'm\_%'))
      and not exists (select 1 from public.sp_owned o where o.uid = p_uid and o.item = p_cat || ':' || p_id) then p_base
    else p_id end;
$$;

create or replace function public.vs_plate_save(p_id uuid, p_secret text, p_plate jsonb)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid;
begin
  if not public.vs_check(p_id, p_secret) then raise exception 'bad credentials'; end if;
  if p_plate is null or jsonb_typeof(p_plate) <> 'object' then raise exception 'bad plate'; end if;
  select auth_uid into v_uid from public.vs_players where id = p_id;
  insert into public.vs_plates (player_id, crest, title, plate, mar)
  values (p_id, public.vs_plate_pick(v_uid, 'crest', p_plate->>'crest', 'none'), public.vs_plate_pick(v_uid, 'title', p_plate->>'title', 'none'),
    public.vs_plate_pick(v_uid, 'plate', p_plate->>'plate', 'wood'), public.vs_plate_pick(v_uid, 'marble', p_plate->>'mar', 'brass'))
  on conflict (player_id) do update set crest = excluded.crest, title = excluded.title, plate = excluded.plate, mar = excluded.mar, updated_at = now();
  return json_build_object('ok', true);
end $$;

-- 一個人的名札。沒上傳過的，退回最近一次配對的出場名片
create or replace function public.vs_plate_json(p_id uuid)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('name', p.name, 'rating', p.rating, 'games', p.games,
    'peak', greatest(p.rating, coalesce((select w.peak_rating from public.sp_wallets w where w.uid = p.auth_uid), 0),
                     coalesce((select max(r.peak) from public.vs_season_results r where r.player_id = p.id), 0)),
    'crest', coalesce(t.crest, c.card->'cos'->>'crest'), 'title', coalesce(t.title, c.card->'cos'->>'title'),
    'plate', coalesce(t.plate, c.card->'cos'->>'plate'), 'mar', coalesce(t.mar, c.card->>'mar'))
  from public.vs_players p
  left join public.vs_plates t on t.player_id = p.id
  left join public.vs_cards c on c.player_id = p.id
  where p.id = p_id;
$$;

-- 排行榜上的某一位：榜別＋名次＋名字。名次可能剛好動過，找同名裡離那個名次最近的
create or replace function public.vs_plate_at(p_board text, p_rank int, p_name text)
returns json language plpgsql stable security definer set search_path = public as $$
declare v_id uuid;
begin
  if p_board = 'ladder' then
    select x.id into v_id from (
      select p.id, p.name, row_number() over (order by p.rating desc, p.season_games desc, p.id) as n
      from public.vs_players p where p.season_games > 0) x
    where x.name = p_name and x.n <= 200 order by abs(x.n - p_rank) limit 1;
  elsif p_board = 'weekly' and to_regclass('public.weekly_scores') is not null then
    execute 'select p.id from (
        select s.auth_uid, s.name, row_number() over (order by s.cash desc, s.best_at asc) as n
        from public.weekly_scores s where s.week = public.weekly_now()) x
      join public.vs_players p on p.auth_uid = x.auth_uid
      where x.name = $1 and x.n <= 200 order by abs(x.n - $2) limit 1' into v_id using p_name, p_rank;
  elsif p_board = 'daily' and to_regclass('public.daily_scores') is not null then
    execute 'select p.id from (
        select s.auth_uid, s.name, row_number() over (order by s.pct desc, s.best_at asc) as n
        from public.daily_scores s where s.day = (now() at time zone ''Asia/Taipei'')::date) x
      join public.vs_players p on p.auth_uid = x.auth_uid
      where x.name = $1 and x.n <= 200 order by abs(x.n - $2) limit 1' into v_id using p_name, p_rank;
  elsif p_board = 'endless' and to_regclass('public.endless_scores') is not null then
    execute 'select p.id from (
        select s.auth_uid, s.name, row_number() over (order by s.best_wave desc, s.best_cash desc, s.best_at asc) as n
        from public.endless_scores s) x
      join public.vs_players p on p.auth_uid = x.auth_uid
      where x.name = $1 and x.n <= 200 order by abs(x.n - $2) limit 1' into v_id using p_name, p_rank;
  end if;
  return case when v_id is null then null else public.vs_plate_json(v_id) end;
end $$;

-- 好友的名札：只有已經互加好友的看得到
create or replace function public.vs_plate_friend(p_code text)
returns json language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := public.sp_uid(); v_id uuid;
begin
  select p.id into v_id
  from public.sp_wallets w
  join public.sp_friends f on f.uid = v_uid and f.friend = w.uid
  join public.vs_players p on p.auth_uid = w.uid
  where w.code = upper(btrim(coalesce(p_code, ''))) limit 1;
  return case when v_id is null then null else public.vs_plate_json(v_id) end;
end $$;

revoke execute on function public.vs_plate_pick(uuid, text, text, text), public.vs_plate_json(uuid) from public, anon, authenticated;
revoke execute on function public.vs_plate_save(uuid, text, jsonb), public.vs_plate_at(text, int, text), public.vs_plate_friend(text) from public, anon;
grant execute on function public.vs_plate_save(uuid, text, jsonb), public.vs_plate_at(text, int, text) to anon, authenticated;
grant execute on function public.vs_plate_friend(text) to authenticated;
