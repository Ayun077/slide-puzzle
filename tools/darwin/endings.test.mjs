// 達爾文牌冊的結局測試。用法：node tools/darwin/endings.test.mjs（verify_game.mjs 達爾文 會自動跑）
//   1. 正位、逆位各把 78 案 × 9 種走法真的點一遍，結局的標題、內文、印章、版畫要跟資料一致
//   2. 猜錯兩次劃掉的不會是正解；轉正時劃掉走過的路，一定還有活路可走
//   3. 每個結局在一般手機與小手機各量一次：不切到人頭和字、印章不蓋住重點也不碰標題、整頁不用捲
// 放在遊戲資料夾外，才不會被打包上線。
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GAME = join(ROOT, 'prototypes', '87-darwin-almanac');
const SIZES = [[375, 812], [320, 568]];
const WINDOWS = 3; // 分幾個視窗一起跑
// 印章只蓋到貨車角、火堆這類次要的東西，開發時看過覺得可以；兩側都有東西，換邊也閃不掉。格式：寬:案子:走法
const STAMP_OK = new Set([
  '375:p07_roof_sofa:4', '375:w16_frozen_tank:6', '375:w16_frozen_tank:8',
  '375:c07_septic_phone:0', '375:c15_scuba_tree:0', '375:p08_scrap_boat:0',
]);

const wait = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

