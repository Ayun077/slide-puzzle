// 對戰結果不能受玩家自己的存檔影響：node sim/vs-save.test.mjs
// 伺服器用空存檔重跑；手機上養成滿的人（改造、名物、紀錄）打出來的結果必須跟重跑一樣，不然誠實的人會被判成亂報
// 只跑幾關：node sim/vs-save.test.mjs 1 4 7
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';
import { playScripted } from './vs-driver.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const ids = re => [...new Set([...GAME.matchAll(re)].map(m => m[1]))];
const ARTS = ids(/id: '(art_[a-z]+)'/g);
const ALL = [...Array(31).keys()];
const RICH = {
  tutorialDone: true, playerName: 'rich', gems: 99999, clearedStages: ALL, artifacts: ARTS, endlessBestWave: 99,
  bestScores: Object.fromEntries(ALL.map(i => [i, 1e9])),
  upgrades: { extraDrops: 2, tulipBoost: 3, tulipOpening: 2, edgeSpring: 2, starForge: 2, wrenchUses: 2, draftSlots: 2, nudgeCap: 3, lossRefund: 3 }
};
if (ARTS.length < 9) { console.log('NG  名物只抓到', ARTS.length); process.exit(1); }
const only = process.argv.slice(2).map(Number);
let fail = 0;
for (const stageId of only.length ? only : [1, 4, 7, 10, 13, 16, 19, 22, 25, 28]) {
  const live = playScripted(loadShowaHeadless(GAME, HTML, { save: RICH }), stageId, `save-${stageId}`);
  const again = replayVersus(loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } }), { stageId, seed: `save-${stageId}`, log: live.log, endStep: live.result.step });
  const same = JSON.stringify([again.wins, again.cash]) === JSON.stringify([live.result.wins, live.result.cash]);
  if (!same || live.result.phase !== 'over') fail++;
  console.log(`${same ? 'OK ' : 'NG '} 第 ${stageId} 台：滿存檔 ${live.result.wins} ${live.result.cash.map(Math.round)}｜空存檔重跑 ${again.wins} ${again.cash.map(Math.round)}`);
}
console.log(fail ? `失敗 ${fail}` : '全部通過');
process.exit(fail ? 1 : 0);
