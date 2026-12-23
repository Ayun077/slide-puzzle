const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),out=x=>1-(1-x)**3,io=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,back=x=>1+2.7*(x-1)**3+1.7*(x-1)**2,lerp=(a,b,x)=>a+(b-a)*x;
const rnd=(i,k=1)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const shake=(t,at,amp,d=.35)=>{const k=t<at?0:Math.exp(-(t-at)/d*4)*amp;return[Math.sin((t-at)*97+1)*k,Math.cos((t-at)*83)*k]};
const imgs={};const load=u=>imgs[u]||(imgs[u]=new Promise((r,j)=>{const i=new Image();i.onload=()=>i.decode().then(()=>r(i),()=>r(i));i.onerror=()=>j(Error('缺圖 '+u));i.src=u}));
const setImg=async(el,u)=>{if(el.dataset.u===u)return;el.dataset.u=u;el.src=u;await el.decode()};
const frame=(d,t,fps,n)=>`/cap/${d}/${String(cl(Math.floor(t*fps+1e-6),0,n-1)).padStart(4,'0')}.jpg`;
