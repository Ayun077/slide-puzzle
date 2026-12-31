// 請大家看花火的演出（遊戲用 SHOWA_HANABI.create 開一個舞台）：主頁那扇窗（hub）和整頁大畫面共用；要看到花火才下載
// 誰付錢、誰領、加成多久都在 game.js；這裡只管畫和聲音。文字由外面給。示範頁 design/hanabi-all.js 是搬過來之前的版本
(() => {
  const W = 390, PI2 = Math.PI * 2;
  const INK = '#29211f', PAPER = '#eae3d0', RED = '#ff7d6a', BLUE = '#a9b8ff', GOLD = '#f6c453', AMBER = '#f0a03c', EMBER = '#b8392d', GREEN = '#a8e0b4', PINK = '#ffb9ac';
  const KINDS = [['kiku', 30, 8.6], ['yanagi', 45, 11.4], ['senrin', 60, 9.6], ['kingyo', 90, 11.4], ['shaku', 120, 19]].map(([id, seats, end]) => ({ id, seats, end }));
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
  let jobs = [], shells = [], bursts = [], chutes = [], pops = [];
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
    const r = rng(seed++ * 7919), d = [], rot = r() * 9, tilt = r() * 0.5;
    if (hub) o = { ...o, n: Math.round(o.n * 0.55) };
    if (!(GL && GL.ok) && o.n > 60) o = { ...o, n: Math.min(260, Math.round(o.n * 0.45)), w: o.w * 1.6 };
    for (let i = 0; i < o.n; i++) {
      if (o.fan) { const a = -Math.PI / 2 + (i / (o.n - 1) - 0.5) * o.fan; d.push([Math.cos(a) * (0.85 + r() * 0.25), Math.sin(a) * (0.85 + r() * 0.25), r()]); continue; }
      const z = o.ring ? 0 : 1 - 2 * (i + 0.5) / o.n, q = Math.sqrt(1 - z * z), p = i * 2.39996 + rot, m = 0.93 + r() * 0.14; // 點平均灑在球面上，正面看才有厚度
      const X = q * Math.cos(p) * m, Y = q * Math.sin(p) * m; d.push([X, Y * (o.ring || Math.cos(tilt)) - z * m * Math.sin(tilt), r()]);
    }
    bursts.push({ k: 2, g: 34, life: 3.6, trail: 0.62, w: 1.9, t: 0, ...o, d }); if (hub) { const b = bursts[bursts.length - 1]; b.w *= 0.72; b.g *= 0.5; b.swim = (b.swim || 0) * 0.5; } light = Math.max(light, o.lum || 0);
  }
  // 火花位置是公式，整批交給顯示卡算：一顆 = 6 段的筆觸（14 個點）＋頭上的圓點＋金粉。不支援 WebGL 才用下面的蓋章法
  const GL = (() => {
    const v = document.createElement('canvas'), g = v.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!g) return null;
    const make = (t, src) => { const q = g.createShader(t); g.shaderSource(q, src); g.compileShader(q); return q; }, p = g.createProgram();
    g.attachShader(p, make(g.VERTEX_SHADER, `attribute vec4 a; attribute vec2 b; uniform vec4 at, ph, wd; /* wd：粗細、熄滅前閃、會不會游 */ uniform vec4 col[4]; uniform vec3 tip; uniform vec4 vw; uniform mediump float mode; varying mediump vec3 vc;
      vec2 pos(float t) { float e = (1. - exp(-ph.x * t)) / ph.x; return at.xy + a.xy * at.z * e + vec2(0., ph.y * (t - e) / ph.x) + wd.z * smoothstep(.2, 1.3, t) * vec2(sin(t * (2.6 + a.z * 2.) + a.w * 1.7), .8 * cos(t * (2.2 + a.z * 1.8) + a.w * 2.9)); }
      void main() { float T = at.w, life = ph.z * (.8 + a.z * .35), u = T / life, w = wd.x * min(1., .22 + T * 1.9) * (1. - u * u * u) * (.75 + a.z * .4); vec2 head = pos(T), q = head; gl_PointSize = 1.;
        bool off = u >= 1. || head.y > vw.w || (wd.y > .5 && u > .62 && mod(floor(T * 15.) * 7. + a.w * 13., 5.) < 2. + u * 2.);
        vc = u < col[0].a ? col[0].rgb : u < col[1].a ? col[1].rgb : u < col[2].a ? col[2].rgb : col[3].rgb;
        if (mode < .5) { float t = max(0., T - b.x * ph.w * min(1., .35 + u) / 6.); vec2 d = pos(t + .012) - pos(max(0., t - .012)); q = pos(t) + vec2(-d.y, d.x) / max(.001, length(d)) * w * .5 * (b.x < .5 ? .5 : 1.15 - b.x / 5.8) * b.y; vc = mix(vc, vc * vec3(.5, .28, .32) + vec3(.05, .02, .06), b.x * .14); }
        else if (mode < 1.5) { gl_PointSize = w * 1.12 * vw.z; vc = tip; }
        else { float k = .25 + fract(a.w * .37) * 1.5, t = T - k; off = off || t < .1 || mod(a.w, 2.) < .5 || mod(floor(T * 11.) + a.w * 5., 4.) > 1.5; q = pos(max(0., t)) + vec2((a.z - .5) * 9., k * 9.); gl_PointSize = 2.3 * vw.z; vc = tip; }
        gl_Position = off ? vec4(3., 3., 3., 1.) : vec4(q.x * 2. / vw.x - 1., 1. - q.y * 2. / vw.y, 0., 1.); }`));
    g.attachShader(p, make(g.FRAGMENT_SHADER, 'precision mediump float; varying vec3 vc; uniform float mode; void main() { if (mode > .5 && length(gl_PointCoord - .5) > .5) discard; gl_FragColor = vec4(vc, 1.); }'));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('花火 WebGL', g.getProgramInfoLog(p), g.getAttachedShaders(p).map(q => g.getShaderInfoLog(q)).join()); return null; } glAt.replaceWith(v); g.useProgram(p);
    const U = n => g.getUniformLocation(p, n), u = { at: U('at'), ph: U('ph'), wd: U('wd'), col: U('col'), tip: U('tip'), vw: U('vw'), mode: U('mode') }, A = g.getAttribLocation(p, 'a'), B = g.getAttribLocation(p, 'b'), rgb = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16) / 255);
    g.enableVertexAttribArray(A); g.enableVertexAttribArray(B); const MAX = 4600, ix = new Uint16Array(MAX * 36); for (let i = 0, o = 0; i < MAX; i++) for (let j = 0; j < 6; j++) { const n = i * 14 + j * 2; ix.set([n, n + 1, n + 2, n + 1, n + 3, n + 2], o); o += 6; }
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); let lost = false; v.addEventListener('webglcontextlost', () => { lost = true; });
    return { v, get ok() { return !lost; }, size(w, h) { v.width = w; v.height = h; g.viewport(0, 0, w, h); }, kill() { const q = g.getExtension('WEBGL_lose_context'); if (q) q.loseContext(); }, free(b) { if (b.vb) g.deleteBuffer(b.vb); },
      draw(L) {
        g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform4f(u.vw, W, H, S, bankY() + cam);
        for (const b of L) {
          if (!b.vb) { const f = new Float32Array(b.d.length * 84); let o = 0; b.d.forEach(([x, y, h], i) => { for (let j = 0; j < 7; j++) for (const s of [1, -1]) { f.set([x, y, h, i, j, s], o); o += 6; } }); b.vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b.vb); g.bufferData(g.ARRAY_BUFFER, f, g.STATIC_DRAW); const q = b.cols.slice(); while (q.length < 4) q.push([2, q[q.length - 1][1]]); b.cc = new Float32Array(q.flatMap(([a, k]) => [...rgb(k), a])); b.tc = rgb(b.tip || PAPER); }
          g.bindBuffer(g.ARRAY_BUFFER, b.vb); g.vertexAttribPointer(A, 4, g.FLOAT, false, 24, 0); g.vertexAttribPointer(B, 2, g.FLOAT, false, 24, 16);
          g.uniform4f(u.at, b.x, b.y + cam, b.R * b.k, b.t); g.uniform4f(u.ph, b.k, b.g, b.life, b.trail); g.uniform4f(u.wd, b.w, b.tw ? 1 : 0, b.swim || 0, 0); g.uniform4fv(u.col, b.cc); g.uniform3fv(u.tip, b.tc);
          g.uniform1f(u.mode, 0); g.drawElements(g.TRIANGLES, b.d.length * 36, g.UNSIGNED_SHORT, 0);
          if (b.tip || b.glit) { g.vertexAttribPointer(A, 4, g.FLOAT, false, 336, 0); g.vertexAttribPointer(B, 2, g.FLOAT, false, 336, 16); if (b.tip) { g.uniform1f(u.mode, 1); g.drawArrays(g.POINTS, 0, b.d.length); } if (b.glit) { g.uniform1f(u.mode, 2); g.drawArrays(g.POINTS, 0, b.d.length); } }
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

  // ---- 五種花火：形狀、顏色、節奏都不一樣（2027-01-01 使用者：「留，記得差別化」）----
  // 菊＝正圓、變兩次色；柳＝慢慢垂到水面、會晃；千輪＝滿天小花連著開；金魚＝火星自己游；尺玉＝整套走完，最後三發金絲
  const at = (t, f) => jobs.push({ t: now + t, f }), GOLDS = [[0.05, PAPER], [0.42, GOLD], [0.72, AMBER], [1, EMBER]];
  function mum(x, y, R, a, b, core, m = 1) { // 菊：外圈變兩次色，裡面再兩層芯
    puff({ x, y, R, n: Math.round(620 * m), cols: [[0.06, PAPER], [0.42, a], [0.8, b], [1, EMBER]], lum: 0.9 });
    puff({ x, y, R: R * 0.62, n: Math.round(260 * m), life: 3.1, trail: 0.4, cols: [[0.1, PAPER], [1, core]] }); puff({ x, y, R: R * 0.3, n: Math.round(100 * m), life: 2.8, trail: 0.3, cols: [[1, PAPER]] }); boom(0.75);
  }
  function willow(x, y, R, n) { // 柳：枝條少而長，幾乎不往上，一路垂到水面
    puff({ x, y, R, n, k: 1.7, g: 128 * big(), life: 6.6, trail: 2.3, w: 2.1, swim: 5, tw: 1, cols: [[0.04, PAPER], [0.5, GREEN], [0.82, GOLD], [1, AMBER]], lum: 0.55 }); boom(0.4);
  }
  function petals(t0, n, gap, x, y, rx, ry, cols, r = 44) { // 千輪：一大把小花，一朵接一朵
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + x, d = Math.sqrt((i + 0.5) / n), s = hsh(i + x); at(t0 + i * gap + s * 0.3, () => { puff({ x: x + Math.cos(a) * d * rx, y: y + Math.sin(a) * d * ry, R: (r + s * 26) * big(), n: 90, k: 3, g: 18, life: 2.1, trail: 0.3, w: 2.1, cols: [[0.2, PAPER], [1, cols[i % cols.length]]], lum: 0.5 }); if (i % 4 === 0) boom(0.2); }); }
  }
  function koi(x, y, R, n, a, b) { // 金魚：炸開以後每一點各游各的，越游越散
    puff({ x, y, R, n, k: 2.6, g: 9, life: 5.2, trail: 0.62, w: 4.6, swim: 21, cols: [[0.06, PAPER], [0.62, a], [1, b]], lum: 0.7 }); puff({ x, y, R: R * 0.8, n: Math.round(n * 0.5), k: 2.6, g: 9, life: 4.6, trail: 0.4, w: 2.4, swim: 26, cols: [[0.1, PAPER], [1, GOLD]] }); boom(0.5);
  }
  function kamuro(x, y, R, n) { // 金絲：垂滿整片天
    puff({ x, y, R, n, k: 1.75, g: 88 * big(), life: 6.4, trail: 1.7, w: 1.75, tw: 1, glit: 1, cols: GOLDS, lum: 1.1 }); boom(1); at(1.9, () => crackle(2.6));
  }
  const spray = (x, n, fan, h, col) => { puff({ x, y: waterY() + 8, R: h * big(), n, fan, k: 1.5, g: 230 * big(), life: 2.2, trail: 0.42, w: 2, cols: [[0.25, PAPER], [1, col]], lum: 0.4 }); boom(0.3); }; // 從水面噴出來的扇形
  const send = (t, x, y, f) => at(t, () => { shells.push({ x0: BOAT, x, y, t: 0, f }); whistle(); });
  // ev：open 開場、main 最大那發開完（回 true＝這一場有你的打賞）、end 演完
  function perform(id, ev) {
    const z = big(), top = h => hub ? 24 + (waterY() - 24) * h : 74 - EX + (waterY() + EX - 74) * h, k = KINDS.findIndex(x => x.id === id), K = KINDS[k];
    show = { t: 0, end: K.end, ev };
    at(0.15, () => ev.open && ev.open());
    let main;
    if (id === 'kiku') { send(0.3, 104, top(0.42), (x, y) => mum(x, y, 88 * z, PINK, PAPER, RED, 0.6)); send(1.3, 292, top(0.34), (x, y) => mum(x, y, 98 * z, GOLD, PAPER, BLUE, 0.6)); send(3.1, 195, top(0.34), (x, y) => mum(x, y, 168 * z, GOLD, RED, BLUE)); main = 6; }
    else if (id === 'yanagi') { send(0.4, 84, top(0.32), (x, y) => willow(x, y, 74 * z, 150)); send(1.8, 312, top(0.2), (x, y) => willow(x, y, 84 * z, 170)); send(3.6, 196, top(0.1), (x, y) => willow(x, y, 128 * z, 300)); main = 7.4; }
    else if (id === 'senrin') { const h = waterY() + (hub ? 0 : EX), ry = h * 0.2; petals(0.6, 16, 0.06, 104, top(0.4), 92, ry, [RED, PINK, PAPER]); petals(2.3, 16, 0.06, 288, top(0.32), 92, ry, [BLUE, GREEN, PAPER]); petals(4.4, 44, 0.03, 195, top(0.36), 184, h * 0.34, [GOLD, PAPER, RED, BLUE, GREEN, PINK]); main = 7; }
    else if (id === 'kingyo') { at(0.2, () => spray(110, 90, 1.5, 150, RED)); at(0.7, () => spray(285, 90, 1.5, 150, GOLD)); send(0.8, 112, top(0.46), (x, y) => koi(x, y, 92 * z, 70, RED, PINK)); send(1.9, 282, top(0.36), (x, y) => koi(x, y, 100 * z, 76, RED, GOLD)); send(4, 195, top(0.38), (x, y) => koi(x, y, 172 * z, 170, RED, PINK)); main = 8; }
    else {
      [60, 195, 330].forEach((x, i) => at(0.2 + i * 0.22, () => spray(x, 80, 0.7, 230, i === 1 ? PAPER : GOLD)));
      [[80, 0.52, BLUE, PAPER, GOLD], [310, 0.46, RED, GOLD, PAPER], [130, 0.3, GREEN, PAPER, RED], [270, 0.24, PINK, GOLD, BLUE], [195, 0.36, GOLD, RED, BLUE]].forEach(([x, y, a, b, q], i) => send(1.2 + i * 0.62, x, top(y), (X, Y) => mum(X, Y, (i < 4 ? 88 + i * 8 : 160) * z, a, b, q, i < 4 ? 0.5 : 1)));
      petals(7, 30, 0.035, 195, top(0.36), 178, (waterY() + (hub ? 0 : EX)) * 0.3, [PAPER, GOLD]); // 小白花之後停一拍，再送最大的
      send(9.6, 195, top(0.22), (x, y) => kamuro(x, y, 196 * z, 1500)); send(10.5, 62, top(0.34), (x, y) => kamuro(x, y, 138 * z, 700)); send(10.75, 330, top(0.31), (x, y) => kamuro(x, y, 142 * z, 700)); at(12.4, () => { falls = 3.8; }); main = 14.6;
    }
    if (!ev.demo) at(main, () => gifts(K, !!(ev.main && ev.main()))); // 先看：沒有打賞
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
    const wy = waterY(), by = bankY(), sky = L ? '#232f78' : '#0e1230', low = L ? '#2c3b8f' : '#141a40';
    x.fillStyle = sky; x.fillRect(0, -EX, W, H + EX);
    chip(x, [[-9, wy * 0.72], [60, wy * 0.66], [150, wy * 0.71], [230, wy * 0.65], [330, wy * 0.7], [400, wy * 0.66], [400, H], [-9, H]], low, 0, 3, 1.6);
    for (let i = 0; i < 16; i++) { const a = hsh(i) * W, b = hsh(i + 40) * (wy * 0.55 + EX) - EX, r = 1.6 + hsh(i + 80) * 1.4; cut(x, a - r * 2, b, a + r * 2, b, 0.4, 0.4, VP); dot(x, a, b, r, VP); }
    chip(x, [[-9, wy - 34], [50, wy - 66], [120, wy - 92], [190, wy - 58], [260, wy - 78], [330, wy - 50], [400, wy - 74], [400, wy + 9], [-9, wy + 9]], L ? '#1a2460' : '#0a0d24', 0, 5, 1.5);
    { // 五重塔：墨色大剪影，一層一條紅簷
      const cx = 72, b0 = wy - 4; for (let i = 0; i < 5; i++) { const w = 58 - i * 7, y = b0 - i * 31; rect(x, cx - w * 0.32, y - 25, w * 0.64, 27, '#0b0c1c', 0, i + 9); [-1, 1].forEach(s => rect(x, cx + s * w * 0.15 - 3, y - 14, 6, 9, VY, 0, i)); chip(x, [[cx - w * 0.76, y - 20], [cx - w * 0.4, y - 27], [cx - w * 0.3, y - 36], [cx + w * 0.3, y - 36], [cx + w * 0.4, y - 27], [cx + w * 0.76, y - 20]], L ? '#8e2c24' : '#2c1420', 2.4, i + 20, 0.7); }
      cut(x, cx, b0 - 158, cx, b0 - 194, 5, 2, VK); [0, 1, 2].forEach(i => rect(x, cx - 6 + i, b0 - 170 - i * 7, 12 - i * 2, 2.6, VK));
    }
    [[132, 44, 34], [180, 34, 25], [218, 50, 38], [272, 40, 28], [316, 46, 40], [364, 44, 30]].forEach(([a, w, h], i) => { rect(x, a - w / 2, wy - h, w, h + 6, VK, 0, i + 30); chip(x, [[a - w / 2 - 7, wy - h + 2], [a - w / 2 + 6, wy - h - 12], [a + w / 2 - 6, wy - h - 12], [a + w / 2 + 7, wy - h + 2]], VK, 0, i + 40); rect(x, a - w * 0.28, wy - h + 9, 8, 9, VY, 0, i); if (i % 2) rect(x, a + w * 0.1, wy - h + 9, 8, 9, VS, 0, i); });
    x.fillStyle = L ? '#1b2566' : '#0a0e28'; x.fillRect(0, wy, W, H - wy);
    for (let i = 0; i < 26; i++) { const b = wy + 12 + hsh(i + 7) * (by - wy + 26), a = hsh(i + 60) * W, w = 24 + hsh(i + 90) * 50; cut(x, a, b, a + w * 0.4, b + 1, 0.4, 2.6 + (b - wy) * 0.02, low); cut(x, a + w * 0.4, b + 1, a + w, b, 2.6 + (b - wy) * 0.02, 0.4, low); }
    { // 紅色大橋
      const red = L ? '#a83428' : '#43191c', arc = (d, y0) => { const q = []; for (let a = -12; a <= W + 12; a += 13) q.push([a, deckY(a) + y0]); return q.concat(q.slice().reverse().map(([a, b]) => [a, b + d])); };
      for (let a = 22; a < W; a += 86) { rect(x, a, deckY(a) + 4, 13, wy + 36 - deckY(a), red, 2.4, a); rect(x, a - 7, wy + 12, 27, 6, red, 2.2, a); }
      [[34, '#5c7bd9'], [68, VS], [104, VP], [150, VY], [176, VS], [228, VP], [262, '#5c7bd9'], [306, VY], [352, VS]].forEach(([a, col], i) => { const y = deckY(a) - 6, h = 17 + i % 3 * 3; chip(x, [[a - 8, y], [a - 7, y - h * 0.7], [a, y - h], [a + 7, y - h * 0.7], [a + 8, y]], L ? col : VK, L ? 1.8 : 0, a, 0.5); round(x, a, y - h - 4, 6, 6.4, VK, 0, a); });
      chip(x, arc(11, 0), red, 2.6, 60, 0.6); chip(x, arc(4.5, -15), red, 2, 61, 0.5); for (let a = 8; a < W; a += 32) rect(x, a, deckY(a) - 14, 4.5, 15, red, 1.6, a);
      for (let a = 26; a < W; a += 56) lampion(x, a, deckY(a) + 25, 7, VY);
    }
    { // 屋形船一艘、放花火的船一艘
      const a = 116, b = wy + 70; rect(x, a - 48, b - 21, 96, 21, VY, 2.4, 70); for (let i = 0; i < 5; i++) { rect(x, a - 44 + i * 21, b - 20, 3.5, 20, VK); round(x, a - 33 + i * 20, b - 7, 5, 6, VK, 0, i); } chip(x, [[a - 62, b - 18], [a - 46, b - 35], [a + 46, b - 35], [a + 62, b - 18]], L ? '#b0493c' : '#4a1f22', 2.4, 71); chip(x, [[a - 74, b - 3], [a + 82, b - 7], [a + 58, b + 14], [a - 54, b + 14]], VK, 0, 72);
      chip(x, [[BOAT - 50, wy + 20], [BOAT + 50, wy + 20], [BOAT + 36, wy + 36], [BOAT - 36, wy + 36]], VK, 0, 73); [-24, 0, 24].forEach((q, i) => rect(x, BOAT + q - 5, wy + 4, 10, 18, [VS, VP, VY][i], 2, i + 74));
    }
  }
  const smock = [VS, '#f6c453', '#eae3d0', '#5c7bd9', '#b8392d', '#7fae8a'];
  function back(x, a, b, s, i, L) { // 背影：一塊和服、一條腰帶、一顆頭
    const col = L ? ['#8a3f3c', '#8a6b30', '#837e74', '#32437f', '#6b2622', '#465f50'][i % 6] : ['#241722', '#23202a', '#262632', '#171c3c', '#20131c', '#182028'][i % 6], T = (p, c, l, q) => chip(x, p.map(([u, v]) => [a + u * s, b + v * s]), c, l, q, 0.7), obi = L ? [VK, '#7a2822', '#26367f', '#a88436', '#9a9488', VK][i % 6] : '#12121f';
    T([[-22, 90], [-22, 24], [-16, 13], [-6, 9], [6, 9], [16, 13], [22, 24], [22, 90]], col, 2.8, i + 100); T([[-22, 44], [22, 44], [22, 59], [-22, 59]], obi, 0, i + 110); if (i % 3 === 0) { T([[-12, 40], [-2, 48], [-2, 56], [-13, 62]], obi, 2, i + 111); T([[12, 40], [2, 48], [2, 56], [13, 62]], obi, 2, i + 112); }
    if (i % 3 === 1) for (let j = 0; j < 3; j++) cut(x, a + (-13 + j * 13) * s, b + 18 * s, a + (-13 + j * 13) * s, b + 42 * s, 2.4, 2.4, VK); if (i % 3 === 2) [[-11, 24], [4, 30], [13, 21], [-3, 38]].forEach(([u, v]) => dot(x, a + u * s, b + v * s, 2.9 * s, obi));
    rect(x, a - 4.5 * s, b + 3 * s, 9 * s, 9 * s, L ? '#b98a6c' : '#3a2a30', 0, i); round(x, a, b - 6 * s, 11 * s, 12 * s, VK, 0, i + 120);
    if (i % 4 === 0) { round(x, a, b - 21 * s, 6.5 * s, 6 * s, VK, 0, i); cut(x, a + 3 * s, b - 22 * s, a + 17 * s, b - 27 * s, 3, 2, L ? '#b0574c' : '#3a1c26'); dot(x, a + 17 * s, b - 27 * s, 3.4 * s, L ? '#b0574c' : '#3a1c26'); } if (i % 4 === 1) rect(x, a - 11 * s, b - 11 * s, 22 * s, 5 * s, L ? '#a8a294' : '#2a2a3a', 0, i); if (i % 4 === 2) [-1, 1].forEach(q => round(x, a + q * 11 * s, b - 2 * s, 5.4 * s, 5.4 * s, VK, 0, i));
    if (i % 4 === 3) { cut(x, a + 20 * s, b + 30 * s, a + 25 * s, b - 4 * s, 7, 4, VK); round(x, a + 26 * s, b - 14 * s, 11 * s, 11 * s, L ? '#a8a294' : '#2a2a3a', 2.4, i); round(x, a + 26 * s, b - 14 * s, 5.6 * s, 5.6 * s, L ? '#a34a40' : '#3a1c26', 0, i); }
  }
  function folk(x, L) {
    const by = bankY(); chip(x, [[-9, by + 12], [90, by + 5], [200, by + 11], [300, by + 4], [400, by + 10], [400, H + 40], [-9, H + 40]], L ? '#5c4a45' : '#181522', 2.6, 90, 1.5);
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
    light = Math.max(0, light - dt * (light > 0.7 ? 0.9 : 0.26)); const L = Math.min(1, light);
    const wide = cv.clientWidth / W, layer = (a, b, dy = 0) => { const y = `translateY(${((cam - EX + dy) * wide).toFixed(1)}px)`; a.style.transform = b.style.transform = y; b.style.opacity = L.toFixed(3); };
    const up = show ? EX : 0; cam += (up - cam) * (o.still ? 1 : Math.min(1, dt * 4)); if (Math.abs(up - cam) < 0.3) cam = up; if (hub) cam = 0;
    layer(dark, lit); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, fx.width, fx.height); c.setTransform(S, 0, 0, S, 0, Math.round(cam * S));
    const wy = waterY(), by = bankY();
    for (let i = 0; i < 9; i++) { // 放水燈，慢慢往下游漂
      const x = ((i * 53 + now * (3 + i % 3)) % (W + 40)) - 20, y = wy + 40 + (i * 29) % 46 + Math.sin(now * 1.4 + i) * 1.2, z = 0.7 + (y - wy) / 120; c.fillStyle = '#e8604a'; c.fillRect(x - 5 * z, y - 9 * z, 10 * z, 9 * z); c.fillStyle = GOLD; c.fillRect(x - 3.2 * z, y - 7.4 * z, 6.4 * z, 6 * z); for (let j = 1; j < 4; j++) cut(c, x - 4 * z + Math.sin(now * 3 + j + i) * 2, y + j * 4, x + 4 * z, y + j * 4, 0.6, 1.8, '#c98a3e'); }
    // 水面倒影：一段一段的橫筆，跟著花火的位置和大小
    for (const b of bursts) { if (!b.lum) continue; const u = b.t / b.life; if (u >= 1) continue; const col = (b.cols.find(q => u < q[0]) || b.cols[b.cols.length - 1])[1], f = Math.min(1, b.t * 3) * (1 - u), tk = Math.floor(now * 9);
      const N = b.R < 90 ? 7 : 90; for (let i = 0; i < N; i++) { const v = Math.pow((i + hsh(b.x * 1.3 + b.y + i)) / N, 0.8), r1 = hsh(i * 3.7 + tk), r2 = hsh(i * 1.9 + tk * 0.37 + b.x); if (r1 > 0.35 + f * 0.6) continue; const w = (5 + 26 * r2) * (0.5 + v), x = b.x + (r2 - 0.5) * b.R * (1.9 - v * 0.7), y = wy + 4 + v * (by - wy + 8); cut(c, x - w / 2, y, x, y, 0.2, 0.9 + v * 1.3, col); cut(c, x, y, x + w / 2, y, 0.9 + v * 1.3, 0.2, col); } }
    if (falls > 0) { falls -= dt; const v = Math.min(1, falls * 1.4, (3.6 - falls) * 2); for (let i = 0; i < 98; i++) { const x = 2 + i * 4, y0 = deckY(x) + 8, h = (46 + 26 * Math.sin(i * 12.9 + Math.floor(now * 14) * 3.1)) * v; cut(c, x, y0, x + Math.sin(i * 3 + now * 9) * 1.6, y0 + h, 2.2, 0.5, i % 3 ? GOLD : PAPER); if (i % 2) dot(c, x + Math.sin(i * 7 + now * 20) * 3, y0 + h + 4 * Math.sin(now * 17 + i), 1.1, PAPER); } if (light < 0.55 * v) light = 0.55 * v; }
    for (const s of shells) { s.t += dt; const u = Math.min(1, s.t / 1.35), P2 = q => { const e = 1 - Math.pow(1 - q, 2); return [s.x0 + (s.x - s.x0) * e + Math.sin(q * 26) * 2.2, wy + 10 + (s.y - wy - 10) * e]; }; if (u >= 1) { s.dead = true; s.f(s.x, s.y); continue; } let a = P2(u); for (let j = 1; j < 9; j++) { const q = P2(Math.max(0, u - j * 0.05)); cut(c, q[0], q[1], a[0], a[1], 2.2 - j * 0.24, 2.4 - j * 0.24, j < 3 ? PAPER : j < 6 ? GOLD : AMBER); a = q; } }
    shells = shells.filter(s => !s.dead);
    for (const b of bursts) { b.t += dt; }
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
  const stop = () => { if (show) show.t = show.end; jobs = []; shells = []; bursts.forEach(b => { b.t = 1e3; }); chutes = []; falls = 0; };
  return { perform, stop, destroy, chute, get idle() { return !show; }, get chutes() { return chutes; }, get sparks() { return bursts.reduce((a, b) => a + b.d.length, 0); } };
  }
  window.SHOWA_HANABI = { create, ball };
})();
