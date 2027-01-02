"""開場劇情專用的墨丸：逐格動作。用法：python tools/story_cat.py <輸出資料夾> [wake ...]；--install 寫進 assets/story/（會照時間表補中間格，並更新 story-frames.js；--install bits 是紙條和雨滴）；--home 把首頁也會做的那幾個（HOME）連同六套換裝寫進 assets/sumi_home/
每個動作一張圖，4 欄往下排，一格 460×427（原座標 384×356）。每格的參數在 SHEETS，播放順序與位置在 story-fx.js。
紙堆、百鬼錄、算盤是獨立的東西，一直放在桌上，不跟著墨丸換頁消失；手（bookarm、countarm）蓋在書和算盤上面。
不要畫背影（像雪人，被退過）。卷一尾聲以後各章的動作在 story_cat_more.py。"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sumi_art as A
from sumi_art import C, DK, LN, GO, RE, EAR, K, S, Q, ln, tail, toes, fine, bell
CR, RED, WOOD, WD = (246, 234, 208), (206, 56, 46), (150, 98, 62), (104, 64, 46)
PAD, MOUTH = (214, 150, 140), (120, 34, 40)
CR2, INK = (222, 206, 178), (96, 80, 92)
P = {}  # 這一格的參數
DEF = {}  # 這個動作沒寫的參數用多少（補中間格要知道）
def g(k, d=0):
    if k not in P: DEF[k] = d
    return P.get(k, d)
def sw(q, k=1.):
    """尾巴擺動：越靠尾端擺越多"""
    s = g('tl')*k; n = len(q)-1; return [(x+s*(i/n)**1.5, y+abs(s)*.25*(i/n)) for i, (x, y) in enumerate(q)]
def up(q, d, y0, y1):
    """抬腳：y0 以上不動，越往下抬越多"""
    return [(x, y-d*min(1, max(0, (y-y0)/(y1-y0)))) for x, y in q]

class T:
    """把一段畫法轉個角度、縮放、搬位置"""
    def __init__(s, p, deg=0, c=(115, 118), k=1., to=None):
        a = np.radians(deg); s.__dict__.update(_p=p, _m=np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])*k, _c=np.array(c, float), _to=np.array(to or c, float), _k=k)
    def _q(s, q): return [tuple(v) for v in (np.array(q, float)-s._c)@s._m.T+s._to]
    def fill(s, c, q, **k): return s._p.fill(c, s._q(q), **k)
    def ln(s, *q, w=6, **k): return s._p.ln(*[s._q(x) for x in q], w=w*s._k, **k)
    def oval(s, c, x, y, rx, ry, **k): (x, y), = s._q([(x, y)]); return s._p.oval(c, x, y, rx*s._k, ry*s._k, **k)
    def __getattr__(s, n): return getattr(s._p, n)
    def __setattr__(s, n, v): setattr(s._p, n, v)

L, R = [(37, 114), (53, 108), (69, 113), (81, 128)], [(127, 121), (138, 104), (156, 96), (175, 97)]
def suit(): return A.YEL if A.ACC == 'raincoat' else C  # 身體那塊的顏色：穿雨衣是黃的，手腳還是貓
def dress(acc):
    """換裝：外套、頭上的東西跟 sumi_art 同一套；貓又整隻換色"""
    A.ACC = None if acc == 'none' else acc; pal = A.NEKO if acc == 'nekomata' else A.BASE
    for d in (vars(A), vars(M_), globals()): d.update({k: v for k, v in pal.items() if k in d})
    M_.MID = tuple((a+b)//2 for a, b in zip(pal['C'], pal['DK']))
def face(p, mood, band=True):
    if mood in ('shout', 'squint', 'deaf', 'tired', 'sad', 'talk'):  # 耳朵往兩邊壓
        A.ears(p, ([(22, 104), (2, 74), (-12, 46), (-4, 38), (30, 48), (70, 62), (60, 96)], [(8, 56), (8, 56), (34, 66), (28, 72), (24, 78)]), ([(150, 62), (190, 36), (226, 24), (234, 32), (222, 66), (206, 98), (170, 92)], [(214, 42), (214, 42), (190, 58), (198, 62), (202, 70)]))
    else: A.EA(p)
    A.head(p, [(109, 35), (146, 38), (200, 72), (221, 110), (217, 140), (194, 167), (150, 191), (94, 201), (53, 193), (24, 174), (10, 140), (12, 106), (26, 82), (70, 50)], [(113, 66), (156, 70), (192, 92), (207, 124), (197, 160), (165, 184), (112, 199), (60, 188), (29, 160), (20, 124), (33, 94), (68, 74)], (115, 118))
    if A.ACC in ('raincoat', 'ribbon'): A.collar(p, [(66, 190), (94, 201), (150, 191), (198, 163), (200, 172), (186, 188), (152, 206), (112, 216), (78, 207)], [(68, 192), (94, 201), (150, 191), (196, 165)], (118, 221))
    elif band:
        p.fill(RE, [(66, 190), (94, 201), (150, 191), (198, 163), (200, 172), (186, 188), (152, 206), (112, 216), (78, 207)]); ln(p, [(68, 192), (94, 201), (150, 191), (196, 165)], w=5, gap=1); bell(p, 118, 221)
    fine(p, .35)
    def eye(lid, low, c, r, brow=None):
        e = p.fill(GO, lid+low); p.oval(K, *c, *r, clip=e); ln(p, lid, w=9.5, col=K)
        if brow: ln(p, brow, w=7, col=K)
    if g('shut') and mood in ('grump', 'glare', 'grave', 'side'):
        eye = lambda lid, low, c, r, brow=None: (ln(p, [lid[0], ((lid[0][0]+lid[-1][0])/2, (lid[0][1]+lid[-1][1])/2+9), lid[-1]], w=9, col=K), brow and ln(p, brow, w=7, col=K))
    nose = lambda dx=0, dy=0: p.fill(K, [(95+dx, 140+dy), (101+dx, 137+dy), (109+dx, 138+dy), (107+dx, 144+dy), (101+dx, 147+dy), (96+dx, 144+dy)])
    if mood == 'shout':
        # 眉頭往中間壓、嘴張成倒梯形：嘴角在下面，才是喊不是笑
        eye([(34, 104), (52, 102), (70, 109), (83, 123)], [(79, 137), (61, 144), (42, 134)], (61, 122), (4.6, 9), [(32, 84), (56, 88), (82, 106)])
        eye([(127, 118), (138, 101), (156, 92), (176, 91)], [(177, 111), (164, 126), (145, 131), (131, 127)], (152, 111), (4.6, 10), [(124, 101), (144, 82), (170, 74)])
        nose(0, -6)
        o = g('m', 1.); M = lambda q: [(x, 150+(y-150)*o) for x, y in q]
        m = p.fill(MOUTH, M([(98, 150), (108, 149), (120, 151), (134, 166), (140, 184), (130, 191), (108, 192), (84, 192), (77, 184), (84, 166)]))
        p.fill((214, 96, 92), M([(88, 194), (94, 180), (110, 176), (126, 180), (132, 194)]), clip=m)
        for q in ([(90, 157), (99, 151), (97, 166)], [(119, 150), (128, 158), (121, 166)]): o > .3 and p.fill(CR, M(q), smooth=False)
        ln(p, M([(78, 180), (84, 165), (98, 150), (109, 148), (120, 150), (134, 165), (141, 181)]), w=8, col=K)
    elif mood in ('shut', 'yawn', 'squint', 'deaf', 'tired', 'sad', 'soft', 'watch', 'away', 'talk'):
        px, py = g('px'), g('py'); arc = lambda *q: [ln(p, x, w=9, col=K) for x in q]
        if mood == 'shut': arc([(38, 122), (56, 131), (78, 128)], [(130, 121), (150, 125), (172, 112)])
        elif mood == 'yawn': arc([(38, 124), (56, 116), (78, 124)], [(130, 116), (150, 104), (172, 108)])
        elif mood in ('squint', 'deaf'): arc([(40, 106), (74, 122)], [(74, 122), (42, 134)], [(174, 94), (134, 116)], [(134, 116), (172, 124)])
        elif mood == 'tired':
            eye([(34, 122), (56, 121), (82, 128)], [(76, 137), (60, 140), (46, 135)], (58, 132), (5.2, 8), [(36, 108), (56, 103), (76, 102)]); eye([(128, 122), (150, 113), (176, 109)], [(172, 119), (160, 126), (142, 129)], (152, 120), (5.2, 8), [(130, 98), (150, 94), (172, 95)])
        elif mood == 'sad':
            eye([(35, 128), (54, 117), (80, 118)], [(80, 131), (62, 139), (46, 136)], (57, 131), (5.4, 9), [(34, 112), (54, 102), (74, 94)]); eye([(128, 112), (150, 106), (176, 113)], [(171, 122), (158, 128), (138, 126)], (150, 121), (5.4, 9), [(132, 90), (152, 92), (174, 98)])
        elif mood == 'away':
            eye([(37, 120), (56, 116), (81, 126)], [(78, 134), (62, 138), (46, 132)], (74, 128), (5.4, 8)); eye([(127, 121), (148, 108), (175, 102)], [(173, 111), (163, 121), (146, 127), (132, 125)], (167, 111), (5.4, 8))
        elif mood == 'soft':
            eye([(38, 116), (56, 107), (80, 120)], [(79, 134), (62, 140), (46, 134)], (62, 122), (6.4, 12)); eye([(128, 115), (150, 97), (175, 100)], [(173, 113), (163, 124), (146, 129), (132, 126)], (152, 112), (6.4, 13))
        elif mood == 'watch':
            eye([(35, 110), (54, 100), (72, 105), (83, 122)], [(81, 136), (62, 143), (44, 134)], (60+px*1.8, 121+py), (6, 13)); eye([(126, 116), (138, 97), (158, 88), (177, 94)], [(176, 112), (164, 126), (145, 132), (130, 127)], (152+px*1.8, 110+py), (6, 14))
        else:  # talk：開口喊，眉頭壓低，不是笑
            eye([(36, 111), (58, 110), (82, 123)], [(78, 135), (62, 141), (45, 133)], (62, 124), (5.4, 10), [(34, 96), (56, 96), (80, 108)]); eye([(127, 118), (150, 103), (176, 98)], [(174, 112), (163, 125), (146, 130), (133, 127)], (152, 114), (5.4, 10), [(126, 102), (148, 88), (172, 82)])
        nose(0, -5 if mood in ('yawn', 'talk') else 0)
        if mood in ('yawn', 'talk'):
            o = g('m', .72 if mood == 'talk' else 1.); M = lambda q: [(x, 150+(y-150)*o) for x, y in q]
            m = p.fill(MOUTH, M([(97, 150), (108, 148), (121, 150), (133, 166), (134, 184), (122, 194), (106, 196), (92, 192), (84, 182), (86, 166)])); p.fill((214, 96, 92), M([(90, 196), (96, 180), (110, 175), (124, 180), (128, 196)]), clip=m)
            for q in ([(91, 156), (99, 151), (97, 166)], [(119, 150), (128, 157), (121, 166)]): p.fill(CR, M(q), smooth=False)
            ln(p, M([(85, 170), (90, 157), (99, 149), (109, 148), (120, 149), (129, 156), (134, 169)]), w=7.5, col=K)
        elif mood in ('soft',): ln(p, [(84, 158), (93, 163), (103, 156), (117, 162), (133, 156)], w=8, col=K)
        elif mood in ('squint', 'deaf'): ln(p, [(80, 164), (89, 157), (98, 164), (108, 156), (119, 162), (130, 154)], w=8, col=K)
        elif mood in ('sad', 'tired'): ln(p, [(86, 165), (98, 159), (112, 158), (124, 161)], w=8, col=K)
        elif mood == 'watch': ln(p, [(92, 159), (102, 157), (112, 158)], w=8, col=K)
        else: ln(p, [(86, 160), (97, 157), (112, 159), (124, 156)], w=8, col=K)
    elif mood == 'sniff':
        for q in ([(36, 118), (52, 127), (74, 124)], [(130, 116), (150, 120), (172, 105)]): ln(p, q, w=9, col=K)
        nose(-6, -8); ln(p, [(84, 154), (92, 157), (98, 149), (110, 154), (122, 150)], w=8, col=K); ln(p, [(94, 122), (100, 126)], [(108, 120), (110, 126)], w=5, col=LN)
    elif mood in ('grump', 'glare'):
        d = 0 if mood == 'grump' else 3
        eye([(36, 117-d), (58, 117), (82, 127)], [(78, 136), (62, 140), (45, 133)], (62, 126), (5.4, 9), [(34, 102), (56, 104), (80, 116)])
        eye([(127, 122), (150, 109), (176, 103-d)], [(174, 113), (163, 124), (146, 129), (133, 127)], (152, 116), (5.4, 9), [(126, 109), (148, 95), (172, 88)])
        nose()
        ln(p, [(82, 167), (92, 158), (106, 155), (122, 155), (136, 158)] if mood == 'grump' else [(78, 164), (87, 157), (96, 164), (106, 156), (117, 162), (127, 153), (140, 156)], w=8.5, col=K)
    elif mood == 'down':
        eye([(37, 119), (54, 114), (70, 118), (82, 130)], [(78, 138), (62, 142), (47, 135)], (57, 134), (5.2, 9)); eye([(127, 124), (140, 109), (157, 102), (175, 103)], [(173, 114), (164, 126), (146, 131), (132, 128)], (147, 122), (5.2, 9)); nose()
        ln(p, [(88, 158), (99, 153), (112, 156), (124, 152)], w=8, col=K)
    elif mood == 'grave':
        eye(L, [(80, 133), (62, 139), (46, 131)], (55, 124), (5.2, 10)); eye(R, [(173, 110), (163, 122), (146, 128), (131, 125)], (144, 115), (5.2, 11)); nose()
        ln(p, [(88, 161), (100, 157), (116, 158)], w=8.5, col=K)
    elif mood == 'side':
        eye([(37, 119), (56, 116), (81, 127)], [(78, 134), (62, 138), (46, 132)], (50, 126), (5.4, 8)); eye([(127, 121), (148, 108), (175, 102)], [(173, 111), (163, 121), (146, 127), (132, 125)], (140, 118), (5.4, 8)); nose()
        ln(p, [(79, 156), (84, 165), (94, 166), (104, 156), (120, 163), (138, 157), (148, 144)], w=8.5, col=K)
    else:
        eye(L, [(80, 131), (63, 137), (48, 131)], (60, 121), (5.2, 11)); eye(R, [(173, 109), (165, 120), (147, 126), (132, 124)], (150, 110), (5.2, 12)); nose()
        ln(p, [(82, 158), (92, 163), (103, 157), (118, 162), (134, 157)], w=8.5, col=K)
    fine(p, 1/.35)
    if A.ACC: A.wear(p, (177, 48), [(18, 88), (80, 62), (150, 52)], ((58, 117), (155, 105)), 28, (104, 52, 1, -4), (106, 74))
def arm(p, q, w=46, c=None): c = c or C; p.ln(q, w=w, col=c); p.oval(c, *q[-1], w*.6, w*.54); p.oval(c, *q[0], w*.5, w*.5)
def pads(p, x, y, k=1.):
    p.oval(PAD, x, y+7*k, 12*k, 9*k)
    for dx, dy in ((-15, -5), (-5, -13), (7, -13), (16, -4)): p.oval(PAD, x+dx*k, y+dy*k, 4.6*k, 5.6*k)

def paw(p, x, y, c=None, k=1.):
    """攤平按在桌上的腳掌：四根圓腳趾連成一排，腳背往手腕收"""
    c = c or C
    X = lambda q: [(x+k*u, y+k*v) for u, v in q]
    p.fill(c, X([(-14, -30), (14, -30), (24, -14), (37, -5), (40, 6), (32, 13), (22, 10), (16, 17), (4, 18), (-3, 12), (-10, 18), (-23, 16), (-28, 9), (-38, 9), (-42, -1), (-34, -10), (-22, -14)]))
    ln(p, X([(21, 9), (19, -3)]), X([(-3, 12), (-3, -2)]), X([(-27, 8), (-24, -3)]), w=5)
def wake(p):
    """兩隻前腳輪流拍紙，壓低身體急著大喊。不要舉手（像招手）、嘴角不要往上（像在笑）"""
    l, r_, h, t = g('l'), g('r'), g('h'), g('tl')
    J = lambda q, k: [(x+(t if i % 2 else -t)*k*max(0, (250-y)/200), y) for i, (x, y) in enumerate(q)]
    # 炸毛的尾巴
    for c, q in ((DK, [(286, 236), (284, 180), (262, 150), (276, 142), (260, 112), (278, 108), (270, 76), (290, 80), (294, 40), (310, 74), (328, 66), (322, 98), (342, 98), (326, 126), (344, 134), (324, 160), (318, 236)]),
                 (C, [(300, 250), (314, 200), (304, 172), (322, 168), (316, 138), (336, 142), (338, 112), (354, 128), (376, 92), (374, 134), (382, 142), (368, 160), (378, 176), (358, 186), (350, 216), (326, 262)])): p.fill(c, J(q, .6), smooth=False)
    p.fill(C, up([(130, 180), (200, 160), (270, 176), (322, 214), (342, 270), (336, 326), (296, 344), (190, 336), (110, 326), (96, 260)], h, 330, 180))
    ln(p, [(284, 244), (268, 280), (280, 322)], w=6, gap=1)
    MID = tuple((a+b)//2 for a, b in zip(C, DK))
    p.fill(MID, up([(120, 200), (176, 226), (232, 204), (226, 262), (214, 318), (150, 324), (112, 314), (104, 262)], h, 324, 200))  # 胸口深一階，前腳才分得出來
    A1 = lambda q, d: up(up(q, h, 320, 210), d, 215, 312)
    p.fill(C, A1([(92, 206), (134, 214), (138, 246), (118, 278), (98, 312), (66, 312), (62, 292), (68, 262), (76, 230)], l)); paw(p, 76, 322-l)
    p.fill(C, A1([(204, 214), (262, 204), (276, 240), (266, 280), (256, 314), (222, 314), (216, 284), (206, 250)], r_)); paw(p, 236, 324-r_)
    face(T(p, -3+g('d'), k=1.1, to=(156, 132-h)), 'shout')
def sniff(p):
    """仰頭聞空氣，一隻腳停在半空"""
    w = A.WALK[4]; p.fill(DK, w['F']); tail(p, *[sw(q, k) for q, k in zip(w['t'], (.7, 1))])
    p.fill(DK, up([(104, 222), (78, 238), (58, 252), (46, 268), (50, 284), (66, 286), (78, 274), (96, 264), (126, 256)], g('pw'), 236, 284))
    p.fill(suit(), [(96, 176), (170, 150), (235, 158), (270, 170), (290, 200), (299, 236), (298, 264), (268, 273), (240, 260), (200, 267), (150, 273), (110, 258), (90, 226)])
    p.fill(C, w['N']); p.fill(C, w['B']); ln(p, [(234, 241), (242, 256), (262, 271)], w=6); toes(p, *w['toe'])
    face(T(p, g('d', 24), k=.84, to=(118+g('x'), 118+g('y'))), g('mood', 'sniff'))
def crouch(p): A.at(p, sy=.94, oy=20); A.crouch(p)
def jump(p): A.jump(p)

def book(p):
    """坐在書後面翻《百鬼錄》"""
    q = T(p, 0, (0, 0), .86, (62, 40))
    tail(q, sw([(262, 284), (304, 262), (330, 208), (296, 152), (264, 104), (276, 64), (309, 46)], -.7), sw([(262, 278), (288, 240), (284, 198), (296, 162), (342, 122), (367, 64)], 1))
    h, A.headA = A.headA, lambda p: None; A.idle(q); A.headA = h
    face(T(p, g('d', -9), k=.86, to=(158, 146+g('y'))), g('mood', 'grave'))
def lines(p, *q): p.ln(*q, w=4.5, col=INK)
def bookprop(p):
    """百鬼錄：f 0 攤開、1～3 一頁翻過去、4 翻到被撕掉的那頁"""
    f = g('f'); pg = g('pg', f % 4); p.fill((132, 34, 36), [(6, 330), (30, 280), (196, 280), (216, 330), (206, 344), (14, 344)], smooth=False)
    LP = [(16, 326), (38, 278), (80, 270), (108, 282), (106, 332), (70, 322)]
    RP = ([(112, 282), (140, 271), (186, 276), (206, 326), (150, 322), (106, 332)],) if f < 4 else ([(112, 282), (128, 274), (134, 286), (126, 294), (138, 303), (126, 312), (136, 322), (130, 327), (106, 332)], [(160, 272), (186, 276), (206, 326), (172, 322), (166, 312), (174, 304), (160, 296), (170, 286)])
    for m in (LP, *RP): p.fill(CR, m, smooth=False)
    lines(p, [(42, 290), (92, 288)], [(38, 301), (92, 300)], [(34, 312), (76, 311)])
    if f < 4: lines(p, [(126, 288), (176, 288)], [(126, 300), (182, 300)], [(124, 312), (166, 312)])
    else: lines(p, [(180, 288), (190, 290)], [(184, 300), (194, 302)])
    if 0 < pg < 4:  # 翻到一半的那頁：0 平放在右邊、4 平放在左邊
        KP = np.array([[(186, 276), (206, 326)], [(172, 236), (194, 284)], [(112, 212), (106, 262)], [(48, 232), (28, 284)], [(38, 278), (16, 326)]], float); i = min(3, int(pg)); o = KP[i]+(KP[i+1]-KP[i])*(pg-i)
        p.fill(CR2 if pg >= 1.5 else (250, 240, 218), [(110, 282), ((110+o[0][0])/2+4, (282+o[0][1])/2-12), o[0], o[1], ((106+o[1][0])/2+4, (332+o[1][1])/2-8), (106, 332)], smooth=False)
    p.ln([(110, 282), (106, 332)], w=4, col=CR2)
def bookarm(p):
    x, y = g('to', (112, 292)); arm(p, [(150, 254), ((150+x)/2+3, (254+y)/2+3), (x, y)], 34); toes(p, (x-12, y+4), (x+2, y+6))

def count(p):
    """坐在算盤後面，不耐煩"""
    tail(p, sw([(262, 284), (304, 262), (330, 208), (296, 152), (264, 104), (276, 64), (309, 46)], -.7), sw([(262, 278), (288, 240), (284, 198), (296, 162), (342, 122), (367, 64)], 1))
    p.fill(C, [(206, 150), (240, 178), (268, 222), (286, 284), (282, 336), (180, 346), (72, 336), (66, 256), (70, 190), (120, 170)])
    face(T(p, g('d', 3), to=(138, 118+g('y'))), 'grump')
def countprop(p):
    q = T(p, -4, (150, 300), 1, (150, 300)); f = g('f')
    q.fill(WD, [(14, 256), (288, 256), (288, 344), (14, 344)], smooth=False); q.fill((236, 208, 160), [(25, 267), (277, 267), (277, 333), (25, 333)], smooth=False)
    q.ln([(22, 286), (280, 286)], w=7, col=WD)
    def beads(f):
        U = ((0, 1, 0, 0, 1, 1, 0, 1), (1, 1, 0, 0, 1, 1, 0, 0), (1, 0, 0, 1, 1, 0, 1, 0), (0, 0, 1, 1, 0, 0, 1, 1))[f]; D = (0, 2, 1, 3)[f]
        return np.array([[272+6*U[i]]+[298+j*11+(5 if j > (i+D*(i in (1, 2, 5, 6))) % 3 else 0) for j in range(3)] for i in range(8)], float)
    YS = beads(f)+(beads(g('f2', f))-beads(f))*g('v')
    for i in range(8):
        x = 42+i*31; q.ln([(x, 266), (x, 334)], w=3.5, col=WOOD)
        for y in YS[i]: q.fill(RED if i % 3 == 1 else (64, 122, 110), [(x-12, y), (x, y-6), (x+12, y), (x, y+6)], smooth=False)
def countarm(p):
    l, r_, a, b = g('l'), g('r'), g('a'), g('b')
    arm(p, [(80, 232), (72+a*.4, 262-l*.5), (92+a, 288-l)], 38); toes(p, (84+a, 294-l), (98+a, 295-l)); arm(p, [(238, 226), (252+b*.4, 252-r_*.5), (226+b, 280-r_)], 38); toes(p, (214+b, 285-r_), (228+b, 286-r_))

SEAL = [(-8, 14), (9, 12)], [(1, 12), (-3, 30), (6, 38), (-5, 50), (3, 62)]  # 求救紙上的紅字，跟牆上符紙同一筆
def pile(p):
    """求救紙堆：一疊歪七扭八的紙，q＝被踩扁多少"""
    k = 1-g('q'); r_ = np.random.default_rng(5); Y = lambda q: [(x, 340+(y-340)*k) for x, y in q]
    for i in range(13):
        y = 338-i*7.6; w = 176-i*5.2+r_.uniform(-13, 13); c = 192+r_.uniform(-13, 13); t = r_.uniform(-5, 5)
        p.fill((CR, CR2, (206, 186, 160))[(i*2+i//3) % 3], Y([(c-w, y-t), (c-w+5, y-13-t), (c+w-4, y-13+t), (c+w, y+t)]), smooth=False)
        if i % 3 == 1: p.ln(Y([(c-w*.8, y-1-t), (c-w*.1, y-1), (c+w*.7, y-1+t)]), w=3, col=(150, 128, 120), gap=2)
    # 最上面幾張攤著，兩張垂下來
    for q, c in (([(66, 252), (96, 226), (206, 222), (196, 254)], CR2), ([(180, 254), (198, 224), (304, 226), (328, 254)], CR), ([(110, 262), (132, 232), (250, 232), (262, 264)], CR)): p.fill(c, Y(q), smooth=False)
    lines(p, Y([(150, 242), (232, 241)]), Y([(144, 251), (206, 251)]), Y([(270, 238), (302, 239)]), Y([(274, 247), (312, 248)]))
    for x, y, a in ((58, 262, 7), (276, 258, -6)):
        t = T(p, a, (0, 0), 1, (x, 340+(y-340)*k)); f = t.fill(CR, [(-27, 0), (27, 0), (29, 74*k), (-25, 78*k)], smooth=False)
        t.ln([(-15, 14*k), (14, 14*k)], [(-15, 25*k), (4, 25*k)], w=4.5, col=INK); t.ln(*[[(2+u*.8, (32+v*.62)*k) for u, v in q] for q in SEAL], w=5, col=RED)
def track(p):
    """鼻子貼地聞紅線，一隻前腳按住線"""
    p.fill(DK, [(228, 290), (262, 286), (257, 314), (246, 326), (226, 327), (217, 319), (231, 309)])
    tail(p, sw([(290, 160), (292, 128), (275, 97), (260, 70), (264, 40), (277, 20)], .7), sw([(300, 166), (321, 142), (320, 110), (315, 80), (328, 56), (362, 45)]))
    # 裡側的前腳：直直踩在前面
    p.fill(DK, [(76, 250), (114, 250), (106, 290), (99, 326), (77, 326), (76, 290)]); paw(p, 86, 330, c=DK, k=.58)
    p.fill(C, [(150, 200), (188, 164), (220, 146), (250, 142), (286, 152), (310, 176), (323, 214), (319, 250), (316, 268), (296, 290), (250, 292), (214, 296), (170, 290), (140, 250)])
    p.fill(C, [(262, 270), (314, 258), (323, 276), (316, 304), (300, 324), (290, 337), (270, 336), (263, 325), (274, 315), (282, 298)]); toes(p, (272, 325))
    ln(p, [(250, 224), (241, 250), (246, 276), (262, 292)], w=6, gap=1)
    # 外側的前腳：一隻，從肩膀往下按住紅線
    p.fill(C, [(158, 236), (214, 240), (212, 272), (201, 300), (196, 328), (172, 328), (171, 300), (164, 272)]); paw(p, 182, 333, k=.62)
    ln(p, [(213, 256), (208, 278), (202, 296)], w=6)
    face(T(p, -13+g('d'), k=.9, to=(112+g('x'), 210+g('y'))), 'down')
def tangle(p):
    """被紅線纏住，氣呼呼"""
    tail(p, sw([(262, 284), (304, 262), (330, 208), (296, 152), (264, 104), (276, 64), (309, 46)], -.7), sw([(262, 278), (288, 240), (284, 198), (296, 162), (342, 122), (367, 64)], 1))
    m = p.fill(suit(), [(206, 150), (240, 178), (262, 222), (276, 284), (268, 322), (238, 338), (180, 346), (100, 346), (74, 320), (68, 256), (70, 190), (120, 170)])
    ln(p, [(206, 262), (190, 290), (192, 330)], w=6, gap=1); toes(p, (104, 336), (152, 337), (212, 333))
    face(T(p, -4+g('d'), to=(115+g('x'), 118)), 'glare')
    p.ln([(60, 236), (120, 262), (200, 252), (272, 214)], [(58, 276), (130, 252), (210, 282), (282, 270)], [(62, 306), (140, 318), (220, 300), (282, 316)], w=11, col=RED, clip=m)
    p.ln([(68, 306), (40, 318), (22, 298), (36, 280), (58, 296), (44, 334), (6, 344)], [(270, 226), (298, 214), (312, 236), (292, 252), (276, 240)], [(192, 26), (222, 34), (236, 74), (228, 130), (250, 176), (262, 214)], [(178, 44), (200, 36), (212, 50)], w=10, col=RED)
    a, b = g('a'), g('b'); arm(p, [(98, 268), (66+a*.5, 250+b*.5), (40+a, 226+b)], 38); toes(p, (26+a, 222+b), (38+a, 216+b)); p.ln([(48+a*.8, 216+b*.8), (62+a*.6, 232+b*.6), (56+a*.4, 262)], [(62+a*.8, 212+b*.8), (74+a*.6, 234+b*.6), (70+a*.4, 264)], w=10, col=RED)
def lounge(p):
    """懶懶趴在座椅上斜眼看你，擺明不幫忙"""
    p.fill(suit(), [(160, 196), (204, 166), (250, 158), (294, 170), (326, 200), (342, 240), (340, 282), (318, 310), (270, 324), (200, 328), (150, 318), (130, 270)])
    u = g('tl'); p.ln([(326, 296), (352, 306-u*.4), (364, 326-u), (354, 338-u*1.7), (336, 340-u*2)], w=26, col=DK); p.ln([(318, 300), (298, 330), (262, 344), (226, 338)], w=26, col=tuple((a+b)//2 for a, b in zip(C, DK)))
    ln(p, [(276, 232), (252, 250), (246, 280), (258, 304)], w=6, gap=1)
    p.fill(DK, [(150, 296), (206, 300), (204, 326), (150, 330)])
    # 兩隻前腳往前伸、交疊
    p.fill(C, [(150, 268), (184, 290), (172, 318), (120, 336), (70, 342), (44, 338), (38, 326), (50, 316), (92, 308)]); toes(p, (46, 328), (56, 331))
    p.fill(C, [(120, 270), (156, 286), (142, 308), (104, 320), (62, 322), (36, 312), (38, 300), (56, 294)]); toes(p, (42, 303), (52, 307)); ln(p, [(66, 323), (106, 320), (142, 308)], w=5, gap=1)
    face(T(p, 6+g('d'), k=.92, to=(128, 188+g('y'))), 'side')
sn = lambda i, n: np.sin(2*np.pi*i/n)
SHEETS = dict(
    # 0 衝出紙堆（兩腳抬高）1 拍下 2 左腳起 3 右腳起 4 換氣 5 拍下（尾巴另一邊）
    wake=[dict(l=52, r=52, h=16, d=-3), dict(tl=5), dict(l=26, h=4, d=2, tl=-5), dict(r=26, h=4, d=-3, tl=5), dict(m=.28, h=5, tl=-5), dict(tl=-5, m=.85)],
    # 0～2 抬頭 3～10 一直聞
    sniff=[dict(d=-4, mood='glare', y=10), dict(d=8, mood='glare', y=5, tl=-4), dict(d=18, y=2, tl=-8)]+[dict(d=24+2.5*sn(i, 4), y=-2.5*sn(i, 4), x=-2*sn(i, 4), pw=3*sn(i, 8), tl=-12*np.cos(2*np.pi*i/8)) for i in range(8)],
    crouch=[{}], jump=[{}], **{f'walk{i}': [{}] for i in (1, 2, 3, 4)},
    # 0～3 低頭翻 4～9 抬頭看你 10 眨眼
    book=[dict(mood='down', d=-13, y=7, tl=t) for t in (-16, -8, 0, -8)]+[dict(tl=-9+9*sn(i, 6)) for i in range(6)]+[dict(shut=1, tl=-9)],
    bookprop=[dict(f=i) for i in range(5)],
    bookarm=[dict(to=q) for q in ((112, 292), (172, 290), (150, 262), (112, 254), (74, 280))],
    # 0～5 甩尾巴 6 眨眼 7、8 點頭
    count=[dict(tl=-11+11*sn(i, 6)) for i in range(6)]+[dict(shut=1, tl=-11), dict(y=6, d=1, tl=-6), dict(y=-6, d=5, tl=-16)],
    countprop=[dict(f=i) for i in range(4)],
    # 0 擺著 1、2 左右輪流撥 3 兩手抬高 4 右手敲
    countarm=[{}, dict(l=16, a=22), dict(r=16, b=-26), dict(l=34, r=34), dict(r=9)],
    pile=[dict(q=0), dict(q=.07), dict(q=.15)],
    track=[dict(d=3*sn(i, 4), y=5*sn(i, 4), x=-3*sn(i, 8), tl=-10+12*np.cos(2*np.pi*i/8)) for i in range(8)],
    tangle=[dict(d=5*sn(i, 4), x=4*sn(i, 4), a=11*sn(i, 4), b=-13*np.cos(2*np.pi*i/4), tl=-8+12*sn(i, 4)) for i in range(4)]+[dict(tl=-8+8*sn(i, 4)) for i in range(4)]+[dict(shut=1)],
    lounge=[dict(tl=9*max(0, sn(i, 6)), y=1.5*sn(i, 6)) for i in range(6)]+[dict(shut=1)])
FN = dict(wake=wake, sniff=sniff, crouch=crouch, jump=jump, book=book, bookprop=bookprop, bookarm=bookarm, count=count, countprop=countprop, countarm=countarm, pile=pile, track=track, tangle=tangle, lounge=lounge, **{f'walk{i}': A.walk(i) for i in (1, 2, 3, 4)})
import story_cat_more as M_
_f, _s = M_.make(g, T, face, sw, up, arm, paw, pads, lines, sn, suit); FN.update(_f); SHEETS.update(_s)
FILES = {**{k: [k] for k in SHEETS if k not in ('crouch', 'jump') and not k.startswith('walk')}, 'move': ['crouch', 'jump', 'walk1', 'walk2', 'walk3', 'walk4']}
FW, FH, COL = 460, 427, 4
HOME = ['moth', 'groom', 'stretch', 'nap', 'doze', 'roll', 'tune', 'lounge', 'sniff', 'stroll', 'claw', 'sitdown', 'turn', 'leap']  # 首頁也會做的動作，每套換裝各一張，一格縮成 320×297
CAT = {'mood', 'shut', 'hide', 'ink', 'lick', 'f', 'st', 'lead'}  # 不能取中間值的參數：過半就換
def blend(a, b, u):
    """走路兩個姿勢的中間：每塊形狀照點位內插，點數不同就先補到一樣多"""
    def L(x, y):
        x, y = np.array(x, float), np.array(y, float); n = max(len(x), len(y)); f = lambda q: np.stack([np.interp(np.linspace(0, len(q)-1, n), range(len(q)), q[:, k]) for k in (0, 1)], 1)
        return [tuple(v) for v in f(x)*(1-u)+f(y)*u]
    a, b = A.WALK[a], A.WALK[b]; return {k: a[k]+(b[k]-a[k])*u if k == 'd' else tuple(L(x, y) for x, y in zip(a[k], b[k])) if k == 't' else L(a[k], b[k]) for k in a}
def between(n, a, b, u, df):
    """第 a 格到第 b 格走到 u 的參數"""
    A_, B_ = SHEETS[n][a], SHEETS[n][b]; o = dict(A_ if u < .5 else B_)
    for k in {*A_, *B_}:
        x, y = A_.get(k, df.get(k, 0)), B_.get(k, df.get(k, 0))
        if k in CAT or (n, k) in (('beside', 'o'), ('listen', 'n')) or isinstance(x, (str, bool)) or isinstance(y, (str, bool)): continue
        if (n, k) in (('swat', 'm'), ('foxfire', 'a')): y = x+(y-x+np.pi) % (2*np.pi)-np.pi  # 角度走近的那邊
        o[k] = tuple(np.array(x)*(1-u)+np.array(y)*u) if isinstance(x, tuple) else x+(y-x)*u
    if n == 'bookprop': o.update(f=b if b == 4 else 0, pg=a+(1 if b == a+1 else 4-a)*u)
    if n == 'countprop': o.update(f=a, f2=b, v=u)
    if n == 'march' and A_['i'] != B_['i']:
        i = A_['i']+(((B_['i']-A_['i']+1) % 4)-1)*u+1e-6; A.WALK[i+1] = blend(A_['i']+1, B_['i']+1, u); o['i'] = i
    return o
_ink = {}
def ink():
    """毛邊的雜訊每張都一樣，一個程序只算一次"""
    if not _ink: p = A.new(); _ink.update({k: (v.copy() if hasattr(v, 'copy') else v) for k, v in vars(p).items() if k != 'rng'}, rng=p.rng.bit_generator.state); return p
    p = A.Ink.__new__(A.Ink); vars(p).update({k: v.copy() if hasattr(v, 'copy') and k not in ('xx', 'yy') else v for k, v in _ink.items() if k != 'rng'}); p.rng = np.random.default_rng(); p.rng.bit_generator.state = _ink['rng']; return p
def frame(job):
    n, i, acc = job[:3]; dress(acc); P.clear(); fn = FN[n]
    if isinstance(i, tuple):
        a, b, u = i
        if n.startswith('walk'): w = blend(a, b, u); A.WALK[0] = w; fn = A.walk(0)
        else: P.update(between(n, a, b, u, job[3]))
    else: P.update(SHEETS[n][i])
    p = ink(); p.t = 1; fn(p)
    a = np.dstack([np.clip(p.rgb, 0, 255), np.clip(p.a, 0, 1)*255]).astype('uint8')[:round(356*Q*S)]
    return Image.fromarray(a, 'RGBA').resize((FW, FH), Image.LANCZOS)
def keyframe(job): DEF.clear(); im = frame(job); return im, dict(DEF)
def pack(fs, w, h, path, col=COL, **k):
    sh = Image.new('RGBA', (w*min(col, len(fs)), h*-(-len(fs)//col)))
    for i, im in enumerate(fs): sh.paste(im.resize((w, h), Image.LANCZOS) if im.size != (w, h) else im, (i % col*w, i//col*h))
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True); sh.save(path, **k)
TCOL = 8  # 劇情用的圖一列幾格；前面是原本的格子，後面接補出來的中間格
def story(names, out, ex):
    """劇情的圖：照 story-cat.js 的時間表，在會接在一起的兩格之間補畫中間格。對照表寫進 story-frames.js"""
    import json, subprocess
    here = os.path.dirname(os.path.abspath(__file__)); js = os.path.join(here, '..', 'story-frames.js')
    pairs = json.loads(subprocess.run(['node', os.path.join(here, 'story_pairs.mjs')], capture_output=True, text=True, check=True).stdout)
    table = json.loads(open(js, encoding='utf8').read().split('=', 1)[1].rstrip().rstrip(';')) if os.path.exists(js) else {}
    keys = {f: [ex.submit(keyframe, (n, i, 'none')) for n in FILES[f] for i in range(len(SHEETS[n]))] for f in names}; todo = {}
    for f in names:
        r = [k.result() for k in keys[f]]; fs, df = [x[0] for x in r], {k: v for x in r for k, v in x[1].items()}; n0 = len(fs); jobs, t = [], {}
        for k, (ms, m) in pairs.get(f, {}).items():
            a, b = map(int, k.split('-'))
            if f == 'move' and min(a, b) < 2 or f != 'move' and (SHEETS[f][a].get('shut') or SHEETS[f][b].get('shut')): continue  # 眨眼、起跳就是要一下子
            if f'{b}-{a}' in t and f not in ('bookprop', 'march'): s = t[f'{b}-{a}']; t[k] = [s[0], s[1], ms, 1]; continue
            t[k] = [n0+len(jobs), m, ms]
            jobs += [(f'walk{a-1}', (a-1, b-1, (j+1)/(m+1)), 'none', df) if f == 'move' else (f, (a, b, (j+1)/(m+1)), 'none', df) for j in range(m)]
        todo[f] = (fs, [ex.submit(frame, j) for j in jobs], t)
    for f, (fs, tw, t) in todo.items():
        fs += [x.result() for x in tw]; table[f] = dict(n=len(fs), p=t)
        path = os.path.join(out, f+'.webp'); pack(fs, FW, FH, path, TCOL, quality=74, method=6); print(f, len(fs), os.path.getsize(path)//1024, 'KB', flush=True)
        open(js, 'w', encoding='utf8', newline='\n').write('window.KEKKAI_STORY_FRAMES = '+json.dumps(table, separators=(',', ':'))+';\n')
def bits(path):
    """求救紙條上的字和紅字、掀起來的紙、撕掉的紙屑、雨滴：跟事務所背景同一支筆。一格 80×60（座標同背景），輸出兩倍大"""
    import bg_art as B
    out = Image.new('RGBA', (160*5, 120*2)); r_ = np.random.default_rng(3); I = (90, 78, 92); BL = (150, 170, 214)
    for i in range(10):
        p = B.new(20+i, (0, 0, 0)); p.a[:] = 0; X = lambda q: [(x+300, y+300) for x, y in q]
        if i < 3: p.ln(*[X([(-25, y), (0, y+r_.uniform(-1.5, 1.5)), (e, y+r_.uniform(-1, 1))]) for y, e in (((-9, 25), (9, 9)), ((-9, 18), (9, 24)), ((-9, 25), (9, 0)))[i]], w=5, col=I)
        elif i == 3: p.ln(*[X([(x*.95, (y-37)*.62) for x, y in q]) for q in SEAL], w=6, col=B.RED)
        elif i in (4, 5):
            s = 1 if i == 4 else -1; f = p.fill(CR if i == 4 else CR2, X([(-30, -16*s), (28, -19*s), (31, 16*s), (-27, 19*s)]), smooth=False)
            if i == 4: p.ln(X([(-20, -8), (6, -9)]), X([(-19, 1), (0, 0)]), X([(-19, 10), (4, 9)]), w=4.5, col=I, clip=f); p.ln(*[X([(17+x*.6, (y-37)*.42) for x, y in q]) for q in SEAL], w=4.5, col=B.RED, clip=f)
        elif i == 6: p.fill(CR, X([(-9, -6), (-1, -8), (9, -4), (6, 1), (9, 7), (-3, 6), (-8, 8), (-6, 0)]), smooth=False)
        else: h = (13, 18, 25)[i-7]; p.ln(X([(h*.16, -h), (-h*.16, h)]), w=3.6, col=BL)
        a = np.dstack([np.clip(p.rgb/np.maximum(p.a, .02)[..., None], 0, 255), np.clip(p.a, 0, 1)*255]).astype('uint8')[270*S:330*S, 260*S:340*S]
        out.paste(Image.fromarray(a, 'RGBA').resize((160, 120), Image.LANCZOS), (i % 5*160, i//5*120))
    out.save(path, quality=90, method=6)
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets'); arg = sys.argv[2:]
    home = sys.argv[1] == '--home'; inst = home or sys.argv[1] == '--install'
    names = [n for n in arg if n in FILES] or (HOME if home else [n for n in FILES if n not in ('moth', 'papermoth', 'doze', 'roll', 'tune', 'stroll', 'claw', 'sitdown', 'turn', 'leap')])
    if inst and not home:
        if arg == ['bits']: bits(os.path.join(here, 'story', 'bits.webp')); sys.exit()
        with ProcessPoolExecutor(6) as ex: story(names, os.path.join(here, 'story'), ex)
        sys.exit()
    accs = ([a for a in arg if a in ('none', *A.OUT)] or ['none', *A.OUT]) if home else ['none']  # --home [動作] [換裝]：寫進 assets/sumi_home/
    jobs = [(f, n, i, a) for a in accs for f in names for n in FILES[f] for i in range(len(SHEETS[n]))]
    with ProcessPoolExecutor(4) as ex: ims = list(ex.map(frame, [j[1:] for j in jobs]))
    for a in accs:
        for f in names:
            fs = [im for j, im in zip(jobs, ims) if (j[0], j[3]) == (f, a)]
            if home: pack(fs, 320, 297, os.path.join(here, 'sumi_home', f'acc_{a}', f+'.webp'), 8 if f == 'stroll' else COL, quality=78, method=6)
            else: pack(fs, FW, FH, os.path.join(here, 'story', f+'.webp') if inst else os.path.join(sys.argv[1], f+'.png'), **(dict(quality=82, method=6) if inst else {}))
            print(a, f, len(fs))
