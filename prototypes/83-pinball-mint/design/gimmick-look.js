// 風土機關外觀提案：只畫圖，不碰判定與數值。座標跟遊戲盤面一樣（600x760）。
// 用法：LOOK.draw(版本, 區, ctx, gimmick, 時鐘)；版本 'A'／'B'，回傳 true 代表畫了。
(() => {
  const INK = '#241912', FOAM = '#fff8ea';
  const loop = v => ((v % 1) + 1) % 1;
  // 撞擊動畫自己計時（遊戲的閃光只有 0.4 秒，太短）：旗標往上跳就重新開始，回傳 0→1，沒在演是 1
  const hits = new WeakMap();
  function hitU(gm, key, flash, ms) {
    let m = hits.get(gm); if (!m) hits.set(gm, m = {});
    const h = m[key] || (m[key] = { last: 0, at: -1e9 }), now = performance.now();
    if (flash > h.last + 0.01) h.at = now;
    h.last = flash;
    return Math.min(1, (now - h.at) / ms);
  }
  const bump = u => (u >= 1 ? 0 : Math.sin(u * Math.PI)); // 起來再落下
  const poly = (c, pts, fill, stroke = INK, w = 2) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } };
  const dot = (c, x, y, r, fill, stroke = INK, w = 1.4) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } };

  // ---- 渦潮 A：整個吸力範圍畫成一潭渦流，觀潮船繞著轉 ----
  function boat(c, x, y, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    poly(c, [[-11, 0], [11, 0], [7, 7], [-7, 7]], '#a82b24', INK, 1.8);
    c.fillStyle = FOAM; c.fillRect(-9, 1.4, 18, 1.8);
    poly(c, [[0, -1], [0, -17], [10, -3]], FOAM, INK, 1.6);
    c.restore();
  }
  function vortexA(c, gm, t) {
    const u = hitU(gm, 'v', gm.vortexFlash || 0, 950), k = bump(u), R = 60;
    c.save(); c.translate(278, 392);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + t * 0.06; dot(c, Math.cos(a) * (R - 1), Math.sin(a) * (R - 1), 8 + Math.sin(t * 0.8 + i * 1.9) * 1.2 + k * 4, FOAM, INK, 1.8); }
    dot(c, 0, 0, R - 2, '#1f6f8b', null);
    c.save(); c.rotate(t * 0.32 + (u < 1 ? (1 - (1 - u) * (1 - u)) * Math.PI * 1.2 : 0));
    const arm = (a0, wide, r0, col) => {
      const out = [], back = [];
      for (let i = 0; i <= 22; i++) { const q = i / 22, r = r0 * (1 - q) + 9 * q, a = a0 + q * 3.3, w = wide * (1 - q * 0.55); out.push([Math.cos(a) * r, Math.sin(a) * r]); back.unshift([Math.cos(a + w) * r, Math.sin(a + w) * r]); }
      poly(c, out.concat(back), col, null);
    };
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; arm(a, 0.62, R - 3, '#134b61'); arm(a + 0.62, 0.3, R - 3, '#6db7c6'); arm(a + 0.92, 0.12, R - 3, FOAM); }
    c.restore();
    dot(c, 0, 0, 11, '#0c2c39', FOAM, 2);
    // 撞到：中央噴起一朵浪花
    if (k > 0) {
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 - Math.PI / 2, r = 12 + k * 42; c.save(); c.rotate(a); c.beginPath(); c.moveTo(8, -6); c.quadraticCurveTo(r * 0.7, -7, r, 3); c.quadraticCurveTo(r * 0.65, 1, 8, 7); c.closePath(); c.fillStyle = FOAM; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); c.restore(); dot(c, Math.cos(a) * (r + 9), Math.sin(a) * (r + 9), 3 * k, '#6db7c6', INK, 1.2); }
    }
    const ba = t * 0.2 + 2.4;
    boat(c, Math.cos(ba) * 47, Math.sin(ba) * 47 - 4 - k * 24, Math.sin(t * 0.9) * 0.16 + k * 0.5);
    c.restore();
  }
  // ---- 渦潮 B：三道浪頭互相追著捲，像浮世繪的浪爪 ----
  function vortexB(c, gm, t) {
    const u = hitU(gm, 'v', gm.vortexFlash || 0, 950), k = bump(u);
    c.save(); c.translate(278, 392); c.rotate(t * 0.22 + (u < 1 ? u * Math.PI * 2 / 3 : 0));
    for (let i = 0; i < 3; i++) {
      c.save(); c.rotate(i * Math.PI * 2 / 3); c.translate(k * 9, 0);
      c.beginPath(); c.moveTo(-6, 8); c.bezierCurveTo(14, 40, 60, 28, 60, -10); c.bezierCurveTo(60, -30, 42, -36, 32, -26); c.bezierCurveTo(44, -24, 46, -8, 34, 0); c.bezierCurveTo(22, 8, 8, 4, -6, 8); c.closePath();
      c.fillStyle = '#1d5f80'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
      c.strokeStyle = '#7cc0cf'; c.lineWidth = 2.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(12, 14); c.bezierCurveTo(32, 24, 52, 12, 52, -10); c.stroke();
      c.beginPath(); c.moveTo(16, 8); c.bezierCurveTo(32, 14, 46, 4, 46, -12); c.stroke();
      [[58, -14, 5], [54, -25, 6], [45, -32, 6.5], [35, -30, 5.5], [30, -23, 4]].forEach(([x, y, r]) => dot(c, x, y, r + k * 2.5, FOAM, INK, 1.6));
      [[26, -34, 2.4], [36, -42, 3], [50, -41, 2.2]].forEach(([x, y, r]) => dot(c, x - k * 6, y - k * 14, r, FOAM, INK, 1.1));
      c.restore();
    }
    dot(c, 0, 0, 14 + k * 5, FOAM, INK, 2.2);
    c.strokeStyle = '#1d5f80'; c.lineWidth = 2.6; c.beginPath();
    for (let q = 0; q <= 34; q++) { const a = q * 0.32, r = 1 + q * 0.29; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.stroke(); c.restore();
  }

  // ---- 冰稜鏡 A：雪堆上長出來的冰柱，撞到裂成兩半再合起來 ----
  function crystal(c, x, h, w, lean) {
    const top = [x + lean, -h], tl = [x - w + lean * 0.6, -h + w * 1.5], tr = [x + w + lean * 0.6, -h + w * 1.5], ml = [x - w * 0.25 + lean * 0.6, -h + w * 1.9], bl = [x - w, 17], br = [x + w, 17], bm = [x - w * 0.25, 19];
    poly(c, [top, tl, bl, bm, ml], '#3b93b8', null); poly(c, [top, ml, bm, br, tr], '#a9dcec', null); poly(c, [top, tl, ml], '#d9f2fa', null); poly(c, [top, ml, tr], FOAM, null);
    poly(c, [top, tr, br, bl, tl], null, INK, 2); c.beginPath(); c.moveTo(...ml); c.lineTo(...bm); c.strokeStyle = 'rgba(36,25,18,.55)'; c.lineWidth = 1.2; c.stroke();
  }
  function prismA(c, gm, t) {
    [[192, 335], [364, 335]].forEach(([px, py], idx) => {
      const u = hitU(gm, `p${idx}`, gm.prismFlash[idx] || 0, 900), k = bump(u), d = idx ? 1 : -1;
      c.save(); c.translate(px, py + 4);
      // 後面兩棵積雪的樅樹
      [[-27, 0.86], [27, 0.72]].forEach(([x, s]) => { c.save(); c.translate(x * -d, 19); c.scale(s, s); c.fillStyle = INK; c.fillRect(-2, -6, 4, 7); [[0, 13], [-10, 11], [-20, 8]].forEach(([y, w]) => { poly(c, [[-w, y - 5], [0, y - 21], [w, y - 5]], '#24505c', INK, 1.6); poly(c, [[-w * 0.5, y - 12], [0, y - 21], [w * 0.5, y - 12], [0, y - 14]], FOAM, null); }); c.restore(); });
      [-1, 1].forEach(sd => { // 左右兩半，各自裁切後往外裂
        c.save(); c.translate(sd * k * 9, -k * 3); c.rotate(sd * k * 0.2);
        c.beginPath(); c.moveTo(0, -50); c.lineTo(sd > 0 ? 3 : 3, -20); c.lineTo(-3, -4); c.lineTo(2, 24); c.lineTo(sd * 46, 24); c.lineTo(sd * 46, -50); c.closePath(); c.clip();
        crystal(c, -13, 14, 6.5, -6); crystal(c, 13, 17, 6.5, 6); crystal(c, 0, 31, 9.5, 0);
        c.restore();
      });
      const s = loop(t * 0.11 + idx * 0.5); // 一道反光往下滑
      if (u >= 1 && s < 0.35) { const y = -24 + s / 0.35 * 34; c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(1, y); c.lineTo(8, y - 5); c.stroke(); }
      c.beginPath(); c.moveTo(-31, 23); c.quadraticCurveTo(-28, 12, -17, 15); c.quadraticCurveTo(-9, 8, 1, 14); c.quadraticCurveTo(11, 8, 18, 15); c.quadraticCurveTo(29, 12, 31, 23); c.closePath(); c.fillStyle = FOAM; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      if (u < 1) for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.06 + 0.88 * i / 7), r = 18 + u * 44; c.save(); c.globalAlpha = 1 - u * u; c.translate(Math.cos(a) * r, Math.sin(a) * r + u * u * 26 - 6); c.rotate(a + u * 5); poly(c, [[-4, 3], [0, -6], [4, 3]], i % 2 ? '#a9dcec' : '#3b93b8', INK, 1.3); c.restore(); }
      c.restore();
    });
  }
  // ---- 冰稜鏡 B：一大片六角雪花，撞到分身出去一片（跟分珠同一個意思） ----
  function flake(c, s, rot) {
    c.save(); c.rotate(rot); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
    [[INK, 8.5], ['#2d86ad', 5], [FOAM, 1.8]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.cos(a), y = Math.sin(a), P = (r, o) => [x * r - y * o, y * r + x * o]; c.moveTo(0, 0); c.lineTo(...P(29, 0)); c.moveTo(...P(25, 8)); c.lineTo(...P(18, 0)); c.lineTo(...P(25, -8)); } c.stroke(); });
    const hex = (r, o = 0) => [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3 + o) * r, Math.sin(i * Math.PI / 3 + o) * r]), H = hex(13, Math.PI / 6);
    H.forEach((p, i) => poly(c, [[0, 0], p, H[(i + 1) % 6]], ['#d9f2fa', '#a9dcec', '#6bb8d3', '#3b93b8', '#6bb8d3', '#a9dcec'][i], null));
    poly(c, H, null, INK, 2); c.restore();
  }
  function prismB(c, gm, t) {
    [[192, 335], [364, 335]].forEach(([px, py], idx) => {
      const u = hitU(gm, `p${idx}`, gm.prismFlash[idx] || 0, 800), k = bump(u), d = idx ? -1 : 1, spin = t * 0.12 * d;
      c.save(); c.translate(px, py);
      if (u < 1) { const e = 1 - (1 - u) * (1 - u); c.save(); c.globalAlpha = 1 - u * u; c.translate(d * e * 56, -e * 12); flake(c, 0.95 - u * 0.35, spin + u * 3 * d); c.restore(); }
      flake(c, 1 + k * 0.14, spin - k * 0.5 * d);
      c.restore();
    });
  }

  // ---- 霓虹：袋口座標 ----
  const SW = 514 / 5, cxOf = i => 22 + (i + 0.5) * SW, PY = 698;
  const lit = t => Math.floor(t * 0.55) % 5;
  function bulbs(c, i, on, t, all) { // 袋口外框一圈跑馬燈
    const x = cxOf(i) - 45, y = PY - 6, w = 90, h = 47, pts = [];
    c.fillStyle = on ? '#c2286e' : '#3a1a2a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(x, y, w, h, 4); c.fill(); c.stroke();
    for (let q = 0; q <= 9; q++) pts.push([x + 3 + q * (w - 6) / 9, y + 3]);
    for (let q = 1; q <= 4; q++) { pts.push([x + w - 3, y + 3 + q * (h - 6) / 4]); pts.unshift([x + 3, y + 3 + q * (h - 6) / 4]); }
    pts.forEach(([a, b], q) => dot(c, a, b, 2.5, on && (all || (q + Math.floor(t * 2.6)) % 3) ? '#ffe45c' : '#7a5a4a', null));
  }
  // ---- 霓虹 A：一塊箭頭招牌在五個袋口上面跑，指到誰誰 +3 ----
  function neonA(c, gm, t) {
    const i = lit(t), u = hitU(gm, 'n', gm.neonFlash || 0, 1000), blink = u < 1 && Math.floor(u * 10) % 2 === 0;
    for (let q = 0; q < 5; q++) bulbs(c, q, q === i || (u < 1 && q === gm.neonHit), t, u < 1 && q === gm.neonHit);
    // 滑軌
    c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(34, 598); c.lineTo(524, 598); c.stroke();
    c.strokeStyle = '#8c621d'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(34, 598); c.lineTo(524, 598); c.stroke();
    const f = loop(t * 0.55), e = Math.min(1, f / 0.22), prev = (i + 4) % 5, x = u < 1 ? cxOf(gm.neonHit) : cxOf(prev) + (cxOf(i) - cxOf(prev)) * (1 - (1 - e) * (1 - e));
    c.save(); c.translate(x, 598); c.rotate(u < 1 ? Math.sin(u * 26) * 0.12 * (1 - u) : (1 - e) * (i ? -0.16 : 0.16));
    [[-14], [14]].forEach(([q]) => { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(q, 0); c.lineTo(q, 9); c.stroke(); dot(c, q, 0, 3.4, '#d9ae55'); });
    const A = s => [[-27 + s, 8 + s], [27 - s, 8 + s], [27 - s, 38], [35 - s * 2.2, 38 + s * 0.4], [0, 66 - s * 1.3], [-35 + s * 2.2, 38 + s * 0.4], [-27 + s, 38]];
    poly(c, A(0), blink ? '#ffe45c' : '#c2286e', INK, 2.6); poly(c, A(5), blink ? '#c2286e' : '#2a0f22', blink ? INK : '#ff9ccb', 2.2);
    c.fillStyle = '#ffe45c'; c.font = '900 21px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+3', 0, 30);
    c.restore();
    if (u < 1) stars(c, cxOf(gm.neonHit), 680, u);
  }
  function stars(c, x, y, u) {
    for (let q = 0; q < 9; q++) { const a = -Math.PI * (0.08 + 0.84 * q / 8), r = 20 + u * 78; c.save(); c.globalAlpha = 1 - u * u; c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r + u * u * 30); c.rotate(u * 4 + q); poly(c, Array.from({ length: 10 }, (_, z) => { const rr = z % 2 ? 3 : 7, b = z * Math.PI / 5; return [Math.cos(b) * rr, Math.sin(b) * rr]; }), q % 2 ? '#ffe45c' : '#ff9ccb', INK, 1.3); c.restore(); }
  }
  // ---- 霓虹 B：袋口後面立一排銀座招牌，輪到哪家哪家亮 ----
  const SIGNS = [
    { col: '#1f8a86', h: 78, ic(c) { poly(c, [[-13, -12], [13, -12], [0, 4]], null, c.tube, 3); c.beginPath(); c.moveTo(0, 4); c.lineTo(0, 15); c.moveTo(-8, 15); c.lineTo(8, 15); c.stroke(); } }, // 酒杯
    { col: '#c4560f', h: 62, ic(c) { c.beginPath(); c.arc(-3, 2, 10, 0, Math.PI); c.closePath(); c.moveTo(11, 4); c.arc(9, 5, 4, -1.4, 1.8); c.stroke(); c.beginPath(); c.moveTo(-7, -5); c.quadraticCurveTo(-11, -9, -7, -13); c.moveTo(1, -5); c.quadraticCurveTo(-3, -9, 1, -13); c.stroke(); } }, // 咖啡
    { col: '#c2286e', h: 92, ic(c) { poly(c, Array.from({ length: 10 }, (_, z) => { const r = z % 2 ? 6.5 : 15, b = z * Math.PI / 5 - Math.PI / 2; return [Math.cos(b) * r, Math.sin(b) * r]; }), null, c.tube, 3); } }, // 星
    { col: '#6a377c', h: 66, ic(c) { c.beginPath(); c.moveTo(-5, 10); c.lineTo(-5, -11); c.lineTo(10, -14); c.lineTo(10, 7); c.stroke(); dot(c, -9, 11, 4.4, c.tube, null); dot(c, 6, 8, 4.4, c.tube, null); } }, // 音符
    { col: '#28498a', h: 82, ic(c) { c.beginPath(); c.arc(-3, 2, 11, 0.5, 5.2); c.stroke(); dot(c, 7, -9, 2.4, c.tube, null); dot(c, 11, 1, 1.8, c.tube, null); } } // 月
  ];
  function neonB(c, gm, t) {
    const i = lit(t), u = hitU(gm, 'n', gm.neonFlash || 0, 1000), won = u < 1 ? gm.neonHit : -1;
    // 遠處樓影
    c.fillStyle = 'rgba(58, 26, 42, 0.2)'; [[24, 60, 50], [70, 84, 38], [120, 70, 60], [186, 104, 34], [226, 76, 40], [306, 90, 44], [356, 66, 40], [402, 110, 30], [440, 80, 50], [492, 62, 42]].forEach(([x, h, w]) => c.fillRect(x, 690 - h, w, h));
    SIGNS.forEach((s, q) => {
      const on = q === won ? Math.floor(u * 12) % 2 === 0 : q === i, x = cxOf(q), top = 690 - s.h, k = q === won ? bump(u) * 8 : 0;
      c.save(); c.translate(x, -k);
      c.fillStyle = INK; c.fillRect(-20, top + 36, 4, s.h - 34 + k); c.fillRect(16, top + 36, 4, s.h - 34 + k);
      c.fillStyle = on ? s.col : '#33222a'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.roundRect(-28, top, 56, 46, 5); c.fill(); c.stroke();
      c.tube = on ? '#fff3b0' : '#8a7264'; c.strokeStyle = c.tube; c.lineWidth = 2; c.beginPath(); c.roundRect(-24, top + 4, 48, 38, 3); c.stroke();
      c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.save(); c.translate(0, top + 23); s.ic(c); c.restore();
      if (on) { c.fillStyle = '#ffe45c'; c.strokeStyle = INK; c.lineWidth = 3.4; c.font = '900 16px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeText('+3', 25, top + 1); c.fillText('+3', 25, top + 1); }
      c.restore();
    });
    if (won >= 0) stars(c, cxOf(won), 660, u);
  }

  const T = { 1: { A: vortexA, B: vortexB }, 5: { A: prismA, B: prismB }, 8: { A: neonA, B: neonB } };
  window.LOOK = { draw(v, ch, c, gm, t) { const f = T[ch] && T[ch][v]; if (!f) return false; c.save(); f(c, gm, t); c.restore(); return true; }, lit, cxOf, PY };
})();
