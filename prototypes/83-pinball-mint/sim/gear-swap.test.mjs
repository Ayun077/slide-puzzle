// 2026-12-16 換新的三顆齒輪：舊等級轉換（不能被當成竄改）、一次拿兩張、注連繩加長、落敗退票
// 用法：node sim/gear-swap.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
const load = (extra = {}, G = GAME) => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(29).keys()], ...extra } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

// 有簽章的舊存檔：先用遊戲自己的算法簽好，再讀一次
const sigG = GAME.replace('stageEntryFee, failRefund,', 'computeSaveSig, stageEntryFee, failRefund,');
const a = load({ upgrades: { magnetField: 1, discountDraft: 2, feeRebate: 3, extraDrops: 2 } }, sigG);
const u = a.save.upgrades;
ok(u.linkReach === 1 && u.doubleDraft === 2 && u.lossRefund === 3 && u.extraDrops === 2, '舊等級轉到新齒輪');
ok(!u.magnetField && !u.discountDraft && !u.feeRebate && 'feeRebate' in u, '舊欄位歸零但保留');
const signed = s => { const c = JSON.parse(JSON.stringify(s)); c._sig = a.computeSaveSig(c); return c; };
const old = signed({ ...a.save, gems: 4321, upgrades: { ...Object.fromEntries(Object.keys(u).filter(k => !['linkReach', 'doubleDraft', 'lossRefund'].includes(k)).map(k => [k, 0])), feeRebate: 2 } });
const b = load(old, sigG);
ok(b.save.gems === 4321 && b.save.upgrades.lossRefund === 2, `換版前簽章的存檔照常讀，金錠還在（${b.save.gems}）`);
const c = load(signed(b.save), sigG);
ok(c.save.gems === 4321 && c.save.upgrades.lossRefund === 2, '轉換後再存再讀也不會被當成竄改');

ok(a.UPGRADES.length === 12 && a.UPGRADES.reduce((n, x) => n + x.max, 0) === 29, '齒輪仍是 12 顆、共 29 級（成就用）');
ok(a.UPGRADES.every(x => a.UPG_FX[x.id]), '每顆齒輪都有顯示數字');
const full = id => { const x = a.UPGRADES.find(y => y.id === id); let n = 0; for (let i = 0; i < x.max; i++) n += a.upgradeCost(x, i); return n; };
ok(full('doubleDraft') === 1500 && full('linkReach') === 1500 && full('lossRefund') === 2800, '改滿價格 1,500／1,500／2,800');

// 注連繩加長：主線連動開放後的每一關都要真的多出牽繩位
const pairs = api => { const P = api.run.pegs.filter(p => p.type !== 'pin'), d = api.linkDist(); let n = 0; P.forEach((p, i) => P.forEach((q, j) => { if (i < j && Math.hypot(p.x - q.x, p.y - q.y) <= d) n++; })); return n; };
const count = lv => { const x = load({ upgrades: { linkReach: lv } }); return Array.from({ length: 26 }, (_, i) => { x.save.gems = 9e6; x.startStage(i + 4, 'campaign'); return pairs(x); }); };
const [l0, l1, l2] = [0, 1, 2].map(count);
ok(l0.every((n, i) => l1[i] >= n + 3 && l2[i] >= n + 6), `每關至少多 3／6 處（實際 ${Math.min(...l1.map((n, i) => n - l0[i]))}～${Math.max(...l1.map((n, i) => n - l0[i]))}、${Math.min(...l2.map((n, i) => n - l0[i]))}～${Math.max(...l2.map((n, i) => n - l0[i]))}）`);

// 一次拿兩張
const seq = lv => { const x = load({ upgrades: { doubleDraft: lv } }); x.startStage(10, 'campaign'); return [1, 2, 3].map(() => { x.openWaveDraft(); return x.run.draftPicks; }).join(); };
ok(seq(0) === '1,1,1' && seq(1) === '2,1,1' && seq(2) === '2,2,1', `補給張數 ${seq(0)}／${seq(1)}／${seq(2)}`);

// 落敗退票
const r = lv => { const x = load({ upgrades: { lossRefund: lv } }); return [x.failRefund(1000, 0, 5), x.failRefund(1000, 4, 5), x.failRefund(1000, 0, 5, true)].join(); };
ok(r(0) === '250,530,500' && r(1) === '600,600,600' && r(3) === '800,800,800', `退票 ${r(0)} → ${r(3)}`);
const f = load({ upgrades: { lossRefund: 3 } });
ok(f.stageEntryFee(f.STAGES[29]) === 1500, '門票是原價');
f.startStage(29, 'campaign'); const g0 = f.save.gems; f.run.wave = 3; f.finishRun(false);
ok(f.save.gems === g0 + 1200 && f.run.lastReward + f.run.adBonus === 1500, '看廣告最多退到原價，不會倒賺');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
