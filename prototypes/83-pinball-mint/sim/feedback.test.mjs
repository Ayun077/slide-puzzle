// 四款網頁遊戲的回饋單：核心一模一樣、每種語言題數與選項數對得上、送不出去會留著、連點不會跳題、關掉再開接著填。
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const PROTO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GAMES = { showa: '83-pinball-mint', shimenawa: '88-kekkai-seal', monster: '31-monster-claims-cards', darwin: '87-darwin-almanac' };
const read = (d, f) => readFileSync(join(PROTO, d, f), 'utf8').replace(/\r\n/g, '\n');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log(`NG ${m}`); } else console.log(`OK ${m}`); };

const core = read(GAMES.showa, 'feedback-core.js');
for (const [g, d] of Object.entries(GAMES)) ok(read(d, 'feedback-core.js') === core, `${g} 的核心跟昭和一樣`);

// 只為了拿到每款的文字與題目：核心換成攔截器
for (const [g, d] of Object.entries(GAMES)) {
  let skin;
  const document = { querySelector: () => null, getElementById: () => null, documentElement: { dataset: {} } };
  const w = { FeedbackCore: { create: s => { skin = s; return { text: () => s.text.zh }; } }, document, localStorage: { getItem: () => null } };
  w.window = w;
  vm.runInNewContext(read(d, 'feedback.js'), w);
  const { zh } = skin.text;
  const probs = [];
  if (skin.game !== g) probs.push(`game 是 ${skin.game}`);
  if (zh.q.length !== 3 || zh.q.some(q => !q.key)) probs.push('繁中要有三題而且都有 key');
  for (const [l, t] of Object.entries(skin.text)) {
    for (const k of Object.keys(zh)) if (!t[k] || !t[k].length) probs.push(`${l} 少 ${k}`);
    if (t.q.length !== zh.q.length) probs.push(`${l} 題數不同`);
    t.q.forEach((q, i) => { if (!q.ask || q.opts.length !== zh.q[i].opts.length || new Set(q.opts).size !== q.opts.length) probs.push(`${l} 第 ${i + 1} 題`); });
    if (t.fill.length !== 2 || t.fill.some(f => f.length !== 2 || !(f[0] + f[1]))) probs.push(`${l} 填空`);
  }
  ok(!probs.length, `${g} ${Object.keys(skin.text).join('/')} 文字齊全 ${probs.join('、')}`);
}

