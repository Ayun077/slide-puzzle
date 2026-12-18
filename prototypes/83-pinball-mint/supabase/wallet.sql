-- 昭和遊技場 · 伺服器記帳（御用金、擁有物、通行證、儲錢罐）
-- 使用方式：先跑過 ladder.sql、account.sql，再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
--
-- 2026-12-08 拍板：貨幣拆兩種。
--   * 金錠：留在手機，只給單機（打錢、升級、單機彈珠、唱片、關卡與排位入場費）。
--   * 御用金：只在伺服器記帳。用在對戰外觀、通行證付費線獎勵；儲值包、月卡、累計好禮、儲錢罐都給御用金。
--   * 無課也拿得到御用金：線上對戰每場（伺服器自己查 vs_matches）、每日前三場加碼、通行證免費線第 5／10 階。
--   * 擁有物（對戰外觀、頭銜、御守、回饋限定彈珠與零件、當月通行證付費線）都記在這裡，改存檔沒有用。
--
-- 2026-12-08 加的御用金用途：
--   * 新外觀 12 款（蝶舞、花火、紅葉、雪華、花吹雪…）：原本做成季節限定，使用者嫌四季輪替太久，改成一般商品隨時可買。
--     sp_items.q（限定季別）欄位保留但目前沒有商品使用。
--   * 送外觀給朋友：每個錢包有 6 碼送禮碼（sp_wallets.code）。用御用金照原價買下送人，每天最多送 3 次，對方已有的不能送。
--   * 排位入場費改付御用金：sp_pay_fee 依伺服器上的積分算費用（跟 game.js 的 LADDER_FEES 一樣），同一場只扣一次。
--   * 好友名冊（2026-12-08）：輸入送禮碼就互相加為好友（上限 50 人），看得到對方的位階、是否在線、開著的房號。
--     在線 = 5 分鐘內有同步；房號 = 對方開房後 15 分鐘內、還沒人加入。
--   * 御用金換金錠：1 比 5，不設上限（使用者 2026-12-13 從 1:1 改）。倍率由手機端乘，這裡只記花掉的御用金。金錠在手機上，所以伺服器記「這支手機（裝置碼）累計換了多少」，
--     手機收到後自己補差額：回應掉了下次同步會補；換手機、清資料是新的裝置碼，不會重領。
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
-- 2026-12-11 起預設關閉（正式上架）：
--   test_mode    試玩用的免費解鎖（御守、通行證、撲滿、金錠）
--   allow_import 「把手機裡買過的外觀搬上伺服器」：手機說有什麼就給什麼，改過的用戶端能白拿整份外觀目錄
-- 已經建好的資料庫不會被下面的 insert 改到，要另外跑一次：
--   update public.sp_config set val = false where key in ('test_mode', 'allow_import');
-- 本機測試要打開時：
--   update public.sp_config set val = true where key = 'test_mode';

create table if not exists public.sp_config (
  key text primary key,
  val boolean not null
);
insert into public.sp_config (key, val) values ('test_mode', false), ('allow_import', false) on conflict (key) do nothing;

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
  ach_n      int,
  q          int                                  -- 限定季別（0 春 1 夏 2 秋 3 冬，台北時間）；目前沒有商品使用
);
alter table public.sp_items add column if not exists q int;
alter table public.sp_wallets add column if not exists code text;
create unique index if not exists sp_wallets_code_idx on public.sp_wallets (code) where code is not null;

