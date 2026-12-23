/**
 * 第三輪補上的木刻版畫：玻璃、郵包、火箭車、跳橋、販賣機、修車（每案兩題場景、一張結局；牌面用第一題那張）
 * 共用零件來自 woodcut.js 與 woodcut-cups.js 的 kit
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { move, PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, lamp, car, wind, burst } = K;
  const { rot, poly, rect, circ, path, pines } = K;
  const lying = (x, y, a, pose = "stand") => rot(a, x, y, person(x, pose, { ground: y + 30 }));

  // ---- 玻璃：高樓會議室，窗外只看得到別棟的屋頂 ----
  function officeWindow() {
    const top = K.tall ? K.SKY : 8;
    let s = skyHatch(8, 118);
    [[14, 96, 34], [52, 108, 26], [92, 88, 30], [146, 104, 38], [196, 94, 28], [232, 110, 34], [276, 86, 30], [314, 102, 36]].forEach(([x, y, w]) => {
      s += rect(x, y, w, 126 - y, PAPER, 1.8);
      for (let i = x + 5; i < x + w - 5; i += 8) for (let j = y + 5; j < 118; j += 8) s += rect(i, j, 3, 4);
    });
    s += [0, 90, 180, 270, 352].map((x) => rect(x, top, 8, 122 - top)).join("");
    if (K.tall) s += [-150, -40].map((y) => rect(0, y, W, 8) + line([[0, y + 4], [W, y + 4]], 1.1, PAPER)).join("");
    return s + rect(0, 118, W, 22, PAPER, 2) + rect(0, 116, W, 6) + line([[10, 131], [350, 131]], 1.3);
  }
  const tie = (x, gy = G) => poly([[x - 2.5, gy - 47], [x + 2.5, gy - 47], [x + 3.5, gy - 32], [x, gy - 28], [x - 3.5, gy - 32]], RED, 1.4);
  const lawyer = (x, pose = "stand") => person(x, pose) + move("sway", tie(x), x, G);

  // ---- 郵局與信箱 ----
  const parcel = (x, y, k = 1, stamp = false) => at(x, y, k, rect(-13, -17, 26, 17, PAPER, 2.4) + line([[0, -17], [0, 0]], 1.8) + line([[-13, -9], [13, -9]], 1.8) + (stamp ? rot(-12, 5, -5, rect(-4, -10, 14, 8, RED, 1.4)) : ""));
  const pillarBox = (x) => rect(x - 19, 74, 38, G - 74, RED, 3) + path(`M${x - 23} 76 Q${x} 54 ${x + 23} 76 Z`, RED, 3) + rect(x - 12, 86, 24, 5) + rect(x - 10, 98, 20, 14, PAPER, 1.8) + [102, 106].map((y) => line([[x - 6, y], [x + 6, y]], 1.2)).join("") + rect(x - 23, G - 8, 46, 8);
  const letterBox = (x) => rect(x - 3, 98, 6, G - 98) + path(`M${x - 20} 100 L${x - 20} 84 Q${x - 20} 72 ${x - 8} 72 L${x + 20} 72 L${x + 20} 100 Z`, INK) + path(`M${x - 17} 97 L${x - 17} 85 Q${x - 16} 76 ${x - 9} 76 Q${x - 2} 76 ${x - 2} 85 L${x - 2} 97 Z`, PAPER) + line([[x + 12, 72], [x + 12, 60], [x + 20, 60]], 3, RED);
  const door = (x) => rect(x - 6, 58, 58, G - 58) + rect(x, 64, 46, G - 64, PAPER, 2) + rect(x + 6, 70, 34, 26, INK) + rect(x + 6, 102, 34, 30, INK) + circ(x + 41, 100, 2.6, RED, 1.4);

  // ---- 火箭車 ----
  const rocket = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + poly([[-30, -5], [-41, -9], [-41, 9], [-30, 5]]) + rect(-30, -8, 58, 16, RED, 2.6) + path("M28 -8 Q44 -6 50 0 Q44 6 28 8 Z", INK, 2) + line([[-18, -8], [-18, 8]], 2) + line([[14, -8], [14, 8]], 2) + line([[-12, -3], [9, -3]], 1.4, PAPER) + "</g>";
  const mesas = () => path("M0 118 L0 98 L22 96 L28 78 L74 78 L82 98 L120 102 L150 104 L196 102 L204 88 L236 88 L244 104 L360 106 L360 122 L0 122 Z", PAPER, 2.4) + [[36, 84, 34, 98], [52, 84, 52, 100], [66, 84, 69, 98], [212, 93, 211, 103], [226, 93, 228, 103]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.4)).join("");
  const scrub = (xs) => xs.map((x) => [-24, 0, 24].map((a) => rot(a, x, G, line([[x, G], [x, G - 13]], 2.4))).join("")).join("");
  const highway = () => rect(0, G - 2, W, 26) + [10, 66, 122, 178, 234, 290, 346].map((x) => line([[x, G + 6], [x + 30, G + 6]], 2.2, PAPER)).join("");
  const flame = (x, y, a, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + path("M0 -7 Q-22 -13 -34 -5 Q-30 -3 -46 0 Q-30 3 -34 6 Q-22 13 0 7 Z", RED, 2.4) + path("M0 -3 Q-13 -5 -22 0 Q-13 5 0 3 Z", PAPER) + "</g>";

  // ---- 鐵路橋 ----
  function trestle(y, x0 = 0, x1 = W) {
    let s = "";
    [104, 256].forEach((x) => {
      s += poly([[x - 10, y + 12], [x + 10, y + 12], [x + 22, G], [x - 22, G]], PAPER) + line([[x - 10, y + 12], [x - 22, G]], 5) + line([[x + 10, y + 12], [x + 22, G]], 5);
      for (let i = 0, n = Math.round((G - y) / 26); i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n, h = G - y - 12, a = (t) => 10 + 12 * t;
        s += line([[x - a(t0), y + 12 + h * t0], [x + a(t1), y + 12 + h * t1]], 2.2) + line([[x + a(t0), y + 12 + h * t0], [x - a(t1), y + 12 + h * t1]], 2.2) + line([[x - a(t1), y + 12 + h * t1], [x + a(t1), y + 12 + h * t1]], 2.6);
      }
    });
    s += rect(x0, y, x1 - x0, 13) + line([[x0 + 4, y + 7], [x1 - 4, y + 7]], 1.3, PAPER);
    for (let x = x0 + 4; x < x1 - 6; x += 14) s += rect(x, y - 4, 8, 4);
    return s + line([[x0, y - 6], [x1, y - 6]], 3);
  }
  const coil = (x, y, k = 1) => at(x, y, k, [0, 1, 2].map((i) => `<ellipse cx="${(i % 2) * 3}" cy="${-4 - i * 6}" rx="${17 - i * 2}" ry="5" fill="none" stroke="${INK}" stroke-width="5.6"/><ellipse cx="${(i % 2) * 3}" cy="${-4 - i * 6}" rx="${17 - i * 2}" ry="5" fill="none" stroke="${RED}" stroke-width="2.8"/>`).join(""));
  const cord = (d) => path(d, "none", 5.6) + path(d, "none", 2.8, RED);
  const farTrees = () => pines([20, 48, 150, 172, 196, 310, 338], G, 34);
  // 跳橋題目：滿版時橋架高，畫面才有高度
  const deckY = () => (K.tall ? -6 : 66);

  // ---- 販賣機：可樂罐卡在出口上方 ----
  const can = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + rect(-5, -8, 10, 16, RED, 1.8) + line([[-5, -4], [5, -4]], 1.2, PAPER) + line([[-3, -10], [3, -10]], 2) + "</g>";
  function machine(x, y, k = 1, stuck = true) {
    let s = rect(-36, -112, 72, 112, INK) + rect(-30, -105, 44, 78, PAPER, 1.6);
    for (let r = 0; r < 4; r++) {
      s += line([[-29, -87 + r * 19], [13, -87 + r * 19]], 2);
      for (let c = 0; c < 4; c++) if (r < 3 || c !== 2) s += rect(-27 + c * 10.4, -99 + r * 19, 7, 11, INK);
    }
    s += rect(19, -100, 12, 20, PAPER) + [0, 1, 2].map((i) => circ(25, -72 + i * 9, 3, i ? PAPER : RED)).join("") + rect(19, -44, 12, 4, PAPER) + rect(-28, -20, 40, 13, PAPER) + line([[-25, -14], [9, -14]], 1.6);
    return at(x, y, k, s + (stuck ? can(-3, -29, 68, 0.8) : ""));
  }
  const dormDoor = (x) => rect(x, 66, 38, G - 66, INK) + rect(x + 4, 70, 30, G - 70, PAPER) + rect(x + 9, 76, 20, 24, "none", 1.6) + rect(x + 9, 106, 20, 26, "none", 1.6) + circ(x + 29, 104, 2.2);
  const corridor = () => plankWall() + rect(0, 122, W, 4) + floorBoards();

  // ---- 自家車道：車庫、車子、三種墊法都攤在地上 ----
  function house() {
    const top = 34;
    let s = rect(212, top, 148, G - top, PAPER, 3) + poly([[200, top + 4], [244, -14], [366, -14], [366, top + 4]], INK) + [0, 1].map((i) => line([[230 - i * 10, 6 + i * 13], [358, 6 + i * 13]], 1.4, PAPER)).join("");
    s += rect(230, 64, 116, G - 64, INK) + [70, 87, 104, 121].map((y) => rect(235, y, 106, 13, PAPER)).join("");
    return s;
  }
  const brick = (x, y, a = 0) => rot(a, x, y, rect(x - 12, y - 13, 24, 13, PAPER, 2.4) + rect(x - 8, y - 10, 6, 7) + rect(x + 2, y - 10, 6, 7));
  const tyre = (x, y) => rect(x - 17, y - 10, 34, 10, INK) + `<rect x="${x - 17}" y="${y - 10}" width="34" height="10" rx="4" fill="${INK}" stroke="${PAPER}" stroke-width="1.4"/>` + [-10, -4, 2, 8].map((d) => line([[x + d, y - 8], [x + d + 3, y - 2]], 1.2, PAPER)).join("");
  const jack = (x, y) => line([[x - 13, y], [x, y - 11], [x + 13, y]], 4) + line([[x - 13, y - 21], [x, y - 11], [x + 13, y - 21]], 4) + rect(x - 9, y - 26, 18, 5, RED, 1.6) + rect(x - 15, y - 3, 30, 4) + line([[x + 2, y - 11], [x + 24, y - 13]], 2.4);
  const pipe = (x, y, a = 0) => rot(a, x, y, line([[x - 34, y], [x + 34, y]], 7) + line([[x - 34, y], [x + 34, y]], 3, PAPER) + `<rect x="${x - 6}" y="${y - 8}" width="28" height="16" rx="6" fill="${INK}"/>` + line([[x, y - 3], [x + 15, y - 3]], 1.3, PAPER));
  const wrench = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + line([[-14, 0], [10, 0]], 6.4) + line([[-14, 0], [10, 0]], 3.2, RED) + path("M8 -6 L20 -9 L16 -2 L16 2 L20 9 L8 6 Z", RED, 2) + "</g>";
  // 車底特寫：只看得到車身下緣與懸著的輪子，看不出是用什麼墊的
  function underCar() {
    let s = poly([[0, 66], [22, 34], [96, 26], [134, -18], [262, -18], [308, 28], [360, 36], [360, 84], [0, 84]], INK) + poly([[112, 28], [142, -8], [194, -8], [194, 28]], PAPER) + poly([[206, 28], [206, -8], [256, -8], [292, 28]], PAPER);
    s += line([[10, 52], [350, 52]], 1.8, PAPER) + line([[200, 34], [200, 78]], 1.6, PAPER) + line([[212, 42], [228, 42]], 2.4, PAPER);
    [64, 300].forEach((x) => { s += circ(x, 84, 33, PAPER) + circ(x, 86, 29) + circ(x, 86, 14, PAPER) + circ(x, 86, 5) + [0, 72, 144, 216, 288].map((a) => rot(a, x, 86, circ(x, 77, 1.8))).join(""); });
    return s + rect(98, 84, 168, 7) + line([[112, 95], [250, 95]], 7) + line([[112, 95], [250, 95]], 3, PAPER) + `<rect x="196" y="88" width="42" height="14" rx="6" fill="${INK}"/>` + circ(172, 96, 4.6, RED, 2);
  }

  const S = {
    "glass_window:step1": () => officeWindow() + floorBoards() + person(60, "stand") + person(92, "stand") + person(116, "phone") + person(142, "stand") + lawyer(226) + person(318, "stand"),
    "glass_window:step2": () => officeWindow() + floorBoards() + [[206, 60, 196, 48], [234, 60, 244, 48], [220, 56, 220, 42]].map(([a, b, c, d]) => line([[a, b], [c, d]], 6, PAPER) + line([[a, b], [c, d]], 2.8)).join("") + person(64, "stand") + person(94, "phone") + person(118, "stand") + person(144, "phone") + lawyer(220) + person(322, "stand"),
    // 從外面看：整片窗戶是完整的，跟人一起飛出來
    "glass_window:end": () => {
      const top = K.tall ? K.SKY : 8;
      let s = skyHatch(8, 112) + sun(300, -112, 15) + rect(0, top, 122, 380);
      for (let f = 0; f < 11; f++) for (let i = 0; i < 3; i++) { const y = -206 + f * 32; if (y + 22 > top && !(f === 4 && i === 2)) s += rect(12 + i * 36, y, 26, 21, PAPER); }
      s += rect(82, -80, 34, 26, PAPER, 3) + at(96, -55, 0.4, person(0, "panic", { ground: 0 })) + at(108, -55, 0.4, person(0, "panic", { ground: 0 }));
      s += [[150, 128, 30], [186, 118, 36], [230, 130, 30], [266, 116, 40], [312, 126, 48]].map(([x, y, w]) => rect(x, y, w, 40, PAPER, 2) + [6, 14, 22].map((d) => rect(x + d, y + 7, 4, 5)).join("")).join("");
      return s + rot(28, 226, -46, rect(202, -76, 46, 62, PAPER, 5) + line([[210, -36], [232, -66]], 2) + line([[218, -28], [240, -58]], 2)) + rot(118, 178, 20, person(178, "fly", { ground: 48 }) + tie(178, 48)) + [[150, -58, 138, -62], [150, -34, 136, -40], [160, -10, 148, -18]].map(([a, b, c, d]) => line([[a, b], [c, d]], 2.4)).join("");
    },

    "postage_due:step1": () => plankWall() + lamp(180) + floorBoards() + rect(236, 34, 116, 64, PAPER, 4) + [250, 264, 278, 292, 306, 320, 334].map((x) => line([[x, 36], [x, 96]], 1.8)).join("") + person(294, "stand", { ground: G + 4 }) + rect(228, 96, 132, 8) + rect(236, 104, 124, 36, INK) + line([[244, 112], [352, 112]], 1.4, PAPER) + line([[244, 120], [352, 120]], 1, PAPER) +
      pillarBox(100) + person(144, "stand") + parcel(155, G - 24, 0.8) + [188, 214].map((x, i) => person(x, i === 1 ? "phone" : "stand")).join(""),
    "postage_due:step2": () => skyHatch() + sun(292, 22, 15) + pines([310, 338], G, 52) + rect(0, 22, 132, G - 22, PAPER, 3) + poly([[-8, 26], [30, -26], [108, -26], [146, 26]], INK) + line([[20, 4], [128, 4]], 1.5, PAPER) + door(66) + rect(14, 62, 34, 36, INK) + rect(18, 66, 12, 28, PAPER) + rect(32, 66, 12, 28, PAPER) + ground() +
      person(164, "stand") + letterBox(254) + parcel(212, G, 1.5, true),
    "postage_due:end": () => skyHatch() + sun(292, 22, 15) + pines([338], G, 52) + rect(0, 22, 132, G - 22, PAPER, 3) + poly([[-8, 26], [30, -26], [108, -26], [146, 26]], INK) + door(66) + ground() + burst(196, 86, 66, 34, 16, RED) + burst(196, 88, 36, 20, 12, PAPER) + person(196, "panic") + rot(24, 268, G, letterBox(268)) +
      [[132, 18, -20], [168, -4, 14], [232, 0, 32], [262, 34, -12], [148, 58, 40]].map(([x, y, a]) => rot(a, x, y, rect(x - 8, y - 6, 16, 11, PAPER, 2) + line([[x - 8, y - 6], [x, y + 1], [x + 8, y - 6]], 1.4))).join("") + line([[100, G - 4], [122, G - 12]], 3),

    "jato_rocket_car:step1": () => skyHatch(8, 104) + sun(286, 26, 16) + mesas() + ground() + scrub([18, 344]) + car(196) + rocket(118, G - 9, 0, 0.9) + person(178, "stand"),
    // 火箭不畫出來：怎麼裝是第一題的答案
    "jato_rocket_car:step2": () => skyHatch(8, 104) + sun(80, 24, 16) + path("M196 122 L230 70 L252 82 L282 34 L306 56 L330 24 L366 60 L366 122 Z", INK) + [[284, 46, 270, 82], [330, 38, 318, 74], [232, 82, 224, 104]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.8, PAPER)).join("") + rect(0, 116, W, 26, PAPER, 2) + scrub([26, 214, 318]) + highway() + car(70, G - 2) + wind(66, 10, 62) + wind(86, 4, 56) + wind(104, 14, 60) + rect(238, 84, 5, 54) + rect(224, 74, 33, 22, PAPER, 2.6) + line([[231, 85], [249, 85]], 2.6) + line([[243, 79], [250, 85], [243, 91]], 2.6),
    "jato_rocket_car:end": () => {
      const top = K.tall ? K.SKY : 8;
      return skyHatch(8, 104) + sun(80, -104, 16) + poly([[236, top], [366, top], [366, 152], [206, 152], [216, 100], [204, 60], [226, 8], [214, -50], [232, -110], [222, -160]], INK) + [[262, -120, 246, -70], [300, -90, 286, -20], [250, 60, 238, 110], [310, 30, 300, 100], [330, -150, 322, -100]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.8, PAPER)).join("") +
        burst(222, -22, 44, 26, 13, PAPER) + rot(-16, 150, -20, car(104, 8) + rocket(168, -52, 0, 0.9) + flame(132, -52, 0, 1.2)) + rect(0, 116, 212, 26, PAPER, 2) + highway() + scrub([30, 180]) + person(84, "panic") + person(116, "panic") +
        path("M20 128 Q60 122 88 70", "none", 2.4) + path("M34 130 Q70 122 96 78", "none", 2.4);
    },

    "bungee_stretch:step1": () => { const y = deckY(); return skyHatch(8, 112) + sun(286, y - 66, 14) + farTrees() + trestle(y) + ground() + person(172, "stand", { ground: y - 6 }) + coil(214, y - 6) + coil(246, y - 6, 0.8) + path(`M106 ${y - 6} L110 ${y - 30} Q121 ${y - 36} 132 ${y - 30} L136 ${y - 6} Z`, INK) + line([[112, y - 22], [130, y - 22]], 1.4, PAPER); },
    // 腳、腰、石頭都不畫：只看得到繩子一頭綁在橋上
    "bungee_stretch:step2": () => { const y = deckY(); return skyHatch(8, 112) + sun(90, y - 66, 14) + farTrees() + trestle(y) + ground() + rect(214, y - 30, 6, 28) + rect(150, y - 30, 6, 28) + line([[120, y - 28], [250, y - 28]], 4) + person(186, "stand", { ground: y - 6 }) + cord(`M152 ${y - 18} Q166 ${y + 34} 180 ${y - 30}`) + circ(152, y - 18, 5, RED, 2) + rot(8, 262, y - 6, coil(272, y - 6, 0.8)); },
    "bungee_stretch:end": () => { const y = deckY(); return skyHatch(8, 112) + sun(286, y - 66, 14) + trestle(y) + ground() + circ(172, y + 8, 5, RED, 2) + cord(`M172 ${y + 10} Q162 ${(y + G) / 2} 176 ${G - 44} Q198 ${G - 20} 214 ${G - 40} Q226 ${G - 58} 200 ${G - 62} Q186 ${G - 62} 184 ${G - 56}`) +
      rot(180, 180, G - 28, person(180, "fly", { ground: G - 4 })) + [[-62, 150], [-30, 160], [30, 200], [62, 212]].map(([a, x]) => rot(a, x, G - 4, line([[x, G - 8], [x, G - 24]], 3))).join("") + poly([[150, G + 1], [164, G - 7], [196, G - 7], [212, G + 1]], INK); },

    "vending_shake:step1": () => corridor() + dormDoor(26) + dormDoor(300) + lamp(120) + machine(228, G) + person(152, "stand"),
    "vending_shake:step2": () => corridor() + dormDoor(14) + lamp(100) + machine(246, G + 6, K.tall ? 1.9 : 1.2) + person(128, "stand"),
    "vending_shake:end": () => corridor() + dormDoor(26) + dormDoor(300) + lamp(120) +
      rot(-85, 214, G - 2, machine(250, G + 6, 1, false)) + line([[222, G - 5], [246, G - 6], [250, G - 14]], 7) + line([[222, G - 10], [242, G - 14], [246, G - 22]], 7) + can(282, G - 7, 90) + [[270, 122, 276, 112], [288, 118, 292, 108]].map(([a, b, c, d]) => line([[a, b], [c, d]], 2.2)).join("") + [[96, 66, 88, 52], [130, 56, 128, 40], [166, 52, 170, 36]].map(([a, b, c, d]) => line([[a, b], [c, d]], 6, PAPER) + line([[a, b], [c, d]], 2.8)).join(""),

    "cinder_block:step1": () => skyHatch() + sun(60, 26, 15) + house() + ground() + car(222) + pipe(264, G + 1, -3) + brick(88, G) + brick(113, G) + brick(88, G - 13) + brick(113, G - 13) + jack(144, G) + tyre(181, G) + tyre(181, G - 10) + tyre(181, G - 20) + person(210, "stand"),
    "cinder_block:step2": () => skyHatch(8, 112) + underCar() + ground() + line([[112, 132], [178, 132]], 10) + line([[120, 131], [170, 131]], 1.4, PAPER) + circ(192, 129, 9.5) + line([[112, 133], [94, 118], [82, 137]], 8.5) + line([[112, 134], [90, 136]], 8.5) + line([[168, 130], [188, 112]], 7) + wrench(178, 104, -62, 0.9),
    "cinder_block:end": () => skyHatch() + sun(60, 26, 15) + house() + ground() + car(172, G + 6) + rect(172, G - 2, 124, 10) + line([[176, G - 6], [152, G - 8], [138, G - 2]], 8) + line([[176, G - 2], [150, G - 1], [138, G - 14]], 8) + brick(112, G, -18) + poly([[84, G], [88, G - 12], [97, G - 8], [100, G]], PAPER, 2.2) + poly([[298, G], [304, G - 10], [316, G]], PAPER, 2.2) + brick(338, G, 14) + wrench(108, G - 34, -30, 1) +
      [[140, 72, 132, 60], [208, 62, 208, 46], [278, 74, 288, 62]].map(([a, b, c, d]) => line([[a, b], [c, d]], 6, PAPER) + line([[a, b], [c, d]], 2.8)).join(""),
  };

  global.WoodcutArt.register(S, {});
})(window);
