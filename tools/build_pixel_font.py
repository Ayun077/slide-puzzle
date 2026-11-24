"""把像素字型「俐方體11號」（Cubic 11，github.com/ACh-K/Cubic-11，免費可商用）裁成只含遊戲用到的字，
輸出到 assets/fonts/Cubic11-subset.ttf.bin，授權文字複製成 assets/fonts/OFL-Cubic11.txt。
--pixel 模式下 Ui.font() 用它當主要字型（沒收錄的字退回 Noto Sans）。
用法：python tools/build_pixel_font.py <放 Cubic_11.ttf 和 OFL.txt 的資料夾>
新增畫面文字或翻譯後要重新執行（和 tools/build_fonts.py 一樣）。
"""
import json
import pathlib
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1])
OUT = ROOT / "assets" / "fonts"

chars = set()
for p in (ROOT / "scripts").rglob("*.gd"):
    chars.update(p.read_text(encoding="utf-8"))
for p in (ROOT / "i18n").glob("*.json"):
    for k, v in json.loads(p.read_text(encoding="utf-8")).items():
        chars.update(k)
        chars.update(v)
ranges = [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x2044), (0x2190, 0x21FF), (0x25A0, 0x25FF),
          (0x2600, 0x2606), (0x2661, 0x2665), (0x3000, 0x303F), (0x3040, 0x30FF), (0xFF01, 0xFF5E)]
for a, b in ranges:
    chars.update(chr(c) for c in range(a, b + 1))
chars = {c for c in chars if c.isprintable() and c not in "\t\r\n"}
text = "".join(sorted(chars))

font = TTFont(SRC / "Cubic_11.ttf")
have = set(font.getBestCmap().keys())
print(f"遊戲用到 {len(text)} 個字，像素字型收錄其中 {sum(1 for c in text if ord(c) in have)} 個")
opts = subset.Options()
opts.layout_features = ["*"]
opts.name_IDs = ["*"]
opts.notdef_outline = True
opts.drop_tables += ["DSIG"]
sub = subset.Subsetter(opts)
sub.populate(text=text)
sub.subset(font)
out = OUT / "Cubic11-subset.ttf.bin"
font.save(out)
print(f"{out.name}: {out.stat().st_size / 1024:.0f} KB")
lic = SRC / "OFL.txt"
if lic.exists():
    (OUT / "OFL-Cubic11.txt").write_text(lic.read_text(encoding="utf-8"), encoding="utf-8")
    print("已複製 OFL-Cubic11.txt")
