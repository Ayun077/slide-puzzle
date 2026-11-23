"""把 Noto Sans TC／JP／SC（OFL）裁成只含遊戲用到的字，輸出到 assets/fonts/（*.ttf.bin）。
用法：python tools/build_fonts.py <原始字型資料夾>
  原始字型：github.com/google/fonts 的 ofl/notosanstc/NotoSansTC[wght].ttf、ofl/notosansjp/NotoSansJP[wght].ttf、ofl/notosanssc/NotoSansSC[wght].ttf
  （下載後改名為 NotoSansTC.ttf、NotoSansJP.ttf、NotoSansSC.ttf 放在同一個資料夾）
保留：程式與翻譯檔裡出現的所有字、平假名／片假名、ASCII、西班牙文字母、常用標點與符號。
可變字型先固定成粗體（wght=700）再裁切，檔案比較小。
沒收錄的字（例如玩家自訂名稱裡的罕見字）由遊戲裡的系統字型備援顯示。
新增畫面文字或翻譯後要重新執行。
"""
import json
import pathlib
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1])
OUT = ROOT / "assets" / "fonts"

chars = set()
# 程式裡的字串（含中文）
for p in (ROOT / "scripts").rglob("*.gd"):
    chars.update(p.read_text(encoding="utf-8"))
# 翻譯檔（英、日、西）
for p in (ROOT / "i18n").glob("*.json"):
    for k, v in json.loads(p.read_text(encoding="utf-8")).items():
        chars.update(k)
        chars.update(v)
# 固定範圍：ASCII、拉丁補充（西班牙文）、一般標點、箭頭、幾何圖形、星星、CJK 標點、假名、全形
ranges = [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x2044), (0x2190, 0x21FF), (0x25A0, 0x25FF),
          (0x2600, 0x2606), (0x2661, 0x2665), (0x3000, 0x303F), (0x3040, 0x30FF), (0xFF01, 0xFF5E)]
for a, b in ranges:
    chars.update(chr(c) for c in range(a, b + 1))
chars = {c for c in chars if c.isprintable() and c not in "\t\r\n"}
text = "".join(sorted(chars))
print(f"保留 {len(text)} 個字")

OUT.mkdir(parents=True, exist_ok=True)
for name in ("NotoSansTC", "NotoSansJP", "NotoSansSC"):  # SC = 簡體中文（2026-11-23）
    font = TTFont(SRC / f"{name}.ttf")
    if "fvar" in font:
        font = instancer.instantiateVariableFont(font, {"wght": 700})
    opts = subset.Options()
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    # 副檔名用 .ttf.bin：Godot 不會把它當資源匯入，遊戲直接讀原始位元組（匯出時由 include_filter 帶進去）
    out = OUT / f"{name}-Bold-subset.ttf.bin"
    font.save(out)
    print(f"{out.name}: {out.stat().st_size / 1024:.0f} KB")
lic = SRC / "OFL.txt"
if lic.exists():
    (OUT / "OFL.txt").write_text(lic.read_text(encoding="utf-8"), encoding="utf-8")
    print("已複製 OFL.txt（SIL Open Font License 1.1）")
