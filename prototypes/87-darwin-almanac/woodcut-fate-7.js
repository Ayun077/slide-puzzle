/**
 * 落選結局第七批：主線第 61～68 題
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, car, lamp, burst, zz, droppedPhone } = K;
  const { rot, poly, rect, circ, path, mini, pines, moon, rails, train, water, invert, garage } = K;
  const { add, halo, X, down, legs, dash, drop, stink, flame: fire, night, rays, sitDead } = K.fate;
  const { P, flying, crater, boom, boots, cap, cop, slip, plank, hammer, wheel, ringing, bubbles, fish, bullet, dust } = K.fate;
  const { mirror, shift, clock, phoneIn, arrow, gust, bubble, old } = K.fate;
  const M = K.major, SW = K.swords, H = K.history, C = K.cups, T = K.pentacles, WA = K.wands, { smoke } = WA;
  const { paper, fly, ell, zzz, word, cord, ups, wave } = K.fate;
  const label = (x, y, t, w = 48, size = 19, c = RED) => rect(x - w / 2, y - 14, w, 28, PAPER, 3) + `<text x="${x}" y="${y + size * 0.35}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${c}" font-family="Georgia,serif">${t}</text>`;
  const tick = (x, y, c = RED) => path(`M${x - 9} ${y} l6 7 l12 -15`, "none", 3.6, c).replace(/stroke="[^"]*"/, `stroke="${c}"`);
  const cross = (x, y, r = 9) => line([[x - r, y - r], [x + r, y + r]], 3.8, RED) + line([[x + r, y - r], [x - r, y + r]], 3.8, RED);
  Object.assign(K.fate, { label, tick, cross });

  // ---- 淺水跳水：把水切開來看，石頭有多淺一眼就懂 ----
  const pond = (rock = true) => skyHatch(8, 60) + sun(300, -60, 16) + rect(0, 92, W, 100, K.DEEP) + wave(4, 101, 25, PAPER) + poly([[0, -40], [58, -30], [82, 40], [88, 180], [0, 180]], INK) + [[8, 30, 62, 22], [8, 62, 74, 54], [8, 94, 78, 88], [8, 122, 80, 118]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6, PAPER)).join("") + (rock ? path("M112 180 Q118 132 158 126 Q196 122 216 134 Q244 146 250 180 Z", PAPER, 3) + line([[150, 140], [176, 136]], 1.8) + line([[196, 146], [214, 152]], 1.8) : "");
  const mate = (x, pose = "panic") => halo(mini(x, 28 - Math.max(0, x - 58), 0.72, pose));
  const headFirst = (x, top) => halo(rot(180, x, top + 33, person(x, "fly", { ground: top + 66 })));
  add("c05_shallow_dive", [162, 1.2], {
    0: () => pond() + mate(30) + mate(50) + headFirst(182, 62) + burst(182, 124, 17, 8, 10, RED) + word(226, 60, "3", 26, RED) + [[150, 84], [212, 82]].map(([x, y]) => drop(x, y, 1.1)).join(""),
    1: () => pond() + mate(40) + halo(person(182, "crouch", { ground: 128 })) + burst(196, 116, 13, 6, 9, RED) + [[162, 74], [204, 74]].map(([x, y]) => arrow(x, y - 22, x, y)).join("") + word(222, 66, "2", 24, RED),
    2: () => pond(false) + ell(182, 164, 42, 32, PAPER, 3) + mate(40) + halo(circ(182, 112, 17) + circ(194, 98, 8)) + path("M172 104 Q184 100 192 114 Q184 124 172 118", "none", 2.4, PAPER).replace(/stroke="[^"]*"/, `stroke="${PAPER}"`) + burst(180, 130, 12, 6, 9, RED) + [[148, 82], [216, 82]].map(([x, y]) => drop(x, y, 1.1)).join(""),
    3: () => pond() + mate(40) + legs(182, 94) + arrow(170, 40, 108, 40) + arrow(190, 40, 262, 40) + tick(182, 26) + line([[238, 96], [238, 124]], 3, PAPER) + line([[231, 96], [245, 96]], 3, PAPER) + line([[231, 124], [245, 124]], 3, PAPER) + word(252, 118, "1.5", 18, PAPER),
    4: () => pond(false) + path("M96 180 Q110 134 178 132 Q246 134 268 180 Z", PAPER, 3) + halo(person(182, "panic", { ground: 144 })) + path("M150 180 Q152 138 182 136 Q212 138 214 180 Z", PAPER) + [[160, 146], [198, 150], [180, 156]].map(([x, y]) => ell(x, y, 4, 2, INK, 1)).join("") + mate(40, "phone") + clock(238, 52, 0, 120, 14),
    5: () => pond() + path("M150 94 Q160 40 128 14 Q156 18 166 42 Q168 6 184 -14 Q198 8 200 42 Q212 16 240 12 Q206 42 216 94 Z", PAPER, 3.4) + [[116, 28], [136, -6], [226, -8], [254, 28], [110, 58], [258, 60]].map(([x, y]) => drop(x, y, 1.5)).join("") + mate(30) + mate(50) + bubbles(180, 122, 1),
    6: () => pond() + rect(222, 60, 6, 40) + poly([[198, 34], [252, 34], [268, 47], [252, 60], [198, 60]], PAPER, 3) + arrow(208, 47, 250, 47) + legs(168, 94) + mate(26) + halo(mini(50, 28, 0.8, "reach")) + capAt(56, -14),
    7: () => pond(false) + halo(person(176, "panic", { ground: 152 })) + rect(150, 116, 52, 50, K.DEEP, 0) + wave(146, 116, 4, PAPER) + shift(-114, 0, path("M222 104 L252 100 L256 120 L243 122 L239 111 L235 123 L222 124 Z", RED, 2.6) + wave(214, 126, 3, PAPER)) + dash("M56 -6 Q140 -10 170 66") + mate(36, "phone"),
    8: () => pond() + halo(rot(90, 186, 92, line([[186, 70], [186, 92]], 8) + line([[186, 92], [180, 114]], 7) + line([[186, 92], [193, 114]], 7) + line([[186, 74], [172, 66]], 6) + line([[186, 74], [200, 66]], 6) + circ(188, 60, 8))) + burst(150, 122, 10, 5, 8, RED) + dash("M152 118 Q166 100 176 108") + mate(40) + [[134, 84], [226, 84]].map(([x, y]) => `<path d="M${x - 8} ${y} q8 -6 16 0" fill="none" stroke="${INK}" stroke-width="2"/>`).join(""),
  });
  function capAt(x, y) { return path(`M${x - 8} ${y} Q${x - 8} ${y - 9} ${x} ${y - 9} Q${x + 8} ${y - 9} ${x + 8} ${y} L${x + 14} ${y + 1} L${x - 8} ${y + 1} Z`, RED, 1.8); }

  // ---- 律師示範 ----
  const inn = () => plankWall() + H.windowPane(30, 30) + floorBoards();
  const desk = (x = 206, w = 84) => rect(x, 100, w, 7) + rect(x + 6, 104, 5, 36) + rect(x + w - 11, 104, 5, 36);
  const gunT = (x, k = 0.85) => H.pistol(x, 92, k, -4);
  const law = (x, pose = "stand", flip) => P(x, pose, flip) + M.tie(x);
  const jury = () => rect(214, 96, 130, 46, INK) + rect(214, 92, 130, 7, PAPER, 2.6);
  add("x01_lawyer", [184, 1.2], {
    0: () => inn() + desk(218) + gunT(248) + law(158, "panic") + burst(168, 100, 19, 9, 11, RED) + H.pistol(188, 122, 0.8, 60, RED) + [84, 110].map((x) => P(x, "stand")).join("") + bubble(98, 50, tick(98, 50), 1, 40, 30),
    1: () => inn() + desk(214, 96) + gunT(224) + gunT(264) + law(140, "reach") + bubble(178, 58, word(163, 66, "砰", 24, RED), 1, 46, 34) + P(100, "urge"),
    2: () => inn() + law(124, "panic") + burst(136, 94, 17, 8, 10, RED) + P(212, "reach", true) + H.pistol(188, 92, 0.85, 0, INK, -1) + line([[156, 92], [172, 92]], 2.6, RED) + arrow(240, 48, 184, 48, INK, 2.8) + arrow(184, 60, 240, 60, INK, 2.8),
    3: () => inn() + law(166, "panic") + burst(176, 100, 18, 8, 10, RED) + H.pistol(196, 118, 0.85, 50) + rect(222, 30, 48, 48, PAPER, 3.4) + rect(222, 30, 48, 12, RED, 2) + word(232, 68, "+1", 24) + P(98, "panic"),
    4: () => inn() + rect(196, -260, 9, 402) + law(134, "reach") + bubble(156, 44, word(141, 52, "砰", 24, RED), -1, 46, 34) + ringing(178, 92) + P(240, "push", true) + zzz(250, 60) + word(268, 66, "!", 24, RED) + desk(70, 44) + H.pistol(84, 92, 0.7, -4),
    5: () => inn() + law(236, "panic", true) + down(120) + H.pistol(160, 122, 0.85, -36, RED) + dash("M190 108 L222 94") + burst(228, 98, 15, 7, 9, RED) + arrow(238, 44, 186, 80, INK, 2.8),
    6: () => inn() + law(150, "reach") + H.pistol(170, 92, 0.95, 0) + bubble(214, 46, word(199, 54, "喀", 24, INK), 1, 46, 34) + P(238, "urge", true) + P(268, "stand", true) + [0, 1, 2, 3].map((i) => bullet(254 + i * 9, 76, -90, 0.6)).join(""),
    7: () => paper() + ground() + jury() + [232, 262, 292].map((x) => halo(circ(x, 76, 8) + line([[x, 84], [x, 94]], 9))).join("") + [228, 258, 288].map((x) => word(x, 58, "?", 20, RED)).join("") + old(150, "reach") + M.tie(150) + bubble(130, 42, H.pistol(120, 42, 0.8, 0), 1, 52, 32),
    8: () => inn() + rot(-24, 170, 122, rect(128, 118, 44, 7)) + rot(26, 210, 122, rect(192, 118, 44, 7)) + rot(30, 140, 134, rect(138, 118, 5, 26)) + rot(-24, 232, 132, rect(230, 118, 5, 26)) + down(170, G - 14) + H.pistol(248, 134, 0.8, 20) + label(212, 58, "$", 38, 22) + law(106, "panic") + P(280, "phone", true),
  });

  // ---- 噴射單車 ----
  const road = () => skyHatch() + sun(300, -70, 16) + pines([20, 340], G, 36) + WA.roadDown();
  const bk = (x, fire = 0, a = 0, k = 1.1, y = G) => halo(WA.bike(x, y, k, a, fire));
  const rider = (x, y = G, a = 0) => halo(rot(a, x, y - 40, circ(x + 14, y - 76, 8) + line([[x + 10, y - 66], [x - 8, y - 44]], 8) + line([[x + 8, y - 62], [x + 26, y - 48]], 6.5) + line([[x - 8, y - 44], [x + 10, y - 32], [x + 4, y - 14]], 7)));
  const valve = (x, y) => rect(x - 34, y - 20, 68, 40, PAPER, 3.2) + rect(x - 28, y - 13, 26, 26, RED, 2) + rect(x + 2, y - 13, 26, 26, PAPER, 2) + word(x - 26, y + 6, "ON", 15, PAPER) + word(x + 2, y + 5, "OFF", 12);
  add("w18_jet_bike", [186, 1.15], {
    0: () => road() + bk(238, 1, 0, 1.1) + fly(148, 112, 96) + dash("M212 74 Q176 60 158 88") + [[96, 132], [110, 138]].map(([x, y]) => line([[x, y], [x + 16, y]], 2.6)).join("") + tick(262, 50),
    1: () => road() + bk(196, 1) + rider(196) + valve(214, 28) + gust([[84, 104, 26], [78, 118, 32]]) + word(146, 40, "!", 26, RED),
    2: () => road() + bk(196, 1) + rider(196) + line([[204, 126], [222, 138]], 7) + burst(226, 138, 14, 7, 9, RED) + [[242, 128], [252, 118], [258, 134]].map(([x, y]) => circ(x, y, 2.4, RED, 1)).join("") + label(238, 48, "4", 34, 22) + shoe(110, 136, 20) + shoe(88, 138, -14),
    3: () => road() + bk(206, 1) + rider(206) + rot(30, 128, 126, rect(118, 122, 20, 7, RED, 2)) + rot(-40, 100, 134, rect(92, 131, 16, 6, INK)) + dash("M176 134 Q156 116 138 122") + word(118, 104, "?", 22) + gust([[106, 72, 34], [98, 86, 40]]),
    4: () => skyHatch() + sun(90, -60, 16) + poly([[-10, 180], [-10, 146], [70, 142], [250, 88], [370, 88], [370, 180]], INK) + line([[84, 148], [248, 98]], 1.6, PAPER) + rot(-16.7, 166, 112, bk(166, 1, 0, 0.95, 112) + rider(166, 112)) + smoke(92, 104, 2) + [272, 298].map((x) => halo(mini(x, 88, 0.75, "phone", { flip: true }))).join("") + arrow(196, 44, 236, 32, RED, 3.4),
    5: () => road() + rect(204, 22, 104, 118, PAPER, 3.4) + rect(196, 12, 120, 18, RED, 3) + [262].map((x) => circ(x, 64, 17, PAPER, 3.4) + [0, 45, 90, 135].map((a) => rot(a, x, 64, line([[x - 16, 64], [x + 16, 64]], 1.6))).join("")).join("") + bk(140, 0, 0, 1) + P(208, "work", true) + M.wrench(186, 86, 20) + label(238, 108, "$0", 40, 18),
    6: () => road() + bigT(96) + cord("M100 88 Q150 78 176 104", 3) + bk(206, 0, -14, 1.05) + fly(276, 74, 84) + dash("M220 62 Q240 48 256 62") + label(152, 56, "20", 42, 20) + gust([[226, 92, 22]]),
    7: () => road() + bigT(182) + cord("M182 112 Q206 104 226 116", 3) + path("M182 146 m-70 -10 a70 16 0 1 1 6 8", "none", 2.6) + path("M182 146 m-46 -8 a46 11 0 1 1 6 6", "none", 2.6) + bk(248, 1, 0, 0.9) + rider(248, G + 2) + arrow(238, 32, 206, 32),
    8: () => skyHatch() + sun(300, -90, 16) + ground() + Array.from({ length: 15 }, (_, i) => 70 + i * 13).filter((x) => x < 236).map((x) => line([[x, G], [x, 104]], 3) + line([[x, 122], [x - 6, 112]], 2.4) + line([[x, 118], [x + 6, 108]], 2.4)).join("") + rect(66, 126, 176, 12, PAPER, 2.4) + rect(236, 58, 88, 82, RED, 3.4) + poly([[228, 60], [280, 22], [332, 60]], INK, 2) + burst(246, 116, 24, 11, 11, PAPER) + legs(238, 128) + gust([[84, 132, 40], [150, 132, 50]]),
  });
  function shoe(x, y, a) { return rot(a, x, y, path(`M${x - 8} ${y - 6} L${x} ${y - 6} L${x + 10} ${y} L${x + 10} ${y + 4} L${x - 8} ${y + 4} Z`, RED, 1.8)); }
  function bigT(x) { return line([[x, G], [x, 70]], 13) + circ(x - 18, 44, 20, INK, 2) + circ(x + 18, 42, 21, INK, 2) + circ(x, 22, 23, INK, 2); }

  // ---- 載廢鐵的小船 ----
  const river = (y = 100) => skyHatch(8, 84) + sun(300, -60, 15) + path(`M0 88 L0 74 Q60 66 120 76 T240 72 T360 76 L360 ${y + 2} L0 ${y + 2} Z`, INK) + rect(0, y, W, 90, INK) + wave(4, y + 9, 25, PAPER);
  const hull = (x, y, d = 0, k = 1) => M.skiff(x, y, k, d);
  const inBoat = (x, pose, y = 104, flip) => P(x, pose, flip, y);
  const lead = (x, y, k = 0.7) => M.scrap(x, y, k);
  const deepWater = (y = 66) => skyHatch(8, 50) + sun(300, -90, 15) + rect(0, y, W, 120, INK) + wave(4, y + 9, 25, PAPER);
  const sunk = (s) => `<g>${s.split(INK).join("#q").split(PAPER).join(INK).split("#q").join(PAPER)}</g>`;
  add("p08_scrap_boat", [184, 1.2], {
    0: () => river() + rect(0, 86, 96, 90, INK) + rect(272, 86, 100, 90, INK) + rot(-28, 184, 104, hull(184, 106, 0, 0.8)) + halo(person(166, "panic", { ground: 134 })) + rect(96, 108, 176, 60, INK) + wave(100, 110, 12, PAPER) + dash("M92 72 L184 72") + arrow(222, 40, 222, 60) + word(230, 48, "1/2", 20, RED),
    1: () => river() + rot(20, 180, 110, hull(180, 110) + lead(214, 92, 0.62) + halo(person(176, "panic", { ground: 100 }))) + rect(90, 118, 200, 60, INK) + wave(94, 122, 13, PAPER) + arrow(256, 66, 270, 96) + rot(-50, 124, 50, line([[124, 34], [124, 78]], 3.4) + path("M119 38 L119 18 Q124 11 129 18 L129 38 Z", PAPER, 2.4)),
    2: () => river() + rot(24, 184, 110, hull(180, 110) + lead(150, 92, 0.6)) + rect(90, 116, 190, 60, INK) + wave(94, 120, 13, PAPER) + halo(rot(36, 224, 92, person(224, "lower", { ground: 112 }))) + rot(20, 266, 98, rect(250, 82, 34, 26, RED, 3)) + arrow(270, 48, 270, 72),
    3: () => river() + rect(252, 88, 120, 90, INK) + M.bucket(272, 88, 1) + label(222, 40, "2", 34, 22) + [[150, 104], [176, 108], [198, 103]].map(([x, y], i) => circ(x, y - i * 6, 4, "none", 2)).join("") + tick(296, 40) + dash("M210 92 Q236 72 262 78") + sunk(at(150, 140, 0.8, path("M-62 -20 L56 -20 L52 6 L-48 6 Z", PAPER, 3))),
    4: () => paper() + floorBoards() + rect(196, 100, 88, 7) + rect(202, 104, 5, 36) + rect(272, 104, 5, 36) + P(158, "stand") + [[136, 118], [180, 118]].map(([x, y]) => WA.spark(x, y, 9, 6)).join("") + [[226, 88, 30], [252, 90, -20]].map(([x, y, a]) => rot(a, x, y, line([[x - 14, y], [x + 14, y]], 2.6))).join("") + path("M226 88 Q228 100 236 100 L246 100 Q254 100 256 88 Z", RED, 2.4) + label(240, 44, "5000", 62, 19) + [0, 1, 2, 3].map((i) => line([[104 + i * 9, 40], [104 + i * 9, 58]], 3.4, RED)).join(""),
    5: () => river() + hull(150, 112) + lead(134, 96, 0.62) + rect(80, 116, 150, 60, INK) + wave(86, 118, 10, PAPER) + fly(228, 70, 110) + rot(30, 276, 60, rect(266, 48, 24, 22, RED, 2.6)) + dash("M172 62 Q200 40 222 54") + [[212, 98], [222, 108], [236, 100], [246, 110]].map(([x, y]) => circ(x, y, 3.4, PAPER, 2)).join(""),
    6: () => deepWater() + rot(-14, 180, 60, hull(180, 74, 0, 0.7)) + rect(110, 72, 60, 20, INK) + path("M136 72 Q128 96 146 128", "none", 2.6, PAPER).replace(/stroke="[^"]*"/, `stroke="${PAPER}"`) + rect(0, 140, W, 40, PAPER, 3) + sunk(lead(146, 142, 0.62)) + sunk(person(224, "work", { ground: 142, flip: true })) + bubbles(226, 70, 1) + [[238, 76], [244, 64]].map(([x, y]) => circ(x, y, 3, INK, 1.6, PAPER)).join(""),
    7: () => river() + hull(150, 112) + rect(80, 118, 150, 60, INK) + wave(86, 122, 10, PAPER) + path("M100 104 L52 134", "none", 3, RED).replace(/stroke="[^"]*"/, `stroke="${RED}"`) + sunk(lead(44, 142, 0.5)) + fly(236, 74, 78) + dash("M164 84 Q188 56 208 62") + [[262, 100], [274, 94], [286, 102]].map(([x, y]) => circ(x, y, 3.4, PAPER, 2)).join(""),
    8: () => deepWater(94) + hull(170, 96, 0, 0.85) + halo(person(172, "urge", { ground: 86 })) + gust([[80, 82, 26], [74, 92, 30]]) + rect(0, 146, W, 40, PAPER, 3) + sunk(lead(206, 148, 0.62)) + label(140, 128, "5000", 58, 18),
  });
  // ---- 乾冰瓶 ----
  const yardD = () => skyHatch() + sun(300, -70, 16) + ground();
  const bt = (x, y = G, fat = 5, k = 1, a = 0) => WA.pet(x, y, fat, k, a);
  const bits = (x, y, r = 40) => [20, 65, 110, 160, 200, 250, 300, 340].map((a) => rot(a, x, y, rect(x + r, y - 2, 9, 4, PAPER, 1.8))).join("");
  const pals = (pose = "panic") => P(92, pose) + P(116, pose);
  const lid = (x, y, a = 0) => rot(a, x, y, rect(x - 7, y - 4, 14, 8, RED, 2.2));
  const towel = (x) => path(`M${x - 18} ${G} Q${x - 22} ${G - 30} ${x} ${G - 38} Q${x + 22} ${G - 30} ${x + 18} ${G} Z`, PAPER, 3) + line([[x - 16, G - 12], [x + 16, G - 12]], 3, RED) + line([[x - 17, G - 18], [x + 17, G - 18]], 2, RED);
  const kick = (x) => halo(line([[x, 92], [x - 6, 114]], 8) + line([[x - 6, 114], [x - 14, G]], 7.5) + line([[x - 6, 114], [x + 14, 118], [x + 30, 126]], 7.5) + line([[x, 96], [x - 18, 104]], 6) + line([[x, 96], [x + 16, 90]], 6) + circ(x + 2, 82, 8));
  add("w09_dry_ice_bottle", [184, 1.2], {
    0: () => yardD() + pals() + P(196, "reach") + bt(226, 100, 8, 0.95, 20) + burst(226, 78, 30, 14, 12, RED) + burst(226, 78, 15, 7, 9, PAPER) + bits(226, 78, 34) + [[206, 38], [246, 38]].map(([x, y]) => path(`M${x - 8} ${y} q8 -9 16 0`, "none", 2.6)).join(""),
    1: () => yardD() + pals() + halo(person(182, "crouch")) + bt(224, G, 8, 0.95) + lid(206, 62, -40) + dash("M222 92 Q218 78 210 68") + burst(200, 76, 13, 6, 9, RED) + rays(224, 100),
    2: () => yardD() + kick(160) + burst(214, 122, 28, 13, 12, RED) + burst(214, 122, 14, 6, 9, PAPER) + bits(214, 122, 32) + rot(50, 246, 66, boots(246, 66)) + dash("M222 100 Q232 80 240 74") + P(84, "panic") + P(300, "panic", true),
    3: () => yardD() + pals() + halo(person(184, "stand")) + bt(212, 108, 9, 1) + path("M196 50 A17 9 0 1 1 226 54", "none", 3, RED).replace(/stroke="[^"]*"/, `stroke="${RED}"`) + poly([[222, 46], [234, 54], [220, 60]], RED, 1.6) + [0, 1].map((i) => path(`M${196 - i * 7} ${76 - i * 3} q-5 9 0 18 M${232 + i * 7} ${76 - i * 3} q5 9 0 18`, "none", 2.4)).join(""),
    4: () => yardD() + pals() + halo(person(186, "lower")) + bt(214, G, 7, 1) + lid(212, 78, 30) + burst(206, 84, 14, 7, 9, RED) + arrow(236, 104, 236, 62) + smoke(222, 88, 2),
    5: () => yardD() + kick(168) + path(`M206 ${G} Q200 ${G - 10} 214 ${G - 12} Q206 ${G - 20} 218 ${G - 22} L230 ${G - 20} Q224 ${G - 12} 236 ${G - 10} Q242 ${G - 4} 234 ${G} Z`, PAPER, 2.6) + lid(236, 74, 30) + dash("M224 112 Q234 98 236 84") + gust([[242, 122, 22], [246, 132, 26]]) + [84, 106, 128].map((x) => P(x, "stand", true)).join("") + label(184, 36, "×10", 54, 20),
    6: () => yardD() + pals() + halo(person(186, "stand")) + rot(-8, 214, 96, shift(28, -34, towel(186))) + [[186, 62], [238, 60], [182, 92], [242, 90]].map(([x, y]) => line([[x, y], [x + (x < 214 ? -8 : 8), y - 4]], 2.8)).join("") + word(224, 50, "?", 24, RED),
    7: () => yardD() + pals() + halo(person(182, "crouch")) + bt(222, G, 8, 1) + path("M206 92 Q222 68 250 84 Q254 98 244 104 Q232 88 206 98 Z", PAPER, 3) + line([[212, 90], [244, 90]], 2.8, RED) + burst(206, 104, 14, 7, 9, RED) + bits(212, 100, 24),
    8: () => night(90) + ground() + [104, 256].map((x) => rect(x - 3, 20, 6, 120) + rect(x - 16, 26, 32, 5)).join("") + path("M104 28 Q180 52 256 28", "none", 3) + path("M160 40 L200 40 Q206 64 198 78 Q180 72 162 80 Q156 60 160 40 Z", PAPER, 3) + line([[161, 66], [201, 64]], 3, RED) + WA.spark(180, 34, 13, 8) + P(214, "reach", true) + rect(190, 84, 6, 14, PAPER, 2) + drop(193, 78, 1, RED) + P(140, "panic"),
  });

  // ---- 結凍的油箱 ----
  const cold = () => night(90) + WA.snow() + ground();
  const tk = (x) => WA.truck(x);
  const logs = (x, k = 0.8) => WA.wood(x) + fire(x, G - 4, k);
  const drum = (x, y = G, a = 0) => rot(a, x, y, rect(x - 11, y - 24, 22, 24, RED, 2.6) + line([[x - 11, y - 17], [x + 11, y - 17]], 1.8) + path(`M${x - 9} ${y - 24} Q${x} ${y - 38} ${x + 9} ${y - 24}`, "none", 2.2));
  const quilt = (x, gy = G) => halo(circ(x, gy - 54, 8)) + path(`M${x - 10} ${gy - 46} Q${x} ${gy - 52} ${x + 10} ${gy - 46} Q${x + 24} ${gy - 20} ${x + 20} ${gy} L${x - 20} ${gy} Q${x - 24} ${gy - 20} ${x - 10} ${gy - 46} Z`, PAPER, 3) + [[-8, -30], [8, -30], [-10, -12], [10, -12]].map(([a, b]) => rect(x + a - 4, gy + b - 4, 8, 8, RED, 1.2)).join("");
  add("w16_frozen_tank", [186, 1.12], {
    0: () => cold() + rot(-16, 214, 60, shift(0, -48, tk(150))) + arrow(286, 88, 286, 46) + fire(196, G, 1.5) + fire(224, G, 1.2) + burst(206, 112, 20, 9, 11, PAPER) + fly(116, 88, -60),
    1: () => cold() + tk(168) + burst(222, 116, 34, 16, 13, RED) + burst(222, 116, 17, 8, 10, PAPER) + halo(person(148, "panic")) + rect(180, 100, 22, 26, RED, 3) + logs(104) + [[188, 90], [196, 86]].map(([x, y]) => path(`M${x} ${y} q-4 -6 0 -12`, "none", 2.2)).join(""),
    2: () => cold() + tk(226) + logs(120, 0.9) + drum(148) + fire(150, G - 24, 1.4) + burst(156, 92, 16, 7, 9, PAPER) + halo(rot(14, 194, G, person(194, "panic"))) + clock(196, 34, 0, 20, 14),
    3: () => cold() + tk(236) + logs(116, 0.9) + quilt(180) + path(`M164 ${G - 8} Q144 ${G - 14} 124 ${G - 2} L164 ${G} Z`, PAPER, 2.6) + fire(146, G - 4, 0.8) + fire(166, G - 8, 0.6) + word(202, 78, "!", 26, RED),
    4: () => cold() + tk(178) + halo(person(156, "push")) + rect(182, 94, 22, 28, PAPER, 3) + [[188, 102], [198, 112]].map(([x, y]) => rect(x - 3, y - 3, 6, 6, RED, 1)).join("") + smoke(180, 80, 3) + fire(232, G - 6, 1.3) + burst(232, 118, 18, 8, 10, PAPER) + word(172, 40, "1", 20, INK) + arrow(190, 34, 212, 34) + word(220, 40, "2", 20, RED),
    5: () => skyHatch(8, 104) + sun(300, -30, 18) + WA.snow() + ground() + at(150, G, 1.25, rect(-62, -62, 126, 50, INK, 2, PAPER) + rect(-50, -54, 100, 34, PAPER, 2) + [-46, 44].map((x) => circ(x, -9, 10, INK, 3, PAPER)).join("")) + circ(112, 92, 8) + path("M122 104 Q126 84 148 88 L196 92 Q204 98 200 104 Z", RED, 2.8) + zzz(118, 82) + drum(150, G + 2) + drop(150, 112, 0.8) + car(268),
    6: () => cold() + tk(236) + logs(150, 1.1) + halo(person(182, "sit")) + fire(164, 108, 0.7) + bubble(214, 48, zeroHand(214, 48), -1, 44, 34) + dash("M60 146 L120 146") + label(88, 112, "1 km", 50, 15, INK),
    7: () => cold() + tk(60) + rect(222, 76, 6, G - 76, INK) + P(176, "reach") + rot(-8, 236, 70, rect(192, 44, 92, 42, RED, 3.2) + line([[204, 74], [232, 74]], 3.4, PAPER) + line([[212, 67], [203, 74], [212, 81]], 3.4, PAPER) + `<text x="238" y="80" font-size="17" font-weight="700" fill="${PAPER}" font-family="Georgia,serif">600</text>` + rect(206, 49, 11, 14, PAPER, 1) + path("M217 53 l5 3 l0 7", "none", 2.2, PAPER).replace(/stroke="[^"]*"/, `stroke="${PAPER}"`)),
    8: () => cold() + tk(236) + logs(104, 0.9) + drum(204, 104, 18) + halo(person(182, "reach")) + path(`M206 ${G - 1} Q180 ${G + 1} 150 ${G - 1} T104 ${G - 1}`, "none", 5, RED).replace(/stroke="[^"]*"/, `stroke="${RED}"`) + [128, 146, 164].map((x, i) => fire(x, G - 1, 0.5 + i * 0.12)).join("") + arrow(130, 66, 166, 66) + [0, 1, 2].map((i) => drop(212 + i * 3, 112 + i * 9, 0.9, RED)).join(""),
  });
  function zeroHand(x, y) { return path(`M${x - 8} ${y + 9} L${x - 8} ${y - 6} M${x - 3} ${y + 9} L${x - 3} ${y - 10} M${x + 2} ${y + 9} L${x + 2} ${y - 9} M${x + 7} ${y + 9} L${x + 7} ${y - 5}`, "none", 3.4) + line([[x - 14, y + 10], [x + 14, y - 11]], 3, RED); }
  // ---- 鱷魚河 ----
  const swamp = (y = 112) => skyHatch(8, 90) + sun(300, -60, 16) + pines([330, 348], y, 34) + rect(0, y, W, 80, INK) + wave(4, y + 9, 25, PAPER);
  const shore = (x = 96, y = 104) => path(`M0 ${y} L${x} ${y} Q${x + 14} ${y + 20} ${x + 20} 180 L0 180 Z`, INK, 2, PAPER);
  const croc = (x, y, open = true, k = 1.2, f = 1) => (f > 0 ? C.gator(x, y, open, k) : mirror(x, C.gator(x, y, open, k)));
  const eyes = (x, y, k = 1) => at(x, y, k * 1.5, path("M-34 4 Q-26 -4 -10 -3 Q-8 -13 0 -12 Q7 -12 8 -4 Q28 -4 44 4 Z", INK, 2, PAPER) + circ(0, -6, 2.8, PAPER) + circ(0, -6, 1.2));
  const log = (x, y, w = 60) => rect(x - w / 2, y - 7, w, 14, PAPER, 3) + ell(x + w / 2, y, 5, 7, PAPER, 2.6) + line([[x - w / 2 + 8, y - 2], [x + w / 2 - 14, y - 2]], 1.6) + line([[x - w / 2 + 14, y + 3], [x + w / 2 - 20, y + 3]], 1.6);
  const angler = (x, pose = "work", flip) => P(x, pose, flip, 104) + path(`M${x - 14} 48 L${x + 14} 48 L${x + 7} 48 Q${x + 6} 36 ${x} 36 Q${x - 6} 36 ${x - 7} 48 Z`, RED, 2.2);
  const waiting = (x = 322, pose = "urge") => rect(296, 106, 80, 80, INK, 2, PAPER) + P(x, pose, true, 106);
  add("c02_alligator_swim", [184, 1.2], {
    0: () => swamp() + shore(78) + halo(line([[196, 108], [176, 98]], 8) + line([[176, 98], [160, 84]], 6.5) + circ(188, 94, 8)) + croc(204, 122, true, 1) + [[156, 106], [214, 74]].map(([x, y]) => drop(x, y, 1.1)).join("") + dash("M100 118 L150 118") + [0, 1].map((i) => ell(66 - i * 16, 101, 6, 2.6, RED, 1.4)).join(""),
    1: () => skyHatch(8, 60) + sun(300, -60, 16) + rect(0, 62, W, 130, INK) + wave(4, 71, 25, PAPER) + mirror(180, shift(0, -26, path("M84 172 L92 150 L100 144 L110 150 L120 142 L130 149 L142 140 L154 148 L166 139 L178 147 L190 139 L202 147 L214 141 L226 149 L250 146 Q262 138 268 148 L314 156 L314 164 L226 168 L216 176 L206 168 L130 168 L120 176 L110 168 Z", PAPER, 3) + circ(260, 149, 3.4) + [270, 281, 292, 303].map((x) => poly([[x, 164], [x + 4, 157], [x + 8, 164]], PAPER, 1.4)).join(""))) + halo(person(176, "stand", { ground: 115 })) + word(204, 48, "?", 24, RED),
    2: () => swamp() + log(140, 114, 66) + halo(line([[126, 106], [150, 100]], 8) + circ(158, 92, 8) + line([[148, 102], [160, 108]], 6)) + eyes(236, 114, 1.15) + arrow(270, 86, 206, 86) + arrow(112, 78, 160, 78, INK, 2.8),
    3: () => swamp() + shore(118) + P(98, "stand", false, 104) + eyes(196, 114, 1.25) + path("M112 52 L182 100", "none", 2).replace("/>", ' stroke-dasharray="4 5"/>') + clock(168, 34, 30, 0, 15) + label(214, 34, "5", 34, 20),
    4: () => swamp() + shore(96) + halo(person(152, "lower", { ground: 122 })) + rect(120, 112, 70, 14, INK) + wave(122, 118, 4, PAPER) + ell(176, 104, 10, 4, RED, 2) + croc(206, 122, true, 1.05) + word(158, 34, "!", 26, RED),
    5: () => swamp() + shore(50) + croc(176, 118, false, 1.5) + halo(line([[172, 102], [196, 92]], 8) + circ(204, 84, 8) + line([[172, 102], [152, 106]], 7) + line([[192, 94], [206, 102]], 6)) + word(226, 74, "!", 28, RED) + gust([[104, 100, 28], [96, 110, 26]]),
    6: () => swamp() + shore(118) + angler(92, "urge", false) + clock(136, 30, 60, 0, 14) + tick(136, 56) + clock(214, 30, 60, 0, 14) + halo(line([[206, 104], [186, 92]], 7) + circ(200, 90, 8)) + croc(212, 122, true, 1) + arrow(158, 30, 192, 30, INK, 2.8),
    7: () => swamp() + shore(166) + angler(148, "reach", true) + halo(person(108, "panic", { ground: 104 })) + path("M168 60 Q190 66 178 84 M182 92 Q190 102 176 104", "none", 2.6) + bubble(166, 14, cross(166, 14, 7), 1, 40, 28) + eyes(240, 114, 1.2) + clock(214, 40, 0, 60, 13),
    8: () => swamp() + shore(128) + angler(96, "work") + line([[112, 66], [160, 34]], 3.6) + path("M160 34 Q196 52 206 90", "none", 2.2) + halo(rot(-20, 194, 104, line([[178, 104], [204, 98]], 8) + circ(168, 104, 8) + line([[204, 98], [226, 92]], 7) + line([[204, 98], [224, 106]], 7))) + path("M200 88 q8 -2 8 6 q-4 6 -9 1", "none", 2.6, RED).replace(/stroke="[^"]*"/, `stroke="${RED}"`) + eyes(268, 114, 1) + arrow(222, 70, 180, 70) + poly([[232, 118], [252, 112], [246, 118], [254, 122], [232, 126]], PAPER, 2.4),
  });

  // ---- 車頂的沙發 ----
  const hw = () => skyHatch(8, 92) + sun(300, -80, 16) + rect(0, G - 2, W, 46, INK) + line([[0, G - 12], [W, G - 12]], 3) + [20, 100, 180, 260, 340].map((x) => line([[x, G + 8], [x + 30, G + 8]], 2.4, PAPER)).join("");
  const sf = (x, y, a = 0, w = 64) => rot(a, x, y, at(x - w / 2, y - 12, 1, rect(0, 0, w, 14, RED, 2.6) + rect(-4, 5, 11, 20, RED, 2.6) + rect(w - 7, 5, 11, 20, RED, 2.6) + rect(6, 13, w - 12, 11, RED, 2.6) + line([[w / 2, 13], [w / 2, 24]], 2) + line([[4, 25], [4, 29]], 3) + line([[w - 4, 25], [w - 4, 29]], 3)));
  const c0 = (x) => halo(car(x, G - 2));
  const lorry = (x) => halo(rect(x, G - 74, 74, 60, INK) + rect(x + 6, G - 68, 62, 46, PAPER, 2) + line([[x + 37, G - 68], [x + 37, G - 22]], 2.4) + circ(x + 16, G - 12, 9) + circ(x + 60, G - 12, 9)) + rect(x + 2, G - 20, 9, 6, RED, 1.4) + rect(x + 63, G - 20, 9, 6, RED, 1.4);
  add("p07_roof_sofa", [184, 1.15], {
    0: () => hw() + c0(188) + sf(152, 54, -16) + fly(148, 36, 78) + [[92, 60, 30], [84, 74, 36]].map(([x, y, l]) => line([[x, y], [x + l, y]], 2.6)).join("") + path("M206 96 Q190 86 176 66", "none", 3, RED).replace(/stroke="[^"]*"/, `stroke="${RED}"`) + dash("M222 84 Q200 56 178 48"),
    1: () => hw() + c0(80) + lorry(262) + sf(212, 62, 12) + fly(170, 56, 82) + rect(254, G - 24, 10, 8, RED, 1.6) + burst(258, G - 20, 10, 5, 8, RED) + arrow(196, 26, 236, 34),
    2: () => hw() + halo(person(152, "push")) + sf(190, 100, 0, 58) + c0(36) + burst(142, 108, 16, 7, 9, RED) + dash("M176 50 L150 86") + word(128, 48, "?", 22) + arrow(100, 72, 128, 72),
    3: () => hw() + c0(208) + sf(160, 54, -20) + cord("M178 64 Q150 84 132 80", 3) + fly(118, 90, 80) + cord("M136 74 q-8 8 2 12 q9 -4 2 -12", 3) + word(150, 26, "1", 21, RED) + word(100, 60, "2", 21, RED) + gust([[82, 120, 28], [76, 130, 34]]),
    4: () => hw() + c0(96) + lorry(268) + sf(150, 76, -4) + fly(232, 66, 88) + dash("M178 58 Q198 44 214 54") + [[92, G - 24], [262, G - 24]].map(([x, y]) => burst(x, y, 10, 5, 8, RED)).join(""),
    5: () => hw() + c0(76) + sf(140, 76) + cord("M112 100 L112 62 L168 62 L168 100", 3) + cop(222, "reach", true) + slip(200, 72, -8, 1.1) + label(222, 40, "3000", 56, 17) + at(262, G - 2, 1, rect(0, -46, 66, 32, INK, 2, PAPER) + rect(4, -42, 40, 8, PAPER, 1) + circ(14, -10, 9, INK, 2, PAPER) + circ(52, -10, 9, INK, 2, PAPER)),
    6: () => hw() + c0(188) + rot(180, 156, 44, sf(156, 44, 8)) + [[100, 40], [92, 54], [104, 68]].map(([x, y]) => path(`M${x} ${y} q18 -7 36 0`, "none", 2.6)).join("") + fly(166, 82, 60) + dash("M210 84 Q196 74 186 60") + arrow(210, 50, 192, 22),
    7: () => hw() + c0(104) + sf(214, 94, 38, 56) + lorry(256) + burst(246, 108, 19, 9, 11, RED) + word(150, 52, "?", 26, RED) + halo(person(170, "fly", { ground: 86 })),
    8: () => skyHatch(8, 92) + sun(300, -80, 16) + M.house(262) + ground() + dented(116) + halo(person(98, "stand")) + sf(226, 118, 0, 56) + label(170, 44, "12000", 68, 18) + arrow(176, 62, 176, 80),
  });
  function dented(x) { return halo(car(x, G)) + path(`M${x + 44} ${G - 52} L${x + 58} ${G - 51} L${x + 68} ${G - 38} L${x + 78} ${G - 51} L${x + 94} ${G - 52} Z`, PAPER) + path(`M${x + 54} ${G - 50} L${x + 68} ${G - 38} L${x + 80} ${G - 50}`, "none", 3, RED).replace(/stroke="[^"]*"/, `stroke="${RED}"`); }
})(window);
