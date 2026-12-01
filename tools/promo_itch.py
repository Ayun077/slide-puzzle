# itch 封面與橫幅（2026-12-01 改名「方塊露營 Block Camp」後重做）
#   python tools/promo_itch.py → docs/itch/cover_630x500.png、docs/itch/promo/banner_960x300.png
# 素材：遊戲圖示（assets/icon/icon_512.png）、像素字型 Cubic 11（OFL）；方塊畫法與 CrazyGames 封面共用（tools/promo_covers.py）
from PIL import Image, ImageDraw, ImageFont

FONT = "assets/fonts/Cubic11-subset.ttf.bin"
ORANGE, DARK, GREEN = "#e8823a", "#5a3b22", "#4f7a3a"
COLS = [("#e8823a", "#fff8ec"), ("#f2f0ea", "#5a3b22"), ("#4a5878", "#fff8ec"), ("#7cc4ea", "#3a2414"), ("#8dbf5a", "#fff8ec"), ("#c17ad9", "#fff8ec")]
DIRS = [(-1, 0), (0, -1), (1, 0), (0, 1)]


def block(d, x, y, s, k, dk=None):
    c, ac = COLS[k % len(COLS)]
    dx, dy = DIRS[(k if dk is None else dk) % 4]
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


def shadow_text(d, xy, s, f, fill, shade, off, anchor="mm"):
    d.text((xy[0] + off, xy[1] + off), s, font=f, fill=shade, anchor=anchor)
    d.text(xy, s, font=f, fill=fill, anchor=anchor)


# ---------- 封面 630×500 ----------
img = Image.new("RGB", (630, 500))
d = ImageDraw.Draw(img)
for y in range(500):
    t = y / 500
    d.line([(0, y), (630, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip((252, 241, 222), (246, 222, 186))))
s = 320
x, y = 28, 78
icon = Image.open("assets/icon/icon_512.png").convert("RGB").resize((s, s), Image.NEAREST)
m = Image.new("L", (s, s), 0)
ImageDraw.Draw(m).rounded_rectangle([0, 0, s - 1, s - 1], 40, fill=255)
d.rounded_rectangle([x + 6, y + 12, x + s + 6, y + s + 12], 46, fill="#e0a86a")
d.rounded_rectangle([x - 6, y - 6, x + s + 6, y + s + 6], 46, fill="#3a2414")
img.paste(icon, (x, y), m)
big = ImageFont.truetype(FONT, 88)
shadow_text(d, (495, 108), "方塊", big, ORANGE, DARK, 3)
shadow_text(d, (495, 200), "露營", big, "#5f9444", DARK, 3)
shadow_text(d, (495, 272), "BLOCK CAMP", ImageFont.truetype(FONT, 34), DARK, "#f6d6a8", 2)
for k in range(4):
    block(d, 388 + k * 56, 312, 46, [0, 1, 2, 3][k], [0, 1, 2, 3][k])
d.rectangle([0, 438, 630, 500], fill="#8cc35e")
d.rectangle([0, 438, 630, 444], fill="#a9d46f")
shadow_text(d, (315, 472), "點一下就滑出，湊 3 個同色就消除！", ImageFont.truetype(FONT, 26), "#fff8ec", "#4f7a3a", 2)
img.save("docs/itch/cover_630x500.png")

# ---------- 橫幅 960×300（透明背景，itch「Edit theme → Banner」） ----------
img = Image.new("RGBA", (960, 300), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
shadow_text(d, (480, 125), "方塊露營", ImageFont.truetype(FONT, 110), ORANGE, DARK, 3)
shadow_text(d, (480, 222), "BLOCK CAMP", ImageFont.truetype(FONT, 40), GREEN, "#fff8ec", 2)
for k, (bx, by, dk) in enumerate([(32, 42, 0), (112, 122, 1), (42, 192, 2)]):
    block(d, bx, by, 66, k, dk)
for k, (bx, by, dk) in enumerate([(832, 52, 3), (872, 142, 0), (792, 202, 1)]):
    block(d, bx, by, 66, k + 3, dk)
img.save("docs/itch/promo/banner_960x300.png")
print("ok")
