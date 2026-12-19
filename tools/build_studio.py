"""把五款遊戲打包成對外發文用的獨立網站 nearmiss-studio.github.io（2026-12-19）。

跟作品集（build_portfolio.py，自己試玩用）的差別：沒有大廳、沒有返回連結、不放製作用的檔案；
方塊露營直接放遊戲本體（取自 blockforest 儲存庫），不是內嵌。

用法（在專案根目錄）：
    python tools/build_studio.py            只打包到 build/studio/
    python tools/build_studio.py --publish  打包後 commit 並推上線
    python tools/build_studio.py --home --publish  只更新首頁（工作室官網），不動遊戲
"""
import shutil
import subprocess
import sys

import build_portfolio as bp

SITE = "https://nearmiss-studio.github.io/"
OUT = bp.ROOT / "build" / "studio"
REPO = "https://github.com/nearmiss-studio/nearmiss-studio.github.io.git"
CAMP_REPO = "https://github.com/Ayun077/blockforest.git"
CAMP = bp.ROOT / "build" / "blockforest-web"

# 網址名稱 -> 原始資料夾
GAMES = {
    "monster-claims": "31-monster-claims-cards",
    "showa-parlor": "83-pinball-mint",
    "darwin-codex": "87-darwin-almanac",
    "shimenawa": "88-kekkai-seal",
}
# 製作用的檔案，遊戲不會讀
DEV_ONLY = ("design", "tools", "verifier", "store", "src", "*.md", "*.py", "*-proposals.html", "*-gallery.html",
            "story-reader.html", "verify-*.js", "extract.js", "build.js", "strings.json", "參考圖")

# 引擎啟動後會把分頁標題改回專案內部名稱（不能改，存檔路徑靠它），所以把標題鎖住
CAMP_TITLE = ("<title>方塊露營 Block Camp</title>\n"
              '\t\t<script>Object.defineProperty(document, "title", { get: () => "方塊露營 Block Camp", set() {} });</script>')


def git(*args, cwd=OUT) -> str:
    return subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True, text=True, encoding="utf-8").stdout


def build() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.iterdir():
        if old.name != ".git":
            shutil.rmtree(old) if old.is_dir() else old.unlink()

    for slug, src in GAMES.items():
        bp.copy_clean(bp.ROOT / "prototypes" / src, OUT / slug, extra_skip=DEV_ONLY)
    bp.copy_clean(bp.ROOT / "prototypes" / "shared", OUT / "shared")
    og = OUT / "shared" / "og"
    (og / "kekkai-seal.jpg").rename(og / "shimenawa.jpg")
    shutil.copy2(OUT / "shimenawa" / "assets" / "icon-192.png", og / "shimenawa-icon.png")

    # 還沒提交的草稿檔不對外放
    for slug, src in GAMES.items():
        for name in git("ls-files", "--others", "-z", "--", ".", cwd=bp.ROOT / "prototypes" / src).split("\0"):
            if name and (OUT / slug / name).is_file():
                (OUT / slug / name).unlink()

    if CAMP.exists():
        git("fetch", "-q", "--depth", "1", "origin", "HEAD", cwd=CAMP)
        git("reset", "-q", "--hard", "FETCH_HEAD", cwd=CAMP)
    else:
        git("clone", "-q", "--depth", "1", CAMP_REPO, str(CAMP), cwd=bp.ROOT)
    bp.copy_clean(CAMP, OUT / "block-camp")

    # 分享預覽與分頁圖示沿用作品集那套，只換網址；這裡沒有大廳，返回連結一律藏起來
    bp.SITE, bp.GAMES = SITE, OUT
    bp.SHARE["shimenawa"] = bp.SHARE.pop("kekkai-seal")
    bp.LOBBY_GUARD = '  <style>a[href="../index.html"] { display: none !important; }</style>\n'
    camp = OUT / "block-camp" / "index.html"
    camp.write_text(camp.read_text(encoding="utf-8").replace("<title>Block Forest</title>", CAMP_TITLE),
                    encoding="utf-8", newline="\n")
    for slug in bp.SHARE:
        bp.make_standalone(slug)

    card = OUT / "darwin-codex" / "share-card.js"
    card.write_text(card.read_text(encoding="utf-8").replace("https://ayun077.github.io/slide-puzzle/games/", SITE),
                    encoding="utf-8", newline="\n")

    # 對外網站不該出現舊帳號的網址
    for f in OUT.rglob("*"):
        if f.suffix in (".html", ".js", ".css", ".json") and ".git" not in f.parts and "ayun077" in f.read_text(encoding="utf-8", errors="ignore").lower():
            raise SystemExit(f"還有舊網址：{f}")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    print(f"已輸出：{OUT}")


def home() -> None:
    """首頁放工作室官網；原稿在 build/studio-home（官網自己的儲存庫），只把網址換成這裡的。"""
    src = bp.ROOT / "build" / "studio-home"
    for f in src.iterdir():
        if f.name == ".git":
            continue
        if f.is_dir():
            shutil.copytree(f, OUT / f.name, dirs_exist_ok=True)
        else:
            shutil.copy2(f, OUT / f.name)
    page = OUT / "index.html"
    html = page.read_text(encoding="utf-8")
    old = html.split('rel="canonical" href="')[1].split('"')[0]
    page.write_text(html.replace(old, SITE), encoding="utf-8", newline="\n")
    print("已更新首頁")


def publish() -> None:
    if not (OUT / ".git").exists():
        git("init", "-q", "-b", "main")
        git("remote", "add", "origin", REPO)
    # 公開的提交紀錄只寫工作室名稱，不帶個人信箱
    git("config", "user.name", "Near Miss Studio")
    git("config", "user.email", "nearmiss-studio@users.noreply.github.com")
    git("config", "core.autocrlf", "false")
    git("add", "-A")
    if git("status", "--porcelain"):
        git("commit", "-q", "-m", "更新遊戲")
    git("push", "-q", "-u", "origin", "main")
    print(f"已推上線：{SITE}")


if __name__ == "__main__":
    if "--home" not in sys.argv:
        build()
    home()
    if "--publish" in sys.argv:
        publish()
