// 《魔物保險公司：理賠窗口》第四版
// - 蓋章定格 → 輕觸翻下一張（完整閱讀後果與吐槽，支援左右拖曳預覽與空白鍵翻卡）。
// - 上方保戶名冊查核抓詐保（🔍 查無保戶，抓包拿獎金、誤判會客訴）。
// - 主動蓋法務藍章（學會的條款常駐可用，每週免費額度制＋週報風向預告與職前講習）。
// - 辦公桌小物（9 種版畫遺物，到職＋第1/2週五結算三選一建立流派）。
// - WebAudio 程序化擬真音效（紙張滑動、橡皮章雙段撞擊、硬幣入袋）。
(() => {
// ---------- 多語言：繁中原文就是 key，翻譯放在 i18n/*.js（window.DESK_I18N） ----------
const LANGS = { 'zh-Hant': '繁體中文', 'zh-Hans': '简体中文', en: 'English', ja: '日本語', ko: '한국어' };
const LANG_KEY = 'monsterDesk.lang';
const LANG = window.DESK_LANG || 'zh-Hant';  // 由 index.html 的 i18nLoader 決定，同時只載那一種翻譯
const DICT = LANG === 'zh-Hant' ? null : ((window.DESK_I18N || {})[LANG] || null);
const HAS_CJK = /[\u3400-\u9fff]/;
function T(s, ...args) {
  let r = (DICT && DICT[s]) || s;
  args.forEach((v, i) => { r = r.split(`{${i}}`).join(v); });
  return r;
}
function stampOf(label) {
  if (/駁回|拒|不行|不賠|退掉/.test(label)) return 'deny';
  if (/理賠|賠|付錢|錄用|照收|合作|背書|出$/.test(label)) return 'ok';
  return 'neutral';
}
const KEEP = new Set(['id', 'who', 'whoKey', 'key', 'next', 'set', 'learn', 'need', 'unlock', 'pic', 'glyph', 'color', 'kind', 'pool', 'k', 'icon', 'noVerify', 'cond']);
function L(o, k) {
  if (typeof o === 'string') return KEEP.has(k) || !HAS_CJK.test(o) ? o : T(o);
  if (Array.isArray(o)) return o.map(x => L(x));
  if (o && typeof o === 'object' && Object.getPrototypeOf(o) === Object.prototype) {
    const r = {};
    if (typeof o.label === 'string' && !o.stamp) r.stamp = stampOf(o.label);
    for (const [kk, v] of Object.entries(o)) r[kk] = typeof v === 'function' ? v : L(v, kk);
    return r;
  }
  return o;
}
function localizeDom(root) {
  if (!DICT) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach(n => {
    const raw = n.nodeValue, key = raw.trim();
    if (key && HAS_CJK.test(key)) n.nodeValue = raw.replace(key, T(key));
  });
  root.querySelectorAll('[title]').forEach(el => { if (HAS_CJK.test(el.title)) el.title = T(el.title); });
  root.querySelectorAll('[aria-label]').forEach(el => { const v = el.getAttribute('aria-label'); if (HAS_CJK.test(v)) el.setAttribute('aria-label', T(v)); });
}

const DATA = L(window.DESK_DATA);
const EV = L(window.DESK_EVENTS || { WHO: {}, EVENTS: [], RARES: [], RUSHES: [], ENDINGS: {} });
const { CLAUSES, RAIDS, FRAUDS, DIRECTIVES } = DATA;
const RARES = EV.RARES || [];
const RUSHES = EV.RUSHES || [];
const WHO = { ...DATA.WHO, ...EV.WHO };
const ARCS = [...DATA.ARCS.map(a => ({ ...a, pool: 'claim' })), ...EV.EVENTS.map(a => ({ ...a, pool: 'event' }))];
const { fired_g, fired_c, fired_t, ...restEndings } = DATA.ENDINGS;
const ENDINGS = { fired_g, fired_c, fired_t, ...EV.ENDINGS, ...restEndings };
// 外圍系統（人事檔案室）資料：職級解鎖事件與節慶故事線也放進 ARCS，平常抽卡時另外過濾
const OFFICE = L(window.DESK_OFFICE || { AFTER: {}, CAREER: [{ xp: 0, title: '', gain: '' }], RANK_RELICS: {}, RANK_IDS: [], RANK_ARCS: [], MAIL: [], DECOR_CATS: {}, DECOR: [], DECOR_SETS: {}, HOLIDAYS: [] });
OFFICE.RANK_ARCS.forEach(a => ARCS.push({ ...a, pool: 'event' }));
OFFICE.HOLIDAYS.forEach(h => h.arcs.forEach(a => ARCS.push({ ...a, pool: 'event', holiday: h.id })));
const { makeRng } = window.ProtoAI;
const $ = id => document.getElementById(id);

const portrait = (key, mood, st) => (window.DESK_PORTRAIT && WHO[key] && window.DESK_PORTRAIT(key, WHO[key].color, st, mood)) || '';

// ---------- 音樂與程序化擬真音效（WebAudio Foley） ----------
let audioCtx = null;
const MUSIC_SRC = { paper: './music/paper.mp3', desk: './music/desk.mp3', tense: './music/tense.mp3' };
const MUSIC_KEY = 'monsterDesk.music';
const VOL_KEY = 'monsterDesk.volume';
const SFX_KEY = 'monsterDesk.sfx';
const store = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };
const music = {
  on: store.get(MUSIC_KEY) !== 'off', name: 'paper', el: null, started: false,
  vol: Math.max(0, Math.min(100, Number(store.get(VOL_KEY) ?? 40))) / 100,
  sfx: store.get(SFX_KEY) !== 'off'
};
// 決戰：還沒有專屬曲子前，先把第二週那首加快當決戰版；有了新曲就在 MUSIC_SRC 補 finale、把這行的 src 改成 'finale'、rate 改 1
const MUSIC_ALT = { finale: { src: 'tense', rate: 1.12 } };
const MUSIC_POS_KEY = 'monsterDesk.musicPos';
const tracks = {};  // 每首只開一個播放器，切走只是暫停，切回來從停的地方接著播
let duckT = 0;
function trackOf(name) {
  const src = (MUSIC_ALT[name] || {}).src || name;
  if (!tracks[src]) {
    const el = tracks[src] = new Audio(MUSIC_SRC[src]);
    el.loop = true; el.volume = 0; el.fadeId = 0;
    el.preservesPitch = false;
    const at = musicPos()[src];
    if (at > 0) el.addEventListener('loadedmetadata', () => { if (el.currentTime < 1 && at < el.duration) el.currentTime = at; }, { once: true });
  }
  return tracks[src];
}
function musicPos() { try { return JSON.parse(store.get(MUSIC_POS_KEY)) || {}; } catch (_) { return {}; } }
function saveMusicPos() {
  const p = musicPos();
  Object.entries(tracks).forEach(([k, el]) => { if (el.currentTime > 0) p[k] = Math.floor(el.currentTime); });
  store.set(MUSIC_POS_KEY, JSON.stringify(p));
}
function fadeTo(el, target, ms, done) {
  if (!el) { if (done) done(); return; }
  const id = ++el.fadeId, from = el.volume, t0 = performance.now();
  const step = () => {
    if (el.fadeId !== id) return;  // 又有新的淡入淡出，這次作廢
    const k = Math.max(0, Math.min(1, (performance.now() - t0) / ms));
    el.volume = Math.max(0, Math.min(1, from + (target - from) * k));
    if (k < 1) setTimeout(step, 30); else if (done) done();  // 用計時器：畫面卡頓時音量照樣準時
  };
  step();
}
// hold：先安靜幾毫秒再淡入（看結局時讓音效先講話）
function setMusic(name, hold = 0) {
  if (music.name === name && music.el && !music.el.paused) return;
  music.name = name;
  if (!music.started || !music.on || typeof Audio === 'undefined') return;
  const old = music.el, el = trackOf(name);
  el.playbackRate = (MUSIC_ALT[name] || {}).rate || 1;
  if (old === el && !el.paused) return;  // 同一首換速度，不用重來
  clearTimeout(duckT);
  if (old && old !== el) fadeTo(old, 0, 700, () => old.pause());
  music.el = el;
  el.play().then(() => {
    if (!hold) { if (music.el === el) fadeTo(el, music.vol, 900); return; }
    duckT = setTimeout(() => { if (music.el === el) fadeTo(el, music.vol, 900); }, hold);
  }).catch(() => {
    if (music.el !== el) return;
    music.el = null;
    music.started = false;
  });
}
// 重要時刻音樂讓位：壓低一下再回來
function duckMusic(ms = 1000) {
  const el = music.el;
  if (!el || el.paused || !music.on) return;
  clearTimeout(duckT);
  fadeTo(el, music.vol * 0.2, 120);
  duckT = setTimeout(() => { if (music.el === el) fadeTo(el, music.vol, 700); }, ms);
}
function startMusic() {
  if (music.started && music.el && !music.el.paused) return;
  music.started = true;
  setMusic(music.name || 'paper');
}
function toggleMusic() {
  music.on = !music.on;
  store.set(MUSIC_KEY, music.on ? 'on' : 'off');
  if (!music.on) { const el = music.el; clearTimeout(duckT); fadeTo(el, 0, 300, () => el && el.pause()); music.el = null; }
  else { const name = music.name; music.name = null; setMusic(name || 'paper'); }
}
function setVolume(v) {
  music.vol = v / 100;
  store.set(VOL_KEY, String(v));
  clearTimeout(duckT);
  if (music.el) { music.el.fadeId += 1; music.el.volume = music.vol; }
}

function getCtx() {
  if (!music.sfx || typeof window === 'undefined') return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch (_) { return null; }
}
// 同一個音效（50ms 內連發的幾個音）共用一個隨機音高偏移，±10% 左右，連按不會聽起來像同一顆錄音
let sfxJitter = { at: -1, cents: 0 };
function sfxDetune() {
  const now = performance.now();
  if (now - sfxJitter.at > 50) sfxJitter = { at: now, cents: (Math.random() * 2 - 1) * 160 };
  return sfxJitter.cents;
}
function playTone(freq, dur = 0.09, type = 'triangle', vol = 0.07, delay = 0, endFreq = null) {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.detune.setValueAtTime(sfxDetune(), t);
  o.frequency.setValueAtTime(freq, t);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t); o.stop(t + dur);
}
function playNoise(dur, filterType, freq, vol, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const flt = ctx.createBiquadFilter();
  flt.type = filterType; flt.frequency.value = freq;
  src.detune.value = sfxDetune();
  const g = ctx.createGain();
  const t = ctx.currentTime + delay;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(flt); flt.connect(g); g.connect(ctx.destination);
  src.start(t); src.stop(t + dur);
}
const SFX = {
  tick: () => playTone(560, 0.045, 'triangle', 0.05),
  paperSlide: () => playNoise(0.085, 'bandpass', 1050, 0.08),
  stamp: kind => {
    // 雙段式橡皮章：木柄輕咔 + 印面低頻撞擊
    playNoise(0.022, 'highpass', 1600, 0.07, 0);
    playNoise(0.065, 'lowpass', 380, 0.14, 0.024);
    playTone(155, 0.09, 'sine', 0.14, 0.024, 46);
    if (kind === 'ok') playTone(520, 0.1, 'triangle', 0.06, 0.06, 660);
    else if (kind === 'clause') playTone(620, 0.11, 'triangle', 0.07, 0.06, 780);
    else if (kind === 'fraud') { playTone(740, 0.07, 'triangle', 0.07, 0.06); playTone(980, 0.11, 'triangle', 0.07, 0.12); }
    else if (kind === 'deny') playTone(210, 0.11, 'sawtooth', 0.04, 0.06, 150);
  },
  coin: gain => {
    if (gain > 0) { playTone(1320, 0.07, 'sine', 0.05, 0.05); playTone(1760, 0.11, 'sine', 0.05, 0.1); }
    else if (gain < 0) playTone(240, 0.1, 'triangle', 0.05, 0.06, 170);
  },
  relic: () => { playTone(587, 0.09, 'triangle', 0.07, 0); playTone(880, 0.14, 'triangle', 0.07, 0.07); },
  goal: () => {
    playTone(587, 0.08, 'triangle', 0.075, 0);
    playTone(784, 0.08, 'triangle', 0.075, 0.07);
    playTone(1046, 0.16, 'triangle', 0.08, 0.14);
  },
  crash: () => { for (let i = 0; i < 3; i++) { playNoise(0.16, 'lowpass', 300, 0.22, i * 0.22); playTone(88, 0.2, 'sine', 0.2, i * 0.22, 38); } },
  bell: () => {
    playTone(1568, 0.36, 'sine', 0.08, 0);
    playTone(3136, 0.24, 'sine', 0.035, 0);
  },
  shutter: open => {
    for (let i = 0; i < 4; i++) {
      playNoise(0.035, 'bandpass', open ? (520 + i * 160) : (980 - i * 150), 0.07, i * 0.038);
    }
  }
};

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { saveMusicPos(); Object.values(tracks).forEach(el => el.pause()); return; }
    if (!music.el || !music.started) return;
    if (music.on) { music.el.play().catch(() => {}); fadeTo(music.el, music.vol, 400); }
  });
}

const DAY_NAMES = L(['週一', '週二', '週三', '週四', '週五']);
const WEEKS = 2;
const START = { g: 5, c: 4, t: 4 };
const DAILY_KEY_PREFIX = 'monsterDesk.daily.';
const SKU_KEY = 'monsterDesk.sku.';
const SAVE_KEY = 'monsterDesk.endings';
const ID_KEY = 'monsterDesk.identities';
const RUN_SAVE_KEY = 'monsterDesk.activeRun';
const ONBOARD_KEY = 'monsterDesk.onboarded';
const PRO_KEY = 'monsterDesk.pro';

// ---------- 雙平台商業化適配層（Google Play Android / CrazyGames Web / 本機試玩） ----------
const PLATFORM = (() => {
  const detect = () => {
    if (typeof window !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK) return 'crazygames';
    if (typeof window !== 'undefined' && window.AndroidBridge) return 'android';
    return 'web';
  };
  // 公開網頁沒有真的廣告和收費：不擺「看廣告」和付費布置。要看模擬流程，本機網址加 ?shop=1
  const SIM = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]shop=1\b/.test(location.search);
  let pendingAdCb = null;
  let pendingProCb = null;
  let pendingSkuCb = null;
  if (typeof window !== 'undefined') {
    window.__onAdReward = ok => {
      if (music.el && music.on && music.started) music.el.play().catch(() => {});
      const cb = pendingAdCb; pendingAdCb = null;
      if (cb) cb(!!ok);
    };
    window.__onSkuPurchased = (sku, ok) => {
      if (ok && sku) store.set(SKU_KEY + sku, '1');
      const cb = pendingSkuCb; pendingSkuCb = null;
      if (cb) cb(!!ok);
    };
    window.__onProPurchased = ok => {
      if (ok) store.set(PRO_KEY, '1');
      const cb = pendingProCb; pendingProCb = null;
      if (cb) cb(!!ok);
    };
  }
  const api = {
    get env() { return detect(); },
    isPro() { return detect() !== 'crazygames' && store.get(PRO_KEY) === '1'; },
    canBuyPro() { return detect() === 'android' || SIM; },
    canAd() { return detect() !== 'web' || SIM || api.isPro(); },
    canEndless() {
      if (api.isPro()) return true;
      if (detect() === 'crazygames') return loadEndings().size > 0;
      return false;
    },
    adLabel(text) {
      return api.isPro() ? T('{0}（豪華版免費）', text) : T('{0}（看廣告）', text);
    },
    gameplayStart() {
      try { if (detect() === 'crazygames') window.CrazyGames.SDK.game.gameplayStart(); } catch (_) {}
    },
    gameplayStop() {
      try { if (detect() === 'crazygames') window.CrazyGames.SDK.game.gameplayStop(); } catch (_) {}
    },
    happytime() {
      try { if (detect() === 'crazygames') window.CrazyGames.SDK.game.happytime(); } catch (_) {}
    },
    showRewardedAd(reason, onReward, onCancel) {
      if (api.isPro()) { onReward(); return; }
      if (!api.canAd()) { if (onCancel) onCancel(); return; }
      const env = detect();
      if (env === 'crazygames') {
        if (music.el) music.el.pause();
        try {
          window.CrazyGames.SDK.ad.requestAd('rewarded', {
            adFinished: () => {
              if (music.el && music.on && music.started) music.el.play().catch(() => {});
              onReward();
            },
            adError: () => {
              if (music.el && music.on && music.started) music.el.play().catch(() => {});
              if (onCancel) onCancel();
            }
          });
        } catch (_) {
          if (music.el && music.on && music.started) music.el.play().catch(() => {});
          if (onCancel) onCancel();
        }
        return;
      }
      if (env === 'android') {
        if (music.el) music.el.pause();
        pendingAdCb = ok => { if (ok) onReward(); else if (onCancel) onCancel(); };
        try { window.AndroidBridge.showRewardedAd(reason); } catch (_) { window.__onAdReward(false); }
        return;
      }
      // 本機／網頁試玩模擬激勵廣告（1.1 秒工商贊助過場，方便測試完整變現流程）
      openAdSimModal(reason, onReward, onCancel);
    },
    // 節慶布置組等小額商品；Android 殼要實作 AndroidBridge.buySku(sku)，完成時呼叫 window.__onSkuPurchased(sku, ok)
    buySku(sku, onSuccess) {
      const env = detect();
      if (env === 'android') { // 殼沒做 buySku 時當作購買失敗，絕不能退回下面的模擬購買（會變成免費送）
        pendingSkuCb = ok => { if (ok && onSuccess) onSuccess(); };
        try { window.AndroidBridge.buySku(sku); } catch (_) { window.__onSkuPurchased(sku, false); }
        return;
      }
      if (!SIM) return;
      openSkuModal(sku, onSuccess);
    },
    buyPro(onSuccess) {
      const env = detect();
      if (env === 'android') {
        pendingProCb = ok => { if (ok && onSuccess) onSuccess(); };
        try { window.AndroidBridge.buyPro(); } catch (_) { window.__onProPurchased(false); }
        return;
      }
      if (!SIM) return;
      openProModal(onSuccess);
    }
  };
  if (typeof window !== 'undefined') window.DESK_PLATFORM = api;
  return api;
})();

// 滿版的一頁：上格是圖，下面內容和按鈕（特勤、續約、豪華包、節慶組共用 #proModal）
function sheetTop(title, art, say = '') {
  $('proTitle').textContent = title;
  $('proArt').className = `sh-art ${art[0]}`;
  $('proArt').innerHTML = art[1] + (say ? `<b class="sh-say">${say}</b>` : '');
  $('proBody').scrollTop = 0;
}
const goodsArt = list => ART.sheet.goods(list.map(d => (x, y, z) => place(DECOR_ART(d.id), x, y, z)));

function openAdSimModal(reason, onReward, onCancel) {
  const m = $('proModal');
  sheetTop(T('《魔界日報》工商時間'), ART.sheet.ad(artAt));
  $('proBody').innerHTML = `<div class="ad-sim">${T('正在播放激勵廣告（本機試玩模擬）……')}<br><small>${T('上架 Google Play / CrazyGames 時自動切換為真實廣告 SDK')}</small></div>`;
  $('proActions').innerHTML = '';
  m.classList.remove('hidden');
  setTimeout(() => {
    m.classList.add('hidden');
    onReward();
  }, 900);
}

function openSkuModal(sku, onSuccess) {
  const set = OFFICE.DECOR_SETS[sku.replace(/^set_/, '')];
  const m = $('proModal');
  const goods = OFFICE.DECOR.filter(d => 'set_' + d.set === sku);
  sheetTop(set ? set.name : sku, goodsArt(goods));
  const items = goods.map(d => `<li>${d.name}</li>`).join('');
  $('proBody').innerHTML = `<p>${T('節慶限定，買下後永久保留（預定 {0}）：', set ? set.price : '')}</p><ul>${items}</ul>`;
  const box = $('proActions');
  box.innerHTML = '';
  const buy = document.createElement('button');
  buy.className = 'btn primary';
  buy.textContent = T('買下（試玩模擬購買）');
  buy.addEventListener('click', () => {
    store.set(SKU_KEY + sku, '1');
    SFX.goal();
    m.classList.add('hidden');
    if (onSuccess) onSuccess();
  });
  box.appendChild(buy);
  const close = document.createElement('button');
  close.className = 'btn';
  close.textContent = T('先不用，回窗口');
  close.addEventListener('click', () => m.classList.add('hidden'));
  box.appendChild(close);
  m.classList.remove('hidden');
}

function openProModal(onSuccess) {
  const m = $('proModal');
  const isPro = PLATFORM.isPro();
  sheetTop(T('總務長豪華包'), goodsArt(OFFICE.DECOR.filter(d => d.pro)));
  $('proBody').innerHTML = `<p>${T('買一次，永久有效（預定 NT$90 / US$2.99）')}</p>
    <ul>
      <li>${T('4 件豪華布置：夜光印泥、魔界黑函、魔王璽印、水晶吊燈')}</li>
      <li>${T('每局多 1 次免費重抽小物')}</li>
      <li>${T('「看廣告」的按鈕全部免看')}</li>
    </ul>`;
  const box = $('proActions');
  box.innerHTML = '';
  if (!isPro) {
    const buy = document.createElement('button');
    buy.className = 'btn primary';
    buy.textContent = T('立即解鎖豪華包（試玩模擬購買）');
    buy.addEventListener('click', () => {
      store.set(PRO_KEY, '1');
      SFX.goal();
      m.classList.add('hidden');
      renderIntro();
      showToast(T('豪華包已啟用'), T('豪華辦公桌已解鎖！'), T('感謝支持魔王城保險公司'));
      if (onSuccess) onSuccess();
    });
    box.appendChild(buy);
  }
  const close = document.createElement('button');
  close.className = 'btn';
  close.textContent = T('先不用，回窗口');
  close.addEventListener('click', () => m.classList.add('hidden'));
  box.appendChild(close);
  m.classList.remove('hidden');
}

// 開局身份（被開除或破關達標皆可解鎖）
const IDENTITIES = L([
  { id: 'rookie', name: '老實寫', desc: '賣保險的人類，沒有特別的優缺點。', fx: {} },
  { id: 'exHero', name: '公會櫃台', unlock: 'fired_t', unlockCheck: (k, s) => k === 'fired_t' || (!k.startsWith('fired') && s.m.t <= 3), desc: '以前幫勇者排班，知道他們哪天懶得來：勇者 −2；魔物不太信任你：保戶 −1。', fx: { t: -2, c: -1 } },
  { id: 'kin', name: '當鋪學徒', unlock: 'fired_g', unlockCheck: (k, s) => k === 'fired_g' || (!k.startsWith('fired') && s.m.g >= 12), desc: '存了一點錢：現金 +2；勇者的傳家劍在你手上：勇者 +1。', fx: { g: 2, t: 1 } },
  { id: 'mimic', name: '鎖匠', unlock: 'fired_c', unlockCheck: (k, s) => k === 'fired_c' || (!k.startsWith('fired') && s.m.c >= 8), desc: '會修寶箱怪的鎖，牠們帶朋友來投保：保戶 +2；工具很貴：現金 −2。', fx: { c: 2, g: -2 } },
  { id: 'auditor', name: '王牌稽查員', unlockCheck: (k, s) => s.fraudsCaught >= 2, desc: '每週免費藍章 +1、每週多 1 件可疑申請；初始現金 −1。', fx: { g: -1 } },
  { id: 'chief', name: '代書', unlockCheck: k => !k.startsWith('fired'), desc: '看過很多合約，開局多會 1 條條款；勇者還欠你代書費：勇者 +1。', fx: { t: 1 } },
  // 職級解鎖的身份（資料在 office.js，已翻譯）：不靠結局解鎖，loadIds() 依職級補上
  ...OFFICE.RANK_IDS.map(i => ({ ...i, unlockCheck: () => false }))
]);
function loadIds() {
  let ids;
  try { ids = new Set(['rookie', ...JSON.parse(localStorage.getItem(ID_KEY) || '[]')]); } catch (_) { ids = new Set(['rookie']); }
  const r = careerRank();
  OFFICE.RANK_IDS.forEach(i => { if (r >= i.rank) ids.add(i.id); });
  return ids;
}
const PICK_KEY = 'monsterDesk.pickedId';
let pickedId = store.get(PICK_KEY) || 'rookie';
let pinnedProject = 'random';
const ARCS_PER_RUN = { claim: 6, event: 6 };
const METER_NAME = L({ g: '現金', c: '保戶', t: '勇者' });

// ---------- 9 種辦公桌小物（遺物構築） ----------
const RELIC_ICONS = {
  skull: '<svg viewBox="0 0 32 32"><path d="M8 17 Q8 6 16 6 Q24 6 24 17 Q24 21 21 22 V26 H11 V22 Q8 21 8 17 Z" fill="#e6dac0" stroke="#241c15" stroke-width="2"/><circle cx="13" cy="15" r="2.2" fill="#241c15"/><circle cx="19" cy="15" r="2.2" fill="#241c15"/><path d="M14 23 v3 M18 23 v3" stroke="#241c15" stroke-width="1.6"/></svg>',
  lens: '<svg viewBox="0 0 32 32"><circle cx="13" cy="13" r="8" fill="#dce7eb" stroke="#241c15" stroke-width="2.2"/><path d="M19 19 L27 27" stroke="#241c15" stroke-width="3.5" stroke-linecap="round"/><path d="M9 10 q3 -3 6 -1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  slimePot: '<svg viewBox="0 0 32 32"><path d="M9 18 H23 L21 28 H11 Z" fill="#a86a42" stroke="#241c15" stroke-width="2"/><path d="M16 6 C20 10 23 13 23 16 C23 18 20 19 16 19 C12 19 9 18 9 16 C9 13 12 10 16 6 Z" fill="#5b966a" stroke="#241c15" stroke-width="2"/><circle cx="14" cy="14" r="1.4" fill="#241c15"/><circle cx="18" cy="14" r="1.4" fill="#241c15"/></svg>',
  inkPad: '<svg viewBox="0 0 32 32"><path d="M13 1.5 L30.3 4 L28 18 L11 15.5 Z" fill="#fff" stroke="#241c15" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="21.3" cy="8.7" r="4.3" fill="none" stroke="#1f5fae" stroke-width="1.7"/><path d="M19.3 8.7 L20.8 10.3 L23.5 7.2" fill="none" stroke="#1f5fae" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.5 23 V26.5 C3.5 31.8 25 31.8 25 26.5 V23 Z" fill="#c98b2e" stroke="#241c15" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M2 16.5 V21 C2 26.8 26.5 26.8 26.5 21 V16.5 Z" fill="#f5d35a" stroke="#241c15" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="14.25" cy="16.5" rx="12.25" ry="5" fill="#f5d35a" stroke="#241c15" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M4.5 16.2 C5 13 10 14 11.5 12 C13.5 10 17 11 17.5 12.5 C20 13.5 24 13.5 24 16.5 C24 20 4.5 20.3 4.5 16.2 Z" fill="#1f5fae" stroke="#241c15" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/><path d="M8.5 16 Q12 15.7 13.3 13.5" fill="none" stroke="#9fd0ff" stroke-width="1.5" stroke-linecap="round"/><path d="M17.5 19 H22.5 V23.5 Q21.3 25.5 20.3 23.3 V22.3 Q18.8 23.5 17.5 21.8 Z" fill="#1f5fae" stroke="#241c15" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M18.2 18.5 H21.9 V20 H18.2 Z" fill="#1f5fae"/></svg>',
  crowPerch: '<svg viewBox="0 0 32 32"><path d="M16 25 V29 M10 29.5 H22" fill="none" stroke="#241c15" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 24.5 H28" stroke="#241c15" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M4.3 24.5 H27.7" stroke="#c98b2e" stroke-width="2" stroke-linecap="round"/><path d="M8.5 17 L1.8 21.5 L4 22.5 L3.5 24.5 L11.5 21.5 Z" fill="#2c2838" stroke="#241c15" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M7 17.5 C7 11.5 12 10.5 14 7.5 C15.5 2.8 23.5 2.2 24.8 7.8 C25.2 11 23.8 12.5 23.5 15 C23 20 19 22.3 14.5 22.3 C10 22.3 7 21 7 17.5 Z" fill="#2c2838" stroke="#241c15" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 5.7 L31 7.5 L25 9.3 Z" fill="#f5d35a" stroke="#241c15" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M24.8 9.3 L29.3 10.5 L24.3 11.5 Z" fill="#f5d35a" stroke="#241c15" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/><path d="M8.5 17.5 C9 13.5 13.5 13 17 13 C17.8 17.5 14.5 20.5 9.5 20 Z" fill="#5d5678" stroke="#241c15" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M10.5 17.8 H14.5 M12 15.5 H15.5" stroke="#241c15" stroke-width="1"/><circle cx="20.3" cy="7" r="2.1" fill="#fff"/><circle cx="20.9" cy="7" r="1" fill="#241c15"/><path d="M20.8 13.3 L17.8 11.5 V15.5 Z M20.8 13.3 L24.5 12 V16 Z" fill="#e8112d" stroke="#241c15" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M13.5 22 V25.5 M18 21.5 V25.5" stroke="#241c15" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M13.5 22.5 V25.2 M18 22 V25.2" stroke="#f5d35a" stroke-width="1"/></svg>',
  abacus: '<svg viewBox="0 0 32 32"><rect x="4" y="6" width="24" height="20" fill="#efe4cb" stroke="#241c15" stroke-width="2.2"/><path d="M4 12 H28 M4 20 H28" stroke="#241c15" stroke-width="1.5"/><circle cx="10" cy="12" r="2.6" fill="#9e2a22"/><circle cx="16" cy="12" r="2.6" fill="#9e2a22"/><circle cx="22" cy="20" r="2.6" fill="#b8893a"/><circle cx="12" cy="20" r="2.6" fill="#b8893a"/></svg>',
  piggy: '<svg viewBox="0 0 32 32"><rect x="6" y="11" width="20" height="15" rx="2" fill="#b8893a" stroke="#241c15" stroke-width="2"/><path d="M6 15 H26 M12 8 H20" stroke="#241c15" stroke-width="2.2"/><rect x="14" y="13" width="4" height="5" fill="#f3ecdb" stroke="#241c15" stroke-width="1.5"/></svg>',
  incense: '<svg viewBox="0 0 32 32"><path d="M9.5 17 L7.5 8 M16 17 V6.5 M22.5 17 L24.5 8" fill="none" stroke="#241c15" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M9.5 17 L7.5 8 M16 17 V6.5 M22.5 17 L24.5 8" fill="none" stroke="#c98b2e" stroke-width="1.5"/><circle cx="7.5" cy="8" r="1.9" fill="#e8112d" stroke="#241c15" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/><circle cx="16" cy="6.8" r="1.9" fill="#e8112d" stroke="#241c15" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/><circle cx="24.5" cy="8" r="1.9" fill="#e8112d" stroke="#241c15" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/><path d="M7.3 5 C4.8 3.8 8.8 2.8 7 1 M15.8 4 C13.8 3.2 17.8 2.3 16.3 1 M24.7 5 C22.2 3.8 26.2 2.8 24.5 1" fill="none" stroke="#8d7bb8" stroke-width="1.6" stroke-linecap="round"/><path d="M9.5 26 L8 29.3 M22.5 26 L24 29.3" fill="none" stroke="#241c15" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M5.5 21 H2.5 V16.5 H5.5 M26.5 21 H29.5 V16.5 H26.5" fill="none" stroke="#241c15" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M5.5 21 H2.5 V16.5 H5.5 M26.5 21 H29.5 V16.5 H26.5" fill="none" stroke="#c98b2e" stroke-width="1.2"/><path d="M4.5 18 H27.5 Q28 28 16 28 Q4 28 4.5 18 Z" fill="#c98b2e" stroke="#241c15" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M6.3 20 Q6.5 24.3 11 26 Q8.5 23 8.8 20 Z" fill="#f5d35a"/><path d="M8 16.5 Q16 12.5 24 16.5 Z" fill="#cfc9c0" stroke="#241c15" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 17.5 H28" stroke="#241c15" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M4.3 17.5 H27.7" stroke="#f5d35a" stroke-width="1.4" stroke-linecap="round"/><path d="M18.5 20 A3 3 0 1 0 19.5 24.8 A3.5 3.5 0 0 1 18.5 20 Z" fill="#fff" stroke="#241c15" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  knife: '<svg viewBox="0 0 32 32"><path d="M2 5 H14 L6 25 L27 17 V30.5 H2 Z" fill="#fff" stroke="#241c15" stroke-width="1.7" stroke-linejoin="round"/><path d="M16 25.5 H24 M12 28 H24" stroke="#241c15" stroke-width="1.3"/><g transform="translate(18 13.5) rotate(45) scale(.84)"><path d="M0 20 L-3.2 14.5 L-2.8 11.5 L-5.2 8 L-4.4 4 L-5.8 0 L-4 -4 H4 L5.8 -.5 L4.5 3.5 L5.3 7.5 L3 11 L3.3 14.5 Z" fill="#17131f" stroke="#241c15" stroke-width="1.8" stroke-linejoin="round"/><path d="M0 18 L-2.4 14.2 L-2 11.2 L-4.2 7.8 L-3.5 4 L-4.7 0 L-3.4 -3 L-.6 -1 L.6 4 L-.6 9 Z" fill="#3d3558"/><path d="M-4.2 7.8 L-3.5 4 L.6 4 L-.6 9 L-2 11.2 Z" fill="#6b5f94"/><path d="M-4.5 0 L-3.4 -3 L-.6 -1 L-1.5 1.5 Z" fill="#fff"/><path d="M-3.3 7.2 L-1.2 5 L-1.6 9 Z" fill="#fff"/><path d="M4.5 -.4 L1.8 1.5 L3.5 3.3 Z M4.2 7.3 L1.8 7 L2.4 10.3 Z" fill="#4d4470"/><path d="M-2.7 -4 V-16 Q-2.7 -18.5 0 -18.5 Q2.7 -18.5 2.7 -16 V-4 Z" fill="#e8112d" stroke="#241c15" stroke-width="1.8"/><path d="M-2.7 -13.5 L2.7 -11.5 M-2.7 -9.8 L2.7 -7.8" stroke="#241c15" stroke-width="1.5"/><path d="M-4.3 -4.3 H4.3" stroke="#241c15" stroke-width="4.2" stroke-linecap="round"/><path d="M-4.3 -4.3 H4.3" stroke="#f5d35a" stroke-width="1.7" stroke-linecap="round"/></g></svg>',
  ledger: '<svg viewBox="0 0 32 32"><path d="M4 7 Q10 5 16 8 V26 Q10 23 4 25 Z" fill="#efe4cb" stroke="#241c15" stroke-width="2"/><path d="M28 7 Q22 5 16 8 V26 Q22 23 28 25 Z" fill="#e2d4b7" stroke="#241c15" stroke-width="2"/><circle cx="11" cy="15" r="3" fill="none" stroke="#9e2a22" stroke-width="1.8"/><circle cx="21" cy="15" r="3" fill="none" stroke="#9e2a22" stroke-width="1.8"/><path d="M14 15 h4 M7 21 h6 M19 21 h6" stroke="#241c15" stroke-width="1.5"/></svg>',
  goldStamp: '<svg viewBox="0 0 32 32"><path d="M12 5 Q12 2 16 2 Q20 2 20 5 L18 14 H14 Z" fill="#d4a24c" stroke="#241c15" stroke-width="1.8"/><rect x="5" y="15" width="22" height="6" rx="1" fill="#f5d35a" stroke="#241c15" stroke-width="2"/><rect x="7" y="21" width="18" height="4" fill="#9e2a22" stroke="#241c15" stroke-width="1.6"/></svg>',
  memeBoard: '<svg viewBox="0 0 32 32"><rect x="4" y="5" width="24" height="22" fill="#c9a66b" stroke="#241c15" stroke-width="2"/><rect x="7" y="8" width="9" height="10" fill="#fbf5e8" stroke="#241c15" stroke-width="1.4"/><rect x="17" y="10" width="8" height="9" fill="#ffe27a" stroke="#241c15" stroke-width="1.4"/><circle cx="11" cy="8" r="1.5" fill="#9e2a22"/><circle cx="21" cy="10" r="1.5" fill="#9e2a22"/></svg>',
  vipBell: '<svg viewBox="0 0 32 32"><path d="M7 21 Q7 9 16 9 Q25 9 25 21 Z" fill="#f5d35a" stroke="#241c15" stroke-width="2"/><circle cx="16" cy="6.5" r="2" fill="#9e2a22" stroke="#241c15" stroke-width="1.4"/><rect x="5" y="21" width="22" height="4" rx="1" fill="#b8893a" stroke="#241c15" stroke-width="1.8"/></svg>',
  slimeCrown: '<svg viewBox="0 0 32 32"><path d="M6 22 L8 10 L13 16 L16 8 L19 16 L24 10 L26 22 Z" fill="#f5d35a" stroke="#241c15" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="18" r="2.2" fill="#5b966a" stroke="#241c15" stroke-width="1.2"/><rect x="6" y="22" width="20" height="4" fill="#b8893a" stroke="#241c15" stroke-width="1.8"/></svg>'
};

const RELICS = L([
  { id: 'skull', name: '骷髏紙鎮', desc: '每週前兩次有保戶要走，都會少走一位。' },
  { id: 'lens', name: '稽查放大鏡', desc: '騙子的申請書會有記號。抓到時罰金更多，勇者也退後一點。' },
  { id: 'slimePot', name: '招財史萊姆盆栽', desc: '保戶滿 8 位，每天打烊多收一點保費。' },
  { id: 'inkPad', name: '雙層法務印泥', desc: '藍章每週多蓋兩次，每蓋一次還能收一點錢。' },
  { id: 'crowPerch', name: '公關烏鴉架', desc: '每到週末，勇者少前進一點。領的時候勇者滿 5，會馬上退後一點。' },
  { id: 'abacus', name: '哥布林算盤', desc: '每週前兩次花大錢，都會便宜一點。' },
  { id: 'piggy', name: '寶箱怪存錢筒', desc: '保戶每增加兩次，就多一點現金。' },
  { id: 'incense', name: '安眠薰香爐', desc: '勇者要再多 2 點，才會來突襲。' },
  { id: 'knife', name: '黑曜石裁紙刀', desc: '每週五開門，多一點現金。領到時也先給一點。' },
  { id: 'ledger', name: '會計骷髏的帳本', desc: '每週五的修城費便宜一點。' },
  { id: 'goldStamp', name: '純金鑲鑽大印章', desc: '每蓋一次藍章，勇者就退後一點。' },
  { id: 'memeBoard', name: '魔界八卦佈告欄', desc: '每辦完三件「魔界大小事」，就多一位保戶。' },
  { id: 'vipBell', name: '黃金搖鈴', desc: '辦成 VIP 的案子或抓到騙子，多拿一點現金。領到時也先給一點。' },
  { id: 'slimeCrown', name: '史萊姆王冠', desc: '每週五開門，保戶滿 6 位就多拿一點現金。領到時馬上多一位保戶。' }
]);

