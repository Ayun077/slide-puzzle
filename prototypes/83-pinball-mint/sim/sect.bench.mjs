// 流派強度比較：同一個會打的玩家打完整局，只差補給挑哪一派
// 用法：node sim/sect.bench.mjs <關,..> <每派局數> [另一份 game.js] ；環境變數 SET='MUL_STEP=0.3,POT_SHARE=0.5' 覆寫常數
// GEAR=mid：養成途中；GEAR=max：天下布武印三魂、改造全滿、沒有回饋品（使用者 2026-12-25 校準用的配備），★3 會選分支、用最熱的力道；AIM=1 像名人師傅一樣瞄準本派核心；BAN=零件或小物id,.. 不拿這些（找強的原因用）；DUO=1 開局就給 6 個本派核心（配 STACK=1 就是兩台★3，量「湊成之後多強」）；STACK=1 先疊到★3 再放新的（不加是先填滿孔，幾乎湊不到★3）；RAW=1 印每局原始數字好合併
// 印出整局賺的錢（中位數）與「湊到幾個本派零件」。一成內是雜訊
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let G = readFileSync(process.argv[4] || new URL('game.js', R), 'utf8');
G = G.replace('globalThis.__SHOWA_HEADLESS.api = {', 'globalThis.__SHOWA_HEADLESS.api = { checkWaveAdvance, BRANCHES, vsTrace, vsTraceRows, marbleNow: () => marbleById(save.equippedMarble),');
G = G.replace('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run); return; }');
for (const kv of (process.env.SET || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); const re = new RegExp(`(const |, )${k} = [\\d.]+`); if (!re.test(G)) throw Error('no ' + k); G = G.replace(re, `$1${k} = ${v}`); }
G = G.replace('const m = vsMarble(o);\r\n    if (!rows)', 'const m = run.vs ? vsMarble(o) : marbleById(save.equippedMarble);\r\n    if (!rows)').replace('const m = vsMarble(o);\n    if (!rows)', 'const m = run.vs ? vsMarble(o) : marbleById(save.equippedMarble);\n    if (!rows)');
const api = loadShowaHeadless(G, readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
const MAX = process.env.GEAR === 'max';
if (MAX) { api.fillFullSave(); Object.assign(api.save, { mainCharms: [], giftParts: [], artifacts: [], equippedMarble: 'shogun' }); api.save.marbleSouls.shogun = ['sakura', 'jade', 'koban']; }
if (process.env.GEAR === 'mid') { Object.assign(api.save.upgrades, { extraDrops: 1, tulipBoost: 1, draftSlots: 1 }); api.save.unlockedMarbles = ['brass', 'jade']; api.save.equippedMarble = 'jade'; } // 養成途中：翠玉珠、三項改造各 1 級
const S = {
  風車: [['split'], ['gold', 'abacus'], ['kazaguruma', 'maneki', 'koi_nobori']],
  太鼓: [['mult'], ['torii', 'gold'], ['heavy_anvil', 'hikeshi_matoi']],
  賽錢: [['saisen'], ['dohyo', 'magnet'], ['tulip_spring', 'fuku_mallet', 'oni_gawara']],
  提燈: [['lantern'], ['fan', 'magnet'], ['kiwami_seal', 'tengu_uchiwa']],
  神籤: [['omikuji'], ['recycle', 'torii'], ['lucky_dice', 'kadomatsu']],
  銅鑼: [['gong'], ['piggy', 'split'], ['daruma_eye', 'tanuki_drum']],
  隨便: null
};
for (const k in S) if (process.env.ONLY && !process.env.ONLY.split(',').includes(k)) delete S[k]; // ONLY='賽錢,隨便' 只跑這幾派
const gen = { mult: 7, split: 7, gold: 6, abacus: 5, fan: 5, torii: 5, omikuji: 5, gong: 5 };
function score(p, s) {
  const k = p.kind === 'part' ? p.key : p.kind === 'relic' ? p.relic.id : '';
  if ((process.env.BAN || '').split(',').includes(k)) return -1;
  if (s) { if (s[0].includes(k)) return 30; if (s[1].includes(k)) return 20 - s[1].indexOf(k); if (s[2].includes(k)) return 25; }
  return p.kind === 'relic' ? 8 : p.kind === 'part' ? gen[k] || 3 : 4;
}
const ids = process.argv[2].split(',').map(Number), N = Number(process.argv[3]);
const shoot = (run, pw) => {
  api.launchFromPlunger(pw);
  for (let t = 0; run.balls.length && t < 1500; t++) {
    const b = run.balls.reduce((a, x) => (x.inPlay && !x.nudged && x.y > 250 && (!a || x.val > a.val) ? x : a), null);
    if (b && b.val > 40 && run.nudgesLeft > 0 && run.nudgeCd <= 0) api.nudgeCabinet(1);
    api.stepPhysics(1 / 60);
    for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0;
  }
  run.balls.length = 0;
};
// AIM=1：跟對戰的名人師傅一樣，推算哪個力道第一下會撞到本派核心，瞄最寬、星最高的那段；瞄不到就用最熱的力道
let aimMemo = {};
function aimAt(run, core) {
  const key = core + run.stage.id + run.pegs.map(p => p.type + (p.level || 1)).join(); if (key in aimMemo) return aimMemo[key]; aimMemo = {};
  const rows = api.vsTraceRows(api.marbleNow().r), n = 78, list = [];
  for (let i = 0; i <= n; i++) { const h = api.vsTrace(1, 0.22 + i * 0.01, null, null, rows), l = list[list.length - 1]; if (!h || !core.includes(h.type)) continue; if (l && l.id === h.id && l.b === i - 1) l.b = i; else list.push({ id: h.id, a: i, b: i, lv: h.level || 1 }); }
  const z = list.filter(x => x.b - x.a >= 2).sort((x, y) => (y.b - y.a) * y.lv - (x.b - x.a) * x.lv)[0];
  return (aimMemo[key] = z ? 0.22 + (z.a + z.b) / 2 * 0.01 : null);
}
let aimed = 0, shots = 0;
const res = {};
for (const id of ids) {
  api.DRAFT = null; api.save.gems = 9e6; api.startStage(id, 'campaign');
  let run = api.run, h = {}, best = null;
  const cache = process.env.CACHE ? `${process.env.CACHE}/sect_${id}.json` : ''; // CACHE=<資料夾>：同一份物理重複量時沿用找好的力道
  if (cache && existsSync(cache)) ({ h, best } = JSON.parse(readFileSync(cache, 'utf8'))); else {
  run.stage = { ...run.stage, bills: run.stage.bills.map(() => 1e12) };
  for (let k = 0; k < 60; k++) { run.dropsLeft = 50; run.nudgesLeft = 0; api.launchFromPlunger(0.25 + Math.random() * 0.75); const b = run.balls[0]; for (let t = 0; run.balls.length && t < 1500; t++) api.stepPhysics(1 / 60); for (const p in b.pegHits) h[p] = (h[p] || 0) + b.pegHits[p]; run.balls.length = 0; }
  if (MAX) { let top = -1; for (let i = 0; i < 12; i++) { api.startStage(id, 'campaign'); const r = api.run; r.mutator = null; r.stage = { ...r.stage, bills: r.stage.bills.map(() => 1e12) }; for (let n = 0; n < 14; n++) { r.dropsLeft = 50; r.nudgesLeft = 0; shoot(r, 0.25 + i * 0.066 + (Math.random() - 0.5) * 0.06); } if (r.cash > top) { top = r.cash; best = 0.25 + i * 0.066; } } }
  if (cache) writeFileSync(cache, JSON.stringify({ h, best })); }
  const by = (a, b) => (h[b.id] || 0) - (h[a.id] || 0);
  for (const name in S) for (let n = 0; n < N; n++) {
    api.DRAFT = (picks, r) => { const p = picks.sort((a, b) => score(b, S[name]) - score(a, S[name]))[0]; if (p.road) r.sect = p.road; if (p.kind === 'part') r.inventory[p.key] = (r.inventory[p.key] || 0) + p.amt; else if (p.kind === 'relic') api.grantRelic(p.relic.id); };
    api.save.gems = 9e6; api.startStage(id, 'campaign'); run = api.run; if (process.env.DUO && S[name]) run.inventory[S[name][0][0]] = 6;
    run.mutator = null;
    run.stage = { ...run.stage, bills: run.stage.bills.map(() => 1) };
    for (let g = 0; g < 200 && !run.gameOver; g++) {
      if (run.eventOpen) break;
      for (const k in run.inventory) while (k !== 'plank' && run.inventory[k] > 0) {
        const free = run.pegs.filter(p => p.type === 'empty').sort(by)[0], same = run.pegs.filter(p => p.type === k && (p.level || 1) < 3).sort(by)[0];
        if (free && !(process.env.STACK && same)) { free.type = k; free.level = 1; free.hits = 0; free.charge = 0; } else if (same) same.level = (same.level || 1) + 1; else break;
        run.inventory[k]--;
        if (MAX) for (const p of run.pegs) if (p.level >= 3 && !p.branch && api.BRANCHES[p.type]) p.branch = process.env.BR || 'a';
      }
      const w = run.wave, c = run.cash; run.eventsSeen = 99;
      const aim = process.env.AIM && S[name] ? aimAt(run, S[name][0]) : null; shots++; if (aim != null) aimed++;
      shoot(run, aim != null ? aim + (Math.random() + Math.random() - 1) * 0.06 : best == null ? 0.3 + Math.random() * 0.6 : best + (Math.random() - 0.5) * 0.08);
      if (run.dropsLeft <= 0 && run.wave === w) { run.waveHold = 0; api.checkWaveAdvance(); if (run.wave === w && !run.gameOver && run.dropsLeft <= 0) break; }
    }
    const r = res[name] || (res[name] = { c: [], k: 0, n: 0 });
    r.c.push(run.cash / 1000); r.n++;
    if (S[name]) r.k += run.pegs.reduce((a, p) => a + (S[name][0].includes(p.type) ? p.level || 1 : 0), 0);
  }
}
if (process.env.RAW) { console.log('RAW ' + JSON.stringify({ aim: aimed / shots, id: process.argv[2], c: Object.fromEntries(Object.entries(res).map(([k, r]) => [k, r.c.map(v => Math.round(v))])), k: Object.fromEntries(Object.entries(res).map(([k, r]) => [k, r.k / r.n])) })); process.exit(0); }
console.log(process.argv[2].padEnd(9), Object.entries(res).map(([k, r]) => { r.c.sort((a, b) => a - b); return `${k} ${r.c[r.c.length >> 1].toFixed(1)}千（後段 ${r.c[r.c.length >> 2].toFixed(1)}${S[k] ? `、${(r.k / r.n).toFixed(1)} 個` : ''}）`; }).join('  '));
