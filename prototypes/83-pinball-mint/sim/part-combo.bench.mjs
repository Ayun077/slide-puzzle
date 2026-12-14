// 零件混搭：最熱的 5 個孔裝不同組合，量每次發射平均賺多少。用來看「風車＋加值零件」會不會變成唯一解
// 用法：node sim/part-combo.bench.mjs <關卡,..> <珠:級> <星> <每組發射數> [game.js 路徑] [SPLIT_SHARE 覆寫]
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let G = readFileSync(process.argv[6] || new URL('game.js', R), 'utf8');
if (process.argv[7]) G = G.replace(/const SPLIT_SHARE = [\d.]+;/, `const SPLIT_SHARE = ${process.argv[7]};`);
const api = loadShowaHeadless(G, readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
const [mid, lv] = process.argv[3].split(':'), star = Number(process.argv[4]), N = Number(process.argv[5]);
api.save.marbleLv = { [mid]: Number(lv || 0) };
api.save.unlockedMarbles = [mid, 'brass'];
api.save.equippedMarble = mid;
// 5 個最熱的孔由上往下排：寫在前面的先碰到
const C = {
  小判5: ['gold', 'gold', 'gold', 'gold', 'gold'],
  太鼓1小判4: ['gold', 'gold', 'mult', 'gold', 'gold'],
  太鼓3小判2: ['gold', 'gold', 'mult', 'mult', 'mult'],
  風車1小判4: ['split', 'gold', 'gold', 'gold', 'gold'],
  風車3小判2: ['split', 'split', 'split', 'gold', 'gold'],
  風車1太鼓2小判2: ['split', 'gold', 'gold', 'mult', 'mult'],
  團扇2小判3: ['fan', 'gold', 'gold', 'gold', 'fan'],
  算盤3小判2: ['gold', 'gold', 'abacus', 'abacus', 'abacus']
};
const sum = {};
function shoot(run) {
  run.dropsLeft = 50;
  api.launchFromPlunger(0.25 + Math.random() * 0.75);
  const b = run.balls[0];
  let t = 0;
  while (run.balls.length && t < 30) {
    api.stepPhysics(1 / 60); t += 1 / 60;
    for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0;
  }
  run.balls.length = 0;
  return b;
}
const ids = process.argv[2].split(',').map(Number);
for (const id of ids) {
  const begin = () => {
    api.save.gems = 9e6;
    api.startStage(id, 'campaign');
    const r = api.run;
    r.mutator = null;
    r.stage = { ...r.stage, bills: r.stage.bills.map(() => 1e12) };
    return r;
  };
  let run = begin();
  const heat = {};
  for (let k = 0; k < 150; k++) { const b = shoot(run); for (const p in b.pegHits) heat[p] = (heat[p] || 0) + b.pegHits[p]; }
  for (const c in C) {
    run = begin();
    run.pegs.filter(p => p.type !== 'pin').sort((a, b) => (heat[b.id] || 0) - (heat[a.id] || 0)).slice(0, 5)
      .sort((a, b) => a.y - b.y).forEach((p, i) => { p.type = C[c][i]; p.level = star; p.hits = 0; });
    for (let k = 0; k < N; k++) shoot(run);
    sum[c] = (sum[c] || 0) + run.cash / N / ids.length;
  }
}
console.log(`${mid}:${lv} ★${star}`.padEnd(12), Object.entries(sum).map(([k, v]) => `${k} ${Math.round(v)}`).join('  '));