// 2026-12-11 小物三派系：同派湊齊 2 件、3 件各啟動一個套裝效果
const RELIC_SCHOOL = { lens: 'audit', vipBell: 'audit', ledger: 'audit', knife: 'audit', inkPad: 'law', goldStamp: 'law', abacus: 'law', crowPerch: 'law', incense: 'law', slimePot: 'care', piggy: 'care', slimeCrown: 'care', skull: 'care', memeBoard: 'care' };
const SCHOOLS = L({
  audit: { name: '稽查派', b2: '每週多一個騙子可以抓', b3: '抓到騙子錢更多，勇者退後一點' },
  law: { name: '法務派', b2: '藍章每週多蓋一次', b3: '每蓋一次藍章，勇者退後一點' },
  care: { name: '經營派', b2: '保戶滿 6 位，每天打烊多一點現金', b3: '保戶增加時，再多一位' }
});
function schoolN(sc) { return state && state.relics ? state.relics.filter(id => RELIC_SCHOOL[id] === sc).length : 0; }
function schoolMod(k) {
  if (!state || !state.relics) return 0;
  if (k === 'extraFraud') return schoolN('audit') >= 2 ? 1 : 0;
  if (k === 'fraudCash') return schoolN('audit') >= 3 ? 1 : 0;
  if (k === 'clauseBonus') return schoolN('law') >= 2 ? 1 : 0;
  if (k === 'clientExtra') return schoolN('care') >= 3 ? 1 : 0;
  return 0;
}
// 2026-12-14：玩家看到的變動一律只有方向，沒有幅度。「現金 +3G」顯示成「現金 ↑」（各語言通用）
const dirOnly = html => String(html == null ? '' : html).replace(/([+＋−]|(?<=[\s:：（(「])-)\s?\d[\d,.]*(\s?G\b)?/g, (_, s) => (s === '+' || s === '＋' ? '↑' : '↓'));
const METER_ICON = { g: 'i-gold', c: 'i-monster', t: 'i-hero' };
// 2026-12-13：選項上一律不顯示數字（現金也一樣），只給一個方向箭頭；實際變多少，蓋章後才在結果欄公布

const NOT_CLIENT = new Set(['hero', 'guild', 'union', 'mayor', 'tour', 'heroMom', 'isekai', 'bard', 'merchant', 'king', 'mom', 'imp', 'accountant', 'intern', 'chef', 'reporter', 'rookie']);
const CLIENT_POOL = Object.keys(WHO).filter(k => !NOT_CLIENT.has(k) && k !== 'mimicUnion');

// ---------- 每週一的《魔界日報》新聞 ----------
const WEEK_NEWS = L([
  { id: 'festival', kicker: '社會', head: '新手村舉辦勇者祭　冒險者傾巢而出', lede: '新手村今年的勇者祭比往年熱鬧，報名的冒險者排到了村口。', body: '突襲門檻降到勇者 3。', mod: { raidOffset: 1 }, pics: ['hero:happy', 'guild:smug'], bg: 'village', cap: '新手村廣場擠滿報名的冒險者。' },
  { id: 'boom', kicker: '財經', head: '魔界景氣回溫　魔物紛紛加買保險', lede: '魔界景氣回溫，魔物們手頭寬裕，紛紛替巢穴加保。', body: '每天保費 +1。', mod: { incomeBonus: 1 }, pics: ['mimic:happy', 'slime:proud'], bg: 'office', cap: '理賠窗口前排隊投保的魔物。' },
  { id: 'gold', kicker: '財經', head: '金價大漲　理賠成本跟著漲', lede: '金價一週內漲了兩成，修繕和理賠的花費都跟著漲。', body: '花現金的選項會花得更多。', mod: { payExtra: 1 }, pics: ['dragon:smug'], props: ['coins'], bg: 'dungeon', cap: '惡龍巴洛斯清點金山。' },
  { id: 'recruit', kicker: '冒險', head: '冒險者公會擴大招生　新血湧入', lede: '冒險者公會降低入會門檻，一週內多了上百名新人。', body: '週一勇者 +2。', mod: { mondayT: 2 }, pics: ['guild:proud', 'hero:shock', 'union:nervous'], bg: 'village', cap: '公會招生攤位前大排長龍。' },
  { id: 'audit', kicker: '社會', head: '魔物消費者保護會成立　駁回要小心', lede: '新成立的保護會表示，將逐件檢查保險公司的駁回紀錄。', body: '讓保戶減少的選項會流失更多。', mod: { denyExtra: 1 }, pics: ['mimicUnion:angry', 'imp:smug'], bg: 'castle', cap: '寶箱怪工會出席成立大會。' },
  { id: 'clean', kicker: '地方', head: '地城大掃除週　勇者找不到入口', lede: '地城管理處封閉所有入口大掃除，勇者們在外面繞了一整週。', body: '沒有突襲，但每天營運成本 +1。', mod: { noRaids: true, upkeepExtra: 1 }, pics: ['slime:nervous', 'mimic:sad'], props: ['mop'], bg: 'dungeon', cap: '史萊姆一家負責拖地。' },
  { id: 'mood', kicker: '城內', head: '魔王親自巡視窗口　本週指令加碼', lede: '魔王本週將親自巡視各窗口，達成指令的人另有重賞。', body: '達成本週指令，週五多拿一點現金。', mod: { directiveBonus: 2 }, pics: ['king:stern'], bg: 'castle', cap: '魔王在王座廳接見本報記者。' },
  { id: 'cold', kicker: '天氣', head: '寒流來襲　勇者窩在被窩裡', lede: '寒流籠罩新手村，勇者們整週不肯出門，魔物們的生意也跟著變冷。', body: '週一勇者 −2，但每天保費 −1。', mod: { mondayT: -2, incomeBonus: -1 }, pics: ['hero:sad'], props: ['blanket'], bg: 'village', snow: true, cap: '勇者阿爾文裹著棉被不出門。' },
  { id: 'lawWeek', kicker: '法務', head: '魔界法規宣導週　條款效力倍增', lede: '魔王城法務部舉辦巡迴講座，魔物們開始認真翻閱保單小字。', body: '本週法務藍章免費額度 +2。', mod: { clauseBonus: 2 }, pics: ['imp:proud', 'accountant:smug'], props: ['papers'], bg: 'office', cap: '法務部在窗口張貼免責條款大字報。' },
  { id: 'sale', kicker: '商業', head: '新手村武器大拍賣　勇者荷包大失血', lede: '鐵匠鋪推出買劍送盾活動，冒險者排隊搶購，沒空進地城。', body: '週一勇者 −1，但本週花現金的選項會花得更多。', mod: { mondayT: -1, payExtra: 1 }, pics: ['merchant:smug', 'hero:happy'], props: ['coins'], bg: 'village', cap: '新手村武器店外大排長龍。' },
  { id: 'subsidy', kicker: '城內', head: '總務處發放理賠補助　鼓勵留住保戶', lede: '總務處認為近期退保率偏高，撥出一筆週轉金補貼各窗口。', body: '每天營運成本 −1，但週一勇者 +1。', mod: { upkeepExtra: -1, mondayT: 1 }, pics: ['king:smug', 'intern:happy'], props: ['coins'], bg: 'castle', cap: '總務處推著金幣車巡視窗口。' },
  { id: 'holiday', kicker: '生活', head: '魔界三連休　保戶心情大好', lede: '難得的魔界連假，魔物們忙著烤肉野餐，暫時不太計較小細節。', body: '每天保費 +1，而且突襲變少。', mod: { incomeBonus: 1, raidOffset: -1 }, pics: ['slime:happy', 'mimic:happy'], props: ['ribbon'], bg: 'dungeon', cap: '史萊姆與寶箱怪在地城廣場野餐。' }
]);

// 節慶頭條只在節慶期間的第 1 週出現；合訂本與續玩存檔要查得到
const ALL_NEWS = [...WEEK_NEWS, ...OFFICE.HOLIDAYS.map(h => h.news)];

// ---------- 週五軍費 ----------
// ---------- 續約（2026-12-19，內容在 terms.js） ----------
// 過關一次多做一任，續約時從兩份約裡挑一份（一個壞處配一個好處），合約上最多 KEEP_MAX 條
// office.term：{ n 下一局是第幾任, best 最高第幾任, ban 失效的條款, log 第 2 任起每次簽的約, offer 還沒簽的兩份 }
// 第一局（結訓局）與今日特勤不算
const TERMS = L(window.DESK_TERMS || { KEEP_MAX: 4, RULES: [], LOOPS: {} });
const CLAUSE_WEEK = 1;  // 藍章一週能蓋幾次（小物、新聞、委託會再加）
function termLog() {
  const o = loadOffice(), t = o.term = o.term || { n: 1, best: 1, ban: null };
  if (!t.log) t.log = Array.from({ length: Math.max(0, (t.best || 1) - 1) }, (_, i) => TERMS.RULES[i % TERMS.RULES.length].id);  // 舊存檔：照原本每任固定的順序補
  return t;
}
const ruleOf = id => TERMS.RULES.find(x => x.id === id);
const dealAt = (n, log = termLog().log) => log.slice(0, Math.max(0, n - 1)).slice(-TERMS.KEEP_MAX);  // 第 n 任合約上的條文
const hasRule = id => !!state && !state.daily && (state.deal || []).includes(id);
const ruleBad = (x, ban) => T(x.bad, CLAUSES[ban] ? CLAUSES[ban].name : '');
// 還沒簽的兩份約：抽好就記住，關掉重開不會換
const needPick = () => { const t = termLog(); return t.n >= 2 && t.log.length < t.n - 1; };
function dealOffer() {
  const t = termLog();
  if (!t.offer || t.offer.length !== 2) {
    const stay = dealAt(t.n).slice(-(TERMS.KEEP_MAX - 1));
    t.offer = makeRng(String(Date.now())).shuffle(TERMS.RULES.map(x => x.id).filter(id => !stay.includes(id))).slice(0, 2);
    saveOffice();
  }
  return t.offer;
}
// 約裡可以直接加進 mod() 的效果；其他的用 hasRule 判斷
// 2026-12-22：挑剔與漲價整局都算的話過關率掉三成，所以壞處只在第二週
const DEAL_MOD = { read: { clauseBonus: 1 }, picky: { incomeBonus: 1 }, pricey: { mondayT: -2 } };
const DEAL_MOD2 = { picky: { denyExtra: 1 }, pricey: { payExtra: 1 } };
const dealMod = k => (state.daily ? 0 : (state.deal || []).reduce((n, id) => n + ((DEAL_MOD[id] || {})[k] || 0) + (state.week === 2 && (DEAL_MOD2[id] || {})[k] || 0), 0));
const finalDay = () => (hasRule('early') ? 3 : 4);
const isFinalDay = () => !state.daily && !state.endless && state.week === WEEKS && state.day === finalDay();
function termWon() {
  if (state.daily || state.endless || state.rookieRun || state.termDone) return;
  state.termDone = true;
  const t = termLog(), used = Object.entries(state.clauseKeys || {}).sort((a, b) => b[1] - a[1]);
  t.n = state.term + 1;
  t.best = Math.max(t.best || 1, t.n);
  t.ban = used.length ? used[0][0] : state.starterClause;
  saveOffice();
}
// 藍章能不能蓋：學過、還有次數、沒有失效
function clauseState(card) {
  if (!card.clause || (state.isFirstRun && state.week === 1 && state.day < 2)) return '';
  const k = card.clause.key;
  if (k === state.ban) return 'ban';
  if (!state.learned.has(k)) return '';
  return state.clauseLeft > 0 ? 'ok' : 'out';
}
function weekQuota(w = state ? state.week : 1) {
  return Math.max(1, baseQuota(w) - (hasRelic('ledger') ? 1 : 0));  // 會計骷髏的帳本：做帳少交 1G
}
function baseQuota(w) {
  if (state && state.dailyMod) return state.dailyMod.quota;
  // 2026-12-04：簡單「挑傷害小的那邊」策略就能 SSS 通關、現金從沒低於 2 → 軍費調高
  if (w <= 1) return state && state.rookieRun ? 10 : 13 + (hasRule('tax') ? 3 : 0);  // 第一局先讓玩家過得了第一個週五
  return 14;
}
// ---------- 決戰週的城門（2026-12-19）----------
// 第 2 週週五是決戰、不收軍費；現金改拿來加固城門。決戰第二關後城門要 ≥ 勇者，不夠的每差 1 走 GATE_LOSS 位保戶（2026-12-24：2 → 4，不顧城門要真的會輸）
const GATE_START = 1;
const GATE_LOSS = 4;
const SHIELD_C = 7;  // 決戰選號召魔物時，保戶要有這麼多才守得住
const CALM_T = 2;    // 決戰最後勇者剩這麼少就是和平收場，選哪邊都一樣
const PAYOUT_G = 8;  // 決戰選全額理賠時，現金要有這麼多才賠得起
const gateOn = () => !!state && !state.daily && !state.endless && state.week === WEEKS;
const gateCost = () => 3 + (state.gate - GATE_START);
function canReinforce() {
  if (!gateOn() || state.over || state.sliding || state.m.g <= gateCost()) return false;
  const f = state.queue[0];
  return !(f && f.kind === 'finale' && (!state.waitingNext || f.n > 2));  // 決戰的選項已經攤開就不能再買
}
function reinforceGate() {
  if (!canReinforce()) return;
  const cost = gateCost();
  state.gate += 1;
  changeMeters({ g: -cost });
  SFX.stamp('ok');
  const el = $('gateBar');
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  if (!state.waitingNext) saveActiveRun('card');
}
function renderGate() {
  const on = gateOn() && (state.waitingNext || !(state.queue[0] && state.queue[0].kind === 'finale' && state.queue[0].n > 2));  // 判定那一刻要看得到對比
  $('gateBar').classList.toggle('hidden', !on);
  if (!on) return;
  $('gateLv').textContent = state.gate;
  $('gateFoe').textContent = state.m.t;
  $('gateBar').classList.toggle('weak', state.gate < state.m.t);
  $('gateBtn').textContent = T('加固 −{0}G', gateCost());
  $('gateBtn').disabled = !canReinforce();
}
// 決戰第二關之後比一次：擋得住就沒事，擋不住保戶要衝出去補破洞
function judgeGate() {
  const gap = state.m.t - state.gate;
  duckMusic(1400);
  if (gap <= 0) { SFX.goal(); return `<span class="learn">${T('【城門守住了】勇者撞了三次，門沒開。')}</span>`; }
  changeMeters({ c: -GATE_LOSS * gap });
  SFX.crash();
  if (state.m.c <= 0) state.gateFail = true;
  return `<span class="cont">${T('▲ 城門被撞破！保戶衝出去堵洞：保戶 −{0}', GATE_LOSS * gap)}</span>`;
}

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
const DAILY_MODS = L([
  { id: 'audit_hell', name: '詐保大掃蕩', quota: 12, desc: '每天必出詐保騙子，誤判會掉更多保戶！', fx: { fraudEveryDay: true, misjudgeC: -2 } },
  { id: 'siege_blitz', name: '圍城急診室', quota: 11, desc: '每天都有「雙案擠窗口」且每晚勇者 +1！', fx: { rushEveryDay: true, nightT: 1 } },
  { id: 'penny_pinch', name: '鐵公雞查帳', quota: 12, desc: '開局現金僅 3G、營運費 2G/天，附贈 2 條法務條款！', fx: { startG: 3, upkeep: 2, freeClauses: 2 } },
  { id: 'inflation', name: '魔界通膨週', quota: 13, desc: '所有理賠花得更多，抓詐保罰金加碼 +3G！', fx: { payExtra: 1, fraudCash: 3 } },
  { id: 'hero_surge', name: '勇者狂潮', quota: 12, desc: '開局勇者 6（突襲爆表），但每日保費 +1G！', fx: { startT: 6, incomeBonus: 1 } },
  { id: 'vip_chaos', name: '大戶修羅場', quota: 14, desc: '每天 1 件 VIP 大單（+2G），但拒保流失更多、每晚勇者 +1！', fx: { vipEveryDay: true, denyExtra: 1, nightT: 1 } }
]);
[IDENTITIES, RELICS, DAILY_MODS, WEEK_NEWS, Object.values(SCHOOLS)].forEach(list => list.forEach(x => ['desc', 'up', 'down', 'body', 'b2', 'b3'].forEach(k => { if (x[k]) x[k] = dirOnly(x[k]); })));
// 2026-12-11：每天抽兩條特規疊在一起（6 條 → 15 種組合），同一天大家抽到的一樣
const DAILY_PAIRS = DAILY_MODS.flatMap((a, i) => DAILY_MODS.slice(i + 1).map(b => [a, b]));
function mergeMods(a, b) {
  const fa = a.fx, fb = b.fx, fx = {};
  ['fraudEveryDay', 'rushEveryDay', 'vipEveryDay'].forEach(k => { if (fa[k] || fb[k]) fx[k] = true; });
  ['payExtra', 'denyExtra', 'incomeBonus'].forEach(k => { const v = (fa[k] || 0) + (fb[k] || 0); if (v) fx[k] = v; });
  const nt = Math.max(fa.nightT || 0, fb.nightT || 0); if (nt) fx.nightT = 1;  // 兩條都加勇者時只算一次，不然撐不過週三
  if (fa.misjudgeC || fb.misjudgeC) fx.misjudgeC = Math.min(fa.misjudgeC || 0, fb.misjudgeC || 0);
  ['fraudCash', 'upkeep', 'freeClauses', 'startT'].forEach(k => { if (fa[k] != null || fb[k] != null) fx[k] = Math.max(fa[k] ?? -99, fb[k] ?? -99); });
  if (fa.startG != null || fb.startG != null) fx.startG = Math.min(fa.startG ?? 99, fb.startG ?? 99);
  return { id: `${a.id}+${b.id}`, name: `${a.name}＋${b.name}`, desc: `${a.desc} ${b.desc}`, quota: Math.round((a.quota + b.quota) / 2), fx };
}
function getTodayMod(key = todayKey()) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  const [a, b] = DAILY_PAIRS[h % DAILY_PAIRS.length];
  return mergeMods(a, b);
}
// 今日特勤紀錄：每天只算第一次（開始就算數，中途放棄記失敗），之後可以練習但不記成績
const DAILY_LOG_KEY = 'monsterDesk.dailyLog';
const DAILY_BONUS = 30, DAILY_STREAK_STEP = 10, DAILY_STREAK_CAP = 5;
function loadDailyLog() {
  try { return JSON.parse(localStorage.getItem(DAILY_LOG_KEY) || '{}') || {}; } catch (_) { return {}; }
}
function saveDailyLog(log) { try { localStorage.setItem(DAILY_LOG_KEY, JSON.stringify(log)); } catch (_) {} }
function dayKeyOffset(n) {
  const d = new Date(); d.setDate(d.getDate() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function dailyResult(key, log = loadDailyLog()) {
  const r = log[key];
  if (!r) {
    const old = store.get(DAILY_KEY_PREFIX + key);  // 舊版只存最佳結餘
    return old !== null && old !== undefined ? { r: 'win', s: Number(old) } : null;
  }
  if (r.r === 'play') {  // 開了但沒打完：還有存檔就是進行中，否則算放棄
    const run = loadActiveRun();
    return run && run.daily && run.dailyKey === key ? r : { r: 'fail' };
  }
  return r;
}
function dailyStreak() {
  const log = loadDailyLog();
  let n = 0;
  for (let i = 0; i < 400; i++) {
    const r = dailyResult(dayKeyOffset(i), log);
    if (r && r.r === 'win') n += 1;
    else if (i === 0 && (!r || r.r === 'play')) continue;  // 今天還沒打完不算斷
    else break;
  }
  return n;
}
function dailyCalHtml() {
  const log = loadDailyLog();
  const names = T('日,一,二,三,四,五,六').split(',');
  const cells = [];
  let any = false;
  for (let i = 6; i >= 0; i--) {
    const r = dailyResult(dayKeyOffset(i), log);
    if (r) any = true;
    const d = new Date(); d.setDate(d.getDate() - i);
    const mark = !r ? '' : (r.r === 'win' ? '✓' : (r.r === 'fail' ? '✗' : '…'));
    cells.push(`<i class="dc ${r ? r.r : 'none'}${i === 0 ? ' today' : ''}"><small>${names[d.getDay()]}</small>${mark}</i>`);
  }
  if (!any) return '';  // 還沒出勤過就不顯示空格子
  const st = dailyStreak();
  return `<span class="dcal-row"><span class="dcal">${cells.join('')}</span>${st > 1 ? `<b class="dstreak">${T('連勤 {0} 天', st)}</b>` : ''}</span>`;
}
// ---------- 關鍵故事線：重點專案便利貼 ----------
const PROJECTS = L({
  dragon: { name: '惡龍盟約', flag: 'dragonAlly', total: 3, hint: '與惡龍巴洛斯談妥八折盟約（影響結局）' },
  hero: { name: '勇者保單', flag: 'heroClient', total: 2, hint: '說服勇者阿爾文成為保戶（影響結局）' },
  ghost: { name: '幽靈臥底', flag: 'ghostSpy', total: 2, hint: '安排幽靈小姐入住勇者老家（影響結局）' },
  isekai: { name: '轉生招募', flag: 'isekaiHired', total: 2, hint: '錄用轉生勇者當業務員（影響結局）' },
  heroMom: { name: '勇者媽保單', flag: 'momClient', total: 2, hint: '替勇者母親承保（影響結局）' },
  retire: { name: '魔王退休', flag: 'kingRetire', total: 1, hint: '替魔王規劃退休麵包店（影響結局）' },
  slimeIpo: { name: '史萊姆上市', flag: 'slimeIpo', total: 1, hint: '推動史萊姆保險掛牌上市（影響結局）' }
});

// ---------- 本局委託（每局隨機三個；即時型達標立刻領獎） ----------
const GOALS = L([
  { id: 'rich', text: '決戰那天，現金至少 7', check: s => s.m.g >= 7 },
  { id: 'clients', text: '決戰那天，保戶至少 8 位', check: s => s.m.c >= 8 },
  { id: 'calm', text: '決戰那天，勇者出動量不超過 3', check: s => s.m.t <= 3 },
  { id: 'clauses', instant: true, text: '蓋 1 次藍章', check: s => s.clauseUsedTotal >= 1 },
  { id: 'frauds', instant: true, text: '識破至少 2 件無保單理賠', check: s => s.fraudsCaught >= 2 },
  { id: 'orders', instant: true, text: '達成魔王指令', check: s => s.directivesDone >= 1 },
  { id: 'quiet', text: '整局的突襲理賠不超過 4 件', check: s => s.raidsSeen <= 4 },
  { id: 'dragon', instant: true, text: '讓惡龍成為魔王城的盟友', need: 'dragon', check: s => !!s.flags.dragonAlly },
  { id: 'heroMom', instant: true, text: '幫勇者的媽媽投保', need: 'heroMom', check: s => !!s.flags.momClient },
  { id: 'isekai', instant: true, text: '錄用轉生勇者', need: 'isekai', check: s => !!s.flags.isekaiHired },
  { id: 'ghost', instant: true, text: '讓幽靈小姐住進勇者的老家', need: 'ghost', check: s => !!s.flags.ghostSpy },
  { id: 'retire', instant: true, text: '幫魔王規劃退休金', need: 'retire', check: s => !!s.flags.kingRetire }
]);

// ---------- 狀態 ----------
let state = null;
const mod = k => ((state.news && state.news.mod[k]) || 0) + schoolMod(k) + dealMod(k);
const hasRelic = id => state && state.relics.includes(id);

function income() {
  const base = Math.floor(state.m.c / 2);
  const relicBonus = (hasRelic('slimePot') && state.m.c >= 8) ? 1 : 0;
  const dailyBonus = (state && state.dailyMod && state.dailyMod.fx.incomeBonus) || 0;
  const careBonus = (schoolN('care') >= 2 && state.m.c >= 6) ? 1 : 0;
  return Math.max(0, base + mod('incomeBonus') + relicBonus + dailyBonus + careBonus);
}
function upkeep() {
  if (state && state.dailyMod && state.dailyMod.fx.upkeep != null) return state.dailyMod.fx.upkeep;
  return Math.max(0, (state.week >= 2 ? 2 : 1) + mod('upkeepExtra'));
}
// 勇者到幾點開始突襲（新聞、小物都會改門檻）
function raidFrom() { return Math.max(0, 4 - mod('raidOffset') + (hasRelic('incense') ? 2 : 0)); }
function raidCount() {
  if (mod('noRaids')) return 0;
  const shift = hasRelic('incense') ? -2 : 0;
  const t = state.m.t + mod('raidOffset') + shift;
  return t >= 6 ? 2 : t >= 4 ? 1 : 0;
}

const STARTERS = {
  claim: ['mimic', 'slime', 'boss', 'dragon', 'tavern', 'vampire', 'treant', 'ghost', 'trapper', 'mirror', 'fireslime', 'gargoyle', 'goblin', 'box'],
  event: ['intern', 'reporter', 'canteen', 'tour', 'slimeIpo', 'heroTax', 'chefStrike', 'bardRoast', 'merchantFake', 'tourBoss', 'impAudit', 'kingSleep']
};
const SEEN_KEY = 'monsterDesk.seenCounts';
function loadSeen() {
  try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; } catch (_) { return {}; }
}
function saveSeen(map) {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(map)); } catch (_) {}
}
function bumpSeen(prefix, keys) {
  const map = loadSeen();
  keys.forEach(k => { const id = `${prefix}:${k}`; map[id] = (map[id] || 0) + 1; });
  saveSeen(map);
}
// 真的走到窗口前才算看過（抽到但沒排進來的不算）；故事線只記第一張
function markSeen(item) {
  const key = item.kind === 'arc' ? (state.arcs[item.arc.id].node === 'start' ? item.arc.id : null)
    : item.kind === 'raid' ? RAIDS.indexOf(item.card)
    : item.kind === 'fraud' ? FRAUDS.indexOf(item.card)
    : item.kind === 'rush' || item.kind === 'rare' ? item.card.id : null;
  if (key !== null) bumpSeen(item.kind, [key]);
}
function sortLeastSeen(list, keyFn, prefix, rng) {
  const map = loadSeen();
  return rng.shuffle(list).sort((a, b) => (map[`${prefix}:${keyFn(a)}`] || 0) - (map[`${prefix}:${keyFn(b)}`] || 0));
}

// 跨局全局防重複洗牌：永遠優先抽累計出現次數最少（從沒看過優先）的故事線
// 故事線最長要走幾步（今日特勤只有 5 天，只抽 3 步內走得完的）
function arcDepth(a, n = 'start', seen = new Set()) {
  const nd = a.nodes && a.nodes[n];
  if (!nd || seen.has(n)) return 0;
  const s2 = new Set(seen); s2.add(n);
  let m = 0;
  ['left', 'right', 'clause'].forEach(k => { const o = nd[k]; if (o && o.next) m = Math.max(m, arcDepth(a, o.next, s2)); });
  return 1 + m;
}
function pickRunArcs(rng, maxDepth = 0) {
  const take = (pool, must, n) => {
    const list = ARCS.filter(a => a.pool === pool && arcOpen(a) && (!maxDepth || arcDepth(a) <= maxDepth));
    const mustSorted = sortLeastSeen(list.filter(a => must.includes(a.id)), a => a.id, 'arc', rng);
    const first = mustSorted[0];
    if (!first) return sortLeastSeen(list, a => a.id, 'arc', rng).slice(0, n);
    const others = sortLeastSeen(list.filter(a => a !== first), a => a.id, 'arc', rng);
    return [first, ...others.slice(0, n - 1)];
  };
  const picked = [...take('claim', STARTERS.claim, ARCS_PER_RUN.claim), ...take('event', STARTERS.event, ARCS_PER_RUN.event)];
  return picked;
}

// ---------- 魔物之間的牽連（2026-12-19，內容在 links.js） ----------
// 你對 A 的決定隔天讓 B 找上門；bonds 記每隻魔物的交情（正＝記你一份情，負＝記你一筆帳），決戰第一關會算
const LINKS = L(window.DESK_LINKS || []);
const FRIENDS_NEED = 3;
function bond(who, d) {
  if (CLIENT_POOL.includes(who)) state.bonds[who] = Math.max(-2, Math.min(2, (state.bonds[who] || 0) + d));
}
const friends = () => Object.keys(state.bonds).filter(k => state.bonds[k] > 0 && WHO[k]);
// ---------- 你和魔物的交情（2026-12-19，內容在 friends.js） ----------
// 交情可以花：點名冊上有愛心的魔物，請牠幫一次忙。一天一次，用掉一份交情（決戰時就少一位來幫忙）
const HELP = L((window.DESK_FRIENDS || {}).HELP || {});
const CHATS = L((window.DESK_FRIENDS || {}).CHATS || []);
const POKE = L((window.DESK_FRIENDS || {}).POKE || {});
const SKIP_OK = ['arc', 'raid', 'fraud', 'rare', 'link'];
function canHelp(k) {
  const h = HELP[k], it = state && state.queue[0];
  if (!h || !it || state.over || state.waitingNext || state.sliding || !(state.bonds[k] > 0) || state.helpDay === dayIndex()) return false;
  if (it.kind === 'finale' && !(it.n < 3)) return false;
  return !h.skip || SKIP_OK.includes(it.kind);
}
function useHelp(k) {
  if (!canHelp(k)) return;
  const h = HELP[k];
  closePal();
  state.bonds[k] -= 1;
  state.helpDay = dayIndex();
  if (h.skip) { state.helper = k; choose('intern'); return; }
  showToast(WHO[k].name, h.label, h.after);
  SFX.goal();
  changeMeters(h.fx);
  renderTop();
  renderClients();
  checkInstantGoals();
  saveActiveRun('card');
}
function openPal(k) {
  const b = state.bonds[k] || 0, h = HELP[k], box = $('palBox');
  const say = b > 0 ? T('「上次多虧你。有事叫我一聲。」') : b < 0 ? T('「上次的事，我還記得。」') : T('「保費我都有準時繳喔。」');
  let act = '';
  if (b > 0 && h) act = state.helpDay === dayIndex()
    ? `<small>${T('今天已經請過忙了')}</small>`
    : `<button type="button" class="btn primary" data-help="${k}"${canHelp(k) ? '' : ' disabled'}><b>${h.label}</b>${h.skip ? '' : `<span class="fx">${fxText(h.fx)}</span>`}</button>`;
  box.innerHTML = `<i>${portrait(k, b > 0 ? 'happy' : b < 0 ? 'angry' : null, 'stamp_lite')}</i><div><b>${WHO[k].name}</b><p>${say}</p>${act}</div>`;
  box.dataset.who = k;
  box.classList.remove('hidden');
}
function closePal() { const b = $('palBox'); if (b) b.classList.add('hidden'); }
// 下班後聊天：先問你一件事，隔幾天換另一位提起你的回答。回答跨局記在 office.me：{ a 選哪邊, e 有沒有人提過, n 聊完幾輪 }
function meLog() { const o = loadOffice(); o.me = o.me || {}; return o.me; }
function nextChat() {
  const me = meLog();
  const open = CHATS.find(c => me[c.id] && me[c.id].a && !me[c.id].e);
  if (open) return { kind: 'chat', id: open.id, echo: me[open.id].a };
  const low = Math.min(...CHATS.map(c => (me[c.id] || {}).n || 0));
  const list = CHATS.filter(c => ((me[c.id] || {}).n || 0) === low);
  return list.length ? { kind: 'chat', id: state.rng.pick(list).id, echo: '' } : null;
}
function chatCard(item) {
  const c = CHATS.find(x => x.id === item.id);
  const n = item.echo ? { ...c.echo[item.echo], who: c.echo.who, by: c.who } : c;
  return { ...n, whoKey: n.who, noVerify: true };
}
function chatDone(item, side) {
  const me = meLog(), was = me[item.id] || { n: 0 };
  me[item.id] = item.echo ? { ...was, e: 1, n: (was.n || 0) + 1 } : { a: side === 'left' ? 'L' : 'R', e: 0, n: was.n || 0 };
  saveOffice();
}
function ofMe() {
  const me = meLog();
  const rows = CHATS.filter(c => me[c.id] && me[c.id].a).map(c => `<li>${portrait(c.who, 'happy', 'stamp_lite')}<span>${(me[c.id].a === 'L' ? c.left : c.right).tag}</span></li>`).join('');
  return rows ? `${orSec(T('大家眼中的你'))}<ul class="or-me">${rows}</ul>` : '';
}
// 布置：每件都有一位喜歡它的魔物，上班第一天就帶著交情來
const decorFans = () => [...new Set(Object.keys(OFFICE.DECOR_CATS).map(c => (OFFICE.DECOR.find(d => d.id === decorOn(c)) || {}).fan).filter(k => CLIENT_POOL.includes(k)))];
function welcomeFans() {
  if (state.daily || state.rookieRun) return;
  const fans = decorFans();
  fans.forEach((k, i) => {
    if (!state.clients.includes(k)) { const at = state.clients.findIndex(x => !fans.includes(x)); if (at >= 0) state.clients[at] = k; }
    bond(k, 1);
  });
  renderClients();
}
function pushLink(lk, by, label) {
  const day = dayIndex() + ((lk && lk.wait) || 1);
  if (!lk || state.usedLinks.includes(lk.id) || day >= (WEEKS - 1) * 5 + finalDay() && !state.endless) return '';  // 決戰日不再排
  state.usedLinks.push(lk.id);
  state.links.push({ id: lk.id, label, by, day });
  if (lk.quiet || lk.who === by) return '';  // 本人回來，或不能先讓玩家知道的
  return `<span class="cont link-next">${portrait(lk.who, lk.mood, 'stamp_lite')}${T('{0}聽說了，明天會來找你。', WHO[lk.who].name)}</span>`;
}
const linkOf = id => LINKS.find(x => x.id === id);
// 兩邊各自怎麼想：誰高興、誰不高興，直接畫臉
function bondHtml(opt) {
  const row = (ks, cls, mood) => (ks || []).map(k => `<i class="${cls}" title="${esc(WHO[k].name)}">${portrait(k, mood, 'stamp_lite')}</i>`).join('');
  const html = row(opt.like, 'fond', 'happy') + row(opt.hate, 'sore', 'angry');
  return html ? `<div class="bond-row">${html}</div>` : '';
}

// ---------- 外圍系統：人事檔案室（跨局存檔 monsterDesk.office） ----------
// who：每位角色 { s 見過, p 理賠過, c 識破詐保 }；done：走完的故事線；cases／used：判例（被鑽漏洞的申請書、援引次數）
// xp 年資、cash 年終獎金、runs 局數；owned／on 辦公桌布置；mail 今天的魔王來函
const OFFICE_KEY = 'monsterDesk.office';
let officeCache = null;
function loadOffice() {
  if (officeCache) return officeCache;
  let o = null;
  try { o = JSON.parse(localStorage.getItem(OFFICE_KEY) || 'null'); } catch (_) {}
  if (!o || typeof o !== 'object') {
    // 第一次開檔案室的舊玩家：依已剪下的結局補發年資與獎金
    const n = loadEndings().size;
    o = { xp: n * 2, cash: n * 10, runs: n };
  }
  o.who = o.who || {}; o.done = o.done || []; o.cases = o.cases || {}; o.used = o.used || {};
  o.owned = o.owned || []; o.on = o.on || {};
  if (o.on.ink) { if (o.on.ink !== 'i_std' && (!o.on.stamp || o.on.stamp === 's_square')) o.on.stamp = o.on.ink; delete o.on.ink; }  // 印泥併進印章
  o.xp = o.xp || 0; o.cash = o.cash || 0; o.runs = o.runs || 0;
  officeCache = o;
  return o;
}
function saveOffice() { try { localStorage.setItem(OFFICE_KEY, JSON.stringify(loadOffice())); } catch (_) {} }
function careerRank(xp = loadOffice().xp) {
  let r = 0;
  OFFICE.CAREER.forEach((c, i) => { if (xp >= c.xp) r = i; });
  return r;
}
const relicOpen = id => careerRank() >= (OFFICE.RANK_RELICS[id] || 0);
const arcOpen = a => !a.holiday && !a.story && careerRank() >= (a.rank || 0);
const MAIN_ARC_WHO = new Set(ARCS.map(a => a.who));

function officeWho(key, field) {
  if (!key || !WHO[key]) return;
  const o = loadOffice();
  const w = o.who[key] || (o.who[key] = { s: 0, p: 0, c: 0 });
  w[field] = (w[field] || 0) + 1;
  saveOffice();
}
function officeArcDone(id) {
  const o = loadOffice();
  if (!o.done.includes(id)) { o.done.push(id); saveOffice(); }
}
// 判例：記下是哪一張申請書鑽了漏洞（存參照，換語言也能顯示對應譯文）
function caseRef(item) {
  if (item.kind === 'arc') return `a:${item.arc.id}:${state.arcs[item.arc.id].node}`;
  if (item.kind === 'raid') return `r:${RAIDS.indexOf(item.card)}`;
  if (item.kind === 'rare') return `x:${item.card.id}:${item.card.who || ''}`;
  return null;
}
function officeCase(k, item) {
  const ref = caseRef(item);
  if (!ref || !CLAUSES[k]) return;
  const o = loadOffice();
  const list = o.cases[k] || (o.cases[k] = []);
  if (!list.includes(ref)) { list.push(ref); if (list.length > 8) list.shift(); saveOffice(); }
}
function officeUsed(k) {
  if (!CLAUSES[k]) return;
  const o = loadOffice();
  o.used[k] = (o.used[k] || 0) + 1;
  saveOffice();
}
// 走過的路：office.path['故事線.段落'] 記你選過哪邊（1＝左、2＝右、4＝藍章）
function markPath(arcId, node, side) {
  const o = loadOffice(), k = `${arcId}.${node}`;
  o.path = o.path || {};
  o.path[k] = (o.path[k] || 0) | ({ left: 1, right: 2, clause: 4 }[side] || 0);
  saveOffice();
}
const pathArcs = who => ARCS.filter(a => !a.story && !a.holiday && (!who || a.who === who));
// 一條故事線看得到哪些段落：走到過的才顯示，第一個還沒試的選項當提示
function pathOf(a) {
  const p = loadOffice().path || {}, met = new Set(), keys = Object.keys(a.nodes);
  if (p[`${a.id}.start`]) met.add('start');
  let todo = null, done = 0;
  for (let grew = true; grew;) {
    grew = false;
    for (const k of [...met]) {
      const n = a.nodes[k], b = p[`${a.id}.${k}`] || 0;
      [b & 1 && n.left.next, b & 2 && n.right.next, b & 4 && n.clause && (n.clause.next !== undefined ? n.clause.next : n.right.next)]
        .forEach(x => { if (x && a.nodes[x] && !met.has(x)) { met.add(x); grew = true; } });
    }
  }
  const nodes = keys.map(k => {
    const b = p[`${a.id}.${k}`] || 0;
    if (!met.has(k)) return null;
    done += (b & 1 ? 1 : 0) + (b & 2 ? 1 : 0);
    if (!todo && !(b & 1)) todo = `← ${a.nodes[k].left.label}`;
    if (!todo && !(b & 2)) todo = `${a.nodes[k].right.label} →`;
    return b;
  });
  return { nodes, todo, done, all: keys.length * 2, met: met.size > 0 };
}
function resolveCase(ref) {
  const [t, a, b] = ref.split(':');
  if (t === 'a') {
    const arc = ARCS.find(x => x.id === a);
    const n = arc && arc.nodes[b];
    return n ? { who: n.who || arc.who, text: n.text } : null;
  }
  if (t === 'r') { const r = RAIDS[Number(a)]; return r ? { who: r.who, text: r.text } : null; }
  if (t === 'x') { const r = RARES.find(x => x.id === a); return r ? { who: b || r.who, text: r.text } : null; }
  return null;
}
function afterOpen(k) {
  const o = loadOffice();
  if (o.done.some(id => { const a = ARCS.find(x => x.id === id); return a && a.who === k; })) return true;
  return !MAIN_ARC_WHO.has(k) && ((o.who[k] || {}).p || 0) >= 3;
}

