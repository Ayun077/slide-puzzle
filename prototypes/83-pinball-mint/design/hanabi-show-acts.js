// 花火演出第二版（2027-01-01 使用者：「質感還不夠，風格也不統一」）：不再用圓點描線框，改成跟遊戲花火頁同一套版畫
// 每場 draw(a) 畫出 a.t 那一刻的樣子（a.c 畫布），cues 是第幾秒要炸什麼。座標 x 0～390、a.Y(0 天頂～1 河面)、a.z 大小倍率
window.HANABI_SHOW = (() => {
  'use strict';
  const K = '#29211f', P = '#eae3d0', U = '#3d55c2', S = '#ff7d6a', Y = '#f6c453', V = '#b8392d', N = '#4f8a68', L = '#a8d08a', B = '#8fb4e6', PI2 = Math.PI * 2;
  const clamp = u => Math.max(0, Math.min(1, u)), ease = u => { u = clamp(u); return u * u * (3 - 2 * u); }, pop = u => { u = clamp(u); return u < 0.6 ? u / 0.6 * 1.14 : 1.14 - (u - 0.6) / 0.4 * 0.14; }, h = n => { const t = Math.sin(n * 12.9898) * 43758.5453; return t - Math.floor(t); };
  const bank = new Map(), path = d => { let p = bank.get(d); if (!p) bank.set(d, p = new Path2D(d)); return p; };
  // 一塊：先墨邊、再平塗。c 已經移到圖案自己的座標，k＝那個座標的縮放，墨線粗細才會一致
  const ink = (c, d, col, w = 3, k = 1) => { const p = typeof d === 'string' ? path(d) : d; c.lineJoin = c.lineCap = 'round'; if (w) { c.strokeStyle = K; c.lineWidth = w * 2 / k; c.stroke(p); } if (col) { c.fillStyle = col; c.fill(p); } };
  const line = (c, d, col, w, k = 1) => { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w / k; c.stroke(path(d)); };
  const at = (c, x, y, s, r, f, flip = 1) => { c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(s, s * flip); f(s); c.restore(); };
  const dot = (c, x, y, r, col) => { if (r <= 0) return; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, PI2); c.fill(); };
  const ring = (c, x, y, r, col, w = 3) => { dot(c, x, y, r + w, K); dot(c, x, y, r, col); };
  const cut = (c, x1, y1, x2, y2, w1, w2, col) => { const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a) / 2, k = Math.cos(a) / 2; c.fillStyle = col; c.beginPath(); c.moveTo(x1 - s * w1, y1 + k * w1); c.lineTo(x2 - s * w2, y2 + k * w2); c.lineTo(x2 + s * w2, y2 - k * w2); c.lineTo(x1 + s * w1, y1 - k * w1); c.fill(); };
  const poly = p => { const q = new Path2D(); p.forEach((v, i) => (i ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1]))); q.closePath(); return q; };
  // 背後那朵菊：一根根刀刻的火花，兩圈交錯、長短不一，頭上一顆火星
  function bloom(a, x, y, r0, r1, u, cols, n = 34) {
    const c = a.c, tk = Math.floor(a.t * 9); u = ease(u); if (u <= 0) return;
    for (let i = 0; i < n; i++) { const g = i / n * PI2 + 0.05, odd = i % 2, far = r0 + (r1 - r0) * u * (odd ? 0.74 : 0.94 + h(i) * 0.1), near = r0 + (far - r0) * (0.2 + h(i + 9) * 0.16), col = cols[i % cols.length], q = Math.cos(g), s = Math.sin(g); cut(c, x + q * near, y + s * near, x + q * far, y + s * far, 1, odd ? 5.5 : 7.5, col); if ((i * 5 + tk) % 7) dot(c, x + q * (far + 9), y + s * (far + 9), odd ? 2.8 : 3.8, odd ? P : col); }
  }
  const CLOUD = 'M-62,16C-84,14 -80,-12 -60,-12C-58,-34 -30,-38 -20,-22C-8,-42 24,-38 26,-16C46,-26 68,-8 56,8C60,16 50,18 42,18Z';
  const cloud = (c, x, y, s, flip = 1) => { c.save(); c.translate(x, y); c.scale(s * flip, s); ink(c, CLOUD, P, 3, s); line(c, 'M-58,4C-52,-6 -40,-4 -40,4M-16,-6C-10,-20 8,-18 8,-4M30,4C34,-6 46,-4 46,3', B, 4, s); c.restore(); };

  // ---- 昇龍 ----
  const dragon = { n: '昇龍', len: 6.4, still: 3.9, box: [195, 250, 500],
    way: a => q => [195 + (122 - q * 40) * Math.sin(q * 7.6 + 0.2) * Math.min(1, a.z), a.Y(1.16 - q * 0.98)],
    draw(a) {
      const { c, t, z } = a, way = this.way(a), head = ease(t / 5) * 0.62 + t / 5 * 0.38, len = 0.7, M = 72, W0 = 29 * z, gone = t > 5; if (gone) return;
      { const [x, y] = way(1.05), f = Math.sin(t * 13); bloom(a, x, y, 12, 48 + f * 3, t / 0.6, [Y, S], 18); ring(c, x, y, 15, Y); dot(c, x - 4, y - 5, 4.5, P); } // 火球
      [[58, 0.34, 0.95, 1], [338, 0.52, 0.8, -1], [92, 0.74, 0.7, 1]].forEach(([x, y, s, f], i) => cloud(c, x + Math.sin(t * 0.8 + i) * 7, a.Y(y), s * pop((t - 0.5 - i * 0.7) / 0.5) + 0.001, f));
      const pt = []; for (let i = 0; i <= M; i++) { const u = i / M, q = head - u * len, [x, y] = way(q), [X, Z] = way(q + 0.004), g = Math.atan2(Z - y, X - x), w = W0 * (u < 0.1 ? 0.72 + u * 2.8 : Math.pow(1 - (u - 0.1) / 0.9, 0.75)); pt.push({ x, y, g, nx: -Math.sin(g), ny: Math.cos(g), w, u }); }
      const side = (k, e = 0) => pt.map(p => [p.x + p.nx * (p.w * k + e), p.y + p.ny * (p.w * k + e)]), limb = (p, sgn) => at(c, p.x + p.nx * p.w * sgn * 0.6, p.y + p.ny * p.w * sgn * 0.6, z * 0.95, p.g + (sgn > 0 ? 0.5 : -0.5) + Math.sin(t * 5 + p.u * 20) * 0.16, s => { ink(c, 'M-12,-8C4,4 14,16 14,32L30,40L26,52L4,50C-4,38 -16,26 -24,10Z', N, 2.8, s); ink(c, 'M26,38L48,34L32,46ZM26,44L46,54L22,54ZM14,50L22,68L4,52Z', P, 2.2, s); }, sgn);
      [15, 43].forEach(i => limb(pt[i], -1));
      { const f = []; for (let i = 6; i < M - 3; i += 3) { const p = pt[i], q = pt[i + 3], e = 11 * z * (0.4 + p.w / W0 * 0.7); f.push(poly([[p.x - p.nx * p.w * 0.8, p.y - p.ny * p.w * 0.8], [q.x - q.nx * (q.w + e), q.y - q.ny * (q.w + e)], [q.x - q.nx * q.w * 0.8, q.y - q.ny * q.w * 0.8]])); } f.forEach(p => ink(c, p, S, 2.6)); } // 背鰭
      { const e = pt[M], a0 = e.g + Math.PI; for (let j = -2; j <= 2; j++) { const r = 34 * z * (1 - Math.abs(j) * 0.14), g = a0 + j * 0.34 + Math.sin(t * 6) * 0.12; ink(c, poly([[e.x - Math.sin(g) * 6, e.y + Math.cos(g) * 6], [e.x + Math.cos(g) * r, e.y + Math.sin(g) * r], [e.x + Math.sin(g) * 6, e.y - Math.cos(g) * 6]]), j % 2 ? Y : S, 2.4); } }
      ink(c, poly(side(-1).concat(side(1).reverse())), N, 3.4); ink(c, poly(side(0.36).concat(side(0.98).reverse())), Y, 0); 
      for (let i = 4; i < M; i += 1) { const p = pt[i]; if (p.w < 4) continue; const q = (k, d = 0) => [p.x + p.nx * p.w * k + Math.cos(p.g) * d, p.y + p.ny * p.w * k + Math.sin(p.g) * d];
        if (i % 2) { const [x, y] = q(0.4), [X, Z] = q(0.96, -4); cut(c, x, y, X, Z, 2.6, 1.6, K); }
        if (i % 3 === 0) [[-0.62, 0], [-0.14, 6 * z]].forEach(([k, d]) => { const [x, y] = q(k, d); c.strokeStyle = K; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y, p.w * 0.27, p.g - 1.5, p.g + 1.5); c.stroke(); }); else if (i % 3 === 1) { const [x, y] = q(-0.4, 0); cut(c, x, y, x + Math.cos(p.g) * 7 * z, y + Math.sin(p.g) * 7 * z, 1, 3.4, L); } }
      line(c, side(0.36).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(''), K, 2.4); bank.clear();
      [17, 45].forEach(i => limb(pt[i], 1));
      const p = pt[0], g = p.g, wav = Math.sin(t * 7) * 7;
      at(c, p.x, p.y, 0.86 * z, g, s => {
        for (let j = 0; j < 7; j++) { const y = -40 + j * 13, x = -96 - (3 - Math.abs(3 - j)) * 13 + Math.sin(t * 9 + j) * 6; ink(c, poly([[-30, y - 9], [x, y - 6 + (j - 3) * 5], [-30, y + 9]]), j % 2 ? Y : S, 2.6, s); } // 鬃毛
        ink(c, 'M-26,-40C-40,-68 -70,-84 -108,-86C-84,-72 -62,-56 -50,-28Z', Y, 3, s); ink(c, 'M-34,20C-14,36 12,42 38,40C58,40 70,32 70,24L20,16L-10,8Z', N, 3, s); ink(c, 'M-4,4L76,2L68,27L16,24Z', V, 0, s);
        ink(c, 'M72,0L66,17L59,2ZM48,4L43,16L37,5ZM60,28L55,15L49,28ZM38,28L34,18L29,27Z', P, 1.6, s);
        ink(c, 'M-62,-18C-52,-48 -22,-54 4,-46C16,-42 22,-36 34,-36C54,-38 78,-36 87,-20C92,-9 86,1 75,3L12,9C0,22 -20,35 -44,31C-64,25 -68,2 -62,-18Z', N, 3.2, s); ink(c, 'M-8,-46C-16,-78 -42,-100 -76,-108C-58,-90 -42,-68 -32,-40Z', Y, 3, s);
        line(c, 'M-44,-8C-40,4 -40,14 -46,22M-30,-2C-26,8 -28,18 -34,26', K, 2.6, s); cut(c, 30, -24, 62, -26, 1.2, 4.4, L); cut(c, -46, -30, -22, -42, 1.2, 5, L);
        ink(c, 'M-6,-22C0,-36 22,-36 30,-22C20,-12 4,-12 -6,-22Z', P, 2.4, s); dot(c, 15, -22, 6.4, K); dot(c, 17, -24, 2, P); ink(c, 'M-14,-30C-4,-50 22,-50 36,-32L30,-26C20,-38 4,-38 -8,-24Z', S, 2.4, s); dot(c, 76, -20, 4.6, K);
        ink(c, 'M20,38C16,52 6,62 -8,66C-2,54 -2,46 2,38Z', S, 2.4, s);
        [[K, 8], [Y, 3.4]].forEach(([q, w]) => line(c, `M80,-6C104,-10 ${116 + wav},14 ${98 - wav},40C${88 - wav},54 ${98 + wav},66 ${112 + wav},66`, q, w, s)); bank.clear();
      }, Math.cos(g) < 0 ? -1 : 1);
    },
    cues: [[0.05, a => a.splash(a.x(0.14), 24)], [5, a => { const [x, y] = dragon.way(a)(1.05); a.big(x, y, 1); }]] };

  // ---- 銀河鐵道 ----
  const train = { n: '銀河鐵道', len: 7.2, still: 3.1, box: [195, 330, 390], v: 122,
    way: a => x => a.Y(0.72) - x * 0.52 + 20 * Math.sin(x / 62),
    puffs: Array.from({ length: 10 }, (_, i) => 0.7 + i * 0.42),
    draw(a) {
      const { c, t } = a, z = 0.92 * a.z, way = this.way(a), X = -70 + t * this.v, up = [], dn = [], dz = 48 * z;
      const tail = Math.max(-20, X - 520); for (let x = tail; x <= Math.min(410, X + 150); x += 8) { const f = clamp((X + 150 - x) / 60) * clamp((x - tail + 30) / 70); up.push([x, way(x) + dz - 3 * f]); dn.push([x, way(x) + dz + (22 + 7 * Math.sin(x / 19)) * f]); }
      if (up.length > 2) { ink(c, poly(up.concat(dn.reverse())), B, 3); for (let i = 0; i < 46; i++) { const x = i * 9 + 4, y = way(x) + dz + 6 + h(i) * 11; if (x < tail + 30 || x > X + 90) continue; if (i % 4) dot(c, x, y, 1.6 + h(i + 5) * 1.6, i % 3 ? P : Y); else { cut(c, x - 6, y, x + 6, y, 0.6, 3.4, P); cut(c, x, y - 6, x, y + 6, 0.6, 3.4, P); } } }
      this.puffs.forEach((t0, i) => { const q = t - t0; if (q < 0 || q > 0.85) return; const x = -70 + t0 * this.v + 60 * z - q * 8, y = way(-70 + t0 * this.v) - 74 * z - q * 34, r = (9 + 17 * ease(q / 0.7)) * z, w = [[-0.9, 0.25, 0.8], [0.8, 0.3, 0.75], [0, -0.3, 1]]; w.forEach(([u, v, k]) => dot(c, x + u * r, y + v * r, r * k + 3, K)); w.forEach(([u, v, k]) => dot(c, x + u * r, y + v * r, r * k, P)); c.strokeStyle = B; c.lineWidth = 3; c.beginPath(); c.arc(x, y - r * 0.3, r * 0.5, 2.6, 5.4); c.stroke(); });
    },
    front(a) { // 畫在花火前面，才不會被自己的煙花蓋掉
      const { c, t } = a, z = 0.92 * a.z, way = this.way(a), X = -70 + t * this.v;
      const unit = (dx, f) => { const x = X - dx * z; if (x < -130 || x > 520) return; at(c, x, way(x), z, Math.atan2(way(x + 8) - way(x - 8), 16), f); };
      const wheel = (s, x, r) => { ring(c, x, 48 - r, r, P, 3 / s * 0.9); for (let i = 0; i < 4; i++) { const g = t * 7 + i * Math.PI / 4; cut(c, x - Math.cos(g) * r * 0.85, 48 - r - Math.sin(g) * r * 0.85, x + Math.cos(g) * r * 0.85, 48 - r + Math.sin(g) * r * 0.85, 2.6, 2.6, K); } dot(c, x, 48 - r, r * 0.3, V); };
      [2, 1].forEach(j => unit(28 + j * 152, s => { ink(c, 'M60,16L100,16L100,24L60,24Z', K, 0); ink(c, 'M-66,-40L66,-40L66,28L-66,28Z', j > 1 ? N : U, 3.2, s); ink(c, 'M-74,-40C-66,-56 66,-56 74,-40Z', V, 3.2, s); ink(c, 'M-66,8L66,8L66,14L-66,14Z', Y, 0); for (let i = 0; i < 4; i++) { ink(c, `M${-57 + i * 30},-31h22v29h-22Z`, Y, 2.4, s); if ((i + j) % 3) { dot(c, -46 + i * 30, -14, 6, K); ink(c, `M${-55 + i * 30},-2c2,-9 16,-9 18,0Z`, K, 0); } cut(c, -54 + i * 30, -8, -48 + i * 30, -28, 1, 2.6, P); } wheel(s, -42, 13); wheel(s, 42, 13); }));
      unit(0, s => { ink(c, 'M70,26L118,48L62,48Z', Y, 3, s); [78, 88, 98].forEach(x => cut(c, x, 30 + (x - 70) * 0.4, x - 3, 47, 2.4, 2.4, K));
        ink(c, 'M44,-36L40,-66L34,-78L74,-78L68,-66L64,-36Z', K, 1); ink(c, 'M34,-80h40v8h-40Z', Y, 2.6, s); ink(c, 'M-10,-36C-10,-58 20,-58 20,-36Z', Y, 3, s);
        ink(c, 'M-60,-38L84,-38C98,-34 98,18 84,24L-60,24Z', V, 3.4, s); ink(c, 'M-22,-38h9v62h-9ZM30,-38h9v62h-9Z', Y, 2, s); cut(c, -8, -26, 26, -28, 1.4, 5.5, S); cut(c, 44, -28, 76, -28, 5, 1.4, S);
        ink(c, 'M-92,-70L-30,-70L-30,28L-92,28Z', V, 3.4, s); ink(c, 'M-104,-70C-94,-86 -28,-86 -18,-70Z', K, 1.5, s); ink(c, 'M-80,-56h36v36h-36Z', Y, 2.8, s); dot(c, -60, -34, 9, K); ink(c, 'M-70,-44h20v-7h-20ZM-74,-20c3,-12 25,-12 28,0Z', K, 0); ink(c, 'M96,-30a9,9 0 1 0 .1,0', Y, 2.8, s); dot(c, 96, -21, 4, P);
        wheel(s, -66, 20); wheel(s, -20, 20); wheel(s, 26, 20); wheel(s, 68, 13); const g = t * 7, q = [Math.cos(g) * 11, Math.sin(g) * 11]; cut(c, -66 + q[0], 28 + q[1], 26 + q[0], 28 + q[1], 10, 10, K); cut(c, -66 + q[0], 28 + q[1], 26 + q[0], 28 + q[1], 5, 5, Y); });
    } };
  train.cues = train.puffs.map((t0, i) => [t0 + 0.8, a => { const x = -70 + t0 * train.v + 50 * a.z; if (x > 0 && x < 395) a.pop(x, train.way(a)(-70 + t0 * train.v) - 98 * a.z, 38 + (i % 3) * 9, i); }]).concat([[5.9, a => [[80, 0.34], [200, 0.16], [318, 0.4]].forEach(([x, y], i) => a.pop(x, a.Y(y), 82, i))]]);

  // ---- 大招財貓 ----
  const HEAD = 'M-97,22C-106,-20 -102,-50 -93,-70L-92,-118C-72,-110 -54,-96 -42,-82C-16,-90 16,-90 42,-82C54,-96 72,-110 92,-118L93,-70C102,-50 106,-20 97,22C88,60 50,74 0,74C-50,74 -88,60 -97,22Z';
  const KOBAN = 'M-15,-24C-10,-31 10,-31 15,-24C19,-8 19,8 15,24C10,31 -10,31 -15,24C-19,8 -19,-8 -15,-24Z';
  const cat = { n: '大招財貓', len: 7, still: 2.6, box: [195, 330, 400],
    draw(a) {
      const { c, t, z } = a, s0 = 1.06 * z, up = pop(t / 0.9) - ease((t - 6.2) / 0.6) * 1.1, deck = a.deck(195), x = 168, y = deck + 90 - up * (90 + 196 * s0), blink = t % 2.3 > 2.16, wink = t > 4.6 && t < 5.5;
      c.save(); a.behind(); bloom(a, x + 14, y + 6, 118 * s0, 205 * z, (t - 1) / 0.6 - Math.max(0, t - 6), [S, Y, B, P, L], 44);
      if (t > 1.6) for (let i = 0; i < 17; i++) { const q = t - 1.6 - (i * 0.618 % 1) * 3.1; if (q < 0) continue; const X = 16 + (i * 97) % 362, Z = a.Y(-0.1) + q * (165 + (i % 4) * 34), w = Math.cos(q * 5 + i); if (Z > a.Y(1.02)) continue; c.save(); c.translate(X, Z); c.rotate(Math.sin(q * 2 + i) * 0.4); c.scale(0.62 * Math.max(0.16, Math.abs(w)), 0.62); ink(c, KOBAN, w > 0 ? Y : '#d99a3a', 2.6, 0.62); if (Math.abs(w) > 0.4) [-14, 0, 14].forEach(k => cut(c, -9, k, 9, k, 2.6, 2.6, K)); c.restore(); }
      const arm = (Math.sin(Math.max(0, t - 1) * 5.6) * 0.17 + 0.1) * clamp((t - 0.9) * 3) * clamp((6 - t) * 3);
      at(c, x, y, s0, 0, s => {
        ink(c, 'M-76,50C-112,92 -124,150 -124,260L124,260C124,150 112,92 76,50Z', P, 3.6, s); ink(c, 'M60,150C92,140 118,160 122,200L124,260L70,260C50,220 46,170 60,150Z', Y, 0); line(c, 'M-60,196C-66,216 -66,236 -62,250', K, 3, s);
        at(c, 112, 122, 1, arm, () => { ink(c, 'M-36,190L-34,40C-36,-30 -32,-84 -29,-124C-46,-142 -44,-186 0,-190C44,-186 46,-142 29,-124C33,-84 36,-30 36,40L40,190Z', P, 3.6, s); ink(c, 'M-28,-92C-10,-84 12,-84 29,-92L32,-66C12,-58 -10,-58 -30,-66Z', Y, 0); ink(c, 'M-14,-138C-14,-152 14,-152 14,-138C14,-128 -14,-128 -14,-138Z', S, 2.4, s); [-21, 0, 21].forEach((q, i) => ink(c, `M${q - 6},${i % 2 ? -168 : -160}a6,7 0 1 0 12,0a6,7 0 1 0 -12,0`, S, 2.2, s)); });
        ink(c, 'M-34,96C-60,100 -74,124 -66,146C-52,164 -22,158 -12,140L-10,108Z', P, 3.2, s);
        ink(c, HEAD, P, 3.8, s); c.save(); c.clip(path(HEAD)); ink(c, 'M-120,-130L-30,-130C-22,-92 -20,-52 -44,-38C-70,-26 -92,-38 -120,-30Z', Y, 2.6, s); ink(c, 'M34,-130L120,-130L120,-40C96,-48 74,-52 60,-68C44,-84 38,-104 34,-130Z', K, 0); cut(c, -8, -86, -5, -66, 5, 1, K); cut(c, 6, -87, 6, -62, 5, 1, K); cut(c, 20, -86, 16, -66, 5, 1, K); c.restore();
        ink(c, 'M-82,-72L-82,-100C-70,-94 -62,-88 -55,-80ZM82,-72L82,-100C70,-94 62,-88 55,-80Z', S, 2.6, s);
        [-1, 1].forEach(q => { const X = q * 43, shut = blink || (q > 0 && wink); if (shut) { line(c, `M${X - 20},-6C${X - 10},-24 ${X + 10},-24 ${X + 20},-6`, K, 6, s); return; } ink(c, `M${X - 23},-12C${X - 16},-38 ${X + 16},-38 ${X + 23},-12C${X + 16},10 ${X - 16},10 ${X - 23},-12Z`, Y, 3, s); ink(c, `M${X},-31C${X + 9},-20 ${X + 9},-4 ${X},5C${X - 9},-4 ${X - 9},-20 ${X},-31Z`, K, 0); dot(c, X - 7, -20, 4.4, P); });
        [-1, 1].forEach(q => { dot(c, q * 70, 26, 13, S); [[8, 2], [22, 14], [36, 27]].forEach(([u, v]) => cut(c, q * 74, u + 4, q * 122, v - 6, 3.6, 1.2, K)); });
        ink(c, 'M-10,12C-6,8 6,8 10,12C8,20 2,24 0,24C-2,24 -8,20 -10,12Z', V, 2.4, s); ink(c, 'M-16,34C-10,58 10,58 16,34C8,40 -8,40 -16,34Z', V, 0, s); line(c, 'M0,24L0,32C-4,42 -22,42 -28,30M0,32C4,42 22,42 28,30', K, 4, s);
        ink(c, 'M-76,56C-40,84 40,84 76,56L84,72C44,104 -44,104 -84,72Z', V, 3.2, s); for (let i = -3; i <= 3; i++) dot(c, i * 21, 86 - Math.abs(i) * Math.abs(i) * 1.6, 3.4, Y); ring(c, 0, 100, 17, Y, 3 / s); cut(c, -14, 98, 14, 98, 2.6, 2.6, K); dot(c, 0, 106, 4, K); cut(c, 0, 106, 0, 116, 3, 3, K); cut(c, -9, 90, -3, 88, 1, 3.4, P);
        at(c, -50, 160, 1.42, -0.12, k => { ink(c, KOBAN, Y, 3.2, s * k); for (let i = -4; i <= 4; i++) if (Math.abs(i) > 2) cut(c, -10, i * 6, 10, i * 6, 2, 2, '#c98a3e'); c.fillStyle = K; c.font = '900 15px "Shippori Mincho B1","Noto Serif TC",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('千', 0, -8); c.fillText('兩', 0, 8); }); ink(c, 'M-88,158C-76,144 -54,146 -48,160C-54,176 -80,178 -88,158Z', P, 3, s);
      }); c.restore();
    },
    cues: [[1, a => a.pop(60, a.Y(0.16), 62, 0)], [2.2, a => a.pop(330, a.Y(0.12), 66, 1)], [3.5, a => a.pop(200, a.Y(0.07), 56, 2)], [4.7, a => a.pop(318, a.Y(0.24), 62, 3)], [6.7, a => a.big(195, a.Y(0.34), 0.9)]] };

  // ---- 跳河鯨魚 ----
  const WHALE = 'M-102,2C-100,-46 -50,-66 2,-57C50,-48 88,-24 116,-13C126,-36 144,-57 175,-63C172,-40 166,-23 153,-8C170,4 181,22 181,43C155,37 134,20 119,8C90,31 50,51 0,54C-54,57 -99,40 -102,2Z';
  const wave = (c, x, y, s, flip, u) => { if (u <= 0) return; c.save(); c.translate(x, y); c.scale(s * flip, s * u); c.beginPath(); c.rect(-200, -200, 400, 262); c.clip();
    ink(c, 'M-100,70C-84,0 -50,-66 14,-76C62,-82 96,-50 90,-12C76,-34 50,-38 38,-20C22,4 44,44 96,70Z', U, 3.4, s); line(c, 'M-76,64C-60,8 -32,-38 10,-50M-52,66C-40,22 -18,-14 10,-26M-28,68C-20,36 -8,14 10,2M-2,68C0,48 6,34 14,24', B, 5, s);
    const f = [[-58, -34, 11], [-40, -54, 13], [-18, -70, 14], [8, -80, 16], [36, -80, 16], [62, -68, 15], [80, -48, 14], [90, -26, 12], [80, -8, 8], [66, -26, 8], [44, -30, 9]]; f.forEach(([a, b, r]) => dot(c, a, b, r + 3 / s, K)); f.forEach(([a, b, r]) => dot(c, a, b, r, P)); [[104, -30, 5], [112, -8, 4], [96, 8, 5], [-70, -58, 4], [-30, -92, 5], [60, -98, 5], [102, -62, 4]].forEach(([a, b, r]) => ring(c, a, b, r, P, 2.2 / s)); c.restore(); };
  const whale = { n: '跳河鯨魚', len: 6.4, still: 2.3, box: [195, 330, 420], T: 4,
    at(a, u) { return [338 - 290 * u, a.Y(1.16) - Math.sin(Math.PI * clamp(u)) * a.span * 0.8]; },
    draw(a) {
      const { c, t } = a, s0 = 1.02 * a.z, u = (t - 0.35) / this.T, rise = (t0, d) => { const q = (t - t0) / d; return q <= 0 || q >= 1 ? 0 : Math.sin(Math.PI * Math.pow(q, 0.6)); };
      wave(c, 232, a.Y(1) + 24, 0.6, 1, rise(0.35, 1.6));
      if (u > 0 && u < 1) { const [x, y] = this.at(a, u), [X, Z] = this.at(a, u + 0.01), g = Math.atan2(Z - y, X - x) + Math.PI, fl = Math.sin(t * 5);
        c.save(); c.beginPath(); c.rect(-20, -400, 430, a.Y(1) + 424); c.clip();
        for (let i = 0; i < 9; i++) { const q = u - 0.05 - i * 0.022; if (q < 0) break; const [m, n] = this.at(a, q), e = (i % 2 ? 1 : -1) * (12 + i * 5); dot(c, m + 40 + e * 0.4, n + e + 10, (i % 3 ? 4 : 6) + 2.4, K); dot(c, m + 40 + e * 0.4, n + e + 10, i % 3 ? 4 : 6, i % 2 ? P : B); }
        at(c, x, y, s0, g, s => { ink(c, 'M6,24C24,52 28,84 14,108C-14,96 -30,66 -30,30Z', U, 3.2, s); ink(c, WHALE, '#5c7bd9', 3.8, s); c.save(); c.clip(path(WHALE)); ink(c, 'M-110,-4C-84,14 -46,22 -16,8C24,14 66,14 108,10L60,70L-110,70Z', P, 3, s); line(c, 'M-92,24C-60,34 -30,34 -6,24M-86,34C-54,45 -14,44 20,30M-70,45C-36,54 6,52 46,34', K, 2.8, s); for (let i = 0; i < 5; i++) cut(c, -46 + i * 26, -42 + i * 5, -26 + i * 26, -40 + i * 7, 1.2, 6, B); [[-70, -24, 4], [-60, -34, 3], [70, -20, 3.4], [82, -14, 2.6]].forEach(([m, n, r]) => dot(c, m, n, r, P)); c.restore();
          line(c, 'M124,-4C136,-12 146,-24 152,-38M128,4C142,10 152,18 160,28', K, 2.6, s); ring(c, -56, -6, 7.5, P, 2.6 / s); dot(c, -57, -6, 3.6, K); line(c, 'M-68,-20C-62,-26 -52,-26 -46,-20', K, 3, s); dot(c, -36, 8, 0, S); line(c, 'M-101,6C-84,20 -66,22 -48,16', K, 3.4, s);
          at(c, -8, 26, 1, fl * 0.16, () => { ink(c, 'M-18,-4C-12,34 12,66 48,76C52,44 38,12 16,-6Z', U, 3.2, s); line(c, 'M-2,8C4,30 16,48 32,58M8,4C16,20 24,34 36,44', B, 3.6, s); }); });
        if (t > 1.2 && t < 3.3) { const bx = x + (Math.cos(g) * -30 + Math.sin(g) * 66) * s0, by = y + (Math.sin(g) * -30 - Math.cos(g) * 66) * s0, k = ease((t - 1.2) * 3) * clamp((3.3 - t) * 3); for (let i = -3; i <= 3; i++) { const m = i * 17 * k, n = (80 - Math.abs(i) * 13) * k * (0.94 + 0.06 * Math.sin(t * 22 + i)), pth = `M${bx.toFixed(1)},${by.toFixed(1)}q${(m * 0.2).toFixed(1)},${(-n * 1.05).toFixed(1)} ${m.toFixed(1)},${(-n + Math.abs(i) * 14 * k).toFixed(1)}`; line(c, pth, K, 11); line(c, pth, i % 2 ? B : P, 5.4); dot(c, bx + m, by - n + Math.abs(i) * 14 * k, 7.6, K); dot(c, bx + m, by - n + Math.abs(i) * 14 * k, 5, i % 2 ? B : P); } bank.clear(); }
        c.restore(); }
      wave(c, 336, a.Y(1) + 30, 0.82, 1, rise(0.25, 1.7)); wave(c, 62, a.Y(1) + 26, 0.95, 1, rise(4, 1.9)); wave(c, 196, a.Y(1) + 30, 0.6, 1, rise(4.25, 1.7));
    },
    cues: [[0.4, a => a.splash(312, 14)], [4.1, a => a.splash(76, 22)], [4.7, a => [[80, 0.4], [200, 0.2], [312, 0.38]].forEach(([x, y], i) => a.pop(x, a.Y(y), 84, i + 1))]] };

  // ---- 天空彈珠台 ----
  const PIN = []; for (let j = 0; j < 5; j++) for (let i = 0; i < (j % 2 ? 4 : 5); i++) PIN.push([(j % 2 ? 90 : 55) + i * 70, 0.19 + j * 0.135]);
  const HOP = [1, 6, 11, 15, 20].map(i => PIN[i]).concat([[195, 0.95]]), T0 = 1.1, DT = 0.56, END = T0 + DT * HOP.length;
  const sky = { n: '天空彈珠台', len: 7.6, still: 2.95, box: [195, 270, 530],
    draw(a) {
      const { c, t, z } = a, drop = t > END + 2.1 ? Math.pow(t - END - 2.1, 2) * 900 : 0, k = Math.floor((t - T0) / DT), f = (t - T0) / DT - k; c.save(); c.translate(0, drop);
      { const on = pop(t / 0.6), y0 = a.Y(0.1), yb = a.Y(1), g = new Path2D(); g.moveTo(14, yb); g.lineTo(14, y0 + 60); g.bezierCurveTo(14, y0 - 56, 376, y0 - 56, 376, y0 + 60); g.lineTo(376, yb); c.save(); c.translate(0, (1 - on) * -80); c.globalAlpha = 1; c.lineCap = 'butt'; [[K, 24], [V, 17]].forEach(([q, w]) => { c.strokeStyle = q; c.lineWidth = w; c.stroke(g); });
        for (let i = 0; i < 9; i++) [14, 376].forEach(x => { const y = yb - 22 - i * (yb - y0 - 60) / 9; dot(c, x, y, 5.6, K); dot(c, x, y, 3.6, (i + Math.floor(t * 6)) % 3 ? Y : P); }); for (let i = 1; i < 12; i++) { const u = i / 12, v = 1 - u, x = v * v * v * 14 + 3 * v * v * u * 14 + 3 * v * u * u * 376 + u * u * u * 376, y = (v * v * v + u * u * u) * (y0 + 60) + 3 * v * u * (y0 - 56); dot(c, x, y, 5.6, K); dot(c, x, y, 3.6, (i + Math.floor(t * 6)) % 3 ? Y : P); } c.restore(); }
      PIN.forEach(([x, y], i) => { const s = pop((t - 0.25 - i * 0.025) / 0.3); if (s <= 0) return; y = a.Y(y); const m = HOP.indexOf(PIN[i]), q = m < 0 ? -1 : t - T0 - DT * (m + 1); if (q >= 0) bloom(a, x, y, 13, 36, q / 0.18, [S, Y], 14); const r = 9.5 * s * (q >= 0 && q < 0.2 ? 1.35 : 1); ring(c, x, y, r, q >= 0 ? S : Y); dot(c, x - r * 0.3, y - r * 0.35, r * 0.3, P); });
      { const s = pop((t - 0.6) / 0.4), y = a.Y(1); if (s > 0) { ink(c, `M124,${y}L266,${y}L266,${y - 38 * s}L124,${y - 38 * s}Z`, V, 3.4); for (let i = 1; i < 5; i++) { const x = 14 + i * 72.4, w = i === 2 || i === 3 ? S : P; ink(c, `M${x - 5},${y}L${x - 5},${y - 62 * s}L${x + 5},${y - 62 * s}L${x + 5},${y}Z`, w, 3); ring(c, x, y - 64 * s, 7, Y); } c.fillStyle = Y; c.font = '900 25px "Shippori Mincho B1","Noto Serif TC",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('×6', 195, y - 18 * s); bank.clear(); } }
      if (t > T0 && k < HOP.length) { const A = k ? HOP[k - 1] : [300, -0.02], Z = HOP[k], p = u => [A[0] + (Z[0] - A[0]) * u, a.Y(A[1] + (Z[1] - A[1]) * u) - (k ? 22 : 12) - (k ? 58 : 0) * z * 4 * u * (1 - u)], q = []; for (let i = 0; i < 10; i++) { const u = f - i * 0.045; if (u < 0) break; q.push(p(u)); }
        [[K, 32, 6], [S, 24, 3], [Y, 14, 2]].forEach(([col, w0, w1]) => { for (let i = q.length - 1; i > 0; i--) { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = w1 + (w0 - w1) * (1 - i / 10); c.beginPath(); c.moveTo(...q[i]); c.lineTo(...q[i - 1]); c.stroke(); } }); const [x, y] = q[0] || p(f); ring(c, x, y, 13, P, 3.4); dot(c, x + 3, y + 3, 8, B); dot(c, x - 4, y - 5, 4, P); }
      c.restore();
    },
    front(a) {
      const { c, t, z } = a, q = t - END - 0.1; if (q > 0 && t < END + 2.35) { const s = pop(q / 0.35) * z, x = 195, y = a.Y(0.42), star = (r0, r1, n, o) => poly(Array.from({ length: n * 2 }, (_, i) => { const g = i / n * Math.PI + o, r = i % 2 ? r0 : r1 * (0.94 + h(i) * 0.12); return [Math.cos(g) * r, Math.sin(g) * r * 0.74]; })); bloom(a, x, y, 60, 215 * z, q / 0.4, [Y, P, S, B], 44);
        at(c, x, y, s, Math.sin(t * 7) * 0.025, () => { ink(c, star(136, 172, 20, 0), Y, 4); ink(c, star(116, 144, 20, 0.08), V, 3); c.font = '900 96px "Shippori Mincho B1","Noto Serif TC",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = K; c.lineWidth = 15; c.strokeText('大當', 0, 4); c.fillStyle = P; c.fillText('大當', 0, 4); }); }
    },
    cues: HOP.slice(0, -1).map(([x, y], i) => [T0 + DT * (i + 1), a => a.pop(x, a.Y(y), 34 + i * 4, i)]).concat([[END, a => a.big(195, a.Y(0.6), 0.8)], [END + 2.2, a => [[90, 0.3], [300, 0.26], [195, 0.5]].forEach(([x, y], i) => a.pop(x, a.Y(y), 80, i))]]) };
  return [dragon, train, cat, whale, sky];
})();
