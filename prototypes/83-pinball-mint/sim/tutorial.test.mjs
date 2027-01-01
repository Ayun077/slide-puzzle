// 新手教學三步：打第一珠 → 裝零件 → 疊同款升星
// 用法：node sim/tutorial.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';

const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8');
const HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const fresh = () => {
  const api = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: false, playerName: 'test', storySeen: { prologue: 1 } } });
  api.startStage(0, 'campaign', true);
  return api;
};

{
  const api = fresh();
  ok(api.run.coachStep === 1, '新玩家進第一關，手習從第 1 步開始');
  api.launchFromPlunger(0.6);
  ok(api.run.coachAwaitLand, '發射後先收起提示，等珠子落袋');
  const seen = [], step = () => { api.stepPhysics(1 / 120); api.run.popups.filter(p => p.hold && !seen.includes(p)).forEach(p => seen.push(p)); };
  for (let i = 0; i < 120 * 60 && api.run.balls.length; i++) step();
  ok(api.run.coachStep === 1 && api.run.coachFree, '第一珠落袋後繼續打：第一波不教零件');
  for (let n = 0; n < 60 && (api.run.hitSaid || []).length < 2; n++) {
    api.run.dropsLeft = 9; api.launchFromPlunger(0.3 + (n % 7) * 0.1);
    for (let i = 0; i < 120 * 40 && api.run.balls.length; i++) step();
  }
  ok(seen.length === 2 && new Set(seen.map(p => p.text)).size === 2 && seen.every(p => p.text.includes('：')), `第一波撞到風車、小判砧各講一次效果：${seen.map(p => p.text).join('、')}`);
  api.run.cash = 5000; api.run.dropsLeft = 1; api.launchFromPlunger(0.6);
  for (let i = 0; i < 120 * 60 && api.run.wave === 0; i++) api.stepPhysics(1 / 120);
  ok(api.run.wave === 1 && api.run.coachStep === 2, '第一波打完才教裝零件');

  api.coachGo(2);
  const peg = api.run.pegs.find(p => p.type === 'empty');
  peg.type = 'gold'; api.run.inventory.gold = 0;
  api.coachPlaced(peg);
  ok(api.run.coachStep === 0 && api.save.tutorialDone && !api.run.inventory.gold, '裝好零件就讓他打，這一波不再教');
  ok(!api.starLesson(), '同一波不接著教升星');
  api.run.wave = 2; api.run.ballsThisWave = 0;
  ok(api.starLesson() && api.run.coachStep === 3 && api.run.inventory.gold === 1, '下一波開始：送一個同款、教升星');
  ok(api.coachStarPeg() === peg, '升星提示指著剛裝好的零件');
  ok(api.soloStarUp(peg, 'gold') && peg.level === 2 && api.run.coachStep === 0 && api.save.tutorialDone, '升成 ★2 後教學結束');
}
{
  const api = fresh();
  api.save.tutorialBonusUsed = true;
  api.coachGo(2);
  const peg = api.run.pegs.find(p => p.type === 'empty');
  peg.type = 'gold'; api.run.inventory.gold = 0;
  api.coachPlaced(peg);
  api.run.wave = 2; api.run.ballsThisWave = 0;
  ok(!api.starLesson() && api.run.coachStep === 0, '升星教過了：不再教，不會卡住');
}
{
  const api = fresh();
  api.coachGo(2);
  const peg = api.run.pegs.find(p => p.type === 'empty');
  peg.type = 'plank';
  api.coachPlaced(peg);
  ok(api.run.coachStep === 0, '裝的是導板（不能點擊升星）：跳過升星');
}
{
  const api = fresh();
  api.run.coachStep = 0;
  for (let n = 0; n < 6; n++) { api.run.dropsLeft = 9; api.launchFromPlunger(0.3 + n * 0.1); for (let i = 0; i < 120 * 40 && api.run.balls.length; i++) api.stepPhysics(1 / 120); }
  ok(!api.run.hitSaid, '略過手習後，撞到零件不掛紙籤');
  const peg = api.run.pegs.find(p => p.type === 'empty');
  peg.type = 'gold';
  api.coachPlaced(peg);
  ok(api.run.coachStep === 0, '略過手習後，裝零件不會再跳提示');
  ok(Object.values(api.PARTS).every(p => p.desc && p.descJa && p.descEn), '每種零件都有三語說明');
  ok(api.PEG_KINDS.every(k => k.zh.length === 2 && k.ja.length === 2 && k.en.length === 2), '四種釘位都有三語說明');
  ok(api.toHans('裝上零件升星，盤面下方連擊會麼齊') === '装上零件升星，盘面下方连击会么齐', '簡中對照表沒有錯位');
}
{ // 2027-01-02 新玩家健檢：零件沒疊上去、裝到別孔，教學要收掉，不然連發一直收著又沒有下一步
  const api = fresh();
  api.coachGo(2);
  const peg = api.run.pegs.find(p => p.type === 'empty');
  peg.type = 'gold'; api.run.inventory.gold = 0;
  api.coachPlaced(peg);
  api.run.wave = 2; api.run.ballsThisWave = 0; api.starLesson();
  api.coachMaskSync(); ok(api.run.coachStep === 3, '手上還有同款：升星照教');
  api.run.inventory.gold = 0; api.coachMaskSync(); ok(api.run.coachStep === 0, '升星做不成了：教學收掉，不卡在半路');
  api.run.inDraft = true; api.run.cash = 1e6; ok(!api.canCloseEarly(), '第一次打第 1 關不跳提早打烊');
  api.save.clearedStages = [0]; ok(api.canCloseEarly(), '過了第 1 關就照常');
}
{
  // 模擬環境的 querySelector 一定找得到東西，會被當成有視窗開著；這段只測連發本身
  const guard = /    if \(soloPaused\(\)[^\n]*\n(?=    const fresh = run\.autoWave)/; ok(guard.test(GAME), '連發的程式還在原本的地方');
  const api = loadShowaHeadless(GAME.replace(guard, ''), HTML, { save: { tutorialDone: true, playerName: 't', storySeen: { prologue: 1 } } }); api.save.clearedStages = [0]; api.save.gems = 999; api.save.settings.autoFire = true;
  const fire = n => { api.startStage(1, 'campaign'); api.run.coachStep = 0; Object.keys(api.run.inventory).forEach(k => { api.run.inventory[k] = 0; }); const d = api.run.dropsLeft; if (n) { api.run.autoPwr = 0.6; } for (let i = 0; i < 300; i++) api.autoFireTick(1 / 60); return d - api.run.dropsLeft; };
  ok(fire(0) === 0, '前三關：連發開著也等玩家自己打第一顆');
  ok(fire(1) > 0, '自己打過一顆，連發就接手');
  api.save.clearedStages = [0, 1, 2]; ok(fire(0) > 0, '過了三關：裝完零件就自動開打');
}
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
