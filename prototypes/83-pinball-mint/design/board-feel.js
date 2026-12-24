// 打珠耐看度提案：text 小字減量、jack 大當變鮮豔、red 紅色收斂、live 風景會動（先做九州三關）
// 只改畫面：不碰錢、機率、物理與時間快慢。四項可以分開開關
(() => {
  const TAU = Math.PI * 2, L0 = -50, R0 = 620, FLOOR = 770, CHUTE = 536, H = 760;
  const flags = { text: 0, jack: 0, red: 0, live: 0 };
  const on = k => !!flags[k];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let c, p;
  const fill = (col, fn) => { c.beginPath(); fn(); c.fillStyle = col; c.fill(); };
  const poly = (col, ...q) => fill(col, () => { q.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); });
  const box = (col, x, y, w, h) => fill(col, () => c.rect(x, y, w, h));
  const discs = (col, list) => fill(col, () => list.forEach(([x, y, r]) => { if (r > 0.5) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } }));
  const line = (col, w, fn) => { c.beginPath(); fn(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
  const ridge = (col, base, ...q) => poly(col, [L0, base], ...q, [R0, base]);
  const ground = (col, y) => box(col, L0, y, R0 - L0, FLOOR - y);
  const clamp = v => Math.max(0, Math.min(1, v));

  // ---- 1. 小字：平常加分不出字；同一種合併成一個往上加；倍率留著 ----
  const INKY = '#3a2618', MULT = '#17555e';
  function pop(run, x, y, text, color) {
    const t = String(text);
    if (/^\+\d+$/.test(t)) return true; // 普通加值：零件自己會亮
    if (/^\d+\D+!!$/.test(t)) return true; // 連擊數上面的牌子已經有
    if (/^(連動!|RELAY!)/.test(t)) return true; // 繩子會亮
    const gain = t.match(/^(.*?)\s?\+(\$?)(\d+)(?: \+\d+| ★)?$/);
    if (gain && gain[1]) {
      const key = gain[1] + gain[2], old = run.popups.find(q => q.key === key && q.life > 0 && !q.landed);
      if (old) { old.sum += +gain[3]; old.text = `${gain[1]}+${gain[2]}${old.sum}`; old.life = 40; old.y = old.y0; return true; }
      room(run); y = clear(run, x, y); run.popups.push({ x, y: y - 24, y0: y - 24, vx: 0, key, sum: +gain[3], text: t, color: on('red') ? INKY : color, life: 40 });
      return true;
    }
    const same = run.popups.find(q => q.text === t && q.life > 0);
    if (same) { same.life = 40; return true; }
    room(run); y = clear(run, x, y); run.popups.push({ x, y: y - 24, vx: 0, big: / ?[x×]\d/.test(t) ? 1 : 0, text: t, color: on('red') ? (/[x×]\d/.test(t) ? MULT : INKY) : color, life: 40 });
    return true;
  }
  // 跟別的字太近就往上挪一行
  const clear = (run, x, y) => { for (let k = 0; k < 6 && run.popups.some(q => !q.hold && Math.abs(q.x - x) < 96 && Math.abs(q.y + 24 - y) < 19); k++) y -= 20; return Math.max(110, y); };
  const LIMIT = 6;
  function room(run) { // 滿了就拿掉最舊的小加分，倍率後拿
    while (run.popups.filter(q => !q.hold).length >= LIMIT) {
      let i = run.popups.findIndex(q => !q.hold && !q.big); if (i < 0) i = run.popups.findIndex(q => !q.hold);
      run.popups.splice(i, 1);
    }
  }

  // ---- 3. 紅色只留給大當、花瓣、發射鈕：繩子改稻草色，軌跡改成墨藍、越後面越細 ----
  function rope(g, a, b, hot, ghost) {
    g.save(); g.lineCap = 'round'; g.globalAlpha = ghost ? 0.5 : 1; g.setLineDash([]);
    const seg = () => { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); };
    g.strokeStyle = hot > 0.05 ? '#fff3b0' : '#5c4128'; g.lineWidth = 6.5 + hot * 6; seg();
    g.strokeStyle = hot > 0.05 ? '#f2b632' : '#dcbf85'; g.lineWidth = 3.8 + hot * 1.5; seg();
    g.strokeStyle = hot > 0.05 ? '#fff3b0' : '#a98650'; g.lineWidth = 1.6; g.setLineDash([3, 6]); seg();
    g.restore();
  }
  function trail(g, b) {
    const tr = b.trail, n = tr.length;
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#2c3a5c';
    for (let i = 1; i < n; i++) { const k = i / n; g.globalAlpha = 0.08 + k * 0.26; g.lineWidth = b.r * (0.25 + k * 1.1); g.beginPath(); g.moveTo(tr[i - 1].x, tr[i - 1].y); g.lineTo(tr[i].x, tr[i].y); g.stroke(); }
    g.restore();
  }

  // ---- 顏色：越熱越飽和，不是越暗 ----
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const boost = (h, k) => { const v = rgb(h), g = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; return `rgb(${v.map(x => Math.round(Math.max(0, Math.min(255, g + (x - g) * (1 + k * 0.95) + k * 5))))})`; };
  const PAL = [
    { sky: '#eeb487', cloud: '#f7d9b4', far: '#c08d86', mt2: '#b58e94', shore: '#bf9a80', roof: '#b97762', cloth: '#ecc592', wall: '#d6a47c', wood: '#a0705e', lamp: '#dc7a5c', light: '#ffe39a', sun: '#f6d79a' },
    { sky: '#bcdbe4', cloud: '#eef4ee', far: '#a5c3bd', mt: '#93ae98', mt2: '#abc2a8', sea: '#8ab6c6', wave: '#a5c9d4', wood: '#b48a70', lava: '#e59a70', light: '#ffd27a', sail: '#f3ead2' },
    { sky: '#e3e8d8', cloud: '#f5f2e2', far: '#c2cec4', sea: '#b0cdca', wave: '#c7deda', shore: '#d2cbae', wood: '#b0988a', lamp: '#d6a08a', ship: '#8c9ca4', ship2: '#a4b2b6', sail: '#e6d3a8', light: '#ffdf8e', sun: '#f1dfa6' }
  ];
  const palOf = {};
  const pal = (id, heat) => { const q = Math.round(heat * 10), k = id * 100 + q; return palOf[k] || (palOf[k] = Object.fromEntries(Object.entries(PAL[id]).map(([n, v]) => [n, boost(v, q / 10)]))); };

  // ---- 4. 風景：不動的部分畫進底圖，主角每一格重畫 ----
  const BASE = [
    () => {
      box(p.sky, L0, 0, R0 - L0, FLOOR); discs(p.sun, [[118, 330, 66]]);
      ridge(p.far, 440, [L0, 330], [70, 292], [150, 316], [236, 240], [300, 224], [372, 262], [470, 318], [R0, 300]); ground(p.shore, 420);
      [-24, 582].forEach(x => { box(p.wall, x - 60, 440, 120, 240); poly(p.mt2, [x - 92, 452], [x - 56, 392], [x + 56, 392], [x + 92, 452]); });
      box(p.wall, 112, 340, 334, 330); box(p.cloth, 134, 356, 290, 214);
      poly(p.roof, [52, 348], [116, 236], [442, 236], [506, 348]); poly(p.mt2, [116, 236], [442, 236], [452, 254], [106, 254]);
    },
    () => {
      box(p.sky, L0, 0, R0 - L0, FLOOR); ridge(p.far, 520, [L0, 470], [80, 440], [500, 450], [R0, 466]);
      ridge(p.mt, 640, [L0, 604], [66, 478], [138, 338], [186, 250], [232, 262], [279, 252], [330, 264], [376, 246], [430, 348], [500, 474], [R0, 610]);
      ground(p.sea, 612);
    },
    () => {
      box(p.sky, L0, 0, R0 - L0, FLOOR); discs(p.sun, [[112, 214, 54]]);
      ridge(p.far, 470, [L0, 416], [60, 372], [120, 330], [150, 326], [212, 380], [330, 420], [R0, 398]); ground(p.sea, 456);
    }
  ];
  const puff = (t, x, y, n, rise, drift, r) => discs(p.cloud, Array.from({ length: n }, (_, i) => { const u = (t + i / n) % 1; return [x + drift * u + Math.sin((u + i) * 5) * 7, y - rise * u, r * (0.5 + u * 0.9) * Math.min(1, (1 - u) * 4)]; }));
  const burst = (x, y, r, u, col) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, k = 1 - (1 - u) ** 3; line(col[i % col.length], 7 * (1 - u) + 1, () => { c.moveTo(x + Math.cos(a) * r * k * 0.45, y + Math.sin(a) * r * k * 0.45); c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k + u * u * 14); }); } };
  const waves = (t, list) => list.forEach(([x, y, w], i) => { const d = Math.sin(t * 0.9 + i * 1.7) * 14; line(p.wave, 7, () => { c.moveTo(x + d, y); c.quadraticCurveTo(x + d + w / 2, y - 10, x + d + w, y); }); });
  const lantern = (x, y, w, h, a, lit) => { c.save(); c.translate(x, y - h / 2 - 8); c.rotate(a); c.translate(0, h / 2 + 8); fill(p.lamp, () => c.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU)); if (lit > 0.02) { c.globalAlpha = lit; fill(p.light, () => c.ellipse(0, 0, w * 0.34, h * 0.36, 0, 0, TAU)); c.globalAlpha = 1; } box(p.wood, -w * 0.27, -h / 2 - 5, w * 0.54, 10); box(p.wood, -w * 0.27, h / 2 - 5, w * 0.54, 10); c.restore(); };
  // t 秒、g 這一波離帳單多近（0～1）、k 剛剛的連撞（0～1）、j 大當後幾秒（沒有就是 9）
  const LIVE = [
    (t, g, k, j) => { // 屋台：越賺越亮、湯越滾；大當放煙火
      const lit = clamp(g * 0.85 + k * 0.3), sway = Math.sin(t * 1.3) * 0.05 + Math.sin(t * 9) * 0.07 * k;
      if (j < 1.9) [[150, 150, 0], [404, 132, 0.25], [279, 176, 0.5]].forEach(([x, y, d]) => burst(x, y, 92, (j - d) / 1.2, [p.light, p.cloud, p.lamp]));
      c.globalAlpha = lit; box(p.light, 134, 356, 290, 214); c.globalAlpha = 1;
      for (let i = 0; i < 5; i++) { const x = 116 + i * 66, d = Math.sin(t * 1.7 + i * 0.8) * (4 + k * 6); fill(i % 2 ? p.cloth : p.lamp, () => { c.moveTo(x, 348); c.lineTo(x + 62, 348); c.lineTo(x + 62 + d, 424); c.quadraticCurveTo(x + 31 + d, 440, x + d, 424); c.closePath(); }); }
      puff(t * (0.22 + g * 0.2), 218, 560, 4 + Math.round(g * 3), 120 + g * 50, 16, 18 + g * 10);
      box(p.cloth, 92, 604, 374, 24); box(p.wall, 112, 628, 334, 60);
      [178, 279, 380].forEach(x => { box(p.wood, x - 26, 654, 52, 13); [-18, 11].forEach(d => box(p.wood, x + d, 667, 7, 44)); });
      poly(p.wood, [180, 566], [256, 566], [244, 604], [192, 604]);
      lantern(76, 440, 66, 92, sway, lit); lantern(482, 440, 66, 92, -sway, lit);
    },
    (t, g, k, j) => { // 火口：熔岩照進度往下流；大當噴發
      const up = j < 2.2 ? Math.sin(clamp(j / 0.25) * Math.PI / 2) * clamp((2.2 - j) / 0.7) : 0;
      puff(t * 0.09, 268, 206, 7, 110, 210, 40 + g * 10 + k * 6);
      if (up > 0) { // 熔岩柱與火山彈，都從火口後面冒出來
        const tongue = (col, x, w, h, lean) => fill(col, () => { const y = 262 - h * up * (1 + Math.sin(t * 11 + x) * 0.06); c.moveTo(x - w, 266); c.quadraticCurveTo(x - w * 0.5 + lean * 0.3, 262 - h * up * 0.5, x + lean, y); c.quadraticCurveTo(x + w * 0.7 + lean * 0.3, 262 - h * up * 0.5, x + w, 266); c.closePath(); });
        tongue(p.lava, 232, 26, 104, -34); tongue(p.lava, 328, 26, 118, 36); tongue(p.lava, 256, 28, 164, -14); tongue(p.lava, 304, 28, 148, 16); tongue(p.lava, 280, 32, 206, 3);
        tongue(p.light, 262, 14, 92, -8); tongue(p.light, 298, 14, 84, 9); tongue(p.light, 280, 17, 128, 1);
        for (let i = 0; i < 14; i++) { const u = j - (i % 5) * 0.16, vx = (i - 6.5) * 34, x = 279 + vx * u, y = 230 - (300 + (i * 53) % 130) * u + 330 * u * u; if (u > 0 && y < 600) { c.save(); c.translate(x, y); c.rotate(Math.atan2(-300 + 660 * u, vx) + Math.PI / 2); fill(i % 3 ? p.lava : p.light, () => { c.moveTo(0, -15); c.quadraticCurveTo(11, 4, 0, 11); c.quadraticCurveTo(-11, 4, 0, -15); }); c.restore(); } }
      }
      ridge(p.mt, 640, [L0, 604], [66, 478], [138, 338], [186, 250], [232, 262], [279, 252], [330, 264], [376, 246], [430, 348], [500, 474], [R0, 610]);
      const flow = (x, y, dx, len, w) => { const wob = Math.sin(t * 2 + x) * 2; fill(p.lava, () => { c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.6 + dx * 0.3, y + len * 0.5, x + dx - w * 0.8, y + len); c.quadraticCurveTo(x + dx, y + len + w * 1.5 + wob, x + dx + w * 0.8, y + len); c.quadraticCurveTo(x + w * 0.8 + dx * 0.4, y + len * 0.5, x + w, y); c.closePath(); }); if (len > 90) line(p.light, 5 + k * 4, () => { c.moveTo(x, y + 12); c.quadraticCurveTo(x + dx * 0.35, y + len * 0.5, x + dx, y + len * 0.86); }); };
      fill(p.lava, () => { c.moveTo(196, 256); c.lineTo(364, 254); c.quadraticCurveTo(346, 296, 279, 300); c.quadraticCurveTo(212, 296, 196, 256); c.closePath(); });
      flow(238, 284, -24, 40 + g * 250, 19); flow(322, 284, 22, 30 + g * 190, 17); flow(281, 290, 6, 14 + Math.max(0, g - 0.35) * 330, 15);
      poly(p.mt2, [186, 250], [232, 262], [214, 300], [196, 330], [170, 300], [150, 356], [138, 338]); poly(p.mt2, [376, 246], [430, 348], [418, 368], [396, 320], [378, 340], [360, 296]);
      ground(p.sea, 612); waves(t, [[40, 650, 120], [400, 646, 120], [210, 676, 150]]);
      c.save(); c.translate(118 + Math.sin(t * 0.25) * 16, 622 + Math.sin(t * 1.4) * 3); c.rotate(Math.sin(t * 1.4 + 1) * 0.04 * (1 + k * 2)); c.translate(-118, -622);
      poly(p.wood, [70, 616], [166, 616], [148, 640], [88, 640]); poly(p.sail, [116, 556], [116, 612], [76, 612]); poly(p.sail, [124, 540], [124, 612], [160, 612]); c.restore();
    },
    (t, g, k, j) => { // 黑船：帆照進度放下來；大當時砲窗齊放
      const shot = j < 2 ? 1 : 0;
      c.save(); c.translate(279, 520 + Math.sin(t * 1.1) * 4); c.rotate(Math.sin(t * 0.8) * 0.012 + Math.sin(t * 8) * 0.008 * k + (shot ? Math.sin(j * 14) * 0.02 * Math.max(0, 1 - j) : 0)); c.translate(-279, -520);
      puff(t * 0.12, 338, 326, 5, 90, 120, 22 + g * 10);
      [[150, 172], [279, 128], [410, 172]].forEach(([x, y], n) => { line(p.ship2, 9, () => { c.moveTo(x, y); c.lineTo(x, 470); });
        poly(p.lamp, [x + 4, y], [x + 40, y + 9 + Math.sin(t * 5 + n) * 4], [x + 4, y + 20]);
        [[0.24, 44], [0.5, 60]].forEach(([q, w], m) => { const top = y + (470 - y) * q, h = 14 + 54 * clamp(g * 1.5 - m * 0.3 + 0.18), b = Math.sin(t * 1.6 + n) * 4 + k * 5; line(p.wood, 6, () => { c.moveTo(x - w - 4, top); c.lineTo(x + w + 4, top); }); fill(p.sail, () => { c.moveTo(x - w, top); c.lineTo(x + w, top); c.quadraticCurveTo(x + w * 0.8 + b, top + h * 0.55, x + w * 1.02, top + h); c.quadraticCurveTo(x, top + h + 6 + b, x - w * 1.02, top + h); c.quadraticCurveTo(x - w * 0.8 + b, top + h * 0.55, x - w, top); c.closePath(); }); }); });
      box(p.ship2, 318, 330, 40, 134); box(p.lamp, 318, 344, 40, 18);
      fill(p.ship, () => { c.moveTo(34, 442); c.lineTo(92, 462); c.lineTo(470, 462); c.lineTo(546, 430); c.quadraticCurveTo(520, 540, 470, 566); c.lineTo(470, 590); c.lineTo(110, 590); c.lineTo(110, 566); c.quadraticCurveTo(60, 530, 34, 442); c.closePath(); });
      poly(p.ship2, [66, 476], [510, 476], [506, 490], [72, 490]); fill(p.ship2, () => { c.moveTo(338, 566); c.arc(278, 566, 60, 0, Math.PI, true); c.closePath(); });
      [98, 156, 372, 430].forEach((x, i) => { box(p.sail, x, 510, 30, 26); box(p.wood, x + 7, 517, 16, 12); const u = (j - i * 0.14) / 1.1; if (u > 0 && u < 1) { const s = x < 279 ? -1 : 1, q = 1 - (1 - u) ** 3; if (u < 0.22) poly(p.light, [x + 15, 508], [x + 15 + s * 74, 522], [x + 15, 538]); discs(p.cloud, [[x + 15 + s * 24 * q, 520 - q * 16, 24 * (1 - u) + 5], [x + 15 + s * 54 * q, 512 - q * 34, 30 * (1 - u) + 4], [x + 15 + s * 80 * q, 526 - q * 22, 22 * (1 - u) + 3]]); } });
      c.restore();
      if (shot) [[96, 150, 0.35], [462, 140, 0.6], [279, 96, 0.85]].forEach(([x, y, d]) => burst(x, y, 88, (j - d) / 1.1, [p.light, p.lamp, p.sail]));
      box(p.sea, L0, 560, R0 - L0, 90); waves(t, [[40, 590, 140], [330, 598, 160], [190, 624, 130]]);
      poly(p.shore, [L0, 622], [150, 640], [420, 648], [R0, 620], [R0, FLOOR], [L0, FLOOR]);
    }
  ];

  // 同一張底圖的鮮豔版：自己疊自己，飽和度和對比一起往上
  const vivid = new WeakMap();
  function vividOf(cv) {
    let o = vivid.get(cv); if (o) return o;
    o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const g = o.getContext('2d');
    g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.5; g.drawImage(cv, 0, 0);
    g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.4; g.fillStyle = '#ff2a00'; g.fillRect(0, 0, o.width, o.height);
    g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; g.drawImage(cv, 0, 0);
    vivid.set(cv, o); return o;
  }
  const S = { run: null, last: 0, heat: 0, mood: 0, kick: 0, combo: 0, jackAt: -1e9, seen: new WeakSet() };
  function scene(g, run, board, dx, bill) {
    const now = performance.now(), dt = Math.min(0.05, (now - S.last) / 1000); S.last = now;
    if (S.run !== run) Object.assign(S, { run, heat: 0, mood: 0, kick: 0, combo: 0, jackAt: -1e9 });
    (run.landSums || []).forEach(s => { if (s.tier === 3 && !S.seen.has(s)) { S.seen.add(s); S.jackAt = now; } });
    const j = (now - S.jackAt) / 1000;
    const want = on('jack') ? Math.max(run.reach || 0, j < 1.6 ? 1 : 0) : 0;
    S.heat += (want - S.heat) * Math.min(1, dt * (want > S.heat ? 9 : 2.6));
    const prev = run.wave > 0 ? (run.stage.bills || [])[run.wave - 1] || 0 : 0;
    S.mood += (clamp((run.cash - prev) / Math.max(1, bill - prev)) - S.mood) * Math.min(1, dt * 3);
    const cb = run.balls.reduce((m, b) => Math.max(m, b.combos || 0), 0); if (cb > S.combo && cb >= 3) S.kick = 1; S.combo = cb; S.kick = Math.max(0, S.kick - dt * 1.6);
    if (S.heat > 0.02) { g.save(); g.globalAlpha = Math.min(1, S.heat); g.drawImage(vividOf(board), dx, 0); g.restore(); }
    if (on('live') && LIVE[run.stage.id]) { c = g; p = pal(run.stage.id, S.heat); c.save(); LIVE[run.stage.id](still ? 0 : now / 1000, S.mood, still ? 0 : S.kick, still || !on('jack') ? 9 : j); c.restore(); }
  }
  // 大當預告：不壓暗，兩側燈跑馬＋底圖變鮮豔
  function reach(g, r) {
    const ph = Math.floor(performance.now() / 65);
    g.save();
    for (let i = 0; i < 12; i++) [34, CHUTE - 12].forEach(x => { const lit = (i + ph) % 3 === 0; g.fillStyle = lit ? '#ffe25c' : '#fff6dc'; g.strokeStyle = '#5c3419'; g.lineWidth = 1.6; g.globalAlpha = r; g.beginPath(); g.arc(x, 115 + i * 48, lit ? 6.5 : 4, 0, TAU); g.fill(); g.stroke(); });
    g.restore();
  }
  window.FEEL = { flags, on, pop, rope, trail, scene, reach, base(id, g) { if (!on('live') || !BASE[id]) return false; c = g; p = pal(id, 0); c.save(); BASE[id](); c.restore(); return true; } };
})();
