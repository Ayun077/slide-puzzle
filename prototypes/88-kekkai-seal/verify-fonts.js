// 自帶字型有沒有缺字：畫面文字或翻譯改了卻沒重建字型，這裡會列出缺的字。
// 掃的範圍跟 tools/build_kekkai_fonts.py 一樣（註解也算）。用法：node verify-fonts.js
const fs = require('fs');
const path = require('path');
const at = (f) => path.join(__dirname, f);
const read = (f) => fs.readFileSync(at(f), 'utf8');
const code = fs.readdirSync(__dirname).filter((f) => f.endsWith('.js') && !f.startsWith('verify-')).concat('index.html').map(read).join('');
const ja = Object.values(JSON.parse(read('i18n/src/ja.json'))).join('');
let bad = 0;
for (const [lang, text, hand] of [['zh', code, 'LXGW WenKai TC'], ['ja', ja, 'Klee One']]) {
  const have = new Set();
  for (const [, fam, file, range] of read(`fonts/${lang}.css`).matchAll(/font-family: "([^"]+)".*?url\("([^?"]+).*?unicode-range: ([^;]+);/g)) {
    if (!fs.existsSync(at(`fonts/${file}`))) { bad++; console.error(`少了字型檔 fonts/${file}`); }
    if (fam !== hand) continue; // 兩種字型裁的是同一份字；黑體原廠就缺幾個字（鵺），只看楷體
    for (const r of range.split(',')) {
      const [a, b = a] = r.slice(2).split('-').map((x) => parseInt(x, 16));
      for (let c = a; c <= b; c++) have.add(c);
    }
  }
  const used = new Set([...text].filter((c) => c >= '\u2e80' && c <= '\u9fff').map((c) => c.codePointAt(0)));
  const miss = [...used].filter((c) => !have.has(c)).map((c) => String.fromCodePoint(c));
  if (miss.length) { bad++; console.error(`${lang} 字型缺字：${miss.join('')}。請重跑 tools/build_kekkai_fonts.py`); }
  else console.log(`${lang} 字型檢查通過：${used.size} 個字`);
}
process.exit(bad ? 1 : 0);
