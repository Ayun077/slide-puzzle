-- 昭和遊技場 · 伺服器記帳（御用金、擁有物、通行證、儲錢罐）
-- 使用方式：先跑過 ladder.sql、account.sql，再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
--
-- 2026-12-08 拍板：貨幣拆兩種。
--   * 金錠：留在手機，只給單機（打錢、升級、單機彈珠、唱片、關卡與排位入場費）。
--   * 御用金：只在伺服器記帳。用在對戰外觀、通行證付費線獎勵；儲值包、月卡、累計好禮、儲錢罐都給御用金。
--   * 無課也拿得到御用金：線上對戰每場（伺服器自己查 vs_matches）、每日前三場加碼、通行證免費線第 5／10 階。
--   * 擁有物（對戰外觀、頭銜、御守、回饋限定彈珠與零件、當月通行證付費線）都記在這裡，改存檔沒有用。
--
-- 安全設計：
--   * 表全部開 RLS、不給 policy，前端只能呼叫下面的 security definer 函式，而且要登入（authenticated）。
--   * 每一筆御用金增減都寫進 sp_ledger；(帳號, 原因, 參照) 唯一，同一件事不會領兩次。
--   * 價格只看伺服器的 sp_items，手機傳不了價格。
--
-- 還擋不住的（寫在這裡免得忘記）：
--   * 線上對局勝負仍由雙方手機回報（ladder.sql），要等賽後重跑驗證（規格第 4.3 節）才算真的防作弊。
--   * 通行證點數由手機算：改過的用戶端可以一次領完當季的通行證獎勵（每季每階只能領一次，上限固定）。
--   * 連勝成就頭銜（tamaun、yakusha）伺服器沒有連勝資料，仍在手機上判斷。
--
-- 上架前要做：
--   update public.sp_config set val = false where key in ('test_mode', 'allow_import');
--   （test_mode 關掉試玩用的免費解鎖；allow_import 關掉「把手機裡買過的外觀搬上伺服器」）

create table if not exists public.sp_config (
  key text primary key,
  val boolean not null
);
insert into public.sp_config (key, val) values ('test_mode', true), ('allow_import', true) on conflict (key) do nothing;

