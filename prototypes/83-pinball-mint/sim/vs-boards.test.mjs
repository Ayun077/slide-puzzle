// 對戰盤面：node sim/vs-boards.test.mjs（N=每張場數）
// 再戰會換台、「照這樣再戰」與終章不換、任兩張不會太像、第 22／23 關的對戰排法左右對稱、每個孔都打得到、兩邊公平
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const load = (cleared = 30) => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(cleared).keys()], storySeen: { prologue: 1 } } });
const a = load();
const again = (api, data) => { api.run.vs.phase = 'over'; const was = api.run.stage.id; api.vsAction(0, 'rematch', data || {}); return [was, api.run.stage.id, api.run.vs.phase]; };
a.startVersus(3, 'x', 'novice');
const seen = new Set(); let same = 0;
for (let i = 0; i < 60; i++) { const [w, n, ph] = again(a); seen.add(n); if (w === n || ph !== 'marble' || a.STAGES[n].boss) same += 1; }
ok(!same && seen.size > 10, `再戰 60 次每次都換台（抽到 ${seen.size} 張）`);
ok(a.run.vs.bot && a.run.vs.bot.level === 'novice', '再戰後師傅還是同一位');
a.startVersus(7, 'x', 'novice'); { const [w, n] = again(a, { same: 1 }); ok(w === n, '覆盤「照這樣再戰」留在同一台'); }
a.startVersus(a.CHAIRS_ID, 'x', 'president'); { const [w, n] = again(a); ok(w === n, '終章再戰還是爺爺那一台'); }
{ const b = load(2); b.startVersus(1, 'x', 'novice'); const [, n] = again(b); ok(b.STAGES[n] && b.run.vs.phase === 'marble', '只解鎖第一區也能再戰，不會卡住'); }
const P = {};
for (const s of a.STAGES.filter(x => !x.boss && x.id)) { a.startVersus(s.id, 'x', 'novice'); P[s.id] = a.run.pegs.map(p => ({ x: p.x, y: p.y, hole: p.type !== 'pin' })); }
const ids = Object.keys(P), worst = [0];
for (const i of ids) for (const j of ids) if (+i < +j) { const f = P[i].filter(p => P[j].some(q => Math.hypot(p.x - q.x, p.y - q.y) < 12)).length / Math.max(P[i].length, P[j].length); if (f > worst[0]) worst.splice(0, 3, f, i, j); }
ok(worst[0] < 0.8, `任兩張最多像 ${(worst[0] * 100).toFixed(0)}%（第 ${+worst[1] + 1}、${+worst[2] + 1} 關）`);
const N = Number(process.env.N || 40);
for (const id of [21, 22]) {
  ok(P[id].filter(p => p.hole).every(p => P[id].some(q => q.hole && Math.abs(q.x + p.x - 556) <= 3 && q.y === p.y)), `第 ${id + 1} 關零件孔左右對稱`);
  let red = 0, over = 0, steps = 0; const hit = {};
  for (let i = 0; i < N; i++) {
    const x = load(); x.startVersus(id, `bd-${i}`, 'skilled');
    const me = x.vsMakeBot(0, 'skilled', `${i}-r`), vs = x.run.vs;
    while (vs.step < 120 * 900 && vs.phase !== 'over') { if (vs.phase === 'round') x.vsAction(0, 'next', {}); else x.vsBotThink(me); x.vsSimStep(); }
    over += vs.phase === 'over' ? 1 : 0; red += vs.modal.win === 0 ? 1 : 0; steps += vs.step;
    x.run.vsReview.heat.forEach(h => Object.keys(h || {}).forEach(k => { hit[k] = (hit[k] || 0) + 1; }));
  }
  const dead = P[id].map((p, k) => [p, k]).filter(([p, k]) => p.hole && !hit[k]).map(([p]) => `${p.x},${p.y}`);
  ok(over === N, `第 ${id + 1} 關每場打得完（平均 ${(steps / N / 120).toFixed(0)} 秒）`);
  ok(!dead.length, `第 ${id + 1} 關每個孔都打得到 ${dead}`);
  ok(red / N > 0.25 && red / N < 0.75, `第 ${id + 1} 關紅方勝率 ${(red / N * 100).toFixed(0)}%`);
}
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
