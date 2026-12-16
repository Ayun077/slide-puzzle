// 開局免費換一批：一局一次、只在還沒動手前；不發的零件抽不到；回饋與變異送的零件留著
// 用法：node sim/starter-swap.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const ALL = ['nudge', 'link', 'branch'];
for (const starForge of [0, 2]) {
  const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades: { starForge }, giftParts: ['senryo', 'raiko'], clearedStages: [...Array(29).keys()] } });
  api.save.lessonDone = ALL; // 教學局不給換，先當作都學過
  const start = (id, mode = 'campaign') => { api.save.gems = 9e6; api.startStage(id, mode); return api.run; };
  const sum = inv => Object.values(inv).reduce((a, b) => a + b, 0);
  let skipHit = 0, total = true, keep = true, once = true, fresh = true, ready = true;
  for (let n = 0; n < 300; n++) {
    const run = start([4, 10, 16, 25][n % 4]);
    run.mutator = null;
    const a = { ...run.inventory }, draw = { ...run.starterSwap.draw };
    const rest = Object.fromEntries(Object.keys(a).map(k => [k, a[k] - (draw[k] || 0)]));
    if (['magnet', 'piggy', 'gong'].some(k => draw[k])) skipHit++;
    if (!api.swapStarterParts()) ready = false;
    const b = run.inventory;
    if (sum(a) !== sum(b)) total = false;
    if (Object.keys(b).some(k => b[k] < rest[k])) keep = false;
    if (['magnet', 'piggy', 'gong'].some(k => b[k] > rest[k])) skipHit++;
    if (Object.keys(b).filter(k => b[k] > rest[k] && draw[k]).length > 1) fresh = false;
    if (!(b[run.selectedPeg] > 0)) keep = false;
    if (api.swapStarterParts()) once = false;
  }
  const tag = `同款配對 ${starForge} 級：`;
  ok(ready, tag + '每局開場都能換');
  ok(total, tag + '換完總數不變');
  ok(keep, tag + '回饋與變異送的零件留著，選中的零件手上有');
  ok(fresh, tag + '換完最多一種跟原本一樣');
  ok(once, tag + '一局只能換一次');
  ok(!skipHit, tag + '抽不到磁石、達摩甕、銅鑼');
  let run = start(10);
  const k = Object.keys(run.starterSwap.draw)[0];
  run.inventory[k] -= 1;
  ok(!api.starterSwapReady(), tag + '裝下零件就不能換');
  run.inventory[k] += 1;
  ok(!api.starterSwapReady(), tag + '拆回來也不能再換');
  run = start(10); api.launchFromPlunger(0.5);
  ok(!api.starterSwapReady(), tag + '射出第一顆珠就不能換');
  for (const [id, mode] of [[0, 'campaign'], [0, 'endless'], [10, 'daily'], [10, 'weekly']]) { start(id, mode); ok(!api.starterSwapReady(), `${tag}${mode}${mode === 'campaign' ? ' 第一區' : ''} 沒有換一批`); }
}
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
