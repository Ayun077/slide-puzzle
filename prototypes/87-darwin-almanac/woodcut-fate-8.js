/**
 * 落選結局第八批：主線第 69～78 題（最後一批）
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, car, lamp, burst, zz, droppedPhone } = K;
  const { rot, poly, rect, circ, path, mini, pines, moon, rails, train, water, invert, garage } = K;
  const { add, halo, X, down, legs, dash, drop, stink, flame: fire, night, rays, sitDead } = K.fate;
  const { P, flying, crater, boom, boots, cap, cop, slip, plank, hammer, wheel, ringing, bubbles, fish, bullet, dust } = K.fate;
  const { mirror, shift, clock, phoneIn, arrow, gust, bubble, old } = K.fate;
  const M = K.major, SW = K.swords, H = K.history, C = K.cups, T = K.pentacles, WA = K.wands, { smoke } = WA;
  const { paper, fly, ell, zzz, word, cord, ups, wave, label, tick, cross } = K.fate;
  const inkLine = (d, w, c) => path(d, "none", w, c).replace(/stroke="[^"]*"/, `stroke="${c}"`);

  // ---- 化糞池：地面切開，下面的池子看得見 ----
  const pit = () => skyHatch(8, 40) + sun(300, -80, 16) + rect(0, 70, W, 110, INK) + poly([[150, 68], [196, 68], [196, 88], [286, 88], [286, 150], [96, 150], [96, 88], [150, 88]], PAPER, 2.6) + rect(99, 130, 184, 20, INK) + wave(104, 130, 12, PAPER) + line([[180, 60], [180, 146]], 3) + line([[194, 60], [194, 146]], 3) + [70, 82, 94, 106, 118].map((y) => line([[180, y], [194, y]], 2.4)).join("");
  const fumes = (xs, y = 126) => xs.map((x) => path(`M${x} ${y} q-6 -6 0 -12 t0 -12`, "none", 2.2)).join("");
  const top = (x, pose, flip) => halo(person(x, pose, { ground: 70, flip }));
  const inPit = (x, a = 90, y = 130) => halo(rot(a, x, y, line([[x, y - 24], [x, y]], 8) + line([[x, y], [x - 6, y + 22]], 7) + line([[x, y], [x + 7, y + 21]], 7) + line([[x, y - 20], [x - 13, y - 8]], 6) + circ(x, y - 34, 8))) + X(x + 34, y);
  const ph = (x, y, a = 0) => phoneIn(x, y, a, 0.9);
  const mask = (x, y) => rect(x - 8, y - 3, 16, 9, PAPER, 2) + line([[x - 8, y + 1.5], [x + 8, y + 1.5]], 1.6, RED);
  const stick = (x0, y0, x1, y1) => line([[x0, y0], [x1, y1]], 4) + path(`M${x1} ${y1} q8 2 6 -7`, "none", 3);
  const fan = (x, y) => circ(x, y - 18, 14, PAPER, 3) + [0, 120, 240].map((a) => rot(a, x, y - 18, `<ellipse cx="${x}" cy="${y - 24}" rx="4" ry="6" fill="${RED}"/>`)).join("") + rect(x - 3, y - 5, 6, 5) + rect(x - 10, y - 3, 20, 3);
  add("c07_septic_phone", [186, 1.2], {
    0: () => pit() + inPit(214, 60, 122) + ph(256, 126, 40) + fumes([116, 134, 272]) + label(132, 40, "6", 34, 20) + top(76, "panic") + arrow(162, 40, 162, 62),
    1: () => pit() + inPit(218, 86, 126) + mask(253, 122) + ph(130, 126, -20) + fumes([116, 150, 270]) + label(128, 40, "×2", 44, 20),
    2: () => pit() + fan(132, 70) + gust([[150, 46, 16], [150, 56, 12]]) + clock(224, 40, 0, 30, 14) + label(262, 40, "5", 34, 20) + inPit(222, 86, 126) + fumes([116, 132, 148, 164, 270]),
    3: () => pit() + inPit(214, -86, 126) + ph(158, 124, 60) + clock(226, 40, 0, 54, 15) + label(268, 40, "−1", 40, 20) + fumes([116, 136, 270]) + arrow(166, 110, 166, 90, RED),
    4: () => pit() + inPit(206, 80, 126) + mask(240, 119) + stick(130, 134, 262, 104) + fumes([116, 146, 272]) + label(130, 40, "×2", 44, 20),
    5: () => pit() + top(124, "work") + stick(140, 34, 170, 98) + ph(176, 110, 12) + tick(210, 40) + top(248, "panic", true) + top(276, "panic", true) + stink(214, 64) + fumes([244, 262]),
    6: () => pit() + ph(262, 122, 20) + ringing(268, 112) + dash("M206 128 Q232 112 250 118") + inPit(150, -80, 126) + word(212, 114, "?", 20, RED) + fumes([226, 244], 120) + arrow(214, 100, 252, 100),
    7: () => pit() + inPit(150, -84, 126) + mask(116, 122) + ph(244, 118, 0) + ringing(250, 114) + mirror(244, ringing(250, 114)) + label(238, 40, "×47", 54, 19) + K.moon(118, 34),
    8: () => pit() + top(126, "sit") + zzz(146, 20) + fan(224, 70) + ph(150, 124, 80) + rect(214, 104, 34, 17, PAPER, 2.8) + rect(248, 109, 4, 7) + rect(217, 107, 5, 11, RED, 1),
  });

  // ---- 冰河裂縫：雪橋從側面切開 ----
  const ice = (gap = true, bridge = false) => skyHatch(8, 60) + sun(92, -80, 16) + poly([[210, 100], [234, 34], [252, 52], [282, 12], [312, 44], [336, 26], [372, 70], [372, 100]], K.ICE, 2.8) + path("M282 14 L274 50 L290 88 M312 46 L306 80", "none", 1.8) + rect(0, 100, W, 90, INK) + path("M0 100 L128 100 L138 180 L0 180 Z", PAPER, 3) + path("M242 100 L372 100 L372 180 L232 180 Z", PAPER, 3) + [[116, 112, 124, 172], [100, 120, 104, 160], [254, 114, 246, 172], [274, 122, 270, 164]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6)).join("") + (bridge ? path("M126 98 Q184 108 244 98 L244 106 Q184 122 126 106 Z", PAPER, 2.6) : "");
  const hk = (x, pose = "stand", flip, y = 100, bag = true) => (bag ? rect(x + (flip ? 6 : -19), y - 48, 13, 22, RED, 2.2) : "") + halo(person(x, pose, { ground: y, flip }));
  const chunks = (pts) => pts.map(([x, y, w]) => poly([[x, y], [x + w, y - 5], [x + w + 4, y + 6], [x + 4, y + 9]], PAPER, 2)).join("");
  const guide = (x, pose, flip) => halo(person(x, pose, { ground: 100, flip })) + cap(x + (pose === "reach" || pose === "push" ? (flip ? -12 : 12) : 0), 41);
  const rucksack = (x, y, a = 0) => rot(a, x, y, rect(x - 11, y - 24, 22, 24, RED, 2.6) + rect(x - 7, y - 12, 14, 8, PAPER, 1.8) + path(`M${x - 5} ${y - 24} q5 -7 10 0`, "none", 2.4));
  const prints = (x0, x1, y = 95) => Array.from({ length: Math.floor((x1 - x0) / 13) }, (_, i) => ell(x0 + i * 13, y - (i % 2) * 4, 3.6, 1.8, RED, 1)).join("");
  const pol = (x, y, a = 0) => rot(a, x, y, line([[x, y], [x, y - 44]], 3) + line([[x - 5, y - 6], [x + 5, y - 6]], 2.2) + circ(x, y - 45, 3, RED, 1.6));
  add("c11_glacier_crevasse", [184, 1.2], {
    0: () => ice() + hk(184, "panic", false, 148) + chunks([[148, 100, 16], [208, 96, 14], [160, 80, 11]]) + label(184, 34, "1/2", 48, 20) + guide(66, "panic") + ups([150, 220], 116, 16).split(INK).join(PAPER),
    1: () => ice() + rot(6, 184, 122, line([[164, 122], [200, 122]], 9, PAPER) + circ(212, 118, 8, PAPER) + line([[164, 122], [144, 116]], 7, PAPER) + line([[164, 122], [146, 130]], 7, PAPER) + line([[198, 122], [214, 130]], 6, PAPER)) + path("M130 104 L240 98 L238 110 L132 116 Z", PAPER, 2.6) + inkLine("M150 104 L158 114 M206 101 L200 111", 1.8, INK) + [150, 184, 218].map((x) => arrow(x, 64, x, 90)).join(""),
    2: () => ice() + rucksack(268, 100) + dash("M108 62 Q184 6 258 72") + hk(184, "panic", false, 150, false) + chunks([[144, 104, 14], [212, 100, 14]]) + label(118, 40, "10", 38, 18, INK) + label(186, 60, "70", 40, 18),
    3: () => ice() + pol(112, 100) + tick(112, 40) + hk(184, "panic", false, 150) + chunks([[146, 104, 14], [210, 98, 16]]) + cross(184, 66),
    4: () => ice() + halo(line([[92, 94], [126, 95]], 9) + line([[126, 95], [156, 92]], 7) + circ(140, 86, 8) + line([[92, 94], [72, 92]], 7.5)) + guide(46, "push") + arrow(110, 66, 72, 66) + chunks([[176, 122, 14], [198, 140, 11]]),
    5: () => ice() + rucksack(276, 100) + pol(188, 116, 78) + hk(170, "reach", false, 156, false) + chunks([[146, 110, 12], [212, 112, 12]]) + dash("M108 62 Q184 6 264 70") + word(202, 74, "!", 26, RED),
    6: () => ice() + prints(56, 126) + legs(182, 126) + chunks([[146, 108, 14], [212, 104, 14]]) + word(150, 88, "?", 24, RED) + ups([170, 196], 62, 16),
    7: () => ice(true, true) + prints(60, 300, 96) + fox(262, 98) + label(266, 40, "4 kg", 56, 18) + halo(line([[72, 94], [106, 95]], 9) + circ(118, 88, 8) + line([[72, 94], [50, 95]], 7.5) + line([[104, 95], [118, 98]], 6)) + bubble(150, 46, cross(150, 46, 7), 1, 38, 28),
    8: () => ice() + rucksack(276, 100) + hk(196, "run", false, 128, false) + chunks([[150, 114, 14], [168, 128, 12], [216, 120, 12]]) + clock(196, 34, 0, 8, 14) + label(236, 34, "+1", 40, 20),
  });
  function fox(x, y) { return path(`M${x - 16} ${y - 14} L${x + 8} ${y - 15} L${x + 13} ${y - 26} L${x + 17} ${y - 18} L${x + 28} ${y - 13} L${x + 14} ${y - 8} L${x + 12} ${y} M${x - 12} ${y - 10} L${x - 14} ${y} M${x + 6} ${y - 10} L${x + 6} ${y}`, RED, 2.6) + path(`M${x - 15} ${y - 12} Q${x - 34} ${y - 26} ${x - 38} ${y - 10} Q${x - 28} ${y - 6} ${x - 15} ${y - 9} Z`, RED, 2.4) + circ(x + 17, y - 14, 1.6); }

  // ---- 保險箱 ----
  const bed = () => M.bedroom();
  const bathR = () => paper() + Array.from({ length: 12 }, (_, i) => line([[0, 118 - i * 26], [W, 118 - i * 26]], 1.5)).join("") + Array.from({ length: 13 }, (_, i) => line([[i * 30, -200], [i * 30, 118]], 1.5)).join("") + rect(0, 118, W, 4) + ground();
  const yard = () => skyHatch() + sun(300, -70, 16) + ground() + [14, 34, 316, 338].map((x) => rect(x, 96, 12, 44, PAPER, 2.4) + poly([[x, 96], [x + 6, 88], [x + 12, 96]], PAPER, 2.4)).join("") + line([[0, 112], [50, 112]], 3) + line([[310, 112], [360, 112]], 3);
  const sf = (x, y = G, k = 0.95, cut = 0) => M.safe(x, y, k, cut);
  const pop = (x, y, r = 34) => burst(x, y, r, r * 0.48, 14, RED) + burst(x, y, r * 0.52, r * 0.26, 11, PAPER);
  const rounds = (pts) => pts.map(([x, y, a]) => bullet(x, y, a, 0.7)).join("");
  add("p16_safe_bed", [184, 1.18], {
    0: () => bed() + M.bedSide(110, 258) + pop(206, 78, 38) + sf(188, 108, 0.8, 0.9) + halo(rot(-34, 134, 86, person(134, "fly", { ground: 112 }))) + M.grinder(262, 64, 30, 0.5) + bubble(76, 44, ringing(68, 44), 1, 38, 30),
    1: () => bed() + M.bedSide(140, 290) + rot(-12, 214, 80, sf(214, 92, 0.75)) + path("M190 108 q8 -4 0 -8 q-8 -4 0 -8 M240 108 q8 -4 0 -8 q-8 -4 0 -8", "none", 2.8) + pop(196, 66, 22) + halo(person(126, "panic")) + rot(-60, 160, 38, hammer(160, 38)) + label(246, 28, "4", 34, 20),
    2: () => bed() + M.bedSide(196, 316) + sf(262, 108, 0.75, 0.9) + pop(238, 74, 24) + halo(person(156, "phone")) + bubble(150, 36, rounds([[138, 40, -90], [150, 40, -90], [162, 40, -90]]) + word(170, 44, "?", 16, RED), 1, 56, 34) + fire(208, 108, 0.6),
    3: () => bathR() + rect(108, 6, 8, 134) + rect(260, 6, 8, 134) + rect(108, 4, 160, 8) + sf(206, G, 0.95, 0.9) + pop(194, 92, 34) + halo(rot(-20, 146, G, person(146, "panic"))) + towelW(228, 82) + [[126, 34], [244, 34], [126, 60], [246, 60]].map(([x, y]) => line([[x, y], [x + (x < 180 ? 9 : -9), y + 5]], 3)).join(""),
    4: () => bathR() + sf(214) + pop(190, 88, 20) + down(130) + [[96, 128, 12], [112, 116, 40], [134, 112, -20], [152, 122, 30], [168, 132, 8], [118, 96, 20], [146, 88, -30]].map(([x, y, a]) => rot(a, x, y, rect(x - 7, y - 7, 14, 14, PAPER, 2.2))).join("") + rot(-40, 176, 64, hammer(176, 64)),
    5: () => bathR() + sf(222) + line([[186, -60], [186, 22]], 4) + path("M170 30 Q186 14 202 30 Z", RED, 2.4) + [166, 176, 186, 196, 206, 216].map((x, i) => [0, 1, 2].map((j) => line([[x + j * (i - 2.5), 38 + j * 24], [x + (j + 0.5) * (i - 2.5), 50 + j * 24]], 2.2)).join("")).join("") + halo(person(160, "stand")) + cop(276, "stand", true) + clock(120, 40, 30, 0, 14) + ell(196, G - 1, 50, 5, PAPER, 2.2),
    6: () => yard() + sf(200, G, 0.95, 0.9) + pop(190, 92, 34) + halo(rot(-24, 140, G, person(140, "panic"))) + towelW(222, 80) + gust([[92, 54, 40], [84, 66, 52], [98, 78, 32]]) + fire(228, 82, 0.5),
    7: () => bed() + sf(206) + poly([[178, 84], [152, 72], [152, 138], [178, 132]], INK, 2.4, PAPER) + pop(196, 104, 30) + halo(rot(-30, 124, G, person(124, "panic"))) + label(236, 40, "3", 34, 20) + rot(-50, 104, 50, hammer(104, 50)),
    8: () => yard() + sf(184) + P(116, "sit") + P(262, "sit", true) + label(184, 44, "5000", 62, 19) + tieO(200, 100) + clock(116, 48, 30, 0, 13),
  });
  function towelW(x, y) { return path(`M${x - 9} ${y} L${x + 9} ${y - 3} L${x + 12} ${y + 26} Q${x + 2} ${y + 22} ${x - 7} ${y + 28} Z`, PAPER, 2.6) + line([[x - 7, y + 18], [x + 10, y + 15]], 2.6, RED); }
  function tieO(x, y) { return poly([[x - 4, y], [x + 4, y], [x + 3, y + 5], [x + 6, y + 24], [x, y + 31], [x - 6, y + 24], [x - 3, y + 5]], RED, 2); }

  // ---- 颱風浪 ----
  const coast = () => skyHatch() + M.storm(100, -96, 1.1) + M.storm(262, -110, 1) + C.rain() + rect(0, 118, W, 70, INK) + poly([[0, 100], [104, 100], [124, 180], [0, 180]], PAPER, 3) + [[10, 112, 106, 112], [10, 126, 110, 126]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6)).join("");
  const pods = () => C.pods();
  const wv = (x, k = 0.9) => C.wave(x, k);
  const on = (x, pose, flip, y = 100) => halo(person(x, pose, { ground: y, flip }));
  const ph2 = (x, y, a = 0) => phoneIn(x, y, a, 1.1);
  add("c10_typhoon_wave", [180, 1.2], {
    0: () => coast() + wv(262, 0.98) + pods() + on(150, "phone", true, 116) + bubble(110, 30, word(98, 38, "−1", 20, RED), 1, 40, 30) + on(48, "panic"),
    1: () => coast() + pods() + wv(272, 1.12) + on(150, "reach", false, 118) + [[214, 66], [214, 40], [214, 14]].map(([x, y]) => arrow(120, y + 16, 120, y)).join("") + on(48, "panic"),
    2: () => coast() + pods() + legs(154, 128) + slimy(136, 118) + wv(322, 0.55) + ups([146, 164], 66, 16) + on(56, "panic"),
    3: () => paper() + rot(-3, 180, 76, rect(98, 14, 164, 124, PAPER, 4) + rect(106, 22, 148, 92, INK)) + `<svg x="108" y="22" width="144" height="90" viewBox="0 0 144 90">` + rect(0, 0, 144, 90, PAPER) + at(150, 100, 1.05, path("M0 0 C4 -40 -6 -84 -44 -100 C-66 -108 -92 -96 -96 -76 C-86 -84 -70 -82 -66 -70 C-58 -50 -78 -30 -110 -18 L-110 0 Z", INK, 2) + [0, 1, 2].map((i) => path(`M${-10 - i * 14} -4 C${-12 - i * 13} -44 ${-22 - i * 8} -74 ${-44 - i * 5} -88`, "none", 1.8, PAPER)).join("")) + halo(at(30, 92, 0.9, person(0, "panic", { ground: 0 })) + at(56, 92, 0.9, person(0, "urge", { ground: 0 }))) + "</svg>" + ph(284, 124, 24),
    4: () => coast() + wv(262, 0.95) + on(38, "run", true) + gust([[64, 62, 24], [68, 74, 28]]) + [[84, 98, -20], [104, 90, 24]].map(([x, y, a]) => halo(at(x + 26, y, 0.62, rot(a, 0, 0, circ(-22, -10, 10) + circ(22, -10, 10) + path("M-26 -24 L0 -26 L14 -38 L20 -36 L10 -16 L-20 -16 Z", RED, 2.4))))).join(""),
    5: () => coast() + [0, 1, 2].map((i) => rect(104 + i * 16, 104 + i * 10, 17, 40, PAPER, 2.4)).join("") + wv(276, 1) + halo(rot(24, 164, 110, person(164, "reach", { ground: 128, flip: true }))) + on(84, "reach") + word(126, 40, "!", 28, RED),
    6: () => coast() + rail3(70, 104) + on(116, "crouch", false, 102) + wv(256, 1.02) + gust([[60, 26, 44], [70, 38, 38]]) + tick(128, 32) + cross(214, 26),
    7: () => coast() + rail3(84, 108) + wv(236, 0.92) + burst(130, 88, 20, 10, 10, PAPER) + on(34, "sit") + halo(person(68, "reach", { ground: 100, flip: true })) + cap(56, 41, -1) + slip(46, 66, -6, 1),
    8: () => coast() + pods() + wv(262, 1.06) + halo(line([[128, 114], [156, 112]], 9) + circ(166, 104, 8) + line([[128, 114], [106, 110]], 7.5) + line([[154, 112], [166, 116]], 6)) + ph2(176, 108, -14) + arrow(196, 110, 226, 70) + on(48, "panic"),
  });
  function slimy(x, y) { return inkLine(`M${x} ${y} q8 -5 16 0 t16 0`, 5, RED); }
  function rail3(x0, x1) { return line([[x0, 78], [x1, 78]], 4) + line([[x0, 90], [x1, 90]], 3) + [x0, (x0 + x1) / 2, x1].map((x) => line([[x, 76], [x, 102]], 4)).join(""); }

  // ---- 檸檬汁搶銀行 ----
  const bankR = () => plankWall() + floorBoards() + rect(0, -14, W, 7);
  const teller = (x = 262, pose = "stand") => P(x, pose, true) + M.counter(x - 34, 380);
  const lm = (x, y, k = 0.9, a = 0) => M.lemon(x, y, k, a);
  const cam = (x, f = 1) => M.camera(x, -8, f);
  const you = (x, pose = "stand", flip) => P(x, pose, flip) + [[x - 8, 60], [x + 9, 66]].map(([a, b]) => drop(a, b, 0.7)).join("");
  const guard = (x, pose, flip) => cop(x, pose, flip);
  const note = (x, y, a = 0) => rot(a, x, y, rect(x - 14, y - 9, 28, 18, PAPER, 2.4) + word(x - 5, y + 7, "$", 17, RED));
  const tv = (inner) => paper() + floorBoards() + rect(98, 14, 164, 104, INK) + rect(107, 23, 146, 80, PAPER) + `<svg x="107" y="23" width="146" height="80" viewBox="0 0 146 80">` + inner + `</svg>` + rect(150, 118, 60, 7) + rect(130, 125, 100, 15);
  const face = (x, y, k = 1, sad = false) => at(x, y, k, circ(0, 0, 21, PAPER, 3) + circ(-7, -4, 2.6) + circ(7, -4, 2.6) + path(sad ? "M-8 10 Q0 3 8 10" : "M-8 7 Q0 13 8 7", "none", 2.6));
  add("lemon_bank", [184, 1.18], {
    0: () => tv(face(48, 36, 1.15) + rect(0, 62, 146, 18, RED, 1) + [8, 26, 44, 62, 80].map((x) => line([[x, 71], [x + 12, 71]], 2.6, PAPER)).join("") + word(92, 34, "23:00", 16) + rect(86, 40, 52, 4, RED, 1)) + P(284, "panic", true),
    1: () => bankR() + cam(94) + cam(136) + cam(214, -1) + cam(256, -1) + you(150, "urge") + note(134, 112, -8) + guard(238, "urge", true) + arrow(212, 124, 160, 118, RED, 2.6),
    2: () => bankR() + you(150, "reach") + [[162, 74], [174, 70]].map(([x, y]) => cross(x, y - 4, 4)).join("") + note(186, 92, 6) + guard(222, "reach", true) + word(194, 54, "!", 28, RED) + lm(120, G - 7, 0.9, 20),
    3: () => bankR() + teller(250, "urge") + you(138, "stand") + rect(170, 14, 46, 52, PAPER, 3) + face(193, 40, 0.85) + word(150, 40, "=", 26, RED) + bubble(268, 38, tick(268, 38), -1, 40, 30) + siren(94, G),
    4: () => bankR() + rect(196, 14, 96, 66, INK) + rect(203, 21, 82, 52, PAPER) + at(244, 71, 0.72, person(0, "urge", { ground: 0 })) + cam(122) + you(140, "urge") + P(100, "stand") + capAtP(100) + bubble(158, 30, word(151, 38, "?", 22, RED), -1, 34, 30),
    5: () => bankR() + you(130, "reach") + lm(162, 86, 1.2, -20) + [[180, 76], [192, 82], [186, 92], [200, 72], [204, 90]].map(([x, y]) => drop(x, y, 1, K.LEMON)).join("") + guard(228, "stand", true) + rays(228, 62) + rect(222, 98, 12, 5, RED, 1.4) + word(248, 58, "!", 28, RED),
    6: () => tv(at(50, 80, 0.98, person(0, "urge", { ground: 0 })) + circ(56.5, 23, 11, "none", 2.6) + face(104, 34, 1.05) + tick(104, 70)) + lm(284, G - 8, 1.1, 14) + hand(76, 118),
    7: () => bankR() + cam(152) + you(152, "urge") + note(134, 112, -8) + clock(196, 38, 0, 120, 15) + label(236, 38, "20", 40, 19) + teller(268, "stand") + circ(250, 116, 6, RED, 2) + ringing(256, 112).split(INK).join(PAPER) + P(98, "stand") + capAtP(98),
    8: () => bankR() + rect(196, 98, 62, 14, PAPER, 3) + rect(222, 110, 10, 30, PAPER, 3) + path("M242 98 L242 84 Q242 76 230 78 L226 82", "none", 4) + drop(226, 92, 1) + halo(person(180, "lower")) + P(136, "push") + slip(280, 60, 6, 1.6) + tick(280, 90) + lm(116, G - 7, 0.8),
  });
  function capAtP(x) { return cap(x, G - 59, 1); }
  function siren(x, y) { return rect(x - 13, y - 20, 26, 20, INK) + path(`M${x - 9} ${y - 20} Q${x - 9} ${y - 34} ${x} ${y - 34} Q${x + 9} ${y - 34} ${x + 9} ${y - 20} Z`, RED, 2.4) + rays(x, y - 26); }
  function hand(x, y) { return path(`M${x - 11} ${y + 14} L${x - 13} ${y - 6} L${x - 8} ${y - 8} L${x - 6} ${y + 2} L${x - 6} ${y - 18} L${x - 1} ${y - 18} L${x} ${y} L${x + 2} ${y - 19} L${x + 7} ${y - 18} L${x + 6} ${y + 2} L${x + 12} ${y - 12} L${x + 16} ${y - 9} L${x + 9} ${y + 14} Z`, PAPER, 2.6) + drop(x + 20, y + 4, 0.9); }

  // ---- 潛水遇到滅火直升機 ----
  const lake = (y = 92, heat = true) => skyHatch(8, 80) + sun(92, -90, 16) + pines([20, 42, 306, 330, 350], y, 40) + (heat ? [36, 318, 344].map((x, i) => C.fire(x, y - 16, 0.7 + (i % 2) * 0.2)).join("") : "") + rect(0, y, W, 100, INK) + wave(4, y + 9, 25, PAPER);
  const dv = (x, y, a = 0) => C.diver(x, y, a);
  const diverAir = (x, y, a) => halo(rot(a, x, y, person(x, "fly", { ground: y + 28 }))) + rot(a, x, y, rect(x - 13, y - 22, 8, 22, RED, 2) + line([[x - 5, y - 30], [x + 6, y - 30]], 5, PAPER));
  const cp = (x, y, k = 0.8) => halo(C.heli(x, y, k));
  const bk = (x, y, k = 1.5) => C.bucket(x, y, k);
  const branch = (x, y, a = 0) => rot(a, x, y, line([[x - 30, y], [x + 30, y]], 8, PAPER) + line([[x - 30, y], [x + 30, y]], 4.4, RED) + line([[x - 8, y], [x - 18, y - 13]], 3.4, RED) + line([[x + 10, y], [x + 20, y - 12]], 3.4, RED));
  add("c15_scuba_tree", [184, 1.15], {
    0: () => lake(118) + cp(184, 0, 0.8) + bk(184, 74, 1.8) + halo(line([[178, 72], [176, 52]], 7) + circ(186, 60, 8) + line([[192, 70], [204, 54]], 6)) + poly([[155, 74], [213, 74], [204, 117], [164, 117]], RED, 3) + arrow(238, 104, 238, 58) + [[170, 126], [196, 128]].map(([x, y]) => drop(x, y, 1.2)).join(""),
    1: () => lake(50, false) + bk(236, 74, 1.4) + line([[236, 20], [236, 0]], 3) + dv(150, 108, 70) + inkLine("M88 180 Q96 134 124 116", 5, RED) + circ(178, 74, 15, PAPER, 3) + rot(-110, 178, 74, line([[178, 74], [178, 63]], 3, RED)) + word(196, 96, "0", 20, PAPER) + arrow(262, 60, 262, 34),
    2: () => skyHatch(8, 80) + sun(300, -80, 16) + pines([30, 330], G, 40) + ground() + P(116, "stand") + rect(103, 86, 8, 22, RED, 2) + bubble(150, 34, C.bucket(150, 40, 0.62), -1, 48, 44) + [212, 240, 268].map((x) => P(x, "stand", true)).join("") + bubble(238, 46, cross(238, 46, 7), 1, 38, 28),
    3: () => skyHatch() + sun(300, -90, 16) + C.pine(180, G, 74) + ground() + C.fire(120, G, 1.2) + C.fire(226, G, 1.3) + C.fire(270, G, 1) + cp(160, -14, 0.8) + rot(130, 196, 24, bk(196, 24, 1.1)) + diverAir(196, 72, 150) + [[176, 48], [212, 46], [222, 66], [168, 72]].map(([x, y]) => drop(x, y, 1.5)).join("") + tick(120, 20),
    4: () => lake(112) + cp(220, 0, 0.75) + bk(220, 60, 1.35) + diverAir(186, 58, 40) + branch(168, 82, 24) + arrow(130, 96, 130, 50) + [[196, 108], [230, 104]].map(([x, y]) => drop(x, y, 1.2)).join(""),
    5: () => lake(100) + cp(204, 0, 0.85) + bk(172, 64, 1.5) + arrow(172, 26, 172, 40, RED) + halo(line([[168, 104], [156, 88]], 6) + line([[176, 104], [190, 84]], 6) + circ(172, 96, 8)) + wave(140, 108, 5, PAPER) + bubble(262, 34, waveHand(262, 34), 1, 38, 30),
    6: () => skyHatch(8, 130) + sun(300, -80, 16) + SW.cloud(80, 96) + SW.cloud(270, 116) + cp(184, -4, 0.85) + bk(184, 66, 1.6) + diverAir(212, 60, 84) + clock(112, 40, 72, 72, 15) + label(112, 76, "12", 40, 19),
    7: () => lake(66) + cp(230, -18, 0.7) + bk(230, 60, 1.3) + dv(168, 112, -20) + inkLine("M118 176 Q124 146 146 130", 6, RED) + burst(136, 142, 10, 5, 8, PAPER) + label(140, 32, "9", 36, 20) + arrow(262, 96, 262, 72),
    8: () => skyHatch() + sun(92, -80, 16) + ground() + C.fire(52, G, 1.3) + C.fire(84, G, 1) + halo(rect(150, 70, 118, 56, RED, 3) + poly([[268, 82], [292, 82], [304, 102], [304, 126], [268, 126]], RED, 3)) + poly([[274, 88], [288, 88], [296, 102], [274, 102]], PAPER, 2) + rect(158, 98, 100, 8, PAPER, 1.6) + [[174, 126], [282, 126]].map(([x, y]) => circ(x, y, 13) + circ(x, y, 5, PAPER)).join("") + line([[156, 64], [260, 64]], 3.4) + [164, 184, 204, 224, 244].map((x) => line([[x, 58], [x, 70]], 2.4)).join("") + halo(person(204, "sit", { ground: 72 })) + rect(190, 24, 8, 20, RED, 2) + gust([[108, 100, 30], [114, 112, 24]]),
  }, { 0: [184, 1.1], 3: [184, 1.12] });
  function waveHand(x, y) { return path(`M${x - 7} ${y + 9} L${x - 7} ${y - 4} M${x - 2} ${y + 9} L${x - 2} ${y - 8} M${x + 3} ${y + 9} L${x + 3} ${y - 8} M${x + 8} ${y + 9} L${x + 8} ${y - 4}`, "none", 3.4); }

  // ---- 拖走提款機 ----
  const nightS = () => skyHatch() + K.moon(92, -80) + M.street();
  const pk = (x, y = G, a = 0) => halo(a ? rot(a, x + 60, y, M.pickup(x, y)) : M.pickup(x, y));
  const am = (x, y = G, a = 0, k = 1) => rot(a, x, y - 30, M.atm(x, y, k));
  const rope = (x0, y0, x1, y1) => path(`M${x0} ${y0} Q${(x0 + x1) / 2} ${Math.max(y0, y1) + 8} ${x1} ${y1}`, "none", 2.8);
  const pc = (x, y = G) => halo(car(x, y)) + rect(x + 58, y - 58, 16, 8, RED, 2) + rays(x + 66, y - 46);
  add("p02_atm_drag", [184, 1.18], {
    0: () => nightS() + pk(188) + am(162, G - 6, 34, 1.05) + pop(184, 98, 24) + gust([[84, 92, 40], [78, 106, 48], [90, 120, 34]]) + [[214, 132], [300, 132]].map(([x, y]) => line([[x, G + 6], [x + 26, G + 6]], 3, PAPER)).join("") + tick(244, 60),
    1: () => nightS() + C.bricks(284, 60, 40) + pk(176, G, 4) + pop(286, 104, 26) + am(238, 78, 40, 0.95) + dash("M90 118 Q160 20 224 40") + rope(196, 106, 226, 70) + arrow(120, 60, 164, 34),
    2: () => skyHatch() + K.moon(300, -80) + poly([[0, 60], [370, 148], [370, 190], [0, 190]], INK) + rot(13.4, 200, 107, halo(M.pickup(186, 108))) + rot(13.4 - 24, 146, 90, M.atm(150, 92, 1)) + pop(182, 78, 18) + gust([[70, 44, 34], [66, 56, 40]]) + arrow(208, 26, 252, 38),
    3: () => nightS() + pk(152) + am(224, G - 34, 38, 1) + pop(236, 84, 24) + gust([[104, 74, 36], [98, 88, 42]]) + [[252, 66, 20], [262, 78, 60], [258, 94, -10]].map(([x, y, a]) => rot(a, x, y, poly([[x - 4, y], [x + 4, y - 4], [x + 3, y + 5]], PAPER, 1.6))).join(""),
    4: () => nightS() + halo(rot(180, 200, 104, M.pickup(140, G - 8))) + am(206, 76, -8, 1) + pop(214, 82, 12) + path("M104 118 A64 60 0 0 1 128 54", "none", 3.4, RED).split(`stroke="${INK}"`).join(`stroke="${RED}"`) + poly([[120, 50], [134, 48], [130, 62]], RED, 1),
    5: () => nightS() + pc(206) + pk(76) + am(108, G - 32, 0, 0.8) + bubble(196, 34, word(189, 42, "?", 22, RED), 1, 36, 30) + jerryE(148, 44) + P(206, "stand", true),
    6: () => nightS() + pk(182) + halo(rot(80, 176, 74, person(176, "fly", { ground: 102 }))) + am(118, G - 14, 30, 1) + pop(214, 82, 17) + gust([[70, 70, 34], [64, 84, 26]]) + word(150, 44, "1", 22, RED) + word(104, 60, "2", 22, RED),
    7: () => nightS() + rect(246, -260, 11, 402) + rect(222, -28, 58, 7) + am(230, G, -14, 1) + pop(246, 110, 20) + rope(214, 112, 170, 118) + pk(96, G, -10) + bushes(300) + halo(at(302, 128, 0.8, circ(0, -14, 8) + line([[0, -6], [0, 8]], 8))) + bushes(306, 8),
    8: () => nightS() + am(130, G, 0, 0.8) + halo(person(130, "sit", { ground: G - 50 })) + rope(150, 122, 180, 122) + pk(172) + bubble(168, 40, word(155, 47, "…", 24), -1, 40, 28) + clock(104, 40, 0, 200, 13) + pcFront(292),
  });
  function jerryE(x, y) { return rect(x - 13, y - 14, 26, 30, RED, 2.6) + rect(x + 2, y - 20, 8, 7) + word(x - 5, y + 9, "0", 20, PAPER); }
  function bushes(x, dy = 0) { return Array.from({ length: 12 }, (_, i) => line([[x - 26 + i * 5, G], [x - 28 + i * 5 + (i % 3) * 2, G - 16 - (i * 7) % 12 + dy]], 3)).join(""); }
  function pcFront(x) { return halo(car(x, G)) + rect(x + 40, G - 60, 16, 8, RED, 2); }

  // ---- 冬天過河 ----
  const wr = () => skyHatch(8, 80) + K.moon(296, -70) + pines([300, 322, 346], 106, 34) + rect(0, 104, W, 90, INK) + wave(4, 113, 25, PAPER) + path("M0 104 L84 104 Q98 124 104 180 L0 180 Z", PAPER, 3) + path("M296 104 L372 104 L372 180 L284 180 Z", PAPER, 3);
  const fl = (x, y, w = 40) => C.floe(x, y, w);
  const pal = (x, pose = "urge", flip) => P(x, pose, flip, 104);
  const swim = (x, y, f = 1) => halo(line([[x - 16 * f, y], [x + 10 * f, y - 5]], 8.5) + circ(x + 20 * f, y - 10, 8) + line([[x + 8 * f, y - 5], [x + 26 * f, y - 22], [x + 36 * f, y - 14]], 6.5)) + rect(x - 34, y + 1, 68, 12, INK) + wave(x - 32, y + 3, 5, PAPER);
  const backSwim = (x, y) => halo(line([[x - 14, y], [x + 14, y - 1]], 8.5) + circ(x + 24, y - 5, 8) + line([[x - 14, y], [x - 34, y - 2]], 7) + line([[x + 10, y - 2], [x + 2, y - 20]], 6.5)) + rect(x - 40, y + 3, 80, 10, INK) + wave(x - 38, y + 5, 5, PAPER);
  const lap = () => path("M22 92 a30 9 0 1 1 6 6", "none", 2.6, RED).split(`stroke="${INK}"`).join(`stroke="${RED}"`);
  const flask = (x, y, a = 0) => rot(a, x, y, rect(x - 6, y - 12, 12, 24, PAPER, 2.4) + rect(x - 3, y - 20, 6, 9, PAPER, 2) + rect(x - 6, y - 4, 12, 9, RED));
  add("c13_winter_river_bet", [184, 1.2], {
    0: () => wr() + pal(50, "panic") + pal(76, "panic") + swim(200, 116) + arrow(214, 146, 268, 146, RED, 3.6) + label(196, 40, "10/30", 72, 19) + fl(130, 128) + inkLine("M150 140 q14 -7 28 0 t28 0", 2.6, PAPER),
    1: () => wr() + pal(54, "panic") + backSwim(176, 116) + poly([[208, 116], [218, 92], [240, 88], [256, 104], [260, 118]], PAPER, 3) + burst(208, 104, 12, 6, 9, RED) + [[186, 74], [204, 62], [224, 66], [238, 78]].map(([x, y]) => star(x, y)).join("") + fl(118, 136, 30),
    2: () => wr() + rect(84, 104, 212, 80, INK) + wave(88, 113, 14, PAPER) + path("M84 124 L196 134 L200 180 L84 180 Z", PAPER, 3) + [0, 1, 2, 3, 4, 5, 6].map((i) => ell(106 + i * 13, 122 + i * 1.3, 4, 2, INK, 1)).join("") + halo(line([[214, 104], [208, 86]], 7) + line([[222, 104], [230, 86]], 7)) + [[214, 126], [222, 140], [212, 152]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="none" stroke="${PAPER}" stroke-width="2"/>`).join("") + label(222, 46, "8", 36, 21) + pal(52, "panic"),
    3: () => wr() + lap() + swim(170, 116) + heart(212, 52) + label(262, 50, "160", 52, 19) + pal(64, "panic") + fl(230, 130),
    4: () => wr() + pal(46, "urge") + pal(72, "phone") + backSwim(238, 122) + inkLine("M130 128 A60 17 0 1 1 164 142", 3, PAPER) + [[60, 28], [86, 32]].map(([x, y]) => line([[x, y], [x + 4, y - 9]], 2.6)).join("") + bubble(110, 40, tick(110, 40), 1, 40, 30),
    5: () => wr() + lap() + pal(24, "stand") + pal(48, "stand") + inkLine("M104 122 Q150 112 176 124 Q184 138 150 138 Q126 138 108 128", 3, PAPER) + inkLine("M118 122 L107 127 L117 135", 3, PAPER) + P(84, "reach", false, 106) + path("M124 50 L146 50 L149 78 L139 78 L135 60 L131 78 L121 78 Z", RED, 2.6) + line([[125, 55], [145, 55]], 2) + fl(196, 124, 34) + fl(232, 134, 38),
    6: () => wr() + pal(54, "panic") + swim(180, 116) + label(196, 40, "38°", 58, 19) + flask(82, 92, 78) + [[212, 78], [150, 94]].map(([x, y]) => drop(x, y, 1)).join("") + iceH(234, 90) + iceH(250, 128) + fl(120, 136, 30),
    7: () => wr() + pal(54, "stand") + backSwim(190, 116) + zzz(222, 88) + bubble(172, 44, rect(154, 44, 36, 7, RED, 2) + rect(154, 36, 5, 16, INK) + line([[188, 50], [188, 54]], 3), 1, 54, 34) + flask(86, 92, 78) + fl(118, 134, 30) + fl(262, 132, 30),
    8: () => wr() + pal(54, "panic") + flask(80, 92, 78) + inkLine("M108 118 Q136 110 150 124 T190 128 T238 124", 3, PAPER) + halo(circ(246, 90, 8) + line([[246, 98], [246, 112]], 8) + line([[246, 101], [230, 86]], 7) + line([[246, 101], [262, 86]], 7)) + rect(218, 106, 56, 14, INK) + wave(218, 113, 4, PAPER) + arrow(150, 76, 186, 76, RED, 3.6) + fl(150, 140, 30),
  });
  function star(x, y) { return [0, 60, 120].map((a) => rot(a, x, y, line([[x - 6, y], [x + 6, y]], 2.4, PAPER) + line([[x - 5, y], [x + 5, y]], 2, RED))).join(""); }
  function heart(x, y) { return path(`M${x} ${y + 16} Q${x - 24} ${y} ${x - 14} ${y - 11} Q${x - 5} ${y - 17} ${x} ${y - 5} Q${x + 5} ${y - 17} ${x + 14} ${y - 11} Q${x + 24} ${y} ${x} ${y + 16} Z`, RED, 2.8) + line([[x - 3, y - 6], [x + 4, y + 1], [x - 3, y + 6], [x + 1, y + 15]], 2.4, PAPER); }
  function iceH(x, y) { return [0, 60, 120].map((a) => rot(a, x, y, line([[x - 8, y], [x + 8, y]], 2.4))).join(""); }
  function pot(x, y) { return path(`M${x - 14} ${y - 3} L${x + 14} ${y - 3} Q${x + 13} ${y + 9} ${x + 6} ${y + 9} L${x - 6} ${y + 9} Q${x - 13} ${y + 9} ${x - 14} ${y - 3} Z`, RED, 2.2) + [-6, 1, 8].map((d) => path(`M${x + d} ${y - 6} q-3 -3 0 -6`, "none", 1.8)).join(""); }

  // ---- 剪電線 ----
  const py = () => skyHatch() + sun(300, -80, 16) + pines([30, 336], G, 34) + M.pylon(228, G, -40, 32) + ground();
  const wireL = (y = 34, sag = 24) => path(`M-10 ${y} Q100 ${y + sag} 214 ${y} T372 ${y - 4}`, "none", 6) + path(`M-10 ${y} Q100 ${y + sag} 214 ${y} T372 ${y - 4}`, "none", 2.2, RED).split(`stroke="${INK}"`).join(`stroke="${RED}"`);
  const climber = (x, y, pose = "reach", flip = true) => halo(person(x, pose, { ground: y, flip }));
  const sh = (x, y, a = 0, k = 0.8) => M.shears(x, y, a, k);
  const zap2 = (x, y, r = 24) => burst(x, y, r, r * 0.46, 13, RED) + burst(x, y, r * 0.5, r * 0.24, 10, PAPER);
  const homes = (dark = true) => [[60, 108], [96, 104], [132, 110]].map(([x, y]) => rect(x, y, 26, G - y, INK) + poly([[x - 4, y], [x + 13, y - 13], [x + 30, y]]) + rect(x + 8, y + 9, 9, 10, dark ? INK : PAPER, 1.6, PAPER)).join("");
  add("p01_copper_theft", [184, 1.2], {
    0: () => py() + wireL(40, 10) + sh(170, 44, 150, 1.05) + zap2(160, 44, 22) + fly(186, 100, 120) + tick(130, 78) + smoke(204, 70, 2),
    1: () => py() + wireL(38, 6) + halo(rot(-8, 178, 46, line([[172, 42], [176, 64]], 6.5) + line([[186, 42], [180, 64]], 6.5) + circ(179, 60, 8) + line([[179, 68], [180, 94]], 8) + line([[180, 94], [172, 118]], 7) + line([[180, 94], [190, 117]], 7))) + [172, 186].map((x) => rect(x - 6, 32, 12, 12, RED, 2)).join("") + WA.bolt(140, 82, 0.8, -12) + WA.bolt(214, 82, 0.7, 12) + cop(106, "reach"),
    2: () => py() + wireL(38, 10) + climber(206, 92, "reach") + phoneIn(176, 64, -14, 1.1) + WA.bolt(170, 50, 0.7, 10) + zap2(174, 60, 14) + bubble(112, 46, phoneIn(104, 46, 0, 0.8) + cross(120, 46, 6), 1, 48, 34) + P(120, "stand"),
    3: () => py() + wireL(40, 10) + homes() + inkLine(`M178 ${G - 3} q8 -8 14 0 t14 -2`, 2.8, RED) + sh(186, 44, 150, 0.95) + zap2(176, 46, 20) + climber(214, 96, "panic"),
    4: () => py() + wireL(38, 8) + inkLine("M120 44 Q116 66 126 82", 3.4, INK) + halo(line([[184, 44], [200, 62]], 6.5) + line([[222, 66], [204, 64]], 6.5) + circ(200, 52, 8) + line([[202, 62], [202, 88]], 8) + line([[202, 88], [196, 110]], 7) + line([[202, 88], [212, 108]], 7)) + zap2(182, 42, 14) + zap2(224, 66, 14) + inkLine("M182 42 L202 64 L226 66", 2.8, RED),
    5: () => py() + wireL(34, 10) + inkLine("M150 40 Q190 70 214 44", 3.4, INK) + zap2(210, 46, 22) + gust([[84, 62, 40], [78, 74, 48]]) + halo(rot(-10, 176, G, person(176, "run", { flip: true }))) + sh(250, 40, -30, 0.7) + arrow(194, 74, 194, 98),
    6: () => py() + wireL(40, 10) + sh(182, 44, 150, 0.95) + zap2(172, 46, 20) + climber(212, 96, "panic") + bubble(124, 40, phoneIn(116, 40, 0, 0.8) + word(124, 46, "…", 20, RED), 1, 46, 34) + label(120, 90, "3", 36, 21) + ringing(128, 126) + phoneIn(118, 128, 0, 0.9),
    7: () => py() + wireL(30, 8) + wireL(58, 8) + halo(line([[178, 58], [198, 74]], 6.5) + circ(200, 62, 8) + line([[204, 74], [206, 98]], 8) + line([[206, 98], [200, 120]], 7) + line([[206, 98], [216, 118]], 7)) + zap2(176, 56, 18) + arrow(116, 92, 88, 92) + arrow(96, 106, 124, 106, INK) + word(100, 82, "?", 22),
    8: () => py() + wireL(36, 10) + climber(210, 102, "push") + arrow(184, 76, 184, 108) + cop(150, "stand") + bubble(112, 44, phoneIn(104, 44, 0, 0.8) + cross(120, 44, 6), 1, 48, 34) + P(116, "phone") + capAtP(116),
  });
})(window);
