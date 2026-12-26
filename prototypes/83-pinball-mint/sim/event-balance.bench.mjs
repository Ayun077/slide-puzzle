// 突發事件平衡：同一個局面複製兩份，一份接受、一份拒絕，各自打到這關結束，比過關率
// 用法：node sim/event-balance.bench.mjs <關id> <珠:級> <局面數> <改造0..1> <輸出.json> [秒數上限] [事件,..]
// 看結果：node sim/event-balance.bench.mjs --show <輸出.json> ...（一關跑約 100 個局面才看得準；拿 4、8、11、16、22 關各跑一份）
import { readFileSync, writeFileSync } from 'node:fs'; 
import { loadShowaHeadless } from './headless.mjs';
const D=new URL('../',import.meta.url);
if(process.argv[2]==='--show'){show(process.argv.slice(3));process.exit(0)}
let G=readFileSync(new URL('game.js',D),'utf8');const HTML=readFileSync(new URL('index.html',D),'utf8');
const rep=(a,b)=>{if(!G.includes(a))throw Error('no '+a.slice(0,50));G=G.replace(a,()=>b)};
rep('  function openWaveDraft() {','  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run, grantRelic, currentWaveBill); return; }');
rep("(run.eventsSeen || 0) < (run.mode === 'endless' ? 3 + Math.floor(run.wave / 4) : 3) && Math.random() < 0.70",'false');
rep('      patronFinale(() => openWaveDraft());','      if (console.Z.HOLD) { console.Z.HOLD(); } else patronFinale(() => openWaveDraft());');
rep('if (run.cash < waveBill && !run.week) {','console.Z.RR.push(run.cash / waveBill); if (false) {');
rep('const ev = valid[Math.floor(Math.random() * valid.length)];','const ev = evs.find(e => e.id === console.Z.FORCE); if (!ev || !ev.can()) { console.Z.NA = true; onDone(); return; }');
rep("if (!valid.length) { onDone(); return; }",'');
rep('setTimeout(() => openBranchPick(grown), 120)','0');
rep('marbleById(anyOf(betterMarbles()))','marbleById(console.Z.SECRET || anyOf(betterMarbles()))'); // 事件寫 mystery_marble:shogun:1.4＝指定換到哪顆、帳單乘多少
rep('  function openParlorEvent(onDone) {',`  console.Z.__X = { snap: () => console.Z.DC(run), load: s => { run = console.Z.DC(s); }, next: () => openWaveDraft() };\n  function openParlorEvent(onDone) {`);
console.Z=globalThis;globalThis.RR=[];let share=new Set();
globalThis.DC=o=>{const m=new Map(),f=x=>{if(x===null||typeof x!=='object'||share.has(x))return x;if(m.has(x))return m.get(x);let r;if(Array.isArray(x)){r=[];m.set(x,r);for(const y of x)r.push(f(y));return r}if(x instanceof Set){r=new Set();m.set(x,r);x.forEach(y=>r.add(f(y)));return r}if(x instanceof Map){r=new Map();m.set(x,r);x.forEach((v,k)=>r.set(f(k),f(v)));return r}
 const p=Object.getPrototypeOf(x);if(p!==Object.prototype&&p!==null)return x;r={};m.set(x,r);for(const k of Object.keys(x))r[k]=f(x[k]);return r};return f(o)};
