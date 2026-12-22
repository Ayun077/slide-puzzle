// 改了玩法之後帳單跟不跟得上：同一個機器人打不同版本，比每一波累計賺多少
// 用法：node sim/bill-drift.bench.mjs <關id,..> <局數> [另一份 game.js] ；PICK=any 不跟流派牌（預設跟）；NONUDGE=1 不拍台；WAVES=3 只打前三波（快很多）
// 會看打擊熱區擺零件、珠子值錢才拍台；改造程度隨關卡變高。事件與今日規則關掉，減少雜訊
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let G = readFileSync(process.argv[4] || new URL('game.js', R), 'utf8');
G = G.replace('globalThis.__SHOWA_HEADLESS.api = {', 'globalThis.__SHOWA_HEADLESS.api = { checkWaveAdvance,');
G = G.replace('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run); return; }');
const HTML = readFileSync(new URL('index.html', R), 'utf8'), ids = process.argv[2].split(',').map(Number), N = +process.argv[3];
const max = { wrenchUses: 2, tulipBoost: 3, nudgeCap: 3, edgeSpring: 2, starForge: 2, draftSlots: 2, extraDrops: 3, startRelic: 2, linkReach: 2, tulipOpening: 2, doubleDraft: 2, lossRefund: 3 };
const rank = { senryo: 9, raiko: 9, mult: 8, split: 8, gold: 7, torii: 7, omikuji: 7, abacus: 6, gong: 6, fan: 5, lantern: 5, piggy: 5, saisen: 4, dohyo: 5, recycle: 4, magnet: 3, plank: 0 };
const mod = p => !['empty', 'basic', 'pin', 'plank'].includes(p.type);
for (const id of ids) {
  const u = Math.min(1, id / 24), ups = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, Math.round(v * u)]));
  const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e5, upgrades: ups, clearedStages: [...Array(Math.max(id, 4)).keys()], unlockedMarbles: ['brass', 'taichi'], equippedMarble: id > 5 ? 'taichi' : 'brass', storySeen: { prologue: 1 } } });
  const clr = r => { for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) r[q].length = 0; };
  const heat = {};
  api.startStage(id, 'campaign'); let run = api.run;
  run.stage = { ...run.stage, bills: run.stage.bills.map(() => 1e12) };
  for (let k = 0; k < 60; k++) { run.dropsLeft = 50; api.launchFromPlunger(0.25 + Math.random() * 0.75); const b = run.balls[0]; for (let t = 0; run.balls.length && t < 1500; t++) { api.stepPhysics(1 / 60); clr(run); } if (b) for (const p in b.pegHits) heat[p] = (heat[p] || 0) + b.pegHits[p]; run.balls.length = 0; }
  const by = (a, b) => (heat[b.id] || 0) - (heat[a.id] || 0);
  const val = p => ((process.env.PICK !== 'any' && p.sect ? (p.road ? 30 + Math.random() : 28) : 0) + (p.kind === 'relic' ? 8 : p.kind === 'part' ? rank[p.key] || 3 : 5)) * (p.gold ? 1.5 : 1);
  api.DRAFT = (picks, r) => picks.map(p => [val(p), p]).sort((a, b) => b[0] - a[0]).slice(0, r.wave <= (ups.doubleDraft || 0) ? 2 : 1).forEach(([, p]) => {
    if (p.road) r.sect = p.road;
    if (p.kind === 'part') r.inventory[p.key] = (r.inventory[p.key] || 0) + p.amt;
    else if (p.kind === 'relic') { api.grantRelic(p.relic.id); if (p.gold) api.grantRelic(p.relic.id); }
    else if (p.kind === 'passive_pins') r.basicBonus += 4; else if (p.kind === 'passive_balls') r.dropsLeft += 2; else r.inventory.gold = (r.inventory.gold || 0) + 2;
  });
  const outs = [];
  let B;
  for (let n = 0; n < N; n++) {
    api.save.gems = 9e5; api.startStage(id, 'campaign'); run = api.run; run.mutator = null; run.lesson = null; run.eventsSeen = 99;
    B = run.stage.bills.slice(); run.stage = { ...run.stage, bills: B.map(() => 1) };
    const out = [];
    for (let g = 0; g < 200 && !run.gameOver && run.wave < (+process.env.WAVES || 99); g++) {
      for (const k in run.inventory) while (k !== 'plank' && run.inventory[k] > 0) {
        const free = run.pegs.filter(p => p.type === 'empty').sort(by)[0], same = run.pegs.filter(p => p.type === k && (p.level || 1) < 3).sort(by)[0];
        if (free) { free.type = k; free.level = 1; free.hits = 0; free.charge = 0; } else if (same) same.level = (same.level || 1) + 1; else break;
        run.inventory[k]--;
      }
      const w = run.wave; run.eventsSeen = 99;
      api.launchFromPlunger(0.3 + Math.random() * 0.6);
      for (let t = 0; run.balls.length && t < 1500; t++) {
        const b = run.balls.reduce((a, x) => (x.inPlay && !x.nudged && x.y > 250 && (!a || x.val > a.val) ? x : a), null);
        if (!process.env.NONUDGE && b && b.val > 40 && run.nudgesLeft > 0 && !(run.nudgeCd > 0)) { b.nudged = true; api.nudgeCabinet(b.x < 278 ? 1 : -1); }
        api.stepPhysics(1 / 60); clr(run);
      }
      run.balls.length = 0; out[w] = run.cash;
      if (run.dropsLeft <= 0 && run.wave === w && !run.gameOver) { run.waveHold = 0; api.checkWaveAdvance(); if (run.wave === w && !run.gameOver && run.dropsLeft <= 0) break; }
    }
    outs.push(B.map((_, w) => out[w] ?? run.cash));
  }
  console.log(JSON.stringify({ id, B, outs }));
}
process.exit(0);
