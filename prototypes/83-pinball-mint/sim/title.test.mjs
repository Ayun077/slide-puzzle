// 開場店門口（title.js）：不靠 game.js 就能畫；玩家先點了，game.js 到了要接得上。用法：node sim/title.test.mjs
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'NG  ') + m); if (!c) bad++; };

function shop({ save = null, nav = 'zh-TW', still = false, search = '' } = {}) {
  let now = 1000, frames = [], timers = []; const click = [], texts = [], shut = []; let asks = 0;
  const any = () => new Proxy(function () {}, { get: (_, k) => (k === 'fillText' ? s => texts.push(s) : any()), set: () => true, apply: () => any() });
  const node = () => { const cls = new Set(); return { get clientWidth() { asks++; return 375; }, clientHeight: 812, width: 0, height: 0, textContent: '', getContext: any, toDataURL: () => 'data:,', style: {}, setAttribute() {}, focus() {},
    addEventListener: (k, f) => k === 'click' && click.push(f), classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c), toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) } }; };
  const els = { titleScreen: node(), titleCv: node(), titleTip: node() }; els.titleScreen.classList.add('hidden');
  const win = { matchMedia: () => ({ matches: still }), addEventListener() {}, removeEventListener() {}, showaLangFonts() {} };
  const doc = { getElementById: id => els[id], createElement: node, documentElement: { dataset: {}, classList: { add: c => shut.push(c) } } };
  new Function('window', 'document', 'location', 'localStorage', 'navigator', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'Image', read('title.js'))(
    win, doc, { search, hash: '' }, { getItem: k => (save && k === 'pinball_mint_showa_v6' ? JSON.stringify(save) : null) }, { languages: [nav] }, { now: () => now },
    f => frames.push(f), () => { frames = []; }, (f, ms) => timers.push([now + ms, f]), class {});
  const run = ms => { for (const end = now + ms; now < end;) { now += 20; const f = frames; frames = []; f.forEach(x => x(now)); const due = timers.filter(t => t[0] <= now); timers = timers.filter(t => t[0] > now); due.forEach(t => t[1]()); } };
  const log = []; const T = win.SHOWA_TITLE;
  return { T, run, log, texts, shut, asks: () => asks, doc, tip: els.titleTip, shown: () => !els.titleScreen.classList.contains('hidden'), tap: e => click.forEach(f => f(e)), cv: els.titleCv, el: els.titleScreen,
    attach: () => T.attach({ lang: doc.documentElement.dataset.lang, thud: () => log.push('咚'), jara: () => log.push('嘩'), leave: f => { log.push('進店'); f(); } }) };
}

{ const s = shop(); ok(s.shown() && s.T.up() && s.tip.textContent === '點一下開燈', '不用 game.js 就看得到店門口'); s.run(9000); ok(s.shown(), '沒點就一直等'); }
{ const s = shop(); s.attach(); s.tap(); s.run(2900); ok(s.shown(), '平常：燈亮完還留一秒看玩家，不進店'); s.run(600); ok(!s.shown() && s.log.join() === '咚,咚,嘩,進店', '平常：開燈、兩聲、進店一次'); }
{ const s = shop(); s.tap(); s.run(6000); ok(s.shown() && s.tip.textContent === '開門中' && !s.tip.classList.contains('hidden'), '先點：燈亮完停在門口，寫「開門中」'); s.attach(); ok(s.tip.classList.contains('hidden'), '店好了，提示收掉'); s.run(900); ok(!s.shown() && s.log.join() === '進店', '店好了自己進去，不用再點'); }
{ const s = shop(); s.tap(); s.tap(); s.run(300); ok(s.shown(), '先連點兩下：還不能進'); s.attach(); s.run(60); ok(!s.shown() && s.log.join() === '進店', '先連點兩下：店好了馬上進，只進一次'); }
{ const s = shop({ still: true }); s.tap(); s.run(500); s.attach(); s.run(400); ok(!s.shown() && s.log.includes('進店'), '減少動態也進得去'); }
{ const s = shop({ search: '?code=abc' }); ok(!s.shown() && !s.T.up(), '登入導回來不擋'); }
for (const [save, nav, want] of [[{ gems: 1, settings: { lang: 'ja' } }, 'zh-TW', 'ja'], [null, 'en-US', 'en'], [null, 'zh-CN', 'zh-Hans'], [{ settings: { lang: 'ja' } }, 'zh-TW', 'zh-Hant']]) ok(shop({ save, nav }).doc.documentElement.dataset.lang === want, `語言：${want}`);

{ const s = shop(); s.run(3000); ok(s.shut.join() === 'shut' && s.asks() === 1, '載入時主頁不排版，畫面大小只量一次'); }
{ const s = shop({ search: '?code=abc' }); ok(!s.shut.length, '登入導回來時主頁照常排版'); }
{ const g = read('game.js'); ok((g.match(/openShop\(\);/g) || []).length >= 3 && /leave: close => \{ openShop\(\);/.test(g), '畫主頁前、進店前、沒有店門口時都會把主頁放出來'); }

// 先摸貓：點三下貓都不開燈，跑進店的每一格都畫得出來，之後照常開燈進店
for (const still of [false, true]) {
  const s = shop({ still }); s.attach(); s.run(200);
  const h = s.cv.height / 2, k = Math.min(375 / 390, 812 / h); s.el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 375, height: 812 });
  const cat = { clientX: 76 * k, clientY: (812 - h * k) / 2 + (h * 0.912 - 40) * k }; let err = '';
  try { for (let i = 0; i < 3; i++) { s.tap(cat); s.run(200); } s.run(1500); } catch (e) { err = e.message; }
  ok(!err && s.shown() && !s.T.lit() && s.T.cat(), `摸貓三下${still ? '（減少動態）' : ''}：不開燈、貓進店 ${err}`);
  s.tap(); s.run(3600); ok(!s.shown(), '貓進店後照常開燈進店');
}

const html = read('index.html'), at = s => html.indexOf(s);
ok(at('id="titleScreen"') < at('src="./title.js') && at('src="./title.js') < at('href="./style.css'), '店門口排在 style.css 前面');
ok(!/href="\.\/style\.css/.test(html.slice(0, at('</head>'))), 'style.css 沒有放回 <head>');
{ const pre = [...html.matchAll(/rel="preload"[^>]*href="([^"]+)"/g)].map(m => m[1]); ok(pre.length === 1 && pre.every(u => read('fonts.css').includes(`"${u}"`)), '先載的字型網址跟 fonts.css 一致'); }
ok(!/gems !== 'number'/.test(read('title.js')) && /SAVE_KEY = FULL_TEST \? 'pinball_mint_showa_fulltest' : 'pinball_mint_showa_v6'/.test(read('game.js')), '存檔名稱跟 game.js 一樣');
console.log(bad ? `FAIL ${bad}` : '全部通過'); process.exitCode = bad ? 1 : 0;
