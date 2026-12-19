// 常客請求的成功率：機器人隨機力道（不瞄準，真人會再高一些），第三波才接請求，身上多四個零件
// 打賭的目標跟著前兩波領先帳單的程度走，所以那一項會真的打完前兩波；只看「付得出帳單」的局，付不出來那局本來就結束了
// 用法：node sim/patron-rate.bench.mjs <局數> <關,..> <改造 0～1> [只量哪一位]
// 珠數先撐大、自己數顆數：珠子歸零會觸發過波結算，付不出帳單就結束整局，之後發不出珠
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const N = Number(process.argv[2] || 60), ids = (process.argv[3] || '9,14,20,26').split(',').map(Number), U = Number(process.argv[4] ?? 0.5), only = process.argv[5];
const max = { wrenchUses: 2, tulipBoost: 3, nudgeCap: 3, edgeSpring: 2, starForge: 2, draftSlots: 2, extraDrops: 3, startRelic: 2, linkReach: 2, tulipOpening: 2, doubleDraft: 2, lossRefund: 3 };
const upgrades = Object.fromEntries(Object.entries(max).map(([k, v]) => [k, Math.round(v * U)]));
const api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades, seenUnlockedChapters: [...Array(10).keys()], clearedStages: [...Array(29).keys()] } });
const pick = a => a[Math.floor(Math.random() * a.length)];
const gift = (run, n) => { for (let i = 0; i < n; i++) { const t = pick(['split', 'mult', 'abacus', 'gold']); run.inventory[t] = (run.inventory[t] || 0) + 1; } };
const install = run => Object.keys(run.inventory).forEach(t => {
  while (run.inventory[t] > 0) { const e = run.pegs.filter(p => p.type === 'empty'); if (!e.length) break; pick(e).type = t; run.inventory[t] -= 1; }
});
const isFull = run => !run.pegs.some(p => p.type === 'empty');
const shoot = run => {
  api.launchFromPlunger(0.25 + Math.random() * 0.75);
  for (let t = 0; run.balls.length && t < 1800; t++) { api.stepPhysics(1 / 60); for (const q of ['particles', 'popups', 'rings', 'coins', 'pillars']) run[q].length = 0; }
  run.balls.length = 0;
};
for (const who of api.PATRON_IDS.filter(w => !only || w === only)) for (const st of ids) {
  const byCash = who === 'rival' || who === 'broker';
  let win = 0, n = 0;
  const ratio = []; // 打賭：這一波超過帳單的倍數 ÷ 上一波的倍數，調 RIVAL_PACE 用
  for (let k = 0; k < N; k++) {
    api.save.gems = 9e6;
    api.startStage(st, 'campaign');
    const run = api.run, balls = run.dropsLeft;
    if (byCash) for (run.wave = 0; run.wave < 2; run.wave++) { install(run); run.dropsLeft = 999; for (let i = 0; i < balls; i++) shoot(run); gift(run, 2); }
    else { run.wave = 2; run.cash = run.stage.bills[1]; gift(run, 4); }
    install(run); run.dropsLeft = 999;
    if (who === 'nail') { for (let i = 0; i < balls * 2; i++) shoot(run); gift(run, 1); install(run); } // 先打兩波，才有平常撞幾下的紀錄
    if (who === 'broker') { const e = run.pegs.find(p => isFull(run) && p.type !== 'pin' && p.type !== 'basic'); if (e) { e.type = 'empty'; e.level = 1; } }
    api.openPatron(who, () => {});
    api.eventDom.accept.onclick();
    const d = run.patron, c0 = run.cash;
    for (let i = 0; i < balls && (byCash || !d.done); i++) shoot(run);
    const cash = run.cash + (d.done === 'win' ? (who === 'broker' ? 1 : -1) * (d.cash || 0) : 0);
    if (byCash) ratio.push((cash / api.currentWaveBill()) / (c0 / run.stage.bills[1]));
    if (byCash && cash < api.currentWaveBill()) continue;
    n += 1; win += d.done === 'win' ? 1 : 0;
  }
  ratio.sort((a, b) => a - b);
  console.log(`${api.PATRONS[who].zh}  改造 ${U * 100}%  第${st + 1}關 ${n ? Math.round(win / n * 100) : '-'}%${byCash ? `（付得出帳單 ${n}／${N}，領先程度變化 ${[0.25, 0.5, 0.75].map(q => (ratio[Math.floor(N * q)] || 0).toFixed(2)).join('／')}）` : ''}`);
}
