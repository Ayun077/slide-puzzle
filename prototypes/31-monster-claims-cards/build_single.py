"""把《魔物保險公司：理賠窗口》打包成單一 HTML 檔，方便傳給朋友試玩或上傳到 itch.io。

用法（在專案根目錄）：
    python prototypes/31-monster-claims-cards/build_single.py

輸出：
    build/魔物保險公司-試玩版.html   單一檔案，雙擊就能玩（字型需要網路，沒網路會用系統字型）
    build/monster-claims-itch.zip   內含 index.html，可直接上傳到 itch.io 的 HTML 遊戲
"""
import base64
import re
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "build"


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8")


def main() -> None:
    html = read(HERE / "index.html")

    # CSS：把 scene.svg 換成 data URI 後內嵌
    css = read(HERE / "style.css")
    scene = base64.b64encode((HERE / "scene.svg").read_bytes()).decode("ascii")
    css = css.replace('url("./scene.svg")', f'url("data:image/svg+xml;base64,{scene}")')
    html, n = re.subn(r'<link rel="stylesheet" href="\./style\.css\?v=\d+" />',
                      lambda _: f"<style>\n{css}\n</style>", html)
    assert n == 1, "找不到 style.css"
    # 外觀層（theme.css、comic.css、decor.css）照原本順序內嵌
    for name in ("theme.css", "comic.css", "decor.css"):
        layer = read(HERE / name)
        html, n = re.subn(rf'<link rel="stylesheet" href="\./{re.escape(name)}\?v=\d+" />',
                          lambda _: f"<style>\n{layer}\n</style>", html)
        assert n == 1, f"找不到 {name}"

    # JS：本地檔案依原本順序內嵌，外部 CDN（如 Three.js）保留原標籤
    def inline_script(m: re.Match) -> str:
        raw = m.group(1)
        if raw.startswith("http://") or raw.startswith("https://"):
            return m.group(0)
        src = raw.split("?")[0]
        code = read((HERE / src).resolve()).replace("</script", "<\\/script")
        return "<script>\n" + code + "\n</script>"

    # 單檔版沒有別的檔案可載：翻譯全部內嵌，語言判斷照留、只拿掉載入那行
    html, k = re.subn(r"\n[^\n]*document\.write\('<script src=\"\./i18n/[^\n]*", "", html)
    assert k == 1, "找不到 i18nLoader 的載入行"
    tags = "".join(f'<script src="./i18n/{p.name}"></script>\n' for p in sorted((HERE / "i18n").glob("*.js")) if p.name != "extract.js")
    html = html.replace('<script src="./game.js', tags + '<script src="./game.js')
    html, n = re.subn(r'<script src="([^"]+)"></script>', inline_script, html)

    # 背景音樂：music/ 裡有檔案就內嵌成 data URI（沒有就維持原路徑，遊戲會安靜地跳過）
    for mp3 in sorted((HERE / "music").glob("*.mp3")):
        data = base64.b64encode(mp3.read_bytes()).decode("ascii")
        html = html.replace(f"'./music/{mp3.name}'", f"'data:audio/mpeg;base64,{data}'")
    assert n >= 5, f"內嵌的 script 只有 {n} 個"

    # 單檔版沒有大廳：拿掉返回大廳的連結
    # 單檔版沒有大廳：拿掉返回大廳的連結
    html = html.replace('<a href="../index.html" class="btn">返回大廳</a>', '')
    html = html.replace('<a href="../index.html">回到大廳</a>', '')
    assert "../" not in html, "還有指向上層資料夾的路徑"

    OUT.mkdir(exist_ok=True)
    single = OUT / "魔物保險公司-試玩版.html"
    single.write_text(html, encoding="utf-8", newline="\n")
    with zipfile.ZipFile(OUT / "monster-claims-itch.zip", "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("index.html", html)
    print(f"已輸出：{single}（{single.stat().st_size // 1024} KB）")
    print(f"已輸出：{OUT / 'monster-claims-itch.zip'}")


if __name__ == "__main__":
    main()
