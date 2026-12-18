// 7 日新手迎新禮測試：每天領一次、斷天不歸零、第 7 天送小判彈珠（已有則改送 800 錠）
// 用法：node sim/welcome7.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';

const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8');
const HTML = readFileSync(new URL('index.html', R), 'utf8');
const load = (extra = {}) => loadShowaHeadless(GAME, HTML, {
  save: { tutorialDone: true, playerName: 't', gems: 100, storySeen: { prologue: 1 }, clearedStages: [0], ...extra }
});

let fail = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) fail++; };

const a = load();
ok(a.WELCOME7.length === 7, '共有 7 天獎勵');
ok(a.welcome7Ready(), '新帳號第 1 天可領');
const r1 = a.welcome7Claim();
ok(r1 && r1.day === 1 && r1.gems === 100 && a.save.gems === 200, '第 1 天領到 100 金錠');
ok(!a.welcome7Ready() && !a.welcome7Claim(), '同一天不能重複領');

// 模擬隔天（或隔很多天）不會歸零
a.save.welcome7.last = '2026-01-01';
ok(a.welcome7Ready(), '換天可繼續領第 2 天');
const t0 = a.ticketLeft();
const r2 = a.welcome7Claim();
ok(r2 && r2.day === 2 && r2.tickets === 3 && a.ticketLeft() === t0 + 3, '第 2 天領到 3 張遊技券（可超過自然回復上限）');

// 模擬領到第 7 天（還沒拿過小判彈珠）
a.save.welcome7 = { days: 6, last: '2026-01-01' };
const r7 = a.welcome7Claim();
ok(r7 && r7.day === 7 && r7.marble === 'koban' && a.save.unlockedMarbles.includes('koban'), '第 7 天解鎖小判彈珠');
ok(!a.welcome7Ready(), '7 天全領完不再跳出');

// 已經有小判彈珠的人第 7 天改送 800 錠
const b = load({ unlockedMarbles: ['brass', 'koban'], welcome7: { days: 6, last: '2026-01-01' } });
const b7 = b.welcome7Claim();
ok(b7 && b7.day === 7 && !b7.marble && b7.gems === 800 && b.save.gems === 900, '已有小判彈珠時第 7 天改發 800 金錠');

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
