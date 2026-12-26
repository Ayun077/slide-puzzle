"""把作品集大廳與內建小遊戲（魔物保險公司、昭和遊技場、達爾文牌冊、結界師・怪談封印）打包成可一鍵部署的靜態網站；方塊露營則外連至獨立部署的最新版。

用法（在專案根目錄）：
    python tools/build_portfolio.py

輸出：
    build/portfolio/
      ├── index.html
      └── games/
          ├── monster-claims/   (來自 prototypes/31-monster-claims-cards/)
          └── showa-parlor/     (來自 prototypes/83-pinball-mint/)
"""
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build" / "portfolio"
GAMES = OUT / "games"

SKIP_NAMES = {"stamp-styles-preview.html", "build_single.py", "STORIES.md", "README.md", "style-gallery.html", "styles", "card-*.jpg", "verify-levels.js", "HANDOFF.md", "supabase", "sim"}


def copy_clean(src: Path, dst: Path, extra_skip: tuple = ()) -> None:
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(
        src,
        dst,
        ignore=shutil.ignore_patterns("*.import", ".git*", "__pycache__", *SKIP_NAMES, *extra_skip),
    )


def shrink_js(path: Path) -> None:
    """拿掉註解與縮排讓玩家少下載一點；失敗就照原檔發佈，不擋上線。"""
    try:
        r = subprocess.run(["node", "--expose-internals", str(ROOT / "tools" / "shrink_js.cjs"), str(path)],
                           capture_output=True, text=True, encoding="utf-8", timeout=120)
        print(r.stdout.strip() if r.returncode == 0 else f"警告：{path.name} 沒有縮小，照原檔發佈\n{r.stderr[-500:]}")
    except (OSError, subprocess.TimeoutExpired) as e:
        print(f"警告：{path.name} 沒有縮小，照原檔發佈（{e}）")


SITE = "https://ayun077.github.io/slide-puzzle/games/"

# 五款各自是獨立網頁（2026-12-19）：貼文時的預覽標題、說明與圖片（圖在 prototypes/shared/og/）
SHARE = {
    "monster-claims": ("魔物保險公司：理賠窗口", "扮演魔王城理賠專員，用條款打臉魔物、抓出偽造的單據。瀏覽器直接玩。"),
    "showa-parlor": ("昭和遊技場", "改裝釘子與零件，把彈珠送進中央大當，還清每一波帳單。瀏覽器直接玩。"),
    "block-camp": ("方塊露營", "點一下方塊讓它滑出去，湊齊 3 個同色就消除，拼出底下的像素畫。瀏覽器直接玩。"),
    "darwin-codex": ("達爾文牌冊：真的有人這樣做了", "三張塔羅牌在說誰？翻牌、認出他，再猜他當年怎麼做。瀏覽器直接玩。"),
    "kekkai-seal": ("百鬼注連・怪談封印", "跟毒舌黑貓用一條紅線封印妖怪，每關唯一解的和風推理解謎。瀏覽器直接玩。"),
}

# 「返回大廳」只有從大廳點進來的人看得到；直接開網址的玩家看到的是獨立的遊戲網頁
LOBBY_GUARD = """  <style>html:not(.from-lobby) a[href="../../index.html"] { display: none !important; }</style>
  <script>
    (function () {
      var lobby = new URL("../../", location.href).href;
      var from = document.referrer.split(/[?#]/)[0];
      if (from === lobby || from === lobby + "index.html") document.documentElement.classList.add("from-lobby");
    })();
  </script>
"""


def make_standalone(slug: str) -> None:
    """在遊戲首頁的 </head> 前加上分享預覽、分頁圖示與大廳連結的顯示條件。"""
    title, desc = SHARE[slug]
    page = GAMES / slug / "index.html"
    txt = page.read_text(encoding="utf-8")
    if 'property="og:title"' in txt:  # 兩個對話同時打包會各加一次
        raise SystemExit(f"{slug}：分享預覽已經加過了，可能有另一個打包正在跑，等它結束再重跑")
    url, img = f"{SITE}{slug}/", f"{SITE}shared/og/{slug}.jpg"
    if not (GAMES / "shared" / "og" / f"{slug}.jpg").exists():
        raise SystemExit(f"缺少分享圖：prototypes/shared/og/{slug}.jpg")
    head = f"""  <link rel="canonical" href="{url}" />
  <meta name="description" content="{desc}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{desc}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{img}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
"""
    if 'rel="icon"' not in txt:
        icon = "assets/icon-192.png" if slug == "kekkai-seal" else f"../shared/og/{slug}-icon.png"
        head += f'  <link rel="icon" type="image/png" href="{icon}" />\n'
    if txt.count("</head>") != 1:
        raise SystemExit(f"{slug}：找不到唯一的 </head>")
    page.write_text(txt.replace("</head>", head + LOBBY_GUARD + "</head>"), encoding="utf-8", newline="\n")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    copy_clean(ROOT / "prototypes" / "31-monster-claims-cards", GAMES / "monster-claims")
    copy_clean(ROOT / "prototypes" / "83-pinball-mint", GAMES / "showa-parlor")
    shrink_js(GAMES / "showa-parlor" / "game.js")
    copy_clean(ROOT / "prototypes" / "87-darwin-almanac", GAMES / "darwin-codex")
    # 結界師：翻譯工具與原文清單不上線（遊戲只需要 i18n/i18n.js 與 i18n/<語言>.js）
    copy_clean(ROOT / "prototypes" / "88-kekkai-seal", GAMES / "kekkai-seal",
               extra_skip=("extract.js", "build.js", "strings.json", "src", "參考圖", "store", "STORY_OUTLINE.md", "外傳交接.md", "gaiden-import.py"))
    # 方塊露營：站內遊玩頁（內嵌獨立部署的最新版，同網域、進度共用，2026-12-01）
    copy_clean(ROOT / "prototypes" / "block-camp-play", GAMES / "block-camp")
    if (ROOT / "prototypes" / "shared").exists():
        copy_clean(ROOT / "prototypes" / "shared", GAMES / "shared")

    # 修正各遊戲內的「返回大廳」連結指回作品集首頁
    for gdir in ("monster-claims", "showa-parlor", "darwin-codex"):
        ghtml = GAMES / gdir / "index.html"
        if ghtml.exists():
            txt = ghtml.read_text(encoding="utf-8").replace('href="../index.html"', 'href="../../index.html"')
            ghtml.write_text(txt, encoding="utf-8", newline="\n")

    for slug in SHARE:
        make_standalone(slug)

    # 複製隱私權與 app-ads.txt（若有）
    netlify = ROOT / "prototypes" / "netlify-site"
    for name in ("privacy.html", "app-ads.txt", "icon.png"):
        f = netlify / name
        if f.exists():
            shutil.copy2(f, OUT / name)

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    replacements = {
        "./prototypes/31-monster-claims-cards/": "./games/monster-claims/",
        "./prototypes/83-pinball-mint/": "./games/showa-parlor/",
        "./prototypes/87-darwin-almanac/": "./games/darwin-codex/",
        "./prototypes/88-kekkai-seal/": "./games/kekkai-seal/",
        "./prototypes/block-camp-play/": "./games/block-camp/",
        "./prototypes/shared/": "./games/shared/",
    }
    for old, new in replacements.items():
        html = html.replace(old, new)

    (OUT / "index.html").write_text(html, encoding="utf-8", newline="\n")
    cover = ROOT / "block-camp-cover.png"
    if cover.exists():
        shutil.copy2(cover, OUT / "block-camp-cover.png")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    print(f"已輸出作品集大廳：{OUT}")


if __name__ == "__main__":
    main()
