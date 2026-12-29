// 酉市熊手（試作）：由 design/kumade.html 放進真的遊戲裡執行，只蓋掉商店最下面那一塊。
// 門檻、名稱、效果都讀遊戲自己的 spendLadder()／spendRewardInfo()，這裡不另外抄數字。
{
  const W = 360;
  const css = document.createElement('style');
  css.textContent = `
    .kmd { grid-column: 1 / -1; position: relative; width: 100%; max-width: 420px; margin: 0 auto; }
    .kmd-head { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #29211f; color: #eae3d0; font-family: var(--font-display); }
    .kmd-head strong { font-size: 19px; } .kmd-head span { font-size: 15px; font-weight: 900; color: #f6c453; }
    .kmd-rake { position: relative; width: 100%; }
    .kmd-rake > canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .kmd-it { position: absolute; transform: translate(-50%, -50%); padding: 0; border: 0; background: none; font: inherit; cursor: pointer; }
    .kmd-it::after { content: ''; position: absolute; left: 50%; top: 50%; width: max(100%, 44px); height: max(100%, 44px); transform: translate(-50%, -50%); }
    .kmd-it canvas { display: block; width: 100%; height: 100%; }
    .kmd-it small { position: absolute; z-index: 1; left: 50%; bottom: 8%; transform: translateX(-50%); color: #fff8ea; font-size: 12px; font-weight: 900; line-height: 14px; white-space: nowrap; text-shadow: 0 0 2px #29211f, 0 0 2px #29211f, 0 0 3px #29211f; }
    .kmd-it.next small { padding: 0 4px; background: #f6c453; color: #29211f; text-shadow: none; }
    .kmd-it:focus-visible { outline: 3px solid #3d55c2; outline-offset: 2px; }
    .kmd-it.hide canvas { visibility: hidden; }
    .kmd-it.tied { animation: kmdTie .5s cubic-bezier(.3,1.5,.5,1); }
    .kmd-tag { position: absolute; left: 50%; bottom: 2%; z-index: 2; transform: translateX(-50%); min-width: 176px; min-height: 44px; padding: 5px 14px; border: 3px solid #29211f; border-radius: 8px; background: #eae3d0; color: #29211f; font: 900 16px/1.3 var(--font-display); text-align: center; white-space: nowrap; cursor: pointer; }
    .kmd-tag b { color: #a5332a; }
    .kmd-fly { position: fixed; z-index: 9999; pointer-events: none; transition: transform .42s cubic-bezier(.5,0,.7,1); }
    @keyframes kmdTie { 0% { transform: translate(-50%, -50%) scale(1.5); } 55% { transform: translate(-50%, -50%) rotate(-9deg); } 100% { transform: translate(-50%, -50%); } }
    @media (prefers-reduced-motion: reduce) { .kmd-it.tied { animation: none; } .kmd-fly { transition: none; } }`;
  document.head.append(css);

  // 熊手上不再掛熊手：8,000 那檔改叫大入袋（中央大當加錢，效果不變）
  Object.assign(MAIN_CHARMS.rake, { zh: '大入袋', ja: '大入袋', en: 'Full-House Bag' });
  // ===== 外觀 =====
  // 浮世繪：貴的塞在草繩上面，御用金一串串垂在草繩下面
  const EDO = {
    3600: [122, 196, 72], 2000: [182, 184, 48], 1600: [240, 184, 52], 2500: [298, 212, 68], 1000: [62, 222, 50], 5000: [82, 276, 64], 10000: [184, 274, 128], 8000: [286, 294, 84], 600: [337, 262, 48],
    4400: [52, 338, 74], 9000: [326, 350, 58], 150: [112, 390, 52], 0: [160, 396, 52], 200: [212, 392, 52], 450: [268, 378, 58],
    30: [40, 452, 42], 60: [84, 476, 42], 300: [130, 488, 42], 800: [230, 488, 42], 1300: [276, 474, 42], 6000: [320, 450, 46]
  };
  const SLOT = Object.fromEntries(Object.entries(EDO).map(([t, [x, y, s]]) => [t, [x, y - 18, s]]));
  const CLAW = { n: 7, w: 17, gap: 40, reach: 72, skin: '#6f8f5a' }; // 青竹色（2026-12-29 開發者選定）
  const TALL = 592;


  const line = (c, d, w, col, out = 5) => { const p = new Path2D(d); c.strokeStyle = PRINT.K; c.lineWidth = w + out; c.stroke(p); c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
  const blob = (c, x, y, rx, ry, col, w = 3) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); if (w) { c.strokeStyle = PRINT.K; c.lineWidth = w; c.stroke(); } };
  const GREEN = '#2c6b50', DEEP = '#a5332a';
  // ---- 竹耙本體 ----
  const BAM = { hi: '#ecd08a', mid: '#d6ad5c', lo: '#a97c38', in: '#8a5f2a' };
  // 竹柄：一根圓竹，三節
  function pole(c, x, y0, y1, w) {
    c.fillStyle = BAM.mid; c.fillRect(x - w / 2, y0, w, y1 - y0); c.fillStyle = BAM.hi; c.fillRect(x - w * 0.34, y0, w * 0.2, y1 - y0); c.fillStyle = BAM.lo; c.fillRect(x + w * 0.2, y0, w * 0.3, y1 - y0);
    c.strokeStyle = PRINT.K; c.lineWidth = 3; c.strokeRect(x - w / 2, y0, w, y1 - y0);
  }
  // ---- 浮世繪的熊手：竹片又薄又扁，整排朝同一邊彎過去，外皮青、內側黃；整支微斜 ----
  const STRAW = { hi: '#efd793', mid: '#dcb864', lo: '#b98f42', in: '#8f6a2c' };
  // 一片竹從根到尖同寬、末端平切：先直直上去，再彎過去垂下來。外側一條是竹皮，內側是竹肉
  function hook(c, x0, y0, x, y, o) {
    const P = [], bez = (a, b, d, e, n) => { for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; P.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * d[k] + t * t * t * e[k])); } };
    P.push([x0, y0]); const m = 12; for (let i = 1; i <= m; i++) P.push([x0 + (x - x0) * i / m, y0 + (y - y0) * i / m]);
    const k = (x - x0) / (y0 - y), R = o.reach, top = [x - R * 0.42, y - 50];
    bez([x, y], [x + k * 30, y - 30], [x - R * 0.08, y - 50], top, 16); bez(top, [x - R * 0.68, y - 50], [x - R * 0.9, y - 42], [x - R * 1.08, y - 20], 16);
    const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); // 朝外（右、上）
    const half = i => o.w / 2 * Math.min(1, 0.6 + 0.4 * i / m), edge = (i, f) => [P[i][0] + N[i][0] * half(i) * f, P[i][1] + N[i][1] * half(i) * f];
    const strip = (i0, f, g) => { const p = new Path2D(), a = [], b = []; for (let i = i0; i < P.length; i++) { a.push(edge(i, f(i))); b.unshift(edge(i, g(i))); }
      const e = P.length - 1, d = [N[e][1] * o.w * 0.45, -N[e][0] * o.w * 0.45]; a[a.length - 1] = a[a.length - 1].map((v, j) => v + d[j]); a.concat(b).forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], q[1])); p.closePath(); return p; };
    const all = strip(0, () => 1, () => -1), from = m - 1, skin = strip(from, () => 1, i => 1 - 1.35 * Math.min(1, (i - from) / 9));
    c.lineJoin = 'round'; c.fillStyle = STRAW.hi; c.fill(all); c.fillStyle = STRAW.mid; c.fill(strip(0, () => 1, () => 0.1));
    c.fillStyle = o.skin; c.fill(skin); c.strokeStyle = PRINT.K; c.lineWidth = 1.6; c.stroke(skin);
    c.lineWidth = 3; c.stroke(all);
    [m - 2, m + 15].forEach(i => { const a = edge(i, 1), b = edge(i, -1); c.lineWidth = 2; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }); // 竹節
  }
  function bale(c, x, y, r) { // 米俵的圓頭
    blob(c, x, y, r, r, STRAW.mid, 3);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; c.strokeStyle = STRAW.lo; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2); c.lineTo(x + Math.cos(a + 0.12) * r * 0.74, y + Math.sin(a + 0.12) * r * 0.74); c.stroke(); }
    c.strokeStyle = STRAW.hi; c.lineWidth = r * 0.13; c.beginPath(); c.arc(x, y, r * 0.86, 0, Math.PI * 2); c.stroke(); // 外圈一道繩
    c.strokeStyle = PRINT.K; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r * 0.78, 0, Math.PI * 2); c.stroke();
    blob(c, x, y, r * 0.12, r * 0.12, STRAW.in, 0);
  }
  function shimenawa(c, a, m, b, w) { // 粗草繩：中間粗、兩頭細，一股股斜斜地絞
    const at = t => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1]], N = 19;
    const half = t => w * (0.42 + 0.58 * Math.sin(Math.PI * t));
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.02)), h = half(t);
      c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x) + 0.62);
      blob(c, 0, 0, 14, h * 1.2, STRAW.hi, 2.6); [-5, 0, 5].forEach(k => printCut(c, k, -h * 0.8, k + 1, h * 0.8, 1.3, STRAW.lo)); c.restore();
    }
  }
  function shide(c, x, y, s) { // 紙垂
    const pts = [[0, 0], [15, 0], [15, 17], [24, 17], [24, 36], [33, 36], [33, 60], [15, 60], [15, 39], [7, 39], [7, 20], [0, 20]].map(p => [x + p[0] * s, y + p[1]]);
    printPoly(c, pts, '#fff8ea'); c.strokeStyle = PRINT.K; c.lineWidth = 2.4; c.lineJoin = 'miter'; c.stroke(); c.lineJoin = 'round';
  }
  function edoRake(c, H) {
    c.fillStyle = PRINT.PP; c.fillRect(0, 0, W, H);
    c.translate(0, -18);
    blob(c, 196, 222, 158, 158, PRINT.RD, 0); // 背後一輪紅日
    c.save(); c.translate(180, 330); c.rotate(0.07); c.translate(-180, -330);
    pole(c, 180, 520, H + 50, 20);
    const o = CLAW, X = Array.from({ length: o.n }, (_, j) => { const i = j - (o.n - 1) / 2, q = i / ((o.n - 1) / 2); return [180 + q * 40, 212 + i * o.gap, 122 + q * q * 34]; });
    X.forEach(([x0, x, y]) => hook(c, x0, 545, x, y, o)); // 由左往右疊，後一片壓前一片
    c.restore();
    [[70, 214, 40], [312, 212, 44], [330, 288, 38], [34, 300, 36], [252, 202, 42], [196, 214, 40], [84, 344, 48], [292, 344, 50], [150, 330, 50], [226, 320, 54], [276, 268, 44]].forEach(b => bale(c, ...b));
    for (const [id, [x, y]] of Object.entries(EDO)) if (y > 430) { const t = x / W, ry = 392 + 4 * 34 * t * (1 - t); line(c, `M${x} ${ry}V${y - 14}`, 2.6, PRINT.RD, 2.4); }
    shide(c, 26, 408, -0.8); shide(c, 334, 402, 0.75);
    shimenawa(c, [12, 392], [180, 462], [348, 384], 17);
  }
  function drawRake(cv) {
    const H = TALL, c = cv.getContext('2d'); c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); c.lineJoin = c.lineCap = 'round';
    edoRake(c, H);
  }

  // ---- 吉祥物：全部同一支筆。100×100 的格子裡畫，lw 照實際大小換算，掛上去後墨線都一樣粗 ----
  const WOOD = ['#c08a4e', '#8d5c2e'], GOLD = ['#f3c552', '#c98f28'], PAPER = ['#fff8ea', '#d9cba6'], RED = [PRINT.RD, '#c94a3c'], CRIM = [DEEP, '#7a211b'], LEAF = ['#6f8f5a', '#4a6a3e'], NAVY = ['#3a3568', '#231f45'], STEEL = ['#c9c6ba', '#8b877b'];
  function brush(c, lw) {
    const P = d => typeof d === 'string' ? new Path2D(d) : d, g = {
      e(x, y, a, b = a, t = 0) { const p = new Path2D(); p.ellipse(x, y, a, b, t, 0, Math.PI * 2); return p; },
      ink(d, w = 1) { c.strokeStyle = PRINT.K; c.lineWidth = lw * w; c.stroke(P(d)); },
      fill(d, col) { c.fillStyle = col; c.fill(P(d)); },
      // 一塊：先鋪暗面，亮面往左上移一點，邊上就留下一道暗
      f(d, [a, b], off = 6, w = 1) { const p = P(d); c.save(); c.clip(p); c.fillStyle = b; c.fillRect(-60, -60, 220, 220); c.translate(-off, -off * 0.7); c.fillStyle = a; c.fill(p); c.restore(); g.ink(p, w); },
      cut(x1, y1, x2, y2, col = PRINT.K, w = 1.6) { printCut(c, x1, y1, x2, y2, w, col); },
      cord(d, w = 4, col = PRINT.RD) { const p = P(d); c.strokeStyle = PRINT.K; c.lineWidth = w + lw * 1.7; c.stroke(p); c.strokeStyle = col; c.lineWidth = w; c.stroke(p); },
      t(ch, x, y, px, col = DEEP) { c.fillStyle = col; c.font = `900 ${px}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x, y + px * 0.04); },
      scale(k) { c.scale(k, k); },
      at(x, y, a, fn) { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); },
      koban(x, y, w, a = 0) { g.at(x, y, a, () => { g.f(g.e(0, 0, w * 0.5, w * 0.7), GOLD, w * 0.1, 0.8); [-0.42, -0.2, 0.02, 0.24, 0.46].forEach((k, i) => { g.cut(-w * 0.4, k * w, -w * (0.12 + i % 2 * 0.06), k * w, GOLD[1], w * 0.03); g.cut(w * 0.4, k * w, w * (0.14 + i % 2 * 0.05), k * w, PRINT.K, w * 0.025); }); }); },
      ball(x, y, q, col, hi = '#fff8ea') { g.f(g.e(x, y, q), col, q * 0.3); c.strokeStyle = hi; c.lineWidth = q * 0.16; c.beginPath(); c.arc(x, y, q * 0.66, Math.PI * 1.02, Math.PI * 1.42); c.stroke(); },
      cushion(a) { g.f('M12 76Q10 68 20 70Q50 78 80 70Q90 68 88 76Q86 82 88 90Q90 98 80 95Q50 89 20 95Q10 98 12 90Q14 82 12 76Z', a, 5); g.cut(24, 77, 44, 81, a[1], 1.6); g.cut(76, 77, 58, 81, a[1], 1.6); g.cord('M14 92L7 98M86 92L93 98', 2.6, PRINT.Y); }
    };
    return g;
  }
  const GOODS = {
    koban(g) { g.koban(50, 50, 66); g.f('M36 36L65 37L64 64L35 63Z', RED, 3, 0.8); g.t('御', 50, 50, 25, PRINT.K); },
    chest(g) { // 千兩箱：斜看的木箱，黑鐵條包角，蓋子往後掀、小判滿出來
      g.f('M22 14L90 9L94 42L27 50Z', WOOD, 5); g.fill('M28 20L85 16L88 40L32 46Z', '#4b2d18'); g.cut(32, 26, 82, 22, WOOD[1], 1.2); g.cut(33, 34, 84, 30, WOOD[1], 1.2);
      [[32, 44, 17, -1.1], [82, 40, 17, 1.1], [44, 35, 18, -0.6], [70, 33, 18, 0.55], [57, 29, 19, 0.05], [38, 48, 18, -1.3], [76, 46, 18, 1.2], [50, 45, 19, -0.35], [64, 45, 19, 0.4]].forEach(k => g.koban(...k));
      g.f('M70 57L95 46V80L70 95Z', [WOOD[1], '#6d4320'], 4); g.f('M6 50L70 57V95L6 86Z', WOOD, 5);
      [[10, 62, 34, 64.5], [44, 66, 66, 68], [9, 74, 30, 76.5], [48, 80, 67, 82], [12, 82, 26, 84]].forEach(k => g.cut(...k, WOOD[1], 1.1)); g.cut(76, 68, 91, 61, '#4b2d18', 1.1); g.cut(75, 80, 92, 71, '#4b2d18', 1.1);
      g.fill('M6 50L15 51V87.3L6 86Z', PRINT.K); g.fill('M61 56L75 55V92L70 95L61 93.8Z', PRINT.K); g.fill('M89 48.7L95 46V80L89 83.6Z', PRINT.K);
      [[10.5, 56], [10.5, 81], [66, 62], [66, 88]].forEach(([x, y]) => g.fill(g.e(x, y, 1.7), GOLD[0]));
      g.f('M23 57L54 60.4V86.5L23 82.5Z', PAPER, 3, 0.8); g.at(38.5, 71.6, 0.1, () => { g.t('千', -7.2, 0, 16); g.t('兩', 7.6, 0, 16); });
    },
    bell(g) { // 招福鈴：紅白繩結
      g.cord('M50 24C30 2 12 12 22 24C30 32 42 28 50 24C70 2 88 12 78 24C70 32 58 28 50 24', 5); g.cord('M46 26L30 42M54 26L70 42', 4, PAPER[0]);
      g.f(g.e(50, 60, 34, 33), GOLD, 9); g.f('M15 56Q50 68 85 56L85 66Q50 79 15 66Z', GOLD, 3, 0.9);
      g.fill(g.e(50, 80, 5.5), PRINT.K); g.cut(50, 78, 50, 95, PRINT.K, 3); [[24, 48, 34, 35], [30, 51, 39, 39], [22, 74, 32, 85]].forEach(k => g.cut(...k, PAPER[0], 1.8)); [[74, 74, 64, 86], [79, 70, 72, 81]].forEach(k => g.cut(...k, PRINT.K, 1.4));
      g.f(g.e(50, 25, 8, 7), RED, 3);
    },
    raiko(g) { // 雷神太鼓：巴紋鼓面、一圈鉚釘
      g.f('M50 10C78 6 94 26 94 52S78 98 52 94Z', CRIM, 5); g.cut(84, 28, 89, 56, PRINT.K, 1.6); g.cut(88, 62, 78, 84, PRINT.K, 1.6);
      g.f(g.e(45, 51, 40, 43), RED, 5); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.fill(g.e(45 + Math.cos(a) * 35.5, 51 + Math.sin(a) * 38.5, 2.5), i % 2 ? PRINT.Y : PRINT.K); }
      g.f(g.e(45, 51, 30, 33), PAPER, 4, 0.8);
      for (let i = 0; i < 3; i++) g.at(45, 51, i / 3 * Math.PI * 2, () => { g.fill(g.e(-1, -14, 8), PRINT.K); g.fill('M-7 -19C2 -29 21 -25 24 -5C18 -14 10 -13 5 -9Z', PRINT.K); });
    },
    senryo(g) { // 千兩砧：八角大金板
      g.f('M32 6H68L94 32V68L68 94H32L6 68V32Z', GOLD, 7); g.ink('M35 15H65L85 35V65L65 85H35L15 65V35Z', 0.6);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.2; g.cut(50 + Math.cos(a) * 33, 50 + Math.sin(a) * 33, 50 + Math.cos(a) * 21, 50 + Math.sin(a) * 21, i < 5 ? PRINT.K : GOLD[1], 1.5); }
      g.f('M36 36H64V64H36Z', RED, 4); g.t('千', 50, 50, 24, PRINT.K);
    },
    kinshachi(g) { // 金鯱鎏金珠：魚鱗紋的金珠，坐在紅墊上
      g.cushion(RED); g.f(g.e(50, 44, 35), GOLD, 9);
      [[33, 38], [50, 38], [67, 38], [41.5, 50], [58.5, 50], [50, 62], [33, 62], [67, 62]].forEach(([x, y]) => { const p = new Path2D(); p.arc(x, y, 8.5, 0.1, Math.PI - 0.1); g.ink(p, 0.55); });
      g.cut(24, 40, 38, 18, PAPER[0], 3);
    },
    goyo(g) { // 御用葵紋珠：深紫珠、三片葵葉
      g.cushion(GOLD); g.f(g.e(50, 44, 35), NAVY, 8);
      for (let i = 0; i < 3; i++) g.at(50, 45, i / 3 * Math.PI * 2, () => { g.fill('M0 -3C-6 -8 -15 -9 -14 -18C-13 -25 -4 -27 0 -23C4 -27 13 -25 14 -18C15 -9 6 -8 0 -3Z', PRINT.Y); [[0, -6, 0, -20], [-2, -8, -9, -18], [2, -8, 9, -18]].forEach(k => g.cut(...k, NAVY[1], 1)); });
      g.cut(20, 38, 32, 19, PAPER[0], 2);
    },
    spare(g) { // 備用珠：木升裝滿鋼珠
      [[34, 34], [66, 34], [50, 23], [50, 42]].forEach(([x, y]) => g.ball(x, y, 16, STEEL));
      g.f('M52 60L92 46V80L52 97Z', [WOOD[1], '#6d4320'], 4); g.f('M8 46L52 60V97L8 80Z', WOOD, 5); g.f('M8 46L14 41L52 53L86 41L92 46L52 60Z', ['#dcae6e', WOOD[0]], 2, 0.9);
      [[14, 60, 32, 66], [22, 75, 47, 84], [13, 72, 22, 75]].forEach(k => g.cut(...k, WOOD[1], 1.4)); [[60, 72, 85, 62], [58, 84, 74, 77]].forEach(k => g.cut(...k, PRINT.K, 1.1)); g.at(31, 71, 0.32, () => g.t('升', 0, 0, 21, PRINT.K));
    },
    hammer(g) { // 奪印鎚
      g.at(53, 48, 0.6, () => { g.scale(0.88);
        g.f('M-6 -4H6L7 54H-7Z', WOOD, 4); g.cut(-1, 22, -1, 50, WOOD[1], 1.4); g.cord('M-6 42H6M-6 48H6', 2.6);
        g.f('M-36 -38H36V4H-36Z', WOOD, 6); [[-22, -30, 14, -31], [-20, -3, 18, -4]].forEach(k => g.cut(...k, WOOD[1], 1.5));
        g.f('M-42 -41H-28V7H-42Z', RED, 4); g.f('M28 -41H42V7H28Z', RED, 4); g.f(g.e(0, -17, 16), PAPER, 3, 0.8); g.t('奪', 0, -17, 21);
      });
    },
    bulwark(g) { // 鐵壁柵：削尖的木樁用草繩綁，珠子彈回來
      [8, 25, 42, 59, 76].forEach((x, i) => { const y = 34 + printWob(i + 2, 4); g.f(`M${x} ${y + 13}L${x + 8} ${y}L${x + 16} ${y + 13}V95H${x}Z`, WOOD, 5); g.cut(x + 5, y + 22, x + 6, 58, WOOD[1], 1.2); g.cut(x + 10, 80, x + 9, 93, PRINT.K, 1); });
      [58, 77].forEach(y => { g.f(`M3 ${y - 5}Q50 ${y - 1} 97 ${y - 5}V${y + 4}Q50 ${y + 8} 3 ${y + 4}Z`, [STRAW.hi, STRAW.lo], 3, 0.9); for (let i = 0; i < 11; i++) g.cut(8 + i * 8.4, y + 5, 13 + i * 8.4, y - 3, STRAW.in, 1); });
      g.ball(56, 15, 11, STEEL); g.cut(30, 25, 41, 18, PRINT.K, 1.6); g.cut(82, 25, 71, 18, PRINT.K, 1.6);
    },
    rake(g) { // 大入袋：紅邊紙袋、上頭翻蓋
      g.f('M20 5L79 7L81 95L19 94Z', PAPER, 5); g.fill('M24 25L75 26L77 90L23 90Z', PRINT.RD); g.fill('M29 30L70 31L72 85L28 85Z', PAPER[0]);
      g.t('大', 50, 45, 29); g.t('入', 50, 72, 29); g.f('M20 5L79 7L80 18L50 27L19.5 17Z', PAPER, 3); g.f(g.e(50, 17, 5), RED, 2, 0.8);
    },
    free(g) { // 免租符：木札
      g.cord('M50 20C34 0 66 0 50 20', 4); g.f('M50 12L80 26V95H20V26Z', WOOD, 6); [[27, 34, 27, 60], [73, 60, 72, 88], [31, 86, 50, 87]].forEach(k => g.cut(...k, WOOD[1], 1.5));
      g.fill(g.e(50, 21, 3.4), PRINT.K); g.f('M31 34H69V82H31Z', PAPER, 4, 0.8); g.t('免', 50, 59, 34);
    },
    banner(g) { // 開張旗：掛在竹竿上的布旗
      g.f('M12 8H20V98H12Z', [STRAW.hi, STRAW.lo], 3); g.f('M8 14H80V21H8Z', [STRAW.hi, STRAW.lo], 3); g.fill(g.e(16, 6, 5), PRINT.K);
      g.f('M27 21H76C70 40 82 58 75 86L64 78L52 88L40 79L28 87C33 62 22 44 27 21Z', RED, 6); [[34, 28, 32, 46], [68, 60, 70, 76]].forEach(k => g.cut(...k, DEEP, 1.8)); g.f(g.e(51, 49, 18), PAPER, 3, 0.8); g.t('開', 51, 49, 25);
    },
    wide(g) { // 寬口拉桿：寬寬的木座，紅球握把
      g.f('M5 60L16 48H84L95 60V90H5Z', WOOD, 6); [[12, 80, 34, 81], [62, 84, 88, 83]].forEach(k => g.cut(...k, WOOD[1], 1.5)); g.f('M16 62H84V75H16Z', [PRINT.K, PRINT.K], 0); g.f('M44 40H56V68H44Z', STEEL, 3); g.cut(47, 44, 47, 64, PAPER[0], 1.4);
      g.ball(50, 26, 21, RED); [[24, 68.5, 37, 68.5], [76, 68.5, 63, 68.5]].forEach(k => g.cut(...k, PRINT.Y, 3));
    },
    toll(g) { // 收租印：木柄大印，底下是蓋好的帳紙
      g.f('M6 74L90 70L95 93L10 97Z', PAPER, 3); g.at(76, 83, -0.06, () => { g.fill('M-10 -8H10V8H-10Z', PRINT.RD); g.t('租', 0, 0, 14, PAPER[0]); });
      g.f('M34 38C28 8 68 8 62 38L66 52H30Z', WOOD, 6); g.cut(41, 20, 40, 38, '#e0b57c', 2); g.f('M20 52H76V68H20Z', WOOD, 5); g.cut(26, 60, 56, 60, WOOD[1], 1.6); g.f('M23 68H73V77H23Z', RED, 3);
    },
    pouch(g) { // 添玉囊：束口布袋，袋口塞滿珠子
      g.ball(34, 24, 12, RED); g.ball(66, 24, 12, [PRINT.U, '#2b3c8c']); g.ball(50, 18, 13, GOLD);
      g.f('M36 42C16 52 8 66 11 80C14 96 30 96 50 96S86 96 89 80C92 66 84 52 64 42Z', LEAF, 8); g.f('M25 28Q34 37 42 31Q50 38 58 31Q66 37 75 28L64 45H36Z', LEAF, 4);
      [[24, 66, 32, 54], [20, 80, 23, 69], [76, 84, 82, 70], [66, 91, 77, 86]].forEach((k, i) => g.cut(...k, i < 2 ? '#a9c08d' : PRINT.K, 1.7)); g.cord('M34 43Q50 49 66 43M62 45Q78 50 74 62M66 44Q84 44 86 54', 3.6); g.f(g.e(49, 72, 15), PAPER, 3, 0.8); g.t('玉', 49, 72, 20);
    }
  };

  const spentNow = () => Math.max(0, Number(walletState().spend) || 0);
  const owned = t => t.charm ? vsCharmState().unlocked.includes(t.charm) : t.gmarble ? save.unlockedMarbles.includes(t.gmarble)
    : t.gpart ? giftPartsOwned().includes(t.gpart) : t.mcharm ? mainCharmsOwned().includes(t.mcharm) : spentNow() >= t.spend;
  const nt = n => `NT$${n.toLocaleString()}`;

  // 還沒拿到的：同一個形狀的暗影，不另外畫框。size 是畫在 360 寬版面上的大小
  function paintItem(cv, t, own, size = SLOT[t.spend][2]) {
    const c = cv.getContext('2d'), k = cv.width / 100;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 100, 100); c.save(); c.lineJoin = c.lineCap = 'round';
    c.translate(3, 3); c.scale(0.94, 0.94); GOODS[t.charm || t.mcharm || t.gpart || t.gmarble || 'koban'](brush(c, Math.min(5.6, 270 / size)));
    c.restore();
    if (own) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.86;
    c.fillStyle = '#a27a38'; c.fillRect(0, 0, cv.width, cv.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  const titleOf = t => t.ingot ? L(`御用金 ${t.ingot.toLocaleString()}`, `御用金 ${t.ingot.toLocaleString()}`, `${t.ingot.toLocaleString()} Koban`) : spendRewardInfo(t).name;
  const need = t => t.spend ? L(`累計 ${nt(t.spend)}，還差 ${nt(Math.max(0, t.spend - spentNow()))}`, `累計 ${nt(t.spend)}`, `At ${nt(t.spend)} total`) : L('買支持包附贈', '応援パックに付属', 'Comes with the Support Pack');

  let hidden = new Set(); // 正要綁上去、還沒秀的
  const look = t => {
    const info = spendRewardInfo(t), own = owned(t);
    openModeSheet({ draw: cv => paintItem(cv, t, true, 100), title: titleOf(t), badge: own ? L('已綁上', '付いています', 'Tied on') : need(t), jade: own, sheet: () => ({ info: info.lines.filter(Boolean) }) });
  };

  buildCharmLadder = function () {
    const tiers = spendLadder(), next = tiers.find(t => t.spend && !owned(t)) || tiers.find(t => !owned(t));
    const el = document.createElement('div'); el.className = 'kmd';
    el.innerHTML = `<div class="kmd-head"><strong>${L('酉市熊手', '酉の市の熊手', 'Lucky Rake')}</strong><span>${L('累計', '累計', 'Total')} ${nt(spentNow())}</span></div><div class="kmd-rake"><canvas width="${W * 3}" height="${TALL * 3}"></canvas></div>`;
    const rake = el.lastChild, H = TALL; rake.style.aspectRatio = `${W} / ${H}`; drawRake(rake.firstChild);
    tiers.forEach(t => {
      const s = SLOT[t.spend]; if (!s) throw new Error(`熊手上沒有留位置：${t.spend}`);
      const own = owned(t) && !hidden.has(t.spend), b = document.createElement('button');
      b.type = 'button'; b.className = `kmd-it${own ? ' on' : t === next ? ' next' : ''}`; b.dataset.spend = t.spend;
      b.style.cssText = `left:${s[0] / W * 100}%;top:${s[1] / H * 100}%;width:${s[2] / W * 100}%;aspect-ratio:1`;
      const cv = document.createElement('canvas'); cv.width = cv.height = Math.round(s[2] * 3); paintItem(cv, t, own); b.append(cv);
      b.setAttribute('aria-label', `${titleOf(t)}，${own ? L('已綁上', '付いています', 'Tied on') : need(t)}`);
      if (!own) b.insertAdjacentHTML('beforeend', `<small>${t.spend ? t.spend.toLocaleString() : L('支持包', '応援', 'Pack')}</small>`);
      b.addEventListener('click', () => look(t)); b.style.zIndex = t === next ? 1 : 0; rake.append(b);
    });
    const tag = document.createElement('button'); tag.type = 'button'; tag.className = 'kmd-tag';
    tag.innerHTML = !next ? L('綁滿了', '満願', 'All tied on') : !next.spend ? L(`只差支持包的<br>${titleOf(next)}`, `あとは応援パックの<br>${titleOf(next)}`, `Only the Support Pack's<br>${titleOf(next)} left`) : !spentNow() ? L('常來光顧<br>攤主就多綁一件', 'ひいきにすると<br>縁起物がひとつ増える', 'Every visit,<br>one more charm')
      : L(`再 <b>${nt(next.spend - spentNow())}</b><br>綁上${titleOf(next)}`, `あと <b>${nt(next.spend - spentNow())}</b><br>${titleOf(next)}`, `<b>${nt(next.spend - spentNow())}</b> more<br>${titleOf(next)}`);
    if (next) tag.addEventListener('click', () => look(next)); else tag.disabled = true;
    rake.append(tag);
    return el;
  };

  // 儲值到帳後：一次秀一件，按下去就飛上熊手。同一次的御用金合成一件，免得連點六次
  window.__kmdShow = fresh => {
    const gold = fresh.filter(t => t.ingot), queue = fresh.filter(t => !t.ingot).map(t => [t]);
    if (gold.length) queue.unshift(gold);
    hidden = new Set(fresh.map(t => t.spend)); renderHub();
    const slot = t => document.querySelector(`.kmd-it[data-spend="${t.spend}"]`);
    const center = () => { const r = document.querySelector('.kmd-rake'); if (r) r.scrollIntoView({ block: 'center' }); };
    const finish = () => { hidden.clear(); renderHub(); requestAnimationFrame(center); };
    const tie = (group, done) => {
      group.forEach(t => hidden.delete(t.spend)); sfxWoodThud();
      const from = modeSheetEl.querySelector('.ms-top canvas').getBoundingClientRect();
      renderHub(); center();
      let left = group.length;
      group.forEach(t => {
        const b = slot(t), to = b.getBoundingClientRect(), f = document.createElement('canvas');
        b.classList.add('hide'); f.width = f.height = 300; paintItem(f, t, true); f.className = 'kmd-fly';
        f.style.cssText = `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px;transform:translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`;
        document.body.append(f); void f.offsetWidth; f.style.transform = 'none';
        setTimeout(() => { f.remove(); b.classList.remove('hide'); b.classList.add('tied'); sfxChinJara(); if (!--left) setTimeout(done, 520); }, 430);
      });
    };
    const step = () => {
      const g = queue.shift(); if (!g) { finish(); return; }
      const t = g[0], sum = g.reduce((n, x) => n + (x.ingot || 0), 0);
      const buttons = [{ label: L('綁上去', '結ぶ', 'Tie it on'), onClick: () => tie(g, step) }];
      if (queue.length >= 3) buttons.push({ label: L(`剩下 ${queue.length} 件一起綁`, `残り${queue.length}つもまとめて`, `Tie the other ${queue.length} too`), cls: 'secondary', onClick: () => tie(g.concat(...queue.splice(0)), step) });
      openModeSheet({ draw: cv => paintItem(cv, t, true, 100), title: sum ? L(`御用金 ${sum.toLocaleString()}`, `御用金 ${sum.toLocaleString()}`, `${sum.toLocaleString()} Koban`) : titleOf(t),
        sheet: () => ({ noBack: true, info: [sum ? L('直接加進御用金', 'そのまま加算', 'Added to your Koban') : spendRewardInfo(t).lines[0]], buttons }) });
      // 點外面或返回鍵不會把東西弄丟：直接當作已綁上
      const el = modeSheetEl, seen = () => { if (!el.classList.contains('hidden')) return; ob.disconnect(); setTimeout(() => { if (hidden.has(t.spend) && el.classList.contains('hidden')) { queue.length = 0; finish(); } }, 0); };
      const ob = new MutationObserver(seen); ob.observe(el, { attributes: true, attributeFilter: ['class'] });
    };
    step();
  };
}
1;