// 節慶：網址 ?holiday=xmas／halloween／lunar 可強制指定，?holiday=none 關閉
function activeHoliday() {
  const q = new URLSearchParams(location.search).get('holiday');
  if (q) return OFFICE.HOLIDAYS.find(h => h.id === q) || null;
  const d = new Date();
  const t = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return OFFICE.HOLIDAYS.find(h => (h.from <= h.to ? (t >= h.from && t <= h.to) : (t >= h.from || t <= h.to))) || null;
}

// 魔王來函：每天依日期固定一封，任何一局結算時達成就能領
function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function todayMail() {
  const o = loadOffice();
  const day = todayKey();
  if (!o.mail || o.mail.day !== day) {
    const pick = OFFICE.MAIL[hashStr(`${day}#mail`) % OFFICE.MAIL.length];
    o.mail = { day, id: pick.id, done: false, claimed: false, read: false };
    saveOffice();
  }
  return { ...o.mail, letter: OFFICE.MAIL.find(m => m.id === o.mail.id) || OFFICE.MAIL[0] };
}
const MAIL_CHECK = {
  m_fraud: s => s.fraudsCaught >= 2,
  m_clause: s => s.clauseUsedTotal >= 1,
  m_survive: (s, k) => !k.startsWith('fired'),
  m_clients: s => s.m.c >= 8,
  m_calm: (s, k) => !k.startsWith('fired') && s.m.t <= 3,
  m_order: s => s.directivesDone >= 1,
  m_learn: s => s.learned.size >= 3,
  m_arcs: s => Object.values(s.arcs).filter(a => a.done && a.started).length >= 2,
  m_project: s => Object.values(PROJECTS).some(p => s.flags[p.flag]),
  m_daily: (s, k) => k === 'daily_win',
  m_gentle: (s, k) => !k.startsWith('fired') && (s.denyTotal || 0) <= 3,
  m_reserve: (s, k) => !k.startsWith('fired') && s.m.g >= 10
};
const MAIL_REWARD = { cash: 40, xp: 1 };
const RANK_UP_CASH = 50;

// 年資與年終獎金：被開除 1／撐到結局 2，每完成 1 個委託 +1，剪到新結局 +1
// 獎金底薪：被開除 10、壞結局（城或公司沒了）13、其他 25；目標與新結局的加給都一樣
// 同一局可能因求情復職、無盡模式而結算不只一次：只補發比上次多的部分
function runAward(kind, isNew) {
  const fired = kind.startsWith('fired');
  const stars = fired ? 0 : state.goals.filter(g => g.check(state)).length;
  return {
    xp: (fired ? 1 : 2) + stars + (isNew ? 1 : 0),
    cash: (fired ? 10 : BAD_ENDS.has(kind) ? 13 : 25) + stars * 10 + (isNew ? 15 : 0)
  };
}
// 加年資並處理升職；回傳升上的職級（可能一次升好幾級）
function gainXp(n) {
  const o = loadOffice();
  const before = careerRank(o.xp);
  o.xp += n;
  const after = careerRank(o.xp);
  const ups = [];
  for (let r = before + 1; r <= after; r++) { o.cash += RANK_UP_CASH; ups.push(OFFICE.CAREER[r]); }
  saveOffice();
  return ups;
}
function rankUpHtml(ups) {
  return ups.map(c => `<div class="np-unlock">${T('升職！現在是「{0}」，年終獎金 +{1}', c.title, RANK_UP_CASH)}${c.gain ? `<br><small>${T('解鎖：{0}', c.gain)}</small>` : ''}</div>`).join('');
}
function officeRunEnd(kind, isNew) {
  const o = loadOffice();
  const award = runAward(kind, isNew);
  const given = state.officeGiven || { xp: 0, cash: 0 };
  const dx = Math.max(0, award.xp - given.xp), dc = Math.max(0, award.cash - given.cash);
  if (!state.officeGiven) o.runs += 1;
  state.officeGiven = { xp: Math.max(award.xp, given.xp), cash: Math.max(award.cash, given.cash) };
  o.cash += dc;
  const ups = dx ? gainXp(dx) : [];
  let html = '', btn = '', line = '';
  if (dx || dc) {
    const r = careerRank();
    const next = OFFICE.CAREER[r + 1];
    const prog = next ? T('{0}・年資 {1}/{2}', OFFICE.CAREER[r].title, loadOffice().xp, next.xp) : T('{0}・年資 {1}', OFFICE.CAREER[r].title, loadOffice().xp);
    line = `<div class="np-office">${T('人事室：年資 +{0}、年終獎金 +{1}（{2}）', dx, dc, prog)}</div>`;
  }
  if (dc > 0 && !state.officeDoubled && !state.daily && PLATFORM.canAd()) {
    btn = `<button type="button" id="dblBonusBtn" class="btn dbl-bonus" data-amt="${dc}">${esc(PLATFORM.adLabel(T('年終獎金領雙倍 +{0}', dc)))}</button>`;
  }
  html += rankUpHtml(ups);
  const m = todayMail();
  if (!m.done && MAIL_CHECK[m.id] && MAIL_CHECK[m.id](state, kind)) {
    loadOffice().mail.done = true;
    saveOffice();
    html += `<div class="np-unlock">${T('魔王來函「{0}」達成！回到海報的人事檔案室領取。', m.letter.task)}</div>`;
  }
  saveOffice();
  return { html, btn, line, cash: dc };
}

// 辦公桌布置：每類第一件是預設；豪華版限定的跟著豪華包走
const DECOR_ART = window.DESK_DECOR_ART || (() => '');
function decorOwned(it) {
  if (it.pro) return PLATFORM.isPro();
  if (it.set) return store.get(SKU_KEY + 'set_' + it.set) === '1';
  if (!it.price) return true;
  return loadOffice().owned.includes(it.id);
}
function decorOn(cat) {
  const o = loadOffice();
  const it = OFFICE.DECOR.find(d => d.id === o.on[cat] && d.cat === cat);
  return it && decorOwned(it) ? it.id : (OFFICE.DECOR.find(d => d.cat === cat) || {}).id;
}
function applyDecor(tryId = null) {
  // tryId：布置頁「試穿」中的物品，只暫時套用，不存檔
  const t = tryId && OFFICE.DECOR.find(d => d.id === tryId);
  Object.keys(OFFICE.DECOR_CATS).forEach(c => { document.documentElement.dataset[`d${c[0].toUpperCase()}${c.slice(1)}`] = (t && t.cat === c ? t.id : decorOn(c)) || ''; });
  if ($('lampSlot')) $('lampSlot').innerHTML = DECOR_ART(document.documentElement.dataset.dLamp);
}

// ---------- 3D 實體理賠辦公桌、廣播跑馬燈與展開抽屜 ----------
function desk3d() { return typeof window !== 'undefined' && window.DESK_3D; }
const BROADCASTS = L([
  '【廣播】魔王提醒：金庫歸零者將直接調派一樓擔任寶箱怪！',
  '【廣播】史萊姆工會抗議：分裂成 8 隻只賠 1 份嚴重影響黏液生計。',
  '【廣播】新手村速報：公會正在召集人手，兩週後要對魔王城總攻擊。',
  '【廣播】法務部宣導：遇到無理取鬧的保戶，請愛用藍色法務條款章！',
  '【廣播】稽查室公告：近期假保單橫行，審單前請多瞄一眼「保戶名冊」。',
  '【廣播】總務處通知：保戶達 7 位以上每日打烊保費翻倍，請積極留客！'
]);
function setBroadcast(msg) {
  const el = $('deskGuide');
  if (el && msg) { el.textContent = msg; el.classList.remove('hidden'); }
}
const IS_TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
function updateGuide(text) {
  const el = $('deskGuide');
  if (!el) return;
  if (text) { el.textContent = text; el.classList.remove('hidden'); }
  else { el.textContent = ''; el.classList.add('hidden'); }
}
function toggleDrawer(which, forceOpen = null) {
  const rd = $('rosterDrawer'), md = $('memoDrawer');
  const rb = $('rosterToggle'), mb = $('memoToggle');
  if (!rd || !md) return;
  if (which === 'roster') {
    const open = forceOpen !== null ? forceOpen : rd.classList.contains('hidden');
    rd.classList.toggle('hidden', !open);
    rb.classList.toggle('open', open);
    if (open) { md.classList.add('hidden'); mb.classList.remove('open'); }
  } else if (which === 'memo') {
    const open = forceOpen !== null ? forceOpen : md.classList.contains('hidden');
    md.classList.toggle('hidden', !open);
    mb.classList.toggle('open', open);
    if (open) {
      rd.classList.add('hidden'); rb.classList.remove('open');
      const dot = $('memoDot'); if (dot) dot.classList.add('hidden');
    }
  } else {
    rd.classList.add('hidden'); rb.classList.remove('open');
    md.classList.add('hidden'); mb.classList.remove('open');
  }
}
if ($('rosterToggle')) $('rosterToggle').addEventListener('click', e => { e.stopPropagation(); SFX.tick(); toggleDrawer('roster'); });
if ($('memoToggle')) $('memoToggle').addEventListener('click', e => { e.stopPropagation(); SFX.tick(); toggleDrawer('memo'); });
document.addEventListener('click', e => {
  if (!e.target.closest('.hud-drawer, #rosterToggle, #memoToggle, #verifyBtn')) toggleDrawer(null);
});

