#!/usr/bin/env python3
"""墨丸走路示範頁：從走路圖切出頭，和其餘圖一起嵌進單一 HTML。用法：python tools/walk-demo/build.py"""
import base64, io
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent.parent / "assets"
# 沿項圈與鈴鐺下緣切開（原圖 384x356 座標）
HEAD = [(10, 10), (212, 10), (212, 130), (205, 150), (192, 163), (180, 179), (165, 192), (148, 203), (132, 209),
        (132, 218), (125, 227), (114, 229), (105, 222), (103, 211), (88, 206), (76, 196), (70, 190), (10, 160)]

def uri(img):
    b = io.BytesIO(); img.save(b, "WEBP", quality=90, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()

src = Image.open(ASSETS / "sumimaru_walk4.png").convert("RGBA")
big = Image.new("L", (384 * 4, 356 * 4), 0)
ImageDraw.Draw(big).polygon([(x * 4, y * 4) for x, y in HEAD], fill=255)
src.putalpha(ImageChops.multiply(src.getchannel("A"), big.resize(src.size, Image.LANCZOS)))
html = (HERE / "template.html").read_text(encoding="utf-8")
sp = ASSETS / "sumi_sprites"
for key, im in {"HEAD": src, "BODY": Image.open(sp / "body_acc_none.webp"), "TAILS": Image.open(sp / "tails_default.webp")}.items():
    html = html.replace(f"@@{key}@@", uri(im))
(HERE / "index.html").write_text(html, encoding="utf-8")
print("ok", len(html))