// 以下在遊戲頁面裡執行
function inPage() {
  const raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const faces = ['upright', 'reversed'];
  const isTruth = (id, n) => NINE_CASES[id].truth[0] * 3 + NINE_CASES[id].truth[1] === n;
  const style = document.createElement('style');
  style.textContent = '*, *::before, *::after { animation: none !important; transition: none !important; }';
  document.head.append(style);

  function data() {
    const bad = [];
    for (const [id, c] of Object.entries(NINE_CASES)) {
      let alive = 0;
      for (const s of ['step1', 'step2']) if (new Set(c.steps[s].options).size !== 3) bad.push(`${id} ${s} 不是三個不同的選項`);
      for (let n = 0; n < 9; n++) {
        const e = c.endings[n / 3 | 0][n % 3];
        if (isTruth(id, n)) { if (e) bad.push(`${id}:${n} 得主那格應該是空的`); continue; }
        if (!e?.title || !e?.text) bad.push(`${id}:${n} 沒有標題或內文`);
        if (e?.alive) alive++;
        if (!WoodcutArt.has(id, `f${n}`)) bad.push(`${id}:${n} 沒有自己的結局圖`);
      }
      if (!c.upright.truthEnding?.title || !c.upright.truthEnding?.text) bad.push(`${id} 正位走到得主那條路沒有結局`);
      if (!alive) bad.push(`${id} 正位沒有活路`);
    }
    return { cases: Object.keys(NINE_CASES).length, bad };
  }

  // 回到第一次玩這一案的狀態：猜錯的紀錄、走過的路、收到的牌都清掉
  function forget(id) {
    for (const k of ['nineMisses', 'nineStrike', 'nineWalked', 'nineBest']) delete state[k][id];
    state.uprights.delete(id);
    state.unlocked.delete(getCaseById(id).endingIds[0]);
  }

  function rules(id) {
    const bad = [];
    const { truth, endings } = NINE_CASES[id];
    const wrong = [...Array(9).keys()].filter(n => !isTruth(id, n)).map(n => [n / 3 | 0, n % 3]);
    for (const a of wrong) for (const b of wrong) {
      forget(id);
      noteMiss(id, a);
      if (state.nineStrike[id]) bad.push(`${id} 只猜錯一次就劃掉選項`);
      noteMiss(id, b);
      const s = state.nineStrike[id];
      if (!s) bad.push(`${id} 猜錯 ${a}、${b} 之後沒有劃掉選項`);
      else if (s.option === truth[s.step]) bad.push(`${id} 猜錯 ${a}、${b} 之後把正解劃掉了`);
    }
    forget(id);
    state.nineFace = 'upright';
    state.nineWalked[id] = wrong.map(w => w.join(''));
    state.nineBest[id] = 2;
    const off = walkedOff(id);
    if (!wrong.some(([a, b]) => endings[a][b].alive && !off.has(`${a}${b}`))) bad.push(`${id} 九條路都走過之後，轉正時沒有活路可走`);
    forget(id);
    return [...new Set(bad)];
  }

  async function click(text) {
    for (let i = 0; i < 60; i++) {
      const hit = [...dom.choiceList.querySelectorAll('.choice-btn')].filter(b => !b.disabled && b.textContent.includes(text));
      if (hit.length) { hit.sort((a, b) => a.textContent.length - b.textContent.length)[0].click(); return true; }
      await raf();
    }
    return false;
  }

  async function walk(id, face) {
    const bad = [];
    const seen = [];
    const c = NINE_CASES[id];
    for (let n = 0; n < 9; n++) {
      const name = `${face === 'upright' ? '正位' : '逆位'} ${id}:${n}`;
      forget(id);
      startCase(id, face);
      const ok = await click(c.steps.step1.options[n / 3 | 0]) && await click(c.steps.step2.options[n % 3]);
      for (let i = 0; i < 60 && !(state.activeView === 'ending' && state.nineResult); i++) await raf();
      if (!ok || state.activeView !== 'ending' || !state.nineResult) { bad.push(`${name} 點不到結局`); continue; }
      const truth = isTruth(id, n);
      const won = truth && face === 'reversed';
      const real = ENDINGS[getCaseById(id).endingIds[0]];
      const want = won ? { title: real.title, text: real.outcome } : truth ? c.upright.truthEnding : c.endings[n / 3 | 0][n % 3];
      const good = won || face === 'upright' && Boolean(want.alive);
      const stamp = dom.endingStamp;
      if (state.nineResult.path.join() !== `${n / 3 | 0},${n % 3}`) bad.push(`${name} 記成別條路 ${state.nineResult.path}`);
      if (dom.endingTitle.textContent !== want.title) bad.push(`${name} 標題是「${dom.endingTitle.textContent}」，應該是「${want.title}」`);
      if (dom.endingOutcome.textContent !== want.text) bad.push(`${name} 內文不對`);
      if (/cat-(winner|legend)/.test(stamp.className) !== good) bad.push(`${name} 印章「${stamp.textContent}」跟結果不符`);
      if (face === 'reversed' && !won && stamp.textContent !== '落選') bad.push(`${name} 沒猜中卻蓋「${stamp.textContent}」`);
      if (face === 'upright' && !dom.historyBox.classList.contains('hidden')) bad.push(`${name} 正位不可以透露當年的真相`);
      const box = document.createElement('div');
      box.innerHTML = WoodcutArt.ending(id, won, n);
      const shapes = el => el.querySelectorAll('path, circle, rect, text').length;
      if (!shapes(box) || shapes(box) !== shapes(dom.endingPlate)) bad.push(`${name} 版畫不是這條路的`);
      await raf();
      seen.push(look(n));
    }
    return { bad, seen };
  }

  // 換一種螢幕時不用重走，直接把同一個結局再排一次
  async function measure(id, face) {
    const seen = [];
    forget(id);
    for (let n = 0; n < 9; n++) {
      state.nineFace = face;
      state.nineResult = { caseId: id, path: [n / 3 | 0, n % 3], face };
      showNineEnding(false);
      await raf();
      seen.push(look(n));
    }
    return { bad: [], seen };
  }

  // 量現在畫面上這個結局
  function look(n) {
    const p = dom.endingPlate.getBoundingClientRect();
    const s = dom.endingStamp.getBoundingClientRect();
    const unit = p.width / 342;
    const bad = [];
    const view = dom.endingView;
    if (view.scrollHeight > view.clientHeight) bad.push(`要捲 ${view.scrollHeight - view.clientHeight}px`);
    const ink = WoodcutArt.kit.INK, red = WoodcutArt.kit.RED;
    let cut = '', hit = '';
    dom.endingPlate.querySelectorAll('circle, text, path, rect, polygon, ellipse').forEach(el => {
      const r = el.getBoundingClientRect();
      const fill = el.getAttribute('fill');
      const text = el.tagName === 'text';
      const size = r.height / unit;
      const head = el.tagName === 'circle' && fill === ink && size > 8 && size < 30;
      if ((text || head) && r.right > p.left + 4 && r.left < p.right - 4 && p.top - r.top > r.height * 0.3) cut = text ? '字' : '人頭';
      const wide = Math.min(r.right, s.right) - Math.max(r.left, s.left);
      const high = Math.min(r.bottom, s.bottom, p.bottom) - Math.max(r.top, s.top);
      if (wide <= 0 || high <= 0 || wide * high < r.width * r.height * 0.4) return;
      if (text) hit = '字';
      else if (head && size > 9 && r.bottom < p.bottom - 12) hit = '人頭'; // 貼地的黑圓是輪子
      else if (fill === red && size > 10) hit ||= '紅色重點';
    });
    if (p.height < 50) bad.push(`圖只剩 ${Math.round(p.height)}px 高`);
    if (cut) bad.push(`圖的上緣切到${cut}`);
    const range = document.createRange();
    range.selectNodeContents(dom.endingTitle);
    if ([...range.getClientRects()].some(t => Math.min(t.right, s.right) > Math.max(t.left, s.left) && s.bottom - t.top > 5)) bad.push('印章碰到標題');
    return { n, bad, hit };
  }
  window.__test = { faces, ids: Object.keys(NINE_CASES), data, rules, walk, measure };
}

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

