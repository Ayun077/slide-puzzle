// 遊技券系統測試：上限 5 張、每 20 分鐘回 1 張、第壹關免費、首通退券、金錠買券
// 用法：node sim/ticket.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';

const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8');
const HTML = readFileSync(new URL('index.html', R), 'utf8');
const load = (extra = {}) => loadShowaHeadless(GAME, HTML, {
  save: { tutorialDone: true, playerName: 't', gems: 200, storySeen: { prologue: 1 }, clearedStages: [0], ...extra }
});

let fail = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) fail++; };

const a = load();
const t0 = 1_700_000_000_000;
ok(a.ticketLeft(t0) === 5, '初始滿券 5 張');
ok(a.stageTicketCost(a.STAGES[0]) === 0 && a.stageTicketCost(a.STAGES[1]) === 1, '第壹關免費、第貳關起收 1 張券');

a.startStage(0, 'campaign');
ok(a.ticketLeft() === 5, '打第壹關不扣遊技券');

const g0 = a.save.gems;
a.startStage(1, 'campaign');
ok(a.save.gems === g0, '打第貳關不扣金錠');
ok(a.ticketLeft() === 4, '打第貳關扣 1 張遊技券');
a.run.cash = 9999;
a.finishRun(true);
ok(a.ticketLeft() === 5 && a.run.ticketRefunded === true, '首次通關自動退還 1 張遊技券');

// 重打已過關：不退券
a.startStage(1, 'campaign');
a.run.cash = 9999;
a.finishRun(true);
ok(a.ticketLeft() === 4 && !a.run.ticketRefunded, '重打已過關不退券');

// 時間回復測試
const b = load();
b.ticketSync(t0);
b.ticketUse(3, t0);
ok(b.ticketLeft(t0) === 2, '扣 3 張剩 2 張');
ok(b.ticketLeft(t0 + 19 * 60 * 1000) === 2, '19 分鐘還沒回');
ok(b.ticketLeft(t0 + 20 * 60 * 1000) === 3, '20 分鐘自動回 1 張');
ok(b.ticketLeft(t0 + 200 * 60 * 1000) === 5, '久未上線最多回到上限 5 張');

// 金錠買券 + 沒券擋入場
const c = load({ gems: 100 });
c.ticketUse(5);
ok(c.ticketLeft() === 0, '用光 5 張券');
c.startStage(1, 'campaign');
ok(!c.run, '沒遊技券不能進第貳關');
ok(c.ticketBuy(1) && c.ticketLeft() === 1 && c.save.gems === 60, '花 40 金錠買 1 張遊技券');
c.startStage(1, 'campaign');
ok(!!c.run && c.ticketLeft() === 0, '買完券後順利開局');

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
