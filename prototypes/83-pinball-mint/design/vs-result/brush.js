// 由 film.js 原樣取出的筆刷和「你的背影」，比較頁用
window.VS_BRUSH = (() => {
  const P = '#eae3d0', U = '#3d55c2', N = '#2b3d92', K = '#29211f', R = '#ff7d6a', D = '#a5332a', Y = '#f6c453', M = '#cfc19c';
  const W = 390, H = 844, Q = 1.6; // Q＝圖層的解析度
  let c, seed = 1;
  const hash = n => { let t = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); t = Math.imul(t ^ t >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
  const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hash(i + seed * 977) * (1 - u) + hash(i + 1 + seed * 977) * u) * 2 - 1; };
  const grp = n => { seed = n * 1000; }; // 每一組固定起點，亮燈前後線條才不會跳
  function spl(p, closed) {
    const n = p.length, out = [], at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2), k = Math.max(1, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) / 3));
      for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(q => 0.5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t2 + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t3))); }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  const trace = q => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  let rough = 0.5; // 色塊邊緣有多毛
  const fillPts = (q, col) => { seed++; trace(q.map((a, i) => [a[0] + noise(i * 0.6) * rough, a[1] + noise(i * 0.6 + 500) * rough])); c.closePath(); c.fillStyle = col; c.fill(); };
  const blob = (p, col) => fillPts(spl(p, true), col);
  const poly = (p, col) => { const q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let j = 0; j < k; j++) q.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); }); fillPts(q, col); };
  const box = (x, y, w, h, col) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col);
  const ring = (x, y, rx, ry = rx, n = rx > 30 ? 24 : 12) => Array.from({ length: n }, (_, i) => [x + Math.cos(i * 2 * Math.PI / n) * rx, y + Math.sin(i * 2 * Math.PI / n) * ry]);
  const disc = (x, y, rx, col, ry) => blob(ring(x, y, rx, ry), col);
  function brush(p, w, col, ends = [0.6, 0.35], wob = 0.2) {
    seed++;
    const q = spl(p), n = q.length - 1, A = [], B = [];
    for (let i = 0; i <= n; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n || 1);
      const h = w / 2 * Math.min(1, ends[0] + t * 4 * (1 - ends[0]), ends[1] + (1 - t) * 3 * (1 - ends[1])) * (1 + noise(i * 0.35) * wob * 1.6), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, s = noise(i * 0.3 + 70) * wob * 1.2;
      A.push([q[i][0] + nx * (h + s), q[i][1] + ny * (h + s)]); B.unshift([q[i][0] - nx * (h - s), q[i][1] - ny * (h - s)]);
    }
    trace(A.concat(B)); c.closePath(); c.fillStyle = col; c.fill();
  }
  const loop = (x, y, rx, ry, w, col) => { const r = ring(x, y, rx, ry); brush(r.concat([r[0], r[1]]), w, col, [0.7, 0.3]); };
  const edge = (x, y, w, h, t, col) => { brush([[x - 1, y], [x + w / 2, y], [x + w + 1, y]], t, col, [0.8, 0.6]); brush([[x + w, y], [x + w, y + h / 2], [x + w, y + h]], t, col, [0.8, 0.6]); brush([[x + w, y + h], [x + w / 2, y + h], [x, y + h]], t, col, [0.8, 0.6]); brush([[x, y + h], [x, y + h / 2], [x, y]], t, col, [0.8, 0.6]); };
  const clip = (x, y, w, h, fn) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); };
  const put = (x, y, rot, s, fn) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, Math.abs(s)); fn(); c.restore(); };
  const glint = (x, y, r, col, rot = 0.2) => put(x, y, rot, 1, () => { trace([[0, -r], [r * 0.09, -r * 0.09], [r * 0.62, 0], [r * 0.09, r * 0.09], [0, r], [-r * 0.09, r * 0.09], [-r * 0.62, 0], [-r * 0.09, -r * 0.09]]); c.closePath(); c.fillStyle = col; c.fill(); });
  const ink = (s, x, y, px, col) => { c.font = `900 ${px}px 'Shippori Mincho B1', 'Noto Serif TC', serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };

  const back = () => {
              const b = [[-42, -76], [-46, -150], [-34, -184], [0, -194], [34, -184], [48, -150], [44, -76]]; blob(b.map(([x, y]) => [x * 1.1, y - 3]), P); blob(b, U); brush([[0, -178], [1, -78]], 3, K);
              blob([[-33, -88], [-37, -132], [-26, -160], [0, -167], [26, -160], [37, -132], [33, -88], [0, -80]], K); blob([[-26, -92], [-30, -131], [-20, -153], [0, -159], [20, -153], [30, -131], [26, -92], [0, -87]], Y); brush([[-28, -124], [0, -118], [28, -124]], 5, D); box(-6, -128, 12, 15, K); [-1, 1].forEach(q => brush([[q * 22, -176], [q * 25, -158]], 5, D)); // 背包
              disc(-27, -218, 7, R); disc(27, -218, 7, R); blob([[-31, -216], [-33, -240], [-14, -262], [14, -262], [32, -240], [31, -212], [16, -194], [-16, -194]], P); blob([[-28, -216], [-29, -238], [-12, -258], [12, -258], [29, -238], [28, -213], [14, -197], [-14, -197]], K); blob([[-34, -196], [0, -206], [34, -196], [30, -178], [0, -172], [-30, -178]], K); blob([[-30, -195], [0, -203], [30, -195], [26, -181], [0, -176], [-26, -181]], R); 
  };
  return { P, U, N, K, R, D, Y, M, use: x => { c = x; }, grp, hash, blob, poly, box, disc, brush, edge, put, ink, back };
})();
