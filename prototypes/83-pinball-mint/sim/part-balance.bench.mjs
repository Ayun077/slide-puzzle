// 零件與彈珠強弱：同一張盤、同樣 5 個孔全裝同一款零件，各打 N 顆，量每次發射平均賺多少
// 用法：node sim/part-balance.bench.mjs <關卡,..> <珠:級,..> <星數,..> <每組發射數> [混搭]
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'),
  { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
const ids = process.argv[2].split(',').map(Number);
const mar = process.argv[3].split(',').map(s => s.split(':'));
const stars = process.argv[4].split(',').map(Number);
const N = Number(process.argv[5]);
const KINDS = process.env.KINDS ? process.env.KINDS.split(',') : ['empty', 'gold', 'split', 'mult', 'piggy', 'magnet', 'recycle', 'gong', 'abacus', 'fan', 'lantern', 'torii', 'omikuji', 'saisen', 'dohyo', 'split+gold', 'gold+mult'];
// 風車放最熱的孔、其餘 4 孔裝別的：看風車的連動
const FX = ['particles', 'popups', 'rings', 'coins', 'pillars'];
// 帳單設成天文數字，盤面事件會照比例發 50 萬、蓋掉零件的差別，所以每格都關掉 boardEv
function begin(id, mid) {
  api.save.gems = 9e6;
  api.startStage(id, 'campaign');
  const run = api.run;
  run.stage = { ...run.stage, bills: run.stage.bills.map(() => 1e12) };
  run.mutator = null;
  if (run.marble.id !== mid) throw Error('marble ' + run.marble.id);
  return run;
}
function shoot(run) {
  run.dropsLeft = 50; run.boardEv = null;
  api.launchFromPlunger(0.25 + Math.random() * 0.75);
  let t = 0;
  while (run.balls.length && t < 30) { run.boardEv = null; api.stepPhysics(1 / 60); t += 1 / 60; for (const q of FX) run[q].length = 0; }
  run.balls.length = 0;
}
const out = {};
for (const [mid, lv] of mar) for (const star of stars) for (const id of ids) {
  api.save.marbleLv = { [mid]: Number(lv || 0) };
  api.save.unlockedMarbles = [mid, 'brass'];
  api.save.equippedMarble = mid;
  // 先量哪 5 個孔最常被撞
  let run = begin(id, mid);
  const heat = {};
  for (let k = 0; k < 120; k++) {
    run.dropsLeft = 50; run.boardEv = null;
    api.launchFromPlunger(0.25 + Math.random() * 0.75);
    const b = run.balls[0]; let t = 0;
    while (run.balls.length && t < 30) { run.boardEv = null; api.stepPhysics(1 / 60); t += 1 / 60; for (const q of FX) run[q].length = 0; }
    run.balls.length = 0;
    for (const p in b.pegHits) heat[p] = (heat[p] || 0) + b.pegHits[p];
  }
  for (const kind of KINDS) {
    run = begin(id, mid);
    const ks = kind.split('+');
    run.pegs.filter(p => p.type !== 'pin').sort((a, b) => (heat[b.id] || 0) - (heat[a.id] || 0)).slice(0, 5)
      .forEach((p, i) => { p.type = ks[i % ks.length]; p.level = star; p.hits = 0; p.charge = 0; });
    const c0 = run.cash;
    for (let k = 0; k < N; k++) { if (k % 10 === 0) run.pegs.forEach(p => { p.charge = 0; }); shoot(run); }
    const key = `${mid}:${lv || 0} ★${star}`;
    ((out[key] = out[key] || {})[kind] = out[key][kind] || []).push((run.cash - c0) / N);
  }
}
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
console.log('每次發射平均進帳'.padEnd(10), KINDS.join(' '));
for (const k in out) console.log(k.padEnd(14), KINDS.map(x => String(Math.round(avg(out[k][x]))).padStart(5)).join(' '));
