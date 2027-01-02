// 達爾文測試共用：開一台本機伺服器和無頭 Chrome，用完全部收掉。放在遊戲資料夾外，才不會被打包上線。
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GAME = join(ROOT, 'prototypes', '87-darwin-almanac');
export const wait = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

function serve() {
  const server = createServer((req, res) => {
    const file = join(GAME, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(GAME + sep) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
  });
  return new Promise(done => server.listen(0, '127.0.0.1', () => done(server)));
}

async function debugPort(profile) {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !existsSync(portFile); i++) await wait(100);
  await wait(200);
  return readFileSync(portFile, 'utf8').trim().split(/\r?\n/); // 連接埠、整個瀏覽器的連線路徑
}

async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  const pending = new Map();
  const errors = [];
  let id = 0;
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (!m.id) return;
    const p = pending.get(m.id);
    pending.delete(m.id);
    m.error ? p.no(new Error(m.error.message)) : p.ok(m.result);
  };
  ws.onclose = () => pending.forEach(p => p.no(new Error('Chrome 中途關掉了')));
  const send = (method, params = {}) => new Promise((ok, no) => { pending.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
  const run = async expression => {
    const r = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), wait(60000).then(() => { throw new Error(`一分鐘沒回應：${expression.slice(0, 80)}`); })]);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  return { send, run, errors };
}

export const size = (tab, [width, height]) => tab.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });

// 開遊戲首頁，等程式載完
export async function load(tab, url) {
  await tab.send('Page.navigate', { url });
  for (let i = 0; i < 300 && !await tab.run(`location.href === ${JSON.stringify(url)} && document.readyState === 'complete' && typeof showNineEnding === 'function'`).catch(() => false); i++) await wait(100);
  await tab.run('document.fonts.ready.then(() => 1)');
}

// 跑一支測試：test({ tabs, base, ng })，ng 記一項沒過。scripts 是每次開頁前先跑的程式
export async function play({ windows = 1, screen, scripts = [] }, test) {
  const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(p => p && existsSync(p));
  if (!chrome) { console.log('NG 找不到 Chrome，測試沒有跑'); process.exit(1); }
  const bad = [];
  const ng = msg => bad.push(msg);
  const profile = join(ROOT, 'build', 'verify', `darwin-${process.pid}`);
  mkdirSync(profile, { recursive: true });
  const server = await serve();
  const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', '--disable-extensions',
    '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE fonts.googleapis.com , EXCLUDE fonts.gstatic.com', 'about:blank'], { stdio: 'ignore' });
  const exited = new Promise(r => proc.once('exit', r));
  let browser;
  const tabs = [];
  try {
    const [port, path] = await debugPort(profile);
    browser = await connect(`ws://127.0.0.1:${port}${path}`);
    // 各用獨立的瀏覽環境，才會分到不同行程、存檔也不互相干擾
    for (let i = 1; i < windows; i++) {
      const { browserContextId } = await browser.send('Target.createBrowserContext');
      await browser.send('Target.createTarget', { url: 'about:blank', browserContextId });
    }
    const base = `http://127.0.0.1:${server.address().port}/index.html`;
    for (const page of (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter(p => p.type === 'page')) {
      const tab = await connect(page.webSocketDebuggerUrl);
      await tab.send('Page.enable');
      await tab.send('Runtime.enable');
      await size(tab, screen);
      for (const source of scripts) await tab.send('Page.addScriptToEvaluateOnNewDocument', { source });
      await load(tab, base);
      tabs.push(tab);
    }
    await test({ tabs, base, ng });
  } catch (e) {
    ng(`測試沒跑完：${e.message}`);
  } finally {
    [...new Set(tabs.flatMap(tab => tab.errors))].forEach(e => ng(`程式錯誤：${e.split('\n').slice(0, 2).join(' | ')}`));
    if (browser) await Promise.race([browser.send('Browser.close').catch(() => {}), wait(3000)]);
    await Promise.race([exited, wait(5000)]);
    if (proc.exitCode === null) proc.kill();
    server.closeAllConnections();
    server.close();
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch { console.log(`暫存沒刪乾淨：${profile}`); }
  }
  bad.slice(0, 40).forEach(b => console.log(`NG ${b}`));
  if (bad.length > 40) console.log(`…另外還有 ${bad.length - 40} 項`);
  console.log(bad.length ? `沒過：${bad.length} 項` : '全部通過');
  process.exit(bad.length ? 1 : 0);
}
