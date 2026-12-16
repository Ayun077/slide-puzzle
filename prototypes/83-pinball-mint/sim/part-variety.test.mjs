// 開局零件與補給的多樣性：第二區起開局種類隨機、補給至少 2 張零件卡
// 用法：node sim/part-variety.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'),
  { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const kinds = inv => Object.keys(inv).filter(k => inv[k] > 0 && api.PARTS[k]).sort().join('+');
for (const [id, ch, want] of [[4, 1, 3], [10, 3, 4], [16, 5, 4], [25, 8, 4]]) {
  const sets = new Set(), seen = new Set();
  let minTotal = 99, hasMain = true;
  for (let n = 0; n < 60; n++) {
    api.save.gems = 9e6;
    api.startStage(id, 'campaign');
    const inv = api.run.inventory;
    sets.add(kinds(inv));
    Object.keys(inv).forEach(k => { if (inv[k] > 0) seen.add(k); });
    minTotal = Math.min(minTotal, Object.values(inv).reduce((a, b) => a + b, 0));
    if (!['gold', 'mult', 'fan', 'abacus', 'omikuji'].some(k => inv[k] > 0)) hasMain = false;
  }
  ok(sets.size >= 10, `第 ${ch + 1} 區：60 局開出 ${sets.size} 種不同組合、看過 ${seen.size} 種零件`);
  ok(minTotal >= want, `第 ${ch + 1} 區：開局零件至少 ${want} 個（最少 ${minTotal}）`);
  ok(hasMain, `第 ${ch + 1} 區：每局至少一種賺錢主力`);
}
api.startStage(0, 'campaign');
ok(kinds(api.run.inventory).includes('gold') && kinds(api.run.inventory).includes('split'), '第一區照教學帶風車＋小判砧');
api.startStage(10, "campaign");
let few = 0;
for (let n = 0; n < 1000; n++) if (api.buildDraftPicks().filter(p => p.kind === 'part').length < 2) few++;
ok(few < 1000 * 0.45, `補給零件卡少於 2 張的比例 ${(few / 10).toFixed(0)}%（只有被萬用卡擠掉時才會）`);
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
