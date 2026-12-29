// 黑市商人在主頁賣東西：什麼時候有貨、買了扣多少、下一次打沒過的關才帶上
// 用法：node sim/broker.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 5000, storySeen: { prologue: 1 }, clearedStages: [...Array(12).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const { save, RELICS, RELIC_UP_DESC } = api, start = id => { save.gems = Math.max(save.gems, 5000); api.startStage(id, 'campaign'); return api.run; };

ok(!api.brokerOpen(), '沒見過黑市商人：沒有貨');
save.patrons = { broker: { n: 1, last: 'win' } };
ok(api.brokerOpen(), '見過面：有貨');
const all = save.clearedStages; save.clearedStages = [0, 1, 2]; const fs = save.featSeen; save.featSeen = [];
ok(!api.brokerOpen(), '小物還沒開放：不賣'); save.clearedStages = all; save.featSeen = fs;
const goods = api.brokerGoods();
ok(new Set(goods).size === 3 && String(goods) === String(api.brokerGoods()), `三樣不重複，同一天看都一樣 ${goods}`);
ok(RELICS.every(r => RELIC_UP_DESC[r.id] && r.desc && r.descJa && r.descEn), '每樣小物都有說明（三種語言）');
save.lastRun = { s: 11, won: true, t: Date.now() };
ok(/好貨/.test(api.patronHubLine('broker', 0)) && !/好貨|看貨/.test([1, 2].map(i => api.patronHubLine('broker', i)).join()), '有貨時第一句就推銷，後面不重複');

// 有貨時常來
const ids = ['noodle', 'kid', 'rival', 'guard', 'nail', 'broker'], oldP = save.patrons, oldR = save.lastRun;
const rate = () => { let n = 0; for (let i = 0; i < 1000; i++) { save.lastRun = { s: 11, won: true, t: 1e12 + i * 98765 }; const h = api.patronHere(); if (h.includes('broker')) n += 1; if (h.length > 2 || new Set(h).size !== h.length) n = NaN; } return n / 10; };
save.patrons = Object.fromEntries(ids.map(id => [id, { n: 3, last: 'win' }]));
const often = rate(); save.brokerBox = { d: api.getTodayKey(), k: goods[0], held: false }; const usual = rate(); save.brokerBox = null;
ok(often > 60 && often < 80 && usual < 25, `有貨時約七成會在（${often}%），賣完回到平常（${usual}%）`);
save.patrons = { broker: { n: 1, last: 'win' } }; ok(rate() > 60, '只認識他一個也常來');
save.patrons = oldP; save.lastRun = oldR;

const price = api.brokerPrice();
save.gems = price - 1; ok(!api.brokerBuy(goods[0]) && save.gems === price - 1, '錢不夠：買不到也不扣錢');
save.gems = 1000; ok(!api.brokerBuy('nope') && save.gems === 1000, '不在皮箱裡的買不到');
ok(api.brokerBuy(goods[1]) && save.gems === 1000 - price, `買一樣扣 ${price} 錠`);
ok(api.brokerHeld().id === goods[1], '主頁看得到帶著什麼');
ok(!api.brokerBuy(goods[0]) && save.gems === 1000 - price && !api.brokerOpen(), '同一天不能再買');
ok(!/好貨|看貨/.test([0, 1, 2].map(i => api.patronHubLine('broker', i)).join()), '賣完就不再說有貨');

save.upgrades.startRelic = 0;
ok(!start(3).relicLevels[goods[1]] && api.brokerBox().held, '重打舊關：不會用掉');
api.startStage(0, 'endless'); ok(api.brokerBox().held, '無盡不會用掉');
api.startStage(0, 'weekly'); ok(api.brokerBox().held && true, '名台不會用掉');
ok(start(12).relicLevels[goods[1]] === 1 && !api.brokerBox().held, '打沒過的關：帶上，一級');
ok(!start(12).relicLevels[goods[1]], '只帶一次');
ok(!api.brokerHeld(), '用掉後主頁就收起來');
save.brokerBox.d = '2000-01-01'; ok(api.brokerOpen(), '隔天又有貨');
save.brokerBox = { d: '2000-01-01', k: goods[0], held: true }; ok(!api.brokerOpen(), '上次買的還沒用：先不賣');
save.clearedStages = [...Array(30).keys()]; ok(start(5).relicLevels[goods[0]] === 1, '全部過了：任何一關都帶得上');
for (const x of [null, 5, 'x', {}, { k: 'gone', held: true }]) { save.brokerBox = x; start(12); ok(api.brokerOpen(), `存檔欄位壞掉也不會當（${JSON.stringify(x)}）`); }
console.log(bad ? `失敗 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
