'use strict';

/**
 * 驗證腳本：node verify-levels.js
 * 1. 15 個章節關卡：給定正解合法，且求解器只找到這一組解。
 * 2. 第二、三章關卡的 7 種旋轉／鏡射仍唯一解。
 * 3. 生成器：連續 60 天的每日急件、3 次無盡委託各 14 夜，全部唯一解且正解合法。
 * 4. 劇情欄位：第 1～15 關都有墨丸台詞、勝利台詞與委託人回報；章節過場與終章存在。
 */

const path = require('path');
global.window = global;

const fs = require('fs');
const { STORY_DATA, YOKAI_CATALOG, KEKKAI_LEVELS: levels } = require(path.join(__dirname, 'levels.js'));
const Solver = require(path.join(__dirname, 'solver.js'));
require(path.join(__dirname, 'generator.js'));
const Daily = require(path.join(__dirname, 'daily.js'));

const { satisfiesLevel, solveLevel } = Solver;
let allPass = true;
const fail = (msg) => {
  console.error(msg);
  allPass = false;
};

function checkUnique(level, label) {
  if (!satisfiesLevel(level, level.solution)) return fail(`${label}: FAIL - 正解不符合規則`);
  const sols = solveLevel(level, 2);
  if (sols.length !== 1) return fail(`${label}: FAIL - 解的數量 ${sols.length}`);
  if (JSON.stringify(sols[0]) !== JSON.stringify(level.solution)) return fail(`${label}: FAIL - 求出的解與正解不同`);
  // 不用猜：只靠「假設一格、順著推、出現矛盾就排除」就能推出全盤
  const logic = solveLevel(level, 1, { logicOnly: true });
  if (!logic || !logic.deducible) return fail(`${label}: FAIL - 要用猜的（推到剩 ${logic ? logic.unknown : '?'} 格推不下去）`);
  return true;
}

// 1. 章節關卡
for (const level of levels) {
  const t = Date.now();
  if (checkUnique(level, `Level ${level.id}`)) {
    console.log(`Level ${String(level.id).padStart(2, '0')} [${level.rows}x${level.cols}] ${level.title}: PASS (${Date.now() - t}ms)`);
  }
}

// 1b. 難度曲線：第五、六章每關的「試探次數」下限（logicOnly 的 probes），章尾大妖最難、大嶽丸全遊戲最難
const MIN_PROBES = { 23: 15, 24: 18, 25: 25, 26: 30, 27: 45, 28: 25, 31: 35, 29: 45, 32: 50, 30: 60 };
let maxProbes = 0;
let lastProbes = 0;
for (const level of levels) {
  const res = solveLevel(level, 1, { logicOnly: true });
  const probes = res ? res.probes : 0;
  if (level.id !== 30) maxProbes = Math.max(maxProbes, probes);
  else lastProbes = probes;
  const floor = MIN_PROBES[level.id];
  if (floor && probes < floor) fail(`Level ${level.id}: FAIL - 太簡單（試探 ${probes} 次，下限 ${floor}）`);
}
if (lastProbes <= maxProbes) fail(`Level 30: FAIL - 最終關不是全遊戲最難（${lastProbes} ≤ ${maxProbes}）`);
console.log(`Difficulty floors checked（最終關試探 ${lastProbes} 次，其他關最多 ${maxProbes} 次）`);

// 2. 旋轉／鏡射
let transforms = 0;
for (const level of levels) {
  if ((level.chapter || 1) < 2) continue;
  for (let k = 1; k < 8; k++) {
    checkUnique(Daily.transformLevel(level, k), `Transform k=${k} of level ${level.id}`);
    transforms++;
  }
}
console.log(`Transforms checked: ${transforms}`);

