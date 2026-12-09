# 產生玩家自訂名字用的檔案（2026-11-28 開發者：名字「自由輸入」）
#   scripts/core/name_chars.gd       遊戲端：名字能用的字（字型裡有收錄的字母、數字、中日文字＋空格 _ - . ·）
#   docs/supabase/player_names.sql   伺服器端：名字表、檢查函式、改名 RPC、排行榜改用自訂名字（第一次設定時整份執行）
#   docs/supabase/banned_words.sql   只更新不雅／冒充官方字詞表（改了 banned_words.txt 後執行這份就好）
# 為什麼只收字型裡有的字：網頁版沒有系統字型可以備援，沒收錄的字會變成空白框，別人看不到你的名字。
# name_chars.gd 放在 scripts/ 底下，tools/build_fonts.py 重建字型時也會保留這些字（不會越裁越少）。
# 字型重建後（字變多了）重跑：python tools/supabase_names.py，再把 player_names.sql 貼到 Supabase SQL Editor 執行。
import pathlib
import unicodedata

from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAX_LEN = 10
EXTRA = " _-.·"  # 字母數字以外能用的符號（伺服器比對不雅字詞時會先拿掉）

have = set()
for nm in ("NotoSansTC", "NotoSansSC", "NotoSansJP"):
    have |= set(TTFont(ROOT / "assets" / "fonts" / f"{nm}-Bold-subset.ttf.bin").getBestCmap())
old = ROOT / "scripts" / "core" / "name_chars.gd"
chars = set(EXTRA)
for c in have:
    ch = chr(c)
    if unicodedata.category(ch)[0] in "LN" and ch.isprintable():
        chars.add(ch)
text = "".join(sorted(chars))
assert "'" not in text and '"' not in text and "\\" not in text and ":" not in text

old.write_text(
    "extends RefCounted\n"
    "## 玩家名字能用的字（tools/supabase_names.py 自動產生，不要手改）：\n"
    "## 內嵌字型裡有收錄的字母、數字、中日文字，加上空格 _ - . ·（伺服器 player_names.sql 用同一份清單檢查）\n"
    f"const MAX_LEN := {MAX_LEN}\n"
    f'const CHARS := "{text}"\n',
    encoding="utf-8", newline="\n")

words = []
for line in (ROOT / "docs" / "supabase" / "banned_words.txt").read_text(encoding="utf-8").splitlines():
    w = line.strip()
    if w == "" or w.startswith("#"):
        continue
    exact = w.startswith("=")
    w = unicodedata.normalize("NFKC", w.lstrip("=")).lower()
    for e in EXTRA:
        w = w.replace(e, "")
    if w and (w, exact) not in words:
        words.append((w, exact))
for w, _ in words:
    assert "'" not in w
word_values = ",\n".join(f"  ('{w}', {'true' if e else 'false'})" for w, e in words)
banned_sql = f"""-- 不雅／冒充官方字詞表（tools/supabase_names.py 由 banned_words.txt 自動產生，不要手改）
-- 整份覆蓋：先清空再放入。exact = true 表示整個名字剛好等於才不收
delete from public.banned_words;
insert into public.banned_words (word, exact) values
{word_values}
on conflict (word) do update set exact = excluded.exact;
"""
(ROOT / "docs" / "supabase" / "banned_words.sql").write_text(banned_sql, encoding="utf-8", newline="\n")

