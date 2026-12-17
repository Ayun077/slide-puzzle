// 賽季外觀與替身：珠紋十二款都有畫法、頭銜代號解析、替身照名片出場、沒拿到的掛不住
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const api = loadShowaHeadless(readFileSync(join(here, '..', 'game.js'), 'utf8'), readFileSync(join(here, '..', 'index.html'), 'utf8'), { save: { tutorialDone: true, playerName: 'test' } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
for (let i = 1; i <= 12; i++) { const id = `m_${String(i).padStart(2, '0')}`; if (!api.KAMON[id] || api.vsCosItem('crest', id).season !== i) ok(false, `${id} 缺畫法`); }
ok(true, '十二款花札珠紋都有畫法');
const t = api.seasonTitle('z_202612_4');
ok(t.zh === '午・師走名人' && t.ja === '午・師走名人' && t.en === 'Dec ’26 Master', '頭銜帶地支、月份、位階');
ok(api.seasonTitle('z_202701_9').zh === '未・睦月優勝', '隔年地支會換');
ok(['z_202613_4', 'z_202612_7', 'z_2026_4', 'x', null, '"><img>'].every(x => api.seasonTitle(x) === null), '亂寫的代號不收');
ok(api.vsCosSanitize({ title: 'z_202612_9' }).title === 'z_202612_9' && api.vsCosSanitize({ title: 'zzz' }).title === 'none', '對手的季末頭銜顯示得出來');
ok(!api.vsCosOwned('title', 'z_202612_9') && !api.vsCosOwned('crest', 'm_12'), '沒拿到就不算擁有');
api.startVersus(4, 'shadow-1', 'skilled', [[], ['wide', 'bell']], [{}, {}], { name: '阿明', cos: { title: 't_meijin', trail: 'ink' }, mar: 'jade' });
let vs = api.run.vs;
ok(vs.bot.shadow && api.vsBotName(1) === '替身・阿明' && api.vsBotName(0) === null, '替身掛對方名字並標明是替身');
ok(vs.cos[1].trail === 'ink' && vs.charms[1].length === 2 && api.vsBotMarble(vs.bot) === 'jade', '替身用名片上的外觀、御守、彈珠');
api.startVersus(4, 'shadow-2', 'skilled', [[], []], [{}, {}]);
vs = api.run.vs;
ok(!vs.bot.shadow && api.vsBotName(1) !== '替身・阿明', '之後跟店內師傅打不會殘留替身');
console.log(bad ? `${bad} 項沒過` : '全部通過');
process.exit(bad ? 1 : 0);
