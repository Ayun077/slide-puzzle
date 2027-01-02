// 末班車：開放時機、人人同條件、倒數、手點上限、鐵門後不算錢、紀錄、不碰主線續局
// 用法：node sim/train.test.mjs；--bench <第幾組 0～6> [秒數] [drag] 量難度[hold]（drag 只量亂打＋拖車，hold 再加車掌小姐多攔的五秒；差一點＝賺到帳單的 85～100%），中括號是 10/30/50/70/90 百分位（千元）
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const hook = '  function shoutClose() {';
const GAME = read('game.js').replace(hook, `  save.__t = { startStage, finishRun, trainTick, trainWant: x => trainWant(x), trainCar: u => trainCar(u), trainEnd, trainSetup, launchFromPlunger, stepPhysics, addRunCash, runKeep, runSnap, currentWaveBill, featureOn, hasArtifactSet, upNow, get TRAIN_DAYS() { return TRAIN_DAYS; }, get TRAIN_PAY() { return TRAIN_PAY; }, trainPaid: () => trainPaid(), trainToday: () => trainToday(), trainBest: () => trainBest(), holdHud: () => { hudHold = true; }, get TRAIN_STAGE() { return TRAIN_STAGE; }, run: () => run };\n${hook}`), HTML = read('index.html');
const load = (n, extra = {}) => { const a = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()], ...extra } }); return Object.assign(a.save.__t, { save: a.save }); };
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const FX = ['particles', 'popups', 'rings', 'coins', 'pillars'];
const step = (t, dt = 1 / 60) => { t.stepPhysics(dt); FX.forEach(q => { t.run()[q].length = 0; }); };

if (process.argv[2] === '--bench') { // 一組零件三種打法。畫面不更新，速度快很多，物理不變
  const t = load(13), rnd = Math.random, i = Number(process.argv[3]), SECS = Number(process.argv[4]) || 55, D = t.TRAIN_DAYS[i], out = [];
  const any = () => 0.22 + rnd() * 0.78, near = p => () => p + (rnd() + rnd() - 1) * 0.06;
  const mix = a => { for (let k = a.length - 1; k > 0; k--) { const q = Math.floor(rnd() * (k + 1)); [a[k], a[q]] = [a[q], a[k]]; } return a; };
  let rides = 0, firsts = [];
  const ride = (powerOf, mid, drive, park) => { // drive：像人一樣每 0.35 秒看一次，追最快要掉到車上的那顆
    t.startStage(t.TRAIN_STAGE, 'train');
    const r = t.run();
    r.train.hold = process.argv[6] === 'hold'; // 車掌小姐多攔五秒
    const S = r.pegs.filter(p => p.type === 'empty');
    if (mid) S.sort((a, b) => Math.abs(a.x - 278) - Math.abs(b.x - 278)); else mix(S);
    const list = mix(Object.entries(D.parts).flatMap(([k, n]) => Array(n).fill(k)));
    Object.keys(r.inventory).forEach(k => { r.inventory[k] = 0; });
    list.forEach((k, n) => { S[n].type = k; });
    t.holdHud();
    let next = 0, look = 0, first = 0;
    for (let s = 0; s < (process.argv[6] === 'hold' ? 64.9 : 59.9); s += 1 / 60) {
      t.trainTick(1 / 60);
      if (s >= next) { t.launchFromPlunger(powerOf()); next = s + 0.75; }
      const car = drive && s >= look && t.trainCar(r.train);
      if (park) t.trainWant(279); else if (car) { look = s + 0.35; const b = r.balls.filter(q => q.rode !== car.i && q.y > 330 && q.y < 660 && q.x < 530).sort((p, q) => (Math.abs(q.x - 279) > 52) - (Math.abs(p.x - 279) > 52) || q.y - p.y)[0]; if (b) t.trainWant(b.x + b.vx * 0.15); } // park：拖到中央袋口上就放著
      if (!first && r.train.rides) first = s;
      step(t);
    }
    if (first) firsts.push(first);
    rides += r.train.rides || 0;
    return r.cash;
  };
  for (const [n, p, mid, drive, park] of [['放中間不拖車', any, 1, 0], ['放中間拖車', any, 1, 1], ['車停中央', any, 1, 0, 1], ['中間+瞄準+拖車', near(0.4), 1, 1]].filter((_, k) => process.argv[5] !== 'drag' || k === 1)) {
    rides = 0; firsts = []; const a = [], end = Date.now() + SECS * 1000 / (process.argv[5] === 'drag' ? 1 : 4);
    while (Date.now() < end) a.push(ride(p, mid, drive, park));
    a.sort((x, y) => x - y);
    out.push(`${n} ${a.length}局 載${Math.round(rides / a.length)} 首接${firsts.sort((x, y) => x - y)[firsts.length >> 1]?.toFixed(1)}秒 過${Math.round(a.filter(x => x >= D.bill).length / a.length * 100)}% 差一點${Math.round(a.filter(x => x >= D.bill * 0.85 && x < D.bill).length / a.length * 100)}% [${[0.1, 0.3, 0.5, 0.7, 0.9].map(q => Math.round(a[Math.floor(a.length * q)] / 1000)).join(' ')}]`);
  }
  console.log(i, D.bill, out.join(' | '));
  process.exit(0);
}