const [,,ID,MB,N_,U_,OUT,SEC='50',ONLY='']=process.argv,N=+N_,U=+U_,[mid,lv]=MB.split(':');
const max={wrenchUses:2,tulipBoost:3,nudgeCap:3,edgeSpring:2,starForge:2,draftSlots:2,extraDrops:3,startRelic:2,linkReach:2,tulipOpening:2,doubleDraft:2,lossRefund:3};
const api=loadShowaHeadless(G,HTML,{save:{tutorialDone:true,playerName:'t',gems:9e6,upgrades:Object.fromEntries(Object.entries(max).map(([k,v])=>[k,Math.round(v*U)])),clearedStages:[...Array(29).keys()],marbleLv:{[mid]:+(lv||0)},unlockedMarbles:[mid,'brass'],equippedMarble:mid}});
const X=globalThis.__X,rank={mult:9,split:8,gold:7,omikuji:7,abacus:6,gong:6,torii:6,fan:5,lantern:5,piggy:5,saisen:4,dohyo:4,recycle:3,magnet:3,plank:0};
api.DRAFT=(picks,run,grant,bill)=>{const sc=p=>p.kind==='relic'?8:p.kind==='part'?rank[p.key]:p.kind==='passive_pins'?6:7;const p=picks.sort((a,b)=>sc(b)-sc(a))[0];if(p.road)run.sect=p.road;if(p.kind==='part')run.inventory[p.key]+=p.amt;else if(p.kind==='relic')grant(p.relic.id);else if(p.kind==='passive_pins')run.basicBonus+=4;else if(p.kind==='passive_balls')run.dropsLeft+=2;else if(p.kind==='wild_golden_rain')run.cash+=Math.round(bill()*0.22);else run.inventory.mult+=2};
const clr=r=>{for(const q of['particles','popups','rings','coins','pillars'])r[q].length=0};let best=.6;
function aim(r){let b=null;for(const x of r.balls)if(x.inPlay&&(!b||x.val>b.val))b=x;if(!b||b.nudged||b.y<500||b.y>640||b.vy<40)return 0;const d=285-(b.x+b.vx*.25);return Math.abs(d)>55&&Math.abs(d)<150?Math.sign(d):0}
function shoot(r,p,h){api.launchFromPlunger(p??Math.max(.22,Math.min(1,best+(Math.random()-.5)*.1)));const b=r.balls[0];let t=0;while(r.balls.length&&t<30){const d=!h&&r.nudgesLeft>0&&r.nudgeCd<=0?aim(r):0;if(d)api.nudgeCabinet(d);api.stepPhysics(1/60);t+=1/60;clr(r)}if(h&&b)for(const k in b.pegHits)h[k]=(h[k]||0)+b.pegHits[k];r.balls.length=0}
function place(r,h){const by=(a,b)=>(h[b.id]||0)-(h[a.id]||0);
 while(r.pinPulls>0){const p=r.pegs.filter(q=>q.type==='pin'&&!q.pulled).sort(by)[0];if(!p)break;Object.assign(p,{type:'empty',pinSpot:true,r:11});r.pinPulls--}
 for(const k of Object.keys(r.inventory)){if(k==='plank')continue;while(r.inventory[k]>0){const same=r.pegs.filter(p=>p.type===k&&(p.level||1)<3).sort(by)[0],free=r.pegs.filter(p=>p.type==='empty'||p.type==='basic').sort(by)[0];if(same&&(!free||Math.random()<.6))same.level=(same.level||1)+1;else if(free){free.type=k;free.level=1;free.hits=0;free.charge=0}else break;r.inventory[k]--}}}
