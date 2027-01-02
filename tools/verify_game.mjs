// 改完遊戲後的固定檢查。用法：node tools/verify_game.mjs <昭和|百鬼|魔物|達爾文|露營|全部> [--slow] [--no-test] [--files] [--save=存檔.json]
//   1. 語法、引用的檔案在不在、改過的 JS／CSS 有沒有把 ?v= 加一（跟線上的 origin/master 比）
//   2. 該遊戲原本的測試，一次一個（昭和的對戰測試很慢，加 --slow 才跑）
//   3. 用全新存檔在 375x812 的無頭 Chrome 開首頁：程式錯誤、404、左右超出、載入時間、畫面字數、截圖
// 瀏覽器只連得到本機與 Google 字型，不會碰到正式的 Supabase、統計、廣告。
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PROTO = join(ROOT, 'prototypes');
const OUT = join(ROOT, 'build', 'verify');
const GAMES = { 昭和: '83-pinball-mint', 百鬼: '88-kekkai-seal', 魔物: '31-monster-claims-cards', 達爾文: '87-darwin-almanac' };
const CAMP = 'D:/bf-master';
const GODOT = process.env.GODOT || 'D:/Downloads/Godot_v4.7.2-stable_win64.exe/Godot_v4.7.2-stable_win64_console.exe';
const LOAD_LIMIT_MS = 3000;

const args = process.argv.slice(2);
const slow = args.includes('--slow');
const noTest = args.includes('--no-test');
const saveFile = args.find(a => a.startsWith('--save='))?.slice(7); // { localStorage 鍵: 值 }，用有進度的存檔開首頁
const listFiles = args.includes('--files'); // 列出開首頁抓的每個檔案，查下載量用
const want = args.filter(a => !a.startsWith('--'));
const names = want.includes('全部') ? [...Object.keys(GAMES), '露營'] : want;
if (!names.length || names.some(n => n !== '露營' && !GAMES[n])) {
  console.error('用法：node tools/verify_game.mjs <昭和|百鬼|魔物|達爾文|露營|全部> [--slow] [--no-test]');
  process.exit(2);
}

const count = { NG: 0, SKIP: 0 };
const say = (tag, msg) => { if (tag in count) count[tag]++; console.log(`${tag.padEnd(4)} ${msg}`); };
const sh = (cmd, a, opt = {}) => spawnSync(cmd, a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, ...opt });
const git = (...a) => sh('git', ['-c', 'core.quotepath=false', ...a]);
// 失敗時優先印出標了 NG／✘ 的那幾行，沒有才印最後幾行
const tail = r => {
  const lines = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n');
  const bad = lines.filter(l => /\bNG\b|✘|FAIL|缺：/.test(l));
  return (r.status !== 0 && bad.length ? bad.slice(0, 8) : lines.slice(-6)).map(l => '       ' + l.trim()).join('\n');
};

function refsOf(html) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '');
  const out = [];
  for (const m of clean.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)) {
    if (/^(https?:)?\/\/|^data:|^#|'/.test(m[1])) continue; // 有單引號的是程式拼出來的字串，不是檔名
    const [path, query = ''] = m[1].split('?');
    out.push({ path, v: /(?:^|&)v=([^&]+)/.exec(query)?.[1] });
  }
  // 寫在 <script> 裡、依條件才載入的檔案（例如百鬼的翻譯檔）
  for (const m of clean.matchAll(/'([\w./-]+\.(?:js|css))\?v=(\w+)'/g)) out.push({ path: m[1], v: m[2] });
  return out;
}