create table if not exists public.sp_wallets (
  uid         uuid primary key,
  gold        bigint not null default 0 check (gold >= 0),
  piggy       int    not null default 0 check (piggy >= 0),
  spend_total int    not null default 0,         -- 累計儲值（新台幣），之後由 Google Play 收據驗證後加
  peak_rating int    not null default 0,         -- 排位曾經到過的最高分（位階獎勵用，掉下來不收回）
  imported    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.sp_ledger (
  id         bigserial primary key,
  uid        uuid not null,
  delta      bigint not null,
  reason     text not null,
  ref        text not null,
  created_at timestamptz not null default now(),
  unique (uid, reason, ref)
);
create index if not exists sp_ledger_uid_idx on public.sp_ledger (uid, created_at desc);

create table if not exists public.sp_owned (
  uid        uuid not null,
  item       text not null,
  source     text not null,
  created_at timestamptz not null default now(),
  primary key (uid, item)
);

-- 商品目錄：price 有值才買得到；rank = 升上該位階就送（LADDER_TIERS 的索引）；
-- pass_month = 該月通行證付費線滿階送；ach_k/ach_n = 線上場數或勝場達標就送
create table if not exists public.sp_items (
  item       text primary key,
  price      int,
  rank       int,
  pass_month int,
  ach_k      text,
  ach_n      int
);

-- 累計儲值回饋：spend 到了就送（gold = 御用金；item = 擁有物）。spend 0 的新手包御守走購買，不在這裡
create table if not exists public.sp_spend_tiers (
  spend int  not null,
  gold  int,
  item  text,
  primary key (spend)
);

alter table public.sp_config enable row level security;
alter table public.sp_wallets enable row level security;
alter table public.sp_ledger enable row level security;
alter table public.sp_owned enable row level security;
alter table public.sp_items enable row level security;
alter table public.sp_spend_tiers enable row level security;
revoke all on public.sp_config, public.sp_wallets, public.sp_ledger, public.sp_owned, public.sp_items, public.sp_spend_tiers from anon, authenticated;

-- ---------- 目錄（跟 game.js 的 VS_COS、VS_CHARMS、SPEND_REWARDS 對齊；改價格兩邊都要改）----------
insert into public.sp_items (item, price, rank, pass_month, ach_k, ach_n) values
  ('crest:star', 1500, null, null, null, null), ('crest:sakura', 1500, null, null, null, null),
  ('crest:fuku', 2000, null, null, null, null), ('crest:sho', 2500, null, null, null, null),
  ('crest:ryu', 3500, null, null, null, null), ('crest:rai', 4500, null, null, null, null),
  ('crest:mei', null, 4, null, null, null), ('crest:tatsu', null, 5, null, null, null), ('crest:ban', null, 6, null, null, null),
  ('trail:ink', 1500, null, null, null, null), ('trail:spark', 2500, null, null, null, null), ('trail:nishiki', 4000, null, null, null, null),
  ('seal:tenka', 1500, null, null, null, null), ('seal:ippon', 1500, null, null, null, null), ('seal:daisho', 2000, null, null, null, null),
  ('seal:muso', 2500, null, null, null, null), ('seal:senryo', 3000, null, null, null, null),
  ('seal:r_itto', null, 3, null, null, null), ('seal:r_meijin', null, 4, null, null, null),
  ('seal:r_tatsujin', null, 5, null, null, null), ('seal:r_bancho', null, 6, null, null, null),
  ('title:joren', null, null, null, 'games', 10), ('title:kanban', null, null, null, 'wins', 20),
  ('title:t_itto', null, 3, null, null, null), ('title:t_meijin', null, 4, null, null, null),
  ('title:t_tatsujin', null, 5, null, null, null), ('title:t_bancho', null, 6, null, null, null),
  ('title:s_01', null, null, 1, null, null), ('title:s_02', null, null, 2, null, null), ('title:s_03', null, null, 3, null, null),
  ('title:s_04', null, null, 4, null, null), ('title:s_05', null, null, 5, null, null), ('title:s_06', null, null, 6, null, null),
  ('title:s_07', null, null, 7, null, null), ('title:s_08', null, null, 8, null, null), ('title:s_09', null, null, 9, null, null),
  ('title:s_10', null, null, 10, null, null), ('title:s_11', null, null, 11, null, null), ('title:s_12', null, null, 12, null, null)
on conflict (item) do update set price = excluded.price, rank = excluded.rank, pass_month = excluded.pass_month, ach_k = excluded.ach_k, ach_n = excluded.ach_n;

insert into public.sp_spend_tiers (spend, gold, item) values
  (150, 300, null), (300, 600, null), (1000, null, 'charm:toll'), (1500, 1200, null), (3000, null, 'charm:free'),
  (4000, 2400, null), (5000, null, 'gpart:senryo'), (6500, 3000, null), (8000, null, 'charm:spare'),
  (10000, null, 'marble:kinshachi'), (12500, 4800, null), (18000, null, 'charm:bell'), (22000, 7200, null),
  (25000, null, 'gpart:raiko'), (30000, 9000, null), (40000, 12000, null), (45000, null, 'marble:goyo'), (50000, null, 'charm:chest')
on conflict (spend) do update set gold = excluded.gold, item = excluded.item;

-- ---------- 內部工具 ----------
create or replace function public.sp_cfg(p_key text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select val from public.sp_config where key = p_key), false);
$$;

create or replace function public.sp_uid()
returns uuid language plpgsql stable security definer set search_path = public as $$
declare v uuid := auth.uid();
begin
  if v is null then raise exception 'not signed in'; end if;
  return v;
end $$;

-- 這個帳號的錢包（沒有就建一個），鎖住這一列
create or replace function public.sp_wallet_lock(p_uid uuid)
returns public.sp_wallets language plpgsql volatile security definer set search_path = public as $$
declare w public.sp_wallets;
begin
  insert into public.sp_wallets (uid) values (p_uid) on conflict (uid) do nothing;
  select * into w from public.sp_wallets where uid = p_uid for update;
  return w;
end $$;

-- 加減御用金並記帳；同一件事（reason + ref）只會成功一次。回傳實際入帳的數字（重複就回 0）
create or replace function public.sp_add_gold(p_uid uuid, p_delta bigint, p_reason text, p_ref text)
returns bigint language plpgsql volatile security definer set search_path = public as $$
declare n int;
begin
  if p_delta = 0 then return 0; end if;
  insert into public.sp_ledger (uid, delta, reason, ref) values (p_uid, p_delta, p_reason, p_ref)
  on conflict (uid, reason, ref) do nothing;
  get diagnostics n = row_count;
  if n = 0 then return 0; end if;
  update public.sp_wallets set gold = gold + p_delta, updated_at = now() where uid = p_uid;
  return p_delta;
