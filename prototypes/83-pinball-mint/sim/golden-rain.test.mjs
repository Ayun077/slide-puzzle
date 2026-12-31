// 黃金雨不會變成雙倍金札（2026-12-30 使用者：「雙倍的黃金雨給的錢太誇張多了」），別的補給照樣有雙倍
// node sim/golden-rain.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'),
  { save: { tutorialDone: true, playerName: 't', gems: 9e6, upgrades: { draftSlots: 2 }, clearedStages: [...Array(29).keys()] } });
api.startStage(12, 'campaign');
let rain = 0, rainGold = 0, short = 0;
for (let i = 0; i < 2000; i++) {
  const p = api.buildDraftPicks(), r = p.find(x => x.kind === 'wild_golden_rain');
  if (r) { rain += 1; if (r.gold) rainGold += 1; if (p.filter(x => x.gold).length < 2) short += 1; }
}
ok(rain > 50 && rainGold === 0, `黃金雨出現 ${rain} 次，雙倍 ${rainGold} 次`);
ok(short < rain * 0.2, `有黃金雨時，金札照樣給別張（不足兩張 ${short} 次）`);
const c = api.run.cash; api.applyDraftPick({ kind: 'wild_golden_rain' });
ok(api.draftFace({ kind: 'wild_golden_rain' })[0] === `+$${api.run.cash - c}`, `卡面跟實拿一樣：+$${api.run.cash - c}`);
ok(api.run.cash - c === Math.max(40, Math.round(api.currentWaveBill() * 0.1)), '給下一張帳單的一成');
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
