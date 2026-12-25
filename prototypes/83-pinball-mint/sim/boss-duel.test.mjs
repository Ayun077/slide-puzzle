// 首領對打（第 4、7、9 區）：node sim/boss-duel.test.mjs（N=每組場數，ONLY=3,6,8 只跑其中幾位，RATE=1 只印勝率）
// 打過該區首領關才開放、整場打得完、輸贏記得住、贏了才送頭銜、不算師傅勝場、打法真的不一樣、越後面越難
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const load = (n = 30) => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(n).keys()], storySeen: { prologue: 1 } } });
const CHS = (process.env.ONLY || '3,6,8').split(',').map(Number), N = Number(process.env.N || 24);
// 沒儲值、隨興玩的人走到那一區會用的珠（還沒裝魂）；別用起始珠量（使用者 2026-12-25 指正）
const MINE = { 3: 'koban', 6: 'jade', 8: 'jade' };
function play(ch, i, skill, near) { // near：記每個孔有幾顆珠經過（空孔不會撞到珠，只看撞擊會變成在量「機器人有沒有放零件」）
  const x = load();
  x.save.vsBotWins = {}; x.save.unlockedMarbles = [MINE[ch]];
  x.startVersus(x.duelStage(ch), `duel-${ch}-${i}`, x.DUELS[ch].bot, [[], []], [{ [MINE[ch]]: [] }, {}]);
  const me = x.vsMakeBot(0, skill, `${i}-red`), vs = x.run.vs;
  while (vs.step < 120 * 900 && vs.phase !== 'over') { if (vs.phase === 'round') x.vsAction(0, 'next', {}); else x.vsBotThink(me); x.vsSimStep(); if (near) for (const b of x.run.balls) for (const p of x.run.pegs) if (p.type !== 'pin' && Math.hypot(b.x - p.x, b.y - p.y) < b.r + p.r + 1) (near[p.id] ??= new Set()).add(b); }
  const win = vs.modal && vs.modal.win, mine = x.run.pegs.filter(p => p.owner === 1);
  return { x, vs, win, mine, mid: mine.map(p => Math.abs(p.x - 279)), star: Math.max(0, ...mine.map(p => p.level || 1)), marks: win === undefined ? 0 : x.save.storySeen[`duel${ch}_${win === 0 ? 'win' : win === 1 ? 'lose' : 'draw'}`] };
}
const avg = a => a.reduce((n, v) => n + v, 0) / Math.max(1, a.length);
const rate = {}, mid = {}, star = {};
for (const ch of CHS) {
  for (const skill of (process.env.SKILL || 'skilled,master').split(',')) {
    const all = Array.from({ length: N }, (_, i) => play(ch, i, skill));
    rate[`${ch}${skill}`] = avg(all.map(g => (g.win === 0 ? 1 : g.win === 1 ? 0 : 0.5)));
    mid[ch] = avg(all.flatMap(g => g.mid)); star[ch] = avg(all.map(g => g.star));
    if (!process.env.RATE) {
      ok(all.every(g => g.vs.phase === 'over'), `第 ${ch + 1} 區 ${skill}：${N} 場都打得完`);
      ok(all.every(g => g.marks) && all.every(g => g.x.vsCosOwned('title', `d_${ch}`) === (g.win === 0)), '輸贏都記住，只有贏才送頭銜');
      ok(all.every(g => !Object.keys(g.x.save.vsBotWins).length), '不算進店內師傅的勝場');
    }
    console.log(`第 ${ch + 1} 區 玩家手法 ${skill}：玩家勝率 ${(rate[`${ch}${skill}`] * 100).toFixed(0)}%，首領零件離中線 ${mid[ch].toFixed(0)}，最高 ★${star[ch].toFixed(2)}`);
  }
}
if (!process.env.RATE) {
  const a = load(11), b = load(12);
  ok(!a.duelOpen(3) && b.duelOpen(3) && !b.duelOpen(6), '打過該區首領關才開放');
  ok(!load().duelOpen(0) && !load().duelOpen(9), '其他區沒有');
  for (const ch of CHS) {
    b.startVersus(b.duelStage(ch), 'sym', b.DUELS[ch].bot);
    const P = b.run.pegs;
    ok(b.run.stage === b.DUEL_STAGES[ch] && !b.STAGES.includes(b.run.stage) && !b.run.stage.boss, `第 ${ch + 1} 區用專屬盤面，不在主線裡`);
    ok(P.every(p => P.some(q => Math.abs(q.x + p.x - 556) <= 3 && q.y === p.y && (q.type === 'pin') === (p.type === 'pin'))), `第 ${ch + 1} 區盤面左右對稱（${P.filter(p => p.type !== 'pin').length} 個孔）`);
    const near = {}, all = Array.from({ length: 6 }, (_, i) => play(ch, `h${i}`, 'skilled', near)), n = p => (near[p.id] ? near[p.id].size : 0);
    const holes = all[0].x.run.pegs.filter(p => p.type !== 'pin'), dead = holes.filter(p => n(p) < 6).map(p => `${p.x},${p.y}`);
    console.log(`第 ${ch + 1} 區 6 場經過各孔的珠數：${holes.map(n).sort((x, y) => x - y).join(' ')}`);
    ok(!dead.length, `第 ${ch + 1} 區每個孔平均每場至少有一顆珠經過 ${dead}`);
  }
  ok(CHS.every(ch => ['intro', 'rule', 'win', 'lose', 'draw'].every(k => { const t = b.duelLines(ch, [k])[0].text; return t && t.length <= 34; })), '台詞都有、每句 32 字內');
  if (CHS.length === 3) {
    ok(mid[3] < mid[6] && mid[3] < mid[8], '花街大老闆的零件最靠中間');
    ok(star[6] >= star[3] && star[6] >= star[8], '沙漏吏疊得最高');
  }
}
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
