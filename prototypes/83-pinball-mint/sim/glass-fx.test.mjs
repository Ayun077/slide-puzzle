// 玻璃珠撞擊效果：每種花色都有，畫得出來，不碰遊戲的亂數和數值
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), src = read('glass-fx.js'), game = read('game.js');
const win = {}, sounds = []; new Function('window', src)(win);
const A = win.SHOWA_HIT, names = [...game.match(/const GLASS_NAMES = \{[\s\S]*?\n  \};/)[0].matchAll(/^    (\w+): \[\[/gm)].map(m => m[1]);
let bad = 0, deep = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
ok(names.length === 19 && names.every(n => A.KINDS.includes(n)), '19 種花色都有自己的聲音');
A.setup({ W: 600, H: 760, play: (k, s, v, r) => sounds.push([k, s, v, r]) });
ok(!A.use({ key: 'nope', v: 0, pal: [] }) && !A.use(null), '沒有效果的花色照原本的聲音');
const c = new Proxy({}, { get: (t, k) => k in t ? t[k] : (...a) => { if (k === 'save') deep += 1; if (k === 'restore') deep -= 1; if (a.some(x => typeof x === 'number' && !Number.isFinite(x))) throw new Error(`${String(k)} 收到壞數字`); }, set: (t, k, v) => { t[k] = v; return true; } });
const pal = ['#111111', '#222222', '#333333', '#444444'], t0 = performance.now(); let err = '';
const real = performance.now.bind(performance); let now = t0; performance.now = () => now;
for (const key of names) for (const v of [0, 1, 2]) {
  try {
    if (!A.use({ key, v, pal })) throw new Error('沒開');
    const b = Object.freeze({ x: 300, y: 200, r: 8 }), p = Object.freeze({ x: 306, y: 210, r: 7, type: 'pin' }), n = sounds.length;
    now += 200; A.hit(b, p); A.hit(b, p); A.land(300, true); if (sounds.length - n < 2) throw new Error('沒聲音');
    for (let i = 0; i < 60; i++) { now += 40; A.draw(c); } if (A.count()) throw new Error('畫面上清不掉');
  } catch (e) { err += ` ${key}${v}:${e.message}`; }
}
performance.now = real;
ok(!err, '每種三色都撞得到、畫得完、會自己收掉' + err);
ok(deep === 0, '畫完有把畫筆還原');
ok(sounds.every(([, s, v, r]) => s && s.modes && s.hits && v > 0 && v <= 1 && Number.isFinite(r)), '聲音的資料都完整');
for (let i = 0; i < 200; i++) A.hit({ x: 1, y: 1 }, { x: 5, y: 5, r: 5 }); ok(A.count() <= 90, '珠子再多，畫面上也有上限');
ok(!/simRand/.test(src) && !/\b(addRunCash|\.val\b)/.test(src), '不碰遊戲的亂數和數值');
ok(/if \(run && !run\.vs && glassHit\(\)\) return/.test(game) && /const id = run && !run\.vs && \(run\.glassLend/.test(game), '對戰不受影響');
{ // 新玩家第 4 關借一顆
  const f = game.slice(game.indexOf('function glassLendTick'), game.indexOf('function partIntroTick'));
  ok(/run\.mode !== 'campaign' \|\| tourSeen\('glasslend'\)/.test(f) && /run\.stage\.id !== 3 \|\| run\.wave !== 0 \|\| run\.lent \|\| .*includes\(3\)/.test(f), '借玻璃珠只在主線第 4 關第一次打');
  ok(!/addRunCash|save\.gems|save\.glass\s*=|\.own\.push/.test(f), '借玻璃珠不動錢、不算買過');
}
process.exit(bad ? 1 : 0);
