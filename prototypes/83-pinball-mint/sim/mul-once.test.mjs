// 倍乘零件對同一顆珠只算一次（返魂重射也不重來）、全滿存檔的開局零件不超過 6 個
// 用法：node sim/mul-once.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const api = loadShowaHeadless(G, HTML, { save: {}, location: { search: '?full=1' }, fetch: () => Promise.reject(new Error('x')) });
for (const id of [5, 15, 26, 29]) {
  let max = 0;
  for (let i = 0; i < 80; i++) {
    api.startStage(id, 'campaign', true);
    if (api.run.mutator && api.run.mutator.id === 'craftsman_day') continue; // 職人駐店日本來就多送 1 個
    max = Math.max(max, Object.values(api.run.inventory).reduce((a, b) => a + b, 0));
  }
  ok(max === (api.STAGES[id].ch <= 2 ? 5 : 6), `全滿第 ${id + 1} 關：開局零件最多 ${max} 個（含 2 個回饋零件）`);
}
function twice(mode, type) {
  api.startStage(5, mode, mode === 'campaign');
  const run = api.run;
  run.mutator = null; run.relicLevels = {}; run.relics = []; run.mainCharms = []; run.movers = [];
  const peg = run.pegs.find(p => p.type === 'empty');
  run.pegs.forEach(p => { if (p !== peg) p.x = -999; });
  Object.assign(peg, { type, level: 1, gold: false });
  api.launchFromPlunger(0.5);
  const b = run.balls[0]; run.balls.length = 1;
  b.val = 100;
  const out = [];
  for (let k = 0; k < 2; k++) {
    Object.assign(b, { x: peg.x, y: peg.y - peg.r - b.r - 2, vx: 0, vy: 200, inPlay: true, pegCd: {}, pegHits: {}, toriiIn: {} }); // 重射會清掉這幾項
    for (let i = 0; i < 60 && !b.pegHits[peg.id]; i++) api.stepPhysics(1 / 120);
    out.push(b.val);
  }
  return out;
}
for (const t of ['mult', 'raiko', 'torii']) {
  const [a, b] = twice('campaign', t);
  ok(a >= 120 && b < a * 1.2, `${t}：第一次加倍（100→${a}），重射後不再加倍（${b}）`);
}
console.log(bad ? `FAIL ${bad}` : 'PASS');
process.exit(bad ? 1 : 0);
