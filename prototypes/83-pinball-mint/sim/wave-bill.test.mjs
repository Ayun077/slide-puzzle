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
ok(S.slice(6, 9).every((st, i, a) => steep(st) > 20 && st.bills[4] > S[5 + i].bills[4]), `瀨戶三關末波一關比一關高，是首波的 ${S.slice(6, 9).map(s => Math.round(steep(s)))} 倍`);
// 2026-12-24 使用者：「讓難度慢慢上升」，前六關整條重訂，四國不再要求 25 倍以上（那會讓新手在第 4 關撞牆）
ok(S.slice(3, 6).every((st, i, a) => steep(st) > 15 && steep(st) < 25 && (!i || st.bills[4] > a[i - 1].bills[4])), `四國三關末波一關比一關高，是首波的 ${S.slice(3, 6).map(s => Math.round(steep(s)))} 倍`);

const late = st => st.bills[4] / st.bills[3]; // 前三波另外訂，後段陡不陡只看第 4、5 波
ok(late(S[3]) < late(S[4]), `第 4 關連動還沒開放，後段不拉高（末波是第四波的 ${late(S[3]).toFixed(1)} 倍，第 5 關 ${late(S[4]).toFixed(1)} 倍）`);
const EARLY_MAX = [[350, 930, 1950], [400, 1000, 2050, 3600, 5500], [320, 880, 1750, 3000, 4900], [500, 1700, 3900, 7000, 10500], [500, 1650, 3500, 6500, 11000], [750, 2500, 5800, 10800, 17000], [600, 2200, 5000, 10500, 17500], [1000, 3800, 8500, 16000, 25500], [1050, 3900, 9500, 19500, 32000], [1250, 4800, 11500, 24000, 54000], [1250, 4900, 14000, 41000, 91000], [1450, 5400, 18000, 61000, 135000], [1600, 6400, 25000, 100000, 225000], [1600, 5800, 21000, 76000, 170000], [1650, 7000, 30000, 130000, 285000], [3500, 16000, 59000, 220000, 480000], [3100, 13000, 51000, 210000, 460000], [3700, 16000, 67000, 280000, 630000], [2600, 10000, 39000, 150000, 340000], [3200, 19000, 77000, 320000, 700000], [3100, 18000, 89000, 440000, 970000], [3100, 16500, 76000, 350000, 770000], [2500, 14500, 68000, 320000, 700000], [4700, 21000, 96000, 440000, 970000], [3600, 15000, 66000, 280000, 630000], [7500, 30000, 120000, 480000, 1070000], [8500, 35000, 140000, 580000, 1300000], [9500, 45000, 210000, 990000, 2200000], [9500, 47000, 240000, 1200000, 2600000], [12000, 69000, 390000, 2200000, 5000000]];
const hard = S.filter((st, i) => EARLY_MAX[i].some((m, w) => st.bills[w] > m));
ok(!hard.length, `前三波是爬坡，帳單不超過量出來的數字${hard.map(s => ` ✗${s.id + 1}`)}`);
const NOVICE = { 4: [6500, 11000], 5: [10800, 17000], 6: [10500, 17500], 7: [16000, 25500], 8: [19500, 32000] }; // 第 5～9 關剛離開教學，第 4、5 波照新手量
const wall = Object.keys(NOVICE).filter(i => NOVICE[i].some((m, w) => S[i].bills[w + 3] > m));
ok(!wall.length, `第 5～9 關後兩波不超過新手量出來的數字${wall.map(i => ` ✗${+i + 1}`)}`);
const ramp = S.slice(9, 15).map((st, i) => st.bills[4] / S[8 + i].bills[4]);
ok(ramp.every(r => r > 0.7 && r <= 1.7), `第 9～15 關末波每關不超過 1.7 倍（盤面賺得少的關會低一點）：${ramp.map(r => r.toFixed(2)).join(' ')}`);
const jump = S.filter(st => st.bills[1] > st.bills[0] * 9);
const cliff = S.slice(3).filter(st => st.bills.some((b, i) => i && b > st.bills[i - 1] * 12));
ok(!cliff.length, `每一波都不超過前一波 12 倍${cliff.map(s => ` ✗${s.id + 1}`)}`);
ok(!jump.length, `第二波沒有斷崖（不超過第一波 9 倍）${jump.map(s => ` ✗${s.id + 1}`)}`);

ok(S[29].bills[4] === 5000000, `第 30 關 ${S[29].bills.join('/')}`);
const step = S.slice(24).map((st, i) => st.bills[4] / S[23 + i].bills[4]);
ok(step.every((r, i) => r <= (i === 5 ? 2 : 1.71) && r > 0.6), `第 24 關起末波不會突然跳高、（每關不超過 1.7 倍、第 30 關 2 倍，盤面賺得少的關會低一點）：${step.map(r => r.toFixed(2)).join(' ')}`);
// 一顆珠連撞一整排，每條繩都要算數
api.startStage(6, 'campaign');
const line = Array.from({ length: 8 }, (_, i) => ({ id: `t${i}`, x: 60 + i * 100, y: 300, type: i % 2 ? 'saisen' : 'lantern', level: 1 }));
api.run.pegs = line;
const b = { val: 100 };
line.forEach(p => api.partLink(b, p));
ok(Math.abs(b.val / (100 * api.LINK_MUL ** 7) - 1) < 0.02, `七條繩全部算數：幣值 100 → ${b.val}`);
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
