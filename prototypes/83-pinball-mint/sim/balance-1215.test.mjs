// 2026-12-15 平衡：分身加值六成、太鼓同珠只倍乘一次、拍台要付代價
// 用法：node sim/balance-1215.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 'test', gems: 9999, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
api.startStage(0, 'campaign');
const run = api.run;
const socks = run.pegs.filter(p => p.type !== 'pin');
socks.forEach(p => { p.type = 'empty'; p.lucky = false; });
const peg = socks.find(p => p.x === 185 && p.y === 345);
run.relics = []; run.relicLevels = {};
run.dropsLeft = 5;
api.launchFromPlunger(0.6);
const ball = run.balls[0];
ball.inPlay = true;
function hit(type, level) {
  peg.type = type; peg.level = level;
  run.balls.length = 0; run.balls.push(ball);
  Object.assign(ball, { x: peg.x, y: peg.y - peg.r - ball.r - 2, vx: 0, vy: 200, pegCd: {} });
  const v = ball.val, n0 = ball.pegHits[peg.id] || 0;
  for (let i = 0; i < 60 && (ball.pegHits[peg.id] || 0) === n0; i++) api.stepPhysics(1 / 120);
  if ((ball.pegHits[peg.id] || 0) !== n0 + 1) throw Error('沒撞到');
  return ball.val - v;
}
ball.val = 100; ball.pegHits = {};
ok(hit('gold', 1) === 18, '沒分裂的珠子撞小判砧：+18');
ball.thin = true; ball.pegHits = {};
ok(hit('gold', 1) === Math.round(18 * api.SPLIT_SHARE), '分裂過的珠子撞小判砧：打六折');
ball.thin = false; ball.val = 100; ball.pegHits = {};
ok(hit('mult', 3) === 45, '★3 太鼓第一下（單機）：x1.45');
ok(hit('mult', 3) === 0, '同一面太鼓第二下：只彈飛，不再倍乘');

ball.val = 1000; run.nudgesLeft = 3; ball.inPlay = true;
const tap = dir => { run.nudgeCd = 0; api.nudgeCabinet(dir); return ball.val; };
const mid = (22 + 536) / 2;
Object.assign(ball, { x: 120, y: 300, vx: 0, vy: 50, nudged: false });
ok(tap(-1) === 1000 && run.nudgesLeft === 2, '拍台不扣幣值，只用掉一次');
ok(ball.nudged && ball.vx > 0 && ball.x < mid, '拍哪一側都一樣：珠子往正中央偏');
tap(1); tap(1); tap(1);
ok(ball.val === 1000 && run.nudgesLeft === 0, '次數用完就不能拍，沒有故障');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
