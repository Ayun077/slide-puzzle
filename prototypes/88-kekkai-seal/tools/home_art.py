"""主頁素材（無外框色塊，跟妖怪、墨丸、場景同一套）。用法：python tools/home_art.py [名稱 ...]，輸出到 assets/home/
尺寸跟舊的 assets/ink 同名圖一樣，版面不用動。擺設底邊要平才坐得住層板；涼枕頂面在一半高、暖桌頂面在六成高（goNap 的 lift）。"""
import os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as g1
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'home')
INK, CREAM, RED, GOLD = (32, 28, 44), (246, 234, 208), (200, 56, 48), (234, 180, 72)
W1, W2, W3 = (158, 106, 66), (116, 74, 50), (84, 54, 44)   # 木頭：亮、中、暗
SS = 3
def dark(c, k=.75): return tuple(int(v*k) for v in c)
def oval(x, y, r, ry=None, a=0, b=360, n=40): t = np.radians(np.linspace(a, b, n)); return list(zip(x+r*np.cos(t), y+(ry or r)*np.sin(t)))
def curve(p, n=12):
    p = np.array(p, float); q = np.r_[p[-1:], p, p[:2]]; o = []
    for i in range(len(p)):
        a, b, c, d = q[i:i+4]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return o
class Art:
    def __init__(s, w, h, bg=None, seed=7, wob=1.0, tile=None):
        s.w, s.h, s.r = w, h, np.random.default_rng(seed); H, W = h*SS, w*SS; s.rgb = np.zeros((H, W, 3), 'float32'); s.a = np.zeros((H, W), 'float32')
        if bg: s.rgb[:] = bg; s.a[:] = 1
        m = ('wrap' if tile in ('y', 'xy') else 'nearest', 'wrap' if tile in ('x', 'xy') else 'nearest')
        def n(k): v = gf(s.r.standard_normal((h, w)), k, mode=m); return cv2.resize((v/(v.std()+1e-6)).astype('float32'), (W, H), interpolation=cv2.INTER_LINEAR)
        s.yy, s.xx = np.mgrid[:H, :W].astype('float32'); s.dx = ((n(2)*.3+n(7)*.6)*wob*SS).astype('float32'); s.dy = ((n(2)*.3+n(7)*.6)*wob*SS).astype('float32')
    def lay(s, im, c, clip=None):
        bb = im.getbbox(); full = np.zeros_like(s.a)
        if not bb: return full
        g = 8*SS; z = np.s_[max(0, bb[1]-g):bb[3]+g, max(0, bb[0]-g):bb[2]+g]   # 只算這一筆的範圍，整張算太慢
        m = cv2.remap(np.asarray(im, 'float32')/255, s.xx[z]+s.dx[z], s.yy[z]+s.dy[z], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        if clip is not None: m = m*clip[z]
        s.rgb[z] = s.rgb[z]*(1-m[..., None])+np.array(c, 'float32')*m[..., None]; s.a[z] = np.maximum(s.a[z], m); full[z] = m; return full
    def fill(s, p, c, clip=None):
        im = Image.new('L', (s.w*SS, s.h*SS)); ImageDraw.Draw(im).polygon([(x*SS, y*SS) for x, y in p], fill=255); return s.lay(im, c, clip)
    def blob(s, p, c, clip=None): return s.fill(curve(p), c, clip)
    def line(s, p, w, c, clip=None, tap=0):
        im = Image.new('L', (s.w*SS, s.h*SS)); d = ImageDraw.Draw(im); p = np.array(p, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; t = np.linspace(0, L[-1], max(6, int(L[-1]*1.5)))
        z = w/2*(1+.12*np.sin(t/9+s.r.uniform(0, 6)));
        if tap: z = z*np.clip(np.minimum(t, L[-1]-t)/(L[-1]*tap), .25, 1)
        for x, y, r in zip(np.interp(t, L, p[:, 0])*SS, np.interp(t, L, p[:, 1])*SS, z*SS): d.ellipse((x-r, y-r, x+r, y+r), fill=255)
        return s.lay(im, c, clip)
    def save(s, n, q=88):
        a = np.dstack([np.clip(s.rgb, 0, 255), s.a*255]).astype('uint8'); im = Image.fromarray(a, 'RGBA').resize((s.w, s.h), Image.LANCZOS)
        if s.a.min() > .99: im = im.convert('RGB')
        im.save(os.path.join(OUT, n+'.webp'), quality=q)
def box(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

def boards(n, w, h, base, xs, amt, seed):
    p = Art(w, h, base, seed, 1.2, 'y'); r = np.random.default_rng(seed)
    for a, b in zip(xs, xs[1:]): k = 1+r.uniform(-amt, amt); p.fill(box(a, -9, b, h+9), tuple(int(v*k) for v in base)); p.fill(box(b-3, -9, b, h+9), dark(base, .74))
    p.save(n, 82)
def wall(): boards('wall', 800, 1500, (33, 40, 76), [0, 96, 214, 318, 440, 548, 668, 800], .09, 4)
def back(): boards('back', 780, 520, (23, 27, 53), [0, 130, 268, 384, 520, 650, 780], .08, 9)
def post(): p = Art(44, 900, W2, 3, 1.1, 'y'); p.fill(box(0, -9, 13, 909), W1); p.fill(box(33, -9, 44, 909), W3); p.save('post')
def shelf():
    p = Art(1200, 48, W2, 5, .9, 'x'); p.fill(box(-9, -9, 1209, 19), W1); p.fill(box(-9, 41, 1209, 57), W3)
    for x in (150, 430, 760, 1010): p.line([(x, 30), (x+60, 29), (x+120, 31)], 2.6, W3, tap=.4)
    p.save('shelf')
def drawer():
    p = Art(400, 108, None, 6, 1.4); b = p.fill([(8, 8), (392, 6), (394, 100), (6, 102)], W1); p.fill(box(0, 82, 400, 110), W2, b); p.line([(70, 34), (130, 32), (180, 35)], 3, W2, b, .4); p.line([(250, 66), (300, 68), (345, 65)], 3, W2, b, .4)
    for x in (26, 374): p.fill(oval(x, 52, 8), W3)
    p.save('drawer')
def pin(): p = Art(56, 56, None, 2, .5); p.line([(31, 34), (36, 51)], 4, INK); b = p.fill(oval(27, 23, 17, 16), RED); p.fill(oval(33, 34, 18, 12), dark(RED), b); p.fill(oval(21, 17, 4.5, 3.5), (242, 160, 140)); p.save('pin')
def window():
    p = Art(600, 600, None, 8, .8); p.line([(300, 20), (300, 580)], 13, W3); p.line([(20, 300), (580, 300)], 13, W3)
    o = np.hypot(p.xx/SS-300+p.dx/SS, p.yy/SS-300+p.dy/SS); ring = np.clip((296-o)*2+.5, 0, 1)*np.clip((o-252)*2+.5, 0, 1); im = Image.fromarray((ring*255).astype('uint8')); p.lay(im, W2)
    p.lay(Image.fromarray((ring*np.clip((o-272)*2, 0, 1)*np.clip((300-(p.xx+p.yy)/SS/2)/4+.5, 0, 1)*255).astype('uint8')), W1); p.lay(Image.fromarray((ring*np.clip((264-o)*2, 0, 1)*255).astype('uint8')), W3)
    for a in (38, 128, 218, 308): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); p.line([(300+254*c, 300+254*s), (300+294*c, 300+294*s)], 5, W3)
    p.save('window', 90)
def frame():
    p = Art(240, 240, None, 11, 1.2); im = Image.new('L', (720, 720)); d = ImageDraw.Draw(im); d.rectangle((9, 9, 711, 711), fill=255); d.rectangle((99, 99, 621, 621), fill=0); m = p.lay(im, W1)
    p.fill([(240, 0), (240, 240), (0, 240), (28, 212), (212, 212), (212, 28)], W2, m); p.save('frame', 90)
def street():   # 窗框只露出上面六成多，房子和窗燈要畫在 y<180
    p = Art(560, 280, (44, 54, 104), 12, 1.3); p.fill(oval(214, 46, 30), (246, 226, 172)); p.fill([(0, 100), (90, 72), (190, 92), (300, 66), (430, 90), (560, 62), (560, 280), (0, 280)], (34, 42, 84))
    for x, y, w, c in ((-20, 118, 170, (24, 30, 62)), (300, 112, 150, (24, 30, 62)), (130, 134, 190, (17, 21, 46)), (430, 126, 170, (17, 21, 46))): p.fill([(x-16, y+6), (x+w*.2, y-26), (x+w*.8, y-26), (x+w+16, y+6)], dark(c, .8)); p.fill(box(x, y, x+w, 290), c)
    for x, y in ((28, 136), (58, 136), (178, 146), (208, 146), (350, 130), (478, 142), (508, 142)): p.fill(box(x, y, x+20, y+26), GOLD)
    p.fill([(0, 188), (560, 184), (560, 280), (0, 280)], (12, 15, 34)); p.save('street', 86)
def tag(): p = Art(102, 204, None, 13, .9); b = p.fill([(5, 6), (97, 4), (98, 198), (4, 200)], CREAM); p.fill(box(0, 0, 102, 32), RED, b); p.fill(box(90, 32, 102, 204), (222, 204, 170), b); p.save('tag', 90)
def edge_(n, c, lo):   # 紙卡的邊：跟紙同色的毛邊，右下一道暗面，不描黑線（border-image 20 用）
    p = Art(180, 180, None, 24, 1.5); im = Image.new('L', (540, 540)); d = ImageDraw.Draw(im); d.rectangle((15, 15, 525, 525), fill=255); d.rectangle((62, 62, 478, 478), fill=0); m = p.lay(im, c); p.fill([(180, 0), (180, 180), (0, 180), (0, 168), (168, 168), (168, 0)], lo, m); p.save(n, 92)
def edge(): edge_('edge', (250, 241, 216), (216, 196, 160))
def edge_pap(): edge_('edge_pap', (213, 204, 182), (176, 164, 140))   # 圖鑑、事務所的舊紙
PAP = (251, 242, 218)
def bubble(): p = Art(180, 160, None, 25, 1); b = p.blob([(44, 7), (90, 5), (136, 7), (166, 22), (175, 50), (175, 80), (175, 110), (166, 138), (136, 153), (90, 155), (44, 153), (14, 138), (5, 110), (5, 80), (5, 50), (14, 22)], (222, 204, 170)); p.blob([(44, 5), (90, 3), (136, 5), (164, 20), (172, 48), (172, 78), (172, 106), (162, 132), (134, 146), (90, 148), (44, 146), (14, 132), (5, 106), (5, 78), (5, 48), (14, 20)], PAP, b); p.save('bubble', 92)
def ears():   # 藏在泡泡後面的墨丸耳朵
    p = Art(150, 58, None, 26, .8)
    for q, r in (([(4, 58), (12, 26), (24, 4), (46, 20), (66, 58)], [(18, 58), (22, 34), (28, 20), (42, 32), (52, 58)]), ([(84, 58), (104, 20), (126, 4), (138, 26), (146, 58)], [(98, 58), (108, 32), (122, 20), (128, 34), (132, 58)])): p.fill(q, (78, 74, 84)); p.fill(r, (214, 160, 152))
    p.save('ears', 92)
def tail_down(): p = Art(72, 72, None, 27, .6); p.fill([(12, 0), (62, 0), (60, 22), (46, 46), (24, 62), (6, 68), (16, 48), (18, 26)], (222, 204, 170)); p.save('tail_down', 92)
def tail_side(): p = Art(72, 64, None, 28, .6); p.fill([(72, 14), (72, 54), (48, 52), (24, 36), (6, 10), (28, 20), (48, 20)], PAP); p.save('tail_side', 92)
def rope():
    p = Art(1260, 84, None, 14, 1); y = lambda x: 40+7*np.sin(x/200); X = np.linspace(-10, 1270, 120); b = p.fill([(x, y(x)-17) for x in X]+[(x, y(x)+17) for x in X[::-1]], (206, 166, 92))
    for x in range(-20, 1280, 42): p.fill([(x, y(x)+20), (x+13, y(x)+20), (x+39, y(x)-20), (x+27, y(x)-20)], (152, 110, 60), b)
    p.save('rope', 88)
def ic_book():
    p = Art(184, 184, None, 15, 1); B = (62, 92, 160); p.fill([(44, 160), (50, 26), (150, 20), (158, 30), (156, 166), (52, 172)], CREAM); b = p.fill([(34, 156), (40, 20), (144, 14), (148, 158), (42, 166)], B); p.fill(box(20, 0, 58, 184), dark(B, .7), b)
    p.fill([(76, 42), (126, 40), (128, 116), (77, 118)], CREAM); p.line([(92, 60), (110, 59)], 6, INK); p.line([(90, 78), (112, 77)], 6, INK); p.line([(94, 96), (108, 95)], 6, INK)
    for y in (44, 90, 136): p.line([(37, y), (58, y)], 5, CREAM)
    p.fill([(106, 158), (122, 158), (124, 182), (114, 174), (106, 182)], RED); p.save('ic_book', 90)
def ic_stamp():
    p = Art(184, 184, None, 16, 1); p.fill([(16, 44), (92, 52), (168, 40), (172, 154), (92, 166), (14, 156)], dark(RED, .7)); p.fill([(20, 32), (92, 42), (92, 156), (18, 146)], CREAM); p.fill([(92, 42), (164, 30), (168, 146), (92, 156)], (226, 208, 174))
    p.fill([(36, 56), (76, 60), (76, 102), (36, 100)], RED); p.line([(46, 70), (66, 72)], 5, CREAM); p.line([(56, 70), (56, 92)], 5, CREAM); p.fill(oval(130, 84, 23), RED); p.line([(118, 84), (142, 83)], 5, CREAM); p.line([(130, 72), (130, 97)], 5, CREAM)
    p.line([(36, 122), (72, 126)], 6, INK); p.line([(112, 128), (148, 122)], 6, INK); p.line([(92, 38), (92, 160)], 7, RED); p.save('ic_stamp', 90)
def ic_lantern():
    p = Art(184, 184, None, 17, 1); O = (236, 150, 66); p.line([(92, 2), (92, 20)], 6, INK); b = p.blob([(66, 32), (118, 32), (146, 62), (148, 104), (118, 140), (66, 140), (36, 104), (38, 62)], O); p.blob([(80, 32), (104, 32), (112, 86), (104, 140), (80, 140), (72, 86)], (255, 222, 138), b)
    for y in (56, 76, 96, 116): p.line([(30, y-4), (92, y+3), (154, y-4)], 4.5, (184, 96, 48), b)
    p.fill([(62, 18), (122, 18), (126, 36), (58, 36)], INK); p.fill([(60, 136), (124, 136), (120, 152), (64, 152)], INK); p.fill([(86, 152), (98, 152), (102, 180), (82, 180)], RED); p.save('ic_lantern', 90)
def bell():
    p = Art(192, 216, None, 18, 1.2); p.line(oval(96, 46, 22, 32, 180, 360), 13, RED); b = p.fill(oval(96, 122, 74), GOLD); p.fill(oval(112, 172, 84, 50), dark(GOLD, .78), b); p.line([(20, 118), (96, 126), (172, 118)], 10, INK, b); p.fill(oval(96, 150, 13), INK); p.line([(96, 156), (96, 192)], 6, INK, b); p.fill(oval(66, 84, 14, 9), (255, 232, 160)); p.save('bell', 90)
def gramophone():
    p = Art(200, 224, None, 19, 1); p.line([(112, 150), (140, 146), (150, 120), (142, 96)], 11, dark(GOLD, .8))
    p.blob([(136, 112), (128, 60), (112, 22), (140, 4), (172, 14), (194, 44), (188, 84), (164, 100), (150, 114)], RED); p.blob([(142, 14), (170, 16), (190, 44), (184, 76), (164, 74), (146, 48)], dark(RED, .5)); p.blob([(158, 34), (172, 34), (178, 50), (168, 58)], GOLD); p.line([(126, 34), (136, 70), (142, 100)], 6, (232, 116, 96), tap=.3)
    b = p.fill([(8, 164), (150, 162), (148, 216), (12, 218)], W1); p.fill(box(0, 200, 160, 224), W2, b); p.fill([(2, 156), (156, 154), (156, 168), (2, 170)], W2); p.fill(oval(74, 152, 62, 13), INK); p.fill(oval(74, 150, 20, 5), RED); p.line([(112, 128), (100, 146)], 5, GOLD); p.fill(oval(126, 186, 7), GOLD); p.line([(30, 186), (60, 184), (90, 187)], 4, W2, b, .4); p.save('gramophone', 90)
def furn_mokugyo():
    p = Art(198, 156, None, 20, 1); V = (108, 70, 130); b = p.blob([(14, 130), (60, 122), (130, 122), (160, 132), (164, 150), (90, 154), (12, 152)], V); p.fill(box(0, 144, 198, 156), dark(V, .7), b)
    m = p.blob([(22, 76), (44, 28), (92, 8), (134, 28), (156, 76), (146, 122), (92, 134), (34, 124)], W1); p.blob([(60, 132), (120, 112), (150, 60), (170, 80), (160, 134), (100, 146)], W2, m); p.line([(16, 92), (52, 100), (92, 96)], 13, INK, m); p.fill(oval(92, 96, 8), INK); p.fill(oval(56, 54, 13), CREAM); p.fill(oval(54, 55, 6), INK)
    for x in (104, 118, 132): p.line([(x, 44), (x-6, 60), (x-2, 78)], 5, (226, 184, 130), m, .3)
    p.line([(172, 54), (186, 146)], 9, (206, 158, 92)); p.fill(oval(171, 42, 15), RED); p.fill(oval(166, 37, 4), (242, 160, 140)); p.save('furn_mokugyo', 90)
def furn_kappa():
    p = Art(210, 144, None, 21, 1); p.fill([(6, 128), (24, 30), (104, 42), (186, 30), (204, 128), (204, 141), (6, 141)], (58, 84, 150)); p.blob([(20, 122), (34, 26), (68, 16), (104, 32), (105, 126), (60, 116)], CREAM); p.blob([(105, 126), (104, 32), (142, 16), (176, 26), (190, 122), (150, 116)], (228, 212, 180))
    for x in (46, 62, 78): p.line([(x, 42), (x-3, 70), (x-4, 92)], 5.5, INK, tap=.3)
    G = (92, 154, 112); p.fill(oval(146, 76, 24, 25), G); p.blob([(122, 60), (146, 46), (170, 60), (146, 66)], (156, 214, 214)); p.fill(oval(137, 76, 3.5), INK); p.fill(oval(155, 76, 3.5), INK); p.fill([(139, 84), (154, 84), (146, 95)], GOLD); p.save('furn_kappa', 90)
def furn_kotatsu():
    p = Art(276, 192, None, 22, 1.1); b = p.fill([(44, 78), (232, 78), (266, 176), (268, 191), (8, 191), (10, 176)], RED); p.fill([(190, 78), (240, 78), (280, 192), (214, 192)], dark(RED, .78), b)
    for x, y in ((66, 104), (112, 104), (158, 104), (204, 104), (50, 144), (96, 144), (142, 144), (188, 144), (230, 144)): p.fill([(x, y-10), (x+9, y), (x, y+10), (x-9, y)], (240, 176, 120), b)
    p.fill([(4, 172), (272, 172), (274, 191), (2, 191)], CREAM); p.fill([(14, 58), (262, 58), (266, 82), (10, 82)], W2); p.fill([(24, 50), (252, 50), (264, 64), (12, 64)], W1)
    p.fill([(82, 24), (114, 24), (110, 54), (86, 54)], (104, 158, 142)); p.fill(oval(98, 25, 15, 4), (60, 100, 92)); o = p.fill(oval(190, 37, 20, 18), (238, 142, 50)); p.fill(oval(200, 50, 20, 14), (206, 110, 40), o); p.blob([(190, 20), (202, 6), (214, 10), (204, 20)], (96, 140, 76)); p.save('furn_kotatsu', 90)
def furn_teaser():
    p = Art(186, 252, None, 23, 1); p.line([(30, 214), (62, 130), (130, 34)], 12, (206, 158, 92)); p.line([(44, 178), (52, 158)], 13, W2); p.line([(84, 100), (94, 86)], 13, W2); p.blob([(118, 44), (122, 24), (142, 16), (146, 32), (132, 50)], RED)
    p.fill([(22, 204), (42, 210), (50, 232), (40, 251), (26, 242), (14, 251), (3, 236), (10, 214)], RED); p.line([(30, 214), (26, 238)], 4, dark(RED), tap=.3)
    for i, (x, y) in enumerate(((128, 44), (144, 86), (124, 126), (142, 170))): p.fill([(x, y), (x+30, y+5), (x+25, y+43), (x-5, y+38)], (255, 252, 244) if i % 2 == 0 else (204, 176, 134))
    p.save('furn_teaser', 90)
# ---- 彈窗與關卡畫面 ----
def wall_lt(): boards('wall_lt', 800, 1500, (150, 104, 66), [0, 96, 214, 318, 440, 548, 668, 800], .05, 4)
def plank(n, hi, mid, lo):
    p = Art(960, 132, mid, 31, 1.4); p.fill(box(-9, -9, 969, 16), hi); p.fill(box(-9, 112, 969, 141), lo)
    for x, y in ((90, 48), (330, 82), (560, 42), (760, 78)): p.line([(x, y), (x+70, y-3), (x+140, y+1)], 4, lo, tap=.4)
    p.save(n)
def plank_lt(): plank('plank_lt', (166, 116, 74), (138, 92, 58), W3)
def plank_dk(): plank('plank_dk', (74, 84, 132), (58, 66, 108), (36, 42, 76))
def frame_dk():
    p = Art(240, 240, None, 11, 1.2); im = Image.new('L', (720, 720)); d = ImageDraw.Draw(im); d.rectangle((9, 9, 711, 711), fill=255); d.rectangle((99, 99, 621, 621), fill=0); m = p.lay(im, (74, 84, 132))
    p.fill([(240, 0), (240, 240), (0, 240), (28, 212), (212, 212), (212, 28)], (50, 58, 98), m); p.save('frame_dk', 90)
def shade():   # 有顏色的按鈕：底色照舊，只在右下壓一道暗面（border-image 20 用）
    p = Art(180, 180, None, 32, 1.2); p.fill([(182, -4), (182, 182), (-4, 182), (4, 166), (166, 166), (166, 4)], (20, 12, 22)); p.a *= .3; p.save('shade', 92)
def cast_(n, face, lo, line):
    p = Art(540, 186, None, 33, 1.5); p.fill([(12, 20), (530, 14), (534, 176), (8, 180)], lo); p.fill([(10, 8), (528, 6), (530, 156), (8, 160)], face)
    q = [(34, 32), (506, 30), (507, 134), (32, 136), (34, 32)]
    for a, b in zip(q, q[1:]): p.line([a, b], 5, line)
    p.save(n, 92)
def cast(): cast_('cast', PAP, (214, 192, 156), RED)
def cast_on(): cast_('cast_on', RED, dark(RED, .68), (250, 226, 190))
def book(i, c):
    p = Art(208, 420, None, 40+i, 1.4); t = 12+[0, 18, 6, 26, 10, 14, 0, 22, 8, 4][i]; b = p.fill([(12, t), (194, t-3), (196, 414), (10, 414)], c); p.fill(box(158, 0, 208, 420), dark(c, .72), b); p.fill(box(0, 0, 28, 420), tuple(min(255, int(v*1.22)) for v in c), b)
    p.fill(box(0, 350, 208, 362), dark(c, .6), b)
    if i % 3: p.fill(box(0, t+22, 208, t+32), dark(c, .6), b)
    p.fill([(62, t+52), (140, t+50), (142, 326), (60, 328)], (226, 214, 184)); p.save(f'book{i}', 88)
def books():
    for i, c in enumerate([(77, 95, 149), (107, 74, 110), (71, 101, 122), (91, 90, 116), (63, 75, 122), (85, 112, 138), (112, 80, 106), (74, 90, 100), (90, 98, 144), (131, 68, 78)]): book(i, c)
def case():
    N = (23, 27, 53); p = Art(1080, 1066, N, 51, 1.6)
    for k, x in enumerate(range(40, 1040, 125)): p.fill(box(x, 0, x+125, 1066), tuple(int(v*(1+.05*((k*7) % 3-1))) for v in N))
    for y in (500, 1012): p.fill(box(0, y+30, 1080, y+62), (14, 16, 34)); p.fill(box(0, y, 1080, y+36), (58, 66, 108)); p.fill(box(0, y, 1080, y+12), (84, 94, 144))
    p.fill(box(0, 0, 1080, 36), (58, 66, 108)); p.fill(box(0, 26, 1080, 36), (40, 46, 82)); p.fill(box(0, 0, 34, 1066), (74, 84, 132)); p.fill(box(1046, 0, 1080, 1066), (50, 58, 98)); p.save('case', 84)
def thread(): p = Art(720, 30, None, 52, .8); p.line([(6, 17), (240, 13), (480, 17), (714, 13)], 8, (214, 58, 56), tap=.22); p.save('thread', 92)
# 關卡頁層板上的五樣工具（46px 顯示，細節要少；底邊畫平在 y=178 才坐得住層板）
def tl_seal():   # 圈＝紅線軸
    p = Art(184, 184, None, 61, 1); b = p.fill([(46, 40), (138, 40), (134, 158), (50, 158)], RED); p.fill(box(112, 30, 150, 170), dark(RED, .72), b)
    for y in (60, 84, 108, 132): p.line([(44, y+5), (92, y+1), (140, y-6)], 5, (232, 108, 92), b)
    for y, h in ((14, 28), (152, 26)): c = p.fill([(28, y), (156, y), (158, y+h), (26, y+h)], W1); p.fill(box(0, y+h*.58, 184, y+h+9), W2, c)
    p.line([(136, 132), (158, 140), (166, 158), (176, 176)], 6, RED); p.save('tl_seal', 90)
def tl_safe():   # 不圈＝白玉環，跟盤面上的圈同形
    p = Art(184, 184, None, 62, 1); im = Image.new('L', (184*SS, 184*SS)); d = ImageDraw.Draw(im); d.ellipse([v*SS for v in (18, 22, 166, 170)], fill=255); d.ellipse([v*SS for v in (62, 66, 122, 126)], fill=0)
    m = p.lay(im, (214, 232, 248)); p.blob([(174, 60), (178, 130), (140, 176), (70, 180), (24, 150), (70, 156), (120, 150), (150, 116)], (146, 178, 214), m); p.line(oval(92, 96, 58, 58, 195, 255), 8, (246, 252, 255), m, .3)
    p.fill([(50, 160), (134, 160), (144, 178), (40, 178)], W2); p.save('tl_safe', 90)
def tl_memo():   # 記號＝筆筒
    p = Art(184, 184, None, 63, 1); p.line([(84, 100), (66, 44)], 12, (214, 168, 104)); p.fill([(56, 50), (76, 44), (68, 24), (54, 4), (52, 28)], INK); p.line([(58, 50), (76, 44)], 8, RED)
    p.line([(106, 100), (128, 36)], 12, W1); p.fill([(118, 34), (140, 42), (146, 20), (142, 6), (126, 18)], CREAM); p.line([(120, 38), (138, 44)], 8, RED)
    b = p.fill([(44, 82), (140, 82), (134, 178), (50, 178)], (72, 104, 160)); p.fill(box(110, 70, 150, 184), (50, 74, 124), b); p.line([(40, 104), (144, 104)], 7, CREAM, b); p.save('tl_memo', 90)
def tl_item():   # 道具＝束口袋
    p = Art(184, 184, None, 64, 1); G = (62, 146, 128); p.fill([(58, 58), (40, 14), (70, 26), (92, 10), (114, 26), (146, 14), (126, 58)], G); p.fill([(96, 58), (114, 26), (146, 14), (126, 58)], dark(G, .74))
    b = p.blob([(62, 56), (122, 56), (156, 104), (160, 150), (140, 178), (92, 180), (44, 178), (24, 150), (28, 104)], G); p.blob([(130, 50), (172, 104), (170, 170), (120, 186), (134, 140), (128, 90)], dark(G, .74), b)
    p.line([(56, 60), (92, 65), (128, 60)], 11, RED); p.line([(94, 64), (84, 88)], 6, RED); p.line([(96, 64), (110, 86)], 6, RED); p.fill(oval(86, 128, 21), CREAM, b); p.save('tl_item', 90)
def tl_guide():   # 指路＝木路標
    p = Art(184, 184, None, 65, 1); b = p.fill(box(80, 8, 106, 178), W2); p.fill(box(96, 0, 112, 184), W3, b)
    for q, c in (([(24, 28), (136, 24), (170, 52), (138, 80), (26, 78)], (226, 178, 112)), ([(160, 92), (62, 96), (22, 118), (62, 142), (162, 138)], W1)):
        m = p.fill(q, c); lo = max(y for _, y in q); p.fill(box(0, lo-13, 184, lo+9), dark(c, .76), m)
    p.line([(50, 50), (112, 50)], 9, RED); p.line([(96, 38), (114, 50), (96, 62)], 9, RED); p.save('tl_guide', 90)
ALL = [wall, back, post, shelf, drawer, pin, window, frame, street, tag, edge, bubble, ears, tail_down, tail_side, rope, ic_book, ic_stamp, ic_lantern, bell, gramophone, furn_mokugyo, furn_kappa, furn_kotatsu, furn_teaser, wall_lt, plank_lt, plank_dk, frame_dk, shade, edge_pap, cast, cast_on, books, case, thread, tl_seal, tl_safe, tl_memo, tl_item, tl_guide]
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in ALL:
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]: f()
