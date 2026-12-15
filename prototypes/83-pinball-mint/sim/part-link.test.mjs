// 零件搭配：只有七組會綁繩；同一顆珠兩頭都撞到才多賺 30%，一條繩一次；對戰與本週名台不套用
// 用法：node sim/part-link.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const load = n => loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(n).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const ball = () => ({ val: 100 });

const api = load(4);
api.startStage(4, 'campaign');
const run = api.run;
const socks = run.pegs.filter(p => p.type !== 'pin');
let pair = null, far = null;
for (const p of socks) for (const q of socks) {
  const d = Math.hypot(p.x - q.x, p.y - q.y);
  if (p !== q && !pair && d <= api.LINK_D) pair = [p, q];
  if (p !== q && !far && d > api.LINK_D * 1.5) far = [p, q];
}
ok(!!pair && !!far, '盤面上找得到相近與相隔遠的兩組釘孔');
const [p, q] = pair;
p.type = 'gold'; q.type = 'abacus';
ok(api.pegsLinked(p, q), '相近的小判砧與算盤綁成一條');
q.type = 'mult';
ok(!api.pegsLinked(p, q), '不是搭檔的零件，再近也不綁');
q.type = 'abacus';

const b = ball();
api.partLink(b, p);
ok(b.val === 100, '只撞到一頭不加值');
api.partLink(b, q);
ok(b.val === 130, `兩頭都撞到多賺 30%（${b.val}）`);
for (let i = 0; i < 6; i++) api.partLink(b, i % 2 ? q : p);
ok(b.val === 130, `同一條繩每顆珠只算一次（${b.val}）`);
const r = ball();
api.partLink(r, q); api.partLink(r, p);
ok(r.val === 130, '先撞哪一頭都算');

const [f1, f2] = far;
p.type = q.type = 'empty'; f1.type = 'mult'; f2.type = 'gong';
const b2 = ball();
api.partLink(b2, f1); api.partLink(b2, f2);
ok(b2.val === 100, '離太遠的搭檔不算');

ok(api.LINK_RECIPES.length === 7 && new Set(api.LINK_RECIPES.flatMap(x => [x.a, x.b])).size === 14, '七組搭配涵蓋十四種零件，各一次');
ok(api.LINK_RECIPES.every(x => api.PARTS[x.a] && api.PARTS[x.b]), '搭配裡的零件都存在');

p.type = 'gold'; q.type = 'abacus';
for (const [k, m] of [['vs', '對戰'], ['week', '本週名台']]) {
  run[k] = { fake: true };
  const x = ball();
  api.partLink(x, p); api.partLink(x, q);
  ok(x.val === 100, `${m}不套用`);
  run[k] = null;
}
const early = load(3);
early.startStage(3, 'campaign');
const e = early.run.pegs.filter(x => x.type !== 'pin');
for (const a of e) for (const c of e) if (a !== c && Math.hypot(a.x - c.x, a.y - c.y) <= early.LINK_D && !e.done) { e.done = [a, c]; }
e.done[0].type = 'gold'; e.done[1].type = 'abacus';
const y = ball();
early.partLink(y, e.done[0]); early.partLink(y, e.done[1]);
ok(y.val === 100, '還沒開放時不加值');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
