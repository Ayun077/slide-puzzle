"""遊戲圖示與唱片封套（孔版印刷風，跟妖怪同一套畫法）。
用法：python tools/brand-art.py <輸出資料夾> [icon cover records]
唱片順序同 game.js 的 RECORD_STYLES。"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from riso_ink import Ink, K, PAPER, S, dark
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
RED, NAVY, GOLD, CREAM = (200, 52, 44), (34, 42, 84), (232, 182, 84), (246, 232, 200)

def new(seed, bg):
    p = Ink(seed); p.k, p.o = np.array((1., 1.)), np.array((0, 0)); p.rgb[:] = np.array(bg, 'float32'); p.a[:] = 1; return p
def shot(p, size, top=72):
    """取中間 600×600"""
    a = np.clip(p.rgb[top*S:(top+600)*S, :600*S], 0, 255).astype('uint8'); return Image.fromarray(a).resize((size, size), Image.LANCZOS)
def disc(p, c, x, y, r, **k): return p.fill(c, [(x+r*np.cos(t), y+r*np.sin(t)) for t in np.linspace(0, 2*np.pi, 24, endpoint=False)], **k)
def rect(p, c, x0, y0, x1, y1): return p.fill(c, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], smooth=False)
def paste(p, im, x, y, h, sil=None):
    """把妖怪貼進來：x＝中心、y＝腳底、h＝高"""
    im = im.convert('RGBA'); im = im.crop(im.getbbox()); w = int(im.width*h/im.height*S); im = im.resize((w, int(h*S)), Image.LANCZOS)
    q = Image.new('RGBA', (p.rgb.shape[1], p.rgb.shape[0])); q.paste(im, (int(x*S-w/2), int((y-h)*S))); q = np.asarray(q, 'float32')
    m = q[..., 3:]/255; p.rgb[:] = p.rgb*(1-m)+(np.array(sil, 'float32') if sil else q[..., :3])*m
def yo(i): return Image.open(os.path.join(A, i+'.png'))

SHIDE = [(-24, 0), (24, 0), (24, 40), (50, 40), (50, 84), (22, 84), (22, 128), (-30, 128), (-30, 78), (-4, 78), (-4, 44), (-24, 44)]
def rope(p, y, sag=26, w=54):
    """注連繩＋紙垂"""
    f = lambda x: y+sag*(1-((x-300)/300)**2)
    for x in (232, 368):
        t = f(x)+w*.3; q = SHIDE
        p.fill(CREAM, [(x+a, t+b) for a, b in q], smooth=False); p.ln([(x-22, t+43), (x+22, t+42)], [(x-2, t+82), (x+46, t+83)], w=4, col=(196, 180, 150))
    xs = np.linspace(-30, 630, 9); b = p.fill(GOLD, [(x, f(x)-w/2) for x in xs]+[(x, f(x)+w/2) for x in xs[::-1]])
    p.ln(*[[(x-20, f(x)+w/2), (x, f(x)), (x+26, f(x)-w/2)] for x in range(-10, 640, 44)], w=8, col=dark(GOLD, .6), clip=b)

def cat(p):
    """墨丸從注連繩底下探頭"""
    C = (40, 34, 46)
    for m in (1, -1):
        X = lambda q: [(300+m*(x-300), y) for x, y in q]
        p.fill(C, X([(392, 330), (470, 300), (498, 200), (498, 200), (536, 330), (536, 430), (430, 440)])); p.fill((214, 120, 110), X([(440, 330), (478, 306), (488, 250), (488, 250), (508, 340), (490, 390)]))
    p.fill(C, [(300, 316), (420, 334), (520, 410), (556, 520), (520, 640), (440, 720), (300, 750), (160, 720), (80, 640), (44, 520), (80, 410), (180, 334)])
    for m in (1, -1):
        X = lambda q: [(300+m*(x-300), y) for x, y in q]
        e = p.fill(GOLD, X([(346, 524), (346, 524), (392, 476), (460, 462), (500, 476), (500, 476), (482, 532), (426, 560), (376, 552)])); p.fill(K, X([(418, 456), (440, 480), (442, 530), (424, 566), (406, 532), (404, 484)]), clip=e)
        p.ln(X([(366, 640), (420, 628)]), X([(368, 660), (424, 666)]), w=5, col=(110, 100, 116))
    p.fill((214, 120, 110), [(280, 588), (320, 588), (300, 612)]); p.ln([(300, 612), (296, 636), (262, 646), (240, 630)], [(298, 636), (334, 648), (360, 630)], w=6, col=(130, 118, 134))
def icon(p): cat(p); rope(p, 150)
def text(p, s, x, y, size, col, wght=900):
    """大字邊緣一起弄毛；小字直接印，不然筆畫會斷"""
    im = Image.new('L', (p.rgb.shape[1], p.rgb.shape[0])); f = ImageFont.truetype('NotoSerifTC-VF.ttf', int(size*S)); f.set_variation_by_axes([wght])
    ImageDraw.Draw(im).text((x*S, y*S), s, font=f, fill=255)
    if size > 40: p.lay(im, col)
    else: m = np.asarray(im, 'float32')[..., None]/255; p.rgb[:] = p.rgb*(1-m)+np.array(col, 'float32')*m
def cover(p):
    """橫式封面，畫面只用 y=0~315（1.9:1）"""
    disc(p, RED, 430, 190, 150); p.k, p.o = np.array((.46, .46)), np.array((292, -4)); cat(p)
    p.k, p.o = np.ones(2), np.zeros(2); xs = np.linspace(-30, 630, 9); g = lambda x: 24+18*(1-((x-300)/300)**2)
    for x in (60, 170, 280): p.fill(CREAM, [(x+a*.42, g(x)+4+b*.42) for a, b in SHIDE], smooth=False)
    b = p.fill(GOLD, [(x, g(x)-10) for x in xs]+[(x, g(x)+10) for x in xs[::-1]]); p.ln(*[[(x-8, g(x)+10), (x, g(x)), (x+10, g(x)-10)] for x in range(-10, 640, 20)], w=4, col=dark(GOLD, .6), clip=b)
    text(p, '百鬼注連', 24, 112, 58, CREAM); p.ln([(26, 200), (100, 196), (180, 202), (252, 197)], w=6, col=RED); text(p, '用一條紅線封印妖怪', 27, 214, 22, CREAM, 700)

def r_home(p): disc(p, GOLD, 330, 330, 190); rect(p, (22, 26, 56), -10, 560, 610, 760); p.ln([(-10, 562), (610, 556)], w=9, col=K); paste(p, Image.open(A+'/sumimaru.png'), 320, 574, 330)
def r_train(p):
    p.fill((20, 26, 48), [(200, 300), (400, 300), (640, 700), (-40, 700)], smooth=False); b = p.fill(CREAM, [(150, 250), (180, 190), (300, 172), (420, 190), (450, 250), (456, 560), (440, 600), (160, 600), (144, 560)]); rect(p, RED, 146, 430, 455, 500)
    for x0, x1 in ((176, 288), (312, 424)): rect(p, K, x0, 240, x1, 390)
    disc(p, GOLD, 200, 550, 25); disc(p, GOLD, 400, 550, 25); rect(p, GOLD, 324, 252, 412, 380); paste(p, yo('nopperabo'), 368, 388, 118, K); p.ln([(300, 176), (300, 430)], w=7); p.ln([(180, 640), (420, 640)], [(130, 676), (470, 676)], w=10, col=(110, 116, 150))
def torii(p, c, x, y, w):
    h = w*.9; p.fill(c, [(x-w*.62, y-h-26), (x, y-h-8), (x+w*.62, y-h-26), (x+w*.58, y-h+20), (x, y-h+32), (x-w*.58, y-h+20)]); rect(p, c, x-w*.5, y-h*.72, x+w*.5, y-h*.72+24)
    for m in (-1, 1): p.fill(c, [(x+m*w*.34, y-h), (x+m*w*.34+30*m, y-h), (x+m*w*.4+34*m, y), (x+m*w*.4, y)], smooth=False)
def r_rain(p): torii(p, RED, 300, 640, 440); rect(p, (40, 54, 84), -10, 630, 610, 760); paste(p, yo('ameonna'), 300, 650, 400); r = np.random.default_rng(4); p.ln(*[[(x, y), (x-10, y+54)] for x, y in zip(r.uniform(10, 600, 26), r.uniform(80, 620, 26)) if abs(x-300) > 120], w=5, col=(190, 208, 226))
def r_mask(p):
    for m in (1, -1):
        X = lambda q: [(300+m*(x-300), y) for x, y in q]
        p.fill(CREAM, X([(330, 270), (400, 130), (470, 110), (470, 110), (482, 240), (470, 340)])); p.fill(RED, X([(396, 236), (424, 170), (454, 150), (454, 150), (456, 240), (440, 290)]))
    f = p.fill(CREAM, [(300, 226), (420, 250), (480, 340), (460, 440), (390, 530), (330, 620), (300, 634), (270, 620), (210, 530), (140, 440), (120, 340), (180, 250)])
    for m in (1, -1):
        X = lambda q: [(300+m*(x-300), y) for x, y in q]
        p.fill(K, X([(336, 432), (336, 432), (380, 384), (450, 362), (450, 362), (424, 412), (380, 434)])); p.ln(X([(352, 340), (400, 316), (440, 320)]), X([(400, 470), (440, 456)]), X([(392, 494), (424, 486)]), w=13, col=RED, clip=f)
    p.fill(RED, [(300, 250), (318, 290), (300, 340), (282, 290)]); p.fill(K, [(278, 578), (322, 578), (300, 602)]); p.ln([(240, 566), (270, 612), (300, 616), (330, 612), (360, 566)], w=6, col=RED)
def r_biwa(p): disc(p, (128, 104, 172), 300, 350, 216); rect(p, (52, 38, 82), -10, 620, 610, 760); paste(p, yo('biwabokuboku'), 300, 652, 500)
def r_shoji(p):
    paste(p, yo('rokurokubi'), 300, 690, 520, (58, 44, 60))
    p.ln(*[[(x, 40), (x, 720)] for x in (12, 156, 444, 588)], *[[(-10, y), (610, y)] for y in (86, 230, 374, 518, 662)], w=10, col=(104, 66, 48)); p.ln([(300, 40), (300, 720)], w=26, col=(104, 66, 48))
def r_snow(p):
    for x, w in ((60, 70), (178, 40), (440, 46), (550, 84)): p.fill((52, 66, 100), [(x-w/2, 40), (x+w/2, 40), (x+w*.6, 720), (x-w*.6, 720)], smooth=False)
    p.fill((250, 246, 236), [(-20, 600), (140, 570), (300, 590), (460, 566), (620, 596), (620, 780), (-20, 780)]); p.ln([(-10, 190), (150, 262), (300, 280), (450, 256), (610, 180)], w=18, col=RED)
    for x, y in ((150, 262), (300, 280), (450, 256)): p.fill(CREAM, [(x-16, y), (x+16, y), (x+16, y+34), (x+32, y+34), (x+20, y+84), (x-14, y+84), (x-4, y+46), (x-16, y+46)], smooth=False)
    paste(p, yo('okuriinu'), 300, 650, 290)
def r_sea(p): disc(p, (232, 120, 70), 300, 330, 236); paste(p, yo('umibozu'), 300, 690, 520)
def r_well(p): disc(p, (226, 220, 180), 300, 320, 200); p.fill((30, 44, 46), [(-20, 590), (300, 566), (620, 590), (620, 780), (-20, 780)]); paste(p, yo('kyokotsu'), 300, 650, 480)
def r_beast(p): p.fill((66, 128, 126), [(-20, 420), (110, 270), (220, 380), (360, 210), (500, 380), (620, 290), (620, 780), (-20, 780)]); disc(p, RED, 470, 180, 54); paste(p, yo('hakutaku'), 300, 660, 420)
def r_oni(p): torii(p, K, 300, 690, 520); paste(p, yo('shuten'), 300, 670, 400)
def r_boss(p): disc(p, CREAM, 300, 370, 250); paste(p, yo('tamamo'), 300, 632, 490)
REC = [(r_home, NAVY), (r_train, (58, 80, 122)), (r_rain, (92, 116, 150)), (r_mask, (222, 122, 62)), (r_biwa, (94, 74, 136)), (r_shoji, (244, 208, 140)), (r_snow, (166, 190, 212)), (r_sea, (36, 92, 108)), (r_well, (84, 112, 96)), (r_beast, (240, 214, 150)), (r_oni, (236, 176, 70)), (r_boss, (184, 40, 40))]
if __name__ == '__main__':
    out, want = sys.argv[1], sys.argv[2:] or ['icon', 'cover', 'records']
    if 'icon' in want:
        p = new(7, RED); icon(p); a = shot(p, 1024); a.save(f'{out}/icon-1024.png'); [a.resize((s, s), Image.LANCZOS).save(f'{out}/icon-{s}.png') for s in (512, 192)]
    if 'cover' in want:  # cover.png 與貼連結的預覽圖 shared/og/kekkai-seal.jpg
        p = new(8, NAVY); cover(p); a = Image.fromarray(np.clip(p.rgb[:315*S, :600*S], 0, 255).astype('uint8'))
        a.resize((1200, 630), Image.LANCZOS).save(f'{out}/kekkai-seal.jpg', quality=88); a.crop((0, 11*S, 600*S, 304*S)).resize((860, 420), Image.LANCZOS).save(f'{out}/cover.png')
    if 'records' in want:
        o = Image.new('RGB', (1080, 810))
        for i, (f, bg) in enumerate(REC): p = new(20+i, bg); f(p); o.paste(shot(p, 270), (i % 4*270, i//4*270))
        o.save(f'{out}/records.webp', quality=86); print('records')
