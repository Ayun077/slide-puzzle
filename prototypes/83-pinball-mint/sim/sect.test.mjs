// 流派：補給固定留一張相配的、核心越多越強、名台不受影響
// 用法：node sim/sect.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const a = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const go = (id, mode = 'campaign') => { a.save.gems = 9e6; a.startStage(id, mode); const r = a.run; for (const k in r.inventory) r.inventory[k] = 0; r.relics = []; r.relicLevels = {}; return r; };
const keyOf = p => (p.kind === 'part' ? p.key : p.kind === 'relic' ? p.relic.id : '');
for (const id in a.SECTS) {
  const r = go(10), s = a.SECTS[id], all = [...s.core, ...s.mate, ...s.relic];
  r.inventory[s.core[0]] = 1;
  let every = true, core = 0, dup = false;
  for (let i = 0; i < 300; i++) {
    const p = a.buildDraftPicks(), t = p.filter(x => x.sect);
    if (t.length !== 1 || t[0].sect !== id || !all.includes(keyOf(t[0]))) every = false;
    if (p.some(x => s.core.includes(keyOf(x)))) core++;
    if (new Set(p).size !== p.length) dup = true;
  }
  ok(every && !dup, `${a.SECT_NAME[id][0]}：每次補給剛好一張掛牌、真的是這一派、沒有重複的卡`);
  ok(core > 120, `${a.SECT_NAME[id][0]}：300 次有 ${core} 次給得到核心零件`);
}
{
  const r = go(10);
  ok(a.buildDraftPicks().every(p => !p.sect), '什麼都還沒有：不掛牌');
  r.inventory.gold = 5;
  ok(a.sectScore('split') === 0 && a.sectScore('mult') === 0, '小判砧兩派都用，不算哪一派');
}
go(10);
ok(a.mulStep({ mulHits: { 1: 1 } }, 1.45) === 1.45 && a.mulStep({ mulHits: { 1: 1, 2: 1, 3: 1 } }, 1.45) === 1.65, '太鼓：第 1 面 x1.45、第 3 面 x1.65');
// 賽錢箱：存的錢照中央倍率領
function pay(mode) {
  const r = go(10, mode);
  r.saisenPot = 100; r.dropsLeft = 5;
  a.launchFromPlunger(0.6);
  const c = r.cash;
  Object.assign(r.balls[0], { inPlay: true, x: 279, y: 690, vx: 0, vy: 200, val: 1 });
  for (let i = 0; i < 240 && r.balls.length; i++) a.stepPhysics(1 / 60);
  return [r.cash - c, r.saisenPot];
}
const solo = pay('campaign'), wk = pay('weekly');
ok(solo[1] === 0 && solo[0] > 300, `單機：存 $100，進中央領到 $${solo[0]}`);
ok(wk[1] === 0 && wk[0] < 250, `名台：照舊只領原額（$${wk[0]}）`);
{ // 看得懂：同款裝到 2 個才掛格子；補給卡直接寫會變多少
  const r = go(10), e = r.pegs.filter(p => p.type === 'empty');
  e[0].type = 'saisen';
  ok(a.sectOn().length === 0, '只有一個箱子：還不掛');
  ok(/100%/.test(a.draftFace({ kind: 'part', key: 'saisen', sect: 'saisen' })[0]), '補給卡大字寫裝到 2 箱每下存幣值 100%');
  e[1].type = 'saisen';
  ok(a.sectOn().join() === 'saisen' && a.sectPegs('saisen') === 2, '第 2 個箱子裝上：掛出 ×2');
  e[0].type = 'mult'; e[1].type = 'mult';
  ok(/1\.45/.test(a.draftFace({ kind: 'part', key: 'mult', sect: 'mult' })[0]), '太鼓卡大字寫第 3 面 ×1.45');
  const any = new Proxy(() => any, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : any), set: () => true, apply: () => any });
  for (const id in a.SECTS) for (const t of [0.2, 0.5, 1.1, 1.6, 2]) a.drawSectDemo(any, id, a.SECTS[id].core[0], t);
}
// 新三派：提燈一起亮、兩支神籤沒有凶、銅鑼越多全場加越多；名台照舊
function hit(type, n, mode = 'campaign', before = () => {}, val = 100) {
  const r = go(10, mode), e = r.pegs.filter(p => p.type === 'empty').slice(0, n);
  e.forEach(p => { p.type = type; p.level = 1; p.hits = 0; p.charge = 0; });
  before(e);
  r.dropsLeft = 5; r.balls = []; a.launchFromPlunger(0.6);
  const b = r.balls[0], p = e[0];
  r.balls.length = 1;
  Object.assign(b, { inPlay: true, x: p.x, y: p.y - p.r - b.r + 2, vx: 0, vy: 60, val });
  a.stepPhysics(1 / 120);
  return { e, b, hit: !!(b.pegHits && b.pegHits[p.id]) };
}
{
  const l = hit('lantern', 3), lw = hit('lantern', 3, 'weekly');
  ok(l.hit && l.e.every(p => p.charge === 6), '提燈：撞一盞，三盞一起變亮');
  ok(lw.hit && lw.e.filter(p => p.charge > 0).length === 1, '名台：只亮撞到的那盞');
  const hot = hit('lantern', 1, 'campaign', e => { e[0].charge = 90; }), low = hit('lantern', 1, 'campaign', e => { e[0].charge = 90; }, 12);
  ok(l.b.val === 105 && hot.b.val === 130 && low.b.val === 16 && lw.b.val === 100, `提燈：珠子也變值錢，一次最多加三成，名台不加（${l.b.val}、${hot.b.val}、${low.b.val}、${lw.b.val}）`);
  const d3 = hit('mult', 1, 'campaign', e => { e[0].level = 3; }), d3w = hit('mult', 1, 'weekly', e => { e[0].level = 3; });
  ok(d3.b.val === 145 && d3w.b.val === 210, `太鼓 ★3：單機 x1.45、名台照舊 x2.1（${d3.b.val}、${d3w.b.val}）`);
  const one = hit('gong', 1, 'campaign', e => { e[0].hits = 3; }), three = hit('gong', 3, 'campaign', e => { e[0].hits = 3; }), gw = hit('gong', 3, 'weekly', e => { e[0].hits = 3; });
  ok(one.b.val === 115 && three.b.val === 145 && gw.b.val === 115, `銅鑼：1 面 +15、3 面 +45、名台照舊 +15（${one.b.val}、${three.b.val}、${gw.b.val}）`);
  let bad1 = 0, bad2 = 0;
  for (let i = 0; i < 80; i++) { if (hit('omikuji', 1).b.val < 100) bad1++; if (hit('omikuji', 2).b.val < 100) bad2++; }
  ok(bad1 > 0 && bad2 === 0, `神籤：1 支會抽到凶（80 次 ${bad1} 次），2 支不會`);
  ok(a.sectNum('mult', 3) === 'x2.4' && a.sectNum('omikuji', 2) === '38%' && a.sectNum('gong', 3) === '+$45', '說明頁的數字跟規則一致');
  ok(Object.keys(a.SECTS).every(id => a.SECT_HOW[id] && a.SECT_NAME[id]), '每一派都有說明和牌子');
  ok(Object.keys(a.SECTS).every(id => [...a.SECTS[id].mate.filter(k => k !== 'senryo'), ...a.SECTS[id].relic].every(k => (a.SECT_HELP[id][k] || []).length === 3)), '每個幫手都寫了幫什麼（三語）');
  ok(a.UPGRADES.every(u => a.UPG_DEMO[u.id] && (a.UPG_SAY[u.id] || []).length === 3), '每項齒輪改造的「?」都有示意圖和一句話');
}
{ // 沒選派給兩條路；挑了就認定，補缺的，偶爾有別派可以轉行
  let r = go(10), two = true;
  for (let i = 0; i < 20000; i++) { const w = a.buildDraftPicks().map(x => x.road).filter(Boolean); if (w.length !== 2 || w[0] === w[1]) two = false; }
  ok(two, '還沒選派：每次給兩條不同的路');
  a.applyDraftPick({ kind: 'part', key: 'saisen', amt: 3, road: 'saisen' });
  let mine = true, other = 0, lack = 0;
  for (let i = 0; i < 400; i++) {
    const p = a.buildDraftPicks(), w = p.filter(x => x.road);
    if (w.filter(x => x.road === 'saisen').length !== 1 || p.every(x => x.road)) mine = false;
    if (w.length > 1) other++;
    if (w[0].key !== 'saisen') lack++;
  }
  ok(mine, '選了賽錢箱：每次剛好一張賽錢箱的牌，而且至少一張全隨機');
  ok(other > 80 && other < 165, `400 次有 ${other} 次出現別派的牌`);
  ok(lack > 200, `核心夠了：400 次有 ${lack} 次改補搭配`);
  const keep = mode => { const q = go(10, mode); q.saisenPot = 100; q.cash = 9e6; q.dropsLeft = 0; q.balls = []; a.checkWaveAdvance(); return q.saisenPot; };
  ok(keep('campaign') === 30 && keep('weekly') === 0, '賽錢箱過波：單機留三成、名台照舊歸零');
}
{ // 印只標自己這派：認定前標兩條路，認定後別派一律不標
  const r = go(10);
  let two = true, mine = true;
  for (let i = 0; i < 100; i++) if (new Set(a.buildDraftPicks().map(a.sectTag).filter(Boolean)).size !== 2) two = false;
  r.sect = 'gong';
  for (let i = 0; i < 100; i++) if (a.buildDraftPicks().map(a.sectTag).some(x => x && x !== 'gong')) mine = false;
  ok(two && mine, '補給卡的印：選路時兩派各標一張，選了銅鑼就只標銅鑼');
  ok(a.sectTag({ kind: 'part', key: 'split' }) === 'gong' && !a.sectTag({ kind: 'part', key: 'torii' }), '風車是銅鑼的搭配：蓋鑼印；鳥居不是：不蓋');
}
{ // 補給卡挑來的零件不再掛紙條重講
  a.save.clearedStages = [0, 1]; a.save.tours = [];
  go(1);
  const before = a.partIsNew('fan');
  a.applyDraftPick({ kind: 'part', key: 'fan', amt: 2 });
  ok(before && !a.partIsNew('fan') && a.partIsNew('gong'), '補給卡挑過的算介紹過，不再掛紙條；沒拿過的照舊');
  a.save.clearedStages = [...Array(29).keys()];
  ok(!/pendingLoaner/.test(readFileSync(new URL('game.js', R), 'utf8')), '借珠已拿掉');
}
go(0, 'weekly');
ok(a.run.week && a.buildDraftPicks().every(p => !p.sect) && a.mulStep({ mulHits: { 1: 1, 2: 1 } }, 1.45) === 1.45, '名台：沒有掛牌、太鼓不加成');
console.log(bad ? `FAIL ${bad}` : 'PASS');
process.exit(bad ? 1 : 0);
