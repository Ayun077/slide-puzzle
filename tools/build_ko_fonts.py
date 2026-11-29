"""韓文字型（2026-11-29）：把 Noto Sans KR 與像素字型 Galmuri11 裁成只含遊戲韓文介面用到的字，
輸出到 assets/fonts/NotoSansKR-Bold-subset.ttf.bin、assets/fonts/Galmuri11-subset.ttf.bin。
  Noto Sans KR：github.com/google/fonts 的 ofl/notosanskr/NotoSansKR[wght].ttf（OFL）→ 改名 NotoSansKR.ttf
  Galmuri11：github.com/quiple/galmuri 的 dist/Galmuri11.ttf（OFL，© Lee Minseo）
  授權檔：OFL-NotoSansKR.txt（google/fonts 的 OFL.txt）、OFL-Galmuri.md（galmuri 的 ofl.md）
用法：python tools/build_ko_fonts.py <放上面四個檔案的資料夾>
新增或修改韓文翻譯（tools/i18n_ko.py）後要重新執行。
"""
import json
import pathlib
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1])
OUT = ROOT / "assets" / "fonts"

chars = set()
for k, v in json.loads((ROOT / "i18n" / "ko.json").read_text(encoding="utf-8")).items():
    chars.update(v)
for p in (ROOT / "scripts").rglob("*.gd"):  # 程式裡直接寫的韓文（例如語言選單的「한국어」）
    chars.update(c for c in p.read_text(encoding="utf-8") if 0xAC00 <= ord(c) <= 0xD7A3)
# ASCII、拉丁補充、一般標點、箭頭、幾何圖形、星星、CJK 標點、全形；諺文相容字母（ㅋㅎ 之類）
ranges = [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x2044), (0x2190, 0x21FF), (0x25A0, 0x25FF),
          (0x2600, 0x2606), (0x2661, 0x2665), (0x3000, 0x303F), (0xFF01, 0xFF5E), (0x3131, 0x318E)]
for a, b in ranges:
    chars.update(chr(c) for c in range(a, b + 1))
chars = {c for c in chars if c.isprintable() and c not in "\t\r\n"}
text = "".join(sorted(chars))
print(f"韓文介面用到 {len(text)} 個字（諺文 {sum(1 for c in text if 0xAC00 <= ord(c) <= 0xD7A3)} 個）")


def cut(font: TTFont, out: pathlib.Path) -> None:
    have = set(font.getBestCmap().keys())
    opts = subset.Options()
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.drop_tables += ["DSIG"]
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    font.save(out)
    miss = [c for c in text if ord(c) not in have and 0xAC00 <= ord(c) <= 0xD7A3]
    print(f"{out.name}: {out.stat().st_size / 1024:.0f} KB" + (f"（缺諺文 {''.join(miss)}）" if miss else ""))


noto = TTFont(SRC / "NotoSansKR.ttf")
if "fvar" in noto:
    noto = instancer.instantiateVariableFont(noto, {"wght": 700})
cut(noto, OUT / "NotoSansKR-Bold-subset.ttf.bin")
cut(TTFont(SRC / "Galmuri11.ttf"), OUT / "Galmuri11-subset.ttf.bin")
for src, dst in [("OFL-NotoSansKR.txt", "OFL-NotoSansKR.txt"), ("OFL-Galmuri.md", "OFL-Galmuri11.txt")]:
    if (SRC / src).exists():
        (OUT / dst).write_text((SRC / src).read_text(encoding="utf-8"), encoding="utf-8")
        print(f"已複製 {dst}")
