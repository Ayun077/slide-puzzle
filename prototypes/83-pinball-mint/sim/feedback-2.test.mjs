// 2026-12-13 第二批試玩回饋：落袋特效、彈珠研磨 0～3 級（主線用）、累儲五個主線御守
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

  const B = api.MARBLE_LV_BONUS;
  check(api.marbleLv('brass') === 0, `新彈珠從 Lv.${api.marbleLv('brass')} 開始`);
  check(B.length === 4 && B[0].baseVal === 0 && B[0].hitBonus === 0 && B[0].slotAdd === 0 && B[0].valMult === 1, 'Lv.0 沒有任何加成，共 0～3 四階');
  const keys = ['baseVal', 'hitBonus', 'slotAdd', 'valMult'];
  check([1, 2, 3].every(l => keys.every(k => B[l][k] >= B[l - 1][k]) && B[l].baseVal > B[l - 1].baseVal), '每升一級數值都往上');
  check(keys.every(k => B[3][k] - B[2][k] > B[2][k] - B[0][k]), 'Lv.2→Lv.3 一次的漲幅，四項都大於 Lv.0→Lv.2 加起來');
  const bad = api.MARBLES.concat(api.GIFT_MARBLES).filter(m => !(api.marbleUpCost(m, 1) < api.marbleUpCost(m, 2) && api.marbleUpCost(m, 3) >= api.marbleUpCost(m, 2) * 3));
  check(bad.length === 0, `每顆彈珠 Lv.3 的價格都至少是 Lv.2 的 3 倍${bad.map(m => m.id)}`);
  const last = api.MARBLES[api.MARBLES.length - 1];
  [api.MARBLES[0], last].forEach(m => console.log(`    ${m.name}：${[1, 2, 3].map(l => api.marbleUpCost(m, l)).join(' → ')} 金錠`));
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
  const c = [0, 1, 2, 3].map(l => playWave(l));
  Math.random = realRandom;
  check(c[1] > c[0] && c[2] > c[1] && c[3] > c[2], `營收隨研磨等級上升（${c.map((v, l) => `Lv.${l} $${v}`).join(' → ')}）`);
}

