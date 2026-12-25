/**
 * 落選結局第三批：主線第 21～30 題
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, car, burst, zz, droppedPhone } = K;
  const { rot, poly, rect, circ, path, mini, pines, moon, rails, train, water, invert } = K;
  const { add, halo, X, down, legs, dash, drop, stink, flame: fire, night, rays, sitDead } = K.fate;
  const { P, flying, crater, boom, boots, cap, cop, slip, plank, ringing, bullet, dust } = K.fate;
  const M = K.major, SW = K.swords, H = K.history, C = K.cups, T = K.pentacles, WA = K.wands, { smoke } = WA;

  // ---- 這一批共用的 ----
  const mirror = (x, s) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${s}</g>`;
  const shift = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;
  const clock = (x, y, h = -60, m = 0, r = 13) => circ(x, y, r, PAPER, 3) + rot(m, x, y, line([[x, y], [x, y - r * 0.7]], 2)) + rot(h, x, y, line([[x, y], [x, y - r * 0.45]], 2.6, RED));
  const phoneIn = (x, y, a = 0, k = 1) => rot(a, x, y, at(x, y, k, rect(-6, -10, 12, 20, PAPER, 2.4) + line([[-3, 6], [3, 6]], 1.2)));
  const arrow = (x0, y0, x1, y1, c = RED, w = 3) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 8; return line([[x0, y0], [x1, y1]], w, c) + line([[x1 - h * Math.cos(a - 0.6), y1 - h * Math.sin(a - 0.6)], [x1, y1], [x1 - h * Math.cos(a + 0.6), y1 - h * Math.sin(a + 0.6)]], w, c); };
  const gust = (pts, w = 2.4) => pts.map(([x, y, l]) => line([[x, y], [x + l, y]], w)).join("");
  const bubble = (x, y, inner, f = 1, w = 44, h = 34) => rect(x - w / 2, y - h / 2, w, h, PAPER, 2.8) + poly([[x - f * 6, y + h / 2 - 1.4], [x + f * 6, y + h / 2 - 1.4], [x - f * 12, y + h / 2 + 11]], PAPER) + line([[x - f * 6, y + h / 2], [x - f * 12, y + h / 2 + 11], [x + f * 6, y + h / 2]], 2.6) + inner;
  const old = (x, pose = "stand", flip = false) => P(x, pose, flip) + line([[x + (flip ? 13 : -13), G], [x + (flip ? 13 : -13), G - 30], [x + (flip ? 6 : -6), G - 33]], 2.8);
  Object.assign(K.fate, { mirror, shift, clock, phoneIn, arrow, gust, bubble, old });

  // ---- 車窗外 ----
  const pass = () => skyHatch(8, 70) + sun(300, -60, 16) + rails();
  const cliff = (x, w = 90) => path(`M${x - w} 180 L${x - w} -260 L${x - 20} -260 L${x - 34} -120 L${x - 8} -40 L${x - 14} 20 L${x} 60 L${x - 6} 96 L${x + 4} 180 Z`, INK) + [[14, 40, 46, 46], [20, 84, 52, 78], [30, 0, 60, 4], [40, -90, 66, -96]].map(([a, b, c, d]) => line([[x - a, b], [x - c, d]], 1.6, PAPER)).join("");
  // 從車窗探出來的半個人；f = 1 朝左（車頭方向）
  const lean = (x, f = 1, arm = true, y = 78) => halo(line([[x, y + 4], [x - 14 * f, y - 8]], 8) + (arm ? line([[x - 10 * f, y - 6], [x - 32 * f, y - 4], [x - 40 * f, y - 14]], 6) : "") + circ(x - 20 * f, y - 17, 8));
  const stick = (x0, y0, x1, y1) => line([[x0, y0], [x1, y1]], 3.2);
  const cabin = () => rect(0, -260, W, 440, PAPER) + [28, 132, 236].map((x) => rect(x, 24, 88, 58, PAPER, 5) + poly([[x + 2, 80], [x + 2, 60], [x + 22, 42], [x + 44, 66], [x + 64, 46], [x + 86, 68], [x + 86, 80]])).join("") + line([[0, 12], [W, 12]], 4) + line([[0, 96], [W, 96]], 3) + floorBoards();
  add("s03_train_head_out", [170, 1.2], {
    0: () => pass() + train(150) + cliff(130, 160) + path("M58 180 L58 74 Q60 36 96 34 Q124 36 136 70 L136 180 Z", INK, 4, PAPER) + train(150) + lean(212, -1) + phoneIn(254, 56, 20) + rays(254, 50) + gust([[150, 40, 30], [160, 50, 24]]),
    1: () => pass() + train(150) + cliff(118) + halo(rot(-14, 126, 60, person(126, "panic", { ground: 92 }))) + X(119, 38) + [[140, 30], [146, 44]].map(([x, y]) => line([[x, y], [x + 12, y - 6]], 2.6)).join("") + phoneIn(156, 104, 60),
    2: () => pass() + train(130) + cliff(84) + halo(line([[222, 80], [160, 66]], 8) + line([[164, 66], [142, 48]], 6) + line([[164, 68], [138, 74]], 6) + circ(150, 60, 8)) + halo(circ(240, 70, 8) + line([[236, 80], [214, 78]], 6) + line([[240, 84], [216, 82]], 6)) + arrow(176, 44, 212, 44) + drop(138, 34) + drop(150, 38),
    3: () => pass() + cliff(110, 160) + path("M34 180 L34 74 Q38 40 72 38 Q100 40 110 74 L110 180 Z", INK, 4, PAPER) + train(170) + lean(232, 1, true) + stick(192, 64, 128, 52) + line([[128, 52], [122, 64], [130, 72]], 3.2) + burst(118, 54, 15, 7, 9, RED) + phoneIn(134, 92, 50) + clock(170, 32, 0, 180, 12),
    4: () => pass() + train(166) + rect(96, 40, 9, 100) + [[84, 28, 20], [112, 22, 22], [98, 8, 20], [124, 40, 13]].map(([x, y, r]) => circ(x, y, r)).join("") + line([[104, 56], [142, 44], [154, 50]], 5) + phoneIn(150, 60, 14) + rays(150, 52) + lean(234, 1, true) + stick(194, 64, 176, 40),
    5: () => pass() + train(160) + line([[96, G], [96, 26]], 7) + rect(84, 24, 24, 6) + path("M108 56 Q96 48 92 58 Q92 66 100 64", "none", 3.4) + stick(108, 56, 144, 64) + halo(line([[224, 78], [172, 66]], 8) + line([[174, 66], [144, 64]], 6) + circ(166, 56, 8)) + halo(circ(244, 70, 8) + line([[240, 80], [218, 78]], 6)) + arrow(140, 36, 112, 36) + arrow(186, 36, 214, 36),
    6: () => pass() + train(140) + rect(196, 62, 38, 62, PAPER, 3) + line([[196, 92], [234, 92]], 3) + halo(line([[214, 88], [184, 70]], 9) + line([[214, 90], [176, 86]], 6) + line([[190, 72], [204, 52]], 6) + circ(174, 62, 8)) + phoneIn(208, 44, 14) + line([[148, G], [148, 24]], 8, PAPER) + line([[148, G], [148, 24]], 5) + burst(158, 62, 16, 8, 9, RED) + gust([[100, 40, 28], [92, 54, 34]]),
    7: () => cabin() + rect(60, G - 26, 74, 8) + rect(60, G - 56, 7, 56) + P(98, "sit", false, G - 16) + cop(188, "urge", true) + rect(236, 28, 26, 18, PAPER, 3) + circ(249, 37, 5) + ringing(234, 37, -1),
    8: () => pass() + train(120) + rect(196, 62, 34, 72, PAPER, 3) + halo(person(218, "reach", { flip: true, ground: 134 })) + path("M174 84 L148 80 L142 92 L170 96 Z", RED, 2.6) + flying(108, 78, -58) + dash("M150 70 Q134 58 122 62") + gust([[72, 48, 26], [64, 62, 30]]),
  }, { 7: [158, 1.15], 0: [186, 1.15], 4: [168, 1.15] });

  // ---- 跨年煙火 ----
  const party = () => night(90) + ground();
  const shop = (x, y = G - 28) => rect(x - 8, y, 16, 20, PAPER, 2.5) + path(`M${x - 4} ${y} q4 -8 8 0`, "none", 2);
  const pack = (x, y, k = 1, c = RED) => at(x, y, k, path("M-14 0 L-14 -26 Q-14 -36 0 -36 Q14 -36 14 -26 L14 0 Z", c, 2.8) + rect(-9, -14, 18, 10, PAPER, 2) + line([[-14, -20], [14, -20]], 2));
  const spark = (x, y, r = 16, n = 10) => WA.spark(x, y, r, n);
  add("w11_pocket_firework", [180, 1.2], {
    0: () => party() + boots(172) + spark(182, 84, 34, 14) + rot(-50, 134, 82, shop(134, 72)) + rot(46, 236, 74, shop(236, 64)) + person(292, "panic"),
    1: () => party() + [-80, -62, -44, -26, -8, 8, 26, 44, 62, 80].map((a, i) => rot(a, 186, 100, WA.tube(186, 60 - (i % 2) * 8, 0.55))).join("") + burst(186, 98, 30, 16, 12, PAPER) + pack(186, 118, 1) + rot(40, 118, 120, boots(118)) + person(296, "panic"),
    2: () => party() + P(150, "urge") + shop(176, 88) + spark(176, 96, 24, 12) + ringing(196, 78) + P(284, "panic") + rays(150, 74),
    3: () => party() + P(158, "stand") + spark(170, G - 28, 22, 12) + clock(206, 60, 0, 60, 14) + P(278, "urge", true) + X(158, G - 56),
    4: () => party() + smoke(196, 66, 4) + at(202, G, 2.1, path("M-18 0 L-18 -30 Q-18 -38 0 -38 Q18 -38 18 -30 L18 0 Z", PAPER, 1.6)) + WA.tube(212, G - 14, 0.8, 14) + spark(224, 84, 12, 8) + circ(180, G - 8, 5, PAPER, 2.4) + line([[185, G - 8], [198, G - 8], [198, G - 4]], 2.4) + halo(line([[176, 70], [146, 82]], 9) + line([[146, 82], [128, 110], [130, G]], 7.5) + line([[146, 82], [142, 112], [146, G]], 7.5) + line([[176, 72], [188, 100]], 6)) + line([[166, 62], [236, 62]], 4),
    5: () => party() + P(168, "stand") + rot(78, 186, 92, WA.tube(186, 106, 0.75)) + line([[168, 96], [184, 104], [176, 112]], 6) + spark(206, 92, 18, 10) + P(270, "urge", true) + P(300, "urge", true) + path("M246 70 l-12 -5 M246 80 l-13 0", "none", 2.4),
    6: () => party() + spark(232, 36, 20, 12) + spark(130, 28, 14, 10) + P(166, "stand") + drop(160, 122, 1) + drop(174, 126, 1) + `<ellipse cx="166" cy="${G - 1}" rx="26" ry="5" fill="${PAPER}" stroke="${INK}" stroke-width="2.4"/>` + P(248, "urge", true) + P(276, "urge", true) + P(98, "urge") + path("M152 70 l-6 -4 M180 70 l6 -4", "none", 2.4),
    7: () => party() + P(196, "run") + pack(180, 118, 0.9) + fire(176, 86, 1.1) + fire(154, 94, 0.8, -30) + fire(136, 104, 0.6, -50) + gust([[96, 96, 26], [90, 112, 32]]) + rot(82, 92, G - 4, rect(86, G - 32, 12, 28, PAPER, 2.4) + rect(89, G - 40, 6, 9, PAPER, 2) + rect(86, G - 24, 12, 10, RED)),
    8: () => party() + spark(110, 30, 18, 12) + spark(250, 26, 22, 12) + legs(196, 112) + path(`M150 110 Q152 ${G} 170 ${G} L222 ${G} Q240 ${G} 242 110 Z`, PAPER, 3.4) + path("M150 111 q8 -7 15 0 t15 0 t15 0 t15 0 t15 0 t15 0", "none", 3) + [[172, 88], [224, 84], [160, 74], [234, 98]].map(([x, y]) => drop(x, y, 1.1)).join("") + P(108, "push") + smoke(206, 66, 2),
  });

  // ---- 裁縫 ----
  const high = () => skyHatch(8, 100) + sun(280, -60, 15) + T.rooftops() + T.deck(128) + T.rail(84, 126, 112);
  const plaza = () => skyHatch() + sun(300, -70, 15) + T.tower(180) + ground();
  const falling = (x, y, a = 150) => halo(rot(a, x, y, person(x, "fly", { ground: y + 28 }) + T.coat(x, y + 28)));
  const sheet = (x, y, a) => rot(a, x, y, rect(x - 8, y - 5, 16, 10, PAPER, 2));
  add("p20_tailor_coat", [180, 1.14], {
    0: () => high() + sheet(240, 32, -16) + dash("M132 80 Q170 30 206 50 T234 36") + falling(200, 96, 160) + [186, 200, 214].map((x) => line([[x, 44], [x, 58]], 2.6)).join("") + P(66, "panic", false, 112),
    1: () => high() + line([[124, 88], [150, 94], [168, 74]], 3) + T.coat(172, 124) + flying(222, 100, 165) + [212, 224, 236].map((x) => line([[x, 60], [x, 74]], 2.6)).join("") + P(66, "stand", false, 112),
    2: () => plaza() + line([[96, G], [96, 44]], 4) + path("M98 46 L112 48 Q108 60 114 74 L100 78 Z", RED, 2.4) + clock(132, 58, 30, 0, 13) + legs(186) + crater(186, 26) + legs(186) + T.camera(264, true) + P(292, "panic"),
    3: () => high() + T.dummy(106, 112) + dash("M126 82 Q168 70 176 128") + burst(178, 140, 16, 8, 9, RED) + T.camera(66, false, 112),
    4: () => high() + line([[122, 88], [168, 62]], 3) + line([[168, 62], [168, 70]], 3) + T.dummy(168, 134) + T.coat(168, 134) + path("M160 86 Q168 92 176 86", "none", 3) + flying(238, 98, 165) + [226, 238, 250].map((x) => line([[x, 54], [x, 66]], 2.6)).join(""),
    5: () => plaza() + rot(84, 216, G - 8, T.dummy(216, G + 20)) + rot(20, 248, 122, circ(252, G - 8, 7.5, PAPER, 2.4)) + [[196, 112], [212, 104], [230, 110]].map(([x, y]) => line([[x, y], [x, y - 12]], 2.6)).join("") + [0, 1, 2, 3, 4].map((i) => rect(70 + i * 13, G - 50 + i * 10, 14, 50 - i * 10, PAPER, 2.4)).join("") + P(110, "stand", false, G - 20) + T.coat(110, G - 20),
    6: () => high() + cop(60, "drink", true) + rect(40, 58, 9, 10, PAPER, 2.2) + path("M42 54 q-4 -5 0 -10", "none", 2) + falling(196, 92, 150) + dash("M128 80 Q160 58 184 78") + clock(238, 58, 0, 24, 13),
    7: () => high() + halo(person(62, "reach", { ground: 112 })) + cap(74, 53) + M.coil(104, 66, 0.8) + falling(206, 92, 150) + dash("M128 80 Q166 58 194 78") + line([[126, 92], [140, 98]], 3),
    8: () => plankWall() + floorBoards() + rect(120, 98, 150, 42, INK) + line([[128, 106], [262, 106]], 1.4, PAPER) + line([[196, 36], [196, 44]], 3) + path("M174 56 L196 44 L218 56", "none", 3.4) + T.coat(196, 104) + line([[212, 84], [228, 92]], 1.6) + rect(224, 86, 26, 15, PAPER, 2.4) + line([[229, 91], [244, 91]], 1.6) + line([[229, 96], [240, 96]], 1.6) + cop(278, "stand") + P(82, "stand"),
  });

  // ---- 鋸樹枝 ----
  const wood = (cut) => skyHatch() + sun(300, -60, 15) + ground() + SW.oak(cut);
  const stub = () => circ(112, 73, 9, PAPER, 3) + circ(112, 73, 5, "none", 1.6) + circ(112, 73, 1.6);
  const branch = (a, x, y) => rot(a, x, y, SW.bough().replace(/M88 62/, "M112 63").replace("L88 82 Z", "L112 81 Z"));
  const hug = (y) => halo(circ(112, y, 8) + line([[112, y + 9], [110, y + 32]], 8) + line([[112, y + 12], [92, y + 6]], 6) + line([[110, y + 32], [94, y + 42]], 7) + line([[110, y + 32], [98, y + 54]], 7));
  add("s06_saw_own_branch", [176, 1.15], {
    0: () => wood(true) + stub() + shift(8, 52, branch(6, 200, 72)) + legs(190, 124) + SW.chainsaw(252, 112, -30) + [[168, 76], [190, 70], [212, 76]].map(([x, y]) => line([[x, y], [x, y + 16]], 2.6)).join(""),
    1: () => wood(true) + stub() + rays(112, 66) + shift(0, 28, branch(14, 190, 72)) + halo(rot(120, 172, 78, person(172, "reach", { ground: 104 }))) + SW.chainsaw(140, 122, 40) + [[210, 44], [226, 50], [242, 56]].map(([x, y]) => line([[x, y], [x, y + 14]], 2.6)).join(""),
    2: () => wood() + SW.bough() + path("M134 58 L142 70 L134 76 L142 90", "none", 4.4, PAPER) + path("M134 58 L142 70 L134 76 L142 90", "none", 2.2, RED) + P(214, "sit", true, 72) + dash("M148 48 Q172 22 200 32") + burst(192, 76, 10, 5, 7, RED) + SW.chainsaw(130, G - 6, 0),
    3: () => wood(true) + stub() + shift(10, 50, branch(10, 200, 72)) + halo(person(202, "panic", { ground: 100 })) + arrow(262, 58, 262, 108, INK) + arrow(236, 50, 236, 82) + SW.chainsaw(150, 48, -50),
    4: () => skyHatch() + M.rain() + ground() + SW.oak() + SW.bough() + SW.kerf(146) + SW.chainsaw(158, 60, 62) + drop(150, 98, 1.1, INK) + drop(150, 114, 0.9, INK) + `<ellipse cx="150" cy="${G - 1}" rx="16" ry="4" fill="${INK}"/>` + P(222, "pat") + path("M206 74 Q240 38 274 74 Z", RED, 2.8),
    5: () => wood(true) + stub() + shift(6, 48, branch(20, 200, 72)) + flying(188, 66, 170) + [0, 1, 2].map((i) => dash(`M${128 + i * 9} ${44 - i * 3} l0 16`)).join("") + burst(134, 74, 12, 6, 8, RED) + SW.chainsaw(236, 40, 30),
    6: () => wood(true) + hug(46) + SW.chainsaw(176, 66, 0) + path("M206 92 A34 34 0 1 0 156 38", "none", 3, RED) + path("M168 32 L155 38 L163 49", "none", 3, RED) + halo(line([[116, 58], [146, 66]], 6)) + shift(20, 66, branch(8, 200, 72)),
    7: () => wood() + SW.bough() + hug(24) + SW.chainsaw(156, 98, -62) + burst(132, 84, 14, 7, 9, RED) + path("M164 116 Q190 70 146 44", "none", 3, RED) + path("M158 42 L145 44 L148 56", "none", 3, RED) + [[146, 78], [152, 90]].map(([x, y]) => line([[x, y], [x + 12, y - 4]], 2.2)).join(""),
    8: () => wood(true) + path("M84 60 L100 60 L98 96 L104 108 L88 108 Z", PAPER, 2) + hug(82) + [[136, 134], [156, 130], [174, 136], [146, 124]].map(([x, y], i) => rot(i * 40, x, y, path(`M${x - 8} ${y} q8 -9 16 0`, "none", 3.4))).join("") + dash("M128 40 L128 70") + arrow(140, 40, 140, 78) + shift(30, 58, branch(4, 200, 72)),
  });

  // ---- 廢棄的槽 ----
  const plant = (v = false) => skyHatch() + sun(92, -70, 15) + M.works() + M.vat(128, 246, 94, false) + (v ? M.brass(208, 89, 0.6) : "") + ground();
  const gas = (pts) => pts.map(([x, y, r]) => circ(x, y, r, PAPER, 2.8) + path(`M${x - r * 0.5} ${y} q${r * 0.25} ${-r * 0.4} ${r * 0.5} 0 t${r * 0.5} 0`, "none", 1.8)).join("");
  const skull = (x, y) => circ(x, y - 2, 9) + rect(x - 5, y + 4, 10, 7) + circ(x - 3.6, y - 2, 2.4, PAPER) + circ(x + 3.6, y - 2, 2.4, PAPER);
  add("p10_tank_valve", [180, 1.12], {
    0: () => plant() + gas([[214, 72, 13], [230, 54, 15], [212, 36, 13], [236, 26, 14]]) + P(164, "drink", false, 90) + M.brass(178, 44, 0.42) + rays(178, 26) + M.spanner(140, 86, 0, 0.5),
    1: () => plant() + path("M186 90 Q184 58 208 56 Q234 58 232 90 Z", RED, 3) + path("M196 64 Q208 74 222 62 M192 80 Q208 86 226 78", "none", 2) + halo(line([[180, 66], [160, 72]], 8) + line([[160, 72], [150, 88]], 7.5) + line([[160, 72], [168, 88]], 7.5) + line([[178, 68], [198, 74]], 6)) + halo(circ(188, 62, 8)) + X(188, 62) + stink(200, 48),
    2: () => plant() + gas([[202, 78, 13], [186, 66, 14], [218, 62, 16], [200, 48, 14]]) + clock(202, 60, 120, 0, 11) + M.ladder(110, 92, G) + halo(rot(8, 112, 90, person(112, "reach", { ground: 118 }))),
    3: () => plant() + rect(133, 120, 108, 18, INK) + path("M133 120 q9 -6 18 0 t18 0 t18 0 t18 0 t18 0 t18 0", INK, 2.4) + ringing(176, 106) + ringing(164, 106, -1) + sitDead(170, 90) + path("M164 52 L178 54 L176 64 L164 62 Z", RED, 1.8) + gas([[214, 78, 11], [228, 62, 12], [216, 46, 11]]) + M.spanner(146, 86, 0, 0.4),
    4: () => plant() + [198, 208, 218].map((x) => line([[x, 86], [x, 50]], 3)).join("") + rot(20, 208, 30, M.brass(208, 40, 0.5)) + path("M184 26 Q190 4 212 8 Q236 6 238 28 Q224 20 212 30 Q198 18 184 26 Z", RED, 2.8) + flying(146, 62, -46) + dash("M196 74 Q176 56 162 60"),
    5: () => plant(true) + M.spanner(162, 86, 0, 0.7) + rays(162, 80) + P(76, "stand") + dash("M96 120 L122 120") + slip(160, 52, -8, 1.2) + [[258, 60], [272, 50]].map(([x, y]) => path(`M${x} ${y} q9 -7 18 0 t18 0`, "none", 2.4)).join(""),
    6: () => plant() + P(168, "drink", false, 90) + M.brass(182, 44, 0.4) + gas([[218, 74, 11], [230, 58, 12]]) + old(72, "urge") + bubble(108, 44, skull(108, 43), 1, 30, 28),
    7: () => plant() + path("M190 74 Q210 60 230 76 L236 90 L186 90 Z", RED, 3) + gas([[212, 50, 13], [230, 34, 14]]) + halo(line([[128, 96], [118, 118]], 8) + line([[128, 96], [150, 88]], 7.5) + line([[128, 98], [146, 96]], 7.5) + line([[118, 114], [106, 130]], 6) + circ(114, 126, 8)) + X(114, 126) + old(74, "panic"),
    8: () => plant(true) + rect(130, 112, 60, 6) + line([[160, 116], [160, G]], 5) + [146, 174].map((x) => rect(x - 6, 100, 12, 12, RED, 2.2) + path(`M${x - 2} 96 q-4 -6 0 -11`, "none", 2)).join("") + P(108, "sit", false, G - 6) + P(212, "sit", true, G - 6) + [98, 132].map((x) => path(`M${x} 124 q4 4 0 8 t0 8`, "none", 2)).join("") + [250, 270, 290].map((x) => path(`M${x - 8} ${G} L${x - 8} ${G - 16} Q${x} ${G - 26} ${x + 8} ${G - 16} L${x + 8} ${G} Z`, PAPER, 2.4)).join(""),
  }, { 8: [176, 1.18], 6: [166, 1.12], 7: [166, 1.12], 5: [160, 1.12] });

  // ---- 自己接的彈力繩 ----
  const DY = 62;
  const bridge = () => skyHatch(8, 112) + sun(300, -80, 15) + pines([20, 48, 310, 338], G, 34) + M.trestle(DY) + ground();
  const top = (x, pose, flip) => P(x, pose, flip, DY - 6);
  const cord = (d) => M.cord(d);
  const rock = (x, y, k = 1) => at(x, y, k, path("M-13 9 L-15 -4 L-5 -13 L9 -11 L15 1 L10 10 Z", INK, 2, PAPER) + line([[-5, -7], [-1, 2]], 1.6, PAPER));
  add("bungee_stretch", [180, 1.36], {
    0: () => bridge() + crater(180, 26) + cord(`M180 ${DY + 6} Q170 96 178 ${G + 4}`) + arrow(222, DY + 16, 222, G - 4, INK) + arrow(222, G - 20, 222, DY + 14, INK) + arrow(140, DY + 14, 140, G + 8) + [160, 200].map((x) => line([[x, G - 6], [x + (x - 180) * 0.3, G - 16]], 2.8)).join(""),
    1: () => bridge() + cord(`M180 ${DY + 6} L180 116`) + halo(line([[150, G - 4], [180, 116]], 8) + line([[180, 116], [212, G - 6]], 7.5) + line([[180, 118], [206, G - 2]], 7.5) + line([[156, 132], [140, G - 2]], 6) + circ(143, G - 8, 8)) + X(143, G - 8) + top(238, "panic"),
    2: () => bridge() + cord(`M200 ${DY + 6} Q188 92 200 116`) + path("M186 116 L214 116 L218 128 L208 136 L200 128 L192 137 L184 128 Z", INK, 2, PAPER) + [[176, G - 3], [214, G - 2], [224, G - 5]].map(([x, y]) => circ(x, y, 3)).join("") + P(140, "drink") + rect(236, G - 8, 40, 8, PAPER, 2.6) + H.bowl(256, G - 8, 1, true),
    3: () => bridge() + cord(`M190 ${DY + 6} Q176 80 192 86 T194 98`) + circ(196, 104, 7, "none", 3.4) + flying(156, 104, 165) + circ(236, 104, 12, PAPER, 3) + circ(236, 104, 5) + [146, 158, 170].map((x) => line([[x, 70], [x, 80]], 2.4)).join(""),
    4: () => bridge() + cord(`M176 ${DY + 6} L176 92`) + halo(line([[176, 92], [160, 104]], 7.5) + line([[176, 92], [192, 106], [188, 118]], 7.5) + line([[176, 92], [184, 108], [178, 120]], 7.5) + line([[162, 104], [156, 120]], 6) + circ(152, 100, 8)) + rot(22, 232, G, M.ladder(226, 82, G)) + cop(268, "reach", true) + slip(126, 104, -10, 1.2) + arrow(140, G - 2, 140, 122, INK, 2.4),
    5: () => bridge() + halo(line([[194, 56], [176, 40]], 8) + line([[194, 56], [212, 54]], 7.5) + line([[178, 42], [166, 56]], 6) + circ(166, 40, 8)) + rock(148, 50, 1.05) + burst(156, 42, 14, 7, 8, RED) + cord("M150 62 Q138 82 152 94 T150 118") + arrow(118, 118, 118, 74),
    6: () => bridge() + [[-34, 0], [0, 2], [34, 0], [-18, -14], [18, -14], [0, -28]].map(([a, b]) => M.coil(180 + a, G + b, 1.25)).join("") + legs(180, 100) + cord(`M236 ${DY + 6} Q244 96 228 ${G - 4}`),
    7: () => bridge() + down(136) + cord(`M196 ${DY + 6} Q236 76 196 84 Q152 88 200 98 Q240 106 188 112 Q160 116 196 122`) + [156, 224].map((x) => arrow(x, 82, x, 102, INK, 2.4)).join(""),
    8: () => bridge() + cord(`M146 ${DY + 6} L146 96`) + rock(146, 108, 1.1) + line([[126, 124], [166, 124]], 2, INK) + arrow(146, 126, 146, 138, INK, 2) + cord(`M214 ${DY + 6} L214 ${G - 28}`) + legs(214) + crater(214, 24) + legs(214) + top(180, "stand"),
  }, { 1: [180, 1.1], 5: [168, 1.36], 8: [180, 1.1] });

  // ---- 地下室的油漆 ----
  const dim = (s) => { K.hasSun = true; return WA.dark(s); };
  const rack = (x, w) => WA.rack(x, w), can = WA.can;
  const wp = (x, pose, flip, gy) => person(x, pose, { flip, ground: gy || G });
  const lighter = (x, y) => rect(x - 4, y, 8, 13, RED, 2) + fire(x, y, 0.4);
  const glow = (x, y, r, s) => circ(x, y, r, PAPER) + s;
  add("w13_paint_room", [180, 1.18], {
    0: () => dim("") + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => rot(a, 178, 86, line([[178, 24], [178, 8]], 3.4, PAPER))).join("") + glow(178, 86, 54, [0, 1].map((j) => [0, 1].map((i) => can(188 + i * 20, 84 + j * 30, INK, 15, 18)).join("") + rect(184, 84 + j * 30, 44, 4)).join("") + person(150, "drink", { ground: 126 }) + lighter(167, 62)) + burst(167, 54, 15, 7, 9, RED),
    1: () => dim(rack(206, 122) + wp(140, "sit") + [[150, 84], [164, 72], [178, 86]].map(([x, y]) => path(`M${x} ${y} q8 -8 16 0 t16 0`, "none", 2.4)).join("")) + can(162, G, RED, 20, 24) + rect(188, G - 3, 22, 4, PAPER) + `<text x="128" y="74" font-size="15" font-weight="700" fill="${PAPER}" font-family="Georgia,serif" font-style="italic">z z</text>`,
    2: () => dim([0, 1, 2, 3, 4, 5].map((i) => rect(190 + i * 22, G - 14 - i * 15, 24, 14 + i * 15)).join("") + wp(148, "stand")) + rot(82, 108, G - 6, can(98, G - 4, RED, 20, 24)) + `<ellipse cx="132" cy="${G - 1}" rx="26" ry="5" fill="${PAPER}"/>` + [0, 1, 2, 3, 4].map((i) => [0, 9].map((d) => `<ellipse cx="${197 + i * 22 + d}" cy="${G - 16 - i * 15 - (d ? 3 : 0)}" rx="4.4" ry="2.4" fill="${RED}"/>`).join("")).join(""),
    3: () => dim("") + burst(214, 84, 70, 44, 18, RED) + burst(214, 84, 56, 38, 16, PAPER) + [0, 1, 2].map((j) => rect(176, 70 + j * 26, 78, 4) + [0, 1, 2].map((i) => can(182 + i * 24, 70 + j * 26, INK, 17, 18) + circ(187.5 + i * 24, 60 + j * 26, 2.4, PAPER) + circ(194 + i * 24, 60 + j * 26, 2.4, PAPER)).join("")).join("") + invert(person(122, "drink")) + lighter(139, 76),
    4: () => dim(rack(60, 60) + wp(156, "push")) + rect(190, -260, 200, 400, PAPER) + rect(182, 40, 14, 100, PAPER, 3) + circ(204, 92, 5, RED, 2.4) + ground() + P(262, "stand") + bubble(236, 44, circ(228, 44, 2.6) + circ(236, 44, 2.6) + circ(244, 44, 2.6), -1, 36, 20) + ringing(172, 92, -1).split(INK).join(PAPER) + rot(80, 118, G - 6, can(108, G - 4, RED, 18, 22)),
    5: () => dim("") + poly([[290, 30], [344, 30], [344, G], [290, G]], PAPER) + poly([[290, 34], [290, G], [150, G], [160, 86]], PAPER) + P(172, "pat") + line([[190, 82], [194, 62]], 4) + rect(186, 48, 16, 16, PAPER, 2.6) + rays(194, 44) + P(300, "stand") + cap(300, 81) + bubble(262, 52, line([[252, 52], [272, 52]], 4), -1, 34, 20) + can(212, G, RED, 18, 22),
    6: () => rect(0, -260, W, 402, PAPER) + ground() + [0, 1, 2].map((i) => rect(84 + i * 72, 52, 46, 88, i ? INK : PAPER, 4) + Array.from({ length: i + 1 }, (_, d) => circ(107 + i * 72 + (d - i / 2) * 11, 40, 3.6, RED)).join("") + circ(122 + i * 72, 98, 2.6, i ? PAPER : INK)).join("") + burst(107, 98, 40, 22, 14, RED) + burst(107, 98, 22, 12, 10, PAPER) + arrow(232, 24, 248, 34) + smoke(98, 50, 3) + rot(-30, 160, 128, boots(156)),
    7: () => dim(rot(-56, 268, G, rack(268, 84))) + invert(halo(line([[170, G - 6], [140, G - 7], [126, G - 18]], 7.5) + line([[170, G - 2], [140, G - 2], [122, G - 10]], 7.5))) + [[196, 108, 30], [176, 118, -40], [214, 70, 60], [150, 100, 14]].map(([x, y, a], i) => rot(a, x, y, can(x - 9, y + 10, i % 2 ? RED : PAPER, 18, 20))).join("") + [[128, 60], [146, 48]].map(([x, y]) => line([[x, y], [x + 14, y + 16]], 2.8, PAPER)).join(""),
    8: () => rect(0, -260, W, 402, PAPER) + rect(196, -260, 200, 402, INK) + ground() + path("M196 40 q-10 8 0 16 t0 18 t0 18 t0 20 t0 26", "none", 5) + rot(18, 176, 72, rect(156, 66, 40, 14, RED, 2.8)) + [70, 78, 86].map((y, i) => path(`M${192 + i} ${y} q-14 ${6 + i * 3} -24 2`, "none", 1.8)).join("") + P(150, "reach") + cap(162, 81) + P(92, "stand") + drop(78, 76) + can(118, G, PAPER, 20, 24),
  }, { 6: [170, 1.12], 2: [182, 1.15] });

  // ---- 野牛 ----
  const park = (x = 90) => skyHatch() + sun(x, -60, 16) + C.grass();
  const herd = (x, k = 1.15, up = true, y = G) => halo(C.bison(x, y, k, up));
  const kid = (x, pose = "stand") => mini(x, G, 0.62, pose);
  add("c12_bison_selfie", [180, 1.15], {
    0: () => park() + herd(182, 1.25, false) + halo(person(150, "pat", { flip: true })) + phoneIn(126, 66, -14) + rays(126, 60) + path("M178 90 l-8 -5 M176 102 l-9 0", "none", 2.6),
    1: () => park() + herd(196, 1.2) + P(150, "run", true) + dust([[322, 130, 10], [338, 122, 8], [304, 134, 7]]) + drop(172, 72) + drop(180, 86),
    2: () => park() + rot(-4, 180, 80, rect(76, 44, 208, 70, INK) + Array.from({ length: 13 }, (_, i) => rect(82 + i * 16, 48, 8, 6, PAPER) + rect(82 + i * 16, 104, 8, 6, PAPER)).join("") + [0, 1, 2, 3].map((i) => rect(81 + i * 51, 58, 46, 42, PAPER)).join("") + mini(96, 98, 0.6, "stand") + mini(146, 98, 0.6, "urge", { flip: true }) + C.bison(152, 98, 0.24, true) + rot(-60, 200, 76, mini(200, 92, 0.6, "fly")) + C.bison(204, 98, 0.24, true) + rot(170, 252, 68, mini(252, 80, 0.6, "fly")) + C.bison(244, 98, 0.24, true)),
    3: () => park() + herd(200, 1.2) + halo(person(172, "sit", { flip: true, ground: G })) + phoneIn(150, 106, -14) + [[74, 1], [100, 0]].map(([x]) => P(x, "run", true)).join("") + halo(mini(122, G, 0.62, "run", { flip: true })),
    4: () => park() + car(96) + P(152, "panic", false, 100) + herd(202, 1.1) + burst(204, 118, 15, 7, 9, RED) + slip(246, 40, 8, 1.2),
    5: () => park() + rect(78, 34, 204, 108, PAPER, 5) + C.grass() + cop(110, "drink") + ringing(126, 76) + [148, 174].map((x) => P(x, "stand")).join("") + [194, 210].map((x) => halo(kid(x))).join("") + P(234, "pat") + at(248, G, 0.34, C.bison(0, 0, 1)),
    6: () => park() + herd(190, 1.25, false) + halo(person(158, "lower")) + path("M176 72 l6 -8 M184 78 l9 -5", "none", 2.6) + person(80, "urge"),
    7: () => park() + herd(178, 1.25, false) + down(106) + dash("M76 92 Q98 74 122 102") + burst(170, 118, 12, 6, 8, RED),
    8: () => park() + P(82, "urge") + droppedPhone(100, 70, 10) + P(158, "stand") + herd(206, 1.05, false) + arrow(120, 122, 142, 122) + arrow(206, 70, 184, 70) + path("M102 58 l12 -5 M104 68 l13 0", "none", 2.4),
  }, { 0: [206, 1.15], 1: [212, 1.12], 3: [190, 1.08], 4: [196, 1.15], 6: [200, 1.12], 7: [196, 1.15], 8: [196, 1.12] });

  // ---- 加油站 ----
  const station = (p = 256) => M.nightStation() + ground() + M.canopy(30) + M.pump(p);
  const lamp0 = (x, y, w = 70) => poly([[x, y], [x + w, y - 22], [x + w, y + 26]], PAPER, 2);
  add("gas_station", [180, 1.15], {
    0: () => station(262) + M.pickup(56) + M.gasCan(190, G, 0.8) + fire(186, 96, 1.5) + halo(rot(12, 226, G, person(226, "lower", { flip: true }))) + rot(30, 160, 60, rect(154, 54, 12, 9, INK)) + rays(188, 40),
    1: () => station(266) + M.pickup(70) + M.gasCan(96, G - 32, 0.6) + burst(100, 78, 22, 11, 10, RED) + WA.bolt(116, 70, 0.7, 60) + halo(person(156, "reach", { flip: true, ground: G })) + phoneIn(172, 72, 20) + rays(172, 64),
    2: () => station(276) + M.pickup(110) + P(134, "drink", false, G - 32) + rot(-150, 152, 50, M.gasCan(152, 64, 0.55)) + [[112, 76], [106, 92], [102, 108]].map(([x, y]) => drop(x, y, 1.1, RED)).join("") + line([[110, G - 12], [94, G - 12]], 6) + fire(92, G - 6, 0.9) + fire(104, G - 2, 0.6) + path("M150 70 Q120 66 108 78", "none", 3, RED),
    3: () => station(276) + M.gasCan(196, G, 0.8) + halo(person(142, "lower")) + path("M194 98 Q190 70 160 80", "none", 11) + path("M194 98 Q190 70 160 80", "none", 6, RED) + fire(154, 90, 1) + rect(160, 108, 7, 12, RED, 2) + rot(-40, 214, 78, rect(208, 74, 12, 9)),
    4: () => station(276) + M.pickup(150) + M.gasCan(120, G, 0.7) + P(142, "lower") + burst(148, 84, 16, 8, 9, RED) + phoneIn(104, 124, 80) + [[126, 62], [146, 54], [166, 60]].map(([x, y]) => burst(x, y, 7, 3, 5, RED)).join(""),
    5: () => plankWall() + K.lamp(110) + floorBoards() + path(`M176 100 L246 100 L238 ${G} L184 ${G} Z`, PAPER, 3.2) + path("M176 101 q9 -7 17 0 t18 0 t18 0 t17 0", "none", 2.6) + halo(person(156, "work")) + rect(182, 92, 20, 14, RED, 2.4) + [[212, 90, 6], [224, 84, 5], [232, 92, 4]].map(([x, y, r]) => circ(x, y, r, PAPER, 2)).join("") + stink(190, 76) + M.gasCan(102, G, 0.7) + stink(92, 90),
    6: () => station(300) + M.pickup(48) + lamp0(162, G - 24, 60) + burst(220, 86, 54, 30, 16, RED) + burst(220, 88, 36, 20, 13, PAPER) + person(220, "panic"),
    7: () => skyHatch(8, 118) + K.moon(286, -70) + ground() + M.pickup(60) + rect(142, 72, 24, 15, PAPER, 2.6) + rect(166, 76, 4, 7) + rect(146, 76, 4, 7, RED) + P(238, "stand", true) + M.gasCan(254, G - 8, 0.42) + [188, 202, 216].map((x, i) => `<ellipse cx="${x}" cy="${G - 1 - (i % 2) * 4}" rx="6" ry="2.4" fill="${INK}"/>`).join("") + clock(206, 62, 60, 0, 12),
    8: () => station(290) + M.pickup(48) + P(204, "drink", true) + rot(-128, 186, 62, M.gasCan(186, 76, 0.55)) + [[172, 84], [168, 98]].map(([x, y]) => drop(x, y, 1.1, RED)).join("") + fire(166, G - 16, 1) + [[178, 116], [184, 126]].map(([x, y]) => line([[x, y], [x + 14, y + 2]], 2.2)).join(""),
  }, { 5: [176, 1.2], 7: [170, 1.15] });

  // ---- 將軍 ----
  const field = () => skyHatch(8, 96) + sun(290, -50, 15) + H.ridge() + ground();
  const gen = (x, pose = "stand", flip) => P(x, pose, flip) + H.hat(x + (pose === "lower" ? 7 : 0), G - 61 + (pose === "lower" ? 8 : 0));
  const shot = (x, y, l = 60) => line([[x + 6, y], [x + l, y]], 5, PAPER) + line([[x + 6, y], [x + l, y]], 1.8) + circ(x, y, 3.8, RED, 1.6); // 從右邊飛過來
  const horse = (x, y = G, k = 1, gallop) => at(x, y, k, (gallop ? line([[-20, -30], [-40, -14]], 6) + line([[-16, -28], [-32, -4]], 6) + line([[20, -30], [42, -18]], 6) + line([[18, -28], [36, -6]], 6) : [-20, -13, 15, 22].map((d) => line([[d, -30], [d, 0]], 5.6)).join("")) + path("M-28 -30 Q-32 -48 -14 -48 L14 -47 Q22 -62 34 -72 L38 -80 L42 -72 Q54 -66 58 -56 L52 -51 L40 -56 Q34 -42 28 -34 Q24 -26 14 -28 L-16 -27 Q-26 -26 -28 -30 Z", INK, 1.6, PAPER) + path("M-28 -40 Q-44 -38 -42 -18", "none", 5) + circ(44, -65, 1.7, PAPER) + path("M-12 -48 L12 -47 L10 -38 L-10 -38 Z", RED, 2));
  add("x02_general", [180, 1.15], {
    0: () => field() + H.cannon(284, 0.55) + dust([[258, 116, 7], [248, 112, 5]]) + dash("M240 112 Q196 84 166 72") + boots(150) + rot(-34, 134, 48, H.hat(134, 50)) + circ(132, 45, 3, PAPER, 1.4) + [66, 92].map((x) => P(x, "panic")).join(""),
    1: () => field() + rect(140, 36, 96, 62, INK, 3) + rect(145, 41, 86, 52, INK, 1.6, PAPER) + line([[156, 54], [186, 54]], 2.4, PAPER) + line([[156, 66], [176, 66]], 2.4, PAPER) + line([[184, 63], [194, 63]], 2, PAPER) + line([[184, 69], [194, 69]], 2, PAPER) + line([[158, 98], [152, G]], 4) + line([[218, 98], [224, G]], 4) + burst(212, 66, 14, 7, 9, PAPER) + circ(212, 66, 5, RED, 1.6) + sitDead(116, G) + rot(-20, 100, 70, H.hat(100, 72)) + P(66, "stand"),
    2: () => field() + H.cannon(222, 1.1) + [138, 150, 162, 174, 186].map((x) => halo(person(x, "crouch"))).join("") + gen(104, "urge") + shot(116, 84, 200) + burst(108, 84, 12, 6, 8, RED),
    3: () => field() + horse(172, G, 1.15) + shot(150, 42, 170) + dash("M146 44 Q118 52 108 78") + gen(100, "stand") + burst(102, 86, 14, 7, 8, RED) + X(100, G - 56),
    4: () => field() + horse(168, G - 4, 1.1, true) + halo(rot(-30, 160, 78, person(160, "fly", { ground: 100 }))) + rot(-24, 108, 40, H.hat(108, 42)) + dust([[104, 132, 10], [88, 126, 8], [120, 136, 7]]) + gust([[78, 86, 30], [70, 102, 36]]) + shot(270, 48, 60),
    5: () => field() + H.cannon(180, 1) + [0, 1, 2].map((i) => `<ellipse cx="180" cy="${G - 12}" rx="${52 + i * 12}" ry="${13 + i * 5}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-dasharray="6 5"/>`).join("") + horse(118, G, 0.85) + halo(rot(-40, 112, 58, mini(112, 84, 0.8, "fly"))) + burst(124, 62, 13, 6, 8, RED) + shot(134, 62, 170) + [196, 212].map((x) => person(x, "crouch")).join(""),
    6: () => field() + H.cannon(206, 1.1) + [78, 98].map((x) => halo(person(x, "crouch"))).join("") + halo(person(168, "crouch")) + gen(136, "panic") + shot(150, 86, 170) + burst(142, 86, 12, 6, 8, RED) + path("M118 60 l-9 -5 M118 68 l-10 1", "none", 2.4),
    7: () => field() + rot(180, 170, 74, rect(144, 54, 52, 38, PAPER, 3) + path("M150 84 L164 66 L176 78 L190 62", "none", 2) + line([[180, 82], [188, 90]], 3, RED) + line([[188, 82], [180, 90]], 3, RED)) + path("M196 46 A20 20 0 0 1 206 78", "none", 2.8, RED) + path("M198 72 L206 79 L212 69", "none", 2.8, RED) + P(214, "work", true) + gen(126, "work") + burst(118, 78, 12, 6, 8, RED) + dash("M90 40 L110 70"),
    8: () => field() + [276, 290, 304].map((x) => mini(x, 116, 0.42, "stand")).join("") + arrow(312, 78, 334, 78, INK, 2.4) + H.cannon(214, 1.15) + [92, 124, 156].map((x) => halo(person(x, "sit"))).join("") + H.hat(156, G - 43) + [108, 140, 174].map((x) => H.bowl(x, G - 8, 0.8, true)).join("") + path("M106 112 q-4 -6 0 -11 M138 112 q-4 -6 0 -11", "none", 2),
  });
})(window);
