// 只換一個零件差多少：前兩個最熱的孔裝小判，第三個換不同零件，每 10 顆重開一局，跑 65 秒
// 用法：node sim/part-swap.bench.mjs <關id> <星數> ['gold,gold,basic|gold,gold,dohyo|…']
import { readFileSync } from 'node:fs'; import { loadShowaHeadless } from './headless.mjs';
const R=new URL('../',import.meta.url);const G=readFileSync(new URL('game.js',R),'utf8');const id=+process.argv[2],N=999,star=+(process.argv[3]||1);
const api=loadShowaHeadless(G,readFileSync(new URL('index.html',R),'utf8'),{save:{tutorialDone:true,playerName:'t',gems:9e6,clearedStages:[...Array(29).keys()],unlockedMarbles:['brass'],equippedMarble:'brass'}});
const FX=['particles','popups','rings','coins','pillars'];const begin=()=>{api.startStage(id,'campaign');const r=api.run;r.stage={...r.stage,bills:r.stage.bills.map(()=>1e12)};r.mutator=null;r.eventsSeen=99;r.boardEv=null;return r};
let mid=0,hitB=0,hitMid=0;const shoot=(r,h)=>{r.dropsLeft=50;r.boardEv=null;api.launchFromPlunger(.25+Math.random()*.75);const b=r.balls[0];for(let t=0;r.balls.length&&t<1800;t++){r.boardEv=null;api.stepPhysics(1/60);for(const q of FX)r[q].length=0}r.balls.length=0;if(h)for(const p in b.pegHits)h[p]=(h[p]||0)+b.pegHits[p];const c=Math.abs(b.x-279)<51;if(c)mid++;if(b.dohyoLv){hitB++;if(c)hitMid++}};
let r=begin();const heat={};for(let k=0;k<150;k++)shoot(r,heat);
const KITS=(process.argv[4]||'gold,gold,basic|gold,gold,gold|gold,gold,abacus|gold,gold,fan|gold,gold,dohyo').split('|');const best=Object.entries(heat).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);const S={};
const T0=Date.now();let n=0;for(;n<N&&Date.now()-T0<65000;n++)for(const kit of KITS){r=begin();const ks=kit.split(','),o=S[kit]??={x:[],h:0,m:0,mm:0};const hp=best.map(i=>r.pegs.find(p=>String(p.id)===i)).filter(p=>p&&p.type!=='pin').slice(0,ks.length);hp.forEach((p,i)=>{p.type=ks[i];p.level=star;p.hits=0;p.charge=0});
mid=hitB=hitMid=0;const c=r.cash;for(let k=0;k<10;k++)shoot(r);o.x.push(r.cash-c);o.h+=hitB;o.m+=hitMid;o.mm+=mid}
for(const k in S){const o=S[k],x=o.x.sort((a,b)=>a-b),q=f=>x[Math.floor(x.length*f)],t=x.slice(Math.floor(n*.1),Math.floor(n*.9)),m=t.reduce((a,b)=>a+b)/t.length;console.log(`${n}局 關${id+1}★${star} ${k.padEnd(24)} 去頭尾均${m.toFixed(0)} 中位${q(.5)} 進中${(o.mm/n*10).toFixed(0)}% 碰俵${(o.h/n*10).toFixed(0)}% 碰過進中${o.h?(o.m/o.h*100).toFixed(0):'-'}%`)}
