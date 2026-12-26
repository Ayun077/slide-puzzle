// 缺錢時推薦重打的關：付得起、有把握、淨賺不比免費的第壹關差太多、不是首領關（客人才會來）；沒有就只給第壹關
// node sim/earn-stage.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 0 } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const s = api.save, last = id => api.STAGES[id].bills.at(-1);
const at = (n, gems, k = 2) => { s.clearedStages = [...Array(n).keys()]; s.bestScores = Object.fromEntries(s.clearedStages.map(i => [i, last(i) * k])); s.gems = gems; return api.earnStage(); };
ok(at(1, 0) === null, '只過第壹關：沒得推薦');
ok(at(12, 10) === null, '連最便宜的門票都付不起：退回免費的第壹關');
let wrong = 0; const shown = [];
for (let n = 2; n <= 30; n++) {
  const fee = api.STAGE_ENTRY_FEES[Math.min(29, n)], st = at(n, fee - 1);
  if (!st) { shown.push(`${n}關:壹`); continue; }
  const net = api.repeatReward(st) - api.stageEntryFee(st);
  shown.push(`${n}關:第${st.id + 1}關+${net}（壹+${api.stage0FarmReward(true)}）`);
  if (st.boss || !s.clearedStages.includes(st.id) || api.stageEntryFee(st) > s.gems || net < api.stage0FarmReward(true) * 0.6) wrong += 1;
}
console.log('    ' + shown.join(' '));
ok(!wrong, '每一種進度推薦的關都付得起、不比第壹關差太多、不是首領');
ok(shown.filter(x => /第/.test(x)).length >= 20, '大多數進度都有第壹關以外的選擇');
{ // 勉強過的關不要排在輕鬆過的前面
  const far = at(20, 9999, 3), near = at(20, 9999, 1);
  ok(near && near.id < far.id, `每關都勉強過就推薦舊一點的（第 ${near && near.id + 1} 關），輕鬆過才推薦新的（第 ${far.id + 1} 關）`);
}
console.log(bad ? 'FAIL' : 'PASS');
process.exit(bad ? 1 : 0);
