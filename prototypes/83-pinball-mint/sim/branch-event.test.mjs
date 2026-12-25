// ★3 改裝分支與盤面事件（限時金釘、招財貓）
// 用法：node sim/branch-event.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9999, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

api.startStage(0, 'campaign');
const run = api.run;
run.coachStep = 0;
const socks = run.pegs.filter(p => p.type !== 'pin');
socks.forEach(p => { p.type = 'empty'; p.lucky = false; });
const peg = socks.find(p => p.x === 185 && p.y === 345);
run.relics = []; run.relicLevels = {};
run.dropsLeft = 99;
api.launchFromPlunger(0.6);
run.boardEv = null;
const ball = run.balls[0];
ball.inPlay = true;
function drop(type, level, branch) {
  peg.type = type; peg.level = level; peg.branch = branch;
  run.balls.length = 0; run.balls.push(ball);
  Object.assign(ball, { x: peg.x, y: peg.y - peg.r - ball.r - 2, vx: 0, vy: 200, pegCd: {}, pegHits: {}, mulHits: {}, toriiIn: {}, linkPrev: null });
  const v = ball.val;
  for (let i = 0; i < 60 && !ball.pegHits[peg.id]; i++) api.stepPhysics(1 / 120);
  return ball.val - v;
}
ball.val = 100; const g0 = drop('gold', 3, null);
ball.val = 100; const gA = drop('gold', 3, 'a');
ok(gA > g0 * 1.3, `小判砧 ★3 甲「純金」加值變多（${g0} → ${gA}）`);
const c0 = run.cash; ball.val = 100; drop('gold', 3, 'b');
ok(run.cash > c0, '小判砧 ★3 乙「撒金」撞到就給現金');
ball.val = 100; drop('mult', 3, null); const m0 = ball.val;
ball.val = 100; drop('mult', 3, 'a');
ok(ball.val === 160 && m0 === 145, `太鼓 ★3（單機）：無分支 x1.45、甲 x1.6（${m0}、${ball.val}）`);
ball.val = 100; drop('mult', 2, 'a');
ok(ball.val === 135, '還沒到 ★3 時分支不生效');

// 事件：金釘
const basic = run.pegs.find(p => p.type === 'pin') ? socks[0] : socks[0];
basic.type = 'basic';
run.boardEv = { kind: 'kin', pegId: basic.id, x: basic.x, y: basic.y, life: 14, max: 14 };
const k0 = run.cash;
run.balls.length = 0; run.balls.push(ball);
Object.assign(ball, { x: basic.x, y: basic.y - basic.r - ball.r - 2, vx: 0, vy: 200, pegCd: {}, pegHits: {}, val: 10 });
for (let i = 0; i < 60 && run.boardEv; i++) api.stepPhysics(1 / 120);
ok(!run.boardEv && run.cash - k0 >= 300 * 0.1, `撞到限時金釘領大獎（+${run.cash - k0}）`);

// 事件：招財貓
run.boardEv = { kind: 'neko', x: 278, y: 420, vx: 0, r: 17, life: 16, max: 16 };
run.balls.length = 0; run.balls.push(ball);
Object.assign(ball, { x: 278, y: 380, vx: 0, vy: 250, pegCd: {}, pegHits: {}, val: 50 });
for (let i = 0; i < 60 && run.boardEv; i++) api.stepPhysics(1 / 120);
ok(!run.boardEv && ball.val >= 100, `撞到招財貓：幣值翻倍（${ball.val}）`);
ok(ball.vy < 0, '招財貓會把珠子彈回去');

// 事件到時消失
run.boardEv = { kind: 'neko', x: 100, y: 300, vx: 80, r: 17, life: 0.05, max: 16 };
run.balls.length = 0;
for (let i = 0; i < 20; i++) api.stepPhysics(1 / 60);
ok(!run.boardEv, '時間到就消失');

// 本週名台不出事件
run.week = { rule: {}, tiers: [1e9] };
let spawned = 0;
for (let i = 0; i < 50; i++) { run.boardEv = null; run.dropsLeft = 5; run.balls.length = 0; api.launchFromPlunger(0.6); if (run.boardEv) spawned++; }
ok(spawned === 0, '本週名台不會出現盤面事件');
run.week = null;
spawned = 0;
for (let i = 0; i < 200; i++) { run.boardEv = null; run.dropsLeft = 5; run.balls.length = 0; api.launchFromPlunger(0.6); if (run.boardEv) spawned++; }
ok(spawned > 30 && spawned < 90, `戰役每發約三成機率出事件（200 發出 ${spawned} 次）`);
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
