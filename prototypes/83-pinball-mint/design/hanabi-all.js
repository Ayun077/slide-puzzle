// 請大家看花火（試玩，其他玩家是假的）：花金錠放一場，全部在線的人都看得到是誰請的。
// 打賞＝固定人數的紅包（先到先領），發出去的一定比花掉的少；加成＝全服每局多 1 顆珠，越貴越久，可以接力延長
// 價錢是使用者定的：3,000 起跳，屬於額外開銷，所以一發要演成一場，不能只炸一下（2026-12-31 使用者：「感覺挺廉價」）
(() => {
  const $ = id => document.getElementById(id), W = 390, PI2 = Math.PI * 2;
  const INK = '#14121c', PAPER = '#f3ecd9', RED = '#ff6a55', BLUE = '#7f9bff', GOLD = '#f6c35a', AMBER = '#d48a35', EMBER = '#8a4a2c', GREEN = '#7fcfa0', PINK = '#ff9fb0';
  const START = 30000, TIP = 50, BUFF_MAX = 3600; // 試玩給的金錠、每人領多少、加成最多疊到幾秒
  const KINDS = [ // seats＝幾個人領得到，seats × TIP 固定是價錢的一半
    { id: 'kiku', name: '菊', cost: 3000, seats: 30, mins: 10 },
    { id: 'senrin', name: '千輪', cost: 6000, seats: 60, mins: 20 },
    { id: 'shaku', name: '尺玉', cost: 12000, seats: 120, mins: 30 }
  ];
  const NAMES = ['小林', '豆花', '夜貓子', '老王', '米粒'];

  let H = 844, S = 1, P = 214, gold = START, pick = 2, now = 0, last = 0, buff = 0, nextGuest = 14, show = null, light = 0, seed = 7, falls = 0;
  let jobs = [], shells = [], bursts = [], chutes = [], pops = [], smoke = [];
  // 一層一張畫布，疊圖交給瀏覽器：背景和人群各有平常、照亮兩張，亮度只改透明度；每格真的重畫的只有 fx（水面、煙、旗子）、火花、最上層
  // 全畫在同一張時，光疊五張滿版圖就會掉到一格 0.3 秒（量過）
  const cv = $('stage'), sheet = () => cv.appendChild(document.createElement('canvas')), dark = sheet(), lit = sheet(), fx = sheet(), glAt = sheet(), crowdD = sheet(), crowdL = sheet(), over = sheet();
  let c = fx.getContext('2d'), S2 = 2, overUsed = false; const drawTo = (x, f) => { const o = c; c = x; f(); c = o; }, oc = over.getContext('2d');
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const bankY = () => H - P - 74, waterY = () => H - P - 158, deckY = x => waterY() - 20 - 20 * Math.sin(Math.max(0, Math.min(1, x / W)) * Math.PI);
  const big = () => hub ? 0.5 : Math.min(1.16, (waterY() + EX - 60) / 460); // 畫面矮就整個縮小
  const BOAT = 246; let EX = 128, cam = 0, hub = false; // 演出時面板收掉、鏡頭往上抬 EX，天空變高

  function cut(x, x1, y1, x2, y2, w1, w2, col) {
    const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), k = Math.cos(a);
    x.fillStyle = col; x.beginPath(); x.moveTo(x1 - s * w1 / 2, y1 + k * w1 / 2); x.lineTo(x2 - s * w2 / 2, y2 + k * w2 / 2); x.lineTo(x2 + s * w2 / 2, y2 - k * w2 / 2); x.lineTo(x1 + s * w1 / 2, y1 - k * w1 / 2); x.fill();
  }
  const dot = (x, px, py, r, col) => { if (r <= 0) return; x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, PI2); x.fill(); };

  // ---- 火花：位置由時間直接算（有阻力、會下墜），拖尾就是同一條軌跡往回取幾點 ----
  // R 炸開半徑、k 阻力、g 下墜、life 秒、trail 拖尾秒數、w 粗細、cols [[到幾成,顏色]…]、tw 熄滅前閃爍
  function puff(o) {
    const r = rng(seed++ * 7919), d = [], rot = r() * 9, tilt = r() * 0.5;
    if (!(GL && GL.ok) && o.n > 60) o = { ...o, n: Math.round(o.n * 0.45), w: o.w * 1.3 };
    for (let i = 0; i < o.n; i++) {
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
      void main() { float T = at.w, life = ph.z * (.8 + a.z * .35), u = T / life, w = wd.x * (1. - u * u * u) * (.75 + a.z * .4); vec2 head = pos(T), q = head; gl_PointSize = 1.;
        bool off = u >= 1. || head.y > vw.w || (wd.y > .5 && u > .62 && mod(floor(T * 15.) * 7. + a.w * 13., 5.) < 2. + u * 2.);
        vc = u < col[0].a ? col[0].rgb : u < col[1].a ? col[1].rgb : u < col[2].a ? col[2].rgb : col[3].rgb;
        if (mode < .5) { float t = max(0., T - b.x * ph.w * min(1., .35 + u) / 3.); float x = exp(-ph.x * t); vec2 d = a.xy * at.z * x + vec2(0., ph.y * (1. - x) / ph.x); q = pos(t) + vec2(-d.y, d.x) / max(.001, length(d)) * w * .5 * (1. - b.x / 3.4) * b.y; }
        else if (mode < 1.5) { gl_PointSize = w * 1.3 * vw.z; vc = tip; }
        else { float k = .25 + fract(a.w * .37) * 1.5, t = T - k; off = off || t < .1 || mod(a.w, 2.) < .5 || mod(floor(T * 11.) + a.w * 5., 4.) > 1.5; q = pos(max(0., t)) + vec2((a.z - .5) * 9., k * 9.); gl_PointSize = 2.3 * vw.z; vc = tip; }
        gl_Position = off ? vec4(3., 3., 3., 1.) : vec4(q.x * 2. / vw.x - 1., 1. - q.y * 2. / vw.y, 0., 1.); }`));
    g.attachShader(p, make(g.FRAGMENT_SHADER, 'precision mediump float; varying vec3 vc; uniform float mode; void main() { if (mode > .5 && length(gl_PointCoord - .5) > .5) discard; gl_FragColor = vec4(vc, 1.); }'));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('花火 WebGL', g.getProgramInfoLog(p), g.getAttachedShaders(p).map(q => g.getShaderInfoLog(q)).join()); return null; } glAt.replaceWith(v); g.useProgram(p);
    const U = n => g.getUniformLocation(p, n), u = { at: U('at'), ph: U('ph'), wd: U('wd'), col: U('col'), tip: U('tip'), vw: U('vw'), mode: U('mode') }, A = g.getAttribLocation(p, 'a'), B = g.getAttribLocation(p, 'b'), rgb = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16) / 255);
    g.enableVertexAttribArray(A); g.enableVertexAttribArray(B); const MAX = 340, ix = new Uint16Array(MAX * 18); for (let i = 0, o = 0; i < MAX; i++) for (let j = 0; j < 3; j++) { const n = i * 8 + j * 2; ix.set([n, n + 1, n + 2, n + 1, n + 3, n + 2], o); o += 6; }
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); let lost = false; v.addEventListener('webglcontextlost', () => { lost = true; });
    return { v, get ok() { return !lost; }, size(w, h) { v.width = w; v.height = h; g.viewport(0, 0, w, h); }, free(b) { if (b.vb) g.deleteBuffer(b.vb); },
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
  function crown(x, y, R) { // 尺玉：金絲往下垂到河面
    puff({ x, y, R, n: 300, k: 2, trail: 1.45, w: 3.7, life: 5.4, g: 78, glit: 1, cols: [[0.05, PAPER], [0.5, GOLD], [0.8, AMBER], [1, EMBER]], tip: PAPER, tw: 1, lum: 1.25 });
    puff({ x, y, R: R * 0.62, n: 120, trail: 0.5, w: 3.8, life: 2.5, g: 26, cols: [[0.1, PAPER], [0.55, BLUE], [1, PAPER]] });
    puff({ x, y, R: R * 0.3, n: 60, trail: 0.3, w: 3.8, life: 2.1, g: 26, cols: [[0.1, PAPER], [1, RED]] });
    boom(1); at(1.7, () => crackle(2.2));
  }
  function tail(n, fan, col) { puff({ x: BOAT, y: waterY() + 14, R: 250 * big(), n, fan, k: 1.5, g: 250 * big(), life: 2, trail: 0.5, w: 4.4, cols: [[0.35, PAPER], [1, col]], tip: PAPER, lum: 0.45 }); boom(0.3); }
  const send = (t, x, y, f) => at(t, () => { shells.push({ x0: BOAT, x, y, t: 0, f }); whistle(); });
  function perform(k, who) {
    const z = big(), top = h => hub ? 24 + (waterY() - 24) * h : 74 - EX + (waterY() + EX - 74) * h, K = KINDS[k];
    show = { who, k, t: 0, end: [6.8, 9.6, 17][k], sign: signs(`${who || '你'}請客`) }; $('app').classList.add('show');
    { const v = $('who'), q = show.sign; v.width = q.width; v.height = q.height; v.getContext('2d').drawImage(q, 0, 0); v.style.width = `${q.w * 0.92}px`; v.setAttribute('aria-label', `${who || '你'}請客`); } $('who').classList.toggle('hidden', !hub);
    let main;
    if (k === 0) { at(0.1, () => tail(5, 0.8, GOLD)); send(0.2, 110, top(0.45), (x, y) => kiku(x, y, 78 * z, 1)); send(1.2, 200, top(0.6), (x, y) => palm(x, y, 74 * z)); send(0.8, 285, top(0.38), (x, y) => kiku(x, y, 82 * z, 2)); send(1.7, 195, top(0.3), (x, y) => kiku(x, y, 146 * z, 0)); main = 4.2; }
    else if (k === 1) { at(0.2, () => tail(7, 1.1, RED)); send(0.9, 95, top(0.5), (x, y) => kiku(x, y, 66 * z, 3)); send(1.2, 300, top(0.5), (x, y) => kiku(x, y, 66 * z, 1)); send(2.1, 130, top(0.3), (x, y) => senrin(x, y, 92 * z)); send(2.7, 275, top(0.26), (x, y) => senrin(x, y, 92 * z)); send(3.7, 200, top(0.38), (x, y) => senrin(x, y, 150 * z)); send(4.1, 70, top(0.62), (x, y) => palm(x, y, 70 * z)); send(4.1, 320, top(0.62), (x, y) => palm(x, y, 70 * z)); main = 7; }
    else {
      at(0.2, () => tail(7, 1, GOLD)); at(0.9, () => tail(11, 1.7, RED));
      rush(1.3, 11, 0.24); send(4.1, 195, top(0.3), (x, y) => senrin(x, y, 128 * z)); at(4.6, () => tail(13, 1.9, GOLD));
      send(6.9, 195, top(0.36), (x, y) => crown(x, y, 208 * z)); // 先停一拍再送最大的
      send(7.7, 74, top(0.56), (x, y) => palm(x, y, 96 * z)); send(7.85, 318, top(0.56), (x, y) => palm(x, y, 96 * z)); at(9.9, () => { falls = 3.8; light = 0.95; crackle(3); }); main = 12.6;
    }
    at(main, () => { buff = Math.min(BUFF_MAX, buff + K.mins * 60); gifts(who, K); });
  }
  // 打賞用小降落傘飄下來：大的那個是你的，點一下接住，沒點到落地也算領到
  function gifts(who, K) {
    if (hub) { dropIn(); return; }
    const n = Math.min(26, Math.round(K.seats / 4)), y = (waterY() - EX) * 0.4;
    for (let i = 0; i < n; i++) chutes.push({ x: 20 + Math.random() * (W - 40), y: y - Math.random() * 90, v: 72 + Math.random() * 40, p: Math.random() * 6, z: 0.55 + Math.random() * 0.2, t: -Math.random() * 1.6, end: waterY() + 40 + Math.random() * 60 });
    if (who) chutes.push({ x: 190, y: y + 10, v: 74, p: 0, z: 1.5, t: -0.2, end: bankY() - 4, mine: true });
  }
  function catchIt(q) { if (q.dead) return; q.dead = true; gold += TIP; paintTop(); pops.push({ x: q.x, y: q.y, t: 0 }); }
  function drawChute(q) {
    const s = Math.sin(now * 1.7 + q.p); c.save(); c.translate(q.x + s * 9, q.y); c.rotate(s * 0.13); c.scale(q.z, q.z);
    c.strokeStyle = PAPER; c.lineWidth = 0.9; c.beginPath(); [-13, -4.5, 4.5, 13].forEach(a => { c.moveTo(a, 0); c.lineTo(0, 19); }); c.stroke();
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? PAPER : RED; c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(-15 + i * 8, -12, -14 + i * 7, 0); c.quadraticCurveTo(-10.5 + i * 7, -3, -7 + i * 7, 0); c.quadraticCurveTo(-7 + i * 8, -12, 0, -13); c.fill(); }
    if (q.mine) { c.fillStyle = '#a5332a'; c.fillRect(-7, 18, 14, 18); c.fillStyle = GOLD; c.fillRect(-7, 22, 14, 2.5); } else { c.fillStyle = GOLD; c.beginPath(); c.moveTo(-4, 18); c.lineTo(4, 18); c.lineTo(7, 25); c.lineTo(-7, 25); c.fill(); }
    c.restore();
  }

  let turn = 0;
  function dropIn() { // 降落傘從窗外飄進店裡
    const v = $('chute'), x = v.getContext('2d'); v.dataset.on = 1; x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 99, 99); drawTo(x, () => drawChute({ x: 45, y: 34, p: -now * 1.7, z: 1.9, mine: true })); v.classList.remove('fall'); void v.offsetWidth; v.classList.add('fall');
  }
  function take() { const v = $('chute'); if (!v.dataset.on) return; delete v.dataset.on; const r = v.getBoundingClientRect(), a = $('app').getBoundingClientRect(), b = $('plus'); v.classList.remove('fall'); gold += TIP; paintTop(); b.style.left = `${r.left - a.left + 14}px`; b.style.top = `${r.top - a.top}px`; b.classList.remove('up'); void b.offsetWidth; b.classList.add('up'); }
  function view(h) { hub = h; $('app').classList.toggle('hub', h); $('vMine').setAttribute('aria-pressed', !h); $('vHub').setAttribute('aria-pressed', h); show = null; jobs = []; shells = []; bursts = []; chutes = []; smoke = []; falls = light = 0; $('app').classList.remove('show'); $('who').classList.add('hidden'); delete $('chute').dataset.on; $('chute').classList.remove('fall'); drop(); size(); nextGuest = now + (h ? 0.8 : 16); }

  // ---- 夜景畫兩張：平常的、被花火照亮的。炸開時把亮的那張疊上去 ----
  function scene(x, L) {
    const r = rng(77), wy = waterY(), by = bankY(), col = (a, b) => L ? b : a;
    x.fillStyle = col('#0f0e1a', '#1d1d3e'); x.fillRect(0, -EX, W, H + EX);
    [['#13122a', '#262752', 0.2], ['#191a38', '#33376c', 0.6], ['#21244a', '#454a86', 0.82]].forEach(([a, b, h], n) => { // 天色一層一層刷，邊緣是乾筆
      x.fillStyle = col(a, b); x.fillRect(0, wy * h, W, H);
      for (let i = 0; i < 26; i++) { const w = 30 + r() * 100, px = r() * W, y = wy * h - r() * 12; cut(x, px, y, px + w, y + r() * 2 - 1, 0.4, 2.6, col(a, b)); }
    });
    for (let i = 0; i < 40; i++) dot(x, r() * W, r() * (wy * 0.6 + EX) - EX, 0.4 + r() * 0.7, col('#8583a0', '#8f90c0'));
    x.fillStyle = col('#1a1b38', '#3a3e74'); x.beginPath(); x.moveTo(0, wy); x.lineTo(0, wy - 58); x.quadraticCurveTo(60, wy - 92, 130, wy - 60); x.quadraticCurveTo(190, wy - 40, 250, wy - 66); x.quadraticCurveTo(320, wy - 98, W, wy - 62); x.lineTo(W, wy); x.fill();
    { // 五重塔、展望塔和樹
      const d = col('#100f1d', '#2b2850'), e = col('#0c0b16', '#6a4a52'), bx = 76, b0 = wy - 26; for (let i = 0; i < 5; i++) { const w = 34 - i * 4, y = b0 - i * 19; x.fillStyle = d; x.fillRect(bx - w / 2 + 5, y - 13, w - 10, 14); x.fillStyle = '#d99a44'; if (i < 4) { x.fillRect(bx - 5, y - 9, 3.4, 5); x.fillRect(bx + 2, y - 9, 3.4, 5); } x.fillStyle = e; x.beginPath(); x.moveTo(bx - w / 2 - 6, y - 10); x.quadraticCurveTo(bx - w / 4, y - 13, bx - w / 4, y - 20); x.lineTo(bx + w / 4, y - 20); x.quadraticCurveTo(bx + w / 4, y - 13, bx + w / 2 + 6, y - 10); x.fill(); } x.fillStyle = e; x.fillRect(bx - 1.2, b0 - 122, 2.4, 28);
      const tx = 316; x.fillStyle = d; x.beginPath(); x.moveTo(tx - 13, wy); x.lineTo(tx - 9, wy - 92); x.lineTo(tx + 9, wy - 92); x.lineTo(tx + 13, wy); x.fill(); x.fillStyle = e; for (let i = 0; i < 6; i++) x.fillRect(tx - 14 + i * 0.6, wy - 24 - i * 13, 28 - i * 1.2, 2.6); x.beginPath(); x.moveTo(tx - 12, wy - 91); x.lineTo(tx, wy - 111); x.lineTo(tx + 12, wy - 91); x.fill(); for (let i = 0; i < 6; i++) { x.fillStyle = '#e0a546'; x.fillRect(tx - 5, wy - 33 - i * 11, 3, 5); x.fillRect(tx + 2, wy - 33 - i * 11, 3, 5); }
      x.fillStyle = col('#11131f', '#28405a'); for (let i = 0; i < 26; i++) { const a = [30, 112, 232, 366][i % 4] + r() * 34 - 17; x.beginPath(); x.ellipse(a, wy - 24 - r() * 15, 9 + r() * 6, 8 + r() * 6, 0, 0, PI2); x.fill(); }
    }
    // 對岸的町：每間都有屋頂、向光的一面和窗
    for (let px = -6; px < W;) { const w = 17 + r() * 21, t = 20 + r() * 26, y = wy - t; x.fillStyle = col('#11101d', '#2a2850'); x.fillRect(px, y, w, t); if (L) { x.fillStyle = '#6c5a6e'; x.fillRect(px, y, 3, t); } x.fillStyle = col('#0c0b15', '#4d4668'); x.beginPath(); x.moveTo(px - 4, y + 1); x.lineTo(px + 4, y - 8); x.lineTo(px + w - 4, y - 8); x.lineTo(px + w + 4, y + 1); x.fill(); for (let i = 0; i < 3; i++) if (r() < 0.55) { x.fillStyle = r() < 0.8 ? '#e0a546' : '#e8604a'; x.fillRect(px + 4 + r() * (w - 9), y + 6 + r() * Math.max(1, t - 30), 3, 4); } px += w + 1; }
    x.fillStyle = col('#161c42', '#2c3b86'); x.fillRect(0, wy, W, H - wy);
    for (let i = 0; i < 60; i++) { const y = wy + 4 + r() * (by - wy + 30), w = 14 + r() * 60, px = r() * W - 10; cut(x, px, y, px + w, y, 0.3, 1 + (y - wy) * 0.016, col(i % 3 ? '#202a5c' : '#2c3873', i % 3 ? '#4a60b8' : '#8a90cf')); }
    for (let i = 0; i < 26; i++) { const px = r() * W; for (let j = 0; j < 3; j++) cut(x, px - 3 + r() * 4, wy + 5 + j * 6, px + 4 + r() * 5, wy + 5 + j * 6, 0.5, 1.4, i % 4 ? '#a8793c' : '#a8493c'); }
    // 大橋：橋上擠滿人，掛一排燈籠
    const wood = col('#0b0a13', '#3b2a35');
    x.fillStyle = wood; for (let px = 14; px < W; px += 60) { x.fillRect(px, deckY(px), 6, wy + 26 - deckY(px)); x.fillRect(px + 13, deckY(px), 5, wy + 22 - deckY(px)); x.fillRect(px - 4, wy + 2, 28, 3.4); }
    for (let px = 0; px < W; px += 5.5) { const h = 7 + r() * 5, y = deckY(px); x.fillStyle = col('#0b0a13', ['#5e3a44', '#3d4a80', '#4a3a40'][Math.floor(r() * 3)]); x.fillRect(px, y - h, 5, h); dot(x, px + 2.5, y - h - 1.6, 2.4, col('#0b0a13', '#231d28')); if (L) dot(x, px + 1.7, y - h - 2.4, 1.1, '#f0c8a0'); }
    x.strokeStyle = wood; x.lineWidth = 6; x.beginPath(); for (let px = -4; px <= W + 4; px += 8) x.lineTo(px, deckY(px) + 3); x.stroke();
    x.lineWidth = 2; x.beginPath(); for (let px = -4; px <= W + 4; px += 8) x.lineTo(px, deckY(px) - 6); x.stroke();
    for (let px = 10; px < W; px += 21) { const y = deckY(px) + 10; x.fillStyle = '#e8604a'; x.beginPath(); x.ellipse(px, y, 3.4, 4.4, 0, 0, PI2); x.fill(); x.fillStyle = '#f6c35a'; x.fillRect(px - 1.2, y - 2.4, 2.4, 4.8); }
    boat(x, 92, wy + 47, 1, L); boat(x, 196, wy + 72, 0.74, L);
    x.fillStyle = col('#0b0a13', '#30253a'); x.beginPath(); x.moveTo(BOAT - 46, wy + 22); x.lineTo(BOAT + 46, wy + 22); x.lineTo(BOAT + 37, wy + 33); x.lineTo(BOAT - 37, wy + 33); x.fill(); for (let i = -3; i <= 3; i++) x.fillRect(BOAT + i * 11 - 3, wy + 11, 6, 12); // 放花火的船
  }
  function boat(x, bx, y, z, L) { // 屋形船
    x.save(); x.translate(bx, y); x.scale(z, z); x.fillStyle = L ? '#4a2f38' : '#0d0b14'; x.beginPath(); x.moveTo(-62, 0); x.quadraticCurveTo(-50, 13, -40, 14); x.lineTo(44, 14); x.quadraticCurveTo(56, 12, 68, -7); x.lineTo(50, 0); x.fill();
    x.fillStyle = '#d99a44'; x.fillRect(-40, -13, 82, 13); x.fillStyle = L ? '#4a2f38' : '#0d0b14'; for (let i = 0; i < 8; i++) x.fillRect(-40 + i * 11.4, -13, 2, 13); [-29, -8, 12, 25].forEach(a => { dot(x, a, -6, 3, x.fillStyle); x.fillRect(a - 3.5, -4, 7, 5); });
    x.fillStyle = L ? '#7d4a4c' : '#15121e'; x.beginPath(); x.moveTo(-48, -12); x.lineTo(-38, -23); x.lineTo(40, -23); x.lineTo(50, -12); x.fill(); for (let i = 0; i < 7; i++) { x.fillStyle = '#e8604a'; x.beginPath(); x.ellipse(-39 + i * 13.4, -8, 3, 4, 0, 0, PI2); x.fill(); } x.restore();
  }
  // 前排的人只看得到背影；亮的時候頭髮和肩膀有一道光
  function person(x, p, L) {
    x.save(); x.translate(p.x, p.y); x.scale(p.s, p.s); const body = L ? p.col : '#171522', hair = L ? '#1d1822' : '#0c0a12', rim = '#f7cf94';
    const torso = () => { x.beginPath(); x.moveTo(-19, 60); x.quadraticCurveTo(-20, 17, -11, 13); x.quadraticCurveTo(0, 8, 11, 13); x.quadraticCurveTo(20, 17, 19, 60); };
    x.fillStyle = body; torso(); x.fill();
    if (L) { x.save(); torso(); x.clip(); x.fillStyle = p.pat % 2 ? 'rgba(20,14,28,.3)' : 'rgba(243,236,217,.24)'; if (p.pat < 2) for (let i = -18; i < 20; i += 6) x.fillRect(i, 8, 2, 60); else for (let i = 0; i < 30; i++) { x.beginPath(); x.arc(-18 + (i % 5) * 9 + (Math.floor(i / 5) % 2) * 4.5, 17 + Math.floor(i / 5) * 7, 1.9, 0, PI2); x.fill(); } const obi = ['#e0a546', '#d8d0bd', '#c2523f', '#29211f'][(p.pat + p.h) % 4]; x.fillStyle = obi; x.fillRect(-20, 37, 40, 12); if (p.h === 1 || p.h === 2) { x.beginPath(); x.moveTo(0, 41); x.lineTo(-12, 33); x.lineTo(-12, 50); x.lineTo(12, 33); x.lineTo(12, 50); x.fill(); x.fillStyle = 'rgba(20,14,28,.4)'; x.fillRect(-2.5, 38, 5, 8); } x.restore(); x.fillStyle = '#f3ecd9'; x.beginPath(); x.moveTo(-7, 12.6); x.lineTo(0, 17); x.lineTo(7, 12.6); x.lineTo(5, 10); x.lineTo(-5, 10); x.fill(); }
    if (L) { x.strokeStyle = rim; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-18.6, 26); x.quadraticCurveTo(-18, 16.5, -10, 13); x.lineTo(-5, 11); x.moveTo(5, 11); x.lineTo(10, 13); x.quadraticCurveTo(18, 16.5, 18.6, 26); x.stroke(); }
    x.fillStyle = L ? '#c08a68' : '#1b1723'; x.fillRect(-3.6, 5, 7.2, 8); x.fillStyle = hair;
    if (p.h === 1) { dot(x, 0, -12, 5.4, hair); } if (p.h === 2) { dot(x, -9, 2, 4.4, hair); dot(x, 9, 2, 4.4, hair); }
    x.fillStyle = hair; x.beginPath(); x.ellipse(0, -1, 9, 10.4, 0, 0, PI2); x.fill();
    if (L) { x.strokeStyle = rim; x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, p.h === 1 ? -12 : -1, p.h === 1 ? 5 : 8.6, p.h === 1 ? 5 : 10, 0, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); }
    if (p.h === 1) { cut(x, 3, -14, 13, -18, 2, 1, L ? '#ff6a55' : '#3a1f2a'); dot(x, 13, -18, 2, L ? '#ff6a55' : '#3a1f2a'); }
    if (p.h === 3) { x.fillStyle = L ? '#eee4cc' : '#2a2733'; x.fillRect(-9, -5, 18, 3.6); }
    if (p.h === 4) { x.fillStyle = L ? '#3d55c2' : '#15152a'; x.beginPath(); x.ellipse(0, -5, 10, 7.4, 0, Math.PI, 0); x.fill(); x.fillRect(-11, -5.4, 22, 2.6); }
    if (p.h === 5) { x.strokeStyle = body; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(15, 22); x.lineTo(20, -2); x.stroke(); dot(x, 21, -11, 9, L ? '#f3ecd9' : '#25222e'); if (L) { dot(x, 21, -11, 5.4, '#e8604a'); } cut(x, 21, -4, 20, 3, 2, 2, hair); }
    x.restore();
    if (p.kid) person(x, { x: p.x, y: p.y - 37 * p.s, s: p.s * 0.6, col: '#d9b45a', h: 2, pat: 3 }, L); // 騎在肩膀上的小孩
  }
  function stall(x, bx, y, L) { // 河堤上的麵攤
    const wood = L ? '#6b4a35' : '#1c1518'; x.save(); x.translate(bx, y); x.fillStyle = wood; x.fillRect(-46, -84, 4, 90); x.fillRect(42, -84, 4, 90); x.fillStyle = L ? '#e9b45c' : '#b9803a'; x.fillRect(-42, -62, 84, 34); x.fillStyle = L ? '#7a3f35' : '#3a2024'; x.fillRect(-42, -28, 84, 34);
    x.fillStyle = L ? '#3a2a30' : '#1a1318'; x.beginPath(); x.ellipse(-8, -44, 7, 8, 0, 0, PI2); x.fill(); x.fillRect(-18, -37, 21, 10); x.fillStyle = '#f3ecd9'; x.fillRect(-16, -50, 16, 3); for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(16 + i * 9, -30, 4, 2.6, 0, 0, PI2); x.fill(); }
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? (L ? '#f3ecd9' : '#8d8576') : (L ? '#d2473a' : '#7a2a26'); x.beginPath(); x.moveTo(-54 + i * 13.5, -70); x.lineTo(-46 + i * 11.5, -92); x.lineTo(-46 + (i + 1) * 11.5, -92); x.lineTo(-54 + (i + 1) * 13.5, -70); x.arc(-54 + (i + 0.5) * 13.5, -70, 6.75, 0, Math.PI); x.fill(); }
    [-50, 50].forEach(a => { x.fillStyle = '#e8604a'; x.beginPath(); x.ellipse(a, -52, 8, 10, 0, 0, PI2); x.fill(); x.fillStyle = GOLD; x.beginPath(); x.ellipse(a, -52, 4.6, 7, 0, 0, PI2); x.fill(); x.fillStyle = INK; x.fillRect(a - 4, -64, 8, 3); x.fillRect(a - 4, -43, 8, 3); }); x.restore();
  }
  function folk(x, L) {
    const r = rng(5), C = ['#40508f', '#8a4444', '#4e6b5c', '#6d5268', '#8d6a3f'], by = bankY();
    x.fillStyle = L ? '#231c2c' : '#0b0a12'; x.beginPath(); x.moveTo(0, H); x.lineTo(0, by + 22); for (let i = 0; i <= 13; i++) x.lineTo(i * 30, by + 20 + r() * 5); x.lineTo(W, H); x.fill();
    for (let i = 0; i < 17; i++) person(x, { x: 4 + i * 24 + r() * 8, y: by + 16 + r() * 8, s: 0.72, col: C[Math.floor(r() * 5)], h: Math.floor(r() * 5), pat: i % 4 }, L);
    stall(x, 322, by + 34, L);
    [[18, 1, 3], [70, 1.12, 1], [118, 0.82, 2], [168, 1.16, 0, 1], [226, 1.06, 5], [283, 0.8, 4], [322, 1.14, 1], [374, 1.1, 3]].forEach(([a, s, h, kid], i) => person(x, { x: a, y: by + 45 + (i % 2) * 5, s, h, kid, pat: (i * 3) % 4, col: C[(i * 2 + 1) % 5] }, L));
  }
  function size() {
    const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); if (!r.width) return;
    H = W * r.height / r.width; S2 = r.width * d / W; S = r.width * Math.min(1.5, d) / W; EX = hub ? 0 : 128; P = hub ? -84 : 214 * W / r.width - 40; // 面板收起來時，前排的人要蓋到底
    [fx, over].forEach(v => { v.width = Math.round(W * S); v.height = Math.round(H * S); }); if (GL) GL.size(fx.width, fx.height);
    [[dark, scene, 0], [lit, scene, 1], [crowdD, folk, 0], [crowdL, folk, 1]].forEach(([v, f, L]) => { v.width = Math.round(W * S2); v.height = Math.round((H + EX) * S2); v.style.height = `${(H + EX) / H * 100}%`; const x = v.getContext('2d'); x.setTransform(S2, 0, 0, S2, 0, EX * S2); f(x, L); });
  }
  // 誰請客：一字一塊木牌歪歪掛在繩子上，跟主頁「昭和遊技場」招牌同一支筆、同一組顏色（直幡加紅邊像百鬼注連，被退）
  function signs(text, T = 42) {
    const pen = window.SHOWA_TITLE && window.SHOWA_TITLE.pen, v = document.createElement('canvas'), m = [...text], w = m.length * T + 16, h = T + 26, tilt = [-2, 1.5, -1, 2, -1.5, 1], cols = ['#3d55c2', '#a5332a', '#29211f', '#a5332a', '#3d55c2', '#29211f'];
    v.width = w * 3; v.height = h * 3; v.w = w; v.h = h; const x = v.getContext('2d'); x.scale(3, 3); if (!pen) return v;
    pen(x, 0.5, k => { k.grp(7); k.brush([[0, 6], [w / 2, 8], [w, 6]], 3.4, '#9b8a72', [1, 1]);
      m.forEach((_, i) => { const a = 8 + i * T, t = tilt[i % 6], q = [[a + 2, 17 + t], [a + T - 3, 17 - t], [a + T - 2, 17 + T - t], [a + 3, 17 + T + t]]; for (const d of [-8, 8]) k.brush([[a + T / 2 + d, 7], [a + T / 2 + d, 19]], 1.8, PAPER, [1, 1]); k.poly(q, cols[i % 6]); q.forEach((e, n) => k.brush([e, q[(n + 1) % 4]], 1.9, PAPER, [1, 1])); }); });
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = PAPER; x.font = `800 ${T * 0.7}px "Shippori Mincho B1", "Noto Serif TC", serif`;
    m.forEach((ch, i) => { x.save(); x.translate(8 + i * T + T / 2, 17.5 + T / 2); x.rotate(-tilt[i % 6] * 0.035); x.fillText(ch, 0, 1); x.restore(); });
    return v;
  }
  function banner() {
    if (!show || hub) return; const u = Math.min(1, show.t / 0.7), o = Math.min(1, Math.max(0, (show.end - show.t) / 0.5)), v = show.sign, z = Math.min(1, 262 / v.w), e = (1 - Math.pow(1 - u, 3)) * o, y = bankY() - 66;
    c.save(); c.translate(-6 - (1 - e) * 290, y); c.rotate(Math.sin(now * 1.6) * 0.008);
    if (v.w * z < 268) cut(c, v.w * z - 4, 6 * z, 278, 8, 3.4 * z, 3, '#9b8a72'); // 繩子另一頭綁在麵攤上
    c.drawImage(v, 0, 0, v.w * z, v.h * z); c.restore();
  }

  // ---- 聲音：全用雜訊（正式的要另外做試聽頁給人選） ----
  let ac = null, buf = null, cheer = 0;
  function hiss(type, f0, f1, t0, len, vol, q = 0.7) {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      if (ac.state !== 'running') { ac.resume(); if (!hiss.ok) return; }
      const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0;
      n.buffer = buf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      n.connect(f); f.connect(g); g.connect(ac.destination); n.start(t, Math.random() * 2); n.stop(t + len + 0.05);
    } catch (_) {}
  }
  const boom = v => { cheer = Math.max(cheer, v); hiss('lowpass', 1400, 60, 0, 0.35 + v * 0.5, 0.9 * v); hiss('lowpass', 220, 40, 0.02, 0.9 + v * 1.3, 0.9 * v); hiss('lowpass', 400, 50, 0.38, 1.2 + v, 0.22 * v); if (v > 0.9 && navigator.vibrate) navigator.vibrate([60, 40, 120]); }; // 第三下是對岸的回音
  const whistle = () => hiss('bandpass', 800, 2300, 0, 1.2, 0.07, 7);
  const crackle = len => { for (let i = 0; i < len * 13; i++) hiss('highpass', 3200, 5200, Math.random() * len, 0.05, 0.05 + Math.random() * 0.06); };

  // ---- 每一格 ----
  function frame(ms) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; now += dt;
    jobs = jobs.filter(j => { if (j.t > now) return true; j.f(); return false; });
    if (show && (show.t += dt) > show.end) { show = null; $('app').classList.remove('show'); $('who').classList.add('hidden'); nextGuest = now + (hub ? 3 : 16); }
    if (!show && !hold && now > nextGuest) perform(hub ? (turn++ + 2) % 3 : Math.floor(Math.random() * 3), NAMES[Math.floor(Math.random() * NAMES.length)]);
    buff = Math.max(0, buff - dt); paintBuff();
    light = Math.max(0, light - dt * (light > 0.7 ? 1.1 : 0.42)); const L = Math.min(1, light);
    const wide = cv.clientWidth / W, layer = (a, b, dy = 0) => { const y = `translateY(${((cam - EX + dy) * wide).toFixed(1)}px)`; a.style.transform = b.style.transform = y; b.style.opacity = L.toFixed(3); };
    const up = $('app').classList.contains('show') ? EX : 0; cam += (up - cam) * Math.min(1, dt * 4); if (Math.abs(up - cam) < 0.3) cam = up; if (hub) cam = 0;
    layer(dark, lit); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, fx.width, fx.height); c.setTransform(S, 0, 0, S, 0, Math.round(cam * S));
    const wy = waterY(), by = bankY();
    if (smoke.length > 9) smoke.splice(0, smoke.length - 9);
    for (const m of smoke) { m.t += dt; const u = m.t / 5, a = Math.min(1, m.t * 1.3 - 0.3) * (1 - u) * 0.34; if (a <= 0) continue; c.globalAlpha = a; for (let i = 0; i < 5; i++) { const w = m.R * (0.9 + ((i * 0.61 + m.s) % 1) * 0.9) * (1 + u * 0.5), x = m.x + m.t * 12 + Math.sin(i * 2.4 + m.s) * m.R * 0.45, y = m.y + (i - 2) * m.R * 0.2 + m.t * 4; cut(c, x - w / 2, y, x + w * 0.1, y + 1, 1, m.R * 0.17, L > 0.3 ? '#5b5e96' : '#2f3058'); cut(c, x + w * 0.1, y + 1, x + w / 2, y, m.R * 0.17, 1, L > 0.3 ? '#5b5e96' : '#2f3058'); } c.globalAlpha = 1; }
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
    banner(); cheer = Math.max(0, cheer - dt * 1.4); layer(crowdD, crowdL, 5 - 7 * Math.sin(Math.min(1, cheer) * Math.PI) * Math.min(1, cheer + 0.3)); // 大朵炸開，人群跟著一動
    if (overUsed || pops.length || chutes.some(q => q.mine)) drawTo(oc, () => {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, over.width, over.height); c.setTransform(S, 0, 0, S, 0, Math.round(cam * S)); overUsed = pops.length > 0 || chutes.some(q => q.mine);
      chutes.forEach(q => { if (q.mine && q.t > 0 && !q.dead) { drawChute(q); if (q.t < 2.4) word('接住！', q.x, q.y - 32, 20, PAPER); } }); chutes = chutes.filter(q => !q.dead);
      for (const p of pops) { p.t += dt; word(`+${TIP}`, p.x, p.y - 40 * Math.min(1, p.t * 1.6), 26, GOLD); } pops = pops.filter(p => p.t < 1.1);
    });
    chutes = chutes.filter(q => !q.dead);
    if (hold) { const u = (hold.t += dt) / 0.9; bar.style.transform = `scaleX(${Math.min(1, u)})`; if (u >= 1) { hold = null; bar.style.transform = ''; const k = KINDS[pick]; gold -= k.cost; paintTop(); perform(pick, ''); } }
  }
  function word(s, x, y, z, col) { c.font = `800 ${z}px "Shippori Mincho B1", "Noto Serif TC", serif`; c.textAlign = 'center'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }

  // ---- 下面的面板：三顆真的花火玉，大小差很多；按住點火，放開就取消 ----
  function ball(v, k) {
    const x = v.getContext('2d'), R = [42, 58, 78][k], r = rng(3 + k), T = [['#c9b48a', '#a5332a'], ['#c9b48a', '#3d55c2'], ['#d8b867', '#a5332a']][k]; x.setTransform(1, 0, 0, 1, 90, 168 - R); // 糊了一層層牛皮紙的玉
    x.fillStyle = T[0]; x.beginPath(); x.arc(0, 0, R, 0, PI2); x.fill(); x.save(); x.beginPath(); x.arc(0, 0, R, 0, PI2); x.clip();
    for (let i = 0; i < 16; i++) { const a = r() * 6.3, d = r() * R; x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); x.rotate(r() * 3); x.fillStyle = ['#b89f72', '#d6c49c', '#a98f63'][i % 3]; x.fillRect(-R * 0.4, -R * 0.13, R * 0.8, R * 0.26); x.restore(); }
    x.fillStyle = '#7d6644'; x.beginPath(); x.arc(0, 0, R * 1.02, 0, PI2); x.arc(-R * 0.22, -R * 0.2, R * 1.02, 0, PI2, true); x.fill();
    x.fillStyle = T[1]; x.fillRect(-R, -R * 0.2, R * 2, R * 0.42); x.fillStyle = PAPER; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${R * 0.36}px "Shippori Mincho B1", "Noto Serif TC", serif`; x.fillText(KINDS[k].name, 0, R * 0.02); x.restore();
    cut(x, -R * 0.12, -R * 0.96, 0, -R - 13, 9, 6, '#7d6644'); cut(x, 0, -R - 11, 9, -R - 20, 4, 3, PAPER);
  }
  const bar = $('fire').firstChild; let hold = null;
  function rack() {
    const el = $('rack');
    if (!el.children.length) KINDS.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', k.name); b.innerHTML = '<canvas width="180" height="180"></canvas><span></span>'; b.onclick = () => { if (hold) return; pick = i; rack(); }; el.appendChild(b); b.children[1].textContent = k.cost.toLocaleString(); });
    [...el.children].forEach((b, i) => { ball(b.children[0], i); b.className = i === pick ? 'on' : ''; b.setAttribute('aria-pressed', i === pick); });
    const k = KINDS[pick]; $('info').textContent = `全服多 1 顆珠 ${k.mins} 分鐘・${k.seats} 人領打賞`; $('fire').children[1].textContent = '按住點火';
  }
  const paintTop = () => { $('gold').lastChild.textContent = gold.toLocaleString(); $('hubGold').textContent = gold.toLocaleString(); };
  let secs = -1;
  function paintBuff() { const s = Math.ceil(buff); if (s === secs) return; secs = s; $('buff').classList.toggle('hidden', !s); $('buff').firstChild.textContent = `花火夜 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  const fire = $('fire'), drop = () => { hold = null; bar.style.transform = ''; };
  fire.addEventListener('pointerdown', e => { e.preventDefault(); if (show || hold) return; if (gold < KINDS[pick].cost) { const g = $('gold'); g.classList.remove('no'); void g.offsetWidth; g.classList.add('no'); return; } hold = { t: 0 }; hiss('highpass', 2500, 4200, 0, 0.9, 0.08); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => fire.addEventListener(n, drop)); window.addEventListener('blur', drop); document.addEventListener('visibilitychange', drop);
  window.addEventListener('pointerdown', () => { hiss.ok = true; if (ac && ac.state !== 'running') ac.resume(); }, true);
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.width * W - cam, q = chutes.find(q => q.mine && q.t > 0 && Math.hypot(q.x - x, q.y + 10 - y) < 64); if (q) catchIt(q); });
  $('chute').addEventListener('pointerdown', take); $('chute').addEventListener('animationend', take); $('vMine').onclick = () => view(false); $('vHub').onclick = () => view(true);
  document.addEventListener('contextmenu', e => e.preventDefault()); window.addEventListener('resize', size);
  { const x = $('ingot').getContext('2d'); x.fillStyle = GOLD; x.beginPath(); x.moveTo(15, 7); x.lineTo(45, 7); x.lineTo(55, 31); x.lineTo(5, 31); x.fill(); x.fillStyle = AMBER; x.beginPath(); x.moveTo(45, 7); x.lineTo(55, 31); x.lineTo(44, 31); x.lineTo(38, 7); x.fill(); }
  size(); rack(); paintTop(); requestAnimationFrame(frame); if (document.fonts) document.fonts.ready.then(rack);
  window.HANABI = { KINDS, TIP, perform, view, get chutes() { return chutes; }, get idle() { return !show; }, stop() { nextGuest = 1e9; }, guest(k) { perform(k, '老王'); }, get st() { return { gold, buff: Math.ceil(buff), show: !!show, sparks: bursts.reduce((a, b) => a + b.d.length, 0) }; } };
})();
