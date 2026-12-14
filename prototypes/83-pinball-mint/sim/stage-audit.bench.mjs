import { readFileSync } from 'node:fs';
const R = new URL('../', import.meta.url).href;
const { loadShowaHeadless } = await import(R+'sim/headless.mjs');
const G=readFileSync(new URL(R+'game.js'),'utf8'),H=readFileSync(new URL(R+'index.html'),'utf8');
const N=+process.argv[2]||300, ids=process.argv[3]?process.argv[3].split(',').map(Number):[...Array(30).keys()];
const api=loadShowaHeadless(G,H,{save:{tutorialDone:true,playerName:'t',gems:9999,clearedStages:[...Array(29).keys()]}});
for(const id of ids){
 let hits={},g=0,gh=0,pay=0,slots=[0,0,0,0,0],stuck=0,n=0,combo=0,time=0,long=0;
 while(n<N){
  api.save.gems=9999; api.save.ingots=9999; api.startStage(id,'campaign'); const run=api.run; run.mutator=null; run.tulipOpen=0; run.synergyActive=false;
  run.stage={...run.stage,bills:run.stage.bills.map(()=>1e9)};
  run.pegs.forEach(p=>{if(p.type!=='pin')p.type='basic'});
  for(let k=0;k<20&&n<N;k++){
   const c0=run.cash; run.dropsLeft=50; api.launchFromPlunger(0.25+Math.random()*0.75); const b=run.balls[run.balls.length-1]; if(!b)break;
   const G0=()=>{const m=run.gimmick;return [m.vortexFlash,m.gateFlash,m.drumFlash,...m.fanFlash,...m.prismFlash,...m.gearFlash,...m.ventFlash]};let pv=G0(),gf=0;let t=0; while(run.balls.length&&t<40){run.gimmick.cd=0;api.stepPhysics(1/60);{const q=G0();if(q.some((v,i)=>v>pv[i]))gf=1;pv=q;}t+=1/60; for(const q of ['particles','popups','rings','coins','pillars'])run[q].length=0;}
   if(t>=40){stuck++;run.balls.length=0} if(t>12)long++;
   n++; gh+=gf; time+=t; combo+=b.combos; pay+=run.cash-c0;
   slots[Math.max(0,Math.min(4,Math.floor((b.x-22)/((534-22)/5))))]++;
   for(const p of run.pegs) if(p.type!=='pin'&&b.pegHits[p.id]) hits[p.id]=(hits[p.id]||0)+1;
   if(run.gameOver)break;
  }
 }
 const st=api.STAGES[id], ps=st.buildPegs().map((p,i)=>({...p,i})), run=api.run;
 const big=run.pegs.filter(p=>p.type!=='pin').map(p=>({x:Math.round(p.x),y:Math.round(p.y),h:Math.round(100*(hits[p.id]||0)/n)}));
 const dead=big.filter(p=>p.h<12);
 console.log(String(id+1).padStart(2),st.name,'| 孔',big.length,'平均碰到',Math.round(big.reduce((a,p)=>a+p.h,0)/big.length)+'%','連擊',(combo/n).toFixed(1),'每珠$',(pay/n).toFixed(0),'帳單末/珠',(st.bills.at(-1)/(pay/n)).toFixed(0),'袋',slots.map(s=>Math.round(100*s/n)).join('/'),'機關',Math.round(100*gh/n)+'%','卡',stuck,'久',long,'秒',(time/n).toFixed(1),'死孔',dead.map(p=>`(${p.x},${p.y})${p.h}`).join(' '));
}
