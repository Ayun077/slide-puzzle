/* 掃過 story-cat.js 每段動作的時間表，列出哪兩格會接在一起、要用幾毫秒接過去、中間補幾張。給 story_cat.py 補畫中間格用。 */
import { readFileSync } from 'fs';
const src = readFileSync(new URL('../story-cat.js', import.meta.url), 'utf8');
const win = {};
new Function('window', src)(win);
const { ACTS, MORE, OPENING } = win.KekkaiStoryCat.dev;
const out = {};
function add(sheet, a, b, ms) {
  const s = (out[sheet] ||= {}), k = `${a}-${b}`;
  s[k] = Math.min(s[k] || 1e9, ms);
}
for (const [name, m] of Object.entries(MORE)) {
  if (name === 'moth') continue;
  const walk = (list, fps, wrap) => list.forEach((f, i) => {
    const g = i + 1 < list.length ? list[i + 1] : wrap;
    if (g !== undefined && g !== f) add(name, f, g, 1000 / fps);
  });
  walk(m.go, m.fps[0], m.loop[0]);
  walk(m.loop, m.fps[1], m.loop[0]);
}
/* 開場的動作是函式：每 5 毫秒看一次，記下換格的時間 */
for (const name of OPENING.filter((n) => ACTS[n])) {
  const seen = {};
  for (let t = 0; t < 16; t += 0.005) {
    const s = ACTS[name](t);
    const now = { pile: ['pile', s.pile || 0], book: ['bookprop', s.book || 0], count: ['countprop', s.count || 0], cat: s.cat && [s.cat.sheet, s.cat.f], arm: s.arm };
    for (const [layer, v] of Object.entries(now)) {
      const o = seen[layer];
      if (o && v && o.v[0] === v[0] && o.v[1] === v[1]) continue;
      if (o && o.pair && o.v) add(...o.pair, Math.min(200, Math.max(60, (t - o.t) * 1000)));
      seen[layer] = v && { v, t, pair: o && o.v && o.v[0] === v[0] ? [v[0], o.v[1], v[1]] : null };
    }
  }
  for (const o of Object.values(seen)) if (o && o.pair) add(...o.pair, 160); // 最後一次換格
}
let total = 0;
for (const s of Object.values(out)) for (const k of Object.keys(s)) {
  const [a, b] = k.split('-').map(Number), ms = Math.round(s[k]);
  s[k] = [ms, Math.max(1, Math.ceil(ms / 50 - 0.05) - 1)];
  total += b > a || !s[`${b}-${a}`] ? s[k][1] : 0;
}
if (process.argv[2]) { for (const [n, s] of Object.entries(out)) console.log(n, JSON.stringify(s)); console.log(total); } else console.log(JSON.stringify(out));
