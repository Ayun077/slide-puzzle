// 魂匣：磨滿三級＋用滿 10 局才有魂、裝法規則、壞存檔不出錯、每個模式都生效
// 用法：node sim/soul.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const IDS = ['glass', 'iron', 'taichi', 'koban', 'amber', 'jade', 'sakura', 'lucky7'];
const all = v => Object.fromEntries(IDS.map(i => [i, v]));
const load = (extra = {}) => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, storySeen: { prologue: 1 }, clearedStages: [...Array(29).keys()], unlockedMarbles: ['brass', ...IDS, 'shogun', 'kinshachi', 'goyo'], equippedMarble: 'goyo', marbleLv: all(3), marbleUses: all(10), ...extra } });

const a = load();
ok(Object.keys(a.SOULS).join() === IDS.join(), '八顆珠有魂，含黑鐵丸與琥珀');
ok(IDS.every(a.soulOwned), '磨滿三級、用滿 10 局就有魂');
ok(!load({ marbleUses: all(9) }).soulOwned('sakura'), '只用 9 局還沒有');
ok(!load({ marbleLv: all(2) }).soulOwned('sakura'), '只磨到二級還沒有');
ok([...a.MARBLES, ...a.GIFT_MARBLES].every(m => a.SOUL_SLOTS[m.id] >= 1), '每顆珠都有魂格');
ok(a.soulToggle('sakura', 'sakura') === 'self', '自己的魂不能裝自己');
ok(a.soulToggle('goyo', 'sakura') === 'on' && a.soulToggle('goyo', 'glass') === 'swap' && a.soulFit('goyo').join() === 'glass', '倍率魂只能裝一個，再裝就換掉');
['koban', 'jade', 'taichi'].forEach(i => a.soulToggle('goyo', i));
ok(a.soulFit('goyo').length === 4 && a.soulToggle('goyo', 'iron') === 'full', '四格滿了就裝不下');
ok(a.soulToggle('goyo', 'koban') === 'off' && a.soulFit('goyo').length === 3, '再點一次拿下');
ok(load({ clearedStages: [...Array(7).keys()], marbleSouls: { goyo: ['koban'] } }).soulFit('goyo').length === 0, '第 8 關過關前沒有效果');
const junk = load({ marbleSouls: { goyo: ['xx', 'koban', 'koban', 'sakura', 'glass', null, 'iron', 'jade', 'amber'], brass: 'oops', sakura: ['sakura'] } });
ok(junk.soulFit('goyo').join() === 'koban,sakura,iron,jade' && !junk.soulFit('brass').length && !junk.soulFit('sakura').length, '壞存檔只留合規的');

// 每個模式都生效；研磨只在主線
const fit = { goyo: ['sakura', 'koban', 'jade', 'taichi'] };
const base = load(), g = load({ marbleSouls: fit });
base.startStage(5, 'campaign'); g.startStage(5, 'campaign');
ok(g.run.marble.slotAdd === base.run.marble.slotAdd + 1 && Math.abs(g.run.marble.splitChance - base.run.marble.splitChance - 0.15) < 1e-9 && g.run.marble.souls.length === 4, '主線：翠玉魂全袋 +1、陰陽魂雙發 +15%');
for (const mode of ['endless', 'daily']) { g.startStage(5, mode); ok(g.run.marble.souls.length === 4 && !g.run.marble.valMult && g.run.marble.slotAdd === g.GIFT_MARBLES.find(m => m.id === 'goyo').slotAdd + 1, `${mode} 套用魂、不套用研磨`); }
{ // 名台是指定珠：算那顆珠自己裝的魂
  const w = load({ marbleSouls: Object.fromEntries(Object.keys(a.SOUL_SLOTS).map(i => [i, [i === 'koban' ? 'iron' : 'koban']])) });
  w.startStage(5, 'weekly');
  ok(w.run.marble.souls.join() === (w.run.marble.id === 'koban' ? 'iron' : 'koban') && !w.run.marble.valMult, 'weekly 套用指定珠的魂');
}
{ // 對戰：雙方各算各的，對手送來的先過濾
  g.startVersus(5, 'soul', null, null, [g.vsMySouls(), { goyo: ['glass', 'sakura', 'goyo', 'constructor', 'koban', 'koban'], brass: ['iron', 'jade'], xx: ['iron'] }]);
  g.vsAction(0, 'marble', { id: 'goyo' }); g.vsAction(1, 'marble', { id: 'goyo' });
  const [r, b] = [g.vsMarble(0), g.vsMarble(1)];
  ok(r.souls.length === 4 && r.splitChance > b.splitChance && !r.valMult, 'versus 紅方用自己的魂、不套用研磨');
  ok(b.souls.join() === 'glass,koban' && JSON.stringify(g.run.vs.souls[1]) === '{"brass":["iron"],"goyo":["glass","koban"]}', 'versus 對手的魂只留合規的');
  g.startVersus(5, 'soul2'); g.vsAction(0, 'marble', { id: 'goyo' }); g.vsAction(1, 'marble', { id: 'goyo' });
  ok(!g.vsMarble(0).souls && g.run.vs.souls.every(s => !Object.keys(s).length), 'versus 沒帶魂的舊寫法照常');
}

