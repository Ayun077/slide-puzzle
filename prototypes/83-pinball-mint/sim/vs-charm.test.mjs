// 對戰御守測試：node sim/vs-charm.test.mjs
// 1. 帶御守（含等級）的對局，用同樣的御守設定重跑結果相同；拿掉御守重跑結果不同（證明御守真的有算進去）
// 2. 勝率實測：BENCH_N=100 node sim/vs-charm.test.mjs
//    CHARMS=none,wide:1,wide:5 指定藍方要測的御守；RED=toll:1 指定紅方帶的御守（測免租符時用）
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const fresh = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });
const parse = t => (!t || t === 'none' ? null : { id: t.split(':')[0], lv: Number(t.split(':')[1] || 1) });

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
  return { phase: vs.phase, step: vs.step, round: vs.round, wins: vs.wins.slice(), cash: vs.cash.slice(), log: vs.log.slice(),
    winner: vs.phase === 'over' ? (vs.wins[0] > vs.wins[1] ? 0 : vs.wins[1] > vs.wins[0] ? 1 : -1) : null };
}

let fail = 0;
// 備用珠：Lv1～4 第 1 回合不加珠，Lv5 每回合都多 1 顆（後面回合由下面的重跑測試覆蓋）
function spareOk() {
  const first = lv => { const api = fresh(); api.startVersus(10, 'spare', null, [null, { id: 'spare', lv }]); return api.run.vs.drops; };
  const a = first(4), b = first(5);
  return a[0] === 5 && a[1] === 5 && b[0] === 5 && b[1] === 6;
}
// 等級要被夾在 1～5，未知御守當成沒帶
function sanitizeOk() {
  const api = fresh();
  api.startVersus(10, 'san', null, [{ id: 'wide', lv: 99 }, { id: 'nope', lv: 3 }]);
  const c = api.run.vs.charms;
  return c[0] && c[0].id === 'wide' && c[0].lv === 5 && c[1] === null;
}
if (!spareOk()) { fail++; console.log('NG 備用珠第 1 回合加珠不對'); } else console.log('OK 備用珠第 1 回合加珠（Lv4 不加、Lv5 加）');
if (!sanitizeOk()) { fail++; console.log('NG 御守等級沒有夾在 1～5'); } else console.log('OK 御守等級檢查');

for (const [red, blue] of [[null, 'wide:1'], [null, 'wide:5'], [null, 'spare:3'], [null, 'toll:5'], ['toll:3', 'free:5']]) {
  const charms = [parse(red), parse(blue)];
  // 備用珠只在第 3 回合出場：換種子直到打滿三回合
  let seed = `charm-${red}-${blue}`;
  let m = match(10, seed, charms);
  for (let k = 1; blue.startsWith('spare') && m.round < 3 && k < 12; k++) { seed = `charm-${blue}-${k}`; m = match(10, seed, charms); }
  const same = replayVersus(fresh(), { stageId: 10, seed, log: m.log, endStep: m.step, charms });
  const without = replayVersus(fresh(), { stageId: 10, seed, log: m.log, endStep: m.step, charms: [charms[0], null] });
  const ok = m.phase === 'over'
    && JSON.stringify([same.wins, same.cash]) === JSON.stringify([m.wins, m.cash])
    && JSON.stringify(without.cash) !== JSON.stringify(m.cash);
  if (!ok) fail++;
  console.log(`${ok ? 'OK ' : 'NG '} 紅 ${red || '無'} 藍 ${blue}：營收 ${m.cash.map(Math.round)}｜同設定重跑 ${same.cash.map(Math.round)}｜拿掉藍方御守重跑 ${without.cash.map(Math.round)}`);
}

const N = Number(process.env.BENCH_N || 0);
if (N > 0) {
  const stages = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
  const red = parse(process.env.RED);
  const list = (process.env.CHARMS || 'none,wide:1,wide:5,spare:1,spare:5,toll:1,toll:5').split(',');
  for (const t of list) {
    let w = 0, cash = 0;
    for (let k = 0; k < N; k++) {
      const m = match(stages[k % stages.length], `bench-${k}`, [red, parse(t)]);
      w += m.winner === 1 ? 1 : m.winner === -1 ? 0.5 : 0;
      cash += m.cash[1] - m.cash[0];
    }
    console.log(`紅 ${process.env.RED || '無'}｜藍 ${t}：勝率 ${(100 * w / N).toFixed(0)}%，平均營收差 ${Math.round(cash / N)}`);
  }
}
process.exit(fail ? 1 : 0);
