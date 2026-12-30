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
check(a.ACH_CHAINS.length === 30, '30 種成就');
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
check(b.achClaim(st) === st.tiers[1][1] && b.achClaim(st) === st.tiers[2][1] && b.achClaim(st) === 0 && b.save.gems === bg + st.tiers[1][1] + st.tiers[2][1], `依序領 ${st.tiers[1][1]}、${st.tiers[2][1]}，再點不給`);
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

// 奇遇那一排：真的讓珠子掉進袋子
const drop = (api, slot, val = 100) => {
  api.run.balls = []; api.launchFromPlunger(0.6);
  const b = api.run.balls[0]; api.run.balls.length = 1;
  Object.assign(b, { inPlay: true, x: 22 + (557 - 22) / 5 * (slot + 0.5), y: 760, vx: 0, vy: 200, val });
  for (let i = 0; i < 40 && api.run.balls.length; i++) api.stepPhysics(1 / 60);
};
const has = (api, id) => api.achState(by(api, id)).cur;
{
  const x = load(12); x.startStage(3, 'campaign'); x.run.inDraft = false;
  x.run.dropsLeft = 9; drop(x, 2); drop(x, 2); drop(x, 1); drop(x, 2);
  check(has(x, 'streak') === 2, `連中：兩顆進中央、一顆沒進、再一顆進＝2（${has(x, 'streak')}）`);
  drop(x, 2, 9999); check(has(x, 'oneball') >= 9999, `一珠：記下單顆最高 ${has(x, 'oneball')}`);
}
for (const [had, left, want, msg] of [[-1, 1, 1, '最後一顆才湊到帳單'], [1, 1, 0, '本來就夠了'], [-1, 3, 0, '後面還有珠']]) {
  const x = load(12); x.startStage(3, 'campaign'); x.run.inDraft = false;
  x.run.cash = x.currentWaveBill() + had; x.run.dropsLeft = left; drop(x, 2, 100); x.run.dropsLeft = 0; x.checkWaveAdvance();
  check(has(x, 'clutch') === want, `險勝：${msg}＝${want}`);
}
for (const [took, want] of [[false, 1], [true, 0]]) {
  const x = load(12); x.startStage(3, 'campaign');
  if (took) x.applyDraftPick({ kind: 'relic', relic: x.RELICS[0] });
  x.finishRun(true); check(has(x, 'bare') === want, `空手：${took ? '拿過小物不算' : '沒拿小物算一關'}`);
  if (!took) { x.startStage(3, 'campaign'); x.finishRun(true); check(has(x, 'bare') === 1, '空手：同一關只算一次'); }
}
{ let all = 0; const x = load(12); for (const s of [3, 8]) for (let i = 0; i < 40; i++) { x.startStage(s, 'campaign'); const p = x.buildDraftPicks(); if (p.length && p.every(q => q.kind === 'relic')) all++; } check(!all, '空手：補給不會三張都是小物'); }
{ const x = load(12, { storySeen: { prologue: 1, pt_noodle: 1, pt_kid: 1 } }); check(has(x, 'regular') === 2, '熟客：以前收過的禮物也算'); }
{ const x = load(12); x.startStage(3, 'campaign'); x.run.vs = { ctx: 0 }; const s0 = JSON.stringify(x.save.stats); x.featLand(2, 9999, 0); check(JSON.stringify(x.save.stats) === s0, '對戰不算'); }

// 花樣那一排
{
  const x = load(12); x.startStage(3, 'campaign'); x.run.inDraft = false; x.run.dropsLeft = 20;
  for (const s of [0, 1, 2, 3]) drop(x, s);
  check(has(x, 'five') === 0, '五福：四袋還不算'); drop(x, 4); check(has(x, 'five') === 1, '五福：五袋都進算一次');
  for (const s of [0, 1, 2, 3, 4]) drop(x, s);
  check(has(x, 'five') === 1, '五福：同一波只算一次');
  x.featLand(2, 1, 0, 37); check(has(x, 'voyage') === 37, '長旅：記最高連擊');
}
{
  const x = load(12); x.startStage(3, 'campaign'); x.run.inDraft = false; x.run.dropsLeft = 9;
  for (const s of [0, 1, 2]) drop(x, s);
  x.run.cash = x.run.stage.bills[0] * 5.9; x.run.dropsLeft = 0; x.checkWaveAdvance();
  check(has(x, 'rich') === 5, `大賺：5.9 倍算 5 倍（${has(x, 'rich')}）`);
  for (const s of [3, 4]) x.featLand(s, 1, 0);
  check(has(x, 'five') === 0, '五福：過波重新算');
}
{
  const x = load(12, { unlockedMarbles: ['brass', 'glass', 'iron'] });
  const win = (m, sect, part, won = true) => { x.save.equippedMarble = m; x.startStage(3, 'campaign'); x.run.sect = sect; if (part) x.run.pegs.find(p => p.type === 'empty').type = part; x.finishRun(won); };
  win('brass', 'split', ''); check(has(x, 'swap') === 1 && has(x, 'schools') === 0, '各派：只選了牌、沒裝主零件不算');
  win('brass', 'split', 'split'); win('glass', 'mult', 'mult'); win('iron', 'gong', 'gong', false);
  check(has(x, 'swap') === 2, `換手：贏了才算、同一種只算一次（${has(x, 'swap')}）`);
  check(has(x, 'schools') === 2, `各派：贏了才算（${has(x, 'schools')}）`);
  check(by(x, 'schools').tiers.at(-1)[0] === Object.keys(x.SECTS).length, '各派最後一級＝全部流派');
  check(by(x, 'swap').tiers.at(-1)[0] <= x.MARBLES.length, '換手目標做得到');
}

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
