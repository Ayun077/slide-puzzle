// 請大家看花火的演出（遊戲用 SHOWA_HANABI.create 開一個舞台）：主頁那扇窗（hub）和整頁大畫面共用；要看到花火才下載
// 誰付錢、誰領、加成多久都在 game.js；這裡只管畫和聲音。文字由外面給。示範頁 design/hanabi-all.js 是搬過來之前的版本
(() => {
  const W = 390, PI2 = Math.PI * 2;
  const INK = '#29211f', PAPER = '#eae3d0', RED = '#ff7d6a', BLUE = '#a9b8ff', GOLD = '#f6c453', AMBER = '#f0a03c', EMBER = '#b8392d', GREEN = '#a8e0b4', PINK = '#ffb9ac';
  const KINDS = [['kiku', 30, 6.8], ['yanagi', 45, 8.4], ['senrin', 60, 9.6], ['kingyo', 90, 10.4], ['shaku', 120, 17]].map(([id, seats, end]) => ({ id, seats, end }));
  // 金魚：一點一點填滿的身體、一根一根散開的尾巴和鰭，頭朝右。數字小於 340，一次畫得完
  const FISH = (() => {
    const body = [], fin = [], ray = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const u = i / (n - 1); fin.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * 3) * 0.03]); } };
    [[1, 44], [0.72, 30], [0.42, 16]].forEach(([m, n]) => { for (let i = 0; i < n; i++) { const a = i / n * PI2, x = Math.cos(a) * m, y = Math.sin(a) * m; if (m < 1 && x > 0.35 && y < 0.1) continue; body.push([0.3 + x * 0.56, y * (0.4 - x * 0.05)]); } });
    for (let i = 0; i < 6; i++) { const u = i / 5; ray(-0.3, -0.03, -1.02 + u * 0.34, -0.66 + u * 0.52, 9); ray(-0.3, 0.03, -1.02 + u * 0.34, 0.66 - u * 0.52, 9); }
    for (let i = 0; i < 5; i++) { ray(0.06 + i * 0.09, -0.4, -0.12 + i * 0.11, -0.74 + i * 0.05, 4); if (i < 3) ray(0.2 + i * 0.08, 0.4, 0.04 + i * 0.1, 0.66, 4); }
    return { body, fin };
  })();
  let buf = null; // 雜訊，三秒一段重複用
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function cut(x, x1, y1, x2, y2, w1, w2, col) {
    const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), k = Math.cos(a);
    x.fillStyle = col; x.beginPath(); x.moveTo(x1 - s * w1 / 2, y1 + k * w1 / 2); x.lineTo(x2 - s * w2 / 2, y2 + k * w2 / 2); x.lineTo(x2 + s * w2 / 2, y2 - k * w2 / 2); x.lineTo(x1 + s * w1 / 2, y1 - k * w1 / 2); x.fill();
  }
  const dot = (x, px, py, r, col) => { if (r <= 0) return; x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, PI2); x.fill(); };

  // 五顆花火玉：糊紙的球、麻繩吊環，每顆一種圖樣，看圖就分得出來（2026-12-31 使用者：「球外觀太簡陋」）
  function ball(v, k) {
    v.width = v.height = 360; const x = v.getContext('2d'), K = '#29211f', P = '#eae3d0', Y = '#f6c453', S = '#ff7d6a', U = '#3d55c2', V = '#b8392d', N = '#4f8a68', R = [58, 61, 64, 67, 71][k], y0 = 172 - R;
    const base = [S, '#2f6a55', U, '#8fb4e6', V][k], shade = ['#d95b4c', '#214d3e', '#2b3b8f', '#6b8fd0', '#8a2a22'][k], at = (a, r, X = 0, Z = 0) => [X + Math.cos(a) * r, Z + Math.sin(a) * r];
    x.setTransform(2, 0, 0, 2, 180, y0 * 2); x.lineJoin = x.lineCap = 'round';
    const shape = (p, f, l) => { x.beginPath(); p.forEach(q => x.lineTo(q[0], q[1])); x.closePath(); if (l) { x.strokeStyle = K; x.lineWidth = l; x.stroke(); } x.fillStyle = f; x.fill(); }, path = (d, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.stroke(new Path2D(d)); };
    const rough = r => Array.from({ length: 44 }, (_, i) => at(i / 44 * PI2, r + Math.sin(i * 12.99 + k) * 0.8)), leaf = (a, r0, r1, w, f, X, Z, l = 2.4) => { x.save(); x.translate(X, Z); x.rotate(a); x.beginPath(); x.moveTo(r0, 0); x.bezierCurveTo(r0 + (r1 - r0) * 0.35, -w, r1, -w, r1, 0); x.bezierCurveTo(r1, w, r0 + (r1 - r0) * 0.35, w, r0, 0); x.fillStyle = f; x.fill(); if (l) { x.strokeStyle = K; x.lineWidth = l; x.stroke(); } x.restore(); };
    const rope = (p, w) => { const d = p.map((q, i) => (i ? 'L' : 'M') + q[0] + ',' + q[1]).join(''); path(d, K, w + 4); path(d, '#d8b777', w); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], h = Math.atan2(b[1] - a[1], b[0] - a[0]) + 0.9, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = w * 0.42; cut(x, m[0] - Math.cos(h) * q, m[1] - Math.sin(h) * q, m[0] + Math.cos(h) * q, m[1] + Math.sin(h) * q, 1.7, 1.7, '#8a5a34'); } };
    const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    rope(curve(12, u => [Math.cos(Math.PI * (1 + u)) * 11 + 1, -R - 3 + Math.sin(Math.PI * (1 + u)) * 15]), 5.5); // 吊環
    shape(rough(R), base, 7); x.save(); x.beginPath(); x.arc(0, 0, R - 0.6, 0, PI2); x.clip();
    for (let i = -3; i <= 3; i++) { x.strokeStyle = shade; x.lineWidth = 1.7; x.beginPath(); x.ellipse(0, 0, Math.abs(i) * R * 0.3 + 1, R, 0, i < 0 ? Math.PI / 2 : -Math.PI / 2, i < 0 ? Math.PI * 1.5 : Math.PI / 2); x.stroke(); } // 糊紙的接縫
    if (k === 0) { // 菊：一大一小兩朵
      const mum = (X, Z, r, c1, c2) => { for (let i = 0; i < 16; i++) leaf(i / 16 * PI2, r * 0.2, r, r * 0.19, c1, X, Z); for (let i = 0; i < 11; i++) leaf(i / 11 * PI2 + 0.2, r * 0.1, r * 0.62, r * 0.17, c2, X, Z, 2); shape(Array.from({ length: 14 }, (_, i) => at(i / 14 * PI2, r * 0.17, X, Z)), V, 4); };
      mum(38, 38, 27, P, Y); mum(-9, -7, 42, Y, P);
    } else if (k === 1) { // 柳：月亮和垂下來的柳條
      shape(Array.from({ length: 30 }, (_, i) => at(i / 30 * PI2, 21, 20, -20)), Y, 5);
      [[-44, -2, 30], [-27, -6, 47], [-8, 2, 34], [12, 6, 52], [33, 4, 36], [50, 2, 20]].forEach(([a, b, e], j) => { path(`M${a * 0.35},${-R}Q${a - b},${-R * 0.5} ${a},${e}`, K, 5.4); path(`M${a * 0.35},${-R}Q${a - b},${-R * 0.5} ${a},${e}`, '#a8d08a', 2.6); for (let q = 0; q < 7; q++) { const u = 0.3 + q * 0.115, w = 1 - u, X = w * w * a * 0.35 + 2 * w * u * (a - b) + u * u * a, Z = -w * w * R - w * u * R + u * u * e; leaf(q % 2 ? 1.05 : 2.1, 1, 12, 4.4, j % 2 ? '#cfe39a' : '#a8d08a', X, Z, 1.7); } });
    } else if (k === 2) { // 千輪：滿滿的小花火
      [[-8, -10, 24, Y], [28, -29, 17, S], [-39, -30, 16, P], [34, 15, 21, P], [-34, 22, 20, S], [2, 38, 18, Y], [-10, -48, 12, '#a8d08a'], [55, -8, 12, Y], [-57, -2, 11, '#a8d08a'], [32, 47, 11, S]].forEach(([X, Z, r, c]) => { for (let q = 0; q < 2; q++) for (let i = 0; i < 9; i++) { const a = i / 9 * PI2 + X, p = at(a, r * 0.3, X, Z), e = at(a, r * 0.88, X, Z); cut(x, p[0], p[1], e[0], e[1], q ? 2 : 5, q ? 3.4 : 7, q ? c : K); dot(x, ...at(a, r, X, Z), q ? r * 0.13 : r * 0.13 + 1.9, q ? c : K); } dot(x, X, Z, r * 0.17, c); });
    } else if (k === 3) { // 金魚：水波上的一條紅金魚
      for (let j = 0; j < 4; j++) for (let i = -4; i < 5; i++) { const X = i * 26 + (j % 2) * 13, Z = 30 + j * 11; dot(x, X, Z + 13, 14.6, K); dot(x, X, Z + 13, 12.6, U); dot(x, X, Z + 13, 8.4, P); dot(x, X, Z + 13, 5.6, U); }
      x.save(); x.translate(-3, -9); x.rotate(-0.14); x.scale(1.06, 1.06); const f = (d, c) => { const q = new Path2D(d); x.fillStyle = c; x.fill(q); x.strokeStyle = K; x.lineWidth = 3.4; x.stroke(q); };
      f('M14,-2C24,-26 42,-38 56,-32C52,-20 44,-10 38,-3C46,6 54,18 54,30C40,34 24,20 14,4Z', S); f('M-18,-14C-14,-34 6,-36 14,-28L10,-10Z', S); f('M-46,2C-42,-20 -10,-26 18,-4C22,-1 22,3 18,6C-8,26 -40,22 -46,2Z', V); f('M-14,12C-10,20 -12,30 -20,34C-26,28 -24,18 -20,12Z', S); path('M26,-6L46,-26M26,6L45,23M-6,-22L2,-30', K, 2); path('M-24,-8Q-18,2 -24,13', K, 2.4); [[-8, -7], [2, -3], [-10, 4], [0, 7]].forEach(([a, b]) => path(`M${a},${b}q5,4 0,8`, S, 2.6)); dot(x, -33, -3, 6.4, K); dot(x, -33, -3, 4.8, P); dot(x, -34, -3, 2.6, K); x.restore(); [[-46, -30, 4.4], [-38, -42, 3]].forEach(([a, b, r]) => { dot(x, a, b, r + 1.6, K); dot(x, a, b, r, P); });
    }
    x.fillStyle = 'rgba(41,33,31,.24)'; x.beginPath(); x.arc(0, 0, R + 4, 0, PI2); x.arc(-R * 0.24, -R * 0.2, R * 1.06, 0, PI2, true); x.fill(); x.restore();
    if (k === 4) { // 尺玉：粗麻繩五花大綁，中間一塊金牌
      const bow = (sx, sy) => curve(18, u => { const a = -Math.PI / 2 + u * Math.PI; return sx ? [Math.cos(a) * R * sx, Math.sin(a) * R] : [Math.sin(a) * R, Math.cos(a) * R * sy]; });
      x.save(); x.beginPath(); x.arc(0, 0, R + 2.4, 0, PI2); x.clip(); [-0.62, 0.62].forEach(q => { rope(bow(q, 0), 6.5); rope(bow(0, q), 6.5); }); x.restore();
      for (let i = 0; i < 18; i++) leaf(i / 18 * PI2, 16, 37, 5, i % 2 ? Y : P, 0, 0, 2.6); shape(Array.from({ length: 26 }, (_, i) => at(i / 26 * PI2, 25)), Y, 7); shape(Array.from({ length: 26 }, (_, i) => at(i / 26 * PI2, 20)), P, 3); x.fillStyle = K; x.font = '900 28px "Shippori Mincho B1", "Noto Serif TC", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('尺', 0, 1.5);
      [-1, 1].forEach(q => { rope([[q * 8, -R - 4], [q * 19, -R - 9], [q * 27, -R - 3], [q * 19, -R + 3], [q * 8, -R - 1]], 5); });
    }
    cut(x, -R * 0.62, -R * 0.42, -R * 0.34, -R * 0.72, 2, 6, P); dot(x, -R * 0.7, -R * 0.24, 2.6, P); // 刀刻的亮面
  }
  function create(cv, o) {
  const hub = !!o.hub;
  let H = 844, S = 1, P = 214, now = 0, last = 0, lostAt = 0, dead = false, show = null, light = 0, seed = 7, falls = 0;
  let jobs = [], shells = [], bursts = [], chutes = [], pops = [], smoke = [];
  // 一層一張畫布，疊圖交給瀏覽器：背景和人群各有平常、照亮兩張，亮度只改透明度；每格真的重畫的只有 fx（水面、煙、旗子）、火花、最上層
  // 全畫在同一張時，光疊五張滿版圖就會掉到一格 0.3 秒（量過）
  const sheet = () => cv.appendChild(document.createElement('canvas')), dark = sheet(), lit = sheet(), fx = sheet(), glAt = sheet(), crowdD = sheet(), crowdL = sheet(), over = sheet();
  let c = fx.getContext('2d'), S2 = 2, overUsed = false; const drawTo = (x, f) => { const o = c; c = x; f(); c = o; }, oc = over.getContext('2d');
  const bankY = () => H - P - 74, waterY = () => H - P - 158, deckY = x => waterY() - 20 - 20 * Math.sin(Math.max(0, Math.min(1, x / W)) * Math.PI);
  const big = () => hub ? Math.min(0.5, waterY() / 460) : Math.min(1.16, (waterY() + EX - 60) / 460); // 畫面矮就整個縮小
  const BOAT = 246; let EX = 128, cam = 0; // 演出時面板收掉、鏡頭往上抬 EX，天空變高

  // ---- 火花：位置由時間直接算（有阻力、會下墜），拖尾就是同一條軌跡往回取幾點 ----
  // R 炸開半徑、k 阻力、g 下墜、life 秒、trail 拖尾秒數、w 粗細、cols [[到幾成,顏色]…]、tw 熄滅前閃爍
  function puff(o) {
    o = o.pts ? { ...o, w: o.w * 1.25 } : { ...o, n: Math.max(9, Math.round(o.n * (o.n > 60 ? 0.36 : 0.62))), w: o.w * (o.w > 5 ? 1.5 : 2.15), trail: (o.trail ?? 0.4) * 1.25 };
    const r = rng(seed++ * 7919), d = [], rot = r() * 9, tilt = r() * 0.5;
    if (!(GL && GL.ok) && o.n > 60) o = { ...o, n: Math.round(o.n * 0.45), w: o.w * 1.3 };
    if (o.pts) o.pts.forEach(([x, y]) => { const s = Math.sin(o.turn || 0), q = Math.cos(o.turn || 0); d.push([(x * q - y * s) * (o.flip || 1), x * s + y * q, r()]); });
    else for (let i = 0; i < o.n; i++) {
      if (o.fan) { const a = -Math.PI / 2 + (i / (o.n - 1) - 0.5) * o.fan; d.push([Math.cos(a) * (0.85 + r() * 0.25), Math.sin(a) * (0.85 + r() * 0.25), r()]); continue; }
      const z = o.ring ? 0 : 1 - 2 * (i + 0.5) / o.n, q = Math.sqrt(1 - z * z), p = i * 2.39996 + rot, m = 0.93 + r() * 0.14; // 點平均灑在球面上，正面看才有厚度
      const X = q * Math.cos(p) * m, Y = q * Math.sin(p) * m; d.push([X, Y * (o.ring || Math.cos(tilt)) - z * m * Math.sin(tilt), r()]);
    }
    bursts.push({ k: 2.3, g: 26, life: 2.2, trail: 0.4, w: 3, t: 0, ...o, d }); if (hub) { const b = bursts[bursts.length - 1]; b.w *= 0.55; b.g *= 0.5; } if (o.lum) { light = Math.max(light, o.lum); if (o.R > 45 && !o.fan) smoke.push({ x: o.x, y: o.y, R: o.R, t: 0, s: r() * 99 }); }
  }
  // 火花位置是公式，整批交給顯示卡算：一顆 = 4 段的筆觸（8 個點）＋頭上的圓點＋金粉。不支援 WebGL 才用下面的蓋章法
  const GL = (() => {
    const v = document.createElement('canvas'), g = v.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!g) return null;
    const make = (t, src) => { const q = g.createShader(t); g.shaderSource(q, src); g.compileShader(q); return q; }, p = g.createProgram();
    g.attachShader(p, make(g.VERTEX_SHADER, `attribute vec4 a; attribute vec2 b; uniform vec4 at, ph, wd; uniform vec4 col[4]; uniform vec3 tip; uniform vec4 vw; uniform mediump float mode; varying mediump vec3 vc;
      vec2 pos(float t) { float e = (1. - exp(-ph.x * t)) / ph.x; return at.xy + a.xy * at.z * e + vec2(0., ph.y * (t - e) / ph.x); }
      void main() { float T = at.w, life = ph.z * (.8 + a.z * .35), u = T / life, w = wd.x * min(1., .22 + T * 1.9) * (1. - u * u * u) * (.75 + a.z * .4); vec2 head = pos(T), q = head; gl_PointSize = 1.;
        bool off = u >= 1. || head.y > vw.w || (wd.y > .5 && u > .62 && mod(floor(T * 15.) * 7. + a.w * 13., 5.) < 2. + u * 2.);
        vc = u < col[0].a ? col[0].rgb : u < col[1].a ? col[1].rgb : u < col[2].a ? col[2].rgb : col[3].rgb;
        if (mode < .5) { float t = max(0., T - b.x * ph.w * min(1., .35 + u) / 3.); float x = exp(-ph.x * t); vec2 d = a.xy * at.z * x + vec2(0., ph.y * (1. - x) / ph.x); q = pos(t) + vec2(-d.y, d.x) / max(.001, length(d)) * w * .5 * (1. - b.x / 3.4) * b.y; }
        else if (mode < 1.5) { gl_PointSize = w * 1.12 * vw.z; vc = tip; }
        else { float k = .25 + fract(a.w * .37) * 1.5, t = T - k; off = off || t < .1 || mod(a.w, 2.) < .5 || mod(floor(T * 11.) + a.w * 5., 4.) > 1.5; q = pos(max(0., t)) + vec2((a.z - .5) * 9., k * 9.); gl_PointSize = 2.3 * vw.z; vc = tip; }
        gl_Position = off ? vec4(3., 3., 3., 1.) : vec4(q.x * 2. / vw.x - 1., 1. - q.y * 2. / vw.y, 0., 1.); }`));
    g.attachShader(p, make(g.FRAGMENT_SHADER, 'precision mediump float; varying vec3 vc; uniform float mode; void main() { if (mode > .5 && length(gl_PointCoord - .5) > .5) discard; gl_FragColor = vec4(vc, 1.); }'));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('花火 WebGL', g.getProgramInfoLog(p), g.getAttachedShaders(p).map(q => g.getShaderInfoLog(q)).join()); return null; } glAt.replaceWith(v); g.useProgram(p);
    const U = n => g.getUniformLocation(p, n), u = { at: U('at'), ph: U('ph'), wd: U('wd'), col: U('col'), tip: U('tip'), vw: U('vw'), mode: U('mode') }, A = g.getAttribLocation(p, 'a'), B = g.getAttribLocation(p, 'b'), rgb = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16) / 255);
    g.enableVertexAttribArray(A); g.enableVertexAttribArray(B); const MAX = 340, ix = new Uint16Array(MAX * 18); for (let i = 0, o = 0; i < MAX; i++) for (let j = 0; j < 3; j++) { const n = i * 8 + j * 2; ix.set([n, n + 1, n + 2, n + 1, n + 3, n + 2], o); o += 6; }
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); let lost = false; v.addEventListener('webglcontextlost', () => { lost = true; });
    return { v, get ok() { return !lost; }, size(w, h) { v.width = w; v.height = h; g.viewport(0, 0, w, h); }, kill() { const q = g.getExtension('WEBGL_lose_context'); if (q) q.loseContext(); }, free(b) { if (b.vb) g.deleteBuffer(b.vb); },
      draw(L) {
        g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform4f(u.vw, W, H, S, bankY() + cam);
        for (const b of L) {
          if (!b.vb) { const f = new Float32Array(b.d.length * 48); let o = 0; b.d.forEach(([x, y, h], i) => { for (let j = 0; j < 4; j++) for (const s of [1, -1]) { f.set([x, y, h, i, j, s], o); o += 6; } }); b.vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b.vb); g.bufferData(g.ARRAY_BUFFER, f, g.STATIC_DRAW); const q = b.cols.slice(); while (q.length < 4) q.push([2, q[q.length - 1][1]]); b.cc = new Float32Array(q.flatMap(([a, k]) => [...rgb(k), a])); b.tc = rgb(b.tip || PAPER); }
          g.bindBuffer(g.ARRAY_BUFFER, b.vb); g.vertexAttribPointer(A, 4, g.FLOAT, false, 24, 0); g.vertexAttribPointer(B, 2, g.FLOAT, false, 24, 16);
          g.uniform4f(u.at, b.x, b.y + cam, b.R * b.k, b.t); g.uniform4f(u.ph, b.k, b.g, b.life, b.trail); g.uniform4f(u.wd, b.w, b.tw ? 1 : 0, 0, 0); g.uniform4fv(u.col, b.cc); g.uniform3fv(u.tip, b.tc);
          g.uniform1f(u.mode, 0); g.drawElements(g.TRIANGLES, b.d.length * 18, g.UNSIGNED_SHORT, 0);
          if (b.tip || b.glit) { g.vertexAttribPointer(A, 4, g.FLOAT, false, 192, 0); g.vertexAttribPointer(B, 2, g.FLOAT, false, 192, 16); if (b.tip) { g.uniform1f(u.mode, 1); g.drawArrays(g.POINTS, 0, b.d.length); } if (b.glit) { g.uniform1f(u.mode, 2); g.drawArrays(g.POINTS, 0, b.d.length); } }
        }
      } };
  })();
  // 蓋章法：每色先畫好一條頭粗尾細的筆觸和一個圓點。逐顆填路徑在兩千顆時會掉到一格 0.3 秒（量過）
  const INKS = [PAPER, RED, BLUE, GOLD, AMBER, EMBER, GREEN, PINK], stamp = document.createElement('canvas'); stamp.width = 128; stamp.height = INKS.length * 16;
  { const x = stamp.getContext('2d'); INKS.forEach((q, i) => { x.fillStyle = q; x.beginPath(); x.moveTo(0, i * 16 + 7.4); x.lineTo(96, i * 16 + 3); x.lineTo(96, i * 16 + 13); x.lineTo(0, i * 16 + 8.6); x.fill(); x.beginPath(); x.arc(112, i * 16 + 8, 7, 0, PI2); x.fill(); }); }
  const px = [0, 0, 0, 0], py = [0, 0, 0, 0];
  function spot(col, x, y, r) { c.setTransform(S, 0, 0, S, S * x, S * (y + cam)); c.drawImage(stamp, 104, INKS.indexOf(col) * 16, 16, 16, -r * 1.14, -r * 1.14, r * 2.28, r * 2.28); }
  function drawBurst(b) {
    const v = b.R * b.k, N = b.trail > 0.9 ? 4 : b.R > 90 ? 3 : 2; // 拖尾長的才要彎
    for (let i = 0; i < b.d.length; i++) {
      const [dx, dy, h] = b.d[i], life = b.life * (0.8 + h * 0.35), u = b.t / life;
      if (u >= 1 || (b.tw && u > 0.62 && ((Math.floor(b.t * 15) * 7 + i * 13) % 5) < 2 + u * 2)) continue;
      for (let j = 0; j < N; j++) { const t = Math.max(0, b.t - j * b.trail * Math.min(1, 0.35 + u) / (N - 1)), e = (1 - Math.exp(-b.k * t)) / b.k; px[j] = b.x + dx * v * e; py[j] = b.y + dy * v * e + b.g * (t - e) / b.k; }
      if (py[0] > bankY()) continue;
      const row = INKS.indexOf((b.cols.find(q => u < q[0]) || b.cols[b.cols.length - 1])[1]) * 16, w = b.w * (1 - u * u * u) * (0.75 + h * 0.4), sw = 96 / (N - 1);
      for (let j = N - 1; j > 0; j--) { const X = px[j - 1] - px[j], Y = py[j - 1] - py[j], l = Math.hypot(X, Y); if (l < 0.2) continue; c.setTransform(S * X, S * Y, -S * Y / l * w * 1.6, S * X / l * w * 1.6, S * px[j], S * (py[j] + cam)); c.drawImage(stamp, (N - 1 - j) * sw, row, sw, 16, 0, -0.5, 1.02, 1); }
      if (b.tip) spot(b.tip, px[0], py[0], w * 0.62);
      if (b.glit && i % 2) { // 金粉：拖尾經過的地方留下一閃一閃的點
        const g = 0.25 + ((i * 37) % 100) / 100 * 1.5, t = b.t - g; if (t > 0.1 && (Math.floor(b.t * 11) + i * 5) % 4 < 2) { const e = (1 - Math.exp(-b.k * t)) / b.k; spot(PAPER, b.x + dx * v * e + (h - 0.5) * 9, b.y + dy * v * e + b.g * (t - e) / b.k + g * 9, 1.2); }
      }
    }
    c.setTransform(S, 0, 0, S, 0, Math.round(cam * S));
  }

  // ---- 三種花火怎麼開 ----
  const COL = [[RED, GOLD, BLUE], [BLUE, PAPER, RED], [GREEN, GOLD, PINK], [PINK, PAPER, BLUE]];
  const at = (t, f) => jobs.push({ t: now + t, f });
  function kiku(x, y, R, m = 0) {
    const [a, b, q] = COL[m % 4];
    puff({ x, y, R, n: 210, trail: 0.8, w: 3.5, life: 2.7, g: 24, cols: [[0.1, PAPER], [0.46, b], [0.86, a], [1, EMBER]], tip: PAPER, lum: 0.75 });
    puff({ x, y, R: R * 0.5, n: 80, trail: 0.4, w: 3.4, life: 2.1, g: 24, cols: [[0.14, PAPER], [1, q]] });
    if (m % 2) puff({ x, y, R: R * 1.22, n: 44, ring: 0.36, trail: 0.22, w: 3.6, life: 2, g: 24, cols: [[0.12, PAPER], [1, b]] }); // 外面多一圈環
    boom(0.55);
  }
  function palm(x, y, R) { // 椰子：粗粗的幾根往外垂
    puff({ x, y, R, n: 20, trail: 0.95, w: 7.5, life: 2.7, g: 62, cols: [[0.1, PAPER], [0.6, GOLD], [1, AMBER]], tip: PAPER, lum: 0.7, glit: 1 });
    puff({ x, y, R: R * 0.4, n: 40, trail: 0.3, w: 3, life: 1.7, cols: [[0.14, PAPER], [1, RED]] }); boom(0.5);
  }
  function rush(t0, n, gap) { // 連發：左右交叉、越來越高
    for (let i = 0; i < n; i++) send(t0 + i * gap, W * (0.5 + (i % 2 ? 1 : -1) * (0.12 + 0.3 * ((i * 0.37) % 1))), (hub ? 24 : 74 - EX) + (waterY() + EX - (hub ? 24 : 74)) * (0.62 - 0.42 * i / n), (x, y) => (i % 3 === 2 ? palm : kiku)(x, y, (54 + i * 2.4) * big(), i));
  }
  function senrin(x, y, R) {
    puff({ x, y, R, n: 34, trail: 0.35, w: 2, life: 1, g: 14, cols: [[1, AMBER]], lum: 0.4 }); boom(0.45);
    const r = rng(seed++ * 31);
    for (let i = 0; i < 24; i++) { const a = i * 2.39996, d = R * Math.sqrt((i + 0.5) / 24) * (0.95 + r() * 0.15), cc = [RED, BLUE, GOLD, PAPER, GREEN, PINK][i % 6]; at(0.55 + r() * 0.5, () => { puff({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 8, R: R * (0.27 + r() * 0.08), n: 40, trail: 0.3, w: 2.7, life: 1.7, k: 3, g: 20, cols: [[0.16, PAPER], [1, cc]], lum: 0.7 }); if (i % 3 === 0) boom(0.2); }); }
  }
  function willow(x, y, R) { // 柳：細細長長往下垂，一路垂到水面
    puff({ x, y, R, n: 150, k: 2.1, trail: 1.5, w: 3, life: 4, g: 92, cols: [[0.06, PAPER], [0.42, GREEN], [0.78, GOLD], [1, EMBER]], tip: PAPER, tw: 1, lum: 0.85 }); boom(0.6);
  }
  function fish(x, y, R, col, flip, turn, lace = PAPER) { // 型物：炸開是一隻金魚
    const o = { x, y, R: R * 1.02, flip, turn, k: 3, trail: 0.1, life: 3.1, g: 14 }, w = Math.max(3.2, R * 0.062);
    puff({ ...o, pts: FISH.fin, w: w * 0.8, cols: [[0.08, PAPER], [0.7, lace], [1, col]], tip: lace }); puff({ ...o, pts: FISH.body, w, cols: [[0.08, PAPER], [1, col]], tip: col, lum: 0.8 });
    const ex = 0.6, ey = -0.13; puff({ ...o, pts: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [ex + a * 0.028, ey + b * 0.028]), w: w * 1.5, cols: [[1, PAPER]], tip: PAPER }); boom(0.55);
  }
  function crown(x, y, R) { // 尺玉：金絲往下垂到河面
    puff({ x, y, R, n: 300, k: 2, trail: 1.45, w: 3.7, life: 5.4, g: 78, glit: 1, cols: [[0.05, PAPER], [0.5, GOLD], [0.8, AMBER], [1, EMBER]], tip: PAPER, tw: 1, lum: 1.25 });
    puff({ x, y, R: R * 0.62, n: 120, trail: 0.5, w: 3.8, life: 2.5, g: 26, cols: [[0.1, PAPER], [0.55, BLUE], [1, PAPER]] });
    puff({ x, y, R: R * 0.3, n: 60, trail: 0.3, w: 3.8, life: 2.1, g: 26, cols: [[0.1, PAPER], [1, RED]] });
    boom(1); at(1.7, () => crackle(2.2));
  }
  function tail(n, fan, col) { puff({ x: BOAT, y: waterY() + 14, R: 250 * big(), n, fan, k: 1.5, g: 250 * big(), life: 2, trail: 0.5, w: 4.4, cols: [[0.35, PAPER], [1, col]], tip: PAPER, lum: 0.45 }); boom(0.3); }
  const send = (t, x, y, f) => at(t, () => { shells.push({ x0: BOAT, x, y, t: 0, f }); whistle(); });
  // ev：open 開場、main 最大那發開完（回 true＝這一場有你的打賞）、end 演完
  function perform(id, ev) {
    const z = big(), top = h => hub ? 24 + (waterY() - 24) * h : 74 - EX + (waterY() + EX - 74) * h, k = KINDS.findIndex(x => x.id === id), K = KINDS[k];
    show = { t: 0, end: K.end, ev };
    at(0.15, () => ev.open && ev.open());
    let main;
    if (k === 0) { at(0.1, () => tail(5, 0.8, GOLD)); send(0.2, 110, top(0.45), (x, y) => kiku(x, y, 78 * z, 1)); send(1.2, 200, top(0.6), (x, y) => palm(x, y, 74 * z)); send(0.8, 285, top(0.38), (x, y) => kiku(x, y, 82 * z, 2)); send(1.7, 195, top(0.3), (x, y) => kiku(x, y, 146 * z, 0)); main = 4.2; }
    else if (id === 'yanagi') { at(0.1, () => tail(7, 1, GREEN)); send(0.6, 96, top(0.42), (x, y) => willow(x, y, 88 * z)); send(1.3, 298, top(0.36), (x, y) => willow(x, y, 96 * z)); send(2.6, 196, top(0.22), (x, y) => willow(x, y, 176 * z)); main = 5.6; }
    else if (id === 'kingyo') { at(0.2, () => tail(5, 0.8, RED)); send(0.5, 104, top(0.5), (x, y) => fish(x, y, 62 * z, RED, 1, -0.12)); send(1.2, 292, top(0.4), (x, y) => fish(x, y, 66 * z, GOLD, -1, -0.1)); send(2, 116, top(0.24), (x, y) => fish(x, y, 70 * z, PINK, 1, 0.1)); send(2.7, 288, top(0.66), (x, y) => fish(x, y, 58 * z, BLUE, -1, 0.1)); send(4.3, 196, top(0.38), (x, y) => { fish(x, y, 160 * z, RED, 1, -0.08, GOLD); puff({ x, y, R: 205 * z, n: 70, ring: 0.9, trail: 0.2, w: 3, life: 2.2, g: 18, cols: [[0.1, PAPER], [1, BLUE]] }); }); main = 7.4; }
    else if (id === 'senrin') { at(0.2, () => tail(7, 1.1, RED)); send(0.9, 95, top(0.5), (x, y) => kiku(x, y, 66 * z, 3)); send(1.2, 300, top(0.5), (x, y) => kiku(x, y, 66 * z, 1)); send(2.1, 130, top(0.3), (x, y) => senrin(x, y, 92 * z)); send(2.7, 275, top(0.26), (x, y) => senrin(x, y, 92 * z)); send(3.7, 200, top(0.38), (x, y) => senrin(x, y, 150 * z)); send(4.1, 70, top(0.62), (x, y) => palm(x, y, 70 * z)); send(4.1, 320, top(0.62), (x, y) => palm(x, y, 70 * z)); main = 7; }
    else {
      at(0.2, () => tail(7, 1, GOLD)); at(0.9, () => tail(11, 1.7, RED));
      rush(1.3, 11, 0.24); send(4.1, 195, top(0.3), (x, y) => senrin(x, y, 128 * z)); at(4.6, () => tail(13, 1.9, GOLD));
      send(6.9, 195, top(0.36), (x, y) => crown(x, y, 208 * z)); // 先停一拍再送最大的
      send(7.7, 74, top(0.56), (x, y) => palm(x, y, 96 * z)); send(7.85, 318, top(0.56), (x, y) => palm(x, y, 96 * z)); at(9.9, () => { falls = 3.8; light = 0.95; crackle(3); }); main = 12.6;
    }
    at(main, () => gifts(K, !!(ev.main && ev.main())));
  }
  // 打賞用小降落傘飄下來：大的那個是你的，點一下接住，沒點到落地也算領到
  function gifts(K, mine) {
    if (hub) return; // 窗景的降落傘飄進店裡，由主頁自己畫
    const n = Math.min(26, Math.round(K.seats / 4)), y = (waterY() - EX) * 0.4;
    for (let i = 0; i < n; i++) chutes.push({ x: 20 + Math.random() * (W - 40), y: y - Math.random() * 90, v: 72 + Math.random() * 40, p: Math.random() * 6, z: 0.55 + Math.random() * 0.2, t: -Math.random() * 1.6, end: waterY() + 40 + Math.random() * 60 });
    if (mine) chutes.push({ x: 190, y: y + 10, v: 74, p: 0, z: 1.5, t: -0.2, end: bankY() - 4, mine: true });
  }
  function catchIt(q) { if (q.dead) return; q.dead = true; if (o.caught) o.caught(); pops.push({ x: q.x, y: q.y, t: 0 }); }
  function drawChute(q) {
    const s = Math.sin(now * 1.7 + q.p); c.save(); c.translate(q.x + s * 9, q.y); c.rotate(s * 0.13); c.scale(q.z, q.z);
    c.strokeStyle = PAPER; c.lineWidth = 0.9; c.beginPath(); [-13, -4.5, 4.5, 13].forEach(a => { c.moveTo(a, 0); c.lineTo(0, 19); }); c.stroke();
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? PAPER : RED; c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(-15 + i * 8, -12, -14 + i * 7, 0); c.quadraticCurveTo(-10.5 + i * 7, -3, -7 + i * 7, 0); c.quadraticCurveTo(-7 + i * 8, -12, 0, -13); c.fill(); }
    if (q.mine) { c.fillStyle = '#a5332a'; c.fillRect(-7, 18, 14, 18); c.fillStyle = GOLD; c.fillRect(-7, 22, 14, 2.5); } else { c.fillStyle = GOLD; c.beginPath(); c.moveTo(-4, 18); c.lineTo(4, 18); c.lineTo(7, 25); c.lineTo(-7, 25); c.fill(); }
    c.restore();
  }

  // ---- 夜景畫兩張：平常的、被花火照亮的。炸開時把亮的那張疊上去 ----
  // 跟主頁同一套版畫：平塗、墨邊、刀刻的邊，只用墨、紙、亮藍、珊瑚紅、黃（2026-12-31 使用者說原本的寫實夜景「好像不是現在的風格」）
  const VK = '#29211f', VP = '#eae3d0', VU = '#3d55c2', VS = '#ff7d6a', VY = '#f6c453', VR = '#b8392d';
  const hsh = n => { const t = Math.sin(n * 12.9898) * 43758.5453; return t - Math.floor(t); };
  // 刀刻的邊：每條邊切成小段，稍微歪一點
  function chip(x, p, col, line = 0, seed = 1, k = 1.1) {
    x.beginPath(); let m = seed * 97; p.forEach((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let j = 0; j < n; j++) { m++; x.lineTo(a[0] + (b[0] - a[0]) * j / n + (hsh(m) - 0.5) * k * 2, a[1] + (b[1] - a[1]) * j / n + (hsh(m + 0.5) - 0.5) * k * 2); } }); x.closePath();
    if (line) { x.lineJoin = 'round'; x.strokeStyle = VK; x.lineWidth = line * 2; x.stroke(); } x.fillStyle = col; x.fill();
  }
  const rect = (x, a, b, w, h, col, line, seed) => chip(x, [[a, b], [a + w, b], [a + w, b + h], [a, b + h]], col, line, seed);
  const round = (x, a, b, rx, ry, col, line, seed) => chip(x, Array.from({ length: 22 }, (_, i) => [a + Math.cos(i / 22 * PI2) * rx, b + Math.sin(i / 22 * PI2) * ry]), col, line, seed, 0.6);
  function lampion(x, a, b, r, col) { round(x, a, b, r, r * 1.25, col, 2.2, a); rect(x, a - r * 0.6, b - r * 1.5, r * 1.2, r * 0.36, VK); rect(x, a - r * 0.6, b + r * 1.14, r * 1.2, r * 0.36, VK); cut(x, a - r * 0.8, b - r * 0.3, a + r * 0.8, b - r * 0.3, 0.8, 1.6, VK); cut(x, a - r * 0.8, b + r * 0.4, a + r * 0.8, b + r * 0.4, 0.8, 1.6, VK); }
  function scene(x, L) {
    const wy = waterY(), by = bankY(), sky = L ? VU : '#2b3b8f', low = L ? '#5a70d8' : '#3247a6';
    x.fillStyle = sky; x.fillRect(0, -EX, W, H + EX);
    chip(x, [[-9, wy * 0.72], [60, wy * 0.66], [150, wy * 0.71], [230, wy * 0.65], [330, wy * 0.7], [400, wy * 0.66], [400, H], [-9, H]], low, 0, 3, 1.6);
    for (let i = 0; i < 16; i++) { const a = hsh(i) * W, b = hsh(i + 40) * (wy * 0.55 + EX) - EX, r = 1.6 + hsh(i + 80) * 1.4; cut(x, a - r * 2, b, a + r * 2, b, 0.4, 0.4, VP); dot(x, a, b, r, VP); }
    chip(x, [[-9, wy - 34], [50, wy - 66], [120, wy - 92], [190, wy - 58], [260, wy - 78], [330, wy - 50], [400, wy - 74], [400, wy + 9], [-9, wy + 9]], L ? '#2b3b8f' : '#202c70', 0, 5, 1.5);
    { // 五重塔：墨色大剪影，一層一條紅簷
      const cx = 72, b0 = wy - 4; for (let i = 0; i < 5; i++) { const w = 58 - i * 7, y = b0 - i * 31; rect(x, cx - w * 0.32, y - 25, w * 0.64, 27, VK, 0, i + 9); [-1, 1].forEach(s => rect(x, cx + s * w * 0.15 - 3, y - 14, 6, 9, VY, 0, i)); chip(x, [[cx - w * 0.76, y - 20], [cx - w * 0.4, y - 27], [cx - w * 0.3, y - 36], [cx + w * 0.3, y - 36], [cx + w * 0.4, y - 27], [cx + w * 0.76, y - 20]], VR, 2.4, i + 20, 0.7); }
      cut(x, cx, b0 - 158, cx, b0 - 194, 5, 2, VK); [0, 1, 2].forEach(i => rect(x, cx - 6 + i, b0 - 170 - i * 7, 12 - i * 2, 2.6, VK));
    }
    [[132, 44, 34], [180, 34, 25], [218, 50, 38], [272, 40, 28], [316, 46, 40], [364, 44, 30]].forEach(([a, w, h], i) => { rect(x, a - w / 2, wy - h, w, h + 6, VK, 0, i + 30); chip(x, [[a - w / 2 - 7, wy - h + 2], [a - w / 2 + 6, wy - h - 12], [a + w / 2 - 6, wy - h - 12], [a + w / 2 + 7, wy - h + 2]], VK, 0, i + 40); rect(x, a - w * 0.28, wy - h + 9, 8, 9, VY, 0, i); if (i % 2) rect(x, a + w * 0.1, wy - h + 9, 8, 9, VS, 0, i); });
    x.fillStyle = L ? '#2f45a4' : '#1f2a68'; x.fillRect(0, wy, W, H - wy);
    for (let i = 0; i < 26; i++) { const b = wy + 12 + hsh(i + 7) * (by - wy + 26), a = hsh(i + 60) * W, w = 24 + hsh(i + 90) * 50; cut(x, a, b, a + w * 0.4, b + 1, 0.4, 2.6 + (b - wy) * 0.02, i % 5 ? low : VP); cut(x, a + w * 0.4, b + 1, a + w, b, 2.6 + (b - wy) * 0.02, 0.4, i % 5 ? low : VP); }
    { // 紅色大橋
      const red = L ? '#e0503f' : VR, arc = (d, y0) => { const q = []; for (let a = -12; a <= W + 12; a += 13) q.push([a, deckY(a) + y0]); return q.concat(q.slice().reverse().map(([a, b]) => [a, b + d])); };
      for (let a = 22; a < W; a += 86) { rect(x, a, deckY(a) + 4, 13, wy + 36 - deckY(a), red, 2.4, a); rect(x, a - 7, wy + 12, 27, 6, red, 2.2, a); }
      [[34, '#5c7bd9'], [68, VS], [104, VP], [150, VY], [176, VS], [228, VP], [262, '#5c7bd9'], [306, VY], [352, VS]].forEach(([a, col], i) => { const y = deckY(a) - 6, h = 17 + i % 3 * 3; chip(x, [[a - 8, y], [a - 7, y - h * 0.7], [a, y - h], [a + 7, y - h * 0.7], [a + 8, y]], L ? col : VK, L ? 1.8 : 0, a, 0.5); round(x, a, y - h - 4, 6, 6.4, VK, 0, a); });
      chip(x, arc(11, 0), red, 2.6, 60, 0.6); chip(x, arc(4.5, -15), red, 2, 61, 0.5); for (let a = 8; a < W; a += 32) rect(x, a, deckY(a) - 14, 4.5, 15, red, 1.6, a);
      for (let a = 26; a < W; a += 56) lampion(x, a, deckY(a) + 25, 7, VY);
    }
    { // 屋形船一艘、放花火的船一艘
      const a = 116, b = wy + 70; rect(x, a - 48, b - 21, 96, 21, VY, 2.4, 70); for (let i = 0; i < 5; i++) { rect(x, a - 44 + i * 21, b - 20, 3.5, 20, VK); round(x, a - 33 + i * 20, b - 7, 5, 6, VK, 0, i); } chip(x, [[a - 62, b - 18], [a - 46, b - 35], [a + 46, b - 35], [a + 62, b - 18]], VS, 2.4, 71); chip(x, [[a - 74, b - 3], [a + 82, b - 7], [a + 58, b + 14], [a - 54, b + 14]], VK, 0, 72);
      chip(x, [[BOAT - 50, wy + 20], [BOAT + 50, wy + 20], [BOAT + 36, wy + 36], [BOAT - 36, wy + 36]], VK, 0, 73); [-24, 0, 24].forEach((q, i) => rect(x, BOAT + q - 5, wy + 4, 10, 18, [VS, VP, VY][i], 2, i + 74));
    }
  }
  const smock = [VS, '#f6c453', '#eae3d0', '#5c7bd9', '#b8392d', '#7fae8a'];
  function back(x, a, b, s, i, L) { // 背影：一塊和服、一條腰帶、一顆頭
    const col = L ? smock[i % 6] : ['#a84f49', '#a58238', '#9d9788', '#3b509c', '#7a2b25', '#547560'][i % 6], T = (p, c, l, q) => chip(x, p.map(([u, v]) => [a + u * s, b + v * s]), c, l, q, 0.7), obi = [VK, VR, VU, VY, VP, VK][i % 6];
    T([[-22, 90], [-22, 24], [-16, 13], [-6, 9], [6, 9], [16, 13], [22, 24], [22, 90]], col, 2.8, i + 100); T([[-22, 44], [22, 44], [22, 59], [-22, 59]], obi, 0, i + 110); if (i % 3 === 0) { T([[-12, 40], [-2, 48], [-2, 56], [-13, 62]], obi, 2, i + 111); T([[12, 40], [2, 48], [2, 56], [13, 62]], obi, 2, i + 112); }
    if (i % 3 === 1) for (let j = 0; j < 3; j++) cut(x, a + (-13 + j * 13) * s, b + 18 * s, a + (-13 + j * 13) * s, b + 42 * s, 2.4, 2.4, VK); if (i % 3 === 2) [[-11, 24], [4, 30], [13, 21], [-3, 38]].forEach(([u, v]) => dot(x, a + u * s, b + v * s, 2.9 * s, obi));
    rect(x, a - 4.5 * s, b + 3 * s, 9 * s, 9 * s, '#e8b48c', 0, i); round(x, a, b - 6 * s, 11 * s, 12 * s, VK, 0, i + 120);
    if (i % 4 === 0) { round(x, a, b - 21 * s, 6.5 * s, 6 * s, VK, 0, i); cut(x, a + 3 * s, b - 22 * s, a + 17 * s, b - 27 * s, 3, 2, VS); dot(x, a + 17 * s, b - 27 * s, 3.4 * s, VS); } if (i % 4 === 1) rect(x, a - 11 * s, b - 11 * s, 22 * s, 5 * s, VP, 0, i); if (i % 4 === 2) [-1, 1].forEach(q => round(x, a + q * 11 * s, b - 2 * s, 5.4 * s, 5.4 * s, VK, 0, i));
    if (i % 4 === 3) { cut(x, a + 20 * s, b + 30 * s, a + 25 * s, b - 4 * s, 7, 4, VK); round(x, a + 26 * s, b - 14 * s, 11 * s, 11 * s, VP, 2.4, i); round(x, a + 26 * s, b - 14 * s, 5.6 * s, 5.6 * s, VS, 0, i); }
  }
  function folk(x, L) {
    const by = bankY(); chip(x, [[-9, by + 12], [90, by + 5], [200, by + 11], [300, by + 4], [400, by + 10], [400, H + 40], [-9, H + 40]], L ? '#c79a5b' : '#7d6448', 2.6, 90, 1.5);
    { const a = 322, b = by + 40; [-52, 47].forEach(q => rect(x, a + q, b - 92, 5, 110, VK)); rect(x, a - 47, b - 60, 94, 36, VY, 2.4, 91); rect(x, a - 50, b - 24, 100, 60, VR, 2.6, 92); round(x, a - 6, b - 45, 9, 10, VK, 0, 93); rect(x, a - 16, b - 54, 20, 4.5, VP); rect(x, a - 18, b - 36, 25, 12, VK); [22, 36].forEach(q => round(x, a + q, b - 28, 6, 4, VP, 2, q));
      for (let i = 0; i < 6; i++) { const u = a - 60 + i * 20; chip(x, [[u + 5 - i * 0.6, b - 98], [u + 24 - i * 0.8, b - 98], [u + 20, b - 70], [u + 15, b - 63], [u + 5, b - 63], [u, b - 70]], i % 2 ? VP : VS, 2.2, i + 94); } lampion(x, a - 58, b - 46, 10, VS); lampion(x, a + 58, b - 46, 10, VS); }
    [[14, 1], [56, 4], [100, 2], [146, 3], [190, 0], [236, 5], [284, 2]].forEach(([a, i], j) => back(x, a, by + 34 + (j % 2) * 7, 0.86, i + j, L));
    [[34, 0], [106, 7], [176, 2], [248, 9], [318, 1], [374, 10]].forEach(([a, i], j) => back(x, a, by + 92 + (j % 2) * 12, 1.42, i, L));
  }
  function size() {
    const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); if (!r.width) return;
    H = W * r.height / r.width; S2 = r.width * d / W; S = r.width * Math.min(1.5, d) / W; EX = hub ? 0 : 128; P = hub ? Math.min(74, H * 0.24) - 158 : 214 * W / r.width - 40; // 面板收起來時，前排的人要蓋到底
    [fx, over].forEach(v => { v.width = Math.round(W * S); v.height = Math.round(H * S); }); if (GL) GL.size(fx.width, fx.height);
    [[dark, scene, 0], [lit, scene, 1], [crowdD, folk, 0], [crowdL, folk, 1]].forEach(([v, f, L]) => { v.width = Math.round(W * S2); v.height = Math.round((H + EX) * S2); v.style.height = `${(H + EX) / H * 100}%`; const x = v.getContext('2d'); x.setTransform(S2, 0, 0, S2, 0, EX * S2); f(x, L); });
  }
  // ---- 聲音：全用雜訊過濾，音量跟著遊戲設定 ----
  let cheer = 0;
  function hiss(type, f0, f1, t0, len, vol, q = 0.7) {
    const a = o.sound && o.sound(), ac = a && a.ac; if (!ac || ac.state !== 'running' || a.vol <= 0) return;
    try {
      if (!buf || buf.sampleRate !== ac.sampleRate) { buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0; vol *= a.vol;
      n.buffer = buf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      n.connect(f); f.connect(g); g.connect(ac.destination); n.start(t, Math.random() * 2); n.stop(t + len + 0.05);
    } catch (_) {}
  }
  const boom = v => { cheer = Math.max(cheer, v); hiss('lowpass', 1400, 60, 0, 0.35 + v * 0.5, 0.9 * v); hiss('lowpass', 220, 40, 0.02, 0.9 + v * 1.3, 0.9 * v); hiss('lowpass', 400, 50, 0.38, 1.2 + v, 0.22 * v); if (v > 0.9 && o.buzz) o.buzz([60, 40, 120]); }; // 第三下是對岸的回音
  const whistle = () => hiss('bandpass', 800, 2300, 0, 1.2, 0.07, 7);
  const crackle = len => { for (let i = 0; i < len * 13; i++) hiss('highpass', 3200, 5200, Math.random() * len, 0.05, 0.05 + Math.random() * 0.06); };

  // ---- 每一格 ----
  function frame(ms) {
    if (dead) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms;
    if (!cv.isConnected || !cv.clientWidth) { if ((lostAt += dt) > 1.5) { const f = o.gone; destroy(); if (f) f(); } return; } // 主頁重畫時會先拆下來再裝回去
    lostAt = 0; if (o.hold && o.hold()) return; now += dt;
    jobs = jobs.filter(j => { if (j.t > now) return true; j.f(); return false; });
    if (show && (show.t += dt) > show.end) { const f = show.ev.end; show = null; if (f) f(); if (dead) return; }
    if (o.still) light = Math.min(light, 0.3); // 開了減少動態：不閃、鏡頭不動
    light = Math.max(0, light - dt * (light > 0.7 ? 1.1 : 0.42)); const L = Math.min(1, light);
    const wide = cv.clientWidth / W, layer = (a, b, dy = 0) => { const y = `translateY(${((cam - EX + dy) * wide).toFixed(1)}px)`; a.style.transform = b.style.transform = y; b.style.opacity = L.toFixed(3); };
    const up = show ? EX : 0; cam += (up - cam) * (o.still ? 1 : Math.min(1, dt * 4)); if (Math.abs(up - cam) < 0.3) cam = up; if (hub) cam = 0;
    layer(dark, lit); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, fx.width, fx.height); c.setTransform(S, 0, 0, S, 0, Math.round(cam * S));
    const wy = waterY(), by = bankY();
    if (smoke.length > 9) smoke.splice(0, smoke.length - 9);
    for (const m of smoke) { m.t += dt; const u = m.t / 5, a = Math.min(1, m.t * 1.3 - 0.3) * (1 - u) * 0.34; if (a <= 0) continue; c.globalAlpha = a; for (let i = 0; i < 5; i++) { const w = m.R * (0.9 + ((i * 0.61 + m.s) % 1) * 0.9) * (1 + u * 0.5), x = m.x + m.t * 12 + Math.sin(i * 2.4 + m.s) * m.R * 0.45, y = m.y + (i - 2) * m.R * 0.2 + m.t * 4; cut(c, x - w / 2, y, x + w * 0.1, y + 1, 1, m.R * 0.17, L > 0.3 ? '#5a70d8' : '#3247a6'); cut(c, x + w * 0.1, y + 1, x + w / 2, y, m.R * 0.17, 1, L > 0.3 ? '#5a70d8' : '#3247a6'); } c.globalAlpha = 1; }
    smoke = smoke.filter(m => m.t < 5);
    for (let i = 0; i < 9; i++) { // 放水燈，慢慢往下游漂
      const x = ((i * 53 + now * (3 + i % 3)) % (W + 40)) - 20, y = wy + 40 + (i * 29) % 46 + Math.sin(now * 1.4 + i) * 1.2, z = 0.7 + (y - wy) / 120; c.fillStyle = '#e8604a'; c.fillRect(x - 5 * z, y - 9 * z, 10 * z, 9 * z); c.fillStyle = GOLD; c.fillRect(x - 3.2 * z, y - 7.4 * z, 6.4 * z, 6 * z); for (let j = 1; j < 4; j++) cut(c, x - 4 * z + Math.sin(now * 3 + j + i) * 2, y + j * 4, x + 4 * z, y + j * 4, 0.6, 1.8, '#c98a3e'); }
    // 水面倒影：一段一段的橫筆，跟著花火的位置和大小
    for (const b of bursts.filter(b => b.R >= 40 && !b.fan).slice(-9)) { const f = Math.max(0, 1 - b.t / b.life); if (b.R < 40 || b.fan || f <= 0) continue; const main = (b.cols.find(q => b.t / b.life < q[0]) || b.cols[0])[1]; for (let i = 0; i < 13; i++) { const u = i / 13, w = b.R * (1.25 - u * 0.5) * f * (0.6 + 0.4 * Math.sin(i * 4.1 + now * 6)), x = b.x + Math.sin(i * 2.3 + now * 4) * 9; cut(c, x - w / 2, wy + 6 + i * 7, x + w / 2, wy + 6 + i * 7, 0.6, 1.4 + u * 2, main); } }
    if (falls > 0) { falls -= dt; const v = Math.min(1, falls * 1.4, (3.6 - falls) * 2); for (let i = 0; i < 98; i++) { const x = 2 + i * 4, y0 = deckY(x) + 8, h = (46 + 26 * Math.sin(i * 12.9 + Math.floor(now * 14) * 3.1)) * v; cut(c, x, y0, x + Math.sin(i * 3 + now * 9) * 1.6, y0 + h, 2.2, 0.5, i % 3 ? GOLD : PAPER); if (i % 2) dot(c, x + Math.sin(i * 7 + now * 20) * 3, y0 + h + 4 * Math.sin(now * 17 + i), 1.1, PAPER); } if (light < 0.55 * v) light = 0.55 * v; }
    for (const s of shells) { s.t += dt; const u = Math.min(1, s.t / 1.35), P2 = q => { const e = 1 - Math.pow(1 - q, 2); return [s.x0 + (s.x - s.x0) * e + Math.sin(q * 26) * 2.2, wy + 10 + (s.y - wy - 10) * e]; }; if (u >= 1) { s.dead = true; s.f(s.x, s.y); continue; } let a = P2(u); for (let j = 1; j < 9; j++) { const q = P2(Math.max(0, u - j * 0.022)); cut(c, q[0], q[1], a[0], a[1], 4 - j * 0.45, 4.4 - j * 0.45, j < 3 ? PAPER : j < 6 ? GOLD : AMBER); a = q; } }
    shells = shells.filter(s => !s.dead);
    for (const b of bursts) { b.t += dt; if (b.t < 0.07) dot(c, b.x, b.y, b.R * 0.13, PAPER); }
    if (GL && GL.ok) { if (bursts.length || GL.used) GL.draw(bursts); GL.used = bursts.length > 0; } else bursts.forEach(drawBurst);
    bursts = bursts.filter(b => { if (b.t < b.life * 1.16) return true; if (GL) GL.free(b); return false; });
    chutes.forEach(q => { if ((q.t += dt) < 0) return; q.y += q.v * dt * (q.mine ? 1 : 1.5); if (!q.mine) drawChute(q); if (q.y > q.end) { if (q.mine) catchIt(q); q.dead = true; } });
    cheer = Math.max(0, cheer - dt * 1.4); layer(crowdD, crowdL, 5 - 7 * Math.sin(Math.min(1, cheer) * Math.PI) * Math.min(1, cheer + 0.3)); // 大朵炸開，人群跟著一動
    if (overUsed || pops.length || chutes.some(q => q.mine)) drawTo(oc, () => {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, over.width, over.height); c.setTransform(S, 0, 0, S, 0, Math.round(cam * S)); overUsed = pops.length > 0 || chutes.some(q => q.mine);
      chutes.forEach(q => { if (q.mine && q.t > 0 && !q.dead) { drawChute(q); if (q.t < 2.4) word(o.word || '', q.x, q.y - 32, 20, PAPER); } }); chutes = chutes.filter(q => !q.dead);
      for (const p of pops) { p.t += dt; word(`+${o.tip}`, p.x, p.y - 40 * Math.min(1, p.t * 1.6), 26, GOLD); } pops = pops.filter(p => p.t < 1.1);
    });
    chutes = chutes.filter(q => !q.dead);
  }
  function word(s, x, y, z, col) { c.font = `800 ${z}px "Shippori Mincho B1", "Noto Serif TC", serif`; c.textAlign = 'center'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }

  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.width * W - cam, q = chutes.find(q => q.mine && q.t > 0 && Math.hypot(q.x - x, q.y + 10 - y) < 64); if (q) catchIt(q); });
  const chute = v => { const x = v.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 99, 99); drawTo(x, () => drawChute({ x: 45, y: 34, p: -now * 1.7, z: 1.9, mine: true })); };
  const eye = window.ResizeObserver ? new ResizeObserver(size) : null; if (eye) eye.observe(cv);
  function destroy() { if (dead) return; dead = true; show = null; jobs = []; if (eye) eye.disconnect(); if (GL) GL.kill(); cv.replaceChildren(); }
  size(); requestAnimationFrame(frame);
  return { perform, destroy, chute, get idle() { return !show; }, get chutes() { return chutes; }, get sparks() { return bursts.reduce((a, b) => a + b.d.length, 0); } };
  }
  window.SHOWA_HANABI = { create, ball };
})();
