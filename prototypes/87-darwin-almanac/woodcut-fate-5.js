/**
 * 落選結局第五批：主線第 41～50 題
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, car, lamp, burst, zz, droppedPhone } = K;
  const { rot, poly, rect, circ, path, mini, pines, moon, rails, train, water, invert, garage } = K;
  const { add, halo, X, down, legs, dash, drop, stink, flame: fire, night, rays, sitDead } = K.fate;
  const { P, flying, crater, boom, boots, cap, cop, slip, plank, hammer, wheel, ringing, bubbles, fish, bullet, dust } = K.fate;
  const { mirror, shift, clock, phoneIn, arrow, gust, bubble, old } = K.fate;
  const M = K.major, SW = K.swords, H = K.history, C = K.cups, T = K.pentacles, WA = K.wands, { smoke } = WA;
  const { paper, fly, ell, zzz } = K.fate;
  const word = (x, y, t, size = 20, c = INK) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${c}" font-family="Georgia,serif">${t}</text>`;
  const cord = (d, w = 3) => path(d, "none", w);
  const boat = (x, y, k = 1) => at(x, y, k, path("M-34 -12 L34 -12 L26 4 L-26 4 Z", INK, 1.6, PAPER) + line([[0, -12], [0, -40]], 3) + poly([[4, -38], [4, -16], [22, -16]], RED, 2));
  Object.assign(K.fate, { word, cord, boat });

  // ---- 熱氣球 ----
  const meadow = () => skyHatch() + sun(300, -70, 16) + C.grass();
  const high = () => skyHatch(8, 130) + sun(300, -70, 16) + SW.cloud(60, 60) + SW.cloud(250, 104) + pines([30, 50, 72, 286, 308, 332], 152, 18);
  const ball = (x, y, k = 0.8) => SW.balloon(x, y, k);
  add("s20_balloon_wrist", [184, 1.2], {
    0: () => high() + ball(186, 62, 0.85) + cord("M186 72 L180 92") + halo(line([[180, 90], [182, 106]], 6) + line([[184, 106], [186, 126]], 8) + line([[186, 126], [176, 144]], 7) + line([[186, 126], [196, 144]], 7) + circ(192, 100, 7)) + [0, 1, 2].map((i) => ell(180, 89 + i * 5, 6, 2.4, PAPER, 2)).join(""),
    1: () => high() + ball(184, 56, 0.85) + cord("M184 66 L184 112") + halo(line([[184, 90], [184, 112]], 8) + line([[184, 112], [174, 132]], 7) + line([[184, 112], [194, 132]], 7) + line([[184, 94], [162, 80]], 6) + line([[184, 94], [206, 80]], 6) + circ(184, 80, 7)) + line([[176, 112], [192, 112]], 4, RED) + gust([[144, 78, 0.1], [214, 74, 0.1]]) + rays(158, 74) + rays(210, 74),
    2: () => meadow() + ball(238, 40, 0.8) + cord("M238 50 Q230 66 236 78") + arrow(262, 74, 262, 46) + halo(rot(-62, 170, 92, person(170, "fly", { ground: 118 }))) + down(120) + dash("M214 66 Q190 66 182 80"),
    3: () => high() + ball(186, 52, 0.85) + cord("M186 62 L186 84") + halo(circ(186, 88, 8) + line([[186, 98], [186, 122]], 14) + line([[182, 122], [178, 144]], 7) + line([[190, 122], [194, 144]], 7)) + [0, 1, 2, 3, 4].map((i) => line([[177, 100 + i * 5], [195, 97 + i * 5]], 2.2, PAPER)).join("") + path("M186 104 q-13 -9 -11 1 q1 5 11 -1 q10 6 11 1 q2 -10 -11 -1 Z", RED, 1.8),
    4: () => meadow() + M.bigTree(210) + ball(250, 10, 0.7) + cord("M250 18 Q230 30 214 52 L190 88") + halo(rot(74, 176, 92, person(176, "fly", { ground: 118 }))) + burst(196, 84, 14, 7, 9, RED) + dash("M84 136 Q120 132 156 108") + gust([[110, 84, 26], [102, 96, 32]]),
    5: () => meadow() + ball(242, 30, 0.8) + cord("M242 40 L204 76") + halo(person(186, "run", { ground: 116 })) + [84, 106, 132, 164].map((x, i) => ell(x, G - 1, 4 + i, 2.4)).join("") + dash("M170 126 L170 138") + dash("M196 122 L196 138"),
    6: () => high() + ball(236, 40, 0.75) + halo(line([[216, 84], [196, 102]], 7) + line([[196, 102], [164, 112]], 9) + line([[164, 112], [130, 100]], 7.5) + line([[164, 112], [146, 136]], 7.5) + circ(211, 110, 8.5)) + path("M236 50 L216 84 M130 100 Q142 56 236 50", "none", 3, RED) + ell(216, 84, 5, 3, PAPER, 2) + ell(130, 100, 3, 5, PAPER, 2) + gust([[72, 76, 30], [64, 92, 36]]),
    7: () => high() + ball(184, 52, 0.85) + cord("M184 62 L184 96") + halo(line([[184, 98], [162, 106], [156, 124]], 7.5) + line([[184, 98], [204, 108], [206, 126]], 7.5) + line([[184, 98], [194, 106]], 7) + circ(154, 130, 7.5)) + rect(174, 92, 20, 9, RED, 2.2) + rect(180, 90, 8, 13, PAPER, 2),
    8: () => meadow() + ball(246, 16, 0.7) + cord("M246 24 Q232 42 244 58 Q254 72 240 84") + arrow(276, 62, 276, 36) + halo(line([[196, 128], [164, 124]], 8.5) + line([[164, 124], [146, 108]], 7) + line([[164, 126], [140, 122]], 7) + line([[192, 128], [212, 138]], 6) + circ(206, 124, 8)) + cord("M140 122 q-16 2 -12 12 q14 6 44 4", 2.6) + [0, 1, 2].map((i) => line([[213, 126], [222 + i * 2, 119 + i * 6]], 2)).join("") + P(96, "panic"),
  });

  // ---- 結冰的湖 ----
  const lake = () => skyHatch(8, 112) + K.moon(300, -60) + pines([20, 38, 58, 76, 280, 300, 318, 344], 126, 20) + M.ice();
  const dg = (x, f = 1, run = false, y = 146) => M.dog(x, y, f, run);
  const tnt = (x, y, a = 0, lit = true) => M.stick(x, y, a, lit);
  const man = (x, pose, flip) => P(x, pose, flip, 148);
  add("frozen_lake", [180, 1.28], {
    0: () => lake() + M.pickup(160, 146) + dg(130, -1, true) + halo(rot(0, 0, 0, person(252, "reach", { flip: true, ground: 148 }))) + tnt(204, 139, 0) + arrow(152, 76, 126, 76),
    1: () => lake() + man(200, "panic") + tnt(178, 143, 0) + dg(126, 1) + bubble(118, 88, tnt(110, 90, -20, false) + arrow(118, 98, 128, 80), 1, 38, 32),
    2: () => lake() + ell(206, 142, 26, 7, INK, 3) + man(166, "sit") + line([[176, 118], [206, 96]], 3) + line([[206, 96], [206, 142]], 1.4) + dg(112, 1) + line([[98, 124], [120, 124]], 3.4, INK) + [[176, 146], [240, 146], [248, 138]].map(([x, y]) => poly([[x - 6, y], [x, y - 8], [x + 6, y]], PAPER, 2)).join(""),
    3: () => lake() + man(186, "urge") + tnt(196, 143, 0) + dg(118, -1, true) + [[84, 66], [104, 54]].map(([x, y]) => path(`M${x - 9} ${y} q5 -7 9 0 q4 -7 9 0`, "none", 3)).join("") + drop(172, 88) + rays(204, 128),
    4: () => plankWall() + floorBoards() + rect(196, 44, 48, 96, INK) + circ(204, 96, 3, RED, 1.4) + rect(188, G - 5, 64, 6, RED, 2) + tnt(222, G - 10, 0, false) + dg(168, 1, false, G) + P(116, "drink") + drop(248, 120, 0.8),
    5: () => lake() + man(206, "run") + dg(148, 1, true) + tnt(180, 116, 0) + line([[88, 138], [114, 142]], 3.4) + line([[102, 140], [108, 134]], 2.4) + word(94, 128, "?") + gust([[92, 104, 20]]),
    6: () => lake() + man(180, "panic") + `<ellipse cx="180" cy="138" rx="62" ry="13" fill="none" stroke="${RED}" stroke-width="2.6" stroke-dasharray="7 6"/>` + `<ellipse cx="180" cy="138" rx="48" ry="9" fill="none" stroke="${RED}" stroke-width="2.2" stroke-dasharray="7 6"/>` + dg(236, -1, true, 148) + tnt(190, 146, 0) + word(120, 84, "3", 24),
    7: () => lake() + man(200, "panic") + dg(140, 1, false) + tnt(166, 128, 0) + clock(120, 78, 0, -6, 17) + word(144, 84, "2:00", 18),
    8: () => lake() + ell(272, 138, 20, 6, INK, 3) + burst(272, 112, 22, 11, 11, RED) + word(228, 72, "碰", 26) + man(126, "stand") + dg(158, 1) + clock(100, 66, 120, 0, 13),
  }, { 4: [184, 1.22] });

  // ---- 防彈背心 ----
  const range = () => skyHatch() + sun(300, -70, 16) + ground();
  const shooter = (x, f = 1, gun = "pistol", a = 0) => P(x, "work", f < 0) + (gun === "rifle" ? (f < 0 ? mirror(x, M.rifle(x + 18, G - 36, a, 0.9)) : M.rifle(x + 18, G - 36, a, 0.9)) : (f < 0 ? mirror(x, M.pistol(x + 16, G - 36, a, 1.1)) : M.pistol(x + 16, G - 36, a, 1.1)));
  const vestP = (x, dent = "") => P(x) + M.vest(x, G - 22, 0.9) + dent;
  const straw = (x, more = "") => M.scarecrow(x) + M.vest(x, 124, 0.95) + more;
  add("bulletproof_test", [180, 1.2], {
    0: () => range() + [0, 1, 2].map((i) => rect(150 + i * 42, 30, 34, 30, PAPER, 2.8)).join("") + M.vest(167, 56, 0.55) + rect(199, 38, 20, 14, INK) + M.rifle(244, 46, 0, 0.42) + [0, 1, 2].map((i) => path(`M${174 + i * 42} 58 l4 5 l9 -11`, "none", 3.2, RED)).join("") + shooter(92, 1, "rifle") + dash("M154 104 L212 104") + halo(rot(-30, 230, 124, person(230, "fly", { ground: 126 }) + M.vest(230, 106, 0.8, true))) + burst(220, 92, 13, 6, 9, RED),
    1: () => range() + shooter(90) + dash("M126 104 L196 104") + halo(rot(12, 208, G, vestP(208))) + circ(254, 56, 27, PAPER, 3.2) + rect(238, 40, 32, 32, INK, 1.6) + circ(256, 56, 9, PAPER) + circ(256, 56, 5, INK) + path("M260 82 q-6 14 -40 20", "none", 2) + X(210, G - 56),
    2: () => range() + at(82, G, 0.6, person(0, "work", { ground: 0 }) + M.pistol(16, -36, -6, 1.1)) + dash("M98 114 L196 88") + halo(vestP(208)) + burst(204, 86, 13, 6, 9, RED) + path("M232 116 l5 6 l11 -13", "none", 3.4, RED),
    3: () => range() + shooter(82, 1, "rifle") + dash("M142 104 L262 104") + straw(182, circ(182, 106, 4, INK)) + halo(person(246, "panic")) + burst(244, 104, 13, 6, 9, RED) + burst(182, 104, 9, 4, 8, RED),
    4: () => range() + shooter(94) + straw(196) + rect(166, 88, 18, 16, PAPER, 0.1).split(PAPER).join(PAPER) + rot(70, 172, 134, line([[162, 134], [184, 134]], 5) + [-4, 0, 4].map((d) => line([[162, 134], [154, 134 + d]], 1.6)).join("")) + P(262, "run") + bubble(238, 48, M.vest(238, 60, 0.6) + line([[226, 36], [250, 60]], 3, RED), 1, 36, 32),
    5: () => range() + at(78, G, 0.55, person(0, "work", { ground: 0 }) + M.pistol(16, -36, -4, 1.1)) + word(70, 84, "?", 22) + straw(178) + halo(person(236, "panic")) + dash("M96 116 Q160 60 228 96") + burst(232, 100, 13, 6, 9, RED),
    6: () => range() + rect(206, 90, 80, 50, INK) + line([[210, 98], [282, 98]], 1.4, PAPER) + P(264, "stand", true, G - 34) + rect(206, 100, 80, 40, INK) + halo(person(160, "reach")) + rot(8, 196, 78, M.vest(196, 92, 0.95) + circ(196, 76, 4.5, INK, 1.6, PAPER)) + bubble(238, 42, line([[228, 32], [248, 52]], 4, RED) + line([[248, 32], [228, 52]], 4, RED), -1, 34, 30) + [[96, 0], [112, 8]].map(([x, a], i) => rot(i ? 82 : 0, x, G, rect(x - 7, G - 32, 14, 32, PAPER, 2.8) + poly([[x - 7, G - 32], [x - 3, G - 40], [x + 1, G - 34], [x + 7, G - 41], [x + 7, G - 32]], PAPER, 2.2))).join(""),
    7: () => plankWall() + floorBoards() + line([[180, 28], [180, 44]], 2) + rect(150, 40, 60, 52, PAPER, 4) + M.vest(180, 86, 1.15) + rect(130, 116, 100, 24, INK) + rect(122, 104, 14, 36, INK) + rect(224, 104, 14, 36, INK) + P(180, "drink", false, G - 14) + lamp(262),
    8: () => range() + at(82, G, 0.6, person(0, "work", { ground: 0 }) + M.pistol(16, -36, 0, 1.1)) + M.post(206) + M.vest(206, 124, 1, true) + dash("M100 118 L188 108") + burst(192, 108, 9, 4, 8, RED) + dash("M190 106 L168 90") + halo(person(158, "stand")) + burst(164, 88, 13, 6, 9, RED),
  });

  // ---- 躺椅升空 ----
  const roofs = (ys = 132) => [[40, 30], [82, 26], [118, 30], [226, 28], [262, 30], [304, 34]].map(([x, w], i) => rect(x, ys - (i % 2) * 6, w, 60, PAPER, 2.2) + poly([[x - 4, ys - (i % 2) * 6], [x + w / 2, ys - 16 - (i % 2) * 6], [x + w + 4, ys - (i % 2) * 6]])).join("");
  const up = (s = "") => skyHatch(8, 150) + sun(300, -90, 15) + s;
  const bunch = (x, y, k, n) => M.balls(x, y, k, n && [[0, -74], [-26, -60], [26, -58], [-13, -92], [14, -94], [-38, -82], [38, -80], [0, -112]].slice(0, n));
  const seat = (x, y, k = 1.05) => M.seated(x, y, k);
  const strings = (x, y, y1) => line([[x, y], [x - 14, y1]], 2) + line([[x, y], [x + 14, y1 + 16]], 2);
  add("lawnchair_flight", [180, 1.15], {
    0: () => skyHatch() + sun(300, -90, 15) + ground() + M.pole(112) + M.pole(262) + [-24, 0, 24].map((d) => cord(`M${112 + d} -34 Q187 ${d ? 40 : 50} ${262 + d} -34`, 2.4)).join("") + bunch(190, 20, 0.7, 4) + strings(190, 20, 48) + seat(190, 88, 0.95) + burst(206, 44, 15, 7, 9, RED) + cop(136, "urge") + P(238, "phone", true) + P(264, "phone", true),
    1: () => up() + SW.cloud(80, 116) + SW.cloud(230, 128) + SW.cloud(140, 150) + bunch(180, 40, 0.8) + strings(180, 40, 66) + seat(180, 110) + zzz(200, 62) + [[128, 72], [146, 92], [232, 84], [246, 60]].map(([x, y]) => [0, 60, 120].map((a) => rot(a, x, y, line([[x - 6, y], [x + 6, y]], 2))).join("")).join(""),
    2: () => up(SW.cloud(70, 130)) + bunch(196, 14, 0.8) + strings(196, 14, 40) + M.chair(196, 84, 1.05) + flying(166, 112, 160, 1) + cord("M196 60 Q206 88 222 82", 2.4) + circ(224, 82, 4, "none", 2.4) + [150, 164, 178].map((x) => line([[x, 72], [x, 86]], 2.4)).join(""),
    3: () => skyHatch() + sun(300, -90, 15) + ground() + rect(110, 74, 140, 66, PAPER, 3) + poly([[96, 76], [180, 30], [264, 76]], INK) + rect(212, 100, 22, 40, INK) + poly([[154, 52], [166, 40], [176, 54], [190, 38], [202, 56], [196, 70], [160, 70]], PAPER, 2.4) + halo(line([[172, 52], [160, 30], [150, 26]], 7) + line([[182, 52], [190, 28], [200, 24]], 7)) + bunch(232, 36, 0.55, 3) + rect(122, 92, 26, 22, PAPER, 2.6) + [[90, 60], [270, 62]].map(([x, y]) => rot(40, x, y, rect(x - 7, y - 4, 14, 8))).join(""),
    4: () => skyHatch() + sun(300, -90, 15) + ground() + rect(170, 70, 200, 58, INK) + line([[176, 80], [350, 80]], 1.8, PAPER) + [186, 224, 262].map((x) => rect(x, 86, 28, 22, PAPER)).join("") + [206, 290].map((x) => circ(x, 130, 11, INK, 1.6, PAPER) + circ(x, 130, 4, PAPER)).join("") + P(116, "reach") + rot(-20, 144, 88, M.chair(146, 108, 0.95)) + cord("M136 72 Q124 60 112 74 M138 70 Q128 50 110 58", 1.6) + circ(110, 80, 5, RED, 2) + circ(106, 62, 5, PAPER, 2),
    5: () => up(roofs(146)) + bunch(196, 28, 0.8, 5) + line([[196, 28], [186, 60]], 2) + rot(150, 186, 72, M.chair(186, 88, 1.05)) + flying(150, 110, 170, 1) + [[106, 26], [92, 48], [116, 0]].map(([x, y], i) => circ(x, y, 9, i % 2 ? RED : PAPER, 2.4) + line([[x, y + 9], [x + 3, y + 20]], 1.4)).join("") + [140, 170].map((x) => line([[x, 76], [x, 88]], 2.4)).join(""),
    6: () => skyHatch() + sun(300, -90, 15) + M.highway() + shift(0, 18, bunch(224, 16, 0.62, 5) + strings(224, 16, 38) + seat(224, 72, 0.85)) + cord("M224 92 Q196 104 160 90", 2.6) + M.pickup(72) + P(112, "reach", false, G - 32) + P(264, "phone", true) + P(290, "phone", true),
    7: () => skyHatch() + K.moon(300, -90) + rect(0, 118, W, 60, PAPER) + K.water(118, 0, W, 162) + rot(16, 160, 116, M.chair(160, 126, 1.1)) + [[138, 92], [122, 104], [186, 98]].map(([x, y], i) => ell(x, y, 8, 6, i % 2 ? RED : PAPER, 2.2) + line([[x, y + 6], [158, 112]], 1.4)).join("") + boat(248, 122, 1) + mini(236, 112, 0.6, "urge", { flip: true }),
    8: () => up(roofs(146)) + rot(24, 236, 60, M.chair(236, 76, 1.05)) + arrow(256, 70, 280, 50) + bunch(236, 8, 0.45, 3) + line([[236, 8], [234, 42]], 1.8) + halo(person(160, "panic", { ground: 118 })) + circ(140, 28, 13, RED, 2.6) + circ(180, 28, 13, PAPER, 2.6) + line([[140, 41], [146, 58]], 1.6) + line([[180, 41], [174, 58]], 1.6) + [152, 168].map((x) => line([[x, 124], [x, 136]], 2.4)).join(""),
  }, { 1: [182, 1.22], 0: [186, 1.15] });

  // ---- 吹風機融油管 ----
  const gar = () => garage() + car(206);
  const dry = (x, y, a = 0) => WA.dryer(x, y, a);
  const wet = (x, rx = 40, c = PAPER) => ell(x, G - 1, rx, 5, c, 2.2);
  const plug = (x, y, a = 0) => rot(a, x, y, rect(x - 7, y - 5, 12, 10, INK) + line([[x + 5, y - 3], [x + 11, y - 3]], 2.2) + line([[x + 5, y + 3], [x + 11, y + 3]], 2.2));
  add("w12_hairdryer_fuel", [184, 1.2], {
    0: () => paper() + floorBoards() + rect(262, 60, 110, 80, INK) + at(150, 74, 2.1, path("M0 -4 L-40 -8 L-40 14 L0 12 Z", RED, 2) + path("M-34 12 L-28 30 L-18 28 L-20 12 Z", INK) + ell(0, 4, 5, 9, PAPER, 2) + path("M-2 -1 l4 3 l-4 3 l4 3", "none", 1.6, RED)) + gust([[168, 76, 18], [170, 88, 20], [166, 64, 16]]) + fire(214, 104, 1.8) + drop(212, 40, 1.3, RED) + line([[262, 26], [212, 26]], 7) + fire(238, 112, 1.2),
    1: () => gar() + halo(person(150, "work")) + dry(168, 96) + rot(24, 214, 92, path("M204 84 q8 -8 16 0 t16 0", "none", 6, PAPER) + path("M204 84 q8 -8 16 0 t16 0", "none", 3)) + [[206, 86], [200, 78]].map(([x, y]) => drop(x, y, 1, RED)).join("") + burst(184, 100, 17, 8, 10, RED),
    2: () => garage() + rect(0, 20, W, 16) + [44, 58, 72, 86].map((y) => line([[0, y], [W, y]], 2)).join("") + car(206) + P(142, "drink") + dry(164, G - 14) + [[196, 70], [214, 60], [232, 72], [178, 58]].map(([x, y]) => path(`M${x} ${y} q9 -7 18 0 t18 0`, "none", 2.6, RED)).join("") + burst(202, 124, 12, 6, 8, RED),
    3: () => gar() + wet(164, 66) + halo(person(156, "panic")) + dry(116, 96, -20) + cord(`M140 122 Q150 134 170 ${G - 4}`, 2.4) + plug(178, G - 6) + WA.bolt(190, 118, 0.7, 20) + WA.bolt(142, 118, 0.5, -20) + rays(180, 118),
    4: () => garage() + car(226) + path("M176 66 L250 66 L250 96 L176 96 Z", PAPER, 3) + [184, 200, 216, 232].map((x, i) => poly([[x - 5, 96], [x + 5, 96], [x, 112 + (i % 2) * 8]], PAPER, 2.2)).join("") + line([[176, 80], [250, 80]], 6) + halo(person(150, "reach")) + circ(186, 80, 7, RED, 2.2) + [[166, 60], [140, 52]].map(([x, y]) => [0, 60, 120].map((a) => rot(a, x, y, line([[x - 6, y], [x + 6, y]], 2))).join("")).join(""),
    5: () => garage() + car(250) + P(94, "panic") + ell(142, G - 1, 20, 5, PAPER, 2.4) + drop(142, 116, 1.6) + ell(186, G - 1, 20, 5, RED, 2.4) + M.gasCan(186, 128, 0.5) + plug(224, G - 8, 0) + cord(`M217 ${G - 8} Q206 ${G - 8} 210 118`, 2.4) + WA.bolt(236, 118, 0.7, 10) + [164, 206].map((x) => word(x - 4, 124, "+", 15)).join(""),
    6: () => garage() + car(214) + Array.from({ length: 7 }, (_, i) => line([[122 + i * 11, 34], [122 + i * 11, 50]], 3.4, RED)).join("") + ell(238, G - 1, 44, 6, RED, 2.2) + P(134, "work") + dry(154, 98) + fire(196, 128, 1.5) + fire(220, 134, 1.1) + fire(246, 134, 0.8),
    7: () => garage() + car(150) + P(118, "stand") + K.battery(262) + X(275, 108) + rect(172, 32, 60, 34, PAPER, 2.8) + word(182, 56, "120", 22, RED) + wrenchy(290),
    8: () => garage() + rect(0, 20, W, 16) + [44, 58, 72].map((y) => line([[0, y], [W, y]], 2)).join("") + car(150) + zzz(214, 76) + [[132, 118, 11], [116, 106, 13], [96, 112, 11], [106, 90, 12], [128, 88, 10]].map(([x, y, r]) => circ(x, y, r, PAPER, 2.6)).join("") + clock(272, 74, 120, 0, 14),
  }, { 0: [184, 1.15] });
  function wrenchy(x) { return rot(20, x, 90, M.wrench ? "" : ""); }

  // ---- 離心機 ----
  const labB = () => rect(0, -260, W, 402, PAPER) + SW.lab();
  const spin = (x, lid = 0) => SW.spin(x, G, lid);
  const shards = (x, y, n = 6, r = 34) => Array.from({ length: n }, (_, i) => { const a = -Math.PI * (0.12 + (0.76 * i) / (n - 1)), X1 = x + Math.cos(a) * r, Y1 = y + Math.sin(a) * r; return rot(a * 57.3, X1, Y1, rect(X1 - 7, Y1 - 2.6, 14, 5.4, RED, 1.6)); }).join("");
  const whirl = (x, y) => [[-30, 0], [30, 0]].map(([d]) => path(`M${x + d} ${y - 8} q${d > 0 ? 10 : -10} 8 0 16`, "none", 2.6)).join("");
  add("s17_centrifuge_lid", [182, 1.25], {
    0: () => labB() + spin(196, 58) + shards(190, 88, 7, 34) + burst(188, 84, 20, 10, 11, PAPER) + halo(rot(-16, 128, G, person(128, "panic"))) + clock(268, 58, -8, 0, 13),
    1: () => labB() + spin(206, 10) + line([[180, 82], [132, 66]], 4, RED) + burst(180, 83, 12, 5, 9, RED) + halo(person(130, "reach")) + X(142, 82) + arrow(166, 58, 134, 48),
    2: () => labB() + spin(206, 40) + shards(196, 84, 5, 30) + halo(person(146, "reach")) + zzz(120, 60) + clock(268, 58, 90, 0, 14),
    3: () => labB() + spin(200, 58) + shards(194, 88, 6, 34) + halo(person(132, "panic")) + cord(`M240 130 Q262 132 268 ${G - 6}`, 2.6) + plug(276, G - 7) + burst(194, 84, 14, 7, 9, PAPER) + path("M168 116 a34 9 0 0 0 64 0", "none", 3, RED),
    4: () => labB() + spin(204, 12) + halo(person(146, "reach")) + burst(180, 86, 16, 7, 10, RED) + whirl(204, 82) + cord(`M244 130 Q262 132 268 ${G - 6}`, 2.6) + plug(276, G - 7) + `<g fill="none"><path d="M176 74 A32 10 0 1 1 236 74" stroke="${INK}" stroke-width="2.6"/></g>`,
    5: () => labB() + spin(226, 58) + [0, 1, 2, 3, 4].map((i) => rect(122 + i * 13, 100, 8, 26, i % 2 ? RED : PAPER, 2.2)).join("") + rect(114, 126, 74, 6) + line([[122, 132], [122, G]], 4) + line([[180, 132], [180, G]], 4) + P(94, "drink") + [0, 1, 2].map((i) => word(122 + i * 24, 90, "?", 20)).join(""),
    6: () => labB() + spin(206).replace(/<g transform="rotate\(0[\s\S]*$/, "") + shards(200, 92, 7, 36) + halo(person(138, "panic")) + path("M104 72 Q106 56 138 56 Q172 56 174 72 Z", INK, 2, PAPER) + path("M230 104 A14 14 0 1 1 222 98", "none", 3.2, RED),
    7: () => labB() + spin(214, 14) + halo(person(156, "lower")) + rect(156, 78, 22, 9, PAPER, 2.4) + shards(190, 76, 4, 14) + burst(180, 82, 10, 5, 8, RED) + rot(-30, 196, 52, rect(188, 48, 16, 6, RED, 1.6)) + dash("M182 74 Q188 62 194 56"),
    8: () => labB() + spin(200, 0) + rect(160, 26, 82, 32, INK, 3) + word(168, 49, "9:00:00", 18, PAPER) + halo(line([[136, 108], [170, 84]], 8) + line([[160, 86], [186, 74]], 6) + circ(180, 66, 8) + line([[136, 108], [130, G]], 7) + line([[138, 108], [146, G]], 7)) + zzz(196, 72).replace('y="72"', 'y="70"'),
  });

  // ---- 海邊懸崖 ----
  const cliff = () => skyHatch(8, 112) + sun(276, -20, 17) + K.water(118, 0, W, 162) + M.cliffTop(176, 96);
  const guardRail = (x0 = 116, x1 = 142) => M.railing(x0, x1, 96);
  const onC = (x, pose, flip) => P(x, pose, flip, 96);
  const fallMan = (x = 216, y = 84, a = 140) => fly(x, y, a) + [x - 12, x, x + 12].map((d) => line([[d, y - 44], [d, y - 32]], 2.6)).join("");
  const photo = (inner, x = 180, y = 74) => rot(-4, x, y, rect(x - 66, y - 56, 132, 114, PAPER, 4) + `<svg x="${x - 58}" y="${y - 48}" width="116" height="88" viewBox="0 0 116 88">` + inner + `</svg>` + rect(x - 58, y - 48, 116, 88, "none", 2.6));
  const seaPic = () => rect(0, 0, 116, 88, PAPER) + [6, 14, 22, 30, 38].map((y) => line([[0, y], [116, y]], 1.4)).join("") + circ(84, 40, 17, PAPER) + circ(84, 40, 11, RED, 2) + rect(0, 50, 116, 40, INK) + [58, 68, 78].map((y, j) => [0, 1, 2, 3].map((i) => path(`M${i * 32 + (j % 2) * 12} ${y} q5 -6 10 0 t10 0`, "none", 1.6, PAPER)).join("")).join("");
  const wallP = () => paper() + floorBoards();
  const big = (x, y, r, more = "") => circ(x, y, r, INK, 2, PAPER) + path(`M${x - r * 1.5} 92 Q${x - r} ${y + r} ${x} ${y + r} Q${x + r} ${y + r} ${x + r * 1.5} 92 Z`, INK, 2, PAPER) + more;
  add("cliff_selfie", [180, 1.25], {
    0: () => cliff() + guardRail(96, 122) + fallMan(212, 82, 130) + phoneIn(244, 56, 30) + rays(244, 40) + word(150, 88, "2", 20, RED) + ell(164, 96, 5, 2.4),
    1: () => cliff() + guardRail(84, 110) + onC(98, "urge") + phoneIn(120, 40, 10) + arrow(136, 66, 164, 66) + fallMan(216, 84, 130),
    2: () => cliff() + guardRail(84, 110) + halo(rot(38, 178, 96, person(178, "phone", { ground: 98 }))) + path("M160 95 q8 5 16 0 q5 6 12 4", "none", 3.4, RED) + drop(166, 86, 0.9) + drop(196, 104, 0.9),
    3: () => cliff() + guardRail(136, 162) + fallMan(212, 100, 150) + dash("M150 54 Q184 40 206 66") + phoneIn(142, 44, -20) + arrow(254, 60, 254, 128, INK),
    4: () => cliff() + guardRail(112, 170) + onC(84, "phone") + halo(person(146, "sit", { ground: 72 })) + line([[150, 52], [158, 70]], 5) + line([[142, 52], [132, 70]], 5) + drop(128, 30) + drop(166, 34) + arrow(212, 62, 212, 108),
    5: () => cliff() + guardRail(136, 162) + halo(rot(30, 170, 62, person(170, "phone", { ground: 80 }))) + [[206, 96], [212, 110], [204, 122]].map(([x, y]) => line([[x, y], [x + 12, y + 2]], 2.6)).join("") + arrow(232, 70, 232, 122),
    6: () => cliff() + guardRail(84, 112) + guardRail(158, 172) + rot(28, 138, 104, rect(122, 100, 32, 8, RED, 2.4)) + fallMan(220, 82, 130) + dash("M132 62 Q166 32 198 52") + phoneIn(250, 50, 30),
    7: () => wallP() + photo(seaPic() + rect(0, 46, 40, 8, PAPER, 2) + rect(76, 46, 40, 8, PAPER, 2) + [12, 30, 86, 104].map((x) => rect(x - 3, 40, 6, 48, PAPER, 2)).join("") + `<path d="M44 52 l10 16 M72 52 l-9 14" stroke="${RED}" stroke-width="5" fill="none"/>`, 150, 74) + rot(6, 254, 74, rect(232, 44, 44, 60, PAPER, 3) + [54, 64, 74].map((y) => line([[238, y], [270, y]], 2)).join("") + word(247, 98, "$", 20, RED)),
    8: () => cliff() + guardRail(84, 126) + guardRail(160, 174) + rot(-20, 120, 122, rect(104, 118, 32, 8, RED, 2.4)) + onC(136, "reach") + phoneIn(214, 92, 40) + dash("M178 62 Q206 62 212 80") + rays(216, 88),
  }, { 0: [186, 1.25], 4: [180, 1.15], 6: [180, 1.15], 8: [184, 1.15], 7: [180, 1.2] });

  // ---- 火車頂逃票 ----
  const yard = (y = -4) => skyHatch() + K.moon(300, -80) + M.mast(284, y) + M.wire(y) + rails();
  const box = (x = 120, w = 170, h = 70, open) => M.boxcar(x, G + 2, w, h, open);
  const TOP = G - 73;
  const zapW = (x, y) => burst(x, y, 22, 10, 12, RED) + burst(x, y, 11, 5, 9, PAPER);
  add("p05_train_roof_fare", [184, 1.15], {
    0: () => yard(2) + box(110, 180) + [140, 158, 176].map((x) => ell(x, TOP - 2, 4, 2, INK, 1)).join("") + zapW(206, 4) + fly(210, 40, -20) + word(236, 58, "4", 22, RED),
    1: () => yard(-20) + box(164, 170) + M.ladder(168, TOP, G - 14) + halo(line([[172, 100], [150, 92]], 6) + line([[150, 92], [140, 116]], 8) + line([[140, 116], [156, 132]], 7) + line([[140, 116], [124, 134]], 7) + circ(148, 82, 8)) + burst(166, 134, 12, 6, 9, RED) + gust([[124, 50, 24], [118, 62, 20]]),
    2: () => yard(8) + box(110, 180) + halo(line([[174, TOP - 4], [172, TOP - 26]], 8) + line([[176, TOP - 4], [208, TOP - 5]], 7.5) + line([[172, TOP - 24], [160, 14]], 6) + line([[172, TOP - 24], [186, 14]], 6) + circ(172, TOP - 36, 8)) + zapW(186, 10),
    3: () => yard(2) + box(110, 180, 70, true) + rect(186, 106, 26, 18, PAPER, 2) + zapW(172, 4) + halo(person(172, "panic", { ground: TOP })) + halo(mini(200, 108, 0.7, "sit")),
    4: () => paper() + rect(0, 24, W, 6) + [60, 150, 240].map((x) => rect(x, 38, 74, 50, PAPER, 4) + poly([[x + 3, 86], [x + 22, 60], [x + 42, 78], [x + 58, 64], [x + 71, 86]])).join("") + floorBoards() + rect(136, 116, 90, 8) + rect(132, 82, 8, 58) + P(166, "sit", false, G - 14) + rect(196, 102, 34, 14, RED, 2.6) + line([[202, 109], [224, 109]], 2, PAPER) + cop(268, "reach", true) + slip(236, 78, 8, 1.1),
    5: () => skyHatch() + K.moon(300, -80) + rails() + rect(84, 22, 200, 104, INK) + rect(94, 32, 180, 86, PAPER) + [[112, 44], [146, 44], [180, 44], [214, 44], [248, 44]].map(([x, y]) => line([[x, 34], [x, y]], 2) + line([[x, y], [x, y + 6]], 2) + path(`M${x} ${y + 4} q10 12 0 24 q-10 -12 0 -24 Z M${x} ${y + 26} l-7 8 l14 0 Z`, INK, 1.4, PAPER) + circ(x + 2, y + 11, 1.3, PAPER)).join("") + halo(line([[152, 108], [198, 108]], 9) + line([[198, 107], [238, 107]], 8) + circ(140, 107, 8)) + [[128, 84], [176, 86], [226, 82]].map(([x, y]) => [0, 60, 120].map((a) => rot(a, x, y, line([[x - 6, y], [x + 6, y]], 2.2, RED))).join("")).join("") + X(140, 107),
    6: () => yard(2) + box(120, 170) + zapW(208, 6) + halo(line([[196, TOP - 26], [196, TOP - 6]], 8) + line([[196, TOP - 6], [190, TOP]], 7) + line([[196, TOP - 6], [202, TOP]], 7) + line([[196, TOP - 24], [184, TOP - 40]], 6) + circ(198, TOP - 37, 8)) + P(88, "urge", false, 148) + bubble(96, 48, circ(88, 48, 2.6) + circ(96, 48, 2.6) + circ(104, 48, 2.6), 1, 36, 20) + word(222, 52, "?", 20),
    7: () => yard(-20) + M.boxcar(-20, G + 2, 180, 78) + M.boxcar(196, G + 2, 180, 78) + rect(152, G - 16, 50, 7) + halo(person(178, "panic", { ground: 148 })) + arrow(230, 48, 200, 48, RED, 4) + burst(196, 112, 11, 5, 8, RED),
    8: () => skyHatch() + K.moon(300, -80) + rails() + box(250, 150) + rect(-4, 139, 222, 50) + gust([[206, 84, 30], [196, 98, 38], [208, 112, 28]]) + halo(line([[122, 136], [160, 136]], 9) + line([[160, 135], [194, 137]], 8) + line([[126, 134], [136, 124]], 6) + circ(111, 133, 8)) + [98, 126, 146, 168, 188].map((x) => [-5, 0, 5].map((d) => line([[x, 150], [x + d, 138 - (d ? 0 : 4)]], 2.4)).join("")).join("") + zzz(122, 104),
  });

  // ---- 雙手放開騎車 ----
  const way = () => skyHatch(8, 60) + SW.guard() + SW.road();
  const bike = (x, arms, k = 1.05, y = G, a = 0) => halo(a ? rot(a, x, y - 20, SW.moto(x, y, k, arms)) : SW.moto(x, y, k, arms));
  const bareBike = (x, y, a = 0, k = 1) => at(x, y, k, rot(a, 0, 0, circ(-25, -13, 13) + circ(27, -13, 13) + SW.ring(-25, -13, 7) + SW.ring(27, -13, 7) + path("M-32 -30 L-4 -28 L10 -34 L18 -26 L6 -12 L-14 -12 Z", RED, 2.5) + line([[27, -13], [15, -40], [22, -43]], 4)));
  const rider = (x, y, a) => fly(x, y, a);
  add("s14_nohands_moto", [182, 1.2], {
    0: () => way() + bareBike(232, 134, -28) + rider(150, 78, -20) + dash("M176 62 Q200 40 222 74") + clock(120, 40, 24, 0, 13) + word(262, 72, "?", 20),
    1: () => way() + bareBike(238, G) + rider(136, 74, -60) + gust([[166, 62, 26], [170, 76, 34], [162, 90, 24]]) + dash("M214 76 Q184 40 150 52"),
    2: () => plankWall() + floorBoards() + rect(110, 112, 150, 10, PAPER, 3) + rect(104, 78, 9, 62) + rect(254, 100, 8, 40) + halo(circ(132, 98, 8) + line([[142, 104], [190, 106]], 9) + line([[190, 106], [226, 84]], 7.5)) + line([[202, 98], [234, 78]], 15, PAPER) + line([[202, 98], [234, 78]], 11, INK) + line([[202, 98], [234, 78]], 8, PAPER) + line([[234, 16], [234, 76]], 2) + word(176, 56, "4″", 24) + line([[146, 104], [176, 92]], 12, INK) + line([[148, 103], [175, 92]], 7.5, PAPER),
    3: () => way() + bike(196, "loose", 1.05, 128, 16) + burst(228, 114, 18, 9, 10, RED) + rot(20, 246, 108, rect(228, 104, 40, 7, PAPER, 2.2)) + gust([[112, 98, 26], [104, 112, 34]]),
    4: () => way() + [[150, 24, "2"], [180, 40, "1"], [210, 16, "3"]].map(([x, h, t]) => rect(x - 15, G - h, 30, h, t === "1" ? RED : PAPER, 2.6) + word(x - 5, G - 6, t, 17, t === "1" ? PAPER : INK)).join("") + path("M166 78 L194 78 Q192 98 180 98 Q168 98 166 78 Z M180 98 L180 100", RED, 2.6).replace(RED, PAPER) + X(180, 84) + bareBike(268, G, 78, 0.9) + down(76),
    5: () => way() + bike(182, "off", 1.15) + arrow(216, 58, 204, 78) + word(222, 62, "10", 20, RED) + burst(262, 112, 15, 7, 9, RED) + gust([[104, 84, 26], [96, 98, 34]]) + zz(168, 100),
    6: () => way() + rect(218, 52, 130, 76, INK) + rect(222, 58, 30, 30, PAPER, 2) + rect(218, 104, 14, 9, RED, 1.8) + [240, 300].map((x) => circ(x, 130, 12, INK, 1.6, PAPER) + circ(x, 130, 4, PAPER)).join("") + bike(150, "wide", 1.1) + burst(208, 100, 18, 9, 10, RED) + rays(222, 40),
    7: () => way() + bike(176, "off", 1.15) + ell(198, 62, 7, 5, RED, 2) + line([[198, 57], [198, 67]], 1.6) + [[193, 56], [203, 56], [193, 69], [204, 69]].map(([x, y]) => line([[x, y], [x + (x < 198 ? -3 : 3), y + (y < 60 ? -4 : 4)]], 1.8)).join("") + halo(line([[176, 82], [190, 70]], 5.5) + line([[172, 82], [176, 66]], 5.5)) + word(116, 60, "90", 24) + gust([[104, 90, 28], [98, 104, 34]]),
    8: () => way() + rect(262, 58, 110, 70, INK) + rect(266, 64, 28, 26, PAPER, 2) + [282].map((x) => circ(x, 130, 12, INK, 1.6, PAPER) + circ(x, 130, 4, PAPER)).join("") + ringing(250, 84, -1) + bike(160, "grip", 1.1, G, -14) + rot(40, 226, 60, ell(226, 60, 11, 8, PAPER, 3) + line([[226, 68], [226, 78]], 3)) + burst(238, 72, 9, 4, 8, RED),
  });

  // ---- 大鯰魚 ----
  const bank = (x0 = 190) => skyHatch(8, 118) + sun(300, -60, 15) + ground() + M.river(x0);
  const cat = (x, y, k = 0.86, f = -1, a = 0) => rot(a, x, y, `<g transform="translate(${x} ${y}) scale(${k * f} ${k})">${M.catfish(0, 0)}</g>`);
  const rod = (x, y, a = 0) => rot(a, x, y, line([[x, y], [x, y - 62]], 3.6) + circ(x + 4, y - 12, 4.5, RED, 1.8));
  add("giant_catfish", [182, 1.18], {
    0: () => bank(120) + cat(238, 112, 0.9) + cord("M148 74 Q170 70 194 100", 2.2) + halo(rot(-70, 140, 82, person(140, "fly", { ground: 110 }))) + rays(120, 60) + rays(132, 52),
    1: () => bank(210) + P(130, "panic") + burst(114, 80, 8, 4, 7, RED) + rod(206, 84, 50) + dash("M160 132 Q170 96 200 84") + cord("M250 48 Q276 70 280 122", 1.8) + cat(296, 128, 0.6) + poly([[154, G], [160, G - 8], [168, G]], INK) + [[150, 128], [170, 126]].map(([x, y]) => circ(x, y, 2.6)).join(""),
    2: () => bank(116) + cat(246, 114, 0.8) + cord("M206 108 Q190 90 176 84 q-12 -12 -4 -16 q10 0 2 14 q-8 8 -18 2", 2.6) + halo(line([[160, 88], [136, 100]], 6) + line([[136, 100], [112, 112]], 8.5) + line([[112, 112], [88, 108]], 7) + line([[112, 112], [90, 122]], 7) + circ(146, 92, 8)) + gust([[70, 96, 20]]) + path("M100 122 q8 -7 15 0 t15 0", "none", 2.6),
    3: () => bank(210) + M.bigTree(174) + halo(person(146, "panic")) + [0, 1, 2].map((i) => line([[138, 104 + i * 5], [154, 102 + i * 5]], 2.4, RED)).join("") + cord("M154 106 L166 104 M184 104 Q206 104 236 120", 2.4) + cat(276, 124, 0.7) + clock(108, 54, 120, 0, 14) + arrow(214, 84, 242, 84),
    4: () => bank(210) + M.bigTree(168) + halo(person(146, "stand")) + X(146, 84) + [0, 1, 2, 3].map((i) => line([[136, 94 + i * 6], [182, 91 + i * 6]], 3, RED)).join("") + cord("M182 100 Q212 92 268 118", 2.4) + rod(226, 78, 66) + gust([[196, 58, 22], [190, 68, 18]]) + cat(286, 126, 0.66) + poly([[106, G], [112, G - 8], [120, G]], INK),
    5: () => bank(214) + M.bigTree(172) + P(146, "sit") + zzz(118, 78) + rod(158, 126, 58) + cord("M212 94 Q222 116 214 128 Q230 136 244 130", 1.8) + dash("M262 126 Q290 116 330 122") + [[250, 104], [278, 100]].map(([x, y]) => path(`M${x} ${y} q8 -6 15 0`, "none", 2)).join(""),
    6: () => skyHatch(8, 80) + sun(300, -60, 15) + K.water(92, 0, W, 170) + rect(0, 98, W, 80, INK) + path("M0 98 q8 -7 15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0", "none", 2, PAPER) + invert(person(134, "panic", { ground: 128 })) + line([[126, 100], [142, 100]], 4, RED) + path("M142 100 Q170 108 200 122", "none", 2, PAPER) + invert(cat(238, 126, 0.72)) + poly([[288, 142], [288, 122], [302, 108], [316, 122], [316, 142]], PAPER) + rect(298, 128, 9, 14, INK),
    7: () => skyHatch(8, 80) + sun(300, -60, 15) + ground() + path("M96 140 L128 112 L360 112 L360 180 L96 180 Z", INK) + path("M128 112 q8 -7 15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0", INK, 2) + [0, 1, 2, 3].map((i) => circ(76 + i * 27, 104 - (i ? 4 : -28) + (i ? 2 : 0), 0.1)).join("") + [[92, 126, 0], [122, 106, 14], [152, 104, 26]].map(([x, y, a]) => line([[x, y + 8], [x + a * 0.4, y - 18]], 3)).join("") + halo(line([[206, 112], [198, 84]], 6) + line([[218, 112], [226, 86]], 6)) + halo(rod(240, 104, 24)) + bubbles(204, 132) + word(170, 72, "5", 26, RED),
    8: () => bank(96) + cat(212, 116, 1.05, 1) + halo(person(118, "panic", { ground: 134 })) + path("M96 128 q8 -7 15 0 t15 0 t15 0", "none", 2.6) + cord("M126 104 Q140 124 148 116", 2) + word(136, 64, "?", 22) + arrow(270, 74, 226, 74),
  }, { 1: [196, 1.12], 5: [186, 1.15], 4: [194, 1.12], 3: [194, 1.12] });
})(window);
