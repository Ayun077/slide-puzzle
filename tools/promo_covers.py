# CrazyGames 封面三張（2026-11-27；2026-12-01 改名 BLOCK CAMP）：橫 1920×1080、直 800×1200、方 800×800
# 規定：無邊框、文字只能有遊戲名稱、不能有圖示或商店標誌、不能模糊。
#   python tools/promo_covers.py   → docs/crazygames/cover_*.png
# 素材：遊戲圖示（assets/icon/icon_512.png）、關卡截圖的盤面（docs/itch/screenshots/2_playing.png，不含文字）、像素字型 Cubic 11（OFL）
from PIL import Image, ImageDraw, ImageFont
import os

FONT = "assets/fonts/Cubic11-subset.ttf.bin"
OUT = "docs/crazygames"
os.makedirs(OUT, exist_ok=True)
TOP, BOTTOM = (252, 241, 222), (246, 214, 168)
COLS = [("#e8823a", "#fff8ec"), ("#f2f0ea", "#5a3b22"), ("#4a5878", "#fff8ec"), ("#7cc4ea", "#3a2414"), ("#8dbf5a", "#fff8ec"), ("#c17ad9", "#fff8ec")]
DIRS = [(-1, 0), (0, -1), (1, 0), (0, 1)]


def background(w, h):
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    for y in range(h):
        t = y / h
        d.line([(0, y), (w, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(TOP, BOTTOM)))
    g = int(h * 0.88)
    d.rectangle([0, g, w, h], fill="#8cc35e")
    d.rectangle([0, g, w, g + max(4, h // 150)], fill="#a9d46f")
    return img


def block(d, x, y, s, k):
    c, ac = COLS[k % len(COLS)]
    dx, dy = DIRS[k % 4]
    r = s // 6
    d.rounded_rectangle([x, y + s // 12, x + s, y + s + s // 12], r, fill="#3a2414")
    d.rounded_rectangle([x, y, x + s, y + s], r, fill=c, outline="#3a2414", width=max(3, s // 18))
    cx, cy = x + s / 2, y + s / 2
    L, w, hw = s * 0.28, s * 0.07, s * 0.22
    px, py = -dy, dx
    tx, ty = cx - dx * L, cy - dy * L
    bx, by = cx + dx * L * 0.1, cy + dy * L * 0.1
    d.polygon([(tx + px * w, ty + py * w), (bx + px * w, by + py * w), (bx - px * w, by - py * w), (tx - px * w, ty - py * w)], fill=ac)
    d.polygon([(cx + dx * L, cy + dy * L), (bx + px * hw, by + py * hw), (bx - px * hw, by - py * hw)], fill=ac)


def icon_card(img, x, y, s):
    d = ImageDraw.Draw(img)
    icon = Image.open("assets/icon/icon_512.png").convert("RGB").resize((s, s), Image.NEAREST)
    m = Image.new("L", (s, s), 0)
    r = s // 8
    ImageDraw.Draw(m).rounded_rectangle([0, 0, s - 1, s - 1], r, fill=255)
    e = max(6, s // 50)
    d.rounded_rectangle([x + e, y + e * 2, x + s + e, y + s + e * 2], r + e, fill="#c99e6b")
    d.rounded_rectangle([x - e, y - e, x + s + e, y + s + e], r + e, fill="#3a2414")
    img.paste(icon, (x, y), m)


def board(img, x, y, w):
    b = Image.open("docs/itch/screenshots/2_playing.png").convert("RGB").crop((48, 204, 672, 972))
    h = round(b.height * w / b.width)
    img.paste(b.resize((w, h), Image.LANCZOS if w < b.width else Image.NEAREST), (x, y))
    return h


def title(img, cx, y, size, two_lines=False):
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, size)
    lines = ["BLOCK", "CAMP"] if two_lines else ["BLOCK CAMP"]
    off = max(4, size // 16)
    for i, s in enumerate(lines):
        yy = y + i * int(size * 1.05)
        d.text((cx + off, yy + off), s, font=f, fill="#5a3b22", anchor="mm")
        d.text((cx, yy), s, font=f, fill="#e8823a", anchor="mm")


# 橫 1920×1080：左邊圖示＋兩行標題，右邊實際盤面
img = background(1920, 1080)
bh = board(img, 1130, 110, 600)
icon_card(img, 230, 90, 460)
title(img, 460, 720, 140, two_lines=True)
d = ImageDraw.Draw(img)
for k, (x, y) in enumerate([(820, 150), (900, 420), (1790, 260), (1780, 620)]):
    block(d, x, y, 110, k)
img.save(f"{OUT}/cover_landscape_1920x1080.png")

# 直 800×1200：上面標題，中間圖示，下面一排方塊
img = background(800, 1200)
title(img, 400, 170, 120, two_lines=True)
icon_card(img, 160, 380, 480)
d = ImageDraw.Draw(img)
for k in range(5):
    block(d, 70 + k * 136, 940, 116, k)
img.save(f"{OUT}/cover_portrait_800x1200.png")

# 方 800×800：圖示＋標題
img = background(800, 800)
icon_card(img, 200, 70, 400)
title(img, 400, 600, 92)
d = ImageDraw.Draw(img)
for k, (x, y) in enumerate([(40, 60), (650, 120), (60, 380), (640, 420)]):
    block(d, x, y, 100, k)
img.save(f"{OUT}/cover_square_800x800.png")
print("ok")

# ---------- 預覽影片用的背景（遊戲畫面疊在上面，見 docs/crazygames/README.md） ----------
# 橫式：左邊圖示＋標題，右邊留給直式遊戲畫面（x 1150、y 60、540×960）
img = background(1920, 1080)
icon_card(img, 230, 90, 460)
title(img, 460, 720, 140, two_lines=True)
d = ImageDraw.Draw(img)
d.rounded_rectangle([1150 - 14, 60 - 14, 1150 + 540 + 14, 60 + 960 + 14], 28, fill="#3a2414")
for k, (x, y) in enumerate([(860, 150), (900, 450), (1790, 260), (1780, 640)]):
    block(d, x, y, 110, k)
img.save(f"{OUT}/video_bg_landscape.png")
# 直式 1080×1620：上面標題，下面留給遊戲畫面（x 165、y 230、750×1334）
img = background(1080, 1620)
title(img, 540, 120, 110)
d = ImageDraw.Draw(img)
d.rounded_rectangle([165 - 12, 230 - 12, 165 + 750 + 12, 230 + 1334 + 12], 26, fill="#3a2414")
img.save(f"{OUT}/video_bg_portrait.png")
print("video bg ok")
