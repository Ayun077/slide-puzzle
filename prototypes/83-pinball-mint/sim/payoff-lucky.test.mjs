// 2026-12-17 還清瞬間的演出、幸運釘換位
// node sim/payoff-lucky.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const load = () => loadShowaHeadless(GAME, HTML, {
  save: { tutorialDone: true, playerName: 'test', gems: 9999, clearedStages: [0, 1, 2, 3, 4, 5] }
});
const DT = 1 / 60;

// ---- 還清演出 ----
{
  const api = load();
  api.startStage(3, 'campaign');
  const run = api.run;
  const bill = api.currentWaveBill();
  run.cash = bill - 10;
  check(api.stepPayoff(DT) === 1 && !run.payShow, '沒有珠子快落袋時不放慢');
  const ball = { inPlay: true, x: 279, y: 640, vy: 300, val: 500 };
  run.balls.push(ball);
  let t = 0;
  while (api.stepPayoff(DT) < 1 && t < 5) t += DT;
  check(t > 0.3 && t <= 0.46, `快還清時放慢 ${t.toFixed(2)} 秒（上限 0.45）`);
  check(api.stepPayoff(DT) === 1, '同一波不會放慢第二次');
  run.cash = bill;
  api.stepPayoff(DT);
  check(!!run.payShow, '還清那一刻蓋大印');
  run.payShow = null;
  run.cash = bill * 2;
  api.stepPayoff(DT);
  check(!run.payShow, '同一波只蓋一次');
  run.wave += 1;
  run.cash = api.currentWaveBill() + 1;
  api.stepPayoff(DT);
  check(!run.payShow, '新的一波開始時錢已經夠，不演');
}
{
  const api = load();
  api.startStage(3, 'campaign');
  api.run.cash = 0;
  api.run.balls.push({ inPlay: true, x: 279, y: 640, vy: 300, val: 1 });
  check(api.stepPayoff(DT) === 1, '差很多時不放慢');
}

// ---- 幸運釘換位 ----
{
  const api = load();
  api.startStage(3, 'campaign');
  const run = api.run;
  const ids = () => run.pegs.filter(p => p.lucky).map(p => p.id).join();
  const n = run.pegs.filter(p => p.lucky).length;
  const a = ids();
  api.moveLuckyPegs();
  const b = ids();
  check(n > 0 && a !== b && run.pegs.filter(p => p.lucky).length === n, `${n} 根都換位，數量不變`);
  check(run.pegs.every(p => !p.lucky || p.type !== 'empty'), '不會換到空孔');
  run.balls.push({ inPlay: true });
  api.moveLuckyPegs();
  check(ids() === b, '場上還有珠子時不換');
  run.balls.length = 0;
  run.pegs.find(p => p.lucky).lucky = false;
  api.moveLuckyPegs();
  check(run.pegs.filter(p => p.lucky).length === n - 1, '撞掉的不補');
  // 真的打一顆，落袋後要換
  const c = ids();
  let moved = false;
  for (let s = 0; s < 3 && !moved; s++) {
    api.launchFromPlunger(0.5 + s * 0.1);
    for (let i = 0; i < 4000 && run.balls.length; i++) api.stepPhysics(1 / 120);
    moved = ids() !== c;
  }
  check(moved, '實際打完一顆後有換位');
}
console.log(fail ? `失敗 ${fail} 項` : '全部通過');
process.exit(fail ? 1 : 0);
