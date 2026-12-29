// 會動的風景圖（提案）。跟 vista-print/draw.js 同一套筆法，把會動的東西拆出來各自動，其餘先畫好不重算。
(() => {
  const { use, grp, spl, noise, hash, blob, poly, box, disc, line, dash, roof, lamp, folk, K, P, W, H } = VISTA.kit;
  const TAU = Math.PI * 2;
  // 把一組筆畫錄成現成的形狀：每格只搬動，不重畫邊緣，毛邊才不會亂跳
  function rec(fn) {
    const list = []; let p;
    use({ beginPath() { p = new Path2D(); }, moveTo(x, y) { p.moveTo(x, y); }, lineTo(x, y) { p.lineTo(x, y); }, closePath() { p.closePath(); }, fill() { list.push([p, this.fillStyle]); } });
    fn();
    return list;
  }
  const play = (c, list, swap) => list.forEach(([p, col]) => { c.fillStyle = swap && swap[col] || col; c.fill(p); });
  const at = (c, fn) => { c.save(); fn(); c.restore(); };

  const SCENES = {
    // 九州：櫻島的煙往右飄、浪光起落、小船慢慢開過去、屋台的燈籠和布簾被風吹
    0() {
      const R = '#ff7d6a', U = '#3d55c2', LIT = '#ffb08a';
      const sky = rec(() => { grp(1); box(-5, -5, 810, 160, R); disc(418, 104, 36, P); });
      const land = rec(() => {
        grp(3); blob([[400, 146], [470, 126], [522, 92], [556, 64], [574, 66], [592, 62], [612, 70], [660, 104], [724, 130], [806, 142], [806, 152], [400, 152]], K);
        [[566, 70, 548, 104, 512, 138], [580, 70, 578, 100, 566, 140], [596, 70, 616, 104, 632, 140], [610, 74, 656, 112, 706, 140]].forEach(a => line([[a[0], a[1]], [a[2], a[3]], [a[4], a[5]]], 2.4, R, [0.5, 0.2]));
        grp(4); box(-5, 146, 810, 100, U);
      });
      const STALLS = [[196, 214, 74, R], [292, 220, 74, P], [388, 226, 70, R]];
      const town = rec(() => {
        grp(5); blob([[-10, 250], [-10, 54], [60, 60], [150, 88], [240, 118], [300, 152], [340, 200], [350, 250]], K);
        [[4, 78, 74], [92, 98, 70], [178, 128, 66], [10, 126, 82], [112, 146, 78], [214, 164, 70], [16, 176, 90], [130, 192, 84]].forEach(([x, y, l], i) => { grp(6 + i); box(x + 3, y, l - 6, 30, K); roof(x, y, l, 17, U); [0, 1, 2].forEach(k => { if ((i + k) % 4) box(x + 10 + k * (l - 20) / 3, y + 7, 12, 12, (i + k) % 3 ? P : R); }); });
        STALLS.forEach(([x, y, l, col], i) => { grp(20 + i); box(x, y - 26, l, 60, K); box(x + 5, y - 6, l - 10, 40, col === R ? P : R); poly([[x - 9, y - 24], [x + 6, y - 42], [x + l - 6, y - 42], [x + l + 9, y - 24]], K); folk(x + 22, y + 30, 1.1, U); folk(x + 46, y + 30, 1, K, i === 1); });
      });
      const cloths = STALLS.flatMap(([x, y, l, col], i) => [0, 1, 2, 3].map(k => ({ x: x + 2 + k * (l - 4) / 4, y: y - 24, ph: i * 1.7 + k * 0.7, s: rec(() => { grp(60 + i * 4 + k); box(0, 0, (l - 4) / 4 - 2, 15, k % 2 ? P : col); }) })));
      const lamps = STALLS.map(([x, y, l], i) => ({ x: x + l + 7, y: y - 19, ph: i * 2.1, s: rec(() => { grp(80 + i); lamp(0, 13, 6, R); }) }));
      const waves = [[430, 158, 60], [520, 164, 90], [650, 157, 70], [390, 178, 44], [470, 186, 80], [600, 180, 60], [700, 190, 80], [560, 204, 70], [680, 216, 60], [392, 154, 52], [404, 168, 36], [500, 222, 64], [610, 232, 70]]
        .map(([x, y, l], i) => ({ x: x + l / 2, y, ph: hash(i * 7 + 3) * TAU, sp: 0.7 + hash(i * 7 + 4) * 0.5, s: rec(() => { grp(100 + i); dash([[-l / 2, 0, l]], P); }) }));
      const boat = rec(() => { grp(30); blob([[640, 212], [640, 212], [742, 208], [742, 208], [726, 230], [660, 232]], K); line([[688, 212], [690, 134]], 4, K); poly([[696, 140], [740, 200], [696, 202]], P); poly([[683, 150], [683, 202], [652, 204]], R); });
      const wake = rec(() => { grp(31); dash([[628, 236, 60], [710, 234, 56]], P); });

      // 煙：輪廓取樣固定，浪頭沿著煙往右跑；火山口那端不動
      const plume = spl([[580, 64], [566, 40], [590, 26], [604, 8], [650, 4], [690, -12], [780, -14], [860, -20], [860, 40], [806, 24], [740, 34], [690, 32], [650, 48], [606, 50]], true);
      const norm = plume.map((_, i) => { const n = plume.length, a = plume[(i + n - 3) % n], b = plume[(i + 3) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; });
      const push = (x, t) => Math.max(0, Math.min(1, (x - 572) / 50)) * (4.6 * Math.sin(TAU * (x - 15 * t) / 62) + 2.6 * Math.sin(TAU * (x - 11 * t) / 101 + 1));
      const INK = [[[592, 58], [612, 36], [660, 24], [720, 12], [800, 2]], [[606, 50], [634, 42], [690, 28], [750, 20], [820, 12]]].map(p => spl(p));
      function smoke(c, t, cut) {
        c.fillStyle = P; c.beginPath();
        plume.forEach(([x, y], i) => { const d = push(x + (y < 20 ? 0 : 26), t) + noise(i * 0.6 + cut * 900), px = x + norm[i][0] * d, py = y + norm[i][1] * d; i ? c.lineTo(px, py) : c.moveTo(px, py); });
        c.closePath(); c.fill();
        for (let i = 0; i < 3; i++) { // 火山口一團一團冒出來，併進煙裡
          const u = (t / 7 + i / 3) % 1, r = 7 + 17 * u;
          c.beginPath(); c.ellipse(582 + 74 * u * u + 6 * u, 58 - 62 * u + 26 * u * u, r, r * 0.86, 0, 0, TAU); c.fill();
        }
        c.fillStyle = K;
        [[0, 0], [1, 0.36], [0, 0.55], [1, 0.86]].forEach(([q, off]) => {
          const L = INK[q], u = (t / 15 + off) % 1, A = [], B = [];
          for (let j = 0; j <= 24; j++) {
            const v = Math.max(0, Math.min(1, u * 1.4 - 0.4 + j / 24 * 0.4)), f = v * (L.length - 1), k = Math.min(L.length - 2, Math.floor(f)), g = f - k;
            const x = L[k][0] + (L[k + 1][0] - L[k][0]) * g, y = L[k][1] + (L[k + 1][1] - L[k][1]) * g + push(x, t) * 0.4, h = 1.25 * Math.sin(Math.PI * j / 24) ** 0.6;
            A.push([x, y - h]); B.unshift([x, y + h]);
          }
          c.beginPath(); A.concat(B).forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
        });
      }
      const wind = (t, ph) => Math.sin(t * 1.5 + ph) * 0.65 + Math.sin(t * 0.63 + ph * 1.9) * 0.35;
      return [
        { still: sky },
        { move: smoke },
        { still: land },
        { move(c, t) {
          waves.forEach(w => at(c, () => { const b = Math.sin(t * w.sp + w.ph); c.translate(w.x + 9 * Math.sin(t * w.sp * 0.5 + w.ph), w.y + b * 1.3); c.scale(0.68 + 0.36 * b, 0.86 + 0.2 * b); play(c, w.s); }));
          const go = (t * 7 + 160) % 640, dx = 160 - go; // 從右邊開進來，走到屋台後面，約一分半一趟
          at(c, () => { c.translate(dx, 0); play(c, wake); c.translate(690, 222 + Math.sin(t * 1.3) * 1.6); c.rotate(Math.sin(t * 1.3 + 0.9) * 0.035); c.translate(-690, -222); play(c, boat); });
        } },
        { still: town },
        { move(c, t) {
          cloths.forEach(q => at(c, () => { c.translate(q.x, q.y); c.transform(1, 0, wind(t * 1.3, q.ph) * 0.2, 1 + wind(t * 1.1, q.ph + 2) * 0.05, 0, 0); play(c, q.s); }));
          lamps.forEach(q => at(c, () => { c.translate(q.x, q.y); c.rotate(wind(t, q.ph) * 0.24); play(c, q.s, Math.sin(t * 2.3 + q.ph * 3) + Math.sin(t * 3.7 + q.ph) > 0.9 ? { [R]: LIT } : null); }));
        } }
      ];
    }
  };

  // cv 填滿風景窗，裁切方式跟現在的圖一樣（object-fit: cover，對準 focus%）。steps：一秒換幾格，0＝順順動
  function mount(cv, id, { focus = 50, steps = 0 } = {}) {
    const parts = SCENES[id](), stat = { n: 0, ms: 0, max: 0 }, c = cv.getContext('2d');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let sheets = [], grain, w = 0, h = 0, k = 1, ox = 0, oy = 0, last = -1, on = true;
    const sheet = fn => { const s = document.createElement('canvas'); s.width = w; s.height = h; const x = s.getContext('2d'); x.setTransform(k, 0, 0, k, ox, oy); fn(x); return s; };
    function fit() {
      const d = Math.min(2, devicePixelRatio || 1), nw = Math.round(cv.clientWidth * d), nh = Math.round(cv.clientHeight * d);
      if (!nw || !nh) return false;
      if (nw === w && nh === h) return true;
      w = cv.width = nw; h = cv.height = nh; k = Math.max(w / W, h / H); ox = (w - W * k) * focus / 100; oy = (h - H * k) / 2; last = -1;
      sheets = parts.map(p => p.still && sheet(x => play(x, p.still)));
      grain = sheet(x => { for (let i = 0; i < 7000; i++) { const r = hash(i * 3 + 5); x.fillStyle = r < 0.55 ? `rgba(234,227,208,${0.12 + r * 0.6})` : `rgba(40,30,30,${(r - 0.5) * 0.22})`; x.fillRect(hash(i * 3 + 6) * W, hash(i * 3 + 7) * H, 0.6 + r * 0.8, 0.6 + r * 0.8); } });
      return true;
    }
    function paint(t, cut) {
      const a = performance.now();
      parts.forEach((p, i) => {
        if (p.still) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(sheets[i], 0, 0); } else { c.setTransform(k, 0, 0, k, ox, oy); p.move(c, t, cut); }
      });
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(grain, 0, 0);
      const ms = performance.now() - a; stat.n++; stat.ms += ms; stat.max = Math.max(stat.max, ms);
    }
    const tick = now => {
      if (!on || !cv.isConnected) return;
      const f = Math.floor(now / 1000 * (steps || 30));
      if (fit() && f !== last) { last = f; paint(calm ? 0 : steps ? f / steps : now / 1000, steps && !calm ? Math.floor(f / 2) % 3 : 0); }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return { stop() { on = false; }, stat, still(t) { on = false; fit(); paint(t, 0); } };
  }
  window.VISTA_MOTION = { mount };
})();
