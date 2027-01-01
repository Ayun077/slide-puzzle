// 落袋大數字與「這一波最賺的零件」：同時只有一個數字、記帳不影響賺到的錢
// 用法：node sim/part-pay.test.mjs [舊版 game.js]（給舊版就逐顆比對賺的錢完全相同）
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const make = src => loadShowaHeadless(src, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
const KEYS = ['gold', 'split', 'mult', 'piggy', 'magnet', 'recycle', 'gong', 'abacus', 'fan', 'torii', 'omikuji', 'saisen', 'dohyo', 'lantern'];

// 14 種零件輪流裝滿整台，打很多顆：回傳逐顆的錢，並檢查記帳
function play(src, check) {
  const real = Math.random; Math.random = seeded(20261222);
  const log = [], earners = new Set(); let over = 0, sums = 0;
  try {
    const api = make(src);
    for (let n = 0; n < 28; n++) {
      api.startStage(3 + (n % 25), 'campaign');
      const run = api.run;
      run.stage = { ...run.stage, bills: run.stage.bills.map(() => 1e12) };
      run.pegs.filter(p => p.type === 'empty' || p.type === 'basic').forEach((p, i) => { p.type = KEYS[(i + n) % KEYS.length]; p.level = 1 + ((i + n) % 3); if (p.level === 3) p.branch = n % 2 ? 'a' : 'b'; });
      const c0 = run.cash;
      for (let k = 0; k < 8; k++) {
        run.dropsLeft = 50;
        api.launchFromPlunger(0.3 + Math.random() * 0.65);
        for (let t = 0; run.balls.length && t < 1800; t++) { api.stepPhysics(1 / 60); if (check) sums = Math.max(sums, (run.landSums || []).length); }
        run.balls.length = 0;
        log.push(run.cash);
      }
      if (check) {
        const by = Object.values((run.pegPay || { by: {} }).by), sum = by.reduce((a, e) => a + e.sum, 0);
        by.forEach(e => { if (e.sum > 0) earners.add(e.type); });
        if (sum > run.cash - c0 + 1) over += 1;
      }
    }
  } finally { Math.random = real; }
  return { log, earners, over, sums };
}
const now = play(GAME, true);
ok(now.over === 0, '零件記的帳加起來不超過真的賺到的錢');
ok(KEYS.every(k => now.earners.has(k)), `14 種零件都記得到錢${KEYS.filter(k => !now.earners.has(k)).map(k => ` 缺 ${k}`).join('')}`);
ok(now.sums === 1, `同時最多一個落袋數字（${now.sums}）`);
if (process.argv[2]) {
  const old = play(readFileSync(process.argv[2], 'utf8'), false);
  ok(old.log.length === now.log.length && old.log.every((v, i) => v === now.log[i]), `跟舊版逐顆比對，${now.log.length} 顆的錢完全相同`);
}

const api = make(GAME);
api.startStage(3, 'campaign');
const run = api.run;
run.landSums = [];
api.spawnLanding(2, 5325, 24, false, { n: 0 });
ok(run.landSums.length === 1 && api.landNote(run.landSums[0]) === '', '只有金額，不寫算式');
api.spawnLanding(3, 2122, 13, false, { n: 0 });
ok(run.landSums.length === 1 && run.landSums[0].total === 7447 && run.landSums[0].slot === 2, '第二顆併進同一個數字，位置留在比較大的那袋');
api.spawnLanding(0, 0, 0, false, { n: 0 });
ok(run.landSums[0].total === 7447, '落空不蓋掉正在跳的錢');
run.landSums[0].t = 9;
ok(api.landShown(run.landSums[0]) === 7447, '最後停在總額');
api.stepPhysics(1 / 60);
ok(run.landSums.length === 0, '時間到就收掉');

run.pegPay = null;
ok(api.payBest() === null, '沒有零件賺錢就不亮');
const holes = run.pegs.filter(p => p.type === 'empty').slice(0, 2);
holes.forEach(p => { p.type = 'gold'; });
run.pegPay = { wave: run.wave, by: { [holes[0].id]: { type: 'gold', sum: 80 }, [holes[1].id]: { type: 'gold', sum: 300.4 } } };
ok(api.payBest().id === holes[1].id && api.payBest().sum === 300, '亮的是賺最多的那個');
run.waveGot = { wave: run.wave, sum: 1000 };
ok(api.paySum().parts === 380 && api.paySum().all === 1000, '零件一共賺多少、這一波共進帳多少');
run.waveGot.sum = 100;
ok(api.paySum().parts === 100, '零件賺的不會寫得比這一波還多');
run.wave += 1;
ok(api.paySum() === null, '換波：零件合計也重新算');
ok(api.payBest() === null, '換波重新算');
console.log(bad ? `FAIL ${bad}` : 'PASS');
process.exit(bad ? 1 : 0);
