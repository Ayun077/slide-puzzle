// 重打免費第壹關固定 30 錠；過了第 2 關起，任何進度都有更好賺的關可以先打後付
// node sim/stage0-farm.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 0, storySeen: { prologue: 1 } } });
let fail = 0;
for (let n = 1; n <= 30; n++) for (const k of [1, 2, 4]) { // k：以前過關時賺到帳單的幾倍
  api.save.clearedStages = [...Array(n).keys()];
  api.save.bestScores = Object.fromEntries(api.save.clearedStages.map(i => [i, api.STAGES[i].bills.at(-1) * k]));
  const farm = api.stage0FarmReward(true), st = api.earnStage(), net = st ? api.repeatReward(st) - api.stageEntryFee(st) : 0;
  const ok = farm === 30 && (n < 2 ? !st : net >= farm * 1.5);
  if (!ok) fail++;
  if (!ok || k === 2) console.log(`${ok ? 'OK ' : 'NG '} 過 ${n} 關（${k} 倍）：第壹關 ${farm}；推薦${st ? `第 ${st.id + 1} 關淨賺 ${net}` : '無'}，下一張門票 ${api.STAGE_ENTRY_FEES[Math.min(29, n)]}`);
}
process.exit(fail ? 1 : 0);
