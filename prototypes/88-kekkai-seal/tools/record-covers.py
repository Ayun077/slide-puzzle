# 唱片封套（事務所「佈置→留聲機」）：python tools/record-covers.py <輸出檔.webp>
# 用遊戲自己的場景圖與妖怪立繪裁成 4×3 張方形封套；順序同 game.js 的 RECORD_STYLES
import os,sys
from PIL import Image,ImageDraw,ImageEnhance
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
S=180
# (來源, 底色或 None, 取景中心 x, y, 邊長佔寬度比例)
C=[('bg/office.jpg',None,.5,.36,.9),('bg/train.jpg',None,.5,.3,.9),('bg/shrine.jpg',None,.5,.34,.9),('bg/inari.jpg',None,.5,.34,.9),
('biwabokuboku.png','#4a3f78',0,0,0),('bg/mansion.jpg',None,.5,.34,.9),('bg/forest.jpg',None,.5,.34,.9),('bg/harbor.jpg',None,.5,.34,.9),
('bg/temple.jpg',None,.5,.34,.9),('bg/valley.jpg',None,.5,.34,.9),('bg/mountain.jpg',None,.5,.34,.9),('tamamo.png','#a52a22',0,0,0)]
out=Image.new('RGB',(S*4,S*3))
for i,(f,bg,cx,cy,k) in enumerate(C):
    im=Image.open(os.path.join(A,f))
    if bg:
        im=im.convert('RGBA');im=im.crop(im.getbbox());t=Image.new('RGBA',(S,S),bg);d=ImageDraw.Draw(t);d.ellipse((24,16,156,148),fill='#f1dcab')
        im.thumbnail((S-24,S-20),Image.LANCZOS);t.alpha_composite(im,((S-im.width)//2,S-im.height-6));t=t.convert('RGB')
    else:
        im=im.convert('RGB');w,h=im.size;r=min(w*k,h)/2;x=min(max(w*cx,r),w-r);y=min(max(h*cy,r),h-r)
        t=im.crop((int(x-r),int(y-r),int(x+r),int(y+r))).resize((S,S),Image.LANCZOS);t=ImageEnhance.Brightness(t).enhance(1.35)
    out.paste(t,(i%4*S,i//4*S))
out.save(sys.argv[1],quality=82)