// 3. 生成器
const dateKey = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
let genMax = 0;
for (let i = 0; i < 60; i++) {
  const key = dateKey(new Date(2026, 11, 1 + i));
  const t = Date.now();
  const { level } = Daily.buildDailyLevel(levels, key);
  genMax = Math.max(genMax, Date.now() - t);
  checkUnique(level, `Daily ${key}`);
  const again = Daily.buildDailyLevel(levels, key).level;
  if (JSON.stringify(again) !== JSON.stringify(level)) fail(`Daily ${key}: FAIL - 同一天產生的題目不一致`);
}
for (const seed of [1, 424242, 2026120]) {
  for (let stage = 1; stage <= 14; stage++) {
    const t = Date.now();
    const level = Daily.buildEndlessLevel(seed, stage);
    genMax = Math.max(genMax, Date.now() - t);
    checkUnique(level, `Endless seed=${seed} stage=${stage}`);
  }
}
console.log(`Generated puzzles checked: ${60 + 42}（單題生成最久 ${genMax}ms）`);

// 4. 結緣符：生成題裡要真的出現，且旋轉後仍成立
let linkLevels = 0;
let cutLinks = 0;
for (let i = 0; i < 60; i++) {
  const level = Daily.buildDailyLevel(levels, dateKey(new Date(2026, 11, 1 + i))).level;
  if (!(level.links || []).length) continue;
  linkLevels++;
  cutLinks += level.links.filter((lk) => lk.same === false).length;
  for (const lk of level.links) {
    const d = Math.abs(lk.a[0] - lk.b[0]) + Math.abs(lk.a[1] - lk.b[1]);
    if ((lk.a[0] !== lk.b[0] && lk.a[1] !== lk.b[1]) || d < 2 || d > 4) fail(`Daily link ${JSON.stringify(lk)}: FAIL - 紅繩要在同一列或同一行、相距 2～4 格`);
    if ((level.clues || []).some((cl) => (cl.r === lk.a[0] && cl.c === lk.a[1]) || (cl.r === lk.b[0] && cl.c === lk.b[1]))) fail('Daily link: FAIL - 繩結格不能有數字符');
  }
  if (linkLevels <= 3) for (let k = 1; k < 8; k++) checkUnique(Daily.transformLevel(level, k), `Link transform k=${k}`);
}
if (linkLevels < 10 || cutLinks < 1) fail(`Links: FAIL - 60 天只有 ${linkLevels} 天有結緣符、斷緣符 ${cutLinks} 張`);
console.log(`Link puzzles checked: ${linkLevels} 天（斷緣符 ${cutLinks} 張）`);

if (Daily.previousDateKey('2027-01-01') !== '2026-12-31' || Daily.previousDateKey('2028-03-01') !== '2028-02-29') {
  fail('previousDateKey: FAIL');
}

// 4. 劇情
for (const level of levels) {
  for (const f of ['catLine', 'catWinLine', 'aftermath']) {
    if (!level[f]) fail(`Level ${level.id}: FAIL - 缺少 ${f}`);
  }
}
for (const k of ['ch1Epilogue', 'ch2Epilogue', 'ch3Epilogue', 'ch4Prologue', 'ch4Epilogue', 'ch5Prologue', 'ch5Epilogue', 'ch6Prologue']) {
  const slides = Array.isArray(STORY_DATA[k]) ? STORY_DATA[k] : [STORY_DATA[k]];
  if (!slides.length || slides.some((x) => !x || !x.text)) fail(`STORY_DATA.${k}: FAIL - 缺少`);
}
if (!Array.isArray(STORY_DATA.finale) || STORY_DATA.finale.length === 0) fail('STORY_DATA.finale: FAIL - 缺少終章');
if (!Array.isArray(STORY_DATA.ch2Prologue) || STORY_DATA.ch2Prologue.length === 0) fail('STORY_DATA.ch2Prologue: FAIL - 缺少第二章序章');
for (const level of levels) {
  if (level.chapter >= 2 && !(Array.isArray(level.intro) && level.intro.length)) fail(`Level ${level.id}: FAIL - 第二、三章缺少開場簡訊`);
}

