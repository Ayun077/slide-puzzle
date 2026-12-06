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
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build" / "portfolio"
GAMES = OUT / "games"

SKIP_NAMES = {"stamp-styles-preview.html", "build_single.py", "STORIES.md", "README.md", "style-gallery.html", "styles", "card-*.jpg", "verify-levels.js", "HANDOFF.md", "supabase"}


def copy_clean(src: Path, dst: Path, extra_skip: tuple = ()) -> None:
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(
        src,
        dst,
        ignore=shutil.ignore_patterns("*.import", ".git*", "__pycache__", *SKIP_NAMES, *extra_skip),
    )


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    copy_clean(ROOT / "prototypes" / "31-monster-claims-cards", GAMES / "monster-claims")
    copy_clean(ROOT / "prototypes" / "83-pinball-mint", GAMES / "showa-parlor")
    copy_clean(ROOT / "prototypes" / "87-darwin-almanac", GAMES / "darwin-codex")
    # 結界師：翻譯工具與原文清單不上線（遊戲只需要 i18n/i18n.js 與 i18n/<語言>.js）
    copy_clean(ROOT / "prototypes" / "88-kekkai-seal", GAMES / "kekkai-seal",
               extra_skip=("extract.js", "build.js", "strings.json", "src", "參考圖", "store"))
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
        "python -m http.server 8080": "https://itch.io / Netlify / Vercel",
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
