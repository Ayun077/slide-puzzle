// 店內師傅測試：node sim/vs-bot.test.mjs
// 1. 師傅（藍方）對熟手師傅（紅方，測試端代打）能打完整場，且操作紀錄重跑結果相同
// 2. 對同一個熟手師傅，名人的勝率要比見習高 10 個百分點以上（勝負運氣成分重，差距本來就不大）
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const fresh = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });

// 藍方由遊戲內建師傅操作；紅方由測試端另開一個師傅代打，回合結束由紅方按「下一回合」
function botMatch(stageId, seed, blueLevel, redLevel, noReview) {
  const api = fresh();
  api.startVersus(stageId, seed, blueLevel);
  if (noReview) api.run.vsReview = null;
  const red = api.vsMakeBot(0, redLevel, seed + '-red');
  while (api.run.vs.step < 120 * 60 * 15) {
    const vs = api.run.vs;
    if (vs.phase === 'over') break;
    if (vs.phase === 'round') api.vsAction(0, 'next', {});
    else api.vsBotThink(red);
    api.vsSimStep();
  }
  const vs = api.run.vs;
  const winner = vs.phase === 'over' ? (vs.wins[0] > vs.wins[1] ? 0 : vs.wins[1] > vs.wins[0] ? 1 : -1) : null;
  return { api, phase: vs.phase, step: vs.step, wins: vs.wins.slice(), cash: vs.cash.slice(), winner, log: vs.log.slice() };
}

let fail = 0;
// 1. 完整場＋重跑
for (const [stage, lv] of [[4, 'novice'], [13, 'skilled'], [22, 'master'], [7, 'shihan']]) {
  const m = botMatch(stage, `full-${stage}`, lv, 'skilled');
  const again = replayVersus(fresh(), { stageId: stage, seed: `full-${stage}`, log: m.log, endStep: m.step });
  const blueActs = m.log.filter(a => a.o === 1).length;
  const ok = m.phase === 'over' && blueActs > 10 && JSON.stringify([again.wins, again.cash]) === JSON.stringify([m.wins, m.cash]);
  if (!ok) fail++;
  console.log(`${ok ? 'OK ' : 'NG '} 盤面 ${stage} ${lv}：${m.phase} 勝場 ${m.wins} 營收 ${m.cash.map(Math.round)}｜師傅操作 ${blueActs} 筆｜重跑 ${again.wins} ${again.cash.map(Math.round)}`);
}

// 1b. 覆盤資料：每一拉都有紀錄、有軌跡和熱點，而且拿掉覆盤紀錄跑出同一個結果
{
  const m = botMatch(10, 'review-1', 'shihan', 'skilled');
  const plain = botMatch(10, 'review-1', 'shihan', 'skilled', true);
  const rv = m.api.run.vsReview;
  const pulls = m.log.filter(a => a.type === 'chargeEnd').length;
  const heatN = rv.heat.reduce((n, hr) => n + (hr ? Object.keys(hr).length : 0), 0);
  const ok = rv.shots.length === pulls && rv.paths.length > 10 && heatN > 10 && rv.boards.length === m.api.run.vs.round
    && JSON.stringify([plain.wins, plain.cash, plain.step]) === JSON.stringify([m.wins, m.cash, m.step]);
  if (!ok) fail++;
  const g = k => rv.shots.filter(x => x.grade === k).length;
  console.log(`${ok ? 'OK ' : 'NG '} 覆盤紀錄：${rv.shots.length}/${pulls} 拉（正中 ${g('perfect')} 好球 ${g('good')} 失手 ${g('miss')}）軌跡 ${rv.paths.length} 條、熱點 ${heatN} 孔、盤面 ${rv.boards.length} 份｜有無覆盤結果相同 ${JSON.stringify(plain.cash) === JSON.stringify(m.cash)}`);
}

// 2. 難度差距：同一批種子，藍方換成見習／名人，紅方都是熟手
const N = Number(process.env.BOT_N || 40);
const stages = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
const rate = {};
for (const lv of (process.env.BOT_LVS || 'novice,master,shihan').split(',')) {
  let w = 0, cash = 0;
  for (let k = 0; k < N; k++) {
    const m = botMatch(stages[k % stages.length], `lv-${k}`, lv, 'skilled');
    if (m.winner === 1) w += 1; else if (m.winner === -1) w += 0.5;
    cash += m.cash[1] - m.cash[0];
  }
  rate[lv] = w / N;
  console.log(`藍方 ${lv} 對紅方 skilled：勝率 ${(100 * w / N).toFixed(0)}%，平均營收差 ${Math.round(cash / N)}`);
}
if (!(rate.master >= rate.novice + 0.1)) { fail++; console.log('NG 名人師傅沒有明顯比見習強'); }
else console.log('OK 名人師傅明顯比見習強');
if ('shihan' in rate && !(rate.shihan >= rate.novice + 0.1)) { fail++; console.log('NG 師範沒有明顯比見習強'); }
// 師範直接對名人（BENCH_SHIHAN=局數）
const SN = Number(process.env.BENCH_SHIHAN || 0);
if (SN) {
  let w = 0, cash = 0;
  for (let k = 0; k < SN; k++) {
    const m = botMatch(stages[k % stages.length], `sh-${k}`, 'shihan', 'master');
    if (m.winner === 1) w += 1; else if (m.winner === -1) w += 0.5;
    cash += m.cash[1] - m.cash[0];
  }
  console.log(`藍方 shihan 對紅方 master：勝率 ${(100 * w / SN).toFixed(0)}%，平均營收差 ${Math.round(cash / SN)}`);
}
process.exit(fail ? 1 : 0);
