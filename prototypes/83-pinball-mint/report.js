/**
 * 程式錯誤與匿名遊玩紀錄。四款網頁遊戲各放一份、內容必須一模一樣（昭和的 sim/report.test.mjs 會比對）。
 * 要放在 <head> 最前面，後面的程式出錯才接得到：<script src="./report.js?v=1" data-game="monster" data-play></script>
 * data-play：也記開啟與每一局（昭和有自己的 sp_log，只用錯誤這一半）。
 * 送到昭和的 Supabase 專案（supabase/report.sql）。每天先送一個空的探問，伺服器沒裝就整批丟掉，什麼內容都不會送出。
 * 不帶帳號、裝置代碼、存檔內容；欄位就是 add() 送的那幾個，隱私頁有同一份清單。
 */
(function (root) {
  'use strict';
  const API = {
    url: 'https://vfsjnbwqztnwpaaicodh.supabase.co/rest/v1/rpc/report_log',
    key: 'sb_publishable_ZjfPUOIeNhLVgtdUpHmekQ_OCldgK5t'
  };
  const doc = root.document, tag = doc.currentScript, game = tag.dataset.game, play = 'play' in tag.dataset;
  const Q = `rp_queue_${game}`, RUN = `rp_run_${game}`, FIRST = `rp_first_${game}`, OPEN = `rp_open_${game}`, SERVER = `rp_server_${game}`;
  const MAX_QUEUE = 40, MAX_ERR = 5, TIMEOUT_MS = 8000;
  const get = (k, d) => { try { const v = JSON.parse(root.localStorage.getItem(k)); return v == null ? d : v; } catch (_) { return d; } };
  const set = (k, v) => { try { v == null ? root.localStorage.removeItem(k) : root.localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); }; // 1970 起第幾天，用玩家當地日期
  const queue = () => { const q = get(Q, []); return Array.isArray(q) ? q : []; };
  // 開發者自己在電腦上測的不記；手機 App 的網址也是 localhost，要放行
  const off = !root.Capacitor && !/^https?:$/.test(root.location.protocol) || !root.Capacitor && /^(localhost|127\.|\[::1\])/.test(root.location.hostname);
  const version = () => { const s = doc.querySelector('script[src*="game.js"]'); return ((s && s.src.split('v=')[1]) || '').slice(0, 16); };
  const cut = (s, n) => String(s == null ? '' : s).slice(0, n);
  let busy = false, timer = 0;

  function add(o) {
    if (off || get(SERVER, {}).no === today()) return;
    const q = queue();
    q.push({ day: today(), ver: version(), ...o });
    set(Q, q.slice(-MAX_QUEUE));
    if (!timer) timer = setTimeout(() => { timer = 0; flush(); }, 4000);
  }

  async function post(items) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), TIMEOUT_MS);
    try {
      const r = await root.fetch(API.url, { method: 'POST', signal: ac.signal, headers: { apikey: API.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_game: game, p_items: items }) });
      return r.ok ? await r.json() : r.status;
    } catch (_) { return 0; } finally { clearTimeout(t); }
  }
  async function flush() {
    const q = queue();
    if (off || busy || !q.length) return;
    busy = true;
    if (get(SERVER, {}).ok !== today()) {
      const r = await post([]);
      if (r === 'ok') set(SERVER, { ok: today() });
      else if (r === 404) { set(SERVER, { no: today() }); set(Q, null); }
      if (r !== 'ok') { busy = false; return; }
    }
    const r = await post(q);
    if (r === 'ok' || r === 400) set(Q, queue().slice(q.length)); // 400＝內容不合規定，再送也一樣；傳送途中新增的留到下次
    busy = false;
  }

  // ---- 程式錯誤 ----
  const seen = new Set();
  const NOISE = /ResizeObserver loop|^Script error|Failed to fetch|NetworkError|Load failed|AbortError|NotAllowedError|play\(\) (failed|request)/i;
  // 雙引號裡可能是存檔或玩家打的字，網址可能帶參數，都拿掉
  const clean = s => cut(String(s).replace(/"[^]*"/g, '"…"').replace(/(https?|file|blob|data):[^\s)]+/g, m => m.split(/[?#]/)[0].split('/').pop()), 160);
  function where(stack, file, line, col) {
    const m = /([\w.-]+\.(?:js|html))(?:\?[^:\s)]*)?:(\d+):(\d+)/.exec(stack || '');
    if (m) return cut(`${m[1]}:${m[2]}:${m[3]}`, 60);
    return file ? cut(`${String(file).split(/[?#]/)[0].split('/').pop()}:${line || 0}:${col || 0}`, 60) : '';
  }
  function error(msg, src) {
    msg = clean(msg);
    const key = `${msg}|${src}`;
    if (!msg || NOISE.test(msg) || seen.has(key) || seen.size >= MAX_ERR) return;
    seen.add(key);
    add({ k: 'err', msg, src });
  }
  root.addEventListener('error', e => {
    const el = e.target;
    if (el && el !== root && el.tagName) { // 檔案載不到：只管自己的程式與樣式，圖片和字型不算
      const u = el.tagName === 'SCRIPT' ? el.src : el.tagName === 'LINK' && el.rel === 'stylesheet' ? el.href : '';
      if (u && u.startsWith(root.location.origin) && root.navigator.onLine !== false) error(`載不到 ${u.split(/[?#]/)[0].split('/').pop()}`, '');
      return;
    }
    if (/^\w+-extension:/.test(e.filename || '')) return; // 瀏覽器外掛
    error((e.error && `${e.error.name}: ${e.error.message}`) || e.message, where(e.error && e.error.stack, e.filename, e.lineno, e.colno));
  }, true);
  root.addEventListener('unhandledrejection', e => {
    const r = e.reason;
    if (/\w+-extension:/.test((r && r.stack) || '')) return;
    error(r && r.message ? `${r.name}: ${r.message}` : r, where(r && r.stack));
  });

  // ---- 遊玩紀錄 ----
  /** 開始一局。同一局重來、關掉再開接著玩，不重複記 */
  function start(mode, stage) {
    mode = cut(mode, 16); stage = cut(stage, 24);
    const c = get(RUN, null);
    if (c && c.mode === mode && c.stage === stage) return;
    set(RUN, { mode, stage, at: Date.now() });
    add({ k: 'start', mode, stage });
  }
  /** 一局結束。沒有開始過的（例如重看結局）不記；at＝停在哪裡，note＝結局或死因 */
  function end(won, note, at) {
    const c = get(RUN, null);
    if (!c) return;
    set(RUN, null);
    add({ k: won ? 'win' : 'lose', mode: c.mode, stage: c.stage, at: cut(at, 24), note: cut(note, 24), secs: Math.max(0, Math.min(7200, Math.round((Date.now() - c.at) / 1000))) });
  }
  function opened() { // 一天記一次；age＝第一次玩到今天隔了幾天，不用裝置代碼也算得出隔天回來多少
    const t = today();
    if (off || get(OPEN, 0) === t) return;
    set(OPEN, t);
    if (get(FIRST, null) == null) set(FIRST, t);
    add({ k: 'open', age: Math.max(0, t - get(FIRST, t)) });
  }

  root.GameReport = { start: play ? start : () => {}, end: play ? end : () => {}, flush };
  root.addEventListener('load', () => { if (play) opened(); setTimeout(flush, 5000); });
  root.addEventListener('online', flush);
})(window);
