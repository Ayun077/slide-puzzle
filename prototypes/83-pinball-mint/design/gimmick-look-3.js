// 風土機關外觀提案第三輪（太鼓、溫泉）：只畫圖，不碰判定與數值。座標同遊戲盤面 600x760。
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

  // ---- 江戶祭太鼓：中心 (278,300) ----
  function tomoe(c, r, col) { // 三巴紋
    for (let k = 0; k < 3; k++) {
      const a = k * TAU / 3, p = (q, w) => { const aa = a + q * 1.75, rr = r * (0.5 + 0.42 * Math.min(1, q * 2.2)) + w; return [Math.cos(aa) * rr, Math.sin(aa) * rr]; };
      c.beginPath(); c.arc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.34, 0, TAU); c.fillStyle = col; c.fill();
      c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo(...p(i / 14, r * 0.17 * (1 - i / 14))); for (let i = 14; i >= 0; i--) c.lineTo(...p(i / 14, -r * 0.24 * (1 - i / 14))); c.closePath(); c.fill();
    }
  }
  function drumFace(c, R, k, spin) {
    dot(c, 0, 0, R, '#7a4a22', 2.6); dot(c, 0, 0, R * 0.95, '#a5672f', 0); dot(c, 0, 0, R * 0.8, k > 0.1 ? '#fff3b0' : '#f3e6cb', 2);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; dot(c, Math.cos(a) * R * 0.89, Math.sin(a) * R * 0.89, 1.9, '#f0d078', 0.9); }
    c.save(); c.rotate(spin); tomoe(c, R * 0.62, '#a82b24'); c.restore();
  }
  function stick(c, d, ang) { // 握把在外、棒頭朝鼓面；ang＝往下敲的角度
    c.save(); c.translate(d * 47, -30); c.rotate(d * (0.62 - ang)); c.scale(d, 1);
    c.beginPath(); c.roundRect(-40, -3.6, 50, 7.2, 3.6); paint(c, '#e8c88a', 2); dot(c, -39, 0, 5.4, '#f3dcae', 2); c.beginPath(); c.rect(1, -3.6, 6, 7.2); paint(c, '#a82b24', 1.4); c.restore();
  }
  function shock(c, u, R) { if (u >= 1) return; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = R + 6 + ease(u) * 34; c.save(); c.globalAlpha = 1 - u; c.rotate(a); c.beginPath(); c.moveTo(r, 0); c.lineTo(r + 12 * (1 - u) + 3, 0); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#a82b24'; c.lineWidth = 3; c.stroke(); c.restore(); } }
  function drumA(c, gm) {
    const u = hitU(gm, 'd', gm.drumFlash || 0, 700), k = bump(u);
    c.save(); c.translate(278, 300); shock(c, u, 33);
    c.save(); c.scale(1 + k * 0.1, 1 + k * 0.1); drumFace(c, 34, k, u < 1 ? ease(u) * TAU / 3 : 0); c.restore();
    // 兩根鼓棒平常舉著，撞到就一前一後敲下去
    const hit = o => { const q = (u - o) / 0.4; return u < 1 && q > 0 && q < 1 ? Math.sin(q * Math.PI) * 0.75 : 0; };
    stick(c, -1, hit(0)); stick(c, 1, hit(0.3)); c.restore();
  }
  function drumB(c, gm, t) {
    const u = hitU(gm, 'd', gm.drumFlash || 0, 800), k = bump(u);
    c.save(); c.translate(278, 300); 
    // 火焰太鼓：一圈往同一邊捲的火舌
    const ring = (n, R, len, col, w, ph) => { c.save(); c.rotate(ph); for (let i = 0; i < n; i++) { c.save(); c.rotate(i * TAU / n); const l = len * (1 + 0.1 * Math.sin(t * 1.3 + i * 2.1)) * (1 + k * 0.55); c.beginPath(); c.moveTo(-R * 0.42, -R * 0.86); c.bezierCurveTo(-R * 0.4, -R - l * 0.5, -R * 0.05, -R - l * 0.55, R * 0.3, -R - l); c.bezierCurveTo(R * 0.22, -R - l * 0.5, R * 0.42, -R - l * 0.2, R * 0.36, -R * 0.86); c.closePath(); paint(c, col, w); c.restore(); } c.restore(); };
    const sp = t * 0.05 + (u < 1 ? ease(u) * TAU / 5 : 0);
    ring(10, 27, 23, RED, 2.2, sp); ring(10, 26, 12, '#f0953a', 0, sp + 0.03);
    c.save(); c.scale(1 + k * 0.08, 1 + k * 0.08); drumFace(c, 29, k, u < 1 ? ease(u) * TAU / 3 : 0); c.restore(); c.restore();
  }

  // ---- 湯本溫泉煙：左右兩道，x 58／500、y 250～552 ----
  const SPRINGS = [58, 500];
  function splash(c, u, w) { if (u >= 1) return; for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, x = q * w * (0.35 + u * 0.75), y = -(40 - Math.abs(q) * 16) * 4 * u * (1 - u); c.save(); c.globalAlpha = Math.min(1, (1 - u) * 3); c.translate(x, y); dot(c, 0, 0, 4.2 - Math.abs(q) * 1.4, i % 2 ? '#bfe3d2' : '#5fae99', 1.4); c.restore(); } }
  function haze(c, cx, t, side, k) { // 熱氣範圍：單一淡色，邊緣慢慢晃
    c.beginPath(); const e = (y, d) => cx + d * (Math.min(33, 22 + (552 - y) * 0.05) + Math.sin(y * 0.034 + t * 0.45 + side * 2 + d) * 3.5);
    for (let y = 552; y >= 262; y -= 10) c.lineTo(e(y, -1), y); c.quadraticCurveTo(cx, 240, e(262, 1), 262); for (let y = 262; y <= 552; y += 10) c.lineTo(e(y, 1), y);
    c.closePath(); c.fillStyle = `rgba(255,250,236,${0.34 + k * 0.3})`; c.fill();
  }
  function puff(c, r) { // 一團雲：外輪廓＋一道內捲線
    c.beginPath(); c.arc(-r * 0.85, r * 0.2, r * 0.62, Math.PI * 0.5, Math.PI * 1.45); c.arc(-r * 0.1, -r * 0.4, r * 0.8, Math.PI * 1.1, Math.PI * 1.85); c.arc(r * 0.88, r * 0.15, r * 0.66, Math.PI * 1.45, Math.PI * 0.5); c.closePath(); paint(c, FOAM, 1.8);
    c.beginPath(); for (let i = 0; i <= 14; i++) { const a = -0.6 + i * 0.36, q = r * 0.46 * (1 - i / 17); c.lineTo(-r * 0.05 + Math.cos(a) * q, -r * 0.12 + Math.sin(a) * q); } c.strokeStyle = '#8fc4b2'; c.lineWidth = 1.8; c.lineCap = 'round'; c.stroke();
  }
  function springA(c, gm, t) {
    SPRINGS.forEach((cx, side) => {
      const u = hitU(gm, `s${side}`, (gm.steamFlash || [0, 0])[side], 800), k = bump(u);
      haze(c, cx, t, side, k);
      for (let i = 0; i < 5; i++) { const s = loop(t * 0.045 + side * 0.09 + i / 5); c.save(); c.globalAlpha = Math.min(1, s * 9) * Math.min(1, (1 - s) * 2.4); c.translate(cx + Math.sin(s * 7 + i * 2.1) * 9, 534 - s * 270); puff(c, (8 + s * 8) * (1 + k * 0.3)); c.restore(); }
      c.save(); c.translate(cx, 551); c.save(); c.translate(0, -3); splash(c, u, 34); c.restore();
      // 石湯：大塊石頭圍一池碧水
      [[-26, -5, 8, 6], [-10, -9, 9, 5.5], [9, -9, 9, 5.5], [26, -5, 8, 6]].forEach(([x, y, a, b], i) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); paint(c, i % 2 ? '#8d8577' : '#a59c8a', 2); });
      c.beginPath(); c.ellipse(0, 0, 30, 10, 0, 0, TAU); paint(c, '#3f8a78', 2);
      [0, 0.5].forEach(o => { const s = loop(t * 0.09 + o); c.globalAlpha = 1 - s; c.beginPath(); c.ellipse(0, 0, 5 + s * 20, 1.8 + s * 6, 0, 0, TAU); c.strokeStyle = '#bfe3d2'; c.lineWidth = 1.8; c.stroke(); }); c.globalAlpha = 1;
      [[-32, 3, 8, 7], [32, 3, 8, 7], [-20, 10, 10, 7], [20, 10, 10, 7], [0, 12, 12, 7]].forEach(([x, y, a, b], i) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); paint(c, i % 2 ? '#8d8577' : '#a59c8a', 2); c.beginPath(); c.ellipse(x - a * 0.25, y - b * 0.35, a * 0.4, b * 0.22, 0, 0, TAU); c.fillStyle = '#cfc7b4'; c.fill(); });
      c.restore();
    });
  }
  function ribbon(c, x, y0, len, amp, w, ph) { // 一條兩頭尖、左右扭的湯煙（溫泉記號那種）
    const n = 26, pt = (i, s) => { const q = i / n, y = y0 - q * len, xx = x + Math.sin(q * 6.6 + ph) * amp, ww = w * Math.sin(Math.PI * Math.min(1, q * 0.94 + 0.05)); return [xx + s * ww, y]; };
    c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...pt(i, -1)); for (let i = n; i >= 0; i--) c.lineTo(...pt(i, 1)); c.closePath(); c.lineJoin = 'round'; paint(c, FOAM, 2);
  }
  function springB(c, gm, t) {
    SPRINGS.forEach((cx, side) => {
      const u = hitU(gm, `s${side}`, (gm.steamFlash || [0, 0])[side], 800), k = bump(u);
      haze(c, cx, t, side, k);
      for (let i = 0; i < 3; i++) { const s = loop(t * 0.035 + side * 0.13 + i / 3), y = 536 - s * 215; c.save(); c.globalAlpha = Math.min(1, s * 7) * Math.min(1, (1 - s) * 3); [-1, 0, 1].forEach(d => ribbon(c, cx + d * 15, y - (d ? 0 : 6), d ? 48 : 62, 4.5 + k * 3, 4 + k * 1.6, t * 0.6 + i * 2 + d * 0.4)); c.restore(); }
      // 檜木桶：直板＋兩道銅箍
      c.save(); c.translate(cx, 548); c.save(); c.translate(0, -7); splash(c, u, 32); c.restore();
      c.beginPath(); c.moveTo(-32, -6); c.lineTo(-27, 19); c.quadraticCurveTo(0, 26, 27, 19); c.lineTo(32, -6); c.closePath(); paint(c, '#d9a866', 0);
      [[-32, -22], [-10, 1], [12, 22]].forEach(([a, b]) => { c.beginPath(); c.moveTo(a, -6); c.lineTo(a * 0.84, 21); c.lineTo(b * 0.84, 22); c.lineTo(b, -6); c.closePath(); c.fillStyle = '#c08c4a'; c.fill(); });
      [2, 12].forEach(y => { const w = 32 - (y + 6) * 0.2; c.beginPath(); c.moveTo(-w, y - 2); c.quadraticCurveTo(0, y + 5, w, y - 2); c.lineTo(w - 0.6, y + 2.4); c.quadraticCurveTo(0, y + 9.6, -w + 0.6, y + 2.4); c.closePath(); paint(c, GOLD, 1.4); });
      c.beginPath(); c.moveTo(-32, -6); c.lineTo(-27, 19); c.quadraticCurveTo(0, 26, 27, 19); c.lineTo(32, -6); c.closePath(); paint(c, null, 2.4);
      c.beginPath(); c.ellipse(0, -6, 32, 8.5, 0, 0, TAU); paint(c, '#e8c288', 2.2); c.beginPath(); c.ellipse(0, -5.5, 27, 6, 0, 0, TAU); paint(c, '#3f8a78', 1.6);
      [0, 0.5].forEach(o => { const s = loop(t * 0.09 + o); c.globalAlpha = 1 - s; c.beginPath(); c.ellipse(0, -5.5, 4 + s * 19, 1 + s * 4, 0, 0, TAU); c.strokeStyle = '#bfe3d2'; c.lineWidth = 1.5; c.stroke(); }); c.globalAlpha = 1;
      c.restore();
    });
  }

  const T = { 4: { A: springA, B: springB }, 6: { A: drumA, B: drumB } };
  window.LOOK = { draw(v, ch, c, gm, t) { const f = T[ch] && T[ch][v]; if (!f) return false; c.save(); f(c, gm, t); c.restore(); return true; } };
})();
