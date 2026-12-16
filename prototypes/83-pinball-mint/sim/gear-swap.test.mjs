// 2026-12-16 換新的三顆齒輪：舊等級轉換（不能被當成竄改）、一次拿兩張、注連繩加長、落敗退票
// 用法：node sim/gear-swap.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
const load = (extra = {}, G = GAME) => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()], ...extra } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

// 有簽章的舊存檔：先用遊戲自己的算法簽好，再讀一次
const sigG = GAME.replace('stageEntryFee, failRefund,', 'computeSaveSig, stageEntryFee, failRefund,');
const a = load({ upgrades: { magnetField: 1, discountDraft: 2, feeRebate: 3, extraDrops: 2 } }, sigG);
const u = a.save.upgrades;
ok(u.linkReach === 1 && u.doubleDraft === 2 && u.lossRefund === 3 && u.extraDrops === 2, '舊等級轉到新齒輪');
ok(!u.magnetField && !u.discountDraft && !u.feeRebate && 'feeRebate' in u, '舊欄位歸零但保留');
const signed = s => { const c = JSON.parse(JSON.stringify(s)); c._sig = a.computeSaveSig(c); return c; };
const old = signed({ ...a.save, gems: 4321, upgrades: { ...Object.fromEntries(Object.keys(u).filter(k => !['linkReach', 'doubleDraft', 'lossRefund'].includes(k)).map(k => [k, 0])), feeRebate: 2 } });
const b = load(old, sigG);
ok(b.save.gems === 4321 && b.save.upgrades.lossRefund === 2, `換版前簽章的存檔照常讀，金錠還在（${b.save.gems}）`);
const c = load(signed(b.save), sigG);
ok(c.save.gems === 4321 && c.save.upgrades.lossRefund === 2, '轉換後再存再讀也不會被當成竄改');

ok(a.UPGRADES.length === 12 && a.UPGRADES.reduce((n, x) => n + x.max, 0) === 28, '齒輪仍是 12 顆、共 28 級（成就用）');
ok(a.UPGRADES.every(x => a.UPG_FX[x.id]), '每顆齒輪都有顯示數字');
const full = id => { const x = a.UPGRADES.find(y => y.id === id); let n = 0; for (let i = 0; i < x.max; i++) n += a.upgradeCost(x, i); return n; };
ok(full('doubleDraft') === 1500 && full('linkReach') === 1500 && full('lossRefund') === 2800, '改滿價格 1,500／1,500／2,800');

// 拔釘巧手：每波拔 1／2 根細釘，不吃拔釘次數；名台照舊多拔 1 次；舊的 3 級收成 2 級
{
  ok(full('wrenchUses') === 3000, `拔釘巧手兩級 1,000＋2,000（實際 ${full('wrenchUses')}）`);
  const w = [0, 1, 2].map(lv => { const x = load({ upgrades: { wrenchUses: lv } }); let min = 9; for (let i = 0; i < 30; i++) { x.startStage(10, 'campaign'); min = Math.min(min, x.run.wrenchLeft); } return [x.run.pinPulls, min]; }); // 隨機祭典會多送拔釘，取最小值
  ok(w[0][0] === 0 && w[1][0] === 1 && w[2][0] === 2 && w[0][1] === w[2][1], `細釘額度 ${w.map(q => q[0])}，拔釘次數不變 ${w.map(q => q[1])}`);
  ok(load({ upgrades: { wrenchUses: 3 } }).save.upgrades.wrenchUses === 2, '舊的 3 級讀檔後是 2 級');
  const x = load({ upgrades: { wrenchUses: 2 } }); x.startStage(10, 'weekly');
  ok(x.run.pinPulls === 0, '名台沒有拔細釘');
}

// 注連繩加長：主線連動開放後的每一關都要真的多出牽繩位
const pairs = api => { const P = api.run.pegs.filter(p => p.type !== 'pin'), d = api.linkDist(); let n = 0; P.forEach((p, i) => P.forEach((q, j) => { if (i < j && Math.hypot(p.x - q.x, p.y - q.y) <= d) n++; })); return n; };
const count = lv => { const x = load({ upgrades: { linkReach: lv } }); return Array.from({ length: 26 }, (_, i) => { x.save.gems = 9e6; x.startStage(i + 4, 'campaign'); return pairs(x); }); };
const [l0, l1, l2] = [0, 1, 2].map(count);
ok(l0.every((n, i) => l1[i] >= n + 3 && l2[i] >= n + 6), `每關至少多 3／6 處（實際 ${Math.min(...l1.map((n, i) => n - l0[i]))}～${Math.max(...l1.map((n, i) => n - l0[i]))}、${Math.min(...l2.map((n, i) => n - l0[i]))}～${Math.max(...l2.map((n, i) => n - l0[i]))}）`);

// 一次拿兩張
const seq = lv => { const x = load({ upgrades: { doubleDraft: lv } }); x.startStage(10, 'campaign'); return [1, 2, 3].map(() => { x.openWaveDraft(); return x.run.draftPicks; }).join(); };
ok(seq(0) === '1,1,1' && seq(1) === '2,1,1' && seq(2) === '2,2,1', `補給張數 ${seq(0)}／${seq(1)}／${seq(2)}`);

