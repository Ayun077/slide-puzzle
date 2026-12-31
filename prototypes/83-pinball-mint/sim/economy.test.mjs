// 金錠限縮：重打每天只有第一次照給、缺門票時照舊、退門票不被加成放大、懸賞客人封頂、挑戰頁提高
// 用法：node sim/economy.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const hook = '  function shoutClose() {';
const G = read('game.js').replace(hook, `  save.__t = { get x() { return { WEEK_REWARDS, DAY_SEALS, TRAIN_PAY, LAMP_PAY, questReward, weekStampReward, newestStageFee, guestPrize, ARTIFACT_SETS }; }, startStage, finishRun, closeReward, runKeep, runSnap, cur: () => run };\n${hook}`), HTML = read('index.html');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const load = (n, gems, extra = {}) => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()], ...extra } });
const play = (a, id, k = 1, tier = 0) => { const t = a.save.__t, g = a.save.gems; t.startStage(id, 'campaign', false, { tier }); const r = t.cur(); r.mutator = null; r.cash = a.STAGES[id].bills.at(-1) * k; r.wave = r.stage.bills.length; const said = t.closeReward(), before = a.save.gems; t.finishRun(true); if (said !== a.save.gems - before) ok(false, `打烊寫 ${said}，實拿 ${a.save.gems - before}`); return { net: a.save.gems - g, ad: r.adBonus }; };

const a = load(30, 90000), full = 300;
ok(play(a, 29).net === Math.round(full), `今天第一次重打第 30 關：淨賺 ${Math.round(full)}`);
{ const c = load(30, 90000); ok(play(c, 29, 9).net === 300 && play(load(30, 90000), 5, 1).net === Math.round(a.STAGES[5].reward * 0.72) - a.stageEntryFee(a.STAGES[5]), '賺九倍也封頂在 300；前面本來就低於 300 的關不變'); }
{ const p = play(a, 29); ok(p.net === a.REPLAY_TIP && !p.ad, `第二次：只多 ${p.net}，也不能看廣告加倍`); }
ok(play(a, 5, 9).net === a.REPLAY_TIP, '換一關、賺九倍也一樣，沒有加成');
a.save.artifacts = a.save.__t.x.ARTIFACT_SETS.flatMap(s => s.pieces.map(p => p.id)); ok(play(a, 29).net === a.REPLAY_TIP, '套裝加成不會放大退回的門票');
{ const g = a.repeatReward(a.STAGES[29]); ok(g === a.stageEntryFee(a.STAGES[29]) + a.REPLAY_TIP, '選關頁寫的獎金跟實拿一樣'); }
{ const p = play(a, 12, 1, 0); const s = play(a, 12, 2, 1); ok(s.net === p.net + a.billTierReward(a.STAGES[12], 1), '加倍帳單第一次蓋印照給'); }
a.save.dailyStats = {}; ok(a.replayKind() === 'first', '隔天又有一次');

const b = load(20, 90000), fee = () => b.save.__t.x.newestStageFee(); play(b, 10); ok(b.replayKind() === 'thin', '錢夠：第二次起只退門票');
b.save.gems = fee() - 1; ok(b.replayKind() === 'poor' && b.repeatReward(b.STAGES[10]) === Math.round(b.STAGES[10].reward * 0.72), '付不起下一關：照舊全額');
{ let n = 0; b.save.gems = 0; while (b.save.gems < fee() && n < 30) { const e = b.earnStage(); play(b, e.id); n += 1; } ok(b.save.gems >= fee(), `0 錠也賺得到下一關門票（重打 ${n} 次）`); }
{ const k = load(30, 90000, {}); play(k, 29); const t = k.save.__t; t.startStage(29, 'campaign'); t.runKeep(); const d = t.runSnap(); ok(d && d.run.replay === 'thin', '打到一半關掉再接回來，還是只退門票'); }
const z = load(30, 0, { dailyStats: { replays: 1 } }); ok(z.replayKind() !== 'poor', '30 關都過了：花光錢也不能無限刷');
{ const f = load(3, 9000); const g = f.save.gems; f.save.__t.startStage(3, 'campaign'); const r = f.save.__t.cur(); r.mutator = null; r.cash = f.STAGES[3].bills.at(-1); f.save.__t.finishRun(true); ok(f.save.gems - g + f.stageEntryFee(f.STAGES[3]) >= f.STAGES[3].reward && !(f.save.dailyStats || {}).replays, '第一次過關照舊，也不算重打'); }

const q = n => { const x = load(n, 0).save.__t.x; return [x.questReward(35), x.weekStampReward()]; };
ok(q(30)[0] === 70 && q(30)[1] === 300, `後期懸賞一張約 ${q(30)[0]}、蓋章 ${q(30)[1]}`);
ok(load(30, 0).save.__t.x.guestPrize() === 100, '客人一次 100');
const x = a.save.__t.x, sum = l => l.reduce((n, v) => n + v, 0);
ok(sum(x.DAY_SEALS.map(s => s.pay)) === 240 && x.TRAIN_PAY === 120 && x.LAMP_PAY === 100 && sum(x.WEEK_REWARDS) === 900, '挑戰頁：每日 240、末班車 120、停電夜 100、名台 900');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
