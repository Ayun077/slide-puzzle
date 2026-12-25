// 四款網頁遊戲的錯誤與遊玩紀錄：四份一樣、放在最前面、伺服器沒裝就什麼內容都不送、同一局不重複記、訊息裡的私人內容有拿掉。
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const PROTO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GAMES = { showa: '83-pinball-mint', shimenawa: '88-kekkai-seal', monster: '31-monster-claims-cards', darwin: '87-darwin-almanac' };
const read = (d, f) => readFileSync(join(PROTO, d, f), 'utf8').replace(/\r\n/g, '\n');
let bad = 0;
const ok = (c, m) => { if (!c) bad++; console.log(`${c ? 'OK' : 'NG'} ${m}`); };
const code = read(GAMES.showa, 'report.js');
for (const [g, d] of Object.entries(GAMES)) {
  ok(read(d, 'report.js') === code, `${g} 的 report.js 跟昭和一樣`);
  const first = /<script\b[^>]*>/.exec(read(d, 'index.html').replace(/<!--[\s\S]*?-->/g, ''))[0];
  ok(first.includes('report.js') && first.includes(`data-game="${g}"`) && first.includes('data-play') === (g !== 'showa'), `${g} 是第一支程式、名字正確`);
}

const LIVE = { protocol: 'https:', hostname: 'example.com', origin: 'https://example.com' };
function boot({ reply = b => (b.p_items.length ? 'ok' : 'ok'), store = new Map(), location = LIVE, play = true, cap, now = Date.now() } = {}) {
  const sent = [], on = {}, clock = { now };
  class D extends Date { constructor(...a) { super(...(a.length ? a : [clock.now])); } static now() { return clock.now; } }
  const w = {
    location, navigator: { onLine: true }, AbortController, Date: D, clearTimeout() {}, setTimeout: () => 1, Capacitor: cap,
    document: { currentScript: { dataset: play ? { game: 'monster', play: '' } : { game: 'monster' } }, querySelector: () => ({ src: 'https://example.com/game.js?v=7' }) },
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    addEventListener: (k, f) => { on[k] = f; },
    fetch: async (u, o) => { const b = JSON.parse(o.body); sent.push(b); const r = reply(b); return { ok: typeof r === 'string', status: typeof r === 'string' ? 200 : r, json: async () => r }; }
  };
  w.window = w;
  vm.runInNewContext(code, w);
  const queue = () => JSON.parse(store.get('rp_queue_monster') || '[]');
  return { w, on, sent, store, queue, clock, kinds: () => queue().map(x => x.k).join() };
}
{
  const p = boot({ reply: () => 404 });
  p.on.load(); p.w.GameReport.start('normal', '1');
  await p.w.GameReport.flush();
  ok(p.sent.length === 1 && p.sent[0].p_items.length === 0 && !p.queue().length, '伺服器沒裝：只送一次空探問，手機裡的也丟掉');
  p.w.GameReport.end(true); await p.w.GameReport.flush();
  ok(p.sent.length === 1 && !p.queue().length, '沒裝的那天不再記也不再送');
}
{
  const p = boot();
  p.on.load(); p.on.load();
  p.w.GameReport.start('normal', '1'); p.w.GameReport.start('normal', '1');
  p.clock.now += 65000;
  p.w.GameReport.end(false, 'fired_g', '第 1 週第 3 天'); p.w.GameReport.end(false, 'fired_g');
  ok(p.kinds() === 'open,start,lose' && p.queue()[2].secs === 65 && p.queue()[0].ver === '7', '一天記一次開啟；重來不重複記；結束只記一次');
  await p.w.GameReport.flush();
  ok(p.sent.length === 2 && p.sent[1].p_items.length === 3 && !p.queue().length, '裝好了：探問之後整批送出，送完清空');
  p.clock.now += 864e5; p.on.load();
  ok(p.queue()[0].age === 1, '隔天再開，age 是 1');
}
{
  const p = boot({ reply: b => (b.p_items.length ? 'busy' : 'ok') });
  p.on.load(); await p.w.GameReport.flush();
  ok(p.queue().length === 1, '伺服器太忙就留著');
  const o = boot({ reply: () => 0 });
  o.on.load(); await o.w.GameReport.flush();
  ok(o.queue().length === 1, '斷線就留著');
}
{
  const p = boot({ play: false });
  p.on.load(); p.w.GameReport.start('a', 'b'); p.w.GameReport.end(true);
  ok(!p.queue().length, '昭和只記錯誤');
  const err = (name, message, stack) => p.on.error({ target: p.w, error: { name, message, stack } });
  err('TypeError', "Cannot read properties of null (reading 'x')", 'TypeError: …\n    at f (https://example.com/a/game.js?v=7:12:34)');
  err('TypeError', "Cannot read properties of null (reading 'x')", 'TypeError: …\n    at f (https://example.com/a/game.js?v=7:12:34)');
  ok(p.queue().length === 1 && p.queue()[0].src === 'game.js:12:34' && p.queue()[0].msg.includes("'x'"), '同一個錯誤只記一次，有第幾行');
  err('SyntaxError', 'Unexpected token, "{"name":"王小明"}" is not valid JSON https://example.com/p?token=abc', '');
  ok(!/王小明|abc/.test(JSON.stringify(p.queue())), '存檔內容與網址參數不會帶出去');
  p.on.unhandledrejection({ reason: { name: 'NotAllowedError', message: 'play() failed' } });
  p.on.unhandledrejection({ reason: { name: 'TypeError', message: 'Failed to fetch' } });
  ok(p.queue().length === 2, '斷線、瀏覽器擋聲音不算錯誤');
  p.on.unhandledrejection({ reason: undefined });
  p.on.error({ target: { tagName: 'SCRIPT', src: 'https://example.com/g/cards.js?v=1' } });
  p.on.error({ target: { tagName: 'IMG', src: 'https://example.com/g/a.png' } });
  ok(p.queue().at(-1).msg === '載不到 cards.js', '程式檔載不到會記，圖片不記');
  for (let i = 0; i < 20; i++) err('E', `錯${i}`, '');
  ok(p.queue().length <= 5, '一次開啟最多記 5 種');
}
{
  const at = { protocol: 'http:', hostname: '127.0.0.1', origin: 'http://127.0.0.1' };
  const p = boot({ location: at }); p.on.load();
  const q = boot({ location: { ...at, hostname: 'localhost' }, cap: {} }); q.on.load();
  ok(!p.queue().length && q.queue().length === 1, '電腦本機測試不記，手機 App 要記');
}
console.log(bad ? `沒過 ${bad} 項` : 'PASS');
process.exit(bad ? 1 : 0);
