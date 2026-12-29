// 商店的酉市熊手：每一檔都有位置和圖、點開都有效果、到帳的記號不會漏演也不會重播
import { existsSync, readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const dir = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, dir), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const load = (save = {}) => loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 'test', gems: 100, clearedStages: [0], ...save } });
const api = load(), tiers = api.spendLadder();
check(['bg', 'say', 'goods'].every(k => existsSync(new URL(`kumade_${k}.webp`, dir))), '三張圖都在');
check(tiers.every(t => api.KUMADE_SLOT[t.spend]) && Object.keys(api.KUMADE_SLOT).length === tiers.length, `${tiers.length} 檔都有位置，沒有多的`);
check(tiers.every(t => api.KUMADE_IDS.includes(api.kumadeId(t))), '每一檔都有圖');
check(tiers.every(t => { const i = api.spendRewardInfo(t); return i.name && i.lines.filter(Boolean).length && i.lines.every(x => x && !/undefined|NaN/.test(x)); }), '每一檔點開都有效果說明');
check(tiers.filter(t => t.charm).every(t => /只在對戰/.test(api.spendRewardInfo(t).lines.join())) && tiers.filter(t => t.mcharm).every(t => /只在主線/.test(api.spendRewardInfo(t).lines.join())), '御守寫明用在對戰還是主線');
check(api.MAIN_CHARMS.rake.zh === '大入袋' && api.MAIN_CHARMS.rake.spend === 8000 && api.MAIN_CHARMS.rake.val.mult === 1.6, '8,000 那檔只改名，效果不變');
const fresh = a => tiers.filter(t => a.kumadeOwned(t) && !a.kumadeState().seen.includes(t.spend)).map(t => t.spend);
{
  const a = load({ spendTotal: 1000, giftParts: ['senryo'] });
  check(a.kumadeState().seen.includes(1000) && !fresh(a).length, '改版前就有的不重播');
  a.save.spendTotal = 1300;
  check(fresh(a).join() === '1300', '再儲到 1,300 只演那一件');
  a.save.giftParts = [];
  check(!a.kumadeState().seen.includes(1000), '被收回的會忘掉');
  a.save.giftParts = ['senryo'];
  check(fresh(a).includes(1000), '下次拿到再演一次');
}
process.exit(fail ? 1 : 0);
