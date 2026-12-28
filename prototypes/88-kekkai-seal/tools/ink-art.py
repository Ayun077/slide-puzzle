# 夜色線稿素材產生器：python tools/ink-art.py <輸出資料夾>（b0~b9=book0~9，bcase=case）
import sys,numpy as np
from PIL import Image,ImageDraw,ImageChops
from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as g1
O=sys.argv[1];R=np.random.default_rng(7);SS=2
def hx(c): return tuple(int(c[i:i+2],16) for i in(1,3,5))
def n1(n,s):
    a=g1(R.standard_normal(n+int(8*s)),s)[int(4*s):int(4*s)+n];return a/(a.std()+1e-6)
def n2(h,w,s,sy=None):
    a=gf(R.standard_normal((h,w)),(sy or s,s));return a/(a.std()+1e-6)
class C:
    def __init__(s,w,h,bg=None): s.w,s.h=w,h;s.im=Image.new('RGBA',(w*SS,h*SS),(hx(bg)+(255,)) if bg else (0,0,0,0));s.d=ImageDraw.Draw(s.im,'RGBA')
    def poly(s,p,c,a=255): s.d.polygon([(x*SS,y*SS) for x,y in p],fill=hx(c)+(a,))
    def line(s,p,w,c,a=255,wob=1.2,tap=0,var=.22):
        p=np.array(p,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(int(L[-1]*SS/1.2),4);t=np.linspace(0,L[-1],n)
        x=np.interp(t,L,p[:,0]);y=np.interp(t,L,p[:,1]);o=n1(n,28)*wob;dx=np.gradient(x);dy=np.gradient(y);m=np.hypot(dx,dy)+1e-6
        x+=-dy/m*o;y+=dx/m*o;ww=w*(1+n1(n,20)*var)
        if tap: ww*=np.clip(np.minimum(np.arange(n),np.arange(n)[::-1])/(n*tap),.12,1)
        for X,Y,W in zip(x*SS,y*SS,np.clip(ww,.4,None)*SS/2): s.d.ellipse((X-W,Y-W,X+W,Y+W),fill=hx(c)+(a,))
    def box(s,x0,y0,x1,y1,w,c,**k):
        e=w*.3
        for q in([(x0-e,y0),(x1+e,y0)],[(x1,y0-e),(x1,y1+e)],[(x1+e,y1),(x0-e,y1)],[(x0,y1+e),(x0,y0-e)]): s.line(q,w,c,**k)
    def out(s): return s.im.resize((s.w,s.h),Image.LANCZOS)
def grain(im,amt,s=1.2,sy=None):
    a=np.asarray(im).astype(float);n=n2(*a.shape[:2],s,sy);a[...,:3]+=n[...,None]*amt;return Image.fromarray(np.clip(a,0,255).astype('uint8'),im.mode)
def woodlines(c,x0,y0,x1,y1,col,n,w=1.6,a=200):
    for _ in range(n):
        hz=(x1-x0)>(y1-y0)
        if hz: y=R.uniform(y0+4,y1-4);x=R.uniform(x0,x1-40);l=R.uniform(30,min(220,x1-x));c.line([(x,y),(x+l/2,y+R.uniform(-2,2)),(x+l,y)],w,col,a,tap=.4)
        else: x=R.uniform(x0+4,x1-4);y=R.uniform(y0,y1-40);l=R.uniform(30,min(220,y1-y));c.line([(x,y),(x+R.uniform(-2,2),y+l/2),(x,y+l)],w,col,a,tap=.4)
def save(im,n,q=88): im.save(f'{O}/{n}.webp',quality=q)
BW,BH=188,400;CW,CH=1080,1066;P1,P2=500,1012   # 層板頂 y
HT=[0,18,6,26,10,14,0,22,8,4]
STY={'a':dict(ink='#17100d',wood='#7a5236',woodD='#54351f',back='#2b1c15',lab='#f3e4bf',lo='#e0a552',cov=['#3b5284','#93433a','#527360','#86643f','#5f5273','#41696d','#82465a','#646b45','#475571','#a04f34']),
'b':dict(ink='#07080f',wood='#3c4468',woodD='#282e4d',back='#12162a',lab='#cfc6ae',lo='#7c86b4',cov=['#4d5f95','#6b4a6e','#47657a','#5b5a74','#3f4b7a','#55708a','#70506a','#4a5a64','#5a6290','#83444e'])}
def book_line(k,i):
    s=STY[k];c=C(BW+20,BH+20);t=10+HT[i];x0,x1,y1=12,BW+6,BH+12;cov=s['cov'][i];ink=s['ink']
    j=lambda:R.uniform(-2.5,2.5)
    body=[(x0+j(),t+j()),((x0+x1)/2,t-3),(x1+j(),t+j()),(x1+j(),y1),(x0+j(),y1)]
    c.poly(body,cov)
    c.poly([(x1-30,t),(x1,t),(x1,y1),(x1-36,y1)],'#000000',70)
    c.poly([(x0+3,t+2),(x0+15,t),(x0+13,y1),(x0+3,y1)],s['lo'],85)
    for y in((t+26,t+36) if i%3 else (t+24,)): c.line([(x0,y),(x1,y)],3,ink,wob=1)
    for y in (y1-72,y1-62) if i%2 else (y1-70,): c.line([(x0,y),(x1,y)],3,ink,wob=1)
    if i%4==1: # 線裝縫線
        for y in range(t+60,y1-80,52): c.line([(x0,y),(x0+20,y+1)],3,s['lab'],wob=.6)
        c.line([(x0+20,t+40),(x0+20,y1-74)],2.5,s['lab'],wob=1)
    if i%4==3:
        for y in(t+30,y1-67): c.line([(x0,y),(x1,y)],6,s['lo'],220,wob=.8)
    for _ in range(16):
        e=R.integers(3);y=R.uniform(t+45,y1-25);l=R.uniform(12,42)
        x=R.uniform(x1-30,x1-6) if e else R.uniform(x0+6,x0+26);c.line([(x,y),(x+R.uniform(-1,1),y+l)],2,ink,190,tap=.45)
    lx0,lx1=(x0+x1)/2-39,(x0+x1)/2+39;ly0,ly1=t+50,y1-92
    c.poly([(lx0+4,ly0+5),(lx1+5,ly0+5),(lx1+5,ly1+6),(lx0+4,ly1+6)],'#000000',90)
    c.poly([(lx0+j(),ly0),(lx1+j(),ly0+j()),(lx1,ly1+j()),(lx0+j(),ly1)],s['lab']);c.box(lx0,ly0,lx1,ly1,3.2,ink,wob=1)
    c.line(body+[body[0]],6,ink,wob=1.2)
    c.im.putalpha(c.im.getchannel('A').point(lambda v:255 if v>140 else v));save(grain(c.out(),3.2),f'{k}{i}')
def case_line(k):
    s=STY[k];ink=s['ink'];c=C(CW,CH,s['back'])
    for x in range(120,CW-60,118): c.line([(x,40),(x,CH)],2.4,ink,220,wob=1.5)
    woodlines(c,40,50,CW-40,CH,ink,0)
    for _ in range(46):
        x=R.uniform(50,CW-50);y=R.uniform(60,CH-120);c.line([(x,y),(x,y+R.uniform(30,110))],2,ink,170,tap=.4)
    for y in(54,P1+54): c.poly([(36,y),(CW-36,y),(CW-36,y+52),(36,y+26)],'#000000',110)
    if k=='a':
        g=np.zeros((CH*SS,CW*SS,4),'uint8');yy,xx=np.mgrid[0:CH*SS,0:CW*SS]/SS;v=np.exp(-(((xx-880)/420)**2+((yy-170)/330)**2));g[...,:3]=(240,160,70);g[...,3]=(np.floor(v*4)/4*92);c.im.alpha_composite(Image.fromarray(g));c.d=ImageDraw.Draw(c.im,'RGBA')
    def plank(x0,y0,x1,y1,n):
        c.poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],s['wood']);
        if x1-x0>y1-y0: c.poly([(x0,y1-16),(x1,y1-16),(x1,y1),(x0,y1)],s['woodD']);c.line([(x0+6,y0+7),(x1-6,y0+7)],4,s['lo'],150,wob=1)
        else: c.poly([(x1-10,y0),(x1,y0),(x1,y1),(x1-10,y1)],s['woodD'])
        woodlines(c,x0,y0,x1,y1,ink,n);c.box(x0,y0,x1,y1,6.5,ink,wob=1.6)
    plank(4,0,40,CH,16);plank(CW-40,0,CW-4,CH,16)
    plank(30,P1,CW-30,P1+42,16);plank(2,4,CW-2,54,18);plank(2,P2,CW-2,CH-4,18)
    save(grain(c.out().convert('RGB'),3),k+'case',84)
