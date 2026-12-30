// 效果有沒有真的發生：袋口牌子上的倍率、花瓣層數、小物與彈珠的加成，都跟落袋結算對一次
// node sim/effects.test.mjs
// 起因：2026-12-30 試玩者一次回報 19 個問題，好幾個是「拿了沒效果」；逐項對過後補成測試
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8').replace('globalThis.__SHOWA_HEADLESS.api = {', 'globalThis.__SHOWA_HEADLESS.api = { ev: s => eval(s),');
const HTML = readFileSync(new URL('index.html', R), 'utf8');
let fail = 0;
const ok = (c, m) => { if (!c) fail++; console.log(`${c ? 'OK ' : 'NG '} ${m}`); };
const api = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
const ev = api.ev;
// 開一局乾淨的：沒有當日狀況、沒有小物、沒有機關
const fresh = (stage = 3, mode = 'campaign', marble = 'brass') => {
  ev(`save.gems=9e6; save.unlockedMarbles=MARBLES.map(m=>m.id); save.equippedMarble='${marble}'; Object.keys(save.upgrades).forEach(k=>save.upgrades[k]=0); startStage(${stage},'${mode}');
    run.marble={...marbleById('${marble}')}; run.mutator=null; run.gimmick=null; run.relics=[]; run.relicLevels={}; run.mainCharms=[]; run.tulipOpen=0; run.edgeSpringsLeft=[0,0]; run.balls=[]; run.stage={...run.stage,boss:null}; run.cash=0`);
};
// 放一顆價值 100 的珠子到第 i 個袋子，回傳進帳
const land = (i, extra = '') => ev(`(()=>{ const w=(CHUTE_X-22)/5; run.cash=0; run.balls=[{owner:0,x:22+w*(${i}+0.5),y:H-47,vx:0,vy:1,r:12,val:100,combos:1,inPlay:true,trail:[],pegCd:{},pegHits:{},mulHits:{},anchorX:0,anchorY:0,anchorTime:0,escapeCount:0,phaseTimer:0,taxed:true,gimmickUsed:true,${extra}}];
  run.dropsLeft=3; run.centerN=0; stepPhysics(1/240); return run.cash; })()`);
const base = () => ev('run.stage.slots.slice()');
const near = (a, b) => Math.abs(a - b) <= 2;

// ---- 1. 當日狀況 ----
{
  fresh(); const s = base();
  ok(s.every((m, i) => near(land(i), m * 100)), `沒有加成：進帳＝價值 × 袋口倍率（${s.join('/')}）`);
  ev(`run.mutator=RUN_MUTATORS.find(m=>m.id==='risk_jackpot')`);
  ok(near(land(2), (s[2] + 3) * 100) && near(land(0), Math.max(1, s[0] - 1) * 100), '大當豪賭局：中央 +3、兩邊 -1');
  ev(`run.stage.boss='edgetrap'`);
  if (ev(`bossEdges(currentBoss())`)) ok(land(0) === 0, '大當豪賭局不會解開首領封住的邊袋');
  ev(`run.stage.boss=null; run.mutator=RUN_MUTATORS.find(m=>m.id==='heavy_tax')`);
  ok(near(land(1), s[1] * 130), '昭和景氣稅：落袋 x1.3');
}
// ---- 2. 名台規則 ----
{
  fresh(3, 'weekly'); const s = base();
  ev(`run.week={...run.week,rule:WEEK_RULES.find(r=>r.id==='wk_center')}; run.mutator=null`);
  ok(near(land(0), 100) && near(land(4), 100) && near(land(2), (s[2] + 6) * 100), '只認中袋：兩邊 x1、中央 +6');
  for (const [id, k] of [['wk_few', 1.9], ['wk_rain', 0.8]]) { ev(`run.week.rule=WEEK_RULES.find(r=>r.id==='${id}')`); ok(near(land(1), s[1] * 100 * k), `${id}：落袋 x${k}`); }
}
// ---- 3. 小物 ----
{
  const give = (id, lv) => ev(`run.relics=['${id}']; run.relicLevels={${id}:${lv}}`);
  fresh(); const s = base();
  [3, 7, 12].forEach((v, i) => { give('fuku_mallet', i + 1); ok(near(land(2), (s[2] + v) * 100), `打出小槌 ${i + 1} 級：中央 +${v}`); });
  [2, 4, 6].forEach((v, i) => { give('ebisu_hook', i + 1); ok(near(land(1), (s[1] + v) * 100) && near(land(3), (s[3] + v) * 100), `惠比壽釣針 ${i + 1} 級：旁邊兩袋 +${v}`); });
  [5, 7, 10].forEach((v, i) => { give('kitsune_mask', i + 1); ok(near(land(0), Math.max(v, s[0]) * 100), `稻荷狐面 ${i + 1} 級：兩邊至少 x${v}`); });
  give('oni_gawara', 1); land(2); ok(ev('run.oniNext') === 1.8, '鬼瓦面：進中央，下一顆 x1.8');
  [2, 5, 9].forEach((v, i) => { give('tulip_spring', i + 1); ev('run.tulipOpen=2'); ok(near(land(2), (s[2] + 2 + v) * 100), `常開鬱金香 ${i + 1} 級：開著時中央再 +${v}`); });
}
// ---- 4. 花瓣：再開一層不能變少 ----
{
  fresh(); ev('run.tulipOpen=4; petalAdd()'); ok(ev('run.tulipOpen') === 4, '已開 4 層，再觸發還是 4 層');
  ev('run.tulipOpen=1; petalAdd()'); ok(ev('run.tulipOpen') === 2, '開 1 層，再觸發變 2 層');
  ev(`run.mainCharms=['rg_pin']`); ok(ev('tulipWithPin(4)') === 4 && ev('tulipWithPin(1)') === 2, '花簪：多開一層，不會砍掉已經開的');
  ok(!/tulipOpen = Math\.min\(/.test(GAME), '沒有別處直接用 Math.min 蓋掉花瓣層數');
}
// ---- 5. 彈珠 ----
{
  fresh(3, 'campaign', 'sakura'); const s = base(), pay = ev('run.marble.mainPay||run.marble.payMult||1');
  ev('run.tulipOpen=1'); ok(near(land(2) / pay, (s[2] + 2) * 165), '夜櫻珠：用掉最後一層花瓣的那顆也有 x1.65');
  ev('run.tulipOpen=0'); ok(near(land(1) / pay, s[1] * 100), '夜櫻珠：花瓣沒開就沒有加成');
  fresh(3, 'campaign', 'glass'); const g = ev('run.marble.mainPay||run.marble.payMult||1');
  ok(near(land(1, 'combos:12') / g, s[1] * 135), '紅白玉：滿 12 連擊落袋 x1.35');
  fresh(3, 'campaign', 'jade'); const j = ev('run.marble.mainPay||run.marble.payMult||1');
  ok(near(land(0) / j, (s[0] + 3) * 100), '翠玉珠：每個袋子 +3');
}
// ---- 6. 袋口牌子寫的＝真的給的 ----
{
  const sign = () => { ev('renderPlay()'); return ev('slotSeen.map(s=>s.total)'); };
  let can = true; try { fresh(); sign(); } catch (e) { can = false; ok(false, '畫不出盤面：' + e.message); }
  if (can) for (const [name, set] of [['平常', ''], ['大當豪賭局', `run.mutator=RUN_MUTATORS.find(m=>m.id==='risk_jackpot')`], ['神轎 +2', 'run.eventSlotBonus=2'], ['小槌＋釣針＋狐面', `run.relics=['fuku_mallet','ebisu_hook','kitsune_mask'];run.relicLevels={fuku_mallet:2,ebisu_hook:3,kitsune_mask:1}`], ['花瓣開著', 'run.tulipOpen=3']]) {
    fresh(); if (set) ev(set);
    const a = sign(), b = [0, 1, 2, 3, 4].map(i => { const t = ev('run.tulipOpen'); const v = Math.round(land(i) / 100); ev(`run.tulipOpen=${t}`); return v; });
    ok(a.join() === b.join(), `${name}：牌子 ${a.join('/')}　實拿 ${b.join('/')}`);
  }
  fresh(3, 'weekly'); ev(`run.week={...run.week,rule:WEEK_RULES.find(r=>r.id==='wk_center')}; run.mutator=null`);
  const a = sign(), b = [0, 1, 2, 3, 4].map(i => Math.round(land(i) / 100)); ok(a.join() === b.join(), `只認中袋：牌子 ${a.join('/')}　實拿 ${b.join('/')}`);
}
process.exit(fail ? 1 : 0);
