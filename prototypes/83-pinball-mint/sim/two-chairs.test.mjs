// 終章「兩張椅子」：node sim/two-chairs.test.mjs（N=場數）
// 盤面左右對稱、整場打得完、輸贏都記得住並送頭銜、不混進師傅勝場與主線關卡、勝率不一面倒
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const load = () => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(30).keys()], storySeen: { prologue: 1 } } });
const a = load(), ID = a.CHAIRS_ID;
ok(!a.STAGES.some(s => s.id === ID) && a.STAGES.length === 30, '不在主線 30 關裡');
a.startVersus(ID, 'sym', 'president');
const P = a.run.pegs;
ok(P.filter(p => p.bent).length === 1 && P.every(p => P.some(q => Math.abs(q.x + p.x - 556) <= 3 && q.y === p.y && q.type === p.type)), '盤面左右對稱、歪釘子一根在正中央');
ok(!a.vsCosOwned('title', 'keeper'), '還沒打之前沒有頭銜');
const N = Number(process.env.N || 40), rate = {};
let keeper = 0, marks = 0, over = 0, wins = 0, bent = 0;
for (const red of ['skilled', 'master']) {
  let w = 0;
  for (let i = 0; i < N; i++) {
    const x = load();
    x.startVersus(ID, `chairs-${i}`, 'president');
    const me = x.vsMakeBot(0, red, `${i}-red`), vs = x.run.vs;
    while (vs.step < 120 * 900 && vs.phase !== 'over') { if (vs.phase === 'round') x.vsAction(0, 'next', {}); else x.vsBotThink(me); x.vsSimStep(); }
    over += vs.phase === 'over' ? 1 : 0;
    const k = vs.modal.win === 0 ? 'win' : vs.modal.win === 1 ? 'lose' : 'draw';
    w += k === 'win' ? 1 : 0;
    keeper += x.vsCosOwned('title', 'keeper') ? 1 : 0;
    marks += x.save.storySeen.chairs && x.save.storySeen[`chairs_${k}`] ? 1 : 0;
    wins += Object.keys(x.save.vsBotWins || {}).length;
    bent += x.run.vsReview.heat.reduce((n, h) => { const id = x.run.pegs.find(p => p.bent).id; return n + (h && h[id] ? 1 : 0); }, 0);
  }
  rate[red] = w / N;
}
ok(over === 2 * N, `每場都打得完（${over}／${2 * N}）`);
ok(keeper === 2 * N && marks === 2 * N, '輸贏都記下結局、都送頭銜');
ok(wins === 0, '不算進店內師傅的勝場');
ok(bent > N, `歪釘子真的撞得到（${bent} 回合）`);
console.log(`玩家勝率：熟手手法 ${(rate.skilled * 100).toFixed(0)}%、名人手法 ${(rate.master * 100).toFixed(0)}%`);
ok(rate.skilled > 0.2 && rate.master > 0.3 && rate.master < 0.75, '勝率不一面倒');
const n = k => a.chairsLines(k);
ok(['intro', 'win', 'lose', 'draw'].every(k => n(k).length && n(k).every(l => l.text && !l.text.includes('|'))), '每段劇情都有字');
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
