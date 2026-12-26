// 末班車：開放時機、人人同條件、倒數、手點上限、鐵門後不算錢、紀錄、不碰主線續局
// 用法：node sim/train.test.mjs；加 --bench 量難度：--bench <亂放|中間亂|瞄> [秒數]，時間內能跑幾局算幾局
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const hook = '  function shoutClose() {';
const GAME = read('game.js').replace(hook, `  save.__t = { startStage, finishRun, trainTick, trainEnd, trainSetup, launchFromPlunger, stepPhysics, addRunCash, runKeep, runSnap, currentWaveBill, featureOn, hasArtifactSet, upNow, get TRAIN_BILL() { return TRAIN_BILL; }, get TRAIN_STAGE() { return TRAIN_STAGE; }, run: () => run };\n${hook}`), HTML = read('index.html');
const load = (n, extra = {}) => { const a = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()], ...extra } }); return Object.assign(a.save.__t, { save: a.save }); };
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const FX = ['particles', 'popups', 'rings', 'coins', 'pillars'];
const step = (t, dt = 1 / 60) => { t.stepPhysics(dt); FX.forEach(q => { t.run()[q].length = 0; }); };

if (process.argv.includes('--bench')) {
  const t = load(13), SECS = Number(process.argv[4]) || 55, rnd = Math.random;
  const ride = (powerOf, mid) => {
    t.startStage(t.TRAIN_STAGE, 'train'); const r = t.run(), S = r.pegs.filter(p => p.type === 'empty').sort((a, b) => (mid ? Math.abs(a.x - 278) - Math.abs(b.x - 278) : rnd() - 0.5));
    let k = 0, next = 0; Object.keys(r.inventory).forEach(id => { while (r.inventory[id]-- > 0) S[k++].type = id; r.inventory[id] = 0; });
    for (let s = 0; s < 59.9; s += 1 / 60) { r.train.gap += 1 / 60; if (s >= next) { t.launchFromPlunger(powerOf()); next = s + 0.75; } step(t); }
    return r.cash;
  };
  for (const [n, p, mid] of [['亂放亂打', () => 0.22 + rnd() * 0.78, 0], ['放中間亂打', () => 0.22 + rnd() * 0.78, 1], ['放中間瞄 0.4', () => 0.4 + (rnd() + rnd() - 1) * 0.06, 1]]) {
    if (process.argv[3] && !n.includes(process.argv[3])) continue;
    const a = [], end = Date.now() + SECS * 1000; while (Date.now() < end) a.push(ride(p, mid)); a.sort((x, y) => x - y); const N = a.length;
    console.log(n, `${N} 局 過關 ${Math.round(a.filter(x => x >= t.TRAIN_BILL).length / N * 100)}%`, [0.1, 0.25, 0.5, 0.75, 0.9].map(q => Math.round(a[Math.floor(N * q)])).join(' '));
  }
  process.exit(0);
}

ok(!load(12).featureOn('train') && load(13).featureOn('train'), '過第 13 關才開放');
const strong = load(20, { equippedMarble: 'shogun', unlockedMarbles: ['brass', 'shogun', 'glass'], upgrades: { extraDrops: 3, startRelic: 2, wrenchUses: 2, tulipOpening: 2, nudgeCap: 3 }, artifacts: ['art_sakurajima', 'art_itsukushima'], marbleSouls: { glass: ['jade'] }, kugiTicket: 2 });
const plain = load(13), look = t => { t.startStage(t.TRAIN_STAGE, 'train'); const r = t.run(); return JSON.stringify([r.marble, r.inventory, r.relics, r.mainCharms, r.wrenchLeft, r.pinPulls, r.nudgesLeft, r.tulipOpen, r.mutator, r.edgeSpringsLeft, t.upNow(), r.pegs.map(p => [p.x, p.y, p.type, !!p.gold, p.type !== 'pin' && !!p.lucky])]); };
const g = strong.save.gems;
ok(look(strong) === look(plain), '強化全開和沒強化的人，珠子、零件、盤面都一樣');
ok(strong.save.gems === g && strong.save.kugiTicket === 2, '免費，不扣金錠也不吃釘拔券');
const t = plain, r = () => t.run();
ok(t.currentWaveBill() === t.TRAIN_BILL, '一張帳單');
t.trainTick(5); ok(r().train.left === 60, '還沒射第一顆不倒數');
for (let i = 0; i < 10; i++) t.launchFromPlunger(0.5);
ok(r().ballsThisWave === 1, '狂點只射得出一顆');
for (let i = 0; i < 36; i++) t.trainTick(1 / 60);
t.launchFromPlunger(0.5); ok(r().ballsThisWave === 1, '0.6 秒還不能射第二顆');
for (let i = 0; i < 9; i++) t.trainTick(1 / 60);
t.launchFromPlunger(0.5); ok(r().ballsThisWave === 2 && r().dropsLeft === 9, '0.75 秒可以，珠子不會變少');
ok(r().train.left < 60, '射了就開始倒數');
// 主線續局：進末班車前留下的一局，打完還在
t.startStage(6, 'campaign'); t.runKeep(); const kept = JSON.stringify(t.runSnap()); ok(kept !== 'null', '主線有一局停在一半');
t.startStage(t.TRAIN_STAGE, 'train'); t.runKeep(); t.launchFromPlunger(0.5); r().cash = 30000;
for (let i = 0; i < 700; i++) t.trainTick(0.1);
ok(r().train.over && r().train.left === 0, '六十秒到就關門');
t.addRunCash(9999); t.launchFromPlunger(0.5); ok(r().cash === 30000 && r().ballsThisWave === 1, '關門後不能射、落袋的不算');
const cleared = t.save.clearedStages.length, gems = t.save.gems;
t.finishRun(false); ok(t.save.trainBest === 30000, '沒趕上也記最高金額');
ok(JSON.stringify(t.runSnap()) === kept, '主線那一局沒被蓋掉');
t.startStage(t.TRAIN_STAGE, 'train'); r().cash = 20000; t.finishRun(false); ok(t.save.trainBest === 30000, '比較低不蓋掉紀錄');
t.startStage(t.TRAIN_STAGE, 'train'); r().cash = 70000; t.finishRun(true); ok(t.save.trainBest === 70000, '破紀錄就更新');
ok(t.save.clearedStages.length === cleared && t.save.gems === gems, '不算主線過關、不發金錠');
t.startStage(3, 'campaign'); ok(!r().train && r().stage.bills.length > 1, '打完回主線一切照舊');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
