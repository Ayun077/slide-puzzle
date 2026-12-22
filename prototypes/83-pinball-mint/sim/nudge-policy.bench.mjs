// 拍台值不值得：同一張盤裝好零件，比較同樣時機拍與不拍的落點
// 用法：node sim/nudge-policy.bench.mjs <關卡,..> <珠:級> <每組發射數> [珠子到多低才拍]
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'),
  { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
const [mid, lv] = process.argv[3].split(':');
const N = Number(process.argv[4]), AT = Number(process.argv[5] || 250);
api.save.marbleLv = { [mid]: Number(lv || 0) };
api.save.unlockedMarbles = [mid, 'brass']; api.save.equippedMarble = mid;
const mix = ['gold', 'split', 'mult', 'gold', 'abacus'];
// 錢的尾巴太長（一顆大當抵幾十顆），改量那顆有沒有進正中央與平均袋口倍率
for (const id of process.argv[2].split(',').map(Number)) {
  const line = [];
  for (const tap of [false, true]) {
    api.save.gems = 9e6; api.startStage(id, 'campaign');
    const run = api.run; run.mutator = null; run.stage = { ...run.stage, bills: run.stage.bills.map(() => 1e12) };
    run.pegs.filter(p => p.type === 'empty' || p.type === 'basic').slice(0, 5).forEach((p, i) => { p.type = mix[i]; p.level = 2; });
    let lit = 0, mid = 0, mul = 0;
    for (let k = 0; k < N; k++) {
      run.dropsLeft = 50; run.nudgesLeft = 1; run.nudgeCd = 0; run.balls.length = 0;
      api.launchFromPlunger(0.25 + Math.random() * 0.75);
      let t = 0, ball = null, x = 0, wait = 9;
      while (run.balls.length && t < 30) {
        if (!ball && run.balls[0].inPlay && run.balls[0].y > AT) { ball = run.balls[0]; wait = 0.25; } // 珠子過了 AT 高度才決定要拍，人再慢 0.25 秒
        if (ball && tap && (wait -= 1 / 60) <= 0 && run.nudgesLeft > 0) api.nudgeCabinet(1);
        if (ball) x = ball.x;
        api.stepPhysics(1 / 60); t += 1 / 60;
        for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0;
        if (ball && !run.balls.includes(ball)) { const s = Math.min(4, Math.max(0, Math.floor((x - 22) / 102.8))); lit++; mid += s === 2; mul += run.stage.slots[s]; break; }
      }
    }
    line.push(`${tap ? '拍' : '不拍'}：進中央 ${(mid / lit * 100).toFixed(0)}% 平均袋口 x${(mul / lit).toFixed(2)}`);
  }
  console.log(`第${id + 1}關  ${line.join('　')}`);
}
