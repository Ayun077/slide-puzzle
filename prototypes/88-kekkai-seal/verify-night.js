'use strict';
/** 夜巡規則檢查：node verify-night.js [趟數] —— 狀態規則逐條測，再抽整趟夜巡的題目驗唯一解、不用猜 */
global.window = global;
const { YOKAI_CATALOG } = require('./levels.js');
const Solver = require('./solver.js');
require('./generator.js');
require('./daily.js');
const N = require('./night.js');
let n = 0;
let bad = 0;
const ok = (cond, msg) => { n++; if (!cond) { bad++; console.error('✘ ' + msg); } };
const lv = (o = {}) => ({ rows: 6, clues: [], fixedEdges: [], blockedEdges: [], yokai: { id: 'kasa' }, ...o });
const run = (o = {}, fu = []) => { const r = N.newRun(7, o); fu.forEach((f) => N.takeFu(r, f)); r.phase = 'play'; return r; };
const at = (r, stage) => { r.stage = stage - 1; N.advance(r); r.night.odd = null; return r; };

// 名冊
for (const y of YOKAI_CATALOG) ok(N.SKILLS[N.SKILL_OF[y.id]], `${y.id} 沒有本領`);
ok(Object.keys(N.SKILL_OF).length === YOKAI_CATALOG.length, '本領表有多餘或重複的妖怪');
ok(N.FU.filter((f) => !f.need).length === 6 && N.FU.length === 12, '夜符應為 12 張、開局 6 張');
ok(N.NIGHT_PAY.length === N.DAWN, '底薪要有九夜');

// 夜符
ok(run({}, ['tento']).spirit === 4, '添燈：上限與現有都 +1');
ok(N.maxSpirit(run({}, ['yoku'])) === 2, '貪符：上限 2');
ok(N.maxSpirit(run({ tier: 5 }, ['yoku'])) === 1, '五更＋貪符：至少 1 盞');
const seeds = new Set();
for (let s = 1; s <= 40; s++) {
  const r = N.newRun(s);
  const c = N.fuChoices(r, {});
  ok(c.length === 3 && new Set(c).size === 3, '三選一要三張不同');
  ok(c.every((id) => !N.FU_BY_ID[id].need), '沒解鎖的不該出現');
  ok(JSON.stringify(c) === JSON.stringify(N.fuChoices(r, {})), '同一趟重抽結果要一樣');
  N.takeFu(r, c[0]);
  ok(!N.fuChoices(r, {}).includes(c[0]), '帶著的不再出現');
  seeds.add(c.join());
}
ok(seeds.size > 15, '夜符組合太單調');

// 失敗與救命
let r = run();
ok(N.castFail(r).kind === 'lost' && r.spirit === 2, '一般失敗扣 1');
r.night.odd = 'heavy';
ok(N.castFail(r).kind === 'dead' && r.phase === 'dead', '逆風夜扣 2');
N.revive(r);
ok(r.spirit === 3 && r.phase === 'play', '續命補滿');
r = run({}, ['tameshi']);
ok(N.castFail(r).kind === 'free' && r.spirit === 3 && r.night.miss === 1, '試印：第一次不扣，但算失誤');
ok(N.castFail(r).kind === 'lost', '試印：第二次照扣');
r = run({}, ['karimei']);
N.castFail(r); N.castFail(r);
ok(N.castFail(r).kind === 'saved' && r.spirit === 1, '借命救一次');
ok(N.castFail(r).kind === 'dead', '借命只救一次');
r = run(); r.night.guard = true;
ok(N.castFail(r).kind === 'guard' && r.night.miss === 0 && r.spirit === 3, '擋刀不算失誤');

// 報酬
const pay = (r2, l = lv(), paid = false) => N.payFor(r2, l, paid);
ok(pay(at(run(), 3)) === 30, '第 3 夜底薪 30');
ok(pay(at(run({ start: 4 }), 6)) === 30, '從第 4 夜出發半額');
ok(pay(at(run(), 9), lv(), true) === 22, '領過的夜兩成');
ok(pay(at(run({}, ['yoku']), 3)) === 60, '貪符加倍');
r = at(run(), 5); N.pickRoute(r, 'hard');
ok(pay(r) === 70, '險路 +100%');
r = at(run({}, ['kewashi']), 5); N.pickRoute(r, 'hard');
ok(pay(r) === 105, '險路符再 +100%');
r = at(run(), 4); r.night.odd = 'incense';
ok(pay(r) === 50, '線香燒完前加倍');
r.night.ms = N.incenseMs(6) + 1;
ok(pay(r) === 25, '線香燒完就沒加成');
r = at(run({ partner: { id: 'kappa', vol: 2 } }), 3);
ok(pay(r, lv({ blockedEdges: [1] })) === 39 && pay(r) === 30, '搭檔脾氣 +30%');
ok(pay(at(run({ partner: { id: 'shuten', vol: 10, boss: true } }), 3)) === 24, '大妖抽兩成');
r = at(run(), 3); r.overtime = true;
ok(pay(r) === 0, '逢魔時不給勾玉');
for (let s = 1; s <= 40; s++) {
  const o = N.newRun(s); o.overtime = true;
  ok(N.fuChoices(o, { fail: 9, hard: 9, odd: 9, pair: 9, last: 9, dawn: 9 }).every((id) => !/報酬|勾玉/.test(N.FU_BY_ID[id].desc) || id === 'tameshi'), '逢魔時不發只加勾玉的夜符');
}
ok(N.keptPot({ ...run(), pot: 101 }) === 50 && N.keptPot({ ...run({}, ['kiro']), pot: 101 }) === 101, '燒盡帶回一半；歸途全留');

