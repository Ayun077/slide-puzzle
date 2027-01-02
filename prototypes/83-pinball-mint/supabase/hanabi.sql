-- 昭和遊技場 · 請大家看花火（2026-12-31 開發者同意安裝）
-- 使用方式：先跑過 ladder.sql、account.sql、wallet.sql，再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
--
-- 設計：
--   * 花火用金錠付，金錠只存在手機，所以伺服器看不到有沒有真的扣。改過的用戶端能白放，
--     擋法是每天的上限：一個帳號一天放 3 發、領 5 次，最多就是這麼多。御用金完全不碰。
--   * 打賞是固定人數的紅包，先到先領。人數 × 50 只有價錢的一半，小號互領也賺不到。
--   * 五種花火各有各的全服效果。同一種還亮著就不能再放（不疊加、不延長），不同種可以同時亮。
--   * 放和領都可以重送：斷線重試不會變成兩發，也不會多佔一個名額。
--   * 放的人可以寫一句話給全服看（最多 20 字，2027-01-02）。伺服器先洗過、擋髒話和網址電話；看到的人可以檢舉，
--     兩個人檢舉就對所有人收起來；一個月內被收掉兩句的人不能再寫。要自己收掉一句：
--     update public.hanabi_shots set msg = '', hid = true where id = '…';
--   * 表開 RLS 且不給 policy，只能透過下面的函式讀寫。帳號刪除時跟著 auth.users 一起刪。

create table if not exists public.hanabi_shots (
  id         uuid primary key,
  auth_uid   uuid not null references auth.users(id) on delete cascade,
  name       text not null default '無名氏',
  doll       text not null default 'pl00', -- 請客的人用哪個人像（遊戲內建的 20 個之一）
  kind       text not null,
  seats      int  not null,
  taken      int  not null default 0,
  at         timestamptz not null default now(),
  buff_until timestamptz not null
);
alter table public.hanabi_shots add column if not exists msg text not null default '';
alter table public.hanabi_shots add column if not exists hid boolean not null default false; -- 那句話被檢舉收掉了
create table if not exists public.hanabi_reports (
  shot_id  uuid not null references public.hanabi_shots(id) on delete cascade,
  auth_uid uuid not null references auth.users(id) on delete cascade,
  at       timestamptz not null default now(),
  primary key (shot_id, auth_uid)
);
alter table public.hanabi_reports enable row level security;
create table if not exists public.hanabi_takes (
  shot_id  uuid not null references public.hanabi_shots(id) on delete cascade,
  auth_uid uuid not null references auth.users(id) on delete cascade,
  at       timestamptz not null default now(),
  primary key (shot_id, auth_uid)
);
alter table public.hanabi_shots enable row level security;
alter table public.hanabi_takes enable row level security;
create index if not exists hanabi_shots_at_idx on public.hanabi_shots (at desc);
create index if not exists hanabi_shots_uid_idx on public.hanabi_shots (auth_uid, at);
create index if not exists hanabi_takes_uid_idx on public.hanabi_takes (auth_uid, at);

-- 洗一句話：去掉看不見的字和 <>&，空白併成一個，最多 20 字
create or replace function public.hanabi_clean(p text)
returns text language sql immutable set search_path = public as $$
  select left(trim(regexp_replace(regexp_replace(coalesce(p, ''), '[[:cntrl:]<>&\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'), '\s+', ' ', 'g')), 20);
