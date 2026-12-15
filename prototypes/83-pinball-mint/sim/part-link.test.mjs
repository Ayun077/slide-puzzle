// 注連繩球路接力：相鄰不同零件自動牽繩；同一顆珠兩頭都撞到多賺 25%＋觸發後端接力，一條繩一次；對戰與本週名台不套用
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
p.type = 'gold'; p.level = 1; q.type = 'abacus'; q.level = 1;
ok(api.pegsLinked(p, q), '相近的不同零件自動綁成注連繩');
q.type = 'gold';
ok(!api.pegsLinked(p, q), '同種零件再近也不綁');
q.type = 'abacus';

const b = ball();
api.partLink(b, p);
ok(b.val === 100, '只撞到一頭不觸發接力');
const echoStr = api.triggerLinkEcho({ val: 100 }, { type: 'saisen', level: 1 });
ok(typeof echoStr === 'string' && echoStr.length > 0, `接力跳字回傳具體效果文字（${echoStr}）`);
api.partLink(b, q);
ok(b.val === Math.round(100 * api.LINK_MUL) + 14, `兩頭都撞到：x${api.LINK_MUL} 再加後端算盤接力 +14（${b.val}）`);
const vAfter = b.val;
for (let i = 0; i < 6; i++) api.partLink(b, i % 2 ? q : p);
ok(b.val === vAfter, `同一條繩每顆珠只算一次（${b.val}）`);
const r = ball();
api.partLink(r, q); api.partLink(r, p);
ok(r.val === Math.round(100 * api.LINK_MUL) + 14, `先撞哪一頭都觸發接力（${r.val}）`);

const [f1, f2] = far;
p.type = q.type = 'empty'; f1.type = 'mult'; f2.type = 'gong';
const b2 = ball();
api.partLink(b2, f1); api.partLink(b2, f2);
ok(b2.val === 100, '離太遠的零件不綁');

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
