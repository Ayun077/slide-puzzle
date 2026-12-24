// 同區三關做出差別（九州）：A＝同一張圖換時段；B＝換主角、顏色不變；C＝主角和時段都換。
// 只畫底圖，座標同遊戲盤面；規則同 game.js 的 BOARD_SCENES：平塗、不畫小圓點、不畫深色橫條、中間 (278,565) 留淡色。
(() => {
  const TAU = Math.PI * 2, L0 = -50, R0 = 620, FLOOR = 770;
  let c, p;
  const fill = (col, fn) => { c.beginPath(); fn(); c.fillStyle = col; c.fill(); };
  const poly = (col, ...q) => fill(col, () => { q.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); });
  const box = (col, x, y, w, h) => fill(col, () => c.rect(x, y, w, h));
  const discs = (col, list) => fill(col, () => list.forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }));
  const line = (col, w, fn) => { c.beginPath(); fn(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
  const ground = (col, y) => box(col, L0, y, R0 - L0, FLOOR - y);
  const ridge = (col, base, ...q) => poly(col, [L0, base], ...q, [R0, base]);
  const waves = list => list.forEach(([x, y, w]) => line(p.wave, 7, () => { c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 10, x + w, y); }));
  const lantern = (x, y, w, h) => { fill(p.lamp, () => c.ellipse(x, y, w / 2, h / 2, 0, 0, TAU)); box(p.wood, x - w * 0.27, y - h / 2 - 5, w * 0.54, 10); box(p.wood, x - w * 0.27, y + h / 2 - 5, w * 0.54, 10); };

  const PAL = {
    now: { sky: '#f0cdb0', cloud: '#f7e2cd', far: '#c9a7a0', mt: '#b08d92', mt2: '#c3a1a2', sea: '#a4b8c6', wave: '#b9cad4', shore: '#c9b39a', roof: '#cf9a80', cloth: '#e6cba9', wall: '#dcbd9a', wood: '#b98a74', lamp: '#d08a74', lava: '#e2a27c', ship: '#8d97a3', ship2: '#a3abb3', sail: '#e3c6a0', sun: null },
    dawn: { sky: '#e3e8d8', cloud: '#f5f2e2', far: '#c2cec4', mt: '#a3b3b8', mt2: '#b8c5c6', sea: '#b0cdca', wave: '#c7deda', shore: '#d2cbae', roof: '#c9a48c', cloth: '#ece0c0', wall: '#dccba8', wood: '#b0988a', lamp: '#d6a08a', lava: '#e0b08e', ship: '#8c9ca4', ship2: '#a4b2b6', sail: '#e6d3a8', sun: ['#f1dfa6', 112, 214, 54] },
    noon: { sky: '#bcdbe4', cloud: '#eef4ee', far: '#a5c3bd', mt: '#93ae98', mt2: '#abc2a8', sea: '#8ab6c6', wave: '#a5c9d4', shore: '#d8c799', roof: '#cc9478', cloth: '#efe0b8', wall: '#dfc598', wood: '#b48a70', lamp: '#d88c74', lava: '#e59a70', ship: '#7f93a2', ship2: '#98a9b4', sail: '#f3ead2', sun: null },
    dusk: { sky: '#eeb487', cloud: '#f5cfa6', far: '#c08d86', mt: '#a07a88', mt2: '#b58e94', sea: '#bb9aa4', wave: '#cfb0b2', shore: '#bf9a80', roof: '#b97762', cloth: '#ecc592', wall: '#d6a47c', wood: '#a0705e', lamp: '#dc7a5c', lava: '#eb9a62', ship: '#836f80', ship2: '#9b8590', sail: '#f0cfa8', sun: ['#f6d79a', 118, 330, 66] }
  };
  const back = () => { box(p.sky, L0, 0, R0 - L0, FLOOR); if (p.sun) discs(p.sun[0], [p.sun.slice(1)]); };
  const smoke = (x, y, k) => discs(p.cloud, [[0, 0, 30], [34, -28, 38], [86, -46, 46], [144, -54, 34]].map(([a, b, r]) => [x + a * k, y + b * k, r * k]));

  const bay = () => { // 現在這張：櫻島與海灣
    back(); smoke(318, 150, 1);
    ridge(p.far, 430, [L0, 392], [60, 372], [150, 392], [R0, 400]);
    ridge(p.mt, 440, [60, 432], [196, 268], [240, 246], [286, 214], [318, 226], [350, 210], [392, 254], [470, 330], [600, 420]);
    poly(p.mt2, [286, 214], [318, 226], [350, 210], [372, 234], [340, 262], [322, 244], [296, 268], [270, 224]);
    ground(p.sea, 428); waves([[50, 466, 130], [350, 474, 150], [180, 510, 160], [410, 536, 110], [40, 548, 110]]); ground(p.shore, 634);
    [92, 279, 466].forEach(x => { box(p.wall, x - 50, 604, 100, 90); poly(p.roof, [x - 70, 612], [x - 44, 572], [x + 44, 572], [x + 70, 612]); [-42, -14, 14].forEach(d => box(p.cloth, x + d, 612, 24, 26)); lantern(x + 60, 642, 24, 34); });
  };
  const yatai = () => { // 壹・博多屋台陣：一攤屋台佔滿盤面，山退到遠處
    back(); ridge(p.far, 440, [L0, 330], [70, 292], [150, 316], [236, 240], [300, 224], [372, 262], [470, 318], [R0, 300]); ground(p.shore, 420);
    [[-24, 1], [582, -1]].forEach(([x]) => { box(p.wall, x - 60, 440, 120, 240); poly(p.mt2, [x - 92, 452], [x - 56, 392], [x + 56, 392], [x + 92, 452]); });
    box(p.wall, 112, 340, 334, 330); box(p.cloth, 134, 356, 290, 214);
    poly(p.roof, [52, 348], [116, 236], [442, 236], [506, 348]); poly(p.mt2, [116, 236], [442, 236], [452, 254], [106, 254]);
    for (let i = 0; i < 5; i++) { const x = 116 + i * 66; fill(i % 2 ? p.cloth : p.lamp, () => { c.moveTo(x, 348); c.lineTo(x + 62, 348); c.lineTo(x + 62, 424); c.quadraticCurveTo(x + 31, 440, x, 424); c.closePath(); }); }
    box(p.cloth, 92, 604, 374, 24); box(p.wall, 112, 628, 334, 60);
    [178, 279, 380].forEach(x => { box(p.wood, x - 26, 654, 52, 13); [-18, 11].forEach(d => box(p.wood, x + d, 667, 7, 44)); });
    discs(p.cloud, [[214, 536, 20], [236, 508, 26], [220, 474, 20]]); poly(p.wood, [180, 566], [256, 566], [244, 604], [192, 604]);
    lantern(76, 440, 66, 92); lantern(482, 440, 66, 92);
  };
  const crater = () => { // 貳・櫻島噴火口：火口拉到眼前，三道熔岩流下來
    back(); smoke(262, 176, 1.5); discs(p.cloud, [[214, 182, 44], [168, 142, 40], [250, 206, 40]]);
    ridge(p.far, 520, [L0, 470], [80, 440], [500, 450], [R0, 466]);
    ridge(p.mt, 640, [L0, 604], [66, 478], [138, 338], [186, 250], [232, 262], [279, 252], [330, 264], [376, 246], [430, 348], [500, 474], [R0, 610]);
    fill(p.lava, () => { c.moveTo(196, 256); c.lineTo(364, 254); c.quadraticCurveTo(352, 292, 330, 300); c.quadraticCurveTo(326, 372, 352, 430); c.quadraticCurveTo(334, 460, 316, 424); c.quadraticCurveTo(296, 364, 300, 306); c.quadraticCurveTo(280, 312, 264, 306); c.quadraticCurveTo(262, 420, 236, 520); c.quadraticCurveTo(212, 540, 206, 510); c.quadraticCurveTo(232, 400, 226, 300); c.quadraticCurveTo(204, 292, 196, 256); c.closePath(); });
    poly(p.mt2, [186, 250], [232, 262], [214, 300], [196, 330], [170, 300], [150, 356], [138, 338]); poly(p.mt2, [376, 246], [430, 348], [418, 368], [396, 320], [378, 340], [360, 296]);
    ground(p.sea, 612); waves([[40, 650, 120], [400, 646, 120], [210, 676, 150]]);
    poly(p.wood, [70, 616], [166, 616], [148, 640], [88, 640]); poly(p.sail, [116, 556], [116, 612], [76, 612]); poly(p.sail, [124, 540], [124, 612], [160, 612]);
  };
  const ship = () => { // 參・薩摩黑船砲：三桅黑船靠岸，船身開著砲窗
    back(); smoke(300, 268, 1.15);
    ridge(p.far, 470, [L0, 416], [60, 372], [120, 330], [150, 326], [212, 380], [330, 420], [R0, 398]); ground(p.sea, 456);
    [[150, 172], [279, 128], [410, 172]].forEach(([x, y]) => { line(p.ship2, 9, () => { c.moveTo(x, y); c.lineTo(x, 470); });
      [[0.24, 44], [0.5, 60]].forEach(([k, w]) => { const t = y + (470 - y) * k; fill(p.sail, () => { c.moveTo(x - w, t); c.lineTo(x + w, t); c.quadraticCurveTo(x + w * 0.8, t + 36, x + w * 1.02, t + 66); c.lineTo(x - w * 1.02, t + 66); c.quadraticCurveTo(x - w * 0.8, t + 36, x - w, t); c.closePath(); }); }); });
    box(p.ship2, 318, 330, 40, 134); box(p.lamp, 318, 344, 40, 18);
    fill(p.ship, () => { c.moveTo(34, 442); c.lineTo(92, 462); c.lineTo(470, 462); c.lineTo(546, 430); c.quadraticCurveTo(520, 540, 470, 566); c.lineTo(110, 566); c.quadraticCurveTo(60, 530, 34, 442); c.closePath(); });
    poly(p.ship2, [66, 476], [510, 476], [506, 490], [72, 490]);
    fill(p.ship2, () => { c.moveTo(338, 566); c.arc(278, 566, 60, 0, Math.PI, true); c.closePath(); });
    box(p.sea, L0, 560, R0 - L0, 90); waves([[40, 590, 140], [330, 598, 160], [190, 624, 130]]);
    poly(p.shore, [L0, 622], [150, 640], [420, 648], [R0, 620], [R0, FLOOR], [L0, FLOOR]);
    [98, 156, 372, 430].forEach(x => { box(p.sail, x, 510, 30, 26); box(p.wood, x + 7, 517, 16, 12); });
  };
  const TIMES = ['dawn', 'noon', 'dusk'], HERO = [yatai, crater, ship], MATCH = ['dusk', 'noon', 'dawn']; // C：屋台傍晚開張、正午看火口、清晨黑船進港
  window.LOOK = { draw(v, id, ctx) {
    if (!'ABC'.includes(v) || id > 2) return false;
    c = ctx; p = PAL[v === 'A' ? TIMES[id] : v === 'B' ? 'now' : MATCH[id]]; c.save(); (v === 'A' ? bay : HERO[id])(); c.restore(); return true;
  } };
})();