// 落敗退票
const r = lv => { const x = load({ upgrades: { lossRefund: lv } }); return [x.failRefund(1000, 0, 5), x.failRefund(1000, 4, 5), x.failRefund(1000, 0, 5, true)].join(); };
ok(r(0) === '250,530,500' && r(1) === '600,600,600' && r(3) === '800,800,800', `退票 ${r(0)} → ${r(3)}`);
const f = load({ upgrades: { lossRefund: 3 } });
ok(f.stageEntryFee(f.STAGES[29]) === 1500, '門票是原價');
f.startStage(29, 'campaign'); const g0 = f.save.gems; f.run.wave = 3; f.finishRun(false);
ok(f.save.gems === g0 + 1200 && f.run.lastReward + f.run.adBonus === 1500, '看廣告最多退到原價，不會倒賺');
// 拍中大當：剛拍過進正中央才加倍率，過了時限不算；對戰、名台不套用
const center = (lv, nudgeT, mode = 'campaign') => {
  const x = load({ upgrades: { nudgeCap: lv } }); x.startStage(10, mode);
  const run = x.run; run.lesson = null; run.mutator = null; run.tulipOpen = 0; run.relicLevels = {}; run.dropsLeft = 5; x.launchFromPlunger(0.6);
  const ball = run.balls[0]; run.balls.length = 1;
  Object.assign(ball, { inPlay: true, x: 278, y: 900, vx: 0, vy: 60, val: 100, nudgeT });
  const c0 = run.cash; x.stepPhysics(1 / 60); return run.cash - c0;
};
const gain = [0, 1, 2, 3].map(lv => center(lv, 1) - center(lv, 0));
ok(gain[0] === 0 && gain[1] > 0 && gain[2] > gain[1] && gain[3] > gain[2], `拍中大當：幣值 100 多賺 ${gain}`);
const nd = load({ upgrades: { nudgeCap: 3 } }); nd.startStage(10, 'campaign');
ok(nd.run.nudgesLeft === 5, '每波拍台次數保留（2＋3）');

// 雙倍金札
const gold = (lv, mode = 'campaign') => { const x = load({ upgrades: { draftSlots: lv } }); x.startStage(10, mode); return Array.from({ length: 200 }, () => x.buildDraftPicks()); };
const gc = [0, 1, 2].map(lv => gold(lv));
ok(gc[0].every(p => p.length === 3 && !p.some(q => q.gold)), '沒改造：3 張、沒有金札');
ok([1, 2].every(lv => gc[lv].every(p => p.length === 4 && p.filter(q => q.gold).length === lv)), '1／2 級：4 張裡固定有 1／2 張金札');
ok(gc[2].flat().every(q => q.kind !== 'part' || q.key === 'plank' ? !(q.key === 'plank' && q.gold) : q.amt === (q.gold ? 6 : 3)), '金札零件 3 個變 6 個，導板不會變金');
const ap = load({ upgrades: { draftSlots: 2 } }); ap.startStage(10, 'campaign');
const d0 = ap.run.dropsLeft; ap.applyDraftPick({ kind: 'passive_balls', gold: true });
ok(ap.run.dropsLeft === d0 + 4, '金札備用彈珠 +4');
ap.applyDraftPick({ kind: 'relic', relic: { id: 'maneki' }, gold: true });
ok(ap.relicLv('maneki') >= 2, '金札御守直接 2 級');
const wk = load({ upgrades: { draftSlots: 2, nudgeCap: 3 } }); wk.startStage(0, 'weekly');
ok(wk.run && wk.run.week && Array.from({ length: 100 }, () => wk.buildDraftPicks()).every(p => !p.some(q => q.gold)), '名台沒有金札');
// 拔掉細釘的位置能裝零件：疊星、拆回、過波收回都要一個不差
{
  const g = readFileSync(new URL('../game.js', import.meta.url), 'utf8')
    .replace("canvas.addEventListener('pointerdown', e => {", "canvas.addEventListener('pointerdown', save.__tap = e => {")
    .replace('    const pos = toPos(e);\n    if (run.vs) {', '    const pos = e;\n    if (run.vs) {').replace('    const pos = toPos(e);\r\n    if (run.vs) {', '    const pos = e;\r\n    if (run.vs) {')
    .replace("!run || run.gameOver || !draftModal.classList.contains('hidden')", '!run || run.gameOver');
  const x = loadShowaHeadless(g, readFileSync(new URL('../index.html', import.meta.url), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(30).keys()], storySeen: { prologue: 1 }, upgrades: { wrenchUses: 2 } } });
  x.startStage(28, 'campaign');
  const r = x.run, tap = p => x.save.__tap({ x: p.x, y: p.y });
  Object.keys(r.inventory).forEach(k => { r.inventory[k] = 0; }); r.inventory.fan = 3; r.selectedPeg = 'fan';
  const pin = r.pegs.find(p => p.type === 'pin' && !r.pegs.some(q => q !== p && Math.hypot(p.x - q.x, p.y - q.y) < 45));
  tap(pin); ok(pin.type === 'pin' && r.inventory.fan === 3, '沒拔掉的細釘不能裝');
  r.wrenchMode = true; tap(pin); ok(pin.pulled && r.pinPulls === 1, '拔掉一根細釘');
  tap(pin); ok(pin.type === 'fan' && !pin.pulled && r.inventory.fan === 2, '拔掉的位置裝得上');
  tap(pin); ok(pin.level === 2 && r.inventory.fan === 1, '可以疊星');
  r.wrenchMode = true; tap(pin); ok(pin.type === 'pin' && pin.pulled && r.inventory.fan === 3, '拆回後仍是空位，零件全退');
  tap(pin); tap(pin);
  r.cash = 1e12; r.balls = []; r.dropsLeft = 0; x.checkWaveAdvance();
  ok(r.wave === 1 && pin.type === 'pin' && !pin.pulled && pin.r === 5.5 && r.inventory.fan >= 3, `過波後零件收回、細釘長回來（波 ${r.wave}、扇 ${r.inventory.fan}）`);
}

console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
