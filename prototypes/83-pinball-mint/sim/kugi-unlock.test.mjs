// 名匠釘拔：商店不再賣，無盡千本最高紀錄到 10 波才解鎖
// node sim/kugi-unlock.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const GAME = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
const HTML = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const load = extra => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test', gems: 9999, clearedStages: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ...extra } });

// 抽 600 次補給，看名匠釘拔出現幾次
const seen = wave => {
  const api = load({ endlessBestWave: wave });
  api.startStage(1, 'campaign');
  let n = 0;
  for (let i = 0; i < 600; i++) if (api.buildDraftPicks().some(p => p.relic && p.relic.id === 'kugi_nuki')) n++;
  return n;
};
const at9 = seen(9), at10 = seen(10);
check(at9 === 0, `最高 9 波：補給不會出現（${at9}/600）`);
check(at10 > 0, `最高 10 波：補給會出現（${at10}/600）`);

// 開局贈送緣起物也要守門
{
  let got = 0;
  for (let i = 0; i < 150; i++) {
    const api = load({ endlessBestWave: 0, upgrades: { startRelic: 2 } });
    api.startStage(1, 'campaign');
    if (api.relicLv('kugi_nuki') > 0) got++;
  }
  check(got === 0, `沒解鎖：開局贈送抽不到（${got}/150）`);
}
// 每日番付全員同一組，不含要解鎖的
check(!load({ endlessBestWave: 99 }).getDailyConfig().relics.includes('kugi_nuki'), '每日番付不會送名匠釘拔');
// 以前買的券還能用
{
  const api = load({ endlessBestWave: 0, kugiTicket: 1 });
  api.startStage(1, 'campaign');
  check(api.relicLv('kugi_nuki') === 1 && api.save.kugiTicket === 0, '之前買的券：開局裝備並用掉 1 張');
}
check(!GAME.includes('KUGI_TICKET_PRICE'), '商店沒有販售入口');
if (fail) { console.log(`${fail} 項失敗`); process.exit(1); } else console.log('全部通過');