// ---------- 結局頭版報紙一鍵存成分享圖（PNG） ----------
function exportNewspaperPng() {
  if (!state) return;
  const W = 900, H = 1200;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  // 單行字：外語比較長，放不下就縮小
  const fitText = (text, x, y, maxW, weight, px) => {
    ctx.font = `${weight} ${px}px "Noto Serif TC", serif`;
    const w = ctx.measureText(text).width;
    if (w > maxW) ctx.font = `${weight} ${Math.floor(px * maxW / w)}px "Noto Serif TC", serif`;
    ctx.fillText(text, x, y);
  };

  // 復古報紙紙底＋微折痕
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#f4eddc');
  grad.addColorStop(1, '#e3d5b7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#241c15';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  // 報頭
  ctx.fillStyle = '#241c15';
  ctx.font = '700 22px "Noto Serif TC", serif';
  ctx.textAlign = 'left';
  ctx.fillText(T('第 666 期・號外特刊'), 58, 76);
  ctx.textAlign = 'right';
  ctx.fillText($('npDate').textContent || '', W - 58, 76);

  ctx.textAlign = 'center';
  fitText(T('魔 界 日 報'), W / 2, 162, W - 140, 900, 78);

  ctx.fillStyle = '#241c15';
  ctx.fillRect(54, 186, W - 108, 36);
  ctx.fillStyle = '#f4eddc';
  fitText(T('魔物保險公司・理賠窗口現場報導'), W / 2, 211, W - 140, 700, 20);

  // 自動換行：中日文逐字斷，英文、韓文整個單字一起換行
  const breakLines = (text, maxW) => {
    const lines = [];
    let line = '';
    for (const tok of text.match(/[^\s\u3000-\u9fff\uff00-\uffef]+|[\s\S]/gu) || []) {
      if (line && ctx.measureText((line + tok).trimEnd()).width > maxW) {
        lines.push(line.trimEnd());
        line = tok.trimStart();
      } else line += tok;
    }
    if (line.trim()) lines.push(line.trimEnd());
    return lines;
  };
  // 行數超過 maxLines 就縮小字，免得壓到下面
  const wrapText = (text, x, y, maxW, lh, weight, px, maxLines) => {
    let k = px, lines;
    do {
      ctx.font = `${weight} ${k}px "Noto Serif TC", serif`;
      lines = breakLines(text, maxW);
    } while (lines.length > Math.floor(maxLines * px / k) && --k > 12);
    const step = Math.round(lh * k / px);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * step));
    return y + lines.length * step;
  };
  // 頭條標題
  ctx.fillStyle = '#9e2a22';
  ctx.textAlign = 'left';
  let y = wrapText($('endTitle').textContent || '', 58, 282, W - 116, 54, 900, 42, 3);
  ctx.strokeStyle = '#241c15';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(54, y - 8); ctx.lineTo(W - 54, y - 8); ctx.stroke();

  const finishDraw = photoImg => {
    const photoY = y + 16;
    const photoW = 420, photoH = 262;
    if (photoImg) {
      ctx.save();
      ctx.filter = 'grayscale(1) contrast(1.22) sepia(0.28)';
      ctx.drawImage(photoImg, 58, photoY, photoW, photoH);
      ctx.restore();
    }
    ctx.strokeStyle = '#241c15';
    ctx.lineWidth = 3;
    ctx.strokeRect(58, photoY, photoW, photoH);

    // 內文（右側）
    ctx.fillStyle = '#241c15';
    wrapText($('endDesc').textContent || '', 502, photoY + 34, W - 560, 38, 500, 25, 8);

    // 圖說
    ctx.fillStyle = '#5a4b3c';
    wrapText($('npCaption').textContent || '', 58, photoY + photoH + 30, photoW, 28, 700, 20, 2);

    // 統計欄
    const boxY = photoY + photoH + 74;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(58, boxY, W - 116, 290);
    ctx.strokeStyle = '#241c15';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(58, boxY, W - 116, 290);

    ctx.fillStyle = '#241c15';
    ctx.font = '900 28px "Noto Serif TC", serif';
    ctx.fillText(T('本報結算統計'), 84, boxY + 46);
    fitText(T('現金 {0}　・　保戶 {1}　・　勇者 {2}　・　識破詐保 {3} 件', state.m.g, state.m.c, state.m.t, state.fraudsCaught), 84, boxY + 116, 576, 700, 24);
    state.goals.forEach((g, idx) => {
      const ok = !state.endingKind.startsWith('fired') && g.check(state);
      ctx.fillStyle = ok ? '#2d6a45' : '#5a4b3c';
      fitText(`${ok ? '■' : '□'} ${g.text}`, 84, boxY + 184 + idx * 34, 486, 500, 22);
    });

    // 右下角巨大紅色年度考績印章
    ctx.save();
    ctx.translate(W - 185, boxY + 170);
    ctx.rotate(-0.2);
    ctx.strokeStyle = '#9e2a22';
    ctx.lineWidth = 7;
    ctx.strokeRect(-110, -56, 220, 112);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-100, -46, 200, 92);
    ctx.fillStyle = '#9e2a22';
    ctx.textAlign = 'center';
    fitText(T('年度考績'), 0, -14, 180, 900, 20);
    // 外語的考績比較長：整句印出來，放不下就縮小字
    const gradeTxt = gradeShort();
    ctx.font = '900 44px "Noto Serif TC", serif';
    const gradePx = Math.min(44, Math.floor(44 * 180 / ctx.measureText(gradeTxt).width));
    ctx.font = `900 ${gradePx}px "Noto Serif TC", serif`;
    ctx.fillText(gradeTxt, 0, 18 + Math.round(gradePx * .36));
    ctx.restore();

    // 底部遊戲署名
    ctx.fillStyle = '#5a4b3c';
    ctx.textAlign = 'center';
    fitText(document.title, W / 2, H - 52, W - 140, 700, 20);

    // 觸發下載
    const a = document.createElement('a');
    a.download = `${T('魔界日報')}-${(ENDINGS[state.endingKind]?.title || T('號外')).replace(/[\\/:*?"<>|]/g, '')}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    SFX.stamp('ok');
    showToast(T('剪報已保存'), T('頭版號外 PNG 已下載！'), T('快分享給朋友看看你的考績'));
  };

  // 將新聞照 SVG 轉繪進 Canvas
  const svgEl = $('npPhoto').querySelector('svg');
  if (svgEl) {
    const svgStr = new XMLSerializer().serializeToString(svgEl);
    const img = new Image();
    img.onload = () => finishDraw(img);
    img.onerror = () => finishDraw(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  } else {
    finishDraw(null);
  }
}

// ---------- 手機點擊說明氣泡（取代 hover title） ----------
let tapTipTimer = null;
function hideTapTip() {
  if (tapTipTimer) { clearTimeout(tapTipTimer); tapTipTimer = null; }
  const el = $('tapTip');
  if (el) el.classList.add('hidden');
}
function showTapTip(title, body, ms = 3800) {
  const el = $('tapTip');
  if (!el) return;
  if (tapTipTimer) clearTimeout(tapTipTimer);
  el.innerHTML = `${title ? `<b>${title}</b>` : ''}${body}`;
  el.classList.remove('hidden');
  tapTipTimer = setTimeout(hideTapTip, ms);
}
document.addEventListener('click', e => {
  const target = e.target.closest('.relic-chip, .proj-pin, .client, .meter, .goals-mini span');
  if (!target) { hideTapTip(); return; }
  if (target.classList.contains('meter')) {
    const k = target.dataset.meter;
    const eff = target.querySelector('.effect');
    const rule = (eff && eff.getAttribute('title')) || '';
    showTapTip(METER_NAME[k] || '', rule);
    return;
  }
  if (target.dataset.relic) return;  // 小物的說明和台詞由 relicBar 自己顯示，這裡再顯示會把台詞蓋掉
  if (target.classList.contains('client')) { hideTapTip(); return; }  // 點名冊開的是 palBox
  const tip = target.getAttribute('title');
  if (!tip) return;
  {
    const sep = tip.indexOf('：');
    if (sep > 0) showTapTip(tip.slice(0, sep), tip.slice(sep + 1));
    else showTapTip(target.textContent.trim(), tip);
  }
});

// ---------- 局中自動存檔與續玩 ----------
// ---------- 上一局留下來的事（內容在 hooks.js） ----------
// office.hook：{ who, s（−1 生氣／1 記得你的好）, label 你當時的回答, lang }；結局時挑一位，下一局第一個上門，辦完就清掉
const HOOKS = L(window.DESK_HOOKS || { SORE: {}, FOND: {} });
function note1(who, s, label) { if (CLIENT_POOL.includes(who)) state.says[who] = { s, label, at: state.formNo }; }
// 結局的後續（HOOKS.NEXT）：office.next 記結局，下一局開工就用掉，當作第一週的新聞，所以第二週自然沒了
function nextNews(kind) {
  const x = (HOOKS.NEXT || {})[kind];
  return x ? { id: `next_${kind}`, kicker: T('上次的後續'), head: x.head, lede: '', body: Object.entries(x.fx).map(([k, v]) => `${HOOKS.NEXT_FX[k]} ${v > 0 ? '↑' : '↓'}`).join('・'), mod: x.fx, pics: [`${x.who}:${x.mood}`], bg: 'castle', cap: '' } : null;
}
const isNextNews = n => !!n && n.id.startsWith('next_');
function takeNext() {
  const o = loadOffice(), n = nextNews(o.next);
  if (o.next) { o.next = null; saveOffice(); }
  return n;
}
function leaveNext(kind) {
  const x = (HOOKS.NEXT || {})[kind];
  if (!x) return '';
  loadOffice().next = kind;
  saveOffice();
  return `<div class="end-hook end-next">${portrait(x.who, x.mood)}<p><small>${T('下一局第一週')}</small><b>${x.head}</b></p></div>`;
}
function leaveHook() {
  const o = loadOffice(), last = o.hookLast || { s: 1 };
  const all = Object.entries(state.says).map(([who, x]) => ({ who, ...x })).filter(x => (x.s < 0 ? HOOKS.SORE : HOOKS.FOND)[x.who]).sort((a, b) => b.at - a.at);
  const h = all.find(x => x.s === -last.s && x.who !== last.who) || all.find(x => x.who !== last.who) || all[0];  // 生氣的和感謝的輪流來，不連兩次同一位
  if (!h) return '';
  o.hook = { who: h.who, s: h.s, label: h.label, lang: LANG };
  saveOffice();
  return `<div class="end-hook">${portrait(h.who, h.s < 0 ? 'angry' : 'happy')}<p><b>${h.s < 0 ? T('{0}還在生氣。', WHO[h.who].name) : T('{0}記得你幫過牠。', WHO[h.who].name)}</b>${T('下次第一個來找你。')}</p></div>`;
}
function hookCard(item) {
  const h = HELP[item.who], nm = WHO[item.who].name, base = { whoKey: item.who, noVerify: true };
  return item.s < 0
    ? { ...base, mood: 'angry', text: HOOKS.SORE[item.who],
      left: { label: HOOKS.soreL.label, stamp: 'deny', fx: { c: -1 }, hate: [item.who], after: T(HOOKS.soreL.after, nm) },
      right: { label: HOOKS.soreR.label, stamp: 'ok', fx: { g: -1 }, like: [item.who], bond: 2, after: T(HOOKS.soreR.after, nm) } }
    : { ...base, mood: 'happy', text: HOOKS.FOND[item.who],
      left: { label: HOOKS.fondL.label, stamp: 'neutral', fx: {}, like: [item.who], bond: 0, after: T(HOOKS.fondL.after, nm) },
      right: { label: h.label, stamp: 'ok', fx: h.fx || {}, bond: -1, skip: !!h.skip, after: h.after } };
}

// ---------- 急難金：主線第六章蓋過章才有，一局一次 ----------
// 蓋了「不賠」、氣走一位之後，可以補牠一枚：牠不退保，還會記得你的好
const aidOpen = () => storyLog().done >= STORY.chapters.length;
function showAid() {
  const a = state.aidFor, on = !!a && state.aidLeft > 0 && !state.over && state.m.g >= 2;
  $('aidBtn').classList.toggle('hidden', !on);
  if (!on) return;
  $('aidBtn').innerHTML = `<i>${portrait(a, 'sad', 'stamp_lite')}</i><b>${T('補一枚急難金')}</b><span class="fx">${fxText({ g: -1, c: 1 })}</span>`;
  coach('aid');
}
function useAid() {
  const who = state && state.aidFor;
  if (!who || !state.waitingNext || state.over || state.aidLeft <= 0 || state.m.g < 2) return;
  endCoach();
  state.aidLeft -= 1;
  state.aidFor = null;
  $('aidBtn').classList.add('hidden');
  bond(who, 2);
  note1(who, 1, T('補一枚急難金'));
  state.denyTotal = Math.max(0, (state.denyTotal || 0) - 1);
  const nx = state.queue[0];
  if (nx && nx.kind === 'rare' && nx.card.id === 'rare_grudge' && nx.card.who === who) { state.queue.shift(); state.usedRares.delete('rare_grudge'); }  // 本來要衝回來算帳的，拿到錢就不來了
  changeMeters({ g: -1, c: 1 }, who);
  SFX.coin(-1);
  const svg = avatarSvg(who, 'happy');
  if (svg) $('cardAvatar').innerHTML = svg;
  $('cardAfter').insertAdjacentHTML('beforeend', `<div class="after-meta"><span class="learn">${T('{0}收下金幣，不退保了。', WHO[who].name)}</span></div>`);
  $('cardAfter').scrollTop = $('cardAfter').scrollHeight;
  renderTop();
  renderClients();
}

function encodeQueueItem(item) {
  if (item.kind === 'hook') return { kind: 'hook', who: item.who, s: item.s, label: item.label };
  if (item.kind === 'finale') return { kind: item.kind, vip: !!item.vip, n: item.n || 0 };
  if (item.kind === 'arc') return { kind: 'arc', arcId: item.arc.id, vip: !!item.vip };
  if (item.kind === 'raid') return { kind: 'raid', idx: RAIDS.indexOf(item.card), vip: !!item.vip };
  if (item.kind === 'fraud') return { kind: 'fraud', idx: FRAUDS.indexOf(item.card), imp: !!item.imp, vip: !!item.vip };
  if (item.kind === 'rare') return { kind: 'rare', id: item.card.id, who: item.card.who, vip: !!item.vip };
  if (item.kind === 'rush') return { kind: 'rush', id: item.card.id, vip: !!item.vip };
  if (item.kind === 'siege') return { kind: 'siege', n: item.n };
  if (item.kind === 'mate') return { kind: 'mate', v: item.v };
  if (item.kind === 'story') return { kind: 'story', n: item.n };
  if (item.kind === 'link') return { kind: 'link', id: item.id, by: item.by, label: item.label };
  if (item.kind === 'chat') return { kind: 'chat', id: item.id, echo: item.echo };
  if (item.kind === 'loop') return { kind: 'loop', k: item.k };
  return null;
}
function decodeQueueItem(raw) {
  if (!raw) return null;
  if (raw.kind === 'finale') return { kind: raw.kind, vip: !!raw.vip, n: raw.n || 0 };
  if (raw.kind === 'hook') return HELP[raw.who] ? { kind: 'hook', who: raw.who, s: raw.s, label: raw.label } : null;
  if (raw.kind === 'arc') { const arc = ARCS.find(a => a.id === raw.arcId); return arc ? { kind: 'arc', arc, vip: !!raw.vip } : null; }
  if (raw.kind === 'raid') return RAIDS[raw.idx] ? { kind: 'raid', card: RAIDS[raw.idx], vip: !!raw.vip } : null;
  if (raw.kind === 'fraud') return FRAUDS[raw.idx] ? { kind: 'fraud', card: FRAUDS[raw.idx], imp: !!raw.imp, vip: !!raw.vip } : null;
  if (raw.kind === 'rare') { const base = RARES.find(r => r.id === raw.id); return base ? { kind: 'rare', card: raw.who ? { ...base, who: raw.who } : base, vip: !!raw.vip } : null; }
  if (raw.kind === 'rush') { const card = RUSHES.find(r => r.id === raw.id); return card ? { kind: 'rush', card, vip: !!raw.vip } : null; }
  if (raw.kind === 'siege') return { kind: 'siege', n: raw.n || 1 };
  if (raw.kind === 'story') return chapterOf(raw.n) ? { kind: 'story', n: raw.n } : null;
  if (raw.kind === 'chat') return CHATS.some(c => c.id === raw.id) ? { kind: 'chat', id: raw.id, echo: raw.echo || '' } : null;
  if (raw.kind === 'link') return linkOf(raw.id) ? { kind: 'link', id: raw.id, by: raw.by, label: raw.label } : null;
  if (raw.kind === 'loop') return TERMS.LOOPS[raw.k] ? { kind: 'loop', k: raw.k } : null;
  if (raw.kind === 'mate') return { kind: 'mate', v: raw.v === 'steal' ? 'steal' : 'dump' };
  return null;
}
function saveActiveRun(phase = 'card', extra = {}) {
  if (!state || state.over) return;
  try {
    const snap = {
      v: 1, phase, extra,
      m: state.m, memeN: state.memeN || 0, gate: state.gate, flags: state.flags,
      learned: [...state.learned], claimedGoals: [...state.claimedGoals],
      relics: state.relics, skullLeft: state.skullLeft, abacusLeft: state.abacusLeft,
      piggyCount: state.piggyCount, clauseLeft: state.clauseLeft, term: state.term, ban: state.ban, clauseKeys: state.clauseKeys, fakeWeek: state.fakeWeek, deal: state.deal, aidLeft: state.aidLeft, says: state.says, wish: state.wish,
      week: state.week, day: state.day, identity: state.identity || 'rookie',
      runArcIds: state.runArcs.map(a => a.id), goalIds: state.goals.map(g => g.id),
      newsId: state.news ? state.news.id : null, usedNews: state.usedNews,
      usedRares: [...state.usedRares], arcs: state.arcs,
      fraudDays: state.fraudDays, fraudsCaught: state.fraudsCaught, fraudsPaid: state.fraudsPaid, fraudsThisWeek: state.fraudsThisWeek,
      raidsSeen: state.raidsSeen, raidsThisWeek: state.raidsThisWeek,
      dirText: state.directive ? state.directive.text : null,
      directivesDone: state.directivesDone,
      weekStart: state.weekStart,
      learnedThisWeek: state.learnedThisWeek, clauseUsedThisWeek: state.clauseUsedThisWeek,
      clauseUsedTotal: state.clauseUsedTotal,
      lastWeekNote: state.lastWeekNote, formNo: state.formNo, clients: state.clients,
      lastDirectiveOk: !!state.lastDirectiveOk, starterClause: state.starterClause || null,
      denyTotal: state.denyTotal || 0, denyStreak: state.denyStreak || 0,
      denyByWho: state.denyByWho || {}, grudgeWho: state.grudgeWho || null,
      isFirstRun: !!state.isFirstRun, rookieRun: !!state.rookieRun, revived: !!state.revived, endless: !!state.endless,
      daily: !!state.daily, dailyKey: state.dailyKey || null, dailyPractice: !!state.dailyPractice, holiday: state.holiday || null,
      officeGiven: state.officeGiven || null,
      bonds: state.bonds, links: state.links, usedLinks: state.usedLinks, helpDay: state.helpDay, chatDay: state.chatDay,
      sieged: !!state.sieged, inSiege: !!state.inSiege, internLeft: state.internLeft || 0, freeRerolls: state.freeRerolls || 0,
      storyAsked: !!state.storyAsked, officeDoubled: !!state.officeDoubled,
      queue: state.queue.map(encodeQueueItem).filter(Boolean)
    };
    localStorage.setItem(RUN_SAVE_KEY, JSON.stringify(snap));
  } catch (_) {}
}
function clearActiveRun() {
  try { localStorage.removeItem(RUN_SAVE_KEY); } catch (_) {}
}
function loadActiveRun() {
  try {
    const raw = JSON.parse(localStorage.getItem(RUN_SAVE_KEY) || 'null');
    if (!raw || raw.v !== 1 || !Array.isArray(raw.runArcIds)) return null;
    return raw;
  } catch (_) { return null; }
}
function resumeActiveRun() {
  const raw = loadActiveRun();
  if (!raw) return false;
  clearToasts();
  hideTapTip();
  const rng = makeRng(String(Date.now()));
  const runArcs = raw.runArcIds.map(id => ARCS.find(a => a.id === id)).filter(Boolean);
  const goals = raw.goalIds.map(id => GOALS.find(g => g.id === id)).filter(Boolean);
  const news = ALL_NEWS.find(n => n.id === raw.newsId) || nextNews(String(raw.newsId || '').replace(/^next_/, '')) || WEEK_NEWS[0];
  const directive = DIRECTIVES.find(d => d.text === raw.dirText) || null;
  const queue = (raw.queue || []).map(decodeQueueItem).filter(Boolean);
  state = {
    rng, m: { ...raw.m }, memeN: raw.memeN || 0, gate: raw.gate || GATE_START,
    flags: raw.flags || {}, learned: new Set(raw.learned || []), claimedGoals: new Set(raw.claimedGoals || []),
    relics: raw.relics || [], skullLeft: raw.skullLeft || 0, abacusLeft: raw.abacusLeft || 0,
    piggyCount: raw.piggyCount || 0, clauseLeft: raw.clauseLeft ?? CLAUSE_WEEK, term: raw.term || 1, ban: raw.ban || null, clauseKeys: raw.clauseKeys || {}, fakeWeek: raw.fakeWeek || 0, termDone: false,
    deal: raw.deal || (raw.daily ? [] : dealAt(raw.term || 1)), aidLeft: raw.aidLeft || 0, aidFor: null, says: raw.says || {}, wish: raw.wish || null,
    week: raw.week || 1, day: raw.day || 0, queue, over: false, waitingNext: false, canAdvanceAt: 0,
    lastSide: 'right', identity: raw.identity || 'rookie',
    runArcs, goals, news, usedNews: raw.usedNews || [], usedRares: new Set(raw.usedRares || []),
    arcs: raw.arcs || {}, raidBag: [], fraudBag: [], rushBag: [],
    fraudDays: raw.fraudDays || [], fraudsCaught: raw.fraudsCaught || 0, fraudsPaid: raw.fraudsPaid || 0, fraudsThisWeek: raw.fraudsThisWeek || 0,
    raidsSeen: raw.raidsSeen || 0, raidsThisWeek: raw.raidsThisWeek || 0,
    directive, directivesDone: raw.directivesDone || 0,
    weekStart: raw.weekStart || { ...START },
    learnedThisWeek: raw.learnedThisWeek || 0, clauseUsedThisWeek: raw.clauseUsedThisWeek || 0,
    clauseUsedTotal: raw.clauseUsedTotal || 0,
    lastWeekNote: raw.lastWeekNote || '', formNo: raw.formNo || 0,
    weekOffer: null, weekPickedClause: null, clients: raw.clients || [],
    lastDirectiveOk: !!raw.lastDirectiveOk, starterClause: raw.starterClause || null,
    denyTotal: raw.denyTotal || 0, denyStreak: raw.denyStreak || 0,
    denyByWho: raw.denyByWho || {}, grudgeWho: raw.grudgeWho || null,
    isFirstRun: !!raw.isFirstRun, rookieRun: !!raw.rookieRun, revived: !!raw.revived, endless: !!raw.endless,
    daily: !!raw.daily, dailyKey: raw.dailyKey || null,
    dailyMod: raw.daily ? getTodayMod(raw.dailyKey || todayKey()) : null,
    holiday: raw.holiday || null, officeGiven: raw.officeGiven || null, dailyPractice: !!raw.dailyPractice,
    bonds: raw.bonds || {}, links: raw.links || [], usedLinks: raw.usedLinks || [], helpDay: raw.helpDay ?? -1, chatDay: raw.chatDay ?? -9,
    sieged: !!raw.sieged, inSiege: !!raw.inSiege, internLeft: raw.internLeft || 0, freeRerolls: raw.freeRerolls || 0,
    storyAsked: !!raw.storyAsked, officeDoubled: !!raw.officeDoubled
  };
  ['introModal', 'endModal', 'weekModal', 'relicModal'].forEach(id => $(id).classList.add('hidden'));
  const boardEl = document.querySelector('.board');
  if (boardEl) boardEl.classList.toggle('siege-week', state.week === WEEKS);
  syncOnboardingUi();
  renderMeterText();
  renderGoals();
  renderMeters();
  renderRelics();
  renderProjects();
  renderTop();
  startMusic();
  if (raw.phase === 'relic') {
    openRelicModal(!!(raw.extra && raw.extra.isOnboarding), (raw.extra && raw.extra.summaryHtml) || '');
  } else if (raw.phase === 'week') {
    startWeek();
  } else if (state.queue.length) {
    setMusic(state.week === WEEKS ? 'tense' : 'desk');
    openShutter(T('歡迎回到窗口・第 {0} 週{1}', state.week, DAY_NAMES[Math.min(state.day, 4)]));
    showCard();
  } else {
    setMusic(state.week === WEEKS ? 'tense' : 'desk');
    startDay();
  }
  return true;
}

// ---------- 即時慶祝橫幅（升職／委託達標／專案成案） ----------
let toastQueue = [];
let toastTimer = null;
function clearToasts() {
  toastQueue = [];
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  const el = $('toastBanner');
  if (el) { el.className = 'toast-banner hidden'; el.innerHTML = ''; }
}
function showToast(tag, title, sub = '', meta = false, ms = 1900) {
  toastQueue.push({ tag, title, sub: meta ? sub : dirOnly(sub), ms });
  if (!toastTimer) pumpToast();
}
function pumpToast() {
  const el = $('toastBanner');
  if (!el || !toastQueue.length) { toastTimer = null; return; }
  const { tag, title, sub, ms } = toastQueue.shift();
  el.innerHTML = `<span class="tb-tag">${tag}</span><div class="tb-title">${title}</div>${sub ? `<div class="tb-sub">${sub}</div>` : ''}`;
  el.className = 'toast-banner';
  toastTimer = setTimeout(() => {
    el.classList.add('out');
    toastTimer = setTimeout(() => {
      el.classList.add('hidden');
      pumpToast();
    }, 280);
  }, ms);
}

// ---------- 本局委託即時領獎 ----------
function checkInstantGoals() {
  if (!state || state.over) return;
  let triggered = false;
  state.goals.forEach(g => {
    if (!g.instant || state.claimedGoals.has(g.id)) return;
    if (g.check(state)) {
      state.claimedGoals.add(g.id);
      triggered = true;
      state.clauseLeft += 1;
      changeMeters({ g: 1 });
      SFX.goal();
      showToast(T('委託達標'), g.text, T('即時獎勵：現金 +1・免費藍章 +1'));
    }
  });
  if (triggered) { renderGoals(); renderTop(); }
}

// ---------- 關鍵故事線：重點專案便利貼 ----------
function renderProjects(popId = null) {
  const bar = $('projectBar');
  if (!bar) return;
  const pins = [];
  Object.entries(PROJECTS).forEach(([id, p]) => {
    const st = state.arcs[id];
    const done = !!state.flags[p.flag];
    if (!done && (!st || !st.started || st.done)) return;
    const step = st ? Math.min(p.total, Math.max(1, st.steps || 1)) : p.total;
    const cls = `proj-pin${done ? ' done' : ''}${id === popId ? ' pop' : ''}`;
    const status = done ? T('★ 已成案') : `${step}/${p.total}`;
    pins.push(`<span class="${cls}" title="${p.name}：${p.hint}">${done ? '★' : '▸'} ${p.name} <i>${status}</i></span>`);
  });
  if (state.flags.loanShark) {
    const safe = state.m.g >= 5;
    pins.push(`<span class="proj-pin${safe ? ' done' : ' warn'}" title="${T('地下錢莊債務：第 2 週結算時現金需 ≥ 5 才不會被接管')}">▲ ${T('錢莊債務')} <i>${safe ? T('已達標') : T('需現金≥5')}</i></span>`);
  }
  bar.classList.toggle('hidden', !pins.length);
  bar.innerHTML = pins.join('');
  updateTraySummary();
}

// ---------- 每日打烊：保戶逐一收租演出 ----------
function playClosingPayout(inc) {
  if (inc <= 0) return;
  const nodes = [...document.querySelectorAll('#clients .client')];
  nodes.forEach((el, idx) => {
    setTimeout(() => {
      el.classList.remove('pay-hop');
      void el.offsetWidth;
      el.classList.add('pay-hop');
      if (idx === 0 || idx === Math.floor(nodes.length / 2) || idx === nodes.length - 1) SFX.coin(1);
    }, idx * 70);
  });
}

function initGame(seedOverride = null) {
  clearToasts();
  hideTapTip();
  const seed = seedOverride || new URLSearchParams(location.search).get('seed') || String(Date.now());
  const rng = makeRng(seed);
  const isFirstRun = !seedOverride && !store.get(ONBOARD_KEY) && loadEndings().size === 0;
  const isDailySeed = !!(seedOverride && seedOverride.startsWith('daily-'));
  let runArcs = pickRunArcs(rng, isDailySeed ? 3 : 0);
  // 節慶期間：把 1 條事件換成節慶故事線（新手第一局與今日特勤不換）
  const hol = activeHoliday();
  const holArcs = hol && !isFirstRun && !(seedOverride && seedOverride.startsWith('daily-'))
    ? sortLeastSeen(ARCS.filter(a => a.holiday === hol.id), a => a.id, 'arc', rng) : [];
  if (holArcs.length) {
    const idx = runArcs.map(a => a.pool).lastIndexOf('event');
    if (idx >= 0) runArcs[idx] = holArcs[0]; else runArcs.push(holArcs[0]);
  }
  if (isFirstRun) {
    ['mimic', 'dragon', 'hero'].forEach(reqId => {
      if (!runArcs.some(a => a.id === reqId)) {
        const reqArc = ARCS.find(a => a.id === reqId);
        if (reqArc) {
          const idx = runArcs.findIndex(a => a.pool === reqArc.pool && !['mimic', 'dragon', 'hero'].includes(a.id));
          if (idx >= 0) runArcs[idx] = reqArc; else runArcs.push(reqArc);
        }
      }
    });
  }
  if (pinnedProject && pinnedProject !== 'random' && !runArcs.some(a => a.id === pinnedProject)) {
    const pinArc = ARCS.find(a => a.id === pinnedProject);
    if (pinArc) {
      const idx = runArcs.findIndex(a => a.pool === pinArc.pool && a.id !== 'mimic');
      if (idx >= 0) runArcs[idx] = pinArc; else runArcs.push(pinArc);
    }
  }
  // 檔案櫃「下次先來」：指定的那條一定抽到，而且排在前面
  const wish = !isFirstRun && !isDailySeed && ARCS.find(a => a.id === loadOffice().wish && arcOpen(a));
  if (wish) {
    if (!runArcs.includes(wish)) runArcs[runArcs.map(a => a.pool === wish.pool && a.id !== pinnedProject).lastIndexOf(true)] = wish;
    loadOffice().wish = null;
    saveOffice();
  }
  const ids = new Set(runArcs.map(a => a.id));
  const availGoals = GOALS.filter(g => (!g.need || ids.has(g.need)) && !(isDailySeed && g.id === 'orders'));  // 特勤沒有魔王指令
  const instGoals = rng.shuffle(availGoals.filter(g => g.instant));
  const endGoals = rng.shuffle(availGoals.filter(g => !g.instant));
  const goals = [...instGoals.slice(0, 2), ...endGoals.slice(0, 1)];
  while (goals.length < 3 && instGoals.length > 2) goals.push(instGoals.pop());
  // 第一局（結訓局）不發委託，先專心學審單、抓詐保、蓋條款章
  if (isFirstRun) goals.length = 0;
  const term = isFirstRun || isDailySeed ? 1 : termLog().n;
  const deal = isFirstRun || isDailySeed ? [] : dealAt(term);
  // 2026-12-19：刪掉保單、加上牽連後老手過關率 38% → 66%，所以保戶少 1、第一個週五 10G → 12G，回到約 42%（同日加了請魔物幫忙與 12 張牽連，再 → 13G）；特勤的目標另外訂，不動
  const extraC = isFirstRun ? 3 : (seedOverride || '').startsWith('daily-') ? 2 : 1;
  state = {
    rng, m: isFirstRun ? { ...START, g: START.g + 3, c: START.c + extraC } : { ...START, g: START.g + 1, c: START.c + extraC }, memeN: 0, gate: GATE_START + (deal.includes('early') ? 1 : 0), flags: {}, learned: new Set(), claimedGoals: new Set(),
    relics: [], skullLeft: 0, abacusLeft: 0, piggyCount: 0, clauseLeft: CLAUSE_WEEK, term, ban: deal.includes('read') ? termLog().ban : null, clauseKeys: {}, fakeWeek: 0, termDone: false,
    deal, aidLeft: aidOpen() && !isFirstRun && !isDailySeed ? 1 : 0, aidFor: null, says: {}, wish: wish ? wish.id : null,
    week: 1, day: 0, queue: [], over: false, waitingNext: false, canAdvanceAt: 0,
    lastSide: 'right', isFirstRun, rookieRun: isFirstRun, revived: false, endless: false, daily: false, dailyKey: null, dailyMod: null, runArcs, goals, news: null, usedNews: [], usedRares: new Set(),
    arcs: Object.fromEntries(runArcs.map(a => [a.id, { node: 'start', nextDay: 0, started: false, done: false, steps: 0, prev: null }])),
    bonds: {}, links: [], usedLinks: [], helpDay: -1, chatDay: -9,
    raidBag: [], fraudBag: [], rushBag: [], fraudDays: [], fraudsCaught: 0, fraudsPaid: 0, fraudsThisWeek: 0,
    denyTotal: 0, denyStreak: 0, denyByWho: {}, grudgeWho: null,
    raidsSeen: 0, raidsThisWeek: 0, directive: null, directivesDone: 0,
    weekStart: { ...START }, learnedThisWeek: 0, clauseUsedThisWeek: 0, clauseUsedTotal: 0,
    lastWeekNote: '', formNo: 0,
    weekOffer: null, weekPickedClause: null, holiday: holArcs.length ? hol.id : null,
    clients: rng.shuffle(CLIENT_POOL.filter(k => !['dragon', 'vampire'].includes(k))).slice(0, START.c + extraC)
  };
  ['endModal', 'weekModal', 'relicModal'].forEach(id => $(id).classList.add('hidden'));
  if ($('trayDrawer')) {
    $('trayDrawer').classList.add('hidden');
    $('trayDrawerBtn').classList.remove('open');
    $('trayDrawerBtn').setAttribute('aria-expanded', 'false');
    $('trayArrow').textContent = T('▾ 展開');
  }
  $('shutter').classList.add('closed');
  $('shutterSign').textContent = T('營業準備中');
  syncOnboardingUi();
  renderMeterText();
  renderGoals();
  renderMeters();
  renderRelics();
  renderProjects();
}

const dayIndex = () => (state.week - 1) * 5 + state.day;

// ---------- 2026-12-11 新玩法：守城回合、隔壁窗口同事 ----------
// 勇者第一次滿 10 不直接收攤：插入三波守城卡（派保戶頂或花錢擋），撐完勇者退回 5；每局一次
const SIEGE_WAVES = L([
  {
    text: '「破門啦！」勇者小隊踹開大門，第一波雜兵衝進大廳，櫃檯前一片混亂。',
    left: { label: '派保戶頂住', fx: { c: -1 }, stamp: 'neutral', after: '投保的魔物們手挽手堵住走廊，把雜兵推回門外。' },
    right: { label: '花錢請骷髏傭兵', fx: { g: -2 }, stamp: 'ok', after: '骷髏傭兵收了錢，拿盾牌把雜兵一個個敲回去。' }
  },
  {
    text: '第二波：法師在走廊放火球，理賠檔案燒得劈啪響！',
    left: { label: '派保戶滅火', fx: { c: -1 }, stamp: 'neutral', after: '史萊姆們撲上去把火悶熄，有一隻蒸發了一半，氣得退保。' },
    right: { label: '買防火結界', fx: { g: -2 }, stamp: 'ok', after: '結界撐住了火球，帳單也撐住了你的心臟。' }
  },
  {
    text: '最終波：勇者本人站到窗口前，拔劍指著你：「魔王在哪裡？」',
    left: { label: '全體保戶上前', fx: { c: -2 }, stamp: 'neutral', after: '所有保戶一起擠到窗口前，把勇者推出城外，一路滾下山坡。' },
    right: { label: '塞一筆遣散費', fx: { g: -3 }, stamp: 'ok', after: '勇者收下信封，嘟囔著「下次再來」，帶隊撤退了。' }
  }
]);
const MATE_TXT = L({
  steal: '隔壁窗口的會計骷髏探頭過來：「下一位 {0} 那件我幫你辦，抽點手續費。」',
  stealL: '我自己來', stealLA: '會計骷髏聳聳肩，喀啦喀啦地縮回隔壁。',
  stealR: '交給他辦', stealRA: '會計骷髏把 {0} 領走了。那件今天不歸你管。',
  dump: '隔壁窗口的史萊姆實習生把一張申請書推過來：「這件我搞不定……幫我辦，我請你喝黏液咖啡。」',
  dumpL: '推回去', dumpLA: '實習生黏答答地把申請書拖回去，哭得桌面都濕了。',
  dumpR: '收下', dumpRA: '實習生塞給你一杯黏液咖啡和一點零錢。那張申請書排到你的下一件。'
});
const MATE_OK = new Set(['arc', 'raid', 'fraud', 'rare']);
// 2026-12-11 最終決戰改三關：前兩關花保戶／現金／專案盟友換勇者下降，第三關才是原本的結局選擇
const finStep = it => !!it && it.kind === 'finale' && it.n > 0 && it.n < 3;
const FIN_ALLY = L({
  dragonAlly: '惡龍巴洛斯從山頂俯衝下來，一口火把攻城梯燒成了炭。',
  ghostSpy: '幽靈小姐溜進勇者營地，把他們的作戰地圖全部改成反的。',
  isekaiHired: '異世界轉生者翻開一本攻略本：「這關我打過，往左邊推就對了。」',
  heroClient: '投保的勇者站上城牆大喊：「我保了這家的險，別打了！」一半的隊員停手了。'
});
function finaleStep(n) {
  const { g, c } = state.m;
  if (n === 1) {
    const pals = friends();
    const left = pals.length >= FRIENDS_NEED
      ? { label: T('請你幫過的魔物來幫忙'), fx: { c: -1, t: -2 }, like: pals.slice(0, 4), stamp: 'ok', after: T('{0}第一個到，後面還跟著一排：「上次欠你的。」', WHO[pals[0]].name) }
      : c >= 5
      ? { label: T('拉起保戶防線'), fx: { c: -2, t: -1 }, stamp: 'neutral', after: T('投保的魔物們在城門口排成一列，勇者小隊被擋在護城河外。') }
      : { label: T('保戶太少，關緊城門'), fx: {}, stamp: 'deny', after: T('城門關上了。勇者在外面敲了一整晚，越敲越起勁。') };
    const right = g >= 9
      ? { label: T('花大錢加固城牆'), fx: { g: -6, t: -2 }, stamp: 'ok', after: T('城牆一夜之間厚了三倍，投石機全部就位。') }
      : (g >= 4
        ? { label: T('花錢請骷髏傭兵'), fx: { g: -3, t: -1 }, stamp: 'ok', after: T('骷髏傭兵收了錢，在城門口喀啦喀啦地排好陣型。') }
        : { label: T('沒錢，只能祈禱'), fx: {}, stamp: 'deny', after: T('你雙手合十。勇者沒有被感動。') });
    return { whoKey: 'hero', mood: 'angry', noVerify: true, text: T('決戰第一關：勇者小隊兵臨城門，城外黑壓壓一片。'), left, right };
  }
  const ally = Object.keys(FIN_ALLY).find(k => state.flags[k]);
  const left = ally
    ? { label: T('請出專案盟友'), fx: { t: -2 }, stamp: 'ok', after: FIN_ALLY[ally] }
    : (c >= 4
      ? { label: T('派保戶上城牆'), fx: { c: -1, t: -1 }, stamp: 'neutral', after: T('史萊姆們黏在城牆的破洞上，勇者的梯子一架就滑下去。') }
      : { label: T('自己扛沙包'), fx: {}, stamp: 'neutral', after: T('你扛了一整晚沙包。城牆沒倒，你的腰快倒了。') });
  const right = g >= 3
    ? { label: T('花錢補城牆'), fx: { g: -2, t: -1 }, stamp: 'ok', after: T('哥布林工匠連夜把破洞補好，順便多收了加班費。') }
    : { label: T('拆窗口的木板去補'), fx: {}, stamp: 'neutral', after: T('城牆補好了。理賠窗口少了一面牆，風好大。') };
  return { whoKey: 'hero', mood: 'angry', noVerify: true, text: ally ? T('決戰第二關：勇者在城牆上鑿洞——你談成的專案盟友趕來了！') : T('決戰第二關：勇者在城牆上鑿洞，法師的火球一顆接一顆。'), left, right };
}
function siegeCard(n) {
  const w = SIEGE_WAVES[n - 1] || SIEGE_WAVES[0];
  return { ...w, whoKey: 'hero', mood: n === 3 ? 'angry' : null, noVerify: true };
}
function mateCard(item) {
  if (item.v === 'steal') {
    const nx = state.queue[1];
    const nm = nx ? (WHO[cardOf(nx).whoKey] || { name: '？' }).name : '？';
    return {
      whoKey: 'accountant', noVerify: true, text: T(MATE_TXT.steal, nm),
      left: { label: MATE_TXT.stealL, fx: {}, stamp: 'neutral', after: MATE_TXT.stealLA },
      right: { label: MATE_TXT.stealR, fx: { g: -1 }, stamp: 'ok', after: T(MATE_TXT.stealRA, nm) }
    };
  }
  return {
    whoKey: 'intern', noVerify: true, text: MATE_TXT.dump,
    left: { label: MATE_TXT.dumpL, fx: {}, stamp: 'neutral', after: MATE_TXT.dumpLA },
    right: { label: MATE_TXT.dumpR, fx: { g: 1 }, stamp: 'ok', after: MATE_TXT.dumpRA }
  };
}
function drawRaid() {
  if (!state.raidBag.length) state.raidBag = sortLeastSeen(RAIDS, r => RAIDS.indexOf(r), 'raid', state.rng);
  const rCard = state.raidBag.shift();
  return rCard;
}
function startSiege() {
  state.sieged = true;
  state.inSiege = true;
  changeMeters({ t: 9 - state.m.t });
  state.queue.splice(state.queue[0] && state.queue[0].kind === 'finale' ? 0 : 0, 0,
    { kind: 'siege', n: 1 }, { kind: 'siege', n: 2 }, { kind: 'siege', n: 3 });
  SFX.crash();
  duckMusic(1200);
  return `<span class="cont siege-note">${T('▲ 勇者破門！撐過三波守城戰就能把他們趕出去（每局一次）。')}</span>`;
}
// ---------- 辦公桌小物配給單（含每次配給限 1 次重抽） ----------
function openRelicModal(isOnboarding, summaryHtml = '', rerolled = false, prevIds = []) {
  const owned = new Set(state.relics);
  const allUnowned = RELICS.filter(r => !owned.has(r.id) && relicOpen(r.id));
  const fresh = allUnowned.filter(r => !prevIds.includes(r.id));
  const avail = state.rng.shuffle(fresh.length >= 2 ? fresh : allUnowned);
  const count = (isOnboarding ? 3 : (state.lastDirectiveOk ? 3 : 2)) + (state.identity === 'veteran' && !isOnboarding ? 1 : 0);
  const picks = avail.slice(0, count);
  if (!picks.length) { isOnboarding ? startDay() : startWeek(); return; }
  // 派系：手上最多的那一派，配給單至少放一件同派的
  const mySch = ['audit', 'law', 'care'].filter(sc => schoolN(sc) >= 1).sort((a, b) => schoolN(b) - schoolN(a))[0];
  if (mySch && picks.length >= 2 && !picks.some(x => RELIC_SCHOOL[x.id] === mySch)) {
    const same = avail.find(x => RELIC_SCHOOL[x.id] === mySch && !picks.includes(x));
    if (same) picks[picks.length - 1] = same;
  }

  $('relicSummary').innerHTML = dirOnly(summaryHtml);
  const box = $('relicChoices'), openedAt = Date.now();
  box.innerHTML = '';
  picks.forEach(r => {
    const btn = document.createElement('button');
    btn.className = 'sh-relic';
    btn.type = 'button';
    const sc = RELIC_SCHOOL[r.id];
    let schHtml = '';
    if (sc) {
      const nth = schoolN(sc) + 1;
      const hint = nth === 2 ? SCHOOLS[sc].b2 : (nth === 3 ? SCHOOLS[sc].b3 : '');
      schHtml = `<em class="sch sch-${sc}">${T('{0}・第 {1} 件', SCHOOLS[sc].name, nth)}</em>${hint ? `<small class="sch-hint">${T('湊齊 {0} 件：{1}', nth, hint)}</small>` : ''}`;
    }
    btn.innerHTML = `<i>${RELIC_ICONS[r.id] || ''}</i><div><b>${r.name}</b>${schHtml}<p>${r.desc}</p></div>`;
    btn.addEventListener('click', () => {
      if (Date.now() - openedAt < 350) return;  // 整頁都是按鈕，剛打開的那一下可能是上一個畫面的連點
      if ($('relicModal').classList.contains('hidden')) return;  // 連點兩下只領一件
      state.relics.push(r.id);
      if (r.id === 'crowPerch' && state.m.t >= 5) changeMeters({ t: -1 });
      if (r.id === 'knife') changeMeters({ g: 1 });
      if (r.id === 'slimeCrown') changeMeters({ c: 1 });
      if (r.id === 'vipBell') changeMeters({ g: 1 });
      if (isOnboarding) {
        if (r.id === 'skull') state.skullLeft = 2;
        if (r.id === 'abacus') state.abacusLeft = 2;
        if (r.id === 'inkPad') state.clauseLeft += 2;
      }
      SFX.relic();
      $('relicModal').classList.add('hidden');
      renderRelics(r.id);
      if (isOnboarding) {
        setMusic('desk');
        startDay();
      } else {
        startWeek();
      }
    });
    box.appendChild(btn);
  });

  const rrBtn = $('relicRerollBtn');
  if (rrBtn) {
    const free = (state.freeRerolls || 0) > 0;
    const canReroll = (free || (!rerolled && PLATFORM.canAd())) && allUnowned.length > picks.length;
    rrBtn.classList.toggle('hidden', !canReroll);
    rrBtn.textContent = free ? T('免費重抽小物（剩 {0}）', state.freeRerolls) : PLATFORM.adLabel(T('總務處重抽小物'));
    rrBtn.onclick = () => {
      const again = () => { SFX.tick(); openRelicModal(isOnboarding, summaryHtml, true, picks.map(p => p.id)); };
      if ((state.freeRerolls || 0) > 0) { state.freeRerolls -= 1; again(); return; }
      PLATFORM.showRewardedAd('rerollRelic', again);
    };
  }
  $('relicModal').classList.remove('hidden');
  setMusic('paper');
  saveActiveRun('relic', { isOnboarding, summaryHtml });
}

function schoolSumHtml() {
  return ['audit', 'law', 'care'].filter(sc => schoolN(sc) >= 1).map(sc => {
    const n = schoolN(sc), S = SCHOOLS[sc];
    const tip = `${T('湊齊 {0} 件：{1}', 2, S.b2)}／${T('湊齊 {0} 件：{1}', 3, S.b3)}`;
    return `<span class="sch-sum sch-${sc}${n >= 2 ? ' live' : ''}" title="${esc(tip)}">${S.name} ${Math.min(n, 3)}/3</span>`;
  }).join('');
}
function renderRelics(popId = null) {
  const bar = $('relicBar');
  if (!state.relics.length) {
    bar.className = 'relic-bar empty';
    bar.innerHTML = esc(T('辦公桌空蕩蕩的（到職與週末結算可領取小物）'));
    updateTraySummary();
    return;
  }
  bar.className = 'relic-bar';
  bar.innerHTML = state.relics.map(id => {
    const r = RELICS.find(x => x.id === id);
    let badge = '';
    if (id === 'skull') badge = `<span class="rc-cnt">${state.skullLeft}/2</span>`;
    else if (id === 'abacus') badge = `<span class="rc-cnt">${state.abacusLeft}/2</span>`;
    else if (id === 'piggy') badge = `<span class="rc-cnt">${state.piggyCount}/2</span>`;
    return `<span class="relic-chip${id === popId ? ' pop' : ''}${RELIC_SCHOOL[id] ? ` sch-${RELIC_SCHOOL[id]}` : ''}" data-relic="${id}" title="${r.name}：${r.desc}">${RELIC_ICONS[id] || ''}<span>${r.name}</span>${badge}</span>`;
  }).join('') + schoolSumHtml();
  if (desk3d()) desk3d().syncRelics(state.relics);
  updateTraySummary();
}

// ---------- 週報風向預告與法務進修 ----------
function forecastClauses() {
  const keys = new Set();
  state.runArcs.forEach(a => {
    const st = state.arcs[a.id];
    if (st.done) return;
    Object.values(a.nodes).forEach(n => { if (n.clause) keys.add(n.clause.key); });
  });
  RAIDS.forEach(r => { if (r.clause) keys.add(r.clause.key); });
  keys.delete(state.ban);
  return [...keys].slice(0, 2).map(k => CLAUSES[k].name);
}

// ---------- 週與日 ----------
function startWeek() {
  // 無盡加班模式：若剩餘故事線不足 6 條，自動補進尚未玩過的故事線
  if (state.endless) {
    const alive = state.runArcs.filter(a => !state.arcs[a.id].done).length;
    if (alive < 6) {
      const usedIds = new Set(state.runArcs.map(a => a.id));
      const fresh = sortLeastSeen(ARCS.filter(a => !usedIds.has(a.id) && arcOpen(a)), a => a.id, 'arc', state.rng).slice(0, 8);
      if (fresh.length) {
        fresh.forEach(a => {
          state.runArcs.push(a);
          state.arcs[a.id] = { node: 'start', nextDay: 0, started: false, done: false, steps: 0, prev: null };
        });
      } else {
        // 全部 51 條都打完時，重置已結束的故事線繼續加班
        state.runArcs.forEach(a => {
          if (state.arcs[a.id].done) state.arcs[a.id] = { node: 'start', nextDay: 0, started: false, done: false, steps: 0, prev: null };
        });
      }
    }
  }
  state.directive = null;  // 指令只在第一週：第二週週五就是決戰，獎勵用不到
  const availNews = WEEK_NEWS.filter(n => !state.usedNews.includes(n.id) && n.id !== 'mood');
  const newsPool = sortLeastSeen(availNews.length ? availNews : WEEK_NEWS, n => n.id, 'news', state.rng);
  const holNews = isNextNews(state.news) && state.holiday && (OFFICE.HOLIDAYS.find(h => h.id === state.holiday) || {}).news;
  state.news = holNews || newsPool[0];
  state.usedNews.push(state.news.id);
  bumpSeen('news', [state.news.id]);
  state.weekStart = { ...state.m };
  state.learnedThisWeek = 0;
  state.clauseUsedThisWeek = 0;
  state.fraudsThisWeek = 0;
  state.raidsThisWeek = 0;
  state.day = 0;
  state.queue = [];
  state.skullLeft = hasRelic('skull') ? 2 : 0;
  state.abacusLeft = hasRelic('abacus') ? 2 : 0;
  state.clauseLeft = CLAUSE_WEEK + (hasRelic('inkPad') ? 2 : 0) + mod('clauseBonus') + (state.identity === 'auditor' ? 1 : 0);
  const fraudCnt = Math.min(5, (state.identity === 'auditor' ? 3 : 2) + mod('extraFraud'));
  state.fraudDays = state.rng.shuffle([0, 1, 2, 3, 4]).slice(0, fraudCnt);

  const n = state.news;
  $('wkDate').textContent = T('魔王曆 第 {0} 週・{1}', state.week, DAY_NAMES[0]);
  $('wkKicker').textContent = n.kicker;
  $('weekTitle').textContent = n.head;
  $('wkPhoto').innerHTML = newsPhoto(n.pics, n.bg, n.snow, n.props);
  const phaseHtml = state.endless
    ? `<p class="warn"><b>${T('【無盡模式・第 {0} 週】', state.week)}</b>${T('藍章和抓詐保都讓勇者 −1。')}</p>`
    : (state.week === WEEKS
      ? `<p class="warn"><b>${T('決戰週！')}</b>${T('勇者每晚 +1，{0}攻城。', DAY_NAMES[finalDay()])}</p>`
      : '');
  const fc = forecastClauses();
  const fcHtml = (state.week > 1 && fc.length) ? `<p><b>${T('本週理賠風向：')}</b>${fc.join('、')}</p>` : '';
  $('weekBody').innerHTML = `<p class="np-lead">${n.body}</p>${dirOnly(phaseHtml)}
    <div class="np-box directive"><b>${gateOn() ? T('這週不收修城費，錢拿去加固城門') : T('週五要交 {0}G 修城費', weekQuota())}</b></div>`;

  setupWeekClauseOffer();
  renderClausePicker();
  // 打開只看頭條、影響、修城費和要不要學條款；其餘收進「看全文」
  $('wkRest').innerHTML = `<p>${n.cap}</p>${dirOnly(state.lastWeekNote)}${fcHtml}<p class="np-tag">${T('魔物看的報紙・勇者不准看')}</p>`;
  $('weekMore').open = false;
  $('weekModal').classList.remove('hidden');
  $('weekModal').scrollTop = 0;
  setMusic('paper');
  renderTop();
  renderRelics();
  saveActiveRun('week');
}

function setupWeekClauseOffer() {
  const unlearned = Object.keys(CLAUSES).filter(k => !state.learned.has(k) && k !== state.ban);
  state.weekPickedClause = null;
  if (!unlearned.length) { state.weekOffer = null; return; }
  if (state.week === 1) {
    const picks = state.rng.shuffle(unlearned).slice(0, 2);
    state.weekOffer = { free: true, picks };
    state.weekPickedClause = picks[0];
  } else {
    state.weekOffer = { free: false, picks: [state.rng.pick(unlearned)] };
  }
}

function renderClausePicker() {
  const box = $('clausePicker');
  if (!state.weekOffer) { box.innerHTML = ''; return; }
  if (state.weekOffer.free) {
    box.innerHTML = `<p><b>${T('免費學 1 條，蓋藍章用')}</b></p>`;
    state.weekOffer.picks.forEach(k => {
      const b = document.createElement('button');
      b.className = `clause-btn${state.weekPickedClause === k ? ' on' : ''}`;
      b.innerHTML = `<b>${CLAUSES[k].name}</b>${state.weekPickedClause === k ? `<span>${CLAUSES[k].desc}</span>` : ''}`; // 只有選到的那條寫說明
      b.addEventListener('click', () => { state.weekPickedClause = k; SFX.tick(); renderClausePicker(); });
      box.appendChild(b);
    });
  } else {
    const k = state.weekOffer.picks[0];
    box.innerHTML = `<p><b>${T('法務部進修（選修）')}</b></p>`;
    [
      { k, name: dirOnly(T('進修「{0}」（現金 −1）', CLAUSES[k].name)), desc: CLAUSES[k].desc },
      { k: null, name: T('專心上班，暫不進修'), desc: '' }
    ].forEach(o => {
      const b = document.createElement('button');
      b.className = `clause-btn${state.weekPickedClause === o.k ? ' on' : ''}`;
      b.innerHTML = `<b>${o.name}</b>${o.desc && state.weekPickedClause === o.k ? `<span>${o.desc}</span>` : ''}`;
      b.addEventListener('click', () => { state.weekPickedClause = o.k; SFX.tick(); renderClausePicker(); });
      box.appendChild(b);
    });
  }
}

function beginWeek() {
  const notes = [];
  if (state.weekPickedClause) {
    if (!state.weekOffer.free) changeMeters({ g: -1 });
    state.learned.add(state.weekPickedClause);
    state.learnedThisWeek += 1;
    notes.push(T('學會條款「{0}」{1}。', CLAUSES[state.weekPickedClause].name, state.weekOffer.free ? '' : T('（現金 −1）')));
    checkInstantGoals();
  }
  if (mod('mondayT')) {
    changeMeters({ t: mod('mondayT') });
    if (state.news.mod.mondayT) notes.push(T('{0}：勇者出動量 {1}。', state.news.head, (state.news.mod.mondayT > 0 ? '+' : '') + state.news.mod.mondayT));
    if (dealMod('mondayT')) notes.push(T('{0}：勇者出動量 {1}。', ruleOf('pricey').name, String(dealMod('mondayT')).replace('-', '−')));
  }
  state.weekOpenNote = notes.length ? `<span class="night">${notes.join('<br>')}</span>` : '';
  if (checkLose()) { ending(state.loseKind, T('撐到第 {0} 週{1}。', state.week, DAY_NAMES[0])); return; }
  startDay();
}

// ---------- 窗口木簾與排隊魔物剪影 ----------
function openShutter(label) {
  $('shutterSign').textContent = label;
  $('shutter').classList.add('closed');
  setTimeout(() => {
    SFX.bell();
    SFX.shutter(true);
    $('shutter').classList.remove('closed');
  }, 160);
}
function closeShutter(label, done) {
  $('shutterSign').textContent = label;
  SFX.shutter(false);
  $('shutter').classList.add('closed');
  setTimeout(done, 260);
}
function renderQueueSilhouettes() {
  const rest = state.queue.slice(1);
  $('queueCount').textContent = T('排隊 {0}', rest.length);
  const box = $('queueSilhouettes');
  if (!rest.length) {
    box.innerHTML = `<span class="q-empty">${T('窗口外暫時無人排隊')}</span>`;
    return;
  }
  box.innerHTML = rest.slice(0, 5).map(item => {
    const key = item.kind === 'arc' ? (item.arc.nodes[state.arcs[item.arc.id].node].who || item.arc.who)
      : item.kind === 'finale' ? (finStep(item) ? 'hero' : 'king')
      : item.kind === 'siege' ? 'hero'
      : item.kind === 'mate' ? (item.v === 'steal' ? 'accountant' : 'intern')
      : (item.card && (item.card.who || (item.card.a && item.card.a.who))) || 'slime';
    return `<span class="q-sil">${portrait(key, null, 'stamp_lite')}</span>`;
  }).join('');
}

function startFirstWeekColdOpen() {
  window.GameReport?.start('normal', state.isFirstRun ? '第一輪' : '之後');
  if (!state.isFirstRun) {  // 第一局先專心學審單，不發指令
    state.directive = sortLeastSeen(DIRECTIVES, d => d.text, 'dir', state.rng)[0];
    bumpSeen('dir', [state.directive.text]);
  }
  const newsPool = sortLeastSeen(WEEK_NEWS.filter(n => state.directive || n.id !== 'mood'), n => n.id, 'news', state.rng);
  const holNews = state.holiday && (OFFICE.HOLIDAYS.find(h => h.id === state.holiday) || {}).news;
  const nx = state.isFirstRun ? null : takeNext();
  state.news = nx || holNews || newsPool[0];
  state.usedNews.push(state.news.id);
  if (!nx) bumpSeen('news', [state.news.id]);
  state.weekStart = { ...state.m };
  state.learnedThisWeek = 0;
  state.clauseUsedThisWeek = 0;
  state.fraudsThisWeek = 0;
  state.raidsThisWeek = 0;
  state.day = 0;
  state.queue = [];
  state.skullLeft = 0;
  state.abacusLeft = 0;
  state.clauseLeft = CLAUSE_WEEK + mod('clauseBonus') + (state.identity === 'auditor' ? 1 : 0);
  const fraudCnt = Math.min(5, (state.identity === 'auditor' ? 3 : 2) + mod('extraFraud'));
  if (state.isFirstRun) {
    // 新手第 1 局：第 1 天先純粹享受喜劇審單，第 2 天才出現第一隻詐保騙子
    state.fraudDays = [1, 3];
  } else {
    state.fraudDays = state.rng.shuffle([0, 1, 2, 3, 4]).slice(0, fraudCnt);
  }

  // 免費發放 1 條職前條款，讓新手第 1 週就能體驗主動蓋藍章
  const k = state.isFirstRun ? 'K3' : state.rng.pick(Object.keys(CLAUSES).filter(x => x !== state.ban));
  state.learned.add(k);
  state.starterClause = k;
  if (!state.isFirstRun) state.learned.add(state.rng.pick(Object.keys(CLAUSES).filter(x => x !== k && x !== state.ban)));  // 2026-12-19：老手帶 2 條，藍章才有得選
  if (state.identity === 'chief') state.learned.add(state.rng.pick(Object.keys(CLAUSES).filter(x => !state.learned.has(x) && x !== state.ban)));
  const go = () => {
    if (mod('mondayT')) changeMeters({ t: mod('mondayT') });
    setMusic('desk');
    renderRelics();
    startDay(true);
    if (isNextNews(state.news)) showToast(state.news.kicker, state.news.head, `${state.news.body}<br>${T('只到這週五')}`, true, 3600);
    remindDirective();
  };
  go();
}

function syncOnboardingUi() {
  const app = document.querySelector('.app');
  if (!app || !state) return;
  app.classList.toggle('onboard-d1', !!(state.isFirstRun && state.week === 1 && state.day === 0));
  app.classList.toggle('onboard-d2', !!(state.isFirstRun && state.week === 1 && state.day === 1));
}

function startDay(isColdOpen = false) {
  syncOnboardingUi();
  const dm = state.dailyMod && state.dailyMod.fx;
  const di = dayIndex();
  const q = [];
  const curatedFirstDay = isColdOpen && state.isFirstRun;
  if (curatedFirstDay) {
    const firstRaid = RAIDS.find(r => r.first);  // 新玩家的第一張：要直白，不用諧音梗
    if (firstRaid) q.push({ kind: 'raid', card: firstRaid });
    ['dragon', 'hero'].forEach(aid => {
      const arc = state.runArcs.find(a => a.id === aid);
      if (arc) q.push({ kind: 'arc', arc });
    });
  } else {
  const ready = state.runArcs.filter(a => !state.arcs[a.id].done && state.arcs[a.id].nextDay <= di);
  const ordered = pool => {
    let list = ready.filter(a => a.pool === pool);
    if (di === 0) { const st = list.filter(a => STARTERS[pool].includes(a.id)); list = st.length || !state.daily ? st : list.slice(0, 1); }
    const isProj = a => !!PROJECTS[a.id];
    const ongoingProj = state.rng.shuffle(list.filter(a => state.arcs[a.id].started && isProj(a)));
    const ongoing = state.rng.shuffle(list.filter(a => state.arcs[a.id].started && !isProj(a)));
    const fresh = sortLeastSeen(list.filter(a => !state.arcs[a.id].started), a => a.id, 'arc', state.rng);  // 沒看過的故事線先來
    return [...ongoingProj, ...ongoing, ...fresh].sort((a, b) => (b.id === state.wish) - (a.id === state.wish));
  };
  const claims = ordered('claim');
  const events = ordered('event');
  const picks = [];
  const wantRush = ((dm && dm.rushEveryDay) || (state.week >= WEEKS && state.day < finalDay())) && RUSHES.length > 0;
  const arcLimit = wantRush ? 1 : 2;
  if (!picks.length && claims.length) picks.push(claims.shift());
  if (picks.length < arcLimit && events.length) picks.push(events.shift());
  const spare = [...claims, ...events];
  while (picks.length < arcLimit && spare.length) picks.push(spare.shift());
  state.rng.shuffle(picks).forEach(a => q.push({ kind: 'arc', arc: a }));
  if (wantRush) {
    if (!state.rushBag || !state.rushBag.length) state.rushBag = sortLeastSeen(RUSHES, r => r.id, 'rush', state.rng);
    const rCard = state.rushBag.shift();
    if (rCard) q.splice(state.rng.int(0, q.length), 0, { kind: 'rush', card: rCard });
  }

  // 無保單硬凹：每週隨機 2～3 天混入 1 張（首局第 1 天先純粹體驗審單，第 2 天必出 1 張教學抓詐保）
  const wantFraud = (dm && dm.fraudEveryDay)
    ? true
    : (state.isFirstRun && state.week === 1
      ? (state.day === 1)
      : (state.fraudDays.includes(state.day) && !isFinalDay()));
  if (wantFraud) {
    if (!state.fraudBag.length) state.fraudBag = sortLeastSeen(FRAUDS, f => FRAUDS.indexOf(f), 'fraud', state.rng);
    const imp = hasRule('fake') && state.fakeWeek !== state.week;  // 簽了「有人冒名頂替」，每週第一個騙子冒用名冊上的名字
    if (imp) state.fakeWeek = state.week;
    let fIdx = state.fraudBag.findIndex(f => state.clients.includes(f.who) === imp);
    if (fIdx < 0 && state.fraudBag.length) fIdx = 0;
    if (fIdx >= 0) {
      const fCard = state.fraudBag.splice(fIdx, 1)[0];
      q.splice(state.rng.int(0, q.length), 0, { kind: 'fraud', card: fCard, imp });
    }
  }

  for (let i = 0; i < raidCount(); i++) {
    if (!state.raidBag.length) state.raidBag = sortLeastSeen(RAIDS, r => RAIDS.indexOf(r), 'raid', state.rng);
    const rCard = state.raidBag.shift();
    q.splice(state.rng.int(0, q.length), 0, { kind: 'raid', card: rCard });
    state.raidsSeen += 1;
    state.raidsThisWeek += 1;
  }

  // 昨天的決定牽連到的魔物：一天最多一位
  const due = state.links.findIndex(x => x.day <= di);
  if (due >= 0 && !isFinalDay()) {
    const lk = state.links.splice(due, 1)[0];
    q.splice(state.rng.int(0, Math.min(1, q.length)), 0, { kind: 'link', id: lk.id, by: lk.by, label: lk.label });
  }

  // 簽了「魔物讀過合約了」：週二來一位把失效條款反過來用的
  if (hasRule('read') && di === 1 && TERMS.LOOPS[state.ban]) q.splice(state.rng.int(0, Math.min(1, q.length)), 0, { kind: 'loop', k: state.ban });

  // 條件觸發稀有事件（每局上限 3 件，單日最多插隊 1 件，平常抽不到）
  if (!isColdOpen && state.usedRares.size < 3 && !isFinalDay()) {
    const condOk = {
      lowG: state.m.g <= 2,
      highC: state.m.c >= 9,
      highT: state.m.t >= 7,
      frauds2: state.fraudsCaught >= 2,
      fooled: state.fraudsPaid >= 1,  // 真的賠給騙子過，牠才會回來自首
      clauses3: state.learned.size >= 3
    };
    const eligible = RARES.filter(r => !state.usedRares.has(r.id) && condOk[r.cond]);
    const picked = sortLeastSeen(eligible, r => r.id, 'rare', state.rng)[0];
    // 都看過了就少出現，不然同一種玩法每局都遇到同一張
    if (picked && (!loadSeen()[`rare:${picked.id}`] || state.rng.int(1, 100) <= 30)) {
      state.usedRares.add(picked.id);
      q.splice(state.rng.int(0, q.length), 0, { kind: 'rare', card: picked });
    }
  }
  }

  // 隔壁窗口同事：非新手局、第 2 天起，約四成的日子來一次（搶下一件，或丟一件給你）
  if (!isColdOpen && !state.rookieRun && dayIndex() >= 1 && q.length >= 2 && state.rng.int(1, 100) <= 40) {
    const stealAt = q.map((x, i) => (MATE_OK.has(x.kind) ? i : -1)).filter(i => i >= 0);
    const v = stealAt.length && state.rng.int(0, 1) === 0 ? 'steal' : 'dump';
    const at = v === 'steal' ? state.rng.pick(stealAt) : state.rng.int(0, q.length - 1);
    q.splice(at, 0, { kind: 'mate', v });
  }

  // 第 2 週、無盡模式或每日 VIP 特勤：指定 1 件 VIP 大單（妥善處理額外現金 +2G）
  if (((dm && dm.vipEveryDay) || ((state.week === 2 || state.endless) && (state.day === 1 || state.day === 3))) && q.length) {
    const target = q.find(x => x.kind === 'arc' || x.kind === 'fraud') || q[0];
    if (target) target.vip = true;
  }
  // 上一局留下的那位：第一天第一個上門，帶著上次的交情來
  const hk = !state.daily && !state.rookieRun && di === 0 ? loadOffice().hook : null;
  if (hk && HELP[hk.who] && (hk.s < 0 ? HOOKS.SORE : HOOKS.FOND)[hk.who]) {
    q.unshift({ kind: 'hook', who: hk.who, s: hk.s, label: hk.lang === LANG ? hk.label : '' });
    state.bonds[hk.who] = hk.s < 0 ? -1 : Math.max(1, state.bonds[hk.who] || 0);
  }
  // 2026-12-19 縮短一局：週一 2 件、平日 3 件、勇者 6 以上 4 件、決戰日 1 件＋決戰三關（今日特勤與無盡模式照舊）
  if (!state.daily && !state.endless && !curatedFirstDay) {
    const cap = isFinalDay() ? 1 : (state.day === 0 ? 2 : (state.m.t >= 6 ? 4 : 3));
    for (const kind of ['mate', 'raid', 'rare', 'rush', 'arc']) {
      for (let i = q.length - 1; i >= 0 && q.length > cap; i--) {
        if (q[i].kind !== kind) continue;
        const [cutItem] = q.splice(i, 1);
        if (kind === 'raid') { state.raidsSeen -= 1; state.raidsThisWeek -= 1; }
        if (kind === 'rare') state.usedRares.delete(cutItem.card.id);
      }
    }
  }
  // 主線申請書：第 2 天起打烊前最後一件，一局只問一次
  if (!state.daily && !state.rookieRun && !state.storyAsked && dayIndex() >= 1 && !isFinalDay() && storyPending()) {
    q.push({ kind: 'story', n: storyPending() });
  } else if (!state.daily && di >= (state.rookieRun ? 3 : 1) && di - state.chatDay >= 2 && !isFinalDay()) {
    // 下班後：隔天來一位找你聊天
    const ch = nextChat();
    if (ch) { q.push(ch); state.chatDay = di; }
  }
  const boardEl = document.querySelector('.board');
  if (boardEl) boardEl.classList.toggle('siege-week', state.week >= WEEKS || !!(dm && dm.rushEveryDay));
  if (desk3d()) desk3d().setSiegeMode(state.week >= WEEKS || !!(dm && dm.rushEveryDay));
  if (state.dailyMod) setBroadcast(`【今日特勤・${state.dailyMod.name}】${state.dailyMod.desc}`);
  else if (state.news) setBroadcast(`【廣播】${state.news.head}（${state.news.body}）`);

  if (isFinalDay()) q.push({ kind: 'finale', n: 1 }, { kind: 'finale', n: 2 }, { kind: 'finale', n: 3 });
  state.queue = q;
  // 裁紙刀、王冠：週五一開門就給，第一週趕得上繳修城費，第二週趕得上決戰（決戰提早到週四就週四給）
  if (isFinalDay() || state.day === 4) {
    const fridayCash = (id, text) => { changeMeters({ g: 1 }); showToast(RELICS.find(x => x.id === id).name, text); };
    if (hasRelic('knife')) fridayCash('knife', T('拆開一封信，裡面有現金'));
    if (hasRelic('slimeCrown') && state.m.c >= 6) fridayCash('slimeCrown', T('保戶滿 6 位，皇室送來分紅'));
  }
  if (state.day === 4) remindDirective();
  const shutterTitle = state.daily
    ? T('◆ 今日特勤・{0}【{1}】', DAY_NAMES[state.day], state.dailyMod.name)
    : (state.endless
      ? T('無盡模式・第 {0} 週{1}', state.week, DAY_NAMES[state.day])
      : (state.week === WEEKS
        ? T('第 2 週・{0}【戰前戒嚴】', DAY_NAMES[state.day])
        : T('第 {0} 週・{1} 開工', state.week, DAY_NAMES[state.day])));
  openShutter(shutterTitle);
  renderTop();
  showCard();
}

const directiveOk = () => !!state.directive && !!state.directive.check(state, weekQuota());
function remindDirective() {
  if (state.directive) showToast(T('魔王指令'), state.directive.text, T('達成的話，週五多一件小物可挑'), true, 3600);
}
// 週五交錢前判定：達成就多一件小物可挑，沒達成不罰
function judgeDirective() {
  if (!state.directive) { state.lastDirectiveOk = false; return ''; }
  const ok = state.lastDirectiveOk = directiveOk();
  if (!ok) return `<p>${T('魔王指令沒達成')}</p>`;
  state.directivesDone += 1;
  if (mod('directiveBonus')) changeMeters({ g: mod('directiveBonus') });
  return `<p class="good">${T('魔王指令達成！多一件小物可挑')}</p>`;
}

function endWeek() {
  const quota = weekQuota();
  if (state.m.g < quota) {
    state.over = true;
    state.loseKind = 'fired_quota';
    ending('fired_quota', T('第 {0} 週週五現金不足（{1}/{2}G）。', state.week, state.m.g, quota));
    return;
  }
  if (state.daily) {
    const surplus = state.m.g - quota;
    let extra = T('（練習，不列入紀錄）');
    if (!state.dailyPractice) {
      const log = loadDailyLog();
      log[state.dailyKey] = { r: 'win', s: surplus };
      saveDailyLog(log);
      const st = dailyStreak();
      const bonus = DAILY_BONUS + DAILY_STREAK_STEP * Math.min(Math.max(0, st - 1), DAILY_STREAK_CAP);
      const o = loadOffice(); o.cash += bonus; saveOffice();
      extra = T('特勤獎金 +{0}（連勤 {1} 天）', bonus, st);
    }
    state.over = true;
    playTone(700, 0.28);
    ending('daily_win', T('今日特勤（{0}・{1}）通關！繳清 {2}G 後結餘 {3}G。', state.dailyKey, state.dailyMod.name, quota, surplus) + extra);
    return;
  }
  const dirNote = judgeDirective();
  changeMeters({ g: -quota + 3 });
  checkInstantGoals();
  SFX.goal();
  let note = dirNote + `<p class="good">${T('★ 第 {0} 週繳清修城費 {1}G！城牆的洞補好了，下週少賠幾間房子：現金 +3G', state.week, quota)}</p>`;
  if (checkLose()) { ending(state.loseKind, T('撐到第 {0} 週{1}。', state.week, DAY_NAMES[Math.min(state.day, 4)])); return; }
  if (state.week < WEEKS || state.endless) {
    const baseUp = state.week >= 6 ? 4 : (state.rookieRun ? 2 : 3);
    const heroUp = Math.max(1, baseUp - (hasRelic('crowPerch') ? 1 : 0));
    changeMeters({ t: heroUp });
    note += `<p>${T('勇者升級：出動量 +{0}', heroUp)}${hasRelic('crowPerch') ? T('（公關烏鴉架減緩）') : ''}</p>`;
    if (checkLose()) { ending(state.loseKind, T('撐到第 {0} 週{1}。', state.week, DAY_NAMES[Math.min(state.day, 4)])); return; }
  }
  state.lastWeekNote = note;
  state.week += 1;
  openRelicModal(false, note);
}

// ---------- 卡片顯示與保戶名冊同步 ----------
function cardOf(item) {
  if (item.kind === 'raid' || item.kind === 'fraud' || item.kind === 'rare') return { ...item.card, whoKey: item.card.who };
  if (item.kind === 'rush') return { ...item.card, whoKey: item.card.a.who, noVerify: true };
  if (item.kind === 'siege') return siegeCard(item.n);
  if (item.kind === 'mate') return mateCard(item);
  if (item.kind === 'story') return storyCard(item.n);
  if (item.kind === 'chat') return chatCard(item);
  if (item.kind === 'hook') return hookCard(item);
  if (item.kind === 'link') { const lk = linkOf(item.id); return { ...lk, whoKey: lk.who, noVerify: true }; }
  if (item.kind === 'loop') { const c = TERMS.LOOPS[item.k]; return { ...c, whoKey: c.who }; }
  if (finStep(item)) return finaleStep(item.n);
  if (item.kind === 'finale') {
    if (storyFinal()) return { ...L(STORY.last), whoKey: STORY.last.who, noVerify: true };
    const calm = state.m.t <= CALM_T;  // 勇者幾乎沒人了，不能喊「打到城門口」
    return {
      whoKey: 'king', noVerify: true, mood: calm ? 'nervous' : 'shock',
      text: calm ? T('「外面忽然好安靜。勇者還會來嗎？我們先準備好！」') : T('「勇者小隊打到城門口了！保險公司有什麼對策？」'),
      left: { label: T('號召投保魔物保衛魔王城'), fx: {}, stamp: 'neutral', need: ['c', SHIELD_C] },
      right: { label: T('申請魔王城全額理賠'), fx: {}, stamp: 'ok', need: ['g', PAYOUT_G] }
    };
  }
  const a = item.arc;
  const node = a.nodes[state.arcs[a.id].node];
  return { ...node, whoKey: node.who || a.who };
}

// 確保所有合法來申請理賠的魔物，都能在上方保戶名冊裡找到頭像
// 鐵則：名冊上有＝保戶，名冊上沒有＝騙子。輪到騙子時若剛好有同類在名冊上，換成別的保戶
function dropFromRoster(whoKey) {
  const at = state.clients.indexOf(whoKey);
  if (at < 0) return;
  const other = CLIENT_POOL.find(k => !state.clients.includes(k));
  if (other) state.clients[at] = other; else state.clients.splice(at, 1);
  renderClients();
}
function ensureClientInRoster(whoKey) {
  if (!CLIENT_POOL.includes(whoKey) || state.m.c <= 0 || state.clients.includes(whoKey)) return;
  if (state.clients.length < state.m.c) {
    state.clients.push(whoKey);
  } else if (state.clients.length > 0) {
    state.clients[0] = whoKey;
  }
  renderClients();
}

function effective(card, side) {
  let opt = side === 'clause' ? { ...card.right, ...card.clause, learn: null, viaClause: true, next: card.clause.next !== undefined ? card.clause.next : card.right.next } : card[side];
  const fx = { ...(opt.fx || {}) };
  const dm = state.dailyMod && state.dailyMod.fx;
  const extraPay = mod('payExtra') + ((dm && dm.payExtra) || 0);
  const extraDeny = mod('denyExtra') + ((dm && dm.denyExtra) || 0);
  if (fx.g < 0 && extraPay) fx.g -= extraPay;
  if (fx.c < 0 && extraDeny) fx.c -= extraDeny;
  if (fx.c > 0 && mod('clientExtra')) fx.c += mod('clientExtra');
  return { ...opt, fx };
}

// 決戰最後一關：這個選項靠什麼、現在有多少／要多少。勇者沒來時不用比，只畫圖示
function needTag([k, n]) {
  const v = state.m[k], calm = state.m.t <= CALM_T;
  return `<span class="fx-tag fuzzy ${calm ? '' : v >= n ? 'pos' : 'neg'}" title="${METER_NAME[k]}"><svg class="fx-ico"><use href="#${METER_ICON[k]}"/></svg>${calm ? '' : `${v}/${n}`}</span>`;
}
function fxText(fx, opt = null) {
  if (opt && opt.need) return needTag(opt.need);
  // 已經到頂（保戶滿 10）或到底（勇者 0）就不畫箭頭，蓋下去也不會動
  const stuck = k => k !== 'g' && state && (fx[k] > 0 ? state.m[k] >= 10 : state.m[k] <= 0);
  const parts = ['g', 'c', 't'].filter(k => fx[k] && !stuck(k)).map(k => {
    const d = fx[k];
    const bad = k === 't' ? d > 0 : d < 0;
    const tone = bad ? 'neg' : 'pos';
    const dir = d > 0 ? '↑' : '↓';
    return `<span class="fx-tag fuzzy ${tone}" title="${T('{0}{1}', METER_NAME[k], d > 0 ? T('上升') : T('下降'))}"><svg class="fx-ico"><use href="#${METER_ICON[k]}"/></svg>${dir}</span>`;
  });
  if (hasRelic('inkPad') && opt && opt.learn && !state.learned.has(opt.learn)) {
    parts.push(`<span class="fx-tag law">${T('新判例')}</span>`);
  }
  return parts.length ? parts.join('') : `<span class="zero">${T('暫無異動')}</span>`;
}

function showCard() {
  if (state.over) return;
  const item = state.queue[0];
  if (!item) return;
  state.waitingNext = false;
  if (item.kind === 'finale' || item.kind === 'siege') setMusic('finale');
  else if (music.name === 'finale') setMusic(state.daily || state.week === WEEKS ? 'tense' : 'desk');
  const card = cardOf(item);
  markSeen(item);
  if (item.kind !== 'finale') {
    officeWho(card.whoKey, 's');
    if (item.kind === 'rush' && item.card.b) officeWho(item.card.b.who, 's');
  }
  if ((item.kind !== 'fraud' || item.imp) && (!card.noVerify || ['link', 'chat', 'hook'].includes(item.kind)) && CLIENT_POOL.includes(card.whoKey)) {
    ensureClientInRoster(card.whoKey);
  }
  if (item.kind === 'fraud' && !item.imp) dropFromRoster(card.whoKey);
  const isRush = item.kind === 'rush';
  const w = WHO[card.whoKey];
  const svg = portrait(card.whoKey, card.mood);
  if (svg) { $('cardAvatar').innerHTML = svg; $('cardAvatar').style.background = ''; }
  else { $('cardAvatar').textContent = w.glyph; $('cardAvatar').style.background = w.color; }

  state.formNo += 1;
  const susp = (item.kind === 'fraud' && hasRelic('lens')) ? `<span class="susp" title="${T('可疑墨漬')}">*</span>` : '';
  $('formNo').innerHTML = `No.${String(state.formNo).padStart(4, '0')}${susp}`;
  $('stamp').className = 'stamp';
  $('ghostStamp').style.opacity = '0';
  $('cardWho').textContent = w.name;
  $('cardText').textContent = card.text;
  $('cardAvatar').classList.toggle('hidden', isRush);
  $('cardWho').classList.toggle('hidden', isRush);
  $('cardText').classList.toggle('hidden', isRush);
  const rushEl = $('rushDual');
  if (rushEl) {
    if (isRush) {
      const missedTxt = T('逾期');
      const paneHtml = (p, sideKey) => {
        const pw = WHO[p.who] || { name: p.who, glyph: '?', color: '#888' };
        const psvg = portrait(p.who, p.mood) || `<span>${pw.glyph}</span>`;
        return `<div class="rush-pane" data-side="${sideKey}" data-missed-label="${missedTxt}"><div class="rush-av">${psvg}</div><div class="rush-who">${pw.name}</div><p class="rush-txt">${p.text}</p><span class="rush-miss">${T('放生：{0}', p.miss)}</span></div>`;
      };
      rushEl.innerHTML = paneHtml(card.a, 'left') + paneHtml(card.b, 'right');
      rushEl.classList.remove('hidden');
    } else {
      rushEl.innerHTML = '';
      rushEl.classList.add('hidden');
    }
  }
  renderQueueSilhouettes();
  pokeEnd();
  renderPeek();

  const prev = item.kind === 'arc' && state.arcs[item.arc.id].prev;
  $('cardPrev').classList.toggle('hidden', !prev && item.kind !== 'link');
  $('cardPrev').classList.toggle('cause', item.kind === 'link');
  if (item.kind === 'chat' && item.echo) {
    const c = CHATS.find(x => x.id === item.id);
    $('cardPrev').classList.remove('hidden');
    $('cardPrev').classList.add('cause');
    $('cardPrev').innerHTML = `<i>${portrait(c.who, null, 'stamp_lite')}</i><span>${esc(T('你之前對{0}說', WHO[c.who].name))}<b>${esc((item.echo === 'L' ? c.left : c.right).label)}</b></span>`;
  } else if (item.kind === 'hook') {
    $('cardPrev').classList.toggle('hidden', !item.label);
    $('cardPrev').classList.add('cause');
    if (item.label) $('cardPrev').innerHTML = `<i>${portrait(item.who, null, 'stamp_lite')}</i><span>${esc(T('你上次對{0}說', WHO[item.who].name))}<b>${esc(item.label)}</b></span>`;
  } else if (item.kind === 'link' && card.noCause) $('cardPrev').classList.add('hidden');
  else if (item.kind === 'link') $('cardPrev').innerHTML = `<i>${portrait(item.by, null, 'stamp_lite')}</i><span>${esc(T('你之前對{0}說', WHO[item.by].name))}<b>${esc(item.label || '')}</b></span>`;
  else $('cardPrev').textContent = prev ? T('上回　{0}・{1}', prev.who, prev.label) : '';

  const afterEl = $('cardAfter');
  if (state.weekOpenNote) {
    afterEl.innerHTML = dirOnly(state.weekOpenNote);
    afterEl.classList.remove('hidden');
    state.weekOpenNote = '';
  } else {
    afterEl.innerHTML = '';
    afterEl.classList.add('hidden');
  }

  const lockVerify = !!(state.isFirstRun && state.week === 1 && state.day === 0);
  const canVerify = !lockVerify && item.kind !== 'finale' && !card.noVerify && CLIENT_POOL.includes(card.whoKey);
  $('verifyBtn').classList.toggle('hidden', !canVerify);
  const clueEl = $('fraudClue');
  if (clueEl) {
    if (item.kind === 'fraud') {
      const clues = [
        {
          cls: 'clue-smudge',
          svg: '<svg width="42" height="24" viewBox="0 0 42 24" aria-hidden="true"><path d="M4 15 Q12 6 20 13 T36 10" fill="none" stroke="#3c281a" stroke-width="5.5" stroke-linecap="round" opacity=".32"/><ellipse cx="14" cy="13" rx="7" ry="4.5" fill="#412a1a" opacity=".24"/><circle cx="30" cy="11" r="2.8" fill="#412a1a" opacity=".28"/><path d="M9 14 L25 11" stroke="#f3ecdb" stroke-width="2.4" stroke-linecap="round" opacity=".75"/></svg>'
        },
        {
          cls: 'clue-expired',
          svg: '<svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="15" fill="none" stroke="#9e2a22" stroke-width="1.6" stroke-dasharray="9 3 5 2" opacity=".46"/><circle cx="19" cy="19" r="11.5" fill="none" stroke="#9e2a22" stroke-width="1" opacity=".4"/><path d="M8 15 H30 M8 23 H30" stroke="#9e2a22" stroke-width=".9" opacity=".38"/><text x="19" y="21.5" text-anchor="middle" font-size="6.8" font-weight="900" fill="#9e2a22" opacity=".48" font-family="serif">999.02</text></svg>'
        },
        {
          cls: 'clue-torn',
          svg: '<svg width="44" height="22" viewBox="0 0 44 22" aria-hidden="true"><path d="M3 4 L40 2 L38 7 L41 12 L37 18 L4 20 L6 14 L2 9 Z" fill="#e6d4ab" stroke="#6e4f2e" stroke-width="1" opacity=".82"/><path d="M9 9 H33 M11 13 H27" stroke="#6e4f2e" stroke-width="1" stroke-dasharray="3 2" opacity=".35"/></svg>'
        }
      ];
      const pick = clues[(state.formNo + state.day) % clues.length];
      clueEl.className = `fraud-clue ${pick.cls}${hasRelic('lens') ? ' lens-hint' : ''}${item.imp ? ' imp' : ''}`;
      clueEl.innerHTML = pick.svg;
      // 冒名的查名冊查不出來，痕跡要看得清楚：印在對話框右下角
      const tx = $('cardText');
      clueEl.style.top = item.imp ? `${tx.offsetTop + tx.offsetHeight - clueEl.offsetHeight + 4}px` : '';
      clueEl.title = hasRelic('lens') ? T('發現可疑痕跡！點擊直接拆穿詐保') : '';
    } else {
      clueEl.className = 'fraud-clue hidden';
      clueEl.innerHTML = '';
      clueEl.title = '';
    }
  }

  const left = effective(card, 'left');
  const right = effective(card, 'right');
  closePal();
  // 選項格上畫牠聽到之後的臉；不是魔物來申請的卡就不畫
  const canFace = (item.kind === 'arc' ? item.arc.pool === 'claim' : ['raid', 'fraud', 'loop', 'link', 'hook'].includes(item.kind)) && !!portrait(card.whoKey, 'happy');
  const neutral = opt => (opt.stamp || stampOf(opt.label || '')) === 'neutral';
  const face = (opt, mood) => {
    if (!canFace || (neutral(left) && neutral(right))) return '';
    if (neutral(opt)) mood = card.mood;
    else if ((opt.hate || []).includes(card.whoKey) || opt.fx.c < 0) mood = 'angry';
    else if ((opt.like || []).includes(card.whoKey) || opt.fx.c > 0) mood = 'happy';
    return `<i class="choice-face">${portrait(card.whoKey, mood)}</i>`;
  };
  const hideFx = item.kind === 'chat' || (item.kind === 'finale' && !finStep(item) && !card.left.need);
  $('leftBtn').innerHTML = `${face(left, 'angry')}<span class="lbl">← ${left.label}</span>${hideFx ? '' : `<span class="fx">${fxText(left.fx, left)}</span>`}`;
  $('rightBtn').innerHTML = `${face(right, 'happy')}<span class="lbl">${right.label} →</span>${hideFx ? '' : `<span class="fx">${fxText(right.fx, right)}</span>`}`;

  const internOk = (state.internLeft || 0) > 0 && ['arc', 'raid', 'fraud', 'rare'].includes(item.kind) && !(state.isFirstRun && state.week === 1);
  $('internBtn').classList.toggle('hidden', !internOk);
  if (internOk) $('internBtn').textContent = T('交給實習生代辦（剩 {0}）', state.internLeft);
  // 藍章：一週就幾次，蓋了不用賠、還賺一點錢，但那位魔物會記在心裡
  const cs = clauseState(card), hasClause = cs === 'ok';
  $('clauseBtn').classList.toggle('hidden', !cs);
  $('clauseBtn').disabled = !hasClause;
  if (hasClause) {
    const sore = CLIENT_POOL.includes(card.whoKey) ? `<i class="clause-sore">${portrait(card.whoKey, 'angry', 'stamp_lite')}</i>` : '';
    $('clauseBtnTxt').innerHTML = `<em class="clause-tag">${T('藍章')}</em>${card.clause.label} <span class="clause-gain"><svg class="fx-ico"><use href="#i-gold"/></svg>↑</span>${sore}<b class="clause-left">${T('剩 {0} 次', state.clauseLeft)}</b>`;
  } else if (cs) $('clauseBtnTxt').textContent = cs === 'ban' ? T('「{0}」這一任沒用了', CLAUSES[card.clause.key].name) : T('這週的藍章用完了');

  $('leftBtn').disabled = false;
  $('rightBtn').disabled = false;
  $('actionArea').classList.remove('hidden');
  $('nextBar').classList.add('hidden');
  if (desk3d()) {
    desk3d().setClauseVisible(hasClause);
    desk3d().setStampsEnabled(true);
  }

  const kind = item.kind === 'arc' ? item.arc.pool : (item.kind === 'fraud' || item.kind === 'loop' ? 'claim' : item.kind === 'hook' ? 'link' : item.kind);
  $('kindTag').textContent = item.vip
    ? T('★ VIP 大單')
    : T({ loop: '鑽漏洞', chat: '下班後', link: '鄰居找上門', rare: '稀有突發', raid: '突襲理賠', rush: '◆ 雙案擠窗口', finale: '決戰', event: '魔界大小事', claim: '理賠申請', siege: '◆ 守城戰', story: '主線', mate: '隔壁窗口' }[item.kind === 'loop' ? 'loop' : kind]);
  if (item.kind === 'hook') $('kindTag').textContent = T('上次的事');
  if (item.kind === 'link' && card.tag) $('kindTag').textContent = card.tag;
  if (item.kind === 'story') $('kindTag').textContent = item.n > STORY.chapters.length ? T('第二部 {0}/{1}', item.n - STORY.chapters.length, STORY.sequel.length) : T('主線 {0}/{1}', item.n, STORY.chapters.length);
  if (item.kind === 'siege') $('kindTag').textContent = T('◆ 守城戰 {0}/3', item.n);
  $('kindTag').textContent = $('kindTag').textContent.replace(/^[◆★]\s*/, '');
  if (item.kind === 'finale') $('kindTag').textContent = T('決戰 {0}/3', item.n || 3);
  $('kindTag').className = `kind-tag ${item.vip ? 'vip' : kind}`;
  $('card').dataset.tone = kind;  // theme.css 依案件種類換牆壁顏色（詐保跟一般理賠同色，不洩底）

  const cardEl = $('card');
  cardEl.style.transform = '';
  cardEl.className = `card enter${item.vip ? ' vip-card' : ''}${isRush ? ' rush-card' : ''}`;
  // 新手第 1 天引導提示：直接點破「法務藍章」與「查無保戶」兩個核心爽點
  if (state.isFirstRun && state.week === 1 && state.day === 0 && afterEl.classList.contains('hidden')) {
    if (hasClause) {
      afterEl.innerHTML = `<span class="onboard-tip">${T('【新人提示】牠在鑽漏洞！試著按下方藍色「依條款」印章直接打臉，還能賺現金 +1！')}</span>`;
      afterEl.classList.remove('hidden');
    } else if (item.kind === 'fraud') {
      afterEl.innerHTML = `<span class="onboard-tip">${T('【新人提示】先掃一眼下面的「保戶名冊」——這隻魔物不在名單裡！點右上角「查無保戶」抓詐保拿獎金！')}</span>`;
      afterEl.classList.remove('hidden');
    }
  }
  SFX.paperSlide();
  renderTop();
  saveActiveRun('card');
  // 等卡片進場動畫結束再指位置
  const shown = item;
  setTimeout(() => {
    if (!state || state.queue[0] !== shown || state.waitingNext) return;
    if (gateOn() && item.kind !== 'finale' && !store.get(COACH_KEY + 'gate')) coach('gate');
    else if (item.kind === 'fraud' && canVerify && !item.imp) coach('fraud', card);
    else if (item.imp && canVerify) coach('fake');
    else if (hasClause) coach('stamp');
    else if (isRush) coach('rush');
    else if (item.kind === 'link' && !card.tag) tip('link');
    else if (item.kind === 'chat') tip('chat');
    else if (!state.isFirstRun && state.clients.some(canHelp)) tip('help', state.clients.find(canHelp));
    else if (['arc', 'raid'].includes(item.kind) && CLIENT_POOL.includes(card.whoKey)) coach('claim');
    if (!coachRun && !state.isFirstRun && POKE[card.whoKey] && !isRush) tip('poke');
  }, 650);
  if (item.kind === 'siege') {
    updateGuide(T('勇者破門了！撐過三波就能把他們趕出去：派保戶頂住，或花錢擋下來。'));
  } else if (isRush) {
    updateGuide(T('【圍城雙案】兩位魔物同時擠在窗口！只能優先救一邊，另一邊會直接逾期。'));
  } else if (hasClause) {
    updateGuide(T('對方在鑽漏洞！蓋藍章不用賠，但次數有限，牠也會生氣。'));
  } else if (state.isFirstRun && item.kind === 'fraud') {
    updateGuide(T('懷疑牠沒投保？看下方「保戶名冊」，沒在名單就按右上角「查無保戶」！'));
  } else if (state.isFirstRun && state.week === 1 && state.day <= 1) {
    updateGuide(IS_TOUCH
      ? T('卡片往左滑蓋「駁回」、往右滑蓋「核准」。箭頭朝上會變多，朝下會變少；紅的對你不利。')
      : T('按 ← 蓋「駁回」、按 → 蓋「核准」（也可以拖卡片）。箭頭朝上會變多，朝下會變少；紅的對你不利。'));
  } else {
    updateGuide('');
  }
}

// ---------- 任職書與現場教學（每種只教一次，設定裡可以重看） ----------
const COACH_KEY = 'monsterDesk.coach.';
let coachRun = null;
const COACH = {
  claim: () => [
    { on: '#choices', t: T('左邊不賠，右邊賠。小圖示是會變動的項目，箭頭朝上變多、朝下變少。') }
  ],
  result: () => [
    { on: '.hud-meters', t: T('蓋完章，現金、保戶、勇者會馬上變動。週五要交修城費，先把現金存滿！') }
  ],
  fraud: c => [
    { on: '.clients-row', t: T('名冊上找不到{0}！沒付過保費，是來騙錢的。', WHO[c.whoKey].name) },
    { on: '#verifyBtn', t: T('按「查無保戶」拆穿牠，還能收罰金。名冊上有的別按，會氣走保戶。') }
  ],
  fake: () => [
    { on: '#fraudClue', t: T('名冊上有牠，可是申請書上有這種痕跡：是冒名的。') },
    { on: '#verifyBtn', t: T('一樣按「查無保戶」拆穿。真的保戶，申請書不會有痕跡。') }
  ],
  stamp: () => [{ on: '#clauseBtn', t: T('牠在鑽合約漏洞！蓋藍章擋回去，不用賠還能賺一點。還剩幾次寫在右邊，用完要等下週。牠也會生你的氣。') }],
  gate: () => [{ on: '#gateBar', t: T('決戰那天，城門要比勇者高，不然保戶會被打跑。現金可以隨時拿來加固。') }],
  link: () => [
    { on: '.clients-row', t: T('名冊上有愛心的，記得你幫過牠；有驚嘆號的還在生氣。決戰那天，有愛心的會來幫忙。') }
  ],
  poke: () => [{ on: '#cardAvatar', t: T('點一下魔物，牠會理你。') }],
  chat: () => [{ on: '#cardAvatar', t: T('下班後，魔物會來找你聊天。怎麼回答都可以，牠們會記得。') }],
  help: k => [{ on: '.clients-row', hit: k, t: T('{0}欠你一份情。點牠，可以請牠幫一次忙，一天一次。用掉以後，決戰就少一位來幫你。', WHO[k].name) }],
  aid: () => [{ on: '#aidBtn', t: T('規定不能賠，但可以補牠一枚急難金，牠就不退保。一局一次。') }],
  rush: () => [{ on: '#rushDual', t: T('兩個同時擠進來，只能先辦一個，另一個會逾期。') }]
};
function coach(id, card = null) {
  if (coachRun || !state || state.over || store.get(COACH_KEY + id)) return;
  store.set(COACH_KEY + id, '1');
  state.tipDay = dayIndex();
  coachRun = { steps: COACH[id](card), n: 0 };
  drawCoach();
}
// 不知道也玩得下去的（人情、聊天、點魔物、請幫忙）：新人第一週不講，之後當天沒教過別的才講
function tip(id, card = null) {
  if (!state || (state.rookieRun && state.week === 1) || state.tipDay === dayIndex() || store.get(COACH_KEY + id)) return;
  coach(id, card);
}
function endCoach() { coachRun = null; $('coach').classList.add('hidden'); document.querySelectorAll('.client.hit').forEach(e => e.classList.remove('hit')); }
function nextCoach() { if (!coachRun) return; SFX.tick(); coachRun.n += 1; if (coachRun.n >= coachRun.steps.length) endCoach(); else drawCoach(); }
function drawCoach() {
  const s = coachRun.steps[coachRun.n], target = document.querySelector(s.on);
  if (!target || !target.offsetWidth) { endCoach(); return; }
  document.querySelectorAll('.client.hit').forEach(e => e.classList.remove('hit'));
  if (s.hit) { const h = document.querySelector(`.client[data-who="${s.hit}"]`); if (h) h.classList.add('hit'); }
  const box = $('coach').parentElement.getBoundingClientRect(), r = target.getBoundingClientRect();
  const k = box.width / $('coach').parentElement.offsetWidth || 1;  // 畫面有縮放時換算回來
  const top = (r.top - box.top) / k, h = r.height / k;
  Object.assign($('coachHole').style, { left: `${(r.left - box.left) / k - 5}px`, top: `${top - 5}px`, width: `${r.width / k + 10}px`, height: `${h + 10}px` });
  $('coachText').textContent = s.t;
  $('coachStep').textContent = coachRun.steps.length > 1 ? `${coachRun.n + 1}/${coachRun.steps.length}` : '';
  $('coach').classList.remove('hidden');
  const bub = $('coachBub'), H = box.height / k, bh = bub.offsetHeight;
  const below = top + h + 18;
  bub.style.top = `${below + bh < H - 8 ? below : Math.max(8, top - bh - 18)}px`;
}
$('coach').addEventListener('click', e => { e.stopPropagation(); nextCoach(); });
// ---------- 漫畫播放器：開場、主線、決戰過場共用（點一下出一格，可略過） ----------
const PROLOGUE_KEY = 'monsterDesk.prologue';
let comicRun = null;
function openComic(pages, done = null) {
  if (!pages || !pages.length) { if (done) done(); return; }
  comicRun = { pages, done, page: 0, n: 0, at: 0 };
  $('prologue').classList.remove('hidden');
  drawComicPage();
}
function drawComicPage() {
  const at = (who, mood, x, y, z) => portrait(who, mood).replace('<svg viewBox', `<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox`);
  const pg = comicRun.pages[comicRun.page];
  $('proPage').className = `pro-page ${pg.grid}`;
  $('prologue').classList.toggle('full', !!pg.full);
  $('proPage').innerHTML = pg.panels.map(p =>
    `<div class="pro-panel ${p.bg || ''}">${p.art(at)}${p.cap ? `<p class="pro-cap">${esc(T(p.cap))}</p>` : ''}${(p.say || []).map(s => `<p class="pro-say ${s.at}"${s.pos ? ` style="${s.pos}"` : ''}>${s.wb ? esc(T(s.t)).replace(s.wb, `<wbr>${s.wb}`) : esc(T(s.t))}</p>`).join('')}</div>`).join('');
  comicRun.n = 0;
  nextPanel();
}
function nextPanel() {
  const now = Date.now();
  if (!comicRun || now - comicRun.at < 200) return;  // 連點不會一次跳過好幾格
  comicRun.at = now;
  const list = $('proPage').children;
  if (comicRun.n < list.length) { list[comicRun.n].classList.add('on'); comicRun.n += 1; SFX.tick(); return; }
  comicRun.page += 1;
  if (comicRun.page >= comicRun.pages.length) { endComic(); return; }
  comicRun.at = 0;
  drawComicPage();
}
function endComic() {
  if (!comicRun) return;
  const f = comicRun.done; comicRun = null;
  $('prologue').classList.add('hidden');
  $('proPage').innerHTML = '';
  if (f) f();
}
function openPrologue(done) { openComic(window.DESK_COMICS.prologueSolo, () => { store.set(PROLOGUE_KEY, '1'); if (done) done(); }); }
$('prologue').addEventListener('click', nextPanel);
$('proSkip').addEventListener('click', e => { e.stopPropagation(); SFX.tick(); endComic(); });

// ---------- 主線「金庫每天少一枚金幣」（內容在 story.js，進度存 monsterDesk.office 的 story） ----------
// seen 看過第幾章的漫畫、done 第幾章的申請書蓋過章、no 第六章被你駁回幾次、end 看過真結局
const STORY = window.DESK_STORY;
const chapterOf = n => [...STORY.chapters, ...STORY.sequel][n - 1];  // 第 7 章起是第二部，看過真結局才會播
function storyLog() {
  const o = loadOffice();
  if (!o.story || o.story.v !== STORY.v) o.story = { v: STORY.v, seen: 0, done: 0, no: 0, end: false };  // 主線重寫過就從頭播
  return o.story;
}
// 下一章能不能播：上一張申請書蓋完章，而且職級到了
function storyNext() {
  const s = storyLog(), n = s.seen + 1;
  if (n > STORY.chapters.length) return s.end && s.done === s.seen && chapterOf(n) ? n : 0;
  return s.done === s.seen && loadOffice().runs >= 1 && careerRank() >= n - 1 ? n : 0;
}
function playStory(done) {
  const n = storyNext();
  if (!n) { done(); return; }
  openComic(chapterOf(n).pages, () => { storyLog().seen = n; saveOffice(); done(); });
}
const storyPending = () => { const s = storyLog(); return s.done < s.seen ? s.seen : 0; };
const storyFinal = () => { const s = storyLog(); return s.done >= STORY.chapters.length && !s.end && !state.daily; };
function storyCard(n) {
  const c = chapterOf(n).card;
  return { ...L(c), text: T(c.again && storyLog().no ? c.again : c.text), whoKey: c.who, noVerify: true };
}
function storyStamped(n, side) {
  const s = storyLog();
  if (n === STORY.chapters.length && side === 'left') s.no += 1;  // 最後一章駁回了，魔王下一局再來問
  else s.done = Math.max(s.done, n);
  if (aidOpen() && n === STORY.chapters.length && !state.storyAsked) { state.aidLeft = 1; showToast(T('主線'), T('急難金'), T('以後一局可以用一次。')); }
  state.storyAsked = true;
  saveOffice();
}
// 第二部只在看過真結局以後才出現在檔案室
function ofStory() {
  const s = storyLog(), all = STORY.chapters.length;
  // 看過的是漫畫封面，還沒看的是「？」，只有下一章寫怎麼解鎖
  const cover = (id, mark, title, pages, ok, hint = '') => ok
    ? `<button type="button" class="or-cover" data-comic="${id}">${ART.cover(artAt, pages)}<i>${T(String(mark))}</i><b>${T(title)}</b></button>`
    : `<div class="or-cover lock">？${hint ? `<b>${hint}</b>` : ''}</div>`;
  const chaps = (list, base) => list.map((c, i) => {
    const n = base + i + 1;
    const hint = n !== s.seen + 1 ? '' : s.done < s.seen ? T('先處理上一章的申請書') : !base && careerRank() < i ? T('升到「{0}」', OFFICE.CAREER[i].title) : T('下次上班前');
    return cover(n, i + 1, c.title, c.pages, s.seen >= n, hint);
  }).join('');
  return `${orSec(T('金庫每天少一枚金幣'), `${Math.min(s.seen, all)}/${all}`)}<div class="or-covers">${cover('0', '序', '外地來的人', window.DESK_COMICS.prologue.slice(1), true)}${chaps(STORY.chapters, 0)}${cover('end', '終', '魔王的麵包店', STORY.finale, s.end, s.done >= all ? T('決戰時老實說他休假') : '')}</div>
    ${s.end ? `${orSec(T('魔王的弱點'), `${Math.max(0, s.seen - all)}/${STORY.sequel.length}`)}<div class="or-covers">${chaps(STORY.sequel, all)}</div>` : ''}`;
}

let letterDone = null;
function openLetter(done, again = false) {
  letterDone = done;
  $('letterKing').innerHTML = portrait('king', 'smug');
  $('letterGo').textContent = again ? T('知道了') : T('簽名到職');
  $('letterModal').classList.remove('hidden');
}
$('letterGo').addEventListener('click', () => {
  SFX.stamp('ok');
  $('letterModal').classList.add('hidden');
  const f = letterDone; letterDone = null;
  if (f) f();
});

// ---------- 套用遺物加成並執行選擇 ----------
function applyRelicModifiers(fx, opt, isFraudAction) {
  const notes = [];
  let popId = null;
  if (!isFraudAction && fx.g <= -2 && hasRelic('abacus') && state.abacusLeft > 0) {
    fx.g += 1;
    state.abacusLeft -= 1;
    popId = 'abacus';
    notes.push(T('【哥布林算盤】省下一些現金'));
  }
  if (!isFraudAction && fx.c < 0 && hasRelic('skull') && state.skullLeft > 0) {
    fx.c += 1;
    state.skullLeft -= 1;
    popId = 'skull';
    notes.push(T('【骷髏紙鎮】壓住文件，留住了差點退保的魔物'));
  }
  if (opt.viaClause && hasRelic('inkPad')) {
    fx.g = (fx.g || 0) + 1;
    popId = 'inkPad';
    notes.push(T('【雙層法務印泥】收取法務手續費：現金 +1'));
  }
  if (!isFraudAction && (fx.c || 0) > 0 && hasRelic('piggy')) {
    state.piggyCount += 1;
    if (state.piggyCount >= 2) {
      state.piggyCount = 0;
      fx.g = (fx.g || 0) + 1;
      popId = 'piggy';
      notes.push(T('【寶箱怪存錢筒】新保戶累積滿 2 次：現金 +1'));
    }
  }
  return { notes, popId };
}

function triggerShake() {
  const st = $('stage');
  st.classList.remove('shake');
  void st.offsetWidth;
  st.classList.add('shake');
}

function choose(side, stampPt = null) {
  if (state.waitingNext || state.sliding || state.over || !$('weekModal').classList.contains('hidden') || !$('introModal').classList.contains('hidden') || !$('relicModal').classList.contains('hidden')) return;
  const item = state.queue[0];
  if (!item) return;
  if (side === 'clause' && clauseState(cardOf(item)) !== 'ok') return;

  endCoach();
  pokeEnd();
  state.waitingNext = true;
  state.canAdvanceAt = performance.now() + 180;
  state.lastSide = side === 'left' ? 'left' : 'right';
  $('leftBtn').disabled = true;
  $('rightBtn').disabled = true;
  $('verifyBtn').classList.add('hidden');
  $('internBtn').classList.add('hidden');
  $('fraudClue').classList.add('hidden');
  const rRow = document.querySelector('.clients-row');
  if (rRow) rRow.classList.remove('roster-focus');
  $('actionArea').classList.add('hidden');
  $('ghostStamp').style.opacity = '0';
  showHint(null);
  triggerShake();
  if (desk3d()) {
    desk3d().setStampsEnabled(false);
    desk3d().setClauseVisible(false);
    if (side === 'left' || side === 'right' || side === 'clause') desk3d().triggerSlam(side);
  }

  const card = cardOf(item);
  if (item.kind === 'finale' && !finStep(item)) {
    const mood = reactMood(card, stampCard(card[side]));
    if (mood !== card.mood) { const svg = avatarSvg(card.whoKey, mood); if (svg) $('cardAvatar').innerHTML = svg; }
    SFX.stamp('ok');
    resolveFinaleText(side);
    return;
  }

  state.aidFor = null;
  const before = { ...state.m };
  let mid = null, payout = 0;
  holdMeters = true;
  let opt, storyHtml = '', metaHtml = '', stampKind, relicRes = { notes: [], popId: null }, popProjId = null;
  const special = item.kind === 'chat' || item.kind === 'story' || item.kind === 'siege' || item.kind === 'mate' || finStep(item);

  if (side === 'intern') {
    // 人事申請「實習生」：這件不歸你辦，沒有任何增減；故事線改天再來
    state.lastSide = 'right';
    const pal = state.helper;
    if (!pal) state.internLeft -= 1;
    stampKind = stampCard({ stamp: 'neutral' }, pal ? T('代班') : T('實習生代辦'), stampPt);
    state.helper = null;
    SFX.stamp('neutral');
    storyHtml = pal ? HELP[pal].after : T('史萊姆實習生把申請書捲走：「這件交給我！」');
    metaHtml = item.kind === 'arc' ? `<span class="cont">${T('這件事改天還會再來。')}</span>` : '';
  } else if (special) {
    opt = effective(card, side);
    if (item.kind === 'chat') { stampKind = opt.like ? 'ok' : 'neutral'; SFX.tick(); chatDone(item, side); (opt.like || []).forEach(k => bond(k, 1)); }
    else { stampKind = stampCard(opt, null, stampPt); SFX.stamp(stampKind); }
    const mood = item.kind === 'chat' ? (opt.like ? 'happy' : card.mood) : reactMood(card, stampKind);
    if (mood !== card.mood) { const svg = avatarSvg(card.whoKey, mood); if (svg) $('cardAvatar').innerHTML = svg; }
    changeMeters(opt.fx, null);
    if (opt.fx.g) SFX.coin(opt.fx.g);
    storyHtml = (opt.like ? bondHtml(opt) : '') + (opt.after || '');
    if (item.kind === 'siege' && item.n === 3 && state.m.g > 0 && state.m.c > 0) {
      state.inSiege = false;
      changeMeters({ t: 5 - state.m.t });
      SFX.goal();
      metaHtml += `<span class="learn">${T('【守城成功】勇者被趕出城外，回到 5。')}</span>`;
    }
    if (item.kind === 'finale' && item.n === 2 && state.m.g > 0 && state.m.c > 0) metaHtml += judgeGate();
    if (item.kind === 'story') storyStamped(item.n, side);
    if (item.kind === 'mate' && side === 'right') {
      if (item.v === 'steal' && state.queue[1] && MATE_OK.has(state.queue[1].kind)) state.queue.splice(1, 1);
      if (item.v === 'dump') { const rc = drawRaid(); if (rc) state.queue.splice(1, 0, { kind: 'raid', card: rc }); }
    }
  } else if (side === 'verify') {
    state.lastSide = 'left';
    const isFraud = item.kind === 'fraud';
    if (isFraud) {
      state.fraudsCaught += 1;
      officeWho(card.whoKey, 'c');
      state.fraudsThisWeek += 1;
      const dm = state.dailyMod && state.dailyMod.fx;
      const baseCash = (dm && dm.fraudCash) ? dm.fraudCash : 2;
      const bonus = hasRelic('lens') ? { g: baseCash + 1, t: -1 } : { g: baseCash };
      const fraudExtra = mod('fraudCash');
      if (fraudExtra) bonus.g += fraudExtra;
      if (schoolN('audit') >= 3) bonus.t = (bonus.t || 0) - 1;
      if (hasRule('fake')) bonus.g += 1;
      if (item.vip) bonus.g += 1;
      if (hasRelic('vipBell')) bonus.g += 1;
      opt = { fx: { ...bonus }, stamp: 'ok' };
      stampKind = stampCard({ stamp: 'ok' }, T('識破詐保！'), stampPt);
      SFX.stamp('fraud');
      const extraTag = item.vip ? T('・VIP加碼+1G') : '';
      storyHtml = item.imp ? T('「{0}本尊剛剛才來過。」對方的面具掉了，底下是別人。', WHO[card.whoKey].name) : card.caught || '';
      metaHtml = hasRelic('lens')
        ? `<span class="relic-trig">${T('【稽查放大鏡】抓包沒收罰金：現金 +3G・勇者 −1{0}（累計 {1} 件）', extraTag, state.fraudsCaught)}</span>`
        : `<span class="cl-note">${T('識破無保單！沒收罰金：現金 +2G{0}（累計 {1} 件）', extraTag, state.fraudsCaught)}</span>`;
      if (fraudExtra) metaHtml += `<span class="learn">${T('（稽查派加碼 +{0}G）', fraudExtra)}</span>`;
      if (schoolN('audit') >= 3) metaHtml += `<span class="learn">${T('【稽查派】抓詐傳開：勇者 −1')}</span>`;
      if (hasRelic('lens')) relicRes.popId = 'lens';
    } else {
      const dm = state.dailyMod && state.dailyMod.fx;
      opt = { fx: { c: (dm && dm.misjudgeC) || -1 }, stamp: 'deny' };
      stampKind = stampCard({ stamp: 'deny' }, T('誤判客訴'));
      SFX.stamp('deny');
      storyHtml = T('「我明明有保單！」對方氣得掏出保單拍在桌上，憤而退保。');
    }
    const mood = reactMood(card, isFraud ? 'clause' : 'deny');
    if (mood !== card.mood) { const svg = avatarSvg(card.whoKey, mood); if (svg) $('cardAvatar').innerHTML = svg; }
    changeMeters(opt.fx, card.whoKey);
    if (opt.fx.g) SFX.coin(opt.fx.g);
    if (item.kind === 'arc') state.arcs[item.arc.id].done = true;
  } else {
    opt = effective(card, side);
    if (side === 'right' && item.kind !== 'fraud' && item.kind !== 'rush') officeWho(card.whoKey, 'p');
    if (opt.viaClause) {
      officeUsed(opt.key);
      state.clauseUsedThisWeek += 1;
      state.clauseUsedTotal += 1;
      state.clauseLeft -= 1;
      state.clauseKeys[opt.key] = (state.clauseKeys[opt.key] || 0) + 1;
      opt.fx.g = (opt.fx.g || 0) + 1;
    }
    relicRes = applyRelicModifiers(opt.fx, opt, false);

    // 無保單者被正常處理時的特殊規則
    let fraudNote = '';
    if (item.kind === 'fraud') {
      if (side === 'left') {
        opt.fx = { t: 1 }; // 本來就沒保，駁回不會掉保戶；按鈕上的箭頭是騙子自己說的，不算數； 放跑詐保者會助長勇者氣焰
        fraudNote = `<span class="cont">${T('（放跑了無保單詐保者！街坊傳開，勇者 +1！）')}</span>`;
      } else if (side === 'right') {
        state.fraudsPaid += 1;
        opt.fx = { g: Math.min(opt.fx.g || 0, -3) }; // 沒保單也不會變成保戶； 白賠詐保重傷金庫
        fraudNote = `<span class="cont">${item.imp ? T('（事後對帳：來的是冒名的！這筆白賠了！）') : T('（事後對帳：下面的名冊根本沒有牠！這筆白賠了！）')}</span>`;
      }
    }

    stampKind = stampCard(opt, null, stampPt);
    SFX.stamp(stampKind);
    if (desk3d()) desk3d().flashLed(stampKind);
    if (item.kind === 'rush') {
      document.querySelectorAll('#rushDual .rush-pane').forEach(p => {
        const picked = p.dataset.side === side;
        p.classList.toggle('picked', picked);
        p.classList.toggle('missed', !picked);
      });
    } else {
      const mood = reactMood(card, stampKind);
      if (mood !== card.mood) { const svg = avatarSvg(card.whoKey, mood); if (svg) $('cardAvatar').innerHTML = svg; }
    }
    const isTalk = item.kind === 'link' || item.kind === 'hook';
    const leaver = item.kind === 'link' && opt.fx.c < 0 && opt.hate && opt.hate[0];  // 牽連牌退保的是不高興的那一位
    changeMeters(opt.fx, (item.kind === 'fraud' || item.kind === 'rush') ? null : leaver || card.whoKey);
    if (item.kind === 'link') { (opt.like || []).forEach(k => bond(k, 1)); (opt.hate || []).forEach(k => bond(k, -1)); }
    else if ((item.kind === 'raid' || item.kind === 'loop' || opt.viaClause || (item.kind === 'arc' && item.arc.pool === 'claim')) ) bond(card.whoKey, side === 'right' ? 1 : -1);
    if (item.kind === 'hook') {
      bond(item.who, opt.bond || 0);
      if (opt.skip && state.queue[1] && SKIP_OK.includes(state.queue[1].kind)) state.queue.splice(1, 1);
      const o = loadOffice();
      o.hookLast = { who: item.who, s: item.s };
      o.hook = null;
      saveOffice();
    }
    if (['arc', 'raid', 'loop', 'link', 'hook'].includes(item.kind)) {
      if (item.kind === 'link') { (opt.like || []).forEach(k => note1(k, 1, k === card.whoKey ? opt.label : '')); (opt.hate || []).forEach(k => note1(k, -1, k === card.whoKey ? opt.label : '')); }
      else if (item.kind !== 'arc' || item.arc.pool === 'claim') note1(card.whoKey, side === 'right' ? 1 : -1, opt.label);
      const gone = leaver || card.whoKey;
      if (side === 'left' && opt.fx.c < 0 && CLIENT_POOL.includes(gone)) state.aidFor = gone;
    }
    if (opt.fx.g) SFX.coin(opt.fx.g);
    let clauseBonusNote = '';
    if (item.kind === 'rush') {
      changeMeters({ g: 1 });
      clauseBonusNote = `<span class="learn">${T('【圍城搶辦】緊急分流完成：現金 +1G')}</span>`;
    } else if (opt.viaClause) {
      clauseBonusNote = `<span class="learn">${T('【白紙黑字】不用賠，現金 +1G')}</span>`;
      if (hasRelic('goldStamp')) {
        changeMeters({ t: -1 });
        relicRes.popId = 'goldStamp';
        clauseBonusNote += `<span class="relic-trig">${T('【純金大印章】這一聲夠響：勇者 −1')}</span>`;
      }
      if (schoolN('law') >= 3) {
        changeMeters({ t: -1 });
        clauseBonusNote += `<span class="learn">${T('【法務派】白紙黑字傳開：勇者 −1')}</span>`;
      }
    }
    if (item.kind === 'arc' && item.arc.pool === 'event' && hasRelic('memeBoard')) {
      state.memeN = (state.memeN || 0) + 1;
      if (state.memeN % 3 === 0) {
        changeMeters({ c: 1 });
        relicRes.popId = 'memeBoard';
        clauseBonusNote += `<span class="relic-trig">${T('【八卦佈告欄】八卦傳開了，有魔物來投保：保戶 +1')}</span>`;
      }
    }
    if (item.vip && item.kind !== 'fraud' && (side === 'right' || opt.viaClause)) {
      changeMeters({ g: hasRelic('vipBell') ? 3 : 2 });
      clauseBonusNote += `<span class="relic-trig">${opt.viaClause ? T('【★ VIP 加碼】額外入帳現金 +2G！') : T('【★ VIP 大單成案】額外入帳現金 +2G！')}</span>`;
    }
    if (opt.set) {
      const wasSet = !!state.flags[opt.set];
      state.flags[opt.set] = true;
      if (!wasSet) {
        const projEntry = Object.entries(PROJECTS).find(([, p]) => p.flag === opt.set);
        if (projEntry) {
          popProjId = projEntry[0];
          SFX.goal();
          showToast(T('專案成案'), T('「{0}」達成！', projEntry[1].name), T('將改寫最終結局'));
        }
      }
    }

    let denyWarn = '';
    if (!['finale', 'rush', 'fraud', 'link', 'hook'].includes(item.kind)) {
      if (side === 'left' && !opt.viaClause) {
        state.denyTotal = (state.denyTotal || 0) + 1;
        state.denyStreak = (state.denyStreak || 0) + 1;
        if (card.whoKey && WHO[card.whoKey]) {
          state.denyByWho = state.denyByWho || {};
          state.denyByWho[card.whoKey] = (state.denyByWho[card.whoKey] || 0) + 1;
        }
        const grudgeCard = RARES.find(r => r.id === 'rare_grudge');
        const boycottCard = RARES.find(r => r.id === 'rare_boycott');
        if (card.whoKey && state.denyByWho[card.whoKey] >= 2 && grudgeCard && !state.usedRares.has('rare_grudge')) {
          state.grudgeWho = card.whoKey;
          state.usedRares.add('rare_grudge');
          state.queue.splice(1, 0, { kind: 'rare', card: { ...grudgeCard, who: card.whoKey } });
          denyWarn = `<span class="cont">${T('▲ {0} 氣到記仇了，立刻衝回窗口算帳！', WHO[card.whoKey].name)}</span>`;
        } else if ((state.denyTotal >= 7 || state.denyStreak >= 4) && boycottCard && !state.usedRares.has('rare_boycott')) {
          state.usedRares.add('rare_boycott');
          state.queue.splice(1, 0, { kind: 'rare', card: boycottCard });
          denyWarn = `<span class="cont">${T('▲ 拒保太多引發公憤！魔物工會正朝窗口衝來！')}</span>`;
        }
      } else if (side === 'right' || opt.viaClause) {
        state.denyStreak = 0;
      }
    }

    storyHtml = opt.after || '';
    if (isTalk) storyHtml = bondHtml(opt) + storyHtml;
    else if (opt.viaClause && CLIENT_POOL.includes(card.whoKey)) storyHtml = bondHtml({ hate: [card.whoKey] }) + storyHtml;
    metaHtml = clientNote() + fraudNote + clauseBonusNote + denyWarn;
    if (relicRes.notes.length) metaHtml += relicRes.notes.map(t => `<span class="relic-trig">${t}</span>`).join('');
    if (opt.learn && opt.learn !== state.ban) {
      officeCase(opt.learn, item);
      if (!state.learned.has(opt.learn)) {
        state.learned.add(opt.learn);
        state.learnedThisWeek += 1;
        metaHtml += `<span class="learn">${T('被鑽漏洞了！學到新條款「{0}」，以後遇見可主動蓋藍章。', CLAUSES[opt.learn].name)}</span>`;
      } else if (!(hasRule('walk') && state.day === 2)) {
        metaHtml += `<span class="learn">${T('這類事件適用「{0}」，下次記得主動蓋藍章。', CLAUSES[opt.learn].name)}</span>`;
      }
    }
    if (item.kind === 'link' && opt.then) metaHtml += pushLink(linkOf(opt.then), card.whoKey, opt.label);
    if (item.kind === 'arc') {
      const st = state.arcs[item.arc.id];
      const hit = `${item.arc.id}.${st.node}.${side === 'left' ? 'L' : 'R'}`;
      const linked = side === 'clause' ? '' : pushLink(LINKS.find(x => x.on.includes(hit)), card.whoKey, opt.label);
      metaHtml += linked;
      markPath(item.arc.id, st.node, side);
      st.started = true;
      st.steps = (st.steps || 0) + 1;
      st.prev = { who: WHO[card.whoKey].name, label: opt.label };
      if (opt.next) {
        st.node = opt.next; st.nextDay = dayIndex() + 1;
        if (!linked) metaHtml += `<span class="cont">${T('這件事還沒完……')}</span>`;
        if (PROJECTS[item.arc.id] && !popProjId) popProjId = item.arc.id;
      } else { st.done = true; officeArcDone(item.arc.id); }
    }
  }

  state.queue.shift();
  if (state.m.t >= 10 && !state.sieged && state.m.g > 0 && state.m.c > 0) metaHtml += startSiege();
  const lost = checkLose();
  mid = { ...state.m };
  if (!lost && state.queue.length === 0) {
    const inc = income(), cost = upkeep(), net = inc - cost;
    const dm = state.dailyMod && state.dailyMod.fx;
    // 2026-12-04：原本第 1 週勇者晚上不動，整局勇者最高只到 5 → 第 1 週週四晚上也前進 1（週二也走的版本貪心策略 4/4 第 1 週就倒，太硬）（每日特勤照舊）
    const weekMarch = state.week >= 2 ? 1 : (!state.daily && (state.day === 3 || (state.day === 1 && hasRule('march'))) ? 1 : 0);
    const nightMarch = weekMarch + ((dm && dm.nightT) || 0);
    if (net) changeMeters({ g: net });
    if (nightMarch) changeMeters({ t: nightMarch });
    if (inc > 0) {
      payout = inc;
    }
    if (hasRule('walk') && state.day === 2) {
      const go = state.clients.filter(k => state.bonds[k] < 0).slice(0, Math.min(2, state.m.c - 1));
      go.forEach(k => { changeMeters({ c: -1 }, k); delete state.bonds[k]; });
      if (go.length) metaHtml += `<span class="cont">${T('還在生氣，退保了：{0}', go.map(k => WHO[k].name).join(/^(zh|ja)/.test(LANG) ? '、' : ', '))}</span>`;
    }
    if (state.m.t >= 10 && !state.sieged && state.m.g > 0 && state.m.c > 0) metaHtml += startSiege();
    const lostAtNight = checkLose();
    const dayName = DAY_NAMES[state.day];
    const quota = weekQuota();
    const quotaNote = gateOn() ? '' : state.m.g >= quota ? T('週五修城費已湊齊！') : T('週五還差 {0}G', quota - state.m.g);
    const nightBits = [net ? T('現金 {0}', net > 0 ? '↑' : '↓') : '', nightMarch ? T('勇者 +{0}', nightMarch) : '', quotaNote].filter(Boolean).join('　');
    metaHtml += `<span class="night"><b>${T('【{0}打烊】', dayName)}</b>${nightBits}</span>`;
    if (lostAtNight) metaHtml += `<span class="cont">${T('金庫見底了……準備收拾東西。')}</span>`;
  } else if (lost) {
    metaHtml += `<span class="cont">${T('糟糕，出大事了……')}</span>`;
  }

  const afterEl = $('cardAfter');
  holdMeters = false;
  afterEl.innerHTML = (side === 'intern' || item.kind === 'chat' ? '' : ledgerHtml(before, mid)) + (storyHtml ? `<div class="after-story">${dirOnly(storyHtml)}</div>` : '') + (metaHtml ? `<div class="after-meta">${dirOnly(metaHtml)}</div>` : '');
  afterEl.classList.remove('hidden');

  checkInstantGoals();
  renderTop();
  renderRelics(relicRes.popId);
  renderProjects(popProjId);
  renderGoals();
  playMeters(before, mid, payout);
  showNextBar();
  if (side !== 'intern' && item.kind !== 'chat') coach('result');
}

function resolveFinaleText(side) {
  state.finaleSide = side;
  const afterEl = $('cardAfter');
  afterEl.innerHTML = side === 'right' && storyFinal()
    ? T('勇者把劍收起來，問你村口怎麼走。')
    : side === 'left'
    ? T('你敲響了窗口的緊急鈴，號召所有投保魔物趕往城門口！')
    : state.m.t <= CALM_T ? T('你先把「全額理賠」的章蓋好，放在桌上備用。')
    : T('你蓋下「全額理賠」大章，打開金庫準備理賠魔王城的損失。');
  afterEl.classList.remove('hidden');
  state.queue.shift();
  const btn = $('nextBtn');
  btn.textContent = T('看看發生什麼事 →');
  btn.className = 'next-btn';
  $('nextBar').classList.remove('hidden');
  $('aidBtn').classList.add('hidden');
  updateGuide(T('下一位！後面還有一隻史萊姆在融化地毯。（點申請書或按空白鍵）'));
}

function showNextBar() {
  const btn = $('nextBtn');
  const rev = $('reviveBtn');
  if (rev) {
    const canRevive = state.over && state.loseKind && !state.revived && PLATFORM.canAd();
    rev.classList.toggle('hidden', !canRevive);
    if (canRevive) rev.textContent = PLATFORM.adLabel(T('向魔王求情復職'));
  }
  if (state.over) {
    btn.textContent = T('收拾東西離開窗口 →');
    btn.className = 'next-btn danger';
  } else if (state.queue.length > 0) {
    btn.textContent = T('下一件申請 →');
    btn.className = 'next-btn';
  } else if (state.day >= 4) {
    btn.textContent = T('週末結算 →');
    btn.className = 'next-btn';
  } else {
    btn.textContent = T('打烊收工，進入明天 →');
    btn.className = 'next-btn';
  }
  $('nextBar').classList.remove('hidden');
  showAid();  // 要等這一列出現，教學才框得到按鈕
  updateGuide(T('下一位！後面還有一隻史萊姆在融化地毯。（點申請書或按空白鍵）'));
}

function reviveRun(fromEndModal = false) {
  if (!state || !state.over || state.revived) return;
  PLATFORM.showRewardedAd('revive', () => {
    const wasQuota = state.loseKind === 'fired_quota';
    state.revived = true;
    state.over = false;
    state.loseKind = null;
    if (wasQuota) state.m.g = Math.max(state.m.g, weekQuota());
    if (state.m.g <= 0) state.m.g = 4;
    if (state.m.c <= 0) state.m.c = 3;
    if (state.m.t >= 10) state.m.t = 6;
    syncClients(null, 0);
    renderMeters({ g: 1, c: 1, t: -1 });
    renderMeterText();
    SFX.goal();
    showToast(T('魔王破例准假'), T('復職成功！危險指標已拉回安全值'), T('每局限用 1 次，請小心審單！'));
    if (fromEndModal) {
      $('endModal').classList.add('hidden');
      setMusic(state.week === WEEKS ? 'tense' : 'desk');
      if (wasQuota) endWeek();
      else if (state.queue.length) showCard();
      else startDay();
    } else {
      showNextBar();
    }
    saveActiveRun('card');
  });
}

function advanceCard() {
  if (!state.waitingNext || performance.now() < state.canAdvanceAt) return;
  state.waitingNext = false;
  state.sliding = true;  // 換頁中不收下一個章，否則連按會多跳一天
  $('nextBar').classList.add('hidden');
  SFX.paperSlide();
  $('card').className = `card ${state.lastSide === 'left' ? 'out-left' : 'out-right'}`;

  setTimeout(() => {
    state.sliding = false;
    if (state.finaleSide) {
      const side = state.finaleSide;
      state.finaleSide = null;
      finale(side);
      return;
    }
    if (state.over) {
      ending(state.loseKind, T('撐到第 {0} 週{1}。', state.week, DAY_NAMES[Math.min(state.day, 4)]));
      return;
    }
    if (state.queue.length > 0) {
      showCard();
      return;
    }
    closeShutter(T('{0}・本日打烊', DAY_NAMES[state.day]), () => {
      if (state.week === 1 && state.day === 0 && state.relics.length === 0 && !state.rookieRun) {
        state.day = 1;
        openRelicModal(true, `<p class="good">${T('撐過第一天沒變寶箱怪！總務處核發你的專屬文具。')}</p>`);
        return;
      }
      if (state.isFirstRun && state.week === 1 && state.day === 1) {
        store.set(ONBOARD_KEY, '1');
        state.isFirstRun = false;
      }
      state.day += 1;
      if (state.day >= 5) {
        endWeek();
        return;
      }
      startDay();
    });
  }, 200);
}

// 印章樣式（支援指定落章座標、紙張微震、印泥飛濺與手機微震動）
function spawnInkBurst(x, y, kind) {
  const box = $('inkBurst');
  if (!box) return;
  box.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const dot = document.createElement('span');
    const ang = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.5;
    const dist = 16 + Math.random() * 24;
    dot.className = `ink-dot ${kind}`;
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    dot.style.setProperty('--ix', `${Math.cos(ang) * dist}px`);
    dot.style.setProperty('--iy', `${Math.sin(ang) * dist}px`);
    box.appendChild(dot);
  }
}

function stampCard(opt, customText = null, point = null) {
  const kind = opt.viaClause ? 'clause' : (opt.stamp || stampOf(opt.label || ''));
  const text = customText || T({ clause: '依條款', deny: '駁回', ok: '核准', neutral: '已辦' }[kind]);
  if (desk3d()) desk3d().flashLed(kind);
  const cls = { clause: 'clause', deny: '', ok: 'ok', neutral: 'neutral' }[kind];
  const st = $('stamp');
  const cardEl = $('card');
  const rot = (-16 + Math.random() * 8).toFixed(1) + 'deg';
  st.style.setProperty('--srot', rot);
  let bx = cardEl ? cardEl.clientWidth - 64 : 280;
  let by = 114;
  if (point && cardEl) {
    bx = Math.max(58, Math.min(cardEl.clientWidth - 58, point.x));
    by = Math.max(58, Math.min(cardEl.clientHeight - 42, point.y));
    st.style.setProperty('--sx', `${bx}px`);
    st.style.setProperty('--sx-r', 'auto');
    st.style.setProperty('--sy', `${by}px`);
    st.style.setProperty('--stx', '-50%');
    st.style.setProperty('--sty', '-50%');
  } else {
    st.style.removeProperty('--sx');
    st.style.removeProperty('--sx-r');
    st.style.removeProperty('--sy');
    st.style.removeProperty('--stx');
    st.style.removeProperty('--sty');
  }
  st.textContent = text;
  const fan = state.helper || (OFFICE.DECOR.find(d => d.id === decorOn('stamp')) || {}).fan;  // 買來的章，印出來帶著那位魔物的臉
  if (fan) st.insertAdjacentHTML('afterbegin', `<i class="st-fan">${portrait(fan, 'happy', 'stamp_lite')}</i>`);
  st.className = `stamp ${cls}`;
  void st.offsetWidth;
  st.classList.add('show');
  if (cardEl) {
    cardEl.classList.remove('stamped-hit');
    void cardEl.offsetWidth;
    cardEl.classList.add('stamped-hit');
  }
  spawnInkBurst(bx, by, kind);
  // 2026-12-05：蓋章是這款的爽點——桌面跟著震一下、手機震動加重（兩段：落章＋回彈）
  const stage = $('stage');
  if (stage) { stage.classList.remove('stamp-shake'); void stage.offsetWidth; stage.classList.add('stamp-shake'); }
  try { if (navigator.vibrate) navigator.vibrate([28, 40, 12]); } catch (_) {}
  return kind;
}

function reactMood(card, kind) {
  const tough = ['angry', 'stern', 'smug'].includes(card.mood);
  if (card.whoKey === 'king') return { ok: 'smug', deny: 'angry', clause: 'stern' }[kind] || card.mood;
  if (kind === 'ok') return 'happy';
  if (kind === 'deny') return tough ? 'angry' : 'sad';
  if (kind === 'clause') return tough ? 'angry' : 'nervous';
  return card.mood;  // 中立選項不變臉
}

// ---------- 量表與投保魔物欄 ----------
function spawnDelta(k, d) {
  const meter = $(`m-${k}`).closest('.meter');
  if (!meter || !d) return;
  // 同一瞬間的多筆增減併成一個數字，不再疊在一起
  const old = meter.querySelector('.delta-pop');
  if (old) { if (performance.now() - Number(old.dataset.at) < 300) d += Number(old.dataset.d); old.remove(); }
  if (!d) return;
  const pop = document.createElement('span');
  pop.className = `delta-pop ${(k === 't' ? d < 0 : d > 0) ? 'pos' : 'neg'}`;
  pop.dataset.d = d; pop.dataset.at = performance.now();
  pop.textContent = d > 0 ? '↑' : '↓';
  meter.appendChild(pop);
  setTimeout(() => pop.remove(), 1500);
}
// 蓋章的增減與打烊的保費分兩段演：先看到這件案子的結果，再看到晚上入帳
let holdMeters = false, nightTimer = 0;
const meterDiff = (a, b) => { const o = {}; ['g', 'c', 't'].forEach(k => { if (a[k] !== b[k]) o[k] = b[k] - a[k]; }); return o; };
function paintMeters(m, diff) {
  const real = state.m;
  state.m = m;
  renderMeters(diff);
  state.m = real;
  Object.entries(diff).forEach(([k, d]) => spawnDelta(k, d));
}
function playMeters(before, mid, inc) {
  const run = state, end = { ...state.m };
  paintMeters(mid, meterDiff(before, mid));
  const night = meterDiff(mid, end);
  if (!Object.keys(night).length) { if (inc) playClosingPayout(inc); return; }
  nightTimer = setTimeout(() => {
    if (state !== run) return;
    paintMeters({ ...state.m }, night);
    if (inc) playClosingPayout(inc);
  }, 1100);
}
function ledgerHtml(a, b) {
  return `<div class="ledger">${['g', 'c', 't'].map(k => {
    const d = b[k] - a[k];
    const tone = !d ? 'same' : ((k === 't' ? d < 0 : d > 0) ? 'pos' : 'neg');
    return `<span class="${tone}" title="${METER_NAME[k]}"><svg><use href="#${METER_ICON[k]}"/></svg><b>${!d ? '－' : (d > 0 ? '↑' : '↓')}</b></span>`;
  }).join('')}</div>`;
}

function changeMeters(fx, src = null) {
  const changed = {};
  Object.entries(fx).forEach(([k, d]) => {
    if (!d) return;
    const was = state.m[k];
    state.m[k] = k === 'g'
      ? Math.max(0, state.m.g + d)
      : Math.max(0, Math.min(10, state.m[k] + d));
    changed[k] = d;
    if (!holdMeters) spawnDelta(k, state.m[k] - was);
  });
  syncClients(src, changed.c || 0);
  renderMeters(holdMeters ? {} : changed);
  renderMeterText();
}

function syncClients(src, d) {
  const list = state.clients;
  const before = list.slice();
  state.newClient = null;
  if (d > 0 && src && CLIENT_POOL.includes(src) && !list.includes(src)) { list.push(src); state.newClient = src; }
  if (d < 0 && src && list.includes(src)) list.splice(list.indexOf(src), 1);
  while (list.length < state.m.c) {
    const pool = CLIENT_POOL.filter(k => !list.includes(k));
    const k = pool.length ? state.rng.pick(pool) : CLIENT_POOL[0];
    list.push(k);
    state.newClient = state.newClient || k;
  }
  // 有人要走時，先走跟你沒交情的
  while (list.length > state.m.c) {
    const cold = list.filter(k => !(state.bonds[k] > 0));
    list.splice(list.indexOf(state.rng.pick(cold.length ? cold : list)), 1);
  }
  state.clientDelta = {
    added: list.filter(k => !before.includes(k) && k !== src),
    removed: before.filter(k => !list.includes(k) && k !== src)
  };
}

function clientNote() {
  const dl = state.clientDelta || { added: [], removed: [] };
  const names = ks => ks.map(k => WHO[k].name).join(/^(zh|ja)/.test(LANG) ? '、' : ', ');
  let html = '';
  if (dl.added.length) html += `<span class="cl-note cl-add">${T('新保戶：{0}', names(dl.added))}</span>`;
  if (dl.removed.length) html += `<span class="cl-note cl-del">${T('退保：{0}', names(dl.removed))}</span>`;
  return html;
}

function renderClients() {
  $('clients').innerHTML = state.clients.map(k =>
    `<span class="client${k === state.newClient ? ' new' : ''}${state.bonds[k] > 0 ? ' fond' : state.bonds[k] < 0 ? ' sore' : ''}" data-who="${k}" title="${WHO[k].name}">${portrait(k, null, 'stamp_lite')}</span>`).join('')
    || `<span class="muted">${T('沒有任何魔物投保')}</span>`;
}

function renderMeterText() {
  // 三格各回答一個問題：錢還差多少、每晚賺多少、勇者多近了
  const quota = weekQuota(), short = quota - state.m.g, net = income() - upkeep(), rc = raidCount();
  $('m-g').style.width = `${Math.min(100, (state.m.g / quota) * 100)}%`;
  $('cap-g').textContent = gateOn() ? '' : `/${quota}`;
  $('e-g').textContent = gateOn() ? T('可加固城門') : short > 0 ? T('週五還差 {0}', short) : T('週五夠交了');
  $('e-g').className = `effect${short > 0 && !gateOn() ? '' : ' pos'}`;
  $('e-g').title = gateOn() ? T('歸零就會被開除。') : T('週五打烊要交 {0}G 修城費，不夠就被開除。平常歸零也會被開除。', quota);
  $('e-c').textContent = net >= 0 ? (net ? T('每晚進帳') : T('每晚打平')) : T('每晚虧錢');
  $('e-c').className = `effect${net > 0 ? ' pos' : (net < 0 ? ' neg' : '')}`;
  $('e-c').title = T('保戶越多，每晚收越多保費。保戶跑光就倒閉。');
  $('e-t').textContent = rc ? T('每天突襲 {0} 件', rc) : T('滿 10 就輸');
  $('e-t').className = `effect${rc > 0 ? ' neg' : ''}`;
  $('e-t').title = mod('noRaids') ? T('這週不會突襲。滿 10 就打進公司，遊戲結束。') : T('{0} 以上每天都來突襲。滿 10 就打進公司，遊戲結束。', raidFrom());
  renderGate();
}
function renderMeters(changed = {}) {
  clearTimeout(nightTimer);
  ['g', 'c', 't'].forEach(k => {
    const v = state.m[k];
    const barPct = k === 'g' ? Math.min(100, (v / weekQuota()) * 100) : v * 10;
    $(`m-${k}`).style.width = `${barPct}%`;
    $(`v-${k}`).textContent = v;
    const meter = $(`m-${k}`).closest('.meter');
    meter.classList.remove('flash-up', 'flash-down');
    meter.classList.toggle('danger', k === 't' ? v >= 8 : v <= (k === 'g' ? 3 : 2));
    const d = changed[k];
    if (d) meter.classList.add((k === 't' ? d < 0 : d > 0) ? 'flash-up' : 'flash-down');
  });
  renderMeterText();
  renderClients();
  setTimeout(() => document.querySelectorAll('.meter').forEach(m => m.classList.remove('flash-up', 'flash-down')), 700);
}

function showHint(fx) {
  ['g', 'c', 't'].forEach(k => {
    const d = fx ? (fx[k] || 0) : 0;
    let cls = `hint${d ? (Math.abs(d) >= 2 ? ' big' : ' small') : ''}`;
    if (d) {
      const bad = k === 't' ? d > 0 : d < 0;
      cls += bad ? ' neg' : ' pos';
    }
    $(`h-${k}`).className = cls;
  });
}

function updateTraySummary() {
  const el = $('traySummary');
  if (!el || !state) return;
  const relics = (state.relics || []).length;
  const projs = Object.entries(PROJECTS).filter(([id, p]) => {
    const st = state.arcs[id];
    return !!state.flags[p.flag] || (st && st.started && !st.done);
  }).length + (state.flags.loanShark ? 1 : 0);
  const parts = [T('小物 {0}', relics)];
  if (projs > 0) parts.push(T('專案 {0}', projs));
  el.textContent = parts.join('・');
}

function renderGoals() {
  $('goalsMini').innerHTML = `<b>${T('本局委託')}</b>${state.goals.map(g => {
    const claimed = state.claimedGoals && state.claimedGoals.has(g.id);
    const ok = claimed || g.check(state);
    const cls = claimed ? 'claimed' : (ok ? 'done' : '');
    return `<span class="${cls}" title="${g.instant ? dirOnly(T('達成當下立即領獎：現金+1・藍章+1')) : T('決戰結束時判定')}">${g.text}</span>`;
  }).join('')}`;
  updateTraySummary();
}

function renderTop() {
  renderGate();
  renderCalendar();
  renderMeterText();
  $('directiveText').textContent = state.directive ? `${directiveOk() ? '✓ ' : ''}${T('魔王指令：{0}', state.directive.text)}` : '';
  $('newsMini').textContent = state.news ? (isNextNews(state.news) ? `${state.news.kicker}: ${state.news.body}` : T('本週新聞：{0}', state.news.body)) : '';
  const cl = state.learned.size
    ? T('法務藍章：這週剩 {0} 次，已學 {1} 條', state.clauseLeft, state.learned.size)
    : T('法務藍章：尚未學會任何條款');
  $('termLine').textContent = state.term >= 2 && !state.daily ? `${T('第 {0} 任', state.term)}：${(state.deal || []).map(id => ruleOf(id).name).join('、')}` : '';
  $('activeClause').textContent = dirOnly(cl);
  $('leftToday').textContent = T('今天還有 {0} 件', state.queue.length);
}

function renderCalendar() {
  const today = Math.min(state.day, 4);
  const el = $('calStrip');
  const days = T('一,二,三,四,五').split(',');
  const siege = !state.daily && !state.endless && state.week === WEEKS;
  const head = state.daily ? T('特勤') : T('第 {0} 週', state.week);
  el.innerHTML = `<b class="wk">${head}</b>` + days.map((d, i) =>
    `<span class="wd${i < today ? ' done' : ''}${i === today ? ' today' : ''}${i === (siege ? finalDay() : 4) ? ' fri' : ''}">${d}${siege ? (i === finalDay() ? `<em>${T('決戰')}</em>` : '') : i === 4 ? `<em>${T('交錢')}</em>` : ''}</span>`).join('');
  const label = `${head}・${DAY_NAMES[today]}`;
  el.title = label;
  el.setAttribute('aria-label', label);
}

// ---------- 結束 ----------
function checkLose() {
  let kind = null;
  if (state.m.g <= 0) kind = 'fired_g';
  else if (state.m.c <= 0) kind = 'fired_c';
  else if (state.m.t >= 10) kind = 'fired_t';
  if (kind && (state.inSiege || state.gateFail)) { kind = 'fired_t'; state.gateFail = false; }
  if (!kind) return false;
  state.over = true;
  state.loseKind = kind;
  return true;
}

function finale(side) {
  const { g, c, t } = state.m;  // 用玩家按下去時看到的數字判定
  const got = loadEndings();
  // 同時滿足多個劇情結局條件時，優先挑「尚未剪下」的結局，避免全結局收集互蓋
  const specials = [];
  if (state.flags.loanShark && g < 5) specials.push('loan');
  if (state.flags.heroClient) specials.push('client');
  if (state.flags.kingRetire && side === 'left') specials.push('retire');
  if (state.flags.dragonAlly && side === 'left') specials.push('dragon');
  if (state.flags.slimeIpo && c >= 6 && side === 'right') specials.push('ipo');
  if (state.flags.isekaiHired && side === 'right') specials.push('isekai');
  if (state.flags.ghostSpy && t <= 5) specials.push('sleepy');
  let kind;
  if (specials.length) {
    kind = specials.find(k => !got.has(k)) || specials[0];
  } else if (t <= CALM_T) kind = 'peace';
  else if (side === 'left') kind = c >= SHIELD_C ? 'shield' : 'flee';
  else kind = g >= PAYOUT_G ? 'payout' : 'broke';
  const truth = side === 'right' && storyFinal();
  if (truth) kind = 'retire';
  state.over = true;
  playTone(700, 0.28);
  // 先演一段過場，再看報紙；麵包店結局用主線的終章
  openComic(kind === 'retire' ? STORY.finale : window.DESK_COMICS.battlePage(side, kind), () => {
    if (truth) { storyLog().end = true; saveOffice(); }
    ending(kind, T('撐完了兩週。'));
  });
}

function loadEndings() {
  try { return new Set(JSON.parse(localStorage.getItem(SAVE_KEY) || '[]')); } catch (_) { return new Set(); }
}

// ---------- 報紙配圖 ----------
const PHOTO_BG = {
  castle: '<rect width="160" height="100" fill="#cfc6b0"/><path fill="#6a6258" d="M18 100V46h10v-8h6v8h8v-14h8v14h20V34l10-12 10 12v16h20V32h8v14h8v-8h6v8h10v54z"/><path fill="#4a443c" d="M74 100V74q6-8 12 0v26z"/><rect y="92" width="160" height="8" fill="#8a8170"/>',
  village: '<rect width="160" height="100" fill="#d6cfbb"/><path fill="#7a7062" d="M6 100V62l16-14 16 14v38zM44 100V70l12-10 12 10v30zM104 100V58l18-16 18 16v42zM138 100V72l11-9 11 9v28z"/><path fill="#4e473e" d="M18 100V84h8v16zM118 100V80h8v16z"/><rect y="94" width="160" height="6" fill="#958b78"/>',
  dungeon: '<rect width="160" height="100" fill="#8d8473"/><path fill="#a59b88" d="M0 0h38v14H0zM42 0h38v14H42zM84 0h38v14H84zM126 0h34v14h-34zM20 18h38v14H20zM62 18h38v14H62zM104 18h38v14h-38zM0 36h38v14H0zM42 36h38v14H42zM84 36h38v14H84zM126 36h34v14h-34zM20 54h38v14H20zM104 54h38v14h-38z"/><rect y="86" width="160" height="14" fill="#5e574c"/>',
  office: '<rect width="160" height="100" fill="#d8d0bc"/><rect x="18" y="10" width="44" height="40" fill="#f1ebdc" stroke="#5a5246" stroke-width="3"/><path stroke="#5a5246" stroke-width="2" d="M40 10v40M18 30h44"/><path fill="#9a8f7a" d="M104 8h40v52h-40z"/><path stroke="#6a604f" stroke-width="2" d="M104 22h40M104 36h40M104 50h40"/><rect y="78" width="160" height="22" fill="#7a6a54"/><rect y="76" width="160" height="4" fill="#5a4c3a"/>',
  gate: '<rect width="160" height="100" fill="#cbc2ac"/><path fill="#6e665a" d="M0 100V30h44v-8h8v8h56v-8h8v8h44v70z"/><path fill="#3e3932" d="M56 100V60q24-26 48 0v40z"/><path stroke="#6e665a" stroke-width="2" d="M64 52v48M72 46v54M80 44v56M88 46v54M96 52v48"/><rect y="94" width="160" height="6" fill="#8a8170"/>'
};
const MOOD_FX = {
  angry: (x, y, z) => `<g transform="translate(${x + z * .8} ${y + z * .12}) scale(${z / 60})" stroke="#c0392b" stroke-width="3" fill="none" stroke-linecap="round"><path d="M-6 -2 q4 0 4 -4 M2 -6 q0 4 4 4 M6 2 q-4 0 -4 4 M-2 6 q0 -4 -4 -4"/></g>`,
  stern: (x, y, z) => `<g transform="translate(${x + z * .5} ${y + z * .02}) scale(${z / 60})" stroke="#241c15" stroke-width="2" stroke-linecap="round"><path d="M-14 -2 l-4 -5 M0 -5 v-6 M14 -2 l4 -5"/></g>`,
  nervous: (x, y, z) => `<path transform="translate(${x + z * .82} ${y + z * .24}) scale(${z / 60})" d="M0 -7 q6 8 0 11 q-6 -3 0 -11 z" fill="#8fd0ff" stroke="#241c15" stroke-width="1.5"/>`,
  shock: (x, y, z) => `<g transform="translate(${x + z * .84} ${y + z * .12}) scale(${z / 60})" fill="#241c15"><path d="M-3 -11 h5 l-1.5 12 h-2 z"/><circle cx="-.5" cy="5" r="2.2"/><path d="M6 -8 h4 l-1.2 8 h-1.6 z"/></g>`,
  sleepy: (x, y, z) => `<g transform="translate(${x + z * .8} ${y + z * .1}) scale(${z / 60})" fill="none" stroke="#241c15" stroke-width="2"><path d="M-4 -2 h7 l-7 8 h7"/><path d="M6 -12 h5 l-5 6 h5"/></g>`,
  happy: (x, y, z) => `<g transform="translate(${x + z * .84} ${y + z * .14}) scale(${z / 60})" fill="#f5d35a" stroke="#241c15" stroke-width="1.2"><path d="M0 -8 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/><path transform="translate(-13 7) scale(.55)" d="M0 -8 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/></g>`,
  proud: (x, y, z) => `<g transform="translate(${x + z * .84} ${y + z * .14}) scale(${z / 60})" fill="#f5d35a" stroke="#241c15" stroke-width="1.2"><path d="M0 -8 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/></g>`,
  sad: (x, y, z) => `<g transform="translate(${x + z * .5} ${y + z * .02}) scale(${z / 60})" stroke="#5a6a8a" stroke-width="2" stroke-linecap="round"><path d="M-10 -4 v8 M-3 -6 v10 M4 -4 v8 M11 -6 v8"/></g>`,
};
const PHOTO_PROPS = {
  coins: () => [[14, 96], [22, 96], [30, 96], [18, 91], [26, 91], [22, 86], [120, 96], [128, 96], [136, 96], [144, 96], [124, 91], [132, 91], [140, 91], [128, 86], [136, 86], [132, 81]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.5" fill="#f5d35a" stroke="#241c15" stroke-width="1"/>`).join(''),
  blanket: () => `<path d="M42 100 Q42 84 60 80 Q80 88 100 80 Q118 84 118 100 Z" fill="#e2556b" stroke="#241c15" stroke-width="1.5"/><path d="M52 90 h56" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>`,
  mop: () => `<ellipse cx="70" cy="97" rx="40" ry="3" fill="#8fd0ff" opacity=".7"/><path d="M152 34 L132 90" stroke="#8a5a3a" stroke-width="3"/><path d="M122 88 h20 l4 9 h-28 z" fill="#d8ccb0" stroke="#241c15" stroke-width="1.2"/>`,
  papers: () => [[8, 84, -14], [26, 90, 10], [44, 80, -6], [104, 86, 16], [124, 80, -10], [142, 90, 8]]
    .map(([x, y, r]) => `<rect x="${x}" y="${y}" width="14" height="10" fill="#fff" stroke="#241c15" stroke-width="1" transform="rotate(${r} ${x + 7} ${y + 5})"/><path d="M${x + 3} ${y + 4} h8 M${x + 3} ${y + 7} h6" stroke="#241c15" stroke-width=".8" transform="rotate(${r} ${x + 7} ${y + 5})"/>`).join(''),
  fire: () => `<path d="M0 58 Q34 46 46 62 Q34 74 0 78 Z" fill="#ffb03b" stroke="#241c15" stroke-width="1.2"/><path d="M0 63 Q22 56 32 66 Q22 72 0 73 Z" fill="#ffe27a"/>`,
  ribbon: () => `<path d="M0 74 Q40 82 80 74 Q120 82 160 74" fill="none" stroke="#c0392b" stroke-width="4"/><path d="M74 68 l6 6 l6 -6 l-2 14 l-4 -6 l-4 6 z" fill="#c0392b" stroke="#241c15" stroke-width="1"/>`,
  bread: () => `<rect x="114" y="78" width="38" height="22" fill="#a5643a" stroke="#241c15" stroke-width="1.2"/><path d="M118 78 q6 -8 12 0 q6 -8 12 0 q6 -8 8 0" fill="#f0c890" stroke="#241c15" stroke-width="1.2"/><path d="M8 84 q12 -10 26 0 q-12 8 -26 0 z" fill="#e0a86a" stroke="#241c15" stroke-width="1.2"/>`,
};
function avatarSvg(key, mood) {
  const svg = portrait(key, mood);
  if (!svg || !MOOD_FX[mood]) return svg;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${svg.replace('<svg viewBox', '<svg x="0" y="0" width="100" height="100" viewBox')}${MOOD_FX[mood](0, 2, 96)}</svg>`;
}
function newsPhoto(pics, bg = 'castle', snow = false, props = []) {
  const n = pics.length;
  const size = n === 1 ? 76 : n === 2 ? 60 : 50;
  const gap = n === 1 ? 0 : 160 / (n + 1);
  const figs = pics.map((p, i) => {
    const [k, mood] = p.split(':');
    const cx = n === 1 ? 80 : gap * (i + 1);
    const x = cx - size / 2, y = 100 - size - 2 - (n > 1 && i % 2 ? 6 : 0);
    const fig = portrait(k, mood).replace('<svg viewBox', `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox`);
    return fig + (MOOD_FX[mood] ? MOOD_FX[mood](x, y, size) : '');
  }).join('');
  const front = (props || []).map(p => PHOTO_PROPS[p] ? PHOTO_PROPS[p]() : '').join('');
  const flakes = snow ? Array.from({ length: 24 }, (_, i) => `<rect x="${(i * 37) % 158}" y="${(i * 23) % 90}" width="2" height="2" fill="#fff"/>`).join('') : '';
  return `<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${PHOTO_BG[bg] || PHOTO_BG.castle}${figs}${front}${flakes}</svg>`;
}

const NEWS = L({
  fired_g: { kicker: '人事異動', head: '理賠專員因金庫見底遭撤職　即日起改任寶箱怪', pics: ['king:angry'], bg: 'castle', cap: '魔王受訪時表示：「保險公司是用來賺錢的。」' },
  fired_c: { kicker: '社會', head: '魔物集體退保　城門口抗議到深夜', pics: ['mimicUnion:angry', 'mimic:sad'], bg: 'gate', cap: '寶箱怪工會在城門口舉牌抗議。' },
  fired_t: { kicker: '突發', head: '勇者打進保險公司　檔案櫃全被打開', pics: ['hero:happy'], bg: 'office', cap: '勇者阿爾文在理賠窗口前留影。' },
  peace: { kicker: '頭條', head: '勇者困在新手村　理賠糾紛報告寫到第二週', pics: ['hero:nervous'], props: ['papers'], bg: 'village', cap: '勇者阿爾文：「表格怎麼這麼多。」' },
  client: { kicker: '頭條', head: '勇者臨陣折返　擔心打壞魔王城保費上漲', pics: ['hero:shock'], props: ['papers'], bg: 'gate', cap: '勇者阿爾文翻看自己的保單。' },
  shield: { kicker: '頭條', head: '投保魔物組人牆　「保單沒到期，魔王不能死」', pics: ['boss:stern', 'slime:angry', 'treant'], bg: 'gate', cap: '骷髏將軍站在人牆第一排。' },
  dragon: { kicker: '頭條', head: '惡龍一口火　勇者小隊被吹回新手村', pics: ['dragon:happy'], props: ['fire'], bg: 'gate', cap: '惡龍巴洛斯：「記得打八折。」' },
  sleepy: { kicker: '頭條', head: '勇者在城門口睡著　魔物輕手輕腳送回家', pics: ['ghost:smug', 'hero:sleepy'], bg: 'gate', cap: '幽靈小姐否認與此事有關。' },
  payout: { kicker: '財經', head: '魔王城全毀　全險理賠蓋新城還加裝電梯', pics: ['king:proud'], props: ['ribbon'], bg: 'castle', cap: '魔王在新城的電梯前剪綵。' },
  broke: { kicker: '財經', head: '魔王城與保險公司同日倒閉', pics: ['accountant:sad'], props: ['papers'], bg: 'office', cap: '會計骷髏：「帳本已經沒有洞可以補了。」' },
  flee: { kicker: '社會', head: '保衛魔王城只來三隻史萊姆　現已分裂成九隻申請理賠', pics: ['slime:nervous', 'slime:shock', 'slime:sad'], bg: 'gate', cap: '史萊姆一家在理賠窗口前排隊。' },
  isekai: { kicker: '頭條', head: '轉生業務員城門口推銷一小時　勇者小隊決定改天再來', pics: ['isekai:happy', 'hero:nervous'], bg: 'gate', cap: '轉生勇者遞出名片。' },
  retire: { kicker: '生活', head: '魔王週末開麵包店　勇者排隊買了一條', pics: ['king:happy'], props: ['bread'], bg: 'village', cap: '魔王推薦招牌：黑麥可頌。' },
  loan: { kicker: '財經', head: '地下錢莊接管保險公司　勇者進門反辦分期付款', pics: ['imp:smug', 'hero:shock'], props: ['coins'], bg: 'office', cap: '小惡魔：「年利率只要 666%，很划算吧？」' },
  ipo: { kicker: '財經', head: '史萊姆保險掛牌上市　勇者獲贈原始股決定先不拆城', pics: ['slime:proud', 'accountant:happy', 'hero:happy'], props: ['ribbon'], bg: 'gate', cap: '勇者阿爾文緊盯股價看板。' }
});

const ENDING_HINTS = L({
  fired_g: '小道消息：把公司金庫花到見底（現金歸零）。',
  fired_c: '小道消息：一直駁回直到最後一位魔物也退保。',
  fired_t: '小道消息：放任勇者出動量衝破 10。',
  peace: '小道消息：兩週結束時把勇者出動量壓到 2 以下。',
  client: '小道消息：勇者阿爾文上門投訴時，想辦法把他簽成保戶。',
  shield: '小道消息：養出 7 位以上保戶，決戰時號召魔物保衛魔王城。',
  dragon: '小道消息：跟惡龍巴洛斯打好關係簽下八折盟約，決戰時號召保戶。',
  sleepy: '小道消息：讓幽靈小姐入住勇者老家，並把勇者壓在 5 以下。',
  payout: '小道消息：現金留到 8 以上，決戰時選全額理賠。',
  broke: '小道消息：現金不到 8，決戰時硬選全額理賠。',
  flee: '小道消息：保戶少於 7 位時，決戰硬號召魔物守城。',
  isekai: '小道消息：錄用轉生勇者當業務員，決戰時選申請全額理賠。',
  retire: '小道消息：走完主線六章，決戰時說服勇者投保。',
  loan: '小道消息：現金見底時向地下錢莊借款，且結算時現金不足 5。',
  ipo: '小道消息：推動史萊姆保險上市、保戶 ≥ 6，決戰選全額理賠。'
});

function grade(kind, stars) {
  if (kind.startsWith('fired')) return T('丁（被開除）');
  if (state && state.rookieRun) return BAD_ENDS.has(kind) ? T('勉強結訓') : T('結訓合格');
  return T(['丙', '乙', '甲', '特優'][stars]);
}

// 印在格子和分享圖上的考績：去掉「（被開除）」那段
const gradeShort = () => (state.grade || '').replace(/\s*[（(].*$/, '');
// 沒被開除、但城或公司沒了的結局：不蓋「合格」
const BAD_ENDS = new Set(['loan', 'broke', 'flee']);
function ending(kind, sub) {
  if (state && !state.dailyPractice) window.GameReport?.end(!kind.startsWith('fired'), kind, `第 ${state.week} 週第 ${state.day + 1} 天`);
  if (state && state.daily && !state.dailyPractice && kind !== 'daily_win' && state.dailyKey) {
    const log = loadDailyLog();
    if (!log[state.dailyKey] || log[state.dailyKey].r === 'play') { log[state.dailyKey] = { r: 'fail' }; saveDailyLog(log); }
  }
  clearToasts();
  hideTapTip();
  clearActiveRun();
  PLATFORM.gameplayStop();
  if (!kind.startsWith('fired')) PLATFORM.happytime();
  const got = loadEndings();
  const isNew = !got.has(kind);
  got.add(kind);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify([...got])); } catch (_) {}
  const e = ENDINGS[kind];
  const n = NEWS[kind] || { kicker: T('頭條'), head: e.title, pics: ['king'], bg: 'castle', cap: '' };
  state.endingKind = kind;
  const unlocked = loadIds();
  const newlyUnlocked = IDENTITIES.filter(i => !unlocked.has(i.id) && (i.unlockCheck ? i.unlockCheck(kind, state) : i.unlock === kind));
  if (newlyUnlocked.length) {
    newlyUnlocked.forEach(i => unlocked.add(i.id));
    try { localStorage.setItem(ID_KEY, JSON.stringify([...unlocked])); } catch (_) {}
  }
  const unlockNote = newlyUnlocked.length ? `<div class="np-unlock">${T('拿到新的假履歷：')}<b>${newlyUnlocked.map(i => i.name).join('、')}</b><br>${T('在檔案室的「履歷」可以換')}</div>` : '';
  const done = state.goals.map(g => ({ g, ok: !kind.startsWith('fired') && g.check(state) }));
  const stars = done.filter(d => d.ok).length;
  state.grade = grade(kind, stars);
  if (!kind.startsWith('fired')) termWon();
  const officeNote = officeRunEnd(kind, isNew);
  const hol = state.holiday && OFFICE.HOLIDAYS.find(h => h.id === state.holiday);
  $('npBand').textContent = hol ? hol.band : T('號外');
  $('endModal').classList.toggle('holiday-ed', !!hol);
  $('npDate').textContent = T('魔王曆 第 {0} 週・{1}', state.week, DAY_NAMES[Math.min(state.day, 4)]);
  $('npKicker').textContent = n.kicker;
  $('endTitle').textContent = n.head.split('　')[0];
  $('npPhoto').innerHTML = newsPhoto(n.pics, n.bg, false, n.props);
  $('npCaption').textContent = n.cap;
  $('endDesc').textContent = e.desc;
  const { g, c, t } = state.m;
  const fired = kind.startsWith('fired');
  const tile = (lbl, val, cls = '') => `<div class="${cls}"><small>${lbl}</small><b>${val}</b></div>`;
  $('endTiles').innerHTML = (fired
    ? tile(T('撐到'), `${T('第 {0} 週', state.week)}<br>${DAY_NAMES[Math.min(state.day, 4)]}`)
    : tile(T('結餘'), `${g}G`))
    + tile(T('考績'), gradeShort(), fired ? 'bad' : 'good')
    + tile(T('年終獎金'), `+${officeNote.cash}`);
  const chap = storyNext();
  // 打開只看結果、一句後續、來找你的那位；成績和解鎖收進「詳細成績」，有解鎖就在標題寫幾件
  $('endExtra').innerHTML = officeNote.btn;
  $('endUnlocks').innerHTML = `${unlockNote}${officeNote.html}${chap ? `<div class="np-unlock">${chap > STORY.chapters.length ? T('第二部第 {0} 章解鎖：{1}', chap - STORY.chapters.length, T(chapterOf(chap).title)) : T('主線第 {0} 章解鎖：{1}', chap, T(chapterOf(chap).title))}</div>` : ''}`;
  if (state.termDone) {
    $('endUnlocks').insertAdjacentHTML('afterbegin', `<div class="np-unlock">${T('做完第 {0} 任', state.term)}</div>`);
  }
  const news = $('endUnlocks').children.length;
  $('endNew').textContent = news ? T('新消息 {0}', news) : '';
  $('endNew').classList.toggle('hidden', !news);
  if (!state.daily) {
    $('endExtra').insertAdjacentHTML('afterbegin', leaveNext(kind) + leaveHook());
    const nx = nextNews(kind);
    if (nx) $('endUnlocks').insertAdjacentHTML('beforeend', `<div class="np-unlock end-fx">${T('下一局第一週')}：${nx.body}</div>`);
  }
  $('againBtn').textContent = chap ? (chap > STORY.chapters.length ? T('看第二部第 {0} 章', chap - STORY.chapters.length) : T('看主線第 {0} 章', chap)) : state.termDone ? T('續約第 {0} 任', termLog().n) : T('再上一次班');
  $('npStats').innerHTML = `<div>${sub}</div>
    <div>${METER_NAME.g} <b>${g}</b>・${METER_NAME.c} <b>${c}</b>・${METER_NAME.t} <b>${t}</b></div>
    ${done.length ? `<div class="np-goals">${done.map(d => `<div class="${d.ok ? 'ok' : 'no'}">${d.ok ? '✓' : '—'} ${d.g.text}</div>`).join('')}</div>` : ''}${officeNote.line}`;
  $('endMore').open = false;
  $('npNew').classList.toggle('hidden', !isNew);
  $('npPass').classList.toggle('hidden', fired || BAD_ENDS.has(kind));
  renderGallery(got, kind);
  const endRev = $('endReviveBtn');
  if (endRev) {
    const canEndRev = kind.startsWith('fired') && !state.revived && PLATFORM.canAd();
    endRev.classList.toggle('hidden', !canEndRev);
    if (canEndRev) {
      endRev.textContent = `${PLATFORM.adLabel(T('向魔王求情復職'))}${T('｜拉回安全值續戰')}`;
      endRev.onclick = () => reviveRun(true);
    }
  }
  const endBtn = $('endlessBtn');
  if (endBtn) {
    const showDaily = !state.daily;
    endBtn.classList.toggle('hidden', !showDaily);
    if (showDaily) {
      const dr = dailyResult(todayKey());
      endBtn.textContent = dr && dr.r !== 'play' ? T('今日特勤') : T('今日特勤');
      endBtn.onclick = () => startDailyShift();
    }
  }
  if (endBtn) endBtn.textContent = endBtn.textContent.replace(/^[◆★]\s*/, '').replace(/\s*→$/, '');
  $('endModal').classList.remove('no-anim');
  setScrap(false);
  $('endModal').classList.remove('hidden');
  setMusic('paper', 1000);
}

const ENDING_PROJECT = {
  client: 'hero', dragon: 'dragon', sleepy: 'ghost',
  isekai: 'isekai', ipo: 'slimeIpo'
};

function renderGallery(got = loadEndings(), current = null) {
  const keys = Object.keys(ENDINGS);
  $('galleryCount').textContent = `${got.size}/${keys.length}`;
  $('gallery').innerHTML = keys.map((k, i) => {
    if (!got.has(k)) {
      const projId = ENDING_PROJECT[k];
      const pinBtn = projId && PLATFORM.canAd()
        ? `<button type="button" class="g-pin-btn" data-proj="${projId}">◎ ${PLATFORM.adLabel(T('鎖定此結局路線'))}</button>`
        : '';
      return `<div class="g-item"><i>?</i><div><span>${T('還沒剪到')}</span><small>${ENDING_HINTS[k] || ''}</small>${pinBtn}</div></div>`;
    }
    return `<div class="g-item got${k === current ? ' now' : ''}" style="--r:${(i % 3) - 1}deg"><i>${i + 1}</i><span>${ENDINGS[k].title}</span></div>`;
  }).join('');
}
function setScrap(open) {
  $('endModal').classList.toggle('scrap-open', open);
  $('scrapArrow').textContent = open ? T('收起') : '';
}
$('scrapToggle').addEventListener('click', () => { $('endModal').classList.add('no-anim'); setScrap(!$('endModal').classList.contains('scrap-open')); SFX.tick(); });
$('gallery').addEventListener('click', e => {
  const btn = e.target.closest('.g-pin-btn');
  if (btn) {
    e.stopPropagation();
    const projId = btn.dataset.proj;
    const pName = PROJECTS[projId] ? PROJECTS[projId].name : projId;
    PLATFORM.showRewardedAd('pinProject', () => {
      pinnedProject = projId;
      $('endModal').classList.add('hidden');
      $('introModal').classList.add('hidden');
      initGame();
      state.clauseLeft += 1;
      pinnedProject = 'random';
      startMusic();
      PLATFORM.gameplayStart();
      startFirstWeekColdOpen();
      showToast(T('已鎖定結局路線'), T('本局必出「{0}」關鍵專案！', pName), T('加贈開局免費藍章 +1'));
    });
    return;
  }
  $('endModal').classList.add('no-anim');
  setScrap(true);
});

function fitPaper(m) {
  const w = m.querySelector('.paper-wrap');
  if (!w || m.classList.contains('hidden')) return;
  const cs = getComputedStyle(m);
  const avail = m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const h = w.offsetHeight, s = Math.min(1, avail / h);
  w.style.transform = s < 1 ? `scale(${s.toFixed(3)})` : '';
  w.style.marginTop = `${Math.max(0, (avail - h * s) / 2)}px`;
}
document.querySelectorAll('.paper-modal').forEach(m => {
  const ro = new ResizeObserver(() => fitPaper(m));
  ro.observe(m); ro.observe(m.querySelector('.paper-wrap'));
  new MutationObserver(() => fitPaper(m)).observe(m, { attributes: true, attributeFilter: ['class'] });
});

// ---------- 人事檔案室（海報上的外圍系統入口） ----------
// 2026-12-11：判例併進檔案櫃、合訂本改名剪報簿（跟結局頁同一本）；12-19 來函與假履歷從首頁搬進來
const OF_TABS = L([
  { id: 'story', name: '主線', icon: 'i-scroll' },
  { id: 'files', name: '檔案櫃', icon: 'i-cabinet' }, { id: 'career', name: '履歷', icon: 'i-briefcase' },
  { id: 'decor', name: '布置', icon: 'i-lamp' }, { id: 'papers', name: '剪報簿', icon: 'i-paper' }
]);
// 人事申請：年終獎金買的永久小特權，每項 1～2 級，避免把難度拉平（今日特勤不套用）
const PERKS = L([
  { id: 'reroll', name: '小物重抽券', desc: '每局小物配給可免費重抽 {0} 次', max: 2, price: [80, 160], rank: [0, 2] },
  { id: 'client', name: '老客戶名單', desc: '開局保戶 +{0}', max: 1, price: [120], rank: [1] },
  { id: 'intern', name: '雇用實習生', desc: '每局可交給實習生代辦 {0} 件申請', max: 2, price: [150, 250], rank: [3, 4] }
]);
function perkLv(id) { const o = loadOffice(); return (o.perks && o.perks[id]) || 0; }
function applyPerks() {
  if (state.daily) return;
  state.freeRerolls = perkLv('reroll') + (PLATFORM.isPro() ? 1 : 0);
  state.internLeft = perkLv('intern');
  welcomeFans();
  if (perkLv('client')) changeMeters({ c: perkLv('client') });
  if (hasRule('tax')) changeMeters({ c: 1 });
  if (hasRule('march')) changeMeters({ g: 1 });
  if (hasRule('walk')) { state.rng.shuffle(state.clients.filter(k => !state.bonds[k])).slice(0, 2).forEach(k => bond(k, 1)); renderClients(); }
  state.weekStart = { ...state.m };
}
function buyPerk(id) {
  const pk = PERKS.find(x => x.id === id);
  if (!pk) return;
  const o = loadOffice();
  o.perks = o.perks || {};
  const lv = o.perks[id] || 0;
  if (lv >= pk.max) return;
  if (careerRank() < pk.rank[lv]) { showToast(T('還不能申請'), T('升到「{0}」才能申請', OFFICE.CAREER[pk.rank[lv]].title), ''); return; }
  if (o.cash < pk.price[lv]) { showToast(T('獎金不夠'), T('還差 {0}', pk.price[lv] - o.cash), T('多上幾次班、領魔王來函都能拿獎金')); SFX.tick(); return; }
  o.cash -= pk.price[lv];
  o.perks[id] = lv + 1;
  saveOffice();
  SFX.goal();
  showToast(T('人事申請核准'), pk.name, T(pk.desc, lv + 1));
  renderOffice();
}
// 2026-12-29 改成漫畫頁：tab 是 null 時在入口（五格漫畫），點一格進內頁。圖在 office-art.js，樣式在 office.css
const ofState = { tab: null, who: null, paper: null, tryOn: null, hint: null };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 數字一律配圖示（見過＝眼睛、理賠＝金袋、識破＝放大鏡、後日談＝卷軸）
const ic = (id, cls = '') => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#${id}"/></svg>`;
const num = (id, n, tip) => `<span class="or-num" title="${esc(tip)}">${ic(id)}${n}</span>`;
const orTag = s => `<span class="or-tag">${s}</span>`;
const orSec = (s, n = '') => `<div class="or-sec">${orTag(`${s}${n ? ` ${n}` : ''}`)}</div>`;
const ART = window.DESK_OFFICE_ART;
const place = (s, x, y, z) => s.replace('<svg viewBox', `<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox`);
const artAt = (who, mood, x, y, z) => place(portrait(who, mood), x, y, z);
const artItem = (cat, x, y, z) => place(DECOR_ART(decorOn(cat)), x, y, z);  // 入口和下排畫的是你現在用的燈和印章

function mailBadge() {
  const m = todayMail();
  return !m.read || (m.done && !m.claimed);
}
function openOffice() {
  Object.assign(ofState, { tab: null, paper: null, hint: null });
  renderOffice();
  $('officeModal').classList.remove('hidden');
  SFX.tick();
}
function endTryOn() {
  if (!ofState.tryOn) return;
  ofState.tryOn = null;
  applyDecor();
}
function goOffice(tab) {
  endTryOn();
  Object.assign(ofState, { tab, paper: null, hint: null });
  renderOffice(true);
  SFX.tick();
}
function closeOffice() {
  endTryOn();
  $('officeModal').classList.add('hidden');
  renderIntro();
}
// 返回鍵一次退一層：剪報 → 內頁 → 入口 → 首頁
function backOffice() {
  if (ofState.paper) { ofState.paper = null; renderOffice(); } else if (ofState.tab) goOffice(null); else closeOffice();
}
// fresh：剛換到這一頁，從頭看；其他（買東西、選角色）留在原本捲到的地方
function renderOffice(fresh = false) {
  const room = $('ofRoom'), old = room.querySelector('.or-body'), top = !fresh && old ? old.scrollTop : 0, tab = ofState.tab;
  const cash = `<span class="or-cash" title="${esc(T('年終獎金 {0}', loadOffice().cash))}">${ic('i-gold')}${loadOffice().cash}</span>`;
  if (!tab) {
    room.innerHTML = `<div class="or-hub">${OF_TABS.map(t => `<button type="button" class="or-pn ${t.id}" data-tab="${t.id}"><div class="or-fill ${ART.hub[t.id][0]}">${ART.hub[t.id][1](artAt, artItem)}</div>${orTag(t.name)}</button>`).join('')}</div>${cash}
      <div class="or-foot"><button type="button" class="or-out" data-out="1">${T('離開')}</button>${mailHtml()}</div>`;
    loadOffice().mail.read = true; saveOffice();  // 看到就算讀過，首頁的紅點消掉
    return;
  }
  const body = { story: ofStory, files: ofFiles, papers: ofPapers, career: ofCareer, decor: ofDecor }[tab]();
  const side = tab === 'career' || tab === 'decor' ? cash : tab === 'files' ? ofCount() : '';
  room.innerHTML = `<div class="or-in ${tab}${fresh ? ' up' : ''}"><div class="or-head">${orTag(OF_TABS.find(t => t.id === tab).name)}${side}</div><div class="or-body">${body}</div></div>
    <div class="or-strip"><button type="button" class="home" data-tab="">${T('整頁')}</button>${OF_TABS.map(t => `<button type="button" class="${t.id === tab ? 'on' : ''}" data-tab="${t.id}" aria-label="${esc(t.name)}">${ART.tab[t.id](artAt, artItem)}</button>`).join('')}</div>${ofState.paper ? ofReprint() : ''}`;
  room.querySelector('.or-body').scrollTop = top;
}

function ofCount() {
  const o = loadOffice(), keys = Object.keys(WHO);
  return num('i-cabinet', `${keys.filter(k => (o.who[k] || {}).s).length}/${keys.length}`, T('建檔'));
}
function ofFiles() {
  const o = loadOffice();
  const keys = Object.keys(WHO);
  if (!ofState.who || !WHO[ofState.who]) ofState.who = keys.find(k => (o.who[k] || {}).s) || null;
  const sel = ofState.who;
  const path = who => pathArcs(who).map(a => ({ a, ...pathOf(a) }));
  let detail = '';
  if (sel) {
    const w = o.who[sel] || { s: 0, p: 0, c: 0 };
    const known = w.s > 0;
    const story = afterOpen(sel)
      ? `<p class="or-note">${ic('i-scroll')}<span>${OFFICE.AFTER[sel] || ''}</span></p>`
      : `<p class="or-note">${ic('i-lock')}<span>${MAIN_ARC_WHO.has(sel) ? T('走完牠的主線') : T('理賠 3 次')}</span></p>`;
    detail = `<div class="or-star ${known ? 'ray' : 'un'}">${portrait(sel, known ? 'happy' : null)}${orTag(known ? WHO[sel].name : T('？？？'))}${known ? `<div class="or-nums">${num('i-eye', w.s, T('見過'))}${num('i-gold', w.p || 0, T('理賠'))}${num('i-search', w.c || 0, T('識破'))}</div>` : ''}</div>${known ? story + pathHtml(path(sel)) + whoCases(sel) : ''}`;
  }
  const grid = keys.map(k => {
    const known = (o.who[k] || {}).s > 0;
    return `<button type="button" class="${known ? '' : 'un'}${k === sel ? ' on' : ''}" data-who="${k}" aria-label="${esc(known ? WHO[k].name : T('？？？'))}">${portrait(k, known ? 'happy' : null)}${afterOpen(k) ? `<em>${ic('i-scroll')}</em>` : ''}${known && path(k).some(x => x.todo) ? `<u title="${esc(T('還有路沒走過'))}">?</u>` : ''}</button>`;
  }).join('');
  return `${detail}<div class="or-faces">${grid}</div>`;
}

// 每條故事線一排：走過的箭頭塗滿，沒遇過的段落是問號；下面寫一個還沒試過的回答，可以請牠下次先來
function pathHtml(list) {
  const wish = loadOffice().wish;
  return list.filter(x => x.met).map(x => `<div class="or-path"><div>${x.nodes.map(b => (b === null ? '<span class="q">?</span>' : `<span><i class="${b & 1 ? 'on' : ''}">←</i><i class="${b & 2 ? 'on' : ''}">→</i></span>`)).join('')}</div>${x.todo
    ? `<p>${x.todo}</p>${arcOpen(x.a) ? `<button type="button" class="or-wish${wish === x.a.id ? ' on' : ''}" data-wish="${x.a.id}">${wish === x.a.id ? '✓ ' : ''}${T('下次先來')}</button>` : ''}` : ''}</div>`).join('');
}

// 牠鑽過的漏洞（原判例集）：條款名＋那次的申請內容
function whoCases(k) {
  const o = loadOffice();
  const rows = [];
  Object.entries(o.cases).forEach(([ck, list]) => list.map(resolveCase).filter(x => x && x.who === k)
    .forEach(x => rows.push(`<li><b>${ic('i-gavel')}${CLAUSES[ck] ? CLAUSES[ck].name : ''}</b>${esc(x.text)}</li>`)));
  return rows.length ? `<ul class="or-cases">${rows.join('')}</ul>` : '';
}

// 剪報：剪到的是照片，沒剪到的是「？」，點了才出現小道消息
const missHtml = list => {
  const h = list.find(x => x[0] === ofState.hint);
  return list.length ? `<div class="or-gone">${list.map(x => `<button type="button" class="${x[0] === ofState.hint ? 'on' : ''}" data-hint="${x[0]}" aria-label="${esc(T('還沒剪到'))}">？</button>`).join('')}</div>${h ? `<p class="or-note">${h[1]}</p>` : ''}` : '';
};
const endNews = k => NEWS[k] || { kicker: T('頭條'), head: ENDINGS[k].title, pics: ['king'], bg: 'castle', cap: '' };
const clipHtml = (id, n, i) => `<button type="button" class="or-clip" data-paper="${id}"><div class="or-ph">${ART.photo(artAt, n.pics, n.bg, i)}</div><b>${n.head.split('　')[0]}</b></button>`;
function ofPapers() {
  const seen = loadSeen(), got = loadEndings();
  const ends = Object.keys(ENDINGS), have = ends.filter(k => got.has(k));
  const news = ALL_NEWS.filter(n => (seen[`news:${n.id}`] || 0) > 0);
  const holi = OFFICE.HOLIDAYS.filter(h => !news.includes(h.news)).map(h => [`h:${h.id}`, h.name]);
  return `${orSec(T('結局頭版'), `${have.length}/${ends.length}`)}<div class="or-clips">${have.map((k, i) => clipHtml(`e:${k}`, endNews(k), i)).join('')}</div>${missHtml(ends.filter(k => !got.has(k)).map(k => [`e:${k}`, ENDING_HINTS[k] || T('還沒剪到')]))}
    ${orSec(T('週一早報'), `${news.length}/${ALL_NEWS.length}`)}<div class="or-clips">${news.map((n, i) => clipHtml(`n:${n.id}`, n, i + 1)).join('')}</div>${missHtml(holi)}`;
}
function ofReprint() {
  const [t, id] = ofState.paper.split(':');
  const n = t === 'n' ? ALL_NEWS.find(x => x.id === id) : ENDINGS[id] && endNews(id);
  if (!n) { ofState.paper = null; return ''; }
  return `<div class="or-page" data-close="1"><div><div class="or-ph">${ART.photo(artAt, n.pics, n.bg)}${orTag(n.kicker)}</div><h2>${n.head}</h2>${t === 'n' ? `<p>${n.lede}</p><p>${n.body}</p>` : `<p>${ENDINGS[id].desc}</p>`}${n.cap ? `<p class="cap">${n.cap}</p>` : ''}<button type="button" data-close="1">${T('關閉')}</button></div></div>`;
}

// 續約：做到第幾任、這一任有哪些規定；可以退回前面的任期重做
const dealHtml = (x, ban) => `<b>${x.name}</b><span class="bad">${ruleBad(x, ban)}</span><span class="good">${x.good}</span>`;
const termRules = (n, ban) => dealAt(n).map(ruleOf).filter(Boolean).reverse().map(x => `<li>${dealHtml(x, ban)}</li>`).join('');
function ofTerm() {
  const t = termLog();
  if (t.best < 2) return '';
  const from = Math.max(1, t.best - 5);
  return `${orSec(T('合約'))}<div class="or-terms">${Array.from({ length: t.best - from + 1 }, (_, i) => from + i).map(n =>
    `<button type="button" class="${n === t.n ? 'on' : ''}" data-term="${n}">${T('第 {0} 任', n)}</button>`).join('')}</div>${t.n >= 2 ? `<ul class="term-rules">${termRules(t.n, t.ban)}</ul>` : ''}`;
}
// 續約書：第 2 任起，上班前先簽。剛過關的那次要從兩份裡挑一份，輸了重來就照原本的約
function openContract(done) {
  const t = termLog(), m = $('proModal'), box = $('proActions');
  sheetTop(T('續約第 {0} 任', t.n), ART.sheet.term(artAt, !needPick()), needPick() ? T('挑一份簽') : T('你簽過的，都算數。'));
  const now = dealAt(t.n), drop = needPick() && now.length >= TERMS.KEEP_MAX ? now[0] : null;
  let pick = null;
  const old = now.length ? `<div class="deal-old">${now.map(id => `<${id === drop ? 's' : 'b'}>${ruleOf(id).name}</${id === drop ? 's' : 'b'}>`).join('')}</div>` : '';
  $('proBody').innerHTML = needPick()
    ? `<div class="deals">${dealOffer().map(id => `<button type="button" class="deal" data-deal="${id}">${dealHtml(ruleOf(id), t.ban)}</button>`).join('')}</div>${old}`
    : `<ul class="term-rules">${termRules(t.n, t.ban)}</ul>`;
  box.innerHTML = `<button class="btn primary" type="button">${T('簽名')}</button><button class="btn" type="button">${T('先不用')}</button>`;
  box.children[0].disabled = needPick();
  $('proBody').querySelectorAll('.deal').forEach(b => b.addEventListener('click', () => {
    pick = b.dataset.deal;
    $('proBody').querySelectorAll('.deal').forEach(x => x.classList.toggle('on', x === b));
    box.children[0].disabled = false;
    SFX.tick();
  }));
  box.children[0].addEventListener('click', () => {
    if (needPick()) { if (!pick) return; t.log.push(pick); t.offer = null; saveOffice(); }
    m.classList.add('hidden');
    done();
  });
  box.children[1].addEventListener('click', () => m.classList.add('hidden'));
  m.classList.remove('hidden');
}

// 下次上班用哪張假履歷：一次看一張，翻到哪張就用哪張
const myIds = () => { const have = loadIds(); return IDENTITIES.filter(i => have.has(i.id)); };
function idPickHtml() {
  const ids = myIds(), cur = ids.find(i => i.id === pickedId) || ids[0];
  if (ids.length < 2) return '';
  return `<div class="or-fake"><button type="button" data-flip="-1" aria-label="${esc(T('上一張'))}">◀</button><div><small>${T('下次用哪張假履歷')} ${ids.indexOf(cur) + 1}/${ids.length}</small><b>${cur.name}</b><p>${cur.desc}</p></div><button type="button" data-flip="1" aria-label="${esc(T('下一張'))}">▶</button></div>`;
}
function ofCareer() {
  const o = loadOffice();
  const r = careerRank();
  const cur = OFFICE.CAREER[r], next = OFFICE.CAREER[r + 1];
  const pct = next ? Math.round(((o.xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100;
  const PERK_ICON = { reroll: 'i-scroll', client: 'i-monster', intern: 'i-briefcase' };
  return `<div class="or-id"><div>${ART.me()}</div><div><h2>${cur.title}</h2><div class="or-bar"><i style="width:${pct}%"></i><span>${next ? `${o.xp}/${next.xp}` : o.xp}</span></div>
      <div class="or-steps">${OFFICE.CAREER.map((c, i) => `<i class="${i <= r ? 'on' : ''}" title="${esc(c.title)}"></i>`).join('')}</div></div></div>
    ${next ? `<p class="or-note">${ic('i-lock')}<span>${next.title}${next.gain ? `<br>${next.gain}` : ''}</span></p>` : ''}
    ${idPickHtml()}
    <div class="or-perks">${PERKS.map(pk => {
      const lv = perkLv(pk.id), full = lv >= pk.max, low = !full && r < pk.rank[lv];
      const act = full ? '<u>✓</u>' : low ? `<u class="rk">${ic('i-lock')}${OFFICE.CAREER[pk.rank[lv]].title}</u>` : `<u>${ic('i-gold')}${pk.price[lv]}</u>`;
      return `<button type="button" class="or-perk${!full && !low && o.cash >= pk.price[lv] ? ' can' : ''}" ${full ? 'disabled' : `data-perk="${pk.id}"`}>${ic(PERK_ICON[pk.id])}${pk.name}<span class="or-pips">${Array.from({ length: pk.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><small>${T(pk.desc, Math.max(1, lv + (full ? 0 : 1)))}</small>${act}</button>`;
    }).join('')}</div>${ofTerm()}${ofMe()}`;
}

function mailHtml() {
  const m = todayMail();
  const reward = `${ic('i-gold')}+${MAIL_REWARD.cash}`;
  const act = m.claimed
    ? `<span class="or-done">✓</span>`
    : (m.done ? `<button type="button" class="or-claim" data-claim="1">${T('領取')} ${reward}</button>` : `<span class="or-cash">${reward}</span>`);
  return `<div class="or-mail" title="${esc(m.letter.text)}">${ic('i-letter')}<span>${m.letter.task}</span>${act}</div>`;
}
function claimMail() {
  const o = loadOffice();
  if (!o.mail || !o.mail.done || o.mail.claimed) return;
  o.mail.claimed = true;
  o.cash += MAIL_REWARD.cash;
  saveOffice();
  const ups = gainXp(MAIL_REWARD.xp);
  SFX.goal();
  showToast(T('魔王來函'), T('年終獎金 +{0}・年資 +{1}', MAIL_REWARD.cash, MAIL_REWARD.xp), ups.length ? T('升職！現在是「{0}」', ups[ups.length - 1].title) : T('魔王：「下不為例。」'), true);
  renderIntro();
  renderOffice();
}

function ofDecor() {
  const o = loadOffice();
  const r = careerRank();
  const pvFan = (OFFICE.DECOR.find(d => d.id === document.documentElement.dataset.dStamp) || {}).fan;
  const pv = `<div class="of-pv ray"><div class="pv-ava">${portrait('goblin', 'happy')}</div><div class="lamp-slot">${DECOR_ART(document.documentElement.dataset.dLamp)}</div><div class="pv-text">${T('理賠申請')}</div><span class="pv-stamp ok">${pvFan ? `<i class="st-fan">${portrait(pvFan, 'happy', 'stamp_lite')}</i>` : ''}${T('核准')}</span></div>`;
  const cats = Object.entries(OFFICE.DECOR_CATS).map(([c, name]) => {
    const on = decorOn(c);
    const hol = activeHoliday();
    const items = OFFICE.DECOR.filter(d => d.cat === c && (!(d.pro || d.set) || decorOwned(d) || (PLATFORM.canBuyPro() && (d.pro || (hol && hol.id === d.set))))).map(d => {
      let tag, cls = '';
      if (d.id === on) { tag = '✓'; cls = ' on'; }
      else if (decorOwned(d)) tag = T('換上');
      else if (d.rank && r < d.rank) { tag = OFFICE.CAREER[d.rank].title; cls = ' lock'; }
      else if (d.pro) { tag = T('豪華版'); cls = ' pro'; }
      else if (d.set) { tag = T('節慶組'); cls = ' pro'; }
      else tag = `${ic('i-gold')}${d.price}`;
      if (d.id === ofState.tryOn) cls += ' trying';
      return `<button type="button" class="or-good${cls}" data-decor="${d.id}" title="${esc(d.desc)}" aria-label="${esc(d.name)}"><i class="sw">${DECOR_ART(d.id)}${d.fan ? `<u>${portrait(d.fan, 'happy', 'stamp_lite')}</u>` : ''}</i><span>${tag}</span></button>`;
    }).join('');
    return `${orSec(name)}<div class="or-goods">${items}</div>`;
  }).join('');
  const t = ofState.tryOn && OFFICE.DECOR.find(d => d.id === ofState.tryOn);
  let bar = T('喜歡這些東西的魔物，上班第一天就會幫你');
  if (t) {
    let act;
    if (t.rank && r < t.rank) act = `<span>${ic('i-lock')}${OFFICE.CAREER[t.rank].title}</span>`;
    else if (t.pro) act = `<button type="button" data-buy="${t.id}">${T('豪華版')}</button>`;
    else if (t.set) { const st = OFFICE.DECOR_SETS[t.set]; act = `<button type="button" data-buy="${t.id}">${T('{0}・{1}', st.name, st.price)}</button>`; }
    else act = `<button type="button" class="${o.cash >= t.price ? '' : 'poor'}" data-buy="${t.id}">${ic('i-gold')}${t.price}</button>`;
    bar = `<div><b>${t.name}</b>${t.fan ? T('{0}很喜歡，上班第一天就欠你一份情', WHO[t.fan].name) : t.desc}</div>${act}`;
  }
  return `<div class="or-show">${pv}<div class="or-try">${bar}</div></div>${cats}`;
}
function pickDecor(id) {
  const d = OFFICE.DECOR.find(x => x.id === id);
  if (!d) return;
  if (!decorOwned(d)) {  // 還沒買：先試穿
    ofState.tryOn = ofState.tryOn === d.id ? null : d.id;
    applyDecor(ofState.tryOn);
    SFX.tick();
    renderOffice();
    return;
  }
  const o = loadOffice();
  o.on[d.cat] = d.id;
  saveOffice();
  ofState.tryOn = null;
  applyDecor();
  SFX.tick();
  renderOffice();
}
function buyDecor(id) {
  const d = OFFICE.DECOR.find(x => x.id === id);
  if (!d || decorOwned(d)) return;
  const o = loadOffice();
  const done = () => { const o2 = loadOffice(); o2.on[d.cat] = d.id; saveOffice(); ofState.tryOn = null; applyDecor(); renderOffice(); };
  if (d.rank && careerRank() < d.rank) { showToast(T('還不能用'), T('升到「{0}」才能布置', OFFICE.CAREER[d.rank].title), ''); return; }
  if (d.pro) { PLATFORM.buyPro(done); return; }
  if (d.set) { PLATFORM.buySku('set_' + d.set, done); return; }
  if (o.cash < d.price) { showToast(T('獎金不夠'), T('還差 {0}', d.price - o.cash), T('多上幾次班、領魔王來函都能拿獎金')); SFX.tick(); return; }
  o.cash -= d.price;
  o.owned.push(d.id);
  saveOffice();
  SFX.coin(-2);
  done();
}

$('ofRoom').addEventListener('click', e => {
  const hit = k => { const b = e.target.closest(`[data-${k}]`); return b ? b.dataset[k] : null; };
  let v;
  if (ofState.paper) { if (e.target.closest('button') || e.target.classList.contains('or-page')) { SFX.tick(); backOffice(); } return; }
  if (hit('out')) return closeOffice();
  if ((v = hit('tab')) !== null) return goOffice(v || null);
  if (hit('claim')) return claimMail();
  if ((v = hit('who'))) { ofState.who = v; renderOffice(); $('ofRoom').querySelector('.or-body').scrollTop = 0; SFX.tick(); return; }
  if ((v = hit('wish'))) { const o = loadOffice(); o.wish = o.wish === v ? null : v; saveOffice(); SFX.tick(); renderOffice(); return; }
  if ((v = hit('paper'))) { ofState.paper = v; renderOffice(); SFX.tick(); return; }
  if ((v = hit('hint'))) { ofState.hint = ofState.hint === v ? null : v; renderOffice(); SFX.tick(); return; }
  if ((v = hit('comic'))) { openComic(v === '0' ? window.DESK_COMICS.prologueSolo : v === 'end' ? STORY.finale : chapterOf(+v).pages); return; }
  if ((v = hit('flip'))) { const ids = myIds(), i = ids.findIndex(x => x.id === pickedId); pickedId = ids[(Math.max(0, i) + +v + ids.length) % ids.length].id; store.set(PICK_KEY, pickedId); SFX.stamp('ok'); renderOffice(); return; }
  if ((v = hit('term'))) { termLog().n = +v; saveOffice(); SFX.stamp('ok'); renderOffice(); renderIntro(); return; }
  if ((v = hit('perk'))) return buyPerk(v);
  if ((v = hit('buy'))) return buyDecor(v);
  if ((v = hit('decor'))) pickDecor(v);
});
$('officeBtn').addEventListener('click', openOffice);

// ---------- 開場：雙色木刻海報封面 ----------
function posterSvg() {
  // 2026-12-25：首頁滿版。魔王站中間，魔物擠在窗口前排隊，最下面是你的桌子。
  // 底邊對齊，畫面矮的時候裁掉的是上面的集中線（svg 用 xMidYMax slice）
  const at = (who, mood, x, y, z, i) => `<g class="pm" style="animation-delay:${-i * .7}s">${portrait(who, mood).replace('<svg viewBox', `<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox`)}</g>`;
  const cx = 215, cy = 250, pt = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  const rays = Array.from({ length: 36 }, (_, i) => {
    const a = i * Math.PI / 18, w = .035 + (i % 3) * .014;
    return `<path d="M${pt(150 + (i * 37) % 60, a)} L${pt(720, a - w)} L${pt(720, a + w)} Z" fill="${i % 2 ? '#111' : '#ffb800'}"/>`;
  }).join('');
  const K = 'stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const stamp = (x, c, r) => `<g transform="translate(${x} 508) rotate(${r})"><path d="M-9 -34 C-9 -40 -17 -44 -17 -54 C-17 -66 -9 -71 0 -71 C9 -71 17 -66 17 -54 C17 -44 9 -40 9 -34 L12 -18 H-12 Z" fill="#c98542" ${K}/><path d="M-10 -56 C-10 -61 -7 -64 -3 -64" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M-26 -18 H26 V-3 H-26 Z" fill="#8a5226" ${K}/><path d="M-26 -3 H26 V5 H-26 Z" fill="${c}" ${K}/></g>`;
  return `<svg viewBox="0 -120 430 700" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M-400 -600 H900 V600 H-400 Z" fill="#ffe100"/>${rays}
    ${at('treant', 'happy', -38, 96, 178, 1)}${at('dragon', 'angry', 288, 92, 182, 2)}
    ${at('king', 'stern', 83, 118, 264, 0)}
    ${at('vampire', 'smug', -44, 236, 150, 3)}${at('ghost', 'happy', 330, 238, 140, 4)}
    ${at('skeleton', 'nervous', 52, 312, 136, 5)}${at('goblin', 'angry', 246, 308, 140, 6)}
    ${at('slime', 'shock', 8, 356, 122, 2)}${at('mimic', 'sad', 140, 340, 152, 1)}${at('fireslime', 'happy', 308, 354, 118, 3)}
    <path d="M-400 462 H900 V474 H-400 Z" fill="#fff" ${K}/><path d="M-400 474 H900 V600 H-400 Z" fill="#e8112d"/><path d="M-400 474 H900" ${K}/>
    <g transform="rotate(-4 215 520)"><path d="M150 486 H286 V600 H150 Z" fill="#fff" ${K}/><path d="M164 504 H232 M164 522 H272 M164 540 H272 M164 558 H250" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M246 495 H275 V513 H246 Z" fill="#ffe100" stroke="#111" stroke-width="4"/></g>
    <path d="M36 510 H112 V528 H36 Z" fill="#111" ${K}/>${stamp(74, '#e8112d', -7)}
    <path d="M322 510 H398 V528 H322 Z" fill="#111" ${K}/>${stamp(360, '#1464d2', 6)}
  </svg>`;
}

// 首頁會刪掉進行中那一局的按鈕（重新到職、特勤出勤）要按兩次：第一下換字，三秒後恢復，半秒內的連點不算
let wipeArm = null;
function disarmWipe() {
  if (!wipeArm) return;
  clearTimeout(wipeArm.timer);
  wipeArm.btn.textContent = wipeArm.text;
  wipeArm.btn.classList.remove('armed');
  wipeArm = null;
}
function wipeOk(btn) {
  if (!loadActiveRun()) return true;
  if (wipeArm && wipeArm.btn === btn) {
    if (Date.now() - wipeArm.at < 500) return false;
    disarmWipe();
    return true;
  }
  disarmWipe();
  wipeArm = { btn, text: btn.textContent, at: Date.now(), timer: setTimeout(disarmWipe, 3000) };
  btn.textContent = T('再按一次確認');
  btn.classList.add('armed');
  SFX.tick();
  return false;
}
function renderIntro() {
  disarmWipe();
  $('posterArt').innerHTML = posterSvg();
  $('posterSeal').classList.remove('show');
  $('introBtn').disabled = false;
  const ids = IDENTITIES.filter(i => loadIds().has(i.id));
  if (!ids.some(i => i.id === pickedId)) pickedId = 'rookie';
  // 2026-12-19：首頁只留一顆主按鈕和兩個小入口。履歷、來函在檔案室，特勤說明點進去才看，語言與豪華包在設定
  const saved = loadActiveRun();
  $('resumeBtn').classList.toggle('hidden', !saved);
  if (saved) $('resumeBtn').textContent = T('繼續上班（第 {0} 週・{1}）', saved.week || 1, DAY_NAMES[Math.min(saved.day || 0, 4)]);
  $('introBtn').classList.toggle('sub', !!saved);
  $('introBtn').textContent = saved ? T('重新到職') : T('蓋章上工');
  const veteran = loadEndings().size > 0, showOffice = veteran || loadOffice().runs > 0;
  $('dailyBtn').classList.toggle('hidden', !veteran);
  const res = dailyResult(todayKey());
  $('dailyDone').classList.toggle('hidden', !(res && res.r === 'win'));
  $('officeBtn').classList.toggle('hidden', !showOffice);
  $('officeDot').classList.toggle('hidden', !showOffice || !mailBadge());
  $('posterNav').classList.toggle('hidden', !veteran && !showOffice);
}
// 今日特勤：規則、目標、連勤月曆集中在這一張
function openDaily() {
  const dm = getTodayMod(todayKey()), res = dailyResult(todayKey()), m = $('proModal');
  const done = res && res.r !== 'play';
  sheetTop(T('今日特勤'), ART.sheet.daily(artAt), esc(dm.name));
  $('proBody').innerHTML = `<div class="daily-sheet"><p>${esc(dirOnly(dm.desc))}</p>
    <div class="daily-goal">${ic('i-gold')}${T('五天後存到 {0}G', dm.quota)}</div>${dailyCalHtml()}
    ${done ? `<small>${res.r === 'win' ? T('今天已出勤：通關・結餘 +{0}G', res.s) : T('今天已出勤：沒撐過')}</small>` : ''}</div>`;
  const box = $('proActions');
  box.innerHTML = `<button class="btn primary" type="button">${done ? T('再練習一次') : T('出勤')}</button><button class="btn" type="button">${T('先不用')}</button>`;
  box.children[0].addEventListener('click', e => { if (!wipeOk(e.currentTarget)) return; m.classList.add('hidden'); SFX.stamp('ok'); startDailyShift(); });
  box.children[1].addEventListener('click', () => m.classList.add('hidden'));
  m.classList.remove('hidden');
}

function startDailyShift() {
  clearActiveRun();
  const dk = todayKey();
  const dm = getTodayMod(dk);
  const log = loadDailyLog();
  const practice = !!dailyResult(dk, log);
  if (!practice) { log[dk] = { r: 'play' }; saveDailyLog(log); }
  initGame(`daily-${dk}`);
  state.daily = true;
  state.dailyPractice = practice;
  state.dailyKey = dk;
  state.dailyMod = dm;
  if (!practice) window.GameReport?.start('daily', dm.id || dm.name);
  state.isFirstRun = false;
  state.clauseLeft = CLAUSE_WEEK + 1;
  state.identity = 'rookie';
  state.news = { id: 'daily', kicker: T('特勤'), head: dm.name, lede: dm.desc, body: dm.desc, mod: {}, pics: ['king:stern'], bg: 'castle', cap: '' };
  if (dm.fx.startG != null) state.m.g = dm.fx.startG;
  state.m.t = dm.fx.startT ?? START.t;
  const freeN = dm.fx.freeClauses || 1;
  state.rng.shuffle(Object.keys(CLAUSES)).slice(0, freeN).forEach(k => state.learned.add(k));
  state.weekStart = { ...state.m };
  $('introModal').classList.add('hidden');
  $('endModal').classList.add('hidden');
  music.started = true;
  setMusic('tense');
  PLATFORM.gameplayStart();
  renderRelics();
  startDay(false);
  showToast(practice ? T('◆ 特勤練習（不列入紀錄）') : T('◆ 今日特勤開始'), `「${dm.name}」`, T('{0}（週五目標 {1}G）', dm.desc, dm.quota));
}

// ---------- 輸入與卡片拖曳手感 ----------
function cardPointFromEvent(e) {
  const r = $('card').getBoundingClientRect();
  const s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s')) || 1;
  return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
}

const RELIC_QUIPS = L({
  piggy: '搖了搖撲滿，裡面發出清脆的銅板聲。',
  skull: '骷髏紙鎮瞪了你一眼：「別敲我天靈蓋。」',
  inkPad: '指尖沾了一點藍色印泥，聞起來像薄荷。',
  abacus: '劈哩啪啦撥了兩下算盤，感覺今天手氣特別順。',
  crowPerch: '烏鴉棲架輕輕晃了兩下，落下一根黑羽毛。',
  lens: '拿放大鏡對著窗外照了一下——勇者看起來還是很遠。',
  knife: '魔王拆信刀閃過一道寒光，連空氣都被裁齊了。',
  goldStamp: '純金大印章沉甸甸的，蓋起來一定特別響亮！',
  memeBoard: '八卦佈告欄上貼著：「傳說骷髏將軍其實很怕癢」。',
  vipBell: '叮咚！清脆的黃金鈴聲讓窗口外排隊的魔物精神一振。',
  slimeCrown: '史萊姆王冠Ｑ彈有光澤，戴上去感覺能多收兩成保費。',
  incense: '湊近聞了一口，馬上打了個大呵欠。',
  ledger: '翻了兩頁，數字整齊得有點可疑。',
  slimePot: '澆了一點水，史萊姆舒服得咕嚕一聲。'
});

$('bellBtn').addEventListener('click', () => {
  SFX.bell();
  const btn = $('bellBtn');
  btn.classList.remove('ringing');
  void btn.offsetWidth;
  btn.classList.add('ringing');
  const box = $('queueSilhouettes');
  box.classList.remove('hop');
  void box.offsetWidth;
  box.classList.add('hop');
  if (state && !state.over) {
    const nextItem = state.queue[1];
    if (nextItem) {
      const nc = cardOf(nextItem);
      const nName = WHO[nc.whoKey] ? WHO[nc.whoKey].name : '?';
      showTapTip(T('搖鈴窺探下一位'), T('下一位排隊的是「{0}」— 看起來{1}', nName, nc.mood === 'angry' ? T('氣沖沖的！') : (nc.mood === 'nervous' ? T('有點心虛……') : T('正準備遞單。'))));
    } else {
      showTapTip(T('搖鈴叫號'), T('今天後面沒有魔物排隊了，審完這張就準備打烊！'));
    }
  }
});

if ($('fraudClue')) {
  $('fraudClue').addEventListener('click', e => {
    e.stopPropagation();
    const el = $('fraudClue');
    el.classList.add('circled');
    const pt = cardPointFromEvent(e);
    pt.eagleEye = true;
    choose('verify', pt);
  });
}
if ($('relicBar')) {
  $('relicBar').addEventListener('click', e => {
    const chip = e.target.closest('.relic-chip');
    if (!chip) return;
    chip.classList.remove('toy-bounce');
    void chip.offsetWidth;
    chip.classList.add('toy-bounce');
    const id = chip.dataset.relic;
    if (id) {
      if (id === 'piggy' || id === 'goldStamp') SFX.coin(1);
      else if (id === 'vipBell') SFX.bell();
      else SFX.tick();
      const r = RELICS.find(x => x.id === id);
      if (r) showTapTip(r.name, `${r.desc}<small>${RELIC_QUIPS[id]}</small>`, 6000);
    }
  });
}
if ($('clients')) {
  $('clients').addEventListener('click', e => {
    const c = e.target.closest('.client');
    if (!c) return;
    c.classList.remove('poke-hop');
    void c.offsetWidth;
    c.classList.add('poke-hop');
    SFX.tick();
    const idx = [...$('clients').querySelectorAll('.client')].indexOf(c);
    const k = state && state.clients ? state.clients[idx] : null;
    if (k && WHO[k]) {
      const box = $('palBox');
      if (!box.classList.contains('hidden') && box.dataset.who === k) closePal(); else openPal(k);
    }
  });
}
$('palBox').addEventListener('click', e => { const b = e.target.closest('[data-help]'); if (b) useHelp(b.dataset.help); });
document.addEventListener('click', e => { if (!e.target.closest('#palBox, .client')) closePal(); });
// 點一下窗口前的魔物：動一下、變臉、回一句短話，過一會兒恢復；只好玩，不影響數值
// 從 endDrag 呼叫：卡片拖曳會抓住指標，滑鼠的 click 傳不到魔物身上
let pokeTimer = 0;
function pokeEnd() {
  clearTimeout(pokeTimer);
  pokeTimer = 0;
  $('pokeSay').classList.add('hidden');
  $('cardAvatar').classList.remove('poke-hop', 'poke-shake');
}
function pokeMonster() {
  const item = state && !state.over && !state.waitingNext && !state.sliding && state.queue[0];
  if (!item || item.kind === 'rush') return;
  const card = cardOf(item), who = card.whoKey, el = $('cardAvatar'), no = state.formNo, b = state.bonds[who] || 0;
  state.pokes = state.pokeNo === no ? state.pokes + 1 : 0;
  state.pokeNo = no;
  const says = [...(b < 0 ? POKE.sore : b > 0 ? POKE.fond : []), ...(POKE[who] || [])];
  const say = says[state.pokes % says.length], mood = b < 0 ? 'angry' : b > 0 ? 'happy' : ['shock', 'angry', 'nervous'][state.pokes % 3];
  pokeEnd();
  const svg = avatarSvg(who, mood);
  if (svg) el.innerHTML = svg;
  void el.offsetWidth;
  el.classList.add(mood === 'angry' ? 'poke-shake' : 'poke-hop');
  $('pokeSay').textContent = say;
  $('pokeSay').classList.remove('hidden');
  SFX.tick();
  pokeTimer = setTimeout(() => {
    pokeEnd();
    if (state.formNo !== no || state.waitingNext) return;
    const back = avatarSvg(who, card.mood);
    if (back) el.innerHTML = back;
  }, 1800);
}
// 下一位從旁邊探頭，只探頭、不對你的決定變臉
function renderPeek() {
  const el = $('peek'), next = state.queue[1];
  el.className = 'peek hidden';
  el.innerHTML = '';
  if (!next || ['rush', 'finale', 'siege'].includes(next.kind) || ['rush', 'finale', 'siege'].includes(state.queue[0].kind)) return;
  const who = next.kind === 'mate' ? (next.v === 'steal' ? 'accountant' : 'intern') : cardOf(next).whoKey;  // 同事卡的台詞會去看下一位，還沒輪到就算會繞圈
  if (!who || who === cardOf(state.queue[0]).whoKey) return;
  el.innerHTML = avatarSvg(who) || '';
  el.classList.remove('hidden');
}
$('leftBtn').addEventListener('click', e => { e.stopPropagation(); choose('left'); });
$('rightBtn').addEventListener('click', e => { e.stopPropagation(); choose('right'); });
$('clauseBtn').addEventListener('click', e => { e.stopPropagation(); choose('clause'); });
$('verifyBtn').addEventListener('click', e => { e.stopPropagation(); choose('verify'); });
$('verifyBtn').addEventListener('mouseenter', () => {
  const r = document.querySelector('.clients-row'); if (r) r.classList.add('roster-focus');
});
$('verifyBtn').addEventListener('mouseleave', () => {
  const r = document.querySelector('.clients-row'); if (r) r.classList.remove('roster-focus');
});
if ($('savePaperBtn')) $('savePaperBtn').addEventListener('click', () => exportNewspaperPng());
$('nextBtn').addEventListener('click', () => advanceCard());
$('aidBtn').addEventListener('click', e => { e.stopPropagation(); useAid(); });
if ($('reviveBtn')) $('reviveBtn').addEventListener('click', () => reviveRun());

['left', 'right'].forEach(side => {
  const btn = $(`${side}Btn`);
  btn.addEventListener('mouseenter', () => {
    const item = state.queue[0];
    if (!item || state.waitingNext || (item.kind === 'finale' && !finStep(item))) return;
    showHint(effective(cardOf(item), side).fx);
    $('card').className = `card tilt-${side}`;
  });
  btn.addEventListener('mouseleave', () => { showHint(null); if (!state.waitingNext) $('card').className = 'card'; });
});

// 指標拖曳（手機滑動＋桌機拖曳）
(() => {
  const cardEl = $('card');
  let drag = null;
  cardEl.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || state.over && !state.waitingNext) return;
    if (!$('weekModal').classList.contains('hidden') || !$('introModal').classList.contains('hidden') || !$('relicModal').classList.contains('hidden')) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, poke: !!e.target.closest('#cardAvatar') };
    cardEl.setPointerCapture(e.pointerId);
    cardEl.classList.add('dragging');
  });
  cardEl.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dx = e.clientX - drag.x0;
    if (state.waitingNext) {
      cardEl.style.transform = `translate(${drag.dx * 0.6}px, 0) rotate(${drag.dx * 0.03}deg)`;
      return;
    }
    const item = state.queue[0];
    if (!item) return;
    cardEl.style.transform = `translate(${drag.dx}px, ${Math.abs(drag.dx) * 0.08}px) rotate(${drag.dx * 0.05}deg)`;
    const gs = $('ghostStamp');
    const ratio = Math.min(1, Math.abs(drag.dx) / 80);
    if (Math.abs(drag.dx) > 18 && !(item.kind === 'finale' && !finStep(item))) {
      const side = drag.dx < 0 ? 'left' : 'right';
      const opt = effective(cardOf(item), side);
      const kind = opt.stamp || stampOf(opt.label || '');
      gs.textContent = T({ deny: '駁回', ok: '核准', neutral: '已辦' }[kind]);
      gs.className = `ghost-stamp ${kind === 'deny' ? 'deny' : 'ok'}`;
      gs.style.opacity = String((ratio * 0.72).toFixed(2));
      showHint(opt.fx);
    } else {
      gs.style.opacity = '0';
      showHint(null);
    }
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = drag.dx, poke = drag.poke && e.type === 'pointerup' && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 10;
    drag = null;
    cardEl.classList.remove('dragging');
    cardEl.style.transform = '';
    $('ghostStamp').style.opacity = '0';
    showHint(null);
    if (state.waitingNext) {
      if (Math.abs(dx) < 10 || Math.abs(dx) >= 45) advanceCard();
      return;
    }
    if (Math.abs(dx) >= 80) choose(dx < 0 ? 'left' : 'right');
    else if (poke) pokeMonster();
  };
  cardEl.addEventListener('pointerup', endDrag);
  cardEl.addEventListener('pointercancel', endDrag);
})();

document.addEventListener('keydown', e => {
  if (comicRun) {
    if (e.key === 'Escape') { e.preventDefault(); endComic(); }
    else if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); if (!e.repeat) nextPanel(); }
    return;
  }
  if (!$('letterModal').classList.contains('hidden')) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('letterGo').click(); }
    return;
  }
  if (coachRun) {
    if (['Enter', ' ', 'Escape', 'ArrowRight', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); nextCoach(); }
    return;
  }
  // Esc 關掉設定窗／總務長豪華包說明（不關必選的開場與小物抽選）
  if (e.key === 'Escape') {
    for (const id of ['proModal', 'setModal', 'officeModal']) {
      const m = $(id);
      if (m && !m.classList.contains('hidden')) {
        e.preventDefault();
        if (id === 'setModal') $('setClose').click();
        else if (id === 'officeModal') backOffice();
        else { const c = $('proActions').querySelector('button:last-child'); if (c) c.click(); } // 廣告模擬播放中沒有按鈕，不打斷
        return;
      }
    }
    return;
  }
  if (!$('setModal').classList.contains('hidden')) return;
  if (state && state.waitingNext) {
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      advanceCard();
    }
    return;
  }
  if (e.key === 'ArrowLeft') choose('left');
  if (e.key === 'ArrowRight') choose('right');
});

