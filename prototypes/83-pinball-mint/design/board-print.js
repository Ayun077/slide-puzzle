// 盤面底圖的版畫筆觸提案。不重畫圖，只換「筆」：BOARD_SCENES 照舊下指令，這支把每一筆畫成毛邊色塊和筆刷線，所以三十關都能直接套。
// LOOK.pen(畫布, 'A'|'B')：A 毛邊＋顆粒；B 再加同色系描線與套印白邊。顏色一律照原圖。
window.LOOK = (() => {
  const hash = n => { let t = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); t = Math.imul(t ^ t >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
  const noise = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hash(i + s * 977) * (1 - u) + hash(i + 1 + s * 977) * u) * 2 - 1; };
  const darker = (col, k) => { const m = /^#(..)(..)(..)$/.exec(col); return m ? `rgb(${m.slice(1).map(v => Math.round(parseInt(v, 16) * k)).join()})` : 'rgba(60,40,30,.35)'; };
  const STEP = 5;
  function pen(c, kind) {
    let subs = [], cur = null, n = 0;
    const start = (x, y) => { cur = [[x, y]]; cur.closed = false; subs.push(cur); };
    const last = () => cur[cur.length - 1];
    const to = (x, y) => { if (!cur) return start(x, y); const [a, b] = last(), k = Math.max(1, Math.round(Math.hypot(x - a, y - b) / STEP)); for (let i = 1; i <= k; i++) cur.push([a + (x - a) * i / k, b + (y - b) * i / k]); };
    const curve = (len, at) => { const k = Math.max(3, Math.ceil(len / STEP)); for (let i = 1; i <= k; i++) cur.push(at(i / k)); };
    const oval = (x, y, rx, ry, rot, a0, a1, back) => {
      let d = a1 - a0; const T = Math.PI * 2;
      if (back) d = d <= -T ? -T : d > 0 ? d % T - T : d; else d = d >= T ? T : d < 0 ? d % T + T : d;
      const p = u => { const a = a0 + d * u, X = Math.cos(a) * rx, Y = Math.sin(a) * ry; return [x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)]; }, s = p(0);
      if (cur) to(...s); else start(...s); curve(Math.abs(d) * Math.max(rx, ry), p);
    };
    const shift = (q, amp, s) => q.map(([x, y], i) => [x + noise(i * 0.42, s) * amp, y + noise(i * 0.42 + 400, s) * amp]);
    const trace = list => { c.beginPath(); list.forEach(q => { q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (q.closed) c.closePath(); }); };
    const size = q => { const xs = q.map(p => p[0]), ys = q.map(p => p[1]); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
    // 筆刷線：頭尾收細、粗細會抖
    const stroke = (q, w, col, s, thin = 0.55) => {
      if (q.length < 2) return; const A = [], B = [], m = q.length - 1, ring = q.closed;
      for (let i = 0; i <= m; i++) {
        const a = q[Math.max(0, i - 1)], b = q[Math.min(m, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / m;
        const h = w / 2 * (ring ? 1 : Math.min(1, thin + t * 5 * (1 - thin), thin + (1 - t) * 5 * (1 - thin))) * (1 + noise(i * 0.5, s) * 0.32), x = -(b[1] - a[1]) / d, y = (b[0] - a[0]) / d;
        A.push([q[i][0] + x * h, q[i][1] + y * h]); B.unshift([q[i][0] - x * h, q[i][1] - y * h]);
      }
      c.beginPath(); A.concat(B).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill();
      if (!ring) [q[0], q[m]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, w / 2 * thin, 0, 7); c.fill(); });
    };
    const over = {
      beginPath() { subs = []; cur = null; }, moveTo: start, lineTo: to,
      quadraticCurveTo(a, b, x, y) { if (!cur) start(a, b); const [p, q] = last(); curve(Math.hypot(a - p, b - q) + Math.hypot(x - a, y - b), t => [(1 - t) ** 2 * p + 2 * t * (1 - t) * a + t * t * x, (1 - t) ** 2 * q + 2 * t * (1 - t) * b + t * t * y]); },
      bezierCurveTo(a, b, d, e, x, y) { if (!cur) start(a, b); const [p, q] = last(); curve(Math.hypot(a - p, b - q) + Math.hypot(d - a, e - b) + Math.hypot(x - d, y - e), t => { const u = 1 - t; return [u ** 3 * p + 3 * u * u * t * a + 3 * u * t * t * d + t ** 3 * x, u ** 3 * q + 3 * u * u * t * b + 3 * u * t * t * e + t ** 3 * y]; }); },
      arc(x, y, r, a, b, back) { oval(x, y, r, r, 0, a, b, back); }, ellipse(x, y, rx, ry, rot, a, b, back) { oval(x, y, rx, ry, rot, a, b, back); },
      rect(x, y, w, h) { start(x, y); to(x + w, y); to(x + w, y + h); to(x, y + h); to(x, y); cur.closed = true; cur = null; },
      closePath() { if (cur) { const [x, y] = cur[0]; to(x, y); cur.closed = true; cur = null; } },
      clip(...a) { trace(subs); c.clip(...a); },
      fill(...a) {
        const s = ++n, col = c.fillStyle, dims = subs.map(size), one = subs.length === 1, big = one ? Math.min(...dims[0]) : 0, whole = one && dims[0][0] > 640 && dims[0][1] > 700;
        if (whole) { trace(subs); c.fill(...a); return; } // 天空、整面色調不用毛邊
        const amp = i => Math.min(2.6, 0.5 + Math.min(...dims[i]) * 0.035), q = subs.map((p, i) => { const o = shift(p, amp(i), s + i * 31); o.closed = true; return o; });
        if (kind === 'B' && big > 46) { c.save(); c.globalAlpha *= 0.55; c.translate(-3.5, -2.5); trace(q); c.fillStyle = '#f7efdc'; c.fill(...a); c.restore(); }
        trace(q); c.fillStyle = col; c.fill(...a);
        if (kind === 'B' && big > 24) { // 描線：斷斷續續，用同色的深一階，不用黑線
          const dk = darker(col, 0.74), e = q[0]; let i = Math.floor(hash(s) * 6);
          while (i < e.length - 5) { const k = 12 + Math.floor(hash(s * 7 + i) * 34); stroke(e.slice(i, i + k), 3, dk, s + i, 0.25); i += k + 3 + Math.floor(hash(s * 11 + i) * 12); }
          c.fillStyle = col;
        }
      },
      stroke() { const s = ++n, col = c.strokeStyle, w = c.lineWidth, keep = c.fillStyle; subs.forEach((p, i) => { const o = shift(p, Math.min(1.4, w * 0.2), s + i * 17); o.closed = p.closed; stroke(o, w, col, s + i); }); c.fillStyle = keep; },
    };
    return new Proxy(c, { get: (t, k) => over[k] || (typeof t[k] === 'function' ? t[k].bind(t) : t[k]), set: (t, k, v) => { t[k] = v; return true; } });
  }
  // 紙的顆粒：很小、很淡，不能像釘子
  function grain(c) {
    c.save();
    for (let i = 0; i < 9000; i++) { const r = hash(i * 3 + 5); c.fillStyle = r < 0.6 ? 'rgba(252,246,228,.42)' : 'rgba(70,48,34,.13)'; c.fillRect(-50 + hash(i * 3 + 6) * 670, hash(i * 3 + 7) * 770, 0.8 + r, 0.8 + r); }
    c.restore();
  }
  return { draw(v, scenes, c, stage) { if (v === 'A' || v === 'B') { scenes.draw(pen(c, v), stage); grain(c); } else scenes.draw(c, stage); } };
})();
