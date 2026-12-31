// 拖燈籠：同一套零件，開燈照打／燈放著不動／燈守在零件旁／手跟著珠子跑，各賺多少
// 用法：node sim/lamp.bench.mjs <關id> <秒數> [光圈半徑，0＝現值] [漲速] [珠速，1＝平常] [漲速封頂秒數]
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), id = +process.argv[2], secs = +process.argv[3] || 60, rad = +process.argv[4] || 0;
let G = readFileSync(new URL('game.js', R), 'utf8');
if (rad) G = G.replace(/const LAMP_R = \d+/, `const LAMP_R = ${rad}`);
const grow = process.argv[5]; if (grow) G = G.replace(/const LAMP_GROW = \d+/, `const LAMP_GROW = ${grow}`);
const pw = process.argv[7]; if (pw) G = G.replace(/LAMP_TOP = [\d.]+/, `LAMP_TOP = ${pw}`);
const api = loadShowaHeadless(G, readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()], unlockedMarbles: ['brass', 'taichi'], equippedMarble: 'taichi' } });
const FX = ['particles', 'popups', 'rings', 'coins', 'pillars'], KIT = ['gold', 'mult', 'gold', 'split', 'gold', 'abacus', 'fan'];
const SPD = +process.argv[6] || 0.6, LAG = Math.round(11 * SPD), RAD = rad || +G.match(/const LAMP_R = (\d+)/)[1], H0 = 600, L = { idle: [0, 0], guard: [0, 0], hand: [0, 0] };
function game(mode) {
  api.save.gems = 9e6; api.startStage(id, 'campaign', false, mode === 'open' ? {} : { dark: true, lamp: true });
  const r = api.run; r.stage = { ...r.stage, bills: r.stage.bills.map(() => 1e12) }; r.mutator = null;
  const holes = r.pegs.filter(p => p.type === 'empty' || p.type === 'basic').sort((a, b) => Math.hypot(a.x - 279, a.y - 360) - Math.hypot(b.x - 279, b.y - 360)).slice(0, KIT.length);
  holes.forEach((p, i) => { p.type = KIT[i]; p.level = 1; });
  const cx = holes.reduce((s, p) => s + p.x, 0) / holes.length, cy = holes.reduce((s, p) => s + p.y, 0) / holes.length, c0 = r.cash;
  if (r.lamp && mode === 'guard') Object.assign(r.lamp, { x: cx, y: cy, wx: cx, wy: cy });
  let shot = 0, gap = 9, see = 0, seen = [];
  for (let t = 0; t < 9000 && (shot < 10 || r.balls.length); t++) {
    r.dropsLeft = 50; r.boardEv = null; gap += 1 / 60;
    if (shot < 10 && (mode === 'open' ? gap > 0.9 : !r.balls.length)) { api.launchFromPlunger(0.3 + Math.random() * 0.65); shot++; gap = 0; }
    if (r.lamp && mode === 'hand') { // 看到的是 0.18 秒前，照當時速度預判；認定一顆跟到底，掉出釘子區才換最上面那顆
      seen.push(r.balls.filter(b => b.inPlay && b.y > 60).map(b => ({ b, x: b.x, y: b.y, vx: b.vx, vy: b.vy }))); const old = seen.length > LAG ? seen.shift() : [];
      const zone = old.filter(o => o.y < H0), a = zone.find(o => o.b === see) || zone.sort((p, q) => p.y - q.y)[0];
      see = a ? a.b : 0;
      if (a) { r.lamp.wx = a.x + a.vx * 0.15 * SPD + (Math.random() - 0.5) * 16; r.lamp.wy = a.y + a.vy * 0.15 * SPD + 20; }
    }
    if (r.lamp) { const u = r.lamp, d = Math.hypot(u.wx - u.x, u.wy - u.y), m = 25 / SPD, k = d > m ? m / d : 1; u.x += (u.wx - u.x) * k; u.y += (u.wy - u.y) * k; } // 跟 lampTick 一樣每秒 1500
    if (r.lamp) for (const b of r.balls) if (b.inPlay && b.y > 60 && b.y < H0) { L[mode][1]++; if (Math.hypot(b.x - r.lamp.x, b.y - r.lamp.y) < RAD) L[mode][0]++; }
    api.stepPhysics(1 / 60); for (const q of FX) r[q].length = 0;
  }
  r.balls.length = 0; return r.cash - c0;
}
const S = { open: [], idle: [], guard: [], hand: [] }, T0 = Date.now();
while (Date.now() - T0 < secs * 1000) for (const k in S) S[k].push(game(k));
const mean = a => a.slice().sort((p, q) => p - q)[a.length >> 1], base = mean(S.open);
console.log(`第${id + 1}關 光圈${rad || '現值'} 漲速${grow || '現值'} 珠速${SPD} 封頂${pw || '現值'} ${S.open.length}局 開燈 ${Math.round(base)}  放著 ${Math.round(mean(S.idle) / base * 100)}%  守零件 ${Math.round(mean(S.guard) / base * 100)}%  手跟 ${Math.round(mean(S.hand) / base * 100)}%  照到的時間 ${Object.values(L).map(x => Math.round(x[0] / x[1] * 100) + '%').join('／')}`);
