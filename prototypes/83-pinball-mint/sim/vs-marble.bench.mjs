// 對戰彈珠強度實測：N=100 MARBLES=kinshachi,goyo node sim/vs-marble.bench.mjs
// 兩邊都是同一級師傅，紅方固定用基本彈珠，藍方用要測的彈珠；印出藍方勝率。
// VAL=kinshachi:0.7,goyo:0.6 可以臨時改落袋倍率（不動 game.js），用來找要填的數字。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
let GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
for (const kv of (process.env.VAL || '').split(',').filter(Boolean)) {
  const [id, v] = kv.split(':');
  const re = new RegExp(`(\\b${id}: )[\\d.]+`);
  const at = GAME.indexOf('const VS_MARBLE_VAL');
  const end = GAME.indexOf('};', at);
  const seg = GAME.slice(at, end);
  if (!re.test(seg)) throw new Error('VS_MARBLE_VAL 裡找不到 ' + id);
  GAME = GAME.slice(0, at) + seg.replace(re, `$1${v}`) + GAME.slice(end);
}
const CH_TXT = process.env.CHARMS ? '＋御守 ' + process.env.CHARMS : '';
const fresh = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });

function match(stageId, seed, blue, level) {
  const api = fresh();
  api.startVersus(stageId, seed, level, [[], CHARMS]);
  const red = api.vsMakeBot(0, level, seed + '-red');
  let forced = false;
  while (api.run.vs.step < 120 * 60 * 15) {
    const vs = api.run.vs;
    if (vs.phase === 'over') break;
    if (vs.phase === 'marble' && !forced) {
      forced = true;
      api.vsAction(0, 'marble', { id: 'brass' });
      api.vsAction(1, 'marble', { id: blue });
      if (vs.mar[0] !== 'brass' || vs.mar[1] !== blue) throw new Error(`選珠沒生效：${vs.mar}`);
    }
    if (vs.phase === 'round') api.vsAction(0, 'next', {});
    else api.vsBotThink(red);
    api.vsSimStep();
  }
  const vs = api.run.vs;
  return { cash: vs.cash.slice(), winner: vs.phase === 'over' ? (vs.wins[0] > vs.wins[1] ? 0 : vs.wins[1] > vs.wins[0] ? 1 : -1) : -1 };
}

// CHARMS=wide+toll+free+spare+bell+chest：藍方另外帶的御守（紅方不帶）
const CHARMS = (process.env.CHARMS || '').split('+').filter(Boolean).map(id => ({ id }));
const N = Number(process.env.N || 40);
const level = process.env.LEVEL || 'skilled';
const stages = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
for (const id of (process.env.MARBLES || 'brass,kinshachi,goyo').split(',')) {
  let w = 0, cash = 0;
  for (let k = 0; k < N; k++) {
    const m = match(stages[k % stages.length], `mbench-${k}`, id, level);
    w += m.winner === 1 ? 1 : m.winner === -1 ? 0.5 : 0;
    cash += m.cash[1] - m.cash[0];
  }
  console.log(`藍 ${id}${CH_TXT}${process.env.VAL ? `（${process.env.VAL}）` : ''}｜${level}｜${N} 場：勝率 ${(100 * w / N).toFixed(0)}%，平均營收差 ${Math.round(cash / N)}`);
}
