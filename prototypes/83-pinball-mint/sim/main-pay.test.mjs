// 主線專用的彈珠落袋加成（mainPay）：只在主線生效，有排名的模式照舊用 payMult
// 用法：node sim/main-pay.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
function land(mid, mode) { // 一顆幣值 1000 的珠直接掉進第 2 袋，回傳每 1 倍袋口賺多少
  const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()], unlockedMarbles: [mid, 'brass'], equippedMarble: mid } });
  api.startStage(0, mode);
  const run = api.run;
  run.mutator = null; run.pegs = []; run.movers = []; run.tulipOpen = 0; run.relics = []; run.relicLevels = {};
  api.launchFromPlunger(0.5);
  run.balls.length = 1;
  const b = run.balls[0], slotW = (534 - 22) / 5;
  Object.assign(b, { inPlay: true, x: 22 + slotW * 1.5, y: 690, vx: 0, vy: 200, val: 1000 });
  const c0 = run.cash;
  for (let i = 0; i < 240 && run.balls.length; i++) api.stepPhysics(1 / 60);
  return (run.cash - c0) / 1000 / (run.stage.slots[1] + run.marble.slotAdd);
}
for (const [mid, main, rest] of [['koban', 1.55, 1.3], ['amber', 1.3, 1.05], ['goyo', 2.15, 1.3], ['kinshachi', 2.25, 1.5], ['shogun', 1.55, 1.5], ['lucky7', 1.55, 1.55]]) {
  const a = land(mid, 'campaign'), e = land(mid, 'endless');
  ok(Math.abs(a - main) < 0.05, `${mid} 主線落袋 x${a.toFixed(2)}`);
  ok(Math.abs(e - rest) < 0.05, `${mid} 無盡落袋 x${e.toFixed(2)}`);
}
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
