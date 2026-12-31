// 客人上門：node sim/guest.test.mjs（N=每種進度打幾場，RATE=1 只看勝率）
// 什麼時候來、保底、一天三次、只打一回合、贏了只發一次、強度跟著進度
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8').replace('globalThis.__SHOWA_HEADLESS.api = {', 'globalThis.__SHOWA_HEADLESS.api = { finishRun, newestStageFee,'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const load = (n, more = {}) => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 5000, clearedStages: [...Array(n).keys()], storySeen: { prologue: 1 }, ...more } });
// 代打玩家照進度帶養成（使用者 2026-12-25、26 指正：不要裸裝）：第 6 關陰陽珠、第 16 關小判珠、全破夜櫻珠＋2 魂，手法從熟手漸進到名人
const ORDER = ['brass', 'glass', 'iron', 'taichi', 'koban', 'amber', 'jade', 'sakura'];
const gear = n => {
  const mar = n < 12 ? 'taichi' : n < 21 ? 'koban' : n < 30 ? 'jade' : 'sakura', own = ORDER.slice(0, ORDER.indexOf(mar) + 1), all = v => Object.fromEntries(own.map(k => [k, v]));
  return { mar, save: n < 30 ? { unlockedMarbles: own } : { unlockedMarbles: own, marbleUses: all(99), marbleLv: all(99), marbleSouls: { sakura: ['jade', 'koban'] } } };
};
const tester = (x, n) => {
  const { skilled: S, master: M } = x.VS_BOT_LEVELS, k = Math.max(0, Math.min(1, (n - 6) / 24)), mix = (p, q) => (Array.isArray(p) ? p.map((v, i) => mix(v, q[i])) : typeof p === 'number' ? p + (q - p) * k : p);
  x.VS_BOT_LEVELS.tester = Object.fromEntries(Object.keys(S).map(key => [key, mix(S[key], M[key])]));
};
let rs = 1; // 亂數固定：同一份程式每次結果都一樣，不會時過時不過
const seedRandom = v => { rs = v; Math.random = () => { rs = (rs + 0x6D2B79F5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
seedRandom(20261226);
Date.now = () => 1798300800000; // 對戰種子（vsNewSeed）混了現在時間，時鐘也要固定，不然亂數固定了還是會飄
const IDS = ['noodle', 'kid', 'rival', 'guard', 'nail', 'broker'];
const fight = (n, id, seed, stage = 7, x = load(n, gear(n).save)) => {
  tester(x, n);
  x.startGuest(id, stage);
  const me = x.vsMakeBot(0, 'tester', `${seed}-r`), vs = x.run.vs, gems = x.save.gems;
  while (vs.step < 108000 && vs.phase !== 'over') { if (vs.phase === 'round') throw Error('多打了一回合'); if (vs.phase === 'marble' && !vs.marLock[0]) x.vsAction(0, 'marble', { id: gear(n).mar }); x.vsBotThink(me); x.vsSimStep(); }
  return { x, vs, gain: x.save.gems - gems };
};
if (!process.env.RATE) {
  const a = load(12), st = id => a.STAGES[id], roll = (id, re = true, mode = 'campaign') => a.guestRoll({ mode, stage: st(id) }, re);
  let come = 0, gap = 0, far = 0;
  const seen = {};
  for (let i = 0; i < 4000; i++) { const g = roll(3); if (g) { come += 1; seen[g] = 1; a.guestSt().miss = 0; a.guestSt().prev = g; far = Math.max(far, gap); gap = 0; } else gap += 1; }
  ok(come / 4000 > 0.27 && come / 4000 < 0.38, `重打過關約 ${(come / 40).toFixed(0)}% 會來（單次 25%＋保底）`);
  ok(far === 4, `最多連續 ${far} 次沒來`);
  ok(IDS.every(id => seen[id]), '六位都會來');
  const none = f => { for (let i = 0; i < 60; i++) if (f()) return false; return true; };
  ok(none(() => roll(3, false)), '首通不會來');
  ok(none(() => roll(5)) && none(() => roll(0)), '首領關、第壹關不會來');
  ok(none(() => roll(3, true, 'daily')), '每日、名台、無盡不會來');
  { const b = load(5); ok(none(() => b.guestRoll({ mode: 'campaign', stage: b.STAGES[3] }, true)), '打過第 6 關才會來'); }
  a.guestSt().n = 3; ok(none(() => roll(3)), '今天領滿 3 次就不再來');
  a.save.guest.d = '2000-01-01'; ok(a.guestSt().n === 0, '隔天重新算');
  { const b = load(12); b.save.guest = { miss: 0, d: b.guestSt().d, n: 0, prev: '' }; let met = 0;
    for (let i = 0; i < 40; i++) { b.startStage(3, 'campaign'); b.run.cash = 1e9; const m0 = b.save.guest.miss; b.finishRun(true); met += b.save.guest.miss !== m0 ? 1 : 0; if (b.save.guest.miss === 4) b.save.guest.miss = 0; }
    ok(met > 20, '真的走過結算會抽'); const m = b.save.guest.miss; b.startStage(3, 'campaign'); b.finishRun(false); ok(b.save.guest.miss === m, '輸了不抽'); }
  for (const n of [6, 12, 21, 30]) { const b = load(n); ok(Math.abs(b.guestPrize() * 3 - Math.min(500, b.newestStageFee())) <= 15 || b.guestPrize() === 30, `過 ${n} 關：賞金 ${b.guestPrize()}，三次約等於門票 ${b.newestStageFee()}（500 封頂）`); }
  let w = 0, l = 0;
  for (let i = 0; i < 12; i++) {
    const { x, vs, gain } = fight(12, IDS[i % 6], `p${i}`), won = vs.modal.win === 0, wins = JSON.stringify(x.save.vsBotWins || {});
    if (vs.round !== 1 || vs.phase !== 'over' || vs.modal.act !== 'home') ok(false, `${IDS[i % 6]} 不是一回合結束`);
    if (gain !== (won ? vs.guest.prize : 0) || x.save.guest.n !== (won ? 1 : 0)) ok(false, `賞金不對 ${gain}`);
    if (wins !== '{}') ok(false, '算進店內師傅勝場');
    const g0 = x.save.gems; x.versusRoundEnd && x.versusRoundEnd(); if (x.save.gems !== g0) ok(false, '重複發賞金');
    won ? w += 1 : l += 1;
  }
  { const { vs } = fight(30, 'kid', 'same'); ok(vs.mar[0] === 'sakura' && vs.mar[1] === 'sakura' && JSON.stringify(vs.souls[0]) === JSON.stringify(vs.souls[1]) && vs.souls[1].sakura.length === 2, '客人跟玩家用同一顆珠、同樣的魂'); }
  ok(w && l, `一回合打完、贏才發一次賞金（贏 ${w}、輸 ${l}）`);
  { const { x } = fight(12, 'nail', 'after'); x.startVersus(7, 'z', 'skilled'); ok(!x.run.vs.guest && x.run.vs.rounds === 3 && x.run.vs.inv[1].gold === 1, '之後的一般對戰還是三回合、開局零件沒變'); }
}
const N = +(process.env.N || 48);
for (const n of (process.env.AT || '6,16,30').split(',').map(Number)) {
  const x = load(n, gear(n).save); // 同一份載入連打，快很多
  let w = 0; for (let i = 0; i < N; i++) { seedRandom(7000 + i * 31); w += fight(n, IDS[i % 6], `w${i}`, [4, 7, 10, 13][(i / 6 | 0) % 4], x).vs.modal.win === 0 ? 1 : 0; }
  console.log(`過 ${n} 關時，照進度養成的玩家勝率 ${(100 * w / N).toFixed(0)}%（${N} 場）`);
  ok(w / N >= 0.2 && w / N <= 0.6, '客人常贏，但打得贏');
}
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
