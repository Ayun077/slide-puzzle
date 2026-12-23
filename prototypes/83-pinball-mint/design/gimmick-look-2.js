// 風土機關外觀提案第二輪（火口泉、鳥居、舞扇、提燈、齒輪）：只畫圖，不碰判定與數值。座標同遊戲盤面 600x760。
// A＝原本的樣子放大加細；B＝機關本身重畫。使用者第一輪不要招牌、佈景，所以旁邊不加東西。
(() => {
  const INK = '#241912', FOAM = '#fff8ea', GOLD = '#e8b948', RED = '#c8342b', TAU = Math.PI * 2;
  const loop = v => ((v % 1) + 1) % 1;
  const hits = new WeakMap();
  // 撞擊動畫進度 0→1，沒在演是 1；rise=true 代表看數字變大（提燈的累計次數）
  function hitU(gm, key, val, ms) {
    let m = hits.get(gm); if (!m) hits.set(gm, m = {});
    const h = m[key] || (m[key] = { last: val, at: val > 0.9 && key !== 'l' ? performance.now() : -1e9 }), now = performance.now();
    if (val > h.last + 0.01) h.at = now;
    h.last = val;
    return Math.min(1, (now - h.at) / ms);
  }
  const bump = u => (u >= 1 ? 0 : Math.sin(u * Math.PI));
  const ease = u => 1 - (1 - u) * (1 - u);
  const paint = (c, fill, w = 2) => { if (fill) { c.fillStyle = fill; c.fill(); } if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
  const poly = (c, pts, fill, w = 2) => { c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); paint(c, fill, w); };
  const dot = (c, x, y, r, fill, w = 1.4) => { c.beginPath(); c.arc(x, y, r, 0, TAU); paint(c, fill, w); };

  // ---- 櫻島火口泉 ----
  const VENTS = [[128, 565], [428, 565]];
  function sparks(c, u, n, up) { // 熔岩滴噴出再落下
    if (u >= 1) return;
    for (let i = 0; i < n; i++) { const q = i - (n - 1) / 2, x = q * 15 * u, y = -(up - Math.abs(q) * 9) * 4 * u * (1 - u) + 10 * u; c.save(); c.globalAlpha = Math.min(1, (1 - u) * 3); c.translate(x, y); dot(c, 0, 0, 4.4 - Math.abs(q) * 0.5, i % 2 ? '#fde047' : '#e86830', 1.4); c.restore(); }
  }
  function ventA(c, gm, t) {
    VENTS.forEach(([x, y], idx) => {
      const u = hitU(gm, `v${idx}`, gm.ventFlash[idx] || 0, 850), k = bump(u);
      c.save(); c.translate(x, y + 18);
      for (let q = 0; q < 3; q++) { const s = loop(t * 0.1 + idx * 0.17 + q / 3); c.globalAlpha = Math.min(1, s * 6) * (1 - s); dot(c, Math.sin(s * 5 + q * 2) * 4, -36 - s * 26, 4 + s * 6, FOAM, 1.4); }
      c.globalAlpha = 1;
      c.save(); c.translate(0, -34); sparks(c, u, 7, 62); c.restore();
      c.scale(1 + k * 0.08, 1 - k * 0.1);
      // 山體：左亮右暗兩面，山腳外撇
      c.beginPath(); c.moveTo(-36, 2); c.quadraticCurveTo(-16, -8, -11, -36); c.lineTo(11, -36); c.quadraticCurveTo(16, -8, 36, 2); c.closePath(); paint(c, '#8a5528', 0);
      c.beginPath(); c.moveTo(4, -36); c.lineTo(11, -36); c.quadraticCurveTo(16, -8, 36, 2); c.lineTo(8, 2); c.quadraticCurveTo(9, -16, 4, -36); c.closePath(); paint(c, '#5f3818', 0);
      // 三道熔岩流下來
      c.fillStyle = k > 0.05 ? '#fde047' : '#e86830';
      [[-7, -16, 4], [0, -7, 5], [7, -20, 3.6]].forEach(([lx, ly, w]) => { c.beginPath(); c.moveTo(lx - w, -36); c.quadraticCurveTo(lx * 1.5 - w * 0.6, (ly - 36) / 2, lx * 1.5 - w * 0.6, ly); c.arc(lx * 1.5, ly, w * 0.6, Math.PI, 0, true); c.quadraticCurveTo(lx * 1.5 + w * 0.6, (ly - 36) / 2, lx + w, -36); c.closePath(); c.fill(); });
      c.beginPath(); c.moveTo(-36, 2); c.quadraticCurveTo(-16, -8, -11, -36); c.lineTo(11, -36); c.quadraticCurveTo(16, -8, 36, 2); c.closePath(); paint(c, null, 2.4);
      c.beginPath(); c.ellipse(0, -36, 11, 4, 0, 0, TAU); paint(c, k > 0.05 ? '#fff3b0' : '#fde047', 2);
      c.restore();
    });
  }
  function flame(c, h, w, sway, fill, lw) { // 一條往上捲的火舌
    c.beginPath(); c.moveTo(-w, 0); c.bezierCurveTo(-w * 1.5, -h * 0.45, -w * 0.1 + sway, -h * 0.5, sway - w * 0.2, -h);
    c.bezierCurveTo(w * 0.9 + sway, -h * 0.72, w * 0.5, -h * 0.5, w * 0.85, -h * 0.62); c.bezierCurveTo(w * 1.5, -h * 0.3, w * 1.2, -h * 0.1, w, 0); c.closePath(); paint(c, fill, lw);
  }
  function ventB(c, gm, t) {
    VENTS.forEach(([x, y], idx) => {
      const u = hitU(gm, `v${idx}`, gm.ventFlash[idx] || 0, 850), k = bump(u), s = Math.sin(t * 1.1 + idx * 2);
      c.save(); c.translate(x, y + 12);
      c.save(); c.translate(0, -20); sparks(c, u, 5, 70); c.restore();
      const g = 1 + k * 0.75;
      c.save(); c.translate(-13, -2); c.rotate(-0.22); flame(c, (25 + s * 2) * g, 8, -3 - s, RED, 2.2); c.restore();
      c.save(); c.translate(13, -2); c.rotate(0.22); c.scale(-1, 1); flame(c, (25 - s * 2) * g, 8, -3 + s, RED, 2.2); c.restore();
      flame(c, (42 + s * 2.5) * g, 13, s * 3, RED, 2.4); flame(c, (29 - s * 2) * g, 8.5, s * 2.4, '#e86830', 0); flame(c, (16 + s) * g, 5, s * 1.5, '#fde047', 0);
      // 火口：黑岩山口，裂縫透出熔岩
      poly(c, [[-38, 13], [-25, 0], [-19, -6], [-9, -2], [0, -5], [10, -1], [19, -6], [26, 1], [38, 13]], '#4a2f22', 2.4);
      c.strokeStyle = k > 0.05 ? '#fde047' : '#e86830'; c.lineWidth = 2.2; c.lineJoin = 'round';
      [[[-18, -2], [-14, 4], [-20, 9]], [[1, -1], [-3, 4], [3, 10]], [[19, -2], [15, 4], [22, 10]]].forEach(ps => { c.beginPath(); ps.forEach(([a, b]) => c.lineTo(a, b)); c.stroke(); });
      c.restore();
    });
  }

  // ---- 嚴島鳥居 ----
  function torii(c, s, k) {
    c.save(); c.scale(s, s);
    const col = k > 0.4 ? '#f0603f' : RED;
    [-1, 1].forEach(d => { // 前後的袖柱＋主柱（下寬上窄）
      poly(c, [[d * 34, 17], [d * 30, 17], [d * 29, 2], [d * 32, 2]], col, 1.6); c.beginPath(); c.rect(d > 0 ? 22 : -34, 5, 12, 2.6); paint(c, col, 1.2);
      poly(c, [[d * 27, 18], [d * 19, 18], [d * 17.5, -9], [d * 23, -9]], col, 2); poly(c, [[d * 28, 19], [d * 18, 19], [d * 18.4, 14], [d * 27, 14]], INK, 1);
      c.beginPath(); c.moveTo(d * 20, 12); c.lineTo(d * 19, -6); c.strokeStyle = '#ef8a6a'; c.lineWidth = 1.2; c.stroke();
    });
    c.beginPath(); c.rect(-31, -3, 62, 4.6); paint(c, col, 1.8);
    c.beginPath(); c.moveTo(-41, -18); c.quadraticCurveTo(0, -9, 41, -18); c.lineTo(37, -9); c.quadraticCurveTo(0, -3.5, -37, -9); c.closePath(); paint(c, col, 2);
    c.beginPath(); c.moveTo(-43, -21); c.quadraticCurveTo(0, -11, 43, -21); c.lineTo(41, -16); c.quadraticCurveTo(0, -7, -41, -16); c.closePath(); paint(c, INK, 1.4);
    c.beginPath(); c.rect(-5, -9, 10, 9); paint(c, '#2b1910', 1.6); c.strokeStyle = GOLD; c.lineWidth = 1; c.strokeRect(-3.4, -7.4, 6.8, 5.8);
    c.restore();
  }
  function rate(c, y) { c.font = '900 13px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3.4; c.strokeText('×1.35', 0, y); c.fillStyle = FOAM; c.fillText('×1.35', 0, y); }
  const gateX = t => 278 + Math.sin(t * 0.45) * 110;
  function gateA(c, gm, t) {
    const u = hitU(gm, 'g', gm.gateFlash || 0, 700), k = bump(u);
    c.save(); c.translate(gateX(t), 302);
    if (u < 1) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = 30 + ease(u) * 32; c.save(); c.globalAlpha = 1 - u; c.rotate(a); c.beginPath(); c.moveTo(r, 0); c.lineTo(r + 11, 0); c.strokeStyle = RED; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); c.restore(); }
    torii(c, 1.4 + k * 0.14, k); rate(c, -40); c.restore();
  }
  function gateB(c, gm, t) {
    const u = hitU(gm, 'g', gm.gateFlash || 0, 800), k = bump(u);
    c.save(); c.translate(gateX(t), 298); torii(c, 1.25, k); rate(c, -36);
    // 腳下兩排浪跟著門走，珠子穿過就掀高
    [[17, '#1d5f80', 1, 0], [25, '#2f87a5', -1, 0.5]].forEach(([y, col, d, o]) => {
      const sh = loop(t * 0.1 * d + o) * 18, top = i => y - 6 - k * 9 * (1 - Math.abs(i * 18 + sh) / 72);
      c.save(); c.beginPath(); c.ellipse(0, 20, 54, 34 , 0, 0, TAU); c.clip();
      c.beginPath(); c.moveTo(-72, y + 9);
      for (let i = -4; i <= 3; i++) { const x = i * 18 + sh; c.lineTo(x, y); c.quadraticCurveTo(x + 4, top(i), x + 12, top(i)); c.quadraticCurveTo(x + 20, top(i) + 1, x + 15, y - 1); c.quadraticCurveTo(x + 17, y + 2, x + 18, y); }
      c.lineTo(72, y + 9); c.closePath(); paint(c, col, 2);
      for (let i = -4; i <= 3; i++) { const x = i * 18 + sh; dot(c, x + 14, top(i) + 1.5, 2.6 + k * 1.4, FOAM, 1.1); }
      c.restore();
    });
    if (u < 1) for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 7), r = 16 + u * 46; c.save(); c.globalAlpha = 1 - u * u; dot(c, Math.cos(a) * r, 14 + Math.sin(a) * r + u * u * 24, 3.4, FOAM, 1.3); c.restore(); }
    c.restore();
  }

  // ---- 花街舞扇：支點在 (0,0) 往上開 ----
  function fan(c, R, open, dark, light, motif) {
    const n = 8, r0 = R * 0.4, at = (i, r) => { const a = -Math.PI / 2 - open / 2 + open * i / n; return [Math.cos(a) * r, Math.sin(a) * r]; };
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(...at(i, r0 + 2)); c.strokeStyle = INK; c.lineWidth = R * 0.075; c.stroke(); c.strokeStyle = '#e8c88a'; c.lineWidth = R * 0.035; c.stroke(); }
    for (let i = 0; i < n; i++) poly(c, [at(i, r0), at(i, R), at(i + 1, R), at(i + 1, r0)], i % 2 ? dark : light, 0);
    c.save(); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...at(i, R)); for (let i = n; i >= 0; i--) c.lineTo(...at(i, r0)); c.closePath(); c.clip();
    motif(); c.restore();
    for (let i = 0; i < n; i++) poly(c, [at(i, R * 0.9), at(i, R), at(i + 1, R), at(i + 1, R * 0.9)], GOLD, 0);
    c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...at(i, R)); for (let i = n; i >= 0; i--) c.lineTo(...at(i, r0)); c.closePath(); paint(c, null, 2.2);
    for (let i = 1; i < n; i++) { c.beginPath(); c.moveTo(...at(i, r0)); c.lineTo(...at(i, R)); c.strokeStyle = 'rgba(36,25,18,.4)'; c.lineWidth = 1; c.stroke(); }
    dot(c, 0, 0, R * 0.075, GOLD, 1.6);
  }
  const sakura = (c, x, y, r, col) => { c.save(); c.translate(x, y); for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * 0.7, -r * 0.5, -r * 0.45, -r, -r * 0.1, -r); c.lineTo(0, -r * 0.82); c.lineTo(r * 0.1, -r); c.bezierCurveTo(r * 0.45, -r, r * 0.7, -r * 0.5, 0, 0); c.fillStyle = col; c.fill(); c.restore(); } dot(c, 0, 0, r * 0.18, GOLD, 0); c.restore(); };
  const FANS = [[126, 305], [430, 305]];
  function petals(c, u, y) { if (u >= 1) return; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 8), r = 22 + ease(u) * 44; c.save(); c.globalAlpha = 1 - u * u; c.translate(Math.cos(a) * r, y + Math.sin(a) * r + u * u * 26); c.rotate(u * 5 + i); c.beginPath(); c.ellipse(0, 0, 5, 2.8, 0, 0, TAU); paint(c, '#f4b2c6', 1.2); c.restore(); } }
  function fanA(c, gm, t) {
    FANS.forEach(([x, y], idx) => {
      const u = hitU(gm, `f${idx}`, gm.fanFlash[idx] || 0, 850), k = bump(u), d = idx ? 1 : -1;
      c.save(); c.translate(x, y + 20); petals(c, u, -18);
      c.rotate(d * 0.2 + Math.sin(t * 0.5) * 0.08 + d * k * 0.35);
      fan(c, 48, 2.35 * (1 - k * 0.62), '#b52f4c', '#d94862', () => { sakura(c, -19, -26, 9, FOAM); sakura(c, 5, -35, 7, '#f9d3dd'); sakura(c, 23, -20, 8.5, FOAM); });
      c.restore();
    });
  }
  function fanB(c, gm, t) {
    FANS.forEach(([x, y], idx) => {
      const u = hitU(gm, `f${idx}`, gm.fanFlash[idx] || 0, 900), k = bump(u), d = idx ? -1 : 1;
      c.save(); c.translate(x, y); petals(c, u, 0);
      c.rotate(d * (t * 0.2 + (u < 1 ? ease(u) * TAU / 3 : 0)));
      [['#b52f4c', '#d94862', FOAM], ['#57346f', '#7a4c96', '#f4b2c6'], ['#1c5e48', '#2f8465', FOAM]].forEach(([dk, lt, m], i) => { c.save(); c.rotate(i * TAU / 3); c.translate(0, -3 - k * 7); fan(c, 36, 1.75, dk, lt, () => sakura(c, 0, -23, 7.5, m)); c.restore(); });
      dot(c, 0, 0, 5.5, GOLD, 2); c.restore();
    });
  }

  // ---- 雷門提燈：撞滿 6 次放煙火 ----
  function lantern(c, w, h, n, glow) { // n＝亮幾格（由下往上），整顆分 6 格
    const hw = y => w * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y) / (h * 1.12), 2.6)), 0.5), body = () => { c.beginPath(); for (let i = 0; i <= 24; i++) { const y = -h + 2 * h * i / 24; c.lineTo(hw(y), y); } for (let i = 24; i >= 0; i--) { const y = -h + 2 * h * i / 24; c.lineTo(-hw(y), y); } c.closePath(); };
    body(); paint(c, '#a3281f', 0);
    c.save(); body(); c.clip();
    for (let i = 0; i < 6; i++) if (i < n || glow > 0.05) { c.fillStyle = glow > 0.05 ? '#ffb53d' : '#ef6a34'; c.fillRect(-w, h - (i + 1) * h / 3, w * 2, h / 3); }
    c.strokeStyle = 'rgba(36,25,18,.5)'; c.lineWidth = 1.2;
    for (let i = 1; i < 12; i++) { const y = -h + 2 * h * i / 12; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + 3, w, y); c.stroke(); }
    c.restore(); body(); paint(c, null, 2.6);
    [-1, 1].forEach(d => { const cw = hw(h) + 3; c.beginPath(); c.rect(-cw, d > 0 ? h - 1 : -h - 6, cw * 2, 7); paint(c, '#1c140e', 1.6); c.beginPath(); c.moveTo(-cw + 2, d * (h + 2.5)); c.lineTo(cw - 2, d * (h + 2.5)); c.strokeStyle = GOLD; c.lineWidth = 1.6; c.stroke(); });
  }
  function lampSwing(c, gm, top, draw) {
    const n = Math.min(6, gm.lanternHits || 0), u = hitU(gm, 'l', gm.lanternHits || 0, 900);
    c.save(); c.translate(278, top); c.rotate(u < 1 ? Math.sin(u * 15) * 0.2 * (1 - u) : 0); draw(n, bump(Math.min(1, u * 2.4))); c.restore();
  }
  function lampA(c, gm) { lampSwing(c, gm, 98, (n, k) => { c.translate(0, 40); lantern(c, 38, 30, n, k); }); }
  function lampB(c, gm) {
    lampSwing(c, gm, 86, (n, k) => {
      c.translate(0, 48); lantern(c, 30, 40, n, k);
      c.font = '900 34px "Noto Serif TC", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = FOAM; c.lineWidth = 5; c.strokeText('雷', 0, 1); c.fillStyle = INK; c.fillText('雷', 0, 1);
    });
  }

  // ---- 造幣齒輪 ----
  function gear(c, R, n, col, rim) {
    c.beginPath(); for (let i = 0; i < n; i++) { const p = TAU / n; [[-0.27, 0.8], [-0.17, 1], [0.17, 1], [0.27, 0.8]].forEach(([a, r]) => c.lineTo(Math.cos((i + a) * p) * R * r, Math.sin((i + a) * p) * R * r)); } c.closePath(); paint(c, col, 2.4);
    dot(c, 0, 0, R * 0.68, rim, 1.6);
  }
  const GEARS = [[198, 345], [358, 345]];
  function coin(c, r, sq) { c.save(); c.scale(sq, 1); dot(c, 0, 0, r, '#f0d078', 2); dot(c, 0, 0, r * 0.76, null, 1.1); c.beginPath(); c.rect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48); paint(c, '#2b1910', 1); c.restore(); }
  function toss(c, u) { if (u >= 1) return; c.save(); c.translate(0, -78 * 4 * u * (1 - u) * 0.62); c.globalAlpha = Math.min(1, (1 - u) * 4); coin(c, 12, Math.max(0.12, Math.abs(Math.cos(u * 13)))); c.restore(); }
  function gearA(c, gm, t) {
    GEARS.forEach(([x, y], idx) => {
      const u = hitU(gm, `m${idx}`, gm.gearFlash[idx] || 0, 850), k = bump(u), d = idx ? -1 : 1;
      c.save(); c.translate(x, y); c.save(); c.rotate(d * (t * 0.3 + (u < 1 ? ease(u) * Math.PI : 0)));
      gear(c, 38, 10, k > 0.1 ? '#f6cf5a' : '#c9973b', '#dcae4e');
      for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5); dot(c, 0, -17.5, 5, '#7a5418', 1.4); c.restore(); }
      coin(c, 10.5, 1); c.restore(); toss(c, u); c.restore();
    });
  }
  function gearB(c, gm, t) {
    GEARS.forEach(([x, y], idx) => {
      const u = hitU(gm, `m${idx}`, gm.gearFlash[idx] || 0, 850), k = bump(u), d = idx ? -1 : 1, turn = t * 0.24 + (u < 1 ? ease(u) * Math.PI : 0);
      c.save(); c.translate(x, y);
      // 大小兩顆真的咬著轉：12 齒帶 8 齒，方向相反、轉速 1.5 倍
      const dir = Math.atan2(-26, -d * 32); // 小輪在大輪的哪個方向
      c.save(); c.translate(-d * 32, -26); c.rotate(dir + Math.PI + Math.PI / 8 - d * turn * 1.5); gear(c, 17, 8, '#9a6b52', '#b98566'); dot(c, 0, 0, 4.5, '#2b1910', 1.4); c.restore();
      c.save(); c.rotate(dir + d * turn); gear(c, 28, 12, k > 0.1 ? '#f6cf5a' : '#c9973b', '#dcae4e'); c.restore();
      coin(c, 14, 1); toss(c, u); c.restore();
    });
  }

  const T = { 0: { A: ventA, B: ventB }, 2: { A: gateA, B: gateB }, 3: { A: fanA, B: fanB }, 7: { A: lampA, B: lampB }, 9: { A: gearA, B: gearB } };
  window.LOOK = { draw(v, ch, c, gm, t) { const f = T[ch] && T[ch][v]; if (!f) return false; c.save(); f(c, gm, t); c.restore(); return true; } };
})();
