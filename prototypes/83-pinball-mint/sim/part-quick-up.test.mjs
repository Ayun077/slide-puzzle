// 手頭零件「升★」捷徑：盤面上這款只有一個、還沒★3 才出現；對戰只看自己擺的、要在擺放階段
// node sim/part-quick-up.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };

const api = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 'test' } });
api.startVersus(10, 'quick-up', null, null);
const run = api.run, vs = run.vs;
// 跳到擺放階段，紅方擺
api.vsAction(0, 'marble', { id: 'brass' }); api.vsAction(1, 'marble', { id: 'brass' });
for (let i = 0; i < 20 && vs.phase === 'draft'; i++) {
  const d = vs.draft, who = d.order[d.idx], idx = d.pool.findIndex(x => x.by < 0);
  api.vsAction(who, 'pick', { idx });
}
check(vs.phase === 'place', `進入擺放階段（${vs.phase}）`);
const o = vs.placer;
vs.inv[o].gold = 3; vs.inv[o].split = 2;
const sockets = run.pegs.filter(p => p.type !== 'pin' && !(p.type !== 'empty' && p.type !== 'basic'));
check(api.partQuickUpPeg('gold') === null, '盤面沒有小判砧：不出現');
api.vsAction(o, 'place', { pegId: sockets[0].id, part: 'gold' });
const one = api.partQuickUpPeg('gold');
check(one && one.id === sockets[0].id, '盤面剛好一個：指向那一個');
api.vsAction(o, 'place', { pegId: one.id, part: 'gold' });
check(one.level === 2 && vs.inv[o].gold === 1, '升★ 後變★2、手頭少一個');
api.vsAction(o, 'place', { pegId: one.id, part: 'gold' });
check(one.level === 3 && api.partQuickUpPeg('gold') === null, '★3 之後不再出現');
api.vsAction(o, 'place', { pegId: sockets[1].id, part: 'split' });
api.vsAction(o, 'place', { pegId: sockets[2].id, part: 'split' });
check(api.partQuickUpPeg('split') === null, '盤面有兩個同款：不出現（不知道要升哪個）');
// 對手的同款不算
const opp = 1 - o;
sockets[3].type = 'mult'; sockets[3].owner = opp; sockets[3].level = 1;
check(api.partQuickUpPeg('mult') === null, '只有對手的同款：不出現');

// 點盤面上的零件：手頭有同款就切換選取，不替換
vs.inv[o].mult = 1; run.selectedPeg = 'gold';
const sp = sockets[1]; // 六葉風車（split）
const before = sp.type;
vs.inv[o].split = 1;
check(api.pegTapSelectsPart(sp) === true && run.selectedPeg === 'split' && sp.type === before, '點已裝的六葉風車：改選六葉風車，零件沒被換掉');
check(api.pegTapSelectsPart(sp) === false, '已經選的是同款：交給原本的升星流程');
vs.inv[o].gold = 0; run.selectedPeg = 'mult';
check(api.pegTapSelectsPart(sockets[0]) === false, '手頭沒有同款：照舊（替換）');

// 單人升星共用函式
const peg = { type: 'piggy', level: 1, x: 0, y: 0 };
run.inventory = { piggy: 1 };
check(api.soloStarUp(peg, 'piggy') === true && peg.level === 2 && run.inventory.piggy === 0, '單人升★：★2、扣一個');
check(api.soloStarUp(peg, 'piggy') === false && peg.level === 2, '手頭沒了就不能升');

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
