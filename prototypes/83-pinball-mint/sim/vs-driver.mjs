// 對戰測試用的假玩家：依階段送出合法操作，打完整場（重跑測試、賽後驗證測試共用）

export function driverRng(seed) {
  let h = 2166136261 >>> 0;
  for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = (Math.imul(h ^ (h >>> 13), 1103515245) + 12345) >>> 0; return h / 4294967296; };
}

// 假玩家：依階段送出合法操作，打完整場（最多 15 分鐘的模擬時間）
// opts.guestHold = false：藍方不用延遲補償（真實線上只有房主會送 chargeHold，賽後驗證測試要用這個）
export function playScripted(api, stageId, seed, opts = {}) {
  const r = driverRng('drv-' + seed);
  const MARBLES = ['brass', 'glass', 'iron', 'taichi', 'koban', 'amber', 'jade', 'sakura', 'lucky7', 'shogun'];
  api.startVersus(stageId, seed, null, null, opts.souls);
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
          if (api.vsAction(o, 'chargeStart', {})) charge[o] = { endAt: vs.step + 20 + Math.floor(r() * 120), hold: r() < 0.3 && (o === 0 || opts.guestHold !== false) };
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
