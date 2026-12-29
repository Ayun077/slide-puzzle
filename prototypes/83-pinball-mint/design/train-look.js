// 末班車加料提案（比較頁 train-look.html 用；定案後才搬進 game.js）
// 0＝現在；A＝月台：盤面換成車站，錢每到帳單的八分之一就有一位乘客上車、亮一扇窗，時間到電車開走
// B＝A 再加臨停車：六十秒內有三班車停進盤面的左、右、中，珠子碰到車廂就多拿錢
window.LOOK = (() => {
  const TAU = Math.PI * 2, W = 600, H = 760, MID = 279, SEATS = 8;
  const PAPER = '#f0e2c0', RED = '#cf8c78', INK = '#8a6a58', LIT = '#f6cf6a', DIM = '#b9a48c';
  const STOPS = [{ at: 50, x: 128 }, { at: 34, x: 430 }, { at: 18, x: MID }], STAY = 8, CAR = { w: 168, h: 62, y: 318 }, HIT = 0.006; // 每次上車給帳單的 0.6%
  let cv = null, g = null;
  const box = (c, col, ...a) => { c.fillStyle = col; c.fillRect(...a); };
  const poly = (c, col, ...p) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); c.fillStyle = col; c.fill(); };
  const on = run => run && run.train && g && g.v !== '0';

  // 不動的底：傍晚的山、月台屋簷、月台
  function still(arch) {
    if (cv) return cv;
    cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    arch(c); c.clip();
    box(c, '#efcfa2', 0, 0, W, H);
    c.beginPath(); c.arc(410, 250, 62, 0, TAU); c.fillStyle = '#e9a983'; c.fill();
    poly(c, '#d5b79c', [0, 460], [0, 330], [90, 214], [170, 300], [262, 196], [350, 306], [440, 232], [W, 350], [W, 460]);
    poly(c, '#bda58f', [0, 520], [0, 400], [120, 318], [230, 392], [330, 336], [450, 404], [W, 330], [W, 520]);
    // 屋簷：上緣一片，下緣鋸齒木邊
    box(c, '#b98f78', 0, 0, W, 74);
    for (let x = 0; x < W; x += 26) poly(c, '#b98f78', [x, 73], [x + 26, 73], [x + 26, 86], [x + 13, 98], [x, 86]);
    [70, 488].forEach(x => { box(c, '#c9a58c', x - 7, 74, 14, 540); poly(c, '#c9a58c', [x - 7, 96], [x - 52, 74], [x + 52, 74], [x + 7, 96], [x + 7, 122], [x - 7, 122]); });
    box(c, '#d9c39c', 0, 612, W, H - 612); box(c, '#f3dc94', 0, 626, W, 12); // 月台與黃線
    return cv;
  }
  const person = (c, x, y, k, col) => { // 剪影：頭、外套，三種樣子輪流
    c.fillStyle = col; c.beginPath(); c.arc(x, y - 46, 8, 0, TAU); c.fill();
    poly(c, col, [x - 7, y - 37], [x + 7, y - 37], [x + 13, y - 8], [x - 13, y - 8]); c.fillRect(x - 7, y - 9, 5, 9); c.fillRect(x + 2, y - 9, 5, 9);
    if (k % 3 === 0) c.fillRect(x - 13, y - 52, 26, 4); if (k % 3 === 1) c.fillRect(x + 11, y - 20, 11, 13);
  };
  const aboard = run => Math.min(SEATS, Math.floor(run.cash / run.stage.bills[0] * SEATS));

  // 會動的：電車、乘客、站鐘
  function live(c, run) {
    if (!on(run)) return;
    const u = run.train, n = aboard(run), now = performance.now();
    if (u.over) u.goAt = u.goAt || now;
    const go = u.goAt ? Math.min(1, (now - u.goAt) / 1200) : 0, dx = -go * go * 640;
    c.save(); c.translate(dx, 0);
    box(c, RED, 34, 452, 490, 128); box(c, PAPER, 34, 452, 490, 72); box(c, INK, 28, 442, 502, 12); box(c, INK, 34, 578, 490, 8);
    for (let i = 0; i < SEATS; i++) {
      const x = 48 + i * 59.5, full = i < n;
      box(c, INK, x - 3, 463, 50, 50); box(c, full ? LIT : DIM, x, 466, 44, 44);
      if (full) { c.fillStyle = INK; c.beginPath(); c.arc(x + 22, 488, 8, 0, TAU); c.fill(); poly(c, INK, [x + 13, 498], [x + 31, 498], [x + 35, 510], [x + 9, 510]); }
    }
    [90, 150, 408, 468].forEach(x => { c.beginPath(); c.arc(x, 592, 13, 0, TAU); c.fillStyle = INK; c.fill(); });
    c.restore();
    for (let i = n; i < SEATS; i++) person(c, 70 + i * 59.5, 690, i, INK);
    clock(c, u);
    if (g.v === 'B') car(c, run);
  }
  function clock(c, u) { // 站鐘：一圈六十秒，紅色是剩下的
    const x = MID, y = 114, r = 32, a = -Math.PI / 2 + (1 - u.left / 60) * TAU, hot = u.left <= 10;
    box(c, INK, x - 3, 40, 6, 44);
    c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.fillStyle = INK; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#f7ecd2'; c.fill();
    c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 4, a, Math.PI * 1.5); c.closePath(); c.fillStyle = hot && !u.lamp ? '#d8402f' : '#e8a58f'; if (u.left > 0) c.fill();
    c.strokeStyle = '#29211f'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9)); c.stroke();
  }

  // 臨停車
  const stopOf = u => STOPS.findIndex(s => u.left <= s.at && u.left > s.at - STAY);
  function place(u, i) { // 進站一秒、離站一秒，中間停著
    const s = STOPS[i], t = s.at - u.left, side = s.x > MID ? 1 : -1, off = t < 1 ? (1 - t) ** 2 : t > STAY - 1 ? (t - STAY + 1) ** 2 : 0;
    return { x: s.x + side * off * 420, open: off === 0 };
  }
  function car(c, run) {
    const u = run.train, i = u.over ? -1 : stopOf(u);
    if (i < 0) return;
    const { x, open } = place(u, i), l = x - CAR.w / 2, y = CAR.y, pop = Math.max(0, (u.pop || 0) - performance.now()) / 160;
    c.save(); c.translate(0, -pop * 4);
    box(c, '#29211f', l - 4, y - 6, CAR.w + 8, CAR.h + 12); box(c, '#d8604c', l, y, CAR.w, CAR.h); box(c, '#f7ecd2', l, y, CAR.w, CAR.h * 0.56);
    [12, 48, 98, 134].forEach(q => box(c, open ? '#f6c453' : '#5c5248', l + q, y + 8, 22, 21));
    box(c, open ? '#29211f' : '#eae3d0', l + 74, y + 7, 20, CAR.h - 7);
    [28, CAR.w - 28].forEach(q => { c.beginPath(); c.arc(l + q, y + CAR.h + 8, 9, 0, TAU); c.fillStyle = '#29211f'; c.fill(); });
    c.restore();
  }
  function tick(run, api) {
    if (!on(run) || g.v !== 'B') return;
    const u = run.train, i = stopOf(u);
    if (i !== u.stop) { u.stop = i; if (i >= 0) { api.bell(0.8); setTimeout(() => api.bell(0.64), 260); } }
    if (i < 0) return;
    const { x, open } = place(u, i);
    if (!open) return;
    run.balls.forEach(b => {
      if (b.rode === i || Math.abs(b.x - x) > CAR.w / 2 || b.y < CAR.y || b.y > CAR.y + CAR.h) return;
      b.rode = i; u.pop = performance.now() + 160; u.rides = (u.rides || 0) + 1;
      const pay = Math.round(run.stage.bills[0] * HIT / 10) * 10;
      api.cash(pay); api.popup(b.x, CAR.y - 14, `+$${pay}`, '#a5332a'); api.bell(1);
    });
  }
  // 上方鐵軌：B 多插三支站牌，看得出下一班什麼時候來
  function track(c, run) {
    if (!on(run) || g.v !== 'B') return;
    STOPS.forEach((s, i) => { const x = 204 + (1 - s.at / 60) * 388; if (run.train.left > s.at) { box(c, '#241912', x - 2, 18, 4, 26); box(c, '#a82b24', x - 9, 6, 18, 14); } });
  }
  return { board: (run, arch) => (on(run) ? still(arch) : null), live, tick, track, on, use: x => { g = x; } };
})();
