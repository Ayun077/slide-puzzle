// 關卡畫面跟地區換色：十區都有顏色、字看得清楚、相鄰兩區不同，只有主線過關才換
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), GAME = read('game.js');
const T = eval(GAME.match(/const REGION_TONE = (\[[\s\S]*?\]\]);/)[1]);
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const k = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
assert.equal(T.length, 10, '十區都要有顏色');
T.forEach(([m, a], i) => {
  for (const paper of ['#eae3d0', '#f7ebd2', '#ecd9ac']) assert.ok(k(m, paper) >= 4.5, `第 ${i + 1} 區主色配 ${paper} 看不清楚`);
  assert.ok(k(a, '#29211f') >= 4.5, `第 ${i + 1} 區按鈕上的字看不清楚`);
  if (i) assert.ok(m !== T[i - 1][0] && a !== T[i - 1][1], '相鄰兩區顏色一樣');
});
assert.deepEqual(T[0], ['#3d55c2', '#ff7d6a'], '第一區沿用招牌藍紅');
assert.match(GAME, /tint = own && tone === 'win' && run\.mode === 'campaign'/, '沒過關和其他玩法不換色');
assert.match(GAME, /classList\.toggle\('boss-fight', run\.mode === 'campaign' && \(!!run\.stage\.boss \|\| run\.stage\.id === 29\)\)/, '首領關（含帝都社長台）才換墨底深紅');
console.log('地區換色檢查通過：10 區');
