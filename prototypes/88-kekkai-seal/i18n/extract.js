// 抽出所有要翻譯的繁中字串，寫到 i18n/strings.json（陣列）。
// 用法：node i18n/extract.js
// - JS 字串字面量（含樣板字串，${...} 換成 {0}{1}…），註解不算
// - 字串裡有 HTML 標籤時，依標籤切成片段（畫面上每段是獨立的文字節點）
// - index.html：文字節點與 title／aria-label／alt；帶 data-i18n 的元素整段 innerHTML 當一個 key
// - levels.js 的資料字串照上面的 JS 規則抽
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..');
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uff01-\uff5e「」『』《》・…—]/;
const HAN = /[\u3040-\u30ff\u3400-\u9fff]/;
const out = new Set();
const BS = String.fromCharCode(92);

function addText(t) {
  for (const frag of t.split(/<[^>]+>/)) {
    const s = frag.replace(/\s+/g, ' ').trim();
    if (s && HAN.test(s)) out.add(s);
  }
}

function scanJs(src) {
  let i = 0;
  const n = src.length;
  const readTemplate = () => {
    // i 指在 ` 之後
    let txt = '';
    let k = 0;
    while (i < n) {
      const ch = src[i];
      if (ch === BS) { txt += src[i + 1]; i += 2; continue; }
      if (ch === '`') { i++; break; }
      if (ch === '$' && src[i + 1] === '{') {
        i += 2;
        let depth = 1;
        const exprStart = i;
        while (i < n && depth > 0) {
          const c = src[i];
          if (c === '{') depth++;
          else if (c === '}') depth--;
          else if (c === "'" || c === '"') { const q = c; i++; while (i < n && src[i] !== q) { if (src[i] === BS) i++; i++; } }
          else if (c === '`') { i++; const save = out.size; readTemplate(); i--; }
          if (depth > 0) i++;
        }
        // 表達式裡的字串字面量也要掃
        scanJs(src.slice(exprStart, i));
        i++;
        txt += `{${k++}}`;
        continue;
      }
      txt += ch;
      i++;
    }
    // 樣板字串只要有全形標點（例如「{0}（{1}）」）也算要翻的句子
    if (HAN.test(txt)) addText(txt);
    else {
      for (const frag of txt.split(/<[^>]+>/)) {
        const f = frag.replace(/\s+/g, ' ').trim();
        if (f && CJK.test(f.replace(/\{\d+\}/g, ''))) out.add(f);
      }
    }
  };
  while (i < n) {
    const ch = src[i];
    if (ch === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (ch === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2; if (i < 2) break; continue; }
    if (ch === "'" || ch === '"') {
      const q = ch;
      i++;
      let txt = '';
      while (i < n && src[i] !== q) {
        if (src[i] === BS) { const e = src[i + 1]; txt += e === 'n' ? '\n' : e === 'u' ? String.fromCharCode(parseInt(src.substr(i + 2, 4), 16)) : e; i += e === 'u' ? 6 : 2; continue; }
        txt += src[i];
        i++;
      }
      i++;
      if (HAN.test(txt)) addText(txt);
      continue;
    }
    if (ch === '`') { i++; readTemplate(); continue; }
    i++;
  }
}

for (const f of ['game.js', 'solver.js', 'daily.js', 'night.js', 'levels.js', 'platform.js', 'cloud.js', 'gaiden.js', 'clients.js', 'movein.js']) {
  scanJs(fs.readFileSync(path.join(DIR, f), 'utf8'));
}

// index.html
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
// data-i18n 整段
const blockRe = /<(\w+)([^>]*\sdata-i18n[^>]*)>([\s\S]*?)<\/\1>/g;
let m;
let rest = html;
while ((m = blockRe.exec(html))) {
  out.add(m[3].replace(/\s+/g, ' ').trim());
  rest = rest.replace(m[0], '');
}
for (const a of rest.matchAll(/\s(?:title|aria-label|alt|placeholder)="([^"]*)"/g)) addText(a[1]);
for (const t of rest.matchAll(/>([^<]+)</g)) addText(t[1]);
const title = html.match(/<title>([^<]*)<\/title>/);
if (title) addText(title[1]);

const list = [...out].sort();
fs.writeFileSync(path.join(__dirname, 'strings.json'), JSON.stringify(list, null, 1));
console.log('strings:', list.length, 'chars:', list.join('').length);
