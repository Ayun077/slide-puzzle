import sys
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as nd
INK=np.array([27,20,14]);PAP=np.array([237,225,198]);RED=np.array([156,42,26])
OFF={0:.6,1:.2,2:.25,3:.5,4:.2,5:.2,7:.55,8:.9,9:.15,10:.4,11:.35,12:.5,13:.3,14:.45,16:.35,17:.7,18:.35,19:.5,21:.4}
# 有裸體的：裁到上半（比例座標 x,y,寬；基準 326×560），或人物印成紅色剪影
BOX={6:(66,12,198),15:(34,10,206),20:(56,12,206),19:(66,12,192)}
TH={15:1.3,10:1.4,20:1.98,9:1.98} # 紅色門檻：個別調整，免得膚色斑駁
SIL={17:(70,182,250,214),21:(62,112,192,306)}
def tone(im,W,H,small,mask=None,th=1.68,bl=1.06):
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(1)).resize((W,H),Image.LANCZOS)).astype(float)
    g=a@[.3,.59,.11]; q=W/640
    line=(g<nd.gaussian_filter(g,14*q)-(34 if small else 26))|(g<(66 if small else 72))
    if not small: line=nd.binary_opening(line,np.ones((2,2)))
    s=nd.gaussian_filter(a,(2.2*q,2.2*q,0)); r,gg,b=s[...,0],s[...,1],s[...,2]
    red=nd.median_filter(((r>gg*th)&(r>b*(1.5 if th>1.5 else 1.35))&(r>95)).astype(np.uint8),7 if not small else 5)>0
    if mask is not None:
        skin=(r>gg*1.22)&(r>b*1.5)&(r>120)&mask
        skin=nd.binary_closing(skin,np.ones((3,3)),iterations=int(5*q)+1); lb,n=nd.label(skin)
        if n: sz=nd.sum(skin,lb,range(1,n+1)); skin=np.isin(lb,[k+1 for k in range(n) if sz[k]>.004*W*H])
        skin=nd.binary_fill_holes(skin); edge=nd.binary_dilation(skin,iterations=max(1,int(3*q)))&~skin
        line=(line&~skin)|edge; red|=skin
    blue=(b>r*bl)&~red; grey=nd.gaussian_filter(g,5*q)<118; yy=np.arange(H)[:,None]
    hatch=(blue&(yy%(12 if small else 8)<2))|(grey&~red&(yy%8<3))
    if small: hatch=(blue&(yy%14<3))
    return Image.fromarray(np.where(line[...,None],INK,np.where(red[...,None],RED,np.where(hatch[...,None],INK,PAP))).astype(np.uint8))
# 小牌的裁切起點（0＝貼上緣，1＝貼下緣），順序是王牌、二～十、侍者、騎士、皇后、國王
MINOR={'wands':[.15,.35,.3,.3,.6,.35,.6,.4,.5,.4,.3,.4,.45,.4],'cups':[.45,.1,.15,.75,.8,.5,.1,.6,.3,.35,.4,.35,.4,.4],
'swords':[.12,.3,.3,.6,.5,.4,.3,.45,.35,.7,.3,.3,.3,.3],'pentacles':[.3,.3,.5,.4,.4,.3,.5,.5,.5,.5,.2,.3,.5,.4]}
MTH={**{k:1.95 for k in 'wands09 wands11 wands13 wands14 cups06 cups11 swords02 swords05 swords06 swords07 swords09 swords11 swords14 pentacles05 pentacles07'.split()},'swords10':1.4,'wands12':1.4,'wands14':2.5}
MBL={'wands11':.94,'wands13':.94,'pentacles02':.94} # 天空掃描偏灰，藍色門檻放寬
# 用法：大牌 python tarot-woodcut.py 0|1|2（分三份跑）；小牌 python tarot-woodcut.py wands
if sys.argv[1] in MINOR:
    st=sys.argv[1]
    for n,off in enumerate(MINOR[st],1):
        im=Image.open(f'rwsm/{st}{n:02d}.jpg').convert('RGB'); w,h=im.size
        x=w*.062; bw=w*.876; bh=bw/.8; full=.915 if 1<n<11 else .817; y=h*.045+(h*full-bh)*off
        c=im.crop((int(x),int(y),int(x+bw),int(y+bh))); th=MTH.get(f'{st}{n:02d}',1.68)
        tone(c,640,800,False,th=th,bl=MBL.get(f'{st}{n:02d}',1.06)).save(f'finm/{st}{n:02d}.webp',quality=68,method=6)
        tone(c,400,500,True,th=th,bl=MBL.get(f'{st}{n:02d}',1.06)).resize((200,250),Image.LANCZOS).save(f'finm/s{st}{n:02d}.webp',quality=78,method=6)
else:
    for i in range(int(sys.argv[1]),22,3):
        im=Image.open(f'rws/{i:02d}.jpg').convert('RGB'); w,h=im.size; k=w/326
        if i in BOX: x,y,bw=[v*k for v in BOX[i]]; bh=bw/.8
        else:
            x=w*.062; bw=w*.876; bh=bw/.8; y=h*.045+(h*.817-bh)*OFF[i]
        c=im.crop((int(x),int(y),int(x+bw),int(y+bh)))
        def mk(W,H):
            if i not in SIL: return None
            a,b,c2,d=[v*k for v in SIL[i]]; m=np.zeros((H,W),bool); f=W/bw
            m[max(0,int((b-y)*f)):int((b+d-y)*f),max(0,int((a-x)*f)):int((a+c2-x)*f)]=1
            if i==17: m[:int((234-y)*f),int((92-x)*f):int((166-x)*f)]=0 # 留住頭
            return m
        tone(c,640,800,False,mk(640,800),TH.get(i,1.68)).save(f'fin/{i:02d}.webp',quality=68,method=6)
        tone(c,400,500,True,mk(400,500),TH.get(i,1.68)).resize((200,250),Image.LANCZOS).save(f'fin/s{i:02d}.webp',quality=78,method=6)
