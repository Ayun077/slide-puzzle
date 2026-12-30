// 日文用語：同一個東西只有一個名字，也不能混進中文詞。用語表在 docs/games/昭和遊技場.md
// node sim/ja-terms.test.mjs
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../game.js', import.meta.url), 'utf8').split(/\r?\n/);
const BAN = { 'パーツ': '部品', '幸運釘': 'ラッキー釘', '霓虹': 'ネオン', '珠値': '玉の価値', '玉価値': '玉の価値', '初値': '玉の価値', '小銅釘': '小釘', '大銅釘': '大釘', '再発射': '打ち直し', '衝突': '当たる', '接触': '当たる', '即座': 'すぐ', '開幕': '開始時', '封鎖袋': '封鎖中のポケット', '枠の倍率': 'ポケットの倍率', '超頻': '強化', 'ボス規則': 'ボスルール' };
const Q = "'((?:[^'\\\\]|\\\\.)*)'", kana = /[\u3041-\u309f\u30a1-\u30fa]/;
const TRI = new RegExp(`(?:L\\(|\\[)\\s*${Q},\\s*${Q},\\s*[\`']`, 'g'), KEY = new RegExp(`\\b(?:ja|\\w+Ja):\\s*\\[?${Q}`, 'g'), ANY = new RegExp(`${Q}|\`([^\`]*)\``, 'g');
let bad = 0, seen = 0;
src.forEach((line, i) => {
  if (/^\s*\/\//.test(line) || /const WORD_KEEP/.test(line)) return;
  const ja = new Set([...[...line.matchAll(TRI)].map(m => m[2]), ...[...line.matchAll(KEY)].map(m => m[1]), ...[...line.matchAll(ANY)].map(m => m[1] || m[2] || '').filter(t => kana.test(t) && !t.includes('L('))]);
  ja.forEach(t => { seen += 1; Object.keys(BAN).forEach(w => { if (t.includes(w)) { bad += 1; console.log(`NG  第 ${i + 1} 行「${t.slice(0, 40)}」：${w} 要寫成 ${BAN[w]}`); } }); });
});
if (seen < 1500) { bad += 1; console.log(`NG  只找到 ${seen} 段日文，抓法壞了`); }
console.log(bad ? `FAIL ${bad}` : `全部通過（${seen} 段日文）`);
process.exit(bad ? 1 : 0);
