// 會鋪盤的玩家：零件優先裝在「能跟不同零件牽繩」的空格，裝滿才疊星。量注連繩會不會讓後面幾波失控
// 用法：node sim/link-spread.bench.mjs <珠:級> <關,..> <局數> <升級程度0..1> [另一份 game.js]
// 印出每波「該波單獨賺到的錢 ÷ 該波要補的差額」與「累計 ÷ 帳單」的中位數、前 1/10，以及每顆珠觸發幾條繩
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let G = readFileSync(process.argv[6] || new URL('game.js', R), 'utf8');
const HTML = readFileSync(new URL('index.html', R), 'utf8');
const rep = (a, b) => { if (!G.includes(a)) throw Error('no ' + a.slice(0, 40)); G = G.replace(a, () => b); };
rep('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run, grantRelic, currentWaveBill); return; }');
rep("(run.eventsSeen || 0) < (run.mode === 'endless' ? 3 + Math.floor(run.wave / 4) : 3) && Math.random() < 0.70", 'false');
rep('          let earned = Math.round(b.val * mult);', '          globalThis.__SHOWA_HEADLESS.api.LAND.push([run.wave, Object.keys(b.linkDone || {}).length, b.val, b.recycleUsed || 0, b.mlog || {}, Math.round(b.val * mult)]);\n          let earned = Math.round(b.val * mult);');
// 記帳：每顆珠被哪一行乘了幾倍（取 log 相加）
globalThis.MN = {};
G = G.replace(/b\.val = Math\.min\(9999, Math\.round\(b\.val \* ([\w.]+)\)\);/g, (m, x) => `{ b.mlog = { ...(b.mlog || {}) }; b.mlog['${x}'] = (b.mlog['${x}'] || 0) + Math.log(${x}); ${m} }`);
G = G.replace('combos: b.combos, splitUsed: true, thin: true,', 'combos: b.combos, splitUsed: true, thin: true, mlog: b.mlog, linkDone: b.linkDone && globalThis.__SHOWA_HEADLESS.api.KEEP ? { ...b.linkDone } : undefined,');
const [mid, lv] = process.argv[2].split(':'), ids = process.argv[3].split(',').map(Number), N = +process.argv[4], U = +process.argv[5];
const souls = (process.env.SOULS || '').split(',').filter(Boolean); // SOULS=sakura,jade 量裝了魂的樣子
const max = { wrenchUses: 2, tulipBoost: 3, nudgeCap: 3, edgeSpring: 2, starForge: 2, draftSlots: 2, extraDrops: 3, startRelic: 2, linkReach: 2, tulipOpening: 2, doubleDraft: 2, lossRefund: 3 };
const ups = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, Math.round(v * U)]));
const q = (a, f) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * f)] || 0;
for (const id of ids) {
  const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades: ups, clearedStages: [...Array(Math.max(id, 4)).keys()], marbleLv: { ...Object.fromEntries(souls.map(x => [x, 3])), [mid]: +(lv || 0) }, marbleUses: Object.fromEntries(souls.map(x => [x, 10])), marbleSouls: { [mid]: souls }, unlockedMarbles: [mid, 'brass', ...souls], equippedMarble: mid, storySeen: { prologue: 1 } } });
  api.LAND = [];
  const rank = process.env.COMBO ? { recycle: 10, mult: 9, torii: 9, split: 8, omikuji: 7, gold: 7, abacus: 5, gong: 5, fan: 4, lantern: 1, piggy: 2, saisen: 1, dohyo: 5, magnet: 1, plank: 0 } : { mult: 9, split: 8, torii: 8, gold: 7, omikuji: 7, abacus: 6, gong: 6, fan: 5, lantern: 5, piggy: 5, saisen: 4, dohyo: 4, recycle: 3, magnet: 3, plank: 0 };
  api.DRAFT = (picks, run, grant, bill) => {
    const sc = p => p.kind === 'relic' ? 7.5 : p.kind === 'part' ? rank[p.key] : 6;
    const p = picks.slice().sort((a, b) => sc(b) - sc(a))[0];
    if (p.kind === 'part') run.inventory[p.key] += p.amt;
    else if (p.kind === 'relic') grant(p.relic.id);
    else if (p.kind === 'passive_pins') run.basicBonus += 4;
    else if (p.kind === 'passive_balls') run.dropsLeft += 2;
    else if (p.kind === 'wild_golden_rain') run.cash += Math.round(bill() * 0.22);
    else run.inventory.mult += 2;
  };
  const clr = run => { for (const k of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[k].length = 0; };
  const mod = p => !['empty', 'basic', 'pin', 'plank'].includes(p.type);
  function place(run) {
    for (const k of Object.keys(run.inventory)) while (k !== 'plank' && run.inventory[k] > 0) {
      run.inventory[k]--;
      const deg = f => run.pegs.filter(p => mod(p) && p.type !== k && Math.hypot(p.x - f.x, p.y - f.y) <= api.linkDist()).length;
      const free = run.pegs.filter(p => p.type === 'empty').sort((a, b) => deg(b) - deg(a) || Math.abs(a.x - 278) - Math.abs(b.x - 278))[0];
      const same = run.pegs.filter(p => p.type === k && (p.level || 1) < 3)[0];
      if (free) { free.type = k; free.level = 1; free.hits = 0; free.charge = 0; } else if (same) same.level = (same.level || 1) + 1;
    }
  }
  function shoot(run, pw) {
    api.launchFromPlunger(Math.max(0.22, Math.min(1, pw + (Math.random() - 0.5) * 0.06)));
    for (let t = 0; run.balls.length && t < 1800; t++) { api.stepPhysics(1 / 60); clr(run); }
    run.balls.length = 0;
  }
  const game = pw => {
    api.save.gems = 9e6; api.startStage(id, 'campaign');
    const run = api.run, B = run.stage.bills.slice(), out = [];
    run.lesson = null; run.stage = { ...run.stage, bills: B.map(() => 1) };
    let w = -1, last = 0, g = 0;
    while (!run.gameOver && g++ < 400) {
      if (w !== run.wave) { if (w >= 0) out[w] = last; w = run.wave; place(run); }
      shoot(run, pw); last = run.cash;
      if (run.dropsLeft <= 0 && !run.gameOver) api.stepPhysics(1 / 60);
    }
    out[B.length - 1] = run.cash;
    return { out, B };
  };
  let best = 0, top = -1;
  for (let k = 0; k < 12; k++) { const pw = 0.25 + k * 0.066; const s = q([1, 2, 3, 4, 5, 6, 7, 8].map(() => game(pw).out.at(-1)), 0.5); if (s > top) { top = s; best = pw; } }
  api.LAND = [];
  const gs = Array.from({ length: N }, () => game(best)), B = gs[0].B;
  console.log(`第${id + 1}關 ${process.argv[2]} 力道${best.toFixed(2)} 帳單 ${B.join('/')}`);
  console.log('  累計÷帳單 中位(前1/10) ' + B.map((b, w) => { const a = gs.map(g => g.out[w] / b); return `${q(a, .5).toFixed(2)}(${q(a, .9).toFixed(2)})`; }).join('  ') + `  每波都過 ${Math.round(100 * gs.filter(g => B.every((b, w) => g.out[w] >= b)).length / N)}%`);
  console.log('  每顆珠繩數 平均(前1/10) ' + B.map((_, w) => { const a = api.LAND.filter(x => x[0] === w).map(x => x[1]); return `${(a.reduce((s, x) => s + x, 0) / a.length).toFixed(1)}(${q(a, .9)})`; }).join('  ') + '   落袋幣值 ' + B.map((_, w) => { const a = api.LAND.filter(x => x[0] === w).map(x => x[2]); return `${q(a, .5)}(${q(a, .9)},最高${Math.max(...a)})`; }).join('  '));
  { // 最後一波：錢從哪種珠來、被什麼乘上去
    const a = api.LAND.filter(x => x[0] === B.length - 1), tot = a.reduce((s, x) => s + x[5], 0);
    console.log('  末波重射次數→佔營收 ' + [0, 1, 2, 3, 4].map(r => `${r}次 ${Math.round(100 * a.filter(x => x[3] === r).reduce((s, x) => s + x[5], 0) / tot)}%`).join(' '));
    const acc = {}; a.forEach(x => { for (const k in x[4]) acc[k] = (acc[k] || 0) + x[4][k] * x[5]; });
    console.log('  末波倍乘來源（依營收加權，幾何平均） ' + Object.entries(acc).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, v]) => `${k} x${Math.exp(v / tot).toFixed(2)}`).join('  '));
  }
}
process.exit(0);
