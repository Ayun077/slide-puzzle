// 突發事件字條：寫的數字要和實際發生的一樣，有隨機結果的要讓玩家看到結果才往下走
// 用法：node sim/parlor-event.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9999, clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const doc = api.eventDom;
const num = s => Number((s.match(/[\d,]+/) || ['0'])[0].replace(/,/g, '')) * (/−/.test(s) ? -1 : 1);
const big = el => (el.innerHTML.match(/<b[^>]*>(.*?)<\/b>/) || [])[1];
const seen = {};
for (let i = 0; i < 400; i++) {
  api.save.gems = 9999; // 入場費會扣金錠
  api.startStage(10, 'campaign');
  const run = api.run;
  run.wave = 2; run.cash = 90896; run.nudgesLeft = 5; run.wrenchLeft = 2; run.dropsLeft = 6;
  api.grantRelic('maneki');
  run.pegs.filter(p => p.type === 'empty').slice(0, 3).forEach(p => { p.type = 'gold'; p.level = 1; });
  const before = { cash: run.cash, bill: api.currentWaveBill(), balls: run.dropsLeft, nudge: run.nudgesLeft, pull: run.wrenchLeft };
  let done = 0;
  api.openParlorEvent(() => { done += 1; });
  const title = doc.title.textContent, get = big(doc.get), cost = big(doc.cost), all = doc.get.innerHTML + doc.cost.innerHTML;
  const st = seen[title] || (seen[title] = { n: 0, errs: new Set(), result: 0 });
  st.n += 1;
  const need = (c, m) => { if (!c) st.errs.add(m); };
  need(!/下波|undefined|NaN/.test(all), `用詞：${all}`);
  doc.accept.onclick();
  if (!done) {
    st.result += 1;
    need(!/undefined|NaN/.test(doc.get.innerHTML), `結果：${doc.get.innerHTML}`);
    st.sample = doc.get.innerHTML.replace(/<[^>]+>/g, ' ');
    doc.accept.onclick();
  }
  need(done === 1, '看完結果沒有往下走');
  const dCash = run.cash - before.cash;
  if (title === '丁半賭局') need(dCash === num(get) || dCash === num(cost), `賭局金額 ${dCash}`);
  else if (/帳單/.test(all)) need(api.currentWaveBill() - before.bill === num(cost), `帳單 ${api.currentWaveBill() - before.bill}／${cost}`);
  else if (/現金/.test(all)) need(dCash === (/\$/.test(cost) ? num(cost) : num(get)), `現金 ${dCash}`);
  if (title === '店長招待') need(run.nudgesLeft - before.nudge === num(cost), '拍台次數');
  if (/這一波彈珠</.test(all)) need(run.dropsLeft - before.balls === num(cost), '彈珠數');
}
for (const [t, v] of Object.entries(seen)) ok(!v.errs.size, `${t}（${v.n} 次${v.result ? `，結果例：${v.sample.trim()}` : ''}）${[...v.errs].join('；')}`);
ok(Object.keys(seen).length === 12, `12 種事件都抽到（${Object.keys(seen).length}）`);
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