// 每種魂真的多賺到錢：同一顆珠、同一個落點比較
function land(souls, { combos = 0, tulip = 0 } = {}) {
  const x = load({ equippedMarble: 'shogun', marbleSouls: { shogun: souls } });
  x.startStage(0, 'campaign');
  const run = x.run;
  run.mutator = null; run.boardEv = null; run.pegs = []; run.movers = []; run.relics = []; run.relicLevels = {}; run.tulipOpen = tulip;
  x.launchFromPlunger(0.5); run.balls.length = 1; run.boardEv = null;
  Object.assign(run.balls[0], { inPlay: true, x: 22 + (534 - 22) / 5 * 1.5, y: 690, vx: 0, vy: 200, val: 1000, combos });
  const c0 = run.cash;
  for (let i = 0; i < 240 && run.balls.length; i++) x.stepPhysics(1 / 60);
  return run.cash - c0;
}
ok(Math.abs(land(['glass'], { combos: 12 }) / land([], { combos: 12 }) - 1.15) < 0.01 && land(['glass']) === land([]), '紅白魂：12 連擊 x1.15，不到不加');
ok(Math.abs(land(['sakura'], { tulip: 1 }) / land([], { tulip: 1 }) - 1.25) < 0.01 && land(['sakura']) === land([]), '夜櫻魂：開花 x1.25，沒開不加');
function hit(souls, type, combos = 0) { // 直直掉到一根釘上撞一下
  const x = load({ equippedMarble: 'shogun', marbleSouls: { shogun: souls } });
  x.startStage(0, 'campaign');
  const run = x.run, p = run.pegs.find(q => q.type !== 'pin');
  run.mutator = null; run.boardEv = null; run.movers = []; run.relics = []; run.relicLevels = {};
  Object.assign(p, { x: 278, y: 400, type, level: 1, lucky: false }); run.pegs = [p];
  x.launchFromPlunger(0.5); run.balls.length = 1; run.boardEv = null;
  const b = run.balls[0];
  Object.assign(b, { inPlay: true, x: 280, y: 370, vx: 0, vy: 200, val: 100, combos });
  const c0 = run.cash;
  for (let i = 0; i < 60 && b.combos === combos; i++) x.stepPhysics(1 / 60);
  return { v: b.val, c: run.cash - c0, hit: b.combos - combos };
}
const d = (id, type, k = 0) => { const p = hit([], type, k), q = hit([id], type, k); return [q.v - p.v, q.c - p.c, q.hit]; };
ok(d('iron', 'basic').join() === '2,0,1', '黑鐵魂：大銅釘幣值 +2');
ok(d('iron', 'pin')[0] === 0 && d('amber', 'pin').join() === '3,0,1' && d('amber', 'basic')[0] === 0, '琥珀魂：只有細銅釘幣值 +3');
ok(d('koban', 'gold').join() === '0,12,1' && d('koban', 'basic')[1] === 0, '小判魂：撞零件 +$12');
ok(d('lucky7', 'basic', 6).join() === '0,35,1' && d('lucky7', 'basic', 3)[1] === 0, '七福魂：第 7 連擊 +$35');

// 打完一局算一次：失敗也算；中途離開與對戰不算
const u = load({ marbleUses: {}, equippedMarble: 'sakura' });
u.startStage(5, 'campaign'); u.startStage(5, 'campaign');
ok(u.marbleUses('sakura') === 0, '沒打完不算');
u.finishRun(false);
ok(u.marbleUses('sakura') === 1, '失敗也算一次');
u.startStage(5, 'campaign'); u.run.marble = u.MARBLES[0]; u.finishRun(true);
ok(u.marbleUses('sakura') === 2 && u.marbleUses('brass') === 0, '途中被換珠，仍算原本那顆');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