$$;
-- 不能放的：髒話、歧視、色情、叫人去死、網址、通訊帳號、六位以上的數字。先拿掉空白和標點再比，中間插符號也擋得到
create or replace function public.hanabi_bad(p text)
returns boolean language sql immutable set search_path = public as $$
  with x as (select lower(normalize(coalesce(p, ''), NFKC)) raw), y as (select raw, regexp_replace(raw, '[[:space:][:punct:]・。、，！？～「」…]', '', 'g') t from x)
  select raw ~ '(https?:|www\.|\.(com|net|org|io|tw|jp|cn|gg|me|ly)\M)' or t ~ '[0-9]{6,}' or raw ~ '\m(shit|rape|raping)'
    or t ~ '(幹你|干你|操你|肏|靠北|靠杯|機掰|雞掰|鸡掰|媽的|妈的|他媽|他妈|三小(?![時时孩朋個个])|屌|雞巴|鸡巴|懶叫|懶覺|婊|賤人|贱人|賤貨|妓女|強姦|强奸|強暴|做愛|做爱|約炮|约炮|援交|打飛機|口交|陰莖|陰道|陰蒂|奶子|去死|自殺|自杀|殺了你|杀了你|智障|腦殘|脑残|白癡|白痴|低能|支那|黑鬼|畜生|納粹|纳粹|希特勒|加賴|加赖|加line|lineid|微信|telegram|discord|博弈|娛樂城|代儲|外掛)'
    or t ~ '(死ね|しね$|氏ね|殺す|ころす|くたばれ|きちがい|キチガイ|ガイジ|ちんこ|チンコ|ちんぽ|チンポ|まんこ|マンコ|セックス|レイプ|売春|自殺|土人|チョン公|ナチス)'
    or t ~ '(fuck|fuk|bullshit|bitch|cunt|nigg|faggot|retard|whore|slut|porn|hentai|penis|vagina|killyourself|kys$|hitler|nazi|asshole|dickhead)'
  from y;
$$;
-- 一個月內被收掉兩句的人，先不能再寫
create or replace function public.hanabi_muted(p_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select count(*) >= 2 from public.hanabi_shots where auth_uid = p_uid and hid;
$$;

-- 放一發。p_id 由手機產生，重送同一個 id 不會變兩發
drop function if exists public.hanabi_fire(uuid, text, text, text); -- 多了 p_msg；舊版手機不帶這一欄也能放
create or replace function public.hanabi_fire(p_id uuid, p_kind text, p_name text, p_doll text, p_msg text default '')
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); v_name text; v_seats int; v_mins int; v_until timestamptz; v_msg text := public.hanabi_clean(p_msg); r public.hanabi_shots;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_id is null then raise exception 'bad id'; end if;
  case p_kind when 'kiku' then v_seats := 50; v_mins := 10;
              when 'yanagi' then v_seats := 75; v_mins := 15;
              when 'senrin' then v_seats := 100; v_mins := 20;
              when 'kingyo' then v_seats := 150; v_mins := 25;
              when 'shaku' then v_seats := 200; v_mins := 30;
              else raise exception 'bad kind'; end case;
  perform pg_advisory_xact_lock(hashtext('hanabi')); -- 一次處理一發，兩人同時放同一種也只有一發算數
  select * into r from public.hanabi_shots where id = p_id;
  if found then
    if r.auth_uid <> v_uid then raise exception 'bad id'; end if;
    return json_build_object('ok', true, 'until', r.buff_until);
  end if;
  if exists (select 1 from public.hanabi_shots where kind = p_kind and buff_until > now()) then raise exception 'still lit'; end if;
  if (select count(*) from public.hanabi_shots where auth_uid = v_uid and at >= public.sp_day_start()) >= 3 then raise exception 'daily limit'; end if;
  if v_msg <> '' then
    if public.hanabi_bad(v_msg) then raise exception 'bad words'; end if;
    if public.hanabi_muted(v_uid) then raise exception 'muted'; end if;
  end if;
  select name into v_name from public.vs_players where auth_uid = v_uid;
  if v_name is null then v_name := public.vs_clean_name(p_name); end if;
  v_until := now() + make_interval(mins => v_mins);
  delete from public.hanabi_shots where at < now() - interval '30 days';
  insert into public.hanabi_shots (id, auth_uid, name, doll, kind, seats, buff_until, msg)
    values (p_id, v_uid, v_name, case when p_doll ~ '^pl[01][0-9]$' then p_doll else 'pl00' end, p_kind, v_seats, v_until, v_msg);
  return json_build_object('ok', true, 'until', v_until);
end $$;

