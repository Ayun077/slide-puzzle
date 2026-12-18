// 替身對局算排位：node sim/vs-shadow.test.mjs
// 1. 手機上打替身（藍方電腦照別人的名片打），記下紀錄
// 2. 全新的 game.js 只拿紅方（玩家）的操作重跑，電腦自己重新思考，勝負與營收必須一樣
// 3. 驗證核心：回報對的給 ok、謊報勝負給 overturned、偷改電腦操作沒有用、紀錄壞掉給 invalid
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';
import { driverRng } from './vs-driver.mjs';
import { verifyShadow } from './verify-core.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
// 手機那份存檔故意買了很多珠：替身用的珠不能跟著手機變
const PHONE = { tutorialDone: true, playerName: 'p', unlockedMarbles: ['brass', 'glass', 'iron', 'jade', 'sakura'] };
const phone = () => loadShowaHeadless(GAME, HTML, { save: PHONE });
const server = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true } });

// 紅方假玩家（藍方交給電腦），用不規則幀率跑，跟真機一樣操作發生在幀與幀之間
function playShadow(api, { stageId, seed, level, card }) {
  const r = driverRng('sh-' + seed);
  api.startVersus(stageId, seed, level, [[], card.charms || []], [{}, card.souls || {}], { name: 'X', cos: card.cos, mar: card.mar }, true);
  const dts = [0.016, 0.031, 0.007, 0.04, 0.0167];
  let f = 0, charge = null;
  for (let guard = 0; guard < 400000; guard++) {
    const vs = api.run.vs;
    if (vs.phase === 'over') break;
    if (vs.phase === 'marble' && !vs.marLock[0]) api.vsAction(0, 'marble', { id: ['brass', 'jade', 'iron'][Math.floor(r() * 3)] });
    else if (vs.phase === 'draft' && vs.draft.order[vs.draft.idx] === 0) {
      const d = vs.draft, free = d.pool.map((x, i) => (x.by < 0 ? i : -1)).filter(i => i >= 0);
      api.vsAction(0, 'pick', { idx: free[Math.floor(r() * free.length)] });
    } else if (vs.phase === 'place' && vs.placer === 0) {
      const inv = vs.inv[0], part = Object.keys(inv).find(k => inv[k] > 0);
      const cands = api.run.pegs.filter(p => p.type === 'empty' || p.type === 'basic');
      const peg = cands[Math.floor(r() * cands.length)];
      if (!part || !peg || !api.vsAction(0, 'place', { pegId: peg.id, part })) api.vsAction(0, 'ready', {});
    } else if (vs.phase === 'round' && r() < 0.05) api.vsAction(0, 'next', {});
    else if (vs.phase === 'play') {
      if (charge != null && vs.step >= charge) { api.vsAction(0, 'chargeEnd', {}); charge = null; }
      else if (charge == null && vs.drops[0] > 0 && r() < 0.05 && api.vsAction(0, 'chargeStart', {})) charge = vs.step + 25 + Math.floor(r() * 100);
    }
    api.vsAdvance(dts[f++ % dts.length]);
  }
  const vs = api.run.vs;
  const winner = vs.wins[0] > vs.wins[1] ? 0 : vs.wins[1] > vs.wins[0] ? 1 : -1;
  return { log: vs.log.slice(), step: vs.step, wins: vs.wins.slice(), cash: vs.cash.slice(), phase: vs.phase, winner };
}

let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };

const cards = [
  { mar: 'sakura', cos: null, charms: [], souls: {} },
  { mar: 'iron', cos: null, charms: ['wide'], souls: {} },
  { mar: 'nope', cos: null, charms: [], souls: {} } // 名片上的珠不認得：兩邊都要退回黃銅
];
const runs = [];
[['skilled', 4], ['master', 10], ['novice', 16], ['shihan', 22]].forEach(([level, stageId], k) => {
  const card = cards[k % cards.length];
  const seed = `shadow-${k}-${stageId}`;
  const live = playShadow(phone(), { stageId, seed, level, card });
  const again = replayVersus(server(), {
    stageId, seed, log: live.log, endStep: live.step, bot: level,
    charms: [[], card.charms], souls: [{}, card.souls], shadow: { name: 'X', cos: card.cos, mar: card.mar }
  });
  const same = JSON.stringify([again.wins, again.cash]) === JSON.stringify([live.wins, live.cash]);
  check(same && live.phase === 'over', `${level} 第 ${stageId} 關：手機 ${live.wins} ${live.cash.map(Math.round)}｜重跑 ${again.wins} ${again.cash.map(Math.round)}`);
  runs.push({ live, card, seed, stageId, level });
});

// ---- 驗證核心 ----
const { live, card, seed, stageId, level } = runs[0];
const job = claim => ({
  match_id: 's1', test_mode: true, level, card,
  payload: { v: server().VS_SIM_VER, seed, stage: stageId, charms: [], souls: {}, log: live.log, end: live.step, claim }
});
let v = verifyShadow(job(live.winner), server);
check(v.status === 'ok' && v.winnerSide === live.winner, `照實回報 → ${v.status}`);
const lie = live.winner === 0 ? 1 : 0;
v = verifyShadow(job(lie === 0 ? 0 : 1), server);
check(live.winner === -1 || v.status === 'overturned', `謊報勝負 → ${v.status}（重跑 ${v.winnerSide}）`);
// 把電腦那一方的發射全刪掉（想讓電腦不出手）：重跑不看紀錄裡電腦的操作，結果不變
const j2 = job(live.winner);
j2.payload = { ...j2.payload, log: live.log.filter(a => !(a.o === 1 && a.type === 'chargeStart')) };
v = verifyShadow(j2, server);
check(v.status === 'ok' && v.winnerSide === live.winner, `刪掉電腦操作 → ${v.status}，勝方 ${v.winnerSide}`);
const j3 = job(live.winner);
j3.payload = { ...j3.payload, log: [{ s: 'x' }] };
check(verifyShadow(j3, server).status === 'invalid', '紀錄格式壞掉 → invalid');
const j4 = job(live.winner);
j4.payload = { ...j4.payload, stage: 0 };
check(verifyShadow(j4, server).status === 'invalid', '第壹關（不在對戰盤面裡）→ invalid');
const j5 = job(live.winner);
j5.test_mode = false; j5.owned = []; j5.payload = { ...j5.payload, charms: ['toll'] };
check(verifyShadow(j5, server).status === 'invalid', '帶沒買的御守 → invalid');

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