// 5. 妖怪：每關的妖怪都在圖鑑裡、每隻都有圖、生成器知道牠的大小；第二章不重複出場
const Gen = require(path.join(__dirname, 'generator.js'));
const catIds = new Set(YOKAI_CATALOG.map((y) => y.id));
for (const level of levels) {
  if (level.yokai && !catIds.has(level.yokai.id)) fail(`Level ${level.id}: FAIL - 妖怪 ${level.yokai.id} 不在圖鑑`);
}
for (const y of YOKAI_CATALOG) {
  // 沒有畫像的妖怪 img 留空（畫面只顯示名字）；有填就必須存在
  if (y.img && !fs.existsSync(path.join(__dirname, y.img))) fail(`Yokai ${y.id}: FAIL - 找不到圖 ${y.img}`);
  if (!y.taunt || !y.sealLine) fail(`Yokai ${y.id}: FAIL - 缺少現身或封印台詞`);
  if (!Gen.YOKAI_SIZES[y.id]) fail(`Yokai ${y.id}: FAIL - 生成器沒有大小設定`);
}
for (const ch of [2, 3, 4, 5, 6]) {
  // 雙妖同陣關是複習關，妖怪可以跟前面重複
  const ids = levels.filter((l) => l.chapter === ch && !l.yokai2).map((l) => l.yokai.id);
  const earlier = new Set(levels.filter((l) => l.chapter < ch).map((l) => l.yokai.id));
  if (new Set(ids).size !== ids.length || ids.some((id) => earlier.has(id))) fail(`第 ${ch} 章妖怪重複：${ids.join(',')}`);
}

// 6. 妖術：第三章每關與所有大妖都有妖術；每條妖術單獨生成 8 題，皆唯一解且正解不違規
for (const level of levels) {
  const great = (YOKAI_CATALOG.find((y) => y.id === level.yokai.id) || {}).rank === '大妖';
  if ((level.chapter >= 3 || great) && !Solver.getRule(level)) fail(`Level ${level.id}: FAIL - 沒有妖術`);
}
const ruleIds = Object.keys(Solver.YOKAI_RULES);
for (const id of ruleIds) {
  const big = Gen.YOKAI_SIZES[id] >= 3 ? 7 : 6;
  let made = 0;
  for (let k = 0; k < 8; k++) {
    const lv = Gen.generatePuzzle(Daily.createRng(Daily.hashSeed(`rule-${id}-${k}`)), { rows: big, cols: big, yokaiId: id, cats: 2, torii: 1, water: 1, liars: 1, fill: 0.45, keepRatio: 0.2 });
    if (!lv) continue;
    made++;
    if (Solver.ruleViolations(lv, lv.solution).length) fail(`Rule ${id} #${k}: FAIL - 正解違反妖術`);
    checkUnique(lv, `Rule ${id} #${k}`);
    if (id === 'tengu' && !(lv.fogCells || []).length) fail(`Rule tengu #${k}: FAIL - 沒有霧`);
  }
  if (made < 6) fail(`Rule ${id}: FAIL - 8 次只生成 ${made} 題`);
}
console.log(`Yokai rules checked: ${ruleIds.join(', ')}`);

// 7. 雙妖同陣：每組可共存的配對各生成一題，兩隻都在圈內、兩條妖術都滿足、唯一解且不用猜
let pairCount = 0;
for (const a of Gen.PAIRABLE) {
  for (const b of Gen.PAIRABLE) {
    if (!Gen.pairOk(a, b)) continue;
    const size = (Gen.YOKAI_SIZES[a] >= 2 || Gen.YOKAI_SIZES[b] >= 2) ? 7 : 6;
    const lv = Gen.generatePuzzle(Daily.createRng(Daily.hashSeed(`pair-${a}-${b}`)), { rows: size, cols: size, yokaiId: a, yokaiId2: b, cats: 2, torii: 1, water: 1, liars: 0, fill: 0.45, keepRatio: 0.2 });
    if (!lv || !lv.yokai2) { fail(`Pair ${a}+${b}: FAIL - 生不出雙妖題`); continue; }
    if (Solver.ruleViolations(lv, lv.solution).length) fail(`Pair ${a}+${b}: FAIL - 正解違反妖術`);
    checkUnique(lv, `Pair ${a}+${b}`);
    pairCount++;
  }
}
console.log(`Yokai pairs checked: ${pairCount}`);

if (!allPass) process.exit(1);
console.log(`\nAll ${levels.length}/${levels.length} levels verified: unique single-loop solutions, all solvable without guessing.`);