-- 送禮紀錄：收禮的人下次同步時看到一次（seen）
create table if not exists public.sp_gifts (
  id         bigserial primary key,
  from_uid   uuid not null,
  to_uid     uuid not null,
  item       text not null,
  seen       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists sp_gifts_to_idx on public.sp_gifts (to_uid) where not seen;
create index if not exists sp_gifts_from_idx on public.sp_gifts (from_uid, created_at desc);

-- 好友：雙向各存一列（A 加 B 就寫 A→B 與 B→A）
create table if not exists public.sp_friends (
  uid        uuid not null,
  friend     uuid not null,
  created_at timestamptz not null default now(),
  primary key (uid, friend)
);
alter table public.sp_wallets add column if not exists seen_at timestamptz;   -- 最後一次同步（好友看在線用）
alter table public.sp_wallets add column if not exists room text;             -- 開著的線上對戰房號（4 位數）
alter table public.sp_wallets add column if not exists room_at timestamptz;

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
alter table public.sp_gifts enable row level security;
alter table public.sp_friends enable row level security;
revoke all on public.sp_config, public.sp_wallets, public.sp_ledger, public.sp_owned, public.sp_items, public.sp_spend_tiers, public.sp_gifts, public.sp_friends from anon, authenticated;

-- ---------- 目錄（跟 game.js 的 VS_COS、VS_CHARMS、SPEND_REWARDS 對齊；改價格兩邊都要改）----------
insert into public.sp_items (item, price, rank, pass_month, ach_k, ach_n) values
  ('crest:star', 800, null, null, null, null), ('crest:sakura', 800, null, null, null, null),
  ('crest:fuku', 2000, null, null, null, null), ('crest:sho', 2500, null, null, null, null),
  ('crest:ryu', 3500, null, null, null, null), ('crest:rai', 4500, null, null, null, null),
  ('crest:mei', null, 4, null, null, null), ('crest:tatsu', null, 5, null, null, null), ('crest:ban', null, 6, null, null, null),
  ('trail:ink', 800, null, null, null, null), ('trail:spark', 2500, null, null, null, null), ('trail:nishiki', 4000, null, null, null, null),
  ('seal:tenka', 800, null, null, null, null), ('seal:ippon', 800, null, null, null, null), ('seal:daisho', 2000, null, null, null, null),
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

-- 名札款式（木紋是預設款，瀨戶青瓷、老舖看板是單機掙的，都不在這裡）
insert into public.sp_items (item, price) values
  ('plate:aizome', 800), ('plate:take', 1500), ('plate:washi', 2000), ('plate:kuro', 2500), ('plate:shu', 3000), ('plate:raden', 4500)
on conflict (item) do update set price = excluded.price;

-- 四季主題外觀（id 前綴 q_ 是當初做季節限定留下的；現在一般販售，q 一律 null）
insert into public.sp_items (item, price, q) values
  ('crest:q_cho', 3000, null), ('trail:q_fubuki', 3000, null), ('seal:q_hanami', 2500, null),
  ('crest:q_hanabi', 3000, null), ('trail:q_hotaru', 3000, null), ('seal:q_matsuri', 2500, null),
  ('crest:q_momiji', 3000, null), ('trail:q_ochiba', 3000, null), ('seal:q_tsukimi', 2500, null),
  ('crest:q_yuki', 3000, null), ('trail:q_konayuki', 3000, null), ('seal:q_yukimi', 2500, null)
on conflict (item) do update set price = excluded.price, q = excluded.q;

-- 2026-12-09 門檻全部 x0.2（封頂 NT$10,000）；先清掉舊門檻，免得重跑時留下舊列
delete from public.sp_spend_tiers;
insert into public.sp_spend_tiers (spend, gold, item) values
  (30, 300, null), (60, 600, null), (150, null, 'relic:banner'), (200, null, 'charm:toll'), (300, 1200, null), (450, null, 'relic:pouch'), (600, null, 'charm:free'),
  (800, 2400, null), (1000, null, 'gpart:senryo'), (1300, 3000, null), (1600, null, 'charm:spare'),
  (2000, null, 'marble:kinshachi'), (2500, null, 'relic:hammer'), (3600, null, 'charm:bell'), (4400, null, 'relic:bulwark'),
  (5000, null, 'gpart:raiko'), (6000, 9000, null), (8000, null, 'relic:rake'), (9000, null, 'marble:goyo'), (10000, null, 'charm:chest')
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
  if w.code is null then
    w.code := public.sp_new_code();
    update public.sp_wallets set code = w.code where uid = p_uid;
  end if;
  return w;
end $$;

-- 6 碼送禮碼（不用 0、O、1、I 這些容易看錯的字）
create or replace function public.sp_new_code()
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v text;
begin
  loop
    v := '';
    for i in 1..6 loop v := v || substr(a, 1 + floor(random() * length(a))::int, 1); end loop;
    exit when not exists (select 1 from public.sp_wallets where code = v);
  end loop;
  return v;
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
-- 季節限定用的季：0 春（3–5 月）1 夏 2 秋 3 冬（12–2 月）
create or replace function public.sp_quarter() returns int language sql stable as $$
  select ((extract(month from now() at time zone 'Asia/Taipei')::int + 9) % 12) / 3;
$$;
create or replace function public.sp_day_start() returns timestamptz language sql stable as $$
  select (public.sp_today()::timestamp) at time zone 'Asia/Taipei';
$$;
-- 排位名字（送禮時讓雙方知道是誰）
create or replace function public.sp_name(p_uid uuid) returns text language sql stable security definer set search_path = public as $$
  select coalesce((select name from public.vs_players where auth_uid = p_uid), '無名氏');
$$;

-- 錢包現況（給手機）
create or replace function public.sp_state(p_uid uuid, p_gained json)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'fee_rate', 5, 'gold', w.gold, 'piggy', w.piggy, 'spend', w.spend_total, 'peak', w.peak_rating,
    'owned', coalesce((select json_agg(o.item order by o.item) from public.sp_owned o where o.uid = p_uid), '[]'::json),
    'season', public.sp_season(),
    'pass_claims', coalesce((select json_agg(l.ref) from public.sp_ledger l where l.uid = p_uid and l.reason in ('pass', 'pass_item') and l.ref like public.sp_season() || ':%'), '[]'::json),
    'test', public.sp_cfg('test_mode'),
    'import_ok', public.sp_cfg('allow_import') and not w.imported,
    'code', w.code,
    'quarter', public.sp_quarter(),
    'xch_today', (select coalesce(-sum(l.delta), 0) from public.sp_ledger l where l.uid = p_uid and l.reason = 'exchange' and l.created_at >= public.sp_day_start()),
    'gifts_today', (select count(*) from public.sp_gifts g where g.from_uid = p_uid and g.created_at >= public.sp_day_start()),
    'gained', p_gained)
  from public.sp_wallets w where w.uid = p_uid;
