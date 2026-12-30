// 機台背面的名畫：十區都有、每張三關都有東西可以亮、開場不會先下載
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const game = read('game.js'), html = read('index.html'), window = {};
new Function('window', 'document', read('back-print.js'))(window, {});
const B = window.BACK_PRINT;
const list = game.slice(game.indexOf('const BACK_PRINTS = ['), game.indexOf('const backText'));
assert.deepEqual([...list.matchAll(/zh: \['([^']+)'/g)].map(m => m[1]), B.names, '名字要跟畫的順序一樣');
assert.equal(B.names.length, 10, '要有十張');
// 假畫布：只記亮的顏色出現幾次，確認每過一關都會多亮一些
const LIT = ['#c98b4e', '#eadfbd', '#ec7a4f', '#7fa6bd', '#8ea9e6', '#7fae86', '#d63a2b', '#cb3427']; // 第四個起是單張自己的顏色
const count = (ch, lit) => { let n = 0; const c = new Proxy({}, { get: () => () => {}, set: (_, k, v) => { if ((k === 'fillStyle' || k === 'strokeStyle') && LIT.includes(v)) n++; return true; } }); B.draw({ width: 600, height: 800, getContext: () => c }, { ch }, lit); return n; };
B.names.forEach((name, ch) => { const a = [0, 1, 2, 3].map(k => count(ch, [k > 0, k > 1, k > 2])); assert.ok(a[0] < a[1] && a[1] < a[2] && a[2] < a[3], `${name} 有一關沒東西亮：${a}`); });
assert.ok(!/back-print/.test(html), '名畫不能在開場就下載');
console.log('機台背面檢查通過：十張、每關都會多亮、用到才下載');
