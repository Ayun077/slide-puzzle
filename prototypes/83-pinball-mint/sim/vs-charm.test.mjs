// 對戰御守測試：node sim/vs-charm.test.mjs
// 1. 帶御守的對局，用同樣的御守設定重跑結果相同；拿掉御守重跑結果不同（證明御守真的有算進去）
// 2. 勝率實測：BENCH_N=100 node sim/vs-charm.test.mjs
//    CHARMS=none,wide,guard 指定藍方要測的御守；RED=toll 指定紅方帶的御守（測免租符時用）
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const fresh = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });
// 多個御守用 + 連接，例如 wide+toll+spare
const parse = t => (!t || t === 'none' ? [] : t.split('+').map(id => ({ id })));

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
// 備用珠只在第 3 回合多 1 顆：第 1 回合不加（第 3 回合由下面的重跑測試覆蓋）
function spareOk() {
  const api = fresh(); api.startVersus(10, 'spare', null, [null, [{ id: 'spare' }]]);
  const d = api.run.vs.drops;
  return d[0] === d[1]; // 「加碼一珠」事件會讓兩邊都是 6 顆
}
// 御守沒有等級：舊紀錄的 lv 忽略，未知御守當成沒帶；每方最多 3 個、不重複
function sanitizeOk() {
  const api = fresh();
  api.startVersus(10, 'san', null, [{ id: 'wide', lv: 99 }, { id: 'nope' }]);
  const c = api.run.vs.charms;
  const api2 = fresh();
  api2.startVersus(10, 'san2', null, [['wide', 'wide', 'toll', 'spare', 'free', 'bell', 'chest', 'nope'], null]);
  const d = api2.run.vs.charms;
  return c[0].length === 1 && c[0][0].id === 'wide' && c[0][0].lv === undefined && c[1].length === 0
    && d[0].map(x => x.id).join() === 'wide,toll,spare' && d[1].length === 0;
}
// 選帶：六個都解鎖
function pickOk() {
  const api = fresh(), st = api.vsCharmState(), ids = () => api.vsMyCharmIds().join();
  st.unlocked = ['wide', 'toll', 'free', 'spare', 'bell'];
  const a = ids() === 'free,spare,bell';
  const b = api.vsCharmToggle('wide') === false && ids() === 'free,spare,bell';
  const c = api.vsCharmToggle('bell') && ids() === 'free,spare';
  const d = api.vsCharmToggle('wide') && ids() === 'wide,free,spare';
  st.unlocked.push('chest');
  return a && b && c && d && ids() === 'free,spare,chest';
}
if (!spareOk()) { fail++; console.log('NG 備用珠第 1 回合不該加珠'); } else console.log('OK 備用珠第 1 回合不加珠');
// 使用者拍板：回饋門檻越高的御守越強。下面是名人對名人、基本珠、500 場同種子的實測（FROM=1000；都不帶 48.0%）。
// 改了任何御守的數值，就用 sim/vs-charm-tier.bench.mjs 重量再更新這張表
const TIER = [
  ['wide', { w: 1.25, p: 1.45 }, 51.2, 111], ['toll', 1.15, 53.4, 243], ['free', 0.8, 54.6, 331],
  ['spare', { r: 2, v: 0.2 }, 55.4, 442], ['bell', 9, 56.6, 508], ['chest', 0.09, 59.8, 720]
];
function tierOk() {
  const C = fresh().VS_CHARMS, ids = Object.keys(C).sort((a, b) => C[a].spend - C[b].spend);
  return ids.join() === TIER.map(t => t[0]).join()
    && TIER.every(([id, val, win, cash], i) => JSON.stringify(C[id].val) === JSON.stringify(val) && (!i || (win > TIER[i - 1][2] && cash > TIER[i - 1][3])));
}
if (!tierOk()) { fail++; console.log('NG 御守強度表：數值改過要重量，且要照門檻遞增'); } else console.log('OK 御守強度照門檻遞增');
if (!sanitizeOk()) { fail++; console.log('NG 御守檢查'); } else console.log('OK 御守檢查（無等級、未知御守當沒帶、最多 3 個、不重複）');
if (!pickOk()) { fail++; console.log('NG 選帶'); } else console.log('OK 選帶（預設帶門檻最高的 3 個、滿了不硬塞、拿下不會自動補、新解鎖更強的會換上）');

for (const [red, blue] of [[null, 'wide'], [null, 'spare'], [null, 'toll'], ['toll', 'free'], [null, 'bell'], [null, 'chest'], [null, 'wide+toll+spare']]) {
  const charms = [parse(red), parse(blue)];
  // 備用珠只在第 3 回合出場：換種子直到打滿三回合
  let seed = `charm-${red}-${blue}`;
  let m = match(10, seed, charms);
  for (let k = 1; blue.startsWith('spare') && m.round < 3 && k < 12; k++) { seed = `charm-${blue}-${k}`; m = match(10, seed, charms); }
  let without = replayVersus(fresh(), { stageId: 10, seed, log: m.log, endStep: m.step, charms: [charms[0], []] });
  // 招福鈴只在撞到幸運釘時生效：那一場剛好沒撞到就換種子（三個種子都沒差別才算壞掉）
  for (let k = 1; blue === 'bell' && JSON.stringify(without.cash) === JSON.stringify(m.cash) && k <= 3; k++) {
    seed = `charm-bell-${k}`; m = match(10, seed, charms);
    without = replayVersus(fresh(), { stageId: 10, seed, log: m.log, endStep: m.step, charms: [charms[0], []] });
  }
  const same = replayVersus(fresh(), { stageId: 10, seed, log: m.log, endStep: m.step, charms });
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
  const list = (process.env.CHARMS || 'none,wide,spare,toll,bell,chest').split(',');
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
