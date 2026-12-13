// 金色區由零件決定：力道條說會打中，珠子就要真的先打中那顆零件。node sim/vs-aim.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
const check = (ok, text) => { if (!ok) fail += 1; console.log(`${ok ? 'OK ' : 'NG '} ${text}`); };
const api = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });

let shots = 0, hits = 0, minHoles = 99, dark = 0;
const bad = [];
for (let st = 0; st < 30; st++) {
  let sHits = 0, sShots = 0;
  for (const o of [0, 1]) {
    const setup = () => {
      api.startVersus(st, `aim-${st}`, 'skilled');
      const vs = api.run.vs;
      vs.bot = null; vs.phase = 'play'; vs.event = 'center'; vs.clock = [1e9, 1e9]; vs.drops = [5, 5];
    };
    setup();
    const holes = api.vsAim(o).holes.slice();
    minHoles = Math.min(minHoles, holes.length);
    for (const id of holes) {
      const put = () => { const p = api.run.pegs.find(q => q.id === id); p.type = 'gold'; p.level = 1; p.owner = o; };
      setup(); put();
      const z = api.vsZones(o).find(x => x.id === id);
      if (!z) { dark += 1; continue; }
      setup(); put();
      api.vsAction(o, 'chargeStart', {});
      api.vsAction(o, 'chargeEnd', { pwr: z.c });
      const b = api.run.balls[0];
      let first = null;
      for (let k = 0; k < 500 && first == null && api.run.balls.includes(b); k++) {
        api.vsSimStep();
        const ids = Object.keys(b.pegHits || {});
        if (ids.length) first = Number(ids[0]);
      }
      sShots += 1;
      if (first === id) sHits += 1;
    }
  }
  shots += sShots; hits += sHits;
  if (sHits / sShots < 0.85) bad.push(`盤面 ${st}：${sHits}/${sShots}`);
}
check(hits / shots >= 0.95, `瞄金色區正中，先打中那顆零件 ${hits}/${shots}（${(hits / shots * 100).toFixed(1)}%）`);
check(!bad.length, `每個盤面都至少 85% 準${bad.length ? '；不合格 ' + bad.join('、') : ''}`);
check(minHoles >= 4, `每個盤面每一方至少 ${minHoles} 個洞瞄得到`);
check(dark === 0, `標了虛線圈的洞，放上零件一定會亮金色（例外 ${dark}）`);

// 推算不可以動到對局亂數
{
  const roll = peek => {
    api.startVersus(10, 'rng', 'skilled');
    if (peek) for (let i = 0; i < 20; i++) api.vsTrace(i % 2, 0.22 + i * 0.03);
    return [api.run.simRng(), api.run.simRng()].join();
  };
  check(roll(false) === roll(true), '推算瞄準線不會動到對局亂數');
}
console.log(fail ? `失敗 ${fail}` : '全部通過');
process.exit(fail ? 1 : 0);
