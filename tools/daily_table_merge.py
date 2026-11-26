"""合併 tools/daily_table.gd 分段跑出來的 json，寫成 scripts/core/daily_table.gd。
用法：python tools/daily_table_merge.py <rows_0.json> <rows_1.json> ...
"""
import json
import pathlib
import sys

rows = {}
for p in sys.argv[1:]:
    rows.update(json.loads(pathlib.Path(p).read_text(encoding="utf-8")))
bad = [d for d, r in rows.items() if len(r) != 3]
if bad:
    sys.exit("這些日期搜尋失敗：%s" % bad)
lines = [
    "extends RefCounted",
    "## 每日挑戰事先算好的搜尋結果（tools/daily_table.gd 產生、tools/daily_table_merge.py 合併，不要手改）：",
    "## 日期 → [重試次數, 候選編號, 貪婪過關率]。範圍 %s～%s，共 %d 天；過了最後一天會改回現場搜尋，記得再延長。" % (min(rows), max(rows), len(rows)),
    "",
    "const ROWS := {",
]
for d in sorted(rows):
    r = rows[d]
    lines.append('\t"%s": [%d, %d, %s],' % (d, int(r[0]), int(r[1]), repr(float(r[2]))))
lines.append("}")
out = pathlib.Path(__file__).resolve().parent.parent / "scripts" / "core" / "daily_table.gd"
out.write_bytes(("\r\n".join(lines) + "\r\n").encode("utf-8"))
print("寫入 %d 天：%s～%s" % (len(rows), min(rows), max(rows)))
