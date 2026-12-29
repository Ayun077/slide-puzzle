// 隱藏驚喜：除夜之鐘、差一點章。用法：node sim/eggs.test.mjs（先摸貓、挑蔥、店裡摸得到要看畫面，用瀏覽器試）
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), HTML = readFileSync(new URL('index.html', R), 'utf8');
const G = readFileSync(new URL('game.js', R), 'utf8').replace('globalThis.__SHOWA_HEADLESS.api = {', 'globalThis.__SHOWA_HEADLESS.api = { currentWaveBill, endSeal,');
let bad = 0; const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad++; };
const Real = Date, clock = s => { const off = new Real(s).getTime() - Real.now(); globalThis.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off); } static now() { return Real.now() + off; } }; };
const load = () => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 5000, clearedStages: [...Array(12).keys()], storySeen: { prologue: 1 } } });
const hit = (x, n) => { for (let i = 0; i < n; i++) x.joyaTick(); };

clock('2026-12-30T23:00:00'); { const x = load(); x.startStage(3, 'campaign'); hit(x, 200); ok(!x.eggs().bell && !x.eggs().joya, '12/30 不計數'); }
clock('2026-12-31T20:00:00'); {
  const x = load(); x.startStage(3, 'campaign'); x.vsCosItem('title', 'joya_26');
  ok(!x.vsCosOwned('title', 'joya_26'), '還沒響：沒有頭銜'); hit(x, x.JOYA_N - 1); ok(!x.eggs().joya, '第 107 下還沒響');
  hit(x, 1); ok(x.vsCosOwned('title', 'joya_26'), '第 108 下拿到頭銜'); hit(x, 300); ok(x.eggs().joya.length === 1, '只送一次');
}
clock('2027-12-31T20:00:00'); { const x = load(); x.startStage(3, 'campaign'); hit(x, 300); ok(!x.eggs().joya, '沒有當年的頭銜就不響'); }
globalThis.Date = Real;
const seal = (gap, wave, mode = 'campaign') => { const x = load(); x.startStage(3, mode); x.run.wave = wave ?? (mode === 'daily' ? 3 : x.run.stage.bills.length - 1); x.run.cash = x.currentWaveBill() * (1 - gap); x.finishRun(false); return x.endSeal.textContent; };
for (const [gap, wave, mode, want] of [[.005, null, 'campaign', '差一點'], [.0099, null, 'daily', '差一點'], [.011, null, 'campaign', '破產'], [.005, 1, 'campaign', '破產']]) { const s = seal(gap, wave ?? undefined, mode); ok(s === want, `${mode} 差 ${(gap * 100).toFixed(1)}%${wave ? '、不是最後一波' : ''}：${s}`); }
console.log(bad ? `FAIL ${bad}` : '全部通過'); process.exitCode = bad ? 1 : 0;
