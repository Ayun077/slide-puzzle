// 用真的畫面把每一張卡打開，每個選項都蓋一次章：文字有沒有被切、壓到按鈕、跑出畫面、漏翻譯、結果有沒有出來
// 用法：node tools/monster/cards.test.mjs [en ja …] [--only=rush]（kind：arc raid fraud rare rush link）
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LANGS, launch } from './lib.mjs';

const args = process.argv.slice(2);
const only = args.find(a => a.startsWith('--only='))?.slice(7) ?? '';
const langs = args.filter(a => LANGS.includes(a)).length ? args.filter(a => LANGS.includes(a)) : LANGS;
const TABS = 3;

const RUN = (LG, only) => `(async()=>{
const LG=${JSON.stringify(LG)},ONLY=${JSON.stringify(only)},$=i=>document.getElementById(i),D=__desk,nap=__nap,bad=[];
const X=(window.DESK_I18N||{})[LG]||{};if(LG!=='zh-Hant'&&!Object.keys(X).length)return {bad:['翻譯檔沒載入'],n:0,cards:0};
const KEEP=['id','who','next','learn','key','mood','cond','stamp'];
const TT=(o,k)=>typeof o==='string'?(KEEP.includes(k)?o:X[o]||o):Array.isArray(o)?o.map(v=>TT(v,k)):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([kk,v])=>[kk,TT(v,kk)])):o;
const A=DESK_DATA,E=DESK_EVENTS,items=[];
for(const [pool,list] of [['claim',A.ARCS],['event',E.EVENTS]])for(const a of list){const arc={...a,nodes:TT(a.nodes),pool};for(const k of Object.keys(a.nodes))items.push({name:'故事 '+a.id+'.'+k,node:k,item:{kind:'arc',arc},c:arc.nodes[k]})}
for(const [kind,name,list] of [['raid','突襲',A.RAIDS],['fraud','騙子',A.FRAUDS],['rare','稀有',E.RARES],['rush','雙案',E.RUSHES]])list.forEach((x,i)=>{const c=TT(x);items.push({name:name+' '+(x.id||i),item:{kind,card:c},c})});
DESK_LINKS.forEach(x=>items.push({name:'牽連 '+x.id,item:{kind:'link',id:x.id,by:x.by,label:'…'},c:TT(x)}));
const vis=e=>!!e&&e.checkVisibility({visibilityProperty:true}),cut=e=>e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3;
const closers=['proSkip','letterGo','coach','introBtn','weekGoBtn'];
for(let i=0;i<2000&&!(D.state()&&D.state().queue?.length&&!closers.some(x=>vis($(x)))&&vis($('rightBtn')));i++){const e=closers.map($).find(vis);if(e)e.click();await nap(10)}
if(!vis($('rightBtn')))return {bad:['進不到窗口畫面'],n:0,cards:0};
// 濾鏡只影響畫出來的樣子、不影響排版，關掉快很多
const st=document.createElement('style');st.textContent='*{filter:none!important;backdrop-filter:none!important}';document.head.append(st);
// 字型要先載完，不然量到的是備援字型
const all=[...new Set(items.flatMap(x=>JSON.stringify(x.c).split('')))].join(''),fam=getComputedStyle($('cardText')).fontFamily;
await Promise.race([Promise.all([500,700,900].map(w=>document.fonts.load(w+' 16px '+fam,all))),nap(20000)]);
const font=[...document.fonts].some(f=>f.status==='loaded');
const put=x=>{const S=D.state();closers.forEach(i=>{const e=$(i);if(vis(e))e.click()});Object.assign(S,{isFirstRun:false,m:{g:8,c:7,t:3},over:false,sliding:false,ban:null,clauseLeft:9,waitingNext:false});['K1','K2','K3','K4','K5'].forEach(k=>S.learned.add(k));
 if(x.node)S.arcs[x.item.arc.id]={...(S.arcs[x.item.arc.id]||{}),node:x.node,started:true};S.queue=[{...x.item}];D.showCard()};
let n=0,cards=0;const foreign=LG==='en'||LG==='ko';
for(const x of items){if(ONLY&&x.item.kind!==ONLY)continue;cards++;const rush=x.item.kind==='rush';
 const sides=['left','right',...(x.c.clause?['clause']:[]),...(x.item.kind==='fraud'?['verify']:[])];
 for(const s of sides){n++;const no=m=>bad.push(x.name+' '+s+' '+m);
  try{put(x);await nap(3);
  if(s==='left'){
   const L=$('leftBtn').getBoundingClientRect(),R=$('rightBtn').getBoundingClientRect(),top=Math.min(L.top,R.top),els=rush?[...document.querySelectorAll('.rush-pane,.rush-txt,.rush-who,.rush-miss')]:[$('cardText'),$('cardWho')];
   if(rush&&els.length!==8)no('雙案沒畫出來');
   for(const e of els){const r=e.getBoundingClientRect(),nm=e.id||e.className;if(cut(e))no('文字被切 '+nm+' '+e.scrollWidth+'x'+e.scrollHeight+'>'+e.clientWidth+'x'+e.clientHeight);if(r.bottom>top+4)no('壓到按鈕 '+nm);if(r.left<-1||r.right>innerWidth+1)no('跑出左右 '+nm)}
   for(const e of [$('leftBtn'),$('rightBtn'),$('clauseBtn')])if(vis(e)){const r=e.getBoundingClientRect();if(cut(e))no('按鈕字被切 '+e.textContent.trim());if(r.bottom>innerHeight+1)no('按鈕跑出畫面 '+e.id)}
   const txt=els.map(e=>e.textContent).join('')+$('leftBtn').textContent+$('rightBtn').textContent;
   if(foreign&&/[一-鿿]/.test(txt))no('有中文：'+txt.match(/.{0,6}[一-鿿]+.{0,6}/)[0]);
   const want=rush?x.c.a.text:x.c.text;if(!txt.includes(want.slice(1,9)))no('畫面上不是這張卡：'+txt.slice(0,16))}
  if(s==='clause'&&(!vis($('clauseBtn'))||$('clauseBtn').disabled)){no('藍章不能蓋');continue}
  if(s==='verify'&&!vis($('verifyBtn'))){no('沒有名冊可查');continue}
  document.querySelectorAll('.after-story').forEach(e=>e.remove());D.choose(s);
  let e=null;for(let q=0;q<400&&!(e=document.querySelector('.after-story'));q++)await nap(1);
  if(!e){no('蓋章後沒有結果');continue}await nap(4);
  const r=e.getBoundingClientRect(),want=s==='verify'?x.c.caught:x.c[s].after,norm=t=>t.replace(/[^\\p{L}]/gu,'');
  if(!norm(e.textContent).includes(norm(want.replace(/<[^>]*>/g,'')).slice(0,6)))no('結果文字不對：'+e.textContent.trim().slice(0,24));
  if(foreign&&/[一-鿿]/.test(e.parentElement.textContent))no('結果有中文：'+e.parentElement.textContent.match(/.{0,6}[一-鿿]+.{0,6}/)[0]);
  if(r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1)no('結果跑出畫面');
  for(let p=e;p&&p!==document.body;p=p.parentElement)if(p.scrollHeight>p.clientHeight+3&&getComputedStyle(p).overflowY!=='visible'){no('結果被切 '+(p.id||p.className)+' '+p.scrollHeight+'>'+p.clientHeight);break}
  const b=$('nextBar').getBoundingClientRect();if(b.width&&b.top<r.bottom-3&&b.bottom>r.top)no('結果壓到「下一位」');
  }catch(err){no('程式錯誤 '+err.message)}}}
return {bad,n,cards,font}})()`;