sql = f"""-- 方塊森林：玩家自訂名字（tools/supabase_names.py 自動產生，不要手改）
-- 在 Supabase「SQL Editor」貼上整份按 Run（要先跑過 schema.sql）。重複執行也不會出錯。
--
-- player_names：每位玩家一個名字（排行榜顯示用；沒設定的人沿用自動暱稱代號）
-- 只能透過 set_name() 改名：伺服器檢查長度（1～{MAX_LEN} 字）、只收字型裡有的字、不雅／冒充官方字詞
-- 有人取了不當的名字：delete from public.player_names where name = '那個名字';（他會變回自動暱稱），
-- 再把字詞加進 banned_words.txt 重新產生、執行 banned_words.sql

create table if not exists public.player_names (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and {MAX_LEN}),
  updated_at timestamptz not null default now()
);

alter table public.player_names enable row level security;
grant select on public.player_names to anon, authenticated;
drop policy if exists "player_names read" on public.player_names;
create policy "player_names read" on public.player_names for select using (true);
-- 沒有 insert／update 權限：只能用下面的 set_name()

create table if not exists public.banned_words (
  word text primary key,
  exact boolean not null default false
);
alter table public.banned_words enable row level security;  -- 沒有任何規則：外面讀不到
revoke all on public.banned_words from anon, authenticated;

{banned_sql}
-- 名字檢查：'' = 可以用；empty / long / chars / banned = 不收的原因
create or replace function public.name_check(p_name text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  n text := coalesce(p_name, '');
  norm text;
  ch text;
begin
  if n = '' then return 'empty'; end if;
  if char_length(n) > {MAX_LEN} then return 'long'; end if;
  foreach ch in array regexp_split_to_array(n, '') loop
    if strpos('{text}', ch) = 0 then return 'chars'; end if;
  end loop;
  norm := lower(normalize(n, NFKC));
  norm := translate(norm, '{EXTRA}', '');
  if norm = '' then return 'empty'; end if;
  if exists (select 1 from public.banned_words b
             where (b.exact and norm = b.word) or (not b.exact and strpos(norm, b.word) > 0)) then
    return 'banned';
  end if;
  return '';
end;
$$;

revoke execute on function public.name_check(text) from public, anon, authenticated;

-- 改名：回傳 {{ok, reason, name}}；reason 多了 auth（沒登入）、wait（改太快，5 秒後再試）
create or replace function public.set_name(p_name text)
returns json
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  n text := regexp_replace(btrim(coalesce(p_name, '')), '[[:space:]]+', ' ', 'g');
  why text;
begin
  if auth.uid() is null then
    return json_build_object('ok', false, 'reason', 'auth');
  end if;
  why := public.name_check(n);
  if why <> '' then
    return json_build_object('ok', false, 'reason', why);
  end if;
  if exists (select 1 from public.player_names where user_id = auth.uid() and updated_at > now() - interval '5 seconds') then
    return json_build_object('ok', false, 'reason', 'wait');
  end if;
  insert into public.player_names (user_id, name, updated_at) values (auth.uid(), n, now())
  on conflict (user_id) do update set name = excluded.name, updated_at = now();
  return json_build_object('ok', true, 'reason', '', 'name', n);
end;
$$;

revoke execute on function public.set_name(text) from public, anon;
grant execute on function public.set_name(text) to authenticated;

-- 2026-12-09 排行成績 = 第一次完美通關用時 − 連消加分（每 1 分算 1 秒）：加 chain 欄位（舊成績當 0）
alter table public.level_times add column if not exists chain integer not null default 0;
alter table public.level_times drop constraint if exists level_times_chain_range;
alter table public.level_times add constraint level_times_chain_range check (chain between 0 and 100);
grant insert (level_key, ms, name, chain) on public.level_times to authenticated;

-- 排行榜改成優先顯示自訂名字；名次看用時減掉連消加分，預設只取前 10 名（自己另外回傳）
drop function if exists public.level_board(text, int);
create or replace function public.level_board(p_key text, p_limit int default 10)
returns json
language sql
stable
as $$
  with ranked as (
    select t.user_id, coalesce(pn.name, t.name) as name, t.ms, t.chain,
           greatest(t.ms - t.chain * 1000, 0) as rank_ms, t.created_at,
           rank() over (order by greatest(t.ms - t.chain * 1000, 0)) as rk
    from public.level_times t
    left join public.player_names pn on pn.user_id = t.user_id
    where t.level_key = p_key
  ),
  top as (
    select * from ranked order by rk, created_at limit least(greatest(p_limit, 1), 100)
  )
  select json_build_object(
    'entries', coalesce((select json_agg(json_build_object(
        'rank', rk, 'name', name, 'ms', ms, 'chain', chain, 'rank_ms', rank_ms, 'me', user_id = auth.uid()) order by rk, created_at) from top), '[]'::json),
    'me', (select json_build_object('rank', rk, 'ms', ms, 'chain', chain, 'rank_ms', rank_ms) from ranked where user_id = auth.uid()),
    'total', (select count(*) from ranked)
  );
$$;

grant execute on function public.level_board(text, int) to anon, authenticated;
"""
(ROOT / "docs" / "supabase" / "player_names.sql").write_text(sql, encoding="utf-8", newline="\n")
print(f"能用的字 {len(text)} 個、字詞 {len(words)} 個 → name_chars.gd、player_names.sql、banned_words.sql")
