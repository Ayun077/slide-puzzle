// 5 波單機節奏、恢復入場費、5 珠混裝彈匣與連鎖演出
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
ok(api.STAGES.slice(0, 30).every(st => st.bills.length === 5), '主線 30 關全部都是 5 波');
ok(api.stageEntryFee(api.STAGES[0]) === 0 && api.stageEntryFee(api.STAGES[5]) > 0, '第壹關免費，第 2 關起恢復入場費');
ok(api.stage0FarmReward(false) === api.STAGES[0].reward && api.stage0FarmReward(true) === 28, '第壹關重打保底 28 金錠');

// 常連入場券折扣
const rebApi = makeApi(1000, { upgrades: { feeRebate: 3 } });
ok(rebApi.stageEntryFee(rebApi.STAGES[5]) < api.stageEntryFee(api.STAGES[5]), '常連入場券可減免入場費');

// 金錠不足時擋下，第壹關免費賺門票
const poor = makeApi(0);
poor.save.gems = 0;
poor.startStage(5, 'campaign');
ok(!poor.run && poor.save.gems === 0, '金錠不足時不可開第 6 關');
poor.startStage(0, 'campaign');
ok(poor.run && poor.run.dropsLeft === 5 && poor.save.gems === 0, '0 金錠仍可免費開第壹關');
poor.run.cash = 9e9;
poor.finishRun(true);
ok(poor.save.gems === 28, `第壹關重打過關賺 ${poor.save.gems} 金錠`);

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

// 5 珠混裝彈匣：高階珠每種最多 1 格、異珠共鳴、固定 ①→⑤ 循環
const mixApi = makeApi(5000, { unlockedMarbles: ['brass', 'glass', 'iron', 'sakura'] });
const dupNorm = mixApi.normalizeMarbleRack(['sakura', 'sakura', 'glass', 'iron', 'brass'], mixApi.save.unlockedMarbles);
ok(dupNorm[0] === 'sakura' && dupNorm[1] === 'brass' && dupNorm[2] === 'glass' && dupNorm[3] === 'iron', '高階珠每種最多 1 格，重複自動補方孔錢');
mixApi.setRackSlot(0, 'sakura');
mixApi.setRackSlot(1, 'glass');
mixApi.setRackSlot(2, 'iron');
mixApi.setRackSlot(3, 'brass');
mixApi.setRackSlot(4, 'brass');
const rk = mixApi.getMarbleRack();
ok(rk.join(',') === 'sakura,glass,iron,brass,brass', `彈匣配置正確（${rk.join(',')}）`);
ok(mixApi.rackMixBonus(rk) === 6, `4 種不同彈珠異珠共鳴 +${mixApi.rackMixBonus(rk)}`);

// 調位不重複（把 sakura 從第 0 格調到第 4 格，第 0 格變成原第 4 格的 brass）
mixApi.setRackSlot(4, 'sakura');
ok(mixApi.getMarbleRack().join(',') === 'brass,glass,iron,brass,sakura', '調換格位不重複、自動互換');
mixApi.setRackSlot(0, 'sakura'); // 調回第 0 格

mixApi.startStage(0, 'campaign');
ok(mixApi.run.mixBonus === 6, '開局套用異珠共鳴 +6');
const launchedIds = [];
for (let i = 0; i < 5; i++) {
  mixApi.launchFromPlunger(0.5);
  launchedIds.push(mixApi.run.balls[mixApi.run.balls.length - 1].marble.id);
}
ok(launchedIds.join(',') === 'sakura,glass,iron,brass,brass', `發射順序依 ①→⑤ 輪發（${launchedIds.join(',')}）`);

// 本週名台維持單珠公平（不套用混裝）
const wk = mixApi.getWeekConfig();
mixApi.startStage(wk.stage.id, 'weekly');
ok(mixApi.run.mixBonus === 0 && mixApi.run.marbleRack.every(x => x.id === wk.marble.id), '本週名台維持單珠公平、無混裝加成');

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
run.chainShow = null; run.chainShows = 0; run.chainBestWave = -1;
land(4); ok(!run.chainShow, '4 連鎖不演');
land(5); ok(run.chainShow && run.chainShow.n === 5, '5 連鎖開始演');
land(8); ok(run.chainShows === 1, '同一波沒刷新最高分就不再演');

console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
