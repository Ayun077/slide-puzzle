/**
 * 落選結局第六批：主線第 51～60 題
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, car, lamp, burst, zz, droppedPhone } = K;
  const { rot, poly, rect, circ, path, mini, pines, moon, rails, train, water, invert, garage } = K;
  const { add, halo, X, down, legs, dash, drop, stink, flame: fire, night, rays, sitDead } = K.fate;
  const { P, flying, crater, boom, boots, cap, cop, slip, plank, hammer, wheel, ringing, bubbles, fish, bullet, dust } = K.fate;
  const { mirror, shift, clock, phoneIn, arrow, gust, bubble, old } = K.fate;
  const M = K.major, SW = K.swords, H = K.history, C = K.cups, T = K.pentacles, WA = K.wands, { smoke } = WA;
  const { paper, fly, ell, zzz, word, cord } = K.fate;
  const ups = (xs, y, h = 12) => xs.map((x) => line([[x, y], [x, y + h]], 2.6)).join("");
  const wave = (x, y, n = 3, c = INK) => path(`M${x} ${y} ` + "q7 -6 14 0 ".repeat(n), "none", 2.4, c).replace(/stroke="[^"]*"/, `stroke="${c}"`);
  const crowd = (xs, pose = "urge") => xs.map((x, i) => P(x, i % 2 && pose === "urge" ? "phone" : pose, true)).join("");
  Object.assign(K.fate, { ups, wave, crowd });

  // ---- 雨傘跳樓 ----
  const dorm = () => SW.dorm();
  const umb = (x, y, k = 0.95, flip = false, a = 0) => rot(a, x, y, SW.umbrella(x, y, k, flip));
  const hangU = (x, y, a = 0) => halo(rot(a, x, y, line([[x - 2, y - 34], [x, y - 16]], 6) + line([[x + 2, y - 34], [x, y - 16]], 6) + circ(x + 7, y - 20, 7.5) + line([[x, y - 14], [x, y + 8]], 8) + line([[x, y + 8], [x - 8, y + 26]], 7) + line([[x, y + 8], [x + 9, y + 25]], 7)));
  add("s13_umbrella_jump", [180, 1.2], {
    0: () => dorm() + umb(176, 78, 1.05, true) + hangU(176, 102) + ups([152, 200], 74, 14) + crowd([252, 280], "panic"),
    1: () => dorm() + down(130) + halo(line([[170, 131], [160, 110]], 6.5) + line([[170, 131], [184, 112]], 6.5)) + line([[164, 118], [148, 84]], 3.4, RED) + line([[179, 120], [196, 86]], 3.4, RED) + rot(20, 236, 40, path("M212 48 Q218 26 236 26 Q254 28 258 48 Q248 40 236 48 Q224 40 212 48 Z", RED, 2.5)) + ups([168, 180], 64, 14) + crowd([262, 290], "panic"),
    2: () => dorm() + halo(mini(120, 92, 0.8, "sit")) + [[106, 58], [134, 54]].map(([x, y]) => drop(x, y, 0.8)).join("") + umb(236, 50, 0.8, false, 24) + dash("M132 70 Q168 34 206 50") + gust([[166, 70, 30], [174, 82, 24]]) + [188, 216, 244].map((x) => P(x, "run")).join(""),
    3: () => dorm() + umb(216, 56, 1) + arrow(246, 66, 246, 30) + legs(178) + crater(178, 24) + legs(178) + ups([164, 192], 80, 16) + P(270, "panic"),
    4: () => dorm() + umb(196, 56, 1, false, 32) + hangU(196, 84, 40) + gust([[118, 40, 34], [112, 54, 42], [122, 68, 28]]) + arrow(238, 50, 268, 40) + P(262, "urge", true),
    5: () => dorm() + rect(222, 34, 130, 106, INK) + [0, 1, 2].map((f) => [0, 1, 2].map((i) => rect(236 + i * 30, 44 + f * 30, 16, 17, PAPER)).join("")).join("") + umb(178, 60, 0.95, true, 78) + fly(170, 88, 20) + dash("M112 74 Q130 56 150 74") + gust([[110, 100, 30], [104, 112, 24]]),
    6: () => dorm() + rect(140, G - 4, 90, 5, RED, 1.8) + Array.from({ length: 11 }, (_, i) => line([[143 + i * 8, G - 4], [142 + i * 8, G - 10]], 2)).join("") + legs(182, G - 4) + umb(226, 64, 0.8, true, 20) + line([[250, G - 10], [264, G - 10]], 2) + line([[250, G], [264, G]], 2) + word(268, 138, "5", 20, RED) + ups([168, 196], 78, 16),
    7: () => dorm() + rect(128, G - 4, 62, 5, RED, 1.8) + [0, 1, 2, 3].map((i) => path(`M${206 + i * 18} ${G} L${206 + i * 18} ${G - 24} Q${213 + i * 18} ${G - 34} ${220 + i * 18} ${G - 24} L${220 + i * 18} ${G}`, "none", 3.4)).join("") + legs(236, 112) + umb(178, 56, 0.85, true, -30) + burst(236, 116, 13, 6, 9, RED) + dash("M150 78 Q200 60 226 86"),
    8: () => dorm() + halo(mini(120, 92, 0.8, "stand")) + cop(196, "reach", true) + umb(170, 92, 0.6, false, -40) + slip(168, 116, -10, 1) + crowd([232, 256, 280], "stand"),
  });

  // ---- 電魚 ----
  const creek = (y = 126) => skyHatch(8, 90) + sun(300, -60, 16) + pines([24, 50, 316, 340], y, 34) + rect(0, y, W, 60, INK) + wave(4, y + 10, 25, PAPER);
  const pole = (x, y, x1, y1) => line([[x, y], [x1, y1]], 3) + circ(x1, y1, 5, "none", 2.4);
  const shocker = (x, gy = G, pose = "work") => P(x, pose, false, gy) + WA.pack(x, gy);
  const zapped = (x, y = 100) => WA.bolt(x - 32, y - 6, 0.8, -10) + WA.bolt(x + 30, y - 6, 0.8, 14);
  const fishW = (x, y, a = 0, k = 1) => at(x, y, k, rot(a, 0, 0, path("M-12 0 Q-2 -9 10 0 Q-2 9 -12 0 Z M-11 0 L-20 -6 L-20 6 Z", PAPER, 1.6) + circ(4, -1.5, 1.5)));
  const rock = (x, r = 34, y = 128) => path(`M${x - r} ${y + 14} Q${x - r * 0.8} ${y - 8} ${x} ${y - 10} Q${x + r * 0.8} ${y - 8} ${x + r} ${y + 14} Z`, PAPER, 3);
  const dial = (x, y, a) => circ(x, y, 19, PAPER, 3.2) + [-120, -60, 0, 60, 120].map((d) => rot(d, x, y, line([[x, y - 15], [x, y - 11]], 2.4))).join("") + rot(a, x, y, line([[x, y + 4], [x, y - 12]], 4, RED));
  add("w15_electric_fishing", [180, 1.25], {
    0: () => creek() + shocker(170, 134, "panic") + zapped(170) + burst(170, 124, 15, 7, 9, RED) + fishW(226, 126, 180) + fishW(118, 128, 180) + circ(232, 58, 15, RED, 3) + ringing(246, 58),
    1: () => creek() + shocker(170, 134, "panic") + zapped(170) + dial(248, 58, 118) + word(226, 98, "?", 20) + fishW(226, 128, 180),
    2: () => creek() + shocker(142, 134, "work") + pole(158, 100, 238, 118) + burst(240, 120, 14, 7, 9, RED) + poly([[224, 132], [210, 126], [214, 133], [180, 126], [184, 134], [150, 128]], "none", 3, RED) + path("M232 134 L212 128 L200 138 L180 130 L166 140 L150 132", "none", 3.4, RED) + X(142, 78) + fishW(266, 134, 180),
    3: () => creek() + rock(154) + halo(rot(-58, 190, 106, person(190, "panic", { ground: 134 }) + WA.pack(190, 134))) + zapped(186, 90) + dash("M156 90 Q166 66 184 74") + [[218, 120], [230, 112]].map(([x, y]) => drop(x, y, 1)).join(""),
    4: () => creek() + rock(150) + P(150, "urge", false, 118) + WA.pack(150, 118) + dial(250, 54, -118) + fishW(184, 66, 0, 0.55) + rays(184, 72) + fishW(232, 134) + fishW(268, 128),
    5: () => skyHatch(8, 90) + sun(300, -60, 16) + ground() + rect(176, 100, 116, 40, PAPER, 3) + [184, 212, 240, 268].map((x, i) => rect(x - 8, 56, 29, 13, i % 2 ? PAPER : RED, 2.2)).join("") + line([[180, 69], [180, 100]], 3.4) + line([[288, 69], [288, 100]], 3.4) + halo(person(234, "urge", { ground: 124, flip: true })) + rect(176, 100, 116, 40, PAPER, 3) + [[200, 114], [234, 114], [268, 114], [200, 129], [234, 129], [268, 129]].map(([x, y]) => fishW(x, y)).join("") + P(112, "stand") + WA.pack(112, G) + drop(130, 78, 1),
    6: () => skyHatch(8, 60) + sun(300, -60, 16) + rect(0, 70, W, 120, INK) + wave(4, 80, 25, PAPER) + [148, 206].map((x) => line([[x, -40], [x, 70]], 17) + path(`M${x - 13} 58 L${x + 13} 58 L${x + 16} 112 Q${x + 30} 114 ${x + 30} 124 L${x - 15} 124 Z`, PAPER, 3) + path(`M${x - 14} 84 q7 -5 14 0 t14 0 L${x + 16} 112 L${x - 14} 122 Z`, INK, 1.4) + line([[x - 12, 62], [x + 12, 62]], 3, RED)).join("") + WA.bolt(177, 96, 1, 0) + WA.bolt(240, 92, 0.8, 16),
    7: () => creek() + halo(person(168, "sit", { ground: 138 })) + WA.pack(168, 138) + zapped(168, 92) + path("M202 118 L230 108 Q236 116 230 122 L206 130 Z", PAPER, 2.6) + dash("M200 112 Q196 86 182 84") + [[138, 116], [204, 104]].map(([x, y]) => drop(x, y, 1)).join(""),
    8: () => creek() + shocker(136, 134, "panic") + zapped(136, 88) + [128, 144].map((x) => path(`M${x - 7} 112 L${x + 7} 112 L${x + 8} 136 L${x - 8} 136 Z`, PAPER, 2.4)).join("") + circ(145, 124, 3.4, INK) + pole(150, 92, 240, 118) + WA.bolt(246, 92, 0.7, 14) + path("M232 134 L212 128 L200 138 L180 130 L166 140 L152 130", "none", 3.4, RED) + fishW(268, 134, 180),
  });

  // ---- 飛機引擎前的帽子 ----
  const apron = () => skyHatch(8, 60) + sun(92, -70, 16) + ground() + SW.jet(214, 86, 1);
  const suck = () => SW.suck();
  const cp = (x, y, k = 1) => SW.cap(x, y, k);
  const inJet = () => halo(line([[214, 78], [192, 72], [178, 76]], 7.5) + line([[214, 90], [190, 92], [176, 88]], 7.5));
  const coatFly = (x, y, a = 0) => rot(a, x, y, path(`M${x - 13} ${y - 16} L${x + 13} ${y - 16} L${x + 24} ${y - 2} L${x + 17} ${y + 4} L${x + 13} ${y - 2} L${x + 13} ${y + 18} L${x - 13} ${y + 18} L${x - 13} ${y - 2} L${x - 17} ${y + 4} L${x - 24} ${y - 2} Z`, RED, 2.6) + line([[x, y - 14], [x, y + 16]], 1.6));
  add("s05_jet_intake_hat", [186, 1.2], {
    0: () => apron() + suck() + halo(rot(62, 168, 90, person(168, "reach", { ground: 120 }))) + cp(196, 74, 0.9) + rays(196, 58) + P(92, "panic"),
    1: () => apron() + suck() + cp(150, G - 5) + halo(circ(140, 88, 8) + line([[150, 92], [174, 96]], 8) + line([[174, 96], [204, 82]], 7.5) + line([[174, 96], [160, 116], [156, G]], 7.5) + line([[150, 92], [132, 104]], 6)) + dash("M146 138 L122 138") + arrow(176, 58, 202, 66),
    2: () => apron() + suck() + coatFly(200, 74, 30) + halo(line([[178, 84], [160, 88]], 6) + line([[160, 90], [138, 104]], 8) + line([[138, 104], [118, 104]], 7) + line([[138, 104], [122, 116]], 7) + circ(164, 78, 8)) + P(82, "panic"),
    3: () => apron() + suck() + inJet() + halo(line([[216, 98], [196, 106], [176, 108]], 7.5)) + cp(168, 108, 1.1) + arrow(150, 74, 150, 44, RED) + P(86, "panic"),
    4: () => apron() + halo(line([[176, G - 6], [148, G - 8]], 8) + line([[176, G - 6], [198, G - 5]], 7.5) + line([[150, G - 8], [142, G]], 6) + circ(138, G - 14, 8)) + [106, 122].map((x) => path(`M${x - 6} ${G} L${x - 6} 30 L${x + 6} 30 L${x + 6} ${G - 9} L${x + 16} ${G - 6} L${x + 16} ${G} Z`, INK, 1.4, PAPER)).join("") + cp(204, 122, 0.8) + word(150, 104, "!", 22, RED),
    5: () => apron() + halo(line([[176, G - 8], [150, G - 6]], 8) + line([[150, G - 6], [124, G - 8]], 7.5)) + coatFly(182, 126, 84) + P(108, "push", true) + line([[92, G + 2], [92, G + 12]], 6, RED) + arrow(168, 98, 136, 98) + cp(220, G - 5, 0.8),
    6: () => apron() + suck() + cp(196, 62, 0.9) + halo(rot(18, 178, 96, person(178, "run", { ground: 128 }))) + gust([[106, 92, 34], [98, 106, 42], [110, 120, 30]]) + [[128, 138], [144, 138], [160, 138]].map(([x, y]) => line([[x, y], [x + 9, y]], 3, RED)).join(""),
    7: () => apron() + suck() + halo(circ(152, 98, 8) + line([[162, 98], [184, 92]], 8) + line([[184, 92], [208, 80]], 7.5) + line([[184, 92], [206, 96]], 7.5) + line([[164, 100], [144, 116]], 6)) + cp(214, 68, 0.8) + [[130, 124], [122, 132]].map(([x, y]) => line([[x, y], [x + 18, y]], 2.4)).join("") + P(92, "panic"),
    8: () => apron() + suck() + path("M150 112 Q138 58 178 50 Q196 76 190 104 Q172 96 150 112 Z", RED, 3) + path("M162 104 Q156 74 176 54", "none", 1.8) + halo(rot(50, 146, 104, person(146, "reach", { ground: 132 }))) + gust([[88, 74, 34], [82, 88, 44], [92, 102, 26]]) + arrow(110, 56, 136, 56),
  });

  // ---- 撞窗戶 ----
  const tower = () => { let s = skyHatch(8, 112) + sun(300, -110, 15) + rect(0, -260, 128, 440); for (let f = 0; f < 12; f++) for (let i = 0; i < 3; i++) { const y = -206 + f * 32; if (!(f === 7 && i === 2)) s += rect(14 + i * 38, y, 26, 21, PAPER); } return s + rect(86, 14, 34, 28, PAPER, 3) + [[150, 128, 30], [186, 118, 36], [230, 130, 30], [266, 116, 40], [312, 126, 48]].map(([x, y, w]) => rect(x, y, w, 60, PAPER, 2) + [6, 14, 22].map((d) => rect(x + d, y + 7, 4, 5)).join("")).join(""); };
  const pane = (x, y, a) => rot(a, x, y, rect(x - 21, y - 28, 42, 56, PAPER, 4.4) + line([[x - 12, y + 10], [x + 8, y - 16]], 2) + line([[x - 4, y + 18], [x + 14, y - 6]], 2));
  const office = (gap) => paper() + floorBoards() + [40, 136, 232, 328].map((x) => rect(x - 4, 14, 8, 126)).join("") + rect(0, 10, W, 8) + [88, 184, 280].map((x, i) => (gap === i ? rect(x - 42, 18, 84, 122, INK) : line([[x - 24, 84], [x + 6, 38]], 2) + line([[x - 8, 94], [x + 22, 50]], 2))).join("");
  const law = (x, pose = "stand", flip) => P(x, pose, flip) + M.tie(x);
  const chairO = (x, y, a = 0) => rot(a, x, y, rect(x - 11, y - 14, 22, 5, INK) + line([[x - 9, y - 12], [x - 9, y]], 3.4) + line([[x + 9, y - 12], [x + 9, y]], 3.4) + line([[x - 10, y - 14], [x - 12, y - 32]], 4));
  const tiny = (x, pose = "panic") => at(x, 41, 0.42, person(0, pose, { ground: 0 }));
  add("glass_window", [186, 1.12], {
    0: () => tower() + tiny(98) + tiny(111) + pane(224, 56, 26) + fly(172, 72, 120) + line([[178, 66], [184, 78]], 4, RED) + ups([158, 172, 216, 232], 20, 14),
    1: () => tower() + tiny(94, "push") + tiny(102, "push") + tiny(110, "push") + pane(172, 72, 60) + fly(210, 40, 110) + dash("M122 28 Q170 0 200 16") + ups([160, 176], 30, 12),
    2: () => office(2) + halo(rot(-3, 236, 60, rect(204, 40, 30, 38, PAPER, 2.6) + [50, 58, 66].map((y) => line([[209, y], [228, y]], 2.2)).join("") + drop(219, 74, 0.8, RED))) + [116, 142].map((x) => law(x, "panic")).join("") + path("M262 140 L262 120 M298 140 L298 120", "none", 3, PAPER).replace(/stroke="[^"]*"/, `stroke="${PAPER}"`) + ups([272, 288], 60, 20).split(INK).join(PAPER) + invert(legs(280, 128)),
    3: () => office() + rot(5, 232, 80, rect(188, 18, 88, 118, "none", 7)) + chairO(108, G, -76) + law(158, "run") + gust([[106, 86, 28], [100, 100, 36]]) + burst(192, 34, 11, 5, 8, RED) + arrow(214, 60, 238, 60),
    4: () => office() + [[206, 134, 90], [196, 122, 84], [214, 110, 96], [200, 98, 88]].map(([x, y, a]) => halo(rot(a, x, y, line([[x, y - 26], [x, y]], 8) + line([[x, y], [x - 5, y + 24]], 7) + circ(x, y - 34, 7.5)))).join("") + chairO(128, G, -90) + arrow(272, 122, 306, 122, INK, 2.4) + word(268, 108, "3", 20, RED),
    5: () => office() + chairO(202, 76, 40) + burst(176, 70, 14, 7, 9, RED) + halo(rot(-24, 150, G, person(150, "panic"))) + dash("M250 78 Q234 50 212 66") + [88, 280].map((x) => path(`M${x - 8} 62 l7 8 l14 -17`, "none", 4, RED)).join(""),
    6: () => tower() + tiny(100) + tiny(112, "stand") + pane(186, 34, 40) + fly(176, 84, 110) + word(238, 48, "1", 22, RED) + [0, 1, 2, 3, 4].map((i) => ell(24 + i * 14, 44, 3, 1.8)).join(""),
    7: () => office() + rect(196, 84, 78, 56, INK) + rect(190, 76, 90, 12, PAPER, 3) + rect(204, 96, 22, 9, RED, 1.6) + rect(206, 114, 58, 6, PAPER, 1.6) + slip(262, 122, 6, 0.9) + law(168, "urge") + [88, 112, 136].map((x) => P(x, "stand")).join(""),
    8: () => tower() + at(106, 41, 0.42, person(0, "reach", { ground: 0 })) + rect(74, 40, 50, 4, RED, 1.4) + pane(226, 30, 30) + rot(30, 226, 30, rect(214, 12, 20, 13, RED, 2) + line([[218, 17], [230, 17]], 1.4, PAPER) + line([[218, 21], [226, 21]], 1.4, PAPER)) + [[208, 66], [222, 72], [250, 60]].map(([x, y]) => drop(x, y, 1)).join("") + fly(176, 66, 100) + line([[180, 60], [186, 72]], 4, RED) + dash("M124 26 Q146 20 160 38") + ups([164, 184], 18, 12),
  }, { 2: [214, 1.15], 3: [184, 1.12], 4: [204, 1.15], 5: [186, 1.12], 7: [190, 1.12] });

  // ---- 頂煙火 ----
  const partyN = () => night(90) + ground();
  const tb = (x, y, k = 0.85, a = 0) => rot(a, x, y, WA.tube(x, y, k));
  const sp = (x, y, r = 16, n = 10) => WA.spark(x, y, r, n);
  const pals = (pose = "panic") => P(96, pose) + P(264, pose, true);
  add("w02_head_firework", [180, 1.2], {
    0: () => partyN() + sp(180, 26, 38, 16) + P(180, "stand") + burst(180, 78, 25, 12, 11, PAPER) + tb(180, 74, 0.8) + bubble(104, 52, path("M95 52 l6 7 l12 -14", "none", 3.4, RED), -1, 34, 28) + P(96, "phone") + P(264, "phone", true),
    1: () => partyN() + halo(person(170, "stand")) + line([[172, 96], [200, 78], [214, 62]], 6) + tb(184, 78, 0.8, 52) + sp(226, 56, 20, 10) + burst(190, 82, 14, 7, 9, RED) + pals(),
    2: () => partyN() + halo(person(180, "panic")) + tb(180, 72, 0.8) + burst(180, 66, 34, 16, 13, RED) + burst(180, 66, 18, 9, 10, PAPER) + clock(240, 44, 0, 20, 13) + P(96, "panic"),
    3: () => partyN() + sp(196, 14, 26, 12) + arrow(196, 44, 196, 30) + halo(rot(-14, 176, G, person(176, "crouch"))) + tb(198, 98, 0.8) + arrow(222, 78, 222, 118, RED, 4) + burst(190, 102, 13, 6, 9, RED) + pals(),
    4: () => partyN() + halo(person(176, "reach")) + tb(156, 88, 0.9, 84) + sp(208, 84, 22, 12) + burst(188, 82, 15, 7, 9, RED) + arrow(176, 54, 142, 54) + P(96, "panic"),
    5: () => partyN() + tb(166, G - 8, 0.95, 88) + sp(214, 128, 16, 10) + dash("M222 126 L246 122") + halo(rot(16, 250, G, person(250, "panic"))) + burst(244, 112, 14, 7, 9, RED) + P(96, "panic") + P(120, "panic"),
    6: () => partyN() + rect(204, 34, 62, 74, PAPER, 3.4) + at(228, 100, 0.72, person(0, "stand", { ground: 0 })) + at(232, 78, 0.55, WA.tube(0, 0, 1)) + line([[212, 42], [258, 100]], 4.4, RED) + line([[258, 42], [212, 100]], 4.4, RED) + P(150, "stand") + tb(160, 116, 0.75) + burst(156, 76, 17, 8, 10, RED) + sp(164, 58, 14, 8) + P(92, "panic"),
    7: () => partyN() + line([[212, 112], [212, 44]], 3) + sp(212, 34, 28, 14) + tb(212, G + 1, 0.85) + P(162, "reach") + [84, 108].map((x) => P(x, "stand")).join("") + bubble(98, 50, [88, 98, 108].map((x) => circ(x, 50, 2.6)).join(""), 1, 40, 22),
    8: () => night(90) + rect(0, G, W, 40, INK) + rect(142, G - 4, 150, 30, INK, 3, PAPER) + wave(150, G + 4, 9, PAPER) + path(`M196 ${G - 4} Q202 60 184 10 Q206 -4 218 -24 Q230 -4 252 10 Q234 60 240 ${G - 4} Z`, PAPER, 3.4) + path(`M210 ${G - 8} Q214 60 208 20 M226 ${G - 8} Q222 60 228 20`, "none", 2) + [[176, 24], [262, 22], [170, 60], [268, 62]].map(([x, y]) => drop(x, y, 1.4)).join("") + P(116, "panic") + P(92, "panic") + [0, 1, 2].map((i) => line([[284, 30 + i * 34], [298, 30 + i * 34]], 3)).join("") + word(302, 74, "3F", 17),
  });

  // ---- 搖販賣機 ----
  const hall = () => M.corridor() + M.dormDoor(34);
  const mach = (x, y = G, k = 1, stuck = false) => M.machine(x, y, k, stuck);
  const tilt = (a, px, x, y = G) => rot(a, px, G, mach(x, y));
  const cn = (x, y, a = 0, k = 1.2) => M.can(x, y, a, k);
  add("vending_shake", [184, 1.15], {
    0: () => hall() + rot(-88, 222, G - 4, mach(258, G)) + halo(line([[222, G - 6], [246, G - 7]], 7.5) + line([[222, G - 12], [244, G - 16]], 7.5)) + cn(272, G - 6, 90) + ringing(280, G - 14) + [[130, 70], [160, 62], [190, 66]].map(([x, y]) => line([[x, y], [x + 2, y - 14]], 2.6)).join(""),
    1: () => hall() + halo(person(152, "crouch")) + tilt(-24, 184, 220) + cn(160, 82, 20) + dash("M176 98 Q172 86 164 86") + burst(158, 98, 12, 6, 9, RED) + arrow(176, 26, 150, 44),
    2: () => hall() + rot(-88, 210, G - 4, mach(246, G)) + P(240, "stand") + bubble(262, 44, cn(262, 48, 0, 1) + line([[250, 34], [274, 56]], 3.4, RED), -1, 34, 32) + arrow(186, 56, 146, 76, INK),
    3: () => hall() + halo(rot(-20, 146, G, person(146, "reach"))) + tilt(-20, 182, 218) + line([[156, 116], [186, 122]], 6.5) + burst(162, 88, 13, 6, 9, RED) + drop(130, 70),
    4: () => hall() + mach(226) + halo(line([[140, G - 7], [170, G - 10]], 9) + line([[140, G - 7], [112, G - 6]], 7.5) + line([[166, G - 12], [200, G - 13]], 6.5) + circ(178, G - 18, 8)) + burst(186, G - 24, 13, 6, 9, RED) + cn(210, G - 13, 90, 0.9) + gust([[176, 40, 14], [268, 40, 14]]),
    5: () => hall() + mach(222) + halo(person(168, "sit")) + line([[172, 108], [200, 124]], 6) + cop(290, "reach", true) + circ(262, 94, 5, "none", 2.6) + line([[257, 94], [246, 94], [246, 99]], 2.6) + cn(146, G - 8, 0),
    6: () => hall() + halo(rot(-26, 150, G, person(150, "reach", {}))) + tilt(-26, 186, 222) + [[214, 134], [262, 116]].map(([x, y]) => rot(40, x, y, rect(x - 4, y - 5, 8, 10))).join("") + burst(172, 92, 12, 6, 9, RED) + arrow(180, 22, 152, 36),
    7: () => hall() + tilt(-30, 188, 224) + halo(person(150, "lower")) + burst(166, 86, 13, 6, 9, RED) + cn(104, G - 6, 90) + word(110, 118, "?", 18),
    8: () => plankWall() + floorBoards() + rect(262, -260, 110, 402, INK) + rot(6, 200, G, mach(204)) + halo(line([[250, 82], [252, 112]], 7) + line([[252, 112], [246, G]], 7) + line([[252, 112], [258, G]], 7) + circ(250, 72, 7.5)) + burst(250, 92, 12, 6, 9, RED) + arrow(134, 46, 158, 46) + arrow(158, 60, 134, 60, INK),
  }, { 8: [200, 1.2] });

  // ---- 擋倒退的車 ----
  const hill = () => skyHatch(8, 80) + sun(300, -80, 16) + C.bricks(74, 26, 56) + ground() + poly([[190, G], [366, 104], [366, 176], [190, 176]], INK);
  const back = (x, a = -7, y = G) => rot(a, x, G, car(x, y));
  const chunk = (x, y, a = 0) => rot(a, x, y, rect(x - 9, y - 5, 18, 10, RED, 2));
  add("c09_stop_rolling_car", [186, 1.2], {
    0: () => hill() + back(124) + halo(line([[112, 78], [112, 104]], 8) + line([[112, 104], [106, G]], 7) + line([[112, 104], [118, G]], 7) + circ(112, 70, 7.5)) + burst(112, 92, 12, 6, 9, RED) + arrow(214, 74, 180, 78) + path("M146 60 l5 6 l12 -14", "none", 3.4, RED),
    1: () => hill() + back(140) + rot(-4, 168, 100, rect(104, 86, 40, 34, INK, 2.4, PAPER) + rect(110, 90, 26, 14, PAPER)) + halo(line([[128, 82], [128, 106]], 7) + circ(128, 72, 7.5) + line([[128, 106], [122, G]], 6.5) + line([[128, 106], [134, G]], 6.5)) + burst(116, 100, 11, 5, 8, RED) + arrow(226, 66, 192, 72),
    2: () => hill() + back(144) + halo(person(122, "work")) + path("M102 96 L118 92 L120 126 L102 126 Z", RED, 2.4) + burst(140, 106, 11, 5, 8, RED) + clock(150, 48, 90, 0, 13) + arrow(226, 70, 194, 76),
    3: () => hill() + back(136) + halo(rot(-8, 118, G, person(118, "panic"))) + ell(146, 68, 9, 6, PAPER, 2.8) + line([[138, 70], [130, 74]], 3) + burst(130, 104, 12, 6, 9, RED) + arrow(226, 66, 192, 72),
    4: () => hill() + back(122) + line([[102, 128], [120, 128]], 2.4, RED) + line([[102, 123], [102, 133]], 2.4, RED) + line([[120, 123], [120, 133]], 2.4, RED) + word(104, 112, "3", 17, RED) + at(172, 98, 0.5, person(0, "sit", { ground: 0 })).split(INK).join(PAPER) + rot(20, 214, 52, ell(214, 52, 12, 8, PAPER, 3) + line([[214, 60], [214, 68]], 3)) + bubble(260, 46, word(246, 53, "$$", 19, RED), -1, 40, 28),
    5: () => hill() + back(146) + halo(person(124, "panic")) + path("M108 62 L142 62 L146 108 L104 108 Z", RED, 2.6) + line([[125, 64], [125, 106]], 1.6) + circ(125, 52, 7.5) + line([[110, 66], [100, 46]], 7, RED) + line([[140, 66], [150, 46]], 7, RED) + burst(146, 104, 11, 5, 8, RED) + arrow(226, 66, 194, 72),
    6: () => hill() + back(126) + halo(line([[112, 78], [112, 104]], 8) + line([[112, 104], [106, G]], 7) + line([[112, 104], [118, G]], 7) + circ(112, 70, 7.5)) + burst(114, 94, 12, 6, 9, RED) + [[232, 124, 20], [244, 116, 70], [252, 128, 130]].map(([x, y, a]) => rot(a, x, y, rect(x - 5, y - 4, 10, 8, RED, 1.8))).join("") + clock(150, 44, 0, 18, 13),
    7: () => hill() + back(174) + rot(24, 190, 92, rect(148, 82, 42, 32, INK, 2.4, PAPER) + rect(154, 86, 26, 13, PAPER)) + down(108) + chunk(236, 128, 12) + arrow(214, 58, 178, 66) + burst(160, 122, 10, 5, 8, RED),
    8: () => hill() + back(168) + coatB(200) + burst(170, 104, 11, 5, 8, RED) + chunk(150, 132, 40) + [[160, 90], [150, 98]].map(([x, y]) => rot(30, x, y, rect(x - 3, y - 3, 6, 6, RED, 1.4))).join("") + P(128, "stand") + P(320, "drink", true, 118) + P(296, "drink", true, 122) + word(120, 72, "…", 24),
  }, { 4: [196, 1.15], 8: [206, 1.15] });
  function coatB(x) { return path(`M${x - 14} 130 Q${x - 16} 108 ${x} 108 Q${x + 18} 110 ${x + 14} 132 Q${x + 22} 142 ${x + 10} 142 L${x - 18} 142 Q${x - 24} 138 ${x - 14} 130 Z`, RED, 2.6) + line([[x - 8, 116], [x + 8, 134]], 1.8); }

  // ---- 掉落的電線 ----
  const wet = (rain = true) => skyHatch() + M.storm(110, -80, 1.1) + M.storm(262, -104, 1) + (rain ? M.rain() : "") + pines([20, 44, 320, 344], G, 36) + M.wetRoad();
  const wireD = (x = 236) => M.brokenPole(280) + path(`M262 24 Q250 80 ${x} 118 Q${x - 10} ${G + 2} ${x - 40} ${G - 2}`, "none", 3.4);
  const sparks = (x, y, r = 14) => WA.spark(x, y, r, 9);
  add("downed_powerline", [186, 1.15], {
    0: () => wet() + wireD(238) + line([[214, G - 4], [168, G - 2]], 4.4, RED) + down(110) + sparks(206, G - 8, 14) + path("M288 120 l16 0 M296 112 l9 8 l-9 8", "none", 3.4, RED),
    1: () => wet() + M.brokenPole(296) + car(110) + path("M278 24 Q270 70 222 116 Q200 136 176 128 Q160 116 176 112 Q196 114 190 134", "none", 3.4) + halo(rot(8, 216, G, person(216, "reach", { flip: true }))) + WA.bolt(236, 76, 0.7, 16) + WA.bolt(194, 74, 0.6, -20) + sparks(180, 126, 13),
    2: () => wet() + wireD(238) + halo(line([[160, 82], [156, 108]], 8) + line([[156, 108], [148, G]], 7.5) + line([[156, 108], [176, 118], [196, G - 6]], 7.5) + line([[160, 86], [142, 78]], 6) + line([[160, 86], [178, 76]], 6) + circ(162, 72, 8)) + sparks(204, G - 8, 15) + WA.bolt(134, 84, 0.7, -14) + WA.bolt(196, 74, 0.7, 14) + [[186, 124], [180, 132]].map(([x, y]) => drop(x, y, 0.8)).join(""),
    3: () => wet() + wireD(240) + halo(person(168, "work")) + line([[186, 106], [220, 124]], 4.4, RED) + [[196, 100], [208, 106]].map(([x, y]) => drop(x, y, 0.9)).join("") + sparks(222, 124, 13) + WA.bolt(148, 84, 0.7, -14) + M.dog(96, G, 1) + ringing(112, 108),
    4: () => wet() + M.brokenPole(306) + car(92) + path("M288 24 Q280 80 210 110 Q180 122 150 110", "none", 3.4) + smoke(178, 78, 3) + halo(line([[206, 90], [208, 112]], 8) + line([[208, 112], [220, G]], 7.5) + line([[208, 112], [190, 112]], 7.5) + line([[206, 92], [188, 96]], 6) + circ(206, 80, 8)) + WA.bolt(232, 90, 0.7, 14) + sparks(222, G - 4, 11),
    5: () => wet() + M.brokenPole(312) + path("M294 24 Q284 90 256 124 Q246 140 214 138", "none", 3.4) + at(196, G, 1.35, car(-56, 0)) + at(208, 108, 0.62, person(0, "sit", { ground: 0 })).split(INK).join(PAPER) + halo(M.dog(76, G, 1).split(INK).join(RED)) + ringing(100, 106),
    6: () => wet() + wireD(238) + line([[214, G - 4], [172, G - 2]], 4.4, RED) + down(108) + sparks(204, G - 8, 14) + at(60, G, 0.5, car(0, 0)) + dash("M84 120 Q110 100 138 112"),
    7: () => wet(false) + rect(92, 48, 6, 92) + poly([[70, 34], [124, 34], [138, 46], [124, 58], [70, 58]], PAPER, 3) + arrow(80, 46, 120, 46) + car(160) + gust([[122, 104, 28], [116, 118, 34]]) + clock(272, 54, -20, 0, 15) + path("M294 50 l6 7 l12 -14", "none", 3.4, RED),
    8: () => wet() + M.brokenPole(312) + path("M294 24 Q284 90 256 124 Q246 140 218 138", "none", 3.4) + car(116) + zzz(170, 70) + bubble(244, 44, word(232, 51, "+1", 20, RED), 1, 40, 28),
  }, { 5: [184, 1.15] });

  // ---- 屋頂看星星 ----
  const nightR = () => skyHatch(8, 150) + K.moon(300, -70) + M.stars([[98, -90], [140, -50], [226, -108], [250, -30], [112, 0], [190, -120], [280, 20]]);
  const slopeR = () => M.roof(196, 52, -10, 402, 160);   // 屋脊在 (196, 52)
  const onR = (x, pose, flip) => { const y = x < 196 ? 52 + ((196 - x) * 108) / 206 : 52 + ((x - 196) * 108) / 206; return P(x, pose, flip, y + 2); };
  const cupR = (x, y, a = 0) => M.cup(x, y, a);
  const eave = () => M.roof(40, -20, -160, 176, 92) + rect(8, 92, 150, 90, PAPER, 3) + rect(40, 108, 30, 30, INK) + rect(96, 108, 30, 30, INK) + ground();
  const sheetR = (d) => path(d, "none", 9) + path(d, "none", 4.4, PAPER).replace(/stroke="[^"]*"/, `stroke="${PAPER}"`);
  add("starry_roof", [186, 1.15], {
    0: () => nightR() + eave() + fly(206, 76, 130) + dash("M136 58 Q176 34 198 48") + [120, 146].map((x, i) => ell(x, 60 + i * 15, 6, 3, RED, 1.8)).join("") + cupR(236, 50, 40) + ups([194, 208], 26, 12),
    1: () => nightR() + eave() + halo(person(200, "sit", { ground: 112 })) + ups([186, 200, 214], 50, 12) + dash("M110 44 L172 88") + cupR(214, 78),
    2: () => nightR() + eave() + halo(line([[116, 40], [138, 58]], 8) + line([[116, 40], [98, 34]], 6) + circ(108, 26, 8)) + fly(206, 92, 100) + cupR(238, 62, 0) + rays(238, 44) + dash("M150 60 Q180 48 198 66"),
    3: () => paper() + ground() + rect(0, -260, W, 330, INK) + rect(100, 18, 130, 104, PAPER, 5) + sheetR("M166 -200 L166 26") + halo(rot(180, 166, 70, person(166, "panic", { ground: 112 }))) + rect(0, 122, W, 60, INK) + [96, 128, 208, 238].map((x) => P(x, x < 170 ? "urge" : "panic", x > 170, G + 10)).join("") + [[80, 78], [250, 80], [262, 96]].map(([x, y]) => line([[x, y], [x + (x < 170 ? -8 : 8), y - 6]], 2.8)).join(""),
    4: () => nightR() + slopeR() + onR(218, "sit", true) + onR(156, "sit") + sheetR("M152 72 Q124 84 92 112") + rect(70, 96, 26, 34, INK, 3, PAPER) + path("M186 30 q-8 -7 -7 1 q1 4 7 0 q6 4 7 0 q1 -8 -7 -1 Z", RED, 1.6),
    5: () => nightR() + eave() + halo(person(100, "panic", { ground: 34 })) + sheetR("M108 36 Q134 48 150 70") + fly(210, 90, 120) + path("M150 70 q10 4 14 14", "none", 3, RED) + dash("M154 76 Q186 60 200 72") + burst(150, 68, 9, 4, 7, RED),
    6: () => nightR() + slopeR() + onR(196, "stand") + halo(`<g opacity=".999">` + [0].map(() => { const g = person(262, "stand", { ground: 60 }); return g.split(INK).join(PAPER); }).join("") + "</g>") + word(292, 34, "?", 22, RED) + halo(person(232, "push", { ground: 74 })) + [[150, 54], [142, 40]].map(([x, y]) => circ(x, y, 3, "none", 2)).join(""),
    7: () => nightR() + eave() + halo(person(96, "sit", { ground: 32 })) + halo(person(202, "sit", { ground: 100 })) + rot(24, 178, 104, rect(164, 100, 30, 8, PAPER, 3)) + ups([190, 204, 218], 42, 12) + arrow(116, 14, 142, 30),
    8: () => paper() + rect(96, -80, 176, 190, INK) + rect(104, -72, 160, 174, INK, 2, PAPER) + M.stars([[126, -30], [160, 6], [206, -20], [240, 24], [132, 40], [186, 44], [236, -50]]) + rect(88, 104, 192, 10, PAPER, 3.4) + floorBoards() + halo(person(166, "sit", { ground: 108 })) + halo(person(204, "sit", { ground: 108, flip: true })) + bubble(126, 58, word(120, 66, "?", 22), 1, 32, 28) + drop(152, 62) + clock(306, 50, 30, 0, 14),
  }, { 4: [184, 1.15], 6: [196, 1.15] });

  // ---- 最後一根柱子 ----
  const plant = () => skyHatch() + sun(92, -100, 15) + ground();
  const slab = (x, y, w, a = 0) => rot(a, x, y, rect(x - w / 2, y - 11, w, 22, INK, 2, PAPER) + line([[x - w / 2 + 8, y], [x + w / 2 - 8, y]], 1.6, PAPER));
  const rubble = (x, w = 90) => Array.from({ length: 11 }, (_, i) => { const a = x - w / 2 + (i % 6) * (w / 5), y = G - 6 - Math.floor(i / 6) * 13, r = 8 + (i * 7) % 6; return poly([[a - r, y + 6], [a - r * 0.5, y - r * 0.8], [a + r * 0.6, y - r * 0.6], [a + r, y + 6]], i % 3 ? INK : PAPER, 2, PAPER); }).join("");
  const rods = (x, y, n = 7, l = 60, a = 0) => rot(a, x, y, Array.from({ length: n }, (_, i) => line([[x - l / 2, y - i * 3.4], [x + l / 2, y - i * 3.4]], 2.6, i % 2 ? INK : RED)).join(""));
  const col = (x, y0, y1, w = 26) => rect(x - w / 2, y0, w, y1 - y0, PAPER, 3.4) + [-6, 0, 6].map((d) => line([[x + d, y0 + 4], [x + d, y1 - 4]], 2.4, RED)).join("");
  const saw = (x, y, a = 0) => rot(a, x, y, path(`M${x - 24} ${y} L${x + 10} ${y - 5} L${x + 10} ${y + 5} L${x - 24} ${y + 4} Z`, PAPER, 2) + rect(x + 8, y - 7, 14, 14, RED, 2));
  const wood = (x, y0, bend = 0) => path(`M${x} ${y0} Q${x + bend} ${(y0 + G) / 2} ${x} ${G}`, "none", 12) + path(`M${x} ${y0 + 3} Q${x + bend} ${(y0 + G) / 2} ${x} ${G - 2}`, "none", 7, PAPER).replace(/stroke="[^"]*"/, `stroke="${PAPER}"`);
  const roofT = (y = 24) => rect(60, y, 244, 16, INK) + line([[68, y + 8], [296, y + 8]], 1.6, PAPER);
  const cash = (x, y, t) => rect(x - 26, y - 14, 52, 28, PAPER, 3) + word(x - 17, y + 7, t, 19, RED);
  add("last_pillar", [184, 1.2], {
    0: () => plant() + slab(180, 88, 190, -4) + legs(180, 104) + rubble(180, 150) + word(248, 62, "8", 26, RED) + burst(180, 72, 13, 6, 9, RED),
    1: () => plant() + rubble(238, 120) + P(132, "stand") + saw(158, 100, -30) + cash(132, 48, "600"),
    2: () => plant() + slab(166, 74, 190, 14) + chunkC(178, G - 6) + down(112) + cord(`M168 ${G - 14} Q190 118 226 104`, 3) + col(238, 96, G, 24) + arrow(284, 124, 312, 124, INK, 2.6) + word(286, 112, "3", 20, RED) + burst(236, 94, 12, 6, 9, RED),
    3: () => plant() + slab(176, 62, 210, -9) + rot(-34, 118, G, wood(118, 78)) + col(228, 104, G, 24) + halo(person(178, "panic")) + saw(212, 98, 10) + burst(228, 98, 11, 5, 8, RED) + arrow(142, 24, 142, 44) + arrow(222, 14, 222, 34),
    4: () => plant() + roofT(28) + wood(124, 44, 20) + col(226, 44, G, 24) + path("M226 82 q-13 -12 -12 -2 q2 8 12 12 q10 -4 12 -12 q1 -10 -12 2 Z", RED, 2) + P(172, "drink") + cash(286, 84, "650"),
    5: () => plant() + rubble(250, 130) + slab(250, 104, 130, 12) + whiteMan(132) + cord("M146 108 Q170 122 196 118", 3),
    6: () => plant() + col(180, 92, G, 28) + slab(180, 74, 74, -9) + halo(person(176, "sit", { ground: 66 })) + saw(206, 100, 6) + burst(194, 98, 11, 5, 8, RED) + [[118, 132, 12], [240, 132, 12]].map(([x, y, r]) => poly([[x - r, y + 8], [x - r * 0.4, y - r], [x + r, y - r * 0.3], [x + r, y + 8]], INK, 2, PAPER)).join("") + arrow(248, 62, 248, 104),
    7: () => plant() + rot(8, 180, 74, roofT(66)) + col(180, 100, G, 26) + halo(person(150, "panic", { ground: 62 })) + rods(218, 66, 7, 78, 8) + burst(180, 92, 13, 6, 9, RED) + arrow(268, 40, 268, 66) + word(232, 34, "×7", 20, RED),
    8: () => plant() + rect(214, 44, 60, 96, INK, 3) + rect(222, 52, 44, 88, PAPER, 2) + halo(person(244, "panic")) + slab(196, 40, 170, 22) + cord("M232 104 Q190 120 140 116", 3) + col(118, 104, G, 24) + burst(118, 100, 11, 5, 8, RED) + arrow(178, -4, 208, 16),
  });
  function chunkC(x, y) { return poly([[x - 13, y + 6], [x - 8, y - 8], [x + 7, y - 9], [x + 13, y + 6]], INK, 2, PAPER); }
  function whiteMan(x) { return line([[x, G - 48], [x, G - 24]], 11) + [[[x, G - 24], [x - 7, G]], [[x, G - 24], [x + 7, G]], [[x, G - 44], [x - 12, G - 30]], [[x, G - 44], [x + 12, G - 34]]].map((l) => line(l, 9) + line(l, 4.6, PAPER)).join("") + line([[x, G - 48], [x, G - 24]], 6, PAPER) + circ(x, G - 58, 9, PAPER, 2.6) + circ(x - 3, G - 59, 1.4) + circ(x + 3, G - 59, 1.4); }
})(window);
