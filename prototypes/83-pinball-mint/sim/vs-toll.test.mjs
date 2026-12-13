// 過路費與戰況演出測試：node sim/vs-toll.test.mjs（TOLL_N=局數，預設 30）
// 1. 過路費佔全部營收 10～15%，營收不會被扣成負數
// 2. 戰況演出只是畫面：有跑、沒跑，整場結果完全相同
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const STAGES = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];

function match(k, show) {
  const api = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });
  api.startVersus(STAGES[k % STAGES.length], `toll-${k}`, 'skilled');
  const red = api.vsMakeBot(0, 'skilled', `toll-${k}-red`);
  let paid = 0;
  let negative = false;
  let paces = 0;
  let prev = [0, 0];
  while (api.run.vs.step < 120 * 60 * 15) {
    const vs = api.run.vs;
    if (vs.phase === 'over') break;
    if (vs.phase === 'round') { api.vsAction(0, 'next', {}); prev = [0, 0]; } else api.vsBotThink(red);
    api.vsSimStep();
    if (show) { api.stepVsShow(1 / 120); if (api.vsPace() < 1) paces += 1; }
    const now = api.run.vs.roundCash;
    [0, 1].forEach(o => { if (now[o] < 0) negative = true; if (now[o] < prev[o] && api.run.vs.phase === 'play') paid += prev[o] - now[o]; });
    prev = now.slice();
  }
  const vs = api.run.vs;
  return { paid, negative, paces, cash: vs.cash.slice(), wins: vs.wins.slice(), step: vs.step, phase: vs.phase };
}

let fail = 0;
const check = (ok, text) => { if (!ok) fail += 1; console.log(`${ok ? 'OK ' : 'NG '} ${text}`); };
const N = Number(process.env.TOLL_N || 30);
let paid = 0, cash = 0, neg = 0, over = 0, paces = 0, same = 0;
const SAME = Math.min(5, N);
for (let k = 0; k < N; k++) {
  const m = match(k, true);
  paid += m.paid; cash += m.cash[0] + m.cash[1]; paces += m.paces;
  if (m.negative) neg += 1;
  if (m.phase === 'over') over += 1;
  if (k < SAME) {
    const q = match(k, false);
    if (JSON.stringify([q.cash, q.wins, q.step]) === JSON.stringify([m.cash, m.wins, m.step])) same += 1;
  }
}
const share = paid / cash;
check(over === N, `${N} 場都打得完`);
check(neg === 0, '本回合營收不會被扣成負數');
check(share >= 0.10 && share <= 0.15, `被扣走的過路費佔營收 ${(share * 100).toFixed(1)}%（目標 10～15%）`);
check(same === SAME, `戰況演出不影響對局結果（${same}/${SAME} 場相同）`);
check(paces > 0, '最後一顆的決勝慢動作有觸發');
console.log(fail ? `失敗 ${fail}` : '全部通過');
process.exit(fail ? 1 : 0);
