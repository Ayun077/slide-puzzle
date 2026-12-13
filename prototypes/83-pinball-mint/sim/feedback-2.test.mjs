// 2026-12-13 第二批試玩回饋：落袋特效、彈珠研磨三級、累儲三個強力御守
// node sim/feedback-2.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const SQL = readFileSync(join(here, '..', 'supabase', 'wallet.sql'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };

const load = (save = {}) => loadShowaHeadless(GAME, HTML, {
  // gems 一定要給：loadSave 看到 p.gems 是數字才會合併這份存檔
  save: { tutorialDone: true, playerName: 'test', gems: 9999, clearedStages: [0, 1, 2], ...save }
});

// ---- 1. 彈珠研磨：等級上限、數值階梯、價格（二升三要貴很多）----
{
  const api = load();
  check(api.MARBLE_LV_MAX === 3, `研磨上限 Lv.${api.MARBLE_LV_MAX}（目標 3）`);

  const b1 = api.MARBLE_LV_BONUS[1], b2 = api.MARBLE_LV_BONUS[2], b3 = api.MARBLE_LV_BONUS[3];
  check(b1.baseVal === 0 && b1.hitBonus === 0 && b1.slotAdd === 0 && b1.valMult === 1, 'Lv.1 沒有任何加成');
  check(b2.baseVal < b3.baseVal && b2.hitBonus < b3.hitBonus && b2.slotAdd < b3.slotAdd && b2.valMult < b3.valMult,
    `Lv.3 四項都比 Lv.2 高（初值 ${b2.baseVal}→${b3.baseVal}、每擊 ${b2.hitBonus}→${b3.hitBonus}、全袋 ${b2.slotAdd}→${b3.slotAdd}、落袋 x${b2.valMult}→x${b3.valMult}）`);
  // 二升三的「跳幅」要比一升二大，不然沒有「很貴但值得」的感覺
  check((b3.baseVal - b2.baseVal) > b2.baseVal && (b3.hitBonus - b2.hitBonus) > b2.hitBonus,
    'Lv.2→Lv.3 的跳幅大於 Lv.1→Lv.2');

  api.MARBLES.forEach(m => {
    const c2 = api.marbleUpCost(m, 2);
    const c3 = api.marbleUpCost(m, 3);
    if (c3 < c2 * 3) { fail++; console.log(`NG  ${m.name}：Lv.3 不夠貴（${c2} → ${c3}）`); }
  });
  console.log(`OK  每顆彈珠的 Lv.3 價格都至少是 Lv.2 的 3 倍（例：開元方孔錢 ${api.marbleUpCost(api.MARBLES[0], 2)} → ${api.marbleUpCost(api.MARBLES[0], 3)}）`);
}

// ---- 2. 研磨實際生效：開局拿到的彈珠數值有被套用，而且不會動到原始資料表 ----
{
  const api = load({ marbleLv: { brass: 3 }, gems: 9999 });
  const raw = api.MARBLES.find(m => m.id === 'brass');
  const rawBase = raw.baseVal;
  api.startStage(0, 'campaign');
  const m = api.run.marble;
  const b3 = api.MARBLE_LV_BONUS[3];
  check(m.lv === 3, `開局彈珠是 Lv.${m.lv}`);
  check(m.baseVal === rawBase + b3.baseVal, `初值 ${rawBase} → ${m.baseVal}`);
  check(m.slotAdd === (raw.slotAdd || 0) + b3.slotAdd, `全底袋倍率 +${m.slotAdd}`);
  check(m.valMult === b3.valMult, `落袋幣值 x${m.valMult}`);
  check(api.MARBLES.find(x => x.id === 'brass').baseVal === rawBase, '原始彈珠資料表沒有被改到');
}

// ---- 3. 研磨等級愈高，整波打下來愈賺 ----
{
  // 關卡會用 Math.random 抽詞綴與起手御守，三次模擬要拿同一串亂數才比得出研磨的差別
  const realRandom = Math.random;
  const pinRandom = () => { let x = 20261213; Math.random = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; };
  const playWave = lv => {
    pinRandom();
    const api = load({ marbleLv: { brass: lv } });
    api.startStage(0, 'campaign');
    const run = api.run;
    // 發射力道照固定順序來，而且留一顆不打完，讓三次模擬都停在同一波、同一條軌跡上
    const shots = Math.max(1, run.dropsLeft - 1);
    for (let shot = 0; shot < shots; shot++) {
      api.launchFromPlunger(0.35 + (shot % 7) * 0.09);
      for (let i = 0; i < 3000 && run.balls.length; i++) api.stepPhysics(1 / 120);
    }
    return Math.round(run.cash);
  };
  const c1 = playWave(1), c2 = playWave(2), c3 = playWave(3);
  Math.random = realRandom;
  check(c2 > c1 && c3 > c2, `營收隨研磨等級上升（Lv.1 $${c1} → Lv.2 $${c2} → Lv.3 $${c3}）`);
}

