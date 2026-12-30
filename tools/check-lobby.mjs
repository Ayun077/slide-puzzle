// 大廳版面檢查：用本機 Chrome 實際打開頁面，量三種語言 × 手機／桌機。
// 用法：node tools/check-lobby.mjs [頁面路徑，預設 index.html] [截圖資料夾，可省略]
// 檢查：文字對比、最小字級、左右溢出、觸控範圍、圖片載入、樣式裡沒走色票的顏色。
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MIN_FONT = 12, MIN_TAP = 44, MIN_CONTRAST = 4.5, MIN_CONTRAST_LARGE = 3;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const page = (process.argv[2] || 'index.html').replaceAll('\\', '/');
const shots = process.argv[3] && resolve(process.argv[3]);
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(p => p && existsSync(p));
if (!CHROME) { console.error('找不到 Chrome，請設定 CHROME_PATH'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer((q, r) => {
  const f = resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT + sep) || !existsSync(f) || !extname(f)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));

const profile = mkdtempSync(join(tmpdir(), 'lobby-check-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });

// 這段在頁面裡執行
function audit(MIN_FONT, MIN_TAP, MIN_CONTRAST, MIN_CONTRAST_LARGE) {
  const out = [];
  const rgb = s => { const n = (s.match(/[\d.]+/g) || []).map(Number); return [n[0], n[1], n[2], n[3] ?? 1]; };
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3]));
  const bgOf = el => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] === 1) break; }
    return layers.reverse().reduce((b, c) => over(c, b), [255, 255, 255]);
  };
  let lowest = 99, checked = 0;
  for (const el of document.querySelectorAll('body *')) {
    if (['SCRIPT', 'STYLE'].includes(el.tagName) || !el.getClientRects().length) continue;
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
    const s = getComputedStyle(el), size = parseFloat(s.fontSize), bg = bgOf(el), fg = over(rgb(s.color), bg);
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x), ratio = (a + .05) / (b + .05);
    const large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700), who = `${el.className || el.tagName}「${el.textContent.trim().slice(0, 14)}」`;
    checked++; lowest = Math.min(lowest, ratio);
    if (ratio < (large ? MIN_CONTRAST_LARGE : MIN_CONTRAST)) out.push(`對比 ${ratio.toFixed(2)}：${who}`);
    if (size < MIN_FONT) out.push(`字太小 ${size}px：${who}`);
  }
  if (!checked) out.push('頁面上沒有量到任何文字');
  const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw) out.push(`左右溢出：${document.documentElement.scrollWidth} > ${vw}`);
  for (const el of document.querySelectorAll('a, button')) {
    if (!el.getClientRects().length) continue;
    const r = el.getBoundingClientRect(), p = getComputedStyle(el, '::after');
    const grow = p.content !== 'none' && p.position === 'absolute' ? -(parseFloat(p.top) || 0) - (parseFloat(p.bottom) || 0) : 0;
    if (r.height + grow < MIN_TAP - .5) out.push(`觸控高度 ${(r.height + grow).toFixed(0)}px：${el.textContent.trim()}`);
  }
  for (const i of document.images) if (!i.complete || !i.naturalWidth) out.push(`圖片沒載入：${i.getAttribute('src')}`);
  return { out: [...new Set(out)], lowest, height: document.documentElement.scrollHeight };
}

let failed = 0;
const report = (name, list, extra = '') => { failed += list.length; console.log(`${list.length ? '✗' : '✓'} ${name}${extra}`); list.forEach(x => console.log('    ' + x)); };
try {
  const ws = new WebSocket(await new Promise((ok, no) => {
    let buf = ''; chrome.stderr.on('data', d => { buf += d; const m = buf.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
    chrome.on('error', no); chrome.on('exit', () => no(new Error('Chrome 提早結束：' + buf)));
  }));
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const wait = new Map(), events = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = wait.get(m.id); wait.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } else events.forEach(f => f(m)); };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  const run = async expression => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await s('Page.enable');
  for (const [label, width, height] of [['手機 390', 390, 844], ['桌機 1280', 1280, 900]]) {
    await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    const loaded = new Promise(ok => events.push(m => m.method === 'Page.loadEventFired' && ok()));
    await s('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${page}` });
    await loaded; events.length = 0;
    for (const lang of ['zh-Hant', 'en', 'ja']) {
      const r = await run(`(async () => { document.querySelector('[data-lang="${lang}"]').click(); await document.fonts.ready; return (${audit})(${MIN_FONT},${MIN_TAP},${MIN_CONTRAST},${MIN_CONTRAST_LARGE}); })()`);
      report(`${label}・${lang}`, r.out, `（頁高 ${r.height}px，最低對比 ${r.lowest.toFixed(2)}）`);
      if (shots) {
        mkdirSync(shots, { recursive: true });
        const { data } = await s('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: r.height, scale: 1 } });
        writeFileSync(join(shots, `${width}-${lang}.png`), Buffer.from(data, 'base64'));
      }
    }
  }
  const css = (readFileSync(join(ROOT, page), 'utf8').match(/<style>([\s\S]*?)<\/style>/) || ['', ''])[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/:root\s*\{[^}]*\}/, '');
  report('顏色都走色票', [...new Set(css.match(/#[0-9a-f]{3,8}\b/gi) || [])].map(c => `沒走色票：${c}`));
  await send('Browser.close').catch(() => {});
} finally {
  if (chrome.exitCode === null) { const gone = new Promise(ok => chrome.once('exit', ok)); chrome.kill(); await gone; }
  server.close();
  rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 });
}
console.log(failed ? `\n共 ${failed} 項要修` : '\n全部通過');
process.exitCode = failed ? 1 : 0;
