/**
 * 落選結局第二批：主線第 11～20 題（烤肉在 woodcut-fate.js）
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, G, line, at, skyHatch, sun, ground, person, bench, car, burst, zz, droppedPhone } = K;
  const { rot, poly, rect, circ, path, mini, pines, moon, rails, train } = K;
  const { add, halo, X, down, legs, dash, drop, flame: fire, night, rays, sitDead } = K.fate;
  const { P, flying, boots, cap, cop, slip, plank, hammer, ringing, bubbles, fish, bullet, dust } = K.fate;
  const M = K.major, SW = K.swords, H = K.history, { smoke, bath, bather, bolt, tub, stool } = K.wands;

  // ---- 這一批共用的 ----
  const mirror = (x, s) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${s}</g>`;
  const shift = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;
  const clock = (x, y, h = -60, m = 0, r = 13) => circ(x, y, r, PAPER, 3) + rot(m, x, y, line([[x, y], [x, y - r * 0.7]], 2)) + rot(h, x, y, line([[x, y], [x, y - r * 0.45]], 2.6, RED));
  const phoneIn = (x, y, a = 0, k = 1) => rot(a, x, y, at(x, y, k, rect(-6, -10, 12, 20, PAPER, 2.4) + line([[-3, 6], [3, 6]], 1.2)));
  const cloud = (x, y, k = 1) => at(x, y, k, path("M-36 8 Q-44 -6 -24 -8 Q-16 -22 2 -15 Q18 -24 26 -8 Q44 -6 36 8 Z", PAPER, 2.8));
  // 躺平伸出來的兩條腿（人在車底下）
  const shins = (x, y = G, f = -1) => halo(line([[x, y - 9], [x + 24 * f, y - 9], [x + 28 * f, y - 19]], 7.5) + line([[x, y - 3], [x + 26 * f, y - 3], [x + 33 * f, y - 12]], 7.5));

  // ---- 動物園 ----
  const zoo = () => skyHatch() + sun(90, -70, 16) + ground() + K.woodRail(82) + K.mesh(188, 212);
  const lion = (dx = -14, awake = true) => shift(dx, 0, K.lion(0, 0, awake));
  const lionBack = (dx = 0, awake = false) => mirror(290 + dx / 2, K.lion(0, 0, awake)); // 屁股朝這邊
  add("c01_zoo_fence", [214, 1.25], {
    0: () => zoo() + lion(4) + P(150, "stand") + halo(person(228, "lower")) + ringing(214, 126, -1) + rays(256, 104),
    1: () => zoo() + lion() + P(148, "reach") + line([[176, 92], [214, 98]], 7.5) + phoneIn(134, 74, -12) + burst(134, 58, 15, 7, 9, RED) + rays(232, 96),
    2: () => zoo() + lionBack(-8) + zz(330, 84) + P(56, "phone") + P(112, "phone") + P(152, "phone") + [[92, 0], [94, 1], [91, 2], [95, 3], [92, 4]].map(([x, i]) => rot(i % 2 ? 6 : -5, x, 134 - i * 5, rect(x - 11, 131 - i * 5, 22, 7, PAPER, 1.8))).join(""),
    3: () => zoo() + lionBack(10, true) + dash("M150 96 Q170 28 214 40") + flying(228, 72, 60) + ringing(200, 74, -1) + ringing(200, 74) + rays(320, 96),
    4: () => zoo() + mirror(300, K.lion(0, 0, true)) + halo(line([[182, 92], [150, 84]], 7.5) + line([[150, 84], [120, 72]], 7.5) + line([[150, 84], [118, 92]], 7.5) + line([[176, 92], [216, 104], [246, 108]], 7.5) + line([[172, 90], [186, 74]], 7.5) + circ(190, 88, 8)) + [[104, 70], [98, 82], [104, 96]].map(([x, y]) => line([[x, y], [x - 16, y]], 2.4)).join(""),
    5: () => zoo() + halo(shift(-84, 6, rot(72, 330, 135, K.lion(0, 0, true)))) + P(142, "stand") + drop(128, 76) + path("M186 40 l-12 6 M184 52 l-13 -1", "none", 2.6),
    6: () => zoo() + lion(20) + clock(152, 58, 90, 0, 16) + ringing(166, 58) + ringing(138, 58, -1) + path(`M192 ${G - 18} L250 ${G - 18} L242 ${G} L200 ${G} Z`, RED, 2.6) + halo(person(220, "sit", { ground: G - 14 })) + path(`M192 ${G - 18} L250 ${G - 18} L242 ${G} L200 ${G} Z`, RED, 2.6) + dash("M176 72 Q206 40 218 70") + cop(120, "stand"),
    7: () => zoo() + lion() + P(152, "reach") + line([[182, 92], [214, 98]], 7.5) + cop(86, "drink") + [[106, 84, 5], [117, 80, 7], [130, 78, 5]].map(([x, y, r]) => circ(x, y, r, PAPER, 2.2)).join("") + rays(232, 96),
    8: () => zoo() + lion(2) + P(144, "sit") + [122, 136, 150].map((x) => circ(x, 78, 3.4)).join("") + [226, 240, 254].map((x) => circ(x, 82, 3.4)).join("") + clock(96, 62, 180, 0, 14),
  }, { 2: [190, 1.12], 6: [200, 1.2], 7: [196, 1.2], 8: [200, 1.2] });

  // ---- 靶場 ----
  const range = () => skyHatch() + sun(90, -80, 16) + ground() + SW.target(318);
  const gunL = (x, y, k = 1, a = 0) => `<g transform="translate(${x} ${y}) scale(${-k} ${k})">${SW.gun(0, 0, 1, a)}</g>`; // 槍口朝左
  const rod = (x0, y0, x1, y1) => line([[x0, y0], [x1, y1]], 4) + circ(x0, y0, 4.4, RED, 2);
  const muff = (x, y, a = 0) => rot(a, x, y, path(`M${x - 11} ${y} Q${x - 11} ${y - 16} ${x} ${y - 16} Q${x + 11} ${y - 16} ${x + 11} ${y}`, "none", 3) + rect(x - 15, y - 3, 8, 11, RED, 2) + rect(x + 7, y - 3, 8, 11, RED, 2));
  add("s12_barrel_peek", [176, 1.2], {
    0: () => range() + bench(196, 80) + gunL(226, G - 50, 0.95) + smoke(196, 74, 2) + dash("M188 92 L148 66") + bullet(136, 60, 205, 0.9) + boots(118) + muff(104, 62, -30) + person(60, "panic"),
    1: () => range() + bench(196, 80) + gunL(226, G - 50, 0.95) + burst(192, 86, 16, 8, 9, RED) + rod(82, 56, 144, 70) + dash("M148 71 L188 84") + bullet(164, 77, 193, 0.8) + down(122),
    2: () => range() + bench(196, 80) + at(222, 86, 1, path("M4 -7 L28 -7 L28 2 L6 4 Z", RED, 2.5) + path("M8 2 L18 2 L24 20 L12 20 Z", RED, 2.5) + path("M4 -5 Q-14 -22 -26 -14 M4 -2 Q-18 -6 -30 2 M4 2 Q-14 14 -26 12", "none", 4.6)) + burst(190, 84, 13, 6, 8, RED) + bullet(176, 64, 200, 0.8) + bullet(170, 102, 165, 0.8) + flying(106, 80, -60),
    3: () => range() + bench(178, 104) + [188, 202, 216, 230, 244].map((x) => rot(-90, x, G - 42, bullet(x, G - 42, 0, 0.75))).join("") + rect(256, G - 41, 24, 8, PAPER, 2.2) + sitDead(136, G) + gunL(166, 104, 0.7, 20) + bullet(142, 58, 215, 1) + rays(142, 58),
    4: () => skyHatch() + sun(90, -80, 16) + ground() + [[262, 0], [298, 0], [280, 1], [316, 1]].map(([x, r]) => path(`M${x - 18} ${G - r * 17} Q${x - 20} ${G - 17 - r * 17} ${x} ${G - 17 - r * 17} Q${x + 20} ${G - 17 - r * 17} ${x + 18} ${G - r * 17} Z`, PAPER, 2.6)).join("") + burst(258, G - 9, 12, 6, 8, RED) + dash(`M206 ${G - 8} L244 ${G - 9}`) + halo(line([[96, G - 5], [146, G - 6]], 7.5) + line([[146, G - 6], [172, G - 4]], 6) + circ(156, G - 10, 8)) + SW.gun(192, G - 9, 0.6) + halo(person(120, "kneel", { ground: G - 7 })) + cap(124, G - 53) + rect(52, 42, 34, 84, PAPER, 3) + Array.from({ length: 11 }, (_, i) => line([[58, 50 + i * 7], [80, 50 + i * 7]], 1.6)).join(""),
    5: () => skyHatch() + sun(90, -80, 16) + ground() + SW.target(252) + circ(252, G - 62, 3.4, PAPER, 1.4) + rays(252, G - 74) + cop(180, "urge", true) + P(108, "stand", true) + [[92, 120], [88, 108], [94, 132]].map(([x, y]) => line([[x + 36, y], [x + 26, y]], 2)).join("") + slip(140, 62, 8, 1),
    6: () => range() + bench(206, 74) + P(134, "drink") + gunL(172, 74, 0.95, 12) + ringing(182, 72) + ringing(158, 60, -1) + burst(146, 74, 13, 6, 8, RED) + X(134, G - 56),
    7: () => range() + bench(206, 74) + gunL(230, 88, 0.95) + burst(200, 84, 15, 7, 9, RED) + rect(76, 40, 9, 100) + rod(82, 66, 150, 72) + path("M100 60 L116 60 Q122 60 121 66 L119 78 L99 78 Z", RED, 2.4) + line([[104, 60], [103, 52]], 5, RED) + line([[110, 60], [110, 50]], 5, RED) + line([[116, 61], [117, 52]], 5, RED) + dash("M154 74 L188 82") + down(130),
    8: () => range() + P(70, "panic") + at(196, 84, 2.1, path("M-40 -9 Q-22 -17 -6 -9 L24 -9 L28 -4 L28 2 L34 22 L21 22 L15 6 L-6 6 Q-22 14 -40 5 Z", RED, 2) + path("M-38 -5 L-4 -5 L-4 2 L-38 2 Z", PAPER, 1.2)) + bullet(134, 82, 180, 1.2) + bullet(164, 82, 180, 1.2) + path("M150 62 l6 -14 l5 8 l7 -14 M144 106 l4 12 l7 -7 l4 12", "none", 3.4) + burst(108, 82, 12, 6, 8, PAPER),
  }, { 8: [186, 1.15], 4: [170, 1.15] });

  // ---- 跟火車比膽量 ----
  const track = (x = 90) => skyHatch(8, 100) + moon(x, 38) + rails();
  const R = (x, pose, flip) => P(x, pose, flip, 138);
  const loud = (x, y, n = 3) => Array.from({ length: n }, (_, i) => path(`M${x - i * 10} ${y - 12 - i * 6} Q${x - 9 - i * 13} ${y} ${x - i * 10} ${y + 12 + i * 6}`, "none", 2.8)).join("");
  add("c04_train_chicken", [180, 1.15], {
    0: () => track() + train(166) + burst(162, 110, 16, 8, 9, PAPER) + shift(0, -2, boots(118)) + clock(120, 74, 0, 72, 15) + R(56, "panic") + loud(150, 92, 2),
    1: () => track() + train(206) + halo(person(176, "urge", { ground: 138, flip: true })) + loud(200, 96, 1) + R(98, "phone") + circ(111, 58, 3, RED) + path("M82 76 l-12 -6 M82 86 l-13 0", "none", 2.4) + R(54, "phone"),
    2: () => track() + train(176) + ringing(84, 86, -1) + ringing(104, 86, -1) + dash("M112 122 Q134 66 164 84") + halo(rot(34, 160, 96, person(160, "ears", { ground: 124 }))) + burst(182, 88, 15, 7, 9, RED),
    3: () => track() + train(206) + halo(rot(-82, 150, 112, person(150, "fly", { ground: 138 }))) + [[112, 130], [128, 126], [186, 130], [98, 122]].map(([x, y]) => drop(x, y, 0.9)).join("") + path("M168 128 q16 -4 22 -18", "none", 2.6) + loud(200, 90, 1) + R(60, "panic"),
    4: () => track(280) + train(234) + [70, 98].map((x) => R(x, "stand")).join("") + poly([[116, 160], [150, 118], [212, 118], [232, 160]], PAPER, 3) + halo(rot(-130, 142, 118, person(142, "sit", { ground: 134 }))) + path("M200 104 q-14 -16 -28 0 t-26 6", "none", 2.4) + slip(178, 66, 70, 1.1) + slip(204, 56, 100, 1.1),
    5: () => track() + train(142) + halo(line([[116, 90], [116, 112]], 7.5) + line([[116, 112], [109, 138]], 7.5) + line([[116, 112], [123, 138]], 7.5) + line([[116, 94], [96, 88], [84, 82]], 7.5) + line([[116, 94], [134, 88]], 7.5) + circ(116, 82, 8)) + line([[112, 81], [115, 82.5]], 1.6, PAPER) + line([[118, 82.5], [121, 81]], 1.6, PAPER) + loud(96, 104, 3) + [104, 128].map((x) => path(`M${x} 136 l-3 -5 l5 -4 l-4 -5`, "none", 2)).join("") + burst(140, 92, 10, 5, 7, RED),
    6: () => track() + train(200) + halo(line([[128, 100], [156, 108]], 7.5) + line([[156, 108], [144, 122], [158, 136]], 7.5) + line([[156, 108], [168, 122], [180, 134]], 7.5) + line([[128, 102], [124, 134]], 7.5) + line([[132, 102], [134, 134]], 7.5) + circ(118, 96, 8)) + [[168, 104], [178, 112], [154, 128]].map(([x, y]) => path(`M${x} ${y} l5 -6 l1 6 l5 -6`, "none", 2.2, RED)).join("") + clock(86, 72, 0, 72, 13),
    7: () => track() + train(210) + halo(person(166, "lower", { ground: 138, flip: true })) + halo(line([[160, 70], [128, 66]], 7.5) + line([[128, 66], [100, 56]], 7.5) + line([[128, 66], [100, 76]], 7.5) + line([[156, 70], [186, 60]], 7.5) + line([[156, 70], [188, 74]], 7.5) + circ(170, 64, 8)) + dash("M64 128 Q78 80 98 66") + [[92, 54], [88, 68]].map(([x, y]) => line([[x, y], [x - 16, y + 2]], 2.4)).join(""),
    8: () => track() + cop(130, "pat") + halo(line([[166, 74], [166, 98]], 7.5) + line([[166, 98], [158, 116], [150, 122]], 7.5) + line([[166, 98], [176, 114], [170, 124]], 7.5) + line([[166, 78], [156, 92]], 7.5) + line([[166, 78], [178, 92]], 7.5) + circ(166, 64, 8)) + line([[148, 78], [160, 70]], 7.5) + [[118, 72], [108, 66]].map(([x, y]) => circ(x, y, 2.6)).join("") + ringing(116, 76, -1) + slip(204, 78, 10, 1.4) + R(262, "panic") + R(290, "panic"),
  });

  // ---- 漲潮的沙灘 ----
  const shore = () => skyHatch(8, 92) + moon(92, 0);
  const tide = (y) => K.water(y, 0, W, 180);
  const beach = (y = 116) => path(`M-6 180 L-6 ${y} L200 ${y} Q236 ${y + 6} 246 ${y + 24} T270 180 Z`, PAPER, 3.4);
  const beam = (x, y) => poly([[x, y], [x - 60, y - 16], [x - 60, y + 14]], PAPER, 2);
  add("p14_tide_park", [184, 1.18], {
    0: () => shore() + rot(9, 186, 96, car(130, 122)) + tide(100) + M.parkSign(94, 142) + rect(80, 124, 30, 40) + dash("M176 74 Q216 52 256 74") + bubbles(258, 118, 3) + path("M250 66 l8 8 l-10 4", "none", 2.6) + path("M96 124 q10 -5 20 0", "none", 1.6, PAPER),
    1: () => shore() + halo(person(196, "sit", { ground: 104 })) + tide(82) + K.invert(shift(0, 8, car(140, 140))) + bubbles(270, 124, 3) + fish(100, 118) + fish(306, 106, -1),
    2: () => shore() + tide(104) + rot(-7, 250, 92, car(204, 112)) + rect(196, 106, 164, 50) + path("M190 108 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0", "none", 2.4, PAPER) + beam(206, 94) + rect(-6, 112, 150, 60, INK) + line([[-6, 112], [144, 112]], 4, PAPER) + line([[10, 124], [130, 124]], 2, PAPER) + P(110, "reach", false, 112) + phoneIn(90, 66, 10) + circ(128, 128, 6, RED, 2) + circ(142, 128, 6, RED, 2),
    3: () => shore() + M.crag(272, 60, 44) + tide(112) + car(140, 128) + rect(134, 118, 128, 40) + path("M136 118 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0", "none", 2.4, PAPER) + burst(256, 96, 16, 8, 9, RED) + [[136, 104], [126, 94], [120, 108], [112, 98]].map(([x, y]) => drop(x, y, 1.1)).join("") + [88, 98].map((y) => line([[104, y], [84, y]], 2.4)).join(""),
    4: () => skyHatch(8, 112) + sun(270, 6, 20) + tide(126) + M.crag(168, 82, 50) + P(166, "sit", false, 84) + beach(136) + [[214, 126], [236, 130], [258, 134]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="3" fill="none" stroke="${PAPER}" stroke-width="2"/>`).join("") + rot(20, 100, 134, rect(84, 128, 30, 8, PAPER, 2)) + rays(166, 34),
    5: () => shore() + poly([[262, 180], [262, 104], [366, 96], [366, 180]], INK) + line([[262, 104], [366, 96]], 4, PAPER) + line([[284, 102], [284, 40], [266, 40]], 4) + poly([[266, 42], [246, 102], [282, 102]], PAPER, 1.4) + tide(110) + rect(262, 106, 98, 60) + line([[270, 118], [340, 116]], 2, PAPER) + halo(circ(118, 102, 8) + line([[118, 112], [118, 118]], 7.5) + line([[118, 114], [98, 100]], 7.5)) + path("M88 118 q10 -7 20 0 t20 0 t20 0", "none", 2.6, PAPER) + dash("M206 98 Q176 78 142 94") + path("M150 84 l-9 10 l13 4", "none", 2.4),
    6: () => shore() + tide(118) + poly([[-6, 180], [-6, 92], [152, 92], [250, 150], [250, 180]], INK) + line([[-6, 92], [152, 92], [250, 150]], 4, PAPER) + M.parkSign(112, 92) + rot(32, 218, 116, car(168, 124)) + [[266, 104], [280, 92], [292, 108], [276, 118]].map(([x, y]) => drop(x, y, 1.2)).join("") + dash("M150 82 Q172 84 186 96") + line([[128, 100], [146, 100]], 2, PAPER),
    7: () => shore() + tide(122) + car(110, 132) + rect(100, 124, 130, 30) + path("M104 124 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0", "none", 2.4, PAPER) + halo(person(160, "phone", { ground: 92 })) + path("M366 170 L200 150 Q256 130 250 78 Q240 40 192 46 Q232 6 290 26 Q340 44 366 100 Z", INK, 3, PAPER) + path("M262 130 Q286 92 268 54 M300 136 Q318 96 300 50", "none", 2.4, PAPER) + [[196, 54, 7], [206, 42, 8], [220, 32, 8], [190, 66, 5]].map(([x, y, r]) => circ(x, y, r, PAPER, 2.4)).join(""),
    8: () => shore() + tide(126) + poly([[-6, 180], [-6, 116], [246, 116], [268, 180]], INK) + line([[-6, 116], [246, 116]], 4, PAPER) + M.parkSign(96, 116) + car(134, 114) + rays(190, 66) + [[136, 84], [244, 82], [214, 62]].map(([x, y]) => burst(x, y, 9, 3, 4, PAPER)).join("") + P(70, "pat", false, 116) + [[154, 130], [172, 130]].map(([x, y]) => circ(x, y, 6, RED, 2)).join("") + drop(148, 104, 0.8) + drop(232, 104, 0.8),
  }, { 7: [196, 1.08], 2: [180, 1.1], 5: [184, 1.1] });

  // ---- 飛越海峽 ----
  const coast = (x0 = 250) => skyHatch(8, 110) + sun(300, -70, 15) + H.sea(x0) + ground();
  const open = () => skyHatch(8, 110) + sun(300, -80, 15) + H.sea(-20) + rect(0, 139, W, 40);
  const cords = (x, y0, y1, a, b) => [-1, 1].map((s) => line([[x + s * a, y0], [x + s * b, y1]], 2)).join("");
  const trunk = (x, y, r) => rect(x - 15, y - 18, 30, 18, r ? RED : PAPER, 2.6) + line([[x - 7, y - 18], [x - 7, y]], 2) + line([[x + 7, y - 18], [x + 7, y]], 2) + line([[x - 5, y - 18], [x - 5, y - 22], [x + 5, y - 22], [x + 5, y - 18]], 2);
  const logs = (x, y) => [[0, 0], [11, 0], [5.5, -9]].map(([a, b]) => circ(x + a, y + b, 5, PAPER, 2.2)).join("");
  const puffy = (x, y, r) => H.gasBall(x, y, r);
  add("x03_channel", [180, 1.35], {
    0: () => open() + puffy(180, 60, 32) + fire(180, 100, 1) + cords(180, 88, 112, 20, 18) + mini(168, 122, 0.6, "panic") + mini(192, 122, 0.6, "panic") + H.basket(180, 108, 48) + fire(158, 62, 0.8) + burst(202, 76, 12, 5, 8, RED),
    1: () => open() + puffy(180, 48, 28) + H.fireBag(180, 88, 18, 14) + cords(180, 96, 116, 10, 24) + [158, 180, 202].map((x) => mini(x, 128, 0.62, x === 202 ? "pat" : "stand", { flip: x === 202 })).join("") + H.basket(180, 114, 70) + fire(180, 74, 0.6) + [[136, 128], [226, 128]].map(([x, y]) => drop(x, y, 1)).join("") + path("M128 112 l0 14 l-4 -5 M128 126 l4 -5 M236 112 l0 14 l-4 -5 M236 126 l4 -5", "none", 2.4),
    2: () => coast() + puffy(176, 30, 28) + fire(176, 62, 0.8) + cords(176, 56, 72, 16, 16) + mini(176, 82, 0.6, "lower") + H.basket(176, 70, 42) + line([[196, 78], [214, 96]], 2.6) + halo(line([[214, 106], [218, 122]], 6) + line([[218, 122], [212, 136]], 6) + line([[218, 122], [226, 135]], 6) + line([[214, 108], [212, 94]], 5) + circ(222, 100, 6.4)) + path("M212 95 Q222 87 233 95 Z", INK, 2) + P(92, "panic") + rect(106, G - 9, 12, 9),
    3: () => skyHatch(8, 110) + sun(90, -70, 15) + H.sea(-20) + rect(0, 139, W, 40) + poly([[262, 122], [276, 96], [310, 88], [366, 84], [366, 122]], PAPER, 3) + H.fireBag(130, 62, 30, 34) + cords(130, 82, 108, 14, 16) + rot(14, 130, 112, H.basket(130, 102, 44)) + halo(circ(208, 108, 8) + line([[202, 118], [216, 112], [228, 98], [238, 104]], 7)) + rect(-10, 118, 380, 60) + [[186, 122], [206, 127], [232, 122]].map(([x, y]) => path(`M${x} ${y} q5 -6 10 0 t10 0`, "none", 2, PAPER)).join("") + dash("M222 104 L256 104") + smoke(122, 104, 1),
    4: () => coast() + path(`M112 ${G} Q104 104 132 98 Q150 84 172 100 Q200 88 208 108 Q226 120 218 ${G} Z`, PAPER, 3.2) + path("M132 110 Q146 122 140 138 M170 104 Q164 122 176 138 M196 108 Q202 122 194 138", "none", 1.8) + H.basket(164, G - 18, 50) + trunk(96, G) + trunk(96, G - 18, true) + trunk(238, G) + trunk(238, G - 18) + P(62, "stand") + H.noble(278, "urge", { flip: true }) + smoke(158, 92, 2),
    5: () => open() + at(196, 56, 1, rot(-12, 0, 0, H.fireBag(0, 0, 28, 32) + cords(0, 20, 44, 14, 14) + mini(0, 58, 0.55, "panic") + H.basket(0, 44, 36))) + path("M84 92 Q104 40 138 62 Q160 82 128 90 Q104 88 118 62", "none", 2.4).replace("/>", ' stroke-dasharray="5 6"/>') + [[252, 54], [262, 66], [250, 78]].map(([x, y]) => path(`M${x} ${y} l34 0 q10 -1 8 -8 q-4 -6 -9 0`, "none", 2.4)).join(""),
    6: () => skyHatch(8, 110) + sun(90, -10, 22) + puffy(196, 54, 24) + cords(196, 74, 92, 13, 12) + mini(196, 104, 0.55, "lower") + H.basket(196, 90, 32) + cloud(120, 122, 1.3) + cloud(226, 134, 1.5) + cloud(310, 122, 1.1) + cloud(170, 146, 1.6) + cloud(60, 144, 1.5) + path("M236 78 l0 -24 l-6 8 M236 54 l6 8", "none", 3, RED) + [184, 192, 200, 208].map((x) => poly([[x - 2.6, 107], [x + 2.6, 107], [x, 116]], PAPER, 1.4)).join(""),
    7: () => skyHatch(8, 110) + sun(300, -70, 15) + H.sea(-20) + rect(0, 139, W, 40) + path("M150 40 Q140 16 170 28 Q182 10 200 28 Q224 20 216 44 Q206 52 194 66 L170 66 Q160 52 150 40 Z", PAPER, 3) + path("M164 36 Q176 44 178 62 M200 34 Q190 46 188 62", "none", 1.8) + cords(182, 66, 92, 11, 18) + line([[182, 66], [172, 84]], 2.4, RED) + line([[182, 66], [193, 84]], 2.4, RED) + mini(170, 104, 0.6, "pat") + mini(196, 104, 0.6, "pat", { flip: true }) + H.basket(182, 92, 50) + [140, 228].map((x) => [0, 1].map((i) => line([[x + i * 10, 46 + i * 12], [x + i * 10, 74 + i * 12]], 2.6)).join("")).join("") + [[158, 34], [212, 26]].map(([x, y]) => path(`M${x} ${y} q-6 -8 2 -14`, "none", 2.4)).join(""),
    8: () => coast() + puffy(236, 44, 24) + cords(236, 64, 80, 13, 12) + H.basket(236, 78, 32) + dash("M150 116 Q176 104 206 88") + H.noble(150, "pat") + line([[168, 78], [178, 92], [174, 104]], 2.6) + P(94, "stand") + path(`M82 ${G - 46} L106 ${G - 46} L112 ${G - 16} L94 ${G - 14} L77 ${G - 16} Z`, RED, 2.6) + line([[94, G - 44], [94, G - 18]], 2) + line([[84, G - 42], [66, G - 54]], 8, RED),
  }, { 2: [172, 1.15], 3: [190, 1.2], 4: [170, 1.2], 5: [180, 1.25], 6: [190, 1.25], 7: [182, 1.3], 8: [170, 1.2] });

  // ---- 車頂上 ----
  const ST = () => night(300) + rails();
  const top = 58;
  const mc = (x, pose, flip) => halo(mini(x, top, 0.72, pose, { flip }));
  const gust = (pts) => pts.map(([x, y, l]) => line([[x, y], [x + l, y]], 2.4)).join("");
  const low = (s) => shift(0, 26, s); // 車頂的戲往下移，矮手機才看得到
  const strip2 = () => rect(0, 150, W, 40);
  add("s09_train_surfing", [180, 1.3], {
    0: () => ST() + low(train(60) + SW.truss(132, 1, 22) + burst(140, 30, 15, 7, 9, RED) + at(192, top, 1, shift(-192, -G, boots(192))) + droppedPhone(240, 50, 80) + gust([[214, 24, 34], [222, 34, 26]])) + strip2(),
    1: () => ST() + low(train(60) + SW.truss(150, 1.1, 14) + rays(150, 28) + halo(mini(150, 58, 0.8, "panic")) + X(150, 13) + gust([[182, 26, 34], [188, 36, 26], [182, 46, 34]])) + strip2(),
    2: () => ST() + low(train(80) + mc(210, "sit") + rect(148, 6, 5, 134) + rect(139, 14, 23, 38, INK, 2) + circ(150.5, 24, 6, RED, 1.6) + circ(150.5, 41, 6, PAPER, 1.6) + burst(180, 36, 16, 8, 9, RED) + dash("M200 34 L188 35") + gust([[230, 24, 26], [234, 36, 22]])) + strip2(),
    3: () => ST() + low(rot(-3, 150, 100, train(40)) + halo(rot(64, 268, 34, mini(268, 58, 0.78, "fly"))) + gust([[150, 36, 60], [170, 24, 50], [160, 48, 58]]) + dash("M176 52 Q220 6 252 26") + smoke(80, 46, 2)) + strip2(),
    4: () => skyHatch(8, 100) + sun(300, -60, 16) + rails() + low(train(132) + halo(mini(220, top, 0.78, "panic"))) + rect(-6, 118, 128, 60, INK) + line([[-6, 118], [122, 118]], 4, PAPER) + [22, 42].map((x) => P(x, "phone", false, 118)).join("") + [62, 84, 106].map((x) => P(x, "urge", false, 118) + cap(x, 118 - 59)).join("") + strip2(),
    5: () => ST() + low(train(96) + mc(216, "sit") + rect(60, 22, 128, 12, INK, 2) + poly([[60, 22], [70, 6], [196, 6], [188, 22]], RED, 2.6) + rect(78, 30, 6, 110) + burst(200, 36, 14, 7, 8, PAPER) + path("M186 48 l12 0 M186 44 l0 8 M198 44 l0 8", "none", 1.8, PAPER)) + strip2(),
    6: () => ST() + low(train(80)) + rot(-5, 180, 80, `<rect x="104" y="30" width="152" height="94" rx="9" fill="${INK}" stroke="${PAPER}" stroke-width="4"/>` + rect(114, 38, 122, 78, PAPER) + rect(114, 96, 122, 20) + rect(126, 38, 11, 58) + line([[114, 46], [236, 46]], 7) + burst(150, 58, 14, 7, 8, RED) + rot(-40, 178, 72, mini(178, 92, 0.72, "fly")) + circ(226, 50, 5, RED) + circ(247, 77, 3.4, PAPER)) + strip2(),
    7: () => ST() + low(train(80) + SW.truss(130, 1, 20) + halo(line([[214, 54], [184, 53]], 6) + line([[214, 54], [240, 56]], 6) + line([[186, 53], [170, 58]], 5) + circ(178, 48, 6.4)) + path("M118 28 L142 28 L150 34 L142 40 L140 60 L118 60 L117 40 L108 34 Z", RED, 2.4) + gust([[188, 34, 34], [206, 24, 30]])) + strip2(),
    8: () => ST() + low(train(70) + halo(mini(228, top, 0.78, "reach", { flip: true })) + phoneIn(190, 28, -20, 0.9) + rays(190, 26) + halo(rot(-24, 160, 82, person(160, "fly", { ground: 118 }))) + [[134, 112], [150, 120], [168, 118]].map(([x, y]) => line([[x, y], [x - 4, y + 14]], 2.6, PAPER)).join("")) + strip2(),
  }, { 3: [206, 1.2], 4: [150, 1.2], 5: [170, 1.25], 6: [180, 1.15], 8: [186, 1.2] });

  // ---- 抽油煙管 ----
  const chef = (x, pose, flip, gy = 166) => P(x, pose, flip, gy) + path(`M${x - 9} ${gy - 62} L${x - 9} ${gy - 71} Q${x - 17} ${gy - 78} ${x - 8} ${gy - 82} Q${x} ${gy - 90} ${x + 8} ${gy - 82} Q${x + 17} ${gy - 78} ${x + 9} ${gy - 71} L${x + 9} ${gy - 62} Z`, PAPER, 2.4);
  const headDown = (x, y, k = 1) => halo(at(x, y, k, line([[0, -8], [0, -30]], 7.5) + line([[0, -30], [-5, -56]], 7.5) + line([[0, -30], [5, -56]], 7.5) + line([[0, -12], [-9, 2], [-7, 14]], 6) + line([[0, -12], [9, 2], [7, 14]], 6) + circ(0, 2, 8)));
  const footDown = (x, y) => halo(line([[x, y], [x, y + 22]], 7.5) + line([[x, y + 22], [x - 5, y + 48]], 7.5) + line([[x, y + 22], [x + 5, y + 48]], 7.5) + line([[x - 2, y + 4], [x - 10, y - 14], [x - 7, y - 30]], 6) + line([[x + 2, y + 4], [x + 10, y - 14], [x + 7, y - 30]], 6) + circ(x, y - 8, 8));
  const duct = () => { K.hasSun = true; return M.duct(); };
  const kitchen = () => rect(156, 128, 48, 5) + rect(160, 116, 40, 13, RED, 2);
  add("p06_chimney_burglar", [180, 1.12], {
    0: () => duct() + halo(line([[176, 62], [172, 92], [166, 104]], 7.5) + line([[184, 62], [188, 88], [198, 96]], 7.5)) + kitchen() + dash("M160 104 q-10 -4 -14 -14") + dash("M204 98 q10 -4 12 -14") + chef(98, "pat") + drop(150, 112, 0.8),
    1: () => duct() + footDown(180, 34) + [[158, 44], [162, 52], [202, 46], [198, 56]].map(([x, y]) => line([[x, y], [x + 3, y + 10]], 1.8)).join("") + kitchen() + rot(-6, 98, 126, rect(78, 112, 40, 26, PAPER, 3) + line([[84, 112], [98, 100], [112, 112]], 2) + line([[90, 118], [106, 132]], 4, RED) + line([[106, 118], [90, 132]], 4, RED)) + [[262, 108], [262, 118], [262, 128]].map(([x, y], i) => rot(i * 5 - 5, x, y, rect(x - 14, y - 5, 28, 10, PAPER, 2))).join("") + path("M284 96 L300 96 M284 96 L300 112 M284 96 L286 112", "none", 1.4),
    2: () => duct() + halo(line([[180, 40], [180, 62]], 7.5) + line([[180, 62], [176, 88]], 7.5) + line([[180, 62], [184, 88]], 7.5) + line([[180, 42], [172, 62]], 6) + line([[180, 42], [188, 62]], 6) + `<ellipse cx="180" cy="31" rx="10" ry="8" fill="${RED}"/>`) + [[136, 50, 1], [224, 50, -1]].map(([x, y, f]) => line([[x - 16 * f, y], [x, y]], 4, PAPER) + path(`M${x - 6 * f} ${y - 7} L${x + 3 * f} ${y} L${x - 6 * f} ${y + 7}`, "none", 4, PAPER)).join("") + [[162, 108, 7], [148, 114, 5], [200, 110, 6]].map(([x, y, r]) => circ(x, y, r, PAPER, 2.2)).join("") + kitchen(),
    3: () => { K.hasSun = true; const t = K.tall ? K.SKY : 8; return rect(0, t, W, 420, INK) + path(`M118 ${t} L166 ${t} L166 54 L250 54 L250 100 L118 100 Z`, PAPER) + headDown(142, 80) + burst(142, 98, 17, 8, 9, RED) + dash("M176 78 L236 78") + path("M228 70 L238 78 L228 86", "none", 2.6) + rect(222, 100, 60, 8, PAPER) + rect(196, 106, 160, 66, PAPER) + circ(252, 122, 12, INK) + circ(252, 122, 9, PAPER) + [0, 60, 120].map((a) => rot(a, 252, 122, line([[245, 122], [259, 122]], 3))).join("") + chef(300, "pat", true, 172) + [[70, 20], [64, 80], [90, 124], [200, 20]].map(([x, y]) => line([[x - 20, y], [x + 20, y]], 1.4, PAPER)).join(""); },
    4: () => duct() + headDown(180, 56).split(`r="8" fill="${INK}"`).join(`r="8" fill="${RED}"`) + [[214, 62, 3], [226, 52, 4.5]].map(([x, y, r]) => circ(x, y, r, PAPER)).join("") + path("M232 40 Q228 24 246 24 Q256 10 272 20 Q292 18 290 34 Q298 48 280 50 Q262 58 250 50 Q234 52 232 40 Z", PAPER) + line([[262, 50], [262, 30]], 3) + path("M255 37 L262 28 L269 37", "none", 3) + kitchen() + clock(98, 118, 150, 0, 14),
    5: () => duct() + headDown(180, 112) + dash("M180 128 L180 152") + rect(126, 156, 108, 12) + burst(180, 156, 14, 6, 8, RED) + rays(98, 142) + rays(262, 142) + [90, 106, 254, 270].map((x) => burst(x, 150, 8, 2.6, 4, PAPER)).join(""),
    6: () => duct() + halo(line([[178, 108], [167, 84]], 8.5) + line([[178, 108], [193, 86], [190, 50]], 7.5) + line([[181, 109], [201, 88], [200, 54]], 7.5) + line([[168, 86], [158, 64], [160, 44]], 6) + circ(166, 72, 8)) + line([[184, 50], [193, 48]], 6) + line([[194, 54], [204, 52]], 6) + kitchen() + chef(104, "pat") + dash("M124 100 L160 104") + chef(262, "stand"),
    7: () => skyHatch(8, 118) + sun(90, -60, 16) + ground() + rect(218, 58, 142, G - 58, PAPER, 3) + poly([[206, 62], [244, 26], [366, 26], [366, 62]], INK) + rect(236, 80, 40, G - 80, INK) + K.invert(person(256, "sit")) + [100, 116, 132, 148, 164, 180, 196, 212].map((x, i) => rot(8, x, G - 3, `<ellipse cx="${x}" cy="${G - 3 - (i % 2) * 5}" rx="6" ry="2.8" fill="${INK}"/>`)).join("") + cop(118, "lower") + cop(80, "stand") + circ(146, 112, 9, PAPER, 3) + line([[140, 118], [132, 114]], 3.4),
    8: () => duct() + halo(person(180, "panic", { ground: 150 })) + rect(142, 118, 76, 40, RED, 3) + rect(136, 114, 88, 7, PAPER, 2.6) + [[134, 1], [226, -1]].map(([x, f]) => path(`M${x + 8 * f} 128 q${-12 * f} 4 0 12`, "none", 3.4, PAPER)).join("") + rect(132, 156, 96, 10) + chef(98, "panic") + rot(24, 262, 152, rect(240, 149, 44, 6, PAPER, 2.4) + circ(262, 146, 4, RED, 2)) + rays(262, 138),
  });

  // ---- 車底下 ----
  const drive = () => skyHatch() + sun(60, 26, 15) + M.house() + ground();
  const crumbs = (x) => poly([[x - 14, G], [x - 9, G - 12], [x, G - 7], [x + 4, G]], PAPER, 2.2) + poly([[x + 6, G], [x + 12, G - 9], [x + 20, G]], PAPER, 2.2);
  const nut = (x, y) => poly([[x - 6, y], [x - 3, y - 5.5], [x + 3, y - 5.5], [x + 6, y], [x + 3, y + 5.5], [x - 3, y + 5.5]], RED, 2) + circ(x, y, 2, PAPER);
  const puff = (pts) => dust(pts);
  const mags = (x, n = 5, d = 0) => Array.from({ length: n }, (_, i) => rect(x - 19 + i * d, G - 5 - i * 5, 38, 5, i % 2 ? RED : PAPER, 2)).join("");
  add("cinder_block", [180, 1.15], {
    0: () => drive() + car(164, G + 7) + puff([[140, 130, 12], [160, 134, 10], [284, 130, 13], [300, 134, 9], [122, 136, 7]]) + M.wrench(106, 84, -40, 1.2) + nut(136, 66) + rays(136, 68) + [92, 108].map((x) => circ(x, G - 4, 5, RED, 2)).join(""),
    1: () => drive() + rot(-6, 220, G, car(164, G + 2)) + shins(172) + crumbs(192) + crumbs(272) + hammer(118, 100, 40) + [0, 1, 2, 3, 4, 5].map((i) => line([[92 + i * 8, 58], [92 + i * 8, 70]], 3)).join("") + burst(150, 92, 10, 5, 7, PAPER),
    2: () => drive() + [G, G - 13].map((y) => M.brick(126, y)).join("") + car(168, G + 6) + shins(176) + path("M130 92 L160 92 M152 85 L161 92 L152 99", "none", 3, RED) + line([[127, 84], [127, 100]], 2.4) + line([[166, 84], [166, 100]], 2.4),
    3: () => drive() + mags(136, 6) + mags(232, 5, 5) + rot(9, 220, G, car(176, G - 8)) + shins(270, G, 1) + burst(292, 112, 15, 7, 8, RED) + M.wrench(112, G - 5, 0, 1) + path("M206 48 L244 54 M234 45 L245 54 L233 61", "none", 3, RED),
    4: () => drive() + car(202, G + 6) + puff([[196, 132, 10], [212, 136, 8], [318, 132, 10]]) + burst(188, 104, 16, 8, 9, PAPER) + P(120, "drink") + circ(132, 84, 5.4, RED, 1.8) + rays(132, 84) + rect(76, G - 24, 26, 24, PAPER, 2.6) + [[82, -27, 10], [92, -29, -14], [88, -20, 30]].map(([x, y, a]) => rot(a, x, G + y, rect(x - 5, G + y - 5, 10, 10, PAPER, 2))).join("") + hammer(160, G - 4, 86),
    5: () => drive() + car(140, G + 5) + shins(160) + [[262, 128, -8], [284, 112, 14], [300, 90, 32], [290, 66, 52]].map(([x, y, a], i) => rot(a, x, y, rect(x - 15, y - 10, 30, 20, i % 2 ? RED : PAPER, 2.6) + line([[x - 9, y - 4], [x + 9, y - 4]], 2) + line([[x - 9, y + 2], [x + 4, y + 2]], 2))).join("") + path("M206 58 L170 58 M178 51 L169 58 L178 65", "none", 3, RED),
    6: () => skyHatch(8, 112) + M.underCar() + ground() + `<ellipse cx="86" cy="${G - 6}" rx="26" ry="7" fill="${INK}" stroke="${PAPER}" stroke-width="2"/>` + path("M84 126 q-6 -8 0 -13 t0 -10", "none", 2.2, PAPER) + halo(line([[202, 128], [150, 132]], 8) + line([[150, 132], [120, 128], [108, 137]], 7.5) + circ(214, 124, 9)) + circ(211, 119, 1.8, PAPER) + circ(217, 119, 1.8, PAPER) + line([[246, 95], [246, 114]], 2, RED) + line([[241, 95], [251, 95]], 2, RED) + line([[241, 114], [251, 114]], 2, RED) + drop(232, 126, 0.9),
    7: () => drive() + [0, 10, 20].map((d, i) => M.tyre(204 + i * 4, G - d)).join("") + rot(-7, 220, 84, car(164, G - 38)) + shins(150) + [[146, 104], [292, 98]].map(([x, y]) => path(`M${x} ${y} q8 10 0 20 M${x + 9} ${y - 2} q9 12 0 24`, "none", 2.6)).join("") + hammer(112, 92, 30) + path("M230 118 l0 -14 l-5 6 M230 104 l5 6", "none", 2.6, RED),
    8: () => skyHatch(8, 112) + rot(5, 60, 90, M.underCar()) + ground() + halo(line([[206, 128], [160, 132]], 8) + line([[160, 132], [134, 118], [112, 126]], 7.5) + line([[160, 133], [132, 136]], 7.5) + circ(218, 125, 9)) + X(218, 125) + rot(-12, 86, 128, M.tyre(84, G - 1)) + [[60, 122], [56, 132]].map(([x, y]) => line([[x, y], [x - 20, y]], 2.6)).join("") + dash("M106 112 Q92 100 74 108") + burst(236, 112, 12, 5, 8, RED),
  }, { 6: [172, 1.1], 8: [160, 1.1] });

  // ---- 浴缸 ----
  const room = () => { K.hasSun = true; return bath(); };
  const power = (x, y, a = 0) => rot(a, x, y, rect(x - 20, y - 6, 40, 12, PAPER, 2.6) + [-12, 0, 12].map((d) => circ(x + d - 2, y, 1.4) + circ(x + d + 2, y, 1.4)).join("") + rect(x + 14, y - 3, 4, 6, RED));
  const cable = (d) => path(d, "none", 3);
  const sink = (x) => path(`M${x - 28} 92 L${x + 28} 92 Q${x + 26} 110 ${x + 8} 112 L${x + 6} ${G} L${x - 6} ${G} L${x - 8} 112 Q${x - 26} 110 ${x - 28} 92 Z`, PAPER, 3.4) + line([[x + 16, 92], [x + 16, 80], [x + 4, 80], [x + 4, 85]], 4);
  // 觸電：頭髮豎起來
  const zapped = (x, y = G - 74) => [-60, -30, 0, 30, 60].map((a) => rot(a, x, y, line([[x, y - 8], [x, y - 17]], 3))).join("") + circ(x, y, 9) + X(x, y) + line([[x, y + 10], [x, y + 24]], 15) + line([[x - 8, y + 12], [x - 24, y - 4]], 6) + line([[x + 8, y + 12], [x + 24, y - 4]], 6);
  const bag = (x, y, k = 1) => at(x, y, k, path("M-30 -4 Q-34 -20 -14 -20 L-6 -30 L4 -30 L6 -20 Q32 -20 30 -2 Q30 14 0 14 Q-30 14 -30 -4 Z", "none", 2.6) + line([[-8, -21], [8, -21]], 3.4, RED));
  const msg = (x, y, w = 24, f) => rect(x - w / 2, y - 7, w, 14, f || PAPER, 2.2) + poly([[x - w / 2 + 4, y + 6], [x - w / 2 + 11, y + 6], [x - w / 2 + 3, y + 13]], f || PAPER, 2);
  add("w10_bathtub_charger", [182, 1.28], {
    0: () => room() + zapped(116) + tub(52) + stool(236) + droppedPhone(232, 86, 24) + msg(204, 62, 30) + line([[196, 62], [212, 62]], 2.2) + circ(228, 60, 7, RED, 2) + line([[228, 56], [228, 61]], 2.2, PAPER) + bolt(176, 78, 0.9, 40) + cable(`M190 ${G - 48} Q214 ${G - 70} 248 ${G - 36} T352 ${G - 6}`) + power(262, G - 36),
    1: () => room() + zapped(116) + tub(52) + stool(244) + path(`M138 ${G - 80} Q176 60 210 84 Q222 94 214 112 L196 108 Q204 92 190 86 Q170 78 146 ${G - 66} Z`, RED, 2.8) + power(196, G - 34, 58) + bolt(166, 100, 0.8, 30) + cable(`M206 ${G - 14} Q250 ${G - 2} 352 ${G - 6}`) + dash(`M262 ${G - 40} Q244 82 222 98`),
    2: () => room() + bather(116) + tub(52) + stool(214) + rot(-38, 206, G - 44, droppedPhone(206, G - 44, 90)) + ringing(214, G - 46) + ringing(196, G - 48, -1) + path("M130 60 l13 -5 M131 68 l15 0", "none", 2.6) + [0, 1, 2, 3, 4].map((i) => msg(252 + (i % 2) * 8, 88 - i * 17, 30, i === 4 ? RED : PAPER)).join("") + dash(`M198 ${G - 40} Q190 ${G - 30} 184 ${G - 50}`) + cable(`M212 ${G - 40} Q262 ${G - 24} 352 ${G - 6}`),
    3: () => room() + zapped(110) + tub(52) + bag(222, G - 26, 1.15) + power(222, G - 28) + circ(196, G - 22, 5, PAPER, 2.4) + drop(182, G - 20, 1.1) + drop(188, G - 34, 0.9) + bolt(182, 78, 0.9, 40) + cable(`M250 ${G - 18} Q290 ${G - 4} 352 ${G - 6}`),
    4: () => room() + tub(20) + halo(line([[216, G - 6], [178, G - 6]], 7.5) + line([[178, G - 6], [156, G - 20], [146, G - 6]], 7.5) + line([[178, G - 4], [150, G - 3]], 7.5) + line([[210, G - 8], [214, G - 34]], 6) + circ(226, G - 9, 8)) + phoneIn(214, G - 44, 0) + msg(238, G - 62, 26) + bag(286, G - 10, 0.7) + cable(`M352 ${G - 6} Q326 ${G - 30} 312 ${G - 14}`) + rect(300, 72, 20, 16, PAPER, 2.6) + circ(306, 80, 1.8) + circ(314, 80, 1.8) + rot(30, 288, 98, rect(282, 94, 12, 9, RED, 2) + line([[284, 94], [284, 88]], 2.4) + line([[292, 94], [292, 88]], 2.4)),
    5: () => room() + zapped(112) + tub(52) + [[150, 62], [168, 48], [188, 56], [204, 70], [172, 74], [194, 88], [214, 92]].map(([x, y], i) => drop(x, y, 1.1 + (i % 3) * 0.3)).join("") + bag(236, G - 26, 1) + power(236, G - 28) + cable(`M264 ${G - 22} Q286 ${G - 40} 300 ${G - 22}`) + rect(296, G - 28, 16, 10, RED, 2.2) + bolt(286, 88, 0.8, 0) + path("M130 60 l12 -6 M131 70 l13 0", "none", 2.6),
    6: () => room() + sink(256) + tub(52) + halo(line([[136, 90], [168, 74]], 9) + line([[160, 78], [196, 74], [218, 80]], 6.5) + circ(176, 62, 9)) + tub(52) + cable(`M220 82 Q204 ${G - 30} 186 ${G - 46}`) + power(206, 106, 60) + bolt(184, 112, 0.7, 30) + phoneIn(264, 82, 70) + path("M186 40 L252 40 M186 35 L186 45 M252 35 L252 45", "none", 2.4, RED),
    7: () => room() + tub(20) + sink(262) + P(214, "phone") + path(`M203 ${G - 38} L225 ${G - 38} L228 ${G - 12} L200 ${G - 12} Z`, RED, 2.6) + msg(256, 54, 30) + [[196, 78], [188, 84], [194, 90]].map(([x, y]) => line([[x, y], [x - 9, y + 2]], 2.2)).join("") + drop(180, 78, 0.8) + [168, 182, 196].map((x, i) => `<ellipse cx="${x - 4}" cy="${G - 2 - (i % 2) * 3}" rx="6" ry="2.4" fill="${PAPER}" stroke="${INK}" stroke-width="1.8"/>`).join(""),
    8: () => room() + sink(262) + zapped(116) + tub(52) + rot(-28, 212, 88, phoneIn(212, 82, 90)) + power(196, 104, -30) + cable("M178 114 Q160 108 146 90") + cable("M212 96 Q226 96 240 90") + dash("M244 84 Q230 70 214 78") + bolt(174, 72, 0.8, 30),
  });
})(window);
