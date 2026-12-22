// 5 波單機節奏、恢復入場費與連鎖演出
// 用法：node sim/family-grow.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
const makeApi = (gems = 9999, extra = {}) => loadShowaHeadless(GAME, HTML, {
  save: { tutorialDone: true, playerName: 't', gems, clearedStages: [...Array(29).keys()], ...extra }
});
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

const api = makeApi(1000);
ok(api.STAGES.slice(0, 30).every((st, i) => st.bills.length === (i ? 5 : 3)), '第壹關 3 波，其餘主線 29 關都是 5 波');
{
  const a = makeApi(1000);
  a.startStage(0, 'campaign');
  const seen = [];
  for (let g = 0; g < 9 && !a.run.gameOver; g++) { seen.push(a.run.wave + 1); a.run.cash = 9e6; a.run.dropsLeft = 0; a.run.balls.length = 0; a.checkWaveAdvance(); }
  ok(a.run.gameOver && seen.join() === '1,2,3', `第壹關打完第 3 波就過關（${seen.join('→')}）`);
}
ok(api.stageEntryFee(api.STAGES[0]) === 0 && api.stageEntryFee(api.STAGES[5]) > 0, '第壹關免費，第 2 關起恢復入場費');
ok(api.stage0FarmReward(false) === api.STAGES[0].reward && api.stage0FarmReward(true) >= 30, '第壹關重打至少 30 金錠');

// 金錠不足時擋下，第壹關免費賺門票
const poor = makeApi(0);
poor.save.gems = 0;
poor.startStage(5, 'campaign');
ok(!poor.run && poor.save.gems === 0, '金錠不足時不可開第 6 關');
poor.startStage(0, 'campaign');
ok(poor.run && poor.run.dropsLeft === 5 && poor.save.gems === 0, '0 金錠仍可免費開第壹關');
poor.run.cash = 9e9;
poor.finishRun(true);
ok(poor.save.gems === poor.stage0FarmReward(true) && poor.save.gems === 750, `第壹關重打過關賺 ${poor.save.gems} 金錠`);

// 入場扣費與失敗退費
const rich = makeApi(2000);
const st5 = rich.STAGES[5];
const fee5 = rich.stageEntryFee(st5);
const g0 = rich.save.gems;
rich.startStage(5, 'campaign');
ok(rich.run && rich.run.entryFee === fee5 && rich.save.gems === g0 - fee5, `第 6 關扣入場費 ${fee5}`);
rich.run.wave = 3;
rich.finishRun(false);
const expectedRefund = rich.failRefund(fee5, 2, 5, false);
ok(expectedRefund > 0 && rich.save.gems === g0 - fee5 + expectedRefund, `失敗退還部分入場費（+${expectedRefund}）`);

// 連鎖演出
const chApi = makeApi(1000);
chApi.startStage(0, 'campaign');
const run = chApi.run;
run.stage = { ...run.stage, bills: [1e9, 1e9, 1e9, 1e9, 1e9] };
function land(chainN) {
  run.dropsLeft = 99; run.balls.length = 0;
  chApi.launchFromPlunger(0.6);
  const bl = run.balls[0]; run.balls.length = 0; run.balls.push(bl);
  Object.assign(bl, { inPlay: true, x: 278, y: 715, vx: 0, vy: 200, val: 1000, chainN });
  for (let i = 0; i < 300 && run.balls.length; i++) chApi.stepPhysics(1 / 120);
}
run.chainShows = 0; run.chainBestWave = -1;
const chainOnSum = n => { run.landSums = []; land(n); return run.landSums[0].chain; };
ok(chainOnSum(4) === 0 && run.chainShows === 0, '4 連鎖不演');
ok(chainOnSum(5) === 5 && run.chainShows === 1, '5 連鎖寫在落袋大數字上');
land(8); ok(run.chainShows === 1, '同一波沒刷新最高分就不再演');

console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
