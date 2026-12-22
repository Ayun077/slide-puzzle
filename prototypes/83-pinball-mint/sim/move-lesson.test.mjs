// 換孔練習：零件裝在沒珠子的孔才教，照著做會還拔釘次數，波末比較前後
import fs from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const load = n => loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 9999, clearedStages: [...Array(n).keys()], tours: [], lessonDone: ['nudge', 'link', 'branch'] } });
let bad = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'NG  ') + m); if (!c) bad++; };
const setup = (n = 1, hits = [0, 6]) => {
  const a = load(n); a.startStage(1, 'campaign');
  const r = a.run, [from, to] = r.pegs.filter(p => p.type === 'empty');
  Object.assign(from, { type: 'gold', level: 1, placedWave: 0 });
  r.lesson = null; // 拍台那堂課先收掉
  r.wave = 1; r.wrenchLeft = 1; r.near = { wave: 0, by: { [from.id]: hits[0], [to.id]: hits[1] } };
  r.pegPay = { wave: 0, by: { [from.id]: { type: 'gold', sum: 40 } } };
  return { a, r, from, to };
};
{
  const { a, r, from, to } = setup();
  a.moveLesTrack(); // 換波後珠子還沒打：上一波的紀錄不能被清掉
  const m = a.moveLesPlan();
  ok(m && m.from === from.id && m.to === to.id && m.was === 40, '零件沒珠子來、旁邊有熱門孔：開始教');
  ok(a.moveLesStart() && a.moveLesPlan() === null, '只教一次');
  ok(a.moveLesStep().at === null, '第一步：按拔釘');
  r.wrenchMode = true;
  ok(a.moveLesStep().at === from, '第二步：拔那個零件');
  from.type = 'empty'; r.inventory.gold = 1; r.wrenchMode = false; r.wrenchLeft = 0;
  ok(a.moveLesStep().at === to && r.selectedPeg === 'gold', '第三步：裝到熱門孔，零件自動選好');
  to.type = 'gold';
  ok(a.moveLesStep() === null && r.wrenchLeft === 1, '裝好了：拔釘次數還給玩家');
  r.pegPay = { wave: 1, by: { [to.id]: { type: 'gold', sum: 300 } } };
  const e = a.moveLesResult();
  ok(e && e.was === 40 && e.sum === 300, '波末比較：40 → 300');
}
{
  const { a, r, to } = setup(); a.moveLesStart(); to.type = 'gold'; a.moveLesStep();
  r.pegPay = { wave: 1, by: { [to.id]: { type: 'gold', sum: 10 } } };
  ok(a.moveLesResult() === null, '沒有變多就不拿出來比');
}
ok(setup(1, [5, 6]).a.moveLesPlan() === null, '零件本來就常被撞到：不教');
ok(setup(15).a.moveLesPlan() === null, '老手不教');
{ // 真的打一波：有記到珠子經過哪些孔
  const a = load(1); a.startStage(1, 'campaign'); a.launchFromPlunger(0.7);
  for (let i = 0; i < 1500 && a.run.balls.length; i++) a.stepPhysics(1 / 60);
  ok(a.run.near && Object.keys(a.run.near.by).length > 0, '打珠時記下經過的孔');
}
{ // 新零件介紹：每種都有動畫可演、只算一次新、老手不講
  const a = load(1); a.startStage(1, 'campaign');
  const any = new Proxy(() => any, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : any), set: () => true, apply: () => any });
  let miss = [];
  for (const k of [...Object.keys(a.PARTS), 'senryo', 'raiko']) for (const t of [0.3, 0.7, 1.5]) try { a.drawPartDemo(any, k, t); } catch (e) { miss.push(`${k} ${e.message}`); }
  ok(!miss.length, `每種零件的示範都畫得出來 ${miss[0] || ''}`);
  a.save.tours = [];
  ok(a.partIsNew('gold'), '沒看過的是新零件');
  a.save.tours.push('part:gold');
  ok(!a.partIsNew('gold') && !load(15).partIsNew('gold'), '看過一次、或打過很多關就不是');
}
console.log(bad ? 'FAIL' : 'PASS');
process.exit(bad ? 1 : 0);
