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
    .kmd-q { position: relative; flex: none; width: 28px; height: 28px; margin: 0 auto 0 8px; padding: 0; border: 2px solid #eae3d0; border-radius: 50%; background: none; color: #eae3d0; font: 900 16px/1 var(--font-display); cursor: pointer; }
    .kmd-q::after { content: ''; position: absolute; inset: -10px; }
    .kmd-intro { position: fixed; inset: 0; z-index: 9998; display: flex; align-items: center; justify-content: center; padding: 12px; background: rgba(41,33,31,.82); }
    .kmd-intro > div { width: 100%; max-width: 350px; max-height: 100%; overflow: auto; border: 3px solid #29211f; border-radius: 10px; background: #eae3d0; color: #29211f; font-family: var(--font-display); }
    .kmd-intro canvas { display: block; width: 100%; }
    .kmd-intro p { margin: 0; padding: 9px 14px 11px; font-size: 17px; font-weight: 900; line-height: 1.45; text-align: center; }
    .kmd-intro button { display: block; width: calc(100% - 24px); min-height: 48px; margin: 2px 12px 12px; border: 3px solid #29211f; border-radius: 8px; background: #ff7d6a; color: #29211f; font: 900 18px var(--font-display); cursor: pointer; }
    .kmd-intro button:focus-visible, .kmd-q:focus-visible { outline: 3px solid #3d55c2; outline-offset: 2px; }
    @media (max-height: 640px) { .kmd-intro p { padding: 5px 10px 6px; font-size: 15px; } .kmd-intro button { min-height: 44px; margin-bottom: 8px; } }
    .kmd-fly { position: fixed; z-index: 9999; pointer-events: none; transition: transform .42s cubic-bezier(.5,0,.7,1); }
    @keyframes kmdTie { 0% { transform: translate(-50%, -50%) scale(1.5); } 55% { transform: translate(-50%, -50%) rotate(-9deg); } 100% { transform: translate(-50%, -50%); } }
    @media (prefers-reduced-motion: reduce) { .kmd-it.tied { animation: none; } .kmd-fly { transition: none; } }`;
  document.head.append(css);

  // 熊手上不再掛熊手：8,000 那檔改叫大入袋（中央大當加錢，效果不變）
  Object.assign(MAIN_CHARMS.rake, { zh: '大入袋', ja: '大入袋', en: 'Full-House Bag' });
  // ===== 外觀 =====
  // 浮世繪：貴的塞在草繩上面，御用金一串串垂在草繩下面
  const EDO = {
    3600: [122, 194, 78], 2000: [182, 182, 54], 1600: [240, 182, 58], 2500: [300, 208, 76], 1000: [60, 224, 58], 5000: [84, 276, 68], 10000: [186, 278, 146], 8000: [292, 296, 92], 600: [341, 256, 50],
    4400: [56, 350, 80], 9000: [328, 354, 62], 150: [116, 384, 58], 0: [166, 394, 56], 200: [217, 390, 56], 450: [270, 382, 64],
    30: [30, 452, 44], 60: [66, 478, 44], 300: [102, 500, 44], 800: [256, 500, 44], 1300: [292, 478, 44], 6000: [330, 452, 46]
  };
  const SLOT = Object.fromEntries(Object.entries(EDO).map(([t, [x, y, s]]) => [t, [x, y - 18, s]]));
  const CLAW = { n: 7, w: 17, gap: 40, reach: 72, skin: '#6f8f5a' }; // 青竹色（2026-12-29 開發者選定）
  const TALL = 592;


  // ---- 筆法跟風景圖（design/vista-print/draw.js）、人物立繪（portraits.js）同一套：
  // 不描外框、大塊平色、邊緣像刀刻的有點毛、細節用筆刷、最後灑紙的顆粒。兩塊同色疊在一起時，只在重疊處留一道墨 ----
  const K = PRINT.K, SKY = PRINT.RD, SEA = PRINT.U, STRAW = '#e6bd62', BARK = '#8a6a34', BAMBOO = '#3f8a63', HAY = '#f0dfae';
  let seed = 1;
  const hash = n => { let t = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); t = Math.imul(t ^ t >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
  const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hash(i + seed * 977) * (1 - u) + hash(i + 1 + seed * 977) * u) * 2 - 1; };
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const walked = new Map(), walk = (d, step = 2.6) => { const id = step + d; if (!walked.has(id)) walked.set(id, walkNow(d, step)); return walked.get(id); };
  const walkNow = (d, step) => { probe.setAttribute('d', d); const l = probe.getTotalLength(), n = Math.max(3, Math.round(l / step)); return Array.from({ length: n + 1 }, (_, i) => { const q = probe.getPointAtLength(l * i / n); return [q.x, q.y]; }); };
  const oval = (x, y, a, b = a, t = 0) => { const n = Math.max(14, Math.round((a + b) * 1.2)); return Array.from({ length: n }, (_, i) => { const k = i / n * Math.PI * 2, u = Math.cos(k) * a, v = Math.sin(k) * b; return [x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)]; }); };
  function kit(c, rough = 0.8, gap = 5) {
    const path = q => { const p = new Path2D(); q.forEach((a, i) => p[i ? 'lineTo' : 'moveTo'](a[0], a[1])); p.closePath(); return p; };
    const P = d => { seed++; return path((typeof d === 'string' ? walk(d) : d).map((a, i) => [a[0] + noise(i * 0.6) * rough, a[1] + noise(i * 0.6 + 500) * rough])); };
    const stroke = (q, w, col, ends = [0.6, 0.35]) => { // 筆刷：頭粗尾細、粗細會抖
      seed++; const n = q.length - 1, A = [], B = [];
      for (let i = 0; i <= n; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / n;
        const h = w / 2 * Math.min(1, ends[0] + t * 4 * (1 - ends[0]), ends[1] + (1 - t) * 3 * (1 - ends[1])) * (1 + noise(i * 0.4) * 0.28), x = -(b[1] - a[1]) / l * h, y = (b[0] - a[0]) / l * h; A.push([q[i][0] + x, q[i][1] + y]); B.unshift([q[i][0] - x, q[i][1] - y]); }
      c.fillStyle = col; c.fill(path(A.concat(B)));
    };
    const g = {
      e: oval,
      fill(d, col) { c.fillStyle = col; c.fill(P(d)); },
      f(d, col, k = 1) { const p = P(d); c.save(); c.globalCompositeOperation = 'source-atop'; c.strokeStyle = K; c.lineWidth = gap * k; c.stroke(p); c.restore(); c.fillStyle = col; c.fill(p); },
      line(d, w, col, ends) { stroke(typeof d === 'string' ? walk(d) : d, w, col, ends); },
      cut(x1, y1, x2, y2, col = K, w = 1.6) { stroke(walk(`M${x1} ${y1}L${x2} ${y2}`), w * 2, col, [0.35, 0.15]); },
      cord(d, w = 4, col = PRINT.RD) { d.split('M').filter(Boolean).forEach(x => { const q = walk('M' + x); c.save(); c.globalCompositeOperation = 'source-atop'; stroke(q, w + gap, K, [1, 1]); c.restore(); stroke(q, w, col, [0.9, 0.8]); }); },
      t(ch, x, y, px, col = DEEP) { c.fillStyle = col; c.font = `900 ${px}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x, y + px * 0.04); },
      scale(k) { c.scale(k, k); },
      at(x, y, a, fn) { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); },
      koban(x, y, w, a = 0) { g.at(x, y, a, () => { g.f(oval(0, 0, w * 0.5, w * 0.7), PRINT.Y); [-0.4, -0.14, 0.12, 0.38].forEach((k, i) => { g.cut(-w * 0.44, k * w, -w * (0.08 + i % 2 * 0.1), k * w, K, w * 0.03); g.cut(w * 0.44, k * w, w * (0.1 + i % 2 * 0.08), k * w, K, w * 0.03); }); }); },
      ball(x, y, q, col, hi = PRINT.PP) { g.f(oval(x, y, q), col); g.line(oval(x, y, q * 0.62).slice(Math.round(oval(x, y, q * 0.62).length * 0.5), Math.round(oval(x, y, q * 0.62).length * 0.72)), q * 0.22, hi, [0.4, 0.3]); },
      cushion(col) { g.f('M12 76Q10 68 20 70Q50 78 80 70Q90 68 88 76Q86 82 88 90Q90 98 80 95Q50 89 20 95Q10 98 12 90Q14 82 12 76Z', col); g.cut(22, 79, 44, 83, K, 1.4); g.cut(78, 79, 58, 83, K, 1.4); }
    };
    return g;
  }
  const DEEP = '#a5332a';
  let tile;
  function grain(c) { // 紙的顆粒：只灑在有顏色的地方
    if (!tile) { tile = document.createElement('canvas'); tile.width = tile.height = 420; const t = tile.getContext('2d'); for (let i = 0; i < 1500; i++) { const q = hash(i * 3 + 5), z = 1.4 + q * 2.2; t.fillStyle = q < 0.55 ? `rgba(234,227,208,${0.14 + q * 0.6})` : `rgba(40,30,30,${(q - 0.5) * 0.3})`; t.fillRect(hash(i * 3 + 6) * 420, hash(i * 3 + 7) * 420, z, z); } }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(tile, 'repeat'); c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore();
  }
  // 一片竹：從根到尖同寬，先直直上去，再朝同一邊彎過去；外皮青、內側黃
  function hook(g, x0, y0, x, y, o) {
    const m = 14, R = o.reach, k = (x - x0) / (y0 - y);
    const q = walk(`M${x0} ${y0}L${x} ${y}C${x + k * 30} ${y - 30} ${x - R * 0.08} ${y - 50} ${x - R * 0.42} ${y - 50}C${x - R * 0.68} ${y - 50} ${x - R * 0.9} ${y - 42} ${x - R * 1.08} ${y - 20}`, 5), bend = q.findIndex(a => a[1] < y + 14);
    const N = q.map((_, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    const strip = (i0, f, h) => { const a = [], b = []; for (let i = i0; i < q.length; i++) { const w = o.w / 2 * Math.min(1, 0.6 + 0.4 * i / m); a.push([q[i][0] + N[i][0] * w * f(i), q[i][1] + N[i][1] * w * f(i)]); b.unshift([q[i][0] + N[i][0] * w * h(i), q[i][1] + N[i][1] * w * h(i)]); } return a.concat(b); };
    g.f(strip(0, () => 1, () => -1), STRAW); g.fill(strip(bend, () => 1, i => 1 - 1.3 * Math.min(1, (i - bend) / 8)), BAMBOO);
    g.line(q.slice(2, bend).map((a, i) => [a[0] + 3, a[1]]), 2, BARK, [0.4, 0.2]); g.line(q.slice(bend + 5, -3).map((a, i) => [a[0] + N[bend + 5 + i][0] * o.w * 0.26, a[1] + N[bend + 5 + i][1] * o.w * 0.26]), 2, PRINT.PP, [0.3, 0.1]);
  }
  // 整幅畫：珊瑚色的天、一輪紙色的月，熊手的身體是一大片墨，底下是夜市和抬頭看的人
  const folkOf = b => (x, y, z, col, hat) => {b.fill(`M${x - 5 * z} ${y}C${x - 8 * z} ${y - 14 * z} ${x - 5 * z} ${y - 19 * z} ${x} ${y - 19 * z}S${x + 8 * z} ${y - 14 * z} ${x + 5 * z} ${y}Z`, col); b.fill(oval(x, y - 23 * z, 4.6 * z), '#f3c9b0'); b.fill(oval(x, y - 25.5 * z, 5 * z, 3.4 * z), K); if (hat) b.line(`M${x - 8 * z} ${y - 26 * z}H${x + 8 * z}`, 3 * z, K, [1, 1]); };
  // 畫一次很花時間，畫好就留著，之後直接貼
  const kept = {}, keep = (id, cv, paint) => { if (!kept[id]) { const v = document.createElement('canvas'); v.width = cv.width; v.height = cv.height; paint(v); kept[id] = v; } const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(kept[id], 0, 0); };
  function drawRake(cv, bare) {
    const c = cv.getContext('2d'), k = cv.width / W; seed = 1;
    const layer = fn => { const v = document.createElement('canvas'); v.width = cv.width; v.height = cv.height; const x = v.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); fn(x, kit(x, 1, 3.4)); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(v, 0, 0); c.restore(); };
    c.setTransform(k, 0, 0, k, 0, 0); const b = kit(c, 1.2);
    if (!bare) {
    c.fillStyle = SKY; c.fillRect(0, 0, W, TALL);
    b.fill(oval(232, 142, 116), PRINT.PP); [[14, 40, 70], [40, 56, 40], [282, 26, 64], [8, 150, 34], [318, 110, 40]].forEach(([x, y, l]) => b.line(`M${x} ${y}L${x + l} ${y + 1}`, 4, PRINT.PP, [0.4, 0.2]));
    // 夜市：兩排攤位的屋頂和亮著的窗，前面是青石路
    b.fill([[-9, 470], [369, 470], [369, TALL + 9], [-9, TALL + 9]].flatMap((p, i, a) => { const n = a[(i + 1) % 4]; return Array.from({ length: 40 }, (_, j) => [p[0] + (n[0] - p[0]) * j / 40, p[1] + (n[1] - p[1]) * j / 40]); }), SEA);
    [[-14, 424, 78], [58, 442, 62], [240, 442, 62], [298, 424, 78]].forEach(([x, y, l], i) => { b.fill(`M${x - 6} ${y + 14}L${x + 8} ${y - 8}H${x + l - 8}L${x + l + 6} ${y + 14}L${x + l - 3} ${y + 15}V${y + 62}H${x + 3}V${y + 15}Z`, K); for (let j = 0; j < 3; j++) b.fill(`M${x + 9 + j * (l - 14) / 3} ${y + 24}h${(l - 32) / 3}v18h${-(l - 32) / 3}Z`, SKY); });
    [[20, 520, 60], [6, 552, 50], [96, 508, 34], [226, 506, 40], [290, 524, 60], [306, 560, 50], [110, 578, 70], [214, 574, 60]].forEach(([x, y, l]) => b.line(`M${x} ${y}L${x + l} ${y + 1}`, 3.4, PRINT.PP, [0.4, 0.2]));
    [[24, 566, 1.7, SKY], [50, 572, 1.6, PRINT.PP, 1], [74, 564, 1.3, K], [292, 566, 1.4, PRINT.Y], [316, 572, 1.7, K, 1], [342, 566, 1.5, PRINT.PP]].forEach(a => folkOf(b)(...a));
    }
    layer((x, g) => { // 竹柄與竹爪
      x.translate(180, 312); x.rotate(0.07); x.translate(-180, -312); g.fill(`M170 480H190V${TALL + 30}H170Z`, STRAW); g.line(`M186 500V${TALL + 20}`, 4, BARK, [1, 1]);
      for (let j = 0; j < CLAW.n; j++) { const i = j - (CLAW.n - 1) / 2, q = i / ((CLAW.n - 1) / 2); hook(g, 180 + q * 40, 527, 212 + i * CLAW.gap, 104 + q * q * 34, CLAW); }
      [494, 501, 508].forEach(y => g.line(`M136 ${y}Q180 ${y + 5} 224 ${y - 2}`, 4.6, DEEP, [0.9, 0.9]));
    });
    // 身體：一疊米俵，淺稻草色，正面一圈草繩、往中心收的稻草；俵跟俵疊在一起的地方留一道墨
    const BALES = [[190, 178, 44], [128, 184, 42], [250, 180, 46], [70, 202, 46], [308, 200, 48], [326, 272, 42], [36, 276, 42], [108, 256, 58], [262, 262, 62], [184, 256, 58], [322, 340, 42], [60, 336, 54], [286, 326, 58], [130, 330, 58], [208, 326, 64]];
    layer((x, g) => BALES.forEach(([X, Y, q], j) => {
      g.f(oval(X, Y, q), HAY); [0.86, 0.66, 0.46, 0.27].forEach((z, m) => { const o = oval(X, Y, q * z), n = o.length; for (let a = Math.floor(hash(j * 7 + m) * 4); a < n - 3; a += 6 + m) g.line(o.slice(a, a + 5 + (m < 2)), 3, (a + m + j) % 4 ? STRAW : BARK, [0.6, 0.3]); });
      g.at(X, Y, j * 0.7, () => { g.line(`M${-q * 0.95} 0Q0 3 ${q * 0.95} 0`, 4.4, BARK, [1, 1]); g.line(`M0 ${-q * 0.95}Q3 0 0 ${q * 0.95}`, 4.4, BARK, [1, 1]); });
    }));
    layer((x, g) => { // 掛小判的紅繩、紙垂、粗草繩
      for (const [px, py] of Object.values(SLOT)) if (py > 412) { const t = px / W; g.line(`M${px} ${374 + 136 * t * (1 - t)}V${py - 10}`, 3.4, PRINT.PP, [1, 1]); }
      [[26, 386, -1], [334, 380, 1]].forEach(([px, py, f]) => g.fill(`M${px} ${py}h${13 * f}v19h${9 * f}v20h${9 * f}v24h${-15 * f}v-21h${-9 * f}v-20h${-7 * f}Z`, PRINT.PP));
      const N = 17; for (let i = 0; i < N; i++) { const t = (i + 0.5) / N, X = u => 12 * (1 - u) ** 2 + 360 * u * (1 - u) + 348 * u * u, Y = u => 374 * (1 - u) ** 2 + 2 * u * (1 - u) * 446 + 366 * u * u, a = Math.atan2(Y(t + 0.02) - Y(t), X(t + 0.02) - X(t)) + 0.62, h = 20 * (0.42 + 0.58 * Math.sin(Math.PI * t));
        g.at(X(t), Y(t), a, () => { g.f(oval(0, 0, 14.5, h * 1.16), STRAW); [-5, 1].forEach(z => g.line(`M${z} ${-h * 0.75}L${z + 1} ${h * 0.75}`, 2, z < 0 ? PRINT.PP : BARK, [0.4, 0.2])); }); }
    });
    grain(c);
  }

  // ---- 吉祥物：100×100 的格子裡畫，gap（疊在一起時留的那道墨）照實際大小換算 ----
  const WOOD = ['#c08a4e', '#8d5c2e'], GOLD = [PRINT.Y, '#c98f28'], PAPER = [PRINT.PP], RED = [PRINT.RD], CRIM = [DEEP], LEAF = [BAMBOO], NAVY = [PRINT.U, '#2b3c8c'], STEEL = ['#b9b3a3'];
  const GOODS = {
    koban(g) { g.koban(50, 50, 66); g.f('M36 36L65 37L64 64L35 63Z', RED[0]); g.t('御', 50, 50, 25, PRINT.K); },
    chest(g) { // 千兩箱：斜看的木箱，黑鐵條包角，蓋子往後掀、小判滿出來
      g.f('M22 14L90 9L94 42L27 50Z', WOOD[0]); g.fill('M28 20L85 16L88 40L32 46Z', '#4b2d18'); g.cut(32, 26, 82, 22, WOOD[1], 1.2); g.cut(33, 34, 84, 30, WOOD[1], 1.2);
      [[32, 44, 17, -1.1], [82, 40, 17, 1.1], [44, 35, 18, -0.6], [70, 33, 18, 0.55], [57, 29, 19, 0.05], [38, 48, 18, -1.3], [76, 46, 18, 1.2], [50, 45, 19, -0.35], [64, 45, 19, 0.4]].forEach(k => g.koban(...k));
      g.f('M70 57L95 46V80L70 95Z', WOOD[1]); g.f('M6 50L70 57V95L6 86Z', WOOD[0]);
      [[10, 62, 34, 64.5], [44, 66, 66, 68], [9, 74, 30, 76.5], [48, 80, 67, 82], [12, 82, 26, 84]].forEach(k => g.cut(...k, WOOD[1], 1.1)); g.cut(76, 68, 91, 61, '#4b2d18', 1.1); g.cut(75, 80, 92, 71, '#4b2d18', 1.1);
      g.fill('M6 50L15 51V87.3L6 86Z', PRINT.K); g.fill('M61 56L75 55V92L70 95L61 93.8Z', PRINT.K); g.fill('M89 48.7L95 46V80L89 83.6Z', PRINT.K);
      [[10.5, 56], [10.5, 81], [66, 62], [66, 88]].forEach(([x, y]) => g.fill(g.e(x, y, 1.7), GOLD[0]));
      g.f('M23 57L54 60.4V86.5L23 82.5Z', PAPER[0]); g.at(38.5, 71.6, 0.1, () => { g.t('千', -7.2, 0, 16); g.t('兩', 7.6, 0, 16); });
    },
    bell(g) { // 招福鈴：紅白繩結
      g.cord('M50 24C30 2 12 12 22 24C30 32 42 28 50 24C70 2 88 12 78 24C70 32 58 28 50 24', 5); g.cord('M46 26L30 42M54 26L70 42', 4, PAPER[0]);
      g.f(g.e(50, 60, 34, 33), GOLD[0]); g.f('M15 56Q50 68 85 56L85 66Q50 79 15 66Z', GOLD[0]);
      g.fill(g.e(50, 80, 5.5), PRINT.K); g.cut(50, 78, 50, 95, PRINT.K, 3); [[24, 48, 34, 35], [30, 51, 39, 39], [22, 74, 32, 85]].forEach(k => g.cut(...k, PAPER[0], 1.8)); [[74, 74, 64, 86], [79, 70, 72, 81]].forEach(k => g.cut(...k, PRINT.K, 1.4));
      g.f(g.e(50, 25, 8, 7), RED[0]);
    },
    raiko(g) { // 雷神太鼓：巴紋鼓面、一圈鉚釘
      g.f('M50 10C78 6 94 26 94 52S78 98 52 94Z', CRIM[0]); g.cut(84, 28, 89, 56, PRINT.K, 1.6); g.cut(88, 62, 78, 84, PRINT.K, 1.6);
      g.f(g.e(45, 51, 40, 43), RED[0]); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.fill(g.e(45 + Math.cos(a) * 35.5, 51 + Math.sin(a) * 38.5, 2.5), i % 2 ? PRINT.Y : PRINT.K); }
      g.f(g.e(45, 51, 30, 33), PAPER[0]);
      for (let i = 0; i < 3; i++) g.at(45, 51, i / 3 * Math.PI * 2, () => { g.fill(g.e(-1, -14, 8), PRINT.K); g.fill('M-7 -19C2 -29 21 -25 24 -5C18 -14 10 -13 5 -9Z', PRINT.K); });
    },
    senryo(g) { // 千兩砧：八角大金板
      g.f('M32 6H68L94 32V68L68 94H32L6 68V32Z', GOLD[0]); g.line('M35 15H65L85 35V65L65 85H35L15 65V35Z', 2, K, [1, 1]);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.2; g.cut(50 + Math.cos(a) * 33, 50 + Math.sin(a) * 33, 50 + Math.cos(a) * 21, 50 + Math.sin(a) * 21, i < 5 ? PRINT.K : GOLD[1], 1.5); }
      g.f('M36 36H64V64H36Z', RED[0]); g.t('千', 50, 50, 24, PRINT.K);
    },
    kinshachi(g) { // 金鯱鎏金珠：魚鱗紋的金珠，坐在紅墊上
      g.cushion(RED[0]); g.f(g.e(50, 44, 35), GOLD[0]);
      [[33, 38], [50, 38], [67, 38], [41.5, 50], [58.5, 50], [50, 62], [33, 62], [67, 62]].forEach(([x, y]) => { g.line(`M${x - 8} ${y}Q${x} ${y + 14} ${x + 8} ${y}`, 2.4, K, [0.6, 0.5]); });
      g.cut(24, 40, 38, 18, PAPER[0], 3);
    },
    goyo(g) { // 御用葵紋珠：深紫珠、三片葵葉
      g.cushion(GOLD[0]); g.f(g.e(50, 44, 35), NAVY[0]);
      for (let i = 0; i < 3; i++) g.at(50, 45, i / 3 * Math.PI * 2, () => { g.fill('M0 -3C-6 -8 -15 -9 -14 -18C-13 -25 -4 -27 0 -23C4 -27 13 -25 14 -18C15 -9 6 -8 0 -3Z', PRINT.Y); [[0, -6, 0, -20], [-2, -8, -9, -18], [2, -8, 9, -18]].forEach(k => g.cut(...k, NAVY[1], 1)); });
      g.cut(20, 38, 32, 19, PAPER[0], 2);
    },
    spare(g) { // 備用珠：木升裝滿鋼珠
      [[34, 34], [66, 34], [50, 23], [50, 42]].forEach(([x, y]) => g.ball(x, y, 16, STEEL[0]));
      g.f('M52 60L92 46V80L52 97Z', WOOD[1]); g.f('M8 46L52 60V97L8 80Z', WOOD[0]); g.f('M8 46L14 41L52 53L86 41L92 46L52 60Z', '#e0b57c');
      [[14, 60, 32, 66], [22, 75, 47, 84], [13, 72, 22, 75]].forEach(k => g.cut(...k, WOOD[1], 1.4)); [[60, 72, 85, 62], [58, 84, 74, 77]].forEach(k => g.cut(...k, PRINT.K, 1.1)); g.at(31, 71, 0.32, () => g.t('升', 0, 0, 21, PRINT.K));
    },
    hammer(g) { // 奪印鎚
      g.at(53, 48, 0.6, () => { g.scale(0.88);
        g.f('M-6 -4H6L7 54H-7Z', WOOD[0]); g.cut(-1, 22, -1, 50, WOOD[1], 1.4); g.cord('M-6 42H6M-6 48H6', 2.6);
        g.f('M-36 -38H36V4H-36Z', WOOD[0]); [[-22, -30, 14, -31], [-20, -3, 18, -4]].forEach(k => g.cut(...k, WOOD[1], 1.5));
        g.f('M-42 -41H-28V7H-42Z', RED[0]); g.f('M28 -41H42V7H28Z', RED[0]); g.f(g.e(0, -17, 16), PAPER[0]); g.t('奪', 0, -17, 21);
      });
    },
    bulwark(g) { // 鐵壁柵：削尖的木樁用草繩綁，珠子彈回來
      [8, 25, 42, 59, 76].forEach((x, i) => { const y = 34 + printWob(i + 2, 4); g.f(`M${x} ${y + 13}L${x + 8} ${y}L${x + 16} ${y + 13}V95H${x}Z`, WOOD[0]); g.cut(x + 5, y + 22, x + 6, 58, WOOD[1], 1.2); g.cut(x + 10, 80, x + 9, 93, PRINT.K, 1); });
      [58, 77].forEach(y => { g.f(`M3 ${y - 5}Q50 ${y - 1} 97 ${y - 5}V${y + 4}Q50 ${y + 8} 3 ${y + 4}Z`, STRAW); for (let i = 0; i < 11; i++) g.cut(8 + i * 8.4, y + 5, 13 + i * 8.4, y - 3, BARK, 1); });
      g.ball(56, 15, 11, STEEL[0]); g.cut(30, 25, 41, 18, PRINT.K, 1.6); g.cut(82, 25, 71, 18, PRINT.K, 1.6);
    },
    rake(g) { // 大入袋：紅紙袋、紙色的字心
      g.f('M20 5L79 7L81 95L19 94Z', DEEP); g.fill('M28 32L71 33L73 87L27 87Z', PRINT.PP); g.t('大', 50, 47, 28); g.t('入', 50, 73, 28);
      g.f('M20 5L79 7L80 17L50 27L19.5 16Z', PRINT.RD); g.fill(g.e(50, 17, 4.5), PRINT.Y);
    },
    free(g) { // 免租符：木札
      g.cord('M50 20C34 0 66 0 50 20', 4); g.f('M50 12L80 26V95H20V26Z', WOOD[0]); [[27, 34, 27, 60], [73, 60, 72, 88], [31, 86, 50, 87]].forEach(k => g.cut(...k, WOOD[1], 1.5));
      g.fill(g.e(50, 21, 3.4), PRINT.K); g.f('M31 34H69V82H31Z', PAPER[0]); g.t('免', 50, 59, 34);
    },
    banner(g) { // 開張旗：掛在竹竿上的布旗
      g.f('M12 8H20V98H12Z', STRAW); g.f('M8 14H80V21H8Z', STRAW); g.fill(g.e(16, 6, 5), PRINT.K);
      g.f('M27 21H76C70 40 82 58 75 86L64 78L52 88L40 79L28 87C33 62 22 44 27 21Z', RED[0]); [[34, 28, 32, 46], [68, 60, 70, 76]].forEach(k => g.cut(...k, DEEP, 1.8)); g.f(g.e(51, 49, 18), PAPER[0]); g.t('開', 51, 49, 25);
    },
    wide(g) { // 寬口拉桿：寬寬的木座，紅球握把
      g.f('M5 60L16 48H84L95 60V90H5Z', WOOD[0]); [[12, 80, 34, 81], [62, 84, 88, 83]].forEach(k => g.cut(...k, WOOD[1], 1.5)); g.f('M16 62H84V75H16Z', K); g.f('M44 40H56V68H44Z', STEEL[0]); g.cut(47, 44, 47, 64, PAPER[0], 1.4);
      g.ball(50, 26, 21, RED[0]); [[24, 68.5, 37, 68.5], [76, 68.5, 63, 68.5]].forEach(k => g.cut(...k, PRINT.Y, 3));
    },
    toll(g) { // 收租印：木柄大印，底下是蓋好的帳紙
      g.f('M6 74L90 70L95 93L10 97Z', PAPER[0]); g.at(76, 83, -0.06, () => { g.fill('M-10 -8H10V8H-10Z', PRINT.RD); g.t('租', 0, 0, 14, PAPER[0]); });
      g.f('M34 38C28 8 68 8 62 38L66 52H30Z', WOOD[0]); g.cut(41, 20, 40, 38, '#e0b57c', 2); g.f('M20 52H76V68H20Z', WOOD[0]); g.cut(26, 60, 56, 60, WOOD[1], 1.6); g.f('M23 68H73V77H23Z', RED[0]);
    },
    pouch(g) { // 添玉囊：束口布袋，袋口塞滿珠子
      g.ball(34, 24, 12, RED[0]); g.ball(66, 24, 12, PRINT.U); g.ball(50, 18, 13, GOLD[0]);
      g.f('M36 42C16 52 8 66 11 80C14 96 30 96 50 96S86 96 89 80C92 66 84 52 64 42Z', LEAF[0]); g.f('M25 28Q34 37 42 31Q50 38 58 31Q66 37 75 28L64 45H36Z', LEAF[0]);
      [[24, 66, 32, 54], [20, 80, 23, 69], [76, 84, 82, 70], [66, 91, 77, 86]].forEach((k, i) => g.cut(...k, i < 2 ? '#a9c08d' : PRINT.K, 1.7)); g.cord('M34 43Q50 49 66 43M62 45Q78 50 74 62M66 44Q84 44 86 54', 3.6); g.f(g.e(49, 72, 15), PAPER[0]); g.t('玉', 49, 72, 20);
    }
  };

  const spentNow = () => Math.max(0, Number(walletState().spend) || 0);
  const owned = t => t.charm ? vsCharmState().unlocked.includes(t.charm) : t.gmarble ? save.unlockedMarbles.includes(t.gmarble)
    : t.gpart ? giftPartsOwned().includes(t.gpart) : t.mcharm ? mainCharmsOwned().includes(t.mcharm) : spentNow() >= t.spend;
  const nt = n => `NT$${n.toLocaleString()}`;

  // 還沒拿到的：同一個形狀的暗影，不另外畫框。size 是畫在 360 寬版面上的大小
  const paintItem = (cv, t, own, size = SLOT[t.spend][2]) => keep([t.ingot ? 'koban' : t.spend, own, size, cv.width], cv, v => paintNow(v, t, own, size));
  function paintNow(cv, t, own, size) {
    const c = cv.getContext('2d'), k = cv.width / 100;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 100, 100); c.save(); c.lineJoin = c.lineCap = 'round'; seed = t.spend + 7;
    c.translate(3, 3); c.scale(0.94, 0.94); GOODS[t.charm || t.mcharm || t.gpart || t.gmarble || 'koban'](kit(c, Math.min(1.1, 50 / size), Math.min(7, 330 / size)));
    c.restore();
    if (own) { // 剪紙疊上去的影子：只落在右下，不是外框
      const v = document.createElement('canvas'); v.width = cv.width; v.height = cv.height; const x = v.getContext('2d'); x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#6b4a26'; x.fillRect(0, 0, v.width, v.height);
      grain(c); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-over'; const z = cv.width / size; c.drawImage(v, z * 1.5, z * 2); c.restore();
    }
    if (own) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.93;
    c.fillStyle = '#b8955a'; c.fillRect(0, 0, cv.width, cv.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  const titleOf = t => t.ingot ? L(`御用金 ${t.ingot.toLocaleString()}`, `御用金 ${t.ingot.toLocaleString()}`, `${t.ingot.toLocaleString()} Koban`) : spendRewardInfo(t).name;
  const need = t => t.spend ? L(`累計 ${nt(t.spend)}，還差 ${nt(Math.max(0, t.spend - spentNow()))}`, `累計 ${nt(t.spend)}`, `At ${nt(t.spend)} total`) : L('買支持包附贈', '応援パックに付属', 'Comes with the Support Pack');

  let hidden = new Set(); // 正要綁上去、還沒秀的
  const look = t => {
    const info = spendRewardInfo(t), own = owned(t);
    openModeSheet({ draw: cv => paintItem(cv, t, true, 100), title: titleOf(t), badge: own ? L('已綁上', '付いています', 'Tied on') : need(t), jade: own, sheet: () => ({ info: info.lines.filter(Boolean) }) });
  };

  // ---- 第一次看到時的說明：三格圖、三句話；之後按標題旁的「？」重看 ----
  const PANELS = [
    b => { // 夜市
      b.fill('M-9 -9H369V139H-9Z', SEA); b.fill(oval(286, 32, 20), PRINT.PP); [[20, 20, 60], [130, 34, 44], [210, 16, 40]].forEach(([x, y, l]) => b.line(`M${x} ${y}L${x + l} ${y + 1}`, 3, PRINT.PP, [0.4, 0.2]));
      b.fill('M-9 112H369V139H-9Z', K);
      [[-12, 62, 100], [98, 54, 116], [224, 62, 146]].forEach(([x, y, l], i) => { b.fill(`M${x - 6} ${y + 14}L${x + 10} ${y - 10}H${x + l - 10}L${x + l + 6} ${y + 14}L${x + l - 3} ${y + 15}V118H${x + 3}V${y + 15}Z`, K); const n = i ? 4 : 3, w = (l - 16) / n; for (let j = 0; j < n; j++) b.fill(`M${x + 9 + j * w} ${y + 20}h${w - 4}v20h${4 - w}Z`, (i + j) % 2 ? PRINT.PP : SKY); });
      [[40, 58], [156, 50], [296, 58]].forEach(([x, y]) => { b.fill(oval(x, y, 17, 20), K); b.fill(oval(x, y, 14.5, 17.5), PRINT.Y); b.t('酉', x, y, 19, K); });
      [[24, SKY], [70, PRINT.PP, 1], [112, PRINT.Y], [146, SKY], [198, PRINT.PP], [236, SEA, 1], [270, PRINT.Y], [330, SKY]].forEach(([x, col, hat], i) => folkOf(b)(x, 128 - i % 2 * 3, 1.45, col, hat));
    },
    b => { // 店主拿熊手把錢耙進店裡
      b.fill('M-9 -9H369V139H-9Z', SKY); b.fill('M-9 108H369V139H-9Z', PRINT.PP); b.fill('M-9 34L-9 8H92L112 34L104 36V112H-9Z', K); [0, 1, 2].forEach(i => b.fill(`M${8 + i * 29} 42h25v26h-25Z`, i % 2 ? PRINT.PP : SEA)); b.fill('M10 78h78v30h-78Z', PRINT.Y); b.line('M49 78V110', 4, K, [1, 1]);
      folkOf(b)(150, 116, 3.1, SEA);
      b.line('M140 74L254 96', 7, STRAW, [1, 1]); b.line('M246 80L238 112', 6, BARK, [1, 1]);
      [0, 1, 2, 3, 4].forEach(i => { const x = 247 - i * 2, y = 79 + i * 7.6; b.line(`M${x} ${y}C${x + 18} ${y - 3} ${x + 27} ${y + 3} ${x + 22} ${y + 15}`, 5, BAMBOO, [1, 0.8]); });
      [[214, 116, -0.9], [196, 124, 1.2], [288, 112, 0.9], [308, 120, -1.1], [276, 124, 1.4], [330, 110, 1.3], [344, 124, -1.3], [232, 125, 1.5]].forEach(([x, y, a]) => b.koban(x, y, 17, a));
      [[262, 44, 50], [196, 26, 60], [300, 66, 36]].forEach(([x, y, l]) => b.line(`M${x} ${y}L${x + l} ${y + 1}`, 3, PRINT.PP, [0.4, 0.2]));
    },
    (b, c) => { // 攤主多綁一件
      b.fill('M-9 -9H369V139H-9Z', PRINT.PP); b.fill(oval(238, 70, 86), SKY); b.fill('M-9 114H140V139H-9Z', SEA);
      const v = document.createElement('canvas'); v.width = W * 2; v.height = TALL * 2; drawRake(v, true); const z = 0.52, x0 = 150, y0 = -26; c.drawImage(v, x0, y0, W * z, TALL * z);
      const put = (id, x, y, q) => { const i = document.createElement('canvas'); i.width = i.height = Math.round(q * 3); paintItem(i, spendLadder().find(t => t.spend === id), true, q); c.drawImage(i, x - q / 2, y - q / 2, q, q); };
      [10000, 8000, 5000, 2500, 1000].forEach(id => { const [x, y, q] = SLOT[id]; put(id, x0 + x * z, y0 + y * z, q * z * 1.1); });
      folkOf(b)(50, 126, 3.3, DEEP, 1); b.line('M108 78Q140 46 178 58', 4, K, [0.3, 0.9]); b.fill('M176 48L190 63L171 68Z', K); put(3600, 98, 86, 52);
    }
  ];
  let introSeen = false;
  const introShut = () => document.querySelectorAll('.kmd-intro').forEach(e => e.remove());
  const intro = () => {
    introShut(); introSeen = true;
    const say = [L('十一月的酉日，淺草有夜市，<br>大家叫它「酉市」。', '十一月の酉の日、<br>浅草に立つのが「酉の市」。', 'In November, Asakusa holds<br>a night fair: Tori-no-Ichi.'),
      L('開店的人都來買熊手，<br>討個把錢耙進店裡的吉利。', '商売人は熊手を買い、<br>福とお金をかき込む。', 'Shopkeepers buy a rake there<br>to rake in money and luck.'),
      L('累計儲值每到一檔，<br>攤主就多綁一件送你。', 'チャージ累計が届くたび、<br>縁起物がひとつ増える。', 'Each top-up total you reach<br>ties one more gift on yours.')];
    const el = document.createElement('div'); el.className = 'kmd-intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', L('酉市熊手', '酉の市の熊手', 'Lucky Rake'));
    el.innerHTML = `<div>${say.map(t => `<canvas width="1080" height="390"></canvas><p>${t}</p>`).join('')}<button type="button">${L('知道了', 'わかった', 'Got it')}</button></div>`;
    document.body.append(el);
    el.querySelectorAll('canvas').forEach((cv, i) => keep('intro' + i, cv, v => { seed = 40 + i; const c = v.getContext('2d'); c.setTransform(3, 0, 0, 3, 0, 0); PANELS[i](kit(c, 1, 3.4), c); grain(c); }));
    el.addEventListener('click', e => { if (e.target === el || e.target.tagName === 'BUTTON') introShut(); }); el.querySelector('button').focus({ preventScroll: true });
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') introShut(); });
  window.__kmdFresh = () => { introSeen = false; introShut(); };
  // 熊手露出一半、又沒有別的視窗開著時才跳
  const watch = rake => { if (introSeen) return; const ob = new IntersectionObserver(l => { if (introSeen || !rake.isConnected) { ob.disconnect(); return; } if (l.some(x => x.isIntersecting) && !document.querySelector('.modal:not(.hidden)') && (!modeSheetEl || modeSheetEl.classList.contains('hidden'))) { ob.disconnect(); intro(); } }, { threshold: [0.5, 0.7, 0.9] }); ob.observe(rake); };

  buildCharmLadder = function () {
    const tiers = spendLadder(), next = tiers.find(t => t.spend && !owned(t)) || tiers.find(t => !owned(t));
    const el = document.createElement('div'); el.className = 'kmd';
    el.innerHTML = `<div class="kmd-head"><strong>${L('酉市熊手', '酉の市の熊手', 'Lucky Rake')}</strong><button type="button" class="kmd-q" aria-label="${L('酉市是什麼', '酉の市とは', 'What is this?')}">?</button><span>${L('累計', '累計', 'Total')} ${nt(spentNow())}</span></div><div class="kmd-rake"><canvas width="${W * 3}" height="${TALL * 3}"></canvas></div>`;
    const rake = el.lastChild, H = TALL; rake.style.aspectRatio = `${W} / ${H}`; keep('rake', rake.firstChild, drawRake);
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
    rake.append(tag); el.querySelector('.kmd-q').addEventListener('click', intro); watch(rake);
    return el;
  };

  // 儲值到帳後：一次秀一件，按下去就飛上熊手。同一次的御用金合成一件，免得連點六次
  window.__kmdShow = fresh => {
    introSeen = true; introShut();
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
