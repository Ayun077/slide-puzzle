// 會打的玩家：先試出這關最賺的力道、零件集中疊星、看準才拍。量的是「認真打」會不會碾壓，跟 stage-play 的亂打互補
// 用法：node sim/stage-expert.bench.mjs <珠:級,..> <關,..> <局數> <升級程度0..1> [另一份 game.js 的路徑，拿來比舊版]
// 環境變數 FAM=1：補給刻意湊流派
// 印出每一波結束時「累計營收 ÷ 當波帳單」的中位數與後段班（第 25 百分位）；不會破產，所以看得到每一波
import { readFileSync } from 'node:fs';
const R = new URL('../', import.meta.url).href;
const { loadShowaHeadless } = await import(R + 'sim/headless.mjs');
let G = readFileSync(process.argv[6] || new URL(R + 'game.js'), 'utf8');
const HTML = readFileSync(new URL(R + 'index.html'), 'utf8');
const rep = (a, b) => { if (!G.includes(a)) throw Error('no ' + a.slice(0, 40)); G = G.replace(a, () => b); };
rep('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run, grantRelic, currentWaveBill); return; }');
rep('(run.eventsSeen || 0) < 2 && Math.random() < 0.50', 'false');
const mar = process.argv[2].split(',').map(s => s.split(':'));
const ids = process.argv[3].split(',').map(Number);
const N = Number(process.argv[4]), U = Number(process.argv[5]), OPEN = true;
const max = { wrenchUses: 3, tulipBoost: 3, nudgeCap: 3, edgeSpring: 2, starForge: 2, draftSlots: 2, extraDrops: 3, startRelic: 2, magnetField: 2, tulipOpening: 2, discountDraft: 2, feeRebate: 3 };
const ups = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, Math.round(v * U)]));
const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades: ups, clearedStages: [...Array(29).keys()] } });
const rank = { mult: 9, split: 8, gold: 7, omikuji: 7, abacus: 6, gong: 6, torii: 6, fan: 5, lantern: 5, piggy: 5, saisen: 4, dohyo: 4, recycle: 3, magnet: 3, plank: 0 };
api.DRAFT = (picks, run, grant, bill) => {
  const sc = p => p.kind === 'relic' ? 8 : p.kind === 'part' ? rank[p.key] : p.kind === 'passive_pins' ? 6 : 7;
  // FAM=1：刻意湊流派——補給有能湊到第 2、3 種的零件就優先拿
  const fb = p => { if (!process.env.FAM || p.kind !== 'part') return 0; const f = api.FAMILIES.find(q => q.kinds.includes(p.key)); if (!f) return 0; const h = api.famKinds(f, true); return h.has(p.key) || h.size >= 3 ? 0 : h.size * 5; };
  const p = picks.sort((a, b) => sc(b) + fb(b) - sc(a) - fb(a))[0];
  if (p.kind === 'part') run.inventory[p.key] += p.amt;
  else if (p.kind === 'relic') grant(p.relic.id);
  else if (p.kind === 'passive_pins') run.basicBonus += 4;
  else if (p.kind === 'passive_balls') run.dropsLeft += 2;
  else if (p.kind === 'wild_golden_rain') run.cash += Math.round(bill() * 0.22);
  else run.inventory.mult += 2;
};
const clr = run => { for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0; };
const heat = {};
let best = 0.6;
function aim(run) { // 最值錢的珠往下掉、差一點進中央、還沒拍過才出手
  let b = null;
  for (const x of run.balls) if (x.inPlay && (!b || x.val > b.val)) b = x;
  if (!b || b.nudged || b.y < 500 || b.y > 640 || b.vy < 40) return 0;
  const d = 285 - (b.x + b.vx * 0.25);
  return Math.abs(d) > 55 && Math.abs(d) < 150 ? Math.sign(d) : 0;
}
function shoot(run) {
  api.launchFromPlunger(Math.max(0.22, Math.min(1, best + (Math.random() - 0.5) * 0.06)));
  let t = 0;
  while (run.balls.length && t < 30) { const d = run.nudgesLeft > 0 && run.nudgeCd <= 0 ? aim(run) : 0; if (d) api.nudgeCabinet(d); api.stepPhysics(1 / 60); t += 1 / 60; clr(run); }
  if (run.balls.length) run.balls.length = 0;
}
function heatOf(id) {
  if (heat[id]) return heat[id];
  const h = {};
  for (let r = 0; r < 5; r++) {
    api.startStage(id, 'campaign');
    const run = api.run;
    run.stage = { ...run.stage, bills: run.stage.bills.map(() => 1e12) };
    for (let k = 0; k < 15; k++) {
      run.dropsLeft = 50;
      api.launchFromPlunger(0.25 + Math.random() * 0.75);
      const b = run.balls[0];
      let t = 0;
      while (run.balls.length && t < 30) { api.stepPhysics(1 / 60); t += 1 / 60; clr(run); }
      if (b) for (const p in b.pegHits) h[p] = (h[p] || 0) + b.pegHits[p];
      run.balls.length = 0;
    }
  }
  return (heat[id] = h);
}
function place(run, h) {
  const by = (a, b) => (h[b.id] || 0) - (h[a.id] || 0);
  for (const k of Object.keys(run.inventory)) {
    if (k === 'plank') continue;
    while (run.inventory[k] > 0) {
      const same = run.pegs.filter(p => p.type === k && (p.level || 1) < 3).sort(by)[0];
      const free = run.pegs.filter(p => p.type === 'empty' || p.type === 'basic').sort(by)[0];
      if (same) same.level = (same.level || 1) + 1;
      else if (free) { free.type = k; free.level = 1; free.hits = 0; free.charge = 0; } else break;
      run.inventory[k]--;
    }
  }
}
for (const id of ids) {
  for (const [mid, lv] of mar) {
    api.save.gems = 9e6;
    api.save.marbleLv = { [mid]: Number(lv || 0) };
    api.save.unlockedMarbles = [mid, 'brass'];
    api.save.equippedMarble = mid;
    let h = heatOf(id);
    { // 裝上標準零件，試 12 種力道，挑平均最賺的
      let top = -1;
      for (let q = 0; q < 12; q++) {
        api.save.gems = 9e6; api.startStage(id, 'campaign');
        const run = api.run; run.stage = { ...run.stage, bills: run.stage.bills.map(() => 1e12) };
        best = 0.25 + q * 0.068;
        run.pegs.filter(p => p.type === 'empty' || p.type === 'basic').sort((a, b) => (h[b.id] || 0) - (h[a.id] || 0)).slice(0, 5).forEach((p, i) => { p.type = ['split', 'mult', 'gold', 'mult', 'gold'][i]; p.level = 1; });
        const c0 = run.cash, hh = {};
        for (let k = 0; k < 200; k++) { run.dropsLeft = 50; run.nudgesLeft = 0; shoot(run); }
        if (run.cash - c0 > top) { top = run.cash - c0; heat.best = best; }
      }
      best = heat.best;
    }
    let win = 0, waves = 0, cash = 0; const ratio = [];
    for (let n = 0; n < N; n++) {
      api.save.gems = 9e6;
      api.startStage(id, 'campaign');
      const run = api.run;
      if (run.marble.id !== mid) throw Error('marble ' + run.marble.id);
      const B = run.stage.bills;
      if (OPEN) run.stage = { ...run.stage, bills: B.map(() => 1) };
      let guard = 0, pw = -1, lastCash = 0; const rows = (globalThis.W = n ? globalThis.W : B.map(() => []));
      while (!run.gameOver && guard++ < 400) {
        if (pw !== run.wave) { if (pw >= 0) rows[pw].push(lastCash / B[pw]); pw = run.wave; place(run, h); }
        shoot(run); lastCash = run.cash;
        if (!run.balls.length && run.dropsLeft <= 0 && !run.gameOver) api.stepPhysics(1 / 60);
      }
      rows[B.length - 1].push(run.cash / B.at(-1));
      if (B.every((_, i) => rows[i].at(-1) >= 1)) win++;
      if (process.env.FAM) { globalThis.FC ||= {}; api.FAMILIES.forEach(f => { if (api.famKinds(f).size >= 3) FC[f.id] = (FC[f.id] || 0) + 1; }); globalThis.CS = (globalThis.CS || 0) + (run.chainShows || 0); }
      waves += run.wave; cash += run.cash; ratio.push(run.cash / B.at(-1));
    }
    ratio.sort((a, b) => a - b);
    const q = (a, f) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * f)] || 0;
    console.log(`${String(id + 1).padStart(2)} ${(mid + ':' + (lv || 0)).padEnd(9)} 過關${String(Math.round(100 * win / N)).padStart(3)}%  各波 ${globalThis.W.map(a => `${q(a, 0.5).toFixed(2)}(${q(a, 0.25).toFixed(2)})`).join('  ')}`);
  }
}
if (process.env.FAM) console.log('成套局數', JSON.stringify(globalThis.FC), '連鎖演出總次數', globalThis.CS);
