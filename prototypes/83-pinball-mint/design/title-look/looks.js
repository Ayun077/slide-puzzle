// 店門口的兩種畫風提案。版面座標跟 title.js 的 drawTitleShop 一樣（寬 390），只有畫法不同。
// LOOKS.line＝藍、黑、白三色線稿；LOOKS.print＝藍、珊瑚、墨、紙四色版畫
(() => {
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
  const ink = (s, x, y, px, col) => { c.font = `900 ${px}px "Shippori Mincho B1", "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };

  // 斜眼：眼皮壓平、眼珠靠一邊。k＝{ white, iris, ink }
  const eye = (x, y, w, h, look, k, lid = 2.6) => {
    const s = [[x - w / 2, y], [x - w / 2, y], [x, y - 0.6], [x + w / 2, y], [x + w / 2, y], [x + w * 0.3, y + h * 0.8], [x, y + h], [x - w * 0.3, y + h * 0.8]];
    blob(s, k.white); c.save(); trace(spl(s, true)); c.clip(); disc(x + look * w * 0.2, y + h * 0.3, w * 0.27, k.iris); disc(x + look * w * 0.2, y + h * 0.3, w * 0.13, k.ink); c.restore();
    brush([[x - w / 2 - 1.5, y + 0.4], [x, y - 0.8], [x + w / 2 + 2, y]], lid, k.ink, [0.5, 0.5]);
  };
  // 窗裡的客人（原點在臉中央）
  function lady(k) {
    blob([[-27, -8], [-19, -33], [3, -39], [24, -27], [28, 0], [31, 80], [-32, 80]], k.hair);
    blob([[-38, 90], [-30, 44], [-9, 34], [12, 34], [30, 44], [40, 90]], k.cloth);
    blob([[-7, 14], [8, 14], [9, 36], [1, 44], [-8, 36]], k.skin); blob([[-7, 19], [8, 18], [6, 28], [-5, 25]], k.shade);
    blob([[-18, -16], [16, -18], [19, 0], [13, 16], [3, 25], [-9, 19], [-18, 4]], k.skin);
    if (k.blush) { disc(10, 11, 6.5, k.blush); disc(-11, 11, 5, k.blush); }
    eye(-8, 0, 12, 6.5, 1, k); eye(9, -1, 13, 7, 1, k);
    brush([[-15, -8], [-8, -9], [-3, -6]], 2.4, k.ink); brush([[4, -7], [10, -10], [17, -8]], 2.4, k.ink);
    brush([[1, 0], [3.5, 9], [0, 10.5]], 1.6, k.ink); brush([[-2, 17], [2, 16.4], [8, 17.6]], 2, k.ink);
    blob([[-22, 0], [-20, -28], [3, -36], [22, -23], [22, -2], [15, -13], [9, -8], [3, -15], [-3, -8], [-9, -14], [-15, -6]], k.hair);
    if (k.contour) { brush([[-24, 40], [-28, -4], [-18, -31], [4, -37], [22, -26], [27, 2], [28, 44]], 1.1, k.contour); [[-12, -29, -15, -10], [-2, -33, -3, -12], [9, -31, 9, -12]].forEach(([a, b, d, e]) => brush([[a, b], [(a + d) / 2 - 1.5, (b + e) / 2], [d, e]], 0.9, k.contour)); }
    k.knit(-1);
  }
  function gent(k) {
    blob([[-40, 90], [-32, 42], [-10, 31], [12, 31], [30, 42], [38, 90]], k.cloth);
    blob([[-16, -14], [18, -16], [21, 0], [17, 16], [6, 27], [-8, 23], [-17, 6]], k.skin);
    blob([[-16, -14], [-19, -2], [-17, 11], [-11, 4], [-10, -14]], k.hair);
    if (k.blush) disc(11, 11, 6, k.blush);
    eye(1, 0, 11, 6, 1, k); eye(15, 0, 9, 6, 1, k);
    brush([[-6, -7], [1, -9], [7, -5]], 3.4, k.ink); brush([[11, -5], [16, -8], [20, -7]], 3.4, k.ink);
    brush([[9, 0], [14, 9], [8, 11]], 1.8, k.ink);
    blob([[-3, 17], [8, 13], [19, 16], [13, 20], [8, 18], [2, 21]], k.hair);
    blob([[-20, -11], [-21, -25], [-4, -36], [15, -33], [22, -19], [22, -13], [2, -15]], k.cap); blob([[2, -17], [18, -19], [28, -14], [26, -11], [15, -13], [3, -12]], k.hair);
    if (k.contour) { brush([[-20, -12], [-21, -25], [-4, -36], [15, -33], [22, -19]], 1.1, k.contour); brush([[-32, 60], [-30, 43], [-10, 32]], 1.1, k.contour); }
    k.knit(1);
  }
  // 門口的貓（原點在屁股底下）
  function cat(k, t, wake) {
    const tail = Math.sin(t * 2.1) * 8;
    const tl = [[-12, -5], [-34, 0], [-46, -14], [-40 + tail * 0.5, -34 - Math.abs(tail)], [-46 + tail, -46 - Math.abs(tail)]];
    if (k.contour) brush(tl, 11.4, k.contour, [1, 0.8]);
    brush(tl, 9, k.fur, [1, 0.8]);
    const body = [[-20, 0], [-24, -18], [-14, -42], [4, -54], [20, -44], [25, -20], [25, 0], [4, 3]], ear = wake ? -92 : -86;
    const head = [[-17, -62], [-18, -76], [-15, ear], [-15, ear], [-4, -81], [11, -81], [22, ear + 1], [22, ear + 1], [26, -74], [25, -60], [15, -49], [-6, -49]];
    if (k.contour) { c.lineJoin = 'round'; c.strokeStyle = k.contour; c.lineWidth = 2.4; [body, head].forEach(p => { trace(spl(p, true)); c.closePath(); c.stroke(); }); }
    blob(body, k.fur); blob(head, k.fur);
    brush([[-2, -2], [-4, -20], [2, -34]], 1.3, k.mark); brush([[12, -1], [13, -18], [10, -32]], 1.3, k.mark); brush([[-16, -12], [-17, -24], [-10, -37]], 1.1, k.mark);
    if (k.blush) { disc(-9, -59, 4.6, k.blush, 3.6); disc(19, -59, 4.6, k.blush, 3.6); }
    if (wake) { eye(-4, -69, 12, 8, 1, k, 2); eye(14, -69, 12, 8, 1, k, 2); } else [-4, 14].forEach(x => brush([[x - 5, -67], [x, -64.6], [x + 5, -67]], 1.8, k.mark));
    brush([[3, -60], [5, -58], [7, -60]], 2.2, k.nose);
    [[-14, -60, -29, -63], [-14, -57, -28, -55], [24, -60, 38, -63], [24, -57, 37, -55]].forEach(([a, b, d, e]) => brush([[a, b], [d, e]], 1, k.mark, [0.8, 0.2]));
    blob([[-9, -50], [5, -46], [18, -50], [17, -45], [5, -41], [-8, -45]], k.collar); disc(5, -41, 3.4, k.bell);
  }

  const frame = (cx, w, h, lit) => {
    c = cx; const on = (from, len = 0.12) => Math.max(0, Math.min(1, (lit - from) / len));
    const base = h * 0.84, roof = h * 0.3, sy = roof + 26, sh = 88, top = sy + sh + 36, doorW = 124, dx = w / 2 - 62;
    return { spark: at => lit >= at + 0.05 || (lit >= at && lit < at + 0.018), mid: w / 2, base, roof, sy, sh, sx: 30, sw: w - 60, top, wh: base - top - 30, doorW, dx, door: 1 - (1 - on(0.76, 0.2)) ** 3,
      wins: [[28, dx - 46, 0.62], [dx + doorW + 18, w - 28 - (dx + doorW + 18), 0.68]] };
  };
  const bulbsOf = f => { const a = [], nb = 13; for (let i = 0; i < nb; i++) { const x = f.sx + f.sw * i / (nb - 1); a.push([x, f.sy - 1.5, i], [x, f.sy + f.sh + 1.5, i]); } [1, 2, 3].forEach(i => a.push([f.sx - 1.5, f.sy + f.sh * i / 4, 0.5], [f.sx + f.sw + 1.5, f.sy + f.sh * i / 4, nb - 0.5])); return a; };
  const grain = (f, col, w) => [[0.12, 5], [0.25, -4], [0.4, 6], [0.6, -5], [0.75, 4], [0.88, -6]].forEach(([k, a]) => { const y = f.sy + 7 + (f.sh - 14) * k; brush([[f.sx + 12, y], [f.sx + f.sw * 0.3, y + a], [f.sx + f.sw * 0.66, y - a], [f.sx + f.sw - 12, y + a * 0.5]], w, col, [0.3, 0.3]); });
  const machine = (x, y, a, b, l) => { blob([[x - 17, y], [x - 17, y], [x - 17, y - 72], [x, y - 90], [x + 17, y - 72], [x + 17, y], [x + 17, y]], a); disc(x, y - 58, 11, b); [[-5, -62], [4, -64], [0, -55], [-6, -52], [6, -53]].forEach(([p, q]) => disc(x + p, y + q, 1.3, l)); box(x - 9, y - 34, 18, 5, l); };

  // 不會動的部分只畫一次，存成圖重複貼
  const kept = {};
  const layer = (key, w, h, fn) => {
    let q = kept[key];
    if (!q || q.h0 !== h) { q = kept[key] = document.createElement('canvas'); q.width = w * 2; q.height = Math.round(h * 2); q.h0 = h; const back = c; c = q.getContext('2d'); c.scale(2, 2); fn(); c = back; }
    c.drawImage(q, 0, 0, w, h);
  };

  // ---------- 一、藍黑白線稿 ----------
  function line(cx, w, h, lit, t = 0) {
    const f = frame(cx, w, h, lit), { mid, base, roof, sy, sh, sx, sw, top, dx, doorW, door, spark } = f;
    const U = '#0a3cff', D = '#0727a6', S = '#5f80ff', K = '#030308', W = '#ffffff';
    rough = 0.35; c.save(); c.fillStyle = U; c.fillRect(0, 0, w, h);
    layer('line-bg', w, h, () => {
    grp(1); const mx = w * 0.76, my = h * 0.125;
    disc(mx, my, 47, W); disc(mx - 17, my + 11, 40, 'rgba(95,128,255,.75)');
    loop(mx + 5, my - 4, 55, 55, 1, W);
    // 遠景：半透明深藍疊上去，再勾白線
    grp(2); const sk = roof - 34;
    [[-10, 34], [30, 50], [138, 30], [190, 42], [292, 40], [340, 28]].forEach(([x, up]) => { box(x, sk - up, 46, 130, 'rgba(7,39,166,.85)'); });
    for (let i = 0; i < 4; i++) { const y = sk - 24 - i * 20, hw = 32 - i * 5; box(92 - hw + 10, y - 17, hw * 2 - 20, 22, K); blob([[92 - hw - 4, y - 2], [92 - hw - 4, y - 2], [92 - hw + 11, y - 11], [92 + hw - 11, y - 11], [92 + hw + 4, y - 2], [92 + hw + 4, y - 2], [92, y + 1]], K); brush([[92 - hw - 3, y - 3], [92, y - 1], [92 + hw + 3, y - 3]], 1.1, W); }
    brush([[92, sk - 96], [92, sk - 132]], 2.6, K, [1, 0.4]);
    grp(3); brush([[356, sk - 116], [355, sk + 40]], 6, K, [0.9, 1]); brush([[331, sk - 100], [381, sk - 103]], 4, K, [0.8, 0.8]); brush([[337, sk - 85], [375, sk - 87]], 3.4, K, [0.8, 0.8]);
    [[-101, 24, 1.8], [-86, 34, 1.4], [-83, 52, 1]].forEach(([y, sag, tw]) => brush([[354, sk + y], [240, sk + y + sag * 0.8], [110, sk + y + sag * 0.7], [-10, sk + y - 12]], tw, K, [1, 1]));
    // 屋頂
    grp(4); blob([[-20, roof + 4], [-20, roof + 4], [8, roof - 26], [30, roof - 56], [18, roof - 74], [18, roof - 74], [42, roof - 63], [w - 42, roof - 63], [w - 18, roof - 74], [w - 18, roof - 74], [w - 30, roof - 56], [w - 8, roof - 26], [w + 20, roof + 4], [w + 20, roof + 4]], K);
    brush([[20, roof - 72], [44, roof - 60], [mid, roof - 59], [w - 44, roof - 60], [w - 20, roof - 72]], 1.5, W, [0.2, 0.2]);
    for (let r = 0; r < 4; r++) { const y = roof - 48 + r * 12, x0 = 26 - r * 10; for (let x = x0; x < w - x0 - 6; x += 15) brush([[x, y], [x + 3, y + 5.6], [x + 7.5, y + 7.6], [x + 12, y + 5.6], [x + 15, y]], 1.05, r % 2 ? S : W, [0.3, 0.2]); }
    grp(5); box(8, roof + 2, w - 16, base - roof, K); for (let x = 4; x < w; x += 15) { disc(x, roof + 2, 5.6, K); loop(x, roof + 2, 4.6, 4.6, 1, W); disc(x, roof + 2, 1.4, U); }
    for (let x = 18; x < w - 10; x += 24) { brush([[x, roof + 12], [x + 1, roof + 60], [x, base - 6]], 0.9, D, [0.6, 0.6]); }
    });
    [[0.1, 0.07, 9], [0.37, 0.12, 5], [0.42, 0.05, 6], [0.52, 0.15, 4], [0.07, 0.19, 4], [0.95, 0.035, 5]].forEach(([x, y, r], i) => glint(w * x, h * y, r * (0.75 + 0.3 * Math.sin(t * 1.3 + i * 1.9)), W, 0.2));
    // 招牌
    grp(6); const sl = spark(0.42);
    layer('line-sign' + sl, w, h, () => {
    box(sx - 9, sy - 9, sw + 18, sh + 18, sl ? U : K); edge(sx - 9, sy - 9, sw + 18, sh + 18, 1.3, W);
    box(sx + 7, sy + 7, sw - 14, sh - 14, sl ? W : K); grain(f, sl ? S : D, 1); edge(sx + 7, sy + 7, sw - 14, sh - 14, 1.1, sl ? K : U);
    if (sl) ink('昭和遊技場', mid + 2.5, sy + sh / 2 + 4.5, 47, U); ink('昭和遊技場', mid, sy + sh / 2 + 2, 47, sl ? K : S);
    });
    grp(7); bulbsOf(f).forEach(([x, y, i]) => { const up = spark(0.03 + i * 0.026), run = lit > 0.62 && Math.floor(t * 9 + i) % 4 === 0; disc(x, y, 5.2, up ? W : K); loop(x, y, 4.6, 4.6, 1, up ? K : S); if (run) glint(x, y, 13, W, 0.2); });
    // 窗：上半格子、下半玻璃（雪見障子），看得到人
    f.wins.forEach(([x, ww, at], side) => {
      const up = spark(at), wh = f.wh, sp = top + wh - 116, bob = Math.sin(t * 2 + side * 2) * 1.4;
      grp(8 + side); box(x, top, ww, wh, up ? W : K);
      if (up) clip(x, sp, ww, 116, () => {
        box(x, sp, ww, 120, side ? S : U);
        const k = { white: W, iris: U, ink: K, hair: K, skin: W, shade: S, cloth: side ? U : K, cap: U, contour: W, knit: () => { if (side) [-22, -10, 2, 14, 26].forEach(q => brush([[q, 36], [q + 3, 52], [q - 2, 66], [q, 90]], 1.3, W)); else [[-20, 44, -4, 60], [22, 44, 2, 62]].forEach(([a, b, d, e]) => brush([[a, b], [d, e]], 1.2, W)); } };
        if (side) { machine(x + ww - 10, top + wh + 4, W, U, K); put(x + 29, sp + 48 + bob, 0, 1, () => gent(k)); }
        else put(x + 28, sp + 48 + bob, 0, 1, () => lady(k));
      });
      const g = up ? K : D; for (let i = 1; i < 4; i++) brush([[x + ww * i / 4, top], [x + ww * i / 4, sp]], 2, g, [1, 1]); const n = Math.max(2, Math.round((sp - top) / 28)); for (let i = 1; i < n; i++) brush([[x, top + (sp - top) * i / n], [x + ww, top + (sp - top) * i / n]], 2, g, [1, 1]);
      box(x - 3, sp - 4, ww + 6, 7, K); brush([[x, sp - 0.5], [x + ww, sp - 0.5]], 0.9, W);
      if (!up) [[0.62, 0.2], [0.8, 0.42]].forEach(([a, b]) => brush([[x + ww * a, sp + 12], [x + ww * b, sp + 62]], 1, D));
      edge(x - 5, top - 5, ww + 10, wh + 10, 1.3, W);
    });
    // 地面與門
    grp(11); box(-4, base, w + 8, h - base + 10, K); const gap = doorW / 2 * door, len = (h - base + 8) * door;
    layer('line-ground', w, h, () => {
    [0.22, 0.55].forEach(k => brush([[-4, base + (h - base) * k], [mid, base + (h - base) * k + 1], [w + 4, base + (h - base) * k]], 1.1, U, [1, 1])); for (let i = -4; i <= 4; i++) brush([[mid + i * 46 + 23, base + 3], [mid + (i * 46 + 23) * (i === 0 || i === -1 ? 1.5 : 2), i === 0 || i === -1 ? base + (h - base) * 0.5 : h + 8]], 1.1, U, [0.5, 1]);
    });
    grp(12); if (door > 0) { poly([[mid - gap, base], [mid + gap, base], [mid + gap + len * 0.95, base + len], [mid - gap - len * 0.95, base + len]], U); poly([[mid - gap * 0.72, base], [mid + gap * 0.72, base], [mid + gap * 0.72 + len * 0.5, base + len], [mid - gap * 0.72 - len * 0.5, base + len]], W); }
    brush([[-4, base], [mid, base + 1], [w + 4, base]], 1.5, W, [1, 1]);
    grp(13); box(dx, top, doorW, base - top, K); if (door > 0) clip(mid - gap, top, gap * 2, base - top, () => { box(dx, top, doorW, base - top, W); [-42, 0, 42].forEach((o, i) => machine(mid + o, base - 6, i % 2 ? U : K, i % 2 ? K : U, W)); box(dx, base - 8, doorW, 9, S); });
    grp(14); [-1, 1].forEach(d => { const lw = doorW / 2 - gap; if (lw < 2) return; const x = d < 0 ? dx : mid + gap; box(x, top, lw, base - top, K); edge(x + 2, top, lw - 4, base - top - 2, 1.1, S); for (let i = 2; i < 5; i++) brush([[x + 2, top + (base - top) * i / 5], [x + lw - 2, top + (base - top) * i / 5]], 1.1, S, [1, 1]); });
    edge(dx - 4, top - 2, doorW + 8, base - top + 2, 1.4, W);
    // 暖簾：直紋
    const nh = Math.min(88, (base - top) * 0.42), nl = lit >= 0.76;
    for (let i = 0; i < 4; i++) {
      grp(15 + i); const x = dx + i * doorW / 4 + 0.6, nw = doorW / 4 - 1.2, sw2 = Math.sin(t * 1.5 + i * 0.7) * (2 + door * 3), at = (q, k) => [x + nw * q + sw2 * k * k, top + nh * k];
      poly([at(0, 0), at(1, 0), at(1, 0.5), at(1, 1), at(0, 1), at(0, 0.5)], nl ? U : D);
      if (i === 0 || i === 3) [0.25, 0.5, 0.75].forEach((q, j) => { const b = j === 1 ? 0 : (j ? -0.16 : 0.16); brush([at(q, 0), at(q + b, 0.33), at(q, 0.62), at(q + b, 1)], 1.3, nl ? W : S, [0.8, 0.5]); });
      brush([at(0, 0), at(0, 0.5), at(0, 1)], 1.2, W, [1, 1]); brush([at(0, 1), at(1, 1)], 1.2, W, [1, 1]); brush([at(1, 0), at(1, 0.5), at(1, 1)], 1.2, W, [1, 1]);
      if (i === 1 || i === 2) { const p = at(0.5, 0.55); ink(i === 1 ? '昭' : '和', p[0], p[1], 23, nl ? W : S); }
    }
    grp(20); box(dx - 12, top - 7, doorW + 24, 6, K); brush([[dx - 12, top - 4], [dx + doorW + 12, top - 4]], 2.2, W, [0.8, 0.6]);
    // 燈籠：亮了是一片半透明的藍，蓋過窗和暖簾
    [[dx - 9, 0.5, '遊'], [dx + doorW + 9, 0.56, '技']].forEach(([x, at, ch], i) => {
      const up = spark(at), y = top + 60; grp(21 + i);
      put(x, top - 6, Math.sin(t * 1.25 + i * 1.4) * 0.045, 1, () => { c.translate(-x, 6 - top);
        if (up) { c.globalAlpha = 0.5; disc(x, y, 41, S); c.globalAlpha = 1; loop(x, y, 41, 41, 1, W); }
        brush([[x, top - 6], [x, y - 32]], 2.4, up ? W : S, [1, 1]); disc(x, y, 24, up ? U : K, 33); loop(x, y, 24, 33, 1.5, W);
        [-22, -11, 0, 11, 22].forEach(d => { const rx = 23 * Math.sqrt(1 - (d / 33) ** 2); brush([[x - rx, y + d - 1], [x, y + d + 3], [x + rx, y + d - 1]], 1, up ? W : D, [0.7, 0.5]); });
        disc(x, y + 1, 12.5, up ? U : K); ink(ch, x, y + 1, 21, up ? W : S);
        [y - 36, y + 29].forEach(q => { box(x - 11, q, 22, 7, K); brush([[x - 11, q + 1], [x + 11, q + 1]], 1, W); }); brush([[x, y + 36], [x + 1, y + 50]], 2, W, [1, 0.3]); });
    });
    if (sl) { grp(24); glint(sx + sw - 24, sy + 6, 34 + Math.sin(t * 2) * 3, W, 0.35); glint(sx + sw - 24, sy + 6, 12, U, 0.35); }
    grp(25); put(76, base + (h - base) * 0.42, 0, 1, () => cat({ fur: K, contour: W, mark: S, white: W, iris: U, ink: K, nose: W, collar: U, bell: W }, t, lit > 0.45));
    c.restore();
  }

  // ---------- 二、藍珊瑚版畫 ----------
  let paper = null; // 紙的顆粒和沒吃到墨的白點，只算一次
  function paperTex(w, h) {
    if (paper && paper.h0 === h) return paper;
    const p = paper = document.createElement('canvas'); p.width = w * 2; p.height = Math.round(h * 2); p.h0 = h; const x = p.getContext('2d');
    for (let i = 0; i < 15000; i++) { const r = hash(i * 3 + 5), a = hash(i * 3 + 6), b = hash(i * 3 + 7); x.fillStyle = r < 0.55 ? `rgba(234,227,208,${0.1 + r * 0.55})` : `rgba(40,30,30,${(r - 0.5) * 0.2})`; x.fillRect(a * p.width, b * p.height, 1 + r * 1.3, 1 + r * 1.3); }
    for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(234,227,208,.8)'; x.beginPath(); x.ellipse(hash(i + 9001) * p.width, hash(i + 9501) * p.height, 0.8 + hash(i + 9801) * 1.6, 0.8 + hash(i + 9901) * 3, hash(i + 77) * 3, 0, 7); x.fill(); }
    return p;
  }
  function print(cx, w, h, lit, t = 0) {
    const f = frame(cx, w, h, lit), { mid, base, roof, sy, sh, sx, sw, top, dx, doorW, door, spark } = f;
    const P = '#eae3d0', U = '#3d55c2', K = '#29211f', R = '#ff7d6a', R2 = '#ec5f55';
    rough = 1; c.save(); c.fillStyle = P; c.fillRect(0, 0, w, h);
    // 藍底印在紙上，四邊留紙、邊緣不齊
    layer('print-bg', w, h, () => {
    grp(31); rough = 2.2; poly([[13, 13], [w - 12, 11], [w - 13, base - 4], [12, base - 2]], U); rough = 1;
    disc(w * 0.76, h * 0.13, 40, P); disc(w * 0.76 + 13, h * 0.13 + 12, 13, R);
    // 遠景
    grp(32); const sk = roof - 34;
    for (let i = 0; i < 4; i++) { const y = sk - 22 - i * 20, hw = 33 - i * 5; box(92 - hw + 11, y - 16, hw * 2 - 22, 22, K); blob([[92 - hw - 5, y - 1], [92 - hw - 5, y - 1], [92 - hw + 11, y - 11], [92 + hw - 11, y - 11], [92 + hw + 5, y - 1], [92 + hw + 5, y - 1], [92, y + 2]], K); brush([[92 - hw + 14, y - 14], [92 + hw - 14, y - 14]], 1.6, P); }
    brush([[92, sk - 92], [93, sk - 130]], 4, K, [1, 0.3]);
    [[140, 24, 50], [196, 36, 40], [288, 30, 42]].forEach(([x, up, bw], i) => { box(x, sk - up, bw, 110, K); box(x + 9, sk - up + 9, 6, 8, i % 2 ? R : P); box(x + 24, sk - up + 9, 6, 8, i % 2 ? P : R); });
    grp(33); brush([[355, sk - 118], [354, sk + 40]], 8, K, [0.8, 1]); brush([[330, sk - 100], [379, sk - 104]], 5, K); brush([[336, sk - 85], [374, sk - 87]], 4.4, K);
    [[-102, 26, 2.6], [-87, 38, 2.2], [-85, 60, 1.6]].forEach(([y, sag, tw]) => brush([[354, sk + y], [250, sk + y + sag * 0.9], [120, sk + y + sag * 0.7], [4, sk + y - 10]], tw, K, [1, 0.3], 0.35));
    // 屋頂
    grp(34); blob([[-14, roof + 6], [-14, roof + 6], [10, roof - 26], [30, roof - 56], [16, roof - 76], [16, roof - 76], [44, roof - 63], [w - 44, roof - 63], [w - 16, roof - 76], [w - 16, roof - 76], [w - 30, roof - 56], [w - 10, roof - 26], [w + 14, roof + 6], [w + 14, roof + 6]], K);
    for (let r = 0; r < 3; r++) { const y = roof - 46 + r * 15, x0 = 28 - r * 12; for (let x = x0; x < w - x0 - 10; x += 19) brush([[x, y], [x + 4, y + 7], [x + 9.5, y + 9.5], [x + 15, y + 7], [x + 19, y]], 2.1, U, [0.5, 0.2], 0.35); }
    grp(35); box(10, roof + 2, w - 20, base - roof, K); for (let x = 6; x < w; x += 19) { disc(x, roof + 3, 7, K); disc(x, roof + 3, 4.4, U); }
    for (let i = 0; i < 26; i++) { const x = 16 + hash(i + 40) * (w - 32), y = roof + 14 + hash(i + 80) * (base - roof - 40); brush([[x, y], [x + 0.6, y + 8 + hash(i + 120) * 26]], 0.9, U, [0.2, 0.1]); }
    });
    [[0.12, 0.07], [0.36, 0.12], [0.4, 0.06], [0.52, 0.13], [0.09, 0.2], [0.92, 0.06]].forEach(([x, y], i) => { const r = 3 + 1.3 * Math.sin(t * 1.3 + i * 1.9); brush([[w * x - r, h * y], [w * x + r, h * y]], 2, P); brush([[w * x, h * y - r], [w * x, h * y + r]], 2, P); });
    // 招牌：亮燈後紙色底、墨字，珊瑚色套印歪一點
    grp(36); const sl = spark(0.42);
    layer('print-sign' + sl, w, h, () => {
    box(sx - 9, sy - 9, sw + 18, sh + 18, sl ? R : U); edge(sx - 9, sy - 9, sw + 18, sh + 18, 3, K);
    box(sx + 8, sy + 8, sw - 16, sh - 16, sl ? P : K); grain(f, sl ? 'rgba(61,85,194,.5)' : U, 1.5);
    if (sl) ink('昭和遊技場', mid + 3, sy + sh / 2 + 5, 48, R); ink('昭和遊技場', mid, sy + sh / 2 + 2, 48, sl ? K : P);
    });
    grp(37); bulbsOf(f).forEach(([x, y, i]) => { const up = spark(0.03 + i * 0.026), run = lit > 0.62 && Math.floor(t * 9 + i) % 4 === 0; disc(x, y, run ? 7.4 : 6, K); disc(x + 0.6, y + 0.4, run ? 5.6 : 4.2, up ? P : U); if (up && !run) disc(x + 1, y + 1.2, 2, R); });
    // 窗
    f.wins.forEach(([x, ww, at], side) => {
      const up = spark(at), wh = f.wh, sp = top + wh - 116, bob = Math.sin(t * 2 + side * 2) * 1.4;
      grp(38 + side); box(x, top, ww, wh, up ? P : U);
      if (up) clip(x, sp, ww, 116, () => {
        box(x, sp, ww, 120, side ? P : U);
        const k = { white: P, iris: U, ink: K, hair: K, skin: R, blush: R2, shade: K, cloth: side ? U : P, cap: U, knit: () => { const q = side ? P : U; [-24, -14, -4, 6, 16, 26].forEach((v, j) => { for (let y = 42 + (j % 2) * 5; y < 84; y += 11) brush([[v, y], [v + (j % 2 ? 2 : -2), y + 7]], 2, q); }); } };
        if (side) { machine(x + ww - 10, top + wh + 4, R, P, K); put(x + 29, sp + 48 + bob, 0, 1, () => gent(k)); }
        else put(x + 28, sp + 48 + bob, 0, 1, () => lady(k));
      });
      for (let i = 1; i < 4; i++) brush([[x + ww * i / 4, top], [x + ww * i / 4 + 0.6, sp]], 3, K, [1, 1]); const n = Math.max(2, Math.round((sp - top) / 30)); for (let i = 1; i < n; i++) brush([[x, top + (sp - top) * i / n], [x + ww, top + (sp - top) * i / n]], 3, K, [1, 1]);
      if (!up) [[0.7, 0.3], [0.9, 0.55]].forEach(([a, b]) => brush([[x + ww * a, sp + 14], [x + ww * b, sp + 58]], 2.4, P, [0.4, 0.2]));
      box(x - 3, sp - 5, ww + 6, 8, K); edge(x, top, ww, wh, 4, K);
    });
    // 地面：紙本身，石板用藍色斷線
    grp(41); rough = 1.6; box(-6, base, w + 12, h - base + 12, P); rough = 1;
    const gap = doorW / 2 * door, len = (h - base + 10) * door;
    if (door > 0) poly([[mid - gap, base], [mid + gap, base], [mid + gap + len * 0.75, base + len], [mid - gap - len * 0.75, base + len]], R);
    grp(42); layer('print-ground', w, h, () => {
    [0.2, 0.52].forEach((k, r) => { const y = base + (h - base) * k; for (let x = 6 - r * 12; x < w; x += 50) brush([[x, y], [x + 18, y + 1.5], [x + 38, y]], 2.6, U, [0.6, 0.3], 0.35); });
    for (let i = -4; i <= 4; i++) { const a = i * 46 + 23, at = k => [mid + a * (1 + k), base + (h - base) * k]; brush([at(0.04), at(0.17)], 2.4, U); brush([at(0.25), at(0.47)], 2.6, U); if (i !== 0 && i !== -1) brush([at(0.58), at(0.95)], 2.8, U); }
    brush([[2, base], [mid, base + 2], [w - 2, base]], 5, K, [0.5, 0.5], 0.3);
    });
    // 門
    grp(43); box(dx - 5, top - 4, doorW + 10, base - top + 4, K);
    if (door > 0) clip(mid - gap, top, gap * 2, base - top, () => { box(dx, top, doorW, base - top, P); [-42, 0, 42].forEach((o, i) => machine(mid + o, base - 3, i % 2 ? R : U, P, K)); });
    grp(44); [-1, 1].forEach(d => { const lw = doorW / 2 - gap; if (lw < 3) return; const x = d < 0 ? dx : mid + gap; box(x + 1, top, lw - 2, base - top, U); for (let i = 2; i < 5; i++) brush([[x, top + (base - top) * i / 5], [x + lw, top + (base - top) * i / 5]], 3.4, K, [1, 1]); brush([[d < 0 ? x + lw - 1 : x + 1, top], [d < 0 ? x + lw - 1 : x + 1, base]], 4, K, [1, 1]); });
    // 暖簾
    const nh = Math.min(88, (base - top) * 0.42), nl = lit >= 0.76;
    for (let i = 0; i < 4; i++) {
      grp(45 + i); const x = dx + i * doorW / 4 + 0.6, nw = doorW / 4 - 1.2, s2 = Math.sin(t * 1.5 + i * 0.7) * (2 + door * 3), at = (q, k) => [x + nw * q + s2 * k * k, top + nh * k];
      poly([at(0, 0), at(1, 0), at(1, 0.5), at(1, 1), at(0, 1), at(0, 0.5)], nl ? R : P);
      if (i === 0 || i === 3) [0.28, 0.7].forEach(q => [0.12, 0.38, 0.64].forEach(k => brush([at(q, k), at(q + 0.05, k + 0.17)], 2.2, nl ? P : U)));
      if (i) brush([at(0, 0), at(0, 0.5), at(0, 1)], 2.4, K, [1, 0.5]);
      if (i === 1 || i === 2) { const p = at(0.5, 0.55); ink(i === 1 ? '昭' : '和', p[0], p[1], 24, nl ? K : U); }
      brush([at(0, 1), at(0.5, 1.02), at(1, 1)], 2.2, K);
    }
    grp(50); brush([[dx - 14, top - 3], [mid, top - 4], [dx + doorW + 14, top - 3]], 7, K, [0.8, 0.7]);
    // 燈籠
    [[dx - 9, 0.5, '遊'], [dx + doorW + 9, 0.56, '技']].forEach(([x, at, ch], i) => {
      const up = spark(at), y = top + 60; grp(51 + i);
      put(x, top - 6, Math.sin(t * 1.25 + i * 1.4) * 0.045, 1, () => { c.translate(-x, 6 - top);
        brush([[x, top - 6], [x, y - 32]], 3.4, K, [1, 1]); disc(x, y, 27, K, 36); disc(x + 0.8, y + 0.6, 24, up ? R : U, 33); if (up) disc(x + 7, y + 9, 13, R2, 16);
        [-20, 20].forEach(d => { const rx = 23 * Math.sqrt(1 - (d / 33) ** 2); brush([[x - rx, y + d - 1], [x, y + d + 3], [x + rx, y + d - 1]], 2.2, K, [0.7, 0.3], 0.35); }); [-9, 9].forEach(d => [-1, 1].forEach(q => brush([[x + q * 23, y + d], [x + q * 14, y + d + 1.6]], 2, K)));
        ink(ch, x, y + 1, 23, up ? K : P); box(x - 12, y - 38, 24, 8, K); box(x - 12, y + 30, 24, 8, K); brush([[x, y + 37], [x + 1, y + 54]], 4, up ? R : U, [1, 0.3]); });
    });
    grp(53); put(76, base + (h - base) * 0.45, 0, 1.08, () => cat({ fur: K, mark: P, white: P, iris: U, ink: K, blush: R2, nose: R, collar: R, bell: P }, t, lit > 0.45));
    c.drawImage(paperTex(w, h), 0, 0, w, h);
    c.restore();
  }
  window.LOOKS = { line, print, fresh: () => Object.keys(kept).forEach(k => delete kept[k]) };
})();
