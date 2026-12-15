// 局內成長、流派套組、連鎖演出
// 用法：node sim/family-grow.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9999, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
api.startStage(0, 'campaign');
const run = api.run;
run.coachStep = 0; run.relics = []; run.relicLevels = {}; run.mutator = null;
const socks = run.pegs.filter(p => p.type !== 'pin');
const wipe = () => socks.forEach(p => { p.type = 'empty'; p.lucky = false; p.grow = 0; p.level = 1; p.branch = null; });
wipe();
const [a, b, c, d] = socks;

// 成長
a.type = 'gold'; b.type = 'mult';
for (let i = 0; i < 9; i++) api.growParts();
ok(a.grow === 3 && Math.abs(api.growMul(a) - 1.3) < 1e-9, '成長最多 3 波、+30%');
ok(api.growMul(b) === 1, '太鼓不放大倍率（改成每撞加固定幣值）');
ok(!c.grow, '空釘孔不會成長');
run.week = { rule: {}, tiers: [1e9] };
ok(api.growMul(a) === 1 && !api.famOn('matsuri'), '本週名台沒有成長');
run.week = null;

// 流派
wipe();
a.type = 'mult'; b.type = 'mult'; c.type = 'gong';
ok(!api.famOn('matsuri'), '同一種裝兩個只算一種');
d.type = 'lantern';
ok(api.famOn('matsuri'), '太鼓＋銅鑼＋提燈＝祭典成套');
d.type = 'raiko'; ok(!api.famOn('matsuri'), '改款零件算原本那一種');
d.type = 'dohyo'; ok(api.famOn('matsuri'), '四種裡任三種都行');
run.week = { rule: {}, tiers: [1e9] }; ok(!api.famOn('matsuri'), '本週名台不算流派'); run.week = null;
const all = api.FAMILIES.flatMap(f => f.kinds);
ok(all.length === 14 && new Set(all).size === 14, '14 種零件剛好各屬一派');

// 落袋：祭典 x1.15、神社中央 +3
run.stage = { ...run.stage, bills: [1e9, 1e9, 1e9] };
function land(kinds, chainN) {
  wipe(); kinds.forEach((k, i) => { socks[i].type = k; });
  run.dropsLeft = 99; run.tulipOpen = 0; run.saisenPot = 0; run.boardEv = null; run.balls.length = 0; run.kobanBuff = 0;
  api.launchFromPlunger(0.6);
  const bl = run.balls[0]; run.balls.length = 0; run.balls.push(bl);
  run.boardEv = null;
  Object.assign(bl, { inPlay: true, x: 278, y: 715, vx: 0, vy: 200, val: 1000, chainN });
  const c0 = run.cash;
  for (let i = 0; i < 300 && run.balls.length; i++) api.stepPhysics(1 / 120);
  return run.cash - c0;
}
const base = land([], 0), fest = land(['mult', 'gong', 'lantern'], 0), shrine = land(['torii', 'omikuji', 'saisen'], 0);
ok(Math.abs(fest / base - 1.15) < 0.01, `祭典落袋 x1.15（${base} → ${fest}）`);
ok(shrine - base >= 2900, `神社中央大當 +x3（${base} → ${shrine}）`);

// 連鎖演出
run.chainShow = null; run.chainShows = 0; run.chainBestWave = -1;
land([], 4); ok(!run.chainShow, '4 連鎖不演');
land([], 5); ok(run.chainShow && run.chainShow.n === 5, '5 連鎖開始演');
land([], 8); ok(run.chainShows === 1, '同一波沒刷新最高分就不再演');

// 過波：商家生息、風神加珠、成長
function wave(kinds) {
  wipe(); kinds.forEach((k, i) => { socks[i].type = k; });
  run.wave = 0; run.stage = { ...run.stage, bills: [1000, 1e9, 1e9] }; run.cash = 1000; run.dropsLeft = 0; run.balls.length = 0; run.eventBillMult = 1;
  const bill = api.currentWaveBill ? api.currentWaveBill() : 0;
  run.cash = 1e4;
  api.checkWaveAdvance();
  return { cash: run.cash, drops: run.dropsLeft, grow: socks[0].grow, bill };
}
const w0 = wave(['gold']), w1 = wave(['gold', 'abacus', 'piggy']), w2 = wave(['split', 'fan', 'recycle']);
ok(w1.cash > w0.cash * 1.07 && w1.cash < w0.cash * 1.09, `商家過波生息 8%（${w0.cash} → ${w1.cash}）`);
ok(w2.drops === w0.drops + 1, `風神每波多 1 珠（${w0.drops} → ${w2.drops}）`);
ok(w0.grow === 1, '過一波長一格');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