ok(!load(12).featureOn('train') && load(13).featureOn('train'), '過第 13 關才開放');
const strong = load(20, { equippedMarble: 'shogun', unlockedMarbles: ['brass', 'shogun', 'glass'], upgrades: { extraDrops: 3, startRelic: 2, wrenchUses: 2, tulipOpening: 2, nudgeCap: 3 }, artifacts: ['art_sakurajima', 'art_itsukushima'], marbleSouls: { glass: ['jade'] }, kugiTicket: 2 });
const plain = load(13), look = t => { t.startStage(t.TRAIN_STAGE, 'train'); const r = t.run(); return JSON.stringify([r.marble, r.inventory, r.relics, r.mainCharms, r.wrenchLeft, r.pinPulls, r.nudgesLeft, r.tulipOpen, r.mutator, r.edgeSpringsLeft, t.upNow(), r.pegs.map(p => [p.x, p.y, p.type, !!p.gold, p.type !== 'pin' && !!p.lucky])]); };
const g = strong.save.gems;
ok(look(strong) === look(plain), '強化全開和沒強化的人，珠子、零件、盤面都一樣');
ok(strong.save.gems === g && strong.save.kugiTicket === 2, '免費，不扣金錠也不吃釘拔券');
const t = plain, r = () => t.run();
ok(t.currentWaveBill() === t.trainToday().bill, '帳單是今天那一組的');
ok(t.TRAIN_DAYS.length === 7 && t.TRAIN_DAYS.every(d => Object.values(d.parts).reduce((a, b) => a + b, 0) === 6) && new Set(t.TRAIN_DAYS.map(d => JSON.stringify(d.parts))).size === 7, '七組零件都不同、都是 6 個');
ok(Object.entries(r().inventory).every(([k, n]) => n === (t.trainToday().parts[k] || 0)), '拿到的就是今天那一組');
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
t.save.gems = 90000; const cleared = t.save.clearedStages.length, gems = t.save.gems;
t.finishRun(false); ok(t.trainBest() === 30000, '沒趕上也記最高金額');
ok(JSON.stringify(t.runSnap()) === kept, '主線那一局沒被蓋掉');
t.startStage(t.TRAIN_STAGE, 'train'); r().cash = 20000; t.finishRun(false); ok(t.trainBest() === 30000, '比較低不蓋掉紀錄');
t.startStage(t.TRAIN_STAGE, 'train'); r().cash = 70000; t.finishRun(true); ok(t.trainBest() === 70000, '破紀錄就更新');
ok(t.save.clearedStages.length === cleared && t.save.gems === gems + t.TRAIN_PAY && t.trainPaid(), `不算主線過關；今天第一次搭上給 ${t.TRAIN_PAY} 金錠`);
t.startStage(t.TRAIN_STAGE, 'train'); r().cash = 200000; t.finishRun(true); ok(t.save.gems === gems + t.TRAIN_PAY && t.trainPaid(), '同一天再搭不再給');
t.startStage(t.TRAIN_STAGE, 'train'); ok(r().wrenchLeft === 1 && r().pinPulls === 2, '每個人都能拔 1 個零件、2 根細釘');
// 珠子不限，懸賞與成就都不能靠它刷（那些會發金錠）
t.startStage(t.TRAIN_STAGE, 'train');
{ const S = r().pegs.filter(p => p.type === 'empty'); ['gold', 'split', 'mult', 'lantern', 'gold', 'recycle'].forEach((k, n) => { S[n].type = k; }); Object.keys(r().inventory).forEach(k => { r().inventory[k] = 0; }); }
const tally = () => JSON.stringify([t.save.stats, t.save.dailyStats]), was = tally();
for (let s = 0; s < 900; s++) { t.trainTick(1 / 60); t.launchFromPlunger(0.3 + (s % 7) / 10); step(t); }
if (tally() !== was) console.log(was + '\n' + tally());
ok(r().ballsThisWave > 15 && r().cash > 0 && tally() === was, `打 ${r().ballsThisWave} 顆、賺 $${r().cash}，成就和懸賞的次數都沒動`);
{ // 臨停車：拖得動、接到加錢、同一顆珠子一班只算一次、鐵軌上沒車時不算
  t.startStage(t.TRAIN_STAGE, 'train'); let q = r(), u = q.train; ok(!t.trainCar(u), '開打前沒有車');
  t.launchFromPlunger(0.5); for (let i = 0; i < 66; i++) t.trainTick(1 / 60); ok(t.trainCar(u).open, '射出第一顆，一秒多車就停好能拖');
  u.left = 53; q.cash = 0; q.balls = []; t.trainTick(1 / 60); const x0 = t.trainCar(u).x; t.trainWant(400); for (let i = 0; i < 60; i++) t.trainTick(1 / 60);
  ok(x0 < 200 && t.trainCar(u).x === 400, '手指到哪，車就跑到哪');
  { const land = rode => { t.startStage(t.TRAIN_STAGE, 'train'); t.launchFromPlunger(0.5); const z = r(); z.cash = 0; z.balls = [Object.assign(z.balls[0], { x: 180, y: 714, vx: 0, vy: 60, inPlay: true, val: 100, rode })]; for (let i = 0; i < 6; i++) step(t); return z.cash; }, a = land(undefined), b9 = land(0); ok(a > 0 && Math.abs(b9 / a - 15 / 4) < 0.6, `旁邊 ×4 的袋，坐車的算 ×15（$${a} → $${b9}）`); }
  t.startStage(t.TRAIN_STAGE, 'train'); q = r(); u = q.train; t.launchFromPlunger(0.5); for (let i = 0; i < 66; i++) t.trainTick(1 / 60);
  t.trainWant(-999); for (let i = 0; i < 60; i++) t.trainTick(1 / 60); ok(t.trainCar(u).x === 62, '拖出盤面會停在邊上');
  u.rides = 99; for (let i = 0; i < 400; i++) t.trainTick(1 / 60); ok(u.wide === 150 && t.trainCar(u).x === 101, '接越多車越長，最長 150，貼邊也不會頂出去'); u.rides = 0; u.wide = 72; t.trainWant(-999); for (let i = 0; i < 60; i++) t.trainTick(1 / 60);
  q.balls = [{ x: t.trainCar(u).x, y: 640, vx: 0, vy: 0, r: 8 }]; t.trainTick(1 / 60); t.trainTick(1 / 60); ok(q.balls[0].rode === 0 && u.rides === 1, '珠子掉進車裡，同一顆不重複算');
  u.left = 20; q.balls = [{ x: t.trainCar(u).x, y: 640, vx: 0, vy: 0, r: 8 }]; t.trainTick(1 / 60); ok(t.trainCar(u).open && u.rides === 2, '整局都是同一台車，中途不會開走'); q.balls = [];
}
t.save.trainDay = { d: '2000-01-01', best: 99999 }; ok(t.trainBest() === 0, '隔天重新記最高');
t.startStage(t.TRAIN_STAGE, 'train'); r().train.d = '2000-01-02'; r().cash = 5; t.finishRun(false); ok(t.save.trainDay.d === '2000-01-02' && t.trainBest() === 0, '跨過半夜打完，算開打那天');
t.startStage(3, 'campaign'); ok(!r().train && r().stage.bills.length > 1, '打完回主線一切照舊');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
