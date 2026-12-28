// 本週名台：換週、每段只領一次、個人改造不生效、五波打滿
// node sim/weekly.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };

// gems 一定要給：loadSave 看到 p.gems 是數字才會合併這份存檔
const load = (save = {}) => loadShowaHeadless(GAME, HTML, {
  save: { tutorialDone: true, playerName: 'test', gems: 9999, clearedStages: [...Array(29).keys()], ...save }
});

// ---- 1. 換台時間：台灣時間星期一零點 ----
{
  const api = load();
  const TW = (y, mo, d, h = 0, mi = 0) => Date.UTC(y, mo - 1, d, h - 8, mi); // 台灣時間 → UTC 毫秒
  const sunLate = api.weekInfo(TW(2026, 12, 13, 23, 59)); // 2026-12-13 是星期日
  const monZero = api.weekInfo(TW(2026, 12, 14, 0, 0));   // 2026-12-14 星期一
  const monLate = api.weekInfo(TW(2026, 12, 20, 23, 59)); // 下個星期日深夜
  check(sunLate.key === '2026-12-07', `星期日深夜還是上一台（${sunLate.key}）`);
  check(monZero.key === '2026-12-14', `星期一零點換台（${monZero.key}）`);
  check(monLate.key === '2026-12-14' && monLate.idx === monZero.idx, '整個星期都是同一台');
  check(monZero.idx === sunLate.idx + 1, '週次連號');
  check(Math.abs(monZero.endsAt - TW(2026, 12, 21, 0, 0)) < 1000, '結束時間是下個星期一零點');
}

// ---- 2. 每週設定：同一週固定、不同週會換，達標分數遞增 ----
{
  const api = load();
  const DAY = 864e5;
  const t = Date.UTC(2026, 11, 14, 3);
  const a = api.getWeekConfig(t), a2 = api.getWeekConfig(t + 3 * DAY), b = api.getWeekConfig(t + 7 * DAY);
  check(a.stage.id === a2.stage.id && a.marble.id === a2.marble.id && a.rule.id === a2.rule.id
    && a.relics.join() === a2.relics.join(), '同一週的盤面、彈珠、規則、御守都一樣');
  check(a.relics.length === 2 && new Set(a.relics).size === 2, `每週固定送 2 個御守（${a.relics.join('、')}）`);
  check(b.rule.id !== a.rule.id, `下一週換規則（${a.rule.name} → ${b.rule.name}）`);
  check(a.tiers.length === 3 && a.tiers[0] < a.tiers[1] && a.tiers[1] < a.tiers[2], `三段目標遞增（${a.tiers.join(' / ')}）`);
  check(a.tiers.every(x => x % 500 === 0 && x >= 500), '目標都湊整到 500 的倍數');
  // 30 週內不重複同一張盤
  const seen = new Set();
  for (let i = 0; i < 30; i++) seen.add(api.getWeekConfig(t + i * 7 * DAY).stage.id);
  check(seen.size === 30, `連續 30 週的盤面都不一樣（${seen.size} 張）`);
}

// ---- 3. 達標分數係數：跑模擬跑出來的真值，不能留暫定的空表 ----
{
  const api = load();
  const F = api.WEEK_FIT;
  check(F.base > 0, `base = ${F.base}`);
  check(Array.isArray(F.stage) && F.stage.length === api.STAGES.length && F.stage.every(v => v > 0),
    `每張盤都有係數（${F.stage.length}/${api.STAGES.length}）`);
  check(api.MARBLES.every(m => F.marble[m.id] > 0), '每顆彈珠都有係數');
  check(api.WEEK_RULES.every(r => F.rule[r.id] > 0), '每條規則都有係數');
  check(F.tier.length === 3 && F.tier[0] < F.tier[1] && F.tier[1] < F.tier[2], `三段倍率遞增（${F.tier.join(' / ')}）`);
}

// ---- 4. 本週的個人紀錄：換週歸零 ----
{
  const api = load();
  const ws = api.weekState();
  ws.best = 12345; ws.got = 2;
  check(api.weekState().best === 12345, '同一週保留紀錄');
  api.save.week.key = '2000-01-03'; // 假裝是很久以前那一週
  const fresh = api.weekState();
  check(fresh.best === 0 && fresh.got === 0 && fresh.key === api.weekInfo().key, '換週後最高營收與已領段數都歸零');
}