const evs=['early_close','shop_cat','bulk_sale','part_melt','mikoshi','apprentice_pin','coin_guess','smith_gamble','spare_part_loan','fever_night','mystery_box','master_tune','tulip_festival','dice_gamble','mystery_marble','blackout_neon','pawn_relic'].filter(e=>!ONLY||ONLY.split(',').includes(e)).concat(ONLY.split(',').filter(e=>e.includes(':')));
const start=id=>{api.save.gems=9e6;api.startStage(id,'campaign');share=new Set([api.run.stage,...api.STAGES,...api.MARBLES,api.run.marble].filter(Boolean));return api.run};
function play(h){let g=0,pw=-1;while(!api.run.gameOver&&g++<400){const r=api.run;if(pw!==r.wave){pw=r.wave;place(r,h)}shoot(r);if(globalThis.HELD)return;if(api.run===r&&!r.balls.length&&r.dropsLeft<=0&&!r.gameOver){api.stepPhysics(1/60);if(globalThis.HELD)return}}}
const t0=Date.now(),rows=[];
for(const id of ID.split(',').map(Number)){
 const h={};for(let q=0;q<3;q++){const r=start(id);for(let k=0;k<15;k++){r.dropsLeft=50;shoot(r,.25+Math.random()*.75,h)}}
 let top=-1,bp=.6;for(let q=0;q<6;q++){const r=start(id);const c=r.cash;for(let k=0;k<12;k++){r.dropsLeft=50;r.nudgesLeft=0;shoot(r,.28+q*.13)}if(r.cash-c>top){top=r.cash-c;bp=.28+q*.13}}best=bp;
 console.error("校正",((Date.now()-t0)/1000).toFixed(1));
 for(let n=0;n<N&&Date.now()-t0<SEC*1000;n++){
  start(id);const W=api.run.stage.bills.length;let w=0;globalThis.HELD=false;globalThis.HOLD=()=>{globalThis.HELD=true};
  const tgt=1+n%(W-1);
  for(;;){globalThis.HELD=false;play(h);if(!globalThis.HELD)break;if(api.run.wave>=tgt)break;X.next();api.run.inDraft=false}
  if(!globalThis.HELD)continue;
  const s=X.snap();globalThis.HOLD=null;
  const go=(id2,acc)=>{X.load(s);globalThis.RR=[];globalThis.NA=false;globalThis.HELD=false;
   if(id2){const [ev,sm,sb]=id2.split(':');globalThis.FORCE=ev;globalThis.SECRET=sm||'';if(sb)api.SECRET_BILL[sm]=+sb;let d=0;api.openParlorEvent(()=>{d=1;X.next()});if(globalThis.NA)return null;api.eventDom.accept.onclick();if(!d)api.eventDom.accept.onclick()}else X.next();
   api.run.inDraft=false;play(h);return globalThis.RR.map(x=>+x.toFixed(3))};
  const row={id,w:tgt,W,c0:+(s.cash/s.stage.bills[tgt]).toFixed(3),no:[go(),go(),go(),go()]};for(const e of evs){const r=go(e);if(r)row[e]=r}rows.push(row);if(rows.length%5===1){console.error(rows.length,((Date.now()-t0)/1000).toFixed(1));writeFileSync(OUT,JSON.stringify(rows))}}
}
writeFileSync(OUT,JSON.stringify(rows));console.log(rows.length+' 局面',((Date.now()-t0)/1000).toFixed(0)+' 秒',JSON.stringify(rows[0]||0).slice(0,900));process.exit(0);

// 前＝還有兩波以上，末＝最後一波前；數字是接受比拒絕多幾個百分點過關（括號是局面數）
function show(files){
const rows=files.flatMap(f=>JSON.parse(readFileSync(f)));
const q=(a,f)=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*f)],mn=r=>Math.min(...r);
const grp={};for(const r of rows)(grp[r.id+'/'+r.w]??=[]).push(r);
// 難度：把帳單縮放到「拒絕」時剛好 30/50/70% 過關，看接受後變幾 %
const evs=[...new Set(rows.flatMap(r=>Object.keys(r)))].filter(k=>!['id','w','W','c0','no'].includes(k));
console.log(rows.length,'局面');const out=[];
for(const e of evs){const S={all:[0,0,0],early:[0,0,0],last:[0,0,0]},seg={};let dl=[];
 for(const g of Object.values(grp)){const base=g.flatMap(r=>r.no.map(mn));if(base.length<8)continue;
  for(const r of g){if(!r[e])continue;const k=r.w===r.W-1?'last':'early';for(const kk of['all',k,'s'+r.id]){const s=(seg[kk]??={n:0,a:0,d:0});for(const f of[.3,.5,.7]){const T=q(base,f);s.n++;s.a+=mn(r[e])>=T;s.d+=r.no.filter(x=>mn(x)>=T).length/r.no.length}}
   dl.push(Math.log(Math.max(.01,mn(r[e])))-(Math.log(Math.max(.01,mn(r.no[0])))+Math.log(Math.max(.01,mn(r.no[1]))))/2)}}
 const p=k=>seg[k]?`${((seg[k].a-seg[k].d)/seg[k].n*100).toFixed(0).padStart(4)}(${seg[k].n/3})`:'  -';
 const m=dl.reduce((a,b)=>a+b,0)/dl.length,sd=Math.sqrt(dl.reduce((a,b)=>a+(b-m)**2,0)/dl.length/dl.length);
 out.push([seg.all.a/seg.all.n-seg.all.d/seg.all.n,`${e.padEnd(16)} 全${p('all')} 前${p('early')} 末${p('last')} | ${Object.keys(seg).filter(k=>/^s\d/.test(k)).map(k=>k+p(k)).join(' ')} | 收入×${Math.exp(m).toFixed(2)} ±${(sd*100).toFixed(0)}%`])}
out.sort((a,b)=>b[0]-a[0]).forEach(o=>console.log(o[1]));

}
