// 全滿測試存檔（?full=1）：每一項都滿、不連伺服器、碰不到正式存檔
// 用法：node sim/full-test.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
let calls = 0;
const net = { supabaseUrl: 'https://x.supabase.co', anonKey: 'k' };
const real = { tutorialDone: true, playerName: 'me', gems: 123, storySeen: { prologue: 1 }, clearedStages: [0, 1] };
const f = loadShowaHeadless(G, HTML, { net, save: real, location: { search: '?full=1' }, fetch: () => { calls += 1; return Promise.reject(new Error('x')); } });
const s = f.save;
ok(s.gems === 999999 && s.playerName !== 'me', '金錠全滿，而且沒有讀到正式存檔');
ok(f.UPGRADES.every(u => s.upgrades[u.id] === u.max), '齒輪改造全滿級');
const ms = [...f.MARBLES, ...f.GIFT_MARBLES];
ok(ms.every(m => s.unlockedMarbles.includes(m.id) && f.marbleLv(m.id) === f.MARBLE_LV_MAX), '彈珠全有、研磨全滿');
ok(Object.keys(f.SOULS).every(f.soulOwned) && ms.every(m => f.soulFit(m.id).length === Math.min(f.SOUL_SLOTS[m.id], 8)), '魂全有、魂格全部裝滿');
ok(s.clearedStages.length === f.STAGES.length && Object.keys(f.MAIN_CHARMS).every(k => s.mainCharms.includes(k)), '關卡全通、主線御守全有');
ok(f.RELICS.every(f.relicUnlocked), '局內御守全部解鎖');
f.startStage(29, 'campaign', true);
ok(f.run && f.run.mode === 'campaign', '最後一關直接開得起來');
await new Promise(r => setTimeout(r, 50));
ok(calls === 0, '完全不連伺服器');
const n = loadShowaHeadless(G, HTML, { save: real });
ok(n.save.gems === 123 && n.save.clearedStages.length === 2, '沒有加參數時照常讀正式存檔');
console.log(bad ? `FAIL ${bad}` : 'PASS');
process.exit(bad ? 1 : 0);
