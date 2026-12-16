// node play.mjs <珠:級,..> <關,..> <局數> <升級程度0..1> [open＝不看帳單，量總營收]
import { readFileSync } from 'node:fs';
const R = new URL('../', import.meta.url).href;
const { loadShowaHeadless } = await import(R + 'sim/headless.mjs');
let G = readFileSync(new URL(R + 'game.js'), 'utf8');
const HTML = readFileSync(new URL(R + 'index.html'), 'utf8');
const rep = (a, b) => { if (!G.includes(a)) throw Error('no ' + a.slice(0, 40)); G = G.replace(a, () => b); };
rep('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run, grantRelic, currentWaveBill); return; }');
rep("(run.eventsSeen || 0) < (run.mode === 'endless' ? 3 + Math.floor(run.wave / 4) : 3) && Math.random() < 0.70", 'false');
const mar = process.argv[2].split(',').map(s => s.split(':'));
const ids = process.argv[3].split(',').map(Number);
const N = Number(process.argv[4]), U = Number(process.argv[5]), OPEN = process.argv[6] === 'open';
const max = { wrenchUses: 2, tulipBoost: 3, nudgeCap: 3, edgeSpring: 2, starForge: 2, draftSlots: 2, extraDrops: 3, startRelic: 2, linkReach: 2, tulipOpening: 2, doubleDraft: 2, lossRefund: 3 };
const ups = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, Math.round(v * U)]));
const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades: ups, clearedStages: [...Array(29).keys()] } });
const rank = { mult: 9, split: 8, gold: 7, omikuji: 7, abacus: 6, gong: 6, torii: 6, fan: 5, lantern: 5, piggy: 5, saisen: 4, dohyo: 4, recycle: 3, magnet: 3, plank: 0 };
api.DRAFT = (picks, run, grant, bill) => {
  const sc = p => p.kind === 'relic' ? 8 : p.kind === 'part' ? rank[p.key] : p.kind === 'passive_pins' ? 6 : 7;
  const p = picks.sort((a, b) => sc(b) - sc(a))[0];
  if (p.kind === 'part') run.inventory[p.key] += p.amt;
  else if (p.kind === 'relic') grant(p.relic.id);
  else if (p.kind === 'passive_pins') run.basicBonus += 4;
  else if (p.kind === 'passive_balls') run.dropsLeft += 2;
  else if (p.kind === 'wild_golden_rain') run.cash += Math.round(bill() * 0.22);
  else run.inventory.mult += 2;
};
const clr = run => { for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0; };
const heat = {};
function shoot(run) {
  api.launchFromPlunger(0.25 + Math.random() * 0.75);
  let t = 0;
  while (run.balls.length && t < 30) { api.stepPhysics(1 / 60); t += 1 / 60; clr(run); }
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
      if (same && (!free || Math.random() < 0.6)) same.level = (same.level || 1) + 1;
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
    const h = heatOf(id);
    let win = 0, waves = 0, cash = 0; const ratio = [];
    for (let n = 0; n < N; n++) {
      api.save.gems = 9e6;
      api.startStage(id, 'campaign');
      const run = api.run;
      if (run.marble.id !== mid) throw Error('marble ' + run.marble.id);
      const B = run.stage.bills;
      if (OPEN) run.stage = { ...run.stage, bills: B.map(() => 1) };
      let guard = 0, pw = -1;
      while (!run.gameOver && guard++ < 400) {
        if (pw !== run.wave) { pw = run.wave; place(run, h); }
        shoot(run);
        if (!run.balls.length && run.dropsLeft <= 0 && !run.gameOver) api.stepPhysics(1 / 60);
      }
      if (run.wave >= B.length) win++;
      waves += run.wave; cash += run.cash; ratio.push(run.cash / B.at(-1));
    }
    ratio.sort((a, b) => a - b);
    console.log(`${String(id + 1).padStart(2)} ${mid}:${lv || 0} U${U} 過關${Math.round(100 * win / N)}% 平均波${(waves / N).toFixed(1)}/${api.STAGES[id].bills.length} 中位錢/末帳${ratio[N >> 1].toFixed(2)} 平均$${Math.round(cash / N)}`);
  }
}
