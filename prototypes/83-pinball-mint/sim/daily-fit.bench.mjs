// 每日番付帳單校準：同一個機器人、同一份養成，打「主線前線那關」和「每日」，比各波累積收入
// 用法：node sim/daily-fit.bench.mjs <已過關數 n> <秒數>；印主線前線、每日（一波，隨機關卡與彈珠）的分位數與過關率、每日依關卡分的中位數
// DAY=1 只量每日；SMART=1 換成會試擺法的玩家；ROAD=1 照流派挑補給（最像真人）；GEAR=ups 改造全滿、GEAR=full 再加回饋零件
import { readFileSync, appendFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let G = readFileSync(new URL('game.js', R), 'utf8');
const rep = (a, b) => { if (!G.includes(a)) throw Error('no ' + a.slice(0, 50)); G = G.replace(a, () => b); };
rep('globalThis.__SHOWA_HEADLESS.api = {', 'globalThis.__SHOWA_HEADLESS.api = { checkWaveAdvance, MARBLES,');
rep('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { do globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run); while (run.openDrafts > 0 && --run.openDrafts > 0); run.inDraft = false; return; }');
rep('      const dc = getDailyConfig();\n      stage = dc.stage;', '      const dc = globalThis.__SHOWA_HEADLESS.api.DC(getDailyConfig());\n      stage = dc.stage;');
const n = +process.argv[2], end = Date.now() + process.argv[3] * 1000, MAX = n >= 30;
const api = loadShowaHeadless(G, readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(n).keys()], storySeen: { prologue: 1 } } });
// 養成照進度：跟 early-curve、endless 的 mid 同一條線往上接
const order = ['extraDrops', 'starForge', 'tulipBoost', 'nudgeCap', 'tulipOpening', 'edgeSpring', 'startRelic', 'draftSlots', 'extraDrops', 'nudgeCap', 'tulipBoost', 'startRelic', 'linkReach', 'wrenchUses', 'doubleDraft', 'starForge', 'nudgeCap', 'extraDrops'];
if (MAX) { api.fillFullSave(); Object.assign(api.save, { mainCharms: [], giftParts: process.env.GEAR === 'full' ? api.save.giftParts : [], artifacts: [], equippedMarble: 'shogun' }); api.save.marbleSouls.shogun = ['sakura', 'jade', 'koban']; }
else if (process.env.GEAR) { api.fillFullSave(); api.save.clearedStages = [...Array(n).keys()]; Object.assign(api.save, { mainCharms: [], equippedMarble: 'shogun' }); if (process.env.GEAR === 'ups') api.save.giftParts = []; }
else {
  order.slice(0, Math.max(0, Math.round((n - 4) * 0.75))).forEach(k => { api.save.upgrades[k] = (api.save.upgrades[k] || 0) + 1; });
  const mine = n < 8 ? 'brass' : n < 14 ? 'jade' : n < 20 ? 'lucky7' : 'shogun';
  Object.assign(api.save, { unlockedMarbles: ['brass', mine], equippedMarble: mine, mainCharms: [], giftParts: [] });
}
const gen = { mult: 7, split: 7, gold: 6, abacus: 5, fan: 5, torii: 5, omikuji: 5, gong: 5 };
api.DRAFT = (picks, run) => { if (process.env.ROAD) { const w = p => (p.road && (!run.sect || p.road === run.sect) ? 20 : 0) + (p.kind === 'relic' ? 8 : p.kind === 'part' ? gen[p.key] || 3 : 4); const p = picks.slice().sort((a, b) => w(b) - w(a))[0]; if (p) { if (p.road) run.sect = p.road; api.applyDraftPick(p); } return; } const v = p => p.kind === 'relic' ? 8 : p.kind === 'part' ? gen[p.key] || 3 : 4; const p = picks.slice().sort((a, b) => v(b) - v(a))[0]; if (p) { if (p.road) run.sect = p.road; api.applyDraftPick(p); } };
const clr = r => { for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) r[q].length = 0; };
const place = run => { for (const k in run.inventory) while (run.inventory[k] > 0) { run.inventory[k]--; if (k === 'plank') continue; const f = run.pegs.filter(p => p.type === 'empty').sort((a, b) => Math.abs(a.x - 278) - Math.abs(b.x - 278))[0]; if (f) Object.assign(f, { type: k, level: 1, hits: 0, charge: 0 }); else { const s = run.pegs.find(p => p.type === k && (p.level || 1) < 3); if (s) s.level = (s.level || 1) + 1; } } };
const shoot = (run, pw) => {
  api.launchFromPlunger(Math.min(1, pw + (Math.random() - 0.5) * 0.06));
  for (let t = 0; run.balls.length && t < 1500; t++) { api.stepPhysics(1 / 60); clr(run); }
  run.balls.length = 0;
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const begin = (mode, st, mb) => { api.save.gems = 9e6; api.DC = d => ({ ...d, stage: st, marble: mb, bills: [1], relics: api.RELICS.filter(r => !r.unlockWave).sort(() => Math.random() - 0.5).slice(0, 2).map(r => r.id) }); api.startStage(st.id, mode); const r = api.run; if (mode === 'campaign') r.stage = { ...r.stage, bills: r.stage.bills.map(() => 1) }; r.lesson = null; r.mutator = null; return r; };
const heat = {};
function power(st, mb, mode) { // 先試七個力道，記這張台哪個最賺
  const key = st.id + mb.id; if (heat[key]) return heat[key];
  let best = 0, top = -1;
  for (let i = 0; i < 7; i++) { const r = begin(mode, st, mb); place(r); for (let k = 0; k < 6; k++) { r.dropsLeft = 50; shoot(r, 0.3 + i * 0.1); } if (r.cash > top) { top = r.cash; best = 0.3 + i * 0.1; } }
  return (heat[key] = best);
}
// SMART=1：認真打的玩家。同一批零件試 10 種擺法（有的先疊星）和力道，各試射 5 顆，挑最賺的那種再開打
const SKIP = new Set(['stage', 'theme', 'marble', 'week', 'simRng', 'lesson', 'boardEv', 'offer', 'balls', 'particles', 'coins', 'pillars', 'lands', 'rings', 'popups']);
function smartPlace(run, pw) {
  const snap = () => JSON.stringify(Object.fromEntries(Object.entries(run).filter(([k, v]) => !SKIP.has(k) && typeof v !== 'function')));
  const back = t => { Object.assign(run, JSON.parse(t)); run.balls.length = 0; clr(run); };
  const start = snap(); let best = start, top = -1, power = pw;
  for (let i = 0; i < 10; i++) {
    back(start);
    const stack = i % 2;
    for (const k in run.inventory) while (run.inventory[k] > 0) {
      run.inventory[k]--; if (k === 'plank') continue;
      const same = run.pegs.find(p => p.type === k && (p.level || 1) < 3), hole = pick(run.pegs.filter(p => p.type === 'empty'));
      if (same && (stack || !hole)) same.level = (same.level || 1) + 1; else if (hole) Object.assign(hole, { type: k, level: 1, hits: 0, charge: 0 });
    }
    const set = snap(), p = Math.min(1, Math.max(0.2, pw + (i % 5 - 2) * 0.06));
    run.dropsLeft = 50; const c0 = run.cash;
    for (let k = 0; k < 5; k++) shoot(run, p);
    if (run.cash - c0 > top) { top = run.cash - c0; best = set; power = p; }
  }
  back(best); run.waveHold = 0; run.gameOver = false;
  return power;
}
function game(mode, st, mb) {
  let pw = power(st, mb, mode); const run = begin(mode, st, mb), out = []; let w = -1;
  for (let g = 0; g < 300 && !run.gameOver; g++) { run.eventsSeen = 99; run.eventOpen = null; if (run.wave !== w) { w = run.wave; if (process.env.SMART) pw = smartPlace(run, pw); else place(run); } shoot(run, pw); out[w] = run.cash; if (run.dropsLeft <= 0 && run.wave === w && !run.gameOver) { run.waveHold = 0; api.checkWaveAdvance(); if (run.wave === w && !run.gameOver && run.dropsLeft <= 0) break; } }
  return out;
}
const q = (a, f) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * f)] || 0;
let pass = 0; const S3 = [0, 0, 0]; const P = Math.max(n, api.dayPower());
const C = [], D = [], BY = {}, front = api.STAGES[Math.min(n, 29)], own = api.MARBLES.find(m => m.id === api.save.equippedMarble), pool = n < 12 ? Math.max(5, n) : 30;
while (Date.now() < end) { if (!process.env.DAY) C.push(game('campaign', front, own)); for (let i = 0; i < 2; i++) { const st = api.STAGES[Math.floor(Math.random() * pool)], o = game('daily', st, pick(api.MARBLES.filter(m => !m.gift))); D.push(o); { const B = api.dailyBills(P, st.id)[0]; [1, 2, 3].forEach((x, i) => { if ((o[0] || 0) >= B * x) S3[i]++; }); } (BY[st.id] ??= []).push(o[0] || 0); } }
const row = (a, k) => Array.from({ length: k }, (_, w) => [0.25, 0.5, 0.75].map(f => q(a.map(x => x[w] || 0), f)).join('/')).join('  ');
console.log(`n${n} 主線第${front.id + 1}關 ${C.length}局`, row(C, 5), '| 帳單', front.bills.join());
console.log(`n${n} 每日 ${D.length}局`, row(D, 1), `進度${P} 過/倍/參 ${S3.map(x => Math.round(x / D.length * 100)).join('/')}%`);
console.log(`n${n} 各關中位`, Object.entries(BY).map(([k, a]) => `${+k + 1}:${q(a, 0.5)}`).join(' '));
if (process.env.OUT) D.forEach(o => appendFileSync(process.env.OUT, `${n} ${o.join(' ')}\n`));
process.exit(0);
