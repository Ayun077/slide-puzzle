// 發佈時把 JS 的註解與縮排拿掉（原始碼不動）。用法：node --expose-internals tools/shrink_js.cjs <檔案>
// 用 Node 內建的解析器，不必另外安裝。名稱不改、行號不變（線上錯誤回報的行號還對得上原始碼）。
// 縮完重新解析，跟原檔逐一比對，有任何不同就不寫檔、回傳錯誤。
const fs = require('fs');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');

const file = process.argv[2];
const src = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const tokens = code => { const list = []; acorn.parse(code, { ecmaVersion: 'latest', onToken: list, locations: true }); return list; };

const word = /[\w$\\#\u0080-\uffff]/;
const list = tokens(src), out = [];
let end = 0;
for (const t of list) {
  const gap = src.slice(end, t.start);
  if (gap) {
    const a = end ? src[end - 1] : '\n', b = src[t.start], lines = gap.split('\n').length - 1;
    const space = (word.test(a) && word.test(b)) || (a === b && /[+-]/.test(a)) || a === '/' || b === '/' || (/\d/.test(a) && b === '.');
    out.push(lines ? '\n'.repeat(lines) : space ? ' ' : '');
  }
  out.push(src.slice(t.start, t.end));
  end = t.end;
}
const small = out.join('');

const again = tokens(small);
const same = again.length === list.length && again.every((t, i) => t.type.label === list[i].type.label
  && small.slice(t.start, t.end) === src.slice(list[i].start, list[i].end) && t.loc.start.line === list[i].loc.start.line);
if (!same) { console.error(`縮小後跟原檔不同，不採用：${file}`); process.exit(1); }
fs.writeFileSync(file, small);
console.log(`${file}：${Math.round(src.length / 1024)}K 字 → ${Math.round(small.length / 1024)}K 字，${list.length} 個程式單位相同`);
