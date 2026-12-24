// 前段關卡難度曲線（第 11 關起沿用第 10 關的改造，偏保守）：兩種新手各打幾局，看過關率是不是一關比一關低、有沒有突然撞牆
// 亂打＝力道、擺法、補給都亂選；會打＝挑最賺的三個力道輪流用、零件擺在珠子常經過的孔。改造照走到那一關買得起的給
// 用法：node sim/early-curve.bench.mjs <關卡 id,..> <局數> [open]
//   WHO=casual 只量亂打、WHO=smart 只量會打（第 7 關起分珠多、很慢，分開跑）
//   預設照遊戲真的打（付不出帳單就結束）；open＝不管帳單打完，印各波累積收入的分布，用來反推帳單
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let G = readFileSync(new URL('game.js', R), 'utf8');
const HTML = readFileSync(new URL('index.html', R), 'utf8');
const rep = (a, b) => { if (!G.includes(a)) throw Error('no ' + a.slice(0, 40)); G = G.replace(a, () => b); };
rep('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run, grantRelic, currentWaveBill); return; }');
rep("(run.eventsSeen || 0) < (run.mode === 'endless' ? 3 + Math.floor(run.wave / 4) : 3) && Math.random() < 0.70", 'false');
const ids = process.argv[2].split(',').map(Number), N = +process.argv[3], OPEN = process.argv[4] === 'open';
const UPS = [{}, {}, {}, { extraDrops: 1 }, { extraDrops: 1, starForge: 1 }, { extraDrops: 1, starForge: 1, tulipBoost: 1 }, { extraDrops: 2, starForge: 1, tulipBoost: 1 }, { extraDrops: 2, starForge: 1, tulipBoost: 1, startRelic: 1 }, { extraDrops: 2, starForge: 1, tulipBoost: 2, startRelic: 1 }, { extraDrops: 2, starForge: 1, tulipBoost: 2, startRelic: 1, draftSlots: 1 }];
const POWERS = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const q = (a, f) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * f)] || 0;
const WHO = { casual: [false], smart: [true] }[process.env.WHO] || [false, true];
for (const id of ids) for (const smart of WHO) {
  const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: id > 0, playerName: 't', gems: 9e6, upgrades: { ...UPS[Math.min(id, UPS.length - 1)] }, clearedStages: [...Array(id).keys()], storySeen: { prologue: 1 } } });
  const bills = api.STAGES[id].bills.slice();
  const shoot = (run, p) => {
    api.launchFromPlunger(Math.max(0.22, Math.min(1, p)));
    for (let t = 0; run.balls.length && t < 1800; t++) { api.stepPhysics(1 / 60); for (const k of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[k].length = 0; }
    run.balls.length = 0;
  };
  const start = () => { api.startStage(id, 'campaign'); const run = api.run; run.coachStep = 0; run.lesson = null; return run; };
  let power = 0, heat = {}, top = [];
  if (smart) { // 先試每個力道，留下平均最賺的三個，之後每局輪流用（只押一個的話，抽到壞力道整批就歪掉）
    top = POWERS.map(p => {
      const h = {}; let sum = 0;
      for (let n = 0; n < 16; n++) {
        const run = start(); const holes = run.pegs.filter(x => x.type === 'empty').map(x => x.id);
        run.pegs.forEach(x => { if (x.type === 'empty') x.type = 'basic'; });
        const c0 = run.cash;
        api.launchFromPlunger(p + (Math.random() - 0.5) * 0.05);
        const b = run.balls.at(-1);
        for (let t = 0; run.balls.length && t < 1200; t++) api.stepPhysics(1 / 60);
        for (const k of holes) h[k] = (h[k] || 0) + (b.pegHits[k] || 0);
        run.balls.length = 0; sum += Math.min(bills[0], run.cash - c0);
      }
      return { p, h, sum };
    }).sort((x, y) => y.sum - x.sum).slice(0, 3);
  }
  api.DRAFT = (picks, run, grant, bill) => {
    const score = p => (p.kind === 'relic' ? 8 : p.kind === 'part' ? 7 + Math.random() * 2 : 6);
    const p = smart ? picks.slice().sort((a, b) => score(b) - score(a))[0] : picks[Math.floor(Math.random() * picks.length)];
    if (p.kind === 'part') run.inventory[p.key] += p.amt;
    else if (p.kind === 'relic') grant(p.relic.id);
    else if (p.kind === 'passive_pins') run.basicBonus += 4;
    else if (p.kind === 'passive_balls') run.dropsLeft += 2;
    else if (p.kind === 'wild_golden_rain') run.cash += Math.round(bill() * 0.22);
    else run.inventory.gold += 2;
  };
  const rows = [], reach = bills.map(() => 0); let win = 0, opened = 0;
  for (let n = 0; n < N; n++) {
    if (smart) { power = top[n % 3].p; heat = top[n % 3].h; }
    const run = start();
    if (OPEN) run.stage = { ...run.stage, bills: bills.map(() => 1) };
    const cum = []; let pw = -1, last = 0, g = 0;
    while (!run.gameOver && g++ < 200) {
      if (pw !== run.wave) {
        if (pw >= 0) { cum[pw] = last; if (!OPEN && run.wave < bills.length && last >= bills[run.wave]) opened++; }
        pw = run.wave;
        for (const k of Object.keys(run.inventory)) while (run.inventory[k] > 0) {
          run.inventory[k]--; if (k === 'plank') continue;
          const same = run.pegs.find(p => p.type === k && (p.level || 1) < 3), free = run.pegs.filter(p => p.type === 'empty');
          if (same && (smart || Math.random() < 0.6)) same.level = (same.level || 1) + 1;
          else if (free.length) { const f = smart ? free.sort((a, b) => (heat[b.id] || 0) - (heat[a.id] || 0))[0] : free[Math.floor(Math.random() * free.length)]; f.type = k; f.level = 1; }
        }
      }
      shoot(run, smart ? power + (Math.random() - 0.5) * 0.05 : 0.3 + Math.random() * 0.65); last = run.cash;
      if (run.dropsLeft <= 0 && !run.gameOver) api.stepPhysics(1 / 60);
    }
    cum[bills.length - 1] = cum[bills.length - 1] || (pw === bills.length - 1 ? run.cash : 0);
    rows.push(cum);
    bills.forEach((b, i) => { if (bills.slice(0, i + 1).every((x, j) => (cum[j] || 0) >= x)) { reach[i]++; if (i === bills.length - 1) win++; } });
  }
  const who = smart ? '會打' : '亂打';
  if (OPEN) console.log(`第${id + 1}關 ${who} 過關${Math.round(100 * win / N)}% 各波累積 四分之一/中位/四分之三 ${bills.map((_, w) => [0.25, 0.5, 0.75].map(f => Math.round(q(rows.map(r => r[w] || 0), f))).join('/')).join('  ')}\nRAW ${JSON.stringify([id, smart ? 1 : 0, rows])}`);
  else console.log(`第${id + 1}關 ${who} 過關 ${Math.round(100 * win / N)}%  付清到第 1～${bills.length} 波 ${reach.map(x => Math.round(100 * x / N)).join('/')}%  開場就已付清的波平均 ${(opened / N).toFixed(2)}  帳單 ${bills.join('/')}`);
}
process.exit(0);
