"""把五款遊戲打包成對外發文用的獨立網站 nearmiss-studio.github.io（2026-12-19）。

跟作品集（build_portfolio.py，自己試玩用）的差別：沒有大廳、沒有返回連結、不放製作用的檔案；
方塊露營直接放遊戲本體（取自 blockforest 儲存庫），不是內嵌。

用法（在專案根目錄）：
    python tools/build_studio.py            只打包到 build/studio/
    python tools/build_studio.py --publish  打包後 commit 並推上線
    python tools/build_studio.py --home --publish  只更新首頁（工作室官網），不動遊戲
    加 --allow-delete                       真的要下架遊戲或一次刪很多檔時才加

好幾個對話共用 build/studio：同時跑會自動排隊；要推的內容少了遊戲或少一大批檔就拒絕推
（2026-12-30 兩邊撞在一起，把五款遊戲從線上刪掉約 6 分鐘）。
別的資料夾先推了也沒關係，會自動接在線上最新版後面；但這個資料夾落後 master 就拒絕推，免得把別人剛上線的蓋回舊版。
"""
import contextlib
import msvcrt
import shutil
import subprocess
import sys
import time

import build_portfolio as bp

SITE = "https://nearmiss-studio.github.io/"
OUT = bp.ROOT / "build" / "studio"
REPO = "https://github.com/nearmiss-studio/nearmiss-studio.github.io.git"
CAMP_REPO = "https://github.com/Ayun077/blockforest.git"
CAMP = bp.ROOT / "build" / "blockforest-web"
LOCK_WAIT = 600  # 排隊最多等幾秒
MAX_DELETE = 20  # 一次刪超過這麼多檔就當成出錯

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


@contextlib.contextmanager
def only_one():
    """整段打包＋推送只准一個在跑。鎖由系統管，程式當掉會自動放開。"""
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT.parent / "studio.lock", "a+b") as f:
        end, told = time.time() + LOCK_WAIT, False
        while True:
            try:
                f.seek(0)
                msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
                break
            except OSError:
                if time.time() > end:
                    raise SystemExit("等太久了：另一個對話還在更新工坊網站，晚點再跑")
                if not told:
                    print("另一個對話正在更新工坊網站，排隊中…", flush=True)
                    told = True
                time.sleep(1)
        try:
            yield
        finally:
            f.seek(0)
            msvcrt.locking(f.fileno(), msvcrt.LK_UNLCK, 1)


def check_master_fresh() -> None:
    """打包的內容來自這個資料夾；落後 master 就不推，否則會把別人剛上線的遊戲蓋回舊版。"""
    git("fetch", "-q", "origin", "master", cwd=bp.ROOT)
    behind = git("rev-list", "--count", "HEAD..origin/master", cwd=bp.ROOT).strip()
    if behind != "0":
        raise SystemExit(f"沒有推：這個資料夾落後 master {behind} 筆，先跑 git merge --ff-only origin/master 再重跑")


def match_online() -> None:
    """只更新首頁時不會重新打包遊戲，先把輸出資料夾換成線上現在的內容，免得帶到舊的遊戲檔。"""
    if (OUT / ".git").exists() and git("ls-remote", "--heads", "origin", "main"):
        git("fetch", "-q", "origin", "main")
        git("reset", "-q", "--hard", "origin/main")
        git("clean", "-fdq")


def check_not_gutted() -> None:
    """推之前跟線上比：少了哪款遊戲、或少一大批檔，就不推。"""
    if "--allow-delete" in sys.argv:
        return
    lost = [s for s in ["", *GAMES, "block-camp"] if not (OUT / s / "index.html").is_file()]
    if lost:
        raise SystemExit("沒有推：缺少 " + "、".join(s or "首頁" for s in lost) + " 的 index.html，重跑一次完整打包")
    git("fetch", "-q", "origin", "main")
    gone = git("diff", "--cached", "--no-renames", "--diff-filter=D", "--name-only", "origin/main").splitlines()
    if len(gone) > MAX_DELETE:
        raise SystemExit(f"沒有推：會從線上刪掉 {len(gone)} 個檔（例如 {gone[0]}）。確定要刪就加 --allow-delete")


def build() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.iterdir():
        if old.name != ".git":
            shutil.rmtree(old) if old.is_dir() else old.unlink()

    for slug, src in GAMES.items():
        bp.copy_clean(bp.ROOT / "prototypes" / src, OUT / slug, extra_skip=DEV_ONLY)
    bp.shrink_js(OUT / "showa-parlor" / "game.js")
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
    """首頁放工作室官網（原稿在 prototypes/studio-home/）。"""
    shutil.copytree(bp.ROOT / "prototypes" / "studio-home", OUT, dirs_exist_ok=True, ignore=shutil.ignore_patterns("*.import", "design"))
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
    for left in (2, 1, 0):
        if git("ls-remote", "--heads", "origin", "main"):
            check_not_gutted()  # 裡面會 fetch
            git("reset", "-q", "--soft", "origin/main")  # 接在線上最新版後面，檔案內容不變
        if git("status", "--porcelain"):
            git("commit", "-q", "-m", "更新遊戲")
        try:
            git("push", "-q", "-u", "origin", "main")
            break
        except subprocess.CalledProcessError as e:
            if not left:
                raise SystemExit(f"推了三次都沒成功：{e.stderr.strip()}")
            print("推送被拒，可能有人剛好先推了，重新接上再試…", flush=True)
            time.sleep(3)
            check_master_fresh()
    print(f"已推上線：{SITE}")


if __name__ == "__main__":
    with only_one():
        if "--publish" in sys.argv:
            check_master_fresh()
        if "--home" not in sys.argv:
            build()
        elif "--publish" in sys.argv:
            match_online()
        home()
        if "--publish" in sys.argv:
            publish()
