// 自帶字型有沒有缺字：畫面文字改了卻沒重建字型，這裡會列出缺的字
import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const dir = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, dir), 'utf8');
const css = read('fonts.css'), have = {};
for (const [, fam, w, file, range] of css.matchAll(/font-family: "([^"]+)"; font-weight: (\d+);.*?url\("\.\/([^?"]+).*?unicode-range: ([^;]+);/g)) {
  assert.ok(existsSync(new URL(file, dir)), `少了字型檔 ${file}`);
  const s = have[`${fam} ${w}`] ??= new Set();
  for (const r of range.split(',')) { const [a, b = a] = r.slice(2).split('-').map(x => parseInt(x, 16)); for (let c = a; c <= b; c++) s.add(c); }
}
assert.equal(Object.keys(have).length, 4, '應該有 4 種字型');
// 原廠字型就沒有的字（多半是簡體，簡中另外用 Google 的簡中字型）記在 fonts.css 旁邊，不算漏
const known = new Set([...read('fonts/not-in-font.txt')].map(c => c.codePointAt(0)));
const used = new Set(['game.js', 'title.js', 'index.html', 'style.css', 'portraits.js', 'story-art.js', 'film.js', 'feedback.js', 'feedback-core.js'].flatMap(f => [...read(f)]).filter(c => c >= '\u2e80' && c <= '\u9fff').map(c => c.codePointAt(0)));
const miss = [...used].filter(c => !known.has(c) && !have['Shippori Mincho B1 800'].has(c) && !have['Noto Serif TC 900'].has(c)).map(c => String.fromCodePoint(c));
assert.equal(miss.length, 0, `字型缺字：${miss.join('')}。請重跑 tools/build_showa_fonts.py`);
console.log(`字型檢查通過：${used.size} 個中日文字，原廠沒有的 ${[...used].filter(c => known.has(c)).length} 個`);