const t0 = Date.now();
const chrome = await launch();
let fail = 0;
try {
  const todo = [...langs];
  await Promise.all(Array.from({ length: Math.min(TABS, todo.length) }, async () => {
    for (let l; (l = todo.shift());) {
      const t1 = Date.now();
      try {
        const p = await chrome.page({ save: { 'monsterDesk.lang': l, 'monsterDesk.coach': '1' }, speed: 100, query: `&lang=${l}` });
        const r = await p.js(RUN(l, only));
        const bad = [...r.bad, ...new Set(p.errors.map(e => '程式錯誤 ' + e))];
        if (!r.n) bad.push('一張卡都沒檢查到');
        if (bad.length) { fail += bad.length; writeFileSync(join(chrome.out, `魔物卡片-${l}.png`), await p.shot()); }
        bad.slice(0, 15).forEach(b => console.log(`NG ${l} ${b}`));
        console.log(`${l}：${r.cards} 張卡、蓋章 ${r.n} 次，${bad.length ? `${bad.length} 個問題` : '全部通過'}，${((Date.now() - t1) / 1000).toFixed(0)} 秒${r.font ? '' : '（沒抓到網路字型，量到的是備援字型）'}`);
      } catch (e) { fail++; console.log(`NG ${l} 沒跑完：${e.message}`); }
    }
  }));
} finally { await chrome.close(); }
console.log(`共 ${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
process.exit(fail ? 1 : 0);
