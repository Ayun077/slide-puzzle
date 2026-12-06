// 對戰重跑一致性測試：node sim/vs-replay.test.mjs
// 1. 用假玩家打完整場對戰，記下操作紀錄
// 2. 開一份全新的 game.js，用同一個種子和紀錄重跑，結果必須完全相同
// 3. 多組種子、多個盤面各跑一次
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const SAVE = { tutorialDone: true, playerName: 'test' };
const fresh = () => loadShowaHeadless(GAME, HTML, { save: SAVE });

function driverRng(seed) {
  let h = 2166136261 >>> 0;
  for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = (Math.imul(h ^ (h >>> 13), 1103515245) + 12345) >>> 0; return h / 4294967296; };
}

// 假玩家：依階段送出合法操作，打完整場（最多 15 分鐘的模擬時間）
export function playScripted(api, stageId, seed) {
  const r = driverRng('drv-' + seed);
  const MARBLES = ['brass', 'glass', 'iron', 'taichi', 'koban', 'amber', 'jade', 'sakura', 'lucky7', 'shogun'];
  api.startVersus(stageId, seed);
  const charge = [null, null]; // { endAt, hold }
  const limit = 120 * 60 * 15;
  while (api.run && api.run.vs && api.run.vs.step < limit) {
    const run = api.run;
    const vs = run.vs;
    if (vs.phase === 'over') break;
    if (vs.phase === 'marble') {
      for (const o of [0, 1]) if (!vs.marLock[o]) api.vsAction(o, 'marble', { id: MARBLES[Math.floor(r() * MARBLES.length)] });
    } else if (vs.phase === 'draft') {
      const d = vs.draft;
      const free = d.pool.map((x, i) => (x.by < 0 ? i : -1)).filter(i => i >= 0);
      api.vsAction(d.order[d.idx], 'pick', { idx: free[Math.floor(r() * free.length)] });
    } else if (vs.phase === 'place') {
      const o = vs.placer;
      const inv = vs.inv[o];
      const part = Object.keys(inv).find(k => inv[k] > 0);
      if (part) {
        const isMod = p => p.type !== 'empty' && p.type !== 'basic' && p.type !== 'pin';
        // 只放空孔，或在自己同款零件上升星（換掉自己別款零件會把舊零件退回手上，假玩家會換個沒完）
        const cands = run.pegs.filter(p => p.type !== 'pin'
          && (!isMod(p) || (p.owner === o && p.type === part && (p.level || 1) < 3)));
        const peg = cands[Math.floor(r() * cands.length)];
        if (!peg || !api.vsAction(o, 'place', { pegId: peg.id, part })) api.vsAction(o, 'ready', {}); // 放不下就直接結束佈陣
      } else {
        api.vsAction(o, 'ready', {});
      }
    } else if (vs.phase === 'play') {
      for (const o of [0, 1]) {
        if (charge[o]) {
          if (vs.step >= charge[o].endAt) {
            api.vsAction(o, charge[o].hold ? 'chargeHold' : 'chargeEnd', charge[o].hold ? { steps: 6 + Math.floor(r() * 20) } : {});
            charge[o] = null;
          }
        } else if (vs.drops[o] > 0 && r() < 0.02) {
          if (api.vsAction(o, 'chargeStart', {})) charge[o] = { endAt: vs.step + 20 + Math.floor(r() * 120), hold: r() < 0.3 };
        }
      }
    } else if (vs.phase === 'round') {
      if (r() < 0.01) api.vsAction(0, 'next', {});
    }
    api.vsSimStep();
  }
  const vs = api.run.vs;
  return {
    log: vs.log.slice(),
    result: {
      phase: vs.phase,
      step: vs.step,
      wins: vs.wins.slice(),
      cash: vs.cash.slice(),
      winner: vs.phase === 'over' ? (vs.wins[0] > vs.wins[1] ? 0 : vs.wins[1] > vs.wins[0] ? 1 : -1) : null
    }
  };
}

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