if ($('resumeBtn')) {
  $('resumeBtn').addEventListener('click', () => {
    SFX.stamp('ok');
    resumeActiveRun();
  });
}
// 結算頁「年終獎金領雙倍」：每局一次
$('endModal').addEventListener('click', e => {
  const b = e.target.closest('#dblBonusBtn');
  if (!b || !state || state.officeDoubled) return;
  const amt = Number(b.dataset.amt) || 0;
  PLATFORM.showRewardedAd('doubleBonus', () => {
    state.officeDoubled = true;
    const o = loadOffice();
    o.cash += amt;
    saveOffice();
    SFX.goal();
    b.outerHTML = `<div class="np-office">${T('年終獎金加倍：再 +{0}', amt)}</div>`;
  });
});
$('internBtn').addEventListener('click', () => choose('intern'));
const startShift = () => {
  if ($('introBtn').disabled) return;
  clearActiveRun();
  initGame();
  $('introBtn').disabled = true;
  music.started = true;
  setMusic('desk');
  SFX.stamp('ok');
  $('posterSeal').classList.add('show');
  setTimeout(() => {
    const idf = IDENTITIES.find(i => i.id === pickedId).fx;
    if (Object.keys(idf).length) { changeMeters(idf); state.weekStart = { ...state.m }; }
    state.identity = pickedId;
    applyPerks();
    if (pickedId === 'manager') {
      // 分部經理：到職自帶 1 件隨機小物（不佔首日配給）
      const pool = RELICS.filter(r => relicOpen(r.id) && !['skull', 'abacus', 'inkPad'].includes(r.id));
      const r = state.rng.pick(pool);
      if (r) {
        state.relics.push(r.id);
        if (r.id === 'crowPerch' && state.m.t >= 5) changeMeters({ t: -1 });
        if (r.id === 'knife') changeMeters({ g: 1 });
        if (r.id === 'slimeCrown') changeMeters({ c: 1 });
        if (r.id === 'vipBell') changeMeters({ g: 1 });
        renderRelics(r.id);
        showToast(T('分部經理到任'), T('從舊辦公室帶來「{0}」', r.name), r.desc);
      }
    }
    $('introModal').classList.add('hidden');
    startMusic();
    PLATFORM.gameplayStart();
    const begin = () => { if (state.isFirstRun) openLetter(startFirstWeekColdOpen); else startFirstWeekColdOpen(); };
    if (store.get(PROLOGUE_KEY)) playStory(begin); else openPrologue(begin);
  }, 300);
};
$('introBtn').addEventListener('click', () => { if (!wipeOk($('introBtn'))) return; if (loadOffice().runs > 0 && termLog().n >= 2) { SFX.tick(); openContract(startShift); } else startShift(); });
if ($('dailyBtn')) {
  $('dailyBtn').addEventListener('click', () => { SFX.tick(); openDaily(); });
}

