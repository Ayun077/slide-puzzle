// 2026-12-13 追加的 8 種緣起物御守：資料完整性＋實際會不會生效
// node sim/relic-new.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };

const load = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test', gems: 9999, clearedStages: [...Array(29).keys()] } });

// ---- 1. 資料表：數量、id 不重複、三語名稱與升階文案齊全 ----
{
  const api = load();
  const R = api.RELICS;
  check(R.length === 21, `御守共 ${R.length} 種（目標 21）`);
  const ids = R.map(r => r.id);
  check(new Set(ids).size === ids.length, 'id 沒有重複');
  const bad = R.filter(r => !r.name || !r.nameJa || !r.nameEn || !r.desc || !r.descJa || !r.descEn);
  check(bad.length === 0, `三語名稱與說明都齊全${bad.length ? `（缺：${bad.map(r => r.id)}）` : ''}`);
  const noUp = R.filter(r => {
    const u = api.RELIC_UP_DESC[r.id];
    return !u || !u[1] || !u[2] || u[1].length !== 3 || u[2].length !== 3;
  });
  check(noUp.length === 0, `每種都有 Lv2／Lv3 升階文案${noUp.length ? `（缺：${noUp.map(r => r.id)}）` : ''}`);
}

// ---- 2. 狸囃子腹鼓：拿到當下就補，升到 Lv3 為止 ----
{
  const api = load();
  api.startStage(0, 'campaign');
  const run = api.run;
  const drops0 = run.dropsLeft;
  api.grantRelic('tanuki_drum');
  check(run.dropsLeft === drops0 + 1, `狸囃子：當下彈珠 ${drops0} → ${run.dropsLeft}`);
  for (let i = 0; i < 5; i++) api.grantRelic('tanuki_drum');
  check(api.relicLv('tanuki_drum') === 3, '升階上限 Lv.3');
}

// ---- 3. 門松注連：本波前 N 顆自帶返魂印 ----
{
  const api = load();
  api.startStage(0, 'campaign');
  const run = api.run;
  run.relicLevels = { kadomatsu: 2 };
  run.dropsLeft = 9;
  run.ballsThisWave = 0;
  run.balls.length = 0;
  api.launchFromPlunger(0.6);
  const first = run.balls[run.balls.length - 1];
  api.launchFromPlunger(0.6);
  const second = run.balls[run.balls.length - 1];
  api.launchFromPlunger(0.6);
  const third = run.balls[run.balls.length - 1];
  check(first.hasRecycle && second.hasRecycle, 'Lv.2：第 1、2 顆都帶返魂印');
  check(!third.hasRecycle, '第 3 顆沒有（Lv.2 只給兩顆）');
  check((first.recycleLeft || 0) <= 1, '返魂次數不超過 1（不會疊成無限重射）');
}

// ---- 4. 火消纏：只有本波最後一顆吃倍率 ----
{
  const base = load();
  base.startStage(0, 'campaign');
  base.run.relicLevels = {};
  base.run.dropsLeft = 1;
  base.run.balls.length = 0;
  base.launchFromPlunger(0.6);
  const plain = base.run.balls[0].val;

  const api = load();
  api.startStage(0, 'campaign');
  api.run.relicLevels = { hikeshi_matoi: 3 };
  api.run.dropsLeft = 2;
  api.run.balls.length = 0;
  api.launchFromPlunger(0.6);
  const notLast = api.run.balls[api.run.balls.length - 1].val;
  api.launchFromPlunger(0.6);
  const last = api.run.balls[api.run.balls.length - 1].val;
  check(notLast === plain, `還有珠可打時不加成（${notLast} = ${plain}）`);
  check(last === Math.round(plain * 2.6), `最後一顆 Lv.3 ×2.6（${plain} → ${last}）`);
}

