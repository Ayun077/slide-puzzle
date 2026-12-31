// 放花火（試玩）：可以一直花金錠的東西。按住天空往上飛、放手就開；收攤時整晚的花火疊成一張版畫。
// 不加強度、不抽獎、不給金錠。價錢照 sim/month.bench.mjs 估的常玩玩家每天多出來的錢訂：一晚約 1,000～2,500 錠
(() => {
  const $ = id => document.getElementById(id), W = 390;
  const INK = '#29211f', PAPER = '#eae3d0', RED = '#ff7d6a', BLUE = '#7f93f0', DEEP = '#3d55c2', GOLD = '#f0b84a', GREEN = '#6fae8c', SKY = '#1b1a2b';
  const START = 3000; // 試玩給的金錠
  const KINDS = [
    { id: 'botan', name: '牡丹', cost: 40, need: 0, crowd: 5, col: [RED, PAPER] },
    { id: 'kiku', name: '菊', cost: 80, need: 0, crowd: 9, col: [GOLD, RED] },
    { id: 'yanagi', name: '柳', cost: 120, need: 4, crowd: 14, col: [PAPER, GOLD] },
    { id: 'senrin', name: '千輪', cost: 250, need: 9, crowd: 30, col: [BLUE, GREEN] },
    { id: 'shaku', name: '尺玉', cost: 600, need: 15, crowd: 75, col: [GOLD, BLUE] }
  ];
  const TALK = [[40, 'pt0', '「哎呀，人都過來了，我去把麵攤推來！」'], [150, 'pt1', '「我要看最大的那顆！」'], [350, 'pt2', '「我賭下一發更大！」'], [650, 'pt3', '「電車上的人也都在看喔。」']];

  let H = 844, S = 1, gold = START, crowd = 0, shown = 0, shots = 0, pick = 0, log = [], now = 0, last = 0, bangAt = -9, ended = false, talkN = 0, talkT = 0;
  let shells = [], bursts = [], pops = [], heads = [], recent = [];
  const cv = $('sky'), c = cv.getContext('2d'), back = document.createElement('canvas'), folk = document.createElement('canvas');
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const waterY = () => H - 252, bankY = () => H - 176;

  // 一筆：頭粗尾細，邊緣是直的刀痕，不模糊、不發光
  function cut(x, x1, y1, x2, y2, w1, w2, col) {
    const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), k = Math.cos(a);
    x.fillStyle = col; x.beginPath();
    x.moveTo(x1 - s * w1 / 2, y1 + k * w1 / 2); x.lineTo(x2 - s * w2 / 2, y2 + k * w2 / 2);
    x.lineTo(x2 + k * w2 * 0.6, y2 + s * w2 * 0.6); x.lineTo(x2 + s * w2 / 2, y2 - k * w2 / 2); x.lineTo(x1 + s * w1 / 2, y1 - k * w1 / 2); x.fill();
  }
  const dot = (x, px, py, r, col) => { if (r <= 0) return; x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
  const LIFE = { botan: 2, kiku: 2.4, yanagi: 3.4, senrin: 2.8, shaku: 3.4 };
  const out = t => 1 - Math.pow(1 - Math.min(1, t), 3);

  function rays(x, R, sd, n, t, fall, col, tip, w, from = 0.3) {
    const r = rng(sd), e = out(t / 0.75), thin = Math.max(0, 1 - Math.max(0, t - 1.3) / 1);
    for (let i = 0; i < n; i++) {
      const a = (i + r() * 0.5) / n * Math.PI * 2, len = R * (0.86 + r() * 0.2), g = fall * t * t, h = len * e, b = len * Math.max(from * e, (t - 0.45) * 0.8 * e);
      if (b >= h || !thin) continue;
      cut(x, Math.cos(a) * b, Math.sin(a) * b + g * 0.45, Math.cos(a) * h, Math.sin(a) * h + g, w * 0.25 * thin, w * thin, col);
      if (tip) dot(x, Math.cos(a) * h, Math.sin(a) * h + g, w * 0.95 * thin, tip);
    }
  }
  function ring(x, R, sd, n, t, fall, col, rad) {
    const r = rng(sd), e = out(t / 0.7), thin = Math.max(0, 1 - Math.max(0, t - 1.1) / 0.9);
    for (let i = 0; i < n; i++) { const a = (i + r() * 0.4) / n * Math.PI * 2, d = R * e * (0.94 + r() * 0.1); dot(x, Math.cos(a) * d, Math.sin(a) * d + fall * t * t, rad * thin, col); }
  }
  // 花火長什麼樣只看 b.sd 和 t：天上和收攤的版畫是同一套畫法
  function bloom(x, b, t) {
    const [p, q] = KINDS[b.k].col, id = KINDS[b.k].id, sd = b.sd;
    x.save(); x.translate(b.x, b.y);
    if (t < 0.09) dot(x, 0, 0, 16 + b.k * 5, PAPER);
    else if (id === 'botan') { ring(x, 62, sd, 26, t, 9, p, 4.6); ring(x, 42, sd + 1, 18, t, 9, p, 4); ring(x, 21, sd + 2, 10, t, 9, q, 3.6); }
    else if (id === 'kiku') { rays(x, 84, sd, 34, t, 11, p, q, 4); rays(x, 38, sd + 1, 14, t, 11, q, null, 3.4); }
    else if (id === 'yanagi') {
      const r = rng(sd), e = out(t / 1.1), thin = Math.max(0, 1 - Math.max(0, t - 2.2) / 1.1);
      for (let i = 0; i < 24; i++) {
        const a = -Math.PI * (0.04 + 0.92 * (i + r() * 0.6) / 24), v = 54 + r() * 38, dx = Math.cos(a) * v, dy = Math.sin(a) * v * 0.8, drop = 66 + r() * 46;
        let ox = 0, oy = 0; const lo = Math.max(0, (t - 1.2) / 2.2), hi = Math.min(1, t / 1.9);
        for (let j = 0; j <= 9; j++) { const u = lo + (hi - lo) * j / 9, X = dx * out(u * 1.5) , Y = dy * out(u * 1.9) + drop * u * u * 1.5; if (j) cut(x, ox, oy, X, Y, 2.3 * thin, 2.5 * thin, i % 4 ? p : q); ox = X; oy = Y; }
        if (thin && t > 0.3) dot(x, ox, oy, 2.7 * thin * e, q);
      }
    } else if (id === 'senrin') {
      if (t < 0.7) rays(x, 46, sd, 14, t, 4, PAPER, null, 2.6);
      const r = rng(sd + 5);
      for (let i = 0; i < 19; i++) {
        const a = r() * 7, d = 98 * Math.sqrt(r()), t2 = t - 0.45 - r() * 0.6, col = [p, q, RED, PAPER][Math.floor(r() * 4)];
        if (t2 <= 0) { if (t > 0.1) dot(x, Math.cos(a) * d * out(t / 0.6), Math.sin(a) * d * out(t / 0.6), 1.6, PAPER); continue; }
        x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); ring(x, 17, sd + i, 9, t2, 5, col, 2.7); dot(x, 0, 5 * t2 * t2, 2.8 * Math.max(0, 1 - Math.max(0, t2 - 1) / 0.8), PAPER); x.restore();
      }
    } else {
      rays(x, 158, sd, 56, t * 0.86, 13, p, RED, 5.2, 0.42); ring(x, 74, sd + 3, 28, t * 0.9, 12, q, 5); ring(x, 34, sd + 4, 13, t * 0.9, 12, PAPER, 4.6);
    }
    x.restore();
  }

  // ---- 夜景：對岸的町、橋、河、河堤上的人 ----
  function scene(x, h, wy, by) {
    const r = rng(77);
    x.fillStyle = SKY; x.fillRect(0, 0, W, h);
    for (let i = 0; i < 46; i++) dot(x, r() * W, r() * wy * 0.85, 0.5 + r() * 0.7, '#6d6a86');
    x.fillStyle = '#2b2a45'; x.beginPath(); x.moveTo(0, wy); x.lineTo(0, wy - 30);
    for (let i = 0, px = 0; px < W; i++) { const w = 20 + r() * 26, t = 17 + r() * 27; x.lineTo(px, wy - t); x.lineTo(px + w / 2, wy - t - (i % 3 ? 7 : 0)); x.lineTo(px + w, wy - t); px += w; }
    x.lineTo(W, wy); x.fill();
    for (let i = 0; i < 26; i++) { x.fillStyle = i % 5 ? GOLD : RED; x.fillRect(r() * W, wy - 6 - r() * 13, 3.4, 4.6); }
    x.fillStyle = '#25306b'; x.fillRect(0, wy, W, h - wy);
    // 木橋
    x.strokeStyle = '#14121c'; x.lineWidth = 6; x.beginPath(); x.moveTo(-10, wy + 16); x.quadraticCurveTo(80, wy - 15, 178, wy + 15); x.stroke();
    x.lineWidth = 3.4; [16, 50, 86, 122, 154].forEach(px => { x.beginPath(); x.moveTo(px, wy + 1); x.lineTo(px, wy + 30); x.stroke(); });
    x.lineWidth = 1.8; x.beginPath(); x.moveTo(-10, wy + 5); x.quadraticCurveTo(80, wy - 26, 178, wy + 4); x.stroke();
    for (let i = 0; i < 24; i++) { const px = r() * W, py = wy + 9 + r() * (by - wy - 4), w = 12 + r() * 38; cut(x, px, py, px + w, py, 0.5, 2, '#3a4a9c'); }
    // 放花火的船
    x.fillStyle = '#14121c'; x.beginPath(); x.moveTo(205, wy + 28); x.lineTo(322, wy + 26); x.lineTo(309, wy + 41); x.lineTo(217, wy + 41); x.fill();
    for (let i = 0; i < 7; i++) x.fillRect(222 + i * 13, wy + 17, 7, 13);
    x.fillStyle = '#14121c'; x.beginPath(); x.moveTo(0, h); x.lineTo(0, by + 8); for (let i = 0; i <= 13; i++) x.lineTo(i * 30, by + 6 + r() * 6); x.lineTo(W, h); x.fill();
  }
  // 一個人的後腦勺和肩膀，八種髮型
  function person(x, p, lift = 0) {
    const s = p.s, col = p.col;
    x.save(); x.translate(p.x, p.y - lift); x.scale(s, s); x.fillStyle = col;
    x.beginPath(); x.moveTo(-14, 34); x.quadraticCurveTo(-14, 11, -4, 10); x.lineTo(4, 10); x.quadraticCurveTo(14, 11, 14, 34); x.fill();
    x.fillStyle = '#b98f6d'; x.fillRect(-2.6, 5, 5.2, 7);
    x.fillStyle = INK; x.beginPath(); x.ellipse(0, 0, 7.6, 9, 0, 0, 7); x.fill();
    if (p.h === 0) dot(x, 0, -10, 4.4, INK);
    else if (p.h === 1) { x.fillStyle = PAPER; x.fillRect(-7.6, -4, 15.2, 3); }
    else if (p.h === 2) { x.fillStyle = DEEP; x.beginPath(); x.ellipse(0, -4, 8.4, 6, 0, Math.PI, 0); x.fill(); x.fillRect(-9.6, -4.4, 19.2, 2); }
    else if (p.h === 3) { dot(x, -7, 3, 3.6, INK); dot(x, 7, 3, 3.6, INK); }
    else if (p.h === 4) { x.fillStyle = '#cfc19c'; x.beginPath(); x.moveTo(-14, -1); x.lineTo(0, -12); x.lineTo(14, -1); x.fill(); }
    else if (p.h === 5) dot(x, 5, -8, 2.6, RED);
    else if (p.h === 6) { x.strokeStyle = col; x.lineWidth = 4.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(11, 17); x.lineTo(15, -4); x.stroke(); dot(x, 16, -9, 6.6, PAPER); dot(x, 16, -9, 2.4, RED); }
    x.restore();
  }
  const MAXH = 120, slots = () => { const r = rng(9), a = []; [[0, 0.74, 34], [22, 0.86, 38], [46, 1, 48]].forEach(([dy, s, n], row) => { for (let i = 0; i < n; i++) a.push({ row, x: (i + 0.5 + (r() - 0.5) * 0.7) / n * (W + 16) - 8, y: bankY() + dy + r() * 7, s: s * (r() < 0.16 ? 0.74 : 1), h: Math.floor(r() * 8), col: ['#3a3350', '#5b2f3a', '#2c3f78', '#4a4038', '#7a3a34', '#34544c'][Math.floor(r() * 6)], o: r() + row * 0.12 }); }); return a.sort((p, q) => p.o - q.o).slice(0, MAXH); };
  let seats = [];
  function bake() { const x = folk.getContext('2d'); x.setTransform(S, 0, 0, S, 0, 0); x.clearRect(0, 0, W, H); heads.filter(p => p.t >= 1).sort((a, b) => a.y - b.y).forEach(p => person(x, p)); }
  function size() {
    const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); H = W * r.height / r.width; S = r.width * d / W;
    [cv, back, folk].forEach(v => { v.width = Math.round(W * S); v.height = Math.round(H * S); });
    const x = back.getContext('2d'); x.setTransform(S, 0, 0, S, 0, 0); scene(x, H, waterY(), bankY());
    const n = heads.length; seats = slots(); heads = seats.slice(0, n).map(p => ({ ...p, t: 1 })); bake();
  }

  // ---- 放 ----
  const TOP = [166, 178, 160, 190, 246], low = () => waterY() - 108;
  function launch(px, py, pid) {
    const k = KINDS[pick]; hideTip();
    if (shells.length >= 3) return;
    if (gold < k.cost) { const g = $('gold'); g.classList.remove('no'); void g.offsetWidth; g.classList.add('no'); return; }
    gold -= k.cost; shots += 1; paintTop(); rack();
    const m = k.id === 'shaku' ? 84 : 44;
    shells.push({ k: pick, x0: 226 + (shots % 7) * 13, x1: Math.max(m, Math.min(W - m, px)), t: 0, pid, let: false, sd: (Math.random() * 1e9) | 0 });
    noise('up');
  }
  const free = pid => shells.forEach(s => { if (s.pid === pid) s.let = true; });
  const RISE = 1.55, yAt = (t, k) => waterY() + 14 - (waterY() + 14 - Math.min(low(), TOP[k])) * (1 - Math.pow(1 - Math.min(1, t / RISE), 1.8)), xAt = s => s.x0 + (s.x1 - s.x0) * out(s.t / RISE * 1.25);
  function burst(s) {
    const k = KINDS[s.k], b = { k: s.k, x: xAt(s), y: yAt(s.t, s.k), sd: s.sd, t: 0 };
    bursts.push(b); log.push({ k: b.k, x: b.x, y: (b.y - 150) / Math.max(1, low() - 150), sd: b.sd });
    const fresh = !recent.includes(s.k), chain = now - bangAt < 1.1, add = Math.round(k.crowd * (fresh ? 2 : 1) * (chain ? 1.5 : 1));
    recent = [s.k, ...recent].slice(0, 2); bangAt = now; crowd += add;
    pops.push({ x: b.x, y: waterY() - 118, t: 0, a: `+${add} 人`, b: chain ? '連放 ×1.5' : fresh && log.length > 1 ? '換花樣 ×2' : '' });
    if (k.cost >= 250) pops.push({ x: 290 + Math.random() * 40, y: bankY() - 14, t: -0.35, a: '玉屋——！', b: '' });
    const want = Math.min(MAXH, Math.ceil(crowd / 6)); for (let i = heads.length; i < want; i++) heads.push({ ...seats[i], t: -Math.random() * 0.9 });
    if (navigator.vibrate) navigator.vibrate(k.cost >= 250 ? 40 : 14);
    noise('bang', k.cost);
    if (TALK[talkN] && crowd >= TALK[talkN][0]) { while (TALK[talkN + 1] && crowd >= TALK[talkN + 1][0]) talkN += 1; say(TALK[talkN]); talkN += 1; }
    $('close').style.visibility = 'visible';
  }
  function say([, face, text]) { const el = $('say'); window.drawStoryPortrait(el.querySelector('canvas'), face); el.querySelector('p').textContent = text; el.classList.remove('off'); clearTimeout(talkT); talkT = setTimeout(() => el.classList.add('off'), 3200); }
  const hideTip = () => $('tip').classList.add('hidden');

  // ---- 聲音：只用雜訊做「咻」和「砰」，不用單音（正式的要另外做試聽頁給人選） ----
  let ac = null, buf = null;
  function noise(what, cost = 0) {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      if (ac.state === 'suspended') ac.resume();
      const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime, big = cost / 600;
      n.buffer = buf; n.connect(f); f.connect(g); g.connect(ac.destination);
      if (what === 'up') { f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2100, t + 0.8); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); n.start(t, Math.random()); n.stop(t + 1); }
      else { f.type = 'lowpass'; f.frequency.setValueAtTime(900 - 400 * big, t); f.frequency.exponentialRampToValueAtTime(70, t + 0.6 + big); g.gain.setValueAtTime(0.75 + 0.25 * big, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7 + big); n.start(t, Math.random()); n.stop(t + 2); }
    } catch (_) {}
  }

  // ---- 畫面 ----
  function text(x, s, px, py, sz, col, al = 'center') { x.font = `800 ${sz}px "Shippori Mincho B1", "Noto Serif TC", serif`; x.textAlign = al; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = SKY; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py); }
  function frame(ms) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; if (ended) return; now += dt;
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(S, 0, 0, S, 0, 0);
    for (const s of shells) {
      s.t += dt; const y = yAt(s.t, s.k);
      if (s.t >= RISE || (s.let && y <= low())) { s.dead = true; burst(s); continue; }
      const x = xAt(s), q = { ...s, t: Math.max(0, s.t - 0.13) }; cut(c, xAt(q), yAt(q.t, s.k), x, y, 0.6, 4.2, GOLD); dot(c, x, y, 2.8, PAPER);
    }
    shells = shells.filter(s => !s.dead);
    const wy = waterY();
    for (const b of bursts) { b.t += dt; bloom(c, b, b.t);
      const f = Math.max(0, 1 - b.t / 1.6); if (f) for (let i = 0; i < 7; i++) { const w = (54 - i * 5) * f * (1 + b.k * 0.22), px = b.x + Math.sin(i * 2.3 + now * 5) * 7; cut(c, px - w / 2, wy + 8 + i * 9, px + w / 2, wy + 8 + i * 9, 1, 3, KINDS[b.k].col[i % 2]); } }
    bursts = bursts.filter(b => b.t < LIFE[KINDS[b.k].id]);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(folk, 0, 0); c.setTransform(S, 0, 0, S, 0, 0);
    let done = false; heads.forEach(p => { if (p.t < 1) { p.t = Math.min(1, p.t + dt * 2.6); if (p.t > 0) person(c, p, Math.sin(p.t * Math.PI) * 12 - (1 - p.t) * 40); if (p.t === 1) done = true; } }); if (done) bake();
    for (const p of pops) { p.t += dt; if (p.t > 0) { const y = p.y - out(p.t) * 20; text(c, p.a, Math.max(48, Math.min(W - 48, p.x)), y, 20, PAPER); if (p.b) text(c, p.b, Math.max(48, Math.min(W - 48, p.x)), y - 23, 16, GOLD); } }
    pops = pops.filter(p => p.t < 1.15);
    if (shown !== crowd) { shown += Math.max(1, Math.round((crowd - shown) * 0.12)); if (shown > crowd) shown = crowd; $('crowd').firstChild.textContent = shown.toLocaleString(); }
  }
  function ball(v, k, lock) { const x = v.getContext('2d'), [a, b] = KINDS[k].col, r = 25 + k * 3.6; x.setTransform(1, 0, 0, 1, 50, 50); x.clearRect(-50, -50, 100, 100); dot(x, 0, 0, r + 4, INK); dot(x, 0, 0, r, lock ? '#6b6258' : '#cfc19c'); x.save(); x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip(); if (!lock) { cut(x, -50, 8, 50, -5, 13, 12, a); cut(x, -8, -50, 7, 50, 8, 9, b); } x.restore(); cut(x, 0, -r + 2, 5, -r - 11, 5, 3.4, lock ? '#6b6258' : PAPER); }
  function rack() {
    const el = $('rack');
    if (!el.children.length) KINDS.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<canvas width="100" height="100"></canvas><span></span><small></small>'; b.onclick = () => { if (shots < k.need) return; pick = i; rack(); }; el.appendChild(b); });
    KINDS.forEach((k, i) => { const b = el.children[i], lock = shots < k.need; b.className = lock ? 'lock' : i === pick ? 'on' : ''; ball(b.children[0], i, lock); b.children[1].textContent = k.name; b.children[2].textContent = lock ? `再放 ${k.need - shots} 發` : k.cost; b.setAttribute('aria-pressed', i === pick); });
  }
  const paintTop = () => { $('gold').lastChild.textContent = gold.toLocaleString(); };

  // ---- 收攤：整晚的花火疊成一張版畫 ----
  function print() {
    const p = $('print'), x = p.getContext('2d'), k = p.width / W, h = 500, wy = 372, by = 420;
    x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = PAPER; x.fillRect(0, 0, W, 585);
    x.save(); x.translate(15, 15); x.scale(360 / W, 360 / W); x.beginPath(); x.rect(0, 0, W, h); x.clip(); scene(x, h, wy, by);
    const z = Math.max(0.46, 0.74 - log.length * 0.012); // 放越多，每一朵畫小一點，才不會疊成一團
    log.slice().sort((a, b) => b.k - a.k).forEach(b => { x.save(); x.translate(b.x, 66 + Math.max(0, Math.min(1, b.y)) * 190); x.scale(z, z); bloom(x, { ...b, x: 0, y: 0 }, KINDS[b.k].id === 'yanagi' ? 1.5 : KINDS[b.k].id === 'senrin' ? 1.3 : 0.72); x.restore(); });
    heads.slice().sort((a, b) => a.y - b.y).forEach(q => person(x, { ...q, y: q.y - bankY() + by + 8 })); x.restore();
    x.fillStyle = INK; x.textAlign = 'left'; x.font = '800 25px "Shippori Mincho B1", "Noto Serif TC", serif'; x.fillText(`${log.length} 發花火`, 18, 522);
    x.font = '800 16px "Shippori Mincho B1", "Noto Serif TC", serif'; x.fillText(`${crowd.toLocaleString()} 人來看`, 18, 552);
    x.fillStyle = '#a5332a'; x.fillRect(328, 496, 46, 66); x.fillStyle = PAPER; x.textAlign = 'center'; x.font = '800 25px "Shippori Mincho B1", "Noto Serif TC", serif'; x.fillText('花', 351, 525); x.fillText('火', 351, 553);
  }
  $('close').onclick = () => { if (!log.length) return; shells.forEach(s => { s.t = Math.max(s.t, 0.8); burst(s); }); shells = []; ended = true; $('say').classList.add('off'); print(); $('end').classList.remove('hidden'); };
  $('again').onclick = () => { gold = START; crowd = shown = 0; log = []; recent = []; heads = []; bursts = []; pops = []; talkN = 0; bake(); $('crowd').firstChild.textContent = '0'; $('close').style.visibility = 'hidden'; $('end').classList.add('hidden'); ended = false; paintTop(); };
  $('keep').onclick = () => $('print').toBlob(async b => {
    const f = new File([b], 'hanabi.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (_) {} return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'hanabi.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} const r = cv.getBoundingClientRect(); launch((e.clientX - r.left) / r.width * W, 0, e.pointerId); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, e => free(e.pointerId)));
  window.addEventListener('blur', () => shells.forEach(s => { s.let = true; }));
  cv.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('resize', size);
  { const x = $('ingot').getContext('2d'); x.fillStyle = INK; x.beginPath(); x.moveTo(12, 3); x.lineTo(48, 3); x.lineTo(59, 33); x.lineTo(1, 33); x.fill(); x.fillStyle = GOLD; x.beginPath(); x.moveTo(15, 7); x.lineTo(45, 7); x.lineTo(53, 29); x.lineTo(7, 29); x.fill(); }
  size(); rack(); paintTop(); requestAnimationFrame(frame);
  window.HANABI = { get st() { return { gold, crowd, shots, shells: shells.length, bursts: bursts.length, log: log.length, heads: heads.length }; } };
})();
