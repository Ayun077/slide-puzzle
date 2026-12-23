import subprocess,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
D='D:/小遊戲/docs/社群/'
def small(a):
    g,f,sec=a;o=f'{D}{g}宣傳影片/{f}';r=int(18.5*8e3/sec-160)
    out=o.replace('.mp4','_20MB以下.mp4');pl=f'pass_{sec}'
    for n in(1,2):
        subprocess.run(['ffmpeg','-y','-v','error','-i',o,'-c:v','libx264','-preset','slow','-b:v',f'{r}k','-pass',str(n),'-passlogfile',pl,'-threads','4',*(['-an','-f','null','-'] if n==1 else ['-c:a','aac','-b:a','160k','-movflags','+faststart',out])],check=True)
    return out,os.path.getsize(out)/1e6
J=[('昭和遊技場','昭和遊技場_宣傳影片_37秒.mp4',36.9),('魔物保險公司','魔物保險公司_宣傳影片_38秒.mp4',38.5),('百鬼注連','百鬼注連_宣傳影片_新版_34秒.mp4',33.73)]
P={'昭和遊技場':['sh_showa/home.png','sh_showa/hit_0.png','sh_showa/draft.png','sh_showa/patron.png','sh_vs/g/0150.jpg','sh_showa/tab_story.png'],
'魔物保險公司':['mon/h0.png','mon/a0.png','mon/c/0060.jpg','mon/e/0040.jpg','mon/i_siege.png','mon/cm_pro_1.png','mon/g_dragon.png'],
'百鬼注連':['k/home/0020.jpg','k/a/0150.jpg','k/a/0320.jpg','k/b100/0020.jpg','k/h/0050.jpg','k/c/0005.jpg','k/d/0029.jpg'],
'方塊露營':['sh_camp/zh_main.png','rec/comboF/f00000300.png','rec/bossF/f00000190.png','rec/signsF/f00000120.png','sh_camp/zh_camp_gear.png','rec/trekF/f00000215.png','rec/fishF/f00000160.png']}
N={'昭和遊技場':['主頁','大當','過波挑牌','常客','紅藍對打','十家老店'],'魔物保險公司':['首頁','普通的箱子','識破詐保','鄰居找上門','勇者攻城','開場漫畫','惡龍結局'],'百鬼注連':['事務所','圈住妖怪','封印','大嶽丸','天眼通','夜巡挑夜符','百鬼圖鑑'],'方塊露營':['主頁','整串滑出','頭目','木匠的木牌','營地','森林探險','釣魚']}
for g in P:
    for i,(f,n) in enumerate(zip(P[g],N[g])):
        im=Image.open(f).convert('RGB');s=im.size
        if s!=(1080,1920):print(f,s);im=im.resize((1080,1920),Image.LANCZOS)
        im.save(f'{D}{g}宣傳影片/截圖/{i+1:02d}_{n}.png')
with ThreadPoolExecutor(2) as e:print(*e.map(small,J),sep='\n')
