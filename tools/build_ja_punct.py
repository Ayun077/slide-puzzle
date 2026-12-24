"""日文標點（2026-12-24）：俐方體的「、。，．」照台灣排法放在格子正中間，日文要靠左下角。
從 assets/fonts/Cubic11-subset.ttf.bin 取這四個字，移到左下角，輸出 assets/fonts/PixelJaPunct.ttf.bin。
Ui.font() 只在日文時把它排在俐方體前面；授權同 OFL-Cubic11.txt。
用法：python tools/build_ja_punct.py（重跑 build_pixel_font.py 之後不必重跑，除非標點字形變了）
"""
import pathlib

from fontTools import subset
from fontTools.ttLib import TTFont

FONTS = pathlib.Path(__file__).resolve().parent.parent / "assets" / "fonts"
LEFT, BOTTOM = 200, -200  # 漢字字面的左下角（一格像素 = 100）

font = TTFont(FONTS / "Cubic11-subset.ttf.bin")
opts = subset.Options()
opts.layout_features = []
opts.name_IDs = ["*"]
opts.notdef_outline = True
sub = subset.Subsetter(opts)
sub.populate(text="、。，．")
sub.subset(font)
glyf, cmap = font["glyf"], font.getBestCmap()
for code, name in cmap.items():
    g = glyf[name]
    dx, dy = LEFT - g.xMin, BOTTOM - g.yMin
    g.coordinates.translate((dx, dy))
    g.recalcBounds(glyf)
    font["hmtx"][name] = (font["hmtx"][name][0], g.xMin)
    print(chr(code), "移動", dx, dy)
for r in font["name"].names:
    if r.nameID in (1, 3, 4, 6, 16):
        r.string = "PixelJaPunct"
out = FONTS / "PixelJaPunct.ttf.bin"
font.save(out)
print(out.name, out.stat().st_size, "bytes")
