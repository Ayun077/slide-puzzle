/**
 * 落選結局第四批：主線第 31～40 題
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, car, lamp, burst, zz, droppedPhone } = K;
  const { rot, poly, rect, circ, path, mini, pines, moon, rails, train, water, invert, garage } = K;
  const { add, halo, X, down, legs, dash, drop, stink, flame: fire, night, rays, sitDead } = K.fate;
  const { P, flying, crater, boom, boots, cap, cop, slip, plank, hammer, wheel, ringing, bubbles, fish, bullet, dust } = K.fate;
  const { mirror, shift, clock, phoneIn, arrow, gust, bubble, old } = K.fate;
  const M = K.major, SW = K.swords, H = K.history, C = K.cups, T = K.pentacles, WA = K.wands, { smoke } = WA;

  const paper = () => rect(0, -260, W, 402, PAPER);
  const fly = (x, y, a, k = 1) => halo(rot(a, x, y, person(x, "fly", { ground: y + 28 })));
  const ell = (x, y, rx, ry, c = INK, w = 2.4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${INK}" stroke-width="${w}"/>`;
  const zzz = (x, y, c = INK) => `<text x="${x}" y="${y}" font-size="17" font-weight="700" fill="${c}" font-family="Georgia,serif" font-style="italic">z z</text>`;
  Object.assign(K.fate, { paper, fly, ell, zzz });

  // ---- 辦公室微波爐 ----
  const kitchen = () => plankWall() + floorBoards() + rect(188, 96, 150, 44, INK) + line([[196, 104], [330, 104]], 1.4, PAPER);
  const oven = (on) => WA.oven(214, 96, on);
  const door = (x, y, a) => rot(a, x, y, rect(x - 21, y - 15, 42, 30, INK, 1.6, PAPER) + rect(x - 15, y - 9, 30, 18, PAPER));
  const can = (x, y, c = RED) => WA.can(x, y, c);
  const soup = (pts) => pts.map(([x, y, r]) => circ(x, y, r || 3.4, RED, 1.6)).join("");
  add("w05_microwave_can", [190, 1.2], {
    0: () => kitchen() + burst(246, 74, 50, 28, 14, RED) + burst(246, 74, 28, 14, 11, PAPER) + ringing(196, 46, -1) + ringing(296, 46) + fly(136, 92, -50) + door(178, 60, -24) + can(270, 34),
    1: () => kitchen() + oven(true) + halo(person(158, "reach")) + burst(196, 80, 24, 12, 11, RED) + door(180, 62, 78) + path("M272 60 A9 9 0 1 1 262 66", "none", 2.6, RED) + soup([[202, 58], [210, 46], [190, 44]]),
    2: () => kitchen() + oven(true) + clock(300, 66, 60, 0, 13) + P(150, "stand") + line([[162, 104], [176, 84]], 3) + ell(178, 80, 4, 6, PAPER) + burst(200, 72, 20, 10, 9, RED) + door(176, 44, 30),
    3: () => kitchen() + WA.oven(214, 96) + can(229, 91) + line([[237, 72], [237, 44]], 3) + [233, 237, 241].map((x) => line([[x, 44], [x, 34]], 2)).join("") + WA.spark(237, 50, 30, 12) + P(166, "panic") + WA.bolt(200, 40, 0.6, 30),
    4: () => plankWall() + floorBoards() + rect(196, 26, 116, 74, PAPER, 4) + [[212, 20], [234, 34], [256, 46], [278, 58]].map(([x, h]) => rect(x, 92 - h, 14, h, x === 278 ? RED : INK)).join("") + P(168, "reach") + soup([[160, 104, 4], [172, 112, 5], [164, 122, 3.6], [170, 82, 4]]) + drop(158, 132, 0.8, RED) + drop(176, 130, 0.8, RED) + [76, 104].map((x) => P(x, "sit")).join(""),
    5: () => kitchen() + oven(true) + can(204, 94, PAPER) + halo(person(172, "lower")) + path("M208 74 Q196 60 190 74", "none", 7, RED) + burst(188, 82, 15, 7, 9, RED) + stink(214, 56) + soup([[180, 62], [168, 70], [198, 54]]),
    6: () => kitchen() + oven(true) + can(204, 94, PAPER) + halo(person(154, "lower")) + gust([[176, 82, 16], [178, 90, 14]]) + fire(214, 92, 1.7) + fire(238, 92, 1.1) + door(260, 40, 20),
    7: () => plankWall() + floorBoards() + rect(8, 6, 344, 8) + [96, 180, 264].map((x) => rect(x - 7, 14, 14, 8, RED, 2) + [-24, -12, 0, 12, 24].map((d) => line([[x + d * 0.4, 28], [x + d, 58]], 2, INK)).join("")).join("") + rect(222, 100, 100, 40, INK) + [82, 110].map((x) => P(x, "run", true)).join("") + P(176, "drink") + [[150, 80], [206, 86], [240, 78], [128, 74]].map(([x, y]) => drop(x, y, 1.1)).join("") + path("M190 116 l6 0", "none", 2),
    8: () => kitchen() + oven() + can(206, 94) + halo(person(164, "lower")) + bubble(196, 34, circ(188, 34, 2.8) + circ(196, 34, 2.8) + circ(204, 34, 2.8), -1, 38, 22) + burst(214, 84, 17, 8, 9, RED) + can(206, 94),
  });

  // ---- 抬割草機 ----
  const yard = (x = 230, w = 120, top = 84) => skyHatch() + sun(300, -70, 16) + ground() + SW.hedge(x, w, top);
  const mow = (x, y, k = 0.95, a = 0) => SW.mower(x, y, k, a);
  const leaf = (pts) => pts.map(([x, y, a]) => rot(a, x, y, path(`M${x - 5} ${y} q5 -7 10 0 q-5 7 -10 0 Z`, INK, 0.5))).join("");
  const lad = (x, a = 0, h = 62) => rot(a, x + 6, G, M.ladder(x, G - h, G));
  add("s02_mower_hedge", [178, 1.18], {
    0: () => yard(250, 110, 88) + leaf([[262, 76, 20], [280, 68, 60], [300, 76, 100]]) + P(110, "push") + P(188, "panic") + halo(mow(158, 84, 0.95, 8)) + burst(182, 92, 14, 7, 9, RED) + arrow(248, 54, 204, 54),
    1: () => yard(226, 130, 70) + rect(234, 74, 60, 38, PAPER, 0.1) + P(160, "push") + halo(mow(208, 98, 0.95, 180)) + burst(178, 104, 13, 6, 9, RED) + rect(170, 114, 16, 5, RED, 1.6) + leaf([[232, 62, 20], [250, 56, 70], [210, 60, 120]]),
    2: () => skyHatch() + sun(60, -70, 16) + ground() + SW.hedge(236, 110, 96) + line([[120, -260], [120, G]], 6) + rect(98, 8, 44, 6) + path("M140 12 Q200 40 232 84", "none", 3) + path("M250 92 Q262 60 300 40 T370 20", "none", 3) + WA.spark(240, 78, 18, 10) + P(166, "panic") + P(200, "panic") + mow(76, G - 7, 0.9),
    3: () => yard(262, 100, 84) + P(94, "drink") + halo(rot(16, 176, 100, mow(180, 98, 1, 24))) + down(196) + burst(190, 122, 13, 6, 9, RED) + arrow(140, 58, 162, 82),
    4: () => yard(266, 90, 92) + P(120, "push") + P(212, "panic") + halo(mow(172, 78, 0.95, 32)) + arrow(142, 46, 182, 64) + burst(202, 98, 12, 6, 9, RED),
    5: () => yard(250, 110, 92) + mow(200, G - 7, 1) + leaf([[180, 116, 20], [168, 108, 60]]) + path("M268 92 Q258 74 272 64 Q288 58 296 72 Q304 88 288 94 Z", PAPER, 3) + line([[266, 80], [298, 80]], 2) + [[248, 56], [232, 46], [214, 58], [196, 44], [178, 54], [240, 72], [160, 62]].map(([x, y]) => ell(x, y, 4, 2.8, RED, 1.4) + line([[x, y - 3], [x - 3, y - 8]], 1.4)).join("") + P(140, "run", true) + P(104, "run", true),
    6: () => yard(262, 100, 90) + lad(240) + lad(120, -58) + arrow(196, 40, 176, 66) + halo(mow(172, 88, 0.95, -28)) + P(154, "panic") + leaf([[262, 80, 20], [252, 70, 80]]),
    7: () => yard(272, 90, 90) + lad(236, 12, 34) + lad(120, -12, 34) + [[118, 118, -30], [252, 116, 40]].map(([x, y, a]) => rot(a, x, y, M.ladder(x, y - 12, y + 12))).join("") + legs(180, 118) + halo(mow(180, G - 9, 1.15)) + leaf([[150, 96, 10], [212, 92, 70]]),
    8: () => yard(262, 100, 80) + line([[262, 100], [234, 96]], 7) + mow(210, G - 7, 1, 0) + halo(rot(38, 150, 70, rect(134, 66, 30, 7, INK))) + dash("M206 104 Q186 60 164 66") + gust([[172, 78, 14]]) + down(112) + rot(-20, 252, 40, rect(240, 36, 22, 7, INK)) + `<text x="268" y="46" font-size="20" font-weight="700" fill="${INK}" font-family="Georgia,serif">?</text>`,
  });

  // ---- 雷雨打高爾夫 ----
  const links = () => skyHatch(8, 70) + M.storm(120, 6, 1.2) + M.storm(252, -4, 1.3) + C.grass();
  const zap = (x, y0, y1, k = 1) => poly([[x + 8 * k, y0], [x - 12 * k, y0 + (y1 - y0) * 0.55], [x + 1 * k, y0 + (y1 - y0) * 0.55], [x - 6 * k, y1], [x + 16 * k, y0 + (y1 - y0) * 0.4], [x + 4 * k, y0 + (y1 - y0) * 0.4], [x + 18 * k, y0]], RED, 2.4);
  const ball = (x, y = G - 3) => circ(x, y, 3.4, PAPER, 1.6);
  const golfUp = (x, y, a = 0, c = INK) => rot(a, x, y, line([[x, y], [x, y - 32]], 3, c) + line([[x, y - 32], [x + 9, y - 34]], 5, c));
  add("w17_storm_golf", [180, 1.2], {
    0: () => links() + WA.pin(286) + clock(236, 62, 60, 0, 14) + zap(170, 26, 58) + golfUp(172, 90, 0) + burst(172, 80, 30, 15, 12, PAPER) + halo(person(168, "panic")) + ball(204),
    1: () => links() + WA.pin(286) + ball(206) + golfUp(178, 104, 0) + zap(176, 22, 70) + halo(person(168, "crouch")) + line([[174, 110], [178, 96]], 5) + burst(178, 66, 15, 7, 9, PAPER),
    2: () => links() + WA.pin(300) + halo(person(168, "walk")) + line([[182, 100], [140, 62]], 3) + line([[140, 62], [148, 54]], 5) + zap(136, 14, 56) + burst(141, 60, 15, 7, 9, PAPER) + [208, 228, 248].map((x) => ell(x, G - 2, 4, 2)).join(""),
    3: () => links() + WA.pin(296) + bubble(238, 66, drop(238, 58, 1.2) + line([[226, 54], [250, 78]], 3.4, RED), 1, 34, 32) + zap(168, 20, 76) + halo(person(168, "stand")) + burst(168, 82, 18, 9, 10, PAPER) + X(168, G - 56),
    4: () => links() + ell(250, G - 1, 10, 3) + WA.pin(250) + ball(250, G - 1) + zap(176, 14, 66) + halo(person(168, "panic")) + burst(178, 72, 15, 7, 9, PAPER) + [130, 206].map((x) => WA.spark(x, 68, 9, 8)).join(""),
    5: () => links() + rot(24, 176, 100, line([[176, 100], [176, 40]], 4) + line([[176, 40], [190, 37]], 7) + line([[176, 104], [176, 86]], 7, RED)) + zap(206, 0, 44) + burst(202, 46, 18, 9, 10, PAPER) + halo(person(160, "reach")),
    6: () => links() + M.bigTree(118) + zap(116, -10, 40, 1.4) + burst(118, 44, 26, 13, 12, RED) + fire(106, 40, 0.7) + P(178, "run") + ell(262, G - 1, 44, 7, PAPER, 3) + path("M232 140 q8 -5 16 0 t16 0 t16 0", "none", 2) + rot(60, 252, 118, line([[252, 134], [252, 104]], 3) + line([[252, 104], [260, 102]], 5)) + [[238, 122], [268, 118]].map(([x, y]) => drop(x, y, 1.1)).join(""),
    7: () => links() + M.bigTree(206) + zap(204, -14, 34, 1.4) + burst(206, 40, 26, 13, 12, RED) + zap(176, 64, 96, 0.6) + halo(person(160, "crouch")) + burst(170, 98, 10, 5, 8, PAPER) + arrow(232, 118, 232, 40, INK, 2.6),
    8: () => links() + WA.shelter(196) + P(178, "push") + halo(line([[186, 112], [150, 122]], 6) + line([[150, 126], [112, 134]], 8) + line([[112, 134], [88, 128]], 7) + line([[112, 136], [86, 138]], 7) + circ(158, 118, 8)) + [214, 234, 250].map((x) => rect(x - 5, G - 20, 11, 14, RED, 2.2) + path(`M${x - 5} ${G - 20} q5 -6 11 0`, PAPER, 1.8) + line([[x + 6, G - 17], [x + 10, G - 13], [x + 6, G - 9]], 1.8)).join("") + rect(204, G - 6, 56, 6) + golfUp(118, 112, 80),
  });

  // ---- 響尾蛇 ----
  const camp = () => skyHatch() + sun(300, -70, 16) + C.cactus(322) + ground();
  const camp2 = () => night(90) + C.cactus(322) + ground();
  const crawl = (x, y, k = 1, f = 1) => at(x, y, k, `<g transform="scale(${f} 1)">` + path("M-34 -3 q8 -12 17 0 t17 0 t17 0 t14 -8", "none", 6.5) + path("M-34 -3 q8 -12 17 0 t17 0 t17 0 t14 -8", "none", 1.6, PAPER) + path("M28 -16 L42 -18 L44 -10 L30 -6 Z", INK, 1.4) + circ(37, -14, 1.4, PAPER) + line([[44, -13], [52, -14]], 1.4, RED) + rect(-42, -6, 9, 5, RED, 1.4) + "</g>");
  // 提著尾巴：從 (x0,y0) 往下垂再往上彎到 (x1,y1)
  const hang = (d, hx, hy, a = 0) => path(d, "none", 9, PAPER) + path(d, "none", 6) + path(d, "none", 1.4, PAPER).replace("<path", '<path stroke-dasharray="4 6"') + rot(a, hx, hy, path(`M${hx - 7} ${hy - 5} L${hx + 6} ${hy - 6} L${hx + 11} ${hy} L${hx + 6} ${hy + 5} L${hx - 7} ${hy + 4} Z`, INK, 1.4, PAPER) + circ(hx + 2, hy - 2, 1.5, PAPER) + line([[hx + 11, hy], [hx + 18, hy - 2]], 1.6, RED));
  add("c03_rattlesnake_selfie", [182, 1.5], {
    0: () => camp() + halo(person(152, "reach")) + hang("M172 82 Q196 92 188 112 T206 134", 168, 78, 190) + burst(164, 84, 11, 5, 8, RED) + drop(182, 72, 0.9) + drop(190, 80, 0.8) + P(260, "panic"),
    1: () => camp() + halo(person(150, "reach", { flip: false })) + hang("M174 78 Q182 128 200 118 Q214 104 186 84", 184, 84, 200) + burst(176, 82, 11, 5, 8, RED) + arrow(222, 126, 214, 92),
    2: () => camp() + P(118, "panic") + C.snake(196, G, 1.35) + phoneIn(226, 80, 14, 1.25) + line([[222, 74], [228, 82], [224, 88]], 1.6) + rays(226, 66) + C.crate(258),
    3: () => camp() + halo(person(152, "reach")) + hang("M212 134 Q222 108 196 96 Q182 86 176 80", 186, 72, 160) + burst(172, 80, 11, 5, 8, RED) + path("M178 66 Q190 52 200 72", "none", 2.4, RED),
    4: () => camp() + halo(person(152, "reach")) + hang("M182 104 Q190 84 170 86 Q160 82 158 72", 160, 66, 200) + P(248, "urge", true) + bubble(226, 48, rect(222, 40, 8, 11, RED, 1.6) + circ(226, 57, 2.4, RED, 1.2), 1, 26, 32),
    5: () => skyHatch() + sun(300, -70, 16) + ground() + rot(-8, 176, 80, rect(134, 26, 84, 112, INK, 3) + rect(142, 38, 68, 82, PAPER) + circ(176, 129, 4.5, PAPER) + path("M142 120 Q150 60 176 48 Q204 60 210 120 Z", INK) + circ(164, 70, 5, PAPER) + circ(190, 70, 5, PAPER) + line([[164, 66], [164, 74]], 2.4) + line([[190, 66], [190, 74]], 2.4) + path("M156 88 Q176 78 198 88 L192 116 Q176 122 162 116 Z", RED, 2) + poly([[164, 88], [168, 104], [172, 87]], PAPER, 1.4) + poly([[182, 87], [186, 104], [190, 88]], PAPER, 1.4)) + rays(212, 20),
    6: () => camp2() + halo(person(152, "lower")) + C.snake(204, G, 1.05) + line([[196, 104], [178, 92]], 5) + burst(176, 90, 10, 5, 8, RED) + [[160, 60], [172, 56]].map(([x, y]) => path(`M${x} ${y} q-5 -6 0 -11 q5 -5 0 -11`, "none", 2.2, RED)).join(""),
    7: () => camp2() + halo(person(160, "reach")) + hang("M182 82 Q200 96 190 114", 192, 120, 70) + crawl(134, G, 1) + rays(94, 122) + burst(166, 126, 9, 4, 8, RED) + rays(94, 122),
    8: () => camp2() + phoneIn(116, 116, -20, 1.2) + rays(116, 98) + path(`M190 ${G} L190 118 Q192 108 206 108 L286 112 Q296 116 296 ${G} Z`, RED, 3) + path("M206 108 Q196 124 206 139", "none", 2.6) + [226, 250, 274].map((x) => line([[x, 111], [x, 138]], 1.6)).join("") + path("M172 134 q8 -10 16 -3", "none", 6) + rect(158, 131, 13, 6, RED, 1.5) + dash("M130 122 Q146 104 164 126") + P(84, "panic"),
  });

  // ---- 逃票 ----
  const fieldRun = () => skyHatch(8, 70) + sun(300, -60, 15);
  const wagon = (x = 60, w = 170) => rect(x, 28, w, 88, INK) + line([[x + 4, 38], [x + w - 4, 38]], 1.8, PAPER) + [0, 1].map((i) => rect(x + 12 + i * 44, 48, 34, 28, PAPER)).join("") + [x + 24, x + 54, x + w - 54, x + w - 24].map((c) => circ(c, 122, 10, INK, 1.5, PAPER) + circ(c, 122, 4, PAPER)).join("") + rails();
  const opening = (x) => rect(x, 46, 36, 70, PAPER, 3);
  const hangOn = (x, y = 116, f = 1) => halo(line([[x, y - 58], [x + 10 * f, y - 44]], 6) + line([[x + 14 * f, y - 44], [x + 16 * f, y - 20]], 8) + line([[x + 16 * f, y - 20], [x + 6 * f, y - 4]], 7) + line([[x + 16 * f, y - 20], [x + 20 * f, y - 2]], 7) + circ(x + 15 * f, y - 55, 8));
  const wc = () => paper() + floorBoards() + [0, 1, 2, 3].map((j) => line([[0, 20 + j * 30], [W, 20 + j * 30]], 1.2)).join("") + [40, 88, 136, 184, 232, 280, 328].map((x) => line([[x, -260], [x, G]], 1)).join("");
  add("p13_train_jump_fare", [180, 1.2], {
    0: () => fieldRun() + M.slope() + dash("M96 84 q14 -20 26 0 q12 -18 24 2 q12 -14 22 6 q10 -10 18 8") + [[108, 88], [146, 96], [182, 108]].map(([x, y], i) => at(x, y, 0.5, circ(0, 0, 12, "none", 5) + circ(8, -8, 6))).join("") + rot(4, 214, 126, down(220)) + rect(20, 20, 56, 52, INK) + rect(34, 28, 28, 44, PAPER),
    1: () => fieldRun() + mirror(180, wagon(130, 230)) + opening(156) + hangOn(140, 116, -1) + line([[108, G], [108, 10]], 8, PAPER) + line([[108, G], [108, 10]], 5.5) + rect(88, 16, 40, 5) + burst(118, 62, 17, 8, 10, RED) + gust([[52, 50, 30], [44, 66, 34]]),
    2: () => K.major.carriage() + P(150, "sit") + rect(136, G - 18, 28, 6) + zzz(164, 74) + cop(204, "reach", true) + slip(112, 44, -8, 1.2) + slip(132, 36, 10, 1.2),
    3: () => fieldRun() + rect(0, 30, W, 14) + shift(0, -86, rails()) + [[60, 1], [180, 1], [300, 1]].map(([x]) => poly([[x - 14, 56], [x + 14, 56], [x + 10, 180], [x - 10, 180]], PAPER, 3.4) + line([[x - 12, 80], [x + 12, 104]], 2) + line([[x + 12, 80], [x - 12, 104]], 2)).join("") + rect(0, 44, W, 12) + rect(70, -44, 160, 66, INK) + rect(96, -34, 34, 26, PAPER) + rect(150, -34, 34, 26, PAPER) + fly(236, 86, 130) + dash("M172 -10 Q230 0 236 52"),
    4: () => fieldRun() + rect(0, -260, 130, 402, INK) + [[16, 20, 50, 14], [30, 70, 66, 76], [10, 110, 44, 104]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6, PAPER)).join("") + wagon(100, 260) + rect(96, -260, 40, 288, INK) + opening(176) + hangOn(152, 116, -1) + rect(96, 28, 40, 112, INK) + line([[138, 16], [138, G]], 3, PAPER) + burst(136, 72, 17, 8, 10, RED) + gust([[186, 20, 26]], 2.4),
    5: () => wc() + rect(154, 112, 26, 28, PAPER, 3) + rect(146, 106, 42, 8, PAPER, 3) + rect(134, 78, 14, 36, PAPER, 3) + P(166, "sit", false, G - 10) + zzz(184, 62) + rect(232, -260, 12, 402, INK) + cop(266, "reach", true) + ringing(224, 76, -1) + clock(100, 54, 120, 0, 15),
    6: () => fieldRun() + rect(0, 104, W, 80, INK) + path("M0 104 q6 -14 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0", INK, 2.4) + [[130, 122, 14], [168, 118, 19], [208, 122, 15], [96, 126, 11], [242, 126, 12]].map(([x, y, r]) => path(`M${x - r} ${y + r * 0.6} L${x - r * 0.7} ${y - r * 0.6} L${x + r * 0.2} ${y - r} L${x + r} ${y - r * 0.2} L${x + r * 0.8} ${y + r * 0.7} Z`, PAPER, 2)).join("") + legs(170, 104) + dash("M96 24 Q140 30 158 56") + [[146, 70], [196, 66]].map(([x, y]) => line([[x, y], [x + (x - 170) * 0.4, y - 10]], 2.8)).join(""),
    7: () => fieldRun() + mirror(180, wagon(150, 230)) + rect(168, 46, 34, 70, PAPER, 3) + cop(184, "reach", false, 116) + fly(244, 104, 130) + rect(216, 60, 18, 12, RED, 2.2) + dash("M206 72 L216 68") + gust([[226, 40, 26]]) + bubble(152, 14, line([[142, 14], [162, 14]], 4), -1, 34, 20),
    8: () => fieldRun() + mirror(180, wagon(160, 230)) + rot(-46, 200, 116, rect(197, 50, 8, 66, RED, 2.6)) + halo(line([[214, 112], [246, 120]], 8) + line([[214, 110], [198, 98], [204, 114]], 7) + circ(256, 118, 8)) + zzz(252, 98) + arrow(276, 100, 276, 132) + gust([[216, 46, 26], [222, 58, 20]]),
  }, { 3: [180, 1.1], 2: [176, 1.15] });

  // ---- 氣囊當椅子 ----
  const shed = () => plankWall() + floorBoards() + rect(0, 4, W, 14) + line([[8, 14], [352, 14]], 1.4, PAPER);
  const bag = (x, y, w = 88, h = 32) => K.airbag(x - w / 2, y - h, w, h);
  const quilt = (x, y = G) => [0, 1].map((i) => path(`M${x - 40} ${y - 9 * i - 9} L${x + 40} ${y - 9 * i - 9} Q${x + 48} ${y - 9 * i - 4} ${x + 40} ${y - 9 * i} L${x - 40} ${y - 9 * i} Q${x - 48} ${y - 9 * i - 4} ${x - 40} ${y - 9 * i - 9} Z`, PAPER, 2.6) + line([[x - 36, y - 9 * i - 4], [x + 36, y - 9 * i - 4]], 1.2)).join("");
  const batt = (x) => K.battery(x);
  const up = (xs, y = 72) => xs.map((x) => line([[x, y], [x, y + 18]], 2.6)).join("");
  const thud = (x) => burst(x, 20, 22, 10, 11, PAPER);
  add("s07_airbag_seat", [176, 1.22], {
    0: () => shed() + thud(176) + halo(person(176, "sit", { ground: 78 })) + up([158, 176, 194], 86) + bag(176, G, 92, 26) + batt(256) + P(96, "panic"),
    1: () => shed() + halo(line([[140, 78], [178, 74]], 9) + line([[178, 74], [214, 66]], 7.5) + line([[178, 76], [212, 82]], 7.5) + line([[146, 80], [152, 96]], 6) + circ(128, 76, 8)) + X(128, 76) + [146, 156, 166, 176].map((x) => line([[x, 71], [x, 79]], 1.8, PAPER)).join("") + up([146, 170, 194], 94) + bag(172, G, 100, 24) + batt(258),
    2: () => shed() + halo(line([[176, 58], [176, 82]], 9) + line([[176, 82], [160, 88], [166, 104]], 7.5) + line([[176, 82], [192, 88], [186, 104]], 7.5) + line([[176, 62], [158, 72]], 6) + line([[176, 62], [194, 72]], 6)) + halo(circ(190, 46, 8)) + burst(178, 54, 11, 5, 8, RED) + bag(176, G, 92, 26) + batt(258) + P(96, "panic"),
    3: () => skyHatch() + sun(300, -70, 16) + M.highway() + car(196) + bubble(116, 52, at(106, 64, 0.36, person(0, "sit", { ground: 0 })) + rect(114, 48, 10, 14, RED, 2), 1, 40, 36) + bubble(168, 40, at(168, 38, 0.36, person(0, "sit", { ground: 0 })) + rect(158, 42, 20, 9, RED, 2) + line([[154, 26], [182, 54]], 3, RED), 1, 40, 36) + down(110),
    4: () => shed() + burst(156, 92, 30, 15, 11, RED) + halo(line([[158, 88], [200, 78]], 9) + line([[200, 78], [234, 66]], 7.5) + line([[200, 80], [236, 80]], 7.5) + line([[164, 88], [160, 106]], 6) + circ(146, 90, 8)) + bag(172, G, 100, 26) + batt(262) + P(92, "panic") + `<text x="150" y="48" font-size="28" font-weight="700" fill="${INK}" font-family="Georgia,serif">0 cm</text>`,
    5: () => shed() + rect(120, 4, 120, 22, INK, 2, PAPER) + line([[126, 15], [234, 15]], 2, PAPER) + burst(180, 34, 19, 9, 10, RED) + halo(person(180, "stand", { ground: 102 })) + up([166, 180, 194], 106) + bag(180, G, 84, 14) + batt(258) + P(98, "panic"),
    6: () => shed() + thud(176) + halo(person(176, "sit", { ground: 72 })) + up([160, 176, 192], 80) + quilt(176) + quilt(176, G - 18) + arrow(258, 40, 258, 78) + `<text x="252" y="112" font-size="26" font-weight="700" fill="${INK}" font-family="Georgia,serif">?</text>`,
    7: () => shed() + rot(-12, 220, 40, at(220, 40, 0.8, path("M-40 -6 Q0 -16 40 -6 L40 6 Q0 -4 -40 6 Z", PAPER, 3))) + rot(16, 164, 48, at(164, 48, 0.8, path("M-40 -6 Q0 -16 40 -6 L40 6 Q0 -4 -40 6 Z", RED, 3))) + up([176, 200, 224], 70) + bag(204, G, 92, 34) + batt(270) + halo(line([[92, G - 7], [130, G - 6]], 9) + line([[92, G - 7], [68, G - 4]], 7.5) + line([[92, G - 9], [70, G - 18]], 7.5) + line([[126, G - 8], [140, G - 22]], 6) + circ(141, G - 9, 8)) + dash("M176 98 Q150 88 134 110"),
    8: () => shed() + bag(196, G, 84, 20) + rot(-7, 196, 118, quilt(196, G - 16) + quilt(196, G - 34)) + halo(line([[118, 134], [120, 112]], 9) + line([[118, 134], [140, 128], [146, 138]], 7.5) + line([[118, 134], [138, 134]], 7.5) + line([[120, 116], [104, 134]], 6) + circ(121, 102, 8)) + dash("M180 74 Q138 58 124 88") + `<text x="196" y="58" font-size="26" font-weight="700" fill="${RED}" font-family="Georgia,serif">× 4</text>` + batt(268) + P(78, "stand"),
  });

  // ---- 吸汽油 ----
  const barn = () => plankWall() + rect(0, 6, W, 14) + floorBoards();
  const vac = (x, k = 1, y = G) => M.vacuum(x, y, k);
  const candle = (x, y = G, k = 1) => at(x, y, k, rect(-4, -18, 8, 18, PAPER, 2) + fire(0, -18, 0.42));
  const gasPool = (x, rx = 40, y = G - 1) => ell(x, y, rx, 6, RED, 2);
  const hosep = (d) => path(d, "none", 6) + path(d, "none", 2, PAPER);
  const shedOut = (x = 210) => skyHatch() + sun(92, -90, 15) + ground();
  add("p03_vacuum_gas", [180, 1.18], {
    0: () => barn() + car(206) + burst(176, 92, 52, 30, 15, RED) + burst(176, 92, 34, 20, 12, PAPER) + vac(166, 0.8) + clock(226, 54, 18, 0, 14) + fly(98, 82, -50),
    1: () => barn() + car(214) + vac(150, 0.9) + candle(196, G, 1.4) + path("M202 104 Q214 98 226 104", "none", 3, RED) + gust([[172, 96, 14], [170, 106, 16]]) + burst(232, 104, 24, 12, 11, RED) + P(108, "panic"),
    2: () => shedOut() + poly([[60, G], [60, 60], [130, 60], [130, G]], PAPER, 3) + poly([[50, 62], [95, 30], [140, 62]], INK) + rect(74, 78, 42, 62, INK) + burst(108, 104, 30, 15, 12, RED) + rot(24, 176, 60, rect(158, 32, 36, 56, PAPER, 3) + line([[166, 60], [186, 60]], 2) + circ(186, 66, 2.6)) + halo(rot(20, 236, 76, person(236, "sit", { ground: 100 }) + rect(220, 82, 30, 5) + line([[222, 86], [222, 102]], 4) + line([[248, 86], [248, 102]], 4))) + gust([[140, 82, 24], [146, 96, 34]]),
    3: () => barn() + car(226) + vac(112, 0.9) + hosep("M150 120 Q176 70 172 84") + P(180, "drink") + hosep("M194 84 Q214 78 232 104") + burst(170, 84, 17, 8, 10, RED) + WA.bolt(134, 74, 0.6, 20) + drop(204, 92, 1, RED) + drop(212, 102, 0.9, RED),
    4: () => barn() + car(236) + halo(person(152, "lower")) + path("M168 88 Q184 78 192 92", "none", 8, RED) + candle(200, G, 1.7) + burst(192, 96, 17, 8, 10, RED) + [[176, 98], [170, 106]].map(([x, y]) => drop(x, y, 0.9, RED)).join(""),
    5: () => barn() + M.gasCan(112, G, 0.8) + P(158, "drink") + path("M172 80 Q190 74 200 100 L202 110", "none", 5) + path("M172 80 Q190 74 200 100 L202 110", "none", 2, PAPER) + path(`M190 110 L226 110 L221 ${G} L195 ${G} Z`, PAPER, 3) + [0, 1, 2, 3].map((i) => rect(246 + (i % 2) * 18, G - 18 - Math.floor(i / 2) * 20, 13, 17, PAPER, 2.2)).join("") + stink(104, 80),
    6: () => shedOut() + [70, 290].map((x) => line([[x, G], [x, G - 16]], 6)).join("") + line([[70, G - 16], [82, G - 24]], 5) + boom(180, 62, 0.95) + rot(20, 232, 100, vac(232, 0.6, 118)) + boots(136) + [[232, 40, 30], [122, 34, -40], [256, 78, 70]].map(([x, y, a]) => rot(a, x, y, rect(x - 14, y - 3, 28, 7))).join(""),
    7: () => barn() + car(228) + gasPool(196, 62) + candle(128, G, 1.6) + fire(142, G - 1, 0.7) + fire(156, G - 1, 1) + halo(person(188, "panic")) + arrow(150, 74, 172, 74) + fire(216, G - 1, 0.7),
    8: () => shedOut() + path("M116 140 Q150 98 184 118 Q212 92 246 140 Z", PAPER, 3) + [[140, 128], [160, 122], [184, 130], [206, 118], [222, 132]].map(([x, y]) => circ(x, y, 1.6)).join("") + cop(100, "work") + cop(262, "work", true) + P(180, "stand", false, 122) + [[136, 56, 18], [226, 54, -18]].map(([x, y, d]) => line([[x, y], [x + d, y + 6]], 2.8) + line([[x, y + 12], [x + d, y + 14]], 2.8)).join(""),
  });

  // ---- 電梯 ----
  const lift = (y) => SW.shaft(y) + SW.carpet();
  const hall = (x, pose, flip) => halo(mini(x, 79, 0.72, pose, { flip }));
  const midUp = arrow(218, 104, 218, 84);
  const bagp = (x, y) => rect(x, y - 13, 22, 13, RED, 2) + path(`M${x + 7} ${y - 13} q4 -6 8 0`, "none", 2);
  const half = (x, y, f = 1) => halo(line([[x - 26 * f, y + 4], [x + 2 * f, y - 3]], 7) + circ(x + 13 * f, y - 8, 6.6) + line([[x, y - 2], [x + 15 * f, y + 5]], 5) + line([[x - 26 * f, y + 4], [x - 40 * f, y + 14]], 6) + line([[x - 26 * f, y + 4], [x - 36 * f, y + 20]], 6));
  const hall2 = () => rect(0, -260, W, 402, PAPER) + floorBoards() + rect(56, 20, 92, 120, INK) + rect(62, 26, 80, 114, PAPER, 2) + line([[102, 26], [102, G]], 3);
  add("s04_elevator_crawl", [214, 1.25], {
    0: () => lift(96) + half(252, 76) + burst(238, 74, 14, 7, 9, RED) + midUp + hall(300, "panic") + hall(326, "panic"),
    1: () => lift(96) + halo(line([[210, 86], [240, 72]], 8) + line([[240, 72], [262, 74], [264, 80]], 6.5) + line([[240, 70], [258, 66], [270, 78]], 6.5) + circ(200, 84, 7)) + burst(238, 72, 13, 6, 9, RED) + midUp + hall(312, "panic"),
    2: () => lift(100) + halo(circ(262, 62, 7) + line([[252, 68], [230, 74]], 7) + circ(232, 74, 11, INK) + line([[222, 78], [206, 90], [206, 98]], 6.5) + line([[256, 68], [266, 78]], 5)) + burst(238, 86, 12, 6, 9, RED) + arrow(190, 104, 190, 82) + hall(306, "panic", true),
    3: () => lift(98) + halo(mini(170, 98, 0.8, "phone")) + bubble(150, 26, `<text x="140" y="33" font-size="19" font-weight="700" fill="${INK}" font-family="serif">請</text>`, -1, 40, 28) + half(256, 77) + burst(240, 76, 12, 6, 9, RED),
    4: () => lift(79) + halo(mini(190, 79, 0.95, "phone")) + [[148, 40], [210, 28], [222, 50]].map(([x, y]) => circ(x, y, 3.4) + line([[x + 3, y], [x + 3, y - 14], [x + 10, y - 11]], 2.2)).join("") + arrow(158, 74, 158, 54) + hall(296, "stand") + hall(322, "stand"),
    5: () => lift(98) + halo(mini(262, 79, 0.78, "phone")) + halo(line([[256, 66], [238, 74], [222, 88]], 6.5)) + burst(238, 76, 12, 6, 9, RED) + arrow(200, 100, 200, 78) + bubble(300, 32, path("M291 32 l6 6 l12 -12", "none", 3.4, RED), 1, 32, 24),
    6: () => hall2() + rect(188, 104, 130, 8) + line([[200, 110], [200, G]], 5) + line([[306, 110], [306, G]], 5) + bagp(234, 104) + [212, 294].map((x) => P(x, "drink")).join("") + `<g fill="none"><circle cx="252" cy="66" r="13" stroke="${INK}" stroke-width="2.4" stroke-dasharray="4 4"/></g><text x="246" y="73" font-size="18" font-weight="700" fill="${INK}" font-family="Georgia,serif">?</text>`,
    7: () => lift(92) + arrow(178, 86, 178, 40) + arrow(200, 86, 200, 40) + hall(284, "reach", true) + rot(-20, 262, 48, path("M252 50 L252 42 L260 42 L262 46 L272 47 L272 51 Z", RED, 1.8)) + rays(262, 38) + hall(320, "panic"),
    8: () => lift(100) + bagp(228, 78) + rect(224, 76, 36, 4, INK) + burst(238, 78, 11, 5, 8, RED) + bagp(228, 78) + halo(mini(178, 100, 0.8, "panic")) + arrow(204, 98, 204, 82) + slip(300, 40, 8, 1.5) + line([[292, 32], [310, 50]], 3, RED),
  }, { 6: [214, 1.2] });

  // ---- 刀槍不入草藥 ----
  const village = () => skyHatch() + sun(300, -70, 16) + M.hut(310, 0.9) + ground();
  const doc = (x, pose = "stand", flip) => P(x, pose, flip) + M.feather(x, G);
  const daub = (x, y = G - 34) => path(`M${x - 9} ${y} q4 -9 9 -4 q8 -5 9 5 q2 10 -7 10 q-12 3 -11 -11 Z`, RED, 1.8);
  const aim = (x, f = 1, a = 0) => P(x, "work", f < 0) + (f < 0 ? mirror(x, M.shotgun(x + 16, G - 34, a)) : M.shotgun(x + 16, G - 34, a));
  const shards = (x, y) => [[-14, -4, 20], [-4, -14, 70], [9, -9, 120], [14, 3, 200], [-7, 7, 260]].map(([a, b, r]) => rot(r, x + a, y + b, path(`M${x + a - 6} ${y + b} q6 -8 12 0 Z`, PAPER, 2.2))).join("");
  add("invincible_potion", [180, 1.18], {
    0: () => village() + rect(196, 26, 74, 58, PAPER, 3) + Array.from({ length: 14 }, (_, i) => { const x = 203 + (i % 7) * 9, y = 38 + Math.floor(i / 7) * 22; return line([[x, y], [x + 2, y + 5], [x + 6, y - 4]], 2, RED); }).join("") + aim(88) + dash("M132 104 L166 104") + burst(170, 104, 14, 7, 9, RED) + halo(rot(24, 186, G, person(186, "panic"))) + M.cauldron(248, 0.9),
    1: () => village() + aim(84, 1, -6) + doc(190, "urge", true) + dash("M126 98 L232 98") + P(238, "phone") + burst(238, 102, 14, 7, 9, RED) + path("M112 84 q-5 4 0 8 M116 82 q-5 5 0 10", "none", 2),
    2: () => village() + shards(150, 108) + burst(150, 108, 12, 6, 9, RED) + doc(110, "urge") + P(214, "run") + [[196, 66], [206, 58]].map(([x, y]) => line([[x, y], [x - 12, y - 2]], 2.4)).join(""),
    3: () => village() + aim(92) + halo(person(212, "stand")) + daub(212) + circ(212, G - 34, 17, "none", 2.6) + circ(212, G - 34, 5, INK) + dash("M134 104 L194 104") + doc(272, "urge", true) + burst(212, G - 34, 9, 4, 8, RED),
    4: () => village() + M.cauldron(120, 0.9) + P(168, "stand").split(INK).join(RED) + M.feather(168, G) + circ(165, 80, 1.6) + path("M148 62 l-7 -4 M188 62 l7 -4", "none", 2.4) + P(240, "stand") + bubble(222, 36, path("M208 40 Q210 30 222 30 Q234 30 236 40 Z", PAPER, 2.4) + drop(216, 44, 0.7) + drop(228, 44, 0.7), 1, 40, 30),
    5: () => village() + aim(76, 1, -4) + M.gourd(158, 116, 0.8) + rect(150, 116, 16, 24) + path("M214 140 L218 100 L238 84 L262 98 L268 140 Z", PAPER, 3) + dash("M118 92 L226 92") + burst(224, 92, 11, 5, 8, RED) + dash("M222 94 L196 108") + halo(person(190, "panic")) + daub(190) + burst(196, 124, 10, 5, 8, RED),
    6: () => village() + aim(84) + dash("M128 104 L168 104") + halo(rot(-14, 186, G, person(186, "panic"))) + burst(178, 104, 13, 6, 9, RED) + M.shield(252, G, 1.5) + line([[244, 92], [256, 104]], 3, RED) + path("M270 78 l5 6 l11 -13", "none", 3.4, RED),
    7: () => village() + doc(276, "walk") + line([[270, 104], [262, 110]], 5) + [214, 232, 250].map((x) => ell(x, G - 2, 4, 2)).join("") + M.cauldron(150, 1) + rot(82, 150, 96, M.shield(150, 118, 0.95)) + P(106, "work") + path("M276 104 q8 -6 12 2 q-6 8 -12 -2", "none", 2.4, RED),
    8: () => village() + M.shield(196, G, 1.5) + circ(196, 106, 7, INK, 2) + shards(236, 126) + doc(118, "urge") + [0, 1, 2].map((i) => rect(110 + i * 24, 26, 19, 22, i < 2 ? PAPER : RED, 2.4) + line([[110 + i * 24, 33], [129 + i * 24, 33]], 2)).join("") + P(268, "run"),
  }, { 4: [182, 1.2] });

  // ---- 塑膠袋裝汽油 ----
  const road = () => skyHatch() + K.moon(300, -80) + pines([24, 330, 350], G, 36) + M.highway();
  const bagG = (x, y, k = 1) => M.bagGas(x, y, k);
  const bottle = (x, y, a = 0) => rot(a, x, y, rect(x - 5, y - 16, 10, 16, RED, 1.8) + rect(x - 2.4, y - 21, 5, 5, PAPER, 1.6));
  add("p11_gas_bag", [184, 1.2], {
    0: () => road() + car(166) + fire(206, 108, 1.7) + fire(240, 112, 1.2) + fire(176, 116, 1.1) + fire(262, G, 0.8) + line([[118, 62], [142, 58]], 5, PAPER) + line([[118, 62], [142, 58]], 3) + circ(118, 62, 3, RED, 1.4) + path("M114 54 q-6 -8 0 -15 q6 -7 0 -14", "none", 2.4) + flying(112, 100, -50),
    1: () => road() + ell(132, G + 1, 18, 5, INK) + rot(-7, 210, G, car(170)) + [[146, 88, -20], [128, 70, -50]].map(([x, y, a]) => rot(a, x, y, bagG(x, y, 0.8))).join("") + burst(160, 106, 18, 9, 10, RED) + [[116, 92], [136, 100], [108, 110]].map(([x, y]) => drop(x, y, 1, RED)).join("") + gust([[92, 126, 26]]),
    2: () => road() + car(196) + ell(168, G, 58, 6, RED, 2) + rot(80, 146, 126, bagG(146, 134, 0.7)) + cop(104, "work") + path("M124 108 Q142 100 156 124", "none", 7) + [[160, 118], [168, 112], [172, 124]].map(([x, y]) => drop(x, y, 1)).join("") + slip(150, 48, -8, 1.5) + P(300, "stand"),
    3: () => skyHatch() + K.moon(300, -80) + ground() + path(`M70 ${G} L70 66 Q74 26 112 24 L250 24 Q286 28 292 66 L292 ${G} Z`, INK) + path("M88 82 L92 52 Q96 38 114 38 L248 38 Q266 40 272 82 Z", PAPER) + halo(mini(128, 92, 0.9, "sit")) + line([[132, 62], [98, 56]], 5) + [0, 1, 2, 3, 4, 5].map((i) => bottle(186 + i * 13, 90)).join("") + [0, 1, 2, 3, 4, 5].map((i) => bottle(192 + i * 13, 106)).join("") + circ(94, 54, 3, RED, 1.4) + dash("M94 48 Q140 8 206 58") + burst(212, 66, 13, 6, 9, RED),
    4: () => skyHatch() + K.moon(300, -80) + M.highway() + rect(230, 30, 130, 98, INK, 3) + rect(236, 36, 118, 86, INK, 1.4, PAPER) + [0, 1, 2, 3].map((i) => circ(258 + i * 26, 112, 6, INK, 1.4, PAPER)).join("") + circ(252, 74, 9, RED, 2.2) + car(128) + burst(230, 108, 22, 11, 10, RED) + bubble(158, 48, bottle(148, 58, 70) + rect(164, 44, 10, 16, INK) + line([[162, 60], [177, 60]], 2.6), 1, 48, 34),
    5: () => road() + at(258, G, 0.62, car(0)) + bagG(300, G, 0.4) + dash("M240 130 Q206 118 176 128") + P(150, "walk", true) + M.hut(84, 1) + mini(286, G, 0.6, "urge", { flip: true }),
    6: () => skyHatch() + K.moon(300, -80) + M.highway() + car(150) + boom(226, 62, 0.85) + M.gasCan(130, G, 0.95) + rot(38, 118, 78, rect(110, 74, 15, 10, INK)) + stink(122, 66) + WA.spark(160, 84, 9, 8),
    7: () => road() + car(126) + M.gasCan(238, G, 1) + [[140, 56], [162, 44], [184, 58]].map(([x, y]) => circ(x, y, 3.6) + line([[x + 3, y], [x + 3, y - 15], [x + 11, y - 12]], 2.4)).join("") + `<text x="214" y="78" font-size="21" font-weight="700" fill="${RED}" font-family="Georgia,serif">200</text><text x="262" y="106" font-size="17" font-weight="700" fill="${INK}" font-family="Georgia,serif">-50</text>`,
    8: () => road() + car(196) + P(140, "stand") + M.gasCan(176, G, 0.6) + [[84, 62], [70, 78], [88, 94]].map(([x, y]) => path(`M${x} ${y} q10 -8 20 0 t20 0`, "none", 2.6)).join("") + clock(182, 52, 60, 0, 13),
  });
})(window);
