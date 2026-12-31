'use strict';

/**
 * 驗證腳本：node verify-levels.js
 * 1. 主線 100 關（tools/build-levels.js 產生）：給定正解合法、求解器只找到這一組解、不用猜。
 * 1b. 編排：10 章 × 10 關、100 隻妖怪不重複、每章第 10 關是大妖、最終關 10×10 且全遊戲最難、後段比前段難。
 * 2. 抽樣關卡的 7 種旋轉／鏡射仍唯一解。
 * 3. 生成器：連續 60 天的每日急件、3 次無盡委託各 14 夜，全部唯一解且正解合法。
 * 4. 劇情欄位：每關都有墨丸台詞、勝利台詞與委託人回報；章節過場與終章存在。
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

// 1b. 編排與難度曲線
if (levels.length !== 100) fail(`關卡數 ${levels.length}，應為 100`);
levels.forEach((l, i) => { if (l.id !== i + 1) fail(`Level ${l.id}: FAIL - 編號應為 ${i + 1}`); });
const probesOf = (level) => { const res = solveLevel(level, 1, { logicOnly: true }); return res ? res.probes : 0; };
const probes = levels.map(probesOf);
const chAvg = [];
for (let ch = 1; ch <= 10; ch++) {
  const idx = levels.map((l, i) => (l.chapter === ch ? i : -1)).filter((i) => i >= 0);
  if (idx.length !== 10) fail(`第 ${ch} 章有 ${idx.length} 關，應為 10`);
  chAvg.push(idx.reduce((a, i) => a + probes[i], 0) / (idx.length || 1));
}
const lastProbes = probes[probes.length - 1];
const maxProbes = Math.max(...probes.slice(0, -1));
const lastLevel = levels[levels.length - 1];
if (lastLevel.rows !== 10 || lastLevel.cols !== 10) fail('最終關不是 10×10');
if (lastProbes <= maxProbes) fail(`最終關不是全遊戲最難（${lastProbes} ≤ ${maxProbes}）`);
const early = (chAvg[0] + chAvg[1] + chAvg[2]) / 3;
const late = (chAvg[7] + chAvg[8] + chAvg[9]) / 3;
if (late < early * 2) fail(`難度曲線太平：前三章平均試探 ${early.toFixed(1)}、後三章 ${late.toFixed(1)}`);
console.log(`各章平均試探次數：${chAvg.map((v) => v.toFixed(0)).join(' / ')}（最終關 ${lastProbes}，其他關最多 ${maxProbes}）`);

// 2. 旋轉／鏡射
let transforms = 0;
for (const level of levels) {
  if (level.id % 7 !== 0) continue;
  if ((Solver.getRule(level) || {}).oriented) continue; // 有方向的妖術（正下方、直列……）轉了就不是同一條規則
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

// 4b. 12 月中補的新妖術：每日急件一年內要常出現、種類夠多；題目都不用猜
const NEW23 = 'gangi tanukibayashi hakuzosu narikama biwabokuboku ungaikyo tenjoname kurabokko yamawaro shiranui funayurei shin gaki ubume kyokotsu kasha inugami hakutaku omukade mikoshi futakuchi yamauba nue'.split(' ');
const newSeen = {};
let newDays = 0;
for (let i = 0; i < 180; i++) {
  const key = dateKey(new Date(2026, 11, 17 + i));
  const { level } = Daily.buildDailyLevel(levels, key);
  if (!NEW23.includes(level.yokai.id)) continue;
  newDays++;
  newSeen[level.yokai.id] = 1;
  checkUnique(level, `Daily new ${key}`);
}
if (newDays < 40 || Object.keys(newSeen).length < 15) fail(`Daily new: FAIL - 半年只有 ${newDays} 天、${Object.keys(newSeen).length} 種新妖術`);
console.log(`New hex dailies checked: 半年 ${newDays} 天、${Object.keys(newSeen).length} 種`);

if (Daily.previousDateKey('2027-01-01') !== '2026-12-31' || Daily.previousDateKey('2028-03-01') !== '2028-02-29') {
  fail('previousDateKey: FAIL');
}

// 4. 劇情
for (const level of levels) {
  for (const f of ['catLine', 'catWinLine', 'aftermath']) {
    if (!level[f]) fail(`Level ${level.id}: FAIL - 缺少 ${f}`);
  }
  if (!Array.isArray(level.intro) || !level.intro.length || level.intro.some((x) => !x || !x.text)) {
    fail(`Level ${level.id}: FAIL - 缺少 intro`);
  }
  if (level.draft) fail(`Level ${level.id}: FAIL - 仍有暫代台詞 draft`);
}
for (const k of [
  'prologue', 'ch1Mid', 'ch1Epilogue',
  'ch2Prologue', 'ch2Mid', 'ch2Epilogue',
  'ch3Prologue', 'ch3Mid', 'ch3Epilogue',
  'ch4Prologue', 'ch4Mid', 'ch4Epilogue',
  'ch5Prologue', 'ch5Mid', 'ch5Epilogue',
  'ch6Prologue', 'ch6Mid', 'ch6Epilogue',
  'ch7Prologue', 'ch7Mid', 'ch7Epilogue',
  'ch8Prologue', 'ch8Mid', 'ch8Epilogue',
  'ch9Prologue', 'ch9Mid', 'ch9Nekomata', 'ch9Epilogue',
  'ch10Prologue', 'ch10Mid', 'finale'
]) {
  const slides = Array.isArray(STORY_DATA[k]) ? STORY_DATA[k] : [STORY_DATA[k]];
  if (!slides.length || slides.some((x) => !x || !x.text)) fail(`STORY_DATA.${k}: FAIL - 缺少`);
}
// 墨丸每句劇情台詞都要有自己的動作，圖也要在
const catJs = fs.readFileSync(path.join(__dirname, 'story-cat.js'), 'utf8');
for (const [k, v] of Object.entries(STORY_DATA)) {
  for (const x of Array.isArray(v) ? v : [v]) {
    if (!x || (!x.act && !(x.speaker || '').includes('墨丸'))) continue;
    if (!x.act || !new RegExp(`\\b${x.act}[:(]`).test(catJs)) fail(`STORY_DATA.${k}: FAIL - 墨丸這句沒有動作：${x.text.slice(0, 16)}`);
    else if (!fs.existsSync(path.join(__dirname, 'assets', 'story', `${x.act}.webp`))) fail(`STORY_DATA.${k}: FAIL - 缺少動作圖 ${x.act}.webp`);
  }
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
// 主線一關一隻、100 隻不重複；每章前 9 關是小妖、第 10 關是大妖；圖鑑每卷 10 隻
const mainIds = levels.map((l) => l.yokai.id);
if (new Set(mainIds).size !== 100 || levels.some((l) => l.yokai2)) fail('主線應為 100 隻不重複的單妖關');
if (YOKAI_CATALOG.length !== 100) fail(`圖鑑 ${YOKAI_CATALOG.length} 隻，應為 100`);
for (let v = 1; v <= 10; v++) {
  const n = YOKAI_CATALOG.filter((y) => y.vol === v).length;
  if (n !== 10) fail(`卷 ${v} 有 ${n} 隻，應為 10`);
}
levels.forEach((l, i) => {
  const great = (YOKAI_CATALOG.find((y) => y.id === l.yokai.id) || {}).rank === '大妖';
  if (great !== (i % 10 === 9)) fail(`Level ${l.id}: FAIL - ${great ? '大妖不在章尾' : '章尾不是大妖'}`);
});

// 6. 妖術：所有大妖都有妖術（沒名氣的小妖可以沒有）；每條妖術單獨生成 8 題，皆唯一解且正解不違規
for (const level of levels) {
  const great = (YOKAI_CATALOG.find((y) => y.id === level.yokai.id) || {}).rank === '大妖';
  if (great && !Solver.getRule(level)) fail(`Level ${level.id}: FAIL - 沒有妖術`);
}
// 卷七以後的小妖妖術不能是擺設：拿掉之後至少 5 格推不出來
for (const level of levels) {
  if (!(Solver.getRule(level) || {}).minSize) continue;
  const res = Solver.solveLevel({ ...level, noRule: true }, 1, { logicOnly: true });
  if (!(res.unknown >= 5)) fail(`Level ${level.id}: FAIL - 不用妖術也解得開`);
}
const ruleIds = Object.keys(Solver.YOKAI_RULES);
for (const id of ruleIds) {
  const big = Math.max(Gen.YOKAI_SIZES[id] >= 3 ? 7 : 6, Solver.YOKAI_RULES[id].minSize || 0);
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
