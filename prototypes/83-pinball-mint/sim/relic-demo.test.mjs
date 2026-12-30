// 小物卡與零件卡的發動示範：每樣都有、三級都畫得出來、數字跟說明一致
// node sim/relic-demo.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't' } });
const nums = t => (String(t).match(/\d+(\.\d+)?/g) || []).map(Number);
const SKIP = { daruma_eye: [1, 2], golden_ticket: [1] }; // 說明寫的是「少 1 下」「四選一」，不是數字
const ids = api.RELICS.map(r => r.id);
ok(ids.every(id => (api.RELIC_NUM[id] || []).length === 3) && Object.keys(api.RELIC_NUM).length === ids.length, `${ids.length} 樣小物都有三級的數字`);
const off = [];
api.RELICS.forEach(r => [1, 2, 3].forEach(lv => {
  if ((SKIP[r.id] || []).includes(lv)) return;
  const say = lv === 1 ? r.desc : api.RELIC_UP_DESC[r.id][lv - 1][0], n = nums(api.RELIC_NUM[r.id][lv - 1])[0];
  if (!nums(say).includes(n)) off.push(`${r.id} Lv${lv}：示範 ${n}、說明「${say}」`);
}));
ok(!off.length, `示範的數字跟說明一致${off.length ? `：${off.join('；')}` : ''}`);
let drew = 0; // 記下畫了幾筆，畫不出東西就算沒做
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 40 }) : typeof k === 'string' && /^create/.test(k) ? () => ({ addColorStop() {} }) : () => { drew += 1; }), set: (t, k, v) => { t[k] = v; return true; } });
let empty = [];
try { ids.forEach(id => [1, 2, 3].forEach(lv => { drew = 0; for (let t = 0; t < 2.6; t += 0.05) api.drawRelicDemo(ctx, id, lv, t); if (drew < 100) empty.push(id); })); } catch (e) { empty.push(e.message); }
ok(!empty.length, `每樣、每級從頭演到尾都畫得出來${empty.length ? `：${empty.join('、')}` : ''}`);
// 零件卡：每種都演得出來，而且演的是自己的（不是最後那段通用的），卡面的大字要出現在示範裡
api.startStage(3, 'campaign');
const board = (api.run || api.getRun()).pegs;
board.push({ ...board[0], type: 'mult', level: 1 }); // 有能升星的零件，超頻才演升星
const wrote = [], pctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 40 }) : k === 'fillText' ? s => wrote.push(String(s)) : typeof k === 'string' && /^create/.test(k) ? () => ({ addColorStop() {} }) : () => { drew += 1; }), set: (t, k, v) => { t[k] = v; return true; } });
const none = [], src = readFileSync(new URL('game.js', R), 'utf8');
const body = src.slice(src.indexOf('function drawPartCard('), src.indexOf('function playDraftCard('));
[...new Set([...Object.keys(api.PARTS), 'senryo', 'raiko', 'wild_golden_rain', ...Object.keys(api.DRAFT_FACE)])].forEach(k => {
  wrote.length = 0; drew = 0;
  const big = k === 'wild_golden_rain' ? '+$120' : api.DRAFT_FACE[k][0][0]; // 黃金雨的錢看帳單，卡面現算
  try { for (let t = 0; t < 2.6; t += 0.05) api.drawPartCard(pctx, k, big, t); } catch (e) { none.push(`${k} ${e.message}`); return; }
  const base = { senryo: 'gold', raiko: 'mult' }[k] || k;
  if (drew < 100 || !wrote.length || !body.includes(`base === '${base}'`)) none.push(k);
  const n = nums(big).pop(); // 磁石、提燈這類大字沒有數字；賽錢箱寫的是比例
  if (n && k !== 'saisen' && !wrote.some(w => nums(w).includes(n))) none.push(`${k} 沒演到 ${big}`);
});
ok(!none.length, `每種零件、每種補給都有自己的示範${none.length ? `：${none.join('、')}` : ''}`);
// 齒輪超頻：卡面寫的要跟真的拿到的一樣
const oc = gold => ({ kind: 'wild_overclock', gold }), sum = () => Object.values(api.run.inventory).reduce((a, n) => a + n, 0);
ok(api.draftFace(oc())[0] === '★+1', '有零件能升星：卡面寫 ★+1');
api.run.pegs.forEach(p => { if (!['empty', 'basic', 'pin', 'plank'].includes(p.type)) p.level = 3; });
[[false, 2], [true, 4]].forEach(([gold, n]) => {
  const was = sum(), face = api.draftFace(oc(gold));
  api.applyDraftPick(oc(gold));
  ok(face[0] === `${n} 個` && sum() - was === n, `沒零件能升星${gold ? '（雙倍）' : ''}：卡面「${face.join(' ')}」，拿到 ${sum() - was} 個`);
});
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
