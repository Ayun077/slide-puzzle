// 對戰重跑一致性測試：node sim/vs-replay.test.mjs
// 1. 用假玩家打完整場對戰，記下操作紀錄
// 2. 開一份全新的 game.js，用同一個種子和紀錄重跑，結果必須完全相同
// 3. 多組種子、多個盤面各跑一次
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';
import { driverRng, playScripted } from './vs-driver.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const SAVE = { tutorialDone: true, playerName: 'test', gems: 0 }; // 沒有 gems 整份存檔會被當成壞檔丟掉
const fresh = () => loadShowaHeadless(GAME, HTML, { save: SAVE });

// 用不規則幀率跑：模擬真機每幀呼叫 vsAdvance(幀間隔)，操作發生在幀與幀之間
function playWithFrames(api, stageId, seed, frameDts) {
  const r = driverRng('frm-' + seed);
  api.startVersus(stageId, seed);
  let f = 0;
  const charge = [null, null];
  for (let guard = 0; guard < 200000; guard++) {
    const vs = api.run.vs;
    if (vs.phase === 'over') break;
    if (vs.phase === 'marble') { api.vsAction(0, 'marble', { id: 'brass' }); api.vsAction(1, 'marble', { id: 'jade' }); }
    else if (vs.phase === 'draft') { const d = vs.draft; api.vsAction(d.order[d.idx], 'pick', { idx: d.pool.findIndex(x => x.by < 0) }); }
    else if (vs.phase === 'place') api.vsAction(vs.placer, 'ready', {});
    else if (vs.phase === 'round') api.vsAction(0, 'next', {});
    else if (vs.phase === 'play') {
      for (const o of [0, 1]) {
        if (charge[o] && vs.step >= charge[o]) { api.vsAction(o, 'chargeEnd', {}); charge[o] = null; }
        else if (!charge[o] && vs.drops[o] > 0 && r() < 0.05 && api.vsAction(o, 'chargeStart', {})) charge[o] = vs.step + 30 + Math.floor(r() * 90);
      }
    }
    api.vsAdvance(frameDts[f++ % frameDts.length]);
  }
  const vs = api.run.vs;
  return { log: vs.log.slice(), result: { step: vs.step, wins: vs.wins.slice(), cash: vs.cash.slice(), phase: vs.phase } };
}

let fail = 0;
const frameSets = {
  '30 幀': [1 / 30],
  '60 幀': [1 / 60],
  '144 幀': [1 / 144],
  '不規則': [0.016, 0.031, 0.007, 0.04, 0.012, 0.022, 0.0167, 0.035]
};
for (const [name, dts] of Object.entries(frameSets)) {
  const live = playWithFrames(fresh(), 7, 'frames-1', dts);
  const again = replayVersus(fresh(), { stageId: 7, seed: 'frames-1', log: live.log, endStep: live.result.step });
  const same = JSON.stringify([again.wins, again.cash]) === JSON.stringify([live.result.wins, live.result.cash]);
  if (!same || live.result.phase !== 'over') fail++;
  console.log(`${same ? 'OK ' : 'NG '} 幀率 ${name}：${live.result.phase} 勝場 ${live.result.wins} 營收 ${live.result.cash.map(Math.round)}｜重跑 ${again.wins} ${again.cash.map(Math.round)}｜${live.result.step} 步`);
}

const cases = [];
const stages = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28];
for (let k = 0; k < stages.length; k++) cases.push({ stageId: stages[k], seed: `t${k}-${stages[k] * 7919}` });

const t0 = Date.now();
for (const c of cases) {
  const live = playScripted(fresh(), c.stageId, c.seed);
  const t1 = Date.now();
  const again = replayVersus(fresh(), { stageId: c.stageId, seed: c.seed, log: live.log, endStep: live.result.step });
  const ms = Date.now() - t1;
  const same = JSON.stringify([again.wins, again.cash, again.winner]) === JSON.stringify([live.result.wins, live.result.cash, live.result.winner]);
  if (!same || live.result.phase !== 'over') fail++;
  console.log(`${same ? 'OK ' : 'NG '} 盤面 ${c.stageId} 種子 ${c.seed}：${live.result.phase} 勝場 ${live.result.wins} 營收 ${live.result.cash.map(Math.round)}｜重跑 ${again.wins} ${again.cash.map(Math.round)}｜${live.log.length} 筆操作、${live.result.step} 步、重跑 ${ms} ms`);
}
console.log(`共 ${cases.length} 場，失敗 ${fail}，總耗時 ${Date.now() - t0} ms`);
process.exit(fail ? 1 : 0);
