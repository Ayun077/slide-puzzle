// 成就分級與通行證免費線金錠
// node sim/achievement.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const load = (n, extra = {}) => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 100, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()], ...extra } });

const a = load(0);
console.log(`   ${a.ACH_CHAINS.length} 種、共 ${a.ACH_TOTAL} 級、總金錠 ${a.ACH_CHAINS.reduce((s, c) => s + c.tiers.reduce((x, t) => x + t[1], 0), 0)}`);
check(a.ACH_CHAINS.length === 20, '20 種成就');
check(a.ACH_RACKS.flatMap(r => r[1]).sort().join() === a.ACH_CHAINS.map(c => c.id).sort().join() && a.ACH_CHAINS.every(c => a.ACH_TAG[c.id]), '木札牆：每種成就剛好掛一塊');
check(a.ACH_CHAINS.every(c => c.tiers.every((t, i) => !i || (t[0] > c.tiers[i - 1][0] && t[1] > c.tiers[i - 1][1]))), '每種的目標與金錠都越後面越高');
const ids = a.ACH_CHAINS.flatMap(c => c.tiers.map(t => t[2] || `${c.id}:${t[0]}`));
check(new Set(ids).size === ids.length, '每一級的 id 不重複');
const by = (api, id) => api.ACH_CHAINS.find(c => c.id === id);
check(a.achReadyN() === 0 && a.achClaimAll() === 0 && a.save.gems === 100, '新存檔沒有東西可領');
check(by(a, 'relics').tiers.at(-1)[0] === a.RELICS.length, '御守最後一級＝全部御守');
check(by(a, 'marbles').tiers.at(-1)[0] === a.MARBLES.length, '彈珠最後一級＝全部彈珠');
check(by(a, 'polish').tiers.at(-1)[0] <= a.MARBLES.length * a.MARBLE_LV_MAX, '研磨目標做得到');
check(by(a, 'keeps').tiers.at(-1)[0] === a.ARTIFACT_SETS.reduce((s, x) => s + x.pieces.length, 0), '名物最後一級＝全部名物');

// 舊玩家：領過的不重發，後面的級照進度補
const b = load(16, { claimedAch: ['ach_first', 'ach_alljapan'] });
const st = by(b, 'stage');
check(b.achState(st).ready === 2 && b.achState(st).goal === 5, '舊玩家過 16 關：第 1、15 關那兩級算領過，5、10 關可領');
const bg = b.save.gems;
check(b.achClaim(st) === 60 && b.achClaim(st) === 120 && b.achClaim(st) === 0 && b.save.gems === bg + 180, '依序領 60、120，再點不給');
check(b.achState(st).goal === 20, '下一個目標是 20 關');

// 打珠、過波有累計
const c = load(3);
c.startStage(0, 'campaign');
const w0 = c.save.stats.waves;
c.run.cash = 9e6; c.run.dropsLeft = 0; c.run.balls = [];
c.checkWaveAdvance();
check(c.save.stats.waves === w0 + 1, '過波有累計');
const d = load(3);
d.startStage(0, 'campaign');
d.launchFromPlunger(0.6);
check(d.save.stats.balls === 1, '打珠有累計');

// 通行證
let prev = 0;
for (const n of [1, 10, 15, 20, 25, 30]) {
  const p = load(n), sum = [0, 1, 2, 3, 5, 6, 7, 8].reduce((s, i) => s + p.passFree(i), 0);
  console.log(`   過 ${n} 關：免費線八階金錠共 ${sum}（原本 390），目前入場費 ${p.STAGE_ENTRY_FEES[Math.min(29, n)]}`);
  check(sum >= prev && sum >= 1000, `過 ${n} 關整季至少 1000 錠且不比前面少`);
  prev = sum;
}
const now = new Date(), season = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
const e = load(30, { pass: { season, pts: 300, paid: false, f: [0, 1], p: [] } });
const diff = e.passFree(0) + e.passFree(1) - 60;
const eg = e.save.gems;
check(e.passTopUp() === diff && e.save.gems === eg + diff, `這季領過兩階的補差額 ${diff} 錠`);
check(e.passTopUp() === 0 && e.save.gems === eg + diff, '只補一次');
// 今日懸賞：每天隨機抽三張，所以固定拿獎勵最低和最高的題組來比，結果才不會看日期
const z = load(0), today = (z.getDailyQuests(), z.save.dailyQ.date);
const LOW = ['q_balls', 'q_merge', 'q_lucky'], HIGH = ['q_clear', 'q_double', 'q_daily'];
prev = 0;
for (const n of [0, 1, 10, 15, 20, 25, 30]) {
  const total = ids => load(n, { dailyQ: { date: today, ids, mb: '' } }).getDailyQuests().reduce((s, x) => s + x.reward, 0);
  const low = total(LOW), high = total(HIGH), fee = e.STAGE_ENTRY_FEES[Math.min(29, n)];
  console.log(`   過 ${n} 關：今日懸賞三張共 ${low}～${high} 錠，目前入場費 ${fee}`);
  check(low >= prev && low >= 180 && low < high && (fee < 300 || high <= fee), `過 ${n} 關懸賞不比前面少，後期不超過一場入場費`);
  prev = low;
}
process.exit(fail ? 1 : 0);
