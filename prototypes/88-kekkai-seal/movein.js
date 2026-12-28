/**
 * 妖怪搬進主頁：同一話發動錯兩次，那隻妖怪就跳出盤面，回主頁時牠已經住進來。
 * - 沒答應讓牠住：解開那一話牠就走。答應了：解開也不走，想請走再按「去封印」解一次。
 * - 一隻只搗一種蛋；「繼續」不能被擋住、被拉、被翻。
 * - 存檔 kekkai_seal_movein_v1：{ in: { 妖怪: { keep, seen } }, miss: { 第幾話: 次數 } }
 * 新增妖怪：Y 加一筆、place() 給位置、PRANK 給搗蛋、樣式在 movein.css。
 */
(() => {
  'use strict';
  const KEY = 'kekkai_seal_movein_v1';
  const MISS_LIMIT = 2;
  const $ = (s) => document.querySelector(s);
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Y = {
    sodehiki: {
      level: 2, ratio: 373 / 512, name: '袖引小僧',
      line: '「你走太快了，我跟著袖子回來的。」', stay: '「那我站這裡。你要走再叫我。」',
      chat: ['「沒有啊，我沒拉。」', '「燈籠比較好拉。」', '「今天也很晚耶。」']
    },
    ameonna: {
      level: 18, ratio: 380 / 512, name: '雨女',
      line: '「外面沒地方躲雨。雨是我帶來的就是了。」', stay: '「那先跟你說，窗台會濕。」',
      chat: ['「我有試過去晴天的地方。到了就下雨了。」', '「貓好像不喜歡我。」', '「傘借你，屋裡用得到。」']
    },
    makuragaeshi: {
      level: 42, ratio: 336 / 512, name: '枕返',
      line: '「你家枕頭在哪？沒有？那我翻別的。」', stay: '「太好了，我今晚從貓開始。」',
      chat: ['「反過來比較好看啊。」', '「你摸一下就正了，很方便吧。」', '「我只翻，不偷。」']
    }
  };

  let home = null;
  let opts = { enter() {}, busy: () => false };
  const store = load();
  const live = new Map(); // 畫面上的：妖怪 -> { el, timer, said }
  let card = null, greetTimer = 0, rain = null, wet = null;

  function load() {
    const out = { in: {}, miss: {} };
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
      for (const id of Object.keys(Y)) {
        const v = raw.in && raw.in[id];
        if (v && typeof v === 'object') out.in[id] = { keep: !!v.keep, seen: !!v.seen };
        const n = raw.miss && raw.miss[Y[id].level];
        if (Number.isFinite(n) && n > 0) out.miss[Y[id].level] = n;
      }
    } catch {}
    return out;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} }

  const byLevel = (level) => Object.keys(Y).find((id) => Y[id].level === level);
  const atHome = () => !!home && !home.classList.contains('hidden') && home.offsetHeight > 0;
  const quiet = () => atHome() && !document.hidden && !document.querySelector('.overlay.open') && !opts.busy();
  const box = (t) => { // 換算成主頁裡的座標
    const r = (typeof t === 'string' ? $(t) : t).getBoundingClientRect(), h = home.getBoundingClientRect();
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height, r: r.right - h.left, b: r.bottom - h.top };
  };
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  /* ---- 站的位置：照真的層板量 ---- */
  function place() {
    if (!atHome()) return;
    // 已經進屋的，窗外就沒有牠的剪影
    const moon = $('#homeCaseImg');
    moon.style.visibility = [...live.keys()].some((id) => (moon.getAttribute('src') || '').includes(`/${id}.png`)) ? 'hidden' : '';
    for (const [id, one] of live) {
      let h, bottom, x, o = { x: 0, y: 0 };
      if (id === 'sodehiki') { // 御朱印帳和燈籠中間
        const a = box('#homeStampBtn .home-tab-ic'), b = box('#homeShrineBtn .home-tab-ic');
        h = 66; bottom = box('#cabPlankTabs').y + 3; x = (a.r + b.x) / 2 - h * 0.36;
      } else if (id === 'ameonna') { // 窗台右邊，左邊會被墨丸的泡泡蓋住
        const s = box('.home-sill');
        o = box('.home-stage');
        h = Math.min(118, box('.home-moon').h * 0.8); bottom = s.y + 5; x = s.r - h * 0.66;
      } else { // 櫃頂左邊
        h = 84; bottom = box('.home-cabinet').y - 11; x = Math.max(58, box('#homeOmikujiBtn').r + 8);
      }
      Object.assign(one.el.style, { left: `${x - o.x}px`, top: `${bottom - h - o.y}px`, height: `${h}px`, width: `${h * Y[id].ratio}px` });
    }
    if (wet) {
      const s = box('.home-sill'), o = box('.home-stage'), fall = Math.max(0, box('.home-cabinet').y - 18 - s.y - s.h);
      Object.assign(wet.style, { left: `${s.r - 128 - o.x}px`, top: `${s.y - 1 - o.y}px`, width: '124px', height: `${s.h}px` });
      wet.setAttribute('viewBox', `0 0 124 ${s.h}`);
      wet.style.setProperty('--fall', `${fall}px`);
      wet.innerHTML = `<ellipse cx="60" cy="3" rx="58" ry="3.4"/><path d="M34 ${s.h - 2}q-4 7 0 9 4-2 0-9Z"/><path d="M92 ${s.h - 2}q-3 6 0 8 3-2 0-8Z"/>`;
    }
  }

  /* ---- 雨女：窗外下雨、窗台積水 ---- */
  function startRain() {
    if (rain) return;
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.className = 'mv-rain'; c.width = c.height = 440; $('.home-moon').append(c);
    wet = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    wet.setAttribute('class', 'mv-wet'); wet.setAttribute('aria-hidden', 'true'); $('.home-stage').append(wet);
    const drops = Array.from({ length: 34 }, () => ({ x: Math.random() * 480, y: Math.random() * 440, l: 20 + Math.random() * 26, v: 6 + Math.random() * 4 }));
    const mine = rain = { c, raf: 0 };
    let last = 0;
    const draw = (now) => {
      if (rain !== mine) return;
      const step = last ? Math.min(3, (now - last) / 16.7) : 1; // 高更新率的手機雨也一樣快
      last = now;
      g.clearRect(0, 0, 440, 440); g.strokeStyle = '#5f7fb8'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
      for (const d of drops) {
        g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * 0.16, d.y + d.l);
        d.y += d.v * step; d.x -= d.v * 0.16 * step;
        if (d.y > 440) { d.y = -d.l; d.x = Math.random() * 500; }
      }
      g.stroke();
      if (!calm()) mine.raf = requestAnimationFrame(draw);
    };
    draw(0);
  }
  function stopRain() {
    if (!rain) return;
    cancelAnimationFrame(rain.raf); rain.c.remove(); wet.remove(); rain = wet = null;
  }

  /* ---- 枕返：把東西翻過來，點一下就翻正 ---- */
  const FLIP = ['#homeDailyBtn', '#homeEndlessBtn', '#homeZukanBtn .home-tab-ic', '#homeStampBtn .home-tab-ic', '#homeShrineBtn .home-tab-ic', '#homeGramophone img', '#homeOmikujiBtn', '#homeRulesBtn .hang-tag-txt', '#homeGearBtn .hang-tag-txt', '#homeCaseCat .sumimaru-rig'];
  const flipped = () => [...document.querySelectorAll('.mv-flip')];
  const upright = (el) => el.classList.remove('mv-flip');
  function flipOne() {
    const all = flipped();
    if (all.length >= 3) { upright(all[0]); return; }
    const pool = FLIP.map($).filter((e) => e && !all.includes(e) && e.getClientRects().length);
    const el = pool[Math.floor(Math.random() * pool.length)];
    if (!el) return;
    el.classList.add('mv-turn');
    void el.offsetWidth;
    el.classList.add('mv-flip');
    if (el.matches('.sumimaru-rig')) setTimeout(() => upright(el), 2600); // 貓自己會翻回來
  }

  /* ---- 袖引小僧：拉你碰到的東西。只動按鈕裡面的圖，按鈕本身不動，才不會害人按空 ---- */
  function tug(el) {
    const one = live.get('sodehiki');
    if (!one || !el) return;
    replay(one.el, 'pull');
    if (calm()) return;
    const a = box(el), b = box(one.el), dx = b.x + b.w / 2 - a.x - a.w / 2, dy = b.y + b.h / 2 - a.y - a.h / 2, n = Math.hypot(dx, dy) || 1;
    const t = `${dx / n * 11}px ${dy / n * 7}px`;
    el.animate([{ translate: '0 0' }, { translate: t, offset: 0.25 }, { translate: '0 0', offset: 0.45 }, { translate: t, offset: 0.65 }, { translate: '0 0' }], { duration: 700, easing: 'ease-in-out' });
  }

  const PRANK = {
    sodehiki: () => tug($(Math.random() < 0.6 ? '#homeShrineBtn .home-tab-ic' : '#homeStampBtn .home-tab-ic')),
    ameonna: null, // 雨一直下，不用另外搗蛋
    makuragaeshi: () => { replay(live.get('makuragaeshi').el, 'hop'); flipOne(); }
  };
  function schedule(id, first) {
    const one = live.get(id);
    if (!one || !PRANK[id]) return;
    clearTimeout(one.timer);
    const base = store.in[id].keep ? 14000 : 6500; // 答應讓牠住，牠就收斂一點
    one.timer = setTimeout(() => { if (quiet() && !card) PRANK[id](); schedule(id); }, (first ? 2500 : base) + Math.random() * 3000);
  }

  /* ---- 紙條 ---- */
  function closeCard() {
    if (!card) return false;
    card.remove(); card = null;
    return true;
  }
  function openCard(id, text) {
    closeCard();
    const one = live.get(id);
    if (!one) return;
    const ask = !store.in[id].keep;
    card = document.createElement('div');
    card.className = 'mv-card'; card.setAttribute('role', 'dialog');
    card.innerHTML = `<b></b><p></p><div><button type="button" data-a="seal">去封印</button></div>`;
    card.querySelector('b').textContent = Y[id].name;
    card.querySelector('p').textContent = text;
    if (ask) {
      card.querySelector('[data-a]').className = 'main';
      card.querySelector('div').insertAdjacentHTML('beforeend', '<button type="button" data-a="keep">讓牠住</button>');
    }
    home.append(card);
    setCard(one);
    // 英日文字由 i18n 換上後高度會變，再排一次
    requestAnimationFrame(() => { if (card && live.get(id) === one) setCard(one); });
    card.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]');
      if (!b) return;
      if (b.dataset.a === 'seal') { // 要請牠走：解開那一話就離開
        store.in[id].keep = false; save(); closeCard(); opts.enter(Y[id].level);
      } else {
        store.in[id].keep = true; save(); schedule(id); openCard(id, Y[id].stay);
      }
    });
  }
  function setCard(one) {
    const b = box(one.el), h = card.offsetHeight, go = box('#homeStartBtn');
    card.style.width = '';
    let x = Math.max(10, Math.min(home.clientWidth - 246, b.x + b.w / 2 - 118)), y = b.y - h - 8;
    if (y < 8) y = b.b + 8;
    if (y < go.b && y + h > go.y) { // 會壓到「繼續」就改放委託紙下面
      card.style.width = '216px';
      const under = box('#cabPlankCase').y + 4, tall = card.offsetHeight;
      if (under + tall <= home.clientHeight - 4) { x = Math.max(6, b.x - 222); y = under; }
      else { card.style.width = ''; y = Math.max(8, go.y - h - 8); } // 早期層架少，下面放不下
    }
    card.style.left = `${x}px`; card.style.top = `${y}px`;
  }

  /* ---- 出現、離開 ---- */
  function show(id) {
    if (live.has(id)) return;
    const el = document.createElement('button');
    el.type = 'button'; el.className = `mv${store.in[id].seen ? '' : ' come'}`; el.setAttribute('aria-label', Y[id].name);
    el.innerHTML = `<img src="assets/${id}.png" alt="">`;
    (id === 'ameonna' ? $('.home-stage') : home).append(el);
    const one = { el, timer: 0, said: 0 };
    live.set(id, one);
    el.addEventListener('click', () => {
      if (closeCard()) return;
      replay(el, 'hop');
      openCard(id, store.in[id].keep ? Y[id].chat[one.said++ % Y[id].chat.length] : Y[id].line);
    });
  }
  function drop(id) {
    const one = live.get(id);
    delete store.in[id];
    if (!one) return;
    clearTimeout(one.timer); live.delete(id); one.el.remove(); closeCard();
    if (id === 'ameonna') stopRain();
    if (id === 'makuragaeshi') flipped().forEach(upright);
  }
  function greet() {
    const id = [...live.keys()].find((k) => !store.in[k].seen);
    if (!id || !atHome()) return;
    if (!quiet() || card) { greetTimer = setTimeout(greet, 1500); return; } // 教學或彈窗還開著，等它結束
    store.in[id].seen = true; save();
    openCard(id, Y[id].line);
  }
  // 從盤面跳出去，往「主頁」的方向跑
  function flee(id) {
    if (calm()) return;
    const board = $('#boardWrap'), back = $('#backHomeBtn');
    const from = board.getBoundingClientRect(), to = back.getBoundingClientRect(), s = 96;
    const f = document.createElement('div');
    f.className = 'mv-flee'; f.innerHTML = `<img src="assets/${id}.png" alt="">`;
    const x0 = from.left + from.width / 2 - s / 2, y0 = from.top + from.height / 2 - s / 2, x1 = to.left + to.width / 2 - s / 2, y1 = to.top + to.height / 2 - s / 2;
    document.body.append(f);
    f.animate([
      { translate: `${x0}px ${y0}px`, opacity: 1 }, { translate: `${x0}px ${y0 - 34}px`, offset: 0.22 }, { translate: `${x0}px ${y0}px`, offset: 0.4 },
      { translate: `${(x0 + x1) / 2}px ${Math.min(y0, y1) + 30}px`, offset: 0.7 }, { translate: `${x1}px ${y1}px`, opacity: 0 }
    ], { duration: 1150, easing: 'ease-in-out' }).onfinish = () => {
      f.remove();
      back.animate([{ rotate: '0deg' }, { rotate: '9deg' }, { rotate: '-6deg' }, { rotate: '0deg' }], 420);
    };
  }

  window.KekkaiMoveIn = {
    /** enter(關卡 id)：進那一話；busy()：主頁教學進行中 */
    init(o) {
      opts = Object.assign(opts, o);
      home = $('#homeScreen');
      home.addEventListener('pointerdown', (e) => {
        if (card && !card.contains(e.target) && !e.target.closest('.mv')) closeCard();
        const b = e.target.closest('button');
        if (!b || b.id === 'homeStartBtn' || b.closest('.mv, .mv-card')) return;
        tug(b.querySelector('.home-tab-ic, .fb-yks, .hang-tag-txt, img'));
      }, true);
      home.addEventListener('click', (e) => { // 按到才翻正；手指還壓著就轉會按空
        const b = e.target.closest('button');
        const f = b && (b.matches('.mv-flip') ? b : b.querySelector('.mv-flip'));
        if (f) upright(f);
      }, true);
      addEventListener('resize', () => { closeCard(); place(); });
      if (document.fonts) document.fonts.ready.then(place);
    },
    /** 主線發動錯誤（還沒解開的那一話） */
    miss(level) {
      const id = byLevel(level);
      if (!id || store.in[id]) return;
      store.miss[level] = (store.miss[level] || 0) + 1;
      if (store.miss[level] >= MISS_LIMIT) {
        delete store.miss[level];
        store.in[id] = { keep: false, seen: false };
        flee(id);
      }
      save();
    },
    /** 解開了：沒答應讓牠住的就離開 */
    sealed(level) {
      const id = byLevel(level);
      if (!id) return;
      delete store.miss[level];
      if (store.in[id] && !store.in[id].keep) drop(id);
      save();
    },
    home() {
      clearTimeout(greetTimer);
      Object.keys(store.in).forEach((id) => { show(id); schedule(id, true); });
      if (live.has('ameonna')) startRain();
      place();
      greetTimer = setTimeout(greet, 1150);
    },
    leave() {
      clearTimeout(greetTimer); closeCard(); stopRain();
      live.forEach((one) => clearTimeout(one.timer));
    },
    close: closeCard
  };
})();
