// 關燈打：開放時機、第一次免費、黑印只給一次、金額跟布簾一致、不影響珠子
// 用法：node sim/dark.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const hook = '  function shoutClose() {';
const load = (n, extra = {}) => { const a = loadShowaHeadless(read('game.js').replace(hook, `  save.__t = { startStage, finishRun, closeReward, darkCan, darkSeal, darkReward, darkFee, stageEntryFee, launchFromPlunger, stepPhysics, run: () => run };\n${hook}`), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()], ...extra } }); return { save: a.save, ...a.save.__t }; };
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const win = (t, id, dark) => { t.startStage(id, 'campaign', false, { dark }); const r = t.run(); r.mutator = null; r.cash = r.stage.bills.at(-1); const said = t.closeReward(), g = t.save.gems; t.finishRun(true); return { r, said, got: t.save.gems - g }; };

ok(!load(15).darkCan(3), '第 16 關沒過不能關燈');
const t = load(16);
ok(t.darkCan(3) && t.darkCan(15) && !t.darkCan(0) && !t.darkCan(16), '過第 16 關後，打過的關可以；第壹關與沒過的關不行');
t.startStage(16, 'campaign', false, { dark: true }); ok(!t.run().dark, '沒過的關帶 dark 進場也不會關燈');
t.startStage(3, 'versus', false, { dark: true }); ok(!t.run().dark, '對戰不會關燈');
let g = t.save.gems; t.startStage(3, 'campaign', false, { dark: true });
ok(t.run().dark && t.save.gems === g, '第一次免費');
g = t.save.gems; t.startStage(3, 'campaign', false, { dark: true });
ok(g - t.save.gems === t.stageEntryFee(t.run().stage), '第二次起照收入場費');
const plain = win(t, 3, false), a = win(t, 3, true), b = win(t, 3, true);
ok(a.got - plain.got === t.darkReward({ ...a.r.stage }) && t.darkSeal(3), `第一次過關多 ${a.got - plain.got} 錠、蓋黑印`);
ok(b.got === plain.got, '同一關第二次不再多給');
ok([plain, a, b].every(x => x.said === x.got), '打烊布簾寫的金錠就是實際拿到的');
ok(!t.darkSeal(4), '別關的黑印不受影響');
t.startStage(5, 'campaign', false, { dark: true }); t.run().cash = 0; t.finishRun(false); ok(!t.darkSeal(5), '輸了不蓋印');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
