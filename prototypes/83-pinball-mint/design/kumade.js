// 酉市熊手（試作）：由 design/kumade.html 放進真的遊戲裡執行，只蓋掉商店最下面那一塊。
// 門檻、名稱、效果都讀遊戲自己的 spendLadder()／spendRewardInfo()，這裡不另外抄數字。
{
  const W = 360;
  window.__kmdLook = window.__kmdLook || 'd'; // d 浮世繪、a 上一版（對照用）
  const css = document.createElement('style');
  css.textContent = `
    .kmd { grid-column: 1 / -1; position: relative; width: 100%; max-width: 420px; margin: 0 auto; }
    .kmd-head { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #29211f; color: #eae3d0; font-family: var(--font-display); }
    .kmd-head strong { font-size: 19px; } .kmd-head span { font-size: 15px; font-weight: 900; color: #f6c453; }
    .kmd-rake { position: relative; width: 100%; }
    .kmd-rake > canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .kmd-it { position: absolute; transform: translate(-50%, -50%); padding: 0; border: 0; background: none; font: inherit; cursor: pointer; }
    .kmd-it::after { content: ''; position: absolute; left: 50%; top: 50%; width: max(100%, 44px); height: max(100%, 44px); transform: translate(-50%, -50%); }
    .kmd-it canvas { display: block; width: 100%; height: 100%; }
    .kmd-it small { position: absolute; z-index: 1; left: 50%; bottom: 8%; transform: translateX(-50%); color: #fff8ea; font-size: 12px; font-weight: 900; line-height: 14px; white-space: nowrap; text-shadow: 0 0 2px #29211f, 0 0 2px #29211f, 0 0 3px #29211f; }
    .kmd-it.next small { padding: 0 4px; background: #f6c453; color: #29211f; text-shadow: none; }
    .kmd-it:focus-visible { outline: 3px solid #3d55c2; outline-offset: 2px; }
    .kmd-it.hide canvas { visibility: hidden; }
    .kmd-it.tied { animation: kmdTie .5s cubic-bezier(.3,1.5,.5,1); }
    .kmd-tag { position: absolute; left: 50%; bottom: 2%; z-index: 2; transform: translateX(-50%); min-width: 176px; min-height: 44px; padding: 5px 14px; border: 3px solid #29211f; background: #eae3d0; color: #29211f; font: 900 16px/1.3 var(--font-display); text-align: center; white-space: nowrap; cursor: pointer; }
    .kmd-tag b { color: #a5332a; }
    .kmd-fly { position: fixed; z-index: 9999; pointer-events: none; transition: transform .42s cubic-bezier(.5,0,.7,1); }
    @keyframes kmdTie { 0% { transform: translate(-50%, -50%) scale(1.5); } 55% { transform: translate(-50%, -50%) rotate(-9deg); } 100% { transform: translate(-50%, -50%); } }
    @media (prefers-reduced-motion: reduce) { .kmd-it.tied { animation: none; } .kmd-fly { transition: none; } }`;
  document.head.append(css);

  // 熊手上不再掛熊手：8,000 那檔改叫大入袋（中央大當加錢，效果不變）
  Object.assign(MAIN_CHARMS.rake, { zh: '大入袋', ja: '大入袋', en: 'Full-House Bag' });
  CHARM_ART.rake = q => {
    q.f(q.b(21, 6, 58, 88, 3), CA.W, CA.Wd);
    q.n(q.b(27, 12, 46, 76, 1), CA.G);
    q.n('M21 6H79V19L50 28L21 19Z', CA.W);
    c2(q, '大', 46); c2(q, '入', 71);
  };
  function c2(q, s, y) { q.c.fillStyle = SIL.ink; q.c.font = '900 27px "Noto Serif TC", serif'; q.c.textAlign = 'center'; q.c.textBaseline = 'middle'; q.c.fillText(s, 50, y); }
  Object.keys(charmCv).filter(k => k.startsWith('rake:')).forEach(k => delete charmCv[k]);

  // ===== 外觀 =====
  // 滿掛：大小不一、互相疊著，越貴越大、越靠中間
  const PILE = {
    2000: [180, 128, 62], 1300: [122, 96, 44], 6000: [240, 92, 48], 3600: [112, 154, 74], 2500: [252, 148, 82], 1000: [50, 150, 56], 1600: [314, 158, 58],
    4400: [62, 218, 80], 5000: [298, 224, 74], 800: [22, 266, 44], 300: [338, 284, 44], 8000: [78, 304, 96], 9000: [284, 308, 78], 10000: [180, 322, 122],
    30: [26, 356, 42], 60: [334, 354, 42], 600: [66, 384, 58], 450: [292, 384, 62], 150: [122, 396, 64], 200: [236, 398, 58], 0: [179, 404, 56]
  };
  // 浮世繪：貴的塞在草繩上面，御用金一串串垂在草繩下面
  const EDO = {
    3600: [212, 188, 68], 2000: [262, 178, 46], 1600: [312, 186, 50], 2500: [268, 234, 66], 5000: [322, 246, 60], 4400: [56, 316, 74], 9000: [124, 332, 64],
    10000: [203, 316, 112], 8000: [288, 316, 82], 1000: [36, 254, 48], 600: [338, 312, 50], 150: [84, 384, 54], 0: [142, 394, 52], 200: [250, 384, 52], 450: [308, 374, 56],
    30: [40, 452, 42], 60: [84, 476, 42], 300: [130, 488, 42], 800: [230, 488, 42], 1300: [276, 474, 42], 6000: [320, 450, 46]
  };
  const LOOKS = { a: { H: 570, slot: Object.fromEntries(Object.entries(PILE).map(([t, [x, y, s]]) => [t, [x, y + 52, s]])) }, d: { H: 572, slot: Object.fromEntries(Object.entries(EDO).map(([t, [x, y, s]]) => [t, [x, y - 38, s]])) } };
  const look0 = () => LOOKS[window.__kmdLook];

  const line = (c, d, w, col, out = 5) => { const p = new Path2D(d); c.strokeStyle = PRINT.K; c.lineWidth = w + out; c.stroke(p); c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
  const blob = (c, x, y, rx, ry, col, w = 3) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); if (w) { c.strokeStyle = PRINT.K; c.lineWidth = w; c.stroke(); } };
  const GREEN = '#2c6b50', DEEP = '#a5332a';
  // ---- 竹耙本體 ----
  const BAM = { hi: '#ecd08a', mid: '#d6ad5c', lo: '#a97c38', in: '#8a5f2a' };
  // 一片削平的竹片：從柄頭 (x0,y0) 到折彎處 (x1,y1)，越往外越寬；尖端朝看的人折下來，露出較暗的內側
  function bamboo(c, x0, y0, x1, y1, w0, w1, claw, seed) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2); // 往上就是往尖端
    const w = t => w0 + (w1 - w0) * t, at = t => -len * t;
    c.lineJoin = 'round'; c.strokeStyle = PRINT.K;
    const body = new Path2D(`M${-w0 / 2} 0L${-w1 / 2} ${at(1) + 6}Q${-w1 / 2} ${at(1) - 5} 0 ${at(1) - 5}Q${w1 / 2} ${at(1) - 5} ${w1 / 2} ${at(1) + 6}L${w0 / 2} 0Z`);
    c.fillStyle = BAM.mid; c.fill(body);
    c.save(); c.clip(body);
    printPoly(c, [[-w0 / 2, 0], [-w1 / 2, at(1) - 6], [-w1 * 0.2, at(1) - 6], [-w0 * 0.2, 0]], BAM.hi);
    printPoly(c, [[w0 / 2, 0], [w1 / 2, at(1) - 6], [w1 * 0.27, at(1) - 6], [w0 * 0.27, 0]], BAM.lo);
    for (let i = 0; i < 5; i++) { const t = 0.12 + i * 0.18, x = printWob(seed + i, w1 * 0.24); printCut(c, x, at(t), x, at(t + 0.12), 0.7, BAM.in); }
    c.restore();
    c.lineWidth = 3; c.stroke(body);
    // 竹節：略為鼓出的一圈
    [0.42 + printWob(seed, 0.05), 0.72 + printWob(seed + 4, 0.05)].forEach(t => {
      const h = w(t) / 2 + 1.6, y = at(t); c.fillStyle = PRINT.K; c.fillRect(-h, y - 2.6, h * 2, 5.2); c.fillStyle = BAM.hi; c.fillRect(-h + 1.8, y - 1, h * 2 - 3.6, 2);
    });
    if (claw) { // 折下來的爪：根部跟竹片同寬，往尖端收
      const k = w1 / 2, y = at(1) - 1, d = new Path2D(`M${-k} ${y + 2}Q${-k} ${y - 6} 0 ${y - 6}Q${k} ${y - 6} ${k} ${y + 2}Q${k * 0.86} ${y + claw * 0.5} ${k * 0.12} ${y + claw}Q${-k * 0.7} ${y + claw * 0.62} ${-k} ${y + 2}Z`);
      c.fillStyle = PRINT.K; c.save(); c.translate(2, 3); c.globalAlpha = 0.35; c.save(); c.clip(body); c.fill(d); c.restore(); c.restore(); // 爪落在竹片上的影子
      c.fillStyle = BAM.lo; c.fill(d);
      c.save(); c.clip(d); c.fillStyle = BAM.hi; c.fillRect(-k, y - 7, k * 2, 6.5); printCut(c, k * 0.45, y, k * 0.1, y + claw * 0.95, 2.6, BAM.in); c.restore(); // 折彎處最亮
      c.lineWidth = 2.8; c.stroke(d);
    }
    c.restore();
  }
  // 竹柄：一根圓竹，三節
  function pole(c, x, y0, y1, w) {
    c.fillStyle = BAM.mid; c.fillRect(x - w / 2, y0, w, y1 - y0); c.fillStyle = BAM.hi; c.fillRect(x - w * 0.34, y0, w * 0.2, y1 - y0); c.fillStyle = BAM.lo; c.fillRect(x + w * 0.2, y0, w * 0.3, y1 - y0);
    c.strokeStyle = PRINT.K; c.lineWidth = 3; c.strokeRect(x - w / 2, y0, w, y1 - y0);
  }
  // 編竹片的繩：一段壓在竹片上、一段藏到後面；pts 是繩子經過每片竹片的位置
  function weave(c, pts, off) {
    const mid = pts.slice(1).map((q, i) => [(pts[i][0] + q[0]) / 2, (pts[i][1] + q[1]) / 2]);
    pts.forEach((q, i) => {
      const a = mid[i - 1] || [q[0] - 9, q[1] + 3], b = mid[i] || [q[0] + 9, q[1] + 3];
      if (i % 2 === off) line(c, `M${a[0]} ${a[1]}Q${q[0]} ${q[1] - 3} ${b[0]} ${b[1]}`, 4.5, PRINT.RD, 3.6);
    });
  }
  function pine(c, x, y, r, a) { // 一叢松針
    c.save(); c.translate(x, y); c.rotate(a);
    const pts = []; for (let i = 0; i <= 14; i++) { const t = -Math.PI * 0.62 + i / 14 * Math.PI * 1.24, q = i % 2 ? r : r * 0.8; pts.push([Math.sin(t) * q, -Math.cos(t) * q]); }
    printPoly(c, [[-5, 8], ...pts, [5, 8]], GREEN); c.strokeStyle = PRINT.K; c.lineWidth = 3; c.stroke();
    for (let i = 1; i < 14; i += 2) { const t = -Math.PI * 0.62 + i / 14 * Math.PI * 1.24; printCut(c, 0, 4, Math.sin(t) * r * 0.86, -Math.cos(t) * r * 0.86, 1.3, PRINT.PP); }
    c.restore();
  }
  function plum(c, x, y, r, col) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; blob(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.46, r * 0.46, col, 2); } blob(c, x, y, r * 0.46, r * 0.46, col, 0); blob(c, x, y, r * 0.22, r * 0.22, PRINT.Y, 0); }
  function okame(c, x, y, r) { // 阿龜：下巴寬、額頭窄、兩頰鼓，瞇眼笑
    c.save(); c.translate(x, y); c.scale(r / 50, r / 50); c.lineJoin = c.lineCap = 'round';
    const f = (d, col, w = 0) => { const p = new Path2D(d); if (col) { c.fillStyle = col; c.fill(p); } if (w) { c.strokeStyle = PRINT.K; c.lineWidth = w; c.stroke(p); } };
    f('M0 -54C36 -56 50 -28 48 6C50 26 44 38 34 42H-34C-44 38 -50 26 -48 6C-50 -28 -36 -56 0 -54Z', PRINT.K);
    f('M0 -38C22 -40 32 -22 40 -2C50 24 32 48 0 48C-32 48 -50 24 -40 -2C-32 -22 -22 -40 0 -38Z', '#fff8ea', 3);
    f('M0 -39C-14 -36 -30 -22 -38 -4C-34 -30 -20 -42 0 -42C20 -42 34 -30 38 -4C30 -22 14 -36 0 -39Z', PRINT.K);
    [-1, 1].forEach(s => { blob(c, s * 25, 18, 10.5, 9, PRINT.RD, 0); blob(c, s * 12, -21, 5, 3, PRINT.K, 0); c.strokeStyle = PRINT.K; c.lineWidth = 3.4; c.beginPath(); c.arc(s * 17, 2, 8.5, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); });
    c.lineWidth = 2.2; c.beginPath(); c.arc(-3, 14, 3, 0.2, 2.6); c.moveTo(6, 15.5); c.arc(3, 14, 3, 0.5, 2.9); c.stroke();
    f('M-9 26Q-4 22 0 25Q4 22 9 26Q5 36 0 36Q-5 36 -9 26Z', DEEP, 1.6);
    c.restore();
  }
  function rope(c, x1, x2, y, sag) {
    line(c, `M${x1} ${y}Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`, 12, PRINT.PP, 5);
    for (let i = 1; i < 16; i++) { const t = i / 16, x = x1 + (x2 - x1) * t, yy = y + 4 * sag * t * (1 - t); printCut(c, x - 4, yy + 6, x + 4, yy - 6, 1.3, PRINT.K); }
  }
  function pileRake(c) { // 滿掛的底：竹爪只露出尖端，松枝襯一圈，中間坐著阿龜
    pole(c, 180, 430, 570, 24); [492, 498, 504].forEach(y => line(c, `M167 ${y}L193 ${y - 3}`, 3, PRINT.RD, 2.6));
    const T = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => ({ i, x: 180 + i * 39.5, y: -34 + i * i * 6.4 })), on = (t, k) => [180 + i0(t) + (t.x - 180 - i0(t)) * k, 430 + (t.y - 430) * k];
    function i0(t) { return t.i * 3; }
    const cords = [0.86, 0.79].map(k => T.map(t => on(t, k)));
    cords.forEach(p => line(c, 'M' + p.map(q => q.join(' ')).join('L'), 4.5, DEEP, 3.6)); // 先畫藏在後面的那一段
    [-4, 4, -3, 3, -2, 2, -1, 1, 0].forEach(i => { const t = T[i + 4]; bamboo(c, 180 + i0(t), 430, t.x, t.y, 9, 22, 44, i + 9); });
    cords.forEach((p, k) => weave(c, p, k));
    for (let i = 0; i < 15; i++) { const a = -2.35 + i / 14 * 4.7; pine(c, 180 + Math.sin(a) * 132, 262 - Math.cos(a) * 132, 40 + printWob(i, 5), a); }
    blob(c, 180, 264, 148, 156, PRINT.RD, 5);
    c.save(); c.beginPath(); c.ellipse(180, 264, 145, 153, 0, 0, Math.PI * 2); c.clip();
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; printCut(c, 180 + Math.cos(a) * 60, 232 + Math.sin(a) * 60, 180 + Math.cos(a) * 180, 232 + Math.sin(a) * 180, 3, '#d9584b'); }
    c.restore();
    [[82, 112, 12, PRINT.PP], [282, 104, 12, PRINT.PP], [205, 176, 10, PRINT.PP], [28, 312, 12, PRINT.RD], [336, 238, 11, PRINT.RD], [118, 350, 10, PRINT.PP], [244, 352, 11, PRINT.PP], [20, 214, 11, PRINT.PP], [330, 116, 11, PRINT.RD]].forEach(p => plum(c, ...p));
    okame(c, 180, 226, 50);
    rope(c, 98, 262, 420, 9);
  }
  // ---- 浮世繪的熊手：竹片又薄又扁，整排朝同一邊彎過去，外皮青、內側黃；整支微斜 ----
  const STRAW = { hi: '#efd793', mid: '#dcb864', lo: '#b98f42', in: '#8f6a2c' };
  function hook(c, x0, y0, x, y) { // 一片竹：(x0,y0) 是根，(x,y) 開始彎，往左翻下來
    const rib = new Path2D(`M${x0 - 4} ${y0}L${x - 7} ${y}L${x + 7} ${y}L${x0 + 4} ${y0}Z`);
    c.lineJoin = 'round'; c.strokeStyle = PRINT.K; c.fillStyle = STRAW.mid; c.fill(rib);
    printPoly(c, [[x0 + 1, y0], [x + 2, y], [x + 7, y], [x0 + 4, y0]], STRAW.lo); c.lineWidth = 2.6; c.stroke(rib);
    const top = `M${x + 7} ${y + 2}C${x + 12} ${y - 40} ${x - 18} ${y - 66} ${x - 52} ${y - 54}C${x - 66} ${y - 49} ${x - 75} ${y - 38} ${x - 79} ${y - 24}`;
    const all = new Path2D(`${top}C${x - 66} ${y - 34} ${x - 56} ${y - 38} ${x - 44} ${y - 38}C${x - 20} ${y - 38} ${x - 8} ${y - 22} ${x - 7} ${y + 2}Z`); // 整片
    const skin = new Path2D(`${top}C${x - 68} ${y - 38} ${x - 56} ${y - 46} ${x - 42} ${y - 46}C${x - 14} ${y - 46} ${x} ${y - 26} ${x + 7} ${y + 2}Z`); // 青皮
    c.fillStyle = STRAW.hi; c.fill(all); c.fillStyle = PRINT.U; c.fill(skin); c.lineWidth = 2; c.stroke(skin); c.lineWidth = 3; c.stroke(all);
    c.save(); c.clip(skin); c.strokeStyle = PRINT.PP; c.lineWidth = 1.5; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(x - 1, y - 32); c.bezierCurveTo(x - 12, y - 52, x - 34, y - 57, x - 54, y - 47); c.stroke(); c.restore(); // 一刀亮線
  }
  function bale(c, x, y, r) { // 米俵的圓頭
    blob(c, x, y, r, r, STRAW.mid, 3);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; c.strokeStyle = STRAW.lo; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2); c.lineTo(x + Math.cos(a + 0.12) * r * 0.74, y + Math.sin(a + 0.12) * r * 0.74); c.stroke(); }
    c.strokeStyle = STRAW.hi; c.lineWidth = r * 0.13; c.beginPath(); c.arc(x, y, r * 0.86, 0, Math.PI * 2); c.stroke(); // 外圈一道繩
    c.strokeStyle = PRINT.K; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r * 0.78, 0, Math.PI * 2); c.stroke();
    blob(c, x, y, r * 0.12, r * 0.12, STRAW.in, 0);
  }
  function shimenawa(c, a, m, b, w) { // 粗草繩：中間粗、兩頭細，一股股斜斜地絞
    const at = t => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1]], N = 19;
    const half = t => w * (0.42 + 0.58 * Math.sin(Math.PI * t));
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.02)), h = half(t);
      c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x) + 0.62);
      blob(c, 0, 0, 14, h * 1.2, STRAW.hi, 2.6); [-5, 0, 5].forEach(k => printCut(c, k, -h * 0.8, k + 1, h * 0.8, 1.3, STRAW.lo)); c.restore();
    }
  }
  function shide(c, x, y, s) { // 紙垂
    const pts = [[0, 0], [15, 0], [15, 17], [24, 17], [24, 36], [33, 36], [33, 60], [15, 60], [15, 39], [7, 39], [7, 20], [0, 20]].map(p => [x + p[0] * s, y + p[1]]);
    printPoly(c, pts, '#fff8ea'); c.strokeStyle = PRINT.K; c.lineWidth = 2.4; c.lineJoin = 'miter'; c.stroke(); c.lineJoin = 'round';
  }
  function edoRake(c, H) {
    c.fillStyle = PRINT.PP; c.fillRect(0, 0, W, H);
    c.translate(0, -38);
    blob(c, 196, 222, 158, 158, PRINT.RD, 0); // 背後一輪紅日
    c.save(); c.translate(180, 330); c.rotate(0.07); c.translate(-180, -330);
    pole(c, 180, 520, H + 70, 20);
    const X = [-3, -2, -1, 0, 1, 2, 3].map(i => [180 + i * 13, 202 + i * 42, 126 + i * i * 4]);
    X.forEach(([x0, x, y]) => hook(c, x0, 545, x, y)); // 由左往右疊，後一片壓前一片
    c.restore();
    [[70, 214, 40], [312, 212, 44], [330, 288, 38], [34, 300, 36], [252, 202, 42], [196, 214, 40], [84, 344, 48], [292, 344, 50], [150, 330, 50], [226, 320, 54], [276, 268, 44]].forEach(b => bale(c, ...b));
    for (const [id, [x, y]] of Object.entries(EDO)) if (y > 430) { const t = x / W, ry = 392 + 4 * 34 * t * (1 - t); line(c, `M${x} ${ry}V${y - 14}`, 2.6, PRINT.RD, 2.4); }
    shide(c, 26, 408, -0.8); shide(c, 334, 402, 0.75);
    shimenawa(c, [12, 392], [180, 462], [348, 384], 17);
    c.save(); c.translate(118, 236); c.rotate(-0.1); okame(c, 0, 0, 62); c.restore();
  }
  function drawRake(cv) {
    const H = look0().H, c = cv.getContext('2d'); c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); c.lineJoin = c.lineCap = 'round';
    if (window.__kmdLook === 'd') { edoRake(c, H); return; }
    c.fillStyle = PRINT.PP; c.fillRect(0, 0, W, H); for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; printCut(c, 180 + Math.cos(a) * 190, 300 + Math.sin(a) * 200, 180 + Math.cos(a) * 460, 300 + Math.sin(a) * 460, 5 + printWob(i, 2), '#d8ceb2'); } c.translate(0, 52); pileRake(c);
  }

  // 御守不裝圓框，直接畫成一件東西：沿用遊戲的 CHARM_ART，改用版畫平塗色
  const TONE = { [CA.R]: PRINT.RD, [CA.Rd]: DEEP, [CA.G]: PRINT.Y, [CA.Gl]: '#fff0b8', [CA.Gd]: '#c4881f', [CA.W]: '#fff8ea', [CA.Wd]: '#d8ceb2', [CA.K]: PRINT.K, [CA.J]: GREEN, [CA.Jd]: '#1f5a45', [CA.B]: PRINT.U, [CA.Bd]: '#2b3c8c', [CA.S]: '#b9b3a3', [CA.Sd]: '#7d776b', [CA.N]: '#8a5a34' };
  const tone = (col, or = PRINT.K) => TONE[col] || (typeof col === 'string' ? col : or);
  function bareCharm(c, id) {
    const q = charmPen(c, SIL.indigo), p = d => typeof d === 'string' ? new Path2D(d) : d;
    q.f = (d, col) => { const x = p(d); c.fillStyle = tone(col); c.fill(x); c.strokeStyle = PRINT.K; c.lineWidth = 4.4; c.stroke(x); };
    q.n = (d, col) => { c.fillStyle = tone(col); c.fill(p(d)); };
    q.l = (d, col, w) => { c.strokeStyle = tone(col); c.lineWidth = Math.max(2.6, w * 0.8); c.stroke(p(d)); };
    q.r = (d, col, w) => { const x = p(d); c.strokeStyle = PRINT.K; c.lineWidth = w + 5; c.stroke(x); c.strokeStyle = tone(col); c.lineWidth = w; c.stroke(x); };
    q.t = (s, x, y, px, col) => { c.fillStyle = col ? tone(col) : '#fff8ea'; c.font = `900 ${px}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + px * 0.04); };
    c.save(); c.lineJoin = c.lineCap = 'round'; c.translate(2, 2); c.scale(0.44, 0.44); CHARM_ART[id](q); c.restore();
  }

  const spentNow = () => Math.max(0, Number(walletState().spend) || 0);
  const owned = t => t.charm ? vsCharmState().unlocked.includes(t.charm) : t.gmarble ? save.unlockedMarbles.includes(t.gmarble)
    : t.gpart ? giftPartsOwned().includes(t.gpart) : t.mcharm ? mainCharmsOwned().includes(t.mcharm) : spentNow() >= t.spend;
  const nt = n => `NT$${n.toLocaleString()}`;

  // 還沒拿到的：同一個形狀的暗影，不另外畫框
  function paintItem(cv, t, own) {
    const c = cv.getContext('2d'), k = cv.width / 48;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 48, 48); c.save();
    if (t.ingot) { c.lineWidth = 2; c.strokeStyle = PRINT.K; drawKoban(c, 24, 24, 31); }
    else if (t.charm || t.mcharm) bareCharm(c, t.charm || t.mcharm);
    else spendRewardInfo(t).draw(cv);
    c.restore();
    if (own) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.86;
    c.fillStyle = window.__kmdLook === 'd' ? '#a27a38' : '#8f3a30'; c.fillRect(0, 0, cv.width, cv.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  const titleOf = t => t.ingot ? L(`御用金 ${t.ingot.toLocaleString()}`, `御用金 ${t.ingot.toLocaleString()}`, `${t.ingot.toLocaleString()} Koban`) : spendRewardInfo(t).name;
  const need = t => t.spend ? L(`累計 ${nt(t.spend)}，還差 ${nt(Math.max(0, t.spend - spentNow()))}`, `累計 ${nt(t.spend)}`, `At ${nt(t.spend)} total`) : L('買支持包附贈', '応援パックに付属', 'Comes with the Support Pack');

  let hidden = new Set(); // 正要綁上去、還沒秀的
  const look = t => {
    const info = spendRewardInfo(t), own = owned(t);
    openModeSheet({ draw: cv => paintItem(cv, t, true), title: titleOf(t), badge: own ? L('已綁上', '付いています', 'Tied on') : need(t), jade: own, sheet: () => ({ info: info.lines.filter(Boolean) }) });
  };

  buildCharmLadder = function () {
    const tiers = spendLadder(), next = tiers.find(t => t.spend && !owned(t)) || tiers.find(t => !owned(t));
    const el = document.createElement('div'); el.className = 'kmd';
    el.innerHTML = `<div class="kmd-head"><strong>${L('酉市熊手', '酉の市の熊手', 'Lucky Rake')}</strong><span>${L('累計', '累計', 'Total')} ${nt(spentNow())}</span></div><div class="kmd-rake"><canvas width="${W * 3}" height="${look0().H * 3}"></canvas></div>`;
    const rake = el.lastChild, H = look0().H; rake.style.aspectRatio = `${W} / ${H}`; drawRake(rake.firstChild);
    tiers.forEach(t => {
      const s = look0().slot[t.spend]; if (!s) throw new Error(`熊手上沒有留位置：${t.spend}`);
      const own = owned(t) && !hidden.has(t.spend), b = document.createElement('button');
      b.type = 'button'; b.className = `kmd-it${own ? ' on' : t === next ? ' next' : ''}`; b.dataset.spend = t.spend;
      b.style.cssText = `left:${s[0] / W * 100}%;top:${s[1] / H * 100}%;width:${s[2] / W * 100}%;aspect-ratio:1`;
      const cv = document.createElement('canvas'); cv.width = cv.height = 192; paintItem(cv, t, own); b.append(cv);
      b.setAttribute('aria-label', `${titleOf(t)}，${own ? L('已綁上', '付いています', 'Tied on') : need(t)}`);
      if (!own) b.insertAdjacentHTML('beforeend', `<small>${t.spend ? t.spend.toLocaleString() : L('支持包', '応援', 'Pack')}</small>`);
      b.addEventListener('click', () => look(t)); b.style.zIndex = t === next ? 1 : 0; rake.append(b);
    });
    const tag = document.createElement('button'); tag.type = 'button'; tag.className = 'kmd-tag';
    tag.innerHTML = !next ? L('綁滿了', '満願', 'All tied on') : !next.spend ? L(`只差支持包的<br>${titleOf(next)}`, `あとは応援パックの<br>${titleOf(next)}`, `Only the Support Pack's<br>${titleOf(next)} left`) : !spentNow() ? L('常來光顧<br>攤主就多綁一件', 'ひいきにすると<br>縁起物がひとつ増える', 'Every visit,<br>one more charm')
      : L(`再 <b>${nt(next.spend - spentNow())}</b><br>綁上${titleOf(next)}`, `あと <b>${nt(next.spend - spentNow())}</b><br>${titleOf(next)}`, `<b>${nt(next.spend - spentNow())}</b> more<br>${titleOf(next)}`);
    if (next) tag.addEventListener('click', () => look(next)); else tag.disabled = true;
    rake.append(tag);
    return el;
  };

  // 儲值到帳後：一次秀一件，按下去就飛上熊手。同一次的御用金合成一件，免得連點六次
  window.__kmdShow = fresh => {
    const gold = fresh.filter(t => t.ingot), queue = fresh.filter(t => !t.ingot).map(t => [t]);
    if (gold.length) queue.unshift(gold);
    hidden = new Set(fresh.map(t => t.spend)); renderHub();
    const slot = t => document.querySelector(`.kmd-it[data-spend="${t.spend}"]`);
    const center = () => { const r = document.querySelector('.kmd-rake'); if (r) r.scrollIntoView({ block: 'center' }); };
    const finish = () => { hidden.clear(); renderHub(); requestAnimationFrame(center); };
    const tie = (group, done) => {
      group.forEach(t => hidden.delete(t.spend)); sfxWoodThud();
      const from = modeSheetEl.querySelector('.ms-top canvas').getBoundingClientRect();
      renderHub(); center();
      let left = group.length;
      group.forEach(t => {
        const b = slot(t), to = b.getBoundingClientRect(), f = document.createElement('canvas');
        b.classList.add('hide'); f.width = f.height = 192; paintItem(f, t, true); f.className = 'kmd-fly';
        f.style.cssText = `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px;transform:translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`;
        document.body.append(f); void f.offsetWidth; f.style.transform = 'none';
        setTimeout(() => { f.remove(); b.classList.remove('hide'); b.classList.add('tied'); sfxChinJara(); if (!--left) setTimeout(done, 520); }, 430);
      });
    };
    const step = () => {
      const g = queue.shift(); if (!g) { finish(); return; }
      const t = g[0], sum = g.reduce((n, x) => n + (x.ingot || 0), 0);
      const buttons = [{ label: L('綁上去', '結ぶ', 'Tie it on'), onClick: () => tie(g, step) }];
      if (queue.length >= 3) buttons.push({ label: L(`剩下 ${queue.length} 件一起綁`, `残り${queue.length}つもまとめて`, `Tie the other ${queue.length} too`), cls: 'secondary', onClick: () => tie(g.concat(...queue.splice(0)), step) });
      openModeSheet({ draw: cv => paintItem(cv, t, true), title: sum ? L(`御用金 ${sum.toLocaleString()}`, `御用金 ${sum.toLocaleString()}`, `${sum.toLocaleString()} Koban`) : titleOf(t),
        sheet: () => ({ noBack: true, info: [sum ? L('直接加進御用金', 'そのまま加算', 'Added to your Koban') : spendRewardInfo(t).lines[0]], buttons }) });
      // 點外面或返回鍵不會把東西弄丟：直接當作已綁上
      const el = modeSheetEl, seen = () => { if (!el.classList.contains('hidden')) return; ob.disconnect(); setTimeout(() => { if (hidden.has(t.spend) && el.classList.contains('hidden')) { queue.length = 0; finish(); } }, 0); };
      const ob = new MutationObserver(seen); ob.observe(el, { attributes: true, attributeFilter: ['class'] });
    };
    step();
  };
}
1;
