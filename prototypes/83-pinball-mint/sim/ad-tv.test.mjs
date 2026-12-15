// 看廣告拿金錠：金額跟著關卡走、一天三次、隔天重來
// node sim/ad-tv.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const load = n => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 100, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()] } });

let prev = 0;
for (const n of [1, 5, 10, 15, 20, 25, 30]) {
  const a = load(n), v = a.adTvReward(), fee = a.STAGE_ENTRY_FEES[Math.min(29, n)];
  console.log(`   過 ${n} 關：一次 ${v} 錠、一天 ${v * 3}，目前入場費 ${fee}`);
  check(v >= prev && v >= 30 && v <= 200, `過 ${n} 關金額不比前面少，且在 30～200`);
  prev = v;
}
const api = load(10), v = api.adTvReward(), g0 = api.save.gems;
check(api.adTvLeft() === 3, '一天三次');
for (let i = 0; i < 3; i++) api.adTvGrant();
check(api.save.gems === g0 + v * 3 && api.adTvLeft() === 0, '三次都入帳、次數用完');
check(api.adTvGrant() === 0 && api.save.gems === g0 + v * 3, '第四次不給');
api.save.adTv.d = '2000-01-01';
check(api.adTvLeft() === 3, '隔天重新有三次');
process.exit(fail ? 1 : 0);