# 木版畫
def pat(i,w,h,fg):
    c=C(w,h);k=i%5
    if k==0:
        r=26
        for a,y in enumerate(range(0,h+r*2,13)):
            for x in range(-r,w+r*2,r*2):
                X=x+(r if a%2 else 0)
                for q,f in((r,fg[0]),(r-7,fg[1]),(r-13,fg[0]),(r-19,fg[1])): c.d.ellipse([v*SS for v in(X-q,y-q+r,X+q,y+q+r)],fill=hx(f)+(255,))
    elif k==1:
        for y in range(0,h,36):
            for x in range(0,w,36):
                if (x//36+y//36)%2: c.d.rectangle([v*SS for v in(x,y,x+36,y+36)],fill=hx(fg[1])+(255,))
    elif k==2:
        for y in range(-10,h+40,40):
            c.line([(x,y+(14 if (x//24)%2 else 0)) for x in range(-24,w+48,24)],7,fg[1],wob=.5)
    elif k==3:
        for x in range(8,w,22): c.line([(x,0),(x,h)],7 if (x//22)%2 else 3,fg[1],wob=.5)
    else:
        for a,y in enumerate(range(16,h,34)):
            for x in range(16 if a%2 else 33,w,34): c.d.ellipse([v*SS for v in(x-7,y-7,x+7,y+7)],fill=hx(fg[1])+(255,))
    return c.im
CK=[('#27447a','#7f9cc0'),('#b23a2a','#d9705a'),('#4d7158','#8fae8c'),('#c98a2c','#e6b562'),('#57606a','#8b959b'),('#27447a','#6d8bb5'),('#b23a2a','#e09a7a'),('#6b5a3c','#a08c62'),('#1f5560','#6fa0a0'),('#8e2a24','#c98a2c')]
def book_wood(i):
    c=C(BW+20,BH+20);t=10+HT[i];x0,x1,y1=12,BW+6,BH+12;a,b=CK[i];ink='#1d2233'
    m=Image.new('L',c.im.size,0);ImageDraw.Draw(m).rectangle([v*SS for v in(x0+3,t+4,x1+3,y1)],fill=255)
    c.im.paste(Image.new('RGBA',c.im.size,hx(a)+(255,)),(0,0),m);p=pat(i,BW+20,BH+20,(a,b));c.im=Image.composite(Image.alpha_composite(c.im,p),c.im,m);c.d=ImageDraw.Draw(c.im,'RGBA')
    c.poly([(x0+3,y1-76),(x1+3,y1-76),(x1+3,y1),(x0+3,y1)],a)
    lx0,lx1=(x0+x1)/2-39,(x0+x1)/2+39;ly0,ly1=t+38,y1-96
    c.poly([(lx0+3,ly0+3),(lx1+3,ly0+3),(lx1+3,ly1+3),(lx0+3,ly1+3)],'#f3e6c4');c.box(lx0,ly0,lx1,ly1,3,ink,wob=.7,var=.3);c.box(lx0+6,ly0+6,lx1-6,ly1-6,1.3,ink,wob=.5)
    c.line([(x0,y1-76),(x1,y1-76)],3.5,ink,wob=.7);c.box(x0,t,x1,y1+2,5,ink,wob=1,var=.34)
    im=c.out();A=np.asarray(im).astype(float);g=n2(*A.shape[:2],.8,34);sp=n2(*A.shape[:2],1.1);A[...,:3]+=g[...,None]*6;w=(sp>2.0)[...,None];A[...,:3]=np.where(w,A[...,:3]*.5+np.array([243,230,196])*.5,A[...,:3])
    save(Image.fromarray(np.clip(A,0,255).astype('uint8')),f'c{i}')
def case_wood():
    ink='#1d2233';yy,xx=np.mgrid[0:CH,0:CW].astype(float);A=np.zeros((CH,CW,3))
    pal=np.array(hx('#f0e0ba'),float);ind=np.array(hx('#2b4a80'),float)
    for a,b in((50,P1),(P1+40,P2)):
        v=np.clip(1-(yy-a)/(b-a)*1.25,0,1)**1.3;r=(yy>=a)&(yy<b);A=np.where(r[...,None],ind*v[...,None]+pal*(1-v[...,None]),A)
    c=C(CW,CH);c.im=Image.fromarray(A.astype('uint8')).convert('RGBA').resize((CW*SS,CH*SS));c.d=ImageDraw.Draw(c.im,'RGBA')
    c.d.ellipse([v*SS for v in(800,84,930,214)],fill=hx('#f6ead0')+(255,))
    def cloud(x,y,w):
        for k,(dx,l) in enumerate(((0,1),(40,.8),(-25,.7))): c.line([(x+dx,y+k*17),(x+dx+w*l,y+k*17)],16,'#f0e0ba',wob=0,var=0)
    cloud(90,120,230);cloud(640,210,250);cloud(130,P1+130,240);cloud(700,P1+90,220)
    def pl(x0,y0,x1,y1,n):
        c.poly([(x0+3,y0+3),(x1+3,y0+3),(x1+3,y1+3),(x0+3,y1+3)],'#b9803f');woodlines(c,x0,y0,x1,y1,'#7c4a22',n,2.4,255);c.box(x0,y0,x1,y1,5,ink,wob=1,var=.3)
    pl(4,0,38,CH,14);pl(CW-38,0,CW-4,CH,14);pl(30,P1,CW-30,P1+40,16);pl(2,4,CW-2,52,18);pl(2,P2,CW-2,CH-5,18)
    im=c.out().convert('RGB');A=np.asarray(im).astype(float);A+=n2(CH,CW,60,.9)[...,None]*4+n2(CH,CW,1)[...,None]*3;save(Image.fromarray(np.clip(A,0,255).astype('uint8')),'ccase',84)
# 水墨
def wash(h,w,mask,dark,k=1):
    m=gf(mask.astype(float),1.2);e=np.clip(m-gf(m,7),0,1)*1.1;cl=n2(h,w,34)*.055+n2(h,w,9)*.03+n2(h,w,.9)*.022
    return np.clip(m*(dark+cl)+e*dark*1.5*k,0,.96)*np.clip(m*1.4,0,1)
def brush(h,w,p,wd,dark=.92,dry=.5):
    p=np.array(p,float);L=np.hypot(*(p[-1]-p[0]));a=np.zeros((h,w));n=int(L*1.5);hz=abs(p[-1]-p[0])[0]>abs(p[-1]-p[0])[1]
    o=n1(n,70)*wd*.07;ws=wd*(1+n1(n,60)*.10);br=int(wd*1.6);bris=g1(R.standard_normal(br),1.1);bris/=bris.std();dr=np.linspace(0,1,n)
    for q in range(n):
        x,y=p[0]+(p[-1]-p[0])*q/n;r=np.arange(br)/br-.5;ed=np.abs(r)*2*(wd*1.6)/ws[q];v=np.clip((1-ed)*5,0,1)*np.where(bris>2.3-dr[q]**2*dry*3.0,.15,1)
        if hz:
            Y=(y+o[q]+r*wd*1.6).astype(int);X=int(x);ok=(Y>=0)&(Y<h)
            if 0<=X<w: a[Y[ok],X]=np.maximum(a[Y[ok],X],v[ok])
        else:
            X=(x+o[q]+r*wd*1.6).astype(int);Y=int(y);ok=(X>=0)&(X<w)
            if 0<=Y<h: a[Y,X[ok]]=np.maximum(a[Y,X[ok]],v[ok])
    return gf(a,.75)*dark
def ink2img(a,base=None):
    h,w=a.shape;I=np.array([24,22,24.]);
    if base is None: r=np.zeros((h,w,4));r[...,:3]=I;r[...,3]=a*255;return Image.fromarray(r.astype('uint8'))
    return Image.fromarray(np.clip(base*(1-a[...,None])+I*a[...,None],0,255).astype('uint8'))
def paper(h,w,c='#ece4d2',f=1):
    b=np.ones((h,w,3))*np.array(hx(c),float);b+=n2(h,w,40)[...,None]*2.5*f+n2(h,w,.9)[...,None]*2.6*f
    im=Image.fromarray(np.clip(b,0,255).astype('uint8'));d=ImageDraw.Draw(im,'RGBA')
    for _ in range(int(h*w/9000*f)):
        x,y=R.uniform(0,w),R.uniform(0,h);t=R.uniform(0,6.3);l=R.uniform(8,30);d.line([(x,y),(x+np.cos(t)*l/2+2,y+np.sin(t)*l/2),(x+np.cos(t+.4)*l,y+np.sin(t+.4)*l)],fill=(120,100,70,38),width=1)
    return np.asarray(im).astype(float)
DK=[.80,.56,.68,.46,.74,.52,.62,.40,.70,.84]
def book_sumi(i):
    h,w=BH+20,BW+20;t=10+HT[i];x0,x1,y1=13,BW+5,BH+14;yy,xx=np.mgrid[0:h,0:w];wb=n1(h,22)*1.8;wt=n1(w,22)*2
    m=(xx>x0+wb[:,None])&(xx<x1+wb[::-1][:,None])&(yy>t+wt[None])&(yy<y1);lx0,lx1=(x0+x1)/2-39,(x0+x1)/2+39;ly0,ly1=t+42,y1-94
    L=(xx>lx0+wb[:,None]*.6)&(xx<lx1-wb[:,None]*.6)&(yy>ly0)&(yy<ly1)
    pap=paper(h,w);a=wash(h,w,m&~L,DK[i]);gr=1-.28*np.clip((x1-40-xx)/90,0,1);a*=gr
    for p,wd in(([(x0,t+2),(x0,y1)],6),([(x1,t+2),(x1,y1)],9),([(x0,t+2),(x1,t+2)],7)): a=np.maximum(a,brush(h,w,p,wd,.95,.4))
    for y in(t+24,y1-76): a=np.maximum(a,brush(h,w,[(x0,y),(x1,y)],5,.95,.7))
    im=ink2img(a,pap).convert('RGBA');al=gf(m.astype(float),.8);edge=np.maximum(al,np.clip(a*1.3,0,1)*(~m));im.putalpha(Image.fromarray((np.clip(edge,0,1)*255).astype('uint8')));save(im,f'd{i}')
def case_sumi():
    b=paper(CH,CW);a=np.zeros((CH,CW));yy,xx=np.mgrid[0:CH,0:CW]
    for y0,y1 in((40,P1),(P1+30,P2)): a=np.maximum(a,np.clip((.30-(yy-y0)/(y1-y0)*.34+n2(CH,CW,46)*.05),0,.5)*((yy>y0)&(yy<y1)))
    for x in(380,820): a=np.maximum(a,brush(CH,CW,[(x,50),(x,CH-60)],3,.3,.8))
    for p,wd in(([(20,10),(20,CH-10)],30),([(CW-20,10),(CW-20,CH-10)],30),([(14,P1+18),(CW-14,P1+18)],36),([(0,28),(CW,28)],44),([(CW,P2+26),(0,P2+26)],46)): a=np.maximum(a,brush(CH,CW,p,wd,.93,.55))
    save(ink2img(a,b),'dcase',86)

R=np.random.default_rng(21);B=STY['b'];INK=B['ink']
case_line('b')
for i in range(10): book_line('b',i)
save(Image.fromarray(paper(512,512,'#d5ccb6').astype('uint8')),'paper',80)
# 標題木板
c=C(960,132,B['wood']);c.poly([(0,112),(960,112),(960,132),(0,132)],B['woodD']);c.line([(0,9),(960,9)],4,B['lo'],130,wob=1)
woodlines(c,0,6,960,110,INK,34,2,220);c.line([(0,128),(960,128)],8,INK,wob=1.4);c.line([(0,2),(960,2)],6,INK,wob=1)
save(grain(c.out().convert('RGB'),3),'plank',84)
# 商店背板：直條木板
W,H=800,1500;c=C(W,H,'#1a1f3a')
for k,x in enumerate(range(0,W+1,134)):
    c.poly([(x,0),(x+134,0),(x+134,H),(x,H)],['#1b203b','#181c35','#1d2340'][k%3]);c.line([(x,0),(x,H)],4,INK,wob=1.6)
for _ in range(70):
    x=R.uniform(8,W-8);y=R.uniform(0,H-160);c.line([(x,y),(x+R.uniform(-3,3),y+R.uniform(40,170))],2,INK,170,tap=.45)
save(grain(c.out().convert('RGB'),2.4),'wall',80)
# 九宮格手繪外框（中間透明）
def frame(name,col,w,n=180):
    c=C(n,n);c.box(w*1.1,w*1.1,n-w*1.1,n-w*1.1,w,col,wob=1.5,var=.26);save(c.out(),name,92)
frame('line',INK,7);frame('line_red','#b3282c',9);frame('line_pale','#8a93bb',5)
# 木框（彈窗外框）
n=240;c=C(n,n);q=26
for p in([(0,0),(n,0),(n,q),(0,q)],[(0,n-q),(n,n-q),(n,n),(0,n)],[(0,0),(q,0),(q,n),(0,n)],[(n-q,0),(n,0),(n,n),(n-q,n)]): c.poly(p,B['wood'])
for a in((0,0,q,n),(n-q,0,n,n),(0,0,n,q),(0,n-q,n,n)): woodlines(c,*a,INK,5,1.6,200)
c.box(4,4,n-4,n-4,8,INK,wob=1);c.box(q,q,n-q,n-q,7,INK,wob=1.2)
save(grain(c.out(),2.5),'frame',90)
# 明亮線稿（御朱印帳、設定、法則）：同樣的粗線，換成亮木頭與亮和紙
R=np.random.default_rng(33);INK2='#17100d';BW1,BW2,BLO,BGR='#8c5f37','#683f20','#b98a56','#3f2511'
save(Image.fromarray(paper(512,512,'#faf1d8').astype('uint8')),'paper_lt',82)
c=C(960,132,BW1);c.poly([(0,112),(960,112),(960,132),(0,132)],BW2);c.line([(0,10),(960,10)],5,BLO,230,wob=1)
woodlines(c,0,6,960,110,'#6b4423',30,2.2,220);c.line([(0,128),(960,128)],8,INK2,wob=1.4);c.line([(0,2),(960,2)],6,INK2,wob=1)
save(grain(c.out().convert('RGB'),3),'plank_lt',84)
W,H=800,1500;c=C(W,H,'#976a40')
for k,x in enumerate(range(0,W+1,134)):
    c.poly([(x,0),(x+134,0),(x+134,H),(x,H)],['#996c42','#91643a','#9f7247'][k%3]);c.line([(x,0),(x,H)],4,'#54331a',wob=1.6)
for _ in range(60):
    x=R.uniform(8,W-8);y=R.uniform(0,H-160);c.line([(x,y),(x+R.uniform(-3,3),y+R.uniform(40,170))],2,'#734a28',210,tap=.45)
save(grain(c.out().convert('RGB'),2.4),'wall_lt',80)
n=240;c=C(n,n);q=26
for p in([(0,0),(n,0),(n,q),(0,q)],[(0,n-q),(n,n-q),(n,n),(0,n)],[(0,0),(q,0),(q,n),(0,n)],[(n-q,0),(n,0),(n,n),(n-q,n)]): c.poly(p,BW1)
for a in((0,0,q,n),(n-q,0,n,n),(0,0,n,q),(0,n-q,n,n)): woodlines(c,*a,BGR,5,1.8,220)
c.box(4,4,n-4,n-4,8,INK2,wob=1);c.box(q,q,n-q,n-q,7,INK2,wob=1.2)
save(grain(c.out(),2.5),'frame_lt',90)
# 結界發動按鈕：厚紙符牌＋內凹角朱框（九宮格，角 60px＝畫面 20px）；cast=未齊備、cast_on=齊備
def cast(name,face,side,fr,lo,seed):
    global R
    R=np.random.default_rng(seed);W,H=540,186;c=C(W,H);x0,y0,x1,y1,t=7,7,W-7,H-7,15
    def slab(a,b,k=7): return [(x0+k,a),(x1-k,a),(x1,a+k),(x1,b-k),(x1-k,b),(x0+k,b),(x0,b-k),(x0,a+k)]
    c.poly(slab(y0,y1),side);c.poly(slab(y0,y1-t),face)
    c.line([(x0+14,y0+8),(x1-14,y0+8)],4,lo,220,wob=.5)
    def notch(d,q): # 內凹角框
        a,b,e,f=x0+d,y0+d,x1-d,y1-t-d
        return [(a+q,b),(e-q,b),(e-q,b+q),(e,b+q),(e,f-q),(e-q,f-q),(e-q,f),(a+q,f),(a+q,f-q),(a,f-q),(a,b+q),(a+q,b+q),(a+q,b)]
    c.line(notch(19,15),6.5,fr,wob=.7,var=.16);c.line(notch(30,15),2.2,fr,230,wob=.4,var=.2)
    c.line([(x0+4,y1-t),(x1-4,y1-t)],4.5,INK2,wob=.7,var=.2)
    p=slab(y0,y1);c.line(p+[p[0]],7.5,INK2,wob=.8,var=.2)
    save(grain(c.out(),2.6),name,92)
cast('cast','#faf1d8','#cdb98d','#c2362e','#fffdf2',5);cast('cast_on','#c83c32','#7f1d1c','#ffe9c4','#ea7560',6)
# 場景物件（主頁與關卡）：注連繩、垂札、圓窗框、層板、題字紅線、三個選單圖示、留聲機、天明的日與山
R=np.random.default_rng(51);ROPE,ROPED,ROPEL='#c39a5e','#8a6436','#e3c48c'
def arc(cx,cy,rx,ry,a,b,n=40): t=np.linspace(np.radians(a),np.radians(b),n);return list(zip(cx+rx*np.cos(t),cy+ry*np.sin(t)))
def shape(c,p,fill,w=5,wob=.9): c.poly(p,fill);c.line(list(p)+[p[0]],w,INK,wob=wob)
# 注連繩：1260×84（viewBox 420×28），中間垂 7
c=C(1260,84);ry=lambda x:30+21*(1-((x-630)/654)**2);hw=19
up=[(x,ry(x)-hw+3*np.sin(x/23)) for x in range(-20,1281,6)];dn=[(x,ry(x)+hw+3*np.sin(x/23+1)) for x in range(-20,1281,6)]
c.poly(up+dn[::-1],ROPE);c.poly([(x,ry(x)+6) for x in range(-20,1281,10)]+dn[::-2],ROPED)
for x in range(-30,1290,46):
    s=[(x+k*44,ry(x+k*44)+hw-k*hw*2+np.sin(k*np.pi)*-3) for k in np.linspace(0,1,9)]
    c.line([(a+11,b) for a,b in s[2:-1]],3,ROPEL,230,wob=.5,tap=.3);c.line(s,4.5,INK,wob=.8)
for x in range(20,1250,97): y=ry(x)+hw;c.line([(x,y-2),(x+R.uniform(6,14),y+R.uniform(7,12))],2.6,INK,wob=.3,tap=.3)
c.line(up,6,INK,wob=.8);c.line(dn,6.5,INK,wob=.8);save(grain(c.out(),2.5),'rope',90)
# 垂札 102×204
c=C(102,204);p=[(6,6),(96,5),(97,197),(5,198)];c.poly(p,'#faf1d8');c.poly([(6,6),(96,5),(96,28),(6,29)],'#c83c32')
c.line([(6,29),(96,28)],4,INK2,wob=.6);c.line([(6,190),(96,190)],6,'#d9c79c',wob=.6);c.line(p+[p[0]],6.5,INK2,wob=.8);save(grain(c.out(),2.5),'tag',90)
# 圓窗框 600×600：木圈＋窗櫺，中間透明
c=C(600,600)
for r,w,col in((277,38,BW1),(288,8,BLO)): c.line(arc(300,300,r,r,0,361,160),w,col,wob=0,var=0)
for a in range(0,360,9):
    t=np.radians(a+R.uniform(-3,3));q=R.uniform(265,289);c.line(arc(300,300,q,q,np.degrees(t),np.degrees(t)+R.uniform(5,13),8),2.4,BGR,220,wob=.3,tap=.4)
for a in(40,130,222,318): c.line([(300+k*np.cos(np.radians(a)),300+k*np.sin(np.radians(a))) for k in(260,294)],4.5,INK,wob=.3)
for p in([(300,42),(300,558)],[(42,300),(558,300)]): c.line(p,13,INK,wob=1,var=.08);c.line(p,6,BW1,wob=.4,var=.05)
c.line(arc(300,300,257,257,0,362,160),8,INK,wob=1.2);c.line(arc(300,300,295,295,0,362,160),8,INK,wob=1);save(grain(c.out(),2.5),'window',90)
# 層板 1200×48
c=C(1200,48,BW1);c.poly([(0,33),(1200,33),(1200,48),(0,48)],BW2);c.line([(0,11),(1200,11)],4,BLO,220,wob=.8);woodlines(c,0,8,1200,34,BGR,26,2.2,210)
for x in(212,498,790,1040): c.line([(x,4),(x+2,42)],4,INK,wob=.6)
c.line([(0,33),(1200,33)],3.5,INK,wob=.8);c.line([(0,4),(1200,4)],7,INK,wob=.9);c.line([(0,44),(1200,44)],8,INK,wob=.9);save(grain(c.out().convert('RGB'),2.5),'shelf',86)
# 題字紅線
c=C(720,30);c.line([(6,17),(240,13),(480,17),(714,13)],8,'#d83a3c',wob=2,tap=.22,var=.3);save(c.out(),'thread',92)
# 圖示 184×184
def icon(n): save(grain(c.out(),2.5),n,92)
c=C(184,184);shape(c,[(40,22),(142,18),(146,160),(42,164)],'#3f5896');c.poly([(42,24),(62,23),(64,161),(44,162)],'#26376a');c.line([(63,23),(65,161)],4,INK)
c.line([(44,46),(62,45)],3,'#f1ead8');c.line([(44,92),(63,91)],3,'#f1ead8');c.line([(45,136),(63,135)],3,'#f1ead8')
shape(c,[(82,42),(124,40),(126,122),(83,124)],'#f5ecd2',4);
for y in(60,78,96): c.line([(94,y),(114,y-1)],4,INK,wob=.6,tap=.2)
c.poly([(92,160),(106,160),(107,181),(99,174),(92,181)],'#c83c32');c.line([(92,160),(92,181),(99,174),(107,181),(106,160)],3.5,INK,wob=.3);c.line([(40,22),(142,18),(146,160),(42,164),(40,22)],7,INK);icon('ic_book')
c=C(184,184);shape(c,[(24,34),(92,26),(160,34),(162,156),(92,150),(22,156)],'#faf1d8',7);c.line([(92,27),(92,150)],9,'#c83c32',wob=.5);c.line([(86,28),(86,149)],2.5,INK);c.line([(98,28),(98,149)],2.5,INK)
c.box(40,54,70,84,5,'#c83c32');c.line([(40,106),(70,104)],4,INK,tap=.2);c.line([(40,124),(66,122)],4,INK,tap=.2);shape(c,[(112,86),(146,82),(150,118),(115,122)],'#c83c32',3.5);c.line([(120,102),(142,100)],3.5,'#faf1d8',wob=.4);c.line([(131,91),(132,113)],3.5,'#faf1d8',wob=.4);c.line([(114,56),(144,54)],4,INK,tap=.2);icon('ic_stamp')
c=C(184,184);c.line([(92,4),(92,22)],5,INK,wob=.5);b=arc(92,92,52,58,0,360,60);c.poly(b,'#e8703a');c.poly(arc(92,92,31,56,0,360,60),'#ffd27a')
for y in(58,75,92,109,126): h=52*np.sqrt(max(0,1-((y-92)/58)**2));c.line([(92-h,y-2),(92,y+4),(92+h,y-2)],3.4,INK,wob=.4)
c.line(b+[b[1]],7,INK);shape(c,[(64,22),(120,21),(121,37),(63,38)],'#3c2a22',5);shape(c,[(64,147),(120,146),(121,162),(63,163)],'#3c2a22',5);c.line([(92,163),(91,181)],6,'#c83c32',wob=.5);icon('ic_lantern')
# 留聲機 200×224（viewBox 100×112）
c=C(200,224);shape(c,[(113,118),(127,118),(127,160),(113,160)],'#d9a53c',4)
shape(c,[(116,124),(106,70),(102,36),(122,12),(152,4),(180,16),(193,44),(186,72),(162,88),(140,100),(126,124)],'#b8332b',7);e=arc(160,46,20,31,0,360,40);e=[(160+(x-160)*.9+(y-46)*.4,46+(y-46)*.9-(x-160)*.4) for x,y in e];shape(c,e,'#2a0d12',5);c.line([(112,66),(112,40),(126,20)],5,'#ea7560',wob=.5,tap=.2)
d=arc(80,156,60,15,0,360,50);shape(c,d,'#1c1a22',5);shape(c,arc(80,156,16,5,0,360,20),'#c83c32',3);c.line([(124,148),(96,155)],6,'#d9a53c',wob=.3)
shape(c,[(10,166),(154,164),(155,210),(11,212)],BW1,7);c.line([(18,175),(146,173)],4,BLO,wob=.5);woodlines(c,16,178,150,206,BGR,6,2,220);c.line([(24,213),(24,221)],7,INK,wob=.2);c.line([(140,212),(140,220)],7,INK,wob=.2);shape(c,arc(138,190,7,7,0,360,14),'#d9a53c',3);icon('gramophone')
# 主頁事務所家具（2026-12-19）：櫃背板、木柱、抽屜、窗外夜街、圖釘
R=np.random.default_rng(77)
W,H=780,520;c=C(W,H,'#12162a')
for k,x in enumerate(range(0,W+1,130)):
    c.poly([(x,0),(x+130,0),(x+130,H),(x,H)],['#141930','#11152a','#161b33'][k%3]);c.line([(x,0),(x,H)],3.5,INK,wob=1.4)
for _ in range(34):
    x=R.uniform(8,W-8);y=R.uniform(0,H-120);c.line([(x,y),(x+R.uniform(-2,2),y+R.uniform(30,110))],2,INK,190,tap=.45)
save(grain(c.out().convert('RGB'),2.4),'home_back',80)
c=C(44,900,BW1);c.poly([(31,0),(44,0),(44,900),(31,900)],BW2);c.line([(11,0),(11,900)],4,BLO,200,wob=.8);woodlines(c,4,0,32,900,BGR,22,2.2,210)
c.line([(31,0),(31,900)],3,INK,wob=.8);c.line([(3,0),(3,900)],6,INK,wob=.8);c.line([(41,0),(41,900)],6,INK,wob=.8);save(grain(c.out().convert('RGB'),2.5),'home_post',86)
c=C(400,108);p=[(6,8),(394,6),(395,101),(5,102)];c.poly(p,BW1);c.poly([(6,88),(395,87),(395,101),(5,102)],BW2);woodlines(c,14,16,388,86,'#6b4423',13,2.2,210);c.line([(14,16),(386,15)],4,BLO,210,wob=.6);c.line(p+[p[0]],7,INK,wob=.9)
for x in(26,374): shape(c,arc(x,52,6,6,0,360,14),'#3c2a22',3)
save(grain(c.out(),2.5),'home_drawer',90)
W,H=560,280;c=C(W,H,'#1d2550');c.poly([(0,0),(W,0),(W,96),(0,90)],'#171d42')
for _ in range(16): x,y=R.uniform(10,W-10),R.uniform(10,120);c.poly(arc(x,y,2,2,0,360,10),'#cfd5ee')
c.poly(arc(262,78,36,36,0,360,40),'#fbeecb');c.poly(arc(262,78,36,36,-60,120,40),'#efd9a6')
def house(x,y,w,col,win):
    c.poly([(x,y),(x+w,y),(x+w,H),(x,H)],col);r=[(x-16,y+4),(x+w*.2,y-26),(x+w*.8,y-26),(x+w+16,y+4)];c.poly(r,'#0f1330');c.line(r+[r[0]],4.5,INK,wob=.7);c.line([(x,y+4),(x,H)],4,INK,wob=.7);c.line([(x+w,y+4),(x+w,H)],4,INK,wob=.7)
    for a,b in win: shape(c,[(x+a,y+b),(x+a+28,y+b),(x+a+28,y+b+32),(x+a,y+b+32)],'#ffd27a',3.5,.5);c.line([(x+a+14,y+b),(x+a+14,y+b+32)],2.5,INK,wob=.3)
house(-30,170,150,'#252d5c',[(56,30)]);house(150,196,130,'#2b3366',[(22,26),(78,26)]);house(420,160,170,'#252d5c',[(30,34),(86,34)])
shape(c,[(318,168),(326,168),(328,H),(316,H)],'#0f1330',3);c.line([(300,182),(344,182)],6,INK,wob=.4);c.line([(0,150),(322,178),(W,132)],2.6,INK,wob=.8)
save(grain(c.out().convert('RGB'),2.4),'home_street',84)
c=C(56,56);c.poly([(28,34),(34,32),(40,51),(37,52)],INK);shape(c,arc(26,24,17,16,0,360,30),'#c83c32',5,.4);c.poly(arc(20,18,5,4,0,360,16),'#f0a090');save(c.out(),'home_pin',92)
# 墨丸的痕跡（2026-12-19）：盤邊伸出的貓掌、墨水爪印、紙角齒痕、貓毛、唱片抓痕
R=np.random.default_rng(91);FUR='#504c49'
def smooth(p,n=10):
    p=np.array(p,float);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);t=np.linspace(0,1,n,endpoint=False)[:,None];o=[]
    for a,b,d,e in zip(q,q[1:],q[2:],q[3:]): o.append(.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t**3))
    return [tuple(v) for v in np.vstack(o+[p[-1:]])]
c=C(120,320);arm=smooth([(34,330),(34,220),(32,130),(26,100),(12,76),(10,50),(20,32),(34,30),(42,18),(60,12),(78,18),(86,30),(100,32),(110,50),(108,76),(94,100),(88,130),(88,220),(90,330)])
c.poly(arm,FUR);c.line(arm,7,INK,wob=.7)
for t in([(36,32),(41,44),(42,60)],[(60,14),(61,32),(60,50)],[(84,32),(79,44),(78,60)]): c.line(smooth(t),5,INK,wob=.3,tap=.3)
save(grain(c.out(),2.5),'egg_paw',90)
c=C(72,68);c.poly(arc(36,46,17,14,0,360,30),INK)
for x,y,a,b in((13,28,7,9),(27,14,7,9.5),(45,14,7,9.5),(59,28,7,9)): c.poly(arc(x,y,a,b,0,360,20),INK)
for _ in range(7): x,y=R.uniform(4,68),R.uniform(48,66);c.poly(arc(x,y,1.6,1.6,0,360,8),INK)
save(c.out(),'egg_print',90)
c=C(120,90);b=[(0,0)]
for cx,cy,r,s,e in((18,14,22,200,20),(52,32,21,195,15),(86,56,22,190,10)): b+=arc(cx,cy,r,r,s,e,18)
b=[(x,y) for x,y in b if 0<=x<=120];c.poly(b+[(120,90),(0,90)],'#151831');c.line(b[1:],6,'#151831',wob=.6);save(c.out(),'egg_bite',92)
c=C(90,56)
for x,y,l,k in((8,40,46,-22),(30,48,50,-12),(18,16,40,16),(52,30,34,-18),(44,10,30,14)): c.line([(x,y),(x+l*.5,y+k*.8),(x+l,y+k*.4)],2.6,'#2b2725',235,wob=.6,tap=.45)
save(c.out(),'egg_fur',92)
c=C(80,80)
for k in range(3): c.line([(14+k*17,10+k*3),(22+k*17,40),(20+k*17,70-k*4)],4,'#f1ead8',235,wob=.8,tap=.4)
save(c.out(),'egg_scratch',92)

# 墨丸專用對話框：圓潤手繪泡泡（九宮格）、貓耳、指向牠的尖角
FUR='#4b4846';PAP='#fbf2da'
c=C(180,160);b=smooth([(44,9),(90,6),(138,10),(164,22),(173,44),(173,80),(173,116),(164,141),(134,152),(90,154),(44,151),(16,140),(7,116),(7,80),(7,44),(16,21),(44,9)]);shape(c,b,PAP,7.5,.5);save(c.out(),'cat_bubble',94)
c=C(150,50)
for x,f in((0,1),(150,-1)):
    e=lambda p:[(x+f*a,q) for a,q in p]
    o=smooth(e([(6,52),(10,24),(20,5),(38,20),(58,52)]));c.poly(o,FUR);c.poly(smooth(e([(19,52),(20,32),(24,22),(33,33),(42,52)])),'#e9c9b4');c.line(o,7,INK,wob=.5)
save(c.out(),'cat_ears',94)
c=C(60,48);o=smooth([(6,0),(14,14),(12,30),(5,44),(26,36),(44,20),(54,0)]);c.poly(o+[(54,-4),(6,-4)],PAP);c.line(o,7.5,INK,wob=.4);save(c.out(),'cat_bubble_tip',94)

# 墨丸出門金鈴與巡街三地點圖示（2026-12-22）：一律接在最後面，不動前面亂數
R=np.random.default_rng(107)
# 金鈴 192×216：紅繩掛環、金鈴本體、高光弧、鈴口與裂縫
c=C(192,216)
c.line(smooth([(68,48),(68,22),(96,12),(124,22),(124,48)]),14,'#c83c32',wob=.5)
c.line(smooth([(68,48),(68,22),(96,12),(124,22),(124,48)]),4.5,INK,wob=.4)
body=arc(96,116,66,64,0,360,48)
c.poly(body,'#e6b94c')
c.poly(arc(96,132,64,46,10,170,24),'#c9942a')
c.line(smooth([(52,92),(74,72),(108,68)]),10,'#fff4cc',235,wob=.4,tap=.3)
c.line([(32,120),(96,130),(160,120)],5,INK,wob=.5)
c.poly(arc(96,136,14,14,0,360,20),INK)
c.line([(96,148),(96,178)],8,INK,wob=.3)
c.line(body+[body[1]],7,INK,wob=.7)
save(grain(c.out(),2.5),'bell',92)
# 屋簷 192×152
c=C(192,152)
c.poly([(36,72),(96,30),(156,72),(152,132),(40,132)],'#684326')
c.poly([(68,84),(124,84),(124,130),(68,130)],'#e8b95a')
c.line([(96,84),(96,130)],4,INK,wob=.3)
c.line([(68,84),(124,84),(124,130),(68,130),(68,84)],5,INK,wob=.4)
roof=smooth([(14,80),(52,50),(96,20),(140,50),(178,80),(166,92),(96,42),(26,92)])
c.poly(roof,'#3b3f56')
c.line(roof+[roof[0]],7,INK,wob=.6)
c.line([(38,78),(38,132),(154,132),(154,78)],6.5,INK,wob=.5)
save(grain(c.out(),2.5),'spot_eave',92)
# 魚街 192×152
c=C(192,152)
tail=[(126,76),(174,38),(170,114)]
c.poly(tail,'#6d96ad');c.line(tail+[tail[0]],6.5,INK,wob=.5)
fish=smooth([(18,76),(50,42),(102,36),(136,76),(102,116),(50,110)])
c.poly(fish,'#7ea8bf')
c.poly(smooth([(22,76),(54,48),(104,44),(88,68),(36,76)]),'#a8cade')
c.line(smooth([(68,52),(60,76),(68,100)]),5.5,INK,wob=.4)
c.poly(arc(46,66,7,7,0,360,16),INK)
c.poly(arc(43.8,63.8,2.2,2.2,0,360,10),'#fff4cc')
c.line(fish+[fish[0]],7,INK,wob=.6)
save(grain(c.out(),2.5),'spot_fish',92)
# 神社（鳥居）192×152
c=C(192,152)
for x in(50,126):
    p=[(x,36),(x+16,36),(x+18,136),(x-2,136)]
    c.poly(p,'#c83c32');c.line(p+[p[0]],6,INK,wob=.5)
nuki=[(28,62),(164,62),(164,76),(28,76)]
c.poly(nuki,'#c83c32');c.line(nuki+[nuki[0]],6,INK,wob=.5)
c.poly([(86,38),(106,38),(106,66),(86,66)],'#17100d')
kasagi=smooth([(14,26),(64,34),(128,34),(178,26),(176,44),(96,50),(16,44)])
c.poly(kasagi,'#c83c32')
c.line([(14,26),(96,34),(178,26)],8,'#251d1a',wob=.4)
c.line(kasagi+[kasagi[0]],6.5,INK,wob=.5)
save(grain(c.out(),2.5),'spot_shrine',92)

# 墨丸巡街見聞小插畫 320×136（2026-12-22）：屋簷、魚街、神社
R=np.random.default_rng(119)
def cat_sil(c,cx,cy,s=1.0,flip=1):
    P=lambda pts:[(cx+flip*x*s,cy+y*s) for x,y in pts]
    c.line(smooth(P([(12,18),(28,12),(36,-4),(30,-16)])),6.5*s,INK,wob=.4)
    c.line(smooth(P([(10,16),(24,2),(28,-14),(20,-24)])),5.5*s,INK,wob=.4)
    body=smooth(P([(-16,22),(-18,4),(-10,-8),(10,-8),(18,4),(16,22)]))
    c.poly(body,'#201e22');c.line(body+[body[0]],4*s,INK,wob=.4)
    head=smooth(P([(-15,-6),(-16,-24),(-7,-18),(0,-20),(7,-18),(16,-24),(15,-6),(0,-1)]))
    c.poly(head,'#201e22');c.line(head+[head[0]],4*s,INK,wob=.4)
    for ex,ey in((-6,-11),(5,-11)): c.poly(arc(cx+flip*ex*s,cy+ey*s,2.6*s,1.8*s,0,360,12),'#f0c654')

# 1. 屋簷（patrol_eave）
W,H=320,136;c=C(W,H,'#1a2244')
c.poly([(0,0),(W,0),(W,56),(0,52)],'#141a38')
for _ in range(14): x,y=R.uniform(8,W-8),R.uniform(6,62);c.poly(arc(x,y,1.6,1.6,0,360,8),'#d8dff5')
c.poly(arc(256,38,22,22,0,360,32),'#fbeecb');c.poly(arc(256,38,22,22,-50,120,24),'#edd7a2')
c.line(arc(256,38,22,22,0,362,32),3.5,INK,wob=.5)
# 遠處屋脊
c.poly([(0,84),(76,66),(148,86),(148,H),(0,H)],'#11162c')
# 前景瓦片屋簷
eave=[(0,104),(118,80),(242,88),(320,102),(320,H),(0,H)]
c.poly(eave,'#363b54');c.line([(0,104),(118,80),(242,88),(320,102)],6,INK,wob=.8)
for x in range(18,310,34): c.line([(x,90+(x-140)**2*0.0004),(x-10,134)],3,INK,180,wob=.5)
# 暖光小閣樓窗
shape(c,[(38,94),(74,90),(75,126),(39,128)],'#f2c265',4,.5)
c.line([(56,92),(57,127)],3,INK,wob=.3);c.line([(39,110),(74,108)],3,INK,wob=.3)
cat_sil(c,184,74,1.05,1)
save(grain(c.out().convert('RGB'),2.5),'patrol_eave',88)

# 2. 魚街（patrol_fish）
c=C(W,H,'#1a203c')
for k,x in enumerate(range(0,W+1,64)):
    c.poly([(x,0),(x+64,0),(x+64,98),(x,98)],['#242a48','#1f2542','#282f50'][k%3]);c.line([(x,0),(x,98)],3,INK,170,wob=.7)
# 街道地面
c.poly([(0,96),(W,96),(W,H),(0,H)],'#3a3742');c.line([(0,96),(W,96)],5,INK,wob=.7)
# 魚攤木棚與暖色燈籠
shape(c,[(14,22),(144,18),(146,40),(12,42)],'#5b3b24',5,.6)
c.line([(28,40),(28,98)],5,INK,wob=.5);c.line([(132,38),(132,98)],5,INK,wob=.5)
lan=arc(78,60,15,19,0,360,28);c.poly(lan,'#e8783e');c.poly(arc(78,60,9,17,0,360,22),'#ffd884');c.line(lan+[lan[1]],4.5,INK,wob=.5)
c.line([(78,39),(78,42)],4,INK,wob=.2)
# 紙箱與墨丸探頭
cat_sil(c,224,90,0.95,-1)
shape(c,[(188,88),(262,86),(264,126),(186,128)],'#b98a56',5,.6)
c.line([(188,88),(174,78),(248,76),(262,86)],4.5,INK,wob=.5)
c.line([(204,104),(248,103)],3,'#6b4423',210,wob=.4)
save(grain(c.out().convert('RGB'),2.5),'patrol_fish',88)

# 3. 神社（patrol_shrine）
c=C(W,H,'#182040')
c.poly([(0,0),(W,0),(W,58),(0,54)],'#121833')
c.poly(arc(62,36,20,20,0,360,30),'#fbeecb');c.line(arc(62,36,20,20,0,362,30),3.5,INK,wob=.5)
# 石階
for k,y in enumerate((92,106,120)):
    c.poly([(0,y),(W,y),(W,y+16),(0,y+16)],['#5a5b66','#4c4d57','#3f4049'][k]);c.line([(0,y),(W,y)],4,INK,wob=.7)
# 鳥居
for x in(124,204): shape(c,[(x,26),(x+13,26),(x+15,96),(x-1,96)],'#c83c32',4.5,.5)
shape(c,[(102,44),(238,44),(238,54),(102,54)],'#c83c32',4.5,.5)
c.poly([(162,28),(178,28),(178,48),(162,48)],INK)
kas=smooth([(88,18),(140,24),(200,24),(252,18),(250,32),(170,36),(90,32)])
c.poly(kas,'#c83c32');c.line([(88,18),(170,24),(252,18)],5.5,'#251d1a',wob=.4);c.line(kas+[kas[0]],5,INK,wob=.5)
# 石燈籠＋小飛蛾
shape(c,[(266,64),(292,64),(290,94),(268,94)],'#7b7a78',4,.5)
shape(c,[(271,68),(287,68),(286,84),(272,84)],'#ffd884',3,.3)
shape(c,[(258,64),(279,50),(300,64)],'#666564',4,.5)
for mx,my in((252,68),(256,56),(298,74)): c.poly(arc(mx,my,2.2,1.6,0,360,8),'#fff4cc')
cat_sil(c,158,92,0.92,1)
save(grain(c.out().convert('RGB'),2.5),'patrol_shrine',88)

# 墨丸泡泡的接合件（2026-12-22）：尖角的紙往泡泡裡多伸一截，蓋掉泡泡外框那條黑線，才會連成一體
R=np.random.default_rng(122);INK='#17100d'  # 跟 cat_bubble 外框同一個墨色
# 朝下的尖角 72×72：y=0~20 埋進泡泡、描邊從 y=15 開始跟外框接上
c=C(72,72);o=smooth([(12,15),(18,26),(17,42),(8,64),(32,54),(50,36),(58,15)]);c.poly([(12,0),(58,0),(58,15)]+o[::-1]+[(12,15)],PAP);c.line(o,8.5,INK,wob=.3);save(c.out(),'cat_tail_down',94)
# 朝左的尖角 72×64：x=52~72 埋進泡泡
c=C(72,64);o=smooth([(55,13),(44,16),(30,16),(8,10),(18,32),(36,46),(55,51)]);c.poly([(72,13),(55,13)]+o+[(55,51),(72,51)],PAP);c.line(o,8.5,INK,wob=.3);save(c.out(),'cat_tail_side',94)
# 貓耳 150×58：底部描一條跟外框一樣黑的線，坐進泡泡上緣
c=C(150,58)
for x,f in((0,1),(150,-1)):
    e=lambda p:[(x+f*a,q) for a,q in p]
    o=smooth(e([(5,50),(10,24),(20,5),(38,20),(60,50)]));c.poly(o,FUR);c.poly(smooth(e([(19,50),(20,32),(24,22),(33,33),(43,50)])),'#e9c9b4');c.line(o,7,INK,wob=.5);c.line(e([(6,50),(57,50)]),7,INK,wob=.3)
save(c.out(),'cat_ears',94)

# 墨丸擺設（2026-12-23）：暖桌、涼枕、木魚、逗貓棒，跟留聲機同一套粗黑線平塗；底邊畫平，才坐得住層板
R=np.random.default_rng(123);INK='#07080f'
def cel(c,x,y,rx,ry,f,w=6): shape(c,arc(x,y,rx,ry,0,360,40),f,w,.4)
# 暖桌 276×192
c=C(276,192);q=smooth([(56,84),(38,118),(12,164),(14,184),(50,180),(94,186),(138,181),(182,186),(226,180),(262,184),(264,164),(238,118),(220,84)])
c.poly(q,'#b8392c');c.poly([(196,84),(220,84),(238,118),(262,164),(262,184),(222,182)],'#8f2a22')
for y,xs in((108,(72,116,160,204)),(136,(52,95,138,181,224))):
    for x in xs: c.poly([(x,y-9),(x+9,y),(x,y+9),(x-9,y)],'#efc9a0')
hem=smooth([(16,156),(60,160),(138,157),(216,160),(260,156)]);low=smooth([(14,184),(50,180),(94,186),(138,181),(182,186),(226,180),(262,184)])
c.poly(hem+low[::-1],'#f3e4bf');c.line(hem,5,INK,wob=.5)
for x,k in((96,-7),(180,7)): c.line([(x,100),(x+k,150)],3.5,INK,wob=.6,tap=.4)
c.line(q+[q[0]],7,INK,wob=.7)
top=[(44,62),(232,62),(256,80),(20,80)];c.poly(top,'#a06a3e');shape(c,[(20,80),(256,80),(254,95),(22,95)],'#7a5236',6.5,.5);c.line(top+[top[0]],6.5,INK,wob=.6);c.line([(70,71),(130,71)],3,INK,170,wob=.4,tap=.4)
cel(c,186,50,20,17,'#e8872e');c.poly([(186,34),(198,22),(206,28),(194,37)],'#527360');c.line([(186,34),(198,22),(206,28),(194,37),(186,34)],4,INK,wob=.3)
shape(c,[(86,36),(122,36),(118,68),(90,68)],'#7fa08a',6,.4);c.line([(90,46),(118,46)],3,INK,wob=.3)
save(grain(c.out(),2.5),'furn_kotatsu',92)
# 百鬼錄涼枕 210×144：攤開在河童那頁
c=C(210,144);shape(c,[(18,40),(192,40),(206,132),(4,132)],'#27447a',7,.6)
pg=smooth([(24,30),(62,20),(105,36),(148,20),(186,30)]);bt=smooth([(196,120),(150,108),(105,124),(60,108),(14,120)])
c.poly(pg+bt,'#f3e4bf');c.poly([(105,36),(122,29),(126,116),(105,124)],'#d9c79c')
for y in(126,): c.line([(14,y),(196,y)],3,'#f3e4bf',wob=.4)
c.line(pg+bt+[pg[0]],6.5,INK,wob=.6);c.line([(105,36),(105,124)],5,INK,wob=.5)
for k in range(3): x=84-k*19;c.line([(x,44-k*3),(x-3,96-k*2+k*k)],4.5,INK,wob=.6,tap=.25)
kp=arc(156,74,23,22,0,360,36);shape(c,kp,'#5f9474',5,.4);shape(c,arc(156,54,17,6,0,360,24),'#9fd3d6',4,.3)
for x in(147,165): c.poly(arc(x,72,3.2,4,0,360,12),INK)
shape(c,[(147,82),(165,82),(156,91)],'#e0a552',3.5,.3)
save(grain(c.out(),2.5),'furn_kappa',92)
# 木魚貓抓板 198×156：圓肚開口、墊著座布團，肚子上三道爪痕
c=C(198,156);cu=smooth([(14,128),(30,116),(92,112),(156,116),(172,128),(168,146),(92,150),(18,146),(14,128)]);shape(c,cu,'#6b4a6e',7,.5);c.line([(30,133),(156,133)],3.5,INK,wob=.6,tap=.3)
b=smooth([(18,84),(26,46),(62,16),(108,14),(146,40),(160,78),(148,112),(100,122),(44,118),(18,84)]);c.poly(b,'#a8713f');c.poly(smooth([(20,92),(60,104),(110,104),(157,80),(148,112),(100,122),(44,118),(20,92)]),'#7a4c2a')
c.line(b,7,INK,wob=.6)
c.poly(smooth([(18,80),(44,76),(74,84),(90,92),(70,96),(42,92),(19,92)]),INK);c.poly(arc(92,91,8,8,0,360,20),INK)
cel(c,58,50,11,11,'#f3e4bf',5);c.poly(arc(59,51,4.5,4.5,0,360,14),INK)
for k in range(3): x=104+k*15;c.line([(x+7,36+k*5),(x-3,74+k*4)],5,'#f0cf98',wob=.5,tap=.35)
c.line([(188,146),(166,62)],13,INK,wob=.3,var=.05);c.line([(187,143),(167,66)],6,'#c98a2c',wob=.2,var=.05);cel(c,165,56,14,14,'#c83c32',6)
save(grain(c.out(),2.5),'furn_mokugyo',92)
# 紙垂逗貓棒 186×252
c=C(186,252);rod=smooth([(38,196),(54,150),(84,98),(126,46),(146,28)])
c.line(rod,17,INK,wob=.4,var=.05);c.line(rod,8.5,'#c98a2c',wob=.2,var=.05)
for i in(11,20,30): x,y=rod[i];c.line([(x-6,y-5),(x+6,y+4)],4,INK,wob=.2)
tz=smooth([(28,196),(54,204),(58,226),(48,246),(30,240),(8,242),(12,216),(28,196)]);shape(c,tz,'#d8433a',6,.3)
for p in([(32,218),(27,238)],[(43,219),(42,240)]): c.line(p,2.6,INK,wob=.2,tap=.3)
c.line([(26,193),(52,203)],8,'#e0a552',wob=.2,var=.05);c.line([(142,30),(140,58)],5,INK,wob=.3)
for q in([(122,56),(152,62),(146,102),(116,96)],[(134,98),(166,104),(160,146),(128,140)],[(116,136),(148,142),(142,184),(110,178)],[(130,180),(162,186),(156,230),(124,224)]): shape(c,q,'#faf1d8',6,.4)
c.line([(134,46),(152,32)],11,'#c83c32',wob=.2,var=.05)
save(grain(c.out(),2.5),'furn_teaser',92)
