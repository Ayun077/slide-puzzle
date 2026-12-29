// 小物卡的發動示範：每樣都有、三級都畫得出來、數字跟說明一致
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
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
