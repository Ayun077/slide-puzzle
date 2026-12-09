// 返魂彈簧：一顆珠整趟最多重射 1 次（★1）／2 次（★2、★3），重射後再撞到不會補回；盤面塞滿也要打得完
// node sim/recycle-cap.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
let fail = 0;
const GAME = readFileSync(new URL('../game.js', import.meta.url), 'utf8'), HTML = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const [stage, lv] of [[4, 1], [10, 2], [13, 3], [22, 2]]) {
  const api = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });
  api.startVersus(stage, 'rc-' + stage, 'skilled');
  const red = api.vsMakeBot(0, 'skilled', 'r' + stage);
  const per = new Map(); let maxR = 0, rel = 0, patched = new Set(), longest = 0, alive = new Map();
  while (api.run.vs.step < 120 * 60 * 15) {
    const vs = api.run.vs; if (vs.phase === 'over') break;
    if (vs.phase === 'play' && !patched.has(vs.round)) { patched.add(vs.round);
      api.run.pegs.forEach((p, i) => { if (p.type === 'empty' || (p.type === 'basic' && i % 2)) { p.type = 'recycle'; p.level = lv; p.owner = i % 2; } }); }
    if (vs.phase === 'round') api.vsAction(0, 'next', {}); else api.vsBotThink(red);
    const before = new Map(api.run.balls.map(b => [b, b.inPlay]));
    api.vsSimStep();
    for (const b of api.run.balls) { if (before.get(b) && !b.inPlay) { rel++; const n = (per.get(b) || 0) + 1; per.set(b, n); maxR = Math.max(maxR, n); }
      alive.set(b, (alive.get(b) || 0) + 1); longest = Math.max(longest, alive.get(b)); }
  }
  const ok = api.run.vs.phase === 'over' && maxR <= (lv >= 2 ? 2 : 1) && rel > 0; if (!ok) fail++;
  console.log(`${ok ? 'OK ' : 'NG '}盤面${stage} ★${lv}：${api.run.vs.phase} step ${api.run.vs.step} 重射總數 ${rel} 單顆最多 ${maxR}（上限應 ${lv >= 2 ? 2 : 1}） 單顆最久 ${(longest/60).toFixed(1)}s`);
}
if (fail) { console.log(`${fail} 項失敗`); process.exit(1); } else console.log('全部通過');
