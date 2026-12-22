// 新手會卡在哪一波：真帳單、輸了就停。casual＝力道與裝孔都隨機；aim＝會瞄準、會挑零件；typ＝改造與彈珠照首通獎金買得起的給
// 用法：node sim/novice.bench.mjs <關id,..> <局數> <casual|aim> <none|typ> [另一份 game.js]
// DIV=2：當作真人比機器人多賺 2 倍（帳單除以 2）；FIT='{"4":[..每波要多少比例過]}'：逐波反推帳單，只降不升
// UPS='{"extraDrops":1,…}'：指定改造等級。typ 第 7 關後固定 2 項，量第 24 關以後要自己給（每關輸 2 次的人約 7～8 級）
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let G = readFileSync(process.argv[6] || new URL('game.js', R), 'utf8'); const HTML = readFileSync(new URL('index.html', R), 'utf8');
const rep = (a, b) => { if (!G.includes(a)) throw Error('no ' + a); G = G.replace(a, () => b); };
rep('globalThis.__SHOWA_HEADLESS.api = {', 'globalThis.__SHOWA_HEADLESS.api = { checkWaveAdvance, stageEntryFee, failRefund,');
rep('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run, currentWaveBill()); return; }');
const [ids, N, mode, gear] = [process.argv[2].split(',').map(Number), +process.argv[3], process.argv[4], process.argv[5]];
const C = mode === 'casual', rank = { senryo: 9, raiko: 9, mult: 8, split: 8, gold: 7, torii: 7, omikuji: 7, abacus: 6, gong: 6, fan: 5, lantern: 5, piggy: 5, saisen: 4, dohyo: 5, recycle: 4, magnet: 3, plank: 0 };
// typ：照首通獎金慢慢買（約值見 eco）：第4關起1項、第5關換陰陽珠、第7關起2～3項
const typ = id => ({ ups: id < 4 ? {} : id < 8 ? { extraDrops: 1 } : { extraDrops: 1, nudgeCap: 1 }, mar: id >= 6 ? 'taichi' : 'brass' });
for (const id of ids) {
  const g = gear === 'typ' ? typ(id) : { ups: {}, mar: 'brass' };
  const ups = { wrenchUses: 0, tulipBoost: 0, nudgeCap: 0, edgeSpring: 0, starForge: 0, draftSlots: 0, extraDrops: 0, startRelic: 0, linkReach: 0, tulipOpening: 0, doubleDraft: 0, lossRefund: 0, ...g.ups, ...JSON.parse(process.env.UPS || '{}') };
  const base = [...Array(id).keys()];
  const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: id > 0, playerName: 't', gems: 9e5, upgrades: ups, clearedStages: base.slice(), unlockedMarbles: ['brass', 'taichi'], equippedMarble: g.mar, storySeen: { prologue: 1 } } });
  if (process.env.ECO) { const s = api.STAGES[id]; console.log(id + 1, s.name, JSON.stringify(s.bills), '獎', s.reward, '票', api.stageEntryFee(s)); continue; }
  const clr = r => { for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) r[q].length = 0; };
  const start = () => { api.save.gems = 9e5; api.save.clearedStages = base.slice(); api.startStage(id, 'campaign', id === 0); const r = api.run; r.lesson = null; r.coachStep = 0; if (r.marble.id !== g.mar) throw Error('marble'); return r; };
  const aim = r => { let b = null; for (const x of r.balls) if (x.inPlay && (!b || x.val > b.val)) b = x; if (!b || b.nudged || b.y < 500 || b.y > 640 || b.vy < 40) return 0; const d = 285 - (b.x + b.vx * 0.25); return Math.abs(d) > 55 && Math.abs(d) < 150 ? Math.sign(d) : 0; };
  const shoot = (r, pw, h) => {
    api.launchFromPlunger(Math.max(0.22, Math.min(1, pw))); const b = r.balls[0];
    for (let t = 0; r.balls.length && t < 1800; t++) { if (!C && r.nudgesLeft > 0 && !(r.nudgeCd > 0)) { const d = aim(r); if (d) api.nudgeCabinet(d); } api.stepPhysics(1 / 60); clr(r); }
    if (h && b) for (const p in b.pegHits) h[p] = (h[p] || 0) + b.pegHits[p]; r.balls.length = 0;
  };
  api.DRAFT = (picks, r, bill) => {
    const p = C ? picks[Math.floor(Math.random() * picks.length)] : picks.map(p => [(p.sect ? (p.road ? 30 : 28) : 0) + (p.kind === 'relic' ? 8 : p.kind === 'part' ? rank[p.key] ?? 3 : 6) + Math.random(), p]).sort((a, b) => b[0] - a[0])[0][1];
    if (p.road) r.sect = p.road;
    if (p.kind === 'part') r.inventory[p.key] = (r.inventory[p.key] || 0) + p.amt; else if (p.kind === 'relic') api.grantRelic(p.relic.id);
    else if (p.kind === 'passive_pins') r.basicBonus += 4; else if (p.kind === 'passive_balls') r.dropsLeft += 2; else if (p.kind === 'wild_golden_rain') r.cash += Math.round(bill * 0.22);
    else if (p.kind === 'wild_overclock') r.pegs.filter(q => !['empty', 'basic', 'pin', 'plank'].includes(q.type) && (q.level || 1) < 3).slice(0, 2).forEach(q => q.level = (q.level || 1) + 1);
    else for (let i = 0; i < 3; i++) { const k = ['gold', 'mult', 'split', 'piggy', 'gong', 'fan'][Math.floor(Math.random() * 6)]; r.inventory[k] = (r.inventory[k] || 0) + 1; }
  };
  let BB = api.STAGES[id].bills.map(b => Math.round(b / (+process.env.DIV || 1)));
  if (process.env.BILLS) BB = JSON.parse(process.env.BILLS)[id];
  const cache = process.env.CACHE ? `${process.env.CACHE}/heat_${id}_${gear}.json` : ''; // CACHE=<資料夾>：同一份物理重複量時沿用找好的力道
  const pws = Array.from({ length: 12 }, (_, k) => 0.25 + k * 0.066); let heat = pws.map(() => ({}));
  const game = (k, waves = 9) => {
    const r = start(), B = BB; r.stage = { ...r.stage, bills: B }; const h = heat[k], luck = {}, out = [];
    const by = C ? (a, b) => (luck[a.id] ??= Math.random()) - (luck[b.id] ??= Math.random()) : (a, b) => (h[b.id] || 0) - (h[a.id] || 0);
    for (let n = 0; n < 200 && !r.gameOver && r.wave < waves; n++) {
      for (const key in r.inventory) while (key !== 'plank' && r.inventory[key] > 0) {
        const free = r.pegs.filter(p => p.type === 'empty').sort(by)[0], same = r.pegs.filter(p => p.type === key && (p.level || 1) < 3).sort(by)[0];
        if (free) { free.type = key; free.level = 1; free.hits = 0; free.charge = 0; } else if (same) same.level = (same.level || 1) + 1; else break; r.inventory[key]--;
      }
      const w = r.wave; shoot(r, C ? 0.25 + Math.random() * 0.75 : pws[k] + (Math.random() - 0.5) * 0.08); out[w] = r.cash;
      if (r.dropsLeft <= 0 && r.wave === w && !r.gameOver) { r.waveHold = 0; api.checkWaveAdvance(); r.inDraft = false; if (r.wave === w && !r.gameOver && r.dropsLeft <= 0) throw Error('stuck'); }
      else if (r.wave !== w) r.inDraft = false;
    }
    return { win: r.wave >= B.length, w: r.wave, out, B };
  };
  let best = 0;
  if (!C && cache && existsSync(cache)) ({ best, heat } = JSON.parse(readFileSync(cache, 'utf8')));
  else if (!C) { pws.forEach((pw, k) => { const r = start(); for (let i = 0; i < 12; i++) { r.dropsLeft = 50; shoot(r, pw, heat[k]); } });
    let top = -1; pws.forEach((_, k) => { let m = 0; for (let i = 0; i < 8; i++) m += game(k, 1).out[0] || 0; if (m > top) { top = m; best = k; } }); if (cache) writeFileSync(cache, JSON.stringify({ best, heat })); }
  if (process.env.FIT) { // 逐波訂帳單：每波讓 FIT[id][w] 比例的人過，只降不升
    const T = JSON.parse(process.env.FIT)[id], cur = BB.slice(), nb = cur.slice();
    for (let w = 0; w < cur.length; w++) { BB = nb.map((b, i) => i === w ? 1e12 : b); const c = []; for (let t = 0; c.length < N && t < N * 3; t++) { const x = game(best, w + 1); if (x.w >= w && x.out[w] != null) c.push(x.out[w]); }
      c.sort((x, y) => x - y); nb[w] = Math.min(cur[w], c[Math.floor(c.length * (1 - T[w]))]); }
    BB = nb; console.log('FIT', id, JSON.stringify(nb), '現行', JSON.stringify(cur));
  }
  const a = Array.from({ length: N }, () => game(best)), B = a[0].B, q = v => v.sort((x, y) => x - y)[v.length >> 1];
  const cells = B.map((b, w) => { const at = a.filter(x => x.w >= w), ok = at.filter(x => x.w > w); return at.length ? `${Math.round(100 * ok.length / at.length)}%/${at.length}(${(q(at.map(x => (x.out[w] || 0) / b))).toFixed(2)})` : '-'; });
  console.log(`${process.env.TAG || 'new'} x${process.env.DIV || 1} ${id + 1}|${mode}|${gear}|過關 ${Math.round(100 * a.filter(x => x.win).length / N)}%|` + cells.join(' | '));
}
process.exit(0);
