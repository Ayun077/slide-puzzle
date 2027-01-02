"""百鬼注連的字型：裁成只含遊戲用到的字，輸出 prototypes/88-kekkai-seal/fonts/。
用法：python tools/build_kekkai_fonts.py <原始字型資料夾>（要 pip install fonttools brotli）
  原始字型：github.com/google/fonts 的 ofl/ 底下（都是 OFL 授權），改名放同一個資料夾：
    lxgwwenkaitc/LXGWWenKaiTC-Bold.ttf → wenkai-700.ttf、notosanstc/NotoSansTC[wght].ttf → NotoSansTC.ttf
    kleeone/KleeOne-SemiBold.ttf → klee-600.ttf、notosansjp/NotoSansJP[wght].ttf → NotoSansJP.ttf
中文與日文各一份 css，只載目前語言的。每種字型分兩包：core 是開場到主頁會出現的字
（tools/kekkai_font_core.txt，加上每一話的標題、妖怪名和墨丸的台詞），rest 是其餘的字，畫面用到才下載。
新增畫面文字或翻譯後要重跑；漏跑的話 verify-fonts.js 會列出缺哪些字。
"""
import hashlib
import io
import json
import pathlib
import re
import sys
from concurrent.futures import ProcessPoolExecutor

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
GAME = ROOT / "prototypes" / "88-kekkai-seal"
SRC = pathlib.Path(sys.argv[1])
OUT = GAME / "fonts"


def fixed(*pairs):
    return {chr(c) for a, b in pairs for c in range(a, b + 1)}


ASCII = fixed((0x20, 0x7E))
# 固定都收：拉丁補充、一般標點、箭頭、幾何圖形、CJK 標點、假名、全形
BASE = ASCII | fixed((0xA0, 0xFF), (0x2010, 0x2044), (0x2190, 0x2193), (0x25A0, 0x25FF), (0x3000, 0x303F), (0x3041, 0x30FF), (0xFF01, 0xFF5E))
# 跟 verify-fonts.js 同一份規則：根目錄的程式（測試除外）、index.html、兩份翻譯
code = "".join(p.read_text(encoding="utf-8") for p in sorted(GAME.glob("*.js")) if not p.name.startswith("verify-"))
code += (GAME / "index.html").read_text(encoding="utf-8")
tr = {lang: "".join(json.loads((GAME / "i18n" / "src" / f"{lang}.json").read_text(encoding="utf-8")).values()) for lang in ("en", "ja")}
ok = lambda s: {c for c in s if c.isprintable() or c == "\u3000"}
core_txt = ok((ROOT / "tools" / "kekkai_font_core.txt").read_text(encoding="utf-8"))
names = re.findall(r"""\b(?:title|name)["']?:\s*["']([^"'\n]{1,24})["']""", code)
# 墨丸在主頁講的話：game.js 裡用「」整句包起來的字串
names += re.findall(r"""["'](「[^"'\n]{2,60}」)["']""", (GAME / "game.js").read_text(encoding="utf-8"))
ja_map = json.loads((GAME / "i18n" / "src" / "ja.json").read_text(encoding="utf-8"))
USED = {"zh": BASE | ok(code) | ok(tr["en"]), "ja": BASE | ok(tr["ja"])}
CORE = {"zh": ASCII | core_txt | ok("".join(names)), "ja": ASCII | core_txt | ok("".join(ja_map.get(n, "") for n in names)) | fixed((0x3041, 0x30FF))}

# (語言, 字型名, css 的粗細, 檔名, 來源)
FACES = [
    ("zh", "LXGW WenKai TC", "700", "wenkai", "wenkai-700.ttf"),
    ("zh", "Noto Sans TC", "400 700", "sans-tc", "NotoSansTC.ttf"),
    ("ja", "Klee One", "600", "klee", "klee-600.ttf"),
    ("ja", "Noto Sans JP", "400 700", "sans-jp", "NotoSansJP.ttf"),
]


def ranges(chars) -> str:
    out = []
    for c in sorted(map(ord, chars)):
        if out and c == out[-1][1] + 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in out)


def cut(font: str, chars) -> bytes:
    f = TTFont(SRC / font)
    opt = subset.Options()
    opt.flavor = "woff2"
    s = subset.Subsetter(opt)
    s.populate(text="".join(chars))
    s.subset(f)
    if "fvar" in f:  # 先裁再收窄粗細；反過來 fonttools 會出錯
        f = instancer.instantiateVariableFont(f, {"wght": (400, 700)})
    f.flavor = "woff2"
    f.recalcTimestamp = False
    buf = io.BytesIO()
    f.save(buf)
    return buf.getvalue()


def main() -> None:
    OUT.mkdir(exist_ok=True)
    jobs = []
    for lang, family, weight, name, src in FACES:
        have = {chr(c) for c in TTFont(SRC / src).getBestCmap()}
        # 標題、妖怪名、台詞都是楷體；黑體在主頁只有幾行小字，核心包只收抓到的字，慢網路少等一點
        core = (CORE[lang] if name in ("wenkai", "klee") else ASCII | core_txt) & USED[lang] & have
        jobs += [(lang, family, weight, f"{name}-core", src, core), (lang, family, weight, f"{name}-rest", src, (USED[lang] & have) - core)]
        lost = sorted(c for c in USED[lang] - have if "\u3400" <= c <= "\u9fff")
        print(f"{family} 原廠沒有的漢字：{''.join(lost) or '無'}")
    with ProcessPoolExecutor(3) as pool:
        made = list(pool.map(cut, [j[4] for j in jobs], [sorted(j[5]) for j in jobs]))
    css = {lang: ["/* 由 tools/build_kekkai_fonts.py 產生，不要手改 */"] for lang in ("zh", "ja")}
    for (lang, family, weight, name, _, chars), data in zip(jobs, made):
        (OUT / f"{name}.woff2").write_bytes(data)
        v = hashlib.sha1(data).hexdigest()[:8]
        css[lang].append(f'@font-face {{ font-family: "{family}"; font-weight: {weight}; font-display: swap; '
                         f'src: url("{name}.woff2?v={v}") format("woff2"); unicode-range: {ranges(chars)}; }}')
        print(f"{name}: {len(chars)} 字 {len(data) // 1024} KB")
    page = (GAME / "index.html").read_bytes().decode("utf-8")
    for lang, lines in css.items():
        text = "\n".join(lines) + "\n"
        (OUT / f"{lang}.css").write_text(text, encoding="utf-8", newline="\n")
        # 版號跟著內容走，玩家才不會讀到舊的
        page, n = re.subn(rf"fonts/{lang}\.css\?v=\w+", f"fonts/{lang}.css?v={hashlib.sha1(text.encode()).hexdigest()[:8]}", page)
        assert n == 1, f"index.html 找不到 fonts/{lang}.css"
    (GAME / "index.html").write_bytes(page.encode("utf-8"))


if __name__ == "__main__":
    main()
