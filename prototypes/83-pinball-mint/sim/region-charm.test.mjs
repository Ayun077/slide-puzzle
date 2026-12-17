// 地區御守：一區 3 關都蓋「極」才有、最多帶 3 個、只在主線生效、四個效果都有作用
// 用法：node sim/region-charm.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const seals = (n, t = 3) => Object.fromEntries([...Array(n).keys()].map(i => [i, t]));
const load = (stageSeals, off = []) => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(30).keys()], storySeen: { prologue: 1 }, stageSeals, regionCharmOff: off } });

ok(load(seals(2)).regionCharmsOwned().length === 0 && load(seals(12, 2)).regionCharmsOwned().length === 0, '三關沒蓋滿、或只到參倍：沒有');
ok(load(seals(3)).regionCharmsOwned().join() === 'rg_lava', '九州 3 關都「極」：火山石');
const a = load(seals(12));
ok(a.regionCharmsOwned().length === 4 && a.regionCharmsOn().length === 3 && a.REGION_CHARM_MAX === 3, '四個全拿到，只帶 3 個');
const last = a.regionCharmsOwned().find(x => !a.regionCharmsOn().includes(x)), first = a.regionCharmsOn()[0];
ok(!a.regionCharmToggle(last), '帶滿了不能再帶');
ok(a.regionCharmToggle(first) && a.regionCharmsOn().length === 2 && !a.regionCharmsOn().includes(last), '拿下一個，不會有別的自己補上');
ok(a.regionCharmToggle(last) && a.regionCharmsOn().length === 3 && a.regionCharmsOn().includes(last), '換上另一個');

const ALL = ['rg_lava', 'rg_bell', 'rg_ferry', 'rg_pin'];
const only = (id, mode = 'campaign') => { const api = load(seals(12), ALL.filter(x => x !== id)); api.startStage(14, mode); api.run.mutator = null; return api; };
ok(only('rg_lava').run.mainCharms.join() === 'rg_lava' && only('rg_lava', 'endless').run.mainCharms.length === 0 && only('rg_lava', 'daily').run.mainCharms.length === 0, '只有主線會帶進場');
const bill = only('').currentWaveBill();
ok(only('rg_ferry').currentWaveBill() === Math.round(bill * 0.95), `渡船牌：帳單 ${bill} → ${only('rg_ferry').currentWaveBill()}`);
{
  // 變異會影響開局花瓣，關掉隨機再比
  const R0 = Math.random; Math.random = () => 0.3;
  const x = only('').run.tulipOpen, y = only('rg_pin').run.tulipOpen; Math.random = R0;
  ok(y === x + 1, `花簪：開局花瓣 ${x} → ${y}`);
}
{
  const nudgeLoss = id => { const api = only(id); api.launchFromPlunger(0.6); for (let i = 0; i < 90; i++) api.stepPhysics(1 / 60); const b = api.run.balls[0]; b.inPlay = true; const r = []; for (let k = 0; k < 2; k++) { b.val = 1000; b.nudgeN = 0; api.run.nudgeCd = 0; api.nudgeCabinet(1); r.push(b.val); } return r.join(); };
  ok(nudgeLoss('') === '900,900' && nudgeLoss('rg_bell') === '1000,900', `遍路鈴：第一次不扣、第二次照扣（${nudgeLoss('rg_bell')}）`);
}
{
  const api = only('rg_lava'), flags = []; api.run.dropsLeft = 3;
  for (let i = 0; i < 3; i++) { api.run.balls.length = 0; api.launchFromPlunger(0.6); flags.push(!!api.run.balls[0].lava); }
  ok(flags.join() === 'false,false,true', '火山石：只有最後一顆');
  const earn = id => { const R0 = Math.random; Math.random = () => 0.3; const x = only(id); x.run.stage = { ...x.run.stage, bills: x.run.stage.bills.map(() => 1e9) }; x.run.dropsLeft = 1; x.launchFromPlunger(0.6); x.run.balls.length = 1; const b = x.run.balls[0]; Object.assign(b, { inPlay: true, x: 60, y: 0, vx: 0, vy: 50, val: 1000 }); x.run.pegs.forEach(p => { p.y = -999; }); x.run.movers = []; x.run.mainCharms = id ? [id] : []; const c = x.run.cash; let t = 0; while (x.run.balls.length && t++ < 600) x.stepPhysics(1 / 60); Math.random = R0; return x.run.cash - c; };
  const p = earn(''), q = earn('rg_lava');
  ok(p > 0 && q > p * 1.2, `火山石：同一顆進帳 ${p} → ${q}`);
}
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
