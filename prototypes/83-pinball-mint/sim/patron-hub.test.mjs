// 主頁四位常客的功能：吃碗麵、賭下一關、看盤面、去搭車
// 用法：node sim/patron-hub.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 90000, storySeen: { prologue: 1 }, clearedStages: [...Array(14).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const { save } = api, start = (id, mode = 'campaign', o) => { save.gems = 90000; api.startStage(id, mode, false, o); return api.run; };
const finish = won => { const r = api.run; r.balls.length = 0; r.dropsLeft = 0; if (won) { r.wave = r.stage.bills.length - 1; r.cash = 1e8; } else r.cash = 0; api.finishRun(won); };
const four = ['noodle', 'rival', 'nail', 'guard'];

ok(four.every(id => !api.patronPitch(id) && !api.patronAct(id)), '沒見過面：四位都沒有按鈕');
save.patrons = Object.fromEntries(api.PATRON_IDS.map(id => [id, { n: 1, last: 'win' }]));

// ---- 麵 ----
const base = start(14).dropsLeft;
ok(api.bowlOpen() && /算我的/.test(api.patronHubLine('noodle', 0)), '麵攤阿伯：第一句就請吃麵');
ok(api.bowlEat() && !api.bowlEat() && !api.bowlOpen(), '一天一碗');
ok(!start(3).bowl && api.bowlHeld(), '重打舊關不會用掉');
for (const m of ['daily', 'weekly', 'endless']) ok(!start(0, m).bowl && api.bowlHeld(), `${m} 不會用掉`);
let r = start(14); const add = r.bowl;
ok(add > 0 && r.dropsLeft === base + add && !api.bowlHeld(), `下一關：第一波多 ${add} 顆`);
r.balls.length = 0; r.dropsLeft = 0; r.cash = 1e6; const w = r.wave; api.checkWaveAdvance();
ok(r.wave === w + 1 && r.dropsLeft === base + add, '第二波也多');
ok(start(14).dropsLeft === base && !api.bowlOpen(), '重開那一局就沒了，今天也不能再吃');
save.bowl.d = '2000-01-01'; ok(api.bowlOpen(), '隔天又能吃');

// ---- 賭 ----
ok(api.rivalStage().id === 14 && api.rivalOpen() && /第 15 關/.test(api.patronHubLine('rival', 0)), '大叔：賭下一個沒過的關');
const purse = save.gems; save.gems = 0; ok(!api.rivalAccept() && save.gems === 0, '金錠不夠押：賭不成，不會變負的'); save.gems = purse;
ok(api.rivalAccept() && !api.rivalAccept() && !api.rivalOpen() && api.rivalBetSt() === 'held', '一次只賭一場'); ok(save.gems === purse - api.rivalBet().pay, '賭的時候先押');
start(3); ok(!api.run.bet && api.rivalBetSt() === 'held', '打別的關不算');
const pay = api.rivalBet().pay; start(14);
ok(api.run.bet && api.rivalBetSt() === 'out' && !api.patronPitch('rival'), '打賭的那一局，還沒打完不說話');
let g = save.gems; finish(true);
ok(api.rivalBetSt() === 'win' && api.patronMust().includes('rival') && api.patronHere().includes('rival'), '一次就過：他一定在店裡等');
ok(/第 15 關居然/.test(api.patronHubLine('rival', 0)) && api.patronAct('rival').btn.includes(pay * 2), `說的是賭的那一關，按鈕寫 ${pay * 2}`);
g = save.gems; ok(api.rivalClose() === pay * 2 && save.gems === g + pay * 2 && api.rivalClose() === 0 && save.gems === g + pay * 2, '只能收一次');
ok(!api.rivalOpen(), '今天不再賭'); save.rivalBet.d = '2000-01-01'; ok(api.rivalOpen(), '隔天又能賭');
api.rivalAccept(); start(15); g = save.gems; start(15); ok(!api.run.bet && api.rivalBetSt() === 'lose', '重開那一局：算沒過');
ok(/沒過吧/.test(api.patronHubLine('rival', 0)) && !api.patronAct('rival'), '沒過：只說一句，沒有按鈕');
g = save.gems; ok(api.rivalClose() === 0 && save.gems === g && !api.rivalBetSt(), '沒過：押的那筆不退，也不多扣');
save.rivalBet.d = '2000-01-01'; api.rivalAccept(); start(15); finish(false); ok(api.rivalBetSt() === 'lose', '打完輸了也算沒過'); api.rivalClose();
{ const all = api.STAGES.filter(s => (s.ch || 0) < 10), sum = all.reduce((a, s) => a + api.rivalPay(s), 0), fee = all.reduce((a, s) => a + (api.STAGE_ENTRY_FEES[s.id] || 0), 0); ok(sum < fee * 0.35, `全部賭贏一輪 ${sum} 錠，門票共 ${fee}`); }

