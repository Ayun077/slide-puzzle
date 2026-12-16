// 有千兩砧／雷神太鼓時，單機不再出小判砧／太鼓；沒有的人、名台不受影響
// 用法：node sim/upper-parts.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const G = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const load = giftParts => loadShowaHeadless(G, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, clearedStages: [...Array(30).keys()], storySeen: { prologue: 1 } } , giftParts });
function seen(gifts, mode, ids) {
  const api = load(), c = {};
  for (const id of ids) for (let i = 0; i < 60; i++) {
    api.save.gems = 9e6; api.save.giftParts = gifts;
    api.startStage(id, mode);
    const inv = api.run.inventory;
    Object.keys(inv).forEach(k => { if (inv[k] > 0) c[k] = (c[k] || 0) + inv[k]; if (!(inv[k] >= 0)) c.bad = 1; });
    api.buildDraftPicks().forEach(p => { if (p.kind === 'part') c[`d_${p.key}`] = 1; });
  }
  return c;
}
for (const mode of ['campaign', 'endless', 'daily']) {
  const c = seen(['senryo', 'raiko'], mode, [1, 10, 28]);
  ok(!c.gold && !c.mult && !c.d_gold && !c.d_mult && !c.bad, `${mode}：兩個都有，開局和補給都沒有小判砧、太鼓`);
  if (mode !== 'daily') ok(c.senryo >= 180 && (c.d_senryo || c.d_raiko), `${mode}：補給抽得到上位零件`);
}
const one = seen(['senryo'], 'campaign', [10, 28]);
ok(!one.gold && one.mult && !one.raiko, '只有千兩砧：太鼓照常出');
const none = seen([], 'campaign', [10, 28]);
ok(none.gold && none.mult && !none.senryo && !none.raiko, '都沒有：照舊');
const wk = seen(['senryo', 'raiko'], 'weekly', [0]);
ok(wk.gold && wk.mult && !wk.senryo && !wk.d_senryo, '名台：全員同配給，不換');
console.log(bad ? `FAIL ${bad}` : 'PASS');
process.exit(bad ? 1 : 0);
