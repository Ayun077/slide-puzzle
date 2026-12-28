// 用遊戲自己的音效引擎離線算出一條 30 秒音效軌：node tools/trailer/sfx.js <暫存資料夾>
const { open } = require('./rig'); const fs = require('fs'); const CAP = process.argv[2], B = 60 / 128, BAR = B * 4, G = BAR * 5;
const taps = JSON.parse(fs.readFileSync(CAP + '/a.json')).filter((a) => a.k === 'cell').map((a) => a.at + G);
const ev = [];
const e = (t, k, g = 1) => ev.push([t, k, g]);
[2, 3, 4].forEach((i) => { e(B * i, 'snap', .9); e(B * i, 'Seal', 1.4); });
e(BAR, 'boom', 1); e(BAR, 'snap', 1.2); e(2.1, 'whoosh', 1.2); e(2.6, 'boom', 1); e(2.6, 'snap', 1); e(BAR * 2, 'boom', .7); e(BAR * 2 + B * 2, 'Stamp', 1.8);
e(BAR * 3 + .2, 'Mew', 2.2); e(BAR * 3 + B * 2, 'Stamp', 1.8); e(BAR * 3 + B * 2, 'Mew', 1.6);
[0, 1, 2, 3].forEach((i) => e(BAR * 4 + i * B / 2, 'Stamp', 1.7)); e(BAR * 4, 'boom', 1); e(BAR * 4 + B * 1.6, 'whoosh', .5);
taps.forEach((t) => e(t, 'Seal', 2.4)); [0, 1, 2].forEach((i) => e(G + 3.5 + i * B / 2, 'Hint', .55)); e(G + 5.62, 'Mew', 1.8);
e(G + 7.5, 'Stamp', 1.6); e(G + 7.5, 'riser', 1); e(BAR * 10, 'boom', 1.2); e(BAR * 10, 'Stamp', 2.2); e(BAR * 10 + .12, 'Victory', 1.4);
[0, 1, 2].forEach((i) => { const t = BAR * 10.5 + i * BAR / 3; e(t, 'Stamp', 1.8); for (let k = 0; k < 8; k++) e(t + .04 + k * .06, 'Seal', 1.1); });
// 天眼通
e(BAR * 11.5, 'Stamp', 1.3); e(BAR * 11.5 + .5, 'Hint', 2);
e(BAR * 12.5, 'Stamp', 1.3); [.139, .556, .972].forEach((a) => e(BAR * 12.5 + a, 'Mew', 2)); e(BAR * 13.5, 'snap', .5); e(BAR * 13.5 + B * 2, 'snap', .5);
e(BAR * 14.5, 'boom', .8); e(BAR * 14.5 + .68, 'Stamp', 1.9); [0, 1, 2].forEach((i) => e(BAR * 15 + .1 + i * B / 2, 'Seal', 2)); e(BAR * 15, 'Stamp', 1.3); e(BAR * 15 + B * 2, 'whoosh', .8);
e(BAR * 16, 'boom', 1); e(BAR * 16, 'Victory', 1); e(BAR * 17, 'Stamp', 2.2); e(BAR * 17 + .45, 'Mew', 2);
(async () => {
  const p = await open({ clock: false, port: 8799 }); await p.go('index.html');
  const b64 = await p.ev(`(async()=>{const SR=48000,ev=${JSON.stringify(ev)},mix=[new Float32Array(SR*34),new Float32Array(SR*34)];const A=window.KekkaiAudio;A.startBgmIfNeeded=()=>{};
  const cache={};const make=async k=>{if(cache[k])return cache[k];const c=new OfflineAudioContext(2,SR*2,SR),g=c.createGain();g.connect(c.destination);
   const noise=(d,f0,f1,q,env)=>{const b=c.createBuffer(1,SR*d,SR),x=b.getChannelData(0);let s=7;for(let i=0;i<x.length;i++){s=s*16807%2147483647;x[i]=s/1073741823.5-1}const n=c.createBufferSource();n.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,0);f.frequency.exponentialRampToValueAtTime(f1,d);const v=c.createGain();env(v.gain);n.connect(f).connect(v).connect(g);n.start()};
   if(k==='boom'){const o=c.createOscillator(),v=c.createGain();o.frequency.setValueAtTime(95,0);o.frequency.exponentialRampToValueAtTime(36,.5);v.gain.setValueAtTime(.75,0);v.gain.exponentialRampToValueAtTime(.001,1.1);o.connect(v).connect(g);o.start();noise(.5,900,120,.6,a=>{a.setValueAtTime(.5,0);a.exponentialRampToValueAtTime(.001,.45)})}
   else if(k==='snap')noise(.16,3600,900,.8,a=>{a.setValueAtTime(.6,0);a.exponentialRampToValueAtTime(.001,.14)});
   else if(k==='whoosh')noise(1.2,250,3200,.9,a=>{a.setValueAtTime(.001,0);a.exponentialRampToValueAtTime(.34,.95);a.linearRampToValueAtTime(0,1.2)});
   else if(k==='riser')noise(1.85,300,5200,2,a=>{a.setValueAtTime(.001,0);a.exponentialRampToValueAtTime(.3,1.75);a.linearRampToValueAtTime(0,1.85)});
   else{A.ctx=c;A.sfxGain=g;A.muted=false;A.ensureContext=()=>c;A['play'+k](k==='Mew'?'head':undefined)}
   return cache[k]=await c.startRendering()};
  for(const[t,k,v]of ev){const b=await make(k),o=Math.round(t*SR);for(let c=0;c<2;c++){const x=b.getChannelData(Math.min(c,b.numberOfChannels-1)),m=mix[c];for(let i=0;i<x.length&&o+i<m.length;i++)m[o+i]+=x[i]*v}}
  const u=new Uint8Array(SR*34*8),f=new Float32Array(u.buffer);for(let i=0;i<SR*34;i++){f[2*i]=mix[0][i];f[2*i+1]=mix[1][i]}
  let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)})()`);
  fs.writeFileSync(CAP + '/sfx.f32', Buffer.from(b64, 'base64')); await p.close(); console.log('音效', ev.length);
})().catch((x) => { console.error(x); process.exit(1); });