end $$;

create or replace function public.sp_give(p_uid uuid, p_item text, p_source text)
returns boolean language plpgsql volatile security definer set search_path = public as $$
declare n int;
begin
  insert into public.sp_owned (uid, item, source) values (p_uid, p_item, p_source) on conflict do nothing;
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- 台北時間的今天與本月（通行證季別、每日加碼用）
create or replace function public.sp_today() returns date language sql stable as $$ select (now() at time zone 'Asia/Taipei')::date; $$;
create or replace function public.sp_season() returns text language sql stable as $$ select to_char(now() at time zone 'Asia/Taipei', 'YYYY-MM'); $$;

-- 錢包現況（給手機）
create or replace function public.sp_state(p_uid uuid, p_gained json)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'gold', w.gold, 'piggy', w.piggy, 'spend', w.spend_total, 'peak', w.peak_rating,
    'owned', coalesce((select json_agg(o.item order by o.item) from public.sp_owned o where o.uid = p_uid), '[]'::json),
    'season', public.sp_season(),
    'pass_claims', coalesce((select json_agg(l.ref) from public.sp_ledger l where l.uid = p_uid and l.reason in ('pass', 'pass_item') and l.ref like public.sp_season() || ':%'), '[]'::json),
    'test', public.sp_cfg('test_mode'),
    'import_ok', public.sp_cfg('allow_import') and not w.imported,
    'gained', p_gained)
  from public.sp_wallets w where w.uid = p_uid;
$$;

-- ---------- 給手機呼叫 ----------

-- 同步：領線上對戰獎勵、位階與成就獎勵、累計儲值回饋，回傳錢包現況與這次新拿到的東西
-- 對戰獎勵：每場已結算、沒被「同對手每日上限」擋下的線上對局，贏 10、和 7、輸 5；台北時間每天前 3 場各再 +20；
--          贏的場次另外往儲錢罐存 60（上限 3,000）。只看最近 14 天的對局。
create or replace function public.sp_sync()
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid  uuid := public.sp_uid();
  w      public.sp_wallets;
  p      public.vs_players;
  m      record;
  v_got  bigint := 0;
  v_pig  int := 0;
  v_items text[] := '{}';
  v_day  int;
  v_tier int := -1;
  v_tiers int[] := array[0, 900, 1050, 1200, 1350, 1500, 1700];
  it     record;
  st     record;
  v_add  bigint;
begin
  w := public.sp_wallet_lock(v_uid);
  select * into p from public.vs_players where auth_uid = v_uid;

  if p.id is not null then
    for m in
      select x.match_id, x.winner_id, x.created_at from public.vs_matches x
      where (x.player_a = p.id or x.player_b = p.id) and not x.capped and x.created_at > now() - interval '14 days'
        and not exists (select 1 from public.sp_ledger l where l.uid = v_uid and l.reason = 'match' and l.ref = x.match_id)
      order by x.created_at
    loop
      v_add := public.sp_add_gold(v_uid, case when m.winner_id = p.id then 10 when m.winner_id is null then 7 else 5 end, 'match', m.match_id);
      if v_add > 0 then
        v_got := v_got + v_add;
        select count(*) into v_day from public.sp_ledger l
          where l.uid = v_uid and l.reason = 'match_daily' and l.ref like ((m.created_at at time zone 'Asia/Taipei')::date)::text || ':%';
        if v_day < 3 then
          v_got := v_got + public.sp_add_gold(v_uid, 20, 'match_daily', ((m.created_at at time zone 'Asia/Taipei')::date)::text || ':' || m.match_id);
        end if;
        if m.winner_id = p.id then
          update public.sp_wallets set piggy = least(3000, piggy + 60) where uid = v_uid;
          v_pig := v_pig + 60;
        end if;
      end if;
    end loop;

    -- 位階獎勵：曾經到過的最高分以下的都送
    if p.games > 0 then
      update public.sp_wallets set peak_rating = greatest(peak_rating, p.rating) where uid = v_uid returning * into w;
      for i in reverse 7..1 loop
        if w.peak_rating >= v_tiers[i] then v_tier := i - 1; exit; end if;
      end loop;
    end if;
    for it in select s.item from public.sp_items s
      where (s.rank is not null and s.rank <= v_tier)
         or (s.ach_k = 'games' and p.games >= s.ach_n)
         or (s.ach_k = 'wins' and p.wins >= s.ach_n)
    loop
      if public.sp_give(v_uid, it.item, 'rank') then v_items := v_items || it.item; end if;
    end loop;
  end if;

  -- 累計儲值回饋
  select * into w from public.sp_wallets where uid = v_uid;
  for st in select * from public.sp_spend_tiers t where t.spend <= w.spend_total order by t.spend loop
    if st.gold is not null then v_got := v_got + public.sp_add_gold(v_uid, st.gold, 'spend', st.spend::text); end if;
    if st.item is not null and public.sp_give(v_uid, st.item, 'spend') then v_items := v_items || st.item; end if;
  end loop;

  return public.sp_state(v_uid, json_build_object('gold', v_got, 'piggy', v_pig, 'items', to_json(v_items)));
