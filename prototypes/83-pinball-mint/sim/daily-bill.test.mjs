// 每日番付：開局挑 3 次補給、一波定勝負；帳單照進度變難、當天定下來不變；重打賺得比主線少
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), G = readFileSync(new URL('game.js', R), 'utf8'), H = readFileSync(new URL('index.html', R), 'utf8');
const load = n => loadShowaHeadless(G, H, { save: { tutorialDone: true, playerName: 't', gems: 1000, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()] } });
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'OK ' : 'NG '} ${t}`); if (!c) bad++; };
const a = load(16);
let one = true, up = true;
for (let s = 0; s < 30; s++) for (let n = 0; n <= 30; n++) { const b = a.dailyBills(n, s); if (b.length !== 1 || !(b[0] > 0) || b[0] % 500) one = false; if (n && b[0] < a.dailyBills(n - 1, s)[0]) up = false; }
ok(one, '每一關都只有一張帳單'); ok(up, '過越多關帳單越高，不會倒退');
const dc = a.getDailyConfig(), was = dc.bills.join(); a.save.clearedStages.push(16, 17, 18); ok(a.getDailyConfig().bills.join() === was, '當天過了新的關也不會換帳單');
a.startStage(dc.stage.id, 'daily');
ok(a.run.dayBills.join() === was && a.currentWaveBill() === Math.round(dc.bills[0] * (a.run.mutator && a.run.mutator.id === 'heavy_tax' ? 1.12 : 1)), '開打用的就是今天的帳單');
ok(a.run.inDraft && a.run.openDrafts === a.DAY_DRAFTS && a.run.dropsLeft >= a.DAY_BALLS, '開局先挑補給，珠子十顆起');
a.resumeRun(); ok(a.run.inDraft && a.run.openDrafts === a.DAY_DRAFTS, '挑到一半關掉，回來接著挑，次數不變');
let junk = 0, pinch = 0;
for (let i = 0; i < 300; i++) junk += a.buildDraftPicks().filter(p => ['wild_golden_rain', 'wild_overclock'].includes(p.kind) || p.kind === 'relic' && p.relic.id === 'koban_pouch').length;
for (let i = 0; i < 60; i++) { a.startStage(dc.stage.id, 'daily'); if (a.run.mutator && a.run.mutator.id === 'penny_pincher') pinch++; }
ok(!junk && !pinch, '開局不會給只打一波沒用、或直接付帳單的東西');
const end = won => { a.startStage(dc.stage.id, 'daily'); a.run.inDraft = false; a.run.openDrafts = 0; const g = a.save.gems; a.run.cash = won ? 9e6 : 0; a.finishRun(won); return a.save.gems - g; };
const B = dc.bills[0], pay = x => { a.startStage(dc.stage.id, 'daily'); a.run.inDraft = false; a.run.openDrafts = 0; a.run.mutator = null; const g = a.save.gems; a.run.cash = B * x; a.finishRun(x >= 1); return a.save.gems - g; };
ok(end(false) === 12, '沒過給 12'); ok(pay(1.2) === 100, '第一個印 100'); ok(pay(1.5) === 20, '沒有新的印給 20'); ok(pay(3.1) === 140, '一次補兩個印 80'); ok(end(true) === 20, '三個印領完，重打給 20');
ok(a.DAY_SEALS.reduce((s, x) => s + x.pay, 0) === 240, '三個印合計 240');
{ const b = load(14), p0 = b.dayPower(); Object.assign(b.save.upgrades, { extraDrops: 3, starForge: 2, startRelic: 2, doubleDraft: 2, tulipBoost: 3, nudgeCap: 3, draftSlots: 2, linkReach: 2 }); ok(p0 === 14 && b.dayPower() > 25, '同樣過 14 關，改造買得多帳單比較高'); }
a.startStage(dc.stage.id, 'daily'); a.run.inDraft = false; a.run.openDrafts = 0; a.run.cash = 9e6; a.run.dropsLeft = 0; a.checkWaveAdvance();
for (let i = 0; i < 600 && !a.run.gameOver; i++) a.pegShowTick ? a.pegShowTick(1 / 60) : a.stepPhysics(1 / 60);
ok(!a.run.inDraft && a.run.wave <= 1, '打完一波不會跳下一波補給');
{ // 排行：比帳單的幾倍
  a.startStage(dc.stage.id, 'daily'); a.run.inDraft = false; a.run.mutator = null; a.run.cash = dc.bills[0] * 1.355; ok(a.dayPct(a.run) === 135 && a.dayX(135) === '×1.35', '賺到帳單 1.355 倍記 135，顯示 ×1.35');
  a.save.dailyTop = null; a.finishRun(true); const x = a.dayBestPct(); a.startStage(dc.stage.id, 'daily'); a.run.cash = 1000; a.finishRun(false); ok(x === 135 && a.dayBestPct() === 135, '今日最高留最好的那次');
  a.startStage(dc.stage.id, 'daily'); a.run.cash = 9e12; ok(a.dayPct(a.run) === 10000, '最多記 100 倍，跟伺服器上限一致');
  a.save.dailyTop = { d: '2000-01-01', pct: 900 }; ok(a.dayBestPct() === 0, '隔天重新算');
}
a.startStage(3, 'campaign'); ok(!a.run.openDrafts && !a.run.inDraft && a.run.dropsLeft < 10, '主線照舊：沒有開局補給、珠數不變');
process.exit(bad ? 1 : 0);
