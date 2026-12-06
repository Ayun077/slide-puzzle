// 對戰御守測試：node sim/vs-charm.test.mjs
// 1. 帶御守的對局，用同樣的御守設定重跑，結果相同；不帶御守重跑則結果不同（證明御守真的有算進去）
// 2. 勝率加成實測：BENCH_N=100 node sim/vs-charm.test.mjs（預設只跑一致性）
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const fresh = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });

// 兩邊都是同一級師傅（藍方內建、紅方測試端代打），只差帶的御守
function match(stageId, seed, charms, level = 'skilled') {
  const api = fresh();
  api.startVersus(stageId, seed, level, charms);
  const red = api.vsMakeBot(0, level, seed + '-red');
  while (api.run.vs.step < 120 * 60 * 15) {
    const vs = api.run.vs;
    if (vs.phase === 'over') break;
    if (vs.phase === 'round') api.vsAction(0, 'next', {});
    else api.vsBotThink(red);
    api.vsSimStep();
  }
  const vs = api.run.vs;
  return { phase: vs.phase, step: vs.step, wins: vs.wins.slice(), cash: vs.cash.slice(), log: vs.log.slice(),
    winner: vs.phase === 'over' ? (vs.wins[0] > vs.wins[1] ? 0 : vs.wins[1] > vs.wins[0] ? 1 : -1) : null };
}

let fail = 0;
function starterOk() {
  const api = fresh();
  api.startVersus(10, 'starter-inv', null, [null, 'starter']);
  return api.run.vs.inv[1].magnet === 1 && api.run.vs.inv[0].magnet === 0;
}
for (const id of ['wide', 'starter', 'toll']) {
  const charms = [null, id];
  const m = match(10, `charm-${id}`, charms);
  const same = replayVersus(fresh(), { stageId: 10, seed: `charm-${id}`, log: m.log, endStep: m.step, charms });
  const without = replayVersus(fresh(), { stageId: 10, seed: `charm-${id}`, log: m.log, endStep: m.step });
  const ok = m.phase === 'over'
    && JSON.stringify([same.wins, same.cash]) === JSON.stringify([m.wins, m.cash])
    // 起手磁石只多一個零件，有時那場剛好沒影響營收：改查開局手上的零件數
    && (id === 'starter' ? starterOk() : JSON.stringify(without.cash) !== JSON.stringify(m.cash));
  if (!ok) fail++;
  console.log(`${ok ? 'OK ' : 'NG '} 御守 ${id}：營收 ${m.cash.map(Math.round)}｜同設定重跑 ${same.cash.map(Math.round)}｜拿掉御守重跑 ${without.cash.map(Math.round)}`);
}

const N = Number(process.env.BENCH_N || 0);
if (N > 0) {
  const stages = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
  for (const id of (process.env.CHARMS ? process.env.CHARMS.split(',').map(x => x === 'none' ? null : x) : [null, 'wide', 'starter', 'toll'])) {
    let w = 0, cash = 0;
    for (let k = 0; k < N; k++) {
      const m = match(stages[k % stages.length], `bench-${k}`, [null, id]);
      w += m.winner === 1 ? 1 : m.winner === -1 ? 0.5 : 0;
      cash += m.cash[1] - m.cash[0];
    }
    console.log(`藍方帶 ${id || '無'}：勝率 ${(100 * w / N).toFixed(0)}%，平均營收差 ${Math.round(cash / N)}`);
  }
}
process.exit(fail ? 1 : 0);
