/**
 * 聖杯花色的木刻版畫：每案兩題場景、一張結局、一張牌面（全部程式繪製）
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, H, G, line, at, move, skyHatch, plankWall, sun, ground, floorBoards, person, lamp, bench, car, wind, burst, droppedPhone, rays, cardHatch, cardGround } = K;
  const rot = (a, x, y, s) => `<g transform="rotate(${a} ${x} ${y})">${s}</g>`;
  const poly = (pts, fill = INK, sw = 0, stroke = INK) => `<path d="${K.P(pts)}Z" fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : ""}/>`;
  const rect = (x, y, w, h, fill = INK, sw = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ""}/>`;
  const circ = (x, y, r, fill = INK, sw = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ""}/>`;
  const path = (d, fill = INK, sw = 0, stroke = INK) => `<path d="${d}" fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"` : ""}/>`;
  // 墨底上的人物要反白
  const invert = (s) => s.split(INK).join("@@").split(PAPER).join(INK).split("@@").join(PAPER);
  const mini = (x, y, k, pose, opt) => at(x, y, k, person(0, pose, { ground: 0, ...opt }));

  // 水面：墨色塊＋刻出來的波紋
  function water(top, x0 = 8, x1 = W - 8, bottom = H - 8) {
    let s = rect(x0, top, x1 - x0, bottom - top);
    let crest = `M${x0} ${top + 1}`;
    for (let x = x0; x < x1 - 8; x += 16) crest += ` q4 -7 8 0 t8 0`;
    let waves = path(crest, "none", 3);
    for (let y = top + 8, j = 0; y < bottom - 3; y += 9, j++)
      for (let x = x0 + 8 + (j % 2) * 13; x < x1 - 20; x += 27) waves += path(`M${x} ${y} q4 -5 8 0 t8 0`, "none", 1.3, PAPER);
    return s + move("waves", waves, x0, top);
  }
  const splash = (x, y, k = 1) => [-60, -35, 35, 60, 0].map((a) => rot(a, x, y, line([[x, y - 8 * k], [x, y - 19 * k]], 3))).join("");
  function swimmer(x, y, flip = 1) {
    return move("bob", circ(x, y - 8, 8, INK) + line([[x - 5 * flip, y - 2], [x - 16 * flip, y - 14], [x - 4 * flip, y - 26]].map(([a, b]) => [2 * x - a, b]), 7) + splash(x - 22 * flip, y, 0.7), x, y);
  }
  function pine(x, gy, h = 50, fill = INK) {
    const w = h * 0.34;
    return rect(x - 2, gy - 8, 4, 8) + [0, 1, 2].map((i) => poly([[x - w * (1 - i * 0.22), gy - 6 - i * h * 0.25], [x, gy - h * 0.5 - i * h * 0.25], [x + w * (1 - i * 0.22), gy - 6 - i * h * 0.25]], fill, 1, PAPER)).join("");
  }
  const pines = (xs, gy, h) => xs.map((x, i) => pine(x, gy, h + (i % 3) * 8)).join("");
  function rain(n = 34) {
    let s = "";
    for (let i = 0; i < n; i++) { const x = (i * 73) % 350 + 8, y = (i * 41) % 100 + 12; s += line([[x, y], [x - 6, y + 14]], 1.3); }
    if (K.tall) for (let i = 0; i < n * 3; i++) { const x = (i * 73) % 350 + 8, y = K.SKY + ((i * 41) % 225); s += line([[x, y], [x - 7, y + 17]], 1.7); }
    // 滿版時整齊排列，落一格剛好接回自己，才不會一跳一跳
    if (K.tall) { s = ""; for (let y = K.SKY - 26, j = 0; y < 126; y += 26, j++) for (let x = (j % 2) * 17; x < W + 34; x += 34) s += line([[x, y], [x - 9, y + 14]], 1.7); }
    return move("rain", s);
  }

  // ---- 鱷魚 ----
  function gator(x, y, open = false, k = 1) {
    let s = "";
    if (open) {
      s += poly([[48, -4], [4, -36], [10, -44], [36, -31], [44, -35], [52, -30], [60, -14]]) + poly([[48, -6], [-2, -4], [0, 4], [60, 6]]);
      for (let i = 0; i < 5; i++) { const u = i / 5; s += poly([[8 + u * 36, -33 + u * 26], [14 + u * 36, -28 + u * 26], [8 + u * 36, -24 + u * 26]], PAPER); s += poly([[4 + i * 8, -4], [8 + i * 8, -12], [12 + i * 8, -4]], PAPER, 1); }
      s += circ(45, -30, 2.4, PAPER);
    } else {
      s += poly([[0, 0], [4, -7], [30, -9], [36, -17], [44, -17], [50, -10], [60, -12], [60, 4], [0, 4]]) + circ(40, -12.5, 2.2, PAPER);
      for (let i = 0; i < 5; i++) s += poly([[6 + i * 6, -3], [9 + i * 6, 2], [12 + i * 6, -3]], PAPER);
    }
    s += poly([[52, -12], [110, -12], [160, -1], [160, 4], [52, 6]]);
    for (let i = 0; i < 10; i++) s += poly([[58 + i * 9, -10 + i * 0.5], [62 + i * 9, -19 + i], [66 + i * 9, -10 + i * 0.5]]);
    for (let i = 0; i < 5; i++) s += line([[66 + i * 12, -6], [72 + i * 12, -4]], 1.3, PAPER);
    return move("breathe", at(x, y, k, s), x, y);
  }
  const warn = (x, gy, tilt = -5) => rot(tilt, x, gy, line([[x, gy], [x, gy - 34]], 5) + rect(x - 21, gy - 62, 42, 30, RED, 2.5) + line([[x, gy - 56], [x, gy - 45]], 4, PAPER) + circ(x, gy - 38.5, 2.2, PAPER));

  // ---- 響尾蛇 ----
  function snake(x, y, k = 1, strike = false) {
    let s = "";
    [[0, -5, 30, 8], [0, -15, 24, 8], [0, -24, 17, 7]].forEach(([cx, cy, rx, ry]) => {
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/>`;
      for (let i = -2; i <= 2; i++) s += poly([[i * rx * 0.36 - 3, cy], [i * rx * 0.36, cy - 3.4], [i * rx * 0.36 + 3, cy], [i * rx * 0.36, cy + 3.4]], PAPER);
    });
    s += line([[26, -8], [36, -18], [35, -32]], 4.5) + [0, 1, 2].map((i) => rect(32, -44 + i * 5, 6, 4)).join("") + line([[43, -44], [47, -48]], 1.5) + line([[27, -44], [23, -48]], 1.5);
    const h = strike ? [-62, -44] : [-20, -48];
    s += path(strike ? "M2 -26 C-4 -60 -34 -30 -56 -44" : "M4 -27 C14 -44 -10 -38 -12 -48", "none", 8);
    s += poly([[h[0] + 10, h[1] - 6], [h[0] - 4, h[1] - 7], [h[0] - 14, h[1]], [h[0] - 4, h[1] + 6], [h[0] + 10, h[1] + 6]], INK, 2) + circ(h[0] - 1, h[1] - 2, 1.8, PAPER);
    s += line([[h[0] - 14, h[1]], [h[0] - 23, h[1]], [h[0] - 28, h[1] - 4]], 1.8, RED) + line([[h[0] - 23, h[1]], [h[0] - 28, h[1] + 4]], 1.8, RED);
    return move("breathe", at(x, y, k, s), x, y);
  }
  const cactus = (x, gy = G) => line([[x, gy], [x, gy - 56]], 10) + line([[x, gy - 22], [x - 15, gy - 22], [x - 15, gy - 40]], 7) + line([[x, gy - 32], [x + 14, gy - 32], [x + 14, gy - 48]], 7) + line([[x + 1, gy - 4], [x + 1, gy - 52]], 1.2, PAPER);
  const tent = (x, gy = G) => poly([[x, gy], [x + 32, gy - 46], [x + 64, gy]]) + poly([[x + 24, gy], [x + 32, gy - 28], [x + 40, gy]], PAPER);
  const crate = (x, gy = G) => rect(x, gy - 18, 30, 18, RED, 2.5) + [5, 13, 21].map((i) => rect(x + i, gy - 28, 5, 10) + rect(x + i + 1, gy - 32, 3, 4)).join("") + line([[x + 4, gy - 10], [x + 26, gy - 10]], 1.5, PAPER);

  // ---- 火車（朝左） ----
  function train(x) {
    let s = path(`M${x} 128 L${x} 92 Q${x + 4} 62 ${x + 34} 58 L${W - 8} 58 L${W - 8} 134 L${x + 6} 134 Z`);
    s += poly([[x + 12, 84], [x + 20, 68], [x + 42, 66], [x + 42, 84]], PAPER);
    for (let i = x + 56; i < W - 30; i += 34) s += rect(i, 68, 22, 16, PAPER);
    s += line([[x + 6, 100], [W - 10, 100]], 1.6, PAPER) + line([[x + 6, 106], [W - 10, 106]], 1, PAPER);
    s += circ(x + 8, 112, 8, RED, 2.5) + circ(x + 8, 112, 3, PAPER);
    for (let i = x + 26; i < W - 16; i += 30) s += circ(i, 133, 9, INK) + `<circle cx="${i}" cy="133" r="5" fill="none" stroke="${PAPER}" stroke-width="1.6"/>`;
    return s;
  }
  function rails() {
    let s = rect(8, G + 4, W - 16, H - 12 - G) + line([[8, G + 1], [W - 8, G + 1]], 4);
    for (let x = 16; x < W - 14; x += 18) s += rect(x, G + 5, 9, 4, PAPER);
    return s;
  }

  // ---- 瀑布深潭 ----
  const deep = (s) => s.split(INK).join(K.DEEP);
  function falls(rock) {
    let s = skyHatch(8, 60) + poly([[8, 46], [70, 44], [104, 52], [112, 70], [88, 78], [78, 110], [84, 152], [8, 152]]);
    [[20, 60, 60, 56], [18, 80, 70, 74], [20, 104, 62, 100], [16, 126, 66, 122]].forEach(([a, b, c, d]) => (s += line([[a, b], [c, d]], 1.5, PAPER)));
    if (K.tall) s += poly([[8, -84], [46, -78], [56, -30], [74, 47], [8, 47]]) + [-50, -16, 18].map((y) => line([[14, y], [48, y - 6]], 1.5, PAPER)).join("") + poly([[298, -112], [360, -124], [360, 20], [300, 24]]) + poly([[250, -106], [302, -106], [302, 24], [250, 24]], PAPER, 2) + [0, 1, 2, 3, 4, 5, 6].map((i) => line([[255 + i * 7, -100 + (i % 3) * 9], [255 + i * 7, 26]], i % 2 ? 2.6 : 1.2)).join("");
    s += poly([[300, 20], [352, 14], [352, 152], [292, 152], [300, 90]]) + poly([[250, 20], [302, 20], [298, 122], [246, 122]], PAPER, 2);
    for (let i = 0; i < 7; i++) s += line([[255 + i * 7, 22 + (i % 2) * 8], [252 + i * 7, 116 - (i % 3) * 8]], i % 2 ? 2.6 : 1.2);
    s += deep(water(120, 84, 296));
    if (rock) s += poly([[140, 152], [150, 136], [176, 130], [206, 134], [222, 152]], PAPER, 2) + line([[158, 142], [176, 138]], 1.6) + line([[186, 142], [204, 146]], 1.6);
    return s;
  }
  // 滿版時大樓往上多蓋幾層
  const towerTop = () => (K.tall ? rect(0, -118, 100, 131) + rect(0, -124, 108, 8) + [0, 1, 2, 3].map((f) => [0, 1, 2].map((i) => rect(18 + i * 27, -106 + f * 31, 15, 17, PAPER)).join("")).join("") : "");
  // ---- 四樓陽台 ----
  function flats(hole) {
    let s = skyHatch(8, 70) + rect(8, 12, 92, G - 12) + towerTop() + ground();
    for (let f = 0; f < 4; f++) for (let i = 0; i < 3; i++) s += rect(18 + i * 27, 22 + f * 30, 15, 17, PAPER);
    s += rect(100, 48, 44, 6) + line([[142, 48], [142, 30]], 3) + line([[100, 31], [144, 31]], 3) + [110, 120, 130].map((x) => line([[x, 31], [x, 48]], 1.6)).join("");
    return s;
  }
  const pool = (x, gy = G) => `<ellipse cx="${x}" cy="${gy - 12}" rx="38" ry="8" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>` + path(`M${x - 40} ${gy - 12} Q${x - 46} ${gy} ${x - 34} ${gy} L${x + 34} ${gy} Q${x + 46} ${gy} ${x + 40} ${gy - 12} Q${x} ${gy + 4} ${x - 40} ${gy - 12} Z`, RED, 2.5) + path(`M${x - 18} ${gy - 13} q4 -4 8 0 t8 0 t8 0`, "none", 1.6);

  // ---- 化糞池剖面 ----
  function tank(phone = true) {
    let s = skyHatch(8, 50) + rect(8, 78, W - 16, 74);
    for (let x = 16; x < W - 16; x += 14) s += path(`M${x} 84 l3 -4 l3 4`, "none", 1.1, PAPER);
    s += poly([[170, 78], [204, 78], [204, 92], [270, 92], [270, 148], [120, 148], [120, 92], [170, 92]], PAPER, 2);
    for (let y = 98; y < 130; y += 6) s += line([[124, y], [266, y]], 0.7);
    s += line([[178, 72], [178, 138]], 3) + line([[194, 72], [194, 138]], 3) + [78, 88, 98, 108, 118, 128].map((y) => line([[178, y], [194, y]], 2.4)).join("");
    s += water(134, 121, 269, 148) + line([[206, 76], [238, 66]], 5);
    if (phone) s += rot(-18, 232, 130, rect(224, 120, 13, 19, RED, 2.5)) + [-40, 0, 40].map((a) => rot(a, 232, 128, line([[232, 113], [232, 105]], 2))).join("");
    return s;
  }
  // ---- 瓶子 ----
  const bottle = (x, y, k = 1) => at(x, y, k, path("M-5 -44 L5 -44 L5 -36 Q13 -32 13 -24 L13 0 L-13 0 L-13 -24 Q-13 -32 -5 -36 Z", PAPER, 2.6) + rect(-6.5, -50, 13, 8) + rect(-13, -25, 26, 25) + rect(-13, -20, 26, 11, RED, 2) + line([[-8, -3], [-2, -3]], 1.4, PAPER));
  // 運動水壺：細腰、吸嘴蓋，一眼看得出是平常喝的那一瓶，不是酒瓶
  const sport = (x, y, k = 1) => at(x, y, k, path("M-13 0 L-13 -14 Q-8 -19 -13 -25 L-13 -37 L13 -37 L13 -25 Q8 -19 13 -14 L13 0 Z", PAPER, 2.6) + path("M-11 -2 L-11 -13 Q-6 -19 -10 -23 L10 -23 Q6 -19 11 -13 L11 -2 Z", K.TEAL, 1.4) + rect(-15, -44, 30, 8) + rect(-5, -51, 10, 8, PAPER, 2.2) + rect(-3, -55, 6, 5) + [-31, -27].map((d) => line([[4, d], [10, d]], 1.4)).join(""));
  const garage = () => plankWall() + lamp(250) + floorBoards();
  const towel = (x) => line([[x - 5, G - 45], [x + 5, G - 45]], 4, PAPER);
  // ---- 磚牆 ----
  function bricks(x, w, top = 62) {
    let s = rect(x, top, w, G - top, RED, 2.5);
    for (let y = top + 10, j = 0; y < G; y += 10, j++) s += line([[x, y], [x + w, y]], 1.6) + line([[x + (j % 2 ? w * 0.3 : w * 0.7), y], [x + (j % 2 ? w * 0.3 : w * 0.7), Math.min(G, y + 10)]], 1.6);
    return s;
  }
  const slope = () => poly([[8, G], [130, G], [352, 106], [352, 152], [8, 152]]) + [160, 190, 220, 250, 280, 310, 336].map((x) => line([[x, G + 4 - (x - 130) * 0.153], [x - 8, G + 9 - (x - 130) * 0.153]], 1.4, PAPER)).join("");
  const slopeCar = (x) => rot(-8.7, x, G, car(x, G - (x - 130) * 0.153 + 1));

  // ---- 海堤與巨浪 ----
  const pod = (x, y, a = 0) => rot(a, x, y, line([[x, y], [x, y - 17]], 13, PAPER) + line([[x, y], [x - 16, y + 9]], 13, PAPER) + line([[x, y], [x + 16, y + 9]], 13, PAPER) + line([[x, y], [x, y - 17]], 9.5) + line([[x, y], [x - 16, y + 9]], 9.5) + line([[x, y], [x + 16, y + 9]], 9.5));
  const pods = () => pod(120, 140, 14) + pod(152, 142, -20) + pod(184, 140, 8) + pod(138, 124, -8) + pod(168, 124, 20);
  function wave(x, k = 1) {
    return at(x, 152, k, path("M0 0 C4 -40 -6 -84 -44 -100 C-66 -108 -92 -96 -96 -76 C-86 -84 -70 -82 -66 -70 C-58 -50 -78 -30 -110 -18 L-110 0 L120 0 L120 -30 C80 -40 60 -80 10 -112 C-10 -124 -34 -118 -44 -100", INK, 2) +
      [0, 1, 2, 3].map((i) => path(`M${14 + i * 18} -4 C${12 + i * 17} ${-40 + i * 4} ${0 + i * 14} ${-74 + i * 10} ${-22 + i * 14} ${-96 + i * 14}`, "none", 1.8, PAPER)).join("") +
      [[-96, -70], [-84, -64], [-74, -56], [-104, -82]].map(([a, b]) => circ(a, b, 4, PAPER, 2)).join(""));
  }
  const flag = (x, gy) => line([[x, gy], [x, gy - 62]], 3.5) + poly([[x, gy - 62], [x + 30, gy - 56], [x + 24, gy - 50], [x + 32, gy - 42], [x, gy - 42]], RED, 2);
  const levee = () => poly([[8, 108], [96, 108], [112, 152], [8, 152]]) + line([[12, 114], [92, 114]], 1.5, PAPER) + [30, 54, 78].map((x) => line([[x, 116], [x + 4, 150]], 1.2, PAPER)).join("");

  // ---- 冰河 ----
  function glacier(open) {
    let s = skyHatch(8, 56) + poly([[214, 120], [226, 44], [250, 30], [270, 48], [296, 22], [326, 40], [352, 30], [352, 120]], K.ICE, 2.5);
    [[[238, 44], [244, 80], [232, 112]], [[270, 48], [262, 84], [274, 114]], [[296, 24], [304, 66], [292, 104]], [[326, 42], [318, 78], [330, 110]], [[244, 80], [262, 84]], [[304, 66], [318, 78]]].forEach((l) => (s += line(l, 2)));
    const top = `M8 122 ${open ? "L140 122 L150 152 L8 152 Z" : "L352 120 L352 152 L8 152 Z"}`;
    s += path(top, PAPER, 2.5);
    if (open) s += path("M222 122 L352 120 L352 152 L208 152 Z", PAPER, 2.5) + poly([[141, 124], [221, 124], [207, 151], [151, 151]]) + [162, 176, 190].map((x) => line([[x, 128], [x + 2, 148]], 1.2, PAPER)).join("");
    for (let x = 18; x < 345; x += 22) if (!open || x < 124 || x > 226) s += line([[x, 134 + (x % 3) * 4], [x + 12, 134 + (x % 3) * 4]], 1.4);
    return s;
  }
  const pack = (x, gy) => rect(x - 16, gy - 46, 12, 20, RED, 2);

  // ---- 野牛（朝左） ----
  function bison(x, y = G, k = 1, up = false) {
    const body = path("M0 -24 C-2 -38 8 -48 18 -52 C26 -76 50 -80 64 -68 C82 -60 100 -58 110 -48 C116 -38 114 -28 112 -20 L112 0 L101 0 L99 -18 L90 -22 L88 0 L77 0 L75 -22 L46 -20 L44 0 L33 0 L31 -16 C26 -2 14 2 10 -6 C2 -8 0 -16 0 -24 Z") +
      path("M22 -50 C14 -54 12 -62 16 -68 C18 -60 24 -58 30 -56 Z", PAPER, 1.6) + circ(13, -33, 2.4, PAPER) + circ(4, -20, 1.6, PAPER) +
      [[30, -58, 26, -34], [40, -66, 38, -40], [50, -68, 50, -44], [60, -64, 62, -44]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6, PAPER)).join("") +
      path(up ? "M110 -46 C122 -52 124 -66 118 -76" : "M112 -44 C120 -38 118 -28 118 -20", "none", 4) + circ(118, up ? -78 : -18, 4);
    return at(x, y, k, body);
  }
  const grass = () => { let s = ground(); for (let x = 16; x < W - 12; x += 13) s += line([[x, G], [x - 2, G - 6]], 2) + line([[x + 3, G], [x + 6, G - 7]], 2); return s; };

  // ---- 冰河夜泳 ----
  const moon = (x, y, r = 15) => K.tall && x ? (K.hasSun = true) && at(Math.min(290, Math.max(66, x)), y - 48, 1.7, circ(0, 0, r + 8, PAPER) + circ(0, 0, r, RED, 1.6)) : circ(x, y, r + 8, PAPER) + circ(x, y, r, RED, 2);
  const floe = (x, y, w = 34) => poly([[x, y], [x + w * 0.3, y - 5], [x + w * 0.8, y - 4], [x + w, y + 1], [x + w * 0.7, y + 5], [x + w * 0.2, y + 5]], PAPER, 2);
  const winter = () => skyHatch(8, 90) + moon(286, 40) + pines([228, 252, 276, 302, 326, 346], 112, 30) + rect(210, 110, 142, 14) + water(120, 90, 352) + poly([[8, 124], [84, 124], [100, 152], [8, 152]]) + line([[10, 124], [84, 124]], 5, PAPER) + line([[8, 121], [86, 121]], 2);

  // ---- 潛水、直升機、火場 ----
  const heli = (x, y, k = 1) => at(x, y, k, `<ellipse cx="0" cy="0" rx="26" ry="14" fill="${INK}"/>` + path("M18 -6 L66 -10 L66 -4 L20 8 Z") + line([[66, -20], [66, 4]], 4) + line([[-46, -22], [46, -22]], 4) + line([[0, -22], [0, -10]], 4) + path("M-22 -4 C-20 -11 -10 -11 -6 -10 L-6 0 L-24 0 Z", PAPER) + line([[-20, 20], [18, 20]], 3) + line([[-10, 12], [-10, 20]], 2.5) + line([[10, 12], [10, 20]], 2.5));
  const bucket = (x, y, k = 1) => at(x, y, k, line([[0, -36], [-14, 0]], 2) + line([[0, -36], [14, 0]], 2) + poly([[-16, 0], [16, 0], [11, 24], [-11, 24]], RED, 2.5));
  const fire = (x, y, k = 1) => at(x, y, k, path("M-12 0 C-20 -16 -6 -20 -8 -38 C4 -30 4 -20 6 -14 C10 -18 10 -24 8 -28 C20 -16 18 -4 12 0 Z", RED, 2) + path("M-4 0 C-8 -8 0 -10 0 -18 C6 -10 8 -4 4 0 Z", PAPER));
  const lake = () => skyHatch(8, 50) + pines([24, 46, 70, 94, 118, 142], 92, 34) + fire(34, 66, 0.9) + fire(82, 62, 1.1) + fire(130, 66, 0.9) + rect(8, 90, 150, 8);
  function diver(x, y, a = 0) {
    return rot(a, x, y, invert(person(x, "fly", { ground: y + 28 }) + rect(x - 13, y - 22, 8, 22, RED, 2) + line([[x - 5, y - 30], [x + 6, y - 30]], 5, PAPER) + poly([[x - 13, y + 20], [x - 26, y + 32], [x - 12, y + 32]]) + poly([[x + 12, y + 22], [x + 24, y + 34], [x + 10, y + 34]])).split(RED).join(RED));
  }
  const bubbles = (x, y) => [[0, 0, 3], [5, -10, 2.2], [-3, -18, 3.4], [4, -29, 2.4]].map(([a, b, r]) => `<circle cx="${x + a}" cy="${y + b}" r="${r}" fill="none" stroke="${PAPER}" stroke-width="1.4"/>`).join("");
  function under(top = 30) {
    let s = water(top);
    s = rect(8, top, W - 16, 152 - top) + s.slice(0, 0);
    let crest = `M8 ${top + 1}`;
    for (let x = 8; x < W - 24; x += 16) crest += " q4 -7 8 0 t8 0";
    s += path(crest, "none", 3);
    for (let i = 0; i < 12; i++) s += path(`M${20 + ((i * 89) % 310)} ${top + 14 + ((i * 37) % (126 - top))} q4 -4 8 0 t8 0`, "none", 1, PAPER);
    [30, 70, 250, 300, 330].forEach((x, i) => (s += path(`M${x} 152 q-6 -10 0 -18 t0 -${14 + i * 3}`, "none", 3, PAPER)));
    return s;
  }

  const scenes = {
    "c02_alligator_swim:step1": () => skyHatch() + sun(296, 40) + pines([226, 250, 338], 120, 34) + water(122, 170) + ground(`M8 ${G - 18} L166 ${G - 18} L182 152 L8 152 Z`).replace(/<path d="M(1[6-9]\d|2\d\d|3\d\d) [^>]*stroke="#ede1c6"[^>]*>/g, "") + warn(128, G - 18) + person(44, "stand", { ground: G - 18 }) + person(78, "urge", { ground: G - 18 }),
    "c02_alligator_swim:step2": () => skyHatch() + sun(60, 40) + pines([300, 324, 344], 112, 40) + rect(280, 110, 72, 14) + mini(292, 111, 0.6, "panic") + person(90, "stand", { ground: 136 }) + water(120) + path("M150 124 q20 -7 46 -2 l10 -5 l-6 8 q-24 6 -50 4 z", INK, 1.5, PAPER),
    "c02_alligator_swim:end": () => skyHatch() + sun(300, 40) + warn(40, 124) + gator(136, 122, true, 1.25) + water(122) + line([[112, 108], [104, 88]], 7) + line([[122, 110], [126, 88]], 7) + splash(116, 116, 1.1),

    "c03_rattlesnake_selfie:step1": () => skyHatch() + sun(180, 42, 16) + cactus(330) + ground() + tent(14) + crate(84) + person(140, "urge") + person(174, "stand") + snake(262, G, 1.05),
    "c03_rattlesnake_selfie:step2": () => skyHatch() + sun(60, 40, 16) + ground() + person(34, "phone") + person(66, "phone") + person(146, "stand") + snake(230, G, 1.45) + cactus(328),
    "c03_rattlesnake_selfie:end": () => skyHatch() + sun(70, 40, 16) + ground() + burst(158, 72, 34, 19, 11, PAPER) + person(134, "stand") + snake(262, G, 1.4, true) + line([[136, G - 43], [164, G - 36], [194, G - 56]], 11, PAPER) + line([[136, G - 43], [164, G - 36], [194, G - 56]], 7) + line([[193, G - 72], [197, G - 53]], 9.5, PAPER) + line([[193, G - 72], [197, G - 53]], 5.5) + droppedPhone(108, G - 6, 80) + person(40, "panic"),

    "c04_train_chicken:step1": () => skyHatch(8, 100) + moon(300, 40) + rails() + person(40, "phone", { ground: 138 }) + person(72, "urge", { ground: 138 }) + person(112, "stand", { ground: 138 }) + [0, 1, 2].map((i) => rect(138 + i * 10, 126, 6, 13)).join(""),
    "c04_train_chicken:step2": () => skyHatch(8, 100) + (K.tall ? moon(100, 40) : "") + poly([[222, 112], [120, 84], [120, 138]], PAPER) + rails() + train(214) + person(44, "urge", { ground: 138 }) + person(136, "stand", { ground: 138 }),
    "c04_train_chicken:end": () => skyHatch(8, 100) + (K.tall ? moon(240, 40) : "") + rails() + train(130) + burst(118, 88, 36, 18, 11, PAPER, 0.2) + rot(-118, 84, 52, person(84, "fly", { ground: 80 })) + person(36, "panic", { ground: 138 }),

    "c05_shallow_dive:step1": () => falls() + mini(124, 120, 0.72, "urge") + mini(152, 124, 0.72, "stand") + mini(178, 126, 0.72, "stand") + (K.tall ? "" : circ(206, 34, 14, PAPER) + circ(206, 34, 11, RED, 2)),
    "c05_shallow_dive:step2": () => falls() + mini(94, 52, 0.62, "stand") + mini(178, 126, 0.66, "phone") + mini(204, 126, 0.66, "phone") + mini(230, 126, 0.66, "phone") + (K.tall ? "" : circ(206, 34, 14, PAPER) + circ(206, 34, 11, RED, 2)),
    "c05_shallow_dive:end": () => falls(true) + burst(178, 124, 20, 10, 10, PAPER) + line([[178, 122], [177, 98], [166, 76]], 7) + line([[178, 100], [192, 78]], 7) + path("M166 131 l5 -4 l3 5 l6 -4 l4 5", "none", 2, RED) + splash(150, 122, 0.8) + splash(206, 122, 0.8),

    "c06_balcony_pool:step1": () => flats() + mini(120, 48, 0.56, "panic") + pool(226) + person(286, "urge", { flip: true }) + person(318, "panic"),
    "c06_balcony_pool:step2": () => flats() + mini(117, 49, 0.56, "stand") + line([[146, 52], [218, 118]], 1.4).replace("/>", ' stroke-dasharray="4 5"/>') + pool(232) + person(296, "urge", { flip: true }) + person(328, "phone", { flip: true }),
    "c06_balcony_pool:end": () => flats() + pool(252) + burst(180, 134, 30, 15, 11, PAPER) + line([[174, 132], [166, 112], [156, 108]], 7) + line([[186, 132], [194, 110], [206, 112]], 7) + ground() + person(316, "panic"),

    "c07_septic_phone:step1": () => tank() + person(140, "crouch", { ground: 78 }),
    "c07_septic_phone:step2": () => tank() + person(156, "stand", { ground: 78 }) + person(66, "urge", { ground: 78 }),
    "c07_septic_phone:end": () => tank() + mini(150, 140, 0.8, "fly").replace("translate(150 140) scale(0.8)", "translate(168 112) rotate(-86) scale(.8)") + person(66, "panic", { ground: 78 }) + [214, 244].map((x) => path(`M${x} 116 q-6 -6 0 -12 t0 -10`, "none", 2)).join(""),

    "c08_antifreeze_drink:step1": () => garage() + bench(196, 130) + sport(252, G - 34, 1.05) + person(120, "reach") + rays(252, 78, 34, 44, 12, 2),
    "c08_antifreeze_drink:step2": () => garage() + bench(216, 110) + rect(236, G - 48, 22, 14) + person(150, "drink") + rot(-125, 186, 68, sport(186, 68, 0.62)) + rect(282, G - 44, 28, 10),
    "c08_antifreeze_drink:end": () => garage() + car(206) + rot(90, 70, G - 6, person(70, "stand", { ground: G + 22 })) + rot(-84, 160, G - 8, sport(160, G + 8, 0.9)),

    "c09_stop_rolling_car:step1": () => skyHatch(8, 80) + bricks(14, 26) + slope() + slopeCar(206) + person(316, "panic", { ground: 114 }),
    "c09_stop_rolling_car:step2": () => skyHatch(8, 80) + bricks(14, 26) + slope() + slopeCar(122) + person(86, "stand"),
    "c09_stop_rolling_car:end": () => skyHatch(8, 80) + bricks(14, 26) + slope() + burst(52, 108, 30, 15, 10, PAPER) + line([[52, 122], [50, 98], [40, 80]], 7) + line([[52, 100], [62, 80]], 7) + circ(50, 88, 8) + car(58) + droppedPhone(300, 96, 60),

    "c10_typhoon_wave:step1": () => rain() + levee() + flag(20, 108) + person(60, "stand", { ground: 108 }) + person(84, "urge", { ground: 108 }) + water(134, 110) + pods() + wave(330, 0.62),
    "c10_typhoon_wave:step2": () => rain(18) + levee() + flag(20, 108) + person(56, "phone", { ground: 108 }) + water(134, 110) + pods() + person(86, "stand", { ground: 108 }),
    "c10_typhoon_wave:end": () => rain() + levee() + flag(20, 108) + person(52, "panic", { ground: 108 }) + water(134, 110) + wave(240, 1.02) + pods() + rot(38, 158, 92, person(158, "fly", { ground: 112 })) + droppedPhone(126, 96, 30),

    "c11_glacier_crevasse:step1": () => glacier() + person(36, "urge", { ground: 124, flip: true }) + pack(42, 124) + person(134, "stand", { ground: 126 }) + pack(134, 126),
    "c11_glacier_crevasse:step2": () => glacier() + person(150, "stand", { ground: 126 }) + pack(150, 126) + path("M166 129 Q190 134 214 129", "none", 1.6),
    "c11_glacier_crevasse:end": () => glacier(true) + person(184, "panic", { ground: 146 }) + pack(184, 146) + [[150, 112, 14], [214, 108, 12], [206, 132, 10], [158, 134, 9]].map(([x, y, w]) => poly([[x, y], [x + w, y - 4], [x + w + 3, y + 5], [x + 4, y + 7]], PAPER, 2)).join(""),

    "c12_bison_selfie:step1": () => skyHatch() + sun(176, 40, 16) + grass() + car(14) + person(160, "stand") + bison(218),
    "c12_bison_selfie:step2": () => skyHatch() + sun(60, 40, 16) + grass() + person(36, "urge") + person(132, "stand") + bison(176, G, 1.25, true),
    "c12_bison_selfie:end": () => skyHatch() + sun(300, 36, 14) + grass() + bison(150, G, 1.3, true) + burst(146, 74, 24, 12, 10, PAPER) + rot(-50, 106, 46, person(106, "fly", { ground: 72 })) + droppedPhone(62, 34, 30) + person(28, "panic"),

    "c13_winter_river_bet:step1": () => winter() + person(26, "urge", { ground: 122 }) + person(74, "stand", { ground: 122 }) + floe(128, 126) + floe(190, 138, 42) + floe(262, 130),
    "c13_winter_river_bet:step2": () => winter().replace(water(120, 90, 352), "") + person(130, "stand", { ground: 140 }) + water(120, 90, 352) + person(26, "urge", { ground: 122 }) + person(54, "panic", { ground: 122 }) + floe(170, 128) + floe(256, 136, 42),
    "c13_winter_river_bet:end": () => winter() + person(26, "panic", { ground: 122 }) + person(58, "panic", { ground: 122 }) + line([[214, 122], [212, 98]], 8, PAPER) + line([[214, 124], [212, 100]], 6) + [12, 20, 28].map((r) => `<ellipse cx="214" cy="126" rx="${r}" ry="${r / 4}" fill="none" stroke="${PAPER}" stroke-width="1.6"/>`).join("") + floe(130, 134) + floe(270, 138, 42),

    "c15_scuba_tree:step1": () => lake() + heli(300, 40, 0.75) + water(120) + poly([[176, 114], [352, 114], [352, 124], [184, 124]]) + person(236, "stand", { ground: 114 }) + rect(222, 70, 8, 22, RED, 2) + line([[231, 57], [242, 57]], 4, PAPER) + poly([[230, 114], [214, 114], [230, 106]]) + poly([[242, 114], [258, 114], [242, 106]]),
    "c15_scuba_tree:step2": () => skyHatch(8, 28) + under(30) + `<ellipse cx="180" cy="34" rx="62" ry="11" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><ellipse cx="180" cy="34" rx="46" ry="7" fill="${INK}"/>` + [140, 180, 220].map((x) => line([[x, 66], [180 + (x - 180) * 0.7, 48]], 1.6, PAPER)).join("") + diver(180, 104) + bubbles(214, 92),
    "c15_scuba_tree:end": () => skyHatch(8, 70) + pines([30, 70, 250, 296, 336], G, 56) + pine(160, G, 92) + ground() + heli(232, 36, 0.75) + rot(160, 264, 78, bucket(264, 84, 0.8)) + fire(50, G, 1) + fire(110, G, 1.2) + fire(214, G, 1.1) + fire(318, G, 1) + rot(24, 160, 62, person(160, "fly", { ground: 88 }) + rect(147, 40, 8, 22, RED, 2) + line([[155, 32], [166, 32]], 5, PAPER)),
  };

  // ---- 直式牌面 160×200 ----
  const disc = (x, y, r) => circ(x, y, r, PAPER, 2.5);
  const cwater = (top) => water(top, 9, 151, 191);
  const cards = {
    c02_alligator_swim: () => cardHatch(16, 110) + at(104, 44, 0.95, sun(0, 0)) + gator(20, 140, true, 1.3).replace(/(<path d="M5[28] -12 110)/g, "$1") + rect(152, 100, 8, 60) + cwater(142),
    c03_rattlesnake_selfie: () => rays(80, 98, 52, 92, 26) + disc(80, 98, 49) + cardGround(160) + snake(76, 160, 1.3),
    c04_train_chicken: () => rays(80, 78, 48, 94, 26) + cardGround(160) + poly([[58, 158], [102, 158], [136, 191], [24, 191]], PAPER) + line([[62, 158], [36, 191]], 4) + line([[98, 158], [124, 191]], 4) + [164, 173, 184].map((y, i) => line([[54 - i * 8, y], [106 + i * 8, y]], 3 + i)).join("") +
      path("M38 160 L38 74 Q42 36 80 36 Q118 36 122 74 L122 160 Z") + poly([[50, 88], [54, 60], [76, 56], [76, 88]], PAPER) + poly([[84, 88], [84, 56], [106, 60], [110, 88]], PAPER) + circ(80, 120, 18, RED, 3) + circ(80, 120, 18, "none") + `<circle cx="80" cy="120" r="20" fill="none" stroke="${PAPER}" stroke-width="2"/>` + circ(80, 120, 7, PAPER) + line([[46, 150], [114, 150]], 2, PAPER),
    c05_shallow_dive: () => cardHatch(16, 130) + at(116, 44, 0.85, sun(0, 0)) + poly([[9, 70], [52, 66], [60, 80], [46, 96], [42, 191], [9, 191]]) + [84, 104, 124, 144].map((y) => line([[14, y], [38, y - 4]], 1.6, PAPER)).join("") + deep(cwater(146)) + poly([[60, 191], [72, 170], [98, 164], [122, 172], [134, 191]], PAPER, 2.5) +
      rot(24, 96, 104, circ(96, 124, 8) + line([[96, 116], [96, 96]], 10) + line([[96, 98], [90, 74]], 7) + line([[96, 98], [103, 75]], 7) + line([[92, 115], [93, 142]], 6) + line([[100, 115], [99, 142]], 6)),
    c06_balcony_pool: () => cardHatch(16, 150) + rect(9, 20, 52, 150) + [0, 1, 2, 3].map((f) => rect(18, 32 + f * 34, 14, 18, PAPER) + rect(38, 32 + f * 34, 14, 18, PAPER)).join("") + rect(60, 58, 22, 5) + cardGround(166) + at(108, 168, 0.95, pool(0, 0)) + rot(160, 112, 84, at(112, 106, 0.8, person(0, "fly", { ground: 0 }))),
    c07_septic_phone: () => rect(9, 9, 142, 182) + disc(80, 62, 40) + line([[62, 22], [62, 150]], 4, PAPER) + line([[98, 22], [98, 150]], 4, PAPER) + line([[62, 24], [62, 100]], 4) + line([[98, 24], [98, 100]], 4) + [34, 50, 66, 82].map((y) => line([[62, y], [98, y]], 3.4)).join("") + [106, 122].map((y) => line([[62, y], [98, y]], 3.4, PAPER)).join("") + rot(-14, 80, 152, rect(64, 126, 32, 50, RED, 3) + `<rect x="64" y="126" width="32" height="50" fill="none" stroke="${PAPER}" stroke-width="2.5"/>` + rect(70, 133, 20, 30, PAPER)) + [172, 182].map((y) => path(`M16 ${y} q8 -7 16 0 t16 0 M100 ${y} q8 -7 16 0 t16 0`, "none", 2, PAPER)).join(""),
    c08_antifreeze_drink: () => rays(80, 92, 50, 94, 28) + disc(80, 92, 47) + cardGround(164) + rect(24, 152, 112, 10) + sport(80, 152, 2.1),
    c09_stop_rolling_car: () => cardHatch(16, 110) + at(0, 24, 1, bricks(12, 26, 40)) + poly([[9, 164], [60, 164], [151, 140], [151, 191], [9, 191]]) + rot(-14, 90, 150, at(44, 158, 0.9, car(0, 0))) + [172, 182].map((y) => line([[20, y], [140, y - 10]], 1.6, PAPER)).join(""),
    c10_typhoon_wave: () => cardHatch(16, 110) + at(46, 46, 0.85, sun(0, 0)) + at(100, 172, 0.82, wave(0, 1).replace("translate(0 152)", "translate(0 0)")) + cwater(164) + at(26, 168, 0.62, person(0, "stand", { ground: 0 })),
    c11_glacier_crevasse: () => cardHatch(16, 84) + at(80, 40, 0.8, sun(0, 0)) + rect(9, 92, 142, 99, K.ICE, 2.5) + poly([[58, 94], [102, 94], [94, 116], [104, 134], [90, 154], [94, 172], [80, 191], [74, 170], [64, 150], [70, 130], [56, 112]]) +
      [[[20, 112], [44, 106]], [[16, 136], [50, 130]], [[24, 162], [58, 158]], [[112, 108], [142, 114]], [[112, 136], [144, 132]], [[104, 164], [138, 168]]].map((l) => line(l, 2)).join("") + path("M54 92 L106 92 L100 100 Q80 96 60 100 Z", PAPER, 2.5) + at(80, 92, 0.72, person(0, "stand", { ground: 0 })) + at(80, 92, 0.72, pack(0, 0)),
    c12_bison_selfie: () => cardHatch(16, 120) + at(80, 56, 1.35, sun(0, 0)) + cardGround(162) + bison(16, 163, 1.12),
    c13_winter_river_bet: () => cardHatch(16, 110) + at(80, 54, 1.3, moon(0, 0)) + pines([24, 46, 68, 92, 116, 138], 128, 38) + cwater(128) + floe(22, 146, 40) + floe(88, 154, 50) + floe(40, 174, 46),
    c15_scuba_tree: () => cardHatch(16, 120) + cardGround(170) + pine(80, 172, 108) + fire(30, 172, 1.5) + fire(132, 172, 1.5) + pine(30, 172, 44) + pine(132, 172, 44) + at(80, 92, 1, rot(16, 0, -36, person(0, "fly", { ground: 0 }) + rect(-13, -48, 8, 22, RED, 2) + line([[-5, -56], [6, -56]], 5, PAPER))),
  };

  // 給其他花色共用的零件
  Object.assign(K, { towerTop, water, invert, rot, poly, rect, circ, path, mini, pine, pines, rain, train, rails, flats, moon, disc, grass, garage, rotPerson: (x, y, a, pose) => rot(a, x, y, person(x, pose, { ground: y + 30 })) });
  K.cups = { sport, grass, bison, cactus, crate, snake, bricks, gator, fire, rain, pods, wave, floe, diver, heli, bucket, pine }; // 給 woodcut-fate*.js（落選結局）用
  global.WoodcutArt.register(scenes, cards);
})(window);
