// 無畫面載入 game.js：給伺服器重跑對戰、給自動測試用。
// 做法：用假的 DOM／音效物件把 game.js 原檔整份跑起來（手機和伺服器跑的是同一份程式），
// 再透過 globalThis.__SHOWA_HEADLESS.api 操作對戰。只依賴標準 JavaScript，Node 與 Deno 都能用。

function makeNoopCallable() {
  const fn = function () { return makeNoopCallable(); };
  return new Proxy(fn, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === 'then') return undefined;
      if (k in t) return t[k];
      return makeNoopCallable();
    },
    set() { return true; },
    apply() { return makeNoopCallable(); }
  });
}

class FakeClassList {
  constructor(cls) { this.set = new Set(String(cls || '').split(/\s+/).filter(Boolean)); }
  add(...c) { c.forEach(x => this.set.add(x)); }
  remove(...c) { c.forEach(x => this.set.delete(x)); }
  contains(c) { return this.set.has(c); }
  toggle(c, force) {
    const on = force === undefined ? !this.set.has(c) : !!force;
    if (on) this.set.add(c); else this.set.delete(c);
    return on;
  }
}

// 子元素只留最近 50 個：無畫面時沒人看，留太多會吃記憶體
const KEEP_CHILDREN = 50;
const capKids = el => { if (el.children.length > KEEP_CHILDREN) el.children.splice(0, el.children.length - KEEP_CHILDREN); };
const NOOP_STYLE = { setProperty() {}, removeProperty() {}, getPropertyValue: () => '' };
const EMPTY_RECT = Object.freeze({ x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 });
const noop = () => undefined;

// 方法都放在原型上、Proxy 共用同一個 handler：畫面更新每步都會建很多元素，
// 每個元素各帶一整組函式會讓重跑大半時間花在配置記憶體與回收
class FakeElement {
  constructor(tag, attrs) {
    this._attrs = attrs;
    this.tagName = String(tag).toUpperCase();
    this.id = attrs.id || '';
    this.classList = new FakeClassList(attrs.class);
    this.style = NOOP_STYLE;
    this.dataset = {};
    this.children = [];
    this.childNodes = [];
    this._text = '';
    this.value = attrs.value || '';
    this.checked = false;
    this.disabled = false;
    this.hidden = false;
    this.width = Number(attrs.width) || 0;
    this.height = Number(attrs.height) || 0;
    this.offsetWidth = 0;
    this.offsetHeight = 0;
    this.clientWidth = 0;
    this.clientHeight = 0;
    this.scrollTop = 0;
    this.scrollHeight = 0;
    this.parentNode = null;
    this.parentElement = null;
    this.firstElementChild = null;
  }
  get textContent() { return this._text; }
  set textContent(v) { this._text = String(v); this.children = []; }
  get innerHTML() { return this._text; }
  set innerHTML(v) { this._text = String(v); this.children = []; }
  get innerText() { return this._text; }
  set innerText(v) { this._text = String(v); this.children = []; }
  get className() { return [...this.classList.set].join(' '); }
  set className(v) { this.classList = new FakeClassList(v); }
  addEventListener() {}
  removeEventListener() {}
  dispatchEvent() { return true; }
  setAttribute(k, v) { this._attrs[k] = v; }
  getAttribute(k) { return this._attrs[k] ?? null; }
  removeAttribute(k) { delete this._attrs[k]; }
  hasAttribute(k) { return k in this._attrs; }
  appendChild(c) { this.children.push(c); capKids(this); return c; }
  append(...c) { this.children.push(...c); capKids(this); }
  prepend(...c) { this.children.unshift(...c); capKids(this); }
  insertBefore(c) { this.children.push(c); capKids(this); return c; }
  removeChild(c) { return c; }
  replaceChildren() { this.children = []; }
  replaceWith() {}
  remove() {}
  contains() { return false; }
  closest() { return null; }
  querySelector() { return makeElement(); }
  querySelectorAll() { return []; }
  getElementsByTagName() { return []; }
  getBoundingClientRect() { return EMPTY_RECT; }
  focus() {}
  blur() {}
  click() {}
  scrollIntoView() {}
  scrollTo() {}
  animate() { return makeNoopCallable(); }
  getContext() { return makeNoopCallable(); }
  toDataURL() { return ''; }
  play() { return Promise.resolve(); }
  pause() {}
  load() {}
  cloneNode() { return makeElement(this.tagName.toLowerCase(), { ...this._attrs }); }
}

const ELEMENT_HANDLER = {
  get(t, k) {
    if (k in t) return t[k];
    if (typeof k === 'symbol') return undefined;
    // 沒列到的屬性一律當成「什麼都不做的方法」
    return noop;
  },
  set(t, k, v) { t[k] = v; return true; }
};

function makeElement(tag = 'div', attrs = {}) {
  return new Proxy(new FakeElement(tag, attrs), ELEMENT_HANDLER);
}

// 從 index.html 抓出每個有 id 的元素的初始 class 與寬高（例如彈窗一開始是 hidden）
function parseInitialElements(html) {
  const map = new Map();
  const re = /<([a-zA-Z0-9]+)\b([^>]*)\bid="([^"]+)"([^>]*)>/g;
  let m;
  while ((m = re.exec(html))) {
    const attrText = m[2] + ' ' + m[4];
    const attrs = { id: m[3] };
    const ar = /([a-zA-Z-]+)="([^"]*)"/g;
    let a;
    while ((a = ar.exec(attrText))) attrs[a[1]] = a[2];
    map.set(m[3], makeElement(m[1], attrs));
  }
  return map;
}

