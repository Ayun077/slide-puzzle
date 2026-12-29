// 每日番付帳單：照進度變難、照盤面加減、當天定下來不變；末波要比亂打的機器人賺的多（以前 8,800，誰都過）
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), G = readFileSync(new URL('game.js', R), 'utf8'), H = readFileSync(new URL('index.html', R), 'utf8');
const load = n => loadShowaHeadless(G, H, { save: { tutorialDone: true, playerName: 't', gems: 9e6, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()] } });
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'OK ' : 'NG '} ${t}`); if (!c) bad++; };
const a = load(16);
let up = true, wave = true;
for (let s = 0; s < 30; s++) for (let n = 0; n <= 30; n++) { const b = a.dailyBills(n, s); if (b.length !== 4 || b.some(v => !(v > 0) || v % 5)) wave = false; if (b.some((v, w) => w && v <= b[w - 1])) wave = false; if (n && b.some((v, w) => v < a.dailyBills(n - 1, s)[w])) up = false; }
ok(wave, '每一關四波都是正整數、一波比一波多'); ok(up, '過越多關帳單越高，不會倒退');
ok(a.dailyBills(30, 2)[3] > 200000 && a.dailyBills(5, 2)[3] < 20000, '全破的人末波二十萬以上，新手不到兩萬');
const dc = a.getDailyConfig(), was = dc.bills.join(); a.save.clearedStages.push(16, 17, 18); ok(a.getDailyConfig().bills.join() === was, '當天過了新的關也不會換帳單');
a.startStage(dc.stage.id, 'daily'); ok(a.run.dayBills.join() === was, '開打用的就是今天的帳單');
process.exit(bad ? 1 : 0);
