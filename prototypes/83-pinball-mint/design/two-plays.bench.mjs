// 試玩題目的難度：node two-plays.bench.mjs <打包資料夾> <題目> ；亂打＝力道亂選不挪零件，會打＝挪好零件、瞄準同一個落點
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { loadShowaHeadless } from '../sim/headless.mjs';
const [dir, id] = process.argv.slice(2), P = pathToFileURL(dir + '/');
const api = loadShowaHeadless(readFileSync(new URL('game.js', P), 'utf8'), readFileSync(new URL('game.html', P), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
const D = api.DUO[id], FX = ['particles', 'popups', 'rings', 'coins', 'pillars'], rnd = () => Math.random(), bill = D.bill;
const tick = () => { api.stepPhysics(1 / 60); for (const q of FX) api.run[q].length = 0; };
const pct = a => { a.sort((x, y) => x - y); return [0.1, 0.25, 0.5, 0.75, 0.9].map(q => Math.round(a[Math.floor(a.length * q)])).join(' '); };
const rate = a => `${Math.round(a.filter(x => x >= bill).length / a.length * 100)}%`;
const aim = p => Math.max(0.22, Math.min(1, p + (rnd() + rnd() - 1) * 0.06)); // 人手瞄不到完全一樣
D.bill = 1e7; // 量的時候不要一過帳單就停
function game(powerOf, moves = [], shots = 5) {
  api.duoStart(id); const run = api.run, H = run.pegs.filter(p => p.type !== 'pin');
  moves.forEach(([a, b]) => { H[b].type = H[a].type; H[b].level = H[a].level; H[a].type = 'empty'; H[a].level = 1; });
  for (let i = 0; i < shots; i++) { run.dropsLeft = 5 - i; api.launchFromPlunger(powerOf()); let t = 0; while (run.balls.length && t < 25) { tick(); t += 1 / 60; } run.balls.length = 0; }
  return run.cash;
}
const many = (n, f) => Array.from({ length: n }, f), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
if (!D.secs) {
  const wild = many(60, () => game(() => 0.22 + rnd() * 0.78));
  console.log(id, '亂打', rate(wild), pct(wild));
  const pw = [0.3, 0.42, 0.55, 0.68, 0.8, 0.92, 1].map(p => [p, mean(many(8, () => game(() => aim(p))))]).sort((a, b) => b[1] - a[1]);
  const still = many(40, () => game(() => aim(pw[0][0])));
  console.log('只瞄準', pw[0][0], rate(still), pct(still));
  api.duoStart(id); const H = api.run.pegs.filter(p => p.type !== 'pin'), full = D.parts.map(x => x[0]), free = H.map((p, i) => i).filter(i => H[i].type === 'empty');
  const tries = many(26, () => { const f = [...full].sort(() => rnd() - 0.5), e = [...free].sort(() => rnd() - 0.5), p = [0.3, 0.42, 0.55, 0.68, 0.8, 0.92][Math.floor(rnd() * 6)], mv = [[f[0], e[0]], [f[1], e[1]]]; return { mv, p, v: mean(many(4, () => game(() => aim(p), mv))) }; }).sort((a, b) => b.v - a.v).slice(0, 4);
  tries.forEach(t => { t.v = mean(many(8, () => game(() => aim(t.p), t.mv))); }); tries.sort((a, b) => b.v - a.v);
  const good = many(40, () => game(() => aim(tries[0].p), tries[0].mv));
  console.log('挪好再打', JSON.stringify(tries[0].mv), tries[0].p, rate(good), pct(good));
} else {
  // 60 秒：gap＝多久射一顆
  const ride = (gap, powerOf, smart) => {
    api.duoStart(id); const run = api.run, S = run.pegs.filter(p => p.type === 'empty').sort((a, b) => (smart ? Math.abs(a.x - 278) - Math.abs(b.x - 278) : rnd() - 0.5));
    let k = 0; Object.keys(run.inventory).forEach(t => { for (let i = 0; i < run.inventory[t]; i++) if (S[k]) { S[k].type = t; S[k++].level = 1; } });
    let next = 0; run.duo.left = 60;
    for (let t = 0; t < 60; t += 1 / 60) { run.duo.gap += 1 / 60; if (t >= next) { api.launchFromPlunger(powerOf()); next = t + gap * (0.8 + rnd() * 0.4); } tick(); }
    return run.cash;
  };
  const any = () => 0.22 + rnd() * 0.78, one = p => () => aim(p);
  const S = process.argv[4]; // 分兩組同時跑
  for (const [n, g, p, s] of S === 'a' ? [['普通 1 秒一顆', 1, any, 1], ['狂點、零件亂放', 0.3, any, 0]] : [['狂點、零件放中間', 0.3, any, 1], ['狂點、瞄 0.4、放中間', 0.3, one(0.4), 1], ['狂點、瞄 0.8、放中間', 0.3, one(0.8), 1]]) { const a = many(9, () => ride(g, p, s)); console.log(n, rate(a), pct(a)); }
}
