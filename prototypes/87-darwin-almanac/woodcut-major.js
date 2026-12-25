/**
 * 第三輪補上的木刻版畫：玻璃、郵包、火箭車、跳橋、販賣機、修車、草坪椅、檸檬、巨鯰、冰湖、仙人掌、屋頂、雷雨山頂、防彈背心、草藥、鐵罐、加油站、斷電線、懸崖、電塔、貨車車頂、煙囪、小船、快車（每案兩題場景、一張結局；牌面用第一題那張）
 * 共用零件來自 woodcut.js 與 woodcut-cups.js 的 kit
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { move, PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, lamp, bench, car, wind, burst } = K;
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

  // ---- 草坪椅與氣球 ----
  const balls = (x, y, k = 1, pts = [[0, -74], [-26, -60], [26, -58], [-13, -92], [14, -94], [-38, -82], [38, -80], [0, -112]], tie = 0) =>
    pts.map(([a, b]) => line([[x + a * k, y + (b + 14) * k], [x, y + tie]], 1.4)).join("") + pts.map(([a, b], i) => move("bob", circ(x + a * k, y + b * k, 14.5 * k, i % 3 === 1 ? RED : PAPER, 2.6) + path(`M${x + (a - 7) * k} ${y + (b - 4) * k} q${2 * k} ${-6 * k} ${8 * k} ${-6 * k}`, "none", 1.4), x + a * k, y + b * k)).join("");
  const chair = (x, y, k = 1) => at(x, y, k, line([[-14, 0], [6, -18]], 3.4) + line([[12, 0], [-8, -18]], 3.4) + line([[-10, -18], [12, -18]], 5) + line([[-10, -18], [-18, -44]], 5) + line([[-14, -27], [8, -28]], 3) + line([[-13, -32], [-16, -42]], 1.4, PAPER));
  const jeep = (x) => path(`M${x} 126 L${x} 104 L${x + 26} 104 L${x + 34} 86 L${x + 72} 86 L${x + 78} 104 L${x + 98} 106 L${x + 98} 126 Z`, INK) + poly([[x + 36, 91], [x + 52, 91], [x + 52, 103], [x + 30, 103]], PAPER) + rect(x + 57, 91, 12, 12, PAPER) + [22, 76].map((d) => circ(x + d, 129, 11, INK, 1.5) + circ(x + d, 129, 4, PAPER)).join("");
  const fence = (x0, x1) => { let s = ""; for (let x = x0; x < x1; x += 13) s += poly([[x, G], [x, 104], [x + 4.5, 98], [x + 9, 104], [x + 9, G]], PAPER, 1.8); return s + line([[x0, 114], [x1, 114]], 2.6) + line([[x0, 130], [x1, 130]], 2.6); };
  const pole = (x) => rect(x - 4, -40, 8, G + 40) + rect(x - 26, -26, 52, 6) + [-22, 0, 22].map((d) => rect(x + d - 2.5, -34, 5, 9)).join("");
  const seated = (x, y, k = 1) => at(x, y, k, chair(0, 0) + line([[-9, -44], [-6, -22], [11, -21], [15, -4]], 7.5) + circ(-9, -54, 8) + line([[-9, -40], [8, -33]], 6));

  // ---- 檸檬與銀行 ----
  const lemon = (x, y, k = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + path("M-13 0 Q-9 -9 0 -9 Q9 -9 13 0 Q9 9 0 9 Q-9 9 -13 0 Z", K.LEMON, 2.4) + path("M-6 -4 q5 -3 9 -1", "none", 1.3) + "</g>";
  const polaroid = (x, y) => rect(x - 13, y - 20, 26, 20, INK) + rect(x - 13, y - 6, 26, 5, RED, 1) + circ(x, y - 13, 5.5, PAPER, 1.6) + circ(x, y - 13, 2) + rect(x + 7, y - 18, 4, 3, PAPER);
  const camera = (x, y, f = 1) => line([[x, y], [x, y + 14]], 3.4) + rot(20 * f, x, y + 18, rect(x - 13, y + 12, 26, 11, INK) + rect(f > 0 ? x + 12 : x - 17, y + 14, 5, 7, PAPER, 1.4) + circ(x - 6 * f, y + 17.5, 2, RED));
  const counter = (x0, x1) => rect(x0, 100, x1 - x0, 7) + rect(x0 + 6, 107, x1 - x0 - 12, G - 107) + line([[x0 + 14, 116], [x1 - 14, 116]], 1.4, PAPER) + line([[x0 + 14, 128], [x1 - 14, 128]], 1.1, PAPER);
  const copHat = (x, gy = G) => path(`M${x - 12} ${gy - 61} L${x + 13} ${gy - 61} L${x + 10} ${gy - 66} Q${x + 13} ${gy - 75} ${x} ${gy - 75} Q${x - 13} ${gy - 75} ${x - 9} ${gy - 66} Z`, INK, 1.5, PAPER) + circ(x, gy - 69, 2.2, PAPER);

  // ---- 河邊與巨鯰 ----
  const catfish = (x, y, k = 1, fill = INK) => at(x, y, k, path("M-62 4 Q-54 -20 -18 -22 Q24 -24 58 -4 L84 -20 Q78 0 86 18 L58 6 Q20 24 -20 20 Q-54 18 -62 4 Z", fill, 2.4, PAPER) + path("M-10 -21 Q2 -38 16 -22 Z", fill, 2, PAPER) + circ(-44, -5, 2.8, PAPER) + path("M-60 6 Q-50 9 -42 5", "none", 1.6, PAPER) + path("M-59 0 Q-78 -8 -86 -22 M-59 7 Q-78 12 -90 6", "none", 2.6) + [0, 14, 28].map((d) => path(`M${d} -10 q5 9 0 18`, "none", 1.3, PAPER)).join(""));
  const bigTree = (x) => path(`M${x - 9} ${G} L${x - 6} 74 L${x + 6} 74 L${x + 10} ${G} Z`, INK) + [[-20, 62, 20], [16, 58, 22], [-4, 36, 24], [26, 40, 15]].map(([a, b, r]) => circ(x + a, b, r)).join("") + [[-24, 58], [-6, 32], [14, 54], [8, 40], [-12, 66]].map(([a, b]) => path(`M${x + a} ${b} q5 -6 10 0`, "none", 1.5, PAPER)).join("");
  const river = (x0) => K.water(124, x0, W + 8, 160);

  // ---- 冰湖、狗、小貨車 ----
  const ice = () => rect(0, 126, W, 36, PAPER) + line([[0, 126], [W, 126]], 3) + [[20, 134, 62, 131], [96, 146, 150, 142], [176, 133, 214, 136], [240, 147, 296, 143], [304, 133, 346, 131]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6)).join("");
  const pickup = (x, y = G) => path(`M${x} ${y - 10} L${x} ${y - 32} L${x + 46} ${y - 32} L${x + 48} ${y - 52} L${x + 76} ${y - 52} L${x + 88} ${y - 33} L${x + 112} ${y - 29} L${x + 114} ${y - 10} Z`, INK) + poly([[x + 54, y - 47], [x + 73, y - 47], [x + 81, y - 33], [x + 54, y - 33]], PAPER) + line([[x + 6, y - 24], [x + 44, y - 24]], 1.5, PAPER) + line([[x + 58, y - 24], [x + 66, y - 24]], 2, PAPER) + [22, 92].map((d) => circ(x + d, y - 9, 11, INK) + circ(x + d, y - 9, 11, "none", 1.5) + circ(x + d, y - 9, 4.5, PAPER)).join("");
  const stick = (x, y, a = 0, lit = false) => rot(a, x, y, rect(x - 13, y - 3.5, 26, 7, RED, 2) + path(`M${x + 13} ${y} q8 -7 13 -2`, "none", 2) + (lit ? move("flicker", [0, 60, 120, 180, 240, 300].map((d) => rot(d, x + 27, y - 3, line([[x + 30, y - 3], [x + 35, y - 3]], 2))).join(""), x + 27, y - 3) : ""));
  // 狗朝右；run 是奔跑，sit 是坐著
  const dog = (x, y, f = 1, run = false) => `<g transform="translate(${x} ${y}) scale(${f} 1)">` + (run
    ? path("M-26 -20 Q-10 -29 12 -26 L18 -14 Q-8 -10 -24 -12 Z", INK) + line([[-22, -16], [-35, -6], [-40, 0]], 5) + line([[-18, -14], [-26, -2]], 5) + line([[12, -16], [28, -8], [35, -10]], 5) + line([[8, -14], [21, -2]], 5) + line([[-25, -20], [-39, -31]], 4.5) + circ(21, -30, 8.5) + poly([[23, -34], [38, -29], [37, -24], [22, -23]]) + poly([[16, -36], [8, -26], [16, -22]], INK, 1.4, PAPER) + circ(24, -32, 1.5, PAPER)
    : path("M-14 0 Q-19 -18 -4 -25 L8 -32 L13 -17 L10 0 Z", INK) + line([[-12, -2], [-25, -10]], 4.5) + line([[10, -8], [12, 0]], 5) + circ(10, -36, 8.5) + poly([[12, -40], [27, -35], [26, -30], [11, -29]]) + poly([[5, -42], [-2, -31], [6, -27]], INK, 1.4, PAPER) + circ(13, -38, 1.5, PAPER)) + "</g>";
  const auger = (x, y) => line([[x, y], [x, y - 38]], 3.4) + path(`M${x} ${y - 38} l9 0 l0 -8 l8 0`, "none", 3.4) + [0, 7, 14].map((d) => line([[x - 6, y - 3 - d], [x + 6, y - 7 - d]], 3)).join("");

  // ---- 巨人柱 ----
  function saguaro(x, gy, h, w = 26, hole = false) {
    const col = (d, sw) => path(d, "none", sw) + path(d, "none", 1.5, PAPER);
    return col(`M${x + w * 0.2} ${gy - h * 0.42} Q${x + w * 1.75} ${gy - h * 0.42} ${x + w * 1.75} ${gy - h * 0.7} L${x + w * 1.75} ${gy - h * 0.8}`, w * 0.62) + col(`M${x - w * 0.2} ${gy - h * 0.32} Q${x - w * 1.6} ${gy - h * 0.32} ${x - w * 1.6} ${gy - h * 0.56} L${x - w * 1.6} ${gy - h * 0.62}`, w * 0.58) +
      path(`M${x - w / 2} ${gy} L${x - w / 2} ${gy - h + w / 2} Q${x - w / 2} ${gy - h - w * 0.1} ${x} ${gy - h - w * 0.1} Q${x + w / 2} ${gy - h - w * 0.1} ${x + w / 2} ${gy - h + w / 2} L${x + w / 2} ${gy} Z`, INK, 1.4, PAPER) + [-0.24, 0.02, 0.27].map((t) => line([[x + w * t, gy - 4], [x + w * t, gy - h + w * 0.4]], 1.5, PAPER)).join("") +
      (hole ? burst(x, gy - h * 0.38, w * 0.5, w * 0.27, 9, PAPER) : "");
  }
  const shotgun = (x, y, a = 0) => rot(a, x, y, line([[x, y], [x + 34, y]], 3.4) + poly([[x + 3, y - 2], [x - 11, y + 1], [x - 12, y + 8], [x + 3, y + 3]], RED, 1.6));

  // ---- 斜屋頂 ----
  // 屋脊在中間；瓦片一排一排
  function roof(px, py, x0, x1, base) {
    let s = poly([[px, py], [x1, base], [x0, base]], PAPER, 4);
    for (let y = py + 14, j = 0; y < base; y += 13, j++) {
      const t = (y - py) / (base - py), a = px + (x0 - px) * t, b = px + (x1 - px) * t;
      s += line([[a, y], [b, y]], 1.7);
      for (let x = a + 6 + (j % 2) * 8; x < b - 3; x += 16) s += line([[x, y], [x, Math.min(base, y + 13)]], 1.2);
    }
    return s + line([[x0, base], [px, py], [x1, base]], 7);
  }
  const stars = (pts) => pts.map(([x, y]) => move("flicker", circ(x, y, 7, PAPER) + [0, 45, 90, 135].map((a) => rot(a, x, y, line([[x - 5, y], [x + 5, y]], 1.8))).join(""), x, y)).join("");
  const cup = (x, y, a = 0) => rot(a, x, y, path(`M${x - 5} ${y - 12} L${x + 5} ${y - 12} Q${x + 5} ${y - 4} ${x} ${y - 4} Q${x - 5} ${y - 4} ${x - 5} ${y - 12} Z`, RED, 1.6) + line([[x, y - 4], [x, y + 2]], 1.8) + line([[x - 4, y + 2], [x + 4, y + 2]], 1.8));
  const street = () => rect(0, 146, W, 14);

  // ---- 雷雨、山頂 ----
  const rain = () => { K.hasSun = true; let s = ""; for (let y = K.tall ? -252 : 14, j = 0; y < 126; y += 26, j++) for (let x = 6 + (j % 2) * 17; x < W + 34; x += 34) s += line([[x, y], [x - 8, y + 13]], 1.8, PAPER) + line([[x + 2, y], [x - 6, y + 13]], 1.5); return K.move("rain", s); };
  const bolt = (x, y0, y1, k = 1) => { const h = y1 - y0; return move("flicker", poly([[x + 12 * k, y0], [x - 16 * k, y0 + h * 0.46], [x - 1 * k, y0 + h * 0.43], [x - 11 * k, y0 + h * 0.74], [x + 2 * k, y0 + h * 0.71], [x, y1], [x + 17 * k, y0 + h * 0.6], [x + 5 * k, y0 + h * 0.62], [x + 17 * k, y0 + h * 0.34], [x + 5 * k, y0 + h * 0.36], [x + 32 * k, y0]], RED, 2.4), x, y0); };
  const storm = (x, y, k = 1) => at(x, y, k, path("M-62 14 Q-74 -4 -52 -10 Q-48 -30 -24 -24 Q-6 -42 16 -26 Q40 -34 46 -12 Q70 -8 60 14 Z", INK, 2.4, PAPER) + path("M-40 -4 q10 -10 20 -2 M4 -14 q12 -10 22 0 M24 4 q10 -6 18 0", "none", 1.6, PAPER));
  const staff = (x, y, a = 0, h = 54) => rot(a, x, y, line([[x, y], [x, y - h]], 3.6) + circ(x, y - h - 7, 7, PAPER, 3) + circ(x, y - h - 7, 2.6, RED, 1.2));
  // 頭上的鐵環
  const ring = (x, gy) => `<ellipse cx="${x}" cy="${gy - 62}" rx="11" ry="3.4" fill="none" stroke="${PAPER}" stroke-width="4.6"/><ellipse cx="${x}" cy="${gy - 62}" rx="11" ry="3.4" fill="none" stroke="${RED}" stroke-width="2.6"/>`;
  const cave = (x) => path(`M${x - 46} ${G} L${x - 40} 92 L${x - 18} 70 L${x + 14} 64 L${x + 40} 84 L${x + 50} ${G} Z`, PAPER, 3) + path(`M${x - 24} ${G} Q${x - 24} 90 ${x + 2} 88 Q${x + 28} 90 ${x + 28} ${G} Z`, INK) + line([[x - 34, 108], [x - 28, 96]], 1.8) + line([[x + 36, 112], [x + 32, 94]], 1.8);
  const crag = (x, top, w = 34) => path(`M${x - w} ${G} L${x - w * 0.72} ${top + 34} L${x - w * 0.42} ${top + 4} L${x + w * 0.4} ${top} L${x + w * 0.66} ${top + 30} L${x + w} ${G} Z`, PAPER, 3) + line([[x - 6, top + 6], [x - 12, top + 34]], 1.8) + line([[x + 8, top + 14], [x + 14, top + 46]], 1.8);

  // ---- 後院、背心 ----
  const vest = (x, y, k = 1, plate = false) => at(x, y, k, path("M-15 0 L-15 -22 Q-9 -26 -11 -36 L-5 -36 Q0 -28 5 -36 L11 -36 Q9 -26 15 -22 L15 0 Z", RED, 2.6) + (plate ? rect(-9, -21, 18, 16, PAPER, 2) + line([[-5, -17], [5, -9]], 1.2) : line([[0, -29], [0, -2]], 1.8)) + line([[-15, -9], [15, -9]], plate ? 0.01 : 1.6));
  const rifle = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + line([[0, 0], [44, 0]], 3) + rect(-2, -4, 22, 7, INK) + poly([[-2, -3], [-20, 0], [-21, 9], [-2, 4]], INK) + rect(8, 3, 5, 10, INK) + rect(2, -9, 14, 3.4, INK) + line([[20, 1], [34, 1]], 5) + "</g>";
  const pistol = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + rect(0, -4, 20, 6, INK) + poly([[1, 0], [8, 0], [5, 12], [-2, 12]], INK) + "</g>";
  const scarecrow = (x) => line([[x, G], [x, 78]], 4) + line([[x - 24, 96], [x + 24, 96]], 5) + poly([[x - 12, 92], [x + 12, 92], [x + 14, 122], [x - 14, 122]], PAPER, 2.6) + [-22, 22].map((d) => [-5, 0, 5].map((e) => line([[x + d, 96], [x + d + Math.sign(d) * 8, 96 + e]], 1.6)).join("")).join("") + circ(x, 78, 9, PAPER, 2.6) + poly([[x - 15, 73], [x + 15, 73], [x + 5, 56], [x - 5, 56]]) + [-10, -4, 3, 9].map((d) => line([[x + d, 122], [x + d, 129]], 1.6)).join("");
  const post = (x) => rect(x - 7, 86, 14, G - 86, PAPER, 2.8) + line([[x - 2, 92], [x - 2, 134]], 1.3) + line([[x + 3, 90], [x + 3, 128]], 1.3) + `<ellipse cx="${x}" cy="86" rx="7" ry="3" fill="${PAPER}" stroke="${INK}" stroke-width="2.2"/>`;

  // ---- 村子與草藥 ----
  const hut = (x, k = 1) => at(x, G, k, rect(-24, -32, 48, 32, PAPER, 2.6) + rect(-7, -22, 14, 22, INK) + poly([[-34, -30], [0, -66], [34, -30]], INK) + [-18, -8, 2, 12, 22].map((d) => line([[d * 0.3, -58], [d, -33]], 1.3, PAPER)).join(""));
  const cauldron = (x, k = 1) => at(x, G, k, [-14, 0, 14].map((d) => line([[d * 0.6, 0], [d, -7]], 4, RED)).join("") + path("M-22 -28 Q-26 -6 0 -5 Q26 -6 22 -28 Z", INK) + `<ellipse cx="0" cy="-28" rx="22" ry="5" fill="${RED}" stroke="${INK}" stroke-width="2.4"/>` + move("float", path("M-8 -36 q-6 -8 0 -15 q6 -7 0 -14 M8 -36 q-6 -8 0 -15 q6 -7 0 -14", "none", 2.2), 0, -40));
  const gourd = (x, y, k = 1) => at(x, y, k, circ(0, -9, 10, PAPER, 2.6) + circ(0, -23, 6, PAPER, 2.6) + line([[0, -29], [3, -35]], 2.6) + line([[-9, -8], [9, -8]], 1.4));
  const feather = (x, gy) => [-28, -8, 14, 34].map((a) => rot(a, x, gy - 58, poly([[x - 2.4, gy - 65], [x, gy - 80], [x + 2.4, gy - 65]], RED, 1.4))).join("");
  const shield = (x, y, k = 1) => at(x, y, k, `<ellipse cx="0" cy="-22" rx="13" ry="22" fill="${PAPER}" stroke="${INK}" stroke-width="2.8"/>` + line([[0, -42], [0, -2]], 2) + poly([[0, -32], [7, -22], [0, -12], [-7, -22]], INK));

  // ---- 田裡的鐵罐 ----
  const shell = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + path("M-30 -13 L30 -13 Q38 -13 38 -6 L38 6 Q38 13 30 13 L-30 13 Q-38 13 -38 6 L-38 -6 Q-38 -13 -30 -13 Z", INK, 2, PAPER) + line([[-27, -12], [-27, 12]], 2, PAPER) + line([[-22, -12], [-22, 12]], 1.4, PAPER) + line([[22, -12], [22, 12]], 1.4, PAPER) + line([[27, -12], [27, 12]], 2, PAPER) + [[-8, -5], [2, 4], [-12, 6], [8, -3], [16, 5]].map(([p, r]) => circ(p, r, 1.7, RED, 0.6)).join("") + "</g>";
  const furrows = () => [96, 106, 118, 131].map((y, i) => path(`M0 ${y} ${Array.from({ length: 9 }, (_, n) => `q20 ${n % 2 ? 4 + i : -4 - i} 40 0`).join(" ")}`, "none", 1.8 + i * 0.5)).join("");
  const drill = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + path("M-26 -9 L4 -9 L12 -4 L12 4 L-10 7 L-14 26 L-27 26 L-24 6 Z", RED, 2.6) + line([[12, 0], [32, 0]], 3) + line([[-20, -3], [0, -3]], 1.5) + "</g>";
  const barrow = (x) => poly([[x - 22, 110], [x + 22, 110], [x + 13, 128], [x - 14, 128]], RED, 2.6) + line([[x - 20, 112], [x - 42, 106]], 3.4) + line([[x - 12, 128], [x - 16, G]], 3) + circ(x + 16, 132, 8, PAPER, 3.4);

  // ---- 加油站 ----
  const nozzle = (x, y, k = 1) => at(x, y, k, path("M0 0 L6 -14 L26 -20 L44 -20 L44 -10 L28 -8 L14 -4 L8 4 Z", INK) + rect(28, -10, 12, 16, RED, 2) + path("M44 -15 Q66 -14 64 -40", "none", 5));
  const gasCan = (x, y, k = 1) => at(x, y, k, path("M-24 0 L-24 -34 L-14 -44 L20 -44 L24 -38 L24 0 Z", RED, 2.8) + rect(-19, -52, 13, 10, INK) + path("M0 -44 L0 -53 L19 -53 L19 -44", "none", 4) + line([[-14, -30], [14, -6]], 2) + line([[14, -30], [-14, -6]], 2));
  const pump = (x) => rect(x - 16, 70, 32, G - 70, PAPER, 3) + rect(x - 11, 76, 22, 16, INK) + [80, 86].map((y) => line([[x - 7, y], [x + 7, y]], 1.6, PAPER)).join("") + rect(x - 11, 98, 22, 5, RED, 1.4) + rect(x - 20, G - 6, 40, 6) + path(`M${x + 16} 84 Q${x + 34} 90 ${x + 28} 116 Q${x + 26} 130 ${x + 18} 122`, "none", 3.4);
  const canopy = (y = 30) => rect(70, y, 214, 14) + line([[78, y + 7], [276, y + 7]], 2.4, RED) + [112, 246].map((x) => rect(x - 5, y + 14, 10, G - y - 14, INK) + line([[x, y + 18], [x, G - 4]], 1.2, PAPER)).join("");
  const nightStation = () => skyHatch(8, 118) + K.moon(286, -70);

  // ---- 斷掉的電線 ----
  const brokenPole = (x) => rot(7, x, G, rect(x - 5, 10, 10, G - 10) + rect(x - 28, 20, 56, 6) + [-24, 0, 24].map((d) => rect(x + d - 3, 11, 6, 9)).join(""));
  const wetRoad = () => rect(0, G - 2, W, 26) + [12, 74, 136, 198, 260, 322].map((x) => line([[x, G + 7], [x + 30, G + 7]], 2.4, PAPER)).join("");

  const S = {
    "glass_window:step1": () => officeWindow() + floorBoards() + person(60, "stand") + person(92, "stand") + person(116, "phone") + person(142, "stand") + lawyer(226) + person(318, "stand"),
    "glass_window:step2": () => officeWindow() + floorBoards() + [[206, 60, 196, 48], [234, 60, 244, 48], [220, 56, 220, 42]].map(([a, b, c, d]) => line([[a, b], [c, d]], 6, PAPER) + line([[a, b], [c, d]], 2.8)).join("") + person(64, "stand") + person(94, "phone") + person(118, "stand") + person(144, "phone") + lawyer(220) + person(322, "stand"),
    // 從外面看：整片窗戶是完整的，跟人一起飛出來
    "glass_window:end": () => {
      const top = K.tall ? K.SKY : 8;
      let s = skyHatch(8, 112) + sun(300, -112, 15) + rect(0, top, 122, 380);
      for (let f = 0; f < 11; f++) for (let i = 0; i < 3; i++) { const y = -206 + f * 32; if (y + 22 > top && !(f === 7 && i === 2)) s += rect(12 + i * 36, y, 26, 21, PAPER); }
      s += rect(82, 16, 34, 26, PAPER, 3) + at(96, 41, 0.4, person(0, "panic", { ground: 0 })) + at(108, 41, 0.4, person(0, "panic", { ground: 0 }));
      s += [[150, 128, 30], [186, 118, 36], [230, 130, 30], [266, 116, 40], [312, 126, 48]].map(([x, y, w]) => rect(x, y, w, 40, PAPER, 2) + [6, 14, 22].map((d) => rect(x + d, y + 7, 4, 5)).join("")).join("");
      return s + `<g transform="translate(0 72)">${rot(28, 226, -46, rect(202, -76, 46, 62, PAPER, 5) + line([[210, -36], [232, -66]], 2) + line([[218, -28], [240, -58]], 2)) }</g>` + `<g transform="translate(0 50)">${rot(118, 178, 20, person(178, "fly", { ground: 48 }) + tie(178, 48)) + [[150, -58, 138, -62], [150, -34, 136, -40], [160, -10, 148, -18]].map(([a, b, c, d]) => line([[a, b], [c, d]], 2.4)).join("")}</g>`;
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
        `<g transform="translate(92 34) scale(.6)">${burst(222, -22, 44, 26, 13, PAPER) + rot(-16, 150, -20, car(104, 8) + rocket(168, -52, 0, 0.9) + flame(132, -52, 0, 1.2))}</g>` + rect(0, 116, 212, 26, PAPER, 2) + highway() + scrub([30, 180]) + at(70, 132, 0.52, person(0, "panic", { ground: 0 })) + at(92, 132, 0.52, person(0, "panic", { ground: 0 })) +
        path("M20 128 Q96 122 138 46", "none", 2.4) + path("M34 130 Q106 124 146 52", "none", 2.4);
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

    "lawnchair_flight:step1": () => skyHatch() + sun(290, -40, 15) + fence(0, 360) + ground() + jeep(232) + line([[176, G - 12], [234, 118]], 2.6) + balls(172, G - 46, 0.95) + chair(174, G, 1.05) + person(122, "stand") + rect(88, G - 34, 14, 34, RED, 2.4) + rect(92, G - 41, 6, 7),
    // 只看得到下半串氣球：綁幾顆是第一題的答案
    "lawnchair_flight:step2": () => skyHatch(8, 160) + sun(70, -30, 15) + balls(180, -14, 1.7, [[0, -58], [-24, -54], [24, -52], [-46, -70], [46, -70], [-13, -80], [14, -82], [-36, -96], [36, -96], [0, -108], [-60, -98], [60, -98], [-22, -122], [22, -122]], 6) + line([[180, -8], [164, 26]], 2) + line([[180, -8], [196, 46]], 2) + seated(180, 70, 1.25) + shotgun(190, 28, -18) + path("M176 72 Q168 96 184 118", "none", 2.4) +
      [[86, 128, 24], [120, 136, 20], [206, 132, 26], [252, 126, 22]].map(([x, y, w]) => rect(x, y, w, 40, PAPER, 2) + poly([[x - 3, y], [x + w / 2, y - 10], [x + w + 3, y]])).join(""),
    "lawnchair_flight:end": () => skyHatch() + sun(80, -96, 15) + ground() + pole(92) + pole(276) + [-26, 0, 26].map((d) => path(`M${92 + d} -34 Q184 ${d ? 8 : 16} ${276 + d} -34`, "none", 2.4)).join("") + balls(184, -8, 1, [[-16, -46], [14, -58], [-30, -72], [26, -84]], -4) + line([[184, -12], [170, 20]], 2) + line([[184, -12], [200, 40]], 2) + seated(184, 58, 1.05) + burst(214, 6, 17, 8, 9, RED) + person(118, "urge") + person(228, "panic") + person(256, "phone") + copHat(118),

    "lemon_bank:step1": () => plankWall() + lamp(112) + floorBoards() + rect(150, 20, 60, 74, INK) + rect(155, 25, 50, 64, PAPER) + line([[164, 58], [182, 34]], 2) + line([[176, 66], [196, 40]], 2) + bench(196, 96) + [[214, 98], [232, 98], [223, 84]].map(([x, y]) => lemon(x, y, 0.86)).join("") + polaroid(264, 106) + person(166, "stand"),
    "lemon_bank:step2": () => plankWall() + floorBoards() + [94, 160, 214, 268].map((x, i) => camera(x + (i ? 0 : 6), K.tall ? -30 : 10, i < 2 ? 1 : -1)).join("") + rect(0, K.tall ? -36 : 6, W, 7) + person(246, "stand") + counter(206, 368) + person(150, "stand") + [218, 230].map((x) => line([[x, 100], [x, 92]], 2)).join(""),
    "lemon_bank:end": () => plankWall() + floorBoards() + lamp(180) + rect(88, 26, 78, 58, INK) + rect(94, 32, 66, 46, PAPER) + at(127, 78, 0.62, person(0, "stand", { ground: 0 })) + rect(94, 66, 66, 12, RED, 1.4) + [101, 113, 125, 137].map((x) => line([[x, 72], [x + 8, 72]], 2, PAPER)).join("") + rect(116, 84, 22, 8) + rect(98, 92, 58, 48) + person(194, "panic") + lemon(176, G - 6, 0.7, 20) + person(236, "urge", { flip: true }) + copHat(236) + person(268, "stand") + copHat(268),

    "giant_catfish:step1": () => skyHatch(8, 118) + sun(286, 10, 15) + ground() + river(188) + bigTree(94) + person(156, "work") + line([[172, G - 32], [206, 66]], 3.4) + path("M206 66 Q236 84 244 128", "none", 1.8) + at(252, 128, 1, path("M-26 0 Q-6 -20 22 0 Z", INK, 2, PAPER) + path("M34 0 L46 -15 L50 0 Z", INK, 2, PAPER)),
    "giant_catfish:step2": () => skyHatch(8, 118) + sun(90, 0, 15) + ground() + river(176) + pines([92, 112], G, 44) + rot(-10, 152, G, person(152, "work")) + line([[162, G - 36], [198, 78]], 3.4) + path("M198 78 Q220 100 222 128", "none", 1.8) + at(238, 150, 1.05, path("M-32 -22 Q-8 -50 32 -22 Z", INK, 2, PAPER) + path("M44 -22 L62 -46 L66 -22 Z", INK, 2, PAPER)) + rect(100, G - 14, 22, 14, RED, 2) + line([[100, G - 14], [111, G - 24], [122, G - 14]], 2),
    "giant_catfish:end": () => skyHatch(8, 118) + sun(90, 0, 15) + ground() + river(116) + `<g transform="translate(236 116) scale(-0.86 0.86)">${catfish(0, 0)}</g>` + path("M138 84 Q200 72 284 112", "none", 2.2) + rot(-74, 134, 90, person(134, "fly", { ground: 122 })) + circ(134, 88, 5, RED, 1.8) + [[164, 122, -40], [176, 118, -14], [262, 100, 18], [280, 108, 42]].map(([x, y, a]) => rot(a, x, y, line([[x, y], [x, y - 15]], 3))).join("") + line([[92, G - 2], [112, G - 30]], 3.2),

    "frozen_lake:step1": () => skyHatch(8, 112) + K.moon(286, -30) + pines([20, 38, 58, 76, 96, 262, 280, 300, 318, 344], 126, 20) + ice() + pickup(214, 146) + person(146, "stand", { ground: 146 }) + dog(184, 148) + auger(92, 146) + stick(116, 143, -4),
    "frozen_lake:step2": () => skyHatch(8, 112) + K.moon(286, -30) + pines([20, 38, 58, 76, 96, 262, 280, 300, 318, 344], 126, 20) + ice() + pickup(212, 146) + person(196, "stand", { ground: 148 }) + dog(116, 146, 1, true) + stick(155, 118, 0, true),
    "frozen_lake:end": () => skyHatch(8, 112) + K.moon(90, 40) + pines([20, 38, 58, 76, 280, 300, 318, 344], 126, 20) + ice() + burst(214, 92, 62, 34, 15, RED) + rot(-38, 214, 120, pickup(156, 140)) + path("M146 160 L156 140 L180 134 L204 139 L232 133 L262 139 L282 160 Z", INK) + [[156, 152], [184, 147], [216, 151], [244, 147]].map(([x, y]) => path(`M${x} ${y} q5 -5 10 0`, "none", 1.5, PAPER)).join("") + poly([[140, 142], [152, 122], [164, 138]], PAPER, 2.4) + poly([[268, 140], [284, 120], [292, 142]], PAPER, 2.4) + person(122, "panic", { ground: 148 }) + dog(94, 148),

    "desert_cactus:step1": () => skyHatch(8, 104) + sun(90, 6, 16) + mesas() + ground() + saguaro(222, G, K.tall ? 172 : 124, 25) + rot(82, 168, G - 7, saguaro(168, G + 14, 40, 13)) + person(118, "stand") + shotgun(120, G - 30, 40) + person(90, "stand"),
    "desert_cactus:step2": () => skyHatch(8, 104) + sun(90, 6, 16) + mesas() + ground() + saguaro(204, G, K.tall ? 236 : 128, 36, true) + person(110, "stand") + shotgun(112, G - 30, 40) + person(266, "stand"),
    "desert_cactus:end": () => skyHatch(8, 104) + sun(286, -60, 16) + mesas() + ground() + poly([[232, G], [232, G - 46], [239, G - 38], [246, G - 54], [252, G - 40], [260, G - 48], [260, G]], INK, 1.4, PAPER) + [239, 246, 253].map((x) => line([[x, G - 4], [x, G - 34]], 1.5, PAPER)).join("") + line([[84, G - 10], [100, G - 7], [122, G - 7]], 7.5) + line([[88, G - 1], [122, G - 2]], 7.5) + rot(-86, 216, G - 15, saguaro(216, G - 15, 104, 30)) + shotgun(100, 74, -40) + person(274, "panic") + [[112, 100, 104, 88], [150, 92, 148, 76], [186, 96, 194, 84]].map(([a, b, c, d]) => line([[a, b], [c, d]], 6, PAPER) + line([[a, b], [c, d]], 2.8)).join(""),

    "starry_roof:step1": () => plankWall() + poly([[0, K.tall ? K.SKY : 8], [130, K.tall ? K.SKY : 8], [0, 70]], INK) + poly([[360, K.tall ? K.SKY : 8], [230, K.tall ? K.SKY : 8], [360, 70]], INK) + rect(140, -34, 84, 74, INK) + rect(147, -27, 70, 60, INK) + [[160, -10], [184, 8], [204, -14], [170, 22]].map(([x, y]) => [0, 60, 120].map((a) => rot(a, x, y, line([[x - 4, y], [x + 4, y]], 1.7, PAPER))).join("")).join("") + poly([[140, -34], [150, -66], [214, -66], [224, -34]], PAPER, 4) + floorBoards() + [G, 118, 96, 74, 52].map((y) => line([[208, y - 8], [228, y - 8]], 3.4)).join("") + line([[208, G], [208, 38]], 4) + line([[228, G], [228, 38]], 4) + person(132, "stand") + person(168, "stand") + cup(140, G - 30) + cup(177, G - 30) + rect(254, G - 30, 60, 30, PAPER, 3) + rect(254, G - 38, 18, 9, RED, 2) + rect(250, G - 52, 5, 52),
    "starry_roof:step2": () => skyHatch(8, 150) + K.moon(286, -30) + stars([[98, -110], [140, -70], [226, -128], [250, -58], [112, -36], [190, -160]]) + roof(214, 40, -6, 420, 160) + rot(-30, 132, 92, rect(112, 80, 42, 26, INK) + rect(117, 84, 32, 18, PAPER)) + person(216, "drink", { ground: 42 }) + cup(228, -14) + person(168, "stand", { ground: 70 }),
    "starry_roof:end": () => skyHatch(8, 150) + K.moon(286, -30) + stars([[98, -110], [140, -70], [226, -128], [250, -58], [190, -160]]) + K.shrink(.68, rect(182, 92, 160, 70, PAPER, 3) + [200, 236, 272].map((x) => rect(x, 106, 20, 24, INK)).join("") + roof(262, 4, 170, 354, 92) + person(254, "panic", { ground: 12 }) + rot(-140, 126, 62, person(126, "fly", { ground: 92 })) + cup(154, 26, 50) + [[166, 78, 154, 66], [172, 66, 162, 52]].map(([a, b, c, d]) => line([[a, b], [c, d]], 2.6)).join(""), 200) + street(),

    "storm_ritual:step1": () => skyHatch() + sun(92, -70, 15) + ground() + crag(112, 74, 32) + bigTree(182) + cave(262) + person(216, "stand") + ring(216, G) + staff(206, G, -4) + person(150, "stand") + person(140, "stand"),
    "storm_ritual:step2": () => skyHatch() + storm(120, -80, 1.15) + storm(248, -112, 1.25) + bolt(270, -86, 40, 0.7) + rain() + ground() + person(164, "stand") + ring(164, G) + staff(180, G, 3) + person(226, "urge", { flip: true }) + person(252, "stand") + person(276, "stand"),
    "storm_ritual:end": () => skyHatch() + storm(196, -128, 1.5) + storm(96, -104, 1) + rain() + ground() + crag(166, 66, 44) + bolt(180, -92, 4, 1.15) + person(160, "pat", { ground: 67 }) + ring(160, 67) + staff(180, 58, 0, 40) + burst(180, 8, 21, 10, 11, RED) + person(236, "panic") + person(262, "panic") + person(284, "stand"),

    "bulletproof_test:step1": () => skyHatch() + sun(286, -40, 15) + fence(0, 360) + ground() + person(112, "stand") + rect(134, 114, 44, 6) + line([[140, 120], [140, G]], 4) + line([[172, 120], [172, G]], 4) + vest(156, 114, 1) + scarecrow(212) + post(256) + person(286, "stand"),
    "bulletproof_test:step2": () => skyHatch() + sun(90, -50, 15) + fence(0, 360) + ground() + person(118, "stand") + person(268, "urge", { flip: true }) + rect(142, 92, 100, 9) + line([[152, 100], [152, G]], 5) + line([[232, 100], [232, G]], 5) + rifle(164, 82, 0, 0.95) + rot(180, 220, 88, pistol(210, 88, 0, 1.1)),
    "bulletproof_test:end": () => skyHatch() + sun(90, -80, 15) + fence(0, 360) + ground() + rot(-34, 130, 122, person(130, "fly", { ground: 126 }) + vest(130, 104, 0.82, true)) + burst(150, 88, 15, 7, 9, RED) + line([[166, 90], [212, 92]], 2.4) + line([[172, 98], [204, 98]], 1.8) + person(262, "work", { flip: true }) + `<g transform="translate(256 104) scale(-1 1)">${rifle(0, 0, 0, 0.95)}</g>` + [[112, 138], [102, 134]].map(([x, y]) => line([[x, y], [x - 9, y - 6]], 2)).join(""),

    "invincible_potion:step1": () => skyHatch() + sun(284, -50, 16) + hut(100, 1.1) + hut(286, 0.9) + ground() + cauldron(178, 1.15) + person(140, "urge") + feather(140, G) + person(216, "stand") + shield(236, G, 0.9) + person(256, "stand") + person(276, "stand"),
    "invincible_potion:step2": () => skyHatch() + sun(90, -50, 16) + hut(286, 0.9) + ground() + bigTree(206) + person(156, "stand") + person(104, "stand") + shotgun(106, G - 30, 32) + person(236, "stand") + feather(236, G) + gourd(182, G, 0.8) + person(264, "stand") + person(282, "stand"),
    "invincible_potion:end": () => skyHatch() + sun(90, -80, 16) + hut(286, 0.9) + ground() + rot(-58, 190, 122, person(190, "fly", { ground: 132 })) + burst(174, 100, 15, 7, 9, RED) + person(112, "work") + shotgun(128, G - 34, -4) + cauldron(222, 0.7) + person(252, "stand", { ground: G }) + feather(252, G) + [[268, 120], [270, 130]].map(([x, y]) => line([[x - 8, y], [x + 4, y]], 2)).join(""),

    "p19_drill_shell:step1": () => skyHatch(8, 86) + sun(286, -30, 16) + pines([20, 38, 58, 300, 320, 344], 92, 26) + rect(0, 92, W, 50, PAPER) + furrows() + ground() + path("M138 142 Q170 122 212 142 Z", INK) + shell(174, 126, -24, 0.9) + person(122, "work") + line([[146, G - 34], [140, G]], 3.4) + poly([[134, G - 8], [146, G - 8], [140, G + 4]], INK, 1.4, PAPER) + person(232, "urge", { flip: true }) + barrow(270),
    // 只畫鐵罐和看熱鬧的人：放在哪裡是第一題的答案
    "p19_drill_shell:step2": () => skyHatch(8, 118) + sun(90, -80, 16) + [84, 118, 152, 210, 246, 282].map((x, i) => person(x, "stand", { ground: 122 + (i % 2) * 6 })).join("") + rect(0, 112, W, 60) + shell(180, 88, 0, 1.6),
    "p19_drill_shell:end": () => skyHatch() + sun(90, -96, 16) + house() + ground() + burst(186, 86, 72, 40, 17, RED) + burst(186, 88, 38, 20, 13, PAPER) + path("M128 144 Q160 124 186 134 Q214 122 246 144 Z", INK) + drill(214, 0, -40, 0.9) + rot(-60, 124, 24, person(124, "fly", { ground: 54 })) + [[146, -8, 24], [240, 22, -30], [172, -26, 70]].map(([x, y, a]) => rot(a, x, y, rect(x - 13, y - 4, 26, 7))).join("") + person(276, "panic"),

    "gas_station:step1": () => nightStation() + ground() + canopy(34) + pump(204) + pickup(76, G) + person(248, "stand") + gasCan(272, G, 0.62) + line([[170, 50], [180, 60]], 1.6),
    // 桶口特寫：桶子放哪裡、有沒有開車燈都看不出來
    "gas_station:step2": () => skyHatch(8, 170) + K.moon(286, -90) + rect(0, 136, W, 40) + gasCan(184, 138, 1.95) + nozzle(148, 30, 1.2) + rect(94, 96, 24, 40, INK) + rect(98, 101, 16, 28, PAPER) + rect(250, 106, 16, 30, RED, 2.4) + rect(250, 96, 16, 10, INK) + circ(263, 94, 4, PAPER, 1.8),
    "gas_station:end": () => nightStation() + ground() + canopy(34) + pump(256) + pickup(76, G) + burst(178, 70, 72, 40, 17, RED) + burst(178, 78, 38, 20, 13, PAPER) + gasCan(178, 104, 0.55) + rot(48, 226, 26, person(226, "fly", { ground: 56 })) + rot(30, 208, -14, rect(204, -22, 8, 15, RED, 2)),

    "downed_powerline:step1": () => skyHatch() + storm(110, -100, 1.1) + storm(262, -124, 1) + rain() + pines([20, 44, 70], G, 40) + wetRoad() + brokenPole(256) + path("M236 22 Q214 80 196 128 Q186 142 164 138 Q144 134 128 140", "none", 3.2) + car(66, G - 2) + person(160, "stand"),
    "downed_powerline:step2": () => skyHatch(8, 120) + storm(100, -110, 1.1) + storm(250, -130, 1.1) + rain() + pines([20, 44, 70, 96, 122, 236, 262, 290, 318, 344], 118, 34) + poly([[0, 160], [0, 118], [360, 118], [360, 160]], INK) + [[172, 122, 176, 130], [170, 138, 176, 156]].map(([a, b, c, d]) => line([[a, b], [c, d]], 3, PAPER)).join("") + path("M286 -20 Q270 70 240 124 Q220 152 176 144 Q134 134 108 148", "none", 7, PAPER) + path("M286 -20 Q270 70 240 124 Q220 152 176 144 Q134 134 108 148", "none", 3.6) + rot(-8, 130, 128, line([[92, 128], [160, 128]], 7, PAPER) + line([[92, 128], [160, 128]], 3.4, RED) + line([[136, 128], [146, 118]], 3, PAPER)),
    "downed_powerline:end": () => skyHatch() + storm(110, -110, 1.1) + storm(262, -130, 1) + rain() + pines([20, 44, 70], G, 40) + wetRoad() + brokenPole(272) + path("M252 22 Q244 80 226 112 Q216 130 206 122", "none", 3.2) + car(58, G - 2) + person(172, "work") + line([[192, G - 33], [216, 120]], 4, RED) + burst(216, 118, 19, 9, 11, RED) + move("flicker", [[158, 66, 148, 56], [156, 86, 144, 82], [190, 66, 200, 56], [156, 106, 144, 110]].map(([a, b, c, d]) => line([[a, b], [c, d]], 3)).join(""), 164, 90),
  };

  // ==== 第四批：懸崖、電塔、貨車、煙囪、小船、快車 ====
  const seaSky = (x) => skyHatch(8, 112) + sun(x, 40, 16) + K.water(112, 0, W, 162);
  const cliffTop = (x, y) => poly([[-6, 176], [-6, y], [x, y], [x + 8, y + 9], [x - 3, y + 22], [x + 6, y + 36], [x - 4, 176]], PAPER, 4) + [[96, 12, 132, 11], [150, 24, 196, 22], [84, 32, 126, 31], [x - 40, 12, x - 16, 11]].map(([a, b, c, d]) => line([[a, y + b], [c, y + d]], 1.8)).join("");
  const railing = (x0, x1, gy = G) => { let s = ""; for (let x = x0; x <= x1; x += 26) s += rect(x - 3, gy - 34, 6, 34, PAPER, 2.2); return s + [28, 15].map((d) => rect(x0 - 8, gy - d, x1 - x0 + 16, 6, PAPER, 2.2)).join(""); };
  // 電塔：底在 gy、頂在 top；橫擔兩層，每層掛絕緣礙子與電線
  function pylon(x, gy, top, w = 30) {
    const h = gy - top, half = (y) => 5 + (w - 5) * Math.max(0, (y - top - h * 0.3) / (h * 0.7));
    let s = "";
    const ys = Array.from({ length: 9 }, (_, i) => top + (h * i) / 8);
    ys.slice(1).forEach((y, i) => { const p = ys[i]; s += line([[x - half(p), p], [x + half(y), y]], 1.8) + line([[x + half(p), p], [x - half(y), y]], 1.8) + line([[x - half(y), y], [x + half(y), y]], 2); });
    s += line([...ys].map((y) => [x - half(y), y]), 4) + line([...ys].map((y) => [x + half(y), y]), 4);
    return s + [0.06, 0.2].map((t, i) => { const y = top + h * t, a = 46 - i * 8; return poly([[x - a, y + 7], [x, y - 4], [x + a, y + 7], [x, y + 9]], INK) + [-a + 3, a - 3].map((d) => line([[x + d, y + 7], [x + d, y + 18]], 4.6) + path(`M${x + d} ${y + 18} Q${x + d + (d < 0 ? -90 : 90)} ${y + 40} ${d < 0 ? -20 : 380} ${y + 10}`, "none", 2)).join(""); }).join("");
  }
  const tallGrass = (xs) => xs.map((x, i) => [-16, -5, 7, 18].map((a) => rot(a, x, G, line([[x, G + 2], [x, G - 18 - (i % 3) * 5]], 2.4))).join("")).join("");
  const shears = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + poly([[0, 0], [30, -10], [34, -3], [4, 6]], INK, 1.2, PAPER) + poly([[0, 0], [30, 10], [34, 3], [4, -6]], INK, 1.2, PAPER) + line([[2, -2], [-34, 11]], 6) + line([[2, 2], [-34, -11]], 6) + line([[-14, 5], [-34, 12]], 7, RED) + line([[-14, -5], [-34, -12]], 7, RED) + circ(2, 0, 3.4, PAPER, 1.6) + "</g>";
  // 貨車：車尾有梯子；車頂上方是電線
  function boxcar(x, y, w = 150, h = 70, open = false) {
    let s = rect(x, y - h, w, h - 14, INK) + rect(x - 4, y - h - 5, w + 8, 6) + rect(x + 6, y - 14, w - 12, 5);
    for (let i = x + 9; i < x + w - 4; i += 11) s += line([[i, y - h + 6], [i, y - 19]], 1.1, PAPER);
    s += open ? rect(x + w / 2 - 17, y - h + 5, 34, h - 23, PAPER, 2) + rect(x + w / 2 - 13, y - h + 8, 26, h - 26, INK) : rect(x + w / 2 - 17, y - h + 5, 34, h - 23, PAPER, 2) + line([[x + w / 2 - 14, y - h + 8], [x + w / 2 + 14, y - 21]], 2) + line([[x + w / 2 + 14, y - h + 8], [x + w / 2 - 14, y - 21]], 2);
    s += [x + 22, x + 42, x + w - 42, x + w - 22].map((c) => circ(c, y - 6, 8.5, INK, 1) + circ(c, y - 6, 3.6, PAPER)).join("");
    return s;
  }
  const ladder = (x, top, bot) => line([[x, top], [x, bot]], 3) + line([[x + 13, top], [x + 13, bot]], 3) + Array.from({ length: Math.floor((bot - top) / 9) }, (_, i) => line([[x, top + 5 + i * 9], [x + 13, top + 5 + i * 9]], 2.2)).join("");
  const mast = (x, y) => rect(x - 3, y - 14, 6, G - y + 14) + line([[x, y - 8], [x + 34, y - 8]], 3.4) + line([[x, y + 14], [x + 30, y - 7]], 2) + line([[x + 30, y - 8], [x + 30, y]], 4.6);
  const wire = (y) => line([[0, y], [W, y]], 2.4) + line([[0, y - 13], [W, y - 13]], 1.4) + [40, 100, 160, 220, 280, 340].map((x) => line([[x, y - 13], [x, y]], 1.1)).join("");
  // 餐廳屋頂與排油煙的管子
  const tiles = (y) => rect(0, y, W, 170 - y) + [y + 8, y + 16].map((v) => line([[0, v], [W, v]], 1.2, PAPER)).join("");
  const hood = (x, gy, open = true) => rect(x - 21, gy - 40, 42, 40, PAPER, 3) + [gy - 30, gy - 10].map((y) => line([[x - 20, y], [x + 20, y]], 1.6)).join("") + rect(x - 25, gy - 46, 50, 8) + (open ? rot(-62, x + 25, gy - 46, rect(x + 25, gy - 51, 46, 6, RED, 2)) : "");
  // 管子剖面：越下面越窄，最底下是廚房的爐子
  function duct() {
    const top = K.tall ? K.SKY : 8;
    return rect(0, top, W, 170 - top, INK) + poly([[132, top], [228, top], [228, -62], [207, 6], [207, 72], [153, 72], [153, 6], [132, -62]], PAPER) + [[118, -190], [112, -120], [110, -60], [126, 10], [128, 60]].map(([x, y]) => line([[x - 74, y], [x - 6, y]], 1.4, PAPER) + line([[W - x + 6, y], [W - x + 74, y]], 1.4, PAPER)).join("") +
      [[138, -170, 26], [221, -130, 34], [139, -84, 22], [219, -62, 18], [158, 14, 24], [202, 28, 26]].map(([x, y, l]) => move("sway", path(`M${x - 3} ${y} q3 ${l} 3 ${l} q0 0 3 ${-l} Z`, INK), x, y)).join("") + poly([[153, 72], [207, 72], [250, 94], [110, 94]], PAPER, 3) + rect(60, 94, 240, 72, PAPER) + rect(126, 134, 108, 30, INK) + [150, 180, 210].map((x) => rect(x - 11, 130, 22, 5)).join("");
  }
  // 小船（朝右）；d 是吃水深度
  const skiff = (x, y, k = 1, d = 0) => at(x, y, k, path(`M-62 ${-20 + d} L56 ${-20 + d} Q74 ${-24 + d} 82 ${-32 + d} Q76 ${-2} 52 6 L-48 6 Q-60 0 -62 ${-20 + d} Z`, PAPER, 3) + line([[-56, -13 + d], [66, -13 + d]], 1.8));
  const gear = (x, y, r = 12, fill = INK) => Array.from({ length: 8 }, (_, i) => rot(i * 45, x, y, rect(x - 3, y - r - 4, 6, 7, fill, fill === INK ? 0 : 1.6))).join("") + circ(x, y, r, fill, 1.6) + circ(x, y, r * 0.38, PAPER, 1.4);
  const scrap = (x, y, k = 1) => at(x, y, k, line([[-44, -4], [10, -34]], 8) + line([[-44, -4], [10, -34]], 1.6, PAPER) + line([[-12, -4], [38, -26]], 7, RED) + gear(-20, -13, 12) + gear(14, -14, 13) + gear(-2, -34, 10) + rect(24, -16, 26, 16, PAPER, 2.6) + line([[28, -8], [46, -8]], 1.6));
  const bucket = (x, y, k = 1) => at(x, y, k, poly([[-13, -24], [13, -24], [9, 0], [-9, 0]], RED, 2.4) + path("M-13 -24 Q0 -42 13 -24", "none", 2.2));
  // 快車車廂裡：右邊是車門，左邊是前一節
  function carriage(open = false) {
    const top = K.tall ? K.SKY : 8;
    let s = plankWall() + rect(0, top, W, 30, INK) + line([[0, top + 36], [W, top + 36]], 3) + floorBoards();
    s += rect(204, -24, 72, G + 24, INK) + rect(210, -18, 60, G + 18, PAPER, 2) + rect(219, -4, 42, 66, INK) + rect(223, 0, 34, 58, PAPER) + (open ? "" : [10, 20, 30].map((y) => line([[224, y], [256, y]], 1.2)).join("") + poly([[223, 58], [223, 42], [240, 34], [257, 44], [257, 58]], INK)) + rect(258, 78, 7, 18, RED, 1.6);
    return s + rect(78, -14, 44, 92, INK) + rect(83, -9, 34, 82, PAPER) + [22, 150, 182, 300, 334].map((x) => line([[x, top + 36], [x, top + 62]], 2) + `<ellipse cx="${x}" cy="${top + 69}" rx="7" ry="8" fill="none" stroke="${INK}" stroke-width="3"/>`).map((g, i) => move("sway", g, [22, 150, 182, 300, 334][i], top + 36)).join("");
  }
  const capHat = (x, gy = G) => rect(x - 10, gy - 72, 20, 9, INK) + rect(x - 10, gy - 66, 20, 3, RED) + rect(x + 6, gy - 64, 10, 3);
  const slope = () => path("M0 162 L0 104 Q90 74 190 96 T360 84 L360 162 Z", PAPER, 3) + [[84, 104], [112, 124], [146, 108], [176, 128], [206, 112], [238, 130], [262, 106], [100, 144], [160, 146], [222, 148], [274, 142]].map(([x, y]) => move("sway", [-18, 0, 18].map((a) => rot(a, x, y, line([[x, y], [x, y - 9]], 2))).join(""), x, y)).join("");

  Object.assign(S, {
    "cliff_selfie:step1": () => seaSky(268) + cliffTop(240, 112) + person(92, "stand", { ground: 112 }) + person(114, "phone", { ground: 112 }) + person(158, "stand", { ground: 112 }) + railing(180, 206, 112),
    // 手機特寫：站在哪裡是第一題的答案，只看得到螢幕
    "cliff_selfie:step2": () => skyHatch(8, 150) + K.water(118, 0, W, 162) + poly([[96, -92], [264, -92], [264, 116], [96, 116]], INK, 6) + `<svg x="104" y="-78" width="152" height="176" viewBox="0 0 152 176">` + rect(0, 0, 152, 176, PAPER) + [8, 16, 24, 32, 40, 48, 56, 64, 72, 80].map((y) => line([[0, y], [152, y]], 1.2)).join("") + circ(112, 70, 27, PAPER) + circ(112, 70, 17, RED, 2.4) + rect(0, 92, 152, 90, INK) + [104, 118, 132, 146, 160].map((y, j) => [0, 1, 2, 3, 4].map((i) => path(`M${i * 34 + (j % 2) * 14} ${y} q5 -6 10 0 t10 0`, "none", 1.6, PAPER)).join("")).join("") + path("M-8 178 L-8 118 Q10 88 44 92 Q84 96 92 178 Z", INK, 3, PAPER) + circ(40, 60, 29, INK, 0) + `<circle cx="40" cy="60" r="29" fill="none" stroke="${PAPER}" stroke-width="3"/>` + `</svg>` + circ(180, 107, 5, PAPER) + circ(180, -85, 2, PAPER) + path("M236 162 L262 96 Q270 80 280 88 L276 108 L292 162 Z", PAPER, 3) + path("M124 162 L98 100 Q90 82 80 90 L84 110 L68 162 Z", PAPER, 3),
    "cliff_selfie:end": () => skyHatch(8, 112) + sun(268, -70, 16) + K.water(126, 0, W, 162) + K.shrink(.7, poly([[0, 200], [0, 4], [150, 4], [160, 12], [148, 30], [156, 62], [142, 92], [150, 128], [138, 200]], INK) + [[20, 22, 70, 20], [84, 36, 132, 34], [30, 62, 96, 60], [70, 90, 128, 88], [20, 112, 80, 110]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.6, PAPER)).join("") + railing(114, 140, 4) + person(92, "panic", { ground: 4 }) + rot(128, 214, 48, person(214, "fly", { ground: 78 })) + K.droppedPhone(250, 10, 30) + [[196, 2, 196, -16], [212, -2, 212, -24], [228, 4, 228, -10]].map(([a, b, c, d]) => line([[a, b], [c, d]], 2.8)).join("")),

    "p01_copper_theft:step1": () => skyHatch() + sun(90, -70, 15) + pines([20, 44, 330, 350], G, 34) + pylon(206, G, -128, 32) + ground() + person(118, "stand") + person(146, "urge") + shears(100, G - 6, -8, 0.8) + tallGrass([84, 104, 132, 162, 182, 214, 238, 262, 280]),
    // 只看得到塔頂：怎麼上來的看不出來
    "p01_copper_theft:step2": () => skyHatch(8, 170) + sun(96, -80, 15) + rect(0, 60, W, 12) + line([[0, 66], [W, 66]], 1.4, PAPER) + [0, 1, 2, 3, 4, 5].map((i) => line([[i * 64, 72], [i * 64 + 32, 128]], 4) + line([[i * 64 + 32, 128], [i * 64 + 64, 72]], 4)).join("") + rect(0, 126, W, 9) + rect(228, -64, 9, 124) + [-46, -30, -14, 2, 18, 34].map((y) => `<ellipse cx="232.5" cy="${y}" rx="17" ry="6.5" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>`).join("") + path("M-10 -96 Q120 -56 232 -70 T380 -92", "none", 15) + path("M-10 -96 Q120 -56 232 -70 T380 -92", "none", 9, RED) + shears(136, 48, -14, 1.35) + person(268, "stand", { ground: 60 }),
    "p01_copper_theft:end": () => skyHatch() + K.moon(94, -92) + pylon(206, G, -4, 30) + ground() + burst(164, 24, 26, 12, 12, RED) + burst(164, 24, 13, 6, 10, PAPER) + rot(-70, 122, 52, person(122, "fly", { ground: 82 })) + shears(98, 92, 60, 0.6) + [[40, 104, 26], [284, 104, 26]].map(([x, y, w]) => rect(x, y, w, G - y, INK) + poly([[x - 4, y], [x + w / 2, y - 13], [x + w + 4, y]]) + `<rect x="${x + 6}" y="${y + 10}" width="8" height="9" fill="none" stroke="${PAPER}" stroke-width="1.4"/>`).join("") + person(258, "panic"),

    "p05_train_roof_fare:step1": () => skyHatch() + sun(92, -60, 15) + mast(84, -8) + wire(-8) + K.rails() + boxcar(166, G + 2, 152, 78) + ladder(170, G - 72, G - 14) + person(108, "stand", { ground: 146 }) + person(136, "urge", { ground: 146 }),
    // 玩家不畫出來：躲在哪裡是第一題的答案
    "p05_train_roof_fare:step2": () => skyHatch() + K.moon(92, -110) + mast(270, -14) + wire(-14) + K.rails() + boxcar(-30, G + 2, 172, 78) + boxcar(206, G + 2, 190, 56) + rect(140, G - 14, 68, 6) + person(172, "urge", { ground: 150 }),
    "p05_train_roof_fare:end": () => skyHatch() + K.moon(92, -110) + wire(20) + K.rails() + K.shrink(.72, mast(84, -26) + boxcar(100, G + 2, 270, 78) + ladder(104, G - 72, G - 14) + burst(196, -20, 30, 14, 12, RED) + burst(196, -20, 15, 7, 10, PAPER) + rot(-24, 184, 34, person(184, "fly", { ground: 56 })) + person(84, "panic", { ground: 156 }), 320),

    "p06_chimney_burglar:step1": () => skyHatch(8, 118) + K.moon(92, -110) + stars([[140, -80], [200, -140], [256, -60], [116, -30]]) + rect(84, 96, 26, 22, INK) + rect(256, 84, 34, 34, INK) + tiles(118) + hood(212, 118) + person(148, "stand", { ground: 118 }) + coil(118, 118, 0.6),
    "p06_chimney_burglar:step2": () => duct(),
    "p06_chimney_burglar:end": () => duct() + person(180, "stand", { ground: 48 }) + line([[179, 2], [170, -20], [174, -46]], 7) + line([[181, 2], [190, -20], [186, -46]], 7) + rect(156, 128, 48, 5) + rect(160, 116, 40, 13, RED, 2) + person(98, "panic", { ground: 166 }) + rect(89, 91, 18, 13, PAPER, 2) + [[146, 108], [214, 106], [234, 122]].map(([x, y]) => path(`M${x} ${y} q-7 -6 0 -12 t0 -12`, "none", 2.4)).join(""),

    "p08_scrap_boat:step1": () => skyHatch(8, 112) + sun(278, -30, 15) + rect(-10, 40, 82, 78) + poly([[-10, 40], [-10, 18], [18, 40], [18, 18], [45, 40], [45, 18], [72, 40]]) + [2, 26, 50].map((x) => rect(x, 60, 12, 16, PAPER)).join("") + K.water(126, 0, W, 162) + skiff(246, 138, 0.68) + rect(0, 118, 184, 9) + [90, 130, 174].map((x) => rect(x, 126, 7, 36)).join("") + scrap(146, 118, 0.78) + person(92, "stand", { ground: 118 }),
    // 只畫水桶和船頭：船上裝多少是第一題的答案
    "p08_scrap_boat:step2": () => skyHatch(8, 84) + sun(92, -60, 15) + path("M0 88 L0 76 Q60 68 120 78 T240 74 T360 78 L360 88 Z", INK) + K.water(86, 0, W, 170) + at(258, 98, 0.62, path("M-58 -14 L40 -14 Q58 -18 66 -26 Q58 -2 40 4 L-50 4 Z", INK, 2, PAPER) + poly([[-14, -14], [-6, -34], [22, -34], [30, -14]], PAPER, 2.6)) + [[196, 104, 26], [180, 112, 34]].map(([x, y, w]) => path(`M${x} ${y} q${w / 4} -9 ${w / 2} 0 t${w / 2} 0`, "none", 2.6, PAPER)).join("") + path("M40 172 L92 128 Q180 108 268 128 L320 172 Z", PAPER, 4) + path("M74 172 L108 138 Q180 122 252 138 L286 172 Z", INK) + path("M92 158 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0", "none", 1.8, PAPER) + bucket(180, 158, 1.15),
    "p08_scrap_boat:end": () => skyHatch(8, 84) + sun(92, -90, 15) + path("M0 62 L0 50 Q60 42 120 52 T240 48 T360 52 L360 62 Z", INK) + K.water(60, 0, W, 170) + rot(-62, 196, 60, skiff(190, 74, 0.8)) + path("M150 78 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0", "none", 2.4, PAPER) + rect(150, 82, 84, 26, INK) + line([[124, 74], [118, 52]], 9, PAPER) + line([[124, 76], [118, 54]], 6.4) + bucket(258, 74, 0.7) + [[112, 118, 9], [234, 128, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="${PAPER}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="3" fill="${PAPER}"/>`).join("") + line([[158, 140], [204, 118]], 7, PAPER) + [[176, 108], [186, 100], [172, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="${PAPER}" stroke-width="1.6"/>`).join(""),

    "p13_train_jump_fare:step1": () => carriage() + mini100(100, 72, "stand") + person(148, "stand") + person(184, "urge"),
    // 只畫窗外的草坡：車門有沒有打開是第一題的答案
    "p13_train_jump_fare:step2": () => { const top = K.tall ? K.SKY : 8; return skyHatch(8, 100) + sun(262, -70, 15) + slope() + rect(0, top, 74, 390) + rect(286, top, 80, 390) + rect(0, top, W, 58) + rect(0, 154, W, 20) + line([[80, top + 58], [80, 154], [280, 154], [280, top + 58], [80, top + 58]], 3, PAPER) + line([[80, top + 64], [280, top + 64]], 1.2); },
    "p13_train_jump_fare:end": () => skyHatch(8, 70) + sun(92, -90, 15) + poly([[0, 170], [0, 66], [360, 66], [360, 170]], PAPER, 3) + rect(150, -46, 220, 104) + line([[156, -30], [360, -30]], 1.8, PAPER) + [164, 300].map((x) => rect(x, -18, 40, 34, PAPER)).join("") + rect(226, -18, 46, 76, PAPER) + person(250, "panic", { ground: 56 }) + [178, 214, 292, 328].map((x) => circ(x, 60, 10, INK, 1.5) + circ(x, 60, 4, PAPER)).join("") + rect(0, 68, W, 5) + [[92, 88, 18], [240, 100, 18], [262, 150, 16], [96, 150, 14], [210, 84, 14]].map(([x, y]) => [-18, 0, 18].map((a) => rot(a, x, y, line([[x, y], [x, y - 9]], 2))).join("")).join("") + rot(-128, 148, 104, person(148, "fly", { ground: 132 })) + [[204, 96, 188, 108], [212, 110, 194, 118], [196, 84, 180, 98]].map(([a, b, c, d]) => line([[a, b], [c, d]], 2.8)).join("") + poly([[92, 134], [102, 120], [120, 122], [126, 136]], INK),
  });
  function mini100(x, gy, pose) { return at(x, gy, 0.72, person(0, pose, { ground: 0 }) + capHat(0, 0)); }

  // ==== 第五批：提款機、吸塵器、鐵槽閥門、塑膠袋、沙灘、保險箱 ====
  const atm = (x, gy, k = 1) => at(x, gy, k, rect(-20, -66, 40, 66, INK, 1.5, PAPER) + rect(-20, -66, 40, 10, RED, 2) + rect(-13, -51, 26, 17, PAPER) + [-9, -2, 5].map((d) => [-28, -22].map((y) => rect(d, y, 4, 3, PAPER)).join("")).join("") + line([[-12, -12], [12, -12]], 3, PAPER));
  const vacuum = (x, gy, k = 1) => at(x, gy, k, path("M-20 -10 L-20 -34 Q0 -50 20 -34 L20 -10 Z", RED, 2.6) + rect(-22, -24, 44, 6) + rect(-9, -50, 18, 8) + circ(-13, -6, 6) + circ(13, -6, 6) + path("M20 -28 Q44 -34 40 -10 Q38 2 58 -2", "none", 5));
  const flames = (x, y, k = 1) => at(x, y, k, path("M-30 0 Q-44 -28 -22 -52 Q-20 -36 -10 -34 Q-14 -66 8 -86 Q6 -58 22 -48 Q28 -58 26 -66 Q46 -34 30 0 Z", RED, 3) + path("M-14 0 Q-20 -18 -6 -32 Q-2 -20 4 -18 Q6 -30 10 -36 Q22 -16 14 0 Z", PAPER, 2));
  const bagGas = (x, gy, k = 1) => at(x, gy, k, path("M-13 -30 L-16 -4 Q0 4 16 -4 L13 -30 Q0 -22 -13 -30 Z", PAPER, 2.4) + path("M-15 -14 L-16 -4 Q0 4 16 -4 L15 -14 Q0 -10 -15 -14 Z", RED, 1.6) + path("M-13 -30 Q-12 -46 -5 -30 M5 -30 Q12 -46 13 -30", "none", 2.4));
  // 大鐵槽：頂在 top，上面是銅閥門（valve 可省）
  const vat = (x0, x1, top, valve = true) => rect(x0, top, x1 - x0, G - top, PAPER, 3.4) + rect(x0 - 5, top - 5, x1 - x0 + 10, 9) + [0.34, 0.67].map((t) => line([[x0, top + (G - top) * t], [x1, top + (G - top) * t]], 3)).join("") + Array.from({ length: 5 }, (_, i) => line([[x1 - 6 - i * 6, top + 8], [x1 - 6 - i * 6, G - 3]], 1.3)).join("") + (valve ? brass((x0 + x1) / 2 + 22, top - 5, 0.5) : "");
  const brass = (x, y, k = 1) => at(x, y, k, rect(-26, -10, 52, 10, INK, 1.4, PAPER) + rect(-12, -36, 24, 26, K.BRASS, 3) + rect(-34, -32, 22, 16, K.BRASS, 3) + rect(-4, -54, 8, 18) + rect(-26, -62, 52, 10, K.BRASS, 3) + [-19, 0, 19].map((d) => rect(d - 5, -17, 10, 8, PAPER, 2)).join(""));
  const works = () => rect(262, 70, 110, 70) + poly([[262, 70], [262, 48], [290, 70], [290, 48], [318, 70], [318, 48], [346, 70]]) + rect(270, 6, 12, 60) + [276, 300, 324].map((x) => rect(x, 90, 13, 16, PAPER)).join("");
  const spanner = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + rect(-34, -4, 62, 8, INK, 1.2, PAPER) + path("M26 -10 L42 -12 L42 -4 L34 -4 L34 4 L42 4 L42 12 L26 10 Z", INK, 1.2, PAPER) + "</g>";
  // 保險箱；cut 是切到哪裡（0～1）
  const safe = (x, gy, k = 1, cut = 0) => at(x, gy, k, rect(-30, -62, 60, 58, INK, 1.6, PAPER) + rect(-24, -56, 48, 46, INK, 2, PAPER) + circ(-6, -33, 9, PAPER) + [0, 60, 120].map((a) => rot(a, -6, -33, line([[-14, -33], [2, -33]], 2.4))).join("") + rect(10, -42, 5, 18, RED, 1.6) + rect(-26, -4, 12, 5) + rect(14, -4, 12, 5) + (cut ? line([[24, -56], [24, -56 + 46 * cut]], 4.4, PAPER) + line([[24, -56], [24, -56 + 46 * cut]], 1.8, RED) : ""));
  const grinder = (x, y, a = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` + rect(10, -8, 46, 16, RED, 2.6) + rect(56, -5, 12, 10) + rect(18, -20, 7, 13) + circ(0, 0, 17, PAPER, 3) + circ(0, 0, 5) + path("M4 -20 A20 20 0 0 1 20 4 L10 4 L4 -8 Z", INK) + "</g>";
  const bedroom = () => plankWall() + floorBoards() + rect(236, -34, 56, 56, PAPER, 3.4) + line([[264, -34], [264, 22]], 2.6) + line([[236, -6], [292, -6]], 2.6);
  const bedSide = (x0, x1) => rect(x0, 78, 9, G - 78) + rect(x1 - 7, 98, 7, G - 98) + rect(x0 + 6, 108, x1 - x0 - 10, 15, PAPER, 3) + rect(x0 + 6, 122, x1 - x0 - 10, 6, RED, 2) + rect(x0 + 12, 98, 26, 11, PAPER, 2.4);
  const parkSign = (x, gy = G) => rect(x - 2.5, gy - 58, 5, 58) + rect(x - 13, gy - 84, 26, 28, PAPER, 3) + path(`M${x - 5} ${gy - 62} L${x - 5} ${gy - 78} L${x + 1} ${gy - 78} Q${x + 7} ${gy - 78} ${x + 7} ${gy - 73.5} Q${x + 7} ${gy - 69} ${x + 1} ${gy - 69} L${x - 5} ${gy - 69}`, "none", 3.4, RED).replace(/stroke="[^"]*"/, `stroke="${RED}"`);
  const tent = (x, gy) => poly([[x - 26, gy], [x, gy - 34], [x + 26, gy]], PAPER, 3) + poly([[x - 7, gy], [x, gy - 22], [x + 7, gy]], INK);

  Object.assign(S, {
    "p02_atm_drag:step1": () => skyHatch() + K.moon(92, -110) + rect(196, 20, 180, G - 20, PAPER, 3) + rect(190, 12, 190, 16, RED, 3) + rect(206, 44, 60, 60, INK) + poly([[206, 104], [214, 78], [226, 92], [238, 70], [250, 94], [266, 82], [266, 104]], PAPER, 1.6) + rect(278, 44, 60, 96, INK) + street() + pickup(66, G) + atm(222, G, 0.9) + person(262, "stand"),
    // 從擋風玻璃看出去：車後面怎麼載是第一題的答案
    "p02_atm_drag:step2": () => { const top = K.tall ? K.SKY : 8; return skyHatch(8, 90) + K.moon(96, -60) + rect(0, 40, 128, 60) + rect(236, 40, 140, 60) + [84, 104].map((x) => rect(x, 52, 9, 12, PAPER)).join("") + poly([[150, 90], [212, 90], [330, 176], [30, 176]], PAPER, 3) + poly([[214, 90], [360, 90], [360, 122], [258, 122]], PAPER, 3) + [[181, 94, 6], [181, 108, 9]].map(([x, y, h]) => rect(x - 2, y, 4, h)).join("") + rect(258, 0, 5, 92) + rect(236, -34, 50, 36, RED, 3) + line([[246, -8], [246, -17], [268, -17]], 4.6, PAPER) + poly([[266, -26], [280, -17], [266, -8]], PAPER, 0) + rect(0, top, 74, 400) + rect(290, top, 80, 400) + rect(0, top, W, 60) + rect(116, top + 66, 128, 44, PAPER, 5) + rect(124, top + 74, 112, 28, INK) + burst(180, top + 88, 13, 6, 10, RED) + poly([[0, 176], [0, 146], [70, 134], [290, 134], [360, 146], [360, 176]], INK) + `<path d="M130 176 A52 46 0 0 1 234 176" fill="none" stroke="${PAPER}" stroke-width="14"/><path d="M130 176 A52 46 0 0 1 234 176" fill="none" stroke="${INK}" stroke-width="8"/>`; },
    "p02_atm_drag:end": () => skyHatch() + K.moon(92, -110) + rect(266, 10, 120, G - 10) + [284, 312].map((x) => [28, 62].map((y) => rect(x, y, 14, 18, PAPER)).join("")).join("") + street() + rot(12, 200, 110, pickup(148, G - 6)) + burst(146, 92, 40, 20, 13, RED) + burst(146, 92, 22, 11, 11, PAPER) + rot(-24, 128, 96, atm(126, G - 8, 1.05)) + rot(40, 218, 20, person(218, "fly", { ground: 50 })) + [[78, 84, 98, 86], [74, 100, 96, 100], [78, 116, 98, 113]].map(([a, b, c, d]) => line([[a, b], [c, d]], 3)).join(""),

    "p03_vacuum_gas:step1": () => plankWall() + rect(0, 8, W, 14) + floorBoards() + K.car(218) + vacuum(108, G, 0.9) + person(82, "stand") + coil(160, G, 0.75),
    // 只畫桶子和壞掉的燈：汽油怎麼出來的是第一題的答案
    "p03_vacuum_gas:step2": () => rect(0, K.tall ? K.SKY : 8, W, 400, INK) + line([[180, K.tall ? K.SKY : 8], [180, -96]], 3, PAPER) + poly([[160, -78], [168, -98], [192, -98], [200, -78]], PAPER, 2) + path("M172 -78 Q170 -58 180 -56 Q190 -58 188 -78 Z", INK, 2.4, PAPER) + line([[176, -74], [182, -68], [178, -62]], 1.8, PAPER) + rect(0, 140, W, 40, PAPER) + poly([[128, 62], [232, 62], [220, 152], [140, 152]], PAPER, 4) + poly([[133, 100], [227, 100], [220, 152], [140, 152]], RED, 3) + `<ellipse cx="180" cy="62" rx="52" ry="11" fill="${INK}" stroke="${PAPER}" stroke-width="3.4"/>` + move("rise", [0, 26, 52].map((d) => path(`M180 ${-30 + d} q-8 13 0 16 q8 -3 0 -16 Z`, RED, 1.8, PAPER)).join(""), 180, 0) + path("M128 62 Q180 2 232 62", "none", 2.4, PAPER).replace(/stroke="[^"]*"/, `stroke="${PAPER}"`),
    "p03_vacuum_gas:end": () => skyHatch() + K.moon(92, -110) + ground() + poly([[150, G], [150, 40], [290, 40], [290, G]], PAPER, 3) + rect(140, 28, 160, 14) + rect(164, 56, 112, 84, INK) + burst(212, 92, 66, 34, 16, RED) + burst(212, 92, 34, 17, 13, PAPER) + vacuum(204, 116, 0.7) + rot(-28, 118, 10, rect(100, -22, 40, 62, PAPER, 3) + line([[108, 8], [132, 8]], 2.4) + circ(132, 14, 2.6)) + rot(-60, 100, 70, person(100, "fly", { ground: 98 })),

    "p10_tank_valve:step1": () => skyHatch() + sun(92, -70, 15) + works() + vat(122, 250, 40) + ladder(130, 36, G) + ground() + person(160, "stand", { ground: 35 }) + spanner(196, 32, -4, 0.5) + tallGrass([84, 104, 268, 286]),
    "p10_tank_valve:step2": () => skyHatch(8, 110) + rect(0, 108, W, 70, PAPER, 4) + [20, 70, 120, 240, 290, 340].map((x) => circ(x, 126, 4.4)).join("") + line([[0, 146], [W, 146]], 2) + brass(190, 110, 1.75) + spanner(112, 98, -8, 1.2) + move("sway", [[248, 84], [262, 96], [256, 70]].map(([x, y]) => path(`M${x} ${y} q9 -7 18 0 t18 0`, "none", 2.4)).join(""), 250, 90) + rect(228, 122, 44, 22, PAPER, 2.4) + [128, 134].map((y) => line([[234, y], [252, y + 1]], 1.4)).join(""),
    "p10_tank_valve:end": () => skyHatch() + sun(268, -90, 15) + works() + vat(148, 262, 48, false) + ground() + [[206, 26, 20], [186, 8, 17], [222, -2, 22], [198, -26, 18], [226, -42, 20]].map(([x, y, r]) => circ(x, y, r, PAPER, 3)).join("") + [[206, 26], [222, -2], [226, -42]].map(([x, y]) => path(`M${x - 9} ${y} q5 -7 10 0 t10 0`, "none", 1.8)).join("") + rot(24, 160, -44, brass(160, -26, 0.62)) + rot(-118, 114, 74, person(114, "fly", { ground: 102 })) + [[106, 26, 106, 8], [120, 30, 120, 6], [134, 26, 134, 12]].map(([a, b, c, d]) => line([[a, b], [c, d]], 2.8)).join("") + spanner(92, 34, 60, 0.5),

    "p11_gas_bag:step1": () => nightStation() + ground() + canopy(34) + pump(206) + K.car(110) + person(238, "stand") + gasCan(262, G, 0.55),
    // 只畫車頭前面的路：汽油裝在哪裡是第一題的答案
    "p11_gas_bag:step2": () => { const top = K.tall ? K.SKY : 8; return skyHatch(8, 80) + K.moon(236, -100) + path("M0 84 L0 62 Q80 44 160 64 T360 56 L360 84 Z", INK) + poly([[168, 82], [192, 82], [330, 176], [30, 176]], PAPER, 3) + [[86, 6], [100, 10]].map(([y, h]) => rect(178, y, 4, h)).join("") + rect(0, top, 74, 400) + rect(290, top, 80, 400) + rect(0, top, W, 40) + poly([[0, 176], [0, 132], [74, 120], [286, 120], [360, 132], [360, 176]], INK) + `<path d="M92 176 A46 42 0 0 1 184 176" fill="none" stroke="${PAPER}" stroke-width="14"/><path d="M92 176 A46 42 0 0 1 184 176" fill="none" stroke="${INK}" stroke-width="8"/>` + rot(-8, 236, 112, rect(222, 92, 28, 40, RED, 3) + rect(222, 92, 28, 11, PAPER, 2.4) + [228, 235, 242].map((x) => rect(x - 2.4, 80, 5, 13, PAPER, 1.8)).join("")); },
    "p11_gas_bag:end": () => skyHatch() + K.moon(92, -110) + pines([24, 330, 350], G, 36) + street() + K.car(186) + flames(146, 116, 1.05) + flames(196, 98, 1.25) + flames(236, 116, 0.8) + bagGas(100, G, 0.75) + [[130, -10], [168, -46], [220, -30], [250, 6]].map(([x, y]) => rect(x, y, 5, 5, RED, 1.2)).join("") + rot(-70, 100, 60, person(100, "fly", { ground: 88 })),

    "p14_tide_park:step1": () => skyHatch(8, 112) + sun(262, 30, 16) + K.water(112, 200, W, 170) + path("M-6 176 L-6 116 L150 116 Q200 122 214 140 T236 176 Z", PAPER, 3.4) + [[96, 146], [140, 152], [176, 144], [120, 134]].map(([x, y]) => line([[x, y], [x + 12, y - 1]], 1.6)).join("") + parkSign(88, 118) + tent(178, 130) + person(118, "stand", { ground: 128 }) + person(140, "urge", { ground: 128 }),
    "p14_tide_park:step2": () => { const top = K.tall ? K.SKY : 8; return skyHatch(8, 76) + K.moon(116, -96) + K.water(66, 0, W, 180) + path("M74 80 q14 -16 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0", "none", 3, PAPER).replace(/stroke="[^"]*"/, `stroke="${PAPER}"`) + rect(0, top, 74, 400) + rect(288, top, 80, 400) + rect(0, top, W, 60) + rect(0, 122, W, 60) + `<rect x="78" y="${top + 62}" width="206" height="${122 - top - 64}" rx="16" fill="none" stroke="${PAPER}" stroke-width="3"/>` + rect(112, 88, 56, 48, RED, 3.4) + rect(122, 108, 36, 20, PAPER, 2.4) + path("M124 88 Q140 66 156 88", "none", 4) + rect(188, 104, 62, 32, PAPER, 3) + [196, 206, 216, 226, 236].map((x) => line([[x, 106], [x, 134]], 1.6)).join(""); },
    "p14_tide_park:end": () => skyHatch(8, 92) + K.moon(92, -110) + rot(-16, 190, 82, K.car(190, 112)) + K.water(92, 0, W, 176) + path("M96 94 q12 -14 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0", "none", 3, PAPER).replace(/stroke="[^"]*"/, `stroke="${PAPER}"`) + rect(98, 72, 22, 20, RED, 2.6) + [[150, 26], [220, 20], [236, 36]].map(([x, y]) => circ(x, y, 3.4, PAPER, 1.8)).join("") + rect(262, 84, 24, 8, PAPER, 2) + person(274, "panic", { ground: 86 }),

    "p16_safe_bed:step1": () => bedroom() + bedSide(74, 160) + safe(214, G, 0.95) + person(180, "stand") + grinder(256, G - 11, 0, 0.62),
    // 只畫保險箱的門：放在哪裡切是第一題的答案
    "p16_safe_bed:step2": () => plankWall() + safe(170, 172, 3.3, 0.9) + grinder(262, 118, 24, 1.25) + move("flicker", [[-14, -16], [-20, -4], [-10, -28], [4, -32], [-26, -20]].map(([dx, dy]) => line([[250 + dx, 116 + dy], [250 + dx * 1.7, 116 + dy * 1.7]], 3.2, RED)).join(""), 250, 116),
    "p16_safe_bed:end": () => bedroom() + bedSide(110, 254) + burst(184, 62, 74, 40, 18, RED) + burst(184, 62, 40, 21, 14, PAPER) + safe(180, 106, 0.95) + rot(38, 246, 26, rect(228, 2, 36, 40, INK, 2, PAPER) + circ(244, 22, 6, PAPER)) + rot(-64, 104, 30, person(104, "fly", { ground: 58 })) + [[126, 100], [232, 102]].map(([x, y]) => path(`M${x} ${y} q8 -4 0 -8 q-8 -4 0 -8 q8 -4 0 -8 q-8 -4 0 -8`, "none", 2.6)).join("") + grinder(258, -36, 40, 0.55),
  });

  // ==== 最後兩案：坐木桶過瀑布、承重柱 ====
  const barrel = (x, gy, k = 1) => at(x, gy, k, path("M-20 0 Q-30 -36 -20 -72 L20 -72 Q30 -36 20 0 Z", PAPER, 3.4) + [-11, 0, 11].map((d) => path(`M${d} -1 Q${d * 1.5} -36 ${d} -71`, "none", 1.6)).join("") + [[-62, 23], [-36, 26.5], [-10, 23]].map(([y, w]) => rect(-w, y - 3.5, w * 2, 7)).join(""));
  const anvil = (x, gy, k = 1, fill = INK) => at(x, gy, k, path("M-16 0 L-13 -7 L-7 -10 L-7 -17 Q-22 -18 -32 -29 L20 -29 L20 -18 Q9 -17 8 -10 L13 -7 L16 0 Z", fill, 2.4, fill === INK ? PAPER : INK));
  // 瀑布：右邊的岩壁往下掉，水是黑底白線
  const falls = (x0, x1, top, bot) => rect(x0, top, x1 - x0, bot - top) + Array.from({ length: Math.floor((x1 - x0) / 9) }, (_, i) => line([[x0 + 5 + i * 9, top + 6 + (i % 3) * 9], [x0 + 5 + i * 9, bot - 4 - (i % 4) * 8]], i % 2 ? 2.4 : 1.4, PAPER)).join("");
  const mist = (pts) => pts.map(([x, y, r]) => circ(x, y, r, PAPER, 2.8)).join("");
  const factory = () => { const t = K.tall ? K.SKY : 8; return plankWall() + rect(0, t, W, -46 - t) + line([[0, -56], [W, -56]], 2, PAPER) + [96, 264].map((x) => rect(x - 24, -6, 48, 62, PAPER, 3.4) + line([[x, -6], [x, 56]], 2.4) + line([[x - 24, 25], [x + 24, 25]], 2.4)).join("") + ground(); };

  Object.assign(S, {
    "x05_niagara_barrel:step1": () => skyHatch(8, 112) + sun(268, -70, 16) + pines([20, 44, 324, 348], G, 50) + ground() + barrel(190, G, 1.2) + person(112, "stand") + anvil(256, G, 0.8) + rect(82, G - 9, 22, 9, RED, 2) + rect(86, G - 17, 18, 8, PAPER, 2),
    // 木桶蓋著：桶子裡怎麼弄是第一題的答案
    "x05_niagara_barrel:step2": () => skyHatch(8, 96) + sun(96, -90, 16) + K.water(96, 0, 268, 176) + falls(262, W + 6, 96, 180) + mist([[272, 78, 12], [292, 66, 16], [316, 76, 18], [344, 64, 20]]) + poly([[-6, 180], [-6, 124], [196, 124], [212, 134], [204, 180]], PAPER, 3.6) + [[90, 140], [130, 150], [168, 138]].map(([x, y]) => line([[x, y], [x + 16, y - 1]], 1.8)).join("") + barrel(178, 128, 0.92) + person(92, "stand", { ground: 128 }) + person(126, "urge", { ground: 128 }),
    "x05_niagara_barrel:end": () => skyHatch(8, 60) + sun(96, -120, 16) + falls(136, W + 6, -70, 128) + rect(120, -78, 260, 10, PAPER, 3) + K.water(122, 0, W, 180) + `<g>${rot(18, 190, 40, barrel(190, 70, 1.05))}</g>` + poly([[162, 66], [172, 58], [180, 72], [190, 60], [198, 76], [206, 66], [208, 84], [158, 76]], INK, 2, PAPER) + anvil(184, 128, 0.95, RED) + path("M182 100 Q176 88 184 76", "none", 4, PAPER) + [[136, 88, 40], [232, 82, -30], [240, 42, 60], [126, 48, -20]].map(([x, y, a]) => rot(a, x, y, rect(x - 4, y - 15, 8, 30, PAPER, 2.4))).join("") + mist([[112, 128, 13], [134, 138, 15], [232, 136, 17], [262, 128, 15], [290, 138, 17]]) + person(92, "panic", { ground: 126 }),

    "last_pillar:step1": () => factory() + rect(164, -46, 36, G + 46, PAPER, 4) + [[172, -20, 184, -4], [190, 30, 180, 46], [172, 84, 186, 96]].map(([a, b, c, d]) => line([[a, b], [c, d]], 1.8)).join("") + rect(156, -46, 52, 10) + person(118, "stand") + rot(14, 142, 112, rect(139, 92, 5, 46, PAPER, 2) + rect(129, 82, 25, 13, RED, 2.4)) + rect(238, G - 7, 44, 7) + rect(246, G - 14, 28, 7),
    // 只畫柱子裡面：有沒有頂木頭、從哪裡拆是第一題的答案
    "last_pillar:step2": () => { const t = K.tall ? K.SKY : 8; return rect(0, t, W, 420, INK) + poly([[122, t], [238, t], [238, -30], [226, -18], [232, -4], [128, -8], [134, -20], [122, -30]], PAPER, 3) + poly([[122, 180], [122, 118], [134, 108], [130, 98], [230, 102], [226, 112], [238, 120], [238, 180]], PAPER, 3) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = 132 + i * 14; const c = `stroke="${RED}" stroke-width="7"`; return i === 6 ? `<line x1="${x}" y1="-10" x2="${x}" y2="104" ${c}/>` : `<line x1="${x}" y1="-10" x2="${x}" y2="${30 + (i % 3) * 5}" ${c}/><line x1="${x}" y1="${58 + (i % 2) * 5}" x2="${x}" y2="104" ${c}/>`; }).join("") + `<g transform="translate(176 118) rotate(-6)">` + path("M-70 0 L30 0 L30 12 L-70 5 Z", INK, 2.4, PAPER) + path("M30 -8 L58 -8 L58 20 L30 16 Z", RED, 2.6, PAPER) + "</g>" + line([[128, 128], [140, 136]], 2) + line([[214, 130], [226, 126]], 2); },
    "last_pillar:end": () => skyHatch(8, 128) + sun(96, -110, 15) + ground() + rot(17, 120, 70, rect(40, 46, 150, 26, INK, 2, PAPER) + line([[50, 59], [180, 59]], 1.6, PAPER)) + rot(-19, 250, 62, rect(176, 44, 160, 26, INK, 2, PAPER) + line([[186, 57], [326, 57]], 1.6, PAPER)) + rect(166, 96, 30, G - 96, PAPER, 3.4) + [172, 181, 190].map((x) => `<line x1="${x}" y1="82" x2="${x}" y2="98" stroke="${RED}" stroke-width="4"/>`).join("") + mist([[110, 132, 15], [136, 138, 13], [84, 138, 12], [280, 136, 13]]) + person(238, "panic", { ground: G + 6 }) + [[120, 14, 11], [168, -16, 14], [214, 10, 12], [246, -20, 10]].map(([x, y, r]) => poly([[x - r, y], [x - r * 0.3, y - r], [x + r, y - r * 0.4], [x + r * 0.6, y + r * 0.8]], INK, 2, PAPER)).join(""),
  });

  K.major = { shell, house, drill, letterBox, parcel, door, barrel, anvil, falls, mist, mesas, saguaro, shotgun, storm, bolt, rain, crag, ring, staff, highway, scrub, rocket, flame, cave, bigTree, furrows, barrow, parkSign, tent, tiles, hood, duct, coil, brick, jack, tyre, wrench, underCar, stars, brass, ladder, works, vat, spanner, trestle, cord, canopy, pump, pickup, gasCan, nightStation, carriage, slope, cauldron, feather, gourd, hut, shield, vacuum, bagGas, ice, dog, stick, vest, scarecrow, post, pistol, rifle, balls, chair, seated, pole, cliffTop, railing, mast, wire, boxcar, river, catfish, tie, lawyer, machine, can, corridor, dormDoor, brokenPole, wetRoad, roof, cup, factory, bucket, scrap, skiff, bedroom, bedSide, safe, grinder, camera, counter, lemon, atm, street, pylon, shears }; // 給 woodcut-fate*.js（落選結局）用
  global.WoodcutArt.register(S, {});
})(window);