// ---- 4. 研磨只在主線生效：對戰、無盡、每日番付都是原廠數值 ----
{
  const mk = () => load({ marbleLv: { brass: 3 } });
  const raw = mk().MARBLES.find(m => m.id === 'brass').baseVal;
  let api = mk(); api.startVersus(0, 'marble-lv', 'skilled');
  check(api.run.marble.baseVal === raw && !api.run.marble.lv, '對戰是原廠數值');
  api = mk(); api.startStage(0, 'endless');
  check(api.run.marble.baseVal === raw && !api.run.marble.lv, '無盡是原廠數值');
  api = mk(); api.startStage(0, 'daily');
  check(!api.run.marble.lv && !api.run.marble.valMult, '每日番付是原廠數值');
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

// ---- 6. 五個強力御守：主線用，不在對戰御守裡 ----
const IDS = ['banner', 'pouch', 'hammer', 'bulwark', 'rake'];
{
  const api = load();
  const M = api.MAIN_CHARMS, V = api.VS_CHARMS;
  check(Object.keys(M).join() === IDS.join() && IDS.every(id => !V[id]), '五個御守在主線御守表，對戰御守表裡沒有');
  check(Object.keys(V).length === 6, `對戰御守回到 ${Object.keys(V).length} 種`);
  IDS.forEach(id => {
    const ch = M[id], d = ch.desc(ch.val);
    check(ch.zh && ch.ja && ch.en && ch.tip.length === 3 && d.length === 3 && d.every(Boolean), `${ch.zh}（NT$${ch.spend}）三語齊全：${d[0]}`);
    check(SQL.includes(`(${ch.spend}, null, 'relic:${id}')`), `wallet.sql 的 NT$${ch.spend} 發 relic:${id}`);
    const tier = api.spendLadder().find(t => t.mcharm === id);
    check(tier && tier.spend === ch.spend && api.spendRewardInfo(tier).kind === 'mcharm', `累計好禮有「${ch.zh}」這一檔`);
    check(!SQL.includes(`charm:${id}`), `wallet.sql 沒有殘留的對戰版 ${id}`);
  });
}

// ---- 7. 只有主線帶得到 ----
{
  const start = (mode, owned = IDS) => {
    const api = load({ mainCharms: owned });
    if (mode === 'versus') api.startVersus(0, 'mc', 'skilled'); else api.startStage(0, mode);
    return api.run.mainCharms.length;
  };
  check(start('campaign') === 5, '主線開局五個都帶上');
  check(start('campaign', []) === 0, '沒拿到就沒有');
  check(start('versus') === 0 && start('endless') === 0 && start('daily') === 0, '對戰、無盡、每日番付都不帶');
}

// ---- 8. 效果實際生效 ----
{
  const fire = charms => {
    const api = load({ mainCharms: charms });
    api.startStage(1, 'campaign');
    const run = api.run;
    run.mutator = null; run.relicLevels = {}; run.tulipOpen = 0;
    run.dropsLeft = 9;
    api.launchFromPlunger(0.6);
    return { api, run, b: run.balls[0] };
  };
  // 落袋：把珠放到袋口上方往下掉，走真正的落袋判定
  const drop = (charms, slot) => {
    const { api, run, b } = fire(charms);
    run.pegs = []; run.movers = [];
    const before = run.cash;
    Object.assign(b, { inPlay: true, x: 22 + (534 - 22) / 5 * (slot + 0.5), y: 690, vx: 0, vy: 500, val: 100, recycleLeft: 0, hasRecycle: false });
    for (let i = 0; i < 240 && run.balls.length && run.bulwarkUsed === 0; i++) api.stepPhysics(1 / 120);
    return { gain: run.cash - before, used: run.bulwarkUsed, balls: run.balls.length, run };
  };
  const plain = drop([], 2), raked = drop(['rake'], 2);
  check(plain.gain > 0 && raked.gain === Math.round(plain.gain * 1.6) + 100, `金運熊手：中央大當 $${plain.gain} → $${raked.gain}`);
  const first = drop(['banner'], 2);
  check(first.gain === plain.gain * 2 && first.run.bannerUsed, `開張旗：每波第一顆 $${plain.gain} → $${first.gain}`);
  {
    const { api, run, b } = fire(['banner']);
    run.pegs = []; run.movers = []; run.bannerUsed = true;
    const c0 = run.cash;
    Object.assign(b, { inPlay: true, x: 22 + (534 - 22) / 5 * 2.5, y: 690, vx: 0, vy: 500, val: 100, recycleLeft: 0, hasRecycle: false });
    for (let i = 0; i < 240 && run.balls.length; i++) api.stepPhysics(1 / 120);
    check(run.cash - c0 === plain.gain, '開張旗：同一波第二顆起是原價');
  }
  const balls = (mode, own) => { const api = load({ mainCharms: own }); api.startStage(1, mode); return api.run.dropsLeft; };
  check(balls('campaign', ['pouch']) === balls('campaign', []) + 1 && balls('endless', ['pouch']) === balls('endless', []), `添玉囊：主線每波 ${balls('campaign', [])} → ${balls('campaign', ['pouch'])} 顆，無盡不變`);
  const slots = plain.run.stage.slots, worst = slots.indexOf(Math.min(...slots));
  const lost = drop([], worst), saved = drop(['bulwark'], worst);
  check(lost.used === 0 && lost.balls === 0 && saved.used === 1 && saved.balls === 1, `鐵壁柵：最低倍袋（x${slots[worst]}）的珠彈回重射`);

  const hit = charms => {
    const { api, run, b } = fire(charms);
    const pegs = run.pegs.filter(p => p.type === 'basic' || p.type === 'empty').slice(0, 3);
    pegs.forEach(p => {
      p.type = 'gold'; p.level = 1;
      Object.assign(b, { inPlay: true, x: p.x, y: p.y - p.r - b.r - 1, vx: 0, vy: 200, pegCd: {}, pegHits: {} });
      for (let i = 0; i < 6 && !b.pegHits[p.id]; i++) api.stepPhysics(1 / 120);
    });
    return pegs.map(p => p.level).join();
  };
  const h0 = hit([]), h1 = hit(['hammer']);
  check(h0 === '1,1,1' && h1 === '2,2,1', `奪印鎚：每波前 2 次撞到的零件升星（${h0} → ${h1}）`);
}

console.log(fail === 0 ? '\n全部通過' : `\n失敗 ${fail} 項`);
process.exit(fail === 0 ? 0 : 1);
