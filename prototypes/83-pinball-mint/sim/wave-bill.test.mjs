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

ok(steep(S[3]) < 25, `第 4 關連動還沒開放，不拉高（${Math.round(steep(S[3]))} 倍）`);

ok(S[26].bills.slice(0, 2).join() === '6800,21900' && Math.abs(S[26].bills[4] / S[25].bills[4] - 1) < 0.05, `第 27 關前兩波不動、末波跟第 26 關齊平（${S[26].bills.join('/')}）`);

// 一顆珠連撞一整排，每條繩都要算數
api.startStage(6, 'campaign');
const line = Array.from({ length: 8 }, (_, i) => ({ id: `t${i}`, x: 60 + i * 100, y: 300, type: i % 2 ? 'saisen' : 'lantern', level: 1 }));
api.run.pegs = line;
const b = { val: 100 };
line.forEach(p => api.partLink(b, p));
ok(Math.abs(b.val / (100 * api.LINK_MUL ** 7) - 1) < 0.02, `七條繩全部算數：幣值 100 → ${b.val}`);
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
