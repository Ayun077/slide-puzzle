// 小學生借彈珠：什麼時候能借、只在下一局主線用、不會變成自己的、打完問一次
// 用法：node sim/kid-loan.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 90000, storySeen: { prologue: 1 }, clearedStages: [...Array(12).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const { save, MARBLES } = api, start = (id, mode = 'campaign', o) => { save.gems = 90000; api.startStage(id, mode, false, o); return api.run; };
const own = JSON.stringify(save.unlockedMarbles), eq = save.equippedMarble;

ok(!api.kidOpen() && !api.kidBorrow(), '沒見過小學生：不能借');
save.patrons = { kid: { n: 1, last: 'win' } };
ok(api.kidOpen() && api.patronAct('kid'), '見過面：可以借');
ok(/借你/.test(api.patronHubLine('kid', 0)) && !/借你/.test(api.patronHubLine('kid', 1)), '第一句就說要借，後面不重複');
{ const c = save.clearedStages, f = save.featSeen; save.clearedStages = [0, 1]; save.featSeen = []; ok(!api.kidOpen(), '彈珠收藏還沒開放：不借'); save.clearedStages = c; save.featSeen = f; }
save.unlockedMarbles = MARBLES.map(m => m.id); ok(!api.kidOpen() && !api.patronAct('kid'), '彈珠都有了：不借'); save.unlockedMarbles = JSON.parse(own);
const m = api.kidMarble();
const topOwn = () => Math.max(...MARBLES.filter(x => save.unlockedMarbles.includes(x.id)).map(x => x.price || 0));
ok(m === api.kidMarble() && !save.unlockedMarbles.includes(m.id) && m.price > topOwn(), `同一天都是同一顆，比手上的都貴（${m.name}）`);
{ // 就算同一天的輪次一直算到同一格，也不會跟上次借的一樣
  const seen = [], want = api.kidLacks().filter(x => x.price > topOwn()).length;
  for (let i = 0; i < 30; i++) { save.kidLoan = seen.length ? { d: '2000-01-01', id: seen.at(-1), st: 'done' } : null; seen.push(api.kidMarble().id); }
  save.kidLoan = null;
  ok(seen.every((x, i) => !i || x !== seen[i - 1]), `連續借不會同一顆（${want} 顆可借）`);
}
save.unlockedMarbles = [...JSON.parse(own), 'shogun']; ok(!api.kidOpen(), '最貴的已經有了：不借便宜的'); save.unlockedMarbles = JSON.parse(own);

ok(api.kidBorrow() && api.kidHeld() === m && !api.kidBorrow() && !api.kidOpen(), '借一顆，不能再借');
for (const mode of ['daily', 'weekly', 'endless']) { const r = start(0, mode); ok(!r.lent && api.kidHeld(), `${mode} 不會用掉`); }
save.featSeen = [...(save.featSeen || []), 'dark'];
{ const r = start(5, 'campaign', { dark: true }); ok(!r.lent && api.kidHeld(), '摸黑打不會用掉'); }
let r = start(12);
ok(r.lent === m.id && r.marble.id === m.id && r.marble.lv === 0, '下一局主線：用借來的，沒有研磨');
ok(!r.useMarble, '不算自己的彈珠用過一次');
ok(JSON.stringify(save.unlockedMarbles) === own && save.equippedMarble === eq, '沒有變成自己的，原本裝的也沒動');
ok(!api.kidHeld() && !api.kidAsk() && !api.kidOpen(), '還在打那一局：不問也不再借');
ok(start(12).marble.id === eq, '再打一局：換回自己的');
ok(api.kidAsk() && /店裡也有賣/.test(api.patronHubLine('kid', 0)), '借的那局打完：問好不好打');
save.lastRun = null; save.patrons = { kid: { n: 1 } };
ok(api.patronHere().includes('kid'), '打完一定在店裡');
api.kidDone(); ok(!api.kidAsk() && !api.kidOpen(), '問過就不再問，當天也不再借');
save.kidLoan.d = '2000-01-01'; ok(api.kidOpen(), '隔天又能借');
save.kidLoan = { d: '2000-01-01', id: m.id, st: 'held' }; ok(!api.kidOpen() && api.kidHeld(), '沒打的留著，不會過期');
save.gems = 0; api.startStage(12, 'campaign'); ok(api.kidHeld(), '錢不夠進不了場：不會用掉');
save.unlockedMarbles.push(m.id); ok(!api.kidHeld() && start(12).lent === '', '自己買了那顆：借的作廢'); save.unlockedMarbles = JSON.parse(own);
const ids = ['noodle', 'kid', 'rival', 'guard', 'nail', 'broker']; save.patrons = Object.fromEntries(ids.map(i => [i, { n: 3, last: 'win' }]));
const rate = () => { let n = 0; for (let i = 0; i < 1000; i++) { save.lastRun = { s: 11, won: true, t: 1e12 + i * 98765 }; const h = api.patronHere(); if (h.includes('kid')) n += 1; if (h.length > 2 || new Set(h).size !== h.length) n = NaN; } return n / 10; };
save.kidLoan = null; const a = rate(); save.kidLoan = { d: api.getTodayKey(), id: m.id, st: 'done' }; const b = rate();
ok(a > 45 && a < 70 && b < 25, `能借時約五六成會在（${a}%），借過回到平常（${b}%）`);
for (const x of [null, 5, 'x', {}, { id: 'gone', st: 'held' }, { id: m.id }]) { save.kidLoan = x; start(12); api.patronHere(); ok(!api.run.lent, `存檔欄位壞掉也不會當（${JSON.stringify(x)}）`); }
console.log(bad ? `失敗 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