export function loadShowaHeadless(gameJsText, indexHtmlText, opts = {}) {
  const els = parseInitialElements(indexHtmlText);
  const getEl = id => {
    if (!els.has(id)) els.set(id, makeElement('div', { id }));
    return els.get(id);
  };
  const storage = new Map();
  const documentElement = makeElement('html');
  const body = makeElement('body');
  const document = {
    documentElement,
    body,
    head: makeElement('head'),
    visibilityState: 'visible',
    hidden: false,
    fonts: { ready: Promise.resolve(), load: () => Promise.resolve() },
    getElementById: getEl,
    querySelector: () => makeElement(),
    querySelectorAll: () => [],
    getElementsByTagName: () => [],
    getElementsByClassName: () => [],
    createElement: tag => makeElement(tag),
    createElementNS: (ns, tag) => makeElement(tag),
    createTextNode: () => makeElement('#text'),
    createDocumentFragment: () => makeElement('fragment'),
    addEventListener() {},
    removeEventListener() {},
    activeElement: null
  };
  const g = {
    __SHOWA_HEADLESS: {},
    document,
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k),
      clear: () => storage.clear()
    },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: { language: opts.lang || 'zh-TW', languages: [opts.lang || 'zh-TW'], onLine: true, userAgent: 'headless', vibrate() {} },
    location: Object.assign({ search: '', hash: '', pathname: '/83-pinball-mint/index.html', href: 'http://headless/', origin: 'http://headless', protocol: 'http:', hostname: 'headless', reload() {} }, opts.location || {}),
    history: { replaceState() {}, pushState() {} },
    performance: { now: () => 0 },
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    alert() {},
    confirm: () => true,
    prompt: () => null,
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} }),
    addEventListener() {},
    removeEventListener() {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    innerWidth: 720,
    innerHeight: 1280,
    devicePixelRatio: 1,
    Image: function () { return makeElement('img'); },
    Audio: function () { return makeElement('audio'); },
    AudioContext: undefined,
    webkitAudioContext: undefined,
    fetch: opts.fetch || (() => Promise.reject(new Error('headless'))),
    SHOWA_NET: opts.net || undefined,
    WebSocket: function () { return makeNoopCallable(); },
    BroadcastChannel: function () { return makeNoopCallable(); },
    PointerEvent: function () {},
    KeyboardEvent: function () {},
    ResizeObserver: function () { return { observe() {}, disconnect() {} }; },
    IntersectionObserver: function () { return { observe() {}, disconnect() {} }; },
    MutationObserver: function () { return { observe() {}, disconnect() {} }; },
    console
  };
  g.window = g;
  g.self = g;
  g.globalThis = g;
  if (opts.save) g.localStorage.setItem('pinball_mint_showa_v6', JSON.stringify({ stagesV10Migrated: true, stagesV7Migrated: true, stagesV8Migrated: true, stagesV9Migrated: true, ...opts.save })); // 測試給的關卡編號就是現在的編號，不要再被舊存檔轉換搬走

  // 用 with 讓 game.js 裡的裸全域名稱（document、window…）都指到假物件
  const names = Object.keys(g).filter(k => /^[A-Za-z_$][\w$]*$/.test(k) && k !== 'globalThis');
  const runner = new Function(...names, 'globalThis', gameJsText);
  runner(...names.map(k => g[k]), g);
  const api = g.__SHOWA_HEADLESS.api;
  if (!api) throw new Error('game.js 沒有掛出無畫面介面');
  // 沒有喇叭：關掉音效與配樂。否則每次撞釘都要建立音效環境失敗再被吞掉，重跑會慢上兩成多
  if (api.save && api.save.settings && !opts.keepSound) { api.save.settings.sfx = false; api.save.settings.bgm = false; }
  return api;
}

// 用種子與操作紀錄重跑一場對戰，回傳結果。
// log：[{ s, o, type, data }]，s = 套用前已跑完的步數；endStep：重跑到第幾步為止（預設跑到分出勝負）。
// charms：雙方帶的對戰御守 [紅, 藍]（線上排位時由伺服器的對局紀錄提供）。
// bot／shadow：替身對局（藍方由電腦照別人的出場名片打）。電腦的操作由種子決定，重跑時讓它自己重新思考，
// 紀錄裡藍方的操作一律丟掉，手機改不了電腦怎麼打。
export function replayVersus(api, { stageId, seed, log, endStep = 120 * 60 * 15, charms = null, souls = null, review = false, bot = null, shadow = null }) {
  api.startVersus(stageId, seed, bot, charms, souls, bot ? shadow || { name: '', cos: null, mar: 'brass' } : null);
  // 覆盤資料（軌跡、撞釘熱點）只給畫面看、不影響勝負；重跑時不記，省時間也省記憶體
  if (!review && api.run) api.run.vsReview = null;
  const run = () => api.run;
  const acts = (bot ? log.filter(a => a.o === 0) : log).slice().sort((a, b) => a.s - b.s);
  let i = 0;
  while (run() && run().vs && run().vs.step <= endStep) {
    const vs = run().vs;
    while (i < acts.length && acts[i].s <= vs.step) {
      const a = acts[i++];
      api.vsAction(a.o, a.type, a.data || {});
    }
    if (vs.phase === 'over' && i >= acts.length) break;
    if (run().gameOver) break;
    api.vsSimStep();
  }
  const vs = run().vs;
  return {
    phase: vs.phase,
    step: vs.step,
    wins: vs.wins.slice(),
    cash: vs.cash.slice(),
    winner: vs.phase === 'over' ? (vs.wins[0] > vs.wins[1] ? 0 : vs.wins[1] > vs.wins[0] ? 1 : -1) : null,
    applied: i
  };
}
