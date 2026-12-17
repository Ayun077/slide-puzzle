// 對戰御守強度表：N=200 SETS=wide,toll,bell+chest node sim/vs-charm-tier.bench.mjs
// 兩邊同級師傅、都用基本珠、紅方不帶御守；同一批種子先打一場都不帶的當基準，印出勝率與「比基準多賺多少」。
// VALS='{"bell":3.5,"wide":{"w":1.3,"p":1.45}}' 臨時改數值（不動 game.js）；MAR=goyo 藍方改用別的珠；FROM=0 起始種子
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8'), HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const VALS = JSON.parse(process.env.VALS || '{}'), N = Number(process.env.N || 40), FROM = Number(process.env.FROM || 0), LEVEL = process.env.LEVEL || 'master', MAR = process.env.MAR || 'brass';
const stages = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
function match(stage, seed, set) {
  const api = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });
  for (const k in VALS) api.VS_CHARMS[k].val = VALS[k];
  api.startVersus(stage, seed, LEVEL, [[], set], [{}, {}]);
  const red = api.vsMakeBot(0, LEVEL, seed + '-red');
  let forced = false;
  while (api.run.vs.step < 120 * 60 * 15) {
    const vs = api.run.vs;
    if (vs.phase === 'over') break;
    if (vs.phase === 'marble' && !forced) { forced = true; api.vsAction(0, 'marble', { id: 'brass' }); api.vsAction(1, 'marble', { id: MAR }); }
    if (vs.phase === 'round') api.vsAction(0, 'next', {}); else api.vsBotThink(red);
    api.vsSimStep();
  }
  const vs = api.run.vs;
  return { w: vs.wins[1] > vs.wins[0] ? 1 : vs.wins[1] < vs.wins[0] ? 0 : vs.cash[1] > vs.cash[0] ? 1 : vs.cash[1] < vs.cash[0] ? 0 : 0.5, d: vs.cash[1] - vs.cash[0], b: vs.cash[1] };
}
for (const s of (process.env.SETS || 'none').split(',')) {
  let w = 0, d = 0, b = 0;
  for (let k = FROM; k < FROM + N; k++) { const m = match(stages[k % stages.length], `tier-${k}`, s === 'none' ? [] : s.split('+')); w += m.w; d += m.d; b += m.b; }
  console.log(`${s}｜${MAR}｜${N} 場｜勝 ${w}｜勝率 ${(100 * w / N).toFixed(1)}%｜營收差 ${Math.round(d / N)}｜藍營收 ${Math.round(b / N)}`);
}
