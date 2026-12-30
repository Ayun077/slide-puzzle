// 首領的規則真的會發生：買滿改造也一樣（2026-12-30：以前買了「花見先開」，封邊袋和中央減半整局都不會發生）
// node sim/boss-rule.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const G = readFileSync(new URL('game.js', R), 'utf8'), H = readFileSync(new URL('index.html', R), 'utf8');
const full = { wrenchUses: 2, tulipBoost: 3, nudgeCap: 3, edgeSpring: 0, starForge: 2, draftSlots: 2, extraDrops: 3, startRelic: 0, linkReach: 2, tulipOpening: 2, doubleDraft: 2, lossRefund: 3 };
for (const [name, upgrades] of [['沒買改造', {}], ['買滿改造', full]]) {
  const api = loadShowaHeadless(G, H, { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades, clearedStages: [...Array(29).keys()] } });
  const start = id => { api.save.gems = 9e6; api.startStage(id, 'campaign'); const run = api.run; run.mutator = null; run.relicLevels = {}; run.relics = []; return run; };
  const land = (run, x, o = {}) => { // 一顆價值 100 的珠掉進 x 那一袋，回傳多了多少錢
    run.balls.length = 0; run.dropsLeft = 9; run.centerN = 0; api.launchFromPlunger(0.6); run.balls.length = 1;
    Object.assign(run.balls[0], { inPlay: true, x, y: 900, vx: 0, vy: 60, val: 100, taxed: true, taxDue: false, hasRecycle: false, recycleLeft: 0, combos: 0 }, o);
    const c = run.cash; api.stepPhysics(1 / 120); return run.cash - c;
  };
  for (const id of [8, 14, 23]) { const run = start(id), a = land(run, 60), b = land(run, 500); run.relicLevels = { kitsune_mask: 1 }; run.relics = ['kitsune_mask']; const m = land(run, 60); ok(a === 0 && b === 0 && m >= 500, `${name} 第 ${id + 1} 關：最外側兩袋 $${a}、$${b}，有狐面 $${m}`); }
  for (const id of [11, 17]) { const run = start(id), shut = run.tulipOpen, a = land(run, 278); run.tulipOpen = 1; const o = land(run, 278); ok(shut === 0 && o > a * 1.9, `${name} 第 ${id + 1} 關：花瓣闔上開局，中央 $${a}，開了 $${o}`); }
  for (const id of [2, 14, 20]) {
    const run = start(id), a = land(run, 200), t = land(run, 200, { taxDue: true });
    const cross = combos => { run.balls.length = 0; run.dropsLeft = 9; api.launchFromPlunger(0.6); run.balls.length = 1; const b = run.balls[0]; Object.assign(b, { inPlay: true, x: 278, y: 399, vx: 0, vy: 300, combos, taxed: false }); for (let i = 0; i < 9 && !b.taxed; i++) api.stepPhysics(1 / 120); return b.taxed && b.taxDue; };
    ok(Math.abs(t - a * 0.8) <= 1 && cross(1) && !cross(2), `${name} 第 ${id + 1} 關：沒撞滿 2 下 $${a} → $${t}，撞滿放行`);
  }
}
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
