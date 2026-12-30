// 逐格錄影工具：用假時鐘驅動網頁，一格一格截圖（不掉格、可重現）。
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { spawn } = require('child_process');
const ROOT = path.resolve(process.env.GAME || 'D:/bf-master/prototypes/88-kekkai-seal');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.m4a': 'audio/mp4', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.json': 'application/json' };

const CLOCK = `(() => {
  const T0 = ${process.env.T0 ? `new Date('${process.env.T0}').getTime()` : 'new Date(2026, 11, 15, 23, 58, 0).getTime()'};
  let now = 0, id = 1; const timers = new Map(); let rafs = new Map();
  const RD = Date;
  window.Date = class extends RD { constructor(...a) { a.length ? super(...a) : super(T0 + now); } static now() { return T0 + now; } };
  performance.now = () => now;
  window.setTimeout = (f, d = 0, ...a) => { timers.set(id, { at: now + Math.max(0, +d || 0), f, a }); return id++; };
  window.setInterval = (f, d = 0, ...a) => { const e = Math.max(4, +d || 0); timers.set(id, { at: now + e, f, a, e }); return id++; };
  window.clearTimeout = window.clearInterval = (i) => { timers.delete(i); };
  window.requestAnimationFrame = (f) => { rafs.set(id, f); return id++; };
  window.cancelAnimationFrame = (i) => { rafs.delete(i); };
  const run = (f, a) => { try { typeof f === 'function' ? f(...a) : 0; } catch (e) { console.error(e); } };
  const seen = new WeakMap();
  // 固定亂數，每次錄都一樣
  let s = 20261215; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  window.__tick = (dt) => {
    const end = now + dt;
    for (let n = 0; n < 5000; n++) {
      let best = null, bi = 0;
      for (const [i, t] of timers) if (t.at <= end && (!best || t.at < best.at)) { best = t; bi = i; }
      if (!best) break;
      now = Math.max(now, best.at);
      if (best.e) best.at += best.e; else timers.delete(bi);
      run(best.f, best.a);
    }
    now = end;
    const r = rafs; rafs = new Map(); for (const f of r.values()) run(f, [now]);
    for (const a of document.getAnimations()) {
      let m = seen.get(a); if (!m) { m = { at: now }; seen.set(a, m); }
      if (m.done) continue;
      const t = now - m.at, e = a.effect ? a.effect.getComputedTiming().endTime : 0;
      if (t >= e) { m.done = 1; try { a.finish(); } catch {} } else { a.pause(); a.currentTime = t; }
    }
  };
})();`;

// 把遊戲的 AudioContext 換成離線版，currentTime 跟著假時鐘走，最後一次算出整段音效（跟畫面完全同步）
const AUDIO = (sec) => `(() => {
  const now = () => performance.now() / 1000, SR = 48000, made = [];
  const OAC = window.OfflineAudioContext; if (!OAC) return;
  const SN = AudioScheduledSourceNode.prototype, st0 = SN.start, sp0 = SN.stop;
  SN.start = function (t, ...a) { return st0.call(this, t ? t : now(), ...a); }; SN.stop = function (t) { return sp0.call(this, t ? t : now()); };
  const bs = AudioBufferSourceNode.prototype, bst = bs.start; bs.start = function (t, ...a) { return bst.call(this, t ? t : now(), ...a); };
  const mk = function () { const c = new OAC(2, SR * ${sec}, SR); made.push(c);
    Object.defineProperty(c, 'currentTime', { get: now }); Object.defineProperty(c, 'state', { get: () => 'running' });
    c.resume = c.suspend = c.close = () => Promise.resolve(); c.createMediaElementSource = () => c.createGain(); return c; };
  window.AudioContext = window.webkitAudioContext = mk;
  HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  window.__audio = async (a, b) => { window.__rend = window.__rend || Promise.all(made.map((c) => c.startRendering())); const R = await window.__rend, n = Math.round((b - a) * SR), o = new Float32Array(n * 2), s = Math.round(a * SR);
    for (const r of R) for (let ch = 0; ch < 2; ch++) { const x = r.getChannelData(ch); for (let i = 0; i < n; i++) o[i * 2 + ch] += x[s + i] || 0; }
    const u = new Uint8Array(o.buffer); let z = ''; for (let i = 0; i < u.length; i += 32768) z += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(z); };
})();`;