$$;

-- ---------- 給手機呼叫 ----------

-- 同步：領線上對戰獎勵、位階與成就獎勵、累計儲值回饋，回傳錢包現況與這次新拿到的東西
-- 對戰獎勵：每場已結算、沒被「同對手每日上限」擋下的線上對局，贏 10、和 7、輸 5；台北時間每天前 3 場各再 +20；
--          贏的場次另外往儲錢罐存 30（上限 1,000）。只看最近 14 天的對局。
create or replace function public.sp_sync(p_dev text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid  uuid := public.sp_uid();
  v_gifts json;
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
  update public.sp_wallets set seen_at = now() where uid = v_uid;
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
        -- 儲錢罐 2026-12-15 拿掉：勝場不再往罐子存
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

  -- 朋友送的禮：回傳一次就標成已看
  select json_agg(json_build_object('item', g.item, 'from', public.sp_name(g.from_uid)) order by g.id) into v_gifts
    from public.sp_gifts g where g.to_uid = v_uid and not g.seen;
  update public.sp_gifts set seen = true where to_uid = v_uid and not seen;

  return public.sp_state_dev(v_uid, json_build_object('gold', v_got, 'piggy', v_pig, 'items', to_json(v_items), 'gifts', coalesce(v_gifts, '[]'::json)), p_dev);
end $$;
-- 舊版手機不帶裝置碼
create or replace function public.sp_sync()
returns json language plpgsql volatile security definer set search_path = public as $$ begin return public.sp_sync(null::text); end $$;

-- 用御用金買目錄上的東西
create or replace function public.sp_buy(p_item text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  w     public.sp_wallets;
  v_price int;
  v_q     int;
begin
  select price, q into v_price, v_q from public.sp_items where item = p_item;
  if v_price is null then raise exception 'not for sale'; end if;
  if v_q is not null and v_q <> public.sp_quarter() then raise exception 'not in season'; end if;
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
  for it in select s.item from public.sp_items s where s.price is not null and s.q is null and s.item = any(coalesce(p_items, '{}')) loop
    if public.sp_give(v_uid, it.item, 'import') then v_items := v_items || it.item; end if;
  end loop;
  update public.sp_wallets set imported = true where uid = v_uid;
  return public.sp_state(v_uid, json_build_object('items', to_json(v_items)));
end $$;

-- 錢包現況＋這支手機（裝置碼）累計換了多少金錠
create or replace function public.sp_state_dev(p_uid uuid, p_gained json, p_dev text)
returns json language sql stable security definer set search_path = public as $$
  select case when p_dev ~ '^[A-Za-z0-9]{8,40}$'
    then (public.sp_state(p_uid, p_gained)::jsonb || jsonb_build_object('gem_out',
      (select coalesce(-sum(l.delta), 0) from public.sp_ledger l where l.uid = p_uid and l.reason = 'exchange' and l.ref like p_dev || ':%')))::json
    else public.sp_state(p_uid, p_gained) end;
$$;

-- 御用金換金錠：p_n 是要花的御用金（手機端 ×5 變金錠），10 的倍數，不設上限（只看餘額）
create or replace function public.sp_exchange(p_n int, p_dev text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  w     public.sp_wallets;
begin
  if p_dev is null or p_dev !~ '^[A-Za-z0-9]{8,40}$' then raise exception 'bad device'; end if;
  if p_n is null or p_n < 10 or p_n % 10 <> 0 then raise exception 'bad amount'; end if;
  w := public.sp_wallet_lock(v_uid);
  if w.gold < p_n then raise exception 'not enough gold'; end if;
  perform public.sp_add_gold(v_uid, -p_n, 'exchange', p_dev || ':' || md5(random()::text || clock_timestamp()::text));
  return public.sp_state_dev(v_uid, json_build_object('gems', p_n), p_dev);
end $$;

-- 排位入場費改付御用金：1 御用金抵 5 金錠，費用照伺服器上的積分算（跟 game.js 的 LADDER_TIERS／LADDER_FEES 一樣），同一場只扣一次
create or replace function public.sp_pay_fee(p_match text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid  uuid := public.sp_uid();
  w      public.sp_wallets;
  p      public.vs_players;
  v_tiers int[] := array[0, 900, 1050, 1200, 1350, 1500, 1700];
  v_fees  int[] := array[0, 0, 40, 100, 200, 300, 500];
  v_fee  int := 0;
  v_paid bigint;
begin
  if p_match is null or length(p_match) < 6 or length(p_match) > 64 then raise exception 'bad match id'; end if;
  select * into p from public.vs_players where auth_uid = v_uid;
  if p.id is null then raise exception 'not ranked'; end if;
  for i in reverse 7..1 loop
    if p.rating >= v_tiers[i] then v_fee := v_fees[i]; exit; end if;
  end loop;
  v_fee := ceil(v_fee / 5.0); -- 御用金 1 抵 5 金錠（手機端看 sp_state 的 fee_rate）
  w := public.sp_wallet_lock(v_uid);
  if v_fee > 0 then
    if exists (select 1 from public.sp_ledger where uid = v_uid and reason = 'fee' and ref = p_match) then
      return public.sp_state(v_uid, json_build_object('fee', 0));
    end if;
    if w.gold < v_fee then raise exception 'not enough gold'; end if;
    v_paid := -public.sp_add_gold(v_uid, -v_fee, 'fee', p_match);
  end if;
  return public.sp_state(v_uid, json_build_object('fee', coalesce(v_paid, 0)));
end $$;

-- 送禮前查對方：名字、已經有哪些外觀（有的不能送）
create or replace function public.sp_gift_peek(p_code text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  v_to  uuid;
begin
  select uid into v_to from public.sp_wallets where code = upper(btrim(coalesce(p_code, '')));
  if v_to is null then raise exception 'no such code'; end if;
  if v_to = v_uid then raise exception 'gift self'; end if;
  return json_build_object('code', upper(btrim(p_code)), 'name', public.sp_name(v_to),
    'owned', coalesce((select json_agg(o.item) from public.sp_owned o where o.uid = v_to and o.item ~ '^(crest|trail|seal|plate):'), '[]'::json));
end $$;

-- 最近線上對戰過的對手（送禮用；最多 6 位）。對手還沒有錢包就幫他建一個，才有送禮碼
create or replace function public.sp_gift_opps()
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  me    public.vs_players;
  r     record;
  v_out json[] := '{}';
  w     public.sp_wallets;
begin
  select * into me from public.vs_players where auth_uid = v_uid;
  if me.id is null then return '[]'::json; end if;
  for r in
    select o.auth_uid, o.name, max(m.created_at) as at
    from public.vs_matches m
    join public.vs_players o on o.id = case when m.player_a = me.id then m.player_b else m.player_a end
    where (m.player_a = me.id or m.player_b = me.id) and o.auth_uid is not null and o.auth_uid <> v_uid
      and m.created_at > now() - interval '30 days'
    group by o.auth_uid, o.name
    order by max(m.created_at) desc
    limit 6
  loop
    insert into public.sp_wallets (uid) values (r.auth_uid) on conflict (uid) do nothing;
    select * into w from public.sp_wallets where uid = r.auth_uid;
    if w.code is null then
      w.code := public.sp_new_code();
      update public.sp_wallets set code = w.code where uid = r.auth_uid and code is null;
      select * into w from public.sp_wallets where uid = r.auth_uid;
    end if;
    v_out := v_out || json_build_object('code', w.code, 'name', r.name);
  end loop;
  return to_json(v_out);
end $$;

-- 送外觀：照原價扣自己的御用金，東西直接進對方的擁有物；每天最多送 3 次；對方已有、自己送自己都不行
create or replace function public.sp_gift(p_code text, p_item text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  w     public.sp_wallets;
  v_to  uuid;
  v_price int;
  v_q   int;
begin
  select uid into v_to from public.sp_wallets where code = upper(btrim(coalesce(p_code, '')));
  if v_to is null then raise exception 'no such code'; end if;
  if v_to = v_uid then raise exception 'gift self'; end if;
  if p_item !~ '^(crest|trail|seal|plate):' then raise exception 'not for sale'; end if;
  select price, q into v_price, v_q from public.sp_items where item = p_item;
  if v_price is null then raise exception 'not for sale'; end if;
  if v_q is not null and v_q <> public.sp_quarter() then raise exception 'not in season'; end if;
  w := public.sp_wallet_lock(v_uid);
  if (select count(*) from public.sp_gifts where from_uid = v_uid and created_at >= public.sp_day_start()) >= 3 then
    raise exception 'gift limit';
  end if;
  if exists (select 1 from public.sp_owned where uid = v_to and item = p_item) then raise exception 'they own it'; end if;
  if w.gold < v_price then raise exception 'not enough gold'; end if;
  if public.sp_add_gold(v_uid, -v_price, 'gift', p_item || ':' || v_to::text) = 0 then raise exception 'they own it'; end if;
  perform public.sp_give(v_to, p_item, 'gift');
  insert into public.sp_gifts (from_uid, to_uid, item) values (v_uid, v_to, p_item);
  return public.sp_state(v_uid, json_build_object('gift_to', public.sp_name(v_to), 'gift_item', p_item));
end $$;

-- ---------- 好友名冊 ----------
-- 名冊：自己的送禮碼＋每位好友的名字、積分、在線、開著的房號（在線的排前面）
create or replace function public.sp_friend_list()
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  w     public.sp_wallets;
begin
  w := public.sp_wallet_lock(v_uid);
  update public.sp_wallets set seen_at = now() where uid = v_uid;
  return json_build_object('code', w.code, 'max', 50,
    'friends', coalesce((select json_agg(x order by x.online desc, x.room is null, x.name) from (
      select fw.code, public.sp_name(f.friend) as name, p.rating, coalesce(p.games, 0) as games, coalesce(p.wins, 0) as wins,
        coalesce(fw.seen_at > now() - interval '5 minutes', false) as online,
        case when fw.room_at > now() - interval '15 minutes' then fw.room end as room
      from public.sp_friends f
      join public.sp_wallets fw on fw.uid = f.friend
      left join public.vs_players p on p.auth_uid = f.friend
      where f.uid = v_uid) x), '[]'::json));
end $$;

-- 用送禮碼加好友（直接互相加）。已經是好友就當作成功
create or replace function public.sp_friend_add(p_code text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  v_to  uuid;
begin
  perform public.sp_wallet_lock(v_uid);
  select uid into v_to from public.sp_wallets where code = upper(btrim(coalesce(p_code, '')));
  if v_to is null then raise exception 'no such code'; end if;
  if v_to = v_uid then raise exception 'friend self'; end if;
  if not exists (select 1 from public.sp_friends where uid = v_uid and friend = v_to) then
    if (select count(*) from public.sp_friends where uid = v_uid) >= 50 then raise exception 'friend limit'; end if;
    if (select count(*) from public.sp_friends where uid = v_to) >= 50 then raise exception 'their friends full'; end if;
    insert into public.sp_friends (uid, friend) values (v_uid, v_to), (v_to, v_uid) on conflict do nothing;
  end if;
  return public.sp_friend_list();
end $$;

-- 用名字找人加好友（2026-12-09）：名字不唯一，回傳最多 8 位讓玩家看位階分辨；
-- 完全同名排最前，再來是名字開頭相同、名字包含。輸入剛好是好友碼也找得到
create or replace function public.sp_friend_find(p_q text)
returns json language plpgsql stable security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  v_q   text := left(btrim(coalesce(p_q, '')), 12);
  v_pat text;
begin
  if v_q = '' then return '[]'::json; end if;
  v_pat := replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_');
  return coalesce((select json_agg(x) from (
    select w.code, p.name, p.rating, coalesce(p.games, 0) as games,
      coalesce(w.seen_at > now() - interval '5 minutes', false) as online,
      exists (select 1 from public.sp_friends f where f.uid = v_uid and f.friend = w.uid) as friend
    from public.vs_players p
    join public.sp_wallets w on w.uid = p.auth_uid
    where p.auth_uid is not null and p.auth_uid <> v_uid and w.code is not null
      and (p.name ilike '%' || v_pat || '%' or w.code = upper(v_q))
    order by (lower(p.name) = lower(v_q) or w.code = upper(v_q)) desc,
      (p.name ilike v_pat || '%') desc, (w.seen_at > now() - interval '5 minutes') desc nulls last,
      p.games desc, p.name
    limit 8) x), '[]'::json);
end $$;
revoke execute on function public.sp_friend_find(text) from public, anon;
grant execute on function public.sp_friend_find(text) to authenticated;

-- 刪好友（兩邊都刪）
create or replace function public.sp_friend_remove(p_code text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  v_to  uuid;
begin
  select uid into v_to from public.sp_wallets where code = upper(btrim(coalesce(p_code, '')));
  if v_to is not null then
    delete from public.sp_friends where (uid = v_uid and friend = v_to) or (uid = v_to and friend = v_uid);
  end if;
  return public.sp_friend_list();
end $$;

-- 開房時公布房號給好友看（null = 收起來：有人加入或離開房間）
create or replace function public.sp_room(p_room text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := public.sp_uid();
begin
  if p_room is not null and p_room !~ '^[0-9]{4}$' then raise exception 'bad room'; end if;
  perform public.sp_wallet_lock(v_uid);
  update public.sp_wallets set room = p_room, room_at = case when p_room is null then null else now() end, seen_at = now() where uid = v_uid;
  return json_build_object('ok', true);
end $$;

-- ---------- 試玩期間（sp_config.test_mode = true）才能用；上架前關掉 ----------

-- 御守、回饋限定彈珠與零件：點一下拿來試用，再點一下收回
create or replace function public.sp_test_toggle(p_item text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := public.sp_uid();
begin
  if not public.sp_cfg('test_mode') then raise exception 'test mode off'; end if;
  if p_item !~ '^(charm|relic|marble|gpart):[a-z_]+$' then raise exception 'bad item'; end if;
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
revoke execute on function public.sp_state_dev(uuid, json, text) from public, anon, authenticated;
revoke execute on function public.sp_new_code() from public, anon, authenticated;
revoke execute on function public.sp_name(uuid) from public, anon, authenticated;
revoke execute on function public.sp_sync(text) from public, anon;
revoke execute on function public.sp_exchange(int, text) from public, anon;
revoke execute on function public.sp_pay_fee(text) from public, anon;
revoke execute on function public.sp_gift_peek(text) from public, anon;
revoke execute on function public.sp_gift_opps() from public, anon;
revoke execute on function public.sp_gift(text, text) from public, anon;
grant execute on function public.sp_sync(text) to authenticated;
grant execute on function public.sp_exchange(int, text) to authenticated;
grant execute on function public.sp_pay_fee(text) to authenticated;
grant execute on function public.sp_gift_peek(text) to authenticated;
grant execute on function public.sp_gift_opps() to authenticated;
grant execute on function public.sp_gift(text, text) to authenticated;
revoke execute on function public.sp_friend_list() from public, anon;
revoke execute on function public.sp_friend_add(text) from public, anon;
revoke execute on function public.sp_friend_remove(text) from public, anon;
revoke execute on function public.sp_room(text) from public, anon;
grant execute on function public.sp_friend_list() to authenticated;
grant execute on function public.sp_friend_add(text) to authenticated;
grant execute on function public.sp_friend_remove(text) to authenticated;
grant execute on function public.sp_room(text) to authenticated;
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

-- ================= Google Play 帳單（2026-12-13）=================
-- 流程：手機付完款拿到 purchaseToken → sp_purchase_claim 記成 pending（token 當主鍵，重放無效）
--       → verifier 伺服器拿 Google Play Developer API 查證這張收據 → sp_purchase_done 才真正入帳。
-- 手機自己不會加半點御用金；沒查證過的購買一毛都不給。查證伺服器見 verifier/README.md。

alter table public.sp_wallets add column if not exists member_until  timestamptz;  -- 已停用：道場會員 2026-12-16 下架，欄位留著不影響
alter table public.sp_wallets add column if not exists monthly_until timestamptz;  -- 月卡到期
alter table public.sp_wallets add column if not exists monthly_last  date;         -- 月卡今天領過沒（台北時間）

-- 商品目錄：productId 對應到給什麼。價格（nt）只用來累計儲值回饋，實際金額以 Google Play 為準。
create table if not exists public.sp_products (
  product text primary key,
  kind    text not null,                       -- gold / starter / monthly / member / piggy / pass
  gold    int  not null default 0,
  days    int  not null default 0,             -- monthly、member 的天數
  daily   int  not null default 0,             -- monthly 每天可領多少
  items   text[] not null default '{}',
  nt      int  not null default 0,
  once    boolean not null default false       -- 一輩子只能買一次
);
alter table public.sp_products enable row level security;

-- 每一筆購買。token 是 Google Play 的 purchaseToken，當主鍵＝同一張收據重送也只算一次。
create table if not exists public.sp_purchases (
  token      text primary key,
  uid        uuid not null,
  product    text not null,
  order_id   text,
  status     text not null default 'pending',  -- pending / granted / rejected
  reason     text,
  tries      int  not null default 0,
  claimed_at timestamptz not null default now(),
  done_at    timestamptz
);
create index if not exists sp_purchases_pending_idx on public.sp_purchases (claimed_at) where status = 'pending';
alter table public.sp_purchases enable row level security;

-- 目錄（跟 game.js 的 IAP_PRODUCTS 對齊；改了兩邊都要改）
insert into public.sp_products (product, kind, gold, days, daily, items, nt, once) values
  ('gold_150',    'gold',     150, 0,   0,   '{}',                              30,   false),
  ('gold_825',    'gold',     825, 0,   0,   '{}',                              150,  false),
  ('gold_1750',   'gold',    1750, 0,   0,   '{}',                              300,  false),
  ('gold_3750',   'gold',    3750, 0,   0,   '{}',                              590,  false),
  ('gold_8250',   'gold',    8250, 0,   0,   '{}',                              1190, false),
  ('gold_17500',  'gold',   17500, 0,   0,   '{}',                              2390, false),
  ('icebreaker_pack','starter',300, 0,  0,   '{crest:icebreaker}',              30,   true),
  ('starter_pack','starter', 1500, 0,   0,   '{charm:wide,seal:hatsu}',         150,  true),
  ('monthly_card','monthly',  500, 30,  50,  '{}',                              150,  false),
  ('piggy_open',  'piggy',      0, 0,   0,   '{}',                              90,   false),
  ('pass_paid',   'pass',       0, 0,   0,   '{}',                              150,  false)
on conflict (product) do update set
  kind = excluded.kind, gold = excluded.gold, days = excluded.days, daily = excluded.daily,
  items = excluded.items, nt = excluded.nt, once = excluded.once;
-- 道場會員 2026-12-16 下架（道場功能一律免費）；先前跑過這份檔案的資料庫要把那列拿掉
delete from public.sp_products where product = 'dojo_pass';

-- 新手包與破冰包的限定外觀：買不到也抽不到，只有對應禮包會給
insert into public.sp_items (item, price, rank, pass_month, ach_k, ach_n) values
  ('seal:hatsu', null, null, null, null, null),
  ('crest:icebreaker', null, null, null, null, null)
on conflict (item) do update set price = excluded.price;

-- ---------- 手機呼叫：記下一筆待查證的購買 ----------
-- 回傳目前狀態；入帳要等伺服器查證完，手機再 sp_sync 一次就看得到。
create or replace function public.sp_purchase_claim(p_product text, p_token text, p_order text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  v_own uuid;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_token is null or length(p_token) < 8 then raise exception 'bad token'; end if;
  if not exists (select 1 from public.sp_products where product = p_product) then raise exception 'unknown product'; end if;

  select uid into v_own from public.sp_purchases where token = p_token;
  if v_own is not null then
    -- 同一張收據重送：自己的就當成功（手機可能沒收到回應又送一次），別人的直接擋掉
    if v_own <> v_uid then raise exception 'token belongs to another account'; end if;
    return public.sp_state(v_uid, null);
  end if;

  perform public.sp_wallet_lock(v_uid);
  insert into public.sp_purchases (token, uid, product, order_id) values (p_token, v_uid, p_product, p_order);
  return public.sp_state(v_uid, null);
end $$;

-- ---------- 查證伺服器呼叫（service_role 專用）----------
create or replace function public.sp_purchase_next(p_limit int)
returns json language sql volatile security definer set search_path = public as $$
  with picked as (
    update public.sp_purchases p set tries = p.tries + 1
    where p.token in (
      select token from public.sp_purchases
      where status = 'pending' and tries < 20
      order by claimed_at limit greatest(1, least(coalesce(p_limit, 5), 50))
    )
    returning p.token, p.uid, p.product, p.order_id, p.tries
  )
  select coalesce(json_agg(json_build_object(
    'token', token, 'uid', uid, 'product', product, 'order_id', order_id, 'tries', tries)), '[]'::json) from picked;
$$;

create or replace function public.sp_purchase_done(p_token text, p_ok boolean, p_reason text)
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  pu  public.sp_purchases;
  pr  public.sp_products;
  w   public.sp_wallets;
  it  text;
  v_paid int := 0;
begin
  select * into pu from public.sp_purchases where token = p_token;
  if pu.token is null then raise exception 'unknown token'; end if;
  if pu.status <> 'pending' then
    return json_build_object('token', p_token, 'status', pu.status, 'skipped', true);
  end if;

  if not p_ok then
    update public.sp_purchases set status = 'rejected', reason = left(coalesce(p_reason, 'rejected'), 200), done_at = now()
    where token = p_token;
    return json_build_object('token', p_token, 'status', 'rejected');
  end if;

  select * into pr from public.sp_products where product = pu.product;
  if pr.product is null then
    update public.sp_purchases set status = 'rejected', reason = 'unknown product', done_at = now() where token = p_token;
    return json_build_object('token', p_token, 'status', 'rejected');
  end if;

  -- 限購一次的，之前成功過就不再給
  if pr.once and exists (
    select 1 from public.sp_purchases q
    where q.uid = pu.uid and q.product = pu.product and q.status = 'granted' and q.token <> p_token) then
    update public.sp_purchases set status = 'rejected', reason = 'already owned', done_at = now() where token = p_token;
    return json_build_object('token', p_token, 'status', 'rejected');
  end if;

  w := public.sp_wallet_lock(pu.uid);

  if pr.gold > 0 then
    perform public.sp_add_gold(pu.uid, pr.gold, 'buy_gold', pu.product || ':' || p_token);
  end if;

  foreach it in array pr.items loop
    perform public.sp_give(pu.uid, it, 'purchase');
  end loop;

  if pr.kind = 'monthly' then
    update public.sp_wallets
      set monthly_until = greatest(coalesce(monthly_until, now()), now()) + make_interval(days => pr.days)
      where uid = pu.uid;
  elsif pr.kind = 'member' then
    update public.sp_wallets
      set member_until = greatest(coalesce(member_until, now()), now()) + make_interval(days => pr.days)
      where uid = pu.uid;
  elsif pr.kind = 'piggy' then
    v_paid := w.piggy;
    if v_paid > 0 then
      perform public.sp_add_gold(pu.uid, v_paid, 'piggy', p_token);
      update public.sp_wallets set piggy = 0 where uid = pu.uid;
    end if;
  elsif pr.kind = 'pass' then
    perform public.sp_give(pu.uid, 'pass:' || public.sp_season(), 'purchase');
  end if;

  if pr.nt > 0 then
    update public.sp_wallets set spend_total = spend_total + pr.nt where uid = pu.uid;
  end if;

  update public.sp_purchases set status = 'granted', reason = null, done_at = now() where token = p_token;
  return json_build_object('token', p_token, 'status', 'granted', 'gold', pr.gold + v_paid);
end $$;

-- ---------- 月卡每天領 ----------
create or replace function public.sp_monthly_claim()
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := public.sp_uid();
  w     public.sp_wallets;
  v_d   int;
begin
  w := public.sp_wallet_lock(v_uid);
  if w.monthly_until is null or w.monthly_until <= now() then raise exception 'no monthly card'; end if;
  if w.monthly_last is not null and w.monthly_last >= public.sp_today() then raise exception 'already claimed today'; end if;
  select daily into v_d from public.sp_products where kind = 'monthly' limit 1;
  v_d := coalesce(v_d, 0);
  if v_d <= 0 then raise exception 'nothing to claim'; end if;
  perform public.sp_add_gold(v_uid, v_d, 'monthly', public.sp_today()::text);
  update public.sp_wallets set monthly_last = public.sp_today() where uid = v_uid;
  return public.sp_state(v_uid, json_build_object('gold', v_d));
end $$;

-- ---------- 狀態多回傳月卡／會員（覆蓋 wallet.sql 前面那一版）----------
create or replace function public.sp_state(p_uid uuid, p_gained json)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'fee_rate', 5, 'gold', w.gold, 'piggy', w.piggy, 'spend', w.spend_total, 'peak', w.peak_rating,
    'owned', coalesce((select json_agg(o.item order by o.item) from public.sp_owned o where o.uid = p_uid), '[]'::json),
    'season', public.sp_season(),
    'pass_claims', coalesce((select json_agg(l.ref) from public.sp_ledger l where l.uid = p_uid and l.reason in ('pass', 'pass_item') and l.ref like public.sp_season() || ':%'), '[]'::json),
    'test', public.sp_cfg('test_mode'),
    'import_ok', public.sp_cfg('allow_import') and not w.imported,
    'code', w.code,
    'quarter', public.sp_quarter(),
    'xch_today', (select coalesce(-sum(l.delta), 0) from public.sp_ledger l where l.uid = p_uid and l.reason = 'exchange' and l.created_at >= public.sp_day_start()),
    'gifts_today', (select count(*) from public.sp_gifts g where g.from_uid = p_uid and g.created_at >= public.sp_day_start()),
    'member_until',  w.member_until,
    'monthly_until', w.monthly_until,
    'monthly_ready', (w.monthly_until is not null and w.monthly_until > now()
                      and (w.monthly_last is null or w.monthly_last < public.sp_today())),
    'pending_buys', (select count(*) from public.sp_purchases q where q.uid = p_uid and q.status = 'pending'),
    'gained', p_gained)
  from public.sp_wallets w where w.uid = p_uid;
$$;

-- ---------- 綁定 Google 帳號獎勵（+50 御用金，每帳號限領一次）----------
create or replace function public.sp_claim_link_bonus()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_anon boolean := true;
  v_got int := 0;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  select coalesce(u.is_anonymous, false) into v_anon from auth.users u where u.id = v_uid;
  if v_anon then raise exception 'not linked'; end if;
  perform public.sp_ensure_wallet(v_uid);
  v_got := public.sp_credit(v_uid, 50, 'google_link_bonus', 'once');
  return public.sp_snapshot(v_uid, v_got);
end;
$$;

-- ---------- 權限 ----------
-- sp_purchase_next／sp_purchase_done 不給手機，只有拿 service_role 的查證伺服器能呼叫
revoke execute on function public.sp_purchase_claim(text, text, text) from public, anon;
revoke execute on function public.sp_purchase_next(int) from public, anon, authenticated;
revoke execute on function public.sp_purchase_done(text, boolean, text) from public, anon, authenticated;
revoke execute on function public.sp_monthly_claim() from public, anon;
revoke execute on function public.sp_claim_link_bonus() from public, anon;
grant execute on function public.sp_purchase_claim(text, text, text) to authenticated;
grant execute on function public.sp_monthly_claim() to authenticated;
grant execute on function public.sp_claim_link_bonus() to authenticated;
