/* 劇情裡的墨丸：開場在書桌上的動作、其他章節一句一個動作、跟著牠走的鏡頭。圖與每格參數在 tools/story_cat.py、story_cat_more.py。
   座標跟 tools/bg_art.py 相同（一個場景寬 600；書桌往右接到 1190）。墨丸從頭到尾一樣大，要特寫就推鏡頭。 */
(function (root) {
  'use strict';
  const X0 = 5, Y0 = 8, SPAN = 590, FEET = 340 / 356, RATIO = 427 / 460, COL = 4, FPS = 12;
  const SHEETS = { wake: 6, sniff: 11, move: 6, book: 11, bookprop: 5, bookarm: 5, count: 9, countprop: 4, countarm: 5, pile: 3, track: 8, tangle: 9, lounge: 7 };
  const OPENING = Object.keys(SHEETS);
  /* 補畫的中間格（story-frames.js，由 tools/story_cat.py 產生）：n＝總格數，p['3-4']＝[從第幾格開始, 補幾張, 幾毫秒接完, 倒著播] */
  const FRAMES = root.KEKKAI_STORY_FRAMES || {}, SCOL = 8, VER = 4;
  const url = (n) => `assets/story/${n}.webp?v=${n === 'lead' ? 5 : VER}`;
  const ALSO = { book: ['bookarm'], count: ['countarm'] };
  const CROUCH = 0, JUMP = 1, WALK = [2, 3, 4, 5];
  /* 桌上三個位置，由右往左走：紙堆 → 百鬼錄 → 算盤 */
  const PILE = { x: 1030, y: 790, w: 290 }, TOP = 724, BOOK = { x: 842, y: 782 }, COUNT = { x: 634, y: 784 }, AISLE = { x: 284, y: 806 };
  const W = { wake: 252, sniff: 286, move: 290, book: 300, count: 262, track: 282, tangle: 268, lounge: 286 };

  const clamp = (v) => Math.max(0, Math.min(1, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const ease = (k) => k * k * (3 - 2 * k);
  const at = (t, a, b) => clamp((t - a) / (b - a));
  const beat = (t, list, fps = FPS) => list[Math.floor(t * fps) % list.length];
  const cat = (sheet, f, x, y) => ({ sheet, f, x, y, w: W[sheet] });
  /* 兩點之間跳一下；跳躍那格畫在半空，腳比別格高 */
  const JUMP_LIFT = 78;
  function hop(k, a, b, high) {
    return cat('move', JUMP, mix(a.x, b.x, k), mix(a.y, b.y, k) - high * 4 * k * (1 - k) + JUMP_LIFT);
  }

  /* 每個動作：秒數 → 這一刻的墨丸、手、道具 */
  const ACTS = {
    /* 鏡頭往右推到紙堆，紙堆先抖兩下，墨丸竄出來，落地拍三下，然後邊喘邊喊 */
    wake(t) {
      const s = { pile: 0, papers: at(t, 0.92, 3) * 2.08 };
      if (t < 0.9) { s.pile = t > 0.45 && Math.floor(t * 14) % 2 ? 1 : 0; return s; }
      const k = at(t, 0.9, 1.34);
      if (k < 1) {
        const y = k < 0.6 ? mix(TOP + 200, TOP - 46, 1 - (1 - k / 0.6) ** 2) : mix(TOP - 46, TOP, ((k - 0.6) / 0.4) ** 2);
        s.cat = cat('wake', 0, PILE.x, y); s.behind = k < 0.45; s.pile = k < 0.3 ? 1 : 0;
        return s;
      }
      const u = t - 1.34;
      s.pile = u < 0.17 ? 2 : 0;
      if (u < 0.34) s.cat = cat('wake', 1, PILE.x, TOP);
      else if (u < 1.34) {
        const i = Math.floor((u - 0.34) * FPS);
        s.cat = cat('wake', [2, 2, 1, 1, 3, 3, 1, 1, 2, 2, 1, 1][i], PILE.x, TOP);
        if (i % 4 === 2) s.pile = 1;
      } else s.cat = cat('wake', beat(u - 1.34, [1, 1, 5, 5, 1, 1, 5, 5, 4, 4, 4, 4, 1, 1, 5, 5, 1, 1, 4, 4, 4, 4, 4, 4], 10), PILE.x, TOP);
      return s;
    },
    /* 站直、抬頭、一直聞 */
    sniff(t) {
      const i = Math.floor(t * 10);
      return { cat: cat('sniff', i < 6 ? i >> 1 : 3 + ((i - 6) >> 1) % 8, PILE.x - 4, TOP + (t < 0.1 ? 5 : 0)) };
    },
    /* 跳下紙堆，坐到書後面，翻三頁，翻到被撕掉的那頁，抬頭看你 */
    book(t) {
      const s = { book: 0 };
      if (t < 0.16) { s.cat = cat('move', CROUCH, PILE.x - 6, TOP); s.pile = 1; return s; }
      if (t < 0.56) { s.cat = hop(at(t, 0.16, 0.56), { x: PILE.x - 6, y: TOP }, BOOK, 46); return s; }
      if (t < 0.72) { s.cat = cat('move', CROUCH, BOOK.x, BOOK.y); return s; }
      const u = t - 0.72, n = Math.floor(u / 0.46), f = Math.floor((u % 0.46) / 0.092);
      if (n < 3) {
        s.cat = cat('book', n % 2 ? 1 : 0, BOOK.x, BOOK.y); s.arm = ['bookarm', [0, 1, 2, 3, 4][f]];
        s.book = [0, 1, 2, 3, n === 2 ? 4 : 0][f];
        return s;
      }
      const v = u - 1.38;
      s.book = 4; s.scraps = v;
      s.cat = cat('book', v < 0.5 ? 2 : v % 3.4 > 3.25 ? 10 : 4 + Math.floor(v * 7) % 6, BOOK.x, BOOK.y);
      s.arm = ['bookarm', v < 0.12 ? 2 : 0];
      return s;
    },
    /* 往左走兩步到算盤，噼哩啪啦撥完，兩手一拍，等你出門 */
    count(t) {
      const s = { book: 4 };
      if (t < 0.84) {
        const k = at(t, 0.04, 0.84);
        s.cat = cat('move', WALK[Math.floor(t * 10) % 4], mix(BOOK.x, COUNT.x, k), mix(BOOK.y, COUNT.y, k) - 4);
        return s;
      }
      const u = t - 0.84;
      if (u < 1.5) {
        const i = Math.floor(u * 10);
        s.cat = cat('count', i % 4 < 2 ? 7 : 1, COUNT.x, COUNT.y); s.arm = ['countarm', i % 2 ? 1 + (i >> 1) % 2 : 0]; s.count = (i >> 1) % 4;
        return s;
      }
      const v = u - 1.5;
      if (v < 0.2) { s.cat = cat('count', 8, COUNT.x, COUNT.y); s.arm = ['countarm', 3]; s.count = 3; return s; }
      s.count = 3; s.kick = v < 0.4 ? -7 * Math.sin(at(v, 0.2, 0.4) * Math.PI) : 0;
      s.cat = cat('count', v < 0.45 ? 7 : v % 3.1 > 2.95 ? 6 : Math.floor(v * 7) % 6, COUNT.x, COUNT.y);
      s.arm = ['countarm', v > 0.9 && v % 1.4 < 0.7 && Math.floor(v * 7) % 2 ? 4 : 0];
      return s;
    },
    track: (t) => ({ cat: cat('track', Math.floor(t * 7) % 8, AISLE.x, AISLE.y) }),
    /* 先掙扎，掙不開，瞪你 */
    tangle(t) {
      const c = t % 4.2;
      return { cat: cat('tangle', c < 1.5 ? Math.floor(c * 11) % 4 : c > 3 && c < 3.15 ? 8 : 4 + Math.floor(c * 5) % 4, AISLE.x, AISLE.y - (t < 0.18 ? 14 * Math.sin(at(t, 0, 0.18) * Math.PI) : 0)) };
    },
    lounge(t) {
      return { cat: cat('lounge', t % 3.6 > 3.42 ? 6 : Math.floor(t * 6) % 6, AISLE.x, AISLE.y + 4 - (t < 0.22 ? 16 * (1 - at(t, 0, 0.22) ** 2) : 0)) };
    }
  };
  /* 其他章節：每句一個動作。n＝格數，w＝寬（讓每個動作的頭一樣大），go＝先演一次的格子，loop＝之後一直演，shut＝偶爾眨眼那格；fps 是 go、loop 的速度 */
  const r = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const hold = (f, n) => Array(n).fill(f);
  const MORE = {
    report: { n: 8, w: 291, go: [...r(0, 3), ...r(0, 3), ...r(0, 3)], loop: r(4, 7), fps: [7, 5] },
    guard: { n: 6, w: 305, go: [0, 0, 1, 1, 0, 0, 1, 1], loop: r(2, 5), fps: [9, 5] },
    umbrella: { n: 6, w: 400, go: [0, 1, 0, 1, 0, 1, 2, 3, 4, 5], loop: [...r(2, 5), ...r(2, 5), ...r(2, 5), ...r(2, 5), 0, 1, 0, 1, 0, 1], fps: [10, 8] },
    mask: { n: 8, w: 268, go: [0, 0, 1, 1, 0, 0, 1, 1, 2, 2, 3, 3], loop: r(4, 7), fps: [7, 4] },
    foxfire: { n: 8, w: 336, go: [], loop: r(0, 7), fps: [7, 7] },
    onbook: { n: 7, w: 298, go: [], loop: [...r(0, 5), ...r(0, 5), ...r(0, 5), 6, 6, 6, 6], fps: [6, 6] },
    groom: { n: 6, w: 273, go: [...r(0, 3), ...r(0, 3), ...r(0, 3), ...r(0, 3)], loop: [4, 4, 4, 5, 5, 5], fps: [7, 7] },
    flop: { n: 7, w: 285, go: [], loop: r(0, 5), shut: 6, fps: [4, 4] },
    cover: { n: 6, w: 285, go: [...r(0, 3), ...r(0, 3)], loop: [...hold(5, 7), 4, 5, 4, 5, ...hold(5, 5), ...r(0, 3)], fps: [8, 7] },
    leash: { n: 7, w: 291, go: [], loop: r(0, 5), shut: 6, fps: [6, 6] },
    swat: { n: 4, w: 345, go: [], loop: r(0, 3), fps: [7, 7] },
    moth: { n: 8, w: 345, go: [], loop: r(0, 7), fps: [8, 8] }, // 只有首頁用；看紙蛾飛到哪裡才換格，順序在 game.js 的 MOTH_PLAY
    lampoff: { n: 5, w: 291, go: hold(0, 1), loop: r(0, 3), shut: 4, fps: [3, 3], dark: 3.4 },
    listen: { n: 5, w: 330, go: [], loop: [0, 1, 2, 3, 0, 1, 2, 3, 4, 4, 4], fps: [4, 4] },
    scrap: { n: 8, w: 312, go: [...r(0, 3), ...r(0, 3), ...r(0, 3)], loop: r(4, 7), fps: [8, 5] },
    cold: { n: 6, w: 291, go: [], loop: [...r(0, 3), ...r(0, 3), ...r(0, 3), ...r(0, 3), 4, 5, 4, 5, 4, 5, 4, 5], fps: [11, 11] },
    go: { n: 6, w: 291, go: [...r(0, 3), ...r(0, 3), ...r(0, 3)], loop: [4, 4, 4, 5, 5, 5, 4, 4, 4, 5, 5, 5, ...r(0, 3), ...r(0, 3)], fps: [9, 8] },
    nose: { n: 6, w: 273, go: [...r(0, 3), ...r(0, 3), ...r(0, 3)], loop: [4, 4, 4, 5, 5, 5, 4, 4, 4, 5, 5, 5, ...r(0, 3)], fps: [8, 6] },
    deaf: { n: 4, w: 273, go: [], loop: r(0, 3), fps: [7, 7] },
    hiss: { n: 6, w: 312, go: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1], loop: [...r(2, 5), ...r(2, 5), ...r(2, 5), 0, 1, 0, 1, 0, 1, 0, 1], fps: [12, 8] },
    stretch: { n: 8, w: 312, go: [0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 2, 2, 3, 1, 0], loop: r(4, 7), fps: [7, 4] },
    brace: { n: 4, w: 268, go: [], loop: [0, 1, 0, 1, 0, 1, 0, 1, 2, 3, 2, 3, 2, 3, 2, 3], fps: [10, 10] },
    contract: { n: 7, w: 298, go: [0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 2], loop: r(3, 6), fps: [9, 5] },
    farewell: { n: 7, w: 291, go: [], loop: r(0, 5), shut: 6, fps: [4, 4] },
    march: { n: 9, w: 305, go: [...r(0, 3), ...r(0, 3), ...r(0, 3), ...r(0, 3)], loop: r(4, 7), shut: 8, fps: [8, 5], from: 130 },
    ready: { n: 6, w: 285, go: [], loop: [...r(2, 5), ...r(2, 5), ...r(2, 5), 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1], fps: [8, 8] },
    nap: { n: 7, w: 318, go: [0, 0, 1, 1, 1, 1, 1, 2, 2, 0], loop: r(3, 6), fps: [6, 3] },
    beside: { n: 10, w: 318, go: [0, 0, 1, 1, 0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 4, 4, 4], loop: r(5, 8), shut: 9, fps: [4, 4] },
    shut: { n: 8, w: 285, go: [0, 0, 1, 1, 2, 3, 2, 3, 1], loop: [...r(4, 7), ...r(4, 7), ...r(4, 7), 2, 3, 2, 3], fps: [9, 6] },
    brush: { n: 9, w: 273, go: [0, 0, 0, 0, 1, 1, 1], loop: r(2, 7), shut: 8, fps: [5, 5] },
    /* 每卷中段 */
    trail: { n: 8, w: 312, go: [0, 0, 0, 1, 2, 3, 2, 3, 2, 3], loop: r(4, 7), fps: [7, 5] },
    wring: { n: 7, w: 262, go: [], loop: r(0, 5), shut: 6, fps: [7, 7] },
    turnmask: { n: 7, w: 262, go: [0, 0, 0, 0, 0, 1, 1, 1, 2], loop: r(3, 6), fps: [7, 4] },
    tug: { n: 6, w: 298, go: [], loop: [...r(0, 3), ...r(0, 3), ...r(0, 3), 4, 5, 5, 5, 5, 4], fps: [10, 10] },
    lookup: { n: 9, w: 262, go: [...r(0, 3), ...r(0, 3), ...r(0, 2)], loop: r(4, 7), shut: 8, fps: [5, 4] },
    scarf: { n: 9, w: 262, go: [0, 1, 0, 1, 0, 1, 2, 3, 2, 3], loop: r(4, 7), shut: 8, fps: [5, 4] },
    clogs: { n: 8, w: 312, at: { x: 176, y: 654, k: 0.8 }, /* 碼頭窄，站原位木屐會出畫面 */ go: [...r(0, 3), ...r(0, 3), ...r(0, 3)], loop: r(4, 7), fps: [8, 5] },
    lead: { n: 15, w: 305, go: r(0, 9), loop: r(10, 13), shut: 14, fps: [11, 5], from: 118 },
    bellpaw: { n: 7, w: 262, go: [0, 0, 0, 1], loop: r(2, 5), shut: 6, fps: [7, 4] },
    lastline: { n: 8, w: 312, go: [...r(0, 3), ...r(0, 3), ...r(0, 3)], loop: r(4, 7), fps: [8, 5] }
  };
  /* 只有首頁會做的；lounge、sniff 借開場的圖 */
  const HOME = {
    doze: { n: 9, w: 285, go: [0, 0, 0, 1, 1, 1], loop: [...hold(2, 4), ...hold(3, 5), ...hold(4, 5), ...hold(5, 7), ...hold(6, 3), ...hold(7, 4), ...hold(8, 4)], fps: [5, 5] },
    roll: { n: 8, w: 305, go: [], loop: [0, 1, 0, 1, 0, 1, 2, 2, 3, 4, 5, 5, 5, 6, 7, 0], fps: [8, 8] },
    tune: { n: 10, w: 268, go: [8, 8, 9, 9], loop: r(0, 7), fps: [6, 6] },
    stroll: { n: 64, cols: 8, w: 310, go: [], loop: r(0, 63), fps: [60, 60] }, // 一列 8 格，圖才不會太長； 第幾格由 game.js 照走了多遠決定
    leap: { n: 56, w: 345, go: [], loop: r(0, 55), fps: [20, 20] }, // 跳：第幾格演什麼，看 game.js 的 LEAP
    turn: { n: 30, w: 262, go: [], loop: r(0, 29), fps: [60, 60] }, // 坐著轉身：前 15 格側面到正面，後 15 格是翻面之後
    sitdown: { n: 48, w: 314, go: [], loop: r(0, 23), fps: [60, 60] }, // 走路停下來坐好；24～47 是左右腳對調的，倒著播就是起身
    claw: { n: 12, w: 345, go: [], loop: r(0, 11), fps: [24, 24] }, // 同上，照敲木魚的節奏
    lounge: { n: 7, w: W.lounge, go: [], loop: r(0, 5), shut: 6, fps: [6, 6] },
    sniff: { n: 11, w: W.sniff, go: [0, 0, 1, 2], loop: r(3, 10), fps: [6, 6] }
  };
  /* 每個場景站哪裡：要站在畫得出地面的地方。事務所用書桌中間那塊。k＝站遠一點（古潭那雙眼睛才不會疊在牠頭上） */
  const SPOT = { office: BOOK, shrine: { x: 300, y: 886 }, inari: { x: 300, y: 880 }, mansion: { x: 290, y: 860 }, forest: { x: 300, y: 900 }, harbor: { x: 150, y: 654 }, temple: { x: 240, y: 880 }, valley: { x: 300, y: 1000, k: 0.82 }, mountain: { x: 300, y: 890 } };
  /** 這個動作演到第 t 秒是哪一格 */
  function frameOf(m, t) {
    const u = t - m.go.length / m.fps[0];
    return u > 0 && m.shut && u % 3.6 > 3.42 ? m.shut : u < 0 ? m.go[Math.floor(t * m.fps[0])] : beat(u, m.loop, m.fps[1]);
  }
  const ENTER = 0.62;
  const far = (c, p) => (p.k ? { ...c, w: c.w * p.k } : c);
  Object.keys(MORE).forEach((name) => {
    const m = MORE[name];
    SHEETS[name] = m.n; W[name] = m.w;
    ACTS[name] = (t) => {
      const p = m.at || SPOT[stage.scene] || SPOT.shrine;
      /* 牠本來不在畫面上：從你腳邊（對話框後面）跳到前面，不要從側面的牆走進來 */
      if (stage.enter) {
        if (t < 0.46) return { cat: far(hop(at(t, 0, 0.46), { x: p.x + 150, y: p.y + 250 }, p, 90), p) };
        if (t < ENTER) return { cat: far(cat('move', CROUCH, p.x, p.y), p) };
        t -= ENTER;
      }
      const len = m.go.length / m.fps[0], f = frameOf(m, t);
      const y = p.y - (stage.enter || t > 0.18 ? 0 : 10 * Math.sin(at(t, 0, 0.18) * Math.PI));
      return { cat: far(cat(name, f, p.x + (m.from ? m.from * (1 - at(t, 0, len)) : 0), y), p), dark: m.dark && t > m.dark };
    };
  });

  /* 鏡頭：看哪裡（中心 x、腳底 y）、要看到多寬多高 */
  const LOOK = {
    wake: [1020, 800, 330, 370], sniff: [1015, 800, 330, 360], book: [842, 794, 340, 330], count: [640, 796, 330, 330],
    track: [300, 818, 560, 700], tangle: [300, 818, 560, 700], lounge: [300, 818, 560, 700]
  };
  const DESK = ['wake', 'sniff', 'book', 'count'];
  const look = (name, scene) => {
    if (LOOK[name]) return LOOK[name];
    const p = SPOT[scene] || SPOT.shrine;
    return scene === 'office' ? [p.x, p.y + 14, 360, 350] : scene === 'harbor' ? [p.x + 60, p.y + 26, 440, 480] : [p.x, p.y + 18, 520, 640];
  };

  let stage = null, layers = null, act = '', start = 0, raf = 0, size = 0;
  const still = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function layer(name, z) {
    const el = document.createElement('i');
    el.className = `vn-act vn-act-${name}`;
    el.style.zIndex = z;
    stage.box.appendChild(el);
    return { el, last: '' };
  }
  /* 圖先放進各自的層裡，換動作時才不會閃一下 */
  /** acts：這段劇情會用到的動作；開場不傳，桌上的紙堆、書、算盤也只有開場有 */
  function mount(parent, acts) {
    unmount();
    const box = document.createElement('div');
    box.className = 'vn-actor';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', '墨丸');
    parent.appendChild(box);
    stage = { parent, box, props: !acts, scene: '', enter: false };
    layers = { pile: layer('pile', 1), cat: layer('cat', 2), book: layer('prop', 3), count: layer('prop', 3), arm: layer('arm', 4), papers: [], scraps: [] };
    for (let i = 0; i < 6; i++) layers.papers.push(layer(i % 3 === 2 ? 'paper is-back' : 'paper', 5));
    for (let i = 0; i < 4; i++) layers.scraps.push(layer('scrap', 5));
    stage.imgs = {};
    warm(acts ? ['move'] : ['pile', 'bookprop', 'countprop', 'move']);
    size = 0; act = '';
    raf = root.requestAnimationFrame(tick);
  }
  /** 先把接下來要用的圖載好、解開；一次只留幾張，整段一起放會吃掉手機一兩百 MB 記憶體 */
  function warm(names) {
    if (!stage) return;
    names.filter(Boolean).flatMap((n) => [n, ...(ALSO[n] || [])]).forEach((n) => {
      if (!SHEETS[n]) return;
      const im = stage.imgs[n] || new Image();
      delete stage.imgs[n];
      stage.imgs[n] = im;
      if (!im.src) { im.src = url(n); im.decode().catch(() => {}); }
    });
    Object.keys(stage.imgs).slice(0, -10).forEach((n) => delete stage.imgs[n]);
  }
  /** 換格時不直接跳過去，先走完補畫的中間格 */
  function tween(l, sheet, f, t) {
    if (l.on !== sheet || t < l.t0) { l.on = sheet; l.f = f; l.tw = null; l.t0 = t; }
    if (f !== l.f) { l.tw = ((FRAMES[sheet] || {}).p || {})[`${l.f}-${f}`]; l.f = f; l.t0 = t; }
    if (!l.tw) return f;
    const [from, n, ms, back] = l.tw, j = Math.floor((t - l.t0) * 1000 / ms * (n + 1));
    if (j >= n) { l.tw = null; return f; }
    return from + (back ? n - 1 - j : j);
  }
  function unmount() {
    if (raf) root.cancelAnimationFrame(raf);
    raf = 0; act = '';
    if (stage) { stage.box.remove(); stage.parent.parentElement.classList.remove('lamp-off'); }
    stage = layers = null;
  }
  function put(l, sheet, f, x, y, w, t) {
    if (sheet) f = tween(l, sheet, f, t); else l.on = '';
    const key = sheet ? `${sheet},${f},${x.toFixed(1)},${y.toFixed(1)},${size}` : '';
    if (l.last === key) return;
    l.last = key;
    const st = l.el.style;
    if (!sheet) { st.visibility = 'hidden'; return; }
    const n = (FRAMES[sheet] || {}).n || SHEETS[sheet], pw = w * size, ph = pw * RATIO;
    if (l.sheet !== sheet || l.size !== size) {
      l.sheet = sheet; l.size = size;
      st.width = `${pw}px`; st.height = `${ph}px`;
      st.backgroundImage = `url(${url(sheet)})`;
      st.backgroundSize = `${pw * Math.min(SCOL, n)}px ${ph * Math.ceil(n / SCOL)}px`;
    }
    st.visibility = 'visible';
    st.backgroundPosition = `${-(f % SCOL) * pw}px ${-Math.floor(f / SCOL) * ph}px`;
    st.transform = `translate(${(x - X0) * size - pw / 2}px, ${(y - Y0) * size - ph * FEET}px)`;
  }
  function bit(l, on, x, y, a, k) {
    l.el.style.visibility = on ? 'visible' : 'hidden';
    if (on) l.el.style.transform = `translate(${(x - X0) * size}px, ${(y - Y0) * size}px) rotate(${a}deg) scale(${size}, ${size * k})`;
  }
  function draw(t) {
    size = stage.box.clientWidth / SPAN;
    if (!size) return;
    const desk = stage.props && stage.scene === 'office';
    const s = act ? ACTS[act](t) : {};
    if (!!s.dark !== !!stage.dark) { stage.dark = !!s.dark; stage.parent.parentElement.classList.toggle('lamp-off', stage.dark); }
    put(layers.pile, desk && 'pile', s.pile || 0, PILE.x, PILE.y, PILE.w, t);
    put(layers.book, desk && 'bookprop', s.book || 0, BOOK.x, BOOK.y, W.book, t);
    put(layers.count, desk && 'countprop', s.count || 0, COUNT.x, COUNT.y + (s.kick || 0), W.count, t);
    const c = s.cat;
    layers.cat.el.style.zIndex = s.behind ? 0 : 2;
    put(layers.cat, c && c.sheet, c && c.f, c && c.x, c && c.y, c && c.w, t);
    put(layers.arm, s.arm && c && s.arm[0], s.arm && s.arm[1], c && c.x, c && c.y + (s.kick || 0), c && c.w, t);
    /* 被掀起來的求救紙：往上噴、翻著飄下來 */
    layers.papers.forEach((l, i) => {
      const u = (s.papers || 0) - i * 0.03, d = i % 2 ? 1 : -1;
      bit(l, u > 0 && u < 1.9, PILE.x + d * (30 + i * 14) + d * (150 - i * 12) * (1 - Math.exp(-u * 1.8)), TOP - 10 - (330 + i * 26) * u * Math.exp(-u * 1.1) + 150 * u * u, d * (20 + u * (150 + i * 30)), Math.cos(u * (5 + i)) * 0.5 + 0.7);
    });
    layers.scraps.forEach((l, i) => {
      const v = s.scraps || 0, u = v - i * 0.07;
      bit(l, v && u > 0 && u < 2.3, BOOK.x - 24 - i * 13 + Math.sin(u * 3 + i) * 12, BOOK.y - 40 - 150 * u * Math.exp(-u * 0.9) + 26 * u * u, 30 * i + u * 80, 1);
    });
  }
  function tick(ts) {
    raf = root.requestAnimationFrame(tick);
    if (!start) start = ts;
    draw(still() ? 6 : (ts - start) / 1000);
  }
  /** scene：現在的場景；name：這一頁的動作，沒有就只擺道具 */
  /** soon：再下一頁的動作，先載 */
  function play(scene, name, soon) {
    if (!stage) return;
    warm([name, ...(soon || [])]);
    const next = ACTS[name] ? name : '';
    if (!stage.props && next && next === act && scene === stage.scene) return; // 同一個動作接著演，不要從頭來
    stage.enter = !stage.props && !act && scene === stage.scene && scene !== 'office' && !still();
    stage.scene = scene;
    act = next;
    start = 0;
    [layers.pile, layers.book, layers.count, layers.cat, layers.arm].forEach((l) => { l.t0 = 0; });
    draw(0);
  }
  /** 鏡頭的 transform：把墨丸放在對話框上面那塊的中間，任何螢幕比例都不會被框蓋住、也不會拍到場景外 */
  function camera(name, bg, view, floor, scene) {
    const [cx, base, w, h] = look(name, scene), s = bg.offsetWidth / SPAN, left = bg.offsetLeft;
    const wide = DESK.includes(name) || scene === 'office' ? 2 : 1, full = bg.offsetWidth, tall = bg.offsetHeight;
    const z = Math.max(1, Math.min(1.8, view / (w * s), (floor - 46) / (h * s)));
    const tx = Math.min(-left, Math.max(view - left - full * wide * z, view / 2 - left - (cx - X0) * s * z));
    const ty = Math.min(0, Math.max(floor + 40 - tall * z, floor - 34 - (base - Y0) * s * z));
    return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${z.toFixed(3)})`;
  }
  root.KekkaiStoryCat = { mount, unmount, play, camera, has: (n) => !!ACTS[n], dev: { ACTS, MORE, OPENING },
    /* 首頁借同一套動作（assets/sumi_home/，每套換裝一份）：第幾格、共幾格、比坐姿大多少 */
    pose: (n, t) => { const m = HOME[n] || MORE[n]; return { f: frameOf(m, t), n: m.n, k: m.w / 262, cols: m.cols || COL }; } };
})(window);
