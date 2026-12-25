/**
 * 寶劍花色的木刻版畫：每案兩題場景、一張結局、一張牌面（全部程式繪製）
 * 共用零件來自 woodcut.js 與 woodcut-cups.js 的 kit
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { move, PAPER, INK, RED, W, H, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, lamp, bench, car, burst, droppedPhone, rays, cardHatch, cardGround } = K;
  const { rot, poly, rect, circ, path, mini, pines, train, rails, moon, disc, grass, rotPerson } = K;
  const ring = (x, y, r, w = 2, c = PAPER) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const swoosh = (pts) => move("gust", pts.map(([x, y, l]) => line([[x, y], [x + l, y]], 1.8)).join(""), pts[0][0], pts[0][1]);

  // ---- 零件 ----
  // 手槍：槍口朝左
  const gun = (x, y, k = 1, a = 0, fill = RED) => at(x, y, k, rot(a, 0, 0, path("M-24 -7 L10 -7 L14 -3 L14 1 L20 18 L9 18 L4 4 L-24 2 Z", fill, 2.5) + path("M-2 4 Q-2 11 6 10", "none", 2) + line([[-20, -3], [6, -3]], 1.2, fill === INK ? PAPER : INK)));
  const boots = (x, gy = G) => [0, 15].map((d) => path(`M${x + d} ${gy} L${x + d} ${gy - 18} L${x + d + 7} ${gy - 18} L${x + d + 7} ${gy - 7} L${x + d + 13} ${gy - 5} L${x + d + 13} ${gy} Z`, INK, 1.2, PAPER)).join("");
  const tire = (x, gy = G, r = 13) => circ(x, gy - r, r) + ring(x, gy - r, r * 0.55) + circ(x, gy - r, r * 0.2, PAPER);
  // 爆胎的那一輪：還裝在車上，底下壓扁
  const flat = () => circ(243, G - 20, 21, INK, 3) + ring(243, G - 20, 22) + `<ellipse cx="243" cy="${G - 3}" rx="27" ry="6" fill="${INK}" stroke="${PAPER}" stroke-width="1.6"/>` + circ(243, G - 21, 11, PAPER, 2.5) + circ(243, G - 21, 3.5);
  const mower = (x, y, k = 1, a = 0) => at(x, y, k, rot(a, 0, 0, line([[18, -14], [52, -46], [62, -44]], 4) + path("M-30 -8 Q-28 -20 -14 -20 L16 -20 Q26 -18 28 -8 Z", RED, 2.5) + rect(-12, -32, 22, 12) + line([[-8, -36], [6, -36]], 4) + line([[-34, -4], [32, -4]], 3) + circ(-22, 0, 7, INK) + circ(22, 0, 7, INK) + ring(-22, 0, 3.4, 1.5) + ring(22, 0, 3.4, 1.5)));
  function hedge(x, w, top, gy = G) {
    let d = `M${x} ${gy} L${x} ${top + 8}`;
    for (let i = x; i < x + w - 1; i += 14) d += ` q7 -16 14 0`;
    let s = path(d + ` L${x + w} ${gy} Z`);
    for (let y = top + 14, j = 0; y < gy - 4; y += 10, j++) for (let i = x + 6 + (j % 2) * 6; i < x + w - 6; i += 13) s += path(`M${i} ${y} q3 -5 6 0`, "none", 1.3, PAPER);
    return s;
  }
  const house = (x, gy = G) => rect(x, gy - 58, 70, 58, PAPER, 2.5) + poly([[x - 8, gy - 56], [x + 35, gy - 88], [x + 78, gy - 56]]) + rect(x + 10, gy - 44, 16, 16) + rect(x + 42, gy - 36, 16, 36);
  const canyon = () => (K.tall ? poly([[8, K.SKY], [52, K.SKY], [76, -150], [56, -96], [82, -40], [70, 9], [8, 9]]) + [[[14, -180], [58, -186]], [[16, -120], [58, -112]], [[14, -60], [66, -56]]].map((l) => line(l, 1.6, PAPER)).join("") : "") + poly([[8, 8], [70, 8], [58, 50], [74, 92], [60, 134], [8, 134]]) + [[[16, 30], [54, 26]], [[14, 60], [56, 64]], [[16, 96], [64, 92]]].map((l) => line(l, 1.6, PAPER)).join("");
  const signal = (x) => line([[x, G], [x, 22]], 6) + rect(x - 9, 18, 18, 34, INK) + circ(x, 27, 5, RED, 1.5) + circ(x, 43, 4, PAPER);
  // 從車窗探出的人：頭、肩、相機
const leaner = (x, y, far = false) => {
    const d = far ? 12 : 4;
    const arm = [[x - d + 4, y + 4], [x - d - 22, y + 8]], neck = [[x + 10, y + 2], [x - d - 4, y - 2]];
    return line(neck, 17, INK) + line(arm, 10, INK) + circ(x - d - 10, y - 9, 11.5, INK) + line(neck, 12, PAPER) + line(arm, 5.5, PAPER) + circ(x - d - 10, y - 9, 8.5, PAPER) + rect(x - d - 33, y + 2, 12, 10, RED, 2);
  };

  // 電梯剖面：lift = 轎廂地板高度
  function shaft(lift = 112) {
    let s = rect(8, 8, 352 - 8, 144, PAPER) + skyHatch(8, 30);
    if (K.tall) { // 大樓往上多三層
      s = rect(0, K.SKY, 360, 372, PAPER) + [-196, -126, -56, 14].map((y) => rect(8, y, 100, 8) + rect(242, y, 110, 8)).join("") + rect(106, K.SKY, 8, 230) + rect(236, K.SKY, 8, 230) + line([[175, K.SKY], [175, 10]], 3) + line([[181, K.SKY], [181, 10]], 3);
      [-170, -100, -30].forEach((y) => (s += [24, 62, 262, 304].map((x) => rect(x, y, 26, 30, PAPER, 2.5) + line([[x + 13, y], [x + 13, y + 30]], 1.6)).join("")));
      for (let y = K.SKY + 10; y < 14; y += 12) s += line([[115, y], [119, y]], 2) + line([[231, y], [235, y]], 2);
    }
    s += rect(8, 84, 106, 8) + rect(8, G, 106, 12) + rect(236, 84, 116, 8) + rect(236, G, 116, 12) + rect(106, 8, 8, 144) + rect(236, 8, 8, 144);
    s += rect(232, 34, 14, 50, PAPER) + rect(232, 94, 14, 46, PAPER);
    s += line([[175, 8], [175, lift - 62]], 3) + line([[181, 8], [181, lift - 62]], 3) + rect(122, lift - 62, 106, 68, PAPER, 5) + rect(118, lift - 64, 114, 7) + rect(118, lift + 2, 114, 8);
    for (let y = 18; y < 150; y += 12) s += line([[115, y], [119, y]], 2) + line([[231, y], [235, y]], 2);
    return s;
  }
  const carpet = () => rect(246, 79, 104, 5, RED, 1.2);
  // 噴射引擎：進氣口朝左
  function jet(x, y = 84, k = 1) {
    let s = path("M0 -44 Q40 -54 110 -38 L128 -18 L128 18 L110 38 Q40 54 0 44 Z") + `<ellipse cx="0" cy="0" rx="15" ry="45" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>`;
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; s += line([[0, 0], [12 * Math.cos(a), 39 * Math.sin(a)]], 2.4); }
    s += `<ellipse cx="0" cy="0" rx="5" ry="10" fill="${RED}" stroke="${INK}" stroke-width="2"/>` + [-24, 0, 24].map((d) => line([[40, d], [104, d * 0.85]], 1.6, PAPER)).join("");
    return at(x, y, k, s);
  }
  const wingTop = () => poly([[200, 8], [352, 8], [352, 40], [262, 36]]) + rect(286, 30, 26, 18);
  const cap = (x, y, k = 1) => at(x, y, k, path("M-11 0 Q-11 -12 0 -12 Q11 -12 11 0 L21 1 L20 4 L-11 4 Z", RED, 2.2));
  const suck = () => move("gust", [[150, 70], [132, 86], [146, 102], [126, 60], [120, 112]].map(([x, y]) => path(`M${x} ${y} q16 ${(84 - y) * 0.5} 42 ${(84 - y) * 0.5}`, "none", 1.7)).join(""), 140, 86);

  // 大樹：樹幹在左，橫枝往右
  function oak(cut) {
    let s = path("M44 152 L54 96 L50 40 L92 40 L92 62 L90 96 L104 152 Z") + [[60, 130, 64, 100], [80, 136, 78, 104], [66, 90, 64, 64]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6, PAPER)).join("");
    [[40, 30, 26], [78, 22, 28], [112, 30, 20], [22, 44, 16]].forEach(([x, y, r]) => (s += circ(x, y, r)));
    for (let i = 0; i < 12; i++) s += path(`M${24 + ((i * 37) % 92)} ${18 + ((i * 23) % 28)} q4 -6 8 0`, "none", 1.4, PAPER);
    return s + (cut ? poly([[88, 62], [112, 66], [110, 80], [88, 82]]) : "");
  }
  const bough = () => poly([[88, 62], [240, 70], [282, 60], [284, 64], [244, 76], [288, 84], [287, 88], [238, 80], [88, 82]]) + [[282, 58, 10], [296, 68, 11], [290, 86, 9], [306, 82, 9]].map(([x, y, r]) => circ(x, y, r)).join("") + line([[130, 71], [220, 74]], 1.6, PAPER);
  const chainsaw = (x, y, a = 0) => rot(a, x, y, rect(x - 34, y - 3, 28, 7, PAPER, 2) + rect(x - 8, y - 7, 19, 14, RED, 2.2) + line([[x - 2, y - 8], [x + 6, y - 13], [x + 12, y - 6]], 2.6));
  const kerf = (x) => line([[x, 60], [x, 75]], 4.5, PAPER) + line([[x, 60], [x, 75]], 1.2);

  // 碎木機：進料口朝左
  const chipper = (x = 178) => poly([[x, 60], [x + 46, 74], [x + 46, 112], [x, 124]], PAPER, 4) + rect(x + 46, 66, 72, 54) + poly([[x + 96, 66], [x + 104, 26], [x + 138, 20], [x + 140, 32], [x + 118, 40], [x + 116, 66]]) + circ(x + 70, 124, 15) + ring(x + 70, 124, 8) + rect(x + 46, 120, 84, 5) + line([[x + 128, 122], [x + 136, G]], 4) +
    circ(x + 44, 93, 17, INK, 2) + [0, 45, 90, 135].map((a) => rot(a, x + 44, 93, line([[x + 30, 93], [x + 58, 93]], 2.4, PAPER))).join("") + [0, 1, 2].map((i) => line([[x + 72, 78 + i * 9], [x + 108, 78 + i * 9]], 1.8, PAPER)).join("");
  const log = (x, y, a = 0) => rot(a, x, y, line([[x - 46, y], [x + 20, y]], 11) + line([[x - 22, y], [x - 36, y - 18]], 5) + line([[x - 6, y], [x - 14, y + 16]], 4.5) + line([[x - 40, y - 1], [x + 10, y - 1]], 1.4, PAPER));
  const chips = (x, y) => [0, 1, 2, 3, 4, 5, 6].map((i) => rot(i * 40, x + i * 6, y + ((i * 13) % 22), rect(x + i * 6, y + ((i * 13) % 22), 7, 3))).join("");
  const rebar = (x0, y0, x1, y1) => line([[x0, y0], [x1, y1]], 4.5, INK) + line([[x0, y0], [x1, y1]], 1.8, RED);

  // 三樓窗台
  const dorm = () => skyHatch(8, 70) + rect(8, 12, 92, G - 12) + K.towerTop() + ground() + [0, 1, 2, 3].map((f) => [0, 1, 2].map((i) => rect(18 + i * 27, 18 + f * 32, 15, 17, PAPER)).join("")).join("") + rect(100, 92, 38, 6);
  const target = (x, gy = G) => line([[x, gy], [x, gy - 40]], 4) + circ(x, gy - 62, 25, PAPER, 3) + ring(x, gy - 62, 16, 3, INK) + circ(x, gy - 62, 7, RED, 2);
  const umbrella = (x, y, k = 1, flip = false) => at(x, y, k, line([[0, -2], [0, -42]], 3) + (flip
    ? path("M0 -38 Q-22 -42 -36 -66 Q-30 -56 -20 -60 Q-14 -50 0 -56 Q14 -50 20 -60 Q30 -56 36 -66 Q22 -42 0 -38 Z", RED, 2.5)
    : path("M-38 -38 Q-34 -66 0 -68 Q34 -66 38 -38 Q28 -46 19 -38 Q10 -46 0 -38 Q-10 -46 -19 -38 Q-28 -46 -38 -38 Z", RED, 2.5) + line([[0, -66], [-19, -40]], 1.4) + line([[0, -66], [19, -40]], 1.4)));
  // 機車騎士：車頭朝右
  function moto(x, gy, k = 1, arms = "wide", lean = 0) {
    const A = { loose: [[[-2, -52], [-10, -42], [0, -32]], [[-2, -50], [8, -42], [4, -30]]], grip: [[[-2, -52], [18, -40]], [[-2, -50], [16, -38]]], off: [[[-2, -51], [-22, -45], [-9, -32]]], left: [[[-2, -52], [-26, -60]], [[-2, -50], [17, -38]]], wide: [[[-2, -52], [-28, -62]], [[-2, -52], [24, -62]]] }[arms];
    return at(x, gy, k, rot(lean, 0, 0, circ(-25, -13, 13) + circ(27, -13, 13) + ring(-25, -13, 7) + ring(27, -13, 7) + path("M-32 -30 L-4 -28 L10 -34 L18 -26 L6 -12 L-14 -12 Z", RED, 2.5) + line([[27, -13], [15, -40], [22, -43]], 4) + line([[-25, -13], [-6, -16]], 4) +
      line([[-8, -32], [-2, -52]], 10) + line([[-8, -32], [8, -24], [0, -10]], 6.5) + (arms === "off" ? A.map((l) => line(l, 9.5, PAPER)).join("") : "") + A.map((l) => line(l, 6)).join("") + circ(1, -62, 8.5) + line([[2, -63], [9, -62]], 3, PAPER)));
  }
  const guard = (y = 112) => rect(8, y, W - 16, 7, PAPER, 2) + [30, 90, 150, 210, 270, 330].map((x) => rect(x, y + 7, 5, 16)).join("");
  const road = () => rect(8, G, W - 16, 12) + [20, 70, 120, 170, 220, 270, 320].map((x) => line([[x, 146], [x + 24, 146]], 2, PAPER)).join("");
  const hills = () => poly([[8, 112], [60, 66], [104, 96], [168, 46], [230, 100], [284, 64], [352, 108], [352, 114], [8, 114]]) + [[60, 70, 48, 92], [168, 52, 150, 84], [168, 52, 180, 78], [284, 68, 272, 92]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6, PAPER)).join("");
  // 離心機
  const spin = (x, gy = G, lid = 0) => rect(x - 40, gy - 48, 80, 48) + rect(x - 30, gy - 38, 26, 12, RED, 1.5) + [8, 18, 28].map((d) => circ(x + d, gy - 32, 3, PAPER)).join("") + [0, 1, 2].map((i) => line([[x - 30, gy - 18 + i * 6], [x + 30, gy - 18 + i * 6]], 1.4, PAPER)).join("") + rot(lid, x + 38, gy - 50, path(`M${x - 40} ${gy - 50} Q${x - 36} ${gy - 66} ${x} ${gy - 66} Q${x + 36} ${gy - 66} ${x + 40} ${gy - 50} Z`, INK, 2, PAPER));
  const shelf = (x, y) => rect(x, y, 70, 4) + [8, 24, 40, 54].map((d, i) => (i % 2 ? poly([[x + d - 6, y], [x + d, y - 16], [x + d + 6, y]]) : rect(x + d - 4, y - 14, 8, 14))).join("");
  const lab = () => (K.tall ? [-176, -60].map((y) => rect(0, y, 360, 5)).join("") + [[24, -2], [266, -2], [24, -74], [145, -74], [266, -74]].map(([x, y]) => shelf(x, y)).join("") + line([[190, K.SKY], [190, -34]], 1.8) + poly([[160, -18], [176, -36], [204, -36], [220, -18]]) + [[166, -10, 154, 2], [190, -10, 190, 4], [214, -10, 226, 2]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6)).join("") : skyHatch(8, 44)) + floorBoards() + shelf(24, 56) + shelf(266, 56);
  const balloon = (x, y, k = 1) => move("bob", at(x, y, k, path("M-34 -44 Q-38 -92 0 -94 Q38 -92 34 -44 Q26 -18 9 -8 L-9 -8 Q-26 -18 -34 -44 Z", RED, 3) + path("M0 -94 Q-22 -60 -4 -8 M0 -94 Q22 -60 4 -8", "none", 2.4) + line([[-35, -52], [35, -52]], 2.4) + line([[-8, -8], [-8, 4]], 2) + line([[8, -8], [8, 4]], 2) + rect(-10, 4, 20, 13)), x, y);
  const cloud = (x, y) => move("drift", path(`M${x} ${y} q4 -12 16 -8 q8 -10 18 0 q12 -2 12 8 Z`, PAPER, 2), x, y);
  const night = (x = 300) => skyHatch(8, 100) + moon(x, 38);

  // 鋼架橋：火車從裡面過得去，上緣比站在車頂的人矮
  const truss = (x1, k = 1, top = 32) => { const w = 9 * k, p = []; for (let x = x1; x > -40; x -= 46 * k) p.push(x); return p.map((x, i) => (i < p.length - 1 ? line([[x, G - 4], [x - 46 * k, top + 6]], 7 * k, PAPER) + line([[x, G - 4], [x - 46 * k, top + 6]], 3.6 * k) : "") + rect(x - w / 2, top, w, G - top, INK, 2, PAPER)).join("") + rect(-40, top - 7 * k, x1 + 40 + 8 * k, 14 * k, INK, 2, PAPER); };
  // 高架橋（朝左行駛，橋在左邊）
  const overpass = (x, low = 40, k = 1) => rect(x, 8, 34 * k, low - 8) + rect(x + 6 * k, low, 22 * k, G - low) + line([[x + 4, low - 8], [x + 30 * k, low - 8]], 1.8, PAPER);

  const S = {
    "s01_gun_hammer:step1": () => night() + ground() + at(190, G - 5, 1.9, car(0, 0)) + flat() + person(130, "stand") + at(164, G - 8, 1, gun(0, -2, 0.9)),
    "s01_gun_hammer:step2": () => night(60) + ground() + at(190, G - 5, 1.9, car(0, 0)) + flat() + person(176, "work") + gun(214, 104, 0.95, 4),
    "s01_gun_hammer:end": () => night(60) + ground() + at(190, G - 5, 1.9, car(0, 0)) + flat() + burst(178, 96, 26, 13, 10, PAPER) + person(160, "panic") + gun(212, 102, 0.9, 4),

    "s02_mower_hedge:step1": () => skyHatch() + sun(170, 36, 14) + ground() + house(22) + person(124, "stand") + mower(166, G - 7, 0.9) + hedge(238, 112, 82),
    "s02_mower_hedge:step2": () => skyHatch() + sun(60, 38, 16) + ground() + hedge(228, 124, 84) + person(112, "push") + person(196, "push", { flip: true }) + mower(154, 100, 0.9, -6),
    "s02_mower_hedge:end": () => skyHatch() + sun(60, 38, 16) + ground() + hedge(196, 70, 84) + hedge(266, 84, 104) + person(146, "panic") + burst(158, 92, 30, 15, 11, PAPER) + mower(162, 84, 0.95, -118) + person(60, "panic"),

    "s03_train_head_out:step1": () => (K.tall ? rect(0, K.SKY, 360, 372) + [-20, -60].map((y) => line([[0, y], [360, y]], 3, PAPER)).join("") + [[30, 44, 26], [84, 30, 22], [150, 52, 28], [232, 36, 20], [290, 46, 26]].map(([x, w, h], i) => rect(x, -22 - h, w, h, i === 2 ? RED : PAPER, 2)).join("") + [40, 100, 160, 220, 280, 330].map((x) => line([[x, -18], [x, -9]], 2.5, PAPER) + ring(x, -3, 6, 2.5)).join("") + [-100, -112].map((y) => line([[0, y], [360, y]], 1.4, PAPER)).join("") + [60, 180, 300].map((x) => rect(x - 26, -92, 52, 9, PAPER)).join("") : "") + rect(8, 8, 344, 144) + [24, 136, 248].map((x) => rect(x, 24, 88, 62, PAPER) + poly([[x, 86], [x, 58], [x + 22, 40], [x + 46, 66], [x + 66, 46], [x + 88, 70], [x + 88, 86]])).join("") + line([[146, 34], [172, 78]], 2.5, PAPER) + line([[156, 30], [186, 80]], 1.5, PAPER) + [[64, "phone"], [178, "stand"], [292, "phone"]].map(([x, p]) => at(0, 0, 1, person(x, p, { ground: 146 }).split(INK).join("#z").split(PAPER).join(INK).split("#z").join(PAPER))).join(""),
    "s03_train_head_out:step2": () => skyHatch(8, 70) + canyon() + rails() + train(130),
    "s03_train_head_out:end": () => skyHatch(8, 70) + canyon() + rails() + train(150) + leaner(208, 78, true) + signal(170) + burst(184, 68, 26, 13, 10, PAPER) + droppedPhone(112, 110, 40),

    "s04_elevator_crawl:step1": () => shaft(112) + carpet() + mini(150, 112, 0.82, "stand") + mini(196, 112, 0.82, "stand") + mini(276, 79, 0.72, "urge") + mini(316, 79, 0.72, "stand"),
    "s04_elevator_crawl:step2": () => shaft(112) + carpet() + mini(205, 112, 0.82, "stand") + mini(290, 79, 0.72, "urge") + mini(324, 79, 0.72, "stand"),
    "s04_elevator_crawl:end": () => shaft(78) + carpet() + burst(240, 70, 30, 15, 11, PAPER) + mini(286, 79, 0.72, "panic") + mini(322, 79, 0.72, "panic") + [100, 114, 128].map((y) => line([[150, y + 8], [175, y - 4], [200, y + 8]], 3, RED)).join(""),

    "s05_jet_intake_hat:step1": () => skyHatch(8, 60) + wingTop() + ground() + jet(226, 88, 0.92) + cap(168, G - 5) + rect(106, G - 3, 8, 14, RED, 1.5) + person(70, "stand") + person(34, "urge"),
    "s05_jet_intake_hat:step2": () => skyHatch(8, 60) + wingTop() + ground() + jet(226, 88, 0.92) + cap(180, G - 5) + rect(80, G - 3, 8, 14, RED, 1.5) + person(138, "stand"),
    "s05_jet_intake_hat:end": () => skyHatch(8, 60) + wingTop() + ground() + jet(226, 88, 0.92) + suck() + rot(84, 182, 84, person(182, "fly", { ground: 112 })) + cap(148, 56) + person(40, "panic"),

    "s06_saw_own_branch:step1": () => skyHatch() + sun(322, 34, 13) + ground() + oak() + bough() + person(176, "stand") + chainsaw(204, 112) + person(316, "urge", { flip: true }),
    "s06_saw_own_branch:step2": () => skyHatch() + sun(322, 34, 13) + ground() + oak() + bough() + kerf(122) + chainsaw(154, 64) + person(316, "urge", { flip: true }),
    "s06_saw_own_branch:end": () => skyHatch() + sun(322, 34, 13) + ground() + oak(true) + at(34, 40, 1, rot(16, 190, 72, bough().replace(/M88 62/, "M112 63").replace("L88 82 Z", "L112 81 Z"))) + person(206, "fly", { ground: 96 }) + chainsaw(162, 52, -40),

    "s09_train_surfing:step1": () => night(50) + K.stars([[96, -8], [132, 22], [176, -14], [214, 14], [150, -52], [226, -60], [94, -92], [190, -112], [262, -132], [120, -160]]) + rails() + train(110) + rect(206, 56, 12, 80, PAPER) + [66, 78, 90, 102, 114].map((y) => line([[207, y], [217, y]], 2.4)).join("") + line([[207, 56], [207, 134]], 2) + line([[217, 56], [217, 134]], 2) + mini(44, 138, 0.95, "phone") + mini(82, 138, 0.95, "stand"),
    "s09_train_surfing:step2": () => night(300) + K.stars([[96, -8], [132, 22], [176, -14], [214, 14], [150, -52], [226, -60], [94, -92], [190, -112], [262, -132], [120, -160]]) + rails() + train(116) + truss(62, 0.72, 38) + mini(190, 58, 0.72, "stand") + mini(268, 58, 0.72, "phone", { flip: true }) + swoosh([[206, 24, 26], [214, 34, 18], [136, 40, 20]]),
    "s09_train_surfing:end": () => night(300) + K.stars([[96, -8], [132, 22], [176, -14], [214, 14], [150, -52], [226, -60], [94, -92], [190, -112], [262, -132], [120, -160]]) + rails() + train(60) + truss(136, 1, 32) + burst(154, 32, 24, 13, 10, PAPER) + rot(80, 184, 34, mini(184, 56, 0.72, "fly")) + mini(282, 58, 0.72, "panic") + droppedPhone(222, 20, 30),

    "s10_woodchipper_bar:step1": () => skyHatch() + pines([300, 322, 342], G, 40) + ground() + chipper() + log(190, 90, 8) + person(104, "stand") + person(44, "urge"),
    "s10_woodchipper_bar:step2": () => skyHatch() + pines([320, 342], G, 40) + ground() + chipper() + log(200, 92, 8) + person(112, "stand") + person(44, "urge"),
    "s10_woodchipper_bar:end": () => skyHatch() + pines([342], G, 40) + ground() + chipper() + line([[158, 90], [196, 90]], 9) + line([[158, 100], [196, 98]], 9) + burst(208, 92, 26, 13, 11, PAPER) + rebar(206, 64, 236, 44) + chips(322, 34) + person(56, "panic"),

    "s12_barrel_peek:step1": () => skyHatch() + ground() + target(318) + target(258) + bench(90, 70) + person(130, "reach") + gun(170, 92, 0.8, 180).replace("scale(0.8)", "scale(-0.8 0.8) rotate(180)") + person(50, "stand"),
    "s12_barrel_peek:step2": () => skyHatch() + ground() + target(318) + bench(190, 70) + person(150, "stand") + gun(226, 98, 0.8, 0) + person(60, "urge"),
    "s12_barrel_peek:end": () => skyHatch() + ground() + target(318) + bench(206, 70) + burst(160, 74, 28, 14, 11, PAPER) + person(146, "panic") + gun(198, 80, 1, 0) + person(50, "panic"),

    "s13_umbrella_jump:step1": () => dorm() + circ(79.5, 90, 5) + rect(73, 94, 13, 5) + line([[84, 95], [124, 78]], 6) + line([[92, 91.6], [121, 79.3]], 3, RED) + [220, 250, 280, 312].map((x, i) => person(x, i % 2 ? "phone" : "urge", { flip: true })).join(""),
    "s13_umbrella_jump:step2": () => dorm() + mini(128, 93, 0.6, "stand") + umbrella(136, 74, 0.72) + swoosh([[172, 60, 22], [178, 72, 16], [168, 84, 24]]) + [236, 268, 304].map((x, i) => person(x, i % 2 ? "urge" : "phone", { flip: true })).join(""),
    "s13_umbrella_jump:end": () => dorm() + rotPerson(186, 92, 24, "panic") + umbrella(204, 76, 0.85, true) + [[150, 40], [166, 30], [182, 38]].map(([x, y]) => line([[x, y - 14], [x, y + 8]], 2)).join("") + [262, 296, 328].map((x) => person(x, "panic")).join(""),

    "s14_nohands_moto:step1": () => skyHatch(8, 60) + hills() + guard() + road() + moto(86, G, 0.95, "grip") + moto(232, G, 1.05, "grip"),
    "s14_nohands_moto:step2": () => skyHatch(8, 60) + hills() + guard() + road() + moto(76, G, 0.95, "grip") + moto(234, G, 1.1, "off") + swoosh([[134, 80, 34], [146, 92, 22], [138, 104, 30]]),
    "s14_nohands_moto:end": () => skyHatch(8, 60) + hills() + guard() + road() + moto(64, G, 0.95, "grip") + burst(250, 108, 34, 17, 12, PAPER) + at(214, 128, 0.95, rot(-34, 0, 0, circ(-25, -13, 13) + circ(27, -13, 13) + ring(-25, -13, 7) + ring(27, -13, 7) + path("M-32 -30 L-4 -28 L10 -34 L18 -26 L6 -12 L-14 -12 Z", RED, 2.5) + line([[27, -13], [15, -40], [22, -43]], 4))) + rot(64, 296, 56, person(296, "fly", { ground: 84 })),

    "s17_centrifuge_lid:step1": () => lab() + spin(190) + swoosh([[142, 88, -14], [140, 100, -20], [240, 88, 14], [242, 100, 20]]) + person(94, "stand") + person(294, "urge", { flip: true }),
    "s17_centrifuge_lid:step2": () => lab() + spin(190, G, 4) + person(122, "stand") + person(290, "urge", { flip: true }),
    "s17_centrifuge_lid:end": () => lab() + spin(200, G, 62) + burst(188, 74, 34, 16, 12, PAPER) + [[150, 60, 20], [140, 84, -30], [172, 36, 60], [210, 30, 10], [128, 70, 70]].map(([x, y, a]) => rot(a, x, y, rect(x, y, 13, 5, RED, 1.5))).join("") + person(92, "panic") + person(312, "panic"),

    "s20_balloon_wrist:step1": () => skyHatch() + cloud(40, 44) + grass() + balloon(228, 108, 0.95) + line([[228, 124], [214, 134], [190, G - 1]], 2.6) + person(96, "stand") + person(320, "urge", { flip: true }) + line([[168, G], [176, G - 10]], 4),
    "s20_balloon_wrist:step2": () => skyHatch() + cloud(40, 40) + grass() + balloon(236, 102, 0.95) + person(130, "push") + line([[152, 103], [226, 112], [236, 118]], 2.6) + person(320, "urge", { flip: true }),
    "s20_balloon_wrist:end": () => skyHatch(8, 110) + cloud(46, 60) + cloud(270, 82) + cloud(90, 110) + balloon(190, 92, 0.86) + line([[190, 106], [192, 118]], 2.6) + mini(188, 152, 0.62, "fly") + line([[190, 122], [192, 108]], 4) + pines([24, 40, 58, 290, 310, 330], 152, 16),
  };

  const C = {
    s01_gun_hammer: () => rays(80, 92, 52, 96, 26) + disc(80, 92, 48) + cardGround(162) + tire(80, 176, 25) + gun(84, 84, 1.7, -90),
    s02_mower_hedge: () => cardHatch(16, 110) + at(80, 42, 0.9, sun(0, 0)) + hedge(12, 136, 118, 191) + mower(74, 104, 1.15, -14),
    s03_train_head_out: () => cardHatch(16, 120) + rect(70, 9, 81, 182) + rect(88, 40, 50, 56, PAPER) + rect(88, 118, 50, 56, PAPER) + line([[30, 191], [30, 30]], 7) + rect(18, 24, 24, 46) + circ(30, 36, 7, RED, 1.5) + circ(30, 57, 6, PAPER) + at(86, 84, 1.35, leaner(0, 0)),
    s04_elevator_crawl: () => rect(9, 9, 142, 182) + rect(34, 24, 92, 150, PAPER) + rect(76, 24, 8, 150) + poly([[66, 24], [94, 24], [94, 174], [66, 174]], INK) + [50, 110].map((x) => line([[x, 34], [x, 164]], 1.6)).join("") + at(80, 112, 1, person(0, "panic", { ground: 0 }).split(INK).join("#z").split(PAPER).join(INK).split("#z").join(PAPER)) + poly([[80, 120], [92, 138], [68, 138]], RED, 2, PAPER) + poly([[80, 142], [92, 160], [68, 160]], RED, 2, PAPER),
    s05_jet_intake_hat: () => {
      let s = cardHatch(16, 186) + circ(80, 92, 62) + circ(80, 92, 52, PAPER);
      for (let i = 0; i < 16; i++) s += rot(i * 22.5, 80, 92, path("M80 92 L74 42 Q84 40 88 44 Z"));
      return s + circ(80, 92, 13, RED, 3) + path("M80 92 m-6 0 q6 -9 8 0 q-2 6 -7 3", "none", 2) + cardGround(170) + cap(116, 166, 1.3);
    },
    s06_saw_own_branch: () => cardHatch(16, 130) + at(116, 42, 0.8, sun(0, 0)) + poly([[9, 30], [40, 20], [46, 80], [42, 110], [52, 191], [9, 191]]) + poly([[42, 96], [140, 104], [140, 112], [42, 114]]) + line([[58, 94], [58, 108]], 5, PAPER) + [[136, 92, 12], [144, 106, 10], [134, 118, 9]].map(([x, y, r]) => circ(x, y, r)).join("") + at(102, 108, 1.1, person(0, "sit", { ground: 0, flip: true })) + chainsaw(84, 88) + cardGround(176),
    s09_train_surfing: () => cardHatch(16, 110) + at(120, 44, 0.8, moon(0, 0)) + rect(9, 120, 142, 50) + [20, 54, 88, 122].map((x) => rect(x, 130, 22, 16, PAPER)).join("") + line([[9, 154], [151, 154]], 1.6, PAPER) + [28, 60, 100, 132].map((x) => circ(x, 172, 9) + ring(x, 172, 5)).join("") + rect(9, 182, 142, 9) + rect(9, 40, 30, 80) + rect(9, 34, 44, 16) + at(96, 120, 1, person(0, "panic", { ground: 0 })) + swoosh([[112, 84, 26], [116, 94, 20]]),
    s10_woodchipper_bar: () => cardHatch(16, 120) + poly([[22, 60], [138, 60], [112, 112], [48, 112]], PAPER, 4) + circ(80, 120, 30, INK, 3) + [0, 30, 60, 90, 120, 150].map((a) => rot(a, 80, 120, line([[56, 120], [104, 120]], 2.6, PAPER))).join("") + circ(80, 120, 7, RED, 2) + rect(34, 132, 92, 40) + [144, 154].map((y) => line([[44, y], [116, y]], 1.8, PAPER)).join("") + cardGround(172) + rot(68, 76, 70, log(76, 70)) + rebar(116, 26, 92, 100),
    s12_barrel_peek: () => rays(80, 92, 56, 96, 28) + circ(80, 92, 54) + circ(80, 92, 44, PAPER) + circ(80, 92, 36) + ring(80, 92, 28, 1.6) + path("M50 92 Q80 64 110 92 Q80 120 50 92 Z", PAPER, 2) + circ(80, 92, 12, RED, 2.5) + circ(80, 92, 5) + cardGround(168),
    s13_umbrella_jump: () => cardHatch(16, 150) + at(34, 40, 0.65, sun(0, 0)) + cardGround(168) + umbrella(92, 98, 1.25) + at(84, 150, 1, person(0, "panic", { ground: 0 })) + rect(9, 80, 30, 88) + [90, 112, 134].map((y) => rect(15, y, 14, 14, PAPER)).join(""),
    s14_nohands_moto: () => cardHatch(16, 110) + at(80, 50, 1.1, sun(0, 0)) + poly([[9, 130], [44, 104], [80, 128], [118, 100], [151, 126], [151, 160], [9, 160]]) + rect(9, 140, 142, 30, PAPER) + moto(80, 168, 1.25, "wide") + rect(9, 168, 142, 23) + line([[18, 180], [60, 180]], 2.4, PAPER) + line([[90, 180], [132, 180]], 2.4, PAPER),
    s17_centrifuge_lid: () => {
      let s = rays(80, 92, 60, 98, 30) + circ(80, 92, 57) + circ(80, 92, 47, PAPER);
      for (let i = 0; i < 8; i++) s += rot(i * 45 + 10, 80, 92, rect(74, 52, 12, 26, i === 1 ? RED : INK, 2));
      return s + circ(80, 92, 11) + ring(80, 92, 6) + cardGround(168) + rot(-38, 80, 160, line([[60, 160], [112, 160]], 5) + line([[36, 160], [62, 160]], 10, INK) + line([[38, 160], [60, 160]], 3, PAPER));
    },
    s20_balloon_wrist: () => cardHatch(16, 150) + cloud(14, 60) + cloud(106, 92) + balloon(80, 118, 1.1) + line([[80, 136], [86, 148], [82, 156]], 2.6) + at(80, 186, 0.62, person(0, "panic", { ground: 0 })) + pines([22, 38, 122, 140], 191, 18),
  };

  K.swords = { chipper, log, rebar, chips, gun, flat, target, truss, swoosh, oak, bough, kerf, chainsaw, hedge, mower, shaft, carpet, balloon, cloud, lab, spin, hills, guard, road, moto, ring, dorm, umbrella, jet, cap, suck, wingTop }; // 給 woodcut-fate*.js（落選結局）用
  global.WoodcutArt.register(S, C);
})(window);
