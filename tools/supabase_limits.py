# 產生 docs/supabase/level_limits.sql（2026-11-28 排行榜防作弊）
# 每關「最快可能的完美通關毫秒數」= 方塊數 × MS_PER_BLOCK（至少 3000）。
# 依據：每塊方塊滑出＋飛進暫存區的動畫至少約 0.2 秒（2026-11-30 加快），動畫中點的下一塊會等動畫播完才執行（game_a.gd _anim_exit / _on_tap 排隊），
# 所以就算點得再快，完美通關（每塊都要滑出）也不可能比這更短。低於這個時間的成績伺服器直接拒收。
# 關卡改了（方塊數變了）就重跑：python tools/supabase_limits.py，再把產出的 SQL 貼到 Supabase SQL Editor 執行。
import glob
import json
import os
import re

MS_PER_BLOCK = 170  # 2026-11-30 滑出動畫加快（最短約 0.2 秒）＋動畫中的點擊會排隊，下限跟著降
MIN_MS = 3000
MODES = ["a", "h", "p"]

rows = []
for m in MODES:
    for f in sorted(glob.glob(f"levels/{m}/level_*.json")):
        n = int(re.search(r"level_(\d+)\.json$", f.replace("\\", "/")).group(1))
        with open(f, encoding="utf-8") as fh:
            d = json.load(fh)
        rows.append((f"{m}:{n}", max(MIN_MS, len(d.get("blocks", [])) * MS_PER_BLOCK)))

values = ",\n".join(f"  ('{k}', {ms})" for k, ms in rows)
sql = f"""-- 方塊森林：排行榜防作弊（tools/supabase_limits.py 自動產生，不要手改）
-- 在 Supabase「SQL Editor」貼上整份按 Run（要先跑過 schema.sql）。重複執行也不會出錯。
--
-- 1. level_limits：每關最快可能的完美通關毫秒數（方塊數 × {MS_PER_BLOCK}，至少 {MIN_MS}）
-- 2. 上傳規則改成：關卡代號必須在表裡、而且時間不能比下限快（不存在的關、快得不可能的成績都拒收）
-- 3. 清掉不存在關卡的舊資料（例如設定時的測試資料 t:1、t:2）

create table if not exists public.level_limits (
  level_key text primary key,
  min_ms integer not null
);

alter table public.level_limits enable row level security;
grant select on public.level_limits to anon, authenticated;
drop policy if exists "level_limits read" on public.level_limits;
create policy "level_limits read" on public.level_limits for select using (true);

insert into public.level_limits (level_key, min_ms) values
{values}
on conflict (level_key) do update set min_ms = excluded.min_ms;

drop policy if exists "level_times insert own" on public.level_times;
create policy "level_times insert own" on public.level_times
  for insert to authenticated with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.level_limits l
      where l.level_key = level_times.level_key and level_times.ms >= l.min_ms
    )
  );

delete from public.level_times t
where not exists (select 1 from public.level_limits l where l.level_key = t.level_key and t.ms >= l.min_ms);
"""
out = "docs/supabase/level_limits.sql"
with open(out, "w", encoding="utf-8", newline="\n") as fh:
    fh.write(sql)
print(f"{out}：{len(rows)} 關")
