// 對戰喊話：句子三語齊全、太密或看不懂的不收、關掉就不顯示、不動到比賽
// node sim/shout.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const src = read('game.js');
const hook = '  function shoutClose() {';
const api = loadShowaHeadless(src.replace(hook, `  save.__t = { SHOUTS, SHOUT_REPLY, shoutSend, shoutRecv, shoutOn, startVersus, run: () => run };\n${hook}`), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 9, clearedStages: [...Array(30).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const t = api.save.__t;
ok(t.SHOUTS.length === 8 && t.SHOUTS.every(s => s.length === 3 && s.every(x => x && x.length <= 18)), '8 句、三語都有、不會太長');
ok(t.SHOUT_REPLY.length === t.SHOUTS.length && t.SHOUT_REPLY.flat().every(k => t.SHOUTS[k]), '師傅每句都回得出來');
t.startVersus(0, null, null);
ok(!t.shoutOn() && !t.shoutSend(0), '同一台手機雙人：沒有喊話');
t.startVersus(0, 'seed-a', 'master');
const snap = () => { const v = t.run().vs; return JSON.stringify([v.phase, v.cash, v.inv, v.wins, v.placer, v.drops]); };
const s0 = snap();
ok(t.shoutOn() && t.shoutSend(0) && !t.shoutSend(1), '跟師傅打可以喊，連喊會被擋');
ok(![99, -1, 1.5, '1', null, '<b>'].some(k => t.shoutRecv({ k })) && !t.shoutRecv(null), '看不懂的句子不收');
ok(t.shoutRecv({ k: 1 }) && !t.shoutRecv({ k: 1 }), '對手連喊只顯示第一句');
ok(snap() === s0, '喊話不影響比賽');
process.exit(bad ? 1 : 0);
