// 停電夜：開放時機、一天一次金錠、兩台輪流、人人同條件、照到才算錢、一次一顆、摸黑裝零件、不碰主線續局
// 用法：node sim/dark.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const hook = '  function shoutClose() {';
const GAME = read('game.js').replace(hook, `  save.__t = { startStage, finishRun, lampNight: () => lampNight(), lampPaid: () => lampPaid(), get LAMP_NIGHTS() { return LAMP_NIGHTS; }, get LAMP_PAY() { return LAMP_PAY; }, lampGrab, launchFromPlunger, stepPhysics, featureOn, getTodayKey, run: () => run };\n${hook}`), HTML = read('index.html');
const load = (n, extra = {}) => { const a = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 1000, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()], ...extra } }); return Object.assign(a.save.__t, { save: a.save }); };
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const go = (t, id = t.lampNight().stage) => { t.startStage(id, 'train', false, { lamp: true }); return t.run(); };

ok(!load(15).featureOn('dark') && load(16).featureOn('dark'), '過第 16 關才開放');
const t = load(16), strong = load(20, { equippedMarble: 'shogun', unlockedMarbles: ['brass', 'shogun', 'glass'], upgrades: { extraDrops: 3, startRelic: 2, wrenchUses: 2, tulipOpening: 2, nudgeCap: 3 } });
for (const n of t.LAMP_NIGHTS) {
  const look = x => { const r = go(x, n.stage); return JSON.stringify([r.marble, r.inventory, r.relics, r.mainCharms, r.wrenchLeft, r.dropsLeft, r.nudgesLeft, r.tulipOpen, r.stage.bills, r.pegs.filter(p => p.type !== 'pin').map(p => p.type)]); };
  ok(look(t) === look(strong), `${n.place[0]}：強化全開和沒強化的人，珠子、零件、盤面都一樣`);
  ok(t.run().stage.ch === n.ch && [0, 5].includes(n.ch), `${n.place[0]}：台子在會停電的地區`);
}
ok(new Set(t.LAMP_NIGHTS.map(n => n.stage)).size === 2 && t.LAMP_NIGHTS.includes(t.lampNight()), '兩台輪流');
let r = go(t);
const hole = r.pegs.find(p => p.type === 'empty'), e = { pointerId: 1 };
Object.assign(r.lamp, { x: hole.x + 300, y: hole.y + 300 }); ok(t.lampGrab(e, hole), '沒照到的孔：是拖燈，不會裝零件');
Object.assign(r.lamp, { x: hole.x, y: hole.y }); ok(!t.lampGrab(e, hole), '照到的孔：可以裝');
const n0 = r.dropsLeft; t.launchFromPlunger(0.5); t.launchFromPlunger(0.5); ok(r.balls.length === 1 && r.dropsLeft === n0 - 1, '一次只射一顆');
const cashOf = lit => { let sum = 0; for (let k = 0; k < 6; k++) { const q = go(t); q.stage.bills = [1e12]; t.launchFromPlunger(0.3 + k * 0.1); for (let i = 0; i < 2400 && q.balls.length; i++) { const b = q.balls[0]; Object.assign(q.lamp, lit ? { x: b.x, y: b.y } : { x: -999, y: -999 }); Object.assign(q.lamp, { wx: q.lamp.x, wy: q.lamp.y }); t.stepPhysics(1 / 60); } sum += q.cash; } return sum; };
{ const on = cashOf(true), off = cashOf(false); ok(on > off * 5, `一直照著比完全沒照多很多（${Math.round(on)} 對 ${Math.round(off)}）`); }
const end = (won, d) => { const q = go(t); if (d) q.lamp.d = d; q.cash = won ? 9000 : 0; const g = t.save.gems; t.finishRun(won); return t.save.gems - g; };
t.save.darkTried = 1; ok(!t.lampPaid(), '舊存檔的記號不算今天領過');
ok(end(false) === 0 && !t.lampPaid(), '輸了不給');
ok(end(true) === t.LAMP_PAY && t.lampPaid(), `今天第一次過 +${t.LAMP_PAY}`);
ok(end(true) === 0, '今天第二次不再給');
{ const g = t.save.gems; go(t); ok(t.save.gems === g, '免費'); }
t.save.lastRun = null; const seal = JSON.stringify([t.save.clearedStages, t.save.stageSeals]); end(true); ok(JSON.stringify([t.save.clearedStages, t.save.stageSeals]) === seal, '不影響主線進度');
t.startStage(3, 'campaign'); ok(!t.run().lamp && !t.run().dark, '主線不會黑');
t.startStage(12, 'train'); ok(!t.run().lamp && !!t.run().train, '末班車還是末班車');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