// ---- 5. 個人改造、名物、御守、回饋彈珠都不算 ----
{
  const api = load({
    upgrades: { wrenchUses: 3, tulipBoost: 3, nudgeCap: 3, edgeSpring: 2, starForge: 3, draftSlots: 2, extraDrops: 3, startRelic: 2, magnetField: 3, tulipOpening: 3, discountDraft: 2, feeRebate: 3, linkReach: 2, doubleDraft: 2, lossRefund: 3 },
    artifacts: ['art_sakurajima'],
    unlockedMarbles: ['brass', 'shogun', 'goyo'],
    equippedMarble: 'goyo',
    marbleLv: { brass: 3, shogun: 3, goyo: 3 },
    giftParts: ['senryo', 'raiko']
  });
  const wk = api.getWeekConfig();
  const U = api.WEEK_UPS;
  const gemsBefore = api.save.gems;
  api.startStage(wk.stage.id, 'weekly');
  const run = api.run;
  check(run.stage.id === wk.stage.id, `盤面照本週指定（${run.stage.name || run.stage.id}）`);
  check(run.marble.id === wk.marble.id, `彈珠照本週指定（${run.marble.id}，不是自己裝的 goyo）`);
  check(!run.marble.lv || run.marble.lv === 1, '自己磨的彈珠等級不算');
  const charm = id => (run.relics || []).filter(r => r === id).length; // 本週指定的御守也可能多給珠、多給拍台
  check(run.dropsLeft === 5 + U.extraDrops + (wk.rule.drops || 0) + charm('tanuki_drum'),
    `彈珠數照公定改造（${run.dropsLeft} = 5 + ${U.extraDrops}${wk.rule.drops ? ` + ${wk.rule.drops}` : ''}）`);
  check(run.nudgesLeft === 2 + U.nudgeCap + (wk.rule.nudges || 0) + charm('oni_gawara'),
    `拍台次數照公定改造（${run.nudgesLeft}）`);
  // 本週指定彈珠是開元方孔錢時，彈珠本身多給 1 次拔釘（人人相同）
  check(run.wrenchLeft === 1 + U.wrenchUses + (wk.marble.id === 'brass' ? 1 : 0), `拔釘次數照公定改造（${run.wrenchLeft}）`);
  check((run.relics || []).length === 2, `開局只有本週指定的 2 個御守（${(run.relics || []).length} 個）`);
  check(!run.inventory.senryo && !run.inventory.raiko, '回饋限定零件不帶進來');
  const other = load(); // 什麼都沒有的玩家
  other.startStage(wk.stage.id, 'weekly');
  const sum = inv => Object.values(inv).reduce((a, b) => a + b, 0);
  check([run, other.run].every(r => sum(r.inventory) === 4 + (wk.rule.parts || 0) && r.inventory.split >= 2 && r.inventory.gold >= 1 && r.inventory.mult >= 1), `開局零件全員一樣多（${sum(run.inventory)} 個；規則送的那幾個種類是抽的）`);
  check(run.mutator === wk.rule, `規則就是本週規則（${wk.rule.name}）`);
  check(api.stageEntryFee(run.stage) > 0 && api.save.gems === gemsBefore,
    `不收入場費（這台主線入場需 ${api.stageEntryFee(run.stage)} 錠，本週名台金錠沒少）`);
}

// ---- 6. 五波打滿、不會中途破產 ----
{
  const api = load();
  const wk = api.getWeekConfig();
  api.startStage(wk.stage.id, 'weekly');
  const run = api.run;
  check(run.week && run.week.key === wk.key, 'run 帶著本週設定');
  // 一毛錢都不賺，照樣要推進到第五波才結束
  let guard = 0;
  while (!run.gameOver && guard++ < 400) {
    run.cash = 0;
    run.balls.length = 0;
    run.dropsLeft = 0;
    api.checkWaveAdvance();
  }
  check(run.wave === api.WEEK_WAVES, `零營收也打滿 ${run.wave} 波（目標 ${api.WEEK_WAVES}）`);
  check(run.gameOver, '第五波打完才結束');
}

// ---- 7. 三段目標各只領一次，換週才會重來 ----
{
  const api = load();
  const wk = api.getWeekConfig();
  const R = api.WEEK_REWARDS;
  const playTo = cash => {
    api.startStage(wk.stage.id, 'weekly');
    api.run.cash = cash;
    api.run.wave = api.WEEK_WAVES;
    const before = api.save.gems;
    api.finishRun(true);
    return api.save.gems - before;
  };
  const g1 = playTo(wk.tiers[0]);
  check(g1 === R[0], `第一次過第一段領 ${g1} 錠（應為 ${R[0]}）`);
  const g1b = playTo(wk.tiers[0]);
  check(g1b === 0, '同一段再打一次不再給');
  const g23 = playTo(wk.tiers[2]);
  check(g23 === R[1] + R[2], `一口氣過到第三段補發 ${g23} 錠（應為 ${R[1] + R[2]}）`);
  check(api.weekState().got === 3, '三段都領完');
  const g4 = playTo(wk.tiers[2] * 10);
  check(g4 === 0, '領滿之後再高分也不給金錠');
  check(api.weekState().best === wk.tiers[2] * 10, `本週最高營收有更新（$${api.weekState().best}）`);
  // 換週重來
  api.save.week.key = '2000-01-03';
  const g5 = playTo(wk.tiers[0]);
  check(g5 === R[0], '換週後第一段可以再領一次');
}

console.log(fail === 0 ? '\n全部通過' : `\n失敗 ${fail} 項`);
process.exit(fail === 0 ? 0 : 1);