function checkFiles(dir) {
  const base = join(PROTO, dir);
  const refs = refsOf(readFileSync(join(base, 'index.html'), 'utf8'));
  const missing = refs.filter(r => !existsSync(join(base, r.path)));
  missing.length ? say('NG', `index.html 引用了不存在的檔案：${missing.map(r => r.path).join('、')}`) : say('OK', `index.html 引用的 ${refs.length} 個檔案都在`);

  const js = refs.filter(r => r.path.endsWith('.js') && !missing.includes(r));
  let broken = 0;
  for (const r of js) {
    try { new Script(readFileSync(join(base, r.path), 'utf8'), { filename: r.path }); } catch (e) { broken++; say('NG', `語法錯誤：${e.stack.split('\n').slice(0, 5).join(' | ')}`); }
  }
  if (!broken) say('OK', `${js.length} 支 JS 語法正確`);

  const old = git('show', `origin/master:prototypes/${dir}/index.html`);
  if (old.status !== 0) return say('SKIP', '讀不到 origin/master 的 index.html，沒有比對 ?v=');
  const liveV = new Map(refsOf(old.stdout).map(r => [r.path, r.v]));
  const behind = refs.filter(r => Number(r.v) < Number(liveV.get(r.path)));
  if (behind.length) say('NG', `這個資料夾比線上舊，先拿最新版再改：${behind.map(r => `${r.path} 本機 v${r.v}、線上 v${liveV.get(r.path)}`).join('、')}`);
  const diff = sh('git', ['-c', 'core.quotepath=false', 'diff', '--name-only', '--relative', 'origin/master', '--', '.'], { cwd: base });
  const changed = new Set(diff.stdout.split('\n').filter(Boolean));
  const stale = refs.filter(r => r.v && liveV.has(r.path) && liveV.get(r.path) === r.v && changed.has(normalize(r.path).split(sep).join('/')));
  stale.length ? say('NG', `跟線上不同但 ?v= 沒加：${stale.map(r => `${r.path}?v=${r.v}`).join('、')}`) : say('OK', '改過的 JS／CSS 都有加 ?v=');
}

function runTests(name, dir) {
  if (noTest) return say('SKIP', '遊戲測試（--no-test）');
  const base = join(PROTO, dir);
  let list = [];
  if (name === '昭和') {
    const all = readdirSync(join(base, 'sim')).filter(f => f.endsWith('.test.mjs'));
    const live = all.filter(f => f.includes('-live.'));
    const vs = all.filter(f => f.startsWith('vs-'));
    const sql = process.env.PGLITE_DIR ? [] : all.filter(f => f.includes('-sql.') || readFileSync(join(base, 'sim', f), 'utf8').includes('PGLITE_DIR'));
    say('SKIP', `${live.length} 支會連正式伺服器的測試，一律不跑`);
    if (!slow) say('SKIP', `${vs.length} 支對戰測試（要跑加 --slow）`);
    if (sql.length) say('SKIP', `${sql.length} 支資料庫測試（沒設 PGLITE_DIR）`);
    list = all.filter(f => !live.includes(f) && !sql.includes(f) && (slow || !vs.includes(f))).map(f => join('sim', f));
  } else if (name === '百鬼') list = ['verify-levels.js', 'verify-night.js', 'verify-fonts.js'];
  else if (name === '魔物') list = ['data', 'cards'].map(f => join(ROOT, 'tools', 'monster', `${f}.test.mjs`)); // 放在遊戲資料夾外，才不會被打包上線
  else if (name === '達爾文') list = ['flow', 'endings'].map(f => join(ROOT, 'tools', 'darwin', `${f}.test.mjs`)); // 共約六分鐘
  if (!list.length) return say('SKIP', '這款沒有自動測試，只能靠開起來玩');
  let pass = 0;
  const times = [];
  for (const f of list) {
    const t0 = Date.now();
    const r = sh(process.execPath, [f], { cwd: base });
    times.push([Date.now() - t0, f]);
    r.status === 0 ? pass++ : say('NG', `${basename(f)}（結束碼 ${r.status}）\n${tail(r)}`);
  }
  say(pass === list.length ? 'OK' : 'INFO', `測試通過 ${pass}/${list.length}，最慢：${times.sort((a, b) => b[0] - a[0]).slice(0, 3).map(([ms, f]) => `${basename(f)} ${(ms / 1000).toFixed(0)} 秒`).join('、')}`);
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.woff2': 'font/woff2' };
function serve(log) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = join(PROTO, path);
    if (!file.startsWith(PROTO + sep) || !existsSync(file) || !statSync(file).isFile()) {
      if (path !== '/favicon.ico') log.missing.push(path);
      res.writeHead(404).end();
      return;
    }
    const body = readFileSync(file);
    log.bytes += body.length;
    log.files.push([body.length, path]);
    res.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
  });
  return new Promise(done => server.listen(0, '127.0.0.1', () => done(server)));
}

