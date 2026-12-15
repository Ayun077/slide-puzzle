// 5 波單機節奏、連鎖演出、免費開台與可選倍押
// 用法：node sim/family-grow.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
const makeApi = (gems = 9999) => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

const api = makeApi(1000);
ok(api.STAGES.slice(0, 30).every(st => st.bills.length === 5), '主線 30 關全部都是 5 波');
ok(api.STAGES.slice(0, 30).every(st => api.stageEntryFee(st) === 0), '主線全部免費入場');
ok(api.stageStakeFee(api.STAGES[0]) === 0 && api.stageStakeFee(api.STAGES[5]) > 0, '第 2 關起可選倍押');

// 免費開台：0 金錠也能開第 20 關，輸了還有小額安慰獎
const poor = makeApi(0);
poor.save.gems = 0;
poor.startStage(20, 'campaign');
ok(poor.run && poor.run.dropsLeft === 5 && poor.save.gems === 0, '0 金錠免費開台，每波 5 珠');
poor.run.wave = 2;
poor.finishRun(false);
ok(poor.save.gems === 20, `免費開台失敗有安慰獎（+${poor.save.gems}）`);

// 可選倍押：開局先扣押金，贏了賞金 x2，輸了沒收（+0）
const rich = makeApi(2000);
const st5 = rich.STAGES[5];
const fee5 = rich.stageStakeFee(st5);
const g0 = rich.save.gems;
rich.startStage(5, 'campaign', false, { doubleStake: true });
ok(rich.run.doubleStake && rich.save.gems === g0 - fee5, `倍押開台扣押金 ${fee5}`);
rich.run.cash = 9e9;
rich.finishRun(true);
const baseWin5 = Math.max(35, Math.round(st5.reward * 0.72));
ok(rich.save.gems === g0 - fee5 + baseWin5 * 2, `倍押過關賞金兩倍（+${baseWin5 * 2}）`);

const richLose = makeApi(2000);
const gLose0 = richLose.save.gems;
richLose.startStage(5, 'campaign', false, { doubleStake: true });
richLose.finishRun(false);
ok(richLose.save.gems === gLose0 - fee5, '倍押失敗沒收押金，不再退費');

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
