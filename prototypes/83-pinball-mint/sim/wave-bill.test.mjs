// 主線帳單曲線：每一波都比前一波高；四國、瀨戶（盤面密、繩子多）後段要夠陡；連動規則沒有上限
// 用法：node sim/wave-bill.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const S = api.STAGES.slice(0, 30);
const flat = S.filter(st => !st.bills.every((b, i) => !i || b > st.bills[i - 1]));
ok(!flat.length, `30 關帳單都逐波變高${flat.map(s => ` ✗${s.id + 1}`)}`);
const steep = st => st.bills.at(-1) / st.bills[0];
ok(S.slice(6, 9).every(st => steep(st) > 50), `瀨戶末波是首波的 ${S.slice(6, 9).map(s => Math.round(steep(s)))} 倍`);
ok(S.slice(4, 6).every(st => steep(st) > 30), `四國後兩關末波是首波的 ${S.slice(4, 6).map(s => Math.round(steep(s)))} 倍`);

const late = st => st.bills.at(-1) / st.bills[1]; // 首波另外訂得很鬆，後段陡不陡改跟第二波比
ok(late(S[3]) < 8 && late(S[3]) < late(S[4]), `第 4 關連動還沒開放，後段不拉高（末波是第二波的 ${late(S[3]).toFixed(1)} 倍，第 5 關 ${late(S[4]).toFixed(1)} 倍）`);
const FIRST_MAX = [280, 470, 320, 500, 500, 1100, 700, 1350, 1050, 2000, 1550, 2150, 2000, 2050, 2050, 3500, 3200, 3800, 2600, 3200, 3100, 3100, 2500, 4700, 3600, 9700, 9800, 9600, 12400, 16000];
const hard = S.filter((st, i) => st.bills[0] > FIRST_MAX[i]);
ok(!hard.length, `第一波零件少，帳單不超過隨手打過得了的數字${hard.map(s => ` ✗${s.id + 1}`)}`);

ok(S[29].bills[4] === 9180000 && S[16].bills[4] === 196000 && S.slice(24).every(st => st.bills[4] >= 2.8e6), `第 25～30 關末波都在 280 萬以上，第 30 關 ${S[29].bills.join('/')}`);

// 一顆珠連撞一整排，每條繩都要算數
api.startStage(6, 'campaign');
const line = Array.from({ length: 8 }, (_, i) => ({ id: `t${i}`, x: 60 + i * 100, y: 300, type: i % 2 ? 'saisen' : 'lantern', level: 1 }));
api.run.pegs = line;
const b = { val: 100 };
line.forEach(p => api.partLink(b, p));
ok(Math.abs(b.val / (100 * api.LINK_MUL ** 7) - 1) < 0.02, `七條繩全部算數：幣值 100 → ${b.val}`);
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
