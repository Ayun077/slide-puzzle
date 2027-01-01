// 玻璃珠：買一顆，三種顏色都算有
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8'), src = read('game.js');
const api = loadShowaHeadless(src, read('index.html'), { save: { tutorialDone: true, playerName: 't' } });
api.save.glass = { own: ['daruma2', 'neko0'], on: 'daruma2' };
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
ok([0, 1, 2].every(v => api.glassHas('daruma' + v) && api.glassHas('neko' + v)), '舊存檔只記一顆，三種顏色都算有');
ok([0, 1, 2].every(v => !api.glassHas('nekome' + v)), '名字開頭一樣的別種（貓眼）不會被當成有');
ok(api.glassSave().own.length === 2, '判斷時不會改到存檔');
ok(Object.values(api.GLASS_NAMES).every(l => l.length === 3 && l.every(n => n.length === 3)), '每種花色三種顏色、三種語言都有名字');
ok(!/own\.includes\((cur|glassSel)/.test(src), '沒有地方還在用單一顏色判斷有沒有買');
process.exit(bad ? 1 : 0);