// 核心的行為：最小的假畫面
function boot({ reply, store = new Map(), letters = async () => ({ ok: false, status: 404 }) }) {
  const sent = [], asked = [], timers = [], flags = new Set();
  let online;
  const node = () => ({
    dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, on: {}, isConnected: true,
    setAttribute() {}, addEventListener(k, f) { this.on[k] = f; }, querySelectorAll: () => [], querySelector: () => null,
    appendChild(c) { this.child = c; }, remove() {}, focus() {}, firstElementChild: { focus() {} }
  });
  const body = node();
  const w = {
    document: { createElement: node, activeElement: null, body, documentElement: { classList: { toggle: (k, on) => { on ? flags.add(k) : flags.delete(k); } } } }, AbortController, crypto: globalThis.crypto, clearTimeout: () => {},
    setTimeout: (f, ms) => { timers.push([f, ms]); if (ms === 700) f(); return timers.length; },
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    fetch: async (u, o) => { const b = JSON.parse(o.body); if (u.endsWith('/feedback_replies')) { asked.push(b.p_ids); return letters(b.p_ids); } sent.push(b); return reply(); }, addEventListener: (k, f) => { online = f; }
  };
  w.window = w;
  vm.runInNewContext(core, w);
  const q = [0, 1, 2].map(i => ({ key: `題${i}`, ask: '？', opts: ['甲', '乙', '丙'] }));
  const zh = { title: 't', q, fill: [['', ''], ['', '']], note: 'n', send: 's', back: 'b', close: 'c', sent: '收到', kept: '留著', got: '回信了', take: '收下', again: '看回信' };
  const fb = w.FeedbackCore.create({ game: 'showa', version: '1', lang: () => 'zh', text: { zh }, progress: () => 'x'.repeat(99) });
  const tap = (act, i) => body.child.on.click({ target: { closest: () => ({ dataset: { fb: act, i }, disabled: false }) } });
  const next = () => { const t = timers.filter(x => x[1] === 420).pop(); timers.length = 0; t[0](); };
  const type = (n, value) => body.child.on.input({ target: { dataset: { n: String(n) }, value } });
  return { fb, tap, next, type, sent, asked, store, dot: () => flags.has('fb-mail'), html: () => body.child.innerHTML, step: () => body.child.dataset.step, online: () => online() };
}
const settle = () => new Promise(r => setTimeout(r, 30));
const fillIn = p => { p.fb.open(); for (const i of [0, 1, 2]) { p.tap('pick', i); p.next(); } p.type(0, ' <b>" '); p.type(1, '字'.repeat(80)); };
const json = v => async () => ({ ok: v !== 404, status: v === 404 ? 404 : v === 400 ? 400 : 200, json: async () => v });
{
  const p = boot({ reply: json('ok') });
  p.fb.open();
  p.tap('pick', 0); p.tap('pick', 1); p.tap('pick', 2); p.next();
  ok(p.step() === '2', '連點三下只前進一題');
  p.tap('back'); ok(p.step() === '1' && /on" data-fb="pick" data-i="0"/.test(p.html()), '上一題記得選了什麼，算第一下');
  p.tap('pick', 2); p.next(); p.fb.close(); p.fb.open();
  ok(p.step() === '2', '關掉再開接著填');
}
{
  const p = boot({ reply: json('ok') });
  fillIn(p); p.tap('send'); p.tap('send'); await settle();
  const r = p.sent[0];
  ok(p.sent.length === 1, '連按送出只送一張');
  ok(JSON.stringify(r.p_answers) === '{"題0":"甲","題1":"乙","題2":"丙"}' && r.p_stuck === '<b>"' && r.p_wish.length === 60 && r.p_progress.length === 40, '內容正確，長度有截');
  ok(p.html().includes('收到') && !p.store.has('fb_queue_showa'), '送到了就不留');
}
for (const [name, reply] of [['伺服器還沒建好', json(404)], ['伺服器說太多', json('busy')], ['斷線', async () => { throw new Error('x'); }]]) {
  const p = boot({ reply });
  fillIn(p); p.tap('send'); await settle();
  ok(p.html().includes('留著') && JSON.parse(p.store.get('fb_queue_showa')).length === 1, `${name}：留在手機裡`);
  const again = boot({ reply: json('ok'), store: p.store });
  again.online(); await settle();
  ok(again.sent.length === 1 && again.sent[0].p_id === p.sent[0].p_id && !p.store.has('fb_queue_showa'), `${name}：連上後補送同一張`);
}
{
  const p = boot({ reply: json('ok'), store: new Map([['fb_queue_showa', '{壞掉']]) });
  p.online(); p.fb.open();
  ok(p.step() === '1', '存檔壞掉照樣能開');
}
// 回信
{
  const answer = {};
  const letters = async ids => ({ ok: true, status: 200, json: async () => Object.fromEntries(ids.filter(i => answer[i]).map(i => [i, answer[i]])) });
  const store = new Map(), start = () => boot({ reply: json('ok'), store, letters });
  let p = start();
  fillIn(p); p.tap('send'); await settle(); const a = p.sent[0].p_id; p.fb.close();
  fillIn(p); p.type(0, '第二張'); p.tap('send'); await settle(); const b = p.sent[1].p_id; p.fb.close();
  p = start(); p.online(); await settle();
  ok(p.asked[0].join() === [a, b].join() && !p.dot(), '記得自己寄出的編號；還沒回信沒有紅點');
  answer[a] = '第一封\n<b>粗</b>'; answer[b] = '第二封';
  p.online(); await settle();
  ok(p.dot(), '有回信就亮紅點');
  p = start(); ok(p.dot(), '關掉遊戲再開，紅點還在');
  p.fb.open();
  ok(p.step() === 'mail' && p.html().includes('第一封<br>&lt;b&gt;粗&lt;/b&gt;') && p.dot(), '打開先看回信，內容不會被當成網頁碼');
  p.tap('take'); ok(p.html().includes('第二封') && p.html().includes('第二張') && !p.dot(), '收下後看下一封，附上自己寫的那句，看完紅點熄掉');
  p.tap('take'); ok(!p.fb.isOpen(), '都看完就關上');
  p.fb.open(); ok(p.step() === '1' && p.html().includes('data-fb="again"'), '之後打開是回饋單，可以再看回信');
  p.tap('again'); ok(p.html().includes('第二封'), '再看最近一封');
  p.fb.close(); p.fb.open(); ok(p.step() === '1', '看完回信照樣能寫');
  p.online(); await settle(); ok(p.asked.length === 0, '都收到回信就不再問');
  const old = boot({ reply: json('ok'), letters, store: new Map([['fb_mail_showa', JSON.stringify([{ id: a, at: 1, said: '' }, null])]]) });
  old.online(); await settle(); ok(old.asked.length === 0, '超過 90 天就不再問');
  const off = boot({ reply: json('ok'), store: new Map([['fb_mail_showa', JSON.stringify([{ id: a, at: Date.now(), said: '' }])]]) });
  off.online(); await settle(); off.fb.open(); ok(off.asked.length === 1 && off.step() === '1', '後台還沒裝回信功能時，回饋單照常能用');
}
console.log(bad ? `沒過 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
