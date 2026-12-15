// 零件連動：相近零件連線、同一顆珠接連撞到才算、指定搭配有額外效果、對戰不觸發
// 用法：node sim/part-link.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't' } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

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
ok(api.pegsLinked(p, q), '相近的小判砧與算盤連成一條');
p.type = 'basic';
ok(!api.pegsLinked(p, q), '大銅釘不參與連動');
p.type = 'gold';

const b = { val: 100, linkPrev: null, linkN: 0 };
api.partLink(b, p);
ok(b.val === 100 && b.linkN === 0, '第一個零件只記下來，不加值');
api.partLink(b, q);
ok(b.linkN === 1 && b.val === Math.round(100 * 1.04) + 40, `接著撞到相連的算盤：連動 x1 再加「帳房」$40（${b.val}）`);

const [f1, f2] = far;
f1.type = 'mult'; f2.type = 'gong';
const b2 = { val: 100, linkPrev: null, linkN: 0 };
api.partLink(b2, f1); api.partLink(b2, f2);
ok(b2.val === 100 && b2.linkN === 0, '離太遠的兩個零件不算連動');

p.type = 'mult'; q.type = 'gong';
const b3 = { val: 100, linkPrev: null, linkN: 0 };
for (let i = 0; i < 8; i++) api.partLink(b3, i % 2 ? q : p);
ok(b3.linkN === 5, `來回撞連動最多 5 層（${b3.linkN}）`);

ok(api.LINK_RECIPES.length === 7 && new Set(api.LINK_RECIPES.flatMap(r => [r.a, r.b])).size === 14, '七組搭配涵蓋十四種零件，各一次');
ok(api.LINK_RECIPES.every(r => api.PARTS[r.a] && api.PARTS[r.b]), '搭配裡的零件都存在');

run.vs = { fake: true };
const b4 = { val: 100, linkPrev: null, linkN: 0 };
api.partLink(b4, p); api.partLink(b4, q);
ok(b4.val === 100, '對戰不觸發連動');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
