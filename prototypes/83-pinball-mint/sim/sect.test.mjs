// 三派：補給固定留一張相配的、核心越多越強、名台不受影響
// 用法：node sim/sect.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const a = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const go = (id, mode = 'campaign') => { a.save.gems = 9e6; a.startStage(id, mode); const r = a.run; for (const k in r.inventory) r.inventory[k] = 0; r.relics = []; r.relicLevels = {}; return r; };
const keyOf = p => (p.kind === 'part' ? p.key : p.kind === 'relic' ? p.relic.id : '');
for (const id in a.SECTS) {
  const r = go(10), s = a.SECTS[id], all = [...s.core, ...s.mate, ...s.relic];
  r.inventory[s.core[0]] = 1;
  let every = true, core = 0, dup = false;
  for (let i = 0; i < 300; i++) {
    const p = a.buildDraftPicks(), t = p.filter(x => x.sect);
    if (t.length !== 1 || t[0].sect !== id || !all.includes(keyOf(t[0]))) every = false;
    if (p.some(x => s.core.includes(keyOf(x)))) core++;
    if (new Set(p).size !== p.length) dup = true;
  }
  ok(every && !dup, `${a.SECT_NAME[id][0]}：每次補給剛好一張掛牌、真的是這一派、沒有重複的卡`);
  ok(core > 120, `${a.SECT_NAME[id][0]}：300 次有 ${core} 次給得到核心零件`);
}
{
  const r = go(10);
  ok(a.buildDraftPicks().every(p => !p.sect), '什麼都還沒有：不掛牌');
  r.inventory.gold = 5;
  ok(a.sectScore('split') === 0 && a.sectScore('mult') === 0, '小判砧兩派都用，不算哪一派');
}
go(10);
ok(a.mulStep({ mulHits: { 1: 1 } }, 1.45) === 1.45 && a.mulStep({ mulHits: { 1: 1, 2: 1, 3: 1 } }, 1.45) === 1.65, '太鼓：第 1 面 x1.45、第 3 面 x1.65');
// 賽錢箱：存的錢照中央倍率領
function pay(mode) {
  const r = go(10, mode);
  r.saisenPot = 100; r.dropsLeft = 5;
  a.launchFromPlunger(0.6);
  const c = r.cash;
  Object.assign(r.balls[0], { inPlay: true, x: 279, y: 690, vx: 0, vy: 200, val: 1 });
  for (let i = 0; i < 240 && r.balls.length; i++) a.stepPhysics(1 / 60);
  return [r.cash - c, r.saisenPot];
}
const solo = pay('campaign'), wk = pay('weekly');
ok(solo[1] === 0 && solo[0] > 300, `單機：存 $100，進中央領到 $${solo[0]}`);
ok(wk[1] === 0 && wk[0] < 250, `名台：照舊只領原額（$${wk[0]}）`);
{ // 看得懂：同款裝到 2 個才掛格子；補給卡直接寫會變多少
  const r = go(10), e = r.pegs.filter(p => p.type === 'empty');
  e[0].type = 'saisen';
  ok(a.sectOn().length === 0, '只有一個箱子：還不掛');
  ok(/80/.test(a.draftFace({ kind: 'part', key: 'saisen', sect: 'saisen' })[1]), '補給卡寫出裝到 2 箱每下 $80');
  e[1].type = 'saisen';
  ok(a.sectOn().join() === 'saisen' && a.sectPegs('saisen') === 2, '第 2 個箱子裝上：掛出 ×2');
  e[0].type = 'mult'; e[1].type = 'mult';
  ok(/1\.65/.test(a.draftFace({ kind: 'part', key: 'mult', sect: 'mult' })[1]), '太鼓卡寫出第 3 面 x1.65');
  const any = new Proxy(() => any, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : any), set: () => true, apply: () => any });
  for (const id in a.SECTS) for (const t of [0.2, 0.5, 1.1, 1.6, 2]) a.drawSectDemo(any, id, a.SECTS[id].core[0], t);
}
go(0, 'weekly');
ok(a.run.week && a.buildDraftPicks().every(p => !p.sect) && a.mulStep({ mulHits: { 1: 1, 2: 1 } }, 1.45) === 1.45, '名台：沒有掛牌、太鼓不加成');
console.log(bad ? `FAIL ${bad}` : 'PASS');
process.exit(bad ? 1 : 0);
