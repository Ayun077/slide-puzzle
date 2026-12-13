// 久不落袋的保險：盤面上的球一定會在合理時間內掉進袋子，不會讓一整波卡住
// （2026-12-13 跑本週名台模擬時，抓到一顆玻璃珠在第 20 盤 180 秒都沒落袋）
// node sim/ball-stall.test.mjs [每組幾顆]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };

const api = loadShowaHeadless(GAME, HTML, {
  save: { tutorialDone: true, playerName: 'test', gems: 9e6, clearedStages: [...Array(29).keys()] }
});
const LIMIT = 45;       // 保險應該在這之前讓球落袋
const N = Number(process.argv[2] || 40);
const clr = run => { for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0; };

// 固定亂數，結果可重現
let rnd = 20261213;
const rand = () => { rnd = (Math.imul(rnd, 1664525) + 1013904223) >>> 0; return rnd / 4294967296; };

// 一顆球從發射到落袋花幾秒（超過 LIMIT 就放棄）
function flight(run, power) {
  api.launchFromPlunger(power);
  let t = 0;
  while (run.balls.length && t < LIMIT * 2) { api.stepPhysics(1 / 60); t += 1 / 60; clr(run); }
  if (run.balls.length) { run.balls.length = 0; run.dropsLeft = Math.max(1, run.dropsLeft); }
  return t;
}

// 最容易留很久的組合：玻璃珠（彈性 0.97）＋月面台（重力 -30%）＋彈得最兇的幾張盤
const worst = [];
for (const [stageId, marbleId, ruleId] of [[20, 'glass', 'wk_nudge'], [20, 'glass', 'wk_moon'], [7, 'glass', 'wk_moon'], [25, 'sakura', 'wk_moon'], [13, 'glass', 'wk_few']]) {
  const rule = api.WEEK_RULES.find(r => r.id === ruleId);
  const marble = api.MARBLES.find(m => m.id === marbleId);
  let worstT = 0;
  for (let i = 0; i < N; i++) {
    if (i % 8 === 0) {
      api.startStage(stageId, 'campaign');
      api.run.marble = marble;
      api.run.mutator = rule;
      api.run.week = { rule, tiers: [1, 2, 3], key: 'x' }; // 讓 rule.grav 這類欄位生效
    }
    api.run.dropsLeft = 50;
    worstT = Math.max(worstT, flight(api.run, 0.25 + rand() * 0.75));
  }
  worst.push({ stageId, marbleId, ruleId, worstT });
  check(worstT < LIMIT, `第 ${stageId} 盤 ${marbleId} ${rule.name}：最久的一顆 ${worstT.toFixed(1)} 秒（上限 ${LIMIT}）`);
}

// 交接文件記下的那一顆：第 20 盤、玻璃珠、拍台大會、力道 0.94
{
  const rule = api.WEEK_RULES.find(r => r.id === 'wk_nudge');
  api.startStage(20, 'campaign');
  api.run.marble = api.MARBLES.find(m => m.id === 'glass');
  api.run.mutator = rule;
  api.run.week = { rule, tiers: [1, 2, 3], key: 'x' };
  let worstT = 0;
  for (let i = 0; i < N; i++) { api.run.dropsLeft = 50; worstT = Math.max(worstT, flight(api.run, 0.94)); }
  check(worstT < LIMIT, `交接文件那一組（力道 0.94 打 ${N} 顆）最久 ${worstT.toFixed(1)} 秒`);
}

console.log(`\n各組最久：${worst.map(w => `${w.stageId}/${w.marbleId}/${w.ruleId} ${w.worstT.toFixed(1)}s`).join('　')}`);
console.log(fail === 0 ? '全部通過' : `失敗 ${fail} 項`);
process.exit(fail === 0 ? 0 : 1);