// ---------- 設定 ----------
// 申訴書（feedback.js）要用的語言、音效、進度
window.DESK_FEEDBACK = { lang: LANG, art: () => ART.set.mail(artAt), sfx: SFX, progress: () => `做過 ${loadOffice().runs || 0} 輪` };
// 重新開始要按兩次：第一下換字，三秒後恢復，半秒內的連點不算
let restartAt = 0, restartTimer = null;
function disarmRestart() {
  clearTimeout(restartTimer);
  restartAt = 0;
  $('setRestart').classList.remove('armed');
  $('setRestart').querySelector('b').textContent = T('重新開始這一局');
}
document.querySelectorAll('#setModal [data-art]').forEach(el => { el.innerHTML = ART.set[el.dataset.art](artAt, artItem, (x, y, z) => place(DECOR_ART('l_crystal'), x, y, z)); });
function renderSettings() {
  [['setMusic', music.on], ['setSfx', music.sfx]].forEach(([id, on]) => {
    $(id).querySelector('em').textContent = on ? T('開') : T('關');
    $(id).classList.toggle('off', !on);
    $(id).setAttribute('aria-pressed', String(!!on));
  });
  $('setVol').value = Math.round(music.vol * 100);
  disarmRestart();
  // 從首頁打開時，沒有「這一局」可以重來，也沒有窗口可以回
  const home = !$('introModal').classList.contains('hidden');
  $('setRestart').classList.toggle('hidden', home);
  $('setClose').textContent = home ? T('關閉') : T('回到窗口');
  const pro = PLATFORM.canBuyPro() && !PLATFORM.isPro() && loadEndings().size > 0;  // 玩完一輪才推
  $('setPro').classList.toggle('hidden', !pro);
  // 看得到的格子是雙數時申訴書只佔一格，單數時橫跨兩格（工坊網站沒有大廳，那格會藏起來，所以要用數的）
  $('setModal').classList.toggle('even', [...$('setTiles').children].filter(el => getComputedStyle(el).display !== 'none').length % 2 === 0);
}
const openSettings = () => { renderSettings(); $('setModal').classList.remove('hidden'); $('setClose').focus({ preventScroll: true }); SFX.tick(); };
$('introGear').addEventListener('click', openSettings);
$('setPro').addEventListener('click', () => { $('setModal').classList.add('hidden'); PLATFORM.buyPro(() => renderIntro()); });
$('gearBtn').addEventListener('click', openSettings);
if ($('trayDrawerBtn')) {
  $('trayDrawerBtn').addEventListener('click', () => {
    const open = $('trayDrawer').classList.toggle('hidden') === false;
    $('trayDrawerBtn').classList.toggle('open', open);
    $('trayDrawerBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
    $('trayArrow').textContent = open ? T('▴ 收合') : T('▾ 展開');
    SFX.tick();
  });
}
$('gateBtn').addEventListener('click', e => { e.stopPropagation(); reinforceGate(); });
$('setHelp').addEventListener('click', () => {
  Object.keys(COACH).forEach(id => { try { localStorage.removeItem(COACH_KEY + id); } catch (_) {} });
  $('setModal').classList.add('hidden');
  openLetter(null, true);
});
$('setStory').addEventListener('click', () => { $('setModal').classList.add('hidden'); openComic(window.DESK_COMICS.prologueSolo); });
$('setClose').addEventListener('click', () => { $('setModal').classList.add('hidden'); $('gearBtn').focus({ preventScroll: true }); });
$('setMusic').addEventListener('click', () => { startMusic(); toggleMusic(); renderSettings(); });
$('setSfx').addEventListener('click', () => { music.sfx = !music.sfx; store.set(SFX_KEY, music.sfx ? 'on' : 'off'); renderSettings(); SFX.tick(); });
$('setVol').addEventListener('input', e => setVolume(Number(e.target.value)));
$('setRestart').addEventListener('click', () => {
  if (!restartAt) {
    restartAt = Date.now();
    $('setRestart').classList.add('armed');
    $('setRestart').querySelector('b').textContent = T('再按一次確認');
    restartTimer = setTimeout(disarmRestart, 3000);
    return;
  }
  if (Date.now() - restartAt < 500) return;
  disarmRestart();
  clearActiveRun();
  $('setModal').classList.add('hidden');
  initGame(); renderIntro(); $('introModal').classList.remove('hidden');
  setMusic('paper');
});

const unlockAudio = () => { if (music.on && (!music.started || !music.el || music.el.paused)) startMusic(); };
// 只聽 click：按鈕自己的處理先跑、先決定播哪首，這裡才補，免得多載一首用不到的
['click', 'keydown'].forEach(ev => document.addEventListener(ev, unlockAudio));
$('weekGoBtn').addEventListener('click', () => {
  $('weekModal').classList.add('hidden');
  setMusic(state.week === WEEKS ? 'tense' : 'desk');
  beginWeek();
});
$('againBtn').addEventListener('click', () => playStory(() => { initGame(); renderIntro(); $('introModal').classList.remove('hidden'); }));
// 點開細節時照片讓位（見 comic.css 的 .more-open）
['weekMore', 'endMore'].forEach(id => $(id).addEventListener('toggle', e => e.target.closest('.newspaper').classList.toggle('more-open', e.target.open)));
renderGallery();

if (new URLSearchParams(location.search).has('debug')) {
  window.__desk = {
    loadOffice, termLog, startDailyShift, useAid, storyStamped, saveActiveRun, resumeActiveRun, openComic, showCard, reinforceGate, canReinforce, gateCost: () => gateCost(), music, tracks, setMusic, duckMusic,
    canHelp, useHelp, openPal, HELP,
    state: () => state, choose, advanceCard, cardOf, effective, ending,
    go: () => $('weekGoBtn').click(),
    resetEndings: () => localStorage.removeItem(SAVE_KEY), pickId: id => { pickedId = id; }
  };
}

function fitFrame() {
  const s = Math.min(innerWidth / 450, innerHeight / 800);
  document.documentElement.style.setProperty('--s', s);
  document.documentElement.style.setProperty('--fh', `${Math.min(980, innerHeight / s)}px`);  // 直長的手機把畫面拉高，不留白邊
}
addEventListener('resize', fitFrame);
fitFrame();

document.documentElement.lang = LANG;
localizeDom(document.body);
document.title = T(document.title);
['setLang'].forEach(id => {
  $(id).innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}"${k === LANG ? ' selected' : ''}>${v}</option>`).join('');
  $(id).addEventListener('change', e => {
    store.set(LANG_KEY, e.target.value);
    location.reload();
  });
});

applyDecor();
initGame();
renderIntro();
// 音樂等玩家第一次點畫面才開始（unlockAudio）；開頁就播會被瀏覽器擋，卻照樣下載整首
setInterval(() => {
  if (!state || state.over || (state.rookieRun && state.week === 1)) return;
  const pick = BROADCASTS[Math.floor(Math.random() * BROADCASTS.length)];
  if (pick) setBroadcast(pick);
}, 22000);
})();
