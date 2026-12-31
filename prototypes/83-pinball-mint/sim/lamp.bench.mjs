// 拖燈籠：真的一局（一波六顆、開局零件），三種打法各賺多少、過不過、打多久
// 用法：node sim/lamp.bench.mjs <關id：16 或 1> <秒數> <改造等級 0～3>
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), [id, secs, lv] = process.argv.slice(2, 5).map(Number), mar = process.argv[5] || 'taichi';
const G = readFileSync(new URL('game.js', R), 'utf8'), RAD = +G.match(/const LAMP_R = (\d+)/)[1], SPD = +G.match(/LAMP_SPEED = ([\d.]+)/)[1], LAG = Math.round(11 * SPD), STEP = 25 / SPD, H0 = 600;
const ups = { wrenchUses: 2, tulipBoost: 3, nudgeCap: 3, edgeSpring: 2, starForge: 2, draftSlots: 2, extraDrops: 3, startRelic: 2, linkReach: 2, tulipOpening: 2, doubleDraft: 2, lossRefund: 3 };
const api = loadShowaHeadless(G, readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades: Object.fromEntries(Object.entries(ups).map(([k, v]) => [k, Math.min(v, lv)])), clearedStages: [...Array(29).keys()], unlockedMarbles: ['brass', mar], equippedMarble: mar } });
const FX = ['particles', 'popups', 'rings', 'coins', 'pillars'];
let frames = 0, games = 0;
function game(mode) {
  api.save.gems = 9e6; api.startStage(id, 'train', false, { lamp: true });
  const r = api.run, bill = r.stage.bills[0], kit = Object.entries(r.inventory).flatMap(([k, n]) => (k === 'plank' ? [] : Array(n).fill(k)));
  r.stage = { ...r.stage, bills: [1e12] };
  const holes = r.pegs.filter(p => p.type === 'empty').sort((a, b) => Math.hypot(a.x - 279, a.y - 360) - Math.hypot(b.x - 279, b.y - 360)).slice(0, kit.length);
  holes.forEach((p, i) => { p.type = kit[i]; p.level = 1; });
  const cx = holes.reduce((s, p) => s + p.x, 0) / (holes.length || 1) || 279, cy = holes.reduce((s, p) => s + p.y, 0) / (holes.length || 1) || 360;
  if (mode === 'guard') Object.assign(r.lamp, { x: cx, y: cy, wx: cx, wy: cy });
  let shot = 0, see = 0; const N = r.dropsLeft, seen = [];
  for (let t = 0; t < 9000 && (shot < N || r.balls.length); t++) {
    r.dropsLeft = 50; r.boardEv = null; frames++;
    if (shot < N && !r.balls.length) { api.launchFromPlunger(0.3 + Math.random() * 0.65); shot++; }
    if (mode === 'hand') { // 看到的是 0.18 秒前，照當時速度預判；認定一顆跟到底
      seen.push(r.balls.filter(b => b.inPlay && b.y > 60).map(b => ({ b, x: b.x, y: b.y, vx: b.vx, vy: b.vy })));
      const zone = (seen.length > LAG ? seen.shift() : []).filter(o => o.y < H0), a = zone.find(o => o.b === see) || zone.sort((p, q) => p.y - q.y)[0];
      see = a ? a.b : 0;
      if (a) { r.lamp.wx = a.x + a.vx * 0.15 * SPD + (Math.random() - 0.5) * 16; r.lamp.wy = a.y + a.vy * 0.15 * SPD + 20; }
    }
    const u = r.lamp, d = Math.hypot(u.wx - u.x, u.wy - u.y), k = d > STEP ? STEP / d : 1; u.x += (u.wx - u.x) * k; u.y += (u.wy - u.y) * k;
    api.stepPhysics(1 / 60); for (const q of FX) r[q].length = 0;
  }
  r.balls.length = 0; games++; return r.cash / bill;
}
const S = { idle: [], guard: [], hand: [] }, T0 = Date.now();
while (Date.now() - T0 < secs * 1000) for (const k in S) S[k].push(game(k));
const at = (a, f) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * f)].toFixed(1);
const NAME = { idle: '放著', guard: '守零件', hand: '手跟' }, show = k => `${NAME[k]} ${at(S[k], 0.2)}／${at(S[k], 0.5)}／${at(S[k], 0.8)}`;
console.log(`第${id + 1}關 改造${lv} ${mar} ${S.idle.length}局 一局珠子跑 ${Math.round(frames / games / 60 / SPD)} 秒  賺到÷第一張帳單（後2成／中位／前2成） ${Object.keys(S).map(show).join('  ')}`);
