"""墨丸出門三張插圖（孔版印刷風，跟劇情場景、墨丸同一套畫法）。用法：python tools/patrol_art.py <輸出資料夾> [eave fish shrine]
座標 600×255，輸出 640×272。「街角小記」的小格只露出正中間三分之一：墨丸和認得出地點的東西要放在 x=200~400。"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import riso_ink as R
R.H = R.ry.H = 271
import bg_art as B
R.H = R.ry.H = 271  # bg_art 載入時會改成直幅的高度
from riso_ink import K, S, dark
from bg_art import new, poly, rect, disc, torii, lamp, lantern, RED, CREAM, GOLD
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')

def paste(p, f, x, y, h):
    """貼上墨丸：x＝中心、y＝腳底、h＝高"""
    im = Image.open(os.path.join(A, f)).convert('RGBA'); im = im.crop(im.getbbox()); w = int(im.width*h/im.height*S); im = im.resize((w, int(h*S)), Image.LANCZOS)
    q = Image.new('RGBA', (p.rgb.shape[1], p.rgb.shape[0])); q.paste(im, (int(x*S-w/2), int((y-h)*S))); q = np.asarray(q, 'float32'); m = q[..., 3:]/255; p.rgb[:] = p.rgb*(1-m)+q[..., :3]*m

def eave(p):
    """屋簷：坐在屋脊上，背後一輪大月亮"""
    FAR, MID, T1, T2, T3 = (70, 92, 146), (50, 66, 116), (88, 96, 140), (64, 72, 116), (36, 42, 78)
    disc(p, (250, 224, 158), 312, 96, 96)
    poly(p, FAR, (-10, 150), (50, 106), (118, 150), (150, 150), (150, 128), (214, 128), (214, 160), (400, 160), (452, 112), (520, 156), (520, 134), (612, 134), (612, 280), (-10, 280))
    poly(p, MID, (-10, 190), (30, 168), (96, 168), (140, 200), (460, 200), (492, 166), (570, 166), (612, 192), (612, 280), (-10, 280))
    rect(p, GOLD, 52, 180, 78, 204); p.ln([(65, 180), (65, 204)], w=3.5, col=MID)
    rect(p, GOLD, 520, 178, 540, 198)
    r = poly(p, T2, (-10, 214), (612, 214), (612, 280), (-10, 280))
    for i, x in enumerate(range(-20, 640, 44)): p.ln([(x, 222), (x+(x-300)*.12, 280)], w=13, col=T1, clip=r); p.ln([(x+20, 222), (x+20+(x-280)*.12, 280)], w=5, col=T3, clip=r)
    b = rect(p, T1, -10, 196, 612, 222); rect(p, T3, -10, 214, 612, 224); p.ln(*[[(x, 198), (x, 214)] for x in range(18, 612, 58)], w=4, col=T3, clip=b)
    paste(p, 'sumimaru.png', 312, 203, 166)

def fish(p):
    """魚街：收攤後的魚攤，牠趴在箱子上打量那條魚"""
    W1, W2, WD, WL, WS = (74, 62, 124), (58, 48, 102), (150, 100, 70), (190, 134, 88), (104, 68, 60)
    for i, x in enumerate(range(-10, 612, 52)): rect(p, W2 if i % 2 else W1, x, -10, x+52, 280)
    rect(p, (44, 38, 80), -10, 206, 612, 280)
    # 條紋雨棚
    a = [(-10, -10), (612, -10), (612, 34), (-10, 34)]; poly(p, CREAM, *a)
    for i, x in enumerate(range(-20, 620, 54)):
        c = RED if i % 2 else CREAM; rect(p, c, x, -10, x+54, 34); disc(p, c, x+27, 34, 27, 17)
    lantern(p, 88, 104, .92); lantern(p, 520, 104, .92)
    # 魚攤
    rect(p, WS, 130, 204, 156, 280); rect(p, WS, 452, 204, 478, 280)
    t = poly(p, WL, (104, 176), (504, 176), (520, 204), (88, 204)); rect(p, WD, 88, 200, 520, 226); p.ln([(110, 214), (300, 211), (500, 214)], w=4, col=WS)
    # 碎冰上兩條魚
    p.fill((206, 224, 232), [(372, 180), (384, 164), (420, 158), (470, 160), (490, 180), (480, 188), (384, 188)])
    def fi(x, y, s, c):
        p.fill(dark(c, .7), [(x+34*s, y), (x+34*s, y), (x+58*s, y-17*s), (x+58*s, y-17*s), (x+52*s, y), (x+58*s, y+17*s), (x+58*s, y+17*s)]); b = p.fill(c, [(x-42*s, y+2*s), (x-20*s, y-15*s), (x+10*s, y-15*s), (x+38*s, y), (x+10*s, y+14*s), (x-20*s, y+14*s)])
        p.fill(dark(c, .72), [(x-30*s, y-20*s), (x+40*s, y-20*s), (x+40*s, y-3*s), (x-24*s, y-4*s)], clip=b); p.oval(K, x-27*s, y-1*s, 3.6*s, 3.6*s); p.ln([(x-13*s, y-11*s), (x-9*s, y), (x-13*s, y+10*s)], w=3*s, col=dark(c, .55), clip=b)
    fi(430, 158, .92, (120, 160, 188)); fi(162, 166, .92, (226, 128, 100))
    paste(p, 'sumimaru_crouch.png', 296, 190, 142)

def shrine(p):
    """神社：在鳥居底下睡著了"""
    FAR, MID, NR, ST, SD = (84, 126, 126), (48, 92, 96), (20, 44, 52), (138, 154, 150), (92, 112, 114)
    disc(p, (214, 220, 190), 96, 66, 40)
    p.fill(FAR, [(-20, 150), (60, 112), (150, 140), (230, 96), (330, 130), (430, 100), (620, 140), (620, 290), (-20, 290)])
    p.fill(MID, [(-20, 176), (50, 150), (130, 172), (300, 164), (470, 172), (540, 146), (620, 164), (620, 290), (-20, 290)])
    p.fill(NR, [(620, -20), (424, -20), (440, 22), (486, 34), (510, 62), (556, 58), (580, 84), (620, 76)])
    torii(p, 300, 204, 330, 184)
    lamp(p, 76, 206, .66, True); lamp(p, 526, 206, .66, True)
    for y, c, d in ((196, ST, 0), (222, SD, 0), (229, ST, 1), (254, SD, 1)): rect(p, c, -10, y, 612, 290)
    paste(p, 'sumimaru_sleep.png', 300, 214, 108)

ALL = dict(eave=(31, (88, 116, 172), eave), fish=(32, (74, 62, 124), fish), shrine=(33, (124, 162, 154), shrine))
def render(n):
    s, bg, f = ALL[n]; p = new(s, bg); f(p)
    return Image.fromarray(np.clip(p.rgb, 0, 255).astype('uint8')[8*S:-8*S, 5*S:-5*S]).resize((640, 272), Image.LANCZOS)
if __name__ == '__main__':
    for n in sys.argv[2:] or ALL: render(n).save(os.path.join(sys.argv[1], f'patrol_{n}.webp'), quality=88); print(n)
