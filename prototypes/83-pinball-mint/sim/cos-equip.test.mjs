// 外觀換裝：整理存檔時不能換掉裝備物件，否則外觀鋪的「換上」會寫到舊的那份（2026-12-17 出過的錯）
// node sim/cos-equip.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const api = loadShowaHeadless(read('game.js').replace('  function vsCosOwned(cat, id) {', '  save.__ensure = vsCosEnsure;\n  function vsCosOwned(cat, id) {'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 9, clearedStages: [...Array(30).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const s = api.save;
s.__ensure();
const held = s.vsCos.equip;
for (const [cat, id] of [['plate', 'seto'], ['title', 'c_0'], ['crest', 'star'], ['trail', 'none'], ['seal', 'none']]) {
  s.__ensure(); // 畫面重畫時會再整理一次
  held[0][cat] = id;
  s.__ensure();
  if (cat === 'plate' || cat === 'title') ok(s.vsCos.equip[0][cat] === id, `${cat} 換上後留得住`);
}
ok(s.vsCos.equip === held && s.vsCos.equip[0] === held[0], '整理後還是同一份');
s.vsCos.equip = [{ plate: '壞的' }]; s.__ensure();
ok(s.vsCos.equip.length === 2 && s.vsCos.equip[0].plate === 'wood' && s.vsCos.equip[1].title === 'none', '壞資料換回預設、補滿兩份');
s.vsCos.equip = null; s.__ensure();
ok(s.vsCos.equip.length === 2, '沒有資料也補得起來');
process.exit(bad ? 1 : 0);
