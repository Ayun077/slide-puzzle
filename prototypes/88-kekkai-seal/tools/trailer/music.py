# 配樂軌：整片用大妖曲，「一卷一曲」那一小節真的換成雨夜神社、百獸神異兩張唱片。python music.py <暫存>
import sys,subprocess,numpy as np,os
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/');SR=48000;B=60/128;BAR=4*B
def load(n): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',A+n,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
boss=load('bgm_boss.m4a');n=int(SR*34);m=boss[int(.45*SR):int(.45*SR)+n].copy()
# 天眼通那一小節：把前一小節再走一次，後面的重拍才不會跑掉
c=int(BAR*11.5*SR);d=int(BAR*SR);f=int(.015*SR);w=np.linspace(0,1,f)[:,None];r=m[c-d:].copy();r[:f]=r[:f]*w+m[c:c+f]*(1-w);m=np.concatenate([m[:c],r])[:n]
ref=np.sqrt((m[int(19.7*SR):int(21.5*SR)]**2).mean())
g=np.ones(n);a,b=int(BAR*13.5*SR),int(BAR*14.5*SR);f=int(.02*SR);g[a:b]=0;g[a-f:a]=np.linspace(1,0,f);g[b-f//4:b]=np.linspace(0,1,f//4);m*=g[:,None]
for k,name in enumerate(['bgm_ch2.m4a','bgm_vol9.m4a']):
    x=load(name);mono=x.mean(1);L=int(BAR/2*SR);h=480
    e=np.array([(mono[i:i+h]**2).mean() for i in range(0,len(mono)-h,h)]);le=np.log(e+1e-6);on=le[6:]-le[:-6];w=L//h
    best=max(range(400,min(len(on)-w,9000)),key=lambda i:on[i]+.6*np.log(e[i+6:i+6+w].mean()+1e-6));s=best*h;c=x[s:s+L].copy();print(name,round(s/SR,2))
    c*=ref*1.0/np.sqrt((c**2).mean());d=int(.03*SR);c[:d//4]*=np.linspace(0,1,d//4)[:,None];c[-d:]*=np.linspace(1,0,d)[:,None];p=a+k*L;m[p:p+L]+=c
m=np.clip(m,-1,1).astype(np.float32);m.tofile(sys.argv[1]+'/music.f32')
