// 定主線帳單用的機器人：會鋪連線、拔兩根細釘、裝魂。2026-12-17、12-19 的帳單都是它量的
// 用法：COMBO=1 PW=0.45 PINS=1 SOULS=sakura,jade,koban [RC=rg_lava,rg_bell,rg_ferry] [EXTRA=gifts] node sim/bill-fit.bench.mjs shogun:3 <關id,..> <局數> 1
// 換算：使用者約是機器人的 11 倍（各波再乘 .45／.6／.75／.92／1），目標沒儲值約三成過、帶回饋零件六成以上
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
if (process.env.NOLINK) { const m = G.match(/function pegsLinked\((\w+), (\w+)\) \{/); if (!m) throw Error('link'); G = G.replace(m[0], `${m[0]} if (${m[1]}.pinSpot || ${m[2]}.pinSpot) return false; `); }
const [mid, lv] = process.argv[2].split(':'), ids = process.argv[3].split(',').map(Number), N = +process.argv[4], U = +process.argv[5];
const souls = (process.env.SOULS || '').split(',').filter(Boolean); // SOULS=sakura,jade 量裝了魂的樣子
const max = { wrenchUses: 2, tulipBoost: 3, nudgeCap: 3, edgeSpring: 2, starForge: 2, draftSlots: 2, extraDrops: 3, startRelic: 2, linkReach: 2, tulipOpening: 2, doubleDraft: 2, lossRefund: 3 };
const ups = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, Math.round(v * U)]));
const q = (a, f) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * f)] || 0;
for (const id of ids) {
  const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades: ups, clearedStages: [...Array(Math.max(id, 4)).keys()], marbleLv: { ...Object.fromEntries(souls.map(x => [x, 3])), [mid]: +(lv || 0) }, marbleUses: Object.fromEntries(souls.map(x => [x, 10])), marbleSouls: { [mid]: souls }, unlockedMarbles: [mid, 'brass', ...souls], equippedMarble: mid, storySeen: { prologue: 1 } } });
  { const X=(process.env.EXTRA||'').split(','); if(X.some(x=>x==='charms'||api.MAIN_CHARMS[x])) api.save.mainCharms=X.includes('charms')?Object.keys(api.MAIN_CHARMS):X.filter(x=>api.MAIN_CHARMS[x]); if(X.includes('gifts')) api.save.giftParts=['senryo','raiko']; }
  if (process.env.RC) { api.save.stageSeals = Object.fromEntries([...Array(12).keys()].map(i => [i, 3])); api.save.regionCharmOff = ['rg_lava', 'rg_bell', 'rg_ferry', 'rg_pin'].filter(x => !process.env.RC.split(',').includes(x)); }
  api.LAND = [];
  const rank = process.env.COMBO ? { recycle: 10, mult: 9, torii: 9, split: 8, omikuji: 7, gold: 7, abacus: 5, gong: 5, fan: 4, lantern: 1, piggy: 2, saisen: 1, dohyo: 5, magnet: 1, plank: 0 } : { mult: 9, split: 8, torii: 8, gold: 7, omikuji: 7, abacus: 6, gong: 6, fan: 5, lantern: 5, piggy: 5, saisen: 4, dohyo: 4, recycle: 3, magnet: 3, plank: 0 };
  api.DRAFT = (picks, run, grant, bill) => {
    const sc = p => p.kind === 'relic' ? 7.5 : p.kind === 'part' ? rank[{ senryo: 'gold', raiko: 'mult' }[p.key] || p.key] : 6;
    const sv = p => sc(p) * (p.gold ? 2 : 1) * (p.kind === 'part' && p.key !== 'plank' ? 1.5 : 1);
    for (const p of picks.slice().sort((a, b) => sv(b) - sv(a)).slice(0, run.wave <= (ups.doubleDraft || 0) ? 2 : 1)) {
    if (p.road) run.sect = p.road; // 挑了流派牌就認定，跟遊戲一致
    if (p.kind === 'part') run.inventory[p.key] += p.amt;
    else if (p.kind === 'relic') grant(p.relic.id);
    else if (p.kind === 'passive_pins') run.basicBonus += 4;
    else if (p.kind === 'passive_balls') run.dropsLeft += 2;
    else if (p.kind === 'wild_golden_rain') run.cash += Math.round(bill() * 0.22);
    else run.inventory.mult += 2;
      if (p.kind === 'relic' && p.gold) grant(p.relic.id);
      if (p.kind === 'part') api.GOT = (api.GOT || 0) + p.amt;
    }
  };
  const clr = run => { for (const k of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[k].length = 0; };
  const mod = p => !['empty', 'basic', 'pin', 'plank'].includes(p.type);
  function place(run) {
    if (process.env.PINS && run.wave === 0) { // 每波拔 2 根、整局保留
      const sc = p => run.pegs.filter(q => q.type !== 'pin' && q !== p && Math.hypot(p.x - q.x, p.y - q.y) <= api.linkDist()).length - Math.abs(p.x - 278) / 200;
      run.pegs.filter(p => p.type === 'pin' && p.y > 170 && !run.pegs.some(q => q !== p && Math.hypot(p.x - q.x, p.y - q.y) < 34)).sort((x, y) => sc(y) - sc(x)).slice(0, 2).forEach(p => { p.type = 'empty'; p.r = 11; p.pinSpot = true; });
    }
    for (const k of Object.keys(run.inventory)) while (k !== 'plank' && run.inventory[k] > 0) {
      run.inventory[k]--;
      const deg = f => run.pegs.filter(p => mod(p) && p.type !== k && Math.hypot(p.x - f.x, p.y - f.y) <= api.linkDist()).length;
      const free = run.pegs.filter(p => p.type === 'empty').sort((a, b) => deg(b) - deg(a) || Math.abs(a.x - 278) - Math.abs(b.x - 278))[0];
      const same = run.pegs.filter(p => p.type === k && (p.level || 1) < 3 && !(process.env.CAP && p.pinSpot))[0];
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
  if (process.env.PW) best = +process.env.PW; else for (let k = 0; k < 12; k++) { const pw = 0.25 + k * 0.066; const s = q([1, 2, 3, 4, 5, 6, 7, 8].map(() => game(pw).out.at(-1)), 0.5); if (s > top) { top = s; best = pw; } }
  api.LAND = []; api.GOT = 0;
  const gs = Array.from({ length: N }, () => game(best)), B = gs[0].B;
  console.log("JSON" + JSON.stringify({ id, B, charms: api.run.mainCharms, outs: gs.map(g => g.out) }));
  console.log(`第${id + 1}關 ${process.argv[2]} 力道${best.toFixed(2)} 帳單 ${B.join('/')}`);
  console.log('  每局補給零件 ' + ((api.GOT||0)/N).toFixed(1));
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
