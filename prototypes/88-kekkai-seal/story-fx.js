/* Moving parts of the story scenes. Coordinates match tools/bg_art.py (600 x 1075). */
(function (root) {
  'use strict';
  const W = 600, H = 1075;
  const CREAM = '#f6e8c8', GOLD = '#e8b654', RED = '#c8342c', INK = '#5a4e5c';
  const V = [300, 372];
  const to = (t, x, y) => [x + (V[0] - x) * t, y + (V[1] - y) * t];
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

  function poly(c, pts) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
  }
  function line(c, a, b, w, col) {
    c.lineWidth = w; c.strokeStyle = col;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }

  /* ---- office: rain, paper feed, keys, lamp ---- */
  const TAPE = [[590, 171], [640, 171], [720, 160], [790, 143], [860, 141], [950, 156], [1075, 150]];
  function tapeX(y) {
    for (let i = 1; i < TAPE.length; i++) {
      if (y <= TAPE[i][0]) {
        const k = (y - TAPE[i - 1][0]) / (TAPE[i][0] - TAPE[i - 1][0]);
        return TAPE[i - 1][1] + (TAPE[i][1] - TAPE[i - 1][1]) * (k * k * (3 - 2 * k));
      }
    }
    return 150;
  }
  const tapeTilt = (y) => Math.atan2(tapeX(y - 12) - tapeX(y + 12), 24);
  /* 紙條正面：出紙口到翻過去的摺邊 */
  const FRONT = [[262, 588], [262, 536], [252, 502], [306, 452], [334, 492], [340, 548], [340, 588]];
  /* 字、紅字、雨滴都是跟背景同一支筆畫的小圖（python tools/story_cat.py --install bits），一格 80×60 */
  const bits = new Image();
  function bit(c, i, x, y, a) {
    if (!bits.naturalWidth) return;
    c.save(); c.translate(x, y); if (a) c.rotate(a);
    c.drawImage(bits, i % 5 * 160, Math.floor(i / 5) * 120, 160, 120, -40, -30, 80, 60);
    c.restore();
  }
  const ARCH = [[128, 600], [132, 520], [150, 474], [174, 440], [210, 424], [250, 417], [290, 424], [322, 446], [346, 500], [350, 600]];
  function office(c, t) {
    c.save();
    c.beginPath();
    [[36, 124, 114, 156], [164, 124, 118, 156], [36, 292, 114, 172], [164, 292, 118, 172]].forEach((r) => c.rect(...r));
    c.clip();
    /* keep the rain behind the paper arch */
    c.beginPath(); c.rect(0, 0, W, H);
    ARCH.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.closePath(); c.clip('evenodd');
    for (let i = 0; i < 40; i++) {
      const y = 80 + ((rnd(i + 50) * 420 + t * (520 + rnd(i + 90) * 220)) % 430);
      bit(c, 7 + i % 3, 44 + rnd(i + 200) * 250, y + 20);
    }
    c.restore();

    /* 紙條上的字：從出紙口往上走、翻過去、再從左邊垂下來，全用同一支筆的字 */
    const roll = Math.floor(t * 74 / 78), run = (t * 74) % 78;
    const mark = (n) => ((n % 3) + 3) % 3;
    c.save();
    c.beginPath(); c.rect(90, 582, 130, 500); c.clip();
    for (let i = -1; i < 8; i++) {
      const y = 599 + i * 78 + run, n = i - roll;
      bit(c, mark(n), tapeX(y), y, tapeTilt(y));
      if (mark(n) === 0) bit(c, 3, tapeX(y + 39), y + 39, tapeTilt(y + 39));
    }
    c.restore();
    c.save();
    poly(c, FRONT); c.clip();
    for (let i = -1; i < 3; i++) {
      const y = 632 - i * 78 - run, n = i - roll;
      bit(c, mark(n), 303, y);
      if (mark(n) === 0) bit(c, 3, 303, y - 39);
    }
    c.restore();

    const beat = Math.floor(t * 9);
    for (let n = 0; n < 2; n++) {
      const k = Math.floor(rnd(beat + n * 31) * 15), i = k % 5, j = Math.floor(k / 5);
      c.fillStyle = '#365a68';
      c.fillRect(224 + i * 22 - j * 4, 612 + j * 11, 18, 11);
    }
    if (Math.floor(t * 2.4) % 2) { c.fillStyle = RED; c.fillRect(353, 619, 22, 12); }

    const f = rnd(Math.floor(t * 11));
    if (t % 5.2 < 0.9 && f > 0.45) {
      c.fillStyle = 'rgba(70,46,60,0.42)';
      poly(c, [[448, 471], [500, 461], [556, 471], [566, 550], [554, 634], [500, 642], [450, 634], [438, 550]]); c.fill();
    }
  }

  /* ---- last train: lights flying past, straps swaying, the thread crawling out ---- */
  const PATH = [[300, 512], [312, 530], [290, 556], [330, 594], [262, 650], [350, 730], [230, 830], [330, 950], [290, 1090]];
  const THREAD = (() => {
    const out = [];
    for (let i = 0; i < PATH.length - 1; i++) {
      const p0 = PATH[Math.max(0, i - 1)], p1 = PATH[i], p2 = PATH[i + 1], p3 = PATH[Math.min(PATH.length - 1, i + 2)];
      for (let k = 0; k < 12; k++) {
        const u = k / 12;
        out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u * u + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u * u * u)));
      }
    }
    return out;
  })();
  function train(c, t) {
    for (let m = 0; m < 2; m++) {
      c.save();
      if (m) { c.translate(W, 0); c.scale(-1, 1); }
      [[-0.1, 0.3], [0.42, 0.6]].forEach(([a, b]) => {
        c.save();
        poly(c, [to(a, -10, 134), to(b, -10, 134), to(b, -10, 516), to(a, -10, 516)]); c.clip();
        for (let i = 0; i < 7; i++) {
          const u = 0.75 - ((rnd(i + m * 20) + t * (0.55 + rnd(i + 40) * 0.25)) % 1) * 0.95;
          const y = 330 + rnd(i + 70 + m * 9) * 120;
          line(c, to(u, -10, y), to(u + 0.075, -10, y), 9 * (1 - u) + 1, i % 3 ? GOLD : CREAM);
        }
        c.restore();
      });
      c.lineCap = 'round';
      [0.66, 0.56, 0.42, 0.24, 0.02].forEach((u, i) => {
        const [x, y] = to(u, 120, 62), s = 1 - u;
        c.save();
        c.translate(x, y);
        c.rotate((m ? -1 : 1) * (Math.sin(t * 2.1 - i * 0.35) * 0.13 + Math.sin(t * 5.3 + i) * 0.025));
        line(c, [0, 0], [1, 62 * s], 11 * s + 1, 'rgb(214,170,96)');
        c.lineWidth = 10 * s + 1; c.strokeStyle = CREAM; c.lineJoin = 'round';
        poly(c, [[0, 60 * s], [-27 * s, 112 * s], [27 * s, 112 * s]]); c.stroke();
        c.restore();
      });
      c.restore();
    }
    const n = Math.min(THREAD.length, Math.floor(Math.min(1, t / 2.6) * THREAD.length));
    c.lineCap = 'round';
    for (let i = 1; i < n; i++) {
      const q = i / THREAD.length, wob = (k) => Math.sin(t * 2.2 - k * 0.16) * 5 * (k / THREAD.length);
      line(c, [THREAD[i - 1][0] + wob(i - 1), THREAD[i - 1][1]], [THREAD[i][0] + wob(i), THREAD[i][1]], 3.5 + 9.5 * q, RED);
    }
  }

  const SCENES = { office, train };
  let canvas = null, raf = 0, key = '', start = 0;

  function paint(now) {
    const box = canvas.parentElement;
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    const d = Math.min(1.5, root.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    }
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    const kx = canvas.width / (W - 10), ky = canvas.height / (H - 16);
    c.setTransform(kx, 0, 0, ky, -5 * kx, -8 * ky); // 底圖四邊各裁掉 5、8（bg_art.py 的 render）
    c.lineCap = 'butt';
    SCENES[key](c, now);
  }
  const still = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(ts) {
    raf = root.requestAnimationFrame(tick);
    if (!start) start = ts;
    paint((ts - start) / 1000);
  }
  function stop() {
    if (raf) root.cancelAnimationFrame(raf);
    raf = 0; key = '';
    if (canvas) canvas.remove();
  }
  function play(box, name) {
    stop();
    if (!SCENES[name]) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'vn-fx';
      canvas.setAttribute('aria-hidden', 'true');
    }
    if (!bits.src) bits.src = 'assets/story/bits.webp?v=1';
    box.appendChild(canvas);
    key = name; start = 0;
    if (still()) root.requestAnimationFrame(() => { if (key) paint(3); });
    else raf = root.requestAnimationFrame(tick);
  }
  root.KekkaiStoryFx = { play, stop };
})(window);
