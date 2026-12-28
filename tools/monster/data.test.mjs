// 卡片資料：角色與表情存在、故事線接得起來、編號不重複、四種語言都有翻譯、已定案的規則
import { loadCards } from './lib.mjs';

const { D, E, links, dict, moods } = loadCards();
const bad = [];
const WHO = { ...D.WHO, ...E.WHO };
const MOODS = new Set(moods);
if (!MOODS.size) bad.push('portraits.js 沒有表情清單，表情沒辦法檢查');

const cards = [];
for (const a of [...D.ARCS, ...E.EVENTS]) for (const [k, n] of Object.entries(a.nodes)) {
  cards.push([`故事 ${a.id}.${k}`, { who: a.who, ...n }]);
  for (const s of ['left', 'right', 'clause']) for (const x of [n[s]?.next].flat()) if (typeof x === 'string' && !a.nodes[x]) bad.push(`故事 ${a.id}.${k} 的 ${s} 接到不存在的「${x}」`);
}
D.RAIDS.forEach((c, i) => cards.push([`突襲 ${i}`, c]));
D.FRAUDS.forEach((c, i) => { cards.push([`騙子 ${i}`, c]); if (!c.caught) bad.push(`騙子 ${i} 沒有拆穿的句子`); });
E.RARES.forEach(c => cards.push([`稀有 ${c.id}`, c]));
E.RUSHES.forEach(c => { for (const p of [c.a, c.b]) { cards.push([`雙案 ${c.id}`, { ...p, left: c.left, right: c.right }]); if (!p.miss) bad.push(`雙案 ${c.id} 少了放生說明`); if ([...p.text].length > 22) bad.push(`雙案 ${c.id} 超過 22 字：${p.text}`); } });

// 牽連：觸發點要存在且不能兩張搶同一個，then 要接得到
const spots = new Set([...D.ARCS, ...E.EVENTS].flatMap(a => Object.keys(a.nodes).flatMap(k => [`${a.id}.${k}.L`, `${a.id}.${k}.R`]))), taken = new Set();
for (const c of links) {
  cards.push([`牽連 ${c.id}`, c]);
  if (!WHO[c.by]) bad.push(`牽連 ${c.id} 沒有這個起因角色：${c.by}`);
  for (const o of c.on) { if (!spots.has(o)) bad.push(`牽連 ${c.id} 的觸發點不存在：${o}`); if (taken.has(o)) bad.push(`牽連 ${c.id} 搶到別張的觸發點：${o}`); taken.add(o); }
  for (const s of ['left', 'right']) if (c[s].then && !links.some(x => x.id === c[s].then)) bad.push(`牽連 ${c.id} 的 ${s} 接到不存在的「${c[s].then}」`);
}

for (const [name, c] of cards) {
  if (!WHO[c.who]) bad.push(`${name} 沒有這個角色：${c.who}`);
  if (c.mood && !MOODS.has(c.mood)) bad.push(`${name} 沒有這個表情：${c.mood}`);
  if (!c.text) bad.push(`${name} 沒有台詞`);
  for (const s of ['left', 'right']) if (!c[s]?.label || !c[s]?.after || !c[s]?.fx) bad.push(`${name} 的 ${s} 少了標籤、結果或增減`);
  for (const s of ['left', 'right', 'clause']) for (const [k, v] of Object.entries(c[s]?.fx ?? {})) if (!['g', 'c', 't'].includes(k) || !Number.isInteger(v)) bad.push(`${name} 的 ${s} 增減寫錯：${k}=${v}`);
}
for (const [kind, list] of [['故事', [...D.ARCS, ...E.EVENTS]], ['稀有', E.RARES], ['雙案', E.RUSHES], ['牽連', links]]) { const ids = list.map(x => x.id); for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) bad.push(`${kind}編號重複：${id}`); }

const texts = new Set();
const CJK = /[一-鿿]/;
const walk = (o, k) => { if (typeof o === 'string') { if (CJK.test(o) && !['id', 'who', 'key', 'next', 'learn', 'glyph'].includes(k)) texts.add(o); } else if (o && typeof o === 'object') for (const [kk, v] of Object.entries(o)) walk(v, Array.isArray(o) ? k : kk); };
[...D.ARCS, ...E.EVENTS].forEach(a => walk(a.nodes)); [D.RAIDS, D.FRAUDS, E.RARES, E.RUSHES, links].forEach(x => walk(x));
for (const [l, d] of Object.entries(dict)) { const miss = [...texts].filter(t => !d[t]); if (miss.length) bad.push(`${l} 少 ${miss.length} 句翻譯，例：${miss.slice(0, 3).join(' / ')}`); }

const blue = D.RAIDS.filter(c => c.clause).length / D.RAIDS.length;
if (blue < .3 || blue > .55) bad.push(`突襲能蓋藍章的占 ${Math.round(blue * 100)}%，定案是約四成`);

bad.slice(0, 40).forEach(b => console.log('NG ' + b));
console.log(`${cards.length} 張卡、${texts.size} 句，${bad.length ? `${bad.length} 個問題` : '全部通過'}`);
process.exit(bad.length ? 1 : 0);
