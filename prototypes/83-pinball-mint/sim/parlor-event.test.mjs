// 突發事件字條：寫的數字要和實際發生的一樣，有隨機結果的要讓玩家看到結果才往下走
// 用法：node sim/parlor-event.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't', gems: 9999, clearedStages: [...Array(29).keys()], upgrades: { wrenchUses: 2 } } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const doc = api.eventDom;
const num = s => Number((s.match(/[\d,]+/) || ['0'])[0].replace(/,/g, '')) * (/−/.test(s) ? -1 : 1);
const big = el => (el.innerHTML.match(/<b[^>]*>(.*?)<\/b>/) || [])[1];
const seen = {};
for (let i = 0; i < 1200; i++) {
  api.save.gems = 9999; // 入場費會扣金錠
  api.startStage(10, 'campaign');
  const run = api.run;
  run.wave = 2; run.cash = 90896; run.wrenchLeft = 2; run.dropsLeft = 6;
  api.grantRelic('maneki');
  run.pegs.filter(p => p.type === 'empty').slice(0, 3).forEach(p => { p.type = 'gold'; p.level = 1; });
  run.pegs.filter(p => p.type === 'empty').slice(0, 1).forEach(p => { p.type = 'split'; p.level = 2; });
  const before = { cash: run.cash, bill: api.currentWaveBill(), balls: run.dropsLeft, pull: run.wrenchLeft };
  const pins = run.pinPulls || 0;
  let done = 0;
  api.openParlorEvent(() => { done += 1; });
  const title = doc.title.textContent, get = big(doc.get), cost = big(doc.cost), all = doc.get.innerHTML + doc.cost.innerHTML, doc0 = { get: doc.get.innerHTML, cost: doc.cost.innerHTML };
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
  if (title === '猜骰子單雙') need((dCash === num(get) || dCash === num(cost)) && num(get) === -num(cost) && run.wrenchLeft === before.pull, `賭局要賺賠一樣多 ${dCash}`);
  else if (/帳單/.test(all)) need(api.currentWaveBill() - before.bill === (/帳單/.test(doc0.cost) ? num(cost) : num(get)), `帳單 ${api.currentWaveBill() - before.bill}／${cost}`);
  else if (/現金/.test(all)) need(dCash === (/\$/.test(cost) ? num(cost) : num(get)), `現金 ${dCash}`);
  if (title === '店長招待') need(run.eventSlotBonus === 1, '每個袋子 +1 倍');
  const dBall = run.dropsLeft - before.balls;
  if (title === '猜硬幣正反面') need(dBall === 3 || dBall === -2, `猜硬幣 ${dBall}`);
  else if (/這一波彈珠</.test(all)) need(dBall === (/這一波彈珠</.test(doc0.cost) ? num(cost) : num(get)), `彈珠數 ${dBall}`);
  if (title === '店貓跳上機台') need(dBall === 2 && dCash === num(cost), `貓：珠 ${dBall}、現金 ${dCash}`);
  if (title === '學徒來幫忙') need(run.pinPulls === pins + 1, '細釘多一根');
  need(run.pegs.every(p => p.type !== 'empty' || (p.level || 1) === 1), '拿走的孔要乾淨');
}
for (const [t, v] of Object.entries(seen)) ok(!v.errs.size, `${t}（${v.n} 次${v.result ? `，結果例：${v.sample.trim()}` : ''}）${[...v.errs].join('；')}`);
{ // 事件放的人或東西要對得上，不能拿那一區的老闆來充數
  const art = api.EVENT_ART, src = readFileSync(new URL('game.js', R), 'utf8'), pic = readFileSync(new URL('story-art.js', R), 'utf8'), por = readFileSync(new URL('portraits.js', R), 'utf8');
  const a = src.indexOf('function openParlorEvent('), ids = [...src.slice(a, src.indexOf('const had = run.eventIds', a)).matchAll(/^ {8}id: '(\w+)'/gm)].map(m => m[1]);
  const lack = ids.filter(id => !(typeof art[id] === 'string' ? por.includes(`${art[id]}() {`) : new RegExp(`\\n ${art[id]}\\(`).test(pic)));
  ok(ids.length === 17 && !lack.length, `17 種事件都有自己的圖${lack}`);
}
ok(Object.keys(seen).length === 17, `17 種事件都抽到（${Object.keys(seen).length}）`);
{ // 手上已經是最高級的珠，就不會叫你換珠；同一局不重複
  let swap = 0, twice = 0;
  for (let i = 0; i < 150; i++) {
    api.save.gems = 9999; api.save.unlockedMarbles = ['brass', 'shogun']; api.save.equippedMarble = 'shogun'; api.startStage(10, 'campaign');
    const run = api.run, got = []; run.wave = 2; run.cash = 90896;
    for (let k = 0; k < 3; k++) { api.openParlorEvent(() => {}); got.push(doc.title.textContent); doc.decline ? doc.decline.onclick() : 0; }
    if (run.marble.id !== 'shogun') bad += 1;
    swap += got.includes('店主秘藏珠') ? 1 : 0; twice += new Set(got).size < 3 ? 1 : 0;
  }
  ok(!swap, '拿天下布武印時不會出現換珠事件'); ok(!twice, '同一局三次事件都不同');
}
{ // 店主秘藏珠：字條寫的就是換到的那顆，越高級帳單加越多
  const pay = {}; let wrong = 0;
  for (let i = 0; i < 1500; i++) {
    api.save.gems = 9999; api.save.unlockedMarbles = ['brass']; api.save.equippedMarble = 'brass'; api.startStage(10, 'campaign');
    const run = api.run; run.wave = 2; run.cash = 90896;
    api.openParlorEvent(() => {});
    if (doc.title.textContent !== '店主秘藏珠') continue;
    const get = doc.get.innerHTML, was = api.currentWaveBill();
    doc.accept.onclick();
    if (!get.includes(run.marble.name)) wrong += 1;
    pay[run.marble.id] = +(api.currentWaveBill() / was).toFixed(2);
  }
  const v = ['taichi', 'sakura', 'lucky7', 'shogun'].map(k => pay[k]);
  ok(!wrong && v.every((x, i) => x > (i ? v[i - 1] : 1)), `換珠越高級越貴，字條寫的就是拿到的：${v.join('／')}`);
}
{ // 猜硬幣、猜骰子：兩邊都能押，押哪邊都是一半一半，開出來的寫在標題上
  const bet = doc.bet, c = {}, off = [];
  for (let i = 0; i < 2500; i++) {
    api.save.gems = 9999; api.startStage(10, 'campaign');
    const run = api.run; run.wave = 2; run.cash = 90000; run.dropsLeft = 6; run.mutator = null;
    api.openParlorEvent(() => {});
    const t = doc.title.textContent; if (!/^猜/.test(t)) continue;
    const side = i % 2, up = /骰子/.test(t) ? ['單數', '雙數'] : ['正面', '反面'], k = t + up[side], was = run.cash + run.dropsLeft;
    (side ? bet : doc.accept).onclick();
    const r = doc.title.textContent, win = run.cash + run.dropsLeft > was;
    if (r.startsWith(up[side]) !== win || /猜中/.test(r) !== win) off.push(`${k} ${r} ${win}`);
    (c[k] ||= []).push(win ? 1 : 0);
  }
  const v = Object.entries(c).map(([k, a]) => [k, a.reduce((x, y) => x + y, 0) / a.length]);
  ok(v.length === 4 && !off.length && v.every(([, p]) => p > 0.3 && p < 0.7), `正／反、單／雙都能押：${v.map(([k, p]) => `${k} ${Math.round(p * 100)}%`).join('、')}${off.slice(0, 2)}`);
}
{ // 店主秘藏珠：跟著手上這顆珠的研磨等級和魂
  let n = 0, off = 0;
  for (let i = 0; i < 600; i++) {
    api.save.gems = 9999; api.save.unlockedMarbles = ['brass', 'iron']; api.save.marbleLv = { brass: 2 }; api.save.equippedMarble = 'brass'; api.startStage(10, 'campaign');
    const run = api.run; run.wave = 2; run.cash = 90000; run.marble = { ...run.marble, souls: ['iron'] };
    api.openParlorEvent(() => {}); if (doc.title.textContent !== '店主秘藏珠') continue;
    const say = doc.get.innerHTML; doc.accept.onclick(); n += 1;
    if (run.marble.id === 'brass' || run.marble.lv !== 2 || !run.marble.souls.includes('iron') || !/研磨 2 級/.test(say)) off += 1;
  }
  ok(n && !off, `秘藏珠跟著原本的等級和魂（${n} 次，不對 ${off} 次）`);
}
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
