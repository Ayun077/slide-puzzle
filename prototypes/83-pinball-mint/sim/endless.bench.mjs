// 無盡千本：同一個機器人一路打到底，記每波賺多少，再照「真人＝機器人幾倍」換算能撐到第幾波
// 用法：GEAR=max|mid SECT=隨便|風車|太鼓|神籤 node sim/endless.bench.mjs <局數> <波數>；每局印一列原始數字（每波賺的錢，不含超額紅利），最後印換算後的波數
// 帳單只是門檻、不扣錢，錢一路累積；每三波換一張台，盤面上的零件會清掉
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let G = readFileSync(new URL('game.js', R), 'utf8');
const rep = (a, b) => { if (!G.includes(a)) throw Error('no ' + a.slice(0, 50)); G = G.replace(a, () => b); };
rep('globalThis.__SHOWA_HEADLESS.api = {', 'globalThis.__SHOWA_HEADLESS.api = { checkWaveAdvance, BRANCHES,');
rep('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run); return; }');
rep('if (run.cash < waveBill && !run.week) {', 'if (false) {');            // 不破產，打滿指定波數
rep('if (surplus > 0 && !run.week && run.wave + 1 <', 'if (false && run.wave + 1 <'); // 超額紅利跟倍數有關，事後再算
const T0 = Date.now(), SECS = +process.env.SECS || 1e9; // SECS：到時間就停，印出已打完的局
const N = +process.argv[2], W = +process.argv[3], sect = process.env.SECT || '隨便', MAX = process.env.GEAR !== 'mid';
const api = loadShowaHeadless(G, readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(MAX ? 29 : 12).keys()] } });
if (MAX) { api.fillFullSave(); Object.assign(api.save, { mainCharms: [], giftParts: [], artifacts: [], equippedMarble: 'shogun' }); api.save.marbleSouls.shogun = ['sakura', 'jade', 'koban']; }
else { // 剛開放無盡（過 12 關）的人：改造 6 級、陰陽雙核珠、沒有魂
  Object.assign(api.save.upgrades, { nudgeCap: 1, extraDrops: 1, tulipBoost: 1, tulipOpening: 1, edgeSpring: 1, starForge: 1 });
  Object.assign(api.save, { unlockedMarbles: ['brass', 'taichi'], equippedMarble: 'taichi', mainCharms: [], giftParts: [] });
}
const S = { 風車: [['split'], ['gold', 'abacus'], ['kazaguruma', 'maneki', 'koi_nobori']], 太鼓: [['mult'], ['torii', 'gold'], ['heavy_anvil', 'hikeshi_matoi']], 神籤: [['omikuji'], ['recycle', 'torii'], ['lucky_dice', 'kadomatsu']], 隨便: null }[sect];
const gen = { mult: 7, split: 7, gold: 6, abacus: 5, fan: 5, torii: 5, omikuji: 5, gong: 5 };
const score = p => { const k = p.kind === 'part' ? p.key : p.kind === 'relic' ? p.relic.id : ''; if (S) { if (S[0].includes(k)) return 30; if (S[1].includes(k)) return 20 - S[1].indexOf(k); if (S[2].includes(k)) return 25; } return p.kind === 'relic' ? 8 : p.kind === 'part' ? gen[k] || 3 : 4; };
const shoot = (run, pw) => { run.speed = 3; // 三倍速只是每步多走幾小步，軌跡一樣
  api.launchFromPlunger(Math.max(0.22, Math.min(1, pw)));
  for (let t = 0; run.balls.length && t < 1500; t++) {
    const b = run.balls.reduce((a, x) => (x.inPlay && !x.nudged && x.y > 250 && (!a || x.val > a.val) ? x : a), null);
    if (b && b.val > 40 && run.nudgesLeft > 0 && run.nudgeCd <= 0) api.nudgeCabinet(1);
    api.stepPhysics(1 / 60);
    for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0;
  }
  run.balls.length = 0;
};
// 每張台先試 60 顆：哪些孔熱、哪個力道好
const CACHE = process.env.CACHE ? `${process.env.CACHE}-${MAX ? 'max' : 'mid'}.json` : ''; // 試好的力道存起來共用
const heat = CACHE && existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
for (let id = 0; id < Math.ceil(W / 3); id++) {
  if (heat[id]) continue;
  const h = {}, sum = {};
  api.DRAFT = null; api.save.gems = 9e6; api.startStage(id, 'campaign');
  const r = api.run; r.mutator = null; r.stage = { ...r.stage, bills: r.stage.bills.map(() => 1e12) };
  for (let i = 0; i < 12; i++) for (let k = 0; k < (+process.env.TRY || 4); k++) {
    r.dropsLeft = 50; r.nudgesLeft = 0; const c = r.cash; api.launchFromPlunger(0.25 + i * 0.066 + (Math.random() - 0.5) * 0.06); const b = r.balls[0];
    for (let t = 0; r.balls.length && t < 1500; t++) api.stepPhysics(1 / 60);
    if (b) for (const p in b.pegHits) h[p] = (h[p] || 0) + b.pegHits[p];
    r.balls.length = 0; sum[i] = (sum[i] || 0) + r.cash - c;
  }
  heat[id] = { h, best: 0.25 + 0.066 * +Object.entries(sum).sort((a, b) => b[1] - a[1])[0][0] };
}
if (CACHE) { writeFileSync(CACHE, JSON.stringify(heat)); }
console.error('試力道 ' + ((Date.now() - T0) / 1000).toFixed(0) + ' 秒');
const outs = [];
for (let n = 0; n < N && (Date.now() - T0) / 1000 < SECS; n++) {
  api.DRAFT = (picks, r) => { const p = picks.sort((a, b) => score(b) - score(a))[0]; if (!p) return; if (p.road) r.sect = p.road; if (p.kind === 'part') r.inventory[p.key] = (r.inventory[p.key] || 0) + p.amt; else if (p.kind === 'relic') api.grantRelic(p.relic.id); };
  api.save.gems = 9e6; api.startStage(0, 'endless'); const run = api.run, got = []; run.mutator = null;
  let last = 0;
  for (let g = 0; g < 2000 && run.wave < W && !run.gameOver; g++) {
    const { h, best } = heat[Math.floor(run.wave / 3)], by = (a, b) => (h[b.id] || 0) - (h[a.id] || 0);
    for (const k in run.inventory) while (k !== 'plank' && run.inventory[k] > 0) {
      const free = run.pegs.filter(p => p.type === 'empty').sort(by)[0], same = run.pegs.filter(p => p.type === k && (p.level || 1) < 3).sort(by)[0];
      if (same) same.level = (same.level || 1) + 1; else if (free) { free.type = k; free.level = 1; free.hits = 0; free.charge = 0; } else break;
      run.inventory[k]--;
      for (const p of run.pegs) if (p.level >= 3 && !p.branch && api.BRANCHES[p.type]) p.branch = 'a';
    }
    const w = run.wave; run.eventsSeen = 99;
    shoot(run, best + (Math.random() - 0.5) * 0.08);
    if (run.dropsLeft <= 0 && run.wave === w) { run.waveHold = 0; api.checkWaveAdvance(); if (run.wave === w) break; }
    if (run.wave !== w) { got.push(Math.round(run.cash - last)); last = run.cash; }
  }
  outs.push(got); console.log('G' + JSON.stringify({ gear: MAX ? 'max' : 'mid', sect, got })); console.error(`第${n + 1}局 ${((Date.now() - T0) / 1000).toFixed(0)} 秒 ${got.length} 波`);
}
// 換算：真人隨便打＝機器人 4.5 倍、湊流派 7 倍（主線第 30 關的校準，套到新手可能偏高）；GROW=1.55,1.6 試別的漲幅
const reach = (g, m, gr) => { let c = 0; for (let w = 0; w < g.length; w++) { c += g[w] * m; const b = 1200 * gr ** w; if (c < b) return w; c += Math.min(b * 0.35, (c - b) * 0.15); } return g.length; };
for (const gr of (process.env.GROW || '1.55').split(',').map(Number)) for (const m of [1, 4.5, 7]) { const r = outs.map(g => reach(g, m, gr)).sort((a, b) => a - b); console.log(`漲幅 ${gr} 倍率 ${m}：撐到 ${r[0]}／${r[(r.length - 1) >> 1]}／${r[r.length - 1]} 波（最少／中位／最多）`); }
process.exit(0);
