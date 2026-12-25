/**
 * 史上名案的木刻版畫：律師、將軍、飛行家、瑞典國王（每案兩題場景、一張結局；牌面用第一題那張）
 * 共用零件來自 woodcut.js 與 woodcut-cups.js 的 kit
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { move, PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, lamp, bench, burst } = K;
  const { rot, poly, rect, circ, path, mini, pine, pines } = K;

  // ---- 律師：老式手槍 ----
  const pistol = (x, y, k = 1, a = 0, fill = INK, flip = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k * flip} ${k})">` +
    path("M-6 -5 L30 -5 L30 0 L10 1 L8 5 L1 5 L-5 18 L-13 15 L-9 1 Z", fill, 2) + rect(2, -7, 9, 9, fill, 1.6) + line([[14, -2.5], [27, -2.5]], 1.1, fill === INK ? PAPER : INK) + "</g>";
  const gate = (x) => [0, 26, 52].map((d) => line([[x + d, 108], [x + d, G]], 5)).join("") + line([[x - 6, 116], [x + 58, 116]], 4) + line([[x - 6, 128], [x + 58, 128]], 4);
  const windowPane = (x, y) => rect(x, y, 52, 58, INK) + [[4, 4], [28, 4], [4, 31], [28, 31]].map(([a, b]) => rect(x + a, y + b, 20, 23, PAPER)).join("");

  // ---- 將軍：野戰砲、帽子 ----
  const wheel = (x, y, r = 17) => circ(x, y, r, PAPER, 4.5) + [0, 45, 90, 135].map((a) => rot(a, x, y, line([[x - r, y], [x + r, y]], 2.4))).join("") + circ(x, y, 4);
  const cannon = (x, k = 1) => at(x, G, k, line([[-6, -20], [-40, -2]], 6) + path("M-22 -24 L30 -34 L33 -24 L-18 -12 Q-28 -14 -22 -24 Z", INK) + line([[-12, -20], [26, -28]], 1.3, PAPER) + wheel(0, -17));
  const hat = (x, y, fill = RED) => path(`M${x - 14} ${y + 2} Q${x} ${y - 3} ${x + 14} ${y + 2} L${x + 9} ${y - 2} L${x + 7} ${y - 11} Q${x} ${y - 14} ${x - 7} ${y - 11} L${x - 9} ${y - 2} Z`, fill, 2);
  const general = (x, pose = "stand", o) => person(x, pose, o) + hat(x, G - 61);
  const ridge = () => path(`M0 ${G} L0 112 Q60 92 120 108 T240 104 T360 96 L360 ${G} Z`, PAPER, 2.6) + [[30, 118, 66, 110], [90, 122, 140, 116], [190, 118, 232, 112], [270, 116, 320, 108]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.3)).join("");
  const elephant = (x, y, k) => at(x, y, k,
    path("M-30 0 L-30 -26 Q-30 -46 -4 -46 Q14 -46 20 -42 Q24 -54 38 -50 Q50 -46 48 -28 Q48 -12 54 -6 L49 -3 Q41 -12 41 -26 Q36 -20 28 -22 Q24 -18 22 -14 L22 0 L12 0 L12 -14 L-14 -14 L-16 0 Z", INK) +
    path("M22 -44 Q14 -34 22 -24 Q32 -26 30 -40 Z", PAPER, 2) + circ(38, -40, 1.6, PAPER) + line([[-30, -34], [-37, -20]], 2.4) + line([[42, -26], [50, -22]], 2, PAPER));

  // ---- 飛行家：氫氣球（網子）與熱氣球（直條） ----
  const gasBall = (x, y, r, fill = PAPER) => circ(x, y, r, fill, 3.4) +
    [-0.62, -0.22, 0.22, 0.62].map((t) => path(`M${x} ${y - r} Q${x + r * t * 1.9} ${y} ${x} ${y + r}`, "none", 1.5)).join("") +
    [-0.5, 0, 0.5].map((t) => { const w = r * Math.sqrt(1 - t * t); return path(`M${x - w} ${y + r * t} Q${x} ${y + r * t + 7} ${x + w} ${y + r * t}`, "none", 1.5); }).join("");
  const fireBag = (x, y, w, h) => path(`M${x - w} ${y} Q${x - w} ${y - h} ${x} ${y - h} Q${x + w} ${y - h} ${x + w} ${y} L${x + w * 0.5} ${y + h * 0.62} L${x - w * 0.5} ${y + h * 0.62} Z`, PAPER, 3.4) +
    [-0.45, 0, 0.45].map((t) => path(`M${x + w * t} ${y - h * 0.9} Q${x + w * t * 1.5} ${y} ${x + w * t * 0.6} ${y + h * 0.62}`, "none", 2)).join("") + rect(x - w, y - 5, w * 2, 10, INK);
  const flame = (x, y, k = 1) => move("flicker", at(x, y, k, path("M-8 0 Q-12 -9 -3 -16 Q-2 -10 2 -12 Q1 -19 5 -23 Q13 -10 8 0 Z", RED, 1.8)), x, y);
  const basket = (x, y, w = 40) => path(`M${x - w / 2} ${y} L${x + w / 2} ${y} L${x + w / 2 - 5} ${y + 17} L${x - w / 2 + 5} ${y + 17} Z`, INK) + line([[x - w / 2 + 6, y + 6], [x + w / 2 - 6, y + 6]], 1.3, PAPER) + line([[x - w / 2 + 8, y + 11], [x + w / 2 - 8, y + 11]], 1.3, PAPER);
  const sea = (x0) => rect(x0, 118, W - x0, 24) + [122, 129, 136].map((y, i) => line([[x0 + 12 + i * 7, y], [x0 + 40 + i * 9, y]], 1.4, PAPER) + line([[x0 + 60 + i * 5, y], [x0 + 88, y]], 1.4, PAPER)).join("");
  const noble = (x, pose, o) => person(x, pose, o) + path(`M${x - 13} ${G - 61} Q${x} ${G - 70} ${x + 13} ${G - 61} Q${x} ${G - 65} ${x - 13} ${G - 61} Z`, INK, 2) + line([[x + 4, G - 30], [x + 12, G - 6]], 2.4);

  // ---- 國王：王座、餐桌、奶油麵包 ----
  const crown = (x, y, k = 1) => at(x, y, k, path("M-10 0 L-12 -12 L-5 -6 L0 -15 L5 -6 L12 -12 L10 0 Z", RED, 2));
  const throne = (x) => rect(x - 24, 48, 48, G - 48) + path(`M${x - 24} 50 Q${x} 18 ${x + 24} 50 Z`, INK) + rect(x - 17, 56, 34, 40, PAPER) + circ(x, 42, 4, PAPER);
  const table = (x, w) => path(`M${x + 4} 107 L${x + w - 4} 107 L${x + w - 4} 124 ${Array.from({ length: (w - 8) / 20 }, (_, i) => `q-10 9 -20 0`).join(" ")} Z`, PAPER, 2.4) + rect(x, 100, w, 7) + line([[x + 14, 126], [x + 14, G]], 5) + line([[x + w - 14, 126], [x + w - 14, G]], 5);
  const bowl = (x, y, k = 1, full = true) => at(x, y, k, (full ? path("M-9 -8 Q-9 -19 0 -19 Q9 -19 9 -8 Z", PAPER, 2) + path("M-9 -13 Q-4 -17 0 -13 T9 -13", "none", 2.2) : "") + path("M-14 -8 L14 -8 Q12 0 5 0 L-5 0 Q-12 0 -14 -8 Z", INK) + line([[-8, -5], [6, -5]], 1.1, PAPER));
  const lobster = (x, y) => at(x, y, 1, path("M-16 0 Q-14 -9 0 -9 Q12 -9 18 -3 L25 -8 L25 2 L18 0 Z", RED, 2) + path("M-15 -4 L-25 -10 L-22 -15 M-25 -10 L-30 -8 M-4 -9 L-4 0 M5 -9 L5 0", "none", 2));
  const bottle = (x, y) => path(`M${x - 5} ${y} L${x - 5} ${y - 18} L${x - 2} ${y - 24} L${x - 2} ${y - 32} L${x + 2} ${y - 32} L${x + 2} ${y - 24} L${x + 5} ${y - 18} L${x + 5} ${y} Z`, INK) + rect(x - 3, y - 14, 6, 7, PAPER);
  const drapes = () => [8, W - 8].map((x, i) => { const s = i ? -1 : 1; return move("curtain", path(`M${x} -220 L${x + 46 * s} -220 Q${x + 40 * s} -40 ${x + 12 * s} 40 L${x} 50 Z`, INK) + line([[x + 14 * s, -210], [x + 10 * s, 10]], 1.5, PAPER) + line([[x + 28 * s, -210], [x + 20 * s, -20]], 1.5, PAPER), x, -220); }).join("");

  const S = {
    "x01_lawyer:step1": () => skyHatch() + sun(290, 26, 15) + pines([22, 46, 326], G, 60) + gate(226) + ground() +
      person(120, "stand") + pistol(130, G - 24, 0.62, 60, RED) + person(170, "urge", { flip: true }),
    "x01_lawyer:step2": () => plankWall() + windowPane(40, 34) + lamp(200) + floorBoards() + person(74, "stand") + person(112, "urge") + person(306, "stand") + bench(142, 124, 40) +
      pistol(166, 92, 0.85, -4) + pistol(218, 92, 0.85, -4),
    "x01_lawyer:end": () => plankWall() + windowPane(24, 34) + lamp(200) + floorBoards() + bench(206, 100, 40) + pistol(262, 92, 0.85, -4) + burst(150, 104, 44, 20, 13, RED) +
      person(146, "panic") + person(56, "panic") + person(330, "panic"),

    "x02_general:step1": () => skyHatch(8, 96) + sun(300, 20, 15) + ridge() + ground() + cannon(238) + cannon(306) + general(74) + person(112, "urge") + person(182, "stand") + person(30, "stand"),
    "x02_general:step2": () => skyHatch(8, 96) + sun(70, 20, 15) + ridge() + ground() + cannon(306) + general(218) + person(36, "crouch") + person(76, "crouch") + person(112, "stand") + person(152, "crouch") +
      [[60, 52], [128, 66], [236, 44]].map(([x, y]) => line([[x, y], [x + 46, y]], 5, PAPER) + line([[x, y], [x + 40, y]], 1.8) + circ(x - 2, y, 3.2)).join(""),
    "x02_general:end": () => skyHatch(8, 96) + sun(70, 14, 15) + ridge() + elephant(272, 104, 0.9) + ground() + cannon(318, 0.9) + person(40, "panic") + person(78, "panic") + person(250, "crouch", { flip: true }) +
      rot(90, 142, G - 8, person(142, "stand", { ground: G + 24 })) + rot(24, 172, 62, hat(172, 66)) + [[150, 92, 158, 80], [190, 88, 184, 76]].map(([a, b, c, d]) => line([[a, b], [c, d]], 2)).join(""),

    "x03_channel:step1": () => skyHatch(8, 110) + sun(286, -4, 15) + sea(240) + ground() + gasBall(66, 66, 44) + line([[42, 104], [54, G]], 2) + line([[90, 104], [78, G]], 2) + rect(48, G - 10, 36, 10) +
      fireBag(196, 60, 36, 48) + line([[178, 90], [182, 118]], 2) + line([[214, 90], [210, 118]], 2) + basket(196, 118, 38) + person(130, "stand") + person(262, "stand"),
    // 只畫一顆大氣球：不管第一題選哪一種都說得通，也不洩題
    "x03_channel:step2": () => skyHatch(8, 110) + sun(300, 6, 14) + sea(296) + ground() + gasBall(170, -30, 82) + [[-52, 34, -18, 102], [52, 34, 18, 102], [-18, 50, -7, 102], [18, 50, 7, 102]].map(([a, b, c, d]) => line([[170 + a, b], [170 + c, d]], 2)).join("") +
      mini(162, 118, 0.62, "stand") + mini(179, 118, 0.62, "stand") + basket(170, 104, 48) + line([[150, 112], [112, G]], 2.4) + rect(105, G - 9, 12, 9) + noble(262, "urge", { flip: true }) + person(54, "stand") + person(82, "stand"),
    "x03_channel:end": () => ((K.hasSun = true), skyHatch(8, 110)) + sea(286) + ground() + burst(176, -24, 88, 48, 17, RED) + gasBall(176, -14, 38) + flame(154, -40, 1.7) + flame(182, -46, 2.1) + flame(204, -34, 1.5) +
      rot(16, 176, 62, fireBag(176, 62, 24, 28) + line([[166, 80], [162, 98]], 2) + line([[186, 80], [190, 98]], 2) + basket(176, 98, 42) + mini(168, 104, 0.5, "panic") + mini(184, 104, 0.5, "panic") + basket(176, 98, 42)) +
      [[128, 96], [236, 88], [250, 60]].map(([x, y]) => line([[x, y], [x + 3, y - 22]], 2)).join("") + noble(56, "panic") + person(96, "panic"),

    "x04_king:step1": () => plankWall() + drapes() + floorBoards() + throne(180) + person(180, "stand", { ground: G - 8 }) + crown(180, 70) + table(76, 208) +
      lobster(118, 99) + bottle(150, 100) + bowl(210, 100, 0.9, false) + bottle(258, 100) + path("M222 99 Q236 88 250 99 Z", PAPER, 2) + person(44, "stand") + person(318, "stand"),
    "x04_king:step2": () => plankWall() + drapes() + floorBoards() + throne(196) + person(196, "stand", { ground: G - 8 }) + crown(196, 70) + table(102, 188) +
      [122, 152, 226, 252, 276].map((x) => bowl(x, 100, 0.95)).join("") + person(50, "reach") + line([[70, 95], [98, 95]], 4) + bowl(84, 93, 0.8) + person(334, "stand"),
    "x04_king:end": () => plankWall() + drapes() + floorBoards() + throne(190) + table(86, 208) +
      [[112, 5], [146, 4], [252, 5]].map(([x, n]) => Array.from({ length: n }, (_, i) => bowl(x, 100 - i * 8, 0.95, false)).join("")).join("") +
      circ(196, 91, 9) + line([[206, 94], [230, 97]], 7.5) + crown(176, 100, 0.9) + person(46, "panic") + person(328, "panic"),
  };

  K.history = { crown, throne, table, bowl, drapes, sea, gasBall, fireBag, basket, noble, cannon, hat, ridge, pistol, windowPane }; // 給 woodcut-fate*.js（落選結局）用
  global.WoodcutArt.register(S, {});
})(window);
