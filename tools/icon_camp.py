# App 圖示加上露營元素（2026-12-01 改名「方塊露營」）：左邊一頂帳篷、右邊一堆營火，小狐狸和方塊不動。
#   python tools/icon_camp.py → 改寫 assets/icon/icon_512.png、icon_192.png、adaptive_bg_432.png
# 開機畫面 assets/icon/splash.png 的圖示（x 168、y 360、384×384）也同步貼上改動的像素。
# 只能跑一次（直接畫在現有圖示上）；要重來先 git checkout 這三張圖。
from PIL import Image, ImageDraw

PAL = {
    "O": "#3a2414",  # 外框
    "R": "#e0663f",  # 帳篷布
    "L": "#f29a6a",  # 帳篷受光面
    "d": "#b0472c",  # 帳篷陰影面
    "D": "#5a3b22",  # 帳篷門
    "y": "#f08a24",  # 火（外）
    "Y": "#ffcf4a",  # 火（中）
    "W": "#fff3b0",  # 火（心）
    "B": "#8b5a3c",  # 木柴
}
TENT = [
    ".....O...O.....",
    "......O.O......",
    ".......O.......",
    "......OLO......",
    ".....OLRdO.....",
    "....OLRDddO....",
    "...OLRRDDddO...",
    "..OLRRDDDDddO..",
    ".OLRRRDDDDdddO.",
    "OLRRRRDDDDddddO",
    "OOOOOOOOOOOOOOO",
]
FIRE = [
    "....y....",
    "...yYy...",
    "..yYWYy..",
    "..yYWYy..",
    ".yyYYYyy.",
    "OOyyyyyOO",
    "OBBOBOBBO",
    ".OOO.OOO.",
]


def paint(img, art, x, bottom, cell):
    d = ImageDraw.Draw(img)
    top = bottom - len(art) * cell
    for r, row in enumerate(art):
        for c, ch in enumerate(row):
            if ch != ".":
                d.rectangle([x + c * cell, top + r * cell, x + (c + 1) * cell - 1, top + (r + 1) * cell - 1], fill=PAL[ch])


# 商店圖示 512：方塊佔 x 144～368、草地從 y 約 404 開始
big = Image.open("assets/icon/icon_512.png").convert("RGBA")
paint(big, TENT, 10, 408, 8)
paint(big, FIRE, 396, 412, 9)
big.save("assets/icon/icon_512.png")
big.resize((192, 192), Image.BOX).save("assets/icon/icon_192.png")

# Android 自適應背景 432：啟動器只露出中間約 288（x 72～360），前景方塊佔 x 144～288
bg = Image.open("assets/icon/adaptive_bg_432.png").convert("RGBA")
paint(bg, TENT, 96, 322, 5)  # 右半邊躲在方塊後面
paint(bg, FIRE, 290, 324, 5)
bg.save("assets/icon/adaptive_bg_432.png")
print("ok")
