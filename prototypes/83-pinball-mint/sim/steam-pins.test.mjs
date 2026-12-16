// 箱根湯煙：兩側蒸氣區要有細釘可撞，又不能卡珠；名台與對戰的盤面不能變
// 用法：node sim/steam-pins.test.mjs [另一份 game.js，只印撞擊數做比較]
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), old = process.argv[2];
const api = loadShowaHeadless(readFileSync(old || new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const inSteam = p => (p.x < 100 || p.x > 458) && p.y > 250 && p.y < 560;
for (const id of [12, 13, 14]) {
  api.save.gems = 9e6; api.startStage(id, 'campaign');
  const pins = api.run.pegs.filter(p => p.type === 'pin' && inSteam(p));
  const L = pins.filter(p => p.x < 278).length, Rn = pins.length - L;
  let balls = 0, hits = 0, cash = 0, slow = 0;
  for (const mid of ['iron', 'taichi', 'glass']) {
    api.run.marble = api.MARBLES.find(m => m.id === mid);
    for (let i = 0; i < 200; i++) {
      const run = api.run; run.dropsLeft = 50; run.gameOver = false; run.cash = 0;
      const ids = new Set(run.pegs.filter(p => p.type === 'pin' && inSteam(p)).map(p => p.id));
      api.launchFromPlunger(0.25 + 0.75 * (i / 200));
      const b = run.balls[0]; let t = 0;
      while (run.balls.length && t < 60) { api.stepPhysics(1 / 60); t += 1 / 60; for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0; }
      run.balls.length = 0; slow = Math.max(slow, t); cash += run.cash;
      if (b.steamCount) { balls += 1; for (const k in b.pegHits) if (ids.has(+k)) hits += b.pegHits[k]; }
    }
  }
  console.log(`   第 ${id + 1} 關 蒸氣區細釘 左${L} 右${Rn}｜進蒸氣的珠 ${balls}/600，每顆在蒸氣裡撞 ${(hits / balls).toFixed(2)} 下｜平均進帳 ${(cash / 600).toFixed(0)}｜最久 ${slow.toFixed(1)} 秒`);
  if (!old) {
    ok(L >= 3 && Rn >= 3, `第 ${id + 1} 關兩側都有釘可撞`);
    ok(slow < 45, `第 ${id + 1} 關不會卡珠`);
    for (const mode of ['versus', 'weekly']) ok(api.addSteamPins(api.STAGES[id].buildPegs(), api.STAGES[id], mode).length === api.STAGES[id].buildPegs().length, `第 ${id + 1} 關 ${mode} 盤面不變`);
  }
}
if (!old) console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