end $$;

-- 用御用金買目錄上的東西
create or replace function public.sp_buy(p_item text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  w     public.sp_wallets;
  v_price int;
begin
  select price into v_price from public.sp_items where item = p_item;
  if v_price is null then raise exception 'not for sale'; end if;
  w := public.sp_wallet_lock(v_uid);
  if exists (select 1 from public.sp_owned where uid = v_uid and item = p_item) then raise exception 'already owned'; end if;
  if w.gold < v_price then raise exception 'not enough gold'; end if;
  perform public.sp_add_gold(v_uid, -v_price, 'buy', p_item);
  perform public.sp_give(v_uid, p_item, 'buy');
  return public.sp_state(v_uid, json_build_object('items', json_build_array(p_item)));
end $$;

-- 通行證領獎：p_track 'f' 免費線 / 'p' 付費線，p_tier 從 0 數。只能領本季（台北時間的這個月）
-- 免費線只有第 5、10 階（索引 4、9）給御用金，其餘免費線是金錠、在手機上發。付費線要先擁有 'pass:<季>'
create or replace function public.sp_pass_claim(p_season text, p_track text, p_tier int)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid  uuid := public.sp_uid();
  v_free int[] := array[0, 0, 0, 0, 50, 0, 0, 0, 0, 100];
  v_paid int[] := array[200, 200, 250, 250, 300, 300, 350, 350, 400, 0];
  v_amt  int;
  v_ref  text;
  v_title text;
begin
  if p_season is distinct from public.sp_season() then raise exception 'season over'; end if;
  if p_tier is null or p_tier < 0 or p_tier > 9 then raise exception 'bad tier'; end if;
  perform public.sp_wallet_lock(v_uid);
  v_ref := p_season || ':' || p_track || ':' || p_tier;
  if p_track = 'f' then
    v_amt := v_free[p_tier + 1];
    if v_amt = 0 then raise exception 'not a gold tier'; end if;
    perform public.sp_add_gold(v_uid, v_amt, 'pass', v_ref);
  elsif p_track = 'p' then
    if not exists (select 1 from public.sp_owned where uid = v_uid and item = 'pass:' || p_season) then raise exception 'pass not owned'; end if;
    v_amt := v_paid[p_tier + 1];
    if v_amt > 0 then
      perform public.sp_add_gold(v_uid, v_amt, 'pass', v_ref);
    else
      select item into v_title from public.sp_items where pass_month = split_part(p_season, '-', 2)::int;
      insert into public.sp_ledger (uid, delta, reason, ref) values (v_uid, 0, 'pass_item', v_ref) on conflict do nothing;
      if v_title is not null then perform public.sp_give(v_uid, v_title, 'pass'); end if;
    end if;
  else
    raise exception 'bad track';
  end if;
  return public.sp_state(v_uid, null);
end $$;

-- 舊玩家一次性搬家：把手機裡已經買過的對戰外觀搬上伺服器（只收目錄上買得到的東西，不給御用金）
create or replace function public.sp_import(p_items text[])
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  w     public.sp_wallets;
  v_items text[] := '{}';
  it    record;
begin
  w := public.sp_wallet_lock(v_uid);
  if not public.sp_cfg('allow_import') then raise exception 'import closed'; end if;
  if w.imported then return public.sp_state(v_uid, null); end if;
  for it in select s.item from public.sp_items s where s.price is not null and s.item = any(coalesce(p_items, '{}')) loop
    if public.sp_give(v_uid, it.item, 'import') then v_items := v_items || it.item; end if;
  end loop;
  update public.sp_wallets set imported = true where uid = v_uid;
  return public.sp_state(v_uid, json_build_object('items', to_json(v_items)));
end $$;

-- ---------- 試玩期間（sp_config.test_mode = true）才能用；上架前關掉 ----------

-- 御守、回饋限定彈珠與零件：點一下拿來試用，再點一下收回
create or replace function public.sp_test_toggle(p_item text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := public.sp_uid();
begin
  if not public.sp_cfg('test_mode') then raise exception 'test mode off'; end if;
  if p_item !~ '^(charm|marble|gpart):[a-z_]+$' then raise exception 'bad item'; end if;
  perform public.sp_wallet_lock(v_uid);
  if exists (select 1 from public.sp_owned where uid = v_uid and item = p_item) then
    delete from public.sp_owned where uid = v_uid and item = p_item;
  else
    perform public.sp_give(v_uid, p_item, 'test');
  end if;
  return public.sp_state(v_uid, null);
end $$;

-- 開通本季通行證付費線
create or replace function public.sp_test_pass()
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := public.sp_uid();
begin
  if not public.sp_cfg('test_mode') then raise exception 'test mode off'; end if;
  perform public.sp_wallet_lock(v_uid);
  perform public.sp_give(v_uid, 'pass:' || public.sp_season(), 'test');
  return public.sp_state(v_uid, null);
end $$;

-- 打開儲錢罐
create or replace function public.sp_test_piggy()
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  w     public.sp_wallets;
begin
  if not public.sp_cfg('test_mode') then raise exception 'test mode off'; end if;
  w := public.sp_wallet_lock(v_uid);
  if w.piggy <= 0 then raise exception 'empty'; end if;
  perform public.sp_add_gold(v_uid, w.piggy, 'piggy', now()::text);
  update public.sp_wallets set piggy = 0 where uid = v_uid;
  return public.sp_state(v_uid, json_build_object('gold', w.piggy));
end $$;

-- 領 1,000 御用金試買外觀（每 10 分鐘一次）
create or replace function public.sp_test_gold()
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := public.sp_uid();
begin
  if not public.sp_cfg('test_mode') then raise exception 'test mode off'; end if;
  perform public.sp_wallet_lock(v_uid);
  if exists (select 1 from public.sp_ledger where uid = v_uid and reason = 'test' and created_at > now() - interval '10 minutes') then
    raise exception 'too often';
  end if;
  perform public.sp_add_gold(v_uid, 1000, 'test', now()::text);
  return public.sp_state(v_uid, json_build_object('gold', 1000));
end $$;

-- ---------- 權限 ----------
revoke execute on function public.sp_cfg(text) from public, anon, authenticated;
revoke execute on function public.sp_uid() from public, anon, authenticated;
revoke execute on function public.sp_wallet_lock(uuid) from public, anon, authenticated;
revoke execute on function public.sp_add_gold(uuid, bigint, text, text) from public, anon, authenticated;
revoke execute on function public.sp_give(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.sp_state(uuid, json) from public, anon, authenticated;
revoke execute on function public.sp_sync() from public, anon;
revoke execute on function public.sp_buy(text) from public, anon;
revoke execute on function public.sp_pass_claim(text, text, int) from public, anon;
revoke execute on function public.sp_import(text[]) from public, anon;
revoke execute on function public.sp_test_toggle(text) from public, anon;
revoke execute on function public.sp_test_pass() from public, anon;
revoke execute on function public.sp_test_piggy() from public, anon;
revoke execute on function public.sp_test_gold() from public, anon;
grant execute on function public.sp_sync() to authenticated;
grant execute on function public.sp_buy(text) to authenticated;
grant execute on function public.sp_pass_claim(text, text, int) to authenticated;
grant execute on function public.sp_import(text[]) to authenticated;
grant execute on function public.sp_test_toggle(text) to authenticated;
grant execute on function public.sp_test_pass() to authenticated;
grant execute on function public.sp_test_piggy() to authenticated;
grant execute on function public.sp_test_gold() to authenticated;