const wait = ms => new Promise(r => setTimeout(r, ms));
async function connect(profile) {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await wait(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (!m.id) return events.push(m);
    const p = pending.get(m.id);
    pending.delete(m.id);
    m.error ? p.no(new Error(m.error.message)) : p.ok(m.result);
  };
  const send = (method, params = {}) => new Promise((ok, no) => {
    pending.set(++id, { ok, no });
    ws.send(JSON.stringify({ id, method, params }));
  });
  return { send, events, close: () => ws.close() };
}

// 在頁面裡量：看得到的字、左右有沒有超出（手機模式的 innerWidth 會被內容撐大，所以固定跟 375 比）
const PROBE = `(() => {
  const w = 375, h = innerHeight; let text = '';
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, el = n.parentElement;
    if (!n.data.trim() || !el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    if (!r.width || x < 0 || y < 0 || x > w || y > h) continue;
    const top = document.elementFromPoint(x, y);
    if (top && !el.contains(top) && !top.contains(el)) continue;
    text += n.data.replace(/\\s+/g, '');
  }
  const nav = performance.getEntriesByType('navigation')[0];
  return { chars: [...text].length, over: document.documentElement.scrollWidth - w, load: Math.round(nav.loadEventEnd) };
})()`;

async function openInChrome(name, dir) {
  const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(p => p && existsSync(p));
  if (!chrome) return say('SKIP', '找不到 Chrome，沒有開畫面檢查');
  mkdirSync(OUT, { recursive: true });
  const profile = join(OUT, `profile-${process.pid}-${dir}`);
  const log = { missing: [], bytes: 0, files: [] };
  const server = await serve(log);
  const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', '--disable-extensions',
    '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE fonts.googleapis.com , EXCLUDE fonts.gstatic.com', 'about:blank'], { stdio: 'ignore' });
  const exited = new Promise(r => proc.once('exit', r));
  let tab;
  try {
    tab = await connect(profile);
    const { send, events } = tab;
    for (const d of ['Page', 'Runtime', 'Log']) await send(`${d}.enable`);
    await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
    await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (saveFile) await send('Page.addScriptToEvaluateOnNewDocument', { source: `for (const [k, v] of Object.entries(${readFileSync(saveFile, 'utf8')})) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));` });
    const origin = `http://127.0.0.1:${server.address().port}`;
    const open = async () => {
      await send('Page.navigate', { url: `${origin}/${dir}/index.html` });
      for (let i = 0; i < 300 && !events.some(e => e.method === 'Page.loadEventFired'); i++) await wait(100);
    };
    // 全新的 Chrome 第一次畫圖要從零準備顯示卡，會多卡一兩秒，不是遊戲慢。先開一次暖機，清乾淨再計時
    await open();
    await wait(1500);
    await send('Page.navigate', { url: `${origin}/favicon.ico` });
    await wait(300);
    await send('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
    await send('Network.clearBrowserCache');
    events.length = 0;
    Object.assign(log, { missing: [], bytes: 0, files: [] });
    await open();
    if (!events.some(e => e.method === 'Page.loadEventFired')) say('NG', '30 秒還沒載入完');
    await wait(3000);
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: PROBE, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const png = join(OUT, `${name}-${saveFile ? '有進度' : '首頁'}.png`);
    writeFileSync(png, Buffer.from(shot.data, 'base64'));

    const errors = events.flatMap(e => {
      if (e.method === 'Runtime.exceptionThrown') { const d = e.params.exceptionDetails; return [d.exception?.description || d.text]; }
      if (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') return [e.params.args.map(a => a.value ?? a.description).join(' ')];
      return [];
    });
    // 外部網址是故意擋掉的，因此造成的連線失敗不算
    const real = [...new Set(errors)].filter(t => !/ERR_NAME_NOT_RESOLVED|Failed to fetch/.test(t));
    real.length ? real.forEach(t => say('NG', `程式錯誤：${t.split('\n').slice(0, 3).join(' | ')}`)) : say('OK', '開首頁沒有程式錯誤');
    log.missing.length ? say('NG', `找不到檔案：${[...new Set(log.missing)].join('、')}`) : say('OK', '沒有 404');
    const p = result.value;
    p.over > 0 ? say('NG', `375 寬時左右超出 ${p.over}px`) : say('OK', '375 寬沒有左右超出');
    say(p.load <= LOAD_LIMIT_MS ? 'OK' : 'NG', `本機載入 ${p.load}ms（上限 ${LOAD_LIMIT_MS}ms），下載 ${(log.bytes / 1048576).toFixed(1)}MB`);
    say('INFO', `最大的檔案：${log.files.sort((a, b) => b[0] - a[0]).slice(0, 4).map(([n, f]) => `${f.split('/').slice(2).join('/')} ${(n / 1048576).toFixed(1)}MB`).join('、')}`);
    if (listFiles) log.files.forEach(([n, f]) => console.log(`       ${String(Math.round(n / 1024)).padStart(5)}KB ${f}`));
    say('INFO', `${saveFile ? '有進度的首頁' : '新玩家第一個畫面'}約 ${p.chars} 個字`);
    say('INFO', `截圖 ${png}（要打開看）`);
  } catch (e) {
    say('NG', `Chrome 檢查沒跑完：${e.message}`);
  } finally {
    if (tab) { await tab.send('Browser.close').catch(() => {}); tab.close(); }
    await Promise.race([exited, wait(5000)]);
    if (proc.exitCode === null) proc.kill();
    server.closeAllConnections();
    server.close();
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch { console.log(`     暫存沒刪乾淨：${profile}`); }
  }
}

function checkCamp() {
  if (!existsSync(GODOT) || !existsSync(CAMP)) return say('SKIP', '找不到 Godot 或 D:/bf-master');
  if (noTest) return say('SKIP', '遊戲測試（--no-test）');
  const t = sh(GODOT, ['--headless', '--path', '.', '--script', 'res://tests/run_tests.gd'], { cwd: CAMP });
  say(t.status === 0 ? 'OK' : 'NG', `Godot 測試（結束碼 ${t.status}）\n${tail(t)}`);
  const c = sh(GODOT, ['--headless', '--path', '.', 'res://tools/check_scripts.tscn'], { cwd: CAMP });
  say(/錯誤 0(?!\d)/.test(c.stdout) ? 'OK' : 'NG', `腳本檢查\n${tail(c)}`);
}

if (git('fetch', '--quiet', 'origin', 'master').status !== 0) say('INFO', '連不上 GitHub，?v= 用上次抓到的 origin/master 比');
for (const name of names) {
  console.log(`\n== ${name}`);
  if (name === '露營') { checkCamp(); continue; }
  checkFiles(GAMES[name]);
  runTests(name, GAMES[name]);
  await openInChrome(name, GAMES[name]);
}
console.log(`\n${count.NG ? `沒過：${count.NG} 項` : '全部通過'}${count.SKIP ? `（另有 ${count.SKIP} 項沒跑，回報時要講）` : ''}`);
process.exit(count.NG ? 1 : 0);
