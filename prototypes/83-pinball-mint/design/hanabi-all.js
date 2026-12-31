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
  const cv = $('sky'), c = cv.getContext('2d'), dark = document.createElement('canvas'), lit = document.createElement('canvas'), crowdD = document.createElement('canvas'), crowdL = document.createElement('canvas');
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const bankY = () => H - P - 74, waterY = () => H - P - 158, deckY = x => waterY() - 20 - 20 * Math.sin(Math.max(0, Math.min(1, x / W)) * Math.PI);
  const big = () => Math.min(1.16, (waterY() + EX - 60) / 460); // 畫面矮就整個縮小
  const BOAT = 246, EX = 128; let cam = 0; // 演出時面板收掉、鏡頭往上抬 EX，天空變高

  function cut(x, x1, y1, x2, y2, w1, w2, col) {
    const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), k = Math.cos(a);
    x.fillStyle = col; x.beginPath(); x.moveTo(x1 - s * w1 / 2, y1 + k * w1 / 2); x.lineTo(x2 - s * w2 / 2, y2 + k * w2 / 2); x.lineTo(x2 + s * w2 / 2, y2 - k * w2 / 2); x.lineTo(x1 + s * w1 / 2, y1 - k * w1 / 2); x.fill();
  }
  const dot = (x, px, py, r, col) => { if (r <= 0) return; x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, PI2); x.fill(); };

  // ---- 火花：位置由時間直接算（有阻力、會下墜），拖尾就是同一條軌跡往回取幾點 ----
  // R 炸開半徑、k 阻力、g 下墜、life 秒、trail 拖尾秒數、w 粗細、cols [[到幾成,顏色]…]、tw 熄滅前閃爍
  function puff(o) {
    const r = rng(seed++ * 7919), d = [], rot = r() * 9, tilt = r() * 0.5;
    for (let i = 0; i < o.n; i++) {
      if (o.fan) { const a = -Math.PI / 2 + (i / (o.n - 1) - 0.5) * o.fan; d.push([Math.cos(a) * (0.85 + r() * 0.25), Math.sin(a) * (0.85 + r() * 0.25), r()]); continue; }
      const z = 1 - 2 * (i + 0.5) / o.n, q = Math.sqrt(1 - z * z), p = i * 2.39996 + rot, m = 0.93 + r() * 0.14; // 點平均灑在球面上，正面看才有厚度
      const X = q * Math.cos(p) * m, Y = q * Math.sin(p) * m; d.push([X, Y * Math.cos(tilt) - z * m * Math.sin(tilt), r()]);
    }
    bursts.push({ k: 2.3, g: 26, life: 2.2, trail: 0.4, w: 3, t: 0, ...o, d }); if (o.lum) light = Math.max(light, o.lum);
  }
  const N = 5, px = new Float32Array(N), py = new Float32Array(N);
  function drawBurst(b) {
    const v = b.R * b.k, bag = new Map();
    if (b.t < 0.07) dot(c, b.x, b.y, b.R * 0.13, PAPER);
    for (let i = 0; i < b.d.length; i++) {
      const [dx, dy, h] = b.d[i], life = b.life * (0.8 + h * 0.35), u = b.t / life;
      if (u >= 1 || (b.tw && u > 0.62 && ((Math.floor(b.t * 15) * 7 + i * 13) % 5) < 2 + u * 2)) continue;
      for (let j = 0; j < N; j++) { const t = Math.max(0, b.t - j * b.trail * Math.min(1, 0.35 + u) / (N - 1)), e = (1 - Math.exp(-b.k * t)) / b.k; px[j] = b.x + dx * v * e; py[j] = b.y + dy * v * e + b.g * (t - e) / b.k; }
      if (py[0] > bankY()) continue;
      const col = (b.cols.find(q => u < q[0]) || b.cols[b.cols.length - 1])[1], w = b.w * (1 - u * u * u) * (0.75 + h * 0.4);
      let L = bag.get(col); if (!L) bag.set(col, L = []);
      const pts = []; for (let s = 0; s < 2; s++) for (let q = 0; q < N; q++) { const j = s ? N - 1 - q : q, a = Math.max(0, j - 1), z = Math.min(N - 1, j + 1), X = px[z] - px[a], Y = py[z] - py[a], l = Math.hypot(X, Y) || 1, hw = w / 2 * (1 - j / (N - 0.6)) * (s ? -1 : 1); pts.push(px[j] - Y / l * hw, py[j] + X / l * hw); }
      L.push(pts); if (b.tip) { let T = bag.get(b.tip); if (!T) bag.set(b.tip, T = []); T.push([px[0], py[0], w * 0.62]); }
    }
    bag.forEach((L, col) => { c.fillStyle = col; c.beginPath(); for (const p of L) { if (p.length === 3) { c.moveTo(p[0] + p[2], p[1]); c.arc(p[0], p[1], p[2], 0, PI2); continue; } c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); } c.fill(); });
  }

  // ---- 三種花火怎麼開 ----
  const COL = [[RED, GOLD, BLUE], [BLUE, PAPER, RED], [GREEN, GOLD, PINK], [PINK, PAPER, BLUE]];
  const at = (t, f) => jobs.push({ t: now + t, f });
  function kiku(x, y, R, m = 0) {
    const [a, b, q] = COL[m % 4];
    puff({ x, y, R, n: 150, trail: 0.62, w: 3.3, life: 2.5, g: 24, cols: [[0.1, PAPER], [0.46, b], [0.86, a], [1, EMBER]], tip: PAPER, lum: 0.75 });
    puff({ x, y, R: R * 0.45, n: 60, trail: 0.3, w: 3.2, life: 1.9, g: 24, cols: [[0.14, PAPER], [1, q]] });
    boom(0.55);
  }
  function senrin(x, y, R) {
    puff({ x, y, R, n: 34, trail: 0.35, w: 2, life: 1, g: 14, cols: [[1, AMBER]], lum: 0.4 }); boom(0.45);
    const r = rng(seed++ * 31);
    for (let i = 0; i < 24; i++) { const a = i * 2.39996, d = R * Math.sqrt((i + 0.5) / 24) * (0.95 + r() * 0.15), cc = [RED, BLUE, GOLD, PAPER, GREEN, PINK][i % 6]; at(0.55 + r() * 0.5, () => { puff({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 8, R: R * (0.27 + r() * 0.08), n: 40, trail: 0.3, w: 2.7, life: 1.7, k: 3, g: 20, cols: [[0.16, PAPER], [1, cc]], lum: 0.7 }); if (i % 3 === 0) boom(0.2); }); }
  }
  function crown(x, y, R) { // 尺玉：金絲往下垂到河面
    puff({ x, y, R, n: 250, k: 2, trail: 1.15, w: 3.1, life: 5, g: 74, cols: [[0.05, PAPER], [0.5, GOLD], [0.8, AMBER], [1, EMBER]], tip: PAPER, tw: 1, lum: 1.25 });
    puff({ x, y, R: R * 0.62, n: 120, trail: 0.5, w: 3.8, life: 2.5, g: 26, cols: [[0.1, PAPER], [0.55, BLUE], [1, PAPER]] });
    puff({ x, y, R: R * 0.3, n: 60, trail: 0.3, w: 3.8, life: 2.1, g: 26, cols: [[0.1, PAPER], [1, RED]] });
    boom(1); at(1.7, () => crackle(2.2));
  }
  function tail(n, fan, col) { puff({ x: BOAT, y: waterY() + 14, R: 250 * big(), n, fan, k: 1.5, g: 250 * big(), life: 2, trail: 0.5, w: 4.4, cols: [[0.35, PAPER], [1, col]], tip: PAPER, lum: 0.45 }); boom(0.3); }
  const send = (t, x, y, f) => at(t, () => { shells.push({ x0: BOAT, x, y, t: 0, f }); whistle(); });
  function perform(k, who) {
    const z = big(), top = h => 74 - EX + (waterY() + EX - 74) * h, K = KINDS[k];
    show = { who, k, t: 0, end: [6.4, 9, 15][k] }; $('app').classList.add('show');
    let main;
    if (k === 0) { send(0.2, 110, top(0.45), (x, y) => kiku(x, y, 78 * z, 1)); send(0.8, 285, top(0.38), (x, y) => kiku(x, y, 82 * z, 2)); send(1.7, 195, top(0.3), (x, y) => kiku(x, y, 128 * z, 0)); main = 4; }
    else if (k === 1) { at(0.2, () => tail(7, 1.1, RED)); send(0.9, 95, top(0.5), (x, y) => kiku(x, y, 66 * z, 3)); send(1.2, 300, top(0.5), (x, y) => kiku(x, y, 66 * z, 1)); send(2.1, 130, top(0.3), (x, y) => senrin(x, y, 92 * z)); send(2.7, 275, top(0.26), (x, y) => senrin(x, y, 92 * z)); send(3.7, 200, top(0.38), (x, y) => senrin(x, y, 128 * z)); main = 6.6; }
    else {
      at(0.2, () => tail(7, 1, GOLD)); at(0.9, () => tail(11, 1.7, RED));
      send(1.4, 85, top(0.42), (x, y) => kiku(x, y, 74 * z, 1)); send(1.65, 305, top(0.42), (x, y) => kiku(x, y, 74 * z, 3)); send(2.5, 195, top(0.28), (x, y) => senrin(x, y, 104 * z));
      send(5, 195, top(0.36), (x, y) => crown(x, y, 178 * z)); at(7.9, () => { falls = 3.6; light = 0.9; crackle(3); }); main = 10.4; // 先停一拍再送最大的
    }
    at(main, () => { buff = Math.min(BUFF_MAX, buff + K.mins * 60); gifts(who, K); });
  }
  // 打賞用小降落傘飄下來：大的那個是你的，點一下接住，沒點到落地也算領到
  function gifts(who, K) {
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
    boat(x, 92, wy + 47, 1, L); boat(x, 330, wy + 64, 0.8, L);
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
    x.fillStyle = body; torso(); x.fill(); if (L) { x.strokeStyle = rim; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-18.6, 26); x.quadraticCurveTo(-18, 16.5, -10, 13); x.lineTo(-5, 11); x.moveTo(5, 11); x.lineTo(10, 13); x.quadraticCurveTo(18, 16.5, 18.6, 26); x.stroke(); }
    x.fillStyle = L ? '#c08a68' : '#1b1723'; x.fillRect(-3.6, 5, 7.2, 8); x.fillStyle = hair;
    if (p.h === 1) { dot(x, 0, -12, 5.4, hair); } if (p.h === 2) { dot(x, -9, 2, 4.4, hair); dot(x, 9, 2, 4.4, hair); }
    x.fillStyle = hair; x.beginPath(); x.ellipse(0, -1, 9, 10.4, 0, 0, PI2); x.fill();
    if (L) { x.strokeStyle = rim; x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, p.h === 1 ? -12 : -1, p.h === 1 ? 5 : 8.6, p.h === 1 ? 5 : 10, 0, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); }
    if (p.h === 1) { cut(x, 3, -14, 13, -18, 2, 1, L ? '#ff6a55' : '#3a1f2a'); dot(x, 13, -18, 2, L ? '#ff6a55' : '#3a1f2a'); }
    if (p.h === 3) { x.fillStyle = L ? '#eee4cc' : '#2a2733'; x.fillRect(-9, -5, 18, 3.6); }
    if (p.h === 4) { x.fillStyle = L ? '#3d55c2' : '#15152a'; x.beginPath(); x.ellipse(0, -5, 10, 7.4, 0, Math.PI, 0); x.fill(); x.fillRect(-11, -5.4, 22, 2.6); }
    if (p.h === 5) { x.strokeStyle = body; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(15, 22); x.lineTo(20, -2); x.stroke(); dot(x, 21, -11, 9, L ? '#f3ecd9' : '#25222e'); if (L) { dot(x, 21, -11, 5.4, '#e8604a'); } cut(x, 21, -4, 20, 3, 2, 2, hair); }
    x.restore();
    if (p.kid) person(x, { x: p.x, y: p.y - 37 * p.s, s: p.s * 0.6, col: '#d9b45a', h: 2 }, L); // 騎在肩膀上的小孩
  }
  function folk(x, L) {
    const r = rng(5), C = ['#40508f', '#8a4444', '#4e6b5c', '#6d5268', '#8d6a3f'], by = bankY();
    x.fillStyle = L ? '#231c2c' : '#0b0a12'; x.beginPath(); x.moveTo(0, H); x.lineTo(0, by + 22); for (let i = 0; i <= 13; i++) x.lineTo(i * 30, by + 20 + r() * 5); x.lineTo(W, H); x.fill();
    for (let i = 0; i < 17; i++) person(x, { x: 4 + i * 24 + r() * 8, y: by + 16 + r() * 8, s: 0.72, col: C[Math.floor(r() * 5)], h: Math.floor(r() * 5) }, L);
    [[18, 1, 3], [70, 1.12, 1], [118, 0.82, 2], [168, 1.16, 0, 1], [226, 1.06, 5], [283, 0.8, 4], [322, 1.14, 1], [374, 1.1, 3]].forEach(([a, s, h, kid], i) => person(x, { x: a, y: by + 45 + (i % 2) * 5, s, h, kid, col: C[(i * 2 + 1) % 5] }, L));
  }
  function size() {
    const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); if (!r.width) return;
    H = W * r.height / r.width; S = r.width * d / W; P = 214 * W / r.width - 40; // 面板收起來時，前排的人要蓋到底
    [cv, dark, lit, crowdD, crowdL].forEach(v => { v.width = Math.round(W * S); v.height = Math.round((v === cv ? H : H + EX) * S); });
    [[dark, scene, 0], [lit, scene, 1], [crowdD, folk, 0], [crowdL, folk, 1]].forEach(([v, f, L]) => { const x = v.getContext('2d'); x.setTransform(S, 0, 0, S, 0, EX * S); f(x, L); });
  }
  // 旗子：誰請客就寫誰，從人群裡升起來
  function banner() {
    if (!show) return; const u = Math.min(1, show.t / 0.7), o = Math.min(1, Math.max(0, (show.end - show.t) / 0.5)), h = 236, x = 34, y = bankY() + 30 - h * (1 - Math.pow(1 - u, 3)) * o, name = `${show.who || '你'}請客`;
    c.fillStyle = '#6b4a35'; c.fillRect(x - 20, y - 12, 4, h + 60); c.fillRect(x - 22, y - 5, 48, 3.4);
    c.fillStyle = PAPER; c.beginPath(); c.moveTo(x - 15, y); for (let i = 0; i <= 10; i++) c.lineTo(x + 24 + Math.sin(now * 3 + i * 0.7) * i * 0.32, y + i * 17); for (let i = 10; i >= 0; i--) c.lineTo(x - 15 + Math.sin(now * 3 + i * 0.7) * i * 0.16, y + i * 17); c.fill();
    c.fillStyle = '#a5332a'; c.fillRect(x - 15, y, 39, 12); c.textAlign = 'center'; c.textBaseline = 'middle'; const f = Math.min(30, 146 / name.length); c.font = `800 ${f}px "Shippori Mincho B1", "Noto Serif TC", serif`;
    [...name].forEach((ch, i) => { c.fillStyle = i < name.length - 2 ? '#a5332a' : INK; c.fillText(ch, x + 5, y + 24 + f * 0.4 + i * f * 1.04); }); c.textBaseline = 'alphabetic';
  }

  // ---- 聲音：全用雜訊（正式的要另外做試聽頁給人選） ----
  let ac = null, buf = null;
  function hiss(type, f0, f1, t0, len, vol, q = 0.7) {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      if (ac.state !== 'running') { ac.resume(); if (!hiss.ok) return; }
      const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0;
      n.buffer = buf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      n.connect(f); f.connect(g); g.connect(ac.destination); n.start(t, Math.random() * 2); n.stop(t + len + 0.05);
    } catch (_) {}
  }
  const boom = v => { hiss('lowpass', 1400, 60, 0, 0.35 + v * 0.5, 0.9 * v); hiss('lowpass', 220, 40, 0.02, 0.9 + v * 1.3, 0.9 * v); hiss('lowpass', 400, 50, 0.38, 1.2 + v, 0.22 * v); if (v > 0.9 && navigator.vibrate) navigator.vibrate([60, 40, 120]); }; // 第三下是對岸的回音
  const whistle = () => hiss('bandpass', 800, 2300, 0, 1.2, 0.07, 7);
  const crackle = len => { for (let i = 0; i < len * 13; i++) hiss('highpass', 3200, 5200, Math.random() * len, 0.05, 0.05 + Math.random() * 0.06); };

  // ---- 每一格 ----
  function frame(ms) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; now += dt;
    jobs = jobs.filter(j => { if (j.t > now) return true; j.f(); return false; });
    if (show && (show.t += dt) > show.end) { show = null; $('app').classList.remove('show'); nextGuest = now + 16; }
    if (!show && !hold && now > nextGuest) perform(Math.floor(Math.random() * 3), NAMES[Math.floor(Math.random() * NAMES.length)]);
    buff = Math.max(0, buff - dt); paintBuff();
    light = Math.max(0, light - dt * (light > 0.7 ? 1.1 : 0.42)); const L = Math.min(1, light);
    const layer = (a, b) => { c.setTransform(1, 0, 0, 1, 0, 0); const y = Math.round((cam - EX) * S); c.drawImage(a, 0, y); if (L > 0.01) { c.globalAlpha = L; c.drawImage(b, 0, y); c.globalAlpha = 1; } c.setTransform(S, 0, 0, S, 0, Math.round(cam * S)); };
    const up = $('app').classList.contains('show') ? EX : 0; cam += (up - cam) * Math.min(1, dt * 4); if (Math.abs(up - cam) < 0.3) cam = up;
    layer(dark, lit);
    const wy = waterY(), by = bankY();
    // 水面倒影：一段一段的橫筆，跟著花火的位置和大小
    for (const b of bursts) { const f = Math.max(0, 1 - b.t / b.life); if (b.R < 40 || b.fan || f <= 0) continue; const main = (b.cols.find(q => b.t / b.life < q[0]) || b.cols[0])[1]; for (let i = 0; i < 13; i++) { const u = i / 13, w = b.R * (1.25 - u * 0.5) * f * (0.6 + 0.4 * Math.sin(i * 4.1 + now * 6)), x = b.x + Math.sin(i * 2.3 + now * 4) * 9; cut(c, x - w / 2, wy + 6 + i * 7, x + w / 2, wy + 6 + i * 7, 0.6, 1.4 + u * 2, main); } }
    if (falls > 0) { falls -= dt; const v = Math.min(1, falls * 1.4, (3.6 - falls) * 2); for (let i = 0; i < 98; i++) { const x = 2 + i * 4, y0 = deckY(x) + 8, h = (46 + 26 * Math.sin(i * 12.9 + Math.floor(now * 14) * 3.1)) * v; cut(c, x, y0, x + Math.sin(i * 3 + now * 9) * 1.6, y0 + h, 2.2, 0.5, i % 3 ? GOLD : PAPER); if (i % 2) dot(c, x + Math.sin(i * 7 + now * 20) * 3, y0 + h + 4 * Math.sin(now * 17 + i), 1.1, PAPER); } if (light < 0.55 * v) light = 0.55 * v; }
    for (const s of shells) { s.t += dt; const u = Math.min(1, s.t / 1.35), P2 = q => { const e = 1 - Math.pow(1 - q, 2); return [s.x0 + (s.x - s.x0) * e + Math.sin(q * 26) * 2.2, wy + 10 + (s.y - wy - 10) * e]; }; if (u >= 1) { s.dead = true; s.f(s.x, s.y); continue; } let a = P2(u); for (let j = 1; j < 9; j++) { const q = P2(Math.max(0, u - j * 0.022)); cut(c, q[0], q[1], a[0], a[1], 4 - j * 0.45, 4.4 - j * 0.45, j < 3 ? PAPER : j < 6 ? GOLD : AMBER); a = q; } }
    shells = shells.filter(s => !s.dead);
    for (const b of bursts) { b.t += dt; drawBurst(b); } bursts = bursts.filter(b => b.t < b.life * 1.16);
    chutes.forEach(q => { if ((q.t += dt) < 0) return; q.y += q.v * dt * (q.mine ? 1 : 1.5); if (!q.mine) drawChute(q); if (q.y > q.end) { if (q.mine) catchIt(q); q.dead = true; } });
    banner(); layer(crowdD, crowdL);
    chutes.forEach(q => { if (q.mine && q.t > 0 && !q.dead) { drawChute(q); if (q.t < 2.4) word('接住！', q.x, q.y - 32, 20, PAPER); } }); chutes = chutes.filter(q => !q.dead);
    for (const p of pops) { p.t += dt; word(`+${TIP}`, p.x, p.y - 40 * Math.min(1, p.t * 1.6), 26, GOLD); } pops = pops.filter(p => p.t < 1.1);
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
  const paintTop = () => { $('gold').lastChild.textContent = gold.toLocaleString(); };
  let secs = -1;
  function paintBuff() { const s = Math.ceil(buff); if (s === secs) return; secs = s; $('buff').classList.toggle('hidden', !s); $('buff').firstChild.textContent = `花火夜 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  const fire = $('fire'), drop = () => { hold = null; bar.style.transform = ''; };
  fire.addEventListener('pointerdown', e => { e.preventDefault(); if (show || hold) return; if (gold < KINDS[pick].cost) { const g = $('gold'); g.classList.remove('no'); void g.offsetWidth; g.classList.add('no'); return; } hold = { t: 0 }; hiss('highpass', 2500, 4200, 0, 0.9, 0.08); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => fire.addEventListener(n, drop)); window.addEventListener('blur', drop); document.addEventListener('visibilitychange', drop);
  window.addEventListener('pointerdown', () => { hiss.ok = true; if (ac && ac.state !== 'running') ac.resume(); }, true);
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.width * W - cam, q = chutes.find(q => q.mine && q.t > 0 && Math.hypot(q.x - x, q.y + 10 - y) < 64); if (q) catchIt(q); });
  document.addEventListener('contextmenu', e => e.preventDefault()); window.addEventListener('resize', size);
  { const x = $('ingot').getContext('2d'); x.fillStyle = GOLD; x.beginPath(); x.moveTo(15, 7); x.lineTo(45, 7); x.lineTo(55, 31); x.lineTo(5, 31); x.fill(); x.fillStyle = AMBER; x.beginPath(); x.moveTo(45, 7); x.lineTo(55, 31); x.lineTo(44, 31); x.lineTo(38, 7); x.fill(); }
  size(); rack(); paintTop(); requestAnimationFrame(frame); if (document.fonts) document.fonts.ready.then(rack);
  window.HANABI = { KINDS, TIP, perform, get chutes() { return chutes; }, get idle() { return !show; }, stop() { nextGuest = 1e9; }, guest(k) { perform(k, '老王'); }, get st() { return { gold, buff: Math.ceil(buff), show: !!show, sparks: bursts.reduce((a, b) => a + b.d.length, 0) }; } };
})();
