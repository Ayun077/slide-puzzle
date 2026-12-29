// 補給畫面出來時，風土機關說明牌要收掉（不然擋住盤面）
// node sim/draft-banner.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't' } });
const sign = api.boardRuleBanner, up = () => !sign.classList.contains('hidden');
api.startStage(3, 'campaign');
[[0, '自己點開的'], [4500, '自動跳出來的']].forEach(([ms, who]) => {
  api.showBoardRuleBanner(ms);
  const before = up();
  api.openWaveDraft();
  ok(before && !up(), `${who}說明牌：補給一出來就收`);
});
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
