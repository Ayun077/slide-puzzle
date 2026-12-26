// 重打免費第壹關：只當保底，最多 4 次進得了最新一關；付得起門票時，推薦重打的關至少要多賺兩成
// node sim/stage0-farm.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
for (let n = 1; n <= 30; n++) {
  const api = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 100, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()] } });
  const F = api.STAGE_ENTRY_FEES, fee = F[Math.min(29, n)], farm = api.stage0FarmReward(true);
  const best = Math.max(...[...Array(n).keys()].slice(1).map(i => Math.max(35, Math.round(api.STAGES[i].reward * 0.72)) - F[i]), 0);
  Object.assign(api.save, { gems: fee - 1, bestScores: Object.fromEntries([...Array(n).keys()].map(i => [i, api.STAGES[i].bills.at(-1) * 2])) });
  const st = api.earnStage(), net = st ? api.repeatReward(st) - api.stageEntryFee(st) : 0;
  const ok = farm * 4 >= fee && farm >= 30 && (n < 2 || net >= farm * 1.2);
  if (!ok) fail++;
  console.log(`${ok ? 'OK ' : 'NG '} 過 ${n} 關：第壹關 ${farm} 錠（${Math.ceil(fee / farm)} 次夠 ${fee}，舊制 ${Math.ceil(fee / 28)} 次）；推薦${st ? `第 ${st.id + 1} 關淨賺 ${net}` : '無'}，最多淨賺 ${best}`);
}
process.exit(fail ? 1 : 0);
