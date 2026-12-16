// 新手第一關難度：全新存檔、零件亂裝、力道亂打、補給亂選；另測「照進度走到某關」的亂打玩家
// 用法：node sim/first-stage.bench.mjs [局數] [關卡編號,..] [另一份 game.js]
// AIM=1：力道固定在該局試出的好位置附近（較會打的人）
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let G = readFileSync(process.argv[4] || new URL('game.js', R), 'utf8');
const HTML = readFileSync(new URL('index.html', R), 'utf8');
G = G.replace('  function openWaveDraft() {', '  function openWaveDraft() { if (globalThis.__SHOWA_HEADLESS.api.DRAFT) { globalThis.__SHOWA_HEADLESS.api.DRAFT(buildDraftPicks(), run, grantRelic, currentWaveBill); return; }');
G = G.replace("(run.eventsSeen || 0) < (run.mode === 'endless' ? 3 + Math.floor(run.wave / 4) : 3) && Math.random() < 0.70", 'false');
const N = Number(process.argv[2] || 40), ids = (process.argv[3] || '0').split(',').map(Number);
for (const id of ids) {
  const api = loadShowaHeadless(G, HTML, { save: { tutorialDone: id > 0, playerName: 't', gems: 9e6, clearedStages: [...Array(id).keys()], storySeen: { prologue: 1 } } });
  api.DRAFT = (picks, run, grant, bill) => {
    const p = picks[Math.floor(Math.random() * picks.length)];
    if (p.kind === 'part') run.inventory[p.key] += p.amt;
    else if (p.kind === 'relic') grant(p.relic.id);
    else if (p.kind === 'passive_pins') run.basicBonus += 4;
    else if (p.kind === 'passive_balls') run.dropsLeft += 2;
    else if (p.kind === 'wild_golden_rain') run.cash += Math.round(bill() * 0.22);
    else run.inventory.gold += 2;
  };
  const bills = api.STAGES[id].bills, rows = bills.map(() => []);
  let win = 0;
  for (let n = 0; n < N; n++) {
    api.startStage(id, 'campaign', id === 0);
    const run = api.run; run.coachStep = 0; run.lesson = null;
    run.stage = { ...run.stage, bills: bills.map(() => 1) };
    let pw = -1, last = 0, g = 0; const c = 0.45 + Math.random() * 0.4;
    while (!run.gameOver && g++ < 200) {
      if (pw !== run.wave) {
        if (pw >= 0) rows[pw].push(last / bills[pw]);
        pw = run.wave;
        for (const k of Object.keys(run.inventory)) while (run.inventory[k] > 0) {
          run.inventory[k]--; if (k === 'plank') continue;
          const same = run.pegs.find(p => p.type === k && (p.level || 1) < 3);
          const free = run.pegs.filter(p => p.type === 'empty');
          if (same && Math.random() < 0.6) same.level++; else if (free.length) { const f = free[Math.floor(Math.random() * free.length)]; f.type = k; f.level = 1; }
        }
      }
      api.launchFromPlunger(process.env.AIM ? c + (Math.random() - 0.5) * 0.06 : 0.3 + Math.random() * 0.65);
      for (let t = 0; run.balls.length && t < 1800; t++) { api.stepPhysics(1 / 60); for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0; }
      run.balls.length = 0; last = run.cash;
      if (run.dropsLeft <= 0 && !run.gameOver) api.stepPhysics(1 / 60);
    }
    rows[bills.length - 1].push(run.cash / bills.at(-1));
    if (rows.every((r, i) => r.at(-1) >= 1)) win++;
  }
  const q = (a, f) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * f)] || 0;
  console.log(`第${id + 1}關 過關 ${Math.round(100 * win / N)}%  各波 中位(後1/4,前1/10) ${rows.map(r => `${q(r, .5).toFixed(2)}(${q(r, .25).toFixed(2)},${q(r, .9).toFixed(2)})`).join('  ')}`);
}
process.exit(0);