// ---- 5. 天狗羽扇：沒進中央的吹回去，每波幾次＝等級；鬼瓦面：進中央，下一顆珠更值錢 ----
{
  const api = load();
  api.startStage(0, 'campaign');
  const run = api.run;
  run.mutator = null;
  const land = (x, lv) => {
    run.relicLevels = lv; run.relics = Object.keys(lv); run.balls.length = 0; run.dropsLeft = 5; api.launchFromPlunger(0.6); run.balls.length = 1;
    Object.assign(run.balls[0], { inPlay: true, x, y: 900, vx: 0, vy: 60, val: 100 });
    const c = run.cash; api.stepPhysics(1 / 120); return { cash: run.cash - c, up: !!run.balls.length && run.balls[0].vy < -500 };
  };
  check(land(278, { tengu_uchiwa: 2 }).cash > 0, '天狗羽扇：進中央的不吹');
  check(land(200, { tengu_uchiwa: 2 }).up && land(200, { tengu_uchiwa: 2 }).up && !land(200, { tengu_uchiwa: 2 }).up, '天狗羽扇 Lv.2：每波吹回 2 顆');
  const next = l => { land(278, l ? { oni_gawara: l } : {}); run.balls.length = 0; run.dropsLeft = 5; api.launchFromPlunger(0.6); const a = run.balls[0].val; run.balls.length = 0; api.launchFromPlunger(0.6); return [a, run.balls[0].val]; };
  const [n0] = next(0), oni = [1, 2, 3].map(next);
  check(oni.every(([a, b], i) => a === Math.round(n0 * api.RELIC_V.oni_gawara[i + 1]) && b === n0), `鬼瓦面：下一顆 ${n0} → ${oni.map(o => o[0])}，再下一顆照常`);
  const hook = land(170, { ebisu_hook: 1 }).cash - land(170, {}).cash;
  check(hook >= 100 * api.RELIC_V.ebisu_hook[1], `惠比壽釣針：第二袋多 ${hook}（倍率 +${api.RELIC_V.ebisu_hook[1]}）`);
}

// ---- 6. 極印鎚／鯉幟／惠比壽釣針：整波打下來真的有多賺 ----
{
  // 關卡會用 Math.random 抽詞綴與起手御守；兩組對照要拿同一串亂數，比的才是御守本身
  const realRandom = Math.random;
  const pinRandom = seed => { let x = (20261213 + seed * 7919) >>> 0; Math.random = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; };
  const playOneWave = (relicLevels, seed) => {
    pinRandom(seed);
    const api = load();
    api.startStage(0, 'campaign');
    const run = api.run;
    run.relicLevels = relicLevels;
    // 盤面擺滿可升星的零件，讓極印鎚有東西可以敲
    const sockets = run.pegs.filter(p => p.type === 'empty' || p.type === 'basic');
    sockets.slice(0, 8).forEach((p, i) => { p.type = i % 2 ? 'gold' : 'mult'; p.level = i % 3 === 0 ? 3 : 2; });
    let n = 0;
    while (run.dropsLeft > 0 && n < 40000) {
      api.launchFromPlunger(0.35 + ((seed + n) % 7) * 0.09);
      for (let i = 0; i < 900 && run.balls.some(b => !b.gone); i++) { api.stepPhysics(1 / 120); n++; }
      n++;
    }
    return run.cash;
  };
  let withR = 0, without = 0;
  for (let s = 0; s < 24; s++) { // 只抽 3 組時全看運氣，會誤判
    without += playOneWave({}, s);
    withR += playOneWave({ kiwami_seal: 3, koi_nobori: 3, ebisu_hook: 3 }, s);
  }
  Math.random = realRandom;
  check(withR > without, `三種御守 Lv.3 的營收比沒帶高（${without} → ${withR}）`);
}

// ---- 7. 發動演出：真的生效才算一次，沒帶的不算 ----
{
  const api = load();
  api.startStage(0, 'campaign');
  const run = api.run;
  run.relicLevels = { heavy_anvil: 1, brass_polish: 1, tanuki_drum: 1 };
  run.pegs.filter(p => p.type === 'empty' || p.type === 'basic').forEach(p => { p.type = 'gold'; p.level = 1; });
  const balls = run.dropsLeft;
  for (let n = 0; run.wave === 0 && run.dropsLeft > 0 && n < 200; n++) { api.launchFromPlunger(0.35 + (n % 7) * 0.09); for (let i = 0; i < 2400 && run.balls.some(b => !b.gone); i++) api.stepPhysics(1 / 120); }
  const f = run.relicN;
  check(f.heavy_anvil > 0 && f.heavy_anvil <= balls && f.brass_polish > 0 && f.tanuki_drum >= 1, `發動次數：鐵砧 ${f.heavy_anvil}（${balls} 顆珠）、研磨膏 ${f.brass_polish}、腹鼓 ${f.tanuki_drum}`);
  check(Object.keys(f).every(k => run.relicLevels[k]), '沒帶的小物不會跳');
}

console.log(fail === 0 ? '\n全部通過' : `\n失敗 ${fail} 項`);
process.exit(fail === 0 ? 0 : 1);