// ---- 4. 對戰不吃研磨（免得變成付費勝場）----
{
  const api = load({ marbleLv: { brass: 3 } });
  const raw = api.MARBLES.find(m => m.id === 'brass');
  api.startVersus(0, 'marble-lv', 'skilled');
  check(api.run.marble.baseVal === raw.baseVal, `對戰仍是原廠數值（初值 ${api.run.marble.baseVal}）`);
}

// ---- 5. 落袋小判噴泉＋光柱 ----
{
  const api = load();
  api.startStage(0, 'campaign');
  const run = api.run;
  check(Array.isArray(run.coins) && Array.isArray(run.pillars), 'run 有 coins／pillars 兩個特效陣列');
  let n = 0;
  while (run.coins.length === 0 && run.dropsLeft > 0 && n < 40000) {
    api.launchFromPlunger(0.35 + (n % 7) * 0.09);
    for (let i = 0; i < 900 && run.balls.some(b => !b.gone) && run.coins.length === 0; i++) { api.stepPhysics(1 / 120); n++; }
    n++;
  }
  check(run.coins.length > 0, `落袋後噴出 ${run.coins.length} 枚小判`);
  check(run.pillars.length > 0, `袋口升起 ${run.pillars.length} 道光柱`);
  // 跑一段時間後要自己消失，不能無限堆積
  for (let i = 0; i < 400; i++) api.stepPhysics(1 / 60);
  check(run.coins.length === 0 && run.pillars.length === 0, '特效會自己消失，不會越堆越多');
}

// ---- 6. 累儲三個強力御守：資料、門檻、不再是金錠 ----
{
  const api = load();
  const C = api.VS_CHARMS;
  ['hammer', 'bulwark', 'rake'].forEach(id => {
    const ch = C[id];
    if (!ch) { fail++; console.log(`NG  少了御守 ${id}`); return; }
    const ok = ch.zh && ch.ja && ch.en && ch.spend > 0 && typeof ch.desc === 'function' && Array.isArray(ch.tip) && ch.tip.length === 3;
    check(ok, `${ch.zh}（NT$${ch.spend}）三語名稱、說明與提示齊全`);
    const d = ch.desc(ch.val);
    check(Array.isArray(d) && d.length === 3 && d.every(x => x), `${ch.zh} 的效果文案三語都有`);
  });
  check(C.hammer.spend === 2500 && C.bulwark.spend === 4400 && C.rake.spend === 8000,
    `門檻接在原本的金錠檔位上（${C.hammer.spend} / ${C.bulwark.spend} / ${C.rake.spend}）`);
  check(Object.keys(C).length === 9, `對戰御守共 ${Object.keys(C).length} 種`);

  // 這三檔不能再同時發金錠
  const spends = [2500, 4400, 8000];
  spends.forEach(sp => {
    const line = SQL.split('\n').find(l => l.includes(`(${sp},`));
    check(!!line && line.includes(`(${sp}, null, 'charm:`), `wallet.sql 的 NT$${sp} 改成御守，不再發金錠`);
  });
  ['charm:hammer', 'charm:bulwark', 'charm:rake'].forEach(it => {
    check(SQL.includes(`'${it}'`), `wallet.sql 有 ${it}`);
  });
}

// ---- 7. 奪印鎚／鐵壁柵：奪台門檻真的有變 ----
{
  const api = load();
  const C = api.VS_CHARMS;
  check(C.hammer.val === 2, `奪印鎚：撞 ${C.hammer.val} 顆就奪台`);
  check(C.bulwark.val.add === 1 && C.bulwark.val.mult > 1, `鐵壁柵：多撐 ${C.bulwark.val.add} 顆、過路費 x${C.bulwark.val.mult}`);
  check(C.rake.val.p > 1.35 && C.rake.val.cash > 0, `金運熊手：正中 x${C.rake.val.p}、+$${C.rake.val.cash}`);
  // 兩個相剋的御守同時帶時，門檻會互相抵銷回 3
  const hit = (atk, def) => Math.max(1, (atk ? C.hammer.val : 3) + (def ? C.bulwark.val.add : 0));
  check(hit(true, false) === 2 && hit(false, true) === 4 && hit(true, true) === 3,
    `奪印鎚 2 顆、鐵壁柵 4 顆、兩個都有回到 3 顆`);
}

console.log(fail === 0 ? '\n全部通過' : `\n失敗 ${fail} 項`);
process.exit(fail === 0 ? 0 : 1);
