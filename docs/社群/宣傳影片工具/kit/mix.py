# 混音＋合成：python mix.py <計畫.py> <影格資料夾> <fps> <輸出.mp4>
# 計畫檔給 DUR、music=[(檔, 曲中起點秒, 片中起點, 片中終點)]、clips=[(.f32, 素材起點, 片中起點, 長度, 音量)]、hits=[(秒, 種類, 音量)]
import sys,subprocess,re,json,numpy as np
SR=48000;G={};exec(open(sys.argv[1],encoding='utf8').read(),G);D=G['DUR'];n=int(D*SR)+1
dec=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
def add(m,x,at):
    i=int(round(at*SR));x=x[max(0,-i):];i=max(i,0);x=x[:max(0,len(m)-i)];m[i:i+len(x)]+=x
def ramp(x,a=.01,b=.02):
    x=x.copy();p=int(a*SR);q=int(b*SR);x[:p]*=np.linspace(0,1,p)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];return x
mus=np.zeros((n,2));fx=np.zeros((n,2))
for f,s,a,b in G['music']:
    x=dec(f)[int(s*SR):int((s+b-a)*SR)];x=x*(.16/np.sqrt((x**2).mean()));add(mus,ramp(x,.008,.05 if b<D-.1 else 1.2),a)
for f,s,a,l,v in G.get('clips',[]):
    x=np.fromfile(f,np.float32).reshape(-1,2)[int(s*SR):int((s+l)*SR)];add(fx,ramp(x*v,.01,.06),a)
R=np.random.default_rng(7);T=lambda d:np.arange(int(d*SR))/SR
def band(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F[(f<lo)|(f>hi)]=0;return np.fft.irfft(F,len(x))
def mk(k):
    if k=='boom':t=T(1.1);f=36+60*np.exp(-t*9);y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*5)*.8+band(R.normal(size=len(t)),80,900)*np.exp(-t*14)*.5
    elif k=='stamp':t=T(.35);y=np.sin(2*np.pi*(70+90*np.exp(-t*40))*t)*np.exp(-t*16)*.8+band(R.normal(size=len(t)),300,3200)*np.exp(-t*45)*.9
    elif k=='pop':t=T(.16);y=np.sin(2*np.pi*(320+900*t/.16*.5)*t)*np.exp(-t*26)*.5
    elif k=='tick':t=T(.06);y=band(R.normal(size=len(t)),1800,6000)*np.exp(-t*90)*.6
    elif k=='paper':t=T(.28);y=band(R.normal(size=len(t)),900,5200)*np.sin(np.pi*t/.28)**1.5*.35
    elif k=='whoosh':t=T(.55);y=band(R.normal(size=len(t)),300,2600)*np.sin(np.pi*(t/.55)**1.8)**2*.5
    elif k=='riser':t=T(1.3);y=band(R.normal(size=len(t)),500,6000)*(t/1.3)**2.5*.32
    elif k=='bell':t=T(1.4);y=sum(a*np.sin(2*np.pi*1180*r*t)*np.exp(-t*d) for r,a,d in[(1,.3,3),(2.76,.16,6),(5.4,.08,10)])
    y=y.astype(float);y[-200:]*=np.linspace(1,0,200);return np.stack([y,y],1)
C={}
for t,k,v in G['hits']:C.setdefault(k,mk(k));add(fx,C[k]*v*.5,t)
e=np.sqrt(np.convolve((fx**2).mean(1),np.ones(2400)/2400,'same'));mus*=(1/(1+G.get('duck',2.2)*e))[:,None]
y=(mus+fx).astype(np.float32);o=sys.argv[4];w=o+'.f32';y.tofile(w);I=['-f','f32le','-ar','48000','-ac','2','-i',w];L='loudnorm=I=-14:TP=-1.5:LRA=11'
r=subprocess.run(['ffmpeg','-hide_banner','-nostats',*I,'-af',L+':print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):r.rindex('}')+1]);print('原始響度',j['input_i'])
af=f"[0:a]{L}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']},aresample=48000[a];[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]"
subprocess.run(['ffmpeg','-y','-v','error',*I,'-framerate',sys.argv[3],'-i',sys.argv[2]+'/%04d.jpg','-filter_complex',af,'-map','[v]','-map','[a]','-t',str(D),'-c:v','libx264','-preset','slow','-crf','17','-maxrate','16M','-bufsize','32M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',o],check=True)

