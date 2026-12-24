// 盤面換景提案：只畫底圖，不碰釘子、判定與數值。座標同遊戲盤面 600x760，看得到的範圍約 x 22～536、y 21～700。
// A＝白天的滿版風景；B＝同一張風景入夜，換成深底；C＝整面染布花紋，風景只壓在下緣。
// 規則：平塗，不用漸層與發光；相鄰色塊亮度差要小；不畫小圓點（會被看成釘子）。
(() => {
  const TAU = Math.PI * 2;
  let c;
  const fill = (col, fn) => { c.beginPath(); fn(); c.fillStyle = col; c.fill(); };
  const poly = (col, ...p) => fill(col, () => { p.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); });
  const box = (col, x, y, w, h) => fill(col, () => c.rect(x, y, w, h));
  const disc = (col, x, y, r) => fill(col, () => c.arc(x, y, r, 0, TAU));
  const line = (col, w, fn) => { c.beginPath(); fn(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
  // 圓鼓鼓的樹叢：一排大圓疊在一起，下面補滿
  const grove = (col, pts, base) => fill(col, () => { pts.forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); c.rect(x - r, y, r * 2, base - y); }); });

  const PAL = {
    2: { // 瀨戶：海上大鳥居
      A: { board: '#ecd3a0', sun: '#e6ae7c', far: '#c3b998', near: '#a3ae93', sea: '#9fc0b0', wave: '#b4cfbd', main: '#d79c7a', deep: '#8bb0a4' },
      B: { board: '#22384c', sun: '#43586a', far: '#1c3042', near: '#172839', sea: '#1c4452', wave: '#275664', main: '#573a40', deep: '#163845' },
      C: { board: '#b5d0c0', pat: '#a2c2b2', band: '#7fa69b', main: '#c08d76', wave: '#95b9ac' }
    },
    4: { // 箱根：楓葉谷裡的鐵橋
      A: { board: '#efdcb4', sun: '#e7c08a', far: '#cdbca4', near: '#b3a48f', leaf1: '#dd9f62', leaf2: '#cd7f4f', leaf3: '#b9654a', main: '#bd8064', river: '#b6cabb', steam: '#f6ecd4' },
      B: { board: '#352936', sun: '#5d4540', far: '#2b2230', near: '#231c29', leaf1: '#5f3427', leaf2: '#4d2a24', leaf3: '#3c2121', main: '#6b3b33', river: '#33424c', steam: '#54474c' },
      C: { board: '#e6b982', pat: '#dba46c', band: '#b9694a', main: '#b57550', wave: '#c97f57' }
    },
    5: { // 北海道：雪中運河倉庫
      A: { board: '#c6d3da', sun: '#d9e1e3', far: '#aebfca', near: '#eef1ee', wall1: '#b98d7a', wall2: '#a67a6a', win: '#e8c98c', river: '#8ea9b8', main: '#eef1ee', snow: '#b4c4cd', wave: '#a3bac6' },
      B: { board: '#1f2b44', sun: '#3b4965', far: '#2a3853', near: '#495a75', wall1: '#4a3238', wall2: '#3c2a32', win: '#a5793f', river: '#172238', main: '#55677f', snow: '#3a4a64', wave: '#24334d' },
      C: { board: '#bdcedb', pat: '#d0dce3', band: '#7f9bb0', main: '#eef1ee', snow: '#a9bcc9', wave: '#a67a6a' }
    }
  };
  const torii = (col, x, y, k) => {
    c.save(); c.translate(x, y); c.scale(k, k);
    fill(col, () => { c.moveTo(-172, -22); c.quadraticCurveTo(0, 14, 172, -22); c.lineTo(162, 20); c.quadraticCurveTo(0, 42, -162, 20); c.closePath(); });
    box(col, -128, 66, 256, 26); box(col, -14, 26, 28, 44);
    [-1, 1].forEach(s => poly(col, [s * 78, 28], [s * 108, 28], [s * 124, 330], [s * 84, 330]));
    c.restore();
  };
  const seto = p => {
    disc(p.sun, 400, 190, 74);
    poly(p.far, [0, 390], [70, 318], [128, 346], [214, 282], [300, 344], [372, 312], [470, 356], [536, 326], [600, 350], [600, 440], [0, 440]);
    poly(p.near, [0, 400], [60, 372], [130, 392], [188, 430], [0, 440]); poly(p.near, [360, 440], [430, 398], [500, 384], [600, 410], [600, 440]);
    box(p.sea, 0, 428, 600, 340); box(p.deep, 0, 640, 600, 130);
    [[70, 470, 120], [420, 486, 150], [40, 540, 90], [440, 560, 120], [90, 620, 160], [330, 636, 190], [190, 520, 180], [210, 590, 130]].forEach(([x, y, w]) => line(p.wave, 7, () => { c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 10, x + w, y); }));
    torii(p.main, 279, 236, 1.02);
  };
  const hakone = p => {
    disc(p.sun, 300, 176, 70);
    poly(p.far, [0, 330], [96, 190], [176, 268], [262, 176], [352, 286], [430, 206], [600, 340], [600, 470], [0, 470]);
    poly(p.near, [0, 380], [120, 300], [230, 378], [330, 318], [440, 390], [600, 310], [600, 560], [0, 560]);
    poly(p.river, [238, 440], [318, 440], [356, 560], [420, 770], [130, 770], [204, 560]);
    // 左右兩側的楓樹坡
    grove(p.leaf1, [[30, 440, 62], [104, 468, 52], [168, 520, 44]], 770); grove(p.leaf1, [[536, 420, 66], [456, 456, 54], [392, 512, 42]], 770);
    // 拱形鐵橋和小火車
    box(p.main, 60, 446, 440, 15); line(p.main, 11, () => { c.moveTo(110, 560); c.quadraticCurveTo(279, 380, 448, 560); });
    [160, 200, 240, 279, 318, 358, 398].forEach(x => line(p.main, 6, () => { c.moveTo(x, 458); c.lineTo(x, 560 - 90 * (1 - ((x - 279) / 169) ** 2)); }));
    [150, 224, 298].forEach(x => box(p.main, x, 412, 66, 30)); box(p.main, 372, 404, 46, 38); box(p.main, 400, 388, 12, 20);
    fill(p.steam, () => { [[392, 372, 15], [366, 356, 21], [330, 346, 25], [288, 350, 18]].forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }); });
    grove(p.leaf2, [[20, 560, 66], [100, 590, 56], [160, 646, 46]], 770); grove(p.leaf2, [[540, 540, 70], [452, 582, 56], [392, 650, 44]], 770);
    grove(p.leaf3, [[40, 676, 56], [128, 706, 44]], 770); grove(p.leaf3, [[516, 668, 60], [430, 708, 44]], 770);
  };
  const house = (p, col, x, y, w, h, d) => { // 倉庫：牆、雪屋頂、兩扇窗
    box(col, x, y, w, h + 200); poly(p.main, [x - 14, y + 8], [x + w * (d > 0 ? 0.42 : 0.58), y - h * 0.42], [x + w + 14, y + 8], [x + w + 14, y + 26], [x - 14, y + 26]);
    [0.2, 0.6].forEach(k => box(p.win, x + w * k, y + 56, w * 0.2, 44));
  };
  const hokkaido = p => {
    poly(p.far, [0, 340], [110, 214], [190, 268], [296, 142], [400, 262], [470, 220], [600, 330], [600, 460], [0, 460]);
    poly(p.near, [296, 142], [348, 202], [322, 220], [300, 200], [276, 226], [246, 201]); poly(p.near, [110, 214], [142, 238], [118, 252], [98, 244], [78, 251]); poly(p.near, [470, 220], [506, 244], [474, 256], [444, 238]);
    house(p, p.wall2, 150, 372, 78, 120, 1); house(p, p.wall2, 330, 366, 82, 120, -1);
    house(p, p.wall1, 6, 350, 142, 200, 1); house(p, p.wall1, 414, 340, 150, 200, -1);
    poly(p.snow, [0, 560], [228, 486], [330, 486], [600, 556], [600, 770], [0, 770]);
    poly(p.river, [246, 494], [312, 494], [470, 770], [88, 770]);
    [[232, 560, 96], [206, 620, 74], [300, 650, 100], [180, 690, 150]].forEach(([x, y, w]) => line(p.wave, 7, () => { c.moveTo(x, y); c.lineTo(x + w, y); }));
  };
  // ---- C：染布花紋 ----
  const seigaiha = p => { for (let y = 70, j = 0; y < 640; y += 46, j++) for (let x = -20 + (j % 2) * 56; x < 640; x += 112) { disc(p.board, x, y + 40, 56); [51, 33, 15].forEach(r => line(p.pat, 7, () => c.arc(x, y + 40, r, Math.PI, TAU))); } };
  const maple = (x, y, r, a, col) => { // 五裂楓葉
    c.save(); c.translate(x, y); c.rotate(a);
    fill(col, () => { for (let i = -2; i <= 2; i++) { const q = i * 0.95, l = r * (1 - Math.abs(i) * 0.13); c.lineTo(Math.sin(q - 0.34) * l * 0.52, -Math.cos(q - 0.34) * l * 0.52); c.lineTo(Math.sin(q) * l, -Math.cos(q) * l); c.lineTo(Math.sin(q + 0.34) * l * 0.52, -Math.cos(q + 0.34) * l * 0.52); if (i < 2) c.lineTo(Math.sin(q + 0.475) * r * 0.3, -Math.cos(q + 0.475) * r * 0.3); } c.closePath(); });
    line(col, r * 0.07, () => { c.moveTo(0, 0); c.lineTo(r * 0.06, r * 0.62); }); c.restore();
  };
  const crystal = (x, y, r, a, col) => { c.save(); c.translate(x, y); for (let i = 0; i < 6; i++) { c.save(); c.rotate(a + i * TAU / 6); line(col, r * 0.13, () => { c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(-r * 0.27, -r * 0.86); c.lineTo(0, -r * 0.58); c.lineTo(r * 0.27, -r * 0.86); }); c.restore(); } c.restore(); };
  const SPOTS = [[96, 120, 74, 0.3], [286, 92, 58, -0.5], [462, 158, 78, 0.7], [180, 262, 86, -0.2], [372, 296, 70, 1.1], [60, 392, 66, 0.8], [262, 424, 82, 0.2], [484, 426, 76, -0.7], [130, 532, 70, -1], [388, 540, 72, 0.5]];
  const band = { // 下緣的一條剪影
    2: p => { seigaiha(p); torii(p.main, 279, 500, 0.5); box(p.band, 0, 640, 600, 130); [[60, 664, 130], [330, 670, 150], [200, 688, 120]].forEach(([x, y, w]) => line(p.wave, 7, () => { c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 9, x + w, y); })); },
    4: p => { SPOTS.forEach(s => maple(...s, p.pat)); box(p.main, 0, 606, 600, 13); [90, 279, 468].forEach(x => line(p.main, 9, () => { c.moveTo(x - 94, 700); c.quadraticCurveTo(x, 560, x + 94, 700); })); [170, 236, 302].forEach(x => box(p.main, x, 576, 58, 26)); box(p.main, 368, 568, 42, 34); grove(p.band, [[30, 690, 54], [120, 712, 40], [540, 684, 58], [440, 712, 42]], 770); },
    5: p => { SPOTS.forEach(s => crystal(...s, p.pat)); poly(p.band, [0, 640], [110, 572], [200, 618], [300, 548], [410, 622], [480, 584], [600, 640], [600, 770], [0, 770]); [[36, 624, 104], [400, 618, 120]].forEach(([x, y, w]) => { box(p.wave, x, y, w, 130); poly(p.main, [x - 12, y + 6], [x + w / 2, y - 42], [x + w + 12, y + 6], [x + w + 12, y + 20], [x - 12, y + 20]); }); poly(p.snow, [0, 690], [600, 676], [600, 770], [0, 770]); }
  };
  const SCENE = { 2: seto, 4: hakone, 5: hokkaido };
  // 盤面以外會跟著底色走的顏色（瞄準線、拖尾、細釘）
  const DARK = { darkText: true, pegBasic: '#e6c267', trail: 'rgba(243, 230, 203, 0.32)', rail: '#b5842e' };
  window.LOOK = {
    theme(v, ch, th) { const p = PAL[ch] && PAL[ch][v]; return p ? { ...th, id: `${th.id}_${v}`, board: p.board, boardDark: p.board, ray: 'rgba(0,0,0,0)', ...(v === 'B' ? DARK : {}) } : th; },
    // 畫了就回傳 true，遊戲原本的放射紋、招福、淡地景都不畫
    draw(v, ch, ctx) { const p = PAL[ch] && PAL[ch][v]; if (!p) return false; c = ctx; c.save(); box(p.board, -40, 0, 680, 760); (v === 'C' ? band[ch] : SCENE[ch])(p); c.restore(); return true; }
  };
})();
