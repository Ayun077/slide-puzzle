// 2026-12-15 新零件：朱鳥居（穿過倍乘）、御神籤（抽籤）、賽錢箱（存錢、中央大當領出）、土俵（推回中央＋大當加倍率）
// 用法：node sim/new-parts.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 'test' } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

api.startStage(0, 'campaign');
const run = api.run;
const socks = run.pegs.filter(p => p.type !== 'pin');
socks.forEach(p => { p.type = 'empty'; p.lucky = false; });
const peg = socks.find(p => p.x === 185 && p.y === 345);
run.relics = []; run.relicLevels = {};
run.dropsLeft = 9;
api.launchFromPlunger(0.6);
const ball = run.balls[0];
ball.inPlay = true;
function drop(type, level, vx = 0) {
  peg.type = type; peg.level = level;
  run.balls.length = 0; run.balls.push(ball);
  Object.assign(ball, { x: peg.x, y: peg.y - peg.r - ball.r - 2, vx, vy: 200, pegCd: {}, pegHits: {}, mulHits: {} });
  const v = ball.val;
  for (let i = 0; i < 60 && !ball.pegHits[peg.id]; i++) api.stepPhysics(1 / 120);
  return { hit: !!ball.pegHits[peg.id], add: ball.val - v, vy: ball.vy };
}

ball.val = 100;
const t = drop('torii', 1);
ok(t.hit && ball.val === 145, `朱鳥居：穿過幣值 x1.45（${ball.val}）`);
ok(t.vy > 0, '朱鳥居：珠子不反彈，照樣往下');

const seen = new Set();
for (let i = 0; i < 80; i++) { ball.val = 100; drop('omikuji', 1); seen.add(ball.val); }
ok(seen.has(160) && seen.has(125) && seen.has(70), `御神籤：大吉 160／吉 125／凶 70 都抽得到（${[...seen].sort((a, b) => a - b).join('、')}）`);

run.saisenPot = 0;
ball.val = 100;
drop('saisen', 1);
ok(run.saisenPot === 30, `賽錢箱：$100 的珠子撞一次存三成（${run.saisenPot}）`);
ok(ball.val === 100, '賽錢箱：不改幣值');

ball.val = 100; ball.dohyoLv = 0;
ball.x = 150;
drop('dohyo', 1);
ok(ball.dohyoLv === 1, '土俵：珠子記上土俵印');
ok(ball.vx > 0, `土俵：左邊的珠子被推向右（vx ${Math.round(ball.vx)}）`);

// 落中央：賽錢箱領出、土俵加倍率
const slotW = (536 - 22) / 5;
run.saisenPot = 200;
const cash0 = run.cash;
run.balls.length = 0; run.balls.push(ball);
Object.assign(ball, { x: 22 + slotW * 2.5, y: 760 - 60, vx: 0, vy: 300, val: 10, dohyoLv: 1, recycleLeft: 0, hasRecycle: false, inPlay: true });
for (let i = 0; i < 60 && run.balls.length; i++) api.stepPhysics(1 / 120);
ok(run.saisenPot === 0 && run.cash - cash0 >= 200, `進中央大當：賽錢箱一次領出（進帳 ${run.cash - cash0}）`);

// 四種都在零件表（對戰用 VS_ROUND_PARTS，不會抽到）
ok(['torii', 'omikuji', 'saisen', 'dohyo'].every(k => api.PARTS[k]), '四種新零件都在零件表');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
