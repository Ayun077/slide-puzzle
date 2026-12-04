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

const { STORY_DATA, KEKKAI_LEVELS: levels } = require(path.join(__dirname, 'levels.js'));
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
  return true;
}

// 1. 章節關卡
for (const level of levels) {
  const t = Date.now();
  if (checkUnique(level, `Level ${level.id}`)) {
    console.log(`Level ${String(level.id).padStart(2, '0')} [${level.rows}x${level.cols}] ${level.title}: PASS (${Date.now() - t}ms)`);
  }
}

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

if (Daily.previousDateKey('2027-01-01') !== '2026-12-31' || Daily.previousDateKey('2028-03-01') !== '2028-02-29') {
  fail('previousDateKey: FAIL');
}

// 4. 劇情
for (const level of levels) {
  for (const f of ['catLine', 'catWinLine', 'aftermath']) {
    if (!level[f]) fail(`Level ${level.id}: FAIL - 缺少 ${f}`);
  }
}
for (const k of ['ch1Epilogue', 'ch2Epilogue']) {
  if (!STORY_DATA[k] || !STORY_DATA[k].text) fail(`STORY_DATA.${k}: FAIL - 缺少`);
}
if (!Array.isArray(STORY_DATA.finale) || STORY_DATA.finale.length === 0) fail('STORY_DATA.finale: FAIL - 缺少終章');

if (!allPass) process.exit(1);
console.log(`\nAll ${levels.length}/${levels.length} levels verified with unique single-simple-loop solutions.`);
