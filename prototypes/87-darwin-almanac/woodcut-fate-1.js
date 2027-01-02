/**
 * 落選結局第一批：主線第 2～10 題（第 1 題國王在 woodcut-fate.js）
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, bench, car, burst, zz } = K;
  const { rot, poly, rect, circ, path, pines } = K;
  const { add, halo, X, down, legs, dash, drop, stink, flame: fire, night, rays, sitDead } = K.fate;
  const M = K.major, SW = K.swords, { sport } = K.cups, { smoke } = K.wands;

  // ---- 這一批共用的 ----
  Object.assign(K.POSES, {
    run: { head: [10, -55], limbs: [[[7, -47], [-1, -26]], [[-1, -26], [13, -17], [9, -2]], [[-1, -26], [-9, -12], [-22, -13]], [[6, -43], [17, -36], [24, -46]], [[6, -43], [-6, -38], [-12, -27]]] },
    ears: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-14, -48], [-9, -58]], [[0, -44], [14, -48], [9, -58]]] },
    kneel: { head: [2, -42], limbs: [[[1, -34], [-2, -14]], [[-2, -14], [8, -4], [-8, 0]], [[-2, -14], [2, -2], [-14, 0]], [[1, -30], [12, -24]], [[1, -30], [13, -20]]] },
  });
  const P = (x, pose, flip, gy = G) => halo(person(x, pose, { flip, ground: gy }));
  const flying = (x, y, a, pose = "fly") => halo(rot(a, x, y, person(x, pose, { ground: y + 28 })));
  // 炸過的地方：坑、煙柱
  const crater = (x, w = 30) => path(`M${x - w} ${G - 1} Q${x} ${G + 26} ${x + w} ${G - 1} Z`, PAPER, 2) + [-0.6, 0, 0.6].map((t) => line([[x + w * t * 1.6, G - 3], [x + w * t * 2.1, G - 10]], 2.4)).join("");
  const boom = (x, y = 40, k = 1) => at(x, y, k, path(`M-15 ${(G - y) / k} Q-7 40 -13 14 L13 14 Q7 40 15 ${(G - y) / k} Z`, PAPER, 2.8) + [[-26, 6, 17], [26, 6, 17], [-13, -13, 20], [15, -13, 19], [0, 4, 19]].map(([a, b, r]) => circ(a, b, r, PAPER, 2.8)).join("") + circ(0, 0, 21, PAPER) + path("M-12 4 q6 -10 12 0 t12 0 M-18 -14 q6 -8 13 -2", "none", 2));
  const boots = (x) => [-9, 7].map((d) => path(`M${x + d - 4} ${G - 15} L${x + d + 4} ${G - 15} L${x + d + 4} ${G - 7} L${x + d + 11} ${G - 5} L${x + d + 11} ${G} L${x + d - 4} ${G} Z`, INK, 1.4, PAPER)).join("") + smoke(x - 7, G - 20, 2);
  const cap = (x, y, f = 1) => path(`M${x - 9} ${y} Q${x - 9} ${y - 10} ${x} ${y - 10} Q${x + 9} ${y - 10} ${x + 9} ${y} L${x + 15 * f} ${y + 1} L${x - 9 * f} ${y + 1} Z`, RED, 2);
  const cop = (x, pose = "stand", flip = false) => P(x, pose, flip) + cap(x + (pose === "reach" ? (flip ? -12 : 12) : 0), G - 59, flip ? -1 : 1);
  const slip = (x, y, a = 0, k = 1) => rot(a, x, y, at(x, y, k, rect(-8, -11, 16, 22, PAPER, 2.2) + [-6, -1, 4].map((d) => line([[-4, d], [4, d]], 1.4)).join("")));
  const plank = (x, y, a, w = 26) => rot(a, x, y, rect(x - w / 2, y - 3.5, w, 7, INK, 1.2));
  const cane = (x, y = G) => line([[x, y], [x, y - 30], [x - 7, y - 33]], 2.8);
  const hammer = (x, y, a = 0) => rot(a, x, y, line([[x, y], [x, y - 28]], 3.4) + rect(x - 11, y - 37, 22, 10, INK, 1.4));
  const wheel = (x, y, r = 11) => circ(x, y, r, INK, 1.5) + circ(x, y, r * 0.42, PAPER);

  // ---- 田裡的鐵罐 ----
  const yard = () => skyHatch() + sun(90, -80, 16) + M.house() + ground();
  const field = () => skyHatch(8, 86) + sun(286, -30, 16) + pines([20, 38, 330, 348], 92, 26) + rect(0, 92, W, 50, PAPER) + M.furrows() + ground();
  add("p19_drill_shell", [180, 1.15], {
    0: () => skyHatch() + sun(90, -80, 16) + ground() + boom(196, 54, 1.05) + crater(196, 46) + M.drill(116, 50, -50, 0.9) + plank(284, 40, 30) + plank(300, 86, -40) + boots(118),
    1: () => yard() + boom(166, 54, 1) + crater(166, 36) + hammer(92, 58, -50) + plank(116, 92, 28, 34) + plank(226, 40, -36, 34) + plank(238, 96, 60) + flying(76, 104, -70),
    2: () => yard() + boom(214, 54, 1) + crater(214, 34) + rot(-26, 136, 118, car(112, G - 4)) + K.fate.cord("M150 122 Q176 104 196 122", 2.6) + plank(272, 40, 30, 36) + plank(284, 92, -50, 34) + plank(244, 20, 12) + flying(92, 62, -60),
    3: () => field() + rect(8, 70, 52, G - 70, PAPER, 3) + poly([[0, 72], [34, 46], [68, 72]], INK) + rect(40, 104, 12, 14, PAPER, 2) + circ(46, 109, 1.6) + path("M52 112 Q92 150 112 126 T160 128 T206 134", "none", 3) + path("M52 112 Q92 150 112 126 T160 128 T206 134", "none", 1, RED) + crater(240, 42) + smoke(222, 118, 5) + slip(-40, 0),
    4: () => field() + crater(190, 44) + smoke(176, 118, 4) + hammer(108, G, 0) + P(68, "lower") + path("M246 140 l4 -12 l10 -3 l5 15 Z", INK, 1.4, PAPER) + path("M276 140 l2 -9 l9 -2 l6 11 Z", INK, 1.4, PAPER),
    5: () => field() + rot(7, 90, G, car(62, G + 6)) + [40, 54, 70].map((x, i) => circ(x - 12, 118 - i * 9, 4 - i * 0.6, INK)).join("") + [60, 110, 170, 220].map((x) => `<ellipse cx="${x}" cy="${G}" rx="26" ry="5" fill="${INK}"/>`).join("") + K.fate.cord("M136 128 Q156 142 176 124", 3) + M.shell(196, 118, -8, 0.8) + P(262, "run"),
    6: () => yard() + boots(204) + crater(238, 26) + M.drill(258, 74, 40, 0.8) + P(104, "ears", true) + cane(82) + path("M92 78 q-10 -14 2 -20", "none", 2.2) + smoke(196, 84, 3),
    7: () => yard() + boom(214, 54, 1) + crater(214, 34) + P(66, "ears") + cane(88) + wheel(142, 62, 12) + hammer(158, 108, -70) + plank(284, 92, 40) + dash("M196 100 Q168 60 148 66"),
    8: () => field() + K.water(130, 226, W, 60) + P(92, "push") + cane(76) + dash("M114 88 Q150 24 204 52") + rot(40, 214, 54, circ(214, 48, 7, PAPER, 3.4) + line([[214, 55], [214, 74]], 4, RED) + line([[214, 67], [221, 67]], 3.4, RED) + line([[214, 73], [221, 73]], 3.4, RED)) + P(160, "panic"),
  }, { 5: [204, 1.12], 8: [180, 1.05] });

  // ---- 郵票不夠的包裹 ----
  const front = () => skyHatch() + sun(292, 22, 15) + pines([338], G, 52) + rect(0, 22, 132, G - 22, PAPER, 3) + poly([[-8, 26], [30, -26], [108, -26], [146, 26]], INK) + line([[20, 4], [128, 4]], 1.5, PAPER) + M.door(66) + rect(14, 62, 34, 36, INK) + rect(18, 66, 12, 28, PAPER) + rect(32, 66, 12, 28, PAPER) + ground();
  const hallway = () => plankWall() + floorBoards();
  const shoes = (x, open) => rect(x, 52, 84, G - 52) + (open ? rect(x + 6, 58, 72, G - 64, PAPER) + [84, 108].map((y) => rect(x + 6, y, 72, 5)).join("") + [[14, 82], [30, 82], [14, 106], [52, 106], [30, 130], [56, 130]].map(([a, y]) => path(`M${x + a} ${y} l0 -8 l5 0 l2 4 l8 1 l0 3 Z`)).join("") : [6, 44].map((d) => rect(x + d, 58, 34, G - 64, PAPER)).join("") + circ(x + 36, 98, 2) + circ(x + 48, 98, 2));
  const ringing = (x, y, f = 1) => [10, 18, 26].map((r) => path(`M${x + f * r * 0.5} ${y - r * 0.8} Q${x + f * r * 1.4} ${y} ${x + f * r * 0.5} ${y + r * 0.8}`, "none", 2.4)).join("");
  const boxOpen = (x, y, k = 1) => at(x, y, k, rect(-16, -18, 32, 18, PAPER, 2.6) + poly([[-16, -18], [-27, -27], [-12, -26], [-4, -18]], PAPER, 2.2) + poly([[16, -18], [27, -27], [12, -26], [4, -18]], PAPER, 2.2));
  add("postage_due", [186, 1.18], {
    0: () => front() + burst(206, 118, 30, 16, 12, RED) + boxOpen(206, G, 1.5) + M.letterBox(292) + boots(158) + slip(176, 52, -20) + slip(244, 44, 26) + slip(214, 16, 8),
    1: () => front() + M.letterBox(292) + P(196, "pat") + burst(218, 74, 34, 19, 12, RED) + rot(-14, 218, 82, M.parcel(218, 84, 1.25, true)) + ringing(240, 74) + ringing(192, 60, -1),
    2: () => hallway() + shoes(214, true) + P(142, "reach") + dash("M212 62 Q194 74 190 92") + rot(24, 186, 110, M.parcel(186, 118, 1.5, true)) + burst(186, 134, 20, 10, 9, RED) + path(`M112 ${G - 1} l0 -5 q8 -5 16 0 l0 5 Z`, RED, 1.8),
    3: () => front() + burst(232, 96, 52, 34, 15, RED) + at(232, G, 1, rect(-40, -58, 80, 58, PAPER, 3.4) + path("M-28 -40 q6 -12 10 0 t10 0 q6 -12 12 0 t12 -2 M-28 -24 q8 -9 14 0 t14 0 t14 -2", "none", 2.6) + rect(20, -53, 15, 12, RED, 1.8) + poly([[-40, -58], [-54, -74], [-20, -68], [-8, -58]], PAPER, 2.6)) + P(160, "reach"),
    4: () => front() + M.letterBox(300) + P(204, "drink") + M.parcel(228, 92, 1.15) + path("M228 71 q-13 -14 -16 -3 q0 7 16 3 q13 -14 16 -3 q0 7 -16 3 Z", RED, 2) + [[250, 62], [264, 78], [256, 98]].map(([x, y]) => burst(x, y, 9, 4, 6, RED)).join("") + ringing(196, 80, -1),
    5: () => front() + cop(168, "stand") + P(200, "stand") + cop(232, "stand", true) + line([[176, 104], [224, 104]], 5) + circ(200, 104, 5, PAPER, 2.4) + cop(270, "reach") + M.parcel(318, G - 32, 1.2, true),
    6: () => front() + burst(206, 118, 30, 16, 12, RED) + boxOpen(206, G, 1.5) + M.letterBox(292) + boots(158) + rot(-16, 200, 40, rect(182, 22, 36, 40, PAPER, 3) + rect(188, 28, 24, 28, RED, 2) + circ(214, 54, 10, "none", 2.6) + line([[202, 50], [232, 44]], 2.4) + line([[204, 58], [234, 52]], 2.4)) + slip(252, 60, 26),
    7: () => front() + M.parcel(214, G - 14, 1.25, true) + P(168, "reach", true) + rot(18, 212, 68, rect(199, 52, 26, 30, PAPER, 2.6) + rect(203, 56, 18, 22, RED, 1.6) + circ(212, 67, 4.5, PAPER, 1.2)) + dash("M214 104 Q226 94 218 86") + rays(212, 66) + cop(284, "stand", true) + K.fate.bubble(262, 48, `<text x="256" y="56" font-size="22" font-weight="700" fill="${INK}" font-family="Georgia,serif">?</text>`, 1, 34, 28),
    8: () => hallway() + shoes(60, true) + burst(150, 92, 40, 22, 14, RED) + burst(150, 92, 20, 11, 10, PAPER) + rot(16, 176, 84, rect(168, 52, 30, 76, PAPER, 3)) + rect(226, G - 26, 116, 9) + line([[232, G - 20], [232, G]], 5) + line([[336, G - 20], [336, G]], 5) + rect(226, G - 52, 7, 36) + halo(line([[250, G - 34], [300, G - 34]], 7.5) + circ(244, G - 36, 8)) + path(`M262 ${G - 26} Q264 ${G - 48} 296 ${G - 46} L336 ${G - 42} L338 ${G - 26} Z`, RED, 2.6) + zz(246, G - 56),
  }, { 6: [200, 1.12], 8: [196, 1.1], 5: [206, 1.12], 7: [214, 1.15] });

  // ---- 大瀑布的木桶 ----
  const big = () => skyHatch(8, 60) + sun(96, -120, 16) + M.falls(136, W + 6, -70, 128) + rect(120, -78, 260, 10, PAPER, 3) + K.water(122, 0, W, 180) + M.mist([[136, 128, 13], [262, 130, 15], [292, 138, 17], [326, 130, 14]]);
  // 切開來看水底：上面一條水面，下面整片墨色
  const deep = () => skyHatch(8, 34) + sun(96, -90, 16) + M.falls(286, W + 6, -70, 44) + rect(0, 34, W, 160) + path("M0 35 q12 -9 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0", INK, 2.4, PAPER) + path(`M0 ${G + 2} q30 -8 60 0 t60 -2 t60 2 t60 -2 t60 2 t60 0`, "none", 2.4, PAPER) + [[40, 74], [312, 96], [70, 112]].map(([x, y]) => path(`M${x} ${y} q10 -6 20 0 t20 0`, "none", 1.4, PAPER)).join("");
  const white = (s) => K.invert(s);
  const bubbles = (x, y, n = 4) => Array.from({ length: n }, (_, i) => circ(x + (i % 2) * 9, y - i * 13, 2.4 + (i % 3) * 1.3, "none", 0) + `<circle cx="${x + (i % 2) * 9}" cy="${y - i * 13}" r="${2.6 + (i % 3) * 1.4}" fill="none" stroke="${PAPER}" stroke-width="1.8"/>`).join("");
  const fish = (x, y, f = 1) => at(x, y, 1, path(`M${-14 * f} 0 Q0 -10 ${12 * f} 0 Q0 10 ${-14 * f} 0 Z M${-13 * f} 0 L${-22 * f} -7 L${-22 * f} 7 Z`, PAPER) + circ(6 * f, -1, 1.7, INK));
  const bank = () => skyHatch(8, 96) + sun(96, -90, 16) + K.water(100, 200, W, 180) + M.falls(306, W + 6, 40, 128) + M.mist([[306, 126, 11], [332, 130, 14]]) + poly([[-6, 180], [-6, G], [206, G], [226, 156], [222, 180]], INK);
  const quilt = (x, y, k = 1) => at(x, y, k, path("M-20 0 Q-26 -14 -10 -16 Q0 -26 12 -16 Q28 -14 20 0 Q10 6 0 1 Q-10 7 -20 0 Z", RED, 2.4) + path("M-10 -12 L-6 0 M4 -18 L4 0 M14 -13 L12 -1", "none", 1.6));
  add("x05_niagara_barrel", [180, 1.12], {
    0: () => deep() + M.barrel(176, 62, 0.95) + burst(176, 60, 18, 9, 9, PAPER) + line([[182, 116], [186, 72]], 2.6, PAPER) + white(line([[180, 74], [172, 96]], 7.5) + line([[182, 74], [186, 96]], 7.5) + line([[180, 74], [180, 52]], 7.5)) + M.anvil(188, G, 1, RED) + bubbles(210, 118),
    1: () => deep() + at(118, 48, 0.8, rot(14, 0, 0, M.barrel(0, 0, 1))) + dash("M150 42 L176 42") + M.barrel(222, G - 8, 0.95) + M.anvil(228, G + 3, 0.8, RED) + bubbles(254, 90) + fish(98, 104),
    2: () => deep() + at(166, 54, 0.95, M.barrel(0, 0, 1) + path("M-4 0 L2 -16 L-4 -26 L4 -44", "none", 4)) + white(line([[168, 54], [172, 86]], 7.5)) + line([[172, 86], [182, 118]], 2.6, PAPER) + M.anvil(186, G, 0.95, RED) + bubbles(214, 116, 5) + [[126, 44, 40], [214, 42, -30]].map(([x, y, a]) => rot(a, x, y, rect(x - 3, y - 12, 7, 24, PAPER, 2))).join(""),
    3: () => deep() + M.barrel(180, G - 2, 1.15) + [-20, -7, 7, 20].map((d) => circ(180 + d, G - 1, 5, RED, 2)).join("") + fish(112, 84) + fish(256, 104, -1) + fish(262, 70, -1) + bubbles(180, 48, 2),
    4: () => bank() + rect(70, G - 22, 40, 7, INK) + line([[90, G - 16], [90, G]], 6) + P(90, "sit", false, G - 14) + path(`M76 ${G - 14} Q74 ${G - 44} 88 ${G - 44} Q104 ${G - 42} 104 ${G - 14} Z`, PAPER, 2.6) + circ(90, G - 53, 9) + P(142, "work", true) + path(`M114 ${G - 38} l-12 -7 M114 ${G - 34} l-13 2`, "none", 2.4) + [[70, 104], [66, 116], [112, 92]].map(([x, y]) => line([[x, y], [x + 4, y + 3]], 2)).join("") + [[236, 118, 8], [262, 128, -12], [290, 116, 20], [250, 142, -4], [286, 142, 12]].map(([x, y, a]) => rot(a, x, y, rect(x - 15, y - 3.5, 30, 7, PAPER, 2))).join(""),
    5: () => big() + rot(152, 206, 92, M.barrel(206, 128, 1.05) + [6, 16].map((d) => circ(206 + d, 130, 5, RED, 2)).join("")) + [[232, 40], [246, 30], [226, 24]].map(([x, y]) => circ(x, y, 4, PAPER, 2)).join("") + burst(150, 112, 13, 6, 8, RED) + P(66, "panic", false, 126),
    6: () => big() + `<ellipse cx="206" cy="128" rx="66" ry="12" fill="none" stroke="${PAPER}" stroke-width="3"/><ellipse cx="206" cy="128" rx="48" ry="8" fill="none" stroke="${PAPER}" stroke-width="2.4"/>` + rot(12, 206, 90, M.barrel(206, 128, 1.05)) + quilt(220, 58, 0.95) + path("M150 78 q-14 26 8 40 M262 118 q16 -24 -4 -42", "none", 5, PAPER) + path("M150 78 q-14 26 8 40 M262 118 q16 -24 -4 -42", "none", 2.4) + P(60, "stand", false, 126),
    7: () => big() + [[196, 126, 30], [196, 126, 18]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r / 4}" fill="none" stroke="${PAPER}" stroke-width="2.6"/>`).join("") + [[192, 112, 5], [204, 100, 4], [196, 88, 6]].map(([x, y, r]) => circ(x, y, r, PAPER, 2.4)).join("") + quilt(246, 122, 0.8) + P(48, "stand", false, 126) + P(80, "urge", false, 126),
    8: () => bank() + rot(90, 190, G - 22, M.barrel(190, G + 14, 0.85)) + P(116, "lower") + [[106, 72], [124, 62], [142, 72]].map(([x, y]) => burst(x, y, 7, 3, 5, RED)).join("") + path("M132 98 q8 10 6 26 M137 98 q9 12 8 28", "none", 2.6) + path(`M126 ${G} q14 -9 28 0 Z`, RED, 1.8) + P(40, "sit") + P(66, "sit"),
  }, { 4: [170, 1.2], 8: [140, 1.2], 0: [186, 1.2], 1: [178, 1.12], 2: [180, 1.2] });

  // ---- 沙漠的仙人掌 ----
  const desert = (x = 286) => skyHatch(8, 104) + sun(x, -60, 16) + M.mesas() + ground();
  const cactus = (x, h, w, hole, a = 0, y = G) => rot(a, x, y, M.saguaro(x, y, h, w, hole));
  const dust = (pts) => pts.map(([x, y, r]) => circ(x, y, r, PAPER, 2.4)).join("");
  const little = (x) => at(x, G, 1, path("M-7 0 Q-11 -20 0 -21 Q11 -20 7 0 Z", INK, 1.4, PAPER) + [-10, -4, 4, 10].map((d) => line([[d, -17], [d * 1.6, -23]], 1.8)).join(""));
  add("desert_cactus", [180, 1.15], {
    0: () => desert(80) + cactus(262, 200, 34, true, -52) + P(150, "stand") + M.shotgun(152, G - 30, 40) + [[206, 34], [230, 58]].map(([x, y]) => path(`M${x} ${y} q-16 -12 -28 4`, "none", 2.6)).join("") + person(332, "panic"),
    1: () => desert(80) + cactus(236, 180, 34, true, -14) + P(186, "push") + path("M150 -26 q14 -20 38 -18 M232 -50 q22 2 30 20", "none", 2.8) + rot(80, 128, G - 5, M.shotgun(128, G - 5)) + person(320, "stand"),
    2: () => desert(80) + cactus(110, 176, 34, true, 84, G - 16) + line([[272, G - 6], [306, G - 10]], 7.5) + line([[272, G - 1], [308, G - 1]], 7.5) + dust([[262, 128, 10], [250, 136, 8]]) + poly([[93, G], [93, G - 34], [101, G - 26], [108, G - 42], [116, G - 28], [127, G - 38], [127, G]], INK, 1.4, PAPER) + P(50, "panic"),
    3: () => desert(80) + cactus(214, 118, 26, true, 84, G - 12) + dust([[206, 124, 13], [226, 112, 15], [252, 104, 14], [282, 108, 16], [310, 120, 13], [240, 128, 12]]) + cop(118, "reach") + slip(164, G - 38, 0, 1.5) + P(58, "stand"),
    4: () => desert(80) + `<clipPath id="cactusCut"><path d="M205 -400 H460 V200 H205 Z"/></clipPath><g clip-path="url(#cactusCut)"><g transform="translate(456 24) scale(-1 1)">${cactus(228, 214, 40, true)}</g></g>` + rect(0, G, W, 60, INK) + P(184, "push") + halo(rot(-24, 176, 40, path("M164 26 Q164 14 176 14 Q188 14 188 26 L188 54 L164 54 Z", INK, 1.8, PAPER) + line([[172, 26], [172, 52]], 1.6, PAPER) + line([[180, 26], [180, 52]], 1.6, PAPER))) + [156, 190].map((x) => line([[x, -14], [x, 2]], 2.8)).join("") + person(314, "stand"),
    5: () => desert(300) + cactus(196, 190, 36, true) + P(76, "stand") + M.shotgun(78, G - 32, 0) + burst(122, G - 32, 13, 6, 8, RED) + dash(`M138 ${G - 32} L176 ${G - 32}`) + dash(`M216 ${G - 32} L250 ${G - 28}`) + sitDead(270, G) + rot(70, 306, G - 5, M.shotgun(306, G - 5)),
    6: () => desert(80) + M.crag(110, 84, 36) + P(110, "stand", false, 86) + M.shotgun(104, 58, -30) + cactus(244, 178, 34, true, -46) + burst(124, 26, 15, 7, 8, RED) + person(316, "panic"),
    7: () => desert(80) + M.crag(76, 70, 34) + cactus(262, 190, 34, true) + dash("M88 56 Q130 6 168 40") + flying(180, 62, 78) + path("M150 88 l-6 14 M172 96 l-2 16 M196 96 l4 14", "none", 2.6) + person(326, "stand"),
    8: () => desert(80) + cactus(286, 190, 34, true) + little(142) + little(162) + P(104, "sit") + [[117, 130, -6], [122, 134, 4], [119, 138, 12]].map(([x, y, d]) => line([[x, y], [x + 12, y + d - 6]], 2)).join("") + P(194, "reach", true) + path("M152 98 l-10 6", "none", 2.6) + drop(92, 88, 0.9) + drop(116, 82, 0.9),
  }, { 0: [200, 1.05], 4: [206, 1.2], 6: [180, 1.08], 7: [180, 1.05], 8: [180, 1.15] });

  // ---- 車庫的瓶子 ----
  const garage = () => K.garage();
  const empty = (x, y, k = 1, a = 0) => rot(a, x, y, at(x, y, k, path("M-13 0 L-13 -14 Q-8 -19 -13 -25 L-13 -37 L13 -37 L13 -25 Q8 -19 13 -14 L13 0 Z", PAPER, 2.6) + rect(-15, -44, 30, 8) + rect(-5, -51, 10, 8, PAPER, 2.2) + rect(-3, -55, 6, 5) + line([[-10, -4], [10, -4]], 2, K.TEAL)));
  const cookie = (x, y, bite) => circ(x, y, 8, PAPER, 2.4) + circ(x - 3, y - 2, 1.3) + circ(x + 2, y + 3, 1.3) + circ(x + 3, y - 3, 1.3) + (bite ? circ(x + 8, y - 5, 5, PAPER) : "");
  const bin = (x) => path(`M${x - 18} ${G - 34} L${x + 18} ${G - 34} L${x + 14} ${G} L${x - 14} ${G} Z`, INK) + [-7, 0, 7].map((d) => line([[x + d, G - 28], [x + d * 0.8, G - 6]], 1.4, PAPER)).join("") + rect(x - 21, G - 38, 42, 5);
  // 空罐子：上面畫著一台車
  const coolant = (x, y, k = 1, a = 0) => rot(a, x, y, at(x, y, k, rect(-16, -40, 32, 40, RED, 2.8) + rect(-7, -48, 14, 8) + rect(-12, -31, 24, 20, PAPER, 1.6) + path("M-9 -15 L-9 -20 L-4 -21 L-1 -26 L5 -26 L7 -21 L9 -20 L9 -15 Z", INK) + circ(-5, -15, 2.4) + circ(5, -15, 2.4)));
  add("c08_antifreeze_drink", [180, 1.2], {
    0: () => garage() + bench(216, 110) + sitDead(170, G) + empty(134, G - 2, 0.9, -96) + path("M88 104 q-12 -16 4 -24 M100 96 q-8 -10 2 -16", "none", 2.6) + path("M196 72 q8 -16 22 -8 M200 84 q14 -8 22 2", "none", 2.6) + cookie(262, G - 42),
    1: () => garage() + bench(206, 130) + empty(240, G - 34, 1.05) + empty(290, G - 34, 1.05) + down(74) + drop(170, G - 6, 1.1, K.TEAL) + rect(320, 40, 8, 44) + line([[324, 44], [300, 44], [300, 54]], 7) + drop(300, 70),
    2: () => garage() + bench(216, 110) + sitDead(178, G) + empty(238, G - 34, 0.95) + rect(262, G - 40, 48, 6, PAPER, 2.2) + cookie(276, G - 48) + cookie(196, G - 22, true) + path("M170 66 q7 5 15 0", "none", 0) + drop(160, G - 3, 0.6),
    3: () => garage() + bench(230, 100) + empty(270, G - 34, 0.95) + bin(120) + coolant(120, G - 34, 1.05, 12) + line([[136, 70], [152, 58]], 2.4) + line([[140, 82], [158, 78]], 2.4) + down(158),
    4: () => garage() + bench(236, 100) + sport(282, G - 34, 0.95) + bin(164) + coolant(164, G - 32, 1.15, -8) + rays(164, 66) + P(94, "phone"),
    5: () => garage() + bench(216, 110) + empty(300, G - 34, 0.9) + path(`M232 ${G - 34} L228 ${G - 54} L262 ${G - 54} L258 ${G - 34} Z`, RED, 2.6) + path("M245 86 Q246 52 226 50 Q214 50 212 62", "none", 4) + [[-8, -2], [6, -4], [9, 7], [-2, 11], [-10, 7]].map(([a, b]) => circ(210 + a, 68 + b, 5, PAPER, 2)).join("") + circ(210, 71, 4) + halo(line([[134, 104], [134, G - 8]], 7.5) + line([[134, G - 8], [152, G - 6], [156, G]], 7.5) + line([[134, 104], [120, 122]], 7.5) + line([[134, 104], [144, 124]], 7.5) + line([[134, 104], [122, 96]], 7.5) + circ(116, 104, 8)) + X(116, 104),
    6: () => garage() + rect(24, 48, 50, G - 48) + rect(30, 54, 38, G - 54, PAPER) + P(50, "urge") + path("M82 72 l12 -8 M84 82 l14 0 M82 92 l12 6", "none", 2.8) + car(224) + rot(-34, 330, G - 36, rect(296, G - 40, 36, 5)) + coolant(204, G, 0.9) + down(112) + empty(196, G - 2, 0.01),
    7: () => garage() + car(226) + stink(318, 90) + P(66, "urge") + P(156, "phone") + sport(192, G, 0.85) + path("M98 74 l10 -6 M100 84 l12 0", "none", 2.6),
    8: () => garage() + bench(206, 130) + empty(228, G - 34, 0.95) + rect(250, G - 40, 74, 6, PAPER, 2.2) + [[264, 0], [264, 1], [264, 2], [286, 0], [286, 1], [308, 0]].map(([x, i]) => `<ellipse cx="${x}" cy="${G - 45 - i * 7}" rx="10" ry="4" fill="${PAPER}" stroke="${INK}" stroke-width="2.2"/>`).join("") + halo(line([[150, 104], [150, G - 8]], 7.5) + `<ellipse cx="153" cy="${G - 20}" rx="15" ry="13" fill="${INK}"/>` + line([[150, G - 8], [170, G - 6], [174, G]], 7.5) + line([[150, 108], [168, G - 22]], 7.5) + circ(150, 96, 8)) + X(150, 96) + path("M158 112 q8 4 7 12", "none", 1.8, PAPER) + cookie(192, G - 8, true),
  }, { 1: [190, 1.12], 6: [180, 1.05], 7: [186, 1.05], 4: [190, 1.2] });

  // ---- 碎木機 ----
  const yardW = () => skyHatch() + pines([342], G, 40) + ground() + SW.chipper();
  const helmet = (x, y, a = 0) => rot(a, x, y, path(`M${x - 11} ${y} Q${x - 10} ${y - 13} ${x} ${y - 13} Q${x + 10} ${y - 13} ${x + 11} ${y} L${x + 16} ${y + 1} L${x - 13} ${y + 1} Z`, RED, 2.2));
  const pile = (x, k = 1) => at(x, G, k, path("M-46 0 Q-30 -24 -8 -26 Q14 -30 28 -14 Q42 -10 48 0 Z", PAPER, 2.6) + [[-26, -8], [-10, -16], [6, -10], [20, -8], [0, -20], [32, -4]].map(([a, b], i) => rot(i * 35, a, b, rect(a - 4, b - 1.5, 8, 3))).join(""));
  add("s10_woodchipper_bar", [172, 1.2], {
    0: () => yardW() + SW.rebar(96, 92, 214, 93) + halo(line([[122, 86], [94, 88]], 7.5) + line([[94, 88], [70, 78]], 7.5) + line([[94, 88], [68, 94]], 7.5) + line([[118, 86], [142, 92]], 7.5) + circ(131, 82, 8)) + helmet(116, 58, -30) + [[60, 70], [54, 84], [62, 100]].map(([x, y]) => line([[x, y], [x - 20, y]], 2.4)).join("") + SW.chips(322, 34) + person(36, "panic"),
    1: () => yardW() + SW.rebar(44, 62, 150, 78) + helmet(56, 60, -16) + dash("M196 86 L154 80") + down(70) + SW.chips(322, 34) + burst(206, 92, 20, 10, 9, RED),
    2: () => yardW() + halo(line([[132, 66], [142, 92]], 7.5) + line([[142, 92], [172, 86], [200, 92]], 7.5) + line([[142, 92], [134, G]], 7.5) + line([[132, 70], [112, 62], [104, 48]], 7.5) + line([[132, 70], [142, 54], [140, 42]], 7.5) + circ(128, 56, 8)) + helmet(127, 50) + burst(208, 92, 18, 9, 9, RED) + [[318, 22, 20], [336, 40, -30], [324, 56, 60]].map(([x, y, a]) => rot(a, x, y, path(`M${x} ${y} l0 -9 l7 0 l1 5 l9 1 l0 5 Z`, INK, 1.4, PAPER))).join("") + person(44, "panic"),
    3: () => yardW() + path("M206 92 Q176 84 148 90", "none", 5) + path("M206 92 Q176 84 148 90", "none", 1.6, PAPER) + halo(line([[116, 88], [86, 92]], 7.5) + line([[86, 92], [58, 82]], 7.5) + line([[86, 92], [58, 100]], 7.5) + line([[112, 88], [144, 90]], 7.5) + circ(124, 80, 8)) + [138, 145].map((x) => `<ellipse cx="${x}" cy="90" rx="4" ry="9" fill="none" stroke="${RED}" stroke-width="3.4"/>`).join("") + helmet(96, 58, -24) + [[46, 74], [42, 92], [48, 108]].map(([x, y]) => line([[x, y], [x - 18, y]], 2.4)).join("") + rays(208, 86),
    4: () => yardW() + flying(66, 82, -64) + SW.log(136, 84, 8) + burst(92, 82, 18, 9, 9, RED) + [[186, 78], [192, 92], [186, 106]].map(([x, y]) => line([[x, y], [x - 20, y]], 2.6)).join("") + helmet(60, 34, -30) + path("M172 128 Q150 138 128 130", "none", 4),
    5: () => yardW() + SW.log(216, 92, 4) + path("M206 92 Q186 128 164 116 T132 128", "none", 5) + path("M206 92 Q186 128 164 116 T132 128", "none", 1.6, PAPER) + P(100, "stand") + helmet(100, G - 60) + line([[150, 74], [184, 74]], 3, RED) + line([[176, 67], [185, 74], [176, 81]], 3, RED) + P(44, "urge") + SW.chips(322, 34),
    6: () => yardW() + P(140, "stand") + helmet(140, G - 60) + line([[140, 96], [172, 90], [206, 92]], 12, PAPER) + line([[140, 96], [172, 90], [206, 92]], 8, RED) + burst(210, 92, 18, 9, 9, PAPER) + [[318, 24], [332, 40], [322, 56], [344, 58]].map(([x, y], i) => rot(i * 40, x, y, rect(x - 5, y - 3, 11, 6, RED, 1.6))).join("") + person(44, "panic"),
    7: () => yardW() + rot(24, 150, 44, SW.log(150, 44, 0)) + rot(-26, 140, 126, SW.log(140, 126, 0)) + SW.log(142, 88, 0) + flying(72, 88, -70) + burst(96, 86, 16, 8, 9, RED) + [[196, 70], [200, 92], [196, 112]].map(([x, y]) => line([[x, y], [x - 14, y]], 2.4)).join(""),
    8: () => yardW() + rot(-8, 200, 84, SW.log(196, 82, 0)) + rot(10, 200, 102, SW.log(196, 102, 0)) + P(118, "sit") + helmet(118, G - 44) + P(56, "stand") + circ(86, 52, 17, PAPER, 3.2) + line([[86, 52], [86, 39]], 2.6) + line([[86, 52], [96, 58]], 3.2, RED) + `<text x="110" y="60" font-size="22" font-weight="700" fill="${INK}" font-family="Georgia,serif">20</text>`,
  }, { 1: [168, 1.15], 4: [160, 1.12], 7: [168, 1.1] });
  function sitB(x) { return P(x, "sit") + line([[x, G - 26], [x + 34, G - 27]], 7.5) + path(`M${x - 16} ${G - 24} L${x + 6} ${G - 24} L${x - 4} ${G - 10} Z`, PAPER, 2.4) + helmet(x, G - 42); }

  // ---- 拿槍當鐵鎚 ----
  const road = () => night(60) + ground() + at(190, G - 5, 1.9, car(0, 0)) + SW.flat();
  const towel = (x, y, k = 1) => at(x, y, k, path("M-30 -8 Q-34 -20 -14 -17 Q4 -24 20 -15 Q36 -14 30 0 Q34 14 14 11 L8 22 L0 12 Q-20 16 -30 8 Q-38 2 -30 -8 Z", PAPER, 2.8) + path("M-20 -10 L-16 6 M-4 -14 L-2 6 M12 -12 L12 4", "none", 1.6));
  const bullet = (x, y, a = 0, k = 1) => rot(a, x, y, at(x, y, k, path("M-8 -5 L4 -5 Q13 -4 15 0 Q13 4 4 5 L-8 5 Z", RED, 2) + line([[-4, -5], [-4, 5]], 1.6)));
  add("s01_gun_hammer", [180, 1.12], {
    0: () => road() + SW.gun(196, 104, 0.95, 24) + burst(172, 88, 24, 12, 10, RED) + [[212, 82, 208, 68], [224, 80, 227, 65], [235, 86, 245, 75]].map(([a, b, c, d]) => line([[a, b], [c, d]], 3.2)).join("") + flying(118, 92, -60),
    1: () => road() + SW.gun(196, 104, 0.95, 4) + burst(166, 101, 24, 12, 10, RED) + down(74) + rot(-8, 172, G - 6, rect(152, G - 12, 34, 11, PAPER, 2.4) + [158, 166, 174].map((x) => rect(x, G - 9, 5, 5, RED, 1.2)).join("")),
    2: () => road() + SW.gun(152, 58, 0.9, 180) + dash("M176 62 L232 116") + burst(236, 118, 15, 7, 9, RED) + dash("M226 120 L142 92") + bullet(150, 96, 200, 0.9) + flying(100, 84, -52),
    3: () => road() + at(204, 106, 1, rot(200, 0, 0, path("M-24 -7 L4 -7 L4 4 L-24 2 Z", RED, 2.5) + path("M4 -5 Q20 -20 30 -14 M4 -2 Q24 -6 34 2 M4 2 Q20 14 30 12", "none", 4.6) + path("M-22 2 L-28 18 L-16 18 L-12 4 Z", RED, 2.5))) + burst(176, 90, 22, 11, 10, PAPER) + flying(116, 82, -64) + rays(204, 92),
    4: () => skyHatch(8, 100) + sun(60, -20, 16) + ground() + at(190, G - 5, 1.9, car(0, 0)) + circ(243, G - 20, 21, INK, 3) + circ(243, G - 20, 9, PAPER, 2) + P(190, "work") + line([[214, 107], [232, 113]], 3.4) + rect(208, 102, 9, 8, RED, 1.8) + cap(194, G - 60) + `<ellipse cx="150" cy="${G - 5}" rx="20" ry="5" fill="${PAPER}" stroke="${INK}" stroke-width="2.4"/>` + P(96, "stand") + rot(0, 118, 100, path("M108 96 Q120 92 128 100 T146 98", "none", 5.6, INK) + path("M108 96 L104 110", "none", 7, RED)) ,
    5: () => road() + SW.gun(198, 98, 0.9, -70) + dash(`M178 ${G - 14} L166 ${G - 2} L130 84`) + burst(166, G - 2, 15, 7, 9, RED) + bullet(128, 80, 245, 0.9) + flying(88, 88, -46),
    6: () => road() + towel(206, 98, 0.95) + burst(170, 94, 24, 12, 10, RED) + path("M214 118 q-6 10 6 12", "none", 3) + halo(person(136, "panic")) + X(136, G - 56),
    7: () => road() + SW.gun(170, 108, 0.85, 0) + P(118, "stand") + bullet(146, 56, -40, 1.25) + dash("M166 94 Q164 70 152 64") + rays(148, 52),
    8: () => road() + towel(200, 98, 1.05) + circ(172, 96, 4.6) + path("M164 94 q-10 -8 -18 -2 M164 100 q-10 6 -20 2", "none", 2.6) + burst(150, 90, 13, 6, 8, RED) + flying(104, 90, -58),
  }, { 4: [184, 1.1] });

  // ---- 雷雨裡的儀式 ----
  const stormy = (a = 196, b = 96) => skyHatch() + M.storm(a, -128, 1.5) + M.storm(b, -104, 1) + M.rain() + ground();
  const oracle = (x, pose, gy = G, flip) => P(x, pose, flip, gy) + (pose === "kneel" ? M.ring(x + (flip ? -2 : 2), gy + 14) : M.ring(x, gy));
  const guests = (p, xs) => xs.map((x) => P(x, p, true)).join("");
  const mouth = (x = 230) => path(`M${x - 96} ${G} L${x - 86} 74 L${x - 50} 34 L${x + 10} 18 L${x + 70} 30 L${x + 140} 60 L${x + 140} ${G} Z`, PAPER, 3.4) + path(`M${x - 62} ${G} Q${x - 62} 62 ${x + 4} 58 Q${x + 78} 62 ${x + 80} ${G} Z`, INK) + line([[x - 78, 104], [x - 70, 78]], 2) + line([[x + 96, 60], [x + 106, 88]], 2);
  const coinRed = (x, y) => circ(x, y, 5, RED, 2);
  add("storm_ritual", [180, 1.12], {
    0: () => stormy(150, 280) + M.crag(140, 106, 44) + oracle(140, "stand", 108) + [-34, -12, 12, 34].map((a) => rot(a, 140, 52, line([[140, 44], [140, 32]], 3))).join("") + smoke(130, 42, 2) + path("M160 104 L160 74 L172 68 L164 56", "none", 3.6) + guests("urge", [250, 282, 314]) + X(140, 52),
    1: () => stormy(170, 290) + M.crag(166, 98, 46) + M.bolt(184, -92, 44, 1) + M.staff(180, 98, 0, 44) + burst(180, 48, 17, 8, 9, RED) + oracle(152, "kneel", 100) + path("M176 54 L160 62 L168 66 L156 76", "none", 4.6, RED) + path("M184 100 L192 112 L184 116 L194 134", "none", 4.6, RED) + guests("panic", [270, 300, 330]),
    2: () => stormy(170, 290) + M.crag(166, 98, 46) + M.bolt(168, -100, 34, 1.1) + oracle(166, "panic", 100) + burst(166, 34, 17, 8, 9, RED) + rot(74, 214, G - 6, M.staff(214, G - 4)) + guests("panic", [270, 300, 330]),
    3: () => stormy(120, 280) + M.bigTree(110) + M.bolt(112, -100, 26, 1.1) + burst(112, 24, 16, 8, 9, RED) + path("M132 48 L170 36 L162 48 L202 52", "none", 7) + path("M132 48 L170 36 L162 48 L202 52", "none", 4, RED) + oracle(196, "pat") + M.staff(214, 92, 0, 34) + rays(214, 56) + guests("panic", [280, 312]),
    4: () => stormy(120, 280) + M.bigTree(116) + M.bolt(118, -100, 26, 1.1) + path(`M118 50 L116 ${G - 4} Q150 ${G + 1} 206 ${G + 1}`, "none", 5, RED) + [[90, 78], [70, 60]].map(([x, d]) => path(`M112 ${G - 4} Q${x} ${G} ${d} ${G + 3}`, "none", 4, PAPER)).join("") + oracle(204, "kneel") + M.staff(236, G, 0) + burst(206, G - 2, 17, 8, 9, RED) + guests("panic", [294, 324]),
    5: () => stormy(170, 300) + M.bigTree(170) + M.bolt(172, -100, 26, 1.1) + burst(172, 28, 20, 10, 10, RED) + oracle(146, "ears") + burst(146, 78, 0.1, 0.1, 5, RED) + path("M168 60 L158 70 L164 76 L152 84", "none", 4.6, RED) + P(206, "panic") + P(234, "panic") + rot(86, 70, G - 4, M.staff(70, G - 4)),
    6: () => stormy(90, 290) + mouth(222) + M.bolt(158, -96, 62, 1) + oracle(172, "pat") + M.staff(190, 88, 0, 24) + burst(172, 66, 20, 10, 10, RED) + K.invert([232, 258, 284].map((x) => person(x, "sit", { flip: true })).join("")),
    7: () => stormy(100, 290) + mouth(230) + M.bolt(92, -96, 72, 1.1) + M.staff(92, G, 0, 58) + burst(92, 76, 18, 9, 9, RED) + K.invert(person(196, "kneel", { flip: true }) + [234, 262, 290].map((x) => person(x, "urge", { flip: true })).join("")),
    8: () => stormy(100, 290) + M.bolt(226, -96, 14, 1) + burst(226, 16, 14, 7, 9, RED) + mouth(222) + K.invert(oracle(190, "pat") + [244, 272, 300].map((x) => person(x, "urge", { flip: true })).join("")) + poly([[184, 62], [192, 60], [196, 67], [189, 72], [183, 69]], RED, 2) + [[176, 72], [204, 72], [178, 84], [204, 84]].map(([x, y]) => line([[x, y], [x + (x < 190 ? -8 : 8), y - 3]], 2.8, PAPER)).join(""),
  });

  // ---- 火箭車 ----
  const dune = () => skyHatch(8, 104) + sun(286, 26, 16) + M.mesas() + ground();
  const lane = () => skyHatch(8, 104) + sun(286, -40, 16) + M.mesas() + rect(0, 116, W, 26, PAPER, 2) + M.scrub([18, 344]) + M.highway();
  const jet = (x, y, k = 1) => M.flame(x, y, 0, k);
  const trailer = (x, gy = G - 2) => rect(x - 34, gy - 20, 68, 7) + line([[x + 34, gy - 17], [x + 50, gy - 14]], 4) + wheel(x, gy - 8, 9) + M.rocket(x - 4, gy - 29, 0, 0.8);
  const sand = (x, w = 60) => path(`M${x - w} ${G + 2} Q${x - w * 0.4} ${G - 24} ${x} ${G - 18} Q${x + w * 0.5} ${G - 24} ${x + w} ${G + 2} Z`, PAPER, 2.8) + [[-0.4, -8], [0.1, -10], [0.45, -5]].map(([t, d]) => line([[x + w * t - 7, G + d], [x + w * t + 7, G + d]], 1.6)).join("");
  add("jato_rocket_car", [180, 1.1], {
    0: () => skyHatch(8, 104) + sun(80, -104, 16) + rect(0, 92, 116, 60, INK) + line([[0, 92], [116, 92]], 4, PAPER) + poly([[290, 152], [296, 60], [366, 44], [366, 152]], INK) + line([[312, 76], [306, 120]], 1.8, PAPER) + dash("M40 84 Q110 80 136 44") + at(0, 58, 1, rot(-14, 206, 14, car(148, 30) + M.rocket(204, -29, 0, 0.9)) + rot(-14, 206, 14, jet(166, -29, 1.3))) + [[186, 118], [220, 112]].map(([x, y]) => path(`M${x} ${y} q8 6 0 14`, "none", 2.4)).join(""),
    1: () => lane() + rot(-20, 232, 104, car(176, G - 4) + M.rocket(232, G - 63, 0, 0.9)) + rot(-20, 232, 104, jet(192, G - 63, 2.4)) + [[60, 96], [44, 108], [66, 122]].map(([x, y]) => line([[x, y], [x + 44, y]], 3)).join("") + burst(140, 128, 14, 7, 8, PAPER),
    2: () => dune() + rot(78, 190, 84, car(130, 104) + M.rocket(186, 45, 0, 0.9) + jet(146, 45, 1.6)) + sand(196, 70) + [[130, 96, 5], [118, 112, 4], [264, 100, 5], [274, 116, 4]].map(([x, y, r]) => circ(x, y, r, PAPER, 2)).join(""),
    3: () => lane() + burst(190, 86, 66, 36, 16, RED) + burst(190, 88, 38, 20, 12, PAPER) + M.rocket(196, -4, -70, 0.85) + wheel(98, 40, 12) + wheel(280, 56, 12) + rot(30, 118, 88, rect(96, 84, 44, 6)) + rot(-40, 268, 100, rect(250, 96, 38, 6)) + path(`M150 ${G - 2} L158 112 L222 112 L232 ${G - 2} Z`, INK, 1.6, PAPER) + smoke(176, 62, 4),
    4: () => lane() + M.rocket(196, G - 38, 0, 0.8) + car(180, G - 2) + rot(-50, 188, 100, rect(170, 96, 26, 5)) + jet(162, G - 38, 2) + P(98, "panic") + fire(98, 92, 0.9) + [[68, 84], [60, 98]].map(([x, y]) => line([[x, y], [x + 16, y]], 3)).join(""),
    5: () => dune() + car(124, G + 8) + M.rocket(108, G - 30, 0, 0.8) + [[172, 98, 1], [190, 96, 1.3], [208, 100, 1]].map(([x, y, k]) => fire(x, y, k)).join("") + sand(182, 84) + smoke(170, 40, 4),
    6: () => lane() + car(186, G - 2) + rot(-9, 170, 84, trailer(196, 98)) + rot(-9, 170, 84, jet(158, 69, 1.7)) + burst(228, 94, 20, 10, 10, RED) + [[80, 100], [66, 114]].map(([x, y]) => line([[x, y], [x + 40, y]], 3)).join(""),
    7: () => lane() + car(112, G - 2) + rot(-24, 262, 96, trailer(270, 104) + jet(234, 75, 1.2)) + path("M86 104 Q60 40 170 34 Q276 30 300 62", "none", 3, RED).replace(/stroke="[^"]*"/, `stroke="${RED}"`) + line([[82, 90], [86, 104], [96, 94]], 3, RED) + P(64, "stand") + [[50, 66], [64, 60], [78, 66]].map(([x, y]) => circ(x, y, 3, PAPER, 2)).join(""),
    8: () => dune() + car(212, G + 4) + sand(270, 66) + rot(38, 158, 108, trailer(158, 118) + jet(116, 89, 1.3)) + sand(180, 58) + smoke(112, 48, 4) + P(70, "stand", true) + drop(86, 78, 0.9) + dash(`M112 ${G - 5} L84 ${G - 5}`),
  }, { 0: [184, 1.05], 2: [192, 1.2], 5: [180, 1.2], 8: [174, 1.12] });
  Object.assign(K.fate, { P, flying, crater, boom, boots, cap, cop, slip, plank, hammer, wheel, ringing, bubbles, fish, bullet, dust });
})(window);