// 結案
r = at(run({ partner: { id: 'kappa', vol: 2 } }), 3); r.spirit = 1; r.partner.left = 0;
let out = N.clearNight(r, lv(), false, 50);
ok(out.lamp === 0 && r.spirit === 3 && r.partner.left === 1 && r.pot === 80 && r.phase === 'lamp', '點燈：補火、補本領、進袋');
ok(r.helpers.join() === 'kasa', '零失誤的妖怪跟上來');
r = at(run({ tier: 3 }), 3); r.spirit = 1; N.clearNight(r, lv(), false);
ok(r.spirit === 2, '三更點燈只補 1 盞');
r = run({}, ['renka']); r.spirit = 1;
N.clearNight(r, lv(), false); ok(r.spirit === 1, '連火：第一夜還沒');
at(r, 2); N.clearNight(r, lv(), false); ok(r.spirit === 2, '連火：第二夜回 1 盞');
r = run(); ['kasa', 'kappa', 'chochin'].forEach((id) => N.clearNight(r, lv({ yokai: { id } }), false));
ok(r.helpers.join() === 'kappa,chochin', '幫手最多兩隻，舊的先走');
ok(N.spendSkill(r, 'kappa') === 'tate' && r.helpers.join() === 'chochin', '幫手用一次就走');
ok(N.partnerUses({ boss: true, lamps: 5 }) === 3 && N.partnerUses({}) === 1, '本領次數');
r = run({ partner: { id: 'tengu', vol: 10, boss: true } });
ok(N.reroll(r) && N.reroll(r) && !N.reroll(r), '換籤次數用完就不能換');

// 節奏
for (let s = 1; s <= 30; s++) {
  r = N.newRun(s, { tier: s % 2 ? 1 : 4 }); r.phase = 'play';
  for (let st = 1; st <= 12; st++) {
    const ph = N.phaseOf(st);
    ok((r.night.route === null) === (ph === 1), '岔路只在每段第二夜');
    ok(ph === 0 || !r.night.odd, '怪事只在每段第一夜');
    if (r.tier >= 4 && ph === 0) ok(!!r.night.odd, '四更怪事一定來');
    if (st === 1 && r.tier < 4) ok(!r.night.odd, '低更第一夜暖身');
    N.advance(r);
  }
  ok(JSON.stringify(JSON.parse(JSON.stringify(r))) === JSON.stringify(r), '狀態要能存檔');
}

const firstOdds = (tier) => new Set(Array.from({ length: 80 }, (_, s) => N.newRun(s + 1, { tier }).night.odd));
ok(!firstOdds(5).has('heavy'), '五更第一夜不出逆風夜');
ok(firstOdds(4).has('heavy'), '四更第一夜照樣有逆風夜');

// 題目
const trips = Number(process.argv[2]) || 6;
let slow = 0;
let total = 0;
let cnt = 0;
const used = {};
const deep = {};
for (let s = 1; s <= trips; s++) {
  const tier = ((s - 1) % 5) + 1;
  r = N.newRun(s * 7919, { tier });
  let ahead = null;
  let last = null;
  for (let st = 1; st <= 11; st++) {
    let easyId = '';
    for (const route of N.phaseOf(st) === 1 ? ['easy', 'hard'] : ['main']) {
      const t = Date.now();
      const level = N.levelFor(r, route);
      const ms = Date.now() - t;
      slow = Math.max(slow, ms); total += ms; cnt++;
      const sols = Solver.solveLevel(level, 2);
      const logic = Solver.solveLevel(level, 1, { logicOnly: true });
      ok(!ahead || ahead[route] === JSON.stringify(level), `種子 ${s} 第 ${st} 夜 ${route} 背景先出的題目不一樣`);
      ok(level.id.startsWith('night-'), `種子 ${s} 第 ${st} 夜 ${route} 用了備援題`);
      ok(Solver.satisfiesLevel(level, level.solution) && sols.length === 1, `種子 ${s} 第 ${st} 夜 ${route} 不是唯一解`);
      ok(logic && logic.deducible, `種子 ${s} 第 ${st} 夜 ${route} 要用猜的`);
      if (st === 9) ok(YOKAI_CATALOG.find((y) => y.id === level.yokai.id).rank === '大妖', '第 9 夜要有大妖守著');
      if (route === 'easy') easyId = level.yokai.id;
      if (route === 'hard' && !level.yokai2) ok(level.yokai.id !== easyId, `種子 ${s} 第 ${st} 夜兩條路是同一隻`);
      used[level.yokai.id] = 1;
      const k = st > 9 ? 'ot' : `${st}${route === 'main' ? '' : route[0]}`;
      (deep[k] = deep[k] || []).push(logic.probes);
      if (route !== 'easy') r.night.route = route;
      if (route !== 'easy') { r.seen.push(level.yokai.id); last = level; }
    }
    // 解這一夜時先出好的下一夜，要跟真的走到時一樣（只抽兩趟，免得每題都算兩次）
    r.seen.pop(); r.phase = 'play';
    ahead = s <= 2 ? Object.fromEntries(N.levelsAhead(r, last).map((x) => [x.route, JSON.stringify(N.levelFor(x.run, x.route))])) : null;
    r.seen.push(last.yokai.id);
    N.advance(r);
  }
}
console.log('平均試探：', Object.entries(deep).map(([k, v]) => `${k}:${Math.round(v.reduce((a, b) => a + b, 0) / v.length)}`).join(' '));
console.log(`題目 ${cnt} 題，平均 ${Math.round(total / cnt)}ms，最久 ${slow}ms，出現妖怪 ${Object.keys(used).length} 種`);
console.log(`${n} 項檢查，失敗 ${bad} 項`);
process.exit(bad ? 1 : 0);