// ---- 看盤面 ----
r = start(3); const holes = r.pegs.filter(p => p.type === 'empty');
Object.assign(holes[0], { type: 'gold', level: 1, placedWave: 0 }); Object.assign(holes[1], { type: 'mult', level: 2, placedWave: 0 });
r.wave = 3; r.holeBy = { [holes[2].id]: 20 }; r.hitBy = { [holes[0].id]: { type: 'gold', w: 0, n: 2 }, [holes[1].id]: { type: 'mult', w: 0, n: 30 } };
let n = api.nailFind();
ok(n && n.type === 'gold' && n.hx === Math.round(holes[2].x) && n.hit < 1, '指出最少被撞到的那個，和珠子常走的孔');
r.holeBy = { [holes[2].id]: 2 }; ok(!api.nailFind(), '沒有明顯更好的孔：不硬說');
r.hitBy[holes[0].id].type = 'split'; r.holeBy = { [holes[2].id]: 20 }; ok(api.nailFind().hit === 0, '同一個孔換過零件：舊的次數不算');
finish(false); ok(api.nailOpen() && /幾乎沒碰到/.test(api.patronHubLine('nail', 0)), '打完一局，她會說');
save.nailTip.seen = 1; ok(!api.nailOpen() && !api.patronAct('nail'), '看過就不再提');
r = start(3); { const p = r.pegs.find(q => q.type === 'empty'); Object.assign(p, { type: 'gold', level: 1, placedWave: 0 }); r.balls.length = 0; api.launchFromPlunger(0.5); Object.assign(r.balls[0], { x: p.x, y: p.y - p.r - 14, vx: 0, vy: 150, inPlay: true }); for (let i = 0; i < 40; i++) api.stepPhysics(1 / 120); ok(r.hitBy && r.hitBy[p.id] && r.hitBy[p.id].n >= 1, '撞到零件有記次數'); }

// ---- 末班車 ----
ok(api.featureOn('train') === !!api.patronAct('guard') || api.trainPaid(), '車掌小姐：末班車開放、今天還沒搭上才帶路');
{ const c = save.clearedStages, f = save.featSeen; save.clearedStages = [0, 1, 2]; save.featSeen = []; ok(!api.rideOpen(), '還沒開放：不提'); save.clearedStages = c; save.featSeen = f; }

{ const old = save.trainDay; save.trainDay = undefined;
  ok(!api.trainHeld(), '沒找車掌：不多攔');
  api.rideHold(); ok(api.trainHeld() && !api.trainPaid(), '從她那裡去搭：今天多攔五秒');
  const go = () => { api.startStage(api.TRAIN_STAGE, 'train'); const r = api.run, u = r.train; u.going = true; let n = 0, last = null; while (!u.over && n < 6000) { const c = api.trainCar(u); if (u.left < 12 && u.hold) last = c && c.open; api.trainTick(1 / 60); n++; if (u.left <= 0) break; } return [n / 60, last]; };
  const [sec, open] = go(); ok(Math.abs(sec - 65) < 0.5, `一共六十五秒，只攔一次（${sec.toFixed(1)}）`); ok(open, '攔的時候車還停著、門開著');
  ok(save.trainDay.best === 0 && api.trainHeld(), '沒搭上：再打還是有');
  save.trainDay.paid = true; ok(!api.trainHeld() && Math.abs(go()[0] - 60) < 0.5, '搭上以後回到六十秒');
  save.trainDay = { d: '2020-01-01', best: 5, hold: 1 }; ok(!api.trainHeld(), '隔天要再找她');
  save.trainDay = old; }

// ---- 都有事時誰會來 ----
save.bowl = null; save.rivalBet = null; save.kidLoan = null; save.brokerBox = null; save.nailTip = { ...n, seen: undefined }; const seen = {}; let none = 0;
for (let i = 0; i < 2000; i++) { save.lastRun = { s: 11, won: true, t: 1e12 + i * 98765 }; const h = api.patronHere(); if (!h.length) none += 1; if (h.length > 2 || new Set(h).size !== h.length) bad += 1; h.forEach(x => { seen[x] = (seen[x] || 0) + 1; }); }
ok(api.PATRON_IDS.every(id => seen[id] > 100), `六位都輪得到，最多兩位 ${JSON.stringify(seen)}，沒人 ${none}`);
for (const x of [5, 'x', {}, { st: 'win' }, { s: 99, st: 'win', pay: 9 }]) { save.rivalBet = save.bowl = save.nailTip = x; api.patronHere(); four.forEach(id => { api.patronPitch(id); api.patronAct(id); api.patronHubLine(id, 0); }); ok(start(14) && !api.run.bet, `存檔欄位壞掉也不會當（${JSON.stringify(x)}）`); }
save.rivalBet = save.bowl = save.nailTip = null; save.clearedStages = [...Array(30).keys()];
ok(!api.bowlOpen() && !api.rivalOpen(), '全部過關後：不請麵也不賭');
console.log(bad ? `失敗 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
