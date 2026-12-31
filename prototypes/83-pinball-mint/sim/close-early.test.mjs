// 2026-12-18 營收加成、提早打烊、一筆勾銷
// node sim/close-early.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const hook = '  function shoutClose() {';
const load = () => loadShowaHeadless(read('game.js').replace(hook, `  save.__t = { STAGES, tiersOf: s => tiersOf(s), startStage, startVersus, finishRun, finalBill, cashBonus, canCloseEarly, closeEarly, closeReward, stepPayoff, run: () => run };\n${hook}`), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 99999, clearedStages: [...Array(12).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const api = load(), t = api.save.__t, last = id => t.STAGES[id].bills.at(-1);
const win = (id, k, tier = 0) => { api.save.dailyStats = {}; t.startStage(id, 'campaign', false, { tier }); const r = t.run(); r.mutator = null; r.mutator = null; r.cash = last(id) * k * (tier ? t.tiersOf(t.STAGES[id])[tier].mult : 1); r.wave = t.STAGES[id].bills.length; const g = api.save.gems; t.finishRun(true); return api.save.gems - g; };
const base = win(3, 1);
[[1.49, 0], [1.5, 0.1], [2, 0.2], [3, 0.3], [99, 0.3]].forEach(([k, r]) => { const g = win(3, k); ok(g === base + Math.round(base * r), `營收 ${k} 倍：${g} 錠（+${r * 100}%）`); });
ok(win(0, 9) === t.STAGES[0].reward || win(0, 9) === win(0, 1), '第 1 關不給營收加成');
win(1, 1, 1); ok(win(1, 1.5, 1) > win(1, 1.49, 1), '加倍帳單照加倍後的金額算');
// 提早打烊
api.save.dailyStats = {}; t.startStage(3, 'campaign'); let r = t.run(); r.mutator = null;
r.cash = last(3) - 1; r.inDraft = true; r.wave = 2;
ok(!t.canCloseEarly() && !t.closeEarly(), '差一元不能打烊');
r.cash = last(3); ok(t.canCloseEarly(), '剛好夠就可以');
r.inDraft = false; ok(!t.closeEarly(), '不在過波時不行');
r.inDraft = true; const said = t.closeReward(), g0 = api.save.gems, w0 = api.save.stats.waves || 0;
ok(t.closeEarly() && api.save.gems - g0 === base, '打烊＝過關，金錠照給');
ok(said === api.save.gems - g0, `布簾上寫的金錠（${said}）就是實際拿到的`);
ok(api.save.stats.waves - w0 === 3 && r.gameOver && !t.closeEarly(), '沒打的波也算過、不能領兩次');
[[0, 1, 0], [3, 2, 0], [1, 1.5, 1], [1, 3, 2]].forEach(([id, k, tier]) => { t.startStage(id, 'campaign', false, { tier }); const q = t.run(); q.mutator = null; q.coachStep = 0; q.wave = 1; q.inDraft = true; q.cash = t.finalBill() * k; const say = t.closeReward(), g = api.save.gems; ok(t.closeEarly() && api.save.gems - g === say, `第 ${id + 1} 關、帳單 ${k} 倍、加倍 ${tier}：寫的跟拿到的一樣（${say}）`); });
t.startStage(3, 'campaign'); r = t.run(); r.mutator = null; r.wave = 2; r.cash = last(3) * 5; const g1 = api.save.gems; t.finishRun(false);
ok(api.save.gems - g1 < base, '輸了沒有加成');
// 大印
t.startStage(3, 'campaign'); r = t.run(); r.mutator = null; r.coachStep = 0; t.stepPayoff(0.016);
r.cash = t.STAGES[3].bills[0]; t.stepPayoff(0.016); ok(r.payShow && !r.payShow.all, '第一波夠了：達標');
r.payShow = null; r.cash = last(3); t.stepPayoff(0.016); ok(r.payShow && r.payShow.all, '夠付最後一張：一筆勾銷');
r.payShow = null; t.stepPayoff(0.016); r.wave = 3; t.stepPayoff(0.016); ok(!r.payShow, '之後不再蓋');
t.startStage(0, 'endless'); t.run().cash = 1e9; ok(t.finalBill() === 0 && !t.canCloseEarly() && t.cashBonus().rate === 0, '無盡沒有終點、沒有加成');
t.startVersus(0, 'x', 'master'); ok(t.finalBill() === 0 && !t.canCloseEarly(), '對戰不受影響');
process.exit(bad ? 1 : 0);
