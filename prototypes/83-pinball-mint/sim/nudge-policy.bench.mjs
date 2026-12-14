// 拍台值不值得：同一張盤裝好零件，比較不拍／亂拍／看到發亮就拍／看得準才拍，量每次發射平均賺多少
// 用法：node sim/nudge-policy.bench.mjs <關卡,..> <珠:級> <每組發射數>
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'),
  { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
const [mid, lv] = process.argv[3].split(':');
const N = Number(process.argv[4]);
api.save.marbleLv = { [mid]: Number(lv || 0) };
api.save.unlockedMarbles = [mid, 'brass']; api.save.equippedMarble = mid;
const mix = ['gold', 'split', 'mult', 'gold', 'abacus'];
const aimOf = run => { // 跟畫面上「發亮」同一條規則
  let aim = 0, low = 0;
  for (const b of run.balls) if (b.inPlay && b.y > 430 && b.y < 650 && b.y > low && Math.abs(b.x - 285) > 62) { low = b.y; aim = b.x < 285 ? 1 : -1; }
  return aim;
};
const POLICY = {
  不拍: () => 0,
  亂拍: () => (Math.random() < 0.02 ? (Math.random() < 0.5 ? -1 : 1) : 0),
  狂拍: () => (Math.random() < 0.5 ? -1 : 1),
  看亮就拍: run => aimOf(run),
  // 只在球正往下掉、離中央袋一步之遙、還沒拍過時出手
  看準才拍: run => { const b = run.balls.filter(x => x.inPlay).sort((p, q) => q.val - p.val)[0]; if (!b || (b.nudgeN || 0) > 0 || b.y < 500 || b.y > 640 || b.vy < 40) return 0; const d = 285 - (b.x + b.vx * 0.25); return Math.abs(d) > 55 && Math.abs(d) < 150 ? Math.sign(d) : 0; }
};
for (const id of process.argv[2].split(',').map(Number)) {
  const line = [];
  for (const [name, f] of Object.entries(POLICY)) {
    api.save.gems = 9e6; api.startStage(id, 'campaign');
    const run = api.run; run.mutator = null; run.stage = { ...run.stage, bills: run.stage.bills.map(() => 1e12) };
    run.pegs.filter(p => p.type === 'empty' || p.type === 'basic').slice(0, 5).forEach((p, i) => { p.type = mix[i]; p.level = 2; });
    const c0 = run.cash; let used = 0;
    for (let k = 0; k < N; k++) {
      run.dropsLeft = 50; run.nudgesLeft = 3; run.nudgeCd = 0;
      api.launchFromPlunger(0.25 + Math.random() * 0.75);
      let t = 0;
      while (run.balls.length && t < 30) {
        const d = f(run);
        if (d && run.nudgesLeft > 0 && run.nudgeCd <= 0 && run.balls.some(b => b.inPlay)) { api.nudgeCabinet(d); used++; }
        api.stepPhysics(1 / 60); t += 1 / 60;
        for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0;
      }
      run.balls.length = 0;
    }
    line.push(`${name} ${Math.round((run.cash - c0) / N)}（${(used / N).toFixed(1)}下）`);
  }
  console.log(`第${id + 1}關 ${mid}:${lv || 0}  ${line.join('  ')}`);
}
