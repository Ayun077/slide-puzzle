// 花火模子的五場演出：每場是「時間 → 天上每一點火花在哪」。a.dot 點火花、a.line 一串火花、a.puff 真的炸一發
// 座標：x 0～390；y 用 a.Y(0 天空最上面～1 河面)。z＝大小倍率
window.HANABI_ACTS = (() => {
  'use strict';
  const P = '#f3ecd9', R = '#ff6a55', B = '#7f9bff', G = '#f6c35a', A = '#d48a35', N = '#7fcfa0', K = '#ff9fb0', E = '#8a4a2c', TAU = Math.PI * 2;
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, svg = document.createElementNS('http://www.w3.org/2000/svg', 'path'), bank = new Map();
  const pts = (d, step = 0.05) => { // 路徑等距取點，算過就記著
    const key = step + d; if (bank.has(key)) return bank.get(key); const q = [];
    d.split(/(?=M)/).forEach(s => { svg.setAttribute('d', s); const n = svg.getTotalLength(), m = Math.max(1, Math.round(n / step)); for (let i = 0; i <= m; i++) { const p = svg.getPointAtLength(n * i / m); q.push([p.x, p.y]); } });
    bank.set(key, q); return q;
  };
  const oval = (x, y, a, b = a) => `M${x - a},${y}a${a},${b} 0 1 0 ${a * 2},0a${a},${b} 0 1 0 ${-a * 2},0`;
  const put = (a, d, col, x, y, s, rot = 0, r = 2, step = 0.05, flipY = 1) => { const c = Math.cos(rot), n = Math.sin(rot); pts(d, step).forEach(([u, v]) => { v *= flipY; a.dot(x + (u * c - v * n) * s, y + (u * n + v * c) * s, r, col); }); };

  // 昇龍：從河裡鑽出來，盤著往上飛，咬到火球整片炸開
  const HEAD = [['M-.9,.3C-.6,.5 -.2,.5 .1,.36L.95,.3C1.05,.2 1,.06 .86,.02L.5,-.06C.36,-.4 .1,-.5 -.2,-.46C-.5,-.44 -.8,-.3 -.95,-.1', N], ['M.1,.4C.3,.62 .6,.66 .86,.56L.8,.44L.2,.36', N], ['M-.1,-.46C-.3,-.8 -.7,-.95 -1.15,-.95M-.4,-.72C-.5,-.9 -.56,-1.05 -.5,-1.2M.1,-.44C0,-.72 -.2,-1 -.5,-1.1', G], ['M.3,.33L.36,.46L.42,.32M.56,.31L.62,.44L.68,.3M.8,.3L.84,.42L.9,.28', P], ['M-.95,-.1L-1.35,-.3M-.92,.1L-1.4,.06M-.9,.3L-1.3,.42', R]];
  const dragon = {
    n: '昇龍', len: 6.6, still: 4.6, act(t, a) {
      const path = q => [195 + (118 - q * 34) * Math.sin(q * 9.2 + 0.4), a.Y(1.14 - q * 1.02)], head = Math.min(1, t / 4.7), L = 0.74;
      const gone = Math.max(0, (t - 4.7) / 1.2), M = 135;
      if (t < 4.85) { const [x, y] = path(1.04), k = 13 + Math.sin(t * 9) * 2; for (let i = 0; i < 34; i++) { const g = i * 2.39996 + t * 2, d = k * Math.sqrt(i / 34); a.dot(x + Math.cos(g) * d, y + Math.sin(g) * d, 2.2, i % 3 ? G : P); } }
      for (let i = 1; i < M; i++) {
        const u = i / M, q = head - u * L; if (q < 0 || u < gone) continue;
        const [x, y] = path(q), [x2, y2] = path(q + 0.004), h = Math.atan2(y2 - y, x2 - x), nx = -Math.sin(h), ny = Math.cos(h), w = (u < 0.12 ? 17 + u * 66 : 25 * (1 - (u - 0.12) / 0.92)) * a.z;
        a.dot(x + nx * w, y + ny * w, 2.1, N); a.dot(x - nx * w, y - ny * w, 2.1, N);
        a.dot(x + nx * w * 0.45, y + ny * w * 0.45, 1.9, i % 2 ? G : A); if (w > 6) { const z = (i % 5) / 5 * 1.3 - 0.85; a.dot(x + nx * w * z * 0.8, y + ny * w * z * 0.8, 1.8, N); if (i % 5 === 0) a.dot(x - nx * w * 0.2, y - ny * w * 0.2, 2, P); }
        if (i % 3 === 0) { a.dot(x - nx * (w + 5), y - ny * (w + 5), 2, R); a.dot(x - nx * (w + 9), y - ny * (w + 9), 1.4, R); }
        if ([26, 28, 74, 76].includes(i)) for (let j = 0; j < 8; j++) a.dot(x + nx * (w + j * 4) + Math.cos(h) * j * 3, y + ny * (w + j * 4) + Math.sin(h) * j * 3, 2, j > 5 ? G : N);
        if (u > 0.93) for (let j = 0; j < 4; j++) a.dot(x + nx * (j - 1.5) * 7, y + ny * (j - 1.5) * 7, 1.8, R);
        if (i % 9 === 0) a.ember(x, y, i % 2 ? G : N);
      }
      if (gone <= 0.05) { const [x, y] = path(head), [x2, y2] = path(head + 0.006), h = Math.atan2(y2 - y, x2 - x), f = Math.cos(h) < 0 ? -1 : 1, s = 47 * a.z; HEAD.forEach(([d, c]) => put(a, d, c, x, y, s, h, 2.2, 0.075, f)); a.dot(x + Math.cos(h) * 13 + Math.sin(h) * f * 11, y + Math.sin(h) * 13 - Math.cos(h) * f * 11, 4.6, P); }
      a.once(0.05, () => a.splash(...path(0.13), 20)); a.once(4.75, () => { const [x, y] = path(1.02); a.big(x, y, 1); });
    }
  };

  // 銀河鐵道：火車從天空這頭開到那頭，煙囪噴的每一口煙都是一朵小花火
  const LOCO = [['M-1.5,-.62L-.72,-.62L-.72,.3L-1.5,.3L-1.5,-.62M-1.62,-.72L-.6,-.72M-.72,-.42L.92,-.42C1.08,-.34 1.08,.14 .92,.22L-.72,.22M.92,-.42L.92,.22M-.2,-.42L-.2,.22M.36,-.42L.36,.22', P], ['M.56,-.42L.5,-.86L.86,-.86L.8,-.42M-.02,-.42C-.02,-.62 .2,-.62 .2,-.42', R], ['M1,.3L1.36,.58L.92,.58M-1.5,.3L1,.3', R], [oval(1.12, -0.1, 0.09), G], ['M-1.34,-.48L-.9,-.48L-.9,-.16L-1.34,-.16L-1.34,-.48', G]];
  const CAR = [['M-1.1,-.62L1.1,-.62L1.1,.3L-1.1,.3L-1.1,-.62M-1.2,-.74L1.2,-.74', B], ['M-1.1,.06L1.1,.06', P]];
  const train = {
    n: '銀河鐵道', len: 7, still: 3.3, act(t, a) {
      const s = 37 * a.z, way = x => a.Y(0.6) - x * 0.42 + 26 * Math.sin(x / 70), v = 128, X = -70 + t * v;
      for (let x = 4; x < Math.min(390, X + 90); x += 6.5) { const y = way(x) + s * 0.8, o = Math.max(0, x - (X - 330)); if (o > 0) { a.dot(x, y, 1.6, A); if (Math.round(x / 6.5) % 3 === 0) a.dot(x, y + 5, 1.8, E); } }
      const unit = (dx, D, wheels) => { const x = X - dx, y = way(x), h = Math.atan2(way(x + 6) - way(x - 6), 12), c = Math.cos(h), n = Math.sin(h); if (x < -80 || x > 470) return null; D.forEach(([d, col]) => put(a, d, col, x, y, s, h, 1.9, 0.09));
        wheels.forEach(([wx, r]) => { for (let i = 0; i < 14 * r / 0.3; i++) { const g = i / (14 * r / 0.3) * TAU; a.dot(x + (wx * c - (0.76 - r) * n) * s + Math.cos(g) * r * s, y + (wx * n + (0.76 - r) * c) * s + Math.sin(g) * r * s, 1.7, G); } for (let i = 0; i < 6; i++) { const g = t * 7 + (i >> 1) * TAU / 3, k = (i % 2 ? 0.7 : 0.35) * r * s; a.dot(x + (wx * c - (0.76 - r) * n) * s + Math.cos(g) * k, y + (wx * n + (0.76 - r) * c) * s + Math.sin(g) * k, 1.5, P); } }); return [x, y, c, n]; };
      const e = unit(0, LOCO, [[-1.05, 0.28], [-0.4, 0.28], [0.25, 0.28], [0.8, 0.17]]);
      [0, 1].forEach(j => { const q = unit((2.85 + j * 2.5) * s, CAR, [[-0.7, 0.18], [0.7, 0.18]]); if (q) for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) { const u = (-0.84 + i * 0.5 + (k % 3) * 0.1), w = -0.42 + Math.floor(k / 3) * 0.12; a.dot(q[0] + (u * q[2] - w * q[3]) * s, q[1] + (u * q[3] + w * q[2]) * s, 2, G); } });
      for (let i = 0; i < 9; i++) a.once(0.55 + i * 0.4, () => { const x = -70 + a.t * v + 0.68 * s, y = way(x) - s; if (x > 0 && x < 400) a.pop(x - 6, y - 26 * a.z, 24 + (i % 3) * 7, [R, B, G, K, N][i % 5]); });
      if (e) { a.ember(e[0] - s, e[1] + s * 0.7, G); a.ember(e[0], e[1] + s * 0.7, R); }
      a.once(5.6, () => [70, 195, 320].forEach((x, i) => a.pop(x, a.Y(0.2 + (i % 2) * 0.12), 62, [R, G, B][i])));
    }
  };

  // 大招財貓：從橋後面探頭，揮手，天上下小判
  const CAT = [['M-1,.9C-1.08,.4 -1.04,-.1 -.98,-.62L-.92,-1.1C-.72,-.98 -.56,-.84 -.42,-.7C-.16,-.78 .16,-.78 .42,-.7C.56,-.84 .72,-.98 .92,-1.1L.98,-.62C1.04,-.1 1.08,.4 1,.9', P], ['M-.84,-.66L-.82,-.92L-.6,-.74M.84,-.66L.82,-.92L.6,-.74M-.07,.12L.07,.12L0,.2L-.07,.12', R], ['M-.3,.3C-.2,.48 -.04,.44 0,.24C.04,.44 .2,.48 .3,.3', K], ['M-.62,.14L-1.12,.04M-.62,.28L-1.12,.34M.62,.14L1.12,.04M.62,.28L1.12,.34', B], ['M-.96,.72C-.4,.92 .4,.92 .96,.72M-.98,.84C-.4,1.04 .4,1.04 .98,.84', R], [oval(0, 0.98, 0.15), G]];
  const PAW = 'M-.26,1.2L-.26,.1C-.4,-.02 -.42,-.44 0,-.46C.42,-.44 .4,-.02 .26,.1L.26,1.2';
  const cat = {
    n: '大招財貓', len: 7, still: 2.7, act(t, a) {
      const s = 98 * a.z, up = ease(t / 1.1) - ease((t - 6.1) / 0.8), x = 160, y = a.Y(1.4) - up * a.span * 0.72, wink = t > 4.9 && t < 5.7;
      CAT.forEach(([d, c]) => put(a, d, c, x, y, s, 0, 2.4, 0.05));
      [-1, 1].forEach(k => { const shut = (k > 0 && wink) || t % 2.2 < 0.13; if (shut) put(a, 'M-.2,.02C-.12,-.14 .12,-.14 .2,.02', G, x + k * 0.42 * s, y - 0.14 * s, s, 0, 2.4, 0.05); else { put(a, oval(0, 0, 0.19, 0.23), G, x + k * 0.42 * s, y - 0.14 * s, s, 0, 2.4, 0.055); put(a, oval(0, 0, 0.05, 0.15), P, x + k * 0.42 * s, y - 0.14 * s, s, 0, 2.4, 0.055); } });
      const g = t > 1.1 && t < 5.9 ? 0.12 + Math.sin((t - 1.1) * 6) * 0.24 : 0.12, px = x + 1.62 * s, py = y + 0.9 * s; put(a, PAW, P, px + Math.sin(g) * 1.2 * s, py - Math.cos(g) * 1.2 * s + 0.1 * s, s * 0.92, g, 2.4, 0.05); put(a, 'M-.14,-.2L-.14,-.06M0,-.24L0,-.1M.14,-.2L.14,-.06', K, px + Math.sin(g) * 1.2 * s, py - Math.cos(g) * 1.2 * s + 0.1 * s, s * 0.92, g, 2.4, 0.06);
      if (t > 1.7) for (let i = 0; i < 26; i++) { const t0 = 1.7 + (i * 0.618 % 1) * 3, q = t - t0; if (q < 0) continue; const cy = a.Y(-0.06) + q * (150 + (i % 4) * 34), cx = 14 + (i * 97) % 366, w = Math.abs(Math.cos(q * 5 + i)); if (cy > a.Y(1)) continue; for (let j = 0; j < 13; j++) { const h = j / 13 * TAU; a.dot(cx + Math.cos(h) * 7.5 * w, cy + Math.sin(h) * 12, 1.7, j % 4 ? G : P); } a.dot(cx, cy, 1.6, A); }
      for (let i = 0; i < 4; i++) a.once(1.5 + i * 0.95, () => a.pop([60, 320, 120, 270][i], a.Y(0.12 + (i % 2) * 0.1), 44, [R, B, N, K][i]));
    }
  };

  // 跳河的鯨魚：衝出水面、在半空噴水、再砸回河裡
  const WHALE = [['M-1,-.02C-.98,-.42 -.5,-.6 0,-.52C.5,-.44 .9,-.2 1.2,-.1C1.3,-.3 1.42,-.5 1.66,-.56C1.62,-.34 1.6,-.2 1.5,-.06C1.64,.04 1.72,.18 1.72,.36C1.5,.3 1.32,.16 1.2,.04C.9,.24 .5,.44 0,.46C-.5,.5 -.94,.34 -1,-.02', B], ['M-1,.02C-.7,.1 -.4,.12 -.16,.02M-.86,.2C-.6,.24 -.3,.24 -.06,.16M-.7,.32C-.4,.36 0,.34 .3,.24M-.4,.42C-.1,.42 .2,.4 .5,.28', P], ['M-.1,.2C0,.5 .16,.72 .44,.8C.46,.56 .36,.32 .2,.14', N], [oval(-0.56, -0.12, 0.055), G]];
  const whale = {
    n: '跳河鯨魚', len: 6.2, still: 2.35, act(t, a) {
      const s = 88 * a.z, T = 4.1, u = (t - 0.3) / T, x0 = 330, x1 = 50, at = q => [x0 + (x1 - x0) * q, a.Y(1.16) - Math.sin(Math.PI * Math.min(1, Math.max(0, q))) * a.span * 0.82];
      a.once(0.45, () => a.splash(312, a.Y(1), 34)); a.once(4.2, () => { a.splash(66, a.Y(1), 46); a.splash(110, a.Y(1), 26); });
      if (u > 0 && u < 1) {
        const [x, y] = at(u), [x2, y2] = at(u + 0.01), h = Math.atan2(y2 - y, x2 - x) + Math.PI, flap = Math.sin(t * 5) * 0.06;
        WHALE.forEach(([d, c], i) => put(a, d, c, x, y, s, h + (i === 2 ? flap : 0), 2.3, 0.05));
        for (let i = 0; i < 3; i++) a.ember(x + Math.cos(h) * s * 1.4 + (i - 1) * 14, y + Math.sin(h) * s * 1.4, i % 2 ? P : B);
      }
      for (let i = 0; i < 12; i++) a.once(1.35 + i * 0.11, () => { const q = (a.t - 0.3) / T, [x, y] = at(q), [x2, y2] = at(q + 0.01), h = Math.atan2(y2 - y, x2 - x) + Math.PI; a.fount(x + Math.cos(h) * -0.4 * s + Math.sin(h) * 0.6 * s, y + Math.sin(h) * -0.4 * s - Math.cos(h) * 0.6 * s, h - Math.PI / 2, i % 3 ? B : P); });
      a.once(4.45, () => [[66, 0.42, B], [150, 0.26, P], [250, 0.4, N]].forEach(([x, y, c]) => a.pop(x, a.Y(y), 58, c)));
    }
  };

  // 天空彈珠台：整片天空變一台，火球一路撞釘子，掉進中間就大當
  const PIN = []; for (let j = 0; j < 6; j++) for (let i = 0; i < (j % 2 ? 6 : 5); i++) PIN.push([(j % 2 ? 45 : 75) + i * 60, 0.13 + j * 0.115]);
  const HOP = [[2, 0], [8, 1], [13, 2], [18, 3], [24, 4], [29, 5]].map(([i]) => PIN[i]).concat([[195, 0.93]]); // 依序撞到的釘子，最後進中間那格
  const sky = {
    n: '天空彈珠台', len: 7.4, still: 2.75, act(t, a) {
      const on = Math.min(1, t / 0.9), n = Math.floor(PIN.length * on), T0 = 1, dT = 0.52, k = Math.floor((t - T0) / dT), f = (t - T0) / dT - k, end = T0 + dT * HOP.length, out = t > end + 1.9 ? (t - end - 1.9) * 160 : 0;
      for (let i = 0; i < n; i++) { const [x, y] = PIN[i], hit = HOP.indexOf(PIN[i]), lit = hit >= 0 && t > T0 + dT * (hit + 1), c = lit ? R : G, r = lit ? 7.5 : 5.5; for (let j = 0; j < 8; j++) { const g = j / 8 * TAU; a.dot(x + Math.cos(g) * r, a.Y(y) + Math.sin(g) * r + out * (1 + i % 3), 1.8, c); } a.dot(x, a.Y(y) + out * (1 + i % 3), 2.2, lit ? P : A); }
      const wall = Math.round(66 * on); for (let i = 0; i < wall; i++) { const y = a.Y(0.98 - i * 0.0148); a.dot(12, y + out, 1.9, B); a.dot(378, y + out, 1.9, B); } if (on >= 1) for (let i = 1; i < 32; i++) { const g = Math.PI * (1 + i / 32); a.dot(195 + Math.cos(g) * 183, a.Y(0) + 4 + Math.sin(g) * a.span * 0.09 + out, 1.9, B); }
      if (on >= 1) for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) a.dot(12 + i * 73.2, a.Y(0.86 + j * 0.02) + out, 2, i === 2 || i === 3 ? R : P);
      if (t > T0 && k < HOP.length) { // 每一跳一段拋物線
        const A0 = k ? HOP[k - 1] : [250, -0.06], B0 = HOP[k], p = u => [A0[0] + (B0[0] - A0[0]) * u, a.Y(A0[1] + (B0[1] - A0[1]) * u) - 9 - (k ? 52 : 0) * a.z * 4 * u * (1 - u)];
        for (let i = 9; i >= 0; i--) { const u = f - i * 0.045; if (u < 0) continue; const [x, y] = p(u); a.dot(x, y, 7 - i * 0.6, i < 2 ? P : i < 5 ? G : R); } const [x, y] = p(f); a.ember(x, y, G); a.ember(x, y, R);
      }
      HOP.slice(0, -1).forEach(([x, y], i) => a.once(T0 + dT * (i + 1), () => a.pop(x, a.Y(y), 26 + i * 4, [G, B, K, N, R, G][i])));
      a.once(end, () => a.big(195, a.Y(0.7), 0.8));
      if (t > end + 0.15) { const u = Math.min(1, (t - end - 0.15) / 0.3), s = (1.25 - 0.25 * u) * ease(u * 1.4), x = 195, y = a.Y(0.36); glyph('大當').forEach(([X, Y]) => a.dot(x + X * 165 * s, y + Y * 165 * s, 3, R)); put(a, oval(0, 0, 1, 0.56) + oval(0, 0, 1.07, 0.63), G, x, y, 160 * s, 0, 2.4, 0.045); }
    }
  };
  const glyph = txt => { if (bank.has(txt)) return bank.get(txt); const v = document.createElement('canvas'); v.width = 240; v.height = 130; const x = v.getContext('2d', { willReadFrequently: true }), q = []; x.font = '800 104px "Shippori Mincho B1","Noto Serif TC",serif'; x.lineWidth = 3; x.textAlign = 'center'; x.textBaseline = 'middle'; [...txt].forEach((t, i) => { x.fillText(t, 66 + i * 108, 68); x.strokeText(t, 66 + i * 108, 68); }); const D = x.getImageData(0, 0, 240, 130).data; for (let j = 0; j < 32; j++) for (let i = 0; i < 60; i++) { const X = i * 4 + (j % 2) * 2, Y = j * 4; if (X < 240 && D[(Y * 240 + X) * 4 + 3] > 110) q.push([X / 120 - 1, Y / 120 - 0.56]); } bank.set(txt, q); return q; };
  return [dragon, train, cat, whale, sky];
})();
