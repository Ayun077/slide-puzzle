/* 開場劇情裡的墨丸：在書桌上的動作、跟著牠走的鏡頭。圖與每格參數在 tools/story_cat.py。
   座標跟 tools/bg_art.py 相同（一個場景寬 600；書桌往右接到 1190）。墨丸從頭到尾一樣大，要特寫就推鏡頭。 */
(function (root) {
  'use strict';
  const X0 = 5, Y0 = 8, SPAN = 590, FEET = 340 / 356, RATIO = 427 / 460, COL = 4, FPS = 12;
  const SHEETS = { wake: 6, sniff: 11, move: 6, book: 11, bookprop: 5, bookarm: 5, count: 9, countprop: 4, countarm: 5, pile: 3, track: 8, tangle: 9, lounge: 7 };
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
  /* 鏡頭：看哪裡（中心 x、腳底 y）、要看到多寬多高 */
  const LOOK = {
    wake: [1020, 800, 330, 370], sniff: [1015, 800, 330, 360], book: [842, 794, 340, 330], count: [640, 796, 330, 330],
    track: [300, 818, 560, 700], tangle: [300, 818, 560, 700], lounge: [300, 818, 560, 700]
  };
  const DESK = ['wake', 'sniff', 'book', 'count'];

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
  function mount(parent) {
    unmount();
    const box = document.createElement('div');
    box.className = 'vn-actor';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', '墨丸');
    parent.appendChild(box);
    stage = { parent, box };
    layers = { pile: layer('pile', 1), cat: layer('cat', 2), book: layer('prop', 3), count: layer('prop', 3), arm: layer('arm', 4), papers: [], scraps: [] };
    for (let i = 0; i < 6; i++) layers.papers.push(layer('paper', 5));
    for (let i = 0; i < 4; i++) layers.scraps.push(layer('scrap', 5));
    stage.imgs = Object.keys(SHEETS).map((n) => { const im = new Image(); im.src = `assets/story/${n}.webp?v=2`; im.decode().catch(() => {}); return im; });
    size = 0; act = '';
    raf = root.requestAnimationFrame(tick);
  }
  function unmount() {
    if (raf) root.cancelAnimationFrame(raf);
    raf = 0; act = '';
    if (stage) stage.box.remove();
    stage = layers = null;
  }
  function put(l, sheet, f, x, y, w) {
    const key = sheet ? `${sheet},${f},${x.toFixed(1)},${y.toFixed(1)},${size}` : '';
    if (l.last === key) return;
    l.last = key;
    const st = l.el.style;
    if (!sheet) { st.visibility = 'hidden'; return; }
    const n = SHEETS[sheet], pw = w * size, ph = pw * RATIO, cols = Math.min(COL, n);
    if (l.sheet !== sheet || l.size !== size) {
      l.sheet = sheet; l.size = size;
      st.width = `${pw}px`; st.height = `${ph}px`;
      st.backgroundImage = `url(assets/story/${sheet}.webp?v=2)`;
      st.backgroundSize = `${pw * cols}px ${ph * Math.ceil(n / COL)}px`;
    }
    st.visibility = 'visible';
    st.backgroundPosition = `${-(f % COL) * pw}px ${-Math.floor(f / COL) * ph}px`;
    st.transform = `translate(${(x - X0) * size - pw / 2}px, ${(y - Y0) * size - ph * FEET}px)`;
  }
  function bit(l, on, x, y, a, k) {
    l.el.style.visibility = on ? 'visible' : 'hidden';
    if (on) l.el.style.transform = `translate(${(x - X0) * size}px, ${(y - Y0) * size}px) rotate(${a}deg) scale(${size}, ${size * k})`;
  }
  function draw(t) {
    size = stage.box.clientWidth / SPAN;
    if (!size) return;
    const desk = stage.scene === 'office';
    const s = act ? ACTS[act](t) : {};
    put(layers.pile, desk && 'pile', s.pile || 0, PILE.x, PILE.y, PILE.w);
    put(layers.book, desk && 'bookprop', s.book || 0, BOOK.x, BOOK.y, W.book);
    put(layers.count, desk && 'countprop', s.count || 0, COUNT.x, COUNT.y + (s.kick || 0), W.count);
    const c = s.cat;
    layers.cat.el.style.zIndex = s.behind ? 0 : 2;
    put(layers.cat, c && c.sheet, c && c.f, c && c.x, c && c.y, c && c.w);
    put(layers.arm, s.arm && c && s.arm[0], s.arm && s.arm[1], c && c.x, c && c.y + (s.kick || 0), c && c.w);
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
    draw(still() ? 4 : (ts - start) / 1000);
  }
  /** scene：現在的場景；name：這一頁的動作，沒有就只擺道具 */
  function play(scene, name) {
    if (!stage) return;
    stage.scene = scene;
    act = ACTS[name] ? name : '';
    start = 0;
    draw(0);
  }
  /** 鏡頭的 transform：把墨丸放在對話框上面那塊的中間，任何螢幕比例都不會被框蓋住、也不會拍到場景外 */
  function camera(name, bg, view, floor) {
    const [cx, base, w, h] = LOOK[name], s = bg.offsetWidth / SPAN, left = bg.offsetLeft;
    const wide = DESK.includes(name) ? 2 : 1, full = bg.offsetWidth, tall = bg.offsetHeight;
    const z = Math.max(1, Math.min(1.8, view / (w * s), (floor - 46) / (h * s)));
    const tx = Math.min(-left, Math.max(view - left - full * wide * z, view / 2 - left - (cx - X0) * s * z));
    const ty = Math.min(0, Math.max(floor + 40 - tall * z, floor - 34 - (base - Y0) * s * z));
    return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${z.toFixed(3)})`;
  }
  root.KekkaiStoryCat = { mount, unmount, play, camera, has: (n) => !!ACTS[n] };
})(window);
