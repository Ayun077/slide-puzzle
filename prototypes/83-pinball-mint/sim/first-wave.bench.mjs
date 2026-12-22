// 只量第一波：開局那幾個零件、還沒補給時，過得了第一張帳單的比例
// 用法：node sim/first-wave.bench.mjs <珠:級|珠:auto> <關id,..|all> <局數> <升級程度0..1|auto> [另一份 game.js]
// 開局多塞一顆不打，免得波末結算把超額紅利混進來。帳單要用真的（盤面事件的獎金跟著帳單走）
// auto＝照關卡進度給改造（第 1 關 0、第 30 關全滿）。機器人：零件裝熱門孔、12 種力道挑最賺的、看準才拍台
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(process.argv[6] || new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
const [mid, lv] = process.argv[2].split(':'), ids = process.argv[3] === 'all' ? [...Array(30).keys()] : process.argv[3].split(',').map(Number);
const N = +process.argv[4], max = { wrenchUses: 2, tulipBoost: 3, nudgeCap: 3, edgeSpring: 2, starForge: 2, draftSlots: 2, extraDrops: 3, startRelic: 2, linkReach: 2, tulipOpening: 2, doubleDraft: 2, lossRefund: 3 };
const CASUAL = !!process.env.CASUAL; // CASUAL=1：隨手打，力道和裝哪個孔都隨機、不拍台
const q = (a, f) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * f)] || 0;
for (const id of ids) {
  const U = process.argv[5] === 'auto' ? id / 29 : +process.argv[5];
  const ups = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, Math.round(v * U)]));
  const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades: ups, clearedStages: [...Array(Math.max(id, 1)).keys()], marbleLv: { [mid]: lv === 'auto' ? Math.round(U * 3) : +(lv || 0) }, unlockedMarbles: [...new Set([mid, 'brass'])], equippedMarble: mid, storySeen: { prologue: 1 } } });
  const clr = run => { for (const k of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[k].length = 0; };
  const start = () => { api.save.gems = 9e6; api.startStage(id, 'campaign'); const run = api.run; run.lesson = null; run.coachStep = 0; run.dropsLeft += 1; return run; };
  const aim = run => {
    let b = null; for (const x of run.balls) if (x.inPlay && (!b || x.val > b.val)) b = x;
    if (!b || b.nudged || b.y < 500 || b.y > 640 || b.vy < 40) return 0;
    const d = 285 - (b.x + b.vx * 0.25); return Math.abs(d) > 55 && Math.abs(d) < 150 ? Math.sign(d) : 0;
  };
  const shoot = (run, pw, h) => {
    api.launchFromPlunger(Math.max(0.22, Math.min(1, pw + (Math.random() - 0.5) * 0.06)));
    const b = run.balls[0];
    for (let t = 0; run.balls.length && t < 1800; t++) { const d = run.nudgesLeft > 0 && run.nudgeCd <= 0 && !CASUAL ? aim(run) : 0; if (d) api.nudgeCabinet(d); api.stepPhysics(1 / 60); clr(run); }
    if (h && b) for (const p in b.pegHits) h[p] = (h[p] || 0) + b.pegHits[p];
    run.balls.length = 0;
  };
  const pws = Array.from({ length: 12 }, (_, k) => 0.25 + k * 0.066), heat = pws.map(() => ({}));
  if (!CASUAL) pws.forEach((pw, k) => { const run = start(); for (let i = 0; i < 12; i++) { run.dropsLeft = 50; shoot(run, pw, heat[k]); } });
  const game = k => {
    const run = start(), h = heat[k], luck = {}, by = CASUAL ? (a, b) => (luck[a.id] ??= Math.random()) - (luck[b.id] ??= Math.random()) : (a, b) => (h[b.id] || 0) - (h[a.id] || 0);
    for (const key of Object.keys(run.inventory)) while (key !== 'plank' && run.inventory[key] > 0) {
      const free = run.pegs.filter(p => p.type === 'empty').sort(by)[0]; if (!free) break;
      free.type = key; free.level = 1; free.hits = 0; free.charge = 0; run.inventory[key]--;
    }
    for (let g = 0; g < 40 && run.dropsLeft > 1; g++) shoot(run, CASUAL ? 0.25 + Math.random() * 0.75 : pws[k]);
    return run.cash;
  };
  let best = 0, top = -1;
  if (!CASUAL) pws.forEach((_, k) => { const a = Array.from({ length: 8 }, () => game(k)), m = a.reduce((s, x) => s + x, 0) / 8; if (m > top) { top = m; best = k; } });
  const a = Array.from({ length: N }, () => game(best)), B = api.STAGES[id].bills;
  console.log(`${String(id + 1).padStart(2)} 帳單 ${String(B[0]).padStart(6)}（第二波 ${B[1]}） 過 ${String(Math.round(100 * a.filter(x => x >= B[0]).length / N)).padStart(3)}%  賺 25%=${q(a, .25)} 中位=${q(a, .5)} 75%=${q(a, .75)}`);
}
process.exit(0);