async function open({ w = 360, h = 640, scale = 3, clock = true, port = 8791, mount, patch = {}, audio = 0 } = {}) {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), m = mount && u.startsWith('/cap/');
    const f = m ? path.join(mount, u.slice(5)) : path.join(ROOT, u);
    if (!f.startsWith(m ? path.resolve(mount) : ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    const pk = !m && patch[path.basename(u)]; if (pk) { r.writeHead(200, { 'content-type': MIME[path.extname(f)] }); return r.end(pk(fs.readFileSync(f, 'utf8'))); }
    r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(port, '127.0.0.1');
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'trailer-'));
  const cp = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port + 1}`, `--user-data-dir=${prof}`, '--no-first-run', '--disable-extensions', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', 'about:blank'], { stdio: 'ignore' });
  // 暫時的 Chrome 設定檔一個可達 400MB，用完一定要刪；錄到一半出錯中斷也會清
  const gone = new Promise((z) => cp.once('exit', z)), within = (ms) => Promise.race([gone, new Promise((z) => setTimeout(z, ms))]);
  const wipe = () => { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch (e) { console.log('暫存沒刪乾淨，請手動刪', prof, e.code); } };
  const bail = () => { cp.kill(); wipe(); }; process.once('exit', bail);
  let tab; for (let i = 0; i < 60 && !tab; i++) { await new Promise((z) => setTimeout(z, 250)); try { tab = (await (await fetch(`http://127.0.0.1:${port + 1}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((z) => { ws.onopen = z; });
  let n = 0; const wait = new Map(), ev = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { const p = wait.get(d.id); wait.delete(d.id); d.error ? p[1](new Error(d.error.message)) : p[0](d.result); } else (ev[d.method] || []).forEach((f) => f(d.params)); };
  const cdp = (method, params = {}) => new Promise((a, b) => { wait.set(++n, [a, b]); ws.send(JSON.stringify({ id: n, method, params })); });
  await cdp('Page.enable'); await cdp('Runtime.enable');
  (ev['Runtime.exceptionThrown'] = []).push((p) => console.log('頁面錯誤', p.exceptionDetails.exception?.description || p.exceptionDetails.text));
  (ev['Runtime.consoleAPICalled'] = []).push((p) => p.type === 'error' && console.log('console', p.args.map((x) => x.description || x.value).join(' ')));
  await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: true });
  if (clock) await cdp('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
  if (audio) await cdp('Page.addScriptToEvaluateOnNewDocument', { source: AUDIO(audio) });
  const ev1 = async (expr) => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  return {
    cdp, ev: ev1, base: `http://127.0.0.1:${port}`,
    go: async (u) => { const l = new Promise((z) => { ev['Page.loadEventFired'] = [z]; }); await cdp('Page.navigate', { url: u.startsWith('http') ? u : `http://127.0.0.1:${port}/${u}` }); await l; await ev1('document.fonts.ready.then(()=>1)'); },
    tick: (ms) => ev1(`__tick(${ms})`),
    shot: async (f, q = 94) => { const r = await cdp('Page.captureScreenshot', { format: f.endsWith('png') ? 'png' : 'jpeg', quality: f.endsWith('png') ? undefined : q }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); },
    close: async () => { cdp('Browser.close').catch(() => {}); await within(5000); ws.close(); cp.kill(); await within(2000); srv.close(); srv.closeAllConnections?.(); wipe(); process.off('exit', bail); },
  };
}
module.exports = { open, ROOT };
