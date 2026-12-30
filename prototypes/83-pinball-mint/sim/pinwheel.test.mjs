// 六葉風車「順風」：分裂過的珠子撞到別的風車，幣值增加；同一個風車不重複給
// 用法：node sim/pinwheel.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';

const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 'test' } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

api.startStage(0, 'campaign');
const run = api.run;
const socks = run.pegs.filter(p => p.type !== 'pin');
const [w1, w2] = [socks.find(p => p.x === 185 && p.y === 345), socks.find(p => p.x === 371 && p.y === 345)];
socks.forEach(p => { p.type = 'empty'; p.lucky = false; });
w1.type = w2.type = 'split';

// 把珠子放到風車正上方往下撞一次，回傳撞前撞後的幣值與球數
function hit(b, peg) {
  run.balls.length = 0;
  run.balls.push(b);
  Object.assign(b, { x: peg.x, y: peg.y - peg.r - b.r - 2, vx: 0, vy: 200, pegCd: {} });
  const v = b.val, n0 = b.pegHits[peg.id] || 0;
  for (let i = 0; i < 60 && (b.pegHits[peg.id] || 0) === n0; i++) api.stepPhysics(1 / 120);
  if ((b.pegHits[peg.id] || 0) !== n0 + 1) throw Error('沒撞到');
  return { add: b.val - v, balls: run.balls.length };
}

run.dropsLeft = 5;
api.launchFromPlunger(0.6);
const ball = run.balls[0];
ball.inPlay = true; ball.val = 100;
ok(hit(ball, w1).balls === 2, '第一次撞風車：分裂成兩顆');
const clone = run.balls.find(b => b !== ball);
const again = hit(ball, w1);
ok(again.balls === 1 && again.add === 0, '再撞同一個風車：不分裂、也不加值');
const other = hit(ball, w2);
ok(other.balls === 1 && other.add === Math.round(api.PINWHEEL_WIND * api.WIND_SHARE), `撞別的風車：幣值 +${other.add}`);
ok(hit(ball, w2).add === 0, '同一個風車的順風只給一次');
ok(hit(clone, w1).add === 0, '分出來的珠子再碰原本那個風車：不加值');
w2.level = 2;
const v0 = clone.val, star = hit(clone, w2).add;
ok(star === Math.round(Math.min(api.PINWHEEL_WIND * 1.75 * api.WIND_SHARE, v0 * api.WIND_CAP)), `分出來的珠子撞 ★2 風車：幣值 +${star}`);
const w3 = socks.find(p => p !== w1 && p !== w2); w3.type = 'split'; w3.level = 3; clone.val = 10;
ok(hit(clone, w3).add === 5, '便宜的珠子：順風最多加幣值的一半');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
