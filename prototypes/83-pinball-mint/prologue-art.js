// 序章紙芝居：八張剪紙畫，全部用 canvas 程式繪製（跟 portraits.js 的切り絵人物同一套做法），不使用外部圖檔。
// 用法：drawPrologueScene(canvas, 編號 1～8, 語言)
(function () {
  const BLK = '#17110d', PAPER = '#efe4cc', RED = '#b8322a', GOLD = '#e0b64a', NIGHT = '#1d2a44', NIGHT2 = '#2f4161', WOOD = '#5c3419', WOOD2 = '#7d4c28', SNOW = '#e9edf0', LAMP = '#f7c96b';
  const S = 720;
  let c, rnd, font = 'Noto Serif TC';
  // 固定種子：同一張圖每次畫都一樣
  function seed(n) { let a = n * 7919 + 13; rnd = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; }
  // 一層剪紙：底下壓一道影子，邊緣留一線紙的厚度
  function cut(path, fill, depth = 5, edge = 'rgba(255,244,214,.22)') {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = depth * 1.6; c.shadowOffsetY = depth;
    c.beginPath(); path(); c.fillStyle = fill; c.fill();
    c.restore();
    if (edge) { c.beginPath(); path(); c.strokeStyle = edge; c.lineWidth = 1.6; c.stroke(); }
  }
  const poly = pts => () => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  const box = (x, y, w, h) => () => c.rect(x, y, w, h);
  const disc = (x, y, r) => () => c.arc(x, y, r, 0, Math.PI * 2);
  function flat(path, fill) { c.beginPath(); path(); c.fillStyle = fill; c.fill(); }
  function line(pts, col, w, cap = 'round') { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(); }
  function sky(a, b, y = S) { const g = c.createLinearGradient(0, 0, 0, y); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, S, S); }
  function glow(x, y, r, col, a = 1) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function text(t, x, y, size, col, vertical, gap = 1.12) {
    c.fillStyle = col; c.font = `900 ${size}px "${font}",serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (vertical) [...t].forEach((ch, i) => c.fillText(ch, x, y + i * size * gap)); else c.fillText(t, x, y);
  }
  function snow(n, y0 = 0, y1 = S) { for (let i = 0; i < n; i++) { c.globalAlpha = 0.45 + rnd() * 0.5; flat(disc(rnd() * S, y0 + rnd() * (y1 - y0), 1.6 + rnd() * 4.2), SNOW); } c.globalAlpha = 1; }
  function grain() {
    c.save(); c.globalAlpha = 0.07;
    for (let i = 0; i < 900; i++) { const x = rnd() * S, y = rnd() * S, l = 5 + rnd() * 16, a = rnd() * Math.PI; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.strokeStyle = rnd() < 0.5 ? '#fff' : '#000'; c.lineWidth = 0.9; c.stroke(); }
    c.restore();
    const g = c.createRadialGradient(S / 2, S / 2, S * 0.36, S / 2, S / 2, S * 0.74); g.addColorStop(0, 'rgba(10,5,2,0)'); g.addColorStop(1, 'rgba(10,5,2,.5)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  }
  function lantern(x, y, w, h, lit, label) {
    if (lit) glow(x, y, h * 1.7, 'rgba(255,170,70,.75)');
    line([[x, y - h / 2 - 22], [x, y - h / 2]], BLK, 4);
    cut(() => c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2), lit ? '#e2552f' : '#5b3430', 4);
    if (lit) { const g = c.createRadialGradient(x, y, 2, x, y, h * 0.55); g.addColorStop(0, 'rgba(255,226,140,.95)'); g.addColorStop(1, 'rgba(255,150,60,0)'); flat(() => c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2), g); }
    for (let i = -3; i <= 3; i++) { const yy = y + i * h * 0.12, k = Math.sqrt(Math.max(0, 1 - Math.pow((yy - y) / (h / 2), 2))); line([[x - w / 2 * k, yy], [x + w / 2 * k, yy]], 'rgba(23,17,13,.35)', 1.6); }
    flat(box(x - w * 0.26, y - h / 2 - 5, w * 0.52, 10), BLK); flat(box(x - w * 0.26, y + h / 2 - 5, w * 0.52, 10), BLK);
    if (label) text(label, x, y - (label.length - 1) * w * 0.24, w * 0.43, lit ? BLK : '#2a1714', true, 1.1);
  }
  // 五重塔剪影
  function pagoda(x, y, k, col) {
    for (let i = 0; i < 5; i++) { const w = (118 - i * 13) * k, yy = y - i * 56 * k; flat(box(x - w * 0.32, yy - 38 * k, w * 0.64, 40 * k), col); flat(() => { c.moveTo(x - w * 0.74, yy - 28 * k); c.quadraticCurveTo(x - w * 0.42, yy - 38 * k, x - w * 0.3, yy - 56 * k); c.lineTo(x + w * 0.3, yy - 56 * k); c.quadraticCurveTo(x + w * 0.42, yy - 38 * k, x + w * 0.74, yy - 28 * k); c.closePath(); }, col); }
    flat(box(x - 2.5 * k, y - 350 * k, 5 * k, 80 * k), col);
  }
  function coinMarble(x, y, r) {
    glow(x, y, r * 2.6, 'rgba(255,205,100,.55)');
    cut(disc(x, y, r), '#b98628', 8, null);
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r); g.addColorStop(0, '#fff3bf'); g.addColorStop(0.35, '#e6b94c'); g.addColorStop(1, '#7c5214'); flat(disc(x, y, r), g);
    c.beginPath(); c.arc(x, y, r * 0.84, 0, Math.PI * 2); c.strokeStyle = 'rgba(60,34,8,.65)'; c.lineWidth = r * 0.05; c.stroke();
    flat(box(x - r * 0.25, y - r * 0.25, r * 0.5, r * 0.5), BLK); c.strokeStyle = '#f5dc8c'; c.lineWidth = r * 0.045; c.strokeRect(x - r * 0.25, y - r * 0.25, r * 0.5, r * 0.5);
    [['開', 0, -0.55], ['元', 0, 0.55], ['通', 0.55, 0], ['寶', -0.55, 0]].forEach(([t, a, b]) => text(t, x + a * r, y + b * r, r * 0.34, '#4a2c08'));
  }
  function pin(x, y, r = 8) { flat(disc(x + 2, y + 4, r), 'rgba(20,10,4,.4)'); flat(disc(x, y, r), '#a8741f'); flat(disc(x - r * 0.25, y - r * 0.3, r * 0.5), '#ffe9a6'); }
  // 一台彈珠台（正面）：外框、盤面、釘、五個落袋
  function board(x, y, w, h, opt = {}) {
    cut(() => { c.moveTo(x, y + h); c.lineTo(x, y + w * 0.36); c.quadraticCurveTo(x, y, x + w * 0.36, y); c.lineTo(x + w * 0.64, y); c.quadraticCurveTo(x + w, y, x + w, y + w * 0.36); c.lineTo(x + w, y + h); c.closePath(); }, opt.frame || WOOD, 9);
    const m = w * 0.055;
    flat(() => { c.moveTo(x + m, y + h - m); c.lineTo(x + m, y + w * 0.36); c.quadraticCurveTo(x + m, y + m, x + w * 0.36, y + m); c.lineTo(x + w * 0.64, y + m); c.quadraticCurveTo(x + w - m, y + m, x + w - m, y + w * 0.36); c.lineTo(x + w - m, y + h - m); c.closePath(); }, opt.face || '#e7cf9e');
    const r = opt.pin || w * 0.016;
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const px = x + w * (0.15 + i * 0.115 + (j % 2) * 0.055), py = y + h * (0.2 + j * 0.088); if (px < x + w * 0.9 && !(opt.skip && opt.skip(px, py))) pin(px, py, r); }
    for (let i = 0; i < 5; i++) { const bx = x + m + (w - 2 * m) * i / 5; flat(box(bx + 4, y + h * 0.86, (w - 2 * m) / 5 - 8, h * 0.09), i === 2 ? RED : '#3a2114'); }
  }

  const SCENES = {
    // 1 冬夜的巷子：老店熄燈
    1(T) {
      sky('#121c33', '#3a4d70', 560);
      flat(disc(150, 130, 46), '#d9dfe4'); glow(150, 130, 150, 'rgba(190,210,235,.4)');
      pagoda(360, 452, 0.94, '#1a2640');
      // 兩側町屋往巷底收
      cut(poly([[0, 120], [222, 262], [222, 560], [0, 660]]), '#22222b', 6); cut(poly([[0, 84], [252, 246], [238, 274], [0, 150]]), '#12141d', 5);
      for (let i = 0; i < 3; i++) { const x = 34 + i * 66, t = x / 222; cut(poly([[x, 274 + t * 62], [x + 44, 288 + t * 62], [x + 44, 394 + t * 34], [x, 398 + t * 30]]), i === 2 ? '#c98f3d' : '#2f2c34', 1, null); line([[x + 22, 280 + t * 62], [x + 22, 396 + t * 32]], '#14141b', 4); }
      snowCap([[0, 84], [252, 246]], 11);
      // 右側：祖父的店
      flat(poly([[222, 560], [470, 560], [720, 690], [720, 720], [0, 720], [0, 660]]), '#8d9db2'); flat(poly([[256, 560], [448, 560], [600, 720], [110, 720]]), '#b6c2cf');
      cut(box(424, 214, 310, 462), '#3a241a', 9); cut(poly([[384, 226], [452, 142], [720, 112], [720, 226]]), '#171a24', 8); snowCap([[392, 218], [452, 142], [720, 112]], 16);
      cut(box(446, 246, 260, 66), '#5a3820', 4); text(T.shop, 576, 281, T.shop.length > 6 ? 29 : 41, '#bfa274');
      cut(box(462, 334, 230, 330), '#596270', 3); for (let y = 348; y < 660; y += 19) line([[464, y], [690, y]], 'rgba(18,22,30,.55)', 3);
      cut(poly([[552, 430], [616, 426], [620, 512], [556, 516]]), PAPER, 4); for (let i = 0; i < 4; i++) line([[566 + i * 12, 442], [567 + i * 12, 494]], 'rgba(40,24,14,.7)', 2.4); flat(box(594, 488, 18, 18), RED);
      lantern(430, 372, 58, 88, false, T.lamp);
      // 巷底一盞路燈、走來的人影與腳印
      line([[268, 570], [268, 350]], BLK, 8); line([[268, 356], [306, 346]], BLK, 6); glow(308, 372, 150, 'rgba(255,200,110,.75)'); flat(disc(308, 362, 13), '#ffe5a2');
      for (let i = 0; i < 6; i++) flat(() => c.ellipse(332 + (i % 2) * 18 - i * 3, 640 + i * 15, 6 + i * 0.5, 3.4, 0, 0, Math.PI * 2), '#7e8ea3');
      cut(poly([[318, 628], [322, 540], [336, 516], [358, 516], [372, 540], [378, 628]]), BLK, 4, 'rgba(255,214,150,.3)'); flat(disc(347, 498, 19), BLK); cut(() => c.ellipse(347, 489, 27, 7, 0, 0, Math.PI * 2), BLK, 1, null); cut(poly([[328, 520], [368, 520], [372, 534], [326, 534]]), RED, 1, null);
      snow(110);
    },
    // 2 鐵捲門上的收購通知
    2(T) {
      sky('#39424f', '#252b35'); for (let y = -6; y < 660; y += 44) { const g = c.createLinearGradient(0, y, 0, y + 44); g.addColorStop(0, '#6d7886'); g.addColorStop(0.55, '#4c5563'); g.addColorStop(1, '#262c36'); c.fillStyle = g; c.fillRect(0, y, S, 42); }
      for (let i = 0; i < 26; i++) { c.globalAlpha = 0.25; flat(() => c.ellipse(rnd() * S, rnd() * 640, 3 + rnd() * 8, 8 + rnd() * 26, 0, 0, Math.PI * 2), '#7a4a2c'); } c.globalAlpha = 1;
      glow(360, 250, 470, 'rgba(255,205,130,.42)');
      c.save(); c.translate(360, 318); c.rotate(-0.035);
      cut(poly([[-196, -250], [198, -254], [200, 240], [160, 256], [-198, 250]]), PAPER, 13, '#fff8e6'); flat(poly([[200, 240], [160, 256], [168, 222]]), '#c8b68f');
      c.strokeStyle = BLK; c.lineWidth = 3.5; c.strokeRect(-176, -232, 354, 462); c.lineWidth = 1.2; c.strokeRect(-168, -224, 338, 446);
      if (T.v) { text(T.notice, 124, -186, 56, BLK, true, 1.14); ['', '', '', '', ''].forEach((_, i) => line([[66 - i * 33, -196], [66 - i * 33, 120 - (i % 3) * 52]], 'rgba(40,26,16,.62)', 7, 'butt')); text(T.term, -118, -186, 33, RED, true, 1.14); text(T.mint, -34, 190, 31, BLK); }
      else { text('NOTICE OF', 0, -176, 46, BLK); text('BUYOUT', 0, -122, 58, BLK); for (let i = 0; i < 5; i++) line([[-142, -62 + i * 32], [142 - (i % 3) * 46, -62 + i * 32]], 'rgba(40,26,16,.62)', 7, 'butt'); text('WITHIN 6 MONTHS', -20, 112, 28, RED); text('Imperial Mint Co.', -48, 192, 25, BLK); }
      c.save(); c.translate(128, 172); c.rotate(0.12); c.globalAlpha = 0.88; c.strokeStyle = RED; c.lineWidth = 6; c.strokeRect(-36, -36, 72, 72); text('帝都', 0, -15, 27, RED); text('之印', 0, 16, 27, RED); c.restore();
      [[-178, -240, -0.7], [176, -244, 0.7], [-180, 232, 0.6]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); flat(box(-40, -14, 80, 28), 'rgba(222,196,132,.82)'); c.restore(); });
      c.restore();
      cut(() => { c.moveTo(0, 720); c.lineTo(0, 650); c.quadraticCurveTo(170, 606, 360, 646); c.quadraticCurveTo(560, 686, 720, 626); c.lineTo(720, 720); c.closePath(); }, SNOW, 8); snow(54);
    },
    // 3 祖父敲釘
    3() {
      sky('#2c1a10', '#4a2c18'); for (let x = 0; x < S; x += 90) line([[x, 0], [x, S]], 'rgba(16,8,3,.5)', 4);
      line([[446, 0], [446, 92]], BLK, 5); cut(poly([[394, 142], [420, 92], [472, 92], [498, 142]]), '#1c5e48', 5); glow(446, 160, 420, 'rgba(255,196,96,.85)');
      c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 140, 0, 640); g.addColorStop(0, 'rgba(255,210,120,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)'); flat(poly([[400, 142], [492, 142], [716, 650], [196, 650]]), g); c.restore(); flat(() => c.ellipse(446, 144, 40, 11, 0, 0, Math.PI * 2), '#fff0bd');
      // 斜放的盤面
      c.save(); c.translate(520, 440); c.rotate(0.13); board(-158, -214, 330, 440, { pin: 7, skip: (x, y) => x < -60 && y > 40 }); c.restore();
      cut(box(0, 634, 720, 90), '#3a2012', 9); line([[0, 640], [720, 640]], '#8a5a30', 4);
      // 祖父：側身、拿鎚
      cut(() => { c.moveTo(52, 640); c.quadraticCurveTo(48, 430, 112, 362); c.quadraticCurveTo(168, 318, 232, 350); c.quadraticCurveTo(286, 388, 288, 640); c.closePath(); }, '#24508f', 9);
      flat(poly([[176, 344], [206, 342], [222, 470], [196, 640], [166, 640]]), '#17335e'); text('釘', 116, 500, 72, 'rgba(239,228,204,.88)'); c.beginPath(); c.arc(116, 500, 52, 0, Math.PI * 2); c.strokeStyle = 'rgba(239,228,204,.88)'; c.lineWidth = 6; c.stroke();
      cut(() => { c.moveTo(146, 340); c.quadraticCurveTo(126, 262, 168, 222); c.quadraticCurveTo(214, 190, 250, 222); c.quadraticCurveTo(264, 244, 260, 262); c.lineTo(278, 288); c.lineTo(262, 296); c.quadraticCurveTo(266, 330, 238, 334); c.lineTo(216, 336); c.lineTo(212, 356); c.closePath(); }, '#d9a878', 6);
      flat(() => { c.moveTo(144, 322); c.quadraticCurveTo(116, 246, 166, 212); c.quadraticCurveTo(190, 246, 172, 268); c.quadraticCurveTo(184, 300, 160, 330); c.closePath(); }, '#d8d8d4'); cut(poly([[150, 226], [254, 206], [262, 232], [148, 254]]), PAPER, 2); flat(disc(236, 219, 6), RED); flat(poly([[150, 232], [116, 220], [128, 250]]), PAPER);
      c.beginPath(); c.arc(242, 264, 13, 0, Math.PI * 2); c.strokeStyle = BLK; c.lineWidth = 4; c.stroke(); line([[229, 262], [184, 258]], BLK, 4); line([[240, 310], [258, 306]], '#6e3f22', 5); flat(() => { c.moveTo(240, 296); c.quadraticCurveTo(258, 288, 272, 300); c.quadraticCurveTo(254, 302, 240, 296); }, '#d8d8d4');
      cut(() => { c.moveTo(136, 398); c.quadraticCurveTo(230, 520, 330, 470); c.lineTo(350, 498); c.quadraticCurveTo(236, 586, 108, 470); c.closePath(); }, '#2c62ad', 6); cut(disc(356, 478, 23), '#d9a878', 3);
      cut(() => { c.moveTo(196, 388); c.quadraticCurveTo(262, 420, 306, 352); c.lineTo(336, 366); c.quadraticCurveTo(290, 470, 180, 440); c.closePath(); }, '#2c62ad', 6); cut(disc(324, 350, 23), '#d9a878', 3);
      c.save(); c.translate(326, 346); c.rotate(0.62); cut(box(-7, -118, 14, 136), WOOD2, 4); cut(box(-19, -146, 74, 36), '#7f8890', 5); c.restore();
      pin(380, 474, 10); line([[380, 474], [362, 480]], '#e8c060', 5); [[398, 448], [406, 470], [396, 492]].forEach(([x, y]) => line([[x, y], [x + 18, y + (y - 470) * 0.7]], '#ffe08a', 4));
      [[40, 618], [66, 626], [330, 624], [352, 616], [378, 627]].forEach(([x, y]) => { line([[x, y], [x + 20, y + 4]], '#e0b64a', 4); pin(x, y, 6); });
    },
    // 4 手上的兩樣東西：方孔錢珠與帳本
    4(T) {
      sky('#2a170d', '#472a17'); for (let i = 0; i < 9; i++) { const y = i * 86 + 10; flat(box(0, y, S, 80), i % 2 ? '#573319' : '#4d2d16'); for (let k = 0; k < 3; k++) line([[rnd() * 300, y + 14 + rnd() * 54], [330 + rnd() * 390, y + 14 + rnd() * 54]], 'rgba(24,12,4,.28)', 2); }
      glow(250, 230, 470, 'rgba(255,200,110,.6)');
      c.save(); c.translate(454, 350); c.rotate(0.11);
      cut(box(-176, -238, 352, 476), '#1f3a5c', 14); cut(box(-166, -230, 336, 462), '#d8c69c', 3); cut(box(-176, -238, 340, 470), '#28507c', 5);
      for (let i = 0; i < 5; i++) { const y = -196 + i * 98; line([[138, y], [164, y]], PAPER, 4); } line([[138, -236], [138, 230]], PAPER, 4);
      cut(box(-120, -196, 96, T.v ? 292 : 214), PAPER, 4); if (T.v) text(T.ledger, -72, -148, 62, BLK, true, 1.22); else { c.save(); c.translate(-72, -90); c.rotate(Math.PI / 2); text('LEDGER', 0, 0, 46, BLK); c.restore(); }
      c.restore();
      // 伸出來的手掌
      cut(() => { c.moveTo(-20, 720); c.lineTo(-20, 560); c.quadraticCurveTo(60, 530, 96, 486); c.quadraticCurveTo(118, 430, 150, 440); c.quadraticCurveTo(172, 452, 156, 500); c.quadraticCurveTo(210, 474, 320, 470); c.quadraticCurveTo(352, 472, 346, 494); c.quadraticCurveTo(398, 492, 396, 518); c.quadraticCurveTo(428, 526, 414, 552); c.quadraticCurveTo(432, 576, 396, 590); c.quadraticCurveTo(318, 626, 236, 690); c.lineTo(214, 720); c.closePath(); }, '#d9a878', 12);
      [[[236, 510], [342, 496]], [[244, 540], [392, 522]], [[246, 568], [408, 554]]].forEach(p => line(p, 'rgba(110,62,32,.65)', 4)); cut(poly([[-20, 548], [62, 520], [120, 720], [-20, 720]]), '#3d4450', 6);
      coinMarble(222, 452, 92);
    },
    // 5 帳本背面的一行字
    5(T) {
      sky('#2a170d', '#3f2614'); glow(360, 300, 520, 'rgba(255,196,104,.5)');
      c.save(); c.translate(360, 366); c.rotate(-0.025);
      cut(box(-292, -316, 584, 632), '#1f3a5c', 15); cut(box(-278, -302, 556, 604), '#ead9b2', 3, '#fff5da');
      for (let i = 0; i < 16; i++) { c.globalAlpha = 0.1; flat(() => c.ellipse(-250 + rnd() * 500, -280 + rnd() * 560, 14 + rnd() * 50, 10 + rnd() * 30, rnd() * 3, 0, Math.PI * 2), '#8a5a22'); } c.globalAlpha = 1;
      for (let i = 0; i <= 7; i++) line([[-238 + i * 68, -276], [-238 + i * 68, 276]], 'rgba(184,50,42,.28)', 2);
      if (T.v) { T.motto.forEach((t, i) => text(t, (T.motto.length - 1) * 68 - i * 136, -((t.length - 1) * 33) - 10 + i * 30, 57, BLK, true, 1.16)); }
      else { ['A bill gets', 'paid one board', 'at a time.'].forEach((t, i) => { c.font = 'italic 700 58px Georgia, serif'; c.fillStyle = BLK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, -96 + i * 92); }); }
      c.save(); c.translate(-216, 226); c.rotate(-0.08); flat(() => c.roundRect(-30, -30, 60, 60, 7), RED); text('釘', 0, 2, 41, PAPER); c.restore();
      c.restore();
      c.save(); c.translate(604, 560); c.rotate(0.48); cut(box(-11, -270, 22, 262), '#7d4c28', 8); cut(box(-13, -44, 26, 40), BLK, 3); cut(() => { c.moveTo(-13, -6); c.quadraticCurveTo(-16, 42, 0, 78); c.quadraticCurveTo(16, 42, 13, -6); c.closePath(); }, '#241a16', 4); c.restore();
    },
    // 6 全國三百家，只剩十盞亮著
    6(T) {
      sky('#16233b', '#233a56'); for (let j = 0; j < 12; j++) { c.beginPath(); for (let x = -20; x <= 740; x += 20) { const y = 40 + j * 62 + Math.sin(x / 46 + j) * 7; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = 'rgba(150,180,210,.13)'; c.lineWidth = 3; c.stroke(); }
      const land = [
        [[498, 60], [560, 36], [600, 84], [668, 102], [652, 144], [590, 158], [562, 196], [530, 176], [520, 208], [492, 196], [508, 150], [488, 112]],
        [[500, 226], [540, 222], [556, 286], [538, 350], [520, 404], [524, 450], [486, 462], [470, 486], [436, 474], [420, 500], [394, 494], [376, 534], [352, 528], [346, 490], [300, 494], [244, 506], [186, 530], [164, 508], [216, 470], [288, 454], [336, 440], [362, 400], [394, 412], [404, 380], [444, 366], [478, 316], [486, 268]],
        [[226, 540], [288, 520], [316, 540], [282, 566], [258, 590], [232, 574]],
        [[112, 520], [158, 534], [178, 566], [168, 620], [138, 664], [110, 640], [114, 598], [84, 572], [90, 536]]];
      land.forEach(p => cut(() => { p.forEach(([x, y], i) => { const n = p[(i + 1) % p.length]; if (!i) c.moveTo((x + n[0]) / 2, (y + n[1]) / 2); else c.quadraticCurveTo(x, y, (x + n[0]) / 2, (y + n[1]) / 2); }); const n = p[0], q = p[1]; c.quadraticCurveTo(n[0], n[1], (n[0] + q[0]) / 2, (n[1] + q[1]) / 2); }, '#4b5866', 9));
      const tiny = (x, y, on) => { if (on) { glow(x, y, 56, 'rgba(255,160,60,.95)'); } flat(() => c.ellipse(x, y, on ? 11 : 5, on ? 14 : 6.4, 0, 0, Math.PI * 2), on ? '#ffbf55' : '#252e3a'); if (on) { flat(box(x - 6, y - 18, 12, 5), BLK); flat(box(x - 6, y + 13, 12, 5), BLK); } };
      const inside = (x, y, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
      for (let y = 46; y < 660; y += 17) for (let x = 84; x < 668; x += 17) { const a = x + rnd() * 7, b = y + rnd() * 7; if (land.some(p => [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].every(([u, v]) => inside(a + u, b + v, p)))) tiny(a, b, false); }
      [[128, 552], [262, 548], [246, 494], [344, 462], [438, 438], [560, 112], [486, 404], [500, 424], [474, 442], [512, 446]].forEach(([x, y]) => tiny(x, y, true));
      cut(box(40, 56, 250, 124), PAPER, 8); text(T.left, 165, 92, T.v ? 34 : 27, BLK); text('10 / 300', 165, 142, 44, RED);
    },
    // 7 台上把帳單一張張打回來
    7(T) {
      sky('#34120f', '#6b231b'); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; if (i % 2) flat(poly([[360, 330], [360 + Math.cos(a) * 760, 330 + Math.sin(a) * 760], [360 + Math.cos(a + 0.314) * 760, 330 + Math.sin(a + 0.314) * 760]]), 'rgba(240,190,90,.13)'); }
      board(196, 96, 330, 520, { pin: 8 });
      const path = [[482, 150], [430, 130], [336, 176], [380, 246], [300, 300], [352, 368], [318, 438], [360, 520]]; c.save(); c.setLineDash([3, 15]); line(path, '#b8322a', 6); c.restore(); coinMarble(360, 520, 31);
      const bill = (x, y, a, done) => { c.save(); c.translate(x, y); c.rotate(a); cut(box(-64, -88, 128, 176), done ? PAPER : '#b9aa8a', 8); text(T.bill, 0, -56, T.v ? 31 : 27, BLK); for (let i = 0; i < 4; i++) line([[-44, -22 + i * 22], [44 - (i % 2) * 22, -22 + i * 22]], 'rgba(40,26,16,.55)', 5, 'butt'); if (done) { c.rotate(-0.2); c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.arc(8, 26, 37, 0, Math.PI * 2); c.stroke(); text('済', 8, 28, 44, RED); } c.restore(); };
      bill(98, 178, -0.2, true); bill(112, 396, 0.12, true); bill(88, 596, -0.1, true); bill(622, 250, 0.16, false); bill(628, 470, -0.13, false);
      [[238, 640], [290, 662], [350, 648], [414, 664], [474, 642], [322, 690], [390, 694]].forEach(([x, y]) => { cut(() => c.ellipse(x, y, 25, 17, 0.15, 0, Math.PI * 2), GOLD, 5); flat(box(x - 5, y - 5, 10, 10), '#6b4510'); });
    },
    // 8 博多屋台
    8(T) {
      sky('#141d36', '#44405e', 480); for (let i = 0; i < 13; i++) { const x = i * 60 - 14, h = 60 + rnd() * 110; flat(box(x, 372 - h, 54, h), '#1b2440'); for (let k = 0; k < 4; k++) if (rnd() < 0.6) flat(box(x + 9 + (k % 2) * 22, 388 - h + (k >> 1) * 26, 11, 14), '#e0a950'); }
      flat(box(0, 372, S, 130), '#1d2b4c'); for (let i = 0; i < 40; i++) { c.globalAlpha = 0.5; line([[rnd() * S, 384 + rnd() * 106], [0, 0]].slice(0, 1).concat([[0, 0]]).map((p, k, a) => k ? [a[0][0] + 18 + rnd() * 24, a[0][1]] : p), '#e6a64c', 3); } c.globalAlpha = 1;
      flat(box(0, 498, S, 222), '#39302f'); flat(poly([[0, 498], [S, 498], [S, 510], [0, 510]]), '#6a5648');
      glow(360, 400, 440, 'rgba(255,170,70,.8)');
      line([[128, 196], [128, 640]], WOOD, 15); line([[592, 196], [592, 640]], WOOD, 15); flat(box(136, 214, 448, 260), '#8a5328'); for (let i = 0; i < 8; i++) line([[138 + i * 64, 214], [138 + i * 64, 470]], 'rgba(40,20,8,.4)', 3);
      for (let i = 0; i < 5; i++) { cut(box(172 + i * 82, 338, 44, 70), PAPER, 2); line([[194 + i * 82, 348], [194 + i * 82, 394]], 'rgba(40,26,16,.7)', 5); }
      // 老闆
      cut(() => { c.moveTo(280, 500); c.quadraticCurveTo(276, 416, 328, 402); c.lineTo(392, 402); c.quadraticCurveTo(444, 416, 440, 500); c.closePath(); }, '#24508f', 6); flat(poly([[344, 402], [376, 402], [360, 440]]), PAPER); cut(() => c.ellipse(360, 358, 39, 47, 0, 0, Math.PI * 2), '#d9a878', 5); cut(poly([[318, 326], [402, 326], [404, 346], [316, 346]]), PAPER, 2); flat(disc(360, 336, 6), RED); line([[340, 362], [352, 362]], BLK, 4); line([[368, 362], [380, 362]], BLK, 4); line([[346, 384], [360, 389], [374, 384]], BLK, 4);
      cut(poly([[74, 206], [124, 124], [596, 124], [646, 206]]), '#7c231c', 10); for (let i = 1; i < 9; i++) line([[74 + i * 63.5, 204], [124 + i * 52.4, 126]], 'rgba(23,17,13,.35)', 4);
      // 暖簾
      const nl = T.noren; nl.forEach((t, i) => { const w = 420 / nl.length, x = 150 + i * w; cut(() => { c.moveTo(x + 3, 206); c.lineTo(x + w - 3, 206); c.lineTo(x + w - 7, 306); c.quadraticCurveTo(x + w / 2, 318, x + 5, 304); c.closePath(); }, i % 2 ? '#a82b24' : '#b8322a', 5); text(t, x + w / 2, 258, T.v ? 58 : 46, PAPER); });
      lantern(84, 320, 78, 118, true, T.ramen); lantern(636, 320, 78, 118, true, T.ramen);
      cut(box(100, 484, 520, 34), '#a8692f', 8); cut(box(118, 518, 484, 138), '#6b3d1d', 4); for (let i = 1; i < 7; i++) line([[118 + i * 69, 520], [118 + i * 69, 654]], 'rgba(30,14,5,.45)', 4);
      [[214, 1], [508, 0.86]].forEach(([x, k]) => { for (let i = 0; i < 3; i++) { c.beginPath(); const sx = x - 26 + i * 26; c.moveTo(sx, 440); c.bezierCurveTo(sx - 18, 418, sx + 18, 400, sx, 372); c.strokeStyle = 'rgba(255,246,226,.5)'; c.lineWidth = 6; c.stroke(); } cut(() => { c.moveTo(x - 50 * k, 448); c.quadraticCurveTo(x - 42 * k, 488, x - 20 * k, 490); c.lineTo(x + 20 * k, 490); c.quadraticCurveTo(x + 42 * k, 488, x + 50 * k, 448); c.closePath(); }, PAPER, 5); line([[x - 45 * k, 462], [x + 45 * k, 462]], RED, 5); flat(() => c.ellipse(x, 448, 50 * k, 10, 0, 0, Math.PI * 2), '#d99a3c'); });
      // 坐在前面的主角背影與空凳
      cut(box(176, 616, 84, 14), WOOD2, 4); line([[190, 630], [184, 714]], BLK, 8); line([[246, 630], [252, 714]], BLK, 8);
      cut(() => { c.moveTo(394, 720); c.quadraticCurveTo(388, 574, 432, 552); c.lineTo(506, 552); c.quadraticCurveTo(550, 574, 546, 720); c.closePath(); }, '#1b1714', 8, 'rgba(255,190,110,.55)'); cut(disc(469, 506, 41), '#1b1714', 4, 'rgba(255,190,110,.6)'); cut(poly([[428, 548], [510, 548], [516, 574], [422, 574]]), RED, 3);
    }
  };
  function snowCap(pts, w) { line(pts, 'rgba(0,0,0,.35)', w + 4); line(pts.map(([x, y]) => [x, y - 3]), SNOW, w); }

  const TEXT = {
    zh: { v: true, shop: '昭和遊技場', lamp: '遊技', notice: '收購通知', term: '限期半年', mint: '帝都造幣社', ledger: '帳本', motto: ['帳單是', '一台一台', '打平的'], left: '還亮著的老店', bill: '帳單', noren: ['博', '多', '屋', '台'], ramen: '拉麵' },
    cn: { v: true, shop: '昭和游技场', lamp: '游技', notice: '收购通知', term: '限期半年', mint: '帝都造币社', ledger: '账本', motto: ['账单是', '一台一台', '打平的'], left: '还亮着的老店', bill: '账单', noren: ['博', '多', '屋', '台'], ramen: '拉面' },
    ja: { v: true, shop: '昭和遊技場', lamp: '遊技', notice: '買収通知', term: '期限半年', mint: '帝都造幣社', ledger: '帳面', motto: ['請求書は', '一台ずつ', '返すもの'], left: '灯の残る老舗', bill: '請求書', noren: ['博', '多', '屋', '台'], ramen: '拉麺' },
    en: { v: false, shop: 'SHOWA PARLOR', lamp: '遊技', notice: '', term: '', mint: '', ledger: '', motto: [], left: 'Still open', bill: 'BILL', noren: ['HA', 'KA', 'TA'], ramen: '拉麺' }
  };
  window.drawPrologueScene = function (canvas, n, lang) {
    const fn = SCENES[n];
    if (!canvas || !fn) return false;
    canvas.width = canvas.height = S;
    const T = TEXT[lang === 'zh-Hans' ? 'cn' : lang === 'ja' ? 'ja' : lang === 'en' ? 'en' : 'zh'];
    const face = lang === 'zh-Hans' ? 'Noto Serif SC' : 'Noto Serif TC';
    const paint = () => { c = canvas.getContext('2d'); font = face; seed(n); c.clearRect(0, 0, S, S); fn(T); grain(); };
    paint();
    // 網頁字型是分塊下載的：等這張畫用到的字都到了再補畫一次，免得同一行字粗細不一
    if (document.fonts && document.fonts.load) {
      const chars = [...new Set(Object.values(T).flat().filter(v => typeof v === 'string').join('') + '開元通寶釘帝都之印済0123456789/')].join('');
      document.fonts.load(`900 40px "${face}"`, chars).then(l => { if (l.length) paint(); }).catch(() => {});
    }
    return true;
  };
})();
