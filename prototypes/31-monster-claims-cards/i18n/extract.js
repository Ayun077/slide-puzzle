// 收集遊戲裡所有要翻譯的中文字串，輸出 i18n/strings.json（繁中原文清單）
// 用法：node i18n/extract.js（在 31-monster-claims-cards 資料夾）
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..');
global.window = global;
require(path.join(dir, 'cards.js'));
require(path.join(dir, 'events.js'));
require(path.join(dir, 'office.js'));
require(path.join(dir, 'comics.js'));
require(path.join(dir, 'story.js'));
require(path.join(dir, 'links.js'));
require(path.join(dir, 'friends.js'));
require(path.join(dir, 'terms.js'));
require(path.join(dir, 'hooks.js'));
require(path.join(dir, 'newcomers.js'));  // 併進上面幾份資料，要放最後
const HAS_CJK = /[㐀-鿿]/;
const KEEP = new Set(['id', 'fan', 'who', 'whoKey', 'key', 'next', 'set', 'learn', 'need', 'unlock', 'pic', 'glyph', 'color', 'kind', 'pool', 'k', 'icon', 'noVerify', 'cond', 'wb']);
const out = [];
const add = s => { if (s && HAS_CJK.test(s) && !out.includes(s)) out.push(s); };
const walk = (o, k) => {
  if (typeof o === 'string') { if (!KEEP.has(k)) add(o); return; }
  if (Array.isArray(o)) return o.forEach(x => walk(x));
  if (o && typeof o === 'object') Object.entries(o).forEach(([kk, v]) => walk(v, kk));
};
walk(window.DESK_DATA);
walk(window.DESK_EVENTS);
walk(window.DESK_OFFICE);
walk(window.DESK_COMICS);
walk(window.DESK_STORY);
walk(window.DESK_LINKS);
walk(window.DESK_FRIENDS);
walk(window.DESK_TERMS);
walk(window.DESK_HOOKS);
// game.js：程式裡所有含中文的單引號字串（註解、語言名稱、蓋章判斷用的正規式除外）
const game = fs.readFileSync(path.join(dir, 'game.js'), 'utf8')
  .split('\n').filter(l => !/^\s*\/\//.test(l) && !/LANGS = |\.test\(label\)/.test(l)).join('\n');
// 一行一行找，避免某行的撇號打亂後面的配對
for (const line of game.split('\n')) for (const m of line.matchAll(/'((?:[^'\\]|\\.)*)'/g)) add(m[1]);
// index.html：標籤之間的文字與 title
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
for (const m of html.matchAll(/>([^<]+)</g)) add(m[1].trim());
for (const m of html.matchAll(/title="([^"]+)"/g)) add(m[1]);
// 編號要固定（翻譯檔靠編號對應）：舊句子保留原位置，新句子接在最後；已經不用的句子留著不刪
const file = path.join(__dirname, 'strings.json');
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
const added = out.filter(s => !old.includes(s));
const unused = old.filter(s => !out.includes(s));
const all = [...old, ...added];
fs.writeFileSync(file, JSON.stringify(all, null, 1) + '\n');
console.log(`${all.length} 句（新增 ${added.length}，已不使用 ${unused.length}）`);
added.forEach(s => console.log(`  新 ${all.indexOf(s)}\t${s}`));