const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(p => p && existsSync(p));
if (!chrome) { console.log('NG 找不到 Chrome，結局測試沒有跑'); process.exit(1); }

const bad = [];
const ng = msg => bad.push(msg);
const profile = join(ROOT, 'build', 'verify', `darwin-${process.pid}`);
mkdirSync(profile, { recursive: true });
const server = await serve();
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-browser-run', '--mute-audio', '--disable-extensions',
  '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE fonts.googleapis.com , EXCLUDE fonts.gstatic.com', 'about:blank'], { stdio: 'ignore' });
const exited = new Promise(r => proc.once('exit', r));
let browser;
try {
  const [port, path] = await debugPort(profile);
  const pages = async () => (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter(p => p.type === 'page');
  browser = await connect(`ws://127.0.0.1:${port}${path}`);
  // 各用獨立的瀏覽環境，才會分到不同行程、存檔也不互相干擾
  for (let i = 1; i < WINDOWS; i++) {
    const { browserContextId } = await browser.send('Target.createBrowserContext');
    await browser.send('Target.createTarget', { url: 'about:blank', browserContextId });
  }
  const size = (tab, [width, height]) => tab.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
  const tabs = [];
  for (const page of await pages()) {
    const tab = await connect(page.webSocketDebuggerUrl);
    await tab.send('Page.enable');
    await tab.send('Runtime.enable');
    await size(tab, SIZES[0]);
    // 遊戲裡的等待（蓋章、翻頁）縮成二十分之一，1404 條路才點得完
    await tab.send('Page.addScriptToEvaluateOnNewDocument', { source: 'const __slow = window.setTimeout; window.setTimeout = (f, ms, ...a) => __slow(f, (ms || 0) / 20, ...a);' });
    await tab.send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/index.html` });
    for (let i = 0; i < 300 && !await tab.run("document.readyState === 'complete' && typeof showNineEnding === 'function'").catch(() => false); i++) await wait(100);
    await tab.run('document.fonts.ready.then(() => 1)');
    await tab.run(`(${inPage})()`);
    tabs.push(tab);
  }

  const data = await tabs[0].run('__test.data()');
  data.bad.forEach(ng);
  if (data.cases !== 78) ng(`案子有 ${data.cases} 件，應該是 78`);
  const ids = await tabs[0].run('__test.ids');
  const faces = await tabs[0].run('__test.faces');
  const jobs = faces.flatMap(face => ids.map(id => ({ id, face })));
  const total = jobs.length * 9;
  const share = job => { const left = [...jobs]; return Promise.all(tabs.map(async tab => { while (left.length) await job(tab, left.shift()); })); };

  for (const id of ids) (await tabs[0].run(`__test.rules('${id}')`)).forEach(ng);
  console.log(`規則：${ids.length} 案的劃掉選項都試過`);

  for (const wh of SIZES) {
    const walking = wh === SIZES[0];
    const allowed = [];
    await Promise.all(tabs.map(tab => size(tab, wh)));
    await share(async (tab, { id, face }) => {
      const r = await tab.run(`__test.${walking ? 'walk' : 'measure'}('${id}', '${face}')`);
      r.bad.forEach(ng);
      for (const { n, bad: ugly, hit } of r.seen) {
        const name = `${wh.join('x')} ${face === 'upright' ? '正位' : '逆位'} ${id}:${n}`;
        ugly.forEach(b => ng(`${name} ${b}`));
        if (!hit) continue;
        STAMP_OK.has(`${wh[0]}:${id}:${n}`) ? allowed.push(name) : ng(`${name} 印章蓋到${hit}`);
      }
    });
    if (walking) console.log(`走法：${total} 條都點過`);
    console.log(`畫面：${wh.join('x')} 量過 ${total} 個結局${allowed.length ? `（${allowed.length} 個印章蓋到次要的東西，已看過放行）` : ''}`);
  }
  [...new Set(tabs.flatMap(tab => tab.errors))].forEach(e => ng(`程式錯誤：${e.split('\n').slice(0, 2).join(' | ')}`));
} catch (e) {
  ng(`測試沒跑完：${e.message}`);
} finally {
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
