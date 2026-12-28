"""昭和遊技場的字型：裁成只含遊戲用到的字，輸出 prototypes/83-pinball-mint/fonts/ 與 fonts.css。
用法：python tools/build_showa_fonts.py <原始字型資料夾>（要 pip install fonttools brotli）
  原始字型：github.com/google/fonts 的 ofl/ 底下（都是 OFL 授權），改名放同一個資料夾：
    shipporiminchob1/ShipporiMinchoB1-Bold.ttf → SMB-700.ttf、ShipporiMinchoB1-ExtraBold.ttf → SMB-800.ttf
    notoseriftc/NotoSerifTC[wght].ttf → NotoSerifTC.ttf、notosanstc/NotoSansTC[wght].ttf → NotoSansTC.ttf
每種字型分兩包：core 是開場到主頁會用到的字（tools/showa_font_core.txt），rest 是其餘的字，畫面真的用到才下載。
新增畫面文字後要重跑；漏跑的話 sim/fonts.test.mjs 會列出缺哪些字。
"""
import hashlib
import io
import pathlib
import re
import sys
from concurrent.futures import ProcessPoolExecutor

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
GAME = ROOT / "prototypes" / "83-pinball-mint"
SRC = pathlib.Path(sys.argv[1])
OUT = GAME / "fonts"
SOURCES = ("game.js", "title.js", "index.html", "style.css", "portraits.js", "story-art.js", "film.js", "feedback.js", "feedback-core.js")

read = lambda name: set((GAME / name).read_text(encoding="utf-8"))
used = set().union(*(read(n) for n in SOURCES))
# 固定都收：ASCII、拉丁補充、一般標點、CJK 標點、假名、全形
for a, b in [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x2044), (0x3000, 0x303F), (0x3041, 0x30FF), (0xFF01, 0xFF5E)]:
    used.update(map(chr, range(a, b + 1)))
used = {c for c in used if c.isprintable() or c == "\u3000"}
core = set((ROOT / "tools" / "showa_font_core.txt").read_text(encoding="utf-8")) & used
core |= set(map(chr, range(0x20, 0x7F)))
cmap = lambda f: {chr(c) for c in TTFont(SRC / f).getBestCmap()}
no_shippori = used - cmap("SMB-800.ttf")
# 劇情圖、立繪上的字直接指定 Noto Serif TC
drawn = {c for c in read("story-art.js") | read("portraits.js") if c >= "\u2e80"}

# (字型名, 粗細, 檔名, 來源, 先載的字, 其餘的字)
FACES = [
    ("Shippori Mincho B1", 700, "shippori-700", "SMB-700.ttf", core, used),
    ("Shippori Mincho B1", 800, "shippori-800", "SMB-800.ttf", core, used),
    ("Noto Serif TC", 700, "serif-700", "NotoSerifTC.ttf", no_shippori, used),
    ("Noto Serif TC", 900, "serif-900", "NotoSerifTC.ttf", core | drawn | no_shippori, used),
    ("Noto Sans TC", 500, "sans-500", "NotoSansTC.ttf", core, used),
    ("Noto Sans TC", 700, "sans-700", "NotoSansTC.ttf", core, used),
]


def ranges(chars) -> str:
    out, codes = [], sorted(map(ord, chars))
    for c in codes:
        if out and c == out[-1][1] + 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in out)


def cut(font: str, weight: int, chars) -> bytes:
    f = TTFont(SRC / font)
    if "fvar" in f:
        f = instancer.instantiateVariableFont(f, {"wght": weight})
    opt = subset.Options()
    opt.flavor = "woff2"
    s = subset.Subsetter(opt)
    s.populate(text="".join(chars))
    s.subset(f)
    f.flavor = "woff2"
    buf = io.BytesIO()
    f.recalcTimestamp = False
    f.save(buf)
    return buf.getvalue()


def main() -> None:
    OUT.mkdir(exist_ok=True)
    jobs = []
    for family, weight, name, src, first, every in FACES:
        have = cmap(src)
        jobs += [(family, weight, f"{name}-core", src, first & have), (family, weight, f"{name}-rest", src, (every - first) & have)]
    with ProcessPoolExecutor(3) as pool:  # 一個一個裁要快兩分鐘
        made = list(pool.map(cut, [j[3] for j in jobs], [j[1] for j in jobs], [sorted(j[4]) for j in jobs]))
    css = ["/* 由 tools/build_showa_fonts.py 產生，不要手改 */"]
    for (family, weight, name, _, chars), data in zip(jobs, made):
        (OUT / f"{name}.woff2").write_bytes(data)
        v = hashlib.sha1(data).hexdigest()[:8]
        css.append(f'@font-face {{ font-family: "{family}"; font-weight: {weight}; font-display: swap; '
                   f'src: url("./fonts/{name}.woff2?v={v}") format("woff2"); unicode-range: {ranges(chars)}; }}')
        print(f"{name}: {len(chars)} 字 {len(data) // 1024} KB")
    (GAME / "fonts.css").write_text("\n".join(css) + "\n", encoding="utf-8", newline="\n")
    # 兩套明體都沒有的字（多半是簡體），給 sim/fonts.test.mjs 判斷是不是漏跑
    lost = sorted(c for c in no_shippori - cmap("NotoSerifTC.ttf") if "\u2e80" <= c <= "\u9fff")
    (OUT / "not-in-font.txt").write_text("".join(lost) + "\n", encoding="utf-8", newline="\n")
    print(f"兩套明體都沒有的字：{len(lost)} 個")


if __name__ == "__main__":
    main()
