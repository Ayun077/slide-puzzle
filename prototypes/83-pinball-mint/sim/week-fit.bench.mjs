// 本週名台的達標分數係數：用自動玩家跑各種「盤面×彈珠×規則」，把總營收（取對數）拆成三組係數。
// 用法：node sim/week-fit.bench.mjs <組合數> <每組局數> [第幾批]   → 每行一筆 JSON
//       node sim/week-fit.bench.mjs fit <輸出檔…>                   → 印出要貼回 game.js 的 WEEK_FIT
// 改過盤面、彈珠或 WEEK_RULES 的數值後要重跑。
import { readFileSync } from 'node:fs';
const R = new URL('../', import.meta.url);
if (process.argv[2] === 'fit') {
  const rows = process.argv.slice(3).flatMap(f => readFileSync(f, 'utf8').split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l)));
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const E = { s: {}, m: {}, r: {} };
  const mid = rows.map(r => ({ ...r, y: mean(r.ln) }));
  let base = mean(mid.map(r => r.y));
  for (let it = 0; it < 60; it++) for (const k of ['s', 'm', 'r']) {
    const g = {};
    for (const r of mid) { const o = ['s', 'm', 'r'].filter(q => q !== k).reduce((a, q) => a + (E[q][r[q]] || 0), base); (g[r[k]] ||= []).push(r.y - o); }
    const avg = mean(Object.values(g).map(mean));
    for (const id in g) E[k][id] = mean(g[id]) - avg;
    base += avg;
  }
  const res = [], per = [];
  for (const r of mid) { const p = base + E.s[r.s] + E.m[r.m] + E.r[r.r]; res.push(r.y - p); r.ln.forEach(v => per.push(v - p)); }
  per.sort((a, b) => a - b);
  const x = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +Math.exp(v).toFixed(2)]));
  console.log('筆數', rows.length, '組合誤差(標準差,ln)', Math.sqrt(mean(res.map(v => v * v))).toFixed(3));
  console.log('自動玩家分布（相對預測值）', [0.1, 0.25, 0.5, 0.75, 0.9, 0.97].map(q => `${q * 100}%:${Math.exp(per[Math.floor(per.length * q)]).toFixed(2)}`).join(' '));
  console.log('最大單局', Math.round(Math.exp(Math.max(...rows.flatMap(r => r.ln)))));
  console.log('base', Math.round(Math.exp(base)), 'stage', JSON.stringify(Object.values(x(E.s))), 'marble', JSON.stringify(x(E.m)), 'rule', JSON.stringify(x(E.r)));
  process.exit(0);
}
const { loadShowaHeadless } = await import(new URL('sim/headless.mjs', R).href);
let G = readFileSync(new URL('game.js', R), 'utf8');
const rep = (a, b) => { if (!G.includes(a)) throw Error('找不到 ' + a.slice(0, 40)); G = G.replace(a, () => b); };
rep('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run, grantRelic, currentWaveBill); return; }');
rep('  function getWeekConfig(ms) {', '  function getWeekConfig(ms) { const PK = globalThis.__SHOWA_HEADLESS.api && globalThis.__SHOWA_HEADLESS.api.PICK; if (PK) return PK;');
// SOULS=1：每顆珠都把魂格裝滿（照 sakura、iron、jade、amber、koban 的順序），量裝魂比沒裝高多少
function soulSave() {
  if (!process.env.SOULS) return {};
  const ids = ['glass', 'iron', 'taichi', 'koban', 'amber', 'jade', 'sakura', 'lucky7'], all = v => Object.fromEntries(ids.map(i => [i, v]));
  return { unlockedMarbles: ['brass', ...ids, 'shogun'], marbleLv: all(3), marbleUses: all(10),
    marbleSouls: Object.fromEntries(['brass', ...ids, 'shogun'].map(m => [m, ['sakura', 'iron', 'jade', 'amber', 'koban'].filter(x => x !== m)])) };
}
const combos = Number(process.argv[2] || 60), N = Number(process.argv[3] || 10);
const api = loadShowaHeadless(G, readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, gems: 9e6, playerName: 't', clearedStages: [...Array(29).keys()], ...soulSave() } });
const rank = { mult: 9, split: 8, gold: 7, omikuji: 7, abacus: 6, gong: 6, torii: 6, fan: 5, lantern: 5, piggy: 5, saisen: 4, dohyo: 4, recycle: 3, magnet: 3, plank: 0 };
api.DRAFT = (picks, run, grant, bill) => {
  const sc = p => p.kind === 'relic' ? 8 : p.kind === 'part' ? rank[p.key] : p.kind === 'passive_pins' ? 6 : 7;
  const p = picks.sort((a, b) => sc(b) - sc(a))[0];
  if (p.kind === 'part') run.inventory[p.key] += p.amt;
  else if (p.kind === 'relic') grant(p.relic.id);
  else if (p.kind === 'passive_pins') run.basicBonus += 4;
  else if (p.kind === 'passive_balls') run.dropsLeft += 2;
  else if (p.kind === 'wild_golden_rain') run.cash += Math.round(bill() * 0.22);
  else run.inventory.mult += 2;
};
const heat = {};
const clr = run => { for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0; };
function shoot(run, nudge) {
  api.launchFromPlunger(0.25 + Math.random() * 0.75);
  const b = run.balls[0];
  let t = 0;
  while (run.balls.length && t < 180) {
    if (nudge && Math.random() < 0.012) api.nudgeCabinet(Math.random() < 0.5 ? -1 : 1);
    api.stepPhysics(1 / 60); t += 1 / 60; clr(run);
  }
  if (t > 25) console.error('久', t.toFixed(0), '秒', run.stage.id, run.marble.id, run.mutator && run.mutator.id, '剩', run.balls.length, b && [b.x | 0, b.y | 0, b.launchPower.toFixed(2)].join());
  if (run.balls.length) { run.balls.length = 0; run.dropsLeft = Math.max(1, run.dropsLeft); }
  return b;
}
function place(run, h) {
  const by = (a, b) => (h[b.id] || 0) - (h[a.id] || 0);
  for (const k of Object.keys(run.inventory)) {
    if (k === 'plank') continue;
    while (run.inventory[k] > 0) {
      const same = run.pegs.filter(p => p.type === k && (p.level || 1) < 3).sort(by)[0];
      const free = run.pegs.filter(p => p.type === 'empty' || p.type === 'basic').sort(by)[0];
      if (same && (!free || Math.random() < 0.6)) same.level = (same.level || 1) + 1;
      else if (free) { free.type = k; free.level = 1; free.hits = 0; free.charge = 0; } else break;
      run.inventory[k]--;
    }
  }
}
function heatOf(id) {
  if (heat[id]) return heat[id];
  const h = {};
  api.save.gems = 9e6;
  api.startStage(id, 'campaign');
  for (let k = 0; k < 60; k++) {
    api.run.dropsLeft = 50;
    const b = shoot(api.run, false);
    if (b) for (const p in b.pegHits) h[p] = (h[p] || 0) + b.pegHits[p];
  }
  return (heat[id] = h);
}
const off = Number(process.argv[4] || 0), POOL = api.RELICS.filter(r => !r.unlockWave).map(r => r.id);
for (let c = 0; c < combos; c++) {
  const i = c + off * combos, lap = Math.floor(i / 30); // 三個維度輪流走，確保每項都測到
  const s = i % 30, m = api.MARBLES[(i * 3 + lap) % api.MARBLES.length], r = api.WEEK_RULES[(i * 2 + lap * 3) % api.WEEK_RULES.length];
  const h = heatOf(s), ln = [];
  for (let n = 0; n < N; n++) {
    const pool = [...POOL].sort(() => Math.random() - 0.5);
    api.PICK = { ...api.weekInfo(), stage: api.STAGES[s], marble: m, rule: r, relics: pool.slice(0, 2), tiers: [1, 2, 3] };
    api.startStage(s, 'weekly');
    const run = api.run;
    if (run.marble.id !== m.id || run.stage.id !== s || run.mutator !== r) throw Error('設定沒套用');
    let pw = -1, g = 0;
    while (!run.gameOver && g++ < 900) {
      if (pw !== run.wave) { pw = run.wave; place(run, h); }
      shoot(run, true);
      if (run.dropsLeft <= 0 && !run.gameOver) api.stepPhysics(1 / 60);
    }
    if (run.wave !== 5) throw Error('沒打滿五波 ' + run.wave);
    ln.push(+Math.log(Math.max(1, run.cash)).toFixed(3));
  }
  console.log(JSON.stringify({ s, m: m.id, r: r.id, ln }));
}
