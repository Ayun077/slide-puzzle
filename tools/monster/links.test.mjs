// 安靜的故事：從第一張蓋章，走到隔天的後果真的上門；中途存檔再讀；不該洩漏的字沒有出現
// 用法：node tools/monster/links.test.mjs [--shots]
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './lib.mjs';

const CASES = [
  // 故事線、節點、選哪邊 → [隔幾天、該來的牽連、選哪邊（沒有就停）]
  ['bribe', 'start', 'left', []],
  ['bribe', 'start', 'right', [[1, 'coffee', 'left']]],
  ['guild', 'deal', 'left', []],
  ['guild', 'deal', 'right', [[1, 'nameList', 'right'], [1, 'tripSafe', 'left']]],
  ['guild', 'deal', 'right', [[1, 'nameList', 'left'], [1, 'tripBare', 'right']]],
  ['cyclops', 'start', 'right', [[1, 'refund', 'right']]],
  ['contact', 'start', 'right', [[2, 'pickup', 'left']]],
  ['contact', 'start', 'left', [[2, 'limp', 'right']]],
];
const RUN = `(async()=>{const D=__desk,$=i=>document.getElementById(i),nap=__nap,bad=[],vis=e=>!!e&&e.checkVisibility({visibilityProperty:true});
const closers=['proSkip','letterGo','coach','introBtn','weekGoBtn'];
for(let i=0;i<2000&&!(D.state()?.queue?.length&&!closers.some(x=>vis($(x)))&&vis($('rightBtn')));i++){closers.map($).find(vis)?.click();await nap(10)}
const E=DESK_EVENTS,A=DESK_DATA,day=()=>{const S=D.state();return (S.week-1)*5+S.day};
const stamp=async(item,side)=>{const S=D.state();Object.assign(S,{isFirstRun:false,over:false,sliding:false,waitingNext:false,m:{g:8,c:7,t:3}});S.queue=[item,{kind:'raid',card:A.RAIDS[0]}];D.showCard();await nap(3);
 const front=$('cardPrev').checkVisibility()?$('cardPrev').textContent:'',tag=$('kindTag').textContent;
 document.querySelectorAll('.after-story').forEach(e=>e.remove());D.choose(side);let e;for(let q=0;q<400&&!(e=document.querySelector('.after-story'));q++)await nap(1);await nap(4);return {front,tag,after:e?e.parentElement.textContent:''}};
for(const [aid,node,side,steps] of ${JSON.stringify(CASES)}){const S=D.state(),name=aid+' '+side,no=m=>bad.push(name+'：'+m);
 S.links=[];S.usedLinks=[];S.week=1;S.day=0;const pool=A.ARCS.some(a=>a.id===aid)?'claim':'event',arc={...[...A.ARCS,...E.EVENTS].find(a=>a.id===aid),pool};S.arcs[aid]={node,nextDay:0,started:true,done:false,steps:0,prev:null};
 let r=await stamp({kind:'arc',arc},side);
 if(!steps.length&&S.links.length)no('不該有後續，卻排了 '+S.links[0].id);
 for(const [w,id,pick] of steps){const l=S.links[0];if(!l||l.id!==id){no('該排 '+id+'，卻是 '+(l&&l.id));break}
  if(l.day!==day()+w)no(id+' 該隔 '+w+' 天，卻是 '+(l.day-day()));
  if(/聽說了/.test(r.after))no(id+' 提前說了誰會來');
  D.saveActiveRun();const saved=Object.keys(localStorage).map(k=>localStorage[k]).some(v=>v.includes('"id":"'+id+'"'));if(!saved)no(id+' 沒存進存檔');
  S.day=l.day;S.links=[];r=await stamp({kind:'link',id:l.id,by:l.by,label:l.label},pick);
  if(id==='coffee'&&(r.front||/紅包|收據|工匠/.test(r.after+$('cardText').textContent)))no('咖啡洩漏了紅包：'+r.front+r.after);
  if(id==='tripSafe'&&!r.front.includes('賣'))no('沒寫出之前的決定');
  if(!r.after)no(id+' 蓋章後沒有結果')}
 if(steps.length&&S.links.length)no('最後不該再有後續 '+S.links[0].id)}
return bad})()`;
const chrome = await launch();
let bad = [];
try {
  const p = await chrome.page({ save: { 'monsterDesk.lang': 'zh-Hant', 'monsterDesk.coach': '1' }, speed: 60 });
  bad = [...await p.js(RUN), ...p.errors.map(e => '程式錯誤 ' + e)];
  if (process.argv.includes('--shots')) for (const [id, by, label] of [['coffee', 'trapper', '收下紅包'], ['nameList', 'guild', '合作'], ['tripBare', 'slime', '不賣'], ['refund', 'cyclops', '賠你一個便當'], ['pickup', 'mummy', '可以']]) {
    await p.js(`(async()=>{const S=__desk.state();Object.assign(S,{sliding:false,waitingNext:false,over:false,m:{g:8,c:7,t:3}});S.queue=[{kind:'link',id:'${id}',by:'${by}',label:'${label}'}];__desk.showCard();const e=document.getElementById('coach');if(e.checkVisibility())e.click();await __nap(400)})()`);
    writeFileSync(join(chrome.out, `安靜-${id}.png`), await p.shot());
  }
} finally { await chrome.close(); }
bad.forEach(b => console.log('NG ' + b));
console.log(`${CASES.length} 條路，${bad.length ? `${bad.length} 個問題` : '全部通過'}`);
process.exit(bad.length ? 1 : 0);