-- 現在亮著哪幾種、十分鐘內放過哪幾發。回主頁時問一次，待在主頁每分鐘問一次
create or replace function public.hanabi_now()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('now', now(), 'talk', true, -- talk＝這一版可以寫一句話，手機看到才露出輸入格
    'lit', coalesce((select json_object_agg(b.kind, b.t) from (select kind, max(buff_until) t from public.hanabi_shots where buff_until > now() group by kind) b), '{}'::json), -- 哪幾種還亮著、亮到幾點
    -- 自己今天放過哪幾發：斷線沒收到回覆時，手機靠這個補扣金錠；滿 3 個就是今天放完了
    'my', coalesce((select json_agg(m.id) from public.hanabi_shots m where m.auth_uid = auth.uid() and m.at >= public.sp_day_start()), '[]'::json),
    'shots', coalesce((select json_agg(json_build_object('id', s.id, 'name', s.name, 'doll', s.doll, 'kind', s.kind, 'at', s.at,
        'msg', case when s.hid or exists (select 1 from public.hanabi_reports p where p.shot_id = s.id and p.auth_uid = auth.uid()) then '' else s.msg end,
        'left', s.seats - s.taken, 'mine', s.auth_uid is not distinct from auth.uid(),
        'took', exists (select 1 from public.hanabi_takes t where t.shot_id = s.id and t.auth_uid = auth.uid())) order by s.at desc)
      from (select * from public.hanabi_shots where at > now() - interval '10 minutes' order by at desc limit 5) s), '[]'::json));
$$;

-- 領打賞。領過的重送照樣回 ok（again = true），手機用花火的 id 記自己加過沒有
create or replace function public.hanabi_take(p_id uuid)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); r public.hanabi_shots;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  perform pg_advisory_xact_lock(hashtext('hanabi:' || v_uid::text)); -- 同一人同時領兩發，每日上限才不會漏
  select * into r from public.hanabi_shots where id = p_id for update;
  if not found or r.at < now() - interval '10 minutes' then raise exception 'gone'; end if;
  if r.auth_uid = v_uid then raise exception 'own'; end if;
  if exists (select 1 from public.hanabi_takes where shot_id = p_id and auth_uid = v_uid) then return json_build_object('ok', true, 'again', true, 'gems', 50); end if;
  if r.taken >= r.seats then raise exception 'full'; end if;
  if (select count(*) from public.hanabi_takes where auth_uid = v_uid and at >= public.sp_day_start()) >= 5 then raise exception 'daily limit'; end if;
  insert into public.hanabi_takes (shot_id, auth_uid) values (p_id, v_uid);
  update public.hanabi_shots set taken = taken + 1 where id = p_id;
  return json_build_object('ok', true, 'again', false, 'gems', 50);
end $$;

-- 檢舉那句話：自己馬上看不到，兩個人檢舉就全部收起來。一天最多 10 次，重送不會多算
create or replace function public.hanabi_report(p_id uuid)
returns json language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); r public.hanabi_shots;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  select * into r from public.hanabi_shots where id = p_id for update;
  if not found or r.msg = '' then raise exception 'gone'; end if;
  if r.auth_uid = v_uid then raise exception 'own'; end if;
  if (select count(*) from public.hanabi_reports where auth_uid = v_uid and at >= public.sp_day_start()) >= 10 then raise exception 'daily limit'; end if;
  insert into public.hanabi_reports (shot_id, auth_uid) values (p_id, v_uid) on conflict do nothing;
  if (select count(*) from public.hanabi_reports where shot_id = p_id) >= 2 then update public.hanabi_shots set hid = true where id = p_id; end if;
  return json_build_object('ok', true);
end $$;

revoke execute on function public.hanabi_fire(uuid, text, text, text, text) from public, anon;
revoke execute on function public.hanabi_report(uuid) from public, anon;
revoke execute on function public.hanabi_clean(text) from public, anon, authenticated;
revoke execute on function public.hanabi_bad(text) from public, anon, authenticated;
revoke execute on function public.hanabi_muted(uuid) from public, anon, authenticated;
grant execute on function public.hanabi_report(uuid) to authenticated;
revoke execute on function public.hanabi_take(uuid) from public, anon;
grant execute on function public.hanabi_fire(uuid, text, text, text, text) to authenticated;
grant execute on function public.hanabi_take(uuid) to authenticated;
grant execute on function public.hanabi_now() to anon, authenticated;
