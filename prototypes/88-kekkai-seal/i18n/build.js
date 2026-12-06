// 把 i18n/src/<lang>.json（{ 繁中原文: 譯文 }）對照 i18n/strings.json 組成 i18n/<lang>.js。
// 用法：node i18n/extract.js && node i18n/build.js
// 原文改了或新增字串時，build 會列出「缺」的句子，補進 src/<lang>.json 再跑一次。
const fs = require('fs');
const path = require('path');

const SRC = JSON.parse(fs.readFileSync(path.join(__dirname, 'strings.json'), 'utf8'));
const PH = /\{\d+\}/g;
let ok = true;

for (const lang of ['en', 'ja']) {
  const file = path.join(__dirname, 'src', `${lang}.json`);
  const dict = JSON.parse(fs.readFileSync(file, 'utf8'));
  const table = {};
  for (const zh of SRC) {
    const tr = zh === '・' ? (lang === 'en' ? ' · ' : '・') : dict[zh];
    if (tr === undefined || !String(tr).trim()) {
      console.log(`[${lang}] 缺：${JSON.stringify(zh)}`);
      ok = false;
      continue;
    }
    const a = (zh.match(PH) || []).sort().join();
    const b = (tr.match(PH) || []).sort().join();
    if (a !== b) {
      console.log(`[${lang}] 佔位符不一致：${zh} ／ ${tr}`);
      ok = false;
    }
    table[zh] = tr;
  }
  const unused = Object.keys(dict).filter((k) => !SRC.includes(k));
  if (unused.length) console.log(`[${lang}] 原文已不存在（可刪）：${unused.length} 句`);
  fs.writeFileSync(
    path.join(__dirname, `${lang}.js`),
    `// 自動產生，請改 i18n/src/${lang}.json 後執行 node i18n/build.js\n(window.KEKKAI_I18N = window.KEKKAI_I18N || {})[${JSON.stringify(lang)}] = ${JSON.stringify(table)};\n`
  );
  console.log(`${lang}.js：${Object.keys(table).length} 句`);
}
if (!ok) process.exitCode = 1;
