// 魔物保險測試共用：本機伺服器、無頭 Chrome、把遊戲裡的計時加速
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const GAME = '31-monster-claims-cards';
export const LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ja', 'ko'];
export const wait = ms => new Promise(r => setTimeout(r, ms));

// 不開瀏覽器，直接把卡片資料讀進來（繁中原文）
export function loadCards(repo = REPO) {
  const box = { console }; box.window = box; vm.createContext(box);
  const base = join(repo, 'prototypes', GAME);
  for (const f of ['cards.js', 'events.js', 'portraits.js', 'office.js', 'links.js', 'friends.js', 'hooks.js', 'newcomers.js']) vm.runInContext(readFileSync(join(base, f), 'utf8'), box, { filename: f });
  const dict = {};
  for (const l of LANGS.slice(1)) { const b = {}; b.window = b; vm.createContext(b); vm.runInContext(readFileSync(join(base, 'i18n', `${l}.js`), 'utf8'), b); dict[l] = b.DESK_I18N[l]; }
  return { D: box.DESK_DATA, E: box.DESK_EVENTS, links: box.DESK_LINKS, moods: box.DESK_PORTRAIT.moods, dict };
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
async function serve(repo) {
  const root = join(resolve(repo), 'prototypes');
  const s = createServer((q, a) => {
    const f = join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(root + sep) || !existsSync(f) || !statSync(f).isFile()) return a.writeHead(404).end();
    a.writeHead(200, { 'content-type': MIME[extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(f));
  });
  await new Promise(r => s.listen(0, '127.0.0.1', r));
  return s;
}

// setTimeout 與 performance.now 加速 k 倍；動畫與聲音關掉。window.__nap 用沒加速的時間
const fast = (k, hide) => `(()=>{const now=performance.now.bind(performance),st=window.setTimeout.bind(window),ct=window.clearTimeout.bind(window),K=${k},q=[],ch=new MessageChannel();
window.AudioContext=window.webkitAudioContext=undefined;HTMLMediaElement.prototype.play=()=>Promise.resolve();
performance.now=()=>now()*K;let id=1e6;
const pump=()=>{const t=now();for(let i=0;i<q.length;i++)if(q[i].at<=t){const x=q.splice(i--,1)[0];try{x.f(...x.a)}catch(e){st(()=>{throw e})}}if(q.length)ch.port2.postMessage(0)};
ch.port1.onmessage=pump;const add=(f,ms,a)=>{q.push({id:++id,f,a,at:now()+ms});if(q.length===1)ch.port2.postMessage(0);return id};
window.setTimeout=(f,d=0,...a)=>add(f,(d||0)/K,a);window.clearTimeout=i=>{const n=q.findIndex(x=>x.id===i);n>=0?q.splice(n,1):ct(i)};
window.__nap=ms=>new Promise(r=>add(r,ms,[]));
addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important}${hide ? '#stage{display:none!important}' : ''}';document.head.append(s)})})();`;

export async function launch() {
  const exe = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(p => p && existsSync(p));
  if (!exe) throw new Error('找不到 Chrome（可用環境變數 CHROME 指定）');
  const out = join(REPO, 'build', 'verify'); mkdirSync(out, { recursive: true });
  const profile = join(out, `profile-monster-${process.pid}`);
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE fonts.googleapis.com , EXCLUDE fonts.gstatic.com', 'about:blank'], { stdio: 'ignore' });
  const exited = new Promise(r => proc.once('exit', r)), servers = [];
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 200 && !existsSync(portFile); i++) await wait(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];

  async function page({ repo = REPO, w = 375, h = 667, save = {}, speed = 20, hide3d = false, query = '' } = {}) {
    const server = await serve(repo); servers.push(server);
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; });
    let id = 0; const pend = new Map(), errors = [];
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; errors.push((d.exception?.description || d.text).split('\n').slice(0, 3).join(' | ')); }
      if (!m.id) return;
      const p = pend.get(m.id); pend.delete(m.id); m.error ? p[1](new Error(m.error.message)) : p[0](m.result);
    };
    const send = (method, params = {}) => new Promise((a, b) => { pend.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params })); });
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `for(const [k,v] of Object.entries(${JSON.stringify(save)}))localStorage.setItem(k,v);${fast(speed, hide3d)}` });
    await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${GAME}/index.html?debug=1&holiday=none${query}` });
    const js = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    let ok = false;
    for (let i = 0; i < 240 && !(ok = await js('document.readyState==="complete"&&!!window.__desk').catch(() => false)); i++) await wait(250);
    if (!ok) throw new Error('60 秒還沒載入完');
    const shot = async () => Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
    return { js, send, errors, shot };
  }
  async function close() {
    // Windows 的 kill 只關主程式，子程式會留著，所以先請 Chrome 自己關
    try {
      const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(), ws = new WebSocket(v.webSocketDebuggerUrl);
      await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; });
      ws.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
    } catch { /* 已經關了 */ }
    await Promise.race([exited, wait(8000)]);
    if (proc.exitCode === null) { spawnSync('taskkill', ['/T', '/F', '/PID', String(proc.pid)]); await Promise.race([exited, wait(3000)]); }
    for (const s of servers) { s.closeAllConnections(); s.close(); }
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch { console.log(`暫存沒刪乾淨：${profile}`); }
  }
  return { page, close, out };
}
