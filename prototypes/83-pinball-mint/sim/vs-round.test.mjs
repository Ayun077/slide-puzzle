// 回合事件、5 秒限時、覆盤解析測試：node sim/vs-round.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const STAGES = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
const fresh = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });
let fail = 0;
const check = (ok, text) => { if (!ok) fail += 1; console.log(`${ok ? 'OK ' : 'NG '} ${text}`); };

// idle：紅方開打後完全不動
function match(k, { idle = false } = {}) {
  const api = fresh();
  const stage = STAGES[k % STAGES.length];
  api.startVersus(stage, `round-${k}`, 'skilled');
  const red = api.vsMakeBot(0, 'skilled', `round-${k}-red`);
  const events = [];
  let seen = -1;
  while (api.run.vs.step < 120 * 60 * 15) {
    const vs = api.run.vs;
    if (vs.phase === 'over') break;
    if (vs.phase === 'marble' && vs.round !== seen) { seen = vs.round; events.push(vs.event); }
    if (vs.phase === 'round') api.vsAction(0, 'next', {});
    else if (!(idle && vs.phase === 'play')) api.vsBotThink(red);
    api.vsSimStep();
  }
  const vs = api.run.vs;
  return { api, stage, seed: `round-${k}`, events, phase: vs.phase, step: vs.step, wins: vs.wins.slice(), cash: vs.cash.slice(), autos: vs.autos.slice(), log: vs.log.slice() };
}

const all = Array.from({ length: 30 }, (_, k) => match(k));
const ids = new Set(all.flatMap(m => m.events));
check(ids.size === all[0].api.VS_EVENTS.length, `七種事件都出現過（${[...ids].join('、')}）`);
check(all.every(m => new Set(m.events).size === m.events.length), '同一場的事件不重複');
check(all.every(m => m.autos[0] + m.autos[1] === 0), '師傅都在 5 秒內出手，沒有超時');

let same = 0;
all.slice(0, 5).forEach(m => {
  const again = replayVersus(fresh(), { stageId: m.stage, seed: m.seed, log: m.log, endStep: m.step });
  if (JSON.stringify([again.wins, again.cash]) === JSON.stringify([m.wins, m.cash])) same += 1;
});
check(same === 5, `有事件的對局重跑結果相同（${same}/5）`);

const lazy = match(3, { idle: true });
const lazyAgain = replayVersus(fresh(), { stageId: lazy.stage, seed: lazy.seed, log: lazy.log, endStep: lazy.step });
check(lazy.phase === 'over' && lazy.autos[0] >= 10, `完全不拉桿也會打完，超時自動射出 ${lazy.autos[0]} 次`);
check(JSON.stringify([lazyAgain.wins, lazyAgain.cash]) === JSON.stringify([lazy.wins, lazy.cash]), '超時自動射出的對局重跑結果相同');

// 蓄力不吃特效停格：停格中力道照樣前進
{
  const api = fresh();
  api.startVersus(10, 'charge', 'skilled');
  const vs = api.run.vs;
  vs.phase = 'play';
  vs.bot = null;
  api.vsAction(0, 'chargeStart', {});
  api.run.hitStop = 0.5;
  const p0 = vs.charge[0].pull;
  for (let i = 0; i < 12; i++) api.vsSimStep();
  check(Math.abs(vs.charge[0].pull - p0 - 0.038) < 0.001, '珠子撞零件停格時，蓄力照樣平順前進');
}

// 覆盤：三項加起來等於營收，建議洞位在下一場同一張台找得到
let sumOk = true;
let spotOk = true;
all.forEach(m => {
  const run = m.api.run;
  [0, 1].forEach(me => {
    const z = m.api.vsReviewAnalyze(run.vsReview, me, run.vs.modal.win);
    [z.a, z.b].forEach(x => { if (Math.abs(x.pocket + x.toll + x.hits - x.total) > 0.01 || x.pocket < 0 || x.hits < 0) sumOk = false; });
    const next = fresh();
    next.startVersus(m.stage, 'next', 'skilled');
    if (!z.spots.length || !z.spots.every(p => { const q = next.run.pegs.find(x => x.id === p.id); return q && Math.round(q.x) === p.x && Math.round(q.y) === p.y; })) spotOk = false;
  });
});
check(sumOk, '覆盤的收入明細加總等於營收，沒有負的落袋或撞釘');
check(spotOk, '覆盤建議的洞位，再戰時在同一個位置');
console.log(fail ? `失敗 ${fail}` : '全部通過');
process.exit(fail ? 1 : 0);
