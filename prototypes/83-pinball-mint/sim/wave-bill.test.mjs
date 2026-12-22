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
ok(S.slice(6, 9).every(st => steep(st) > 30), `瀨戶末波是首波的 ${S.slice(6, 9).map(s => Math.round(steep(s)))} 倍`);
ok(S.slice(4, 6).every(st => steep(st) > 25), `四國後兩關末波是首波的 ${S.slice(4, 6).map(s => Math.round(steep(s)))} 倍`);

const late = st => st.bills[4] / st.bills[3]; // 前三波另外訂，後段陡不陡只看第 4、5 波
ok(late(S[3]) < late(S[4]), `第 4 關連動還沒開放，後段不拉高（末波是第四波的 ${late(S[3]).toFixed(1)} 倍，第 5 關 ${late(S[4]).toFixed(1)} 倍）`);
const EARLY_MAX = [[280, 850, 1650], [470, 1200, 2480], [320, 840, 1520], [500, 2500, 5700], [500, 1900, 5900], [1100, 3500, 11000], [700, 6120, 20000], [1350, 5500, 23000], [1050, 6800, 19000], [2000, 8300, 22000, 43000, 85000], [1550, 7900, 23000, 46000, 95000], [2150, 7300, 23000, 49000, 105000], [2000, 12000, 53000, 110000, 260000], [2050, 11000, 43000, 92000, 200000], [2050, 11000, 49000, 110000, 250000], [3500, 19000, 79000, 170000, 400000], [3200, 13000, 39000, 78000, 160000], [3800, 17000, 50000, 130000, 300000], [2600, 11000, 31000, 68000, 170000], [3200, 20000, 75000, 190000, 430000], [3100, 19000, 65000, 165000, 390000], [3100, 19000, 52000, 110000, 260000], [2500, 15000, 43000, 110000, 260000], [4700, 20000, 58000, 150000, 380000], [3600, 15000, 52000, 175000, 620000], [9700, 18000, 68000, 260000, 1000000], [9800, 16000, 75000, 350000, 1620000], [9600, 26000, 95000, 500000, 2550000], [12400, 22000, 180000, 1000000, 4500000], [16000, 29000, 240000, 1200000, 5500000]];
const hard = S.filter((st, i) => EARLY_MAX[i].some((m, w) => st.bills[w] > m));
ok(!hard.length, `前三波是爬坡，帳單不超過量出來的數字${hard.map(s => ` ✗${s.id + 1}`)}`);
const NOVICE = { 4: [14500, 25000], 5: [20500, 30500], 6: [35500, 54000], 7: [30500, 50000], 8: [36000, 70000] }; // 第 5～9 關剛離開教學，第 4、5 波照新手量
const wall = Object.keys(NOVICE).filter(i => NOVICE[i].some((m, w) => S[i].bills[w + 3] > m));
ok(!wall.length, `第 5～9 關後兩波不超過新手量出來的數字${wall.map(i => ` ✗${+i + 1}`)}`);
const jump = S.filter(st => st.bills[1] > st.bills[0] * 9);
const cliff = S.slice(3).filter(st => st.bills.some((b, i) => i && b > st.bills[i - 1] * 12));
ok(!cliff.length, `每一波都不超過前一波 12 倍${cliff.map(s => ` ✗${s.id + 1}`)}`);
ok(!jump.length, `第二波沒有斷崖（不超過第一波 9 倍）${jump.map(s => ` ✗${s.id + 1}`)}`);

ok(S[29].bills[4] === 5500000 && S[16].bills[4] === 160000, `第 30 關 ${S[29].bills.join('/')}`);
const step = S.slice(24).map((st, i) => st.bills[4] / S[23 + i].bills[4]);
ok(step.every((r, i) => r > 1 && r < (i === 4 ? 1.8 : 1.7)), `第 24 關起末波一關比一關高、不超過 1.7 倍（第 29 關盤面多賺約八成，放寬到 1.8 倍）：${step.map(r => r.toFixed(2)).join(' ')}`);

// 一顆珠連撞一整排，每條繩都要算數
api.startStage(6, 'campaign');
const line = Array.from({ length: 8 }, (_, i) => ({ id: `t${i}`, x: 60 + i * 100, y: 300, type: i % 2 ? 'saisen' : 'lantern', level: 1 }));
api.run.pegs = line;
const b = { val: 100 };
line.forEach(p => api.partLink(b, p));
ok(Math.abs(b.val / (100 * api.LINK_MUL ** 7) - 1) < 0.02, `七條繩全部算數：幣值 100 → ${b.val}`);
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
