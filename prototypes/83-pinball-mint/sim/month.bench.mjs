// 模擬玩 30 天的金錠收支：開局、結算、懸賞、蓋章、通行證、成就都呼叫遊戲本身的程式，只有輸贏用機率代替
// 用法：node sim/month.bench.mjs <輕|中|重> <人數> [勝率倍數] [一開始過了幾關]，例 node sim/month.bench.mjs 中 16
// left＝商店裡還沒買的總價；L＝每個來源的淨額（扣過門票）。沒算：線上對戰、結算看廣告加倍、黑市、打賭、內購、造型
import {readFileSync} from 'node:fs';
import {loadShowaHeadless} from './headless.mjs';
const [who='中',N='16',PK='1',FROM='0']=process.argv.slice(2);const dir=new URL('../',import.meta.url);
const H='  function shoutClose() {';
const X=['STAGES','UPGRADES','upgradeCost','MARBLES','marbleUpCost','marbleLv','newestStageFee','stageEntryFee','earnStage','payLater','repeatReward','billTierCan','billTierReward','stageSeal','tiersOf','getDailyQuests','passAddPts','passState','passFree','PASS','weekStampMark','weekStampReady','weekStampClaim','achClaimAll','guestPrize','GUEST_PER_DAY','guestSt','guestRoll','DAY_SEALS','WEEK_REWARDS','TRAIN_PAY','LAMP_PAY','adTvReward','LOGIN_GIFTS','featureOn','getTodayKey','weekInfo','startStage','finishRun','persist','stage0FarmReward'];
let G=readFileSync(new URL('game.js',dir),'utf8').replace(/\r\n/g,'\n');if(!G.includes(H))throw 1;
G=G.replace(H,`  save.__t={${X.map(x=>`get ${x}(){return ${x}}`).join(',')},get run(){return run}};\n${H}`);const HTML=readFileSync(new URL('index.html',dir),'utf8');
const RD=Date;let off=0;globalThis.Date=class extends RD{constructor(...a){a.length?super(...a):super(RD.now()+off)}static now(){return RD.now()+off}};
const T0=new RD(2027,0,1,12).getTime()-RD.now(); // 從 1 號開始，通行證剛好一季
const P={輕:{days:5/7,n:3,q:.6,ch:.35,ad:0,rep:0,sk:.8},中:{days:.93,n:6,q:.8,ch:.75,ad:.4,rep:1,sk:1},重:{days:1,n:14,q:1,ch:1,ad:1,rep:1,sk:1.2}}[who];
const rnd=()=>Math.random();
function sim(){
 off=T0;const from=+FROM;const a=loadShowaHeadless(G,HTML,{save:{tutorialDone:true,playerName:'t',gems:from?3000:0,storySeen:{prologue:1},clearedStages:[...Array(from).keys()]}}),s=a.save,t=s.__t,L={},days=[];
 const led=(k,f)=>{const g=s.gems;const r=f();const d=s.gems-g;if(d)L[k]=(L[k]||0)+d;return r};
 const add=(k,n)=>led(k,()=>{s.gems+=n});
 const gear=()=>t.UPGRADES.reduce((n,u)=>n+(s.upgrades[u.id]||0),0)+Object.values(s.marbleLv||{}).reduce((x,y)=>x+y,0);
 const main=t.STAGES.filter(x=>x.id<30),cleared=()=>s.clearedStages.length;
 // 過關機率：文件的校準「照進度買改造，每關平均輸 2 次」；改造跟不上進度就更低
 const pNew=st=>{const need=st.id<6?0:(st.id-5)*.9,base=st.id<1?.95:st.id<6?.75:st.id<9?.5:.36;return Math.min(.95,Math.max(.06,base*P.sk*PK*Math.pow(1.07,Math.max(-10,Math.min(8,gear()-need)))))};
 function fight(st,p,tier=0){
  const g0=s.gems,late=!tier&&t.payLater(st),was=s.clearedStages.includes(st.id),newSeal=tier>t.stageSeal(st.id);
  t.startStage(st.id,'campaign',false,{tier});const r=t.run;if(!r||r.stage.id!==st.id){return null}
  const fee=g0-s.gems;const lf=r.lateFee||0;r.mutator=null;const win=rnd()<p,B=r.stage.bills,m=tier?t.tiersOf(r.stage)[tier].mult:1;
  r.wave=win?B.length:Math.min(B.length-1,Math.floor(2+rnd()*3));r.cash=win?B.at(-1)*m*(1+(was&&!tier?rnd()*2.5:rnd()*.8)):B[Math.max(0,r.wave-1)]*m*.8;
  s.stats.balls=(s.stats.balls||0)+45;s.stats.links=(s.stats.links||0)+20;s.stats.waves=(s.stats.waves||0)+r.wave;s.stats.star3Built=(s.stats.star3Built||0)+1;
  const seal=win&&newSeal?t.billTierReward(st,tier):0,cq=s.conqueredRegions?.length||0;const g1=s.gems;t.finishRun(win);const got=s.gems-g1;
  const L2=(k,n)=>{if(n)L[k]=(L[k]||0)+n};
  const cat=was?(tier?'加倍帳單過關(扣門票)':'重打舊關(扣門票)'):'新關沒過的門票';
  if(was){L2(cat,got-seal-fee);L2('加倍帳單蓋印',seal)}else if(win)L2('第一次過關(扣門票)',got-fee);else L2(cat,got-fee);
  // 客人
  if(win&&was&&t.featureOn('versus')){const g=t.guestSt();if(g.n<t.GUEST_PER_DAY&&!st.boss&&st.id&&rnd()<.35&&rnd()<.4*P.sk){g.n++;add('客人',t.guestPrize())}}
  t.weekStampMark();return win}
 let spent=0,clearDay=null,poorDays=0,lastWeek='',newTry=0;
 const buy=()=>{for(;;){const keep=cleared()<30?t.newestStageFee()*2:0,o=[];t.UPGRADES.forEach(u=>{const lv=s.upgrades[u.id]||0;if(lv<u.max)o.push(['改造',t.upgradeCost(u,lv),()=>{s.upgrades[u.id]=lv+1}])});
   t.MARBLES.forEach(m=>{if(m.gift)return;const own=s.unlockedMarbles.includes(m.id);if(!own)o.push(['彈珠',m.price,()=>{s.unlockedMarbles.push(m.id)}]);else{const lv=t.marbleLv(m.id);if(lv<3)o.push(['研磨',t.marbleUpCost(m,lv+1),()=>{s.marbleLv={...(s.marbleLv||{}),[m.id]:lv+1}}])}});
   if(cleared()<3||!o.length)return;o.sort((x,y)=>x[1]-y[1]);const c=o[0];if(s.gems-c[1]<keep)return;add(c[0],-c[1]);spent+=c[1];c[2]()}};
 for(let d=0;d<30;d++){off=T0+d*864e5;const g0=s.gems;
  if(rnd()<P.days){const today=t.getTodayKey();s.dailyStats={};s.dailyStatsDate=today;s.claimedDailyQuests=[];
   const n=(s.login&&s.login.n)||0;s.login={d:today,n:n+1};add('皆勤札',t.LOGIN_GIFTS[n%7]);
   let k=P.n,fails=0;
   if(P.rep&&cleared()>6&&s.gems>=t.newestStageFee()*1.2){const list=main.filter(x=>x.id&&!x.boss&&s.clearedStages.includes(x.id)).sort((x,y)=>(t.repeatReward(y)-t.stageEntryFee(y))-(t.repeatReward(x)-t.stageEntryFee(x)));const st=list[Math.min(1,list.length-1)];if(st&&fight(st,.75)!=null)k--}
   while(k-->0){buy();const nx=main.find(x=>!s.clearedStages.includes(x.id));
    const tiers=t.featureOn('double')?main.filter(x=>s.clearedStages.includes(x.id)&&t.stageSeal(x.id)<3&&t.billTierCan(x.id,t.stageSeal(x.id)+1)&&s.gems>=t.stageEntryFee(x)*(nx?3:1)):[];
    if(tiers.length&&(!nx||fails>=2||rnd()<.25)){const x=tiers[Math.floor(rnd()*Math.min(4,tiers.length))],ti=t.stageSeal(x.id)+1;fight(x,[0,.7,.5,.35][ti]*Math.min(1.1,P.sk),ti);continue}
    if(nx&&s.gems>=t.stageEntryFee(nx)&&fails<4){newTry++;const w=fight(nx,pNew(nx));if(w)fails=0;else fails++;continue}
    const e=t.earnStage()||(cleared()?t.STAGES[0]:null);if(!e)break;if(nx&&s.gems<t.newestStageFee())poorDays++;if(!nx){const l=main.filter(x=>x.id&&!x.boss);if(s.gems<1500)continue;fight(l[Math.floor(rnd()*l.length)],.8);continue}
    fight(e,.7)}
   if(cleared()>=30&&clearDay==null)clearDay=d+1;
   // 挑戰頁
   if(t.featureOn('daily')&&rnd()<P.ch){const x=rnd(),z=x<.25*P.sk?3:x<.5*P.sk?2:x<.8*P.sk?1:0;add('每日番付',z?t.DAY_SEALS.slice(0,z).reduce((q,y)=>q+y.pay,0):12);if(z){t.passAddPts(t.PASS.daily);s.stats.dailies=(s.stats.dailies||0)+1}}
   if(t.featureOn('train')&&rnd()<P.ch&&rnd()<.7*P.sk)add('末班車',t.TRAIN_PAY);
   if(t.featureOn('dark')&&rnd()<P.ch&&rnd()<.6*P.sk)add('停電夜',t.LAMP_PAY);
   const wk=t.weekInfo(Date.now()).key;if(cleared()>=9&&wk!==lastWeek&&rnd()<P.ch){lastWeek=wk;const z=Math.min(3,Math.floor(rnd()*3*P.sk+.7));add('本週名台',t.WEEK_REWARDS.slice(0,z).reduce((q,y)=>q+y,0))}
   for(const q of t.getDailyQuests())if(rnd()<P.q*.85){add('每日懸賞',q.reward);t.passAddPts(t.PASS.quest);s.stats.quests=(s.stats.quests||0)+1}
   if(t.weekStampReady())led('每週蓋章',()=>t.weekStampClaim());
   if(rnd()<P.ad)add('看廣告',t.adTvReward()*3);
   const ps=t.passState();for(let i=0;i<10;i++)if(ps.pts>=(i+1)*t.PASS.step&&!ps.f.includes(i)){ps.f.push(i);if(i!==4&&i!==9)add('通行證免費線',t.passFree(i))}
   led('成就',()=>t.achClaimAll());buy()}
  days.push([cleared(),s.gems,s.gems-g0])}
 const left=t.UPGRADES.reduce((n,u)=>{for(let l=s.upgrades[u.id]||0;l<u.max;l++)n+=t.upgradeCost(u,l);return n},0)+t.MARBLES.filter(m=>!m.gift).reduce((n,m)=>{if(!s.unlockedMarbles.includes(m.id))n+=m.price;for(let l=t.marbleLv(m.id)+1;l<=3;l++)n+=t.marbleUpCost(m,l);return n},0);
 return {L,days,spent,left,clearDay,poorDays,gear:gear(),newTry}}
const R=[];for(let i=0;i<+N;i++)R.push(sim());
const avg=f=>R.reduce((n,r)=>n+(f(r)||0),0)/R.length,K=[...new Set(R.flatMap(r=>Object.keys(r.L)))];
const o={who,cleared:[7,14,21,30].map(d=>+avg(r=>r.days[d-1][0]).toFixed(1)),gems:[7,14,21,30].map(d=>Math.round(avg(r=>r.days[d-1][1]))),left:Math.round(avg(r=>r.left)),gear:+avg(r=>r.gear).toFixed(1),done:R.filter(r=>r.clearDay).length+'/'+R.length,doneDay:Math.round(R.filter(r=>r.clearDay).reduce((n,r)=>n+r.clearDay,0)/Math.max(1,R.filter(r=>r.clearDay).length)),poor:+avg(r=>r.poorDays).toFixed(1),bookOK:Math.round(avg(r=>Object.values(r.L).reduce((a,b)=>a+b,0)-r.days[29][1])),L:Object.fromEntries(K.map(k=>[k,Math.round(avg(r=>r.L[k]))]).sort((a,b)=>b[1]-a[1]))};
console.log(JSON.stringify(o));process.exit(0)
