/**
 * 落選結局的圖，比較用（2026-12-25）。正式遊戲沒有載入這個檔。
 * 編號＝第一步 × 3 + 第二步；a＝共用下場（換姿勢），b＝照那個結局的文字畫。0 是當年那條，照舊用 end。
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, W, G, line, at, plankWall, skyHatch, floorBoards, ground, person, burst, move } = K;
  const { rot, rect, circ, path, mini, pines, flats, moon } = K;
  const S = {};

  // ---- 共用：外圍留一圈紙色，黑色的人疊在黑色東西上才看得出來 ----
  const halo = (s) => `<g>${s.split(INK).join(PAPER).replace(/stroke-width="7.5"/g, 'stroke-width="12.5"').replace(/r="8"/g, 'r="10.5"')}</g>${s}`;
  const X = (x, y, k = 1) => line([[x - 3.4 * k, y - 3.4 * k], [x + 3.4 * k, y + 3.4 * k]], 1.8 * k, PAPER) + line([[x + 3.4 * k, y - 3.4 * k], [x - 3.4 * k, y + 3.4 * k]], 1.8 * k, PAPER);
  const down = (x, gy = G - 6) => halo(rot(90, x, gy, line([[x, gy - 48], [x, gy - 26]], 7.5) + line([[x, gy - 26], [x - 5, gy]], 7.5) + line([[x, gy - 26], [x + 6, gy - 2]], 7.5) + line([[x, gy - 44], [x - 13, gy - 34]], 7.5) + circ(x, gy - 56, 8))) + X(x + 56, gy);
  const legs = (x, y = G) => halo(line([[x - 4, y], [x - 8, y - 22], [x - 17, y - 32]], 7.5) + line([[x + 4, y], [x + 8, y - 24], [x + 19, y - 28]], 7.5));
  const dash = (d) => path(d, "none", 1.8).replace("/>", ' stroke-dasharray="4 5"/>');
  const drop = (x, y, k = 1, c = PAPER) => at(x, y, k, path("M0 -7 Q6 1 0 5 Q-6 1 0 -7 Z", c, 1.8));
  const stink = (x, y) => [0, 11, 22].map((d) => path(`M${x + d} ${y} q-6 -7 0 -14 t0 -14`, "none", 2.2)).join("");

  // ---- 國王 ----
  const crown = (x, y, k = 1, a = 0) => rot(a, x, y, at(x, y, k, path("M-10 0 L-12 -12 L-5 -6 L0 -15 L5 -6 L12 -12 L10 0 Z", RED, 2)));
  const throne = (x) => rect(x - 24, 48, 48, G - 48) + path(`M${x - 24} 50 Q${x} 18 ${x + 24} 50 Z`, INK) + rect(x - 17, 56, 34, 40, PAPER) + circ(x, 42, 4, PAPER);
  const table = (x, w) => path(`M${x + 4} 107 L${x + w - 4} 107 L${x + w - 4} 124 ${Array.from({ length: (w - 8) / 20 }, () => "q-10 9 -20 0").join(" ")} Z`, PAPER, 2.4) + rect(x, 100, w, 7) + line([[x + 14, 126], [x + 14, G]], 5) + line([[x + w - 14, 126], [x + w - 14, G]], 5);
  const bowl = (x, y, k = 1, full = true) => at(x, y, k, (full ? path("M-9 -8 Q-9 -19 0 -19 Q9 -19 9 -8 Z", PAPER, 2) + path("M-9 -13 Q-4 -17 0 -13 T9 -13", "none", 2.2) : "") + path("M-14 -8 L14 -8 Q12 0 5 0 L-5 0 Q-12 0 -14 -8 Z", INK) + line([[-8, -5], [6, -5]], 1.1, PAPER));
  const bread = (x, y) => path(`M${x - 8} ${y} Q${x - 10} ${y - 13} ${x} ${y - 13} Q${x + 10} ${y - 13} ${x + 8} ${y} Z`, PAPER, 2);
  const drapes = () => [8, W - 8].map((x, i) => { const s = i ? -1 : 1; return path(`M${x} -220 L${x + 46 * s} -220 Q${x + 40 * s} -40 ${x + 12 * s} 40 L${x} 50 Z`, INK) + line([[x + 14 * s, -210], [x + 10 * s, 10]], 1.5, PAPER) + line([[x + 28 * s, -210], [x + 20 * s, -20]], 1.5, PAPER); }).join("");
  const hall = () => plankWall() + drapes() + floorBoards();
  const five = () => [122, 152, 226, 252, 276].map((x) => bowl(x, 100, 0.95)).join("");
  const king = (x = 196, pose = "stand") => person(x, pose, { ground: G - 8 }) + crown(x, 70);
  const crowd = (p) => person(50, p) + person(334, p);
  const bed = (hump, head) => rect(62, 62, 11, 78) + circ(67.5, 58, 7) + rect(268, 88, 9, 52) + circ(272.5, 85, 6) + rect(73, 116, 196, 12) + head + path(hump, PAPER, 3);
  const glass = (x, y) => path(`M${x - 5} ${y - 12} L${x + 5} ${y - 12} L${x} ${y - 3} Z`, RED, 2) + line([[x, y - 3], [x, y + 4]], 2.4);
  const kingA = (hero, c = "panic") => hall() + throne(196) + table(102, 188) + five() + crowd(c) + hero;
  Object.assign(S, {
    "x04_king:a1": () => kingA(down(150) + crown(238, G - 1, 0.9, 24)),
    "x04_king:a2": () => kingA(down(150) + crown(238, G - 1, 0.9, 24)),
    "x04_king:a3": () => hall() + throne(196) + legs(196, 100) + table(102, 188) + five() + crowd("panic") + crown(236, G - 1, 0.9, 24),
    "x04_king:a4": () => kingA(down(150) + crown(238, G - 1, 0.9, 24)),
    "x04_king:a5": () => hall() + throne(196) + legs(196, 100) + table(102, 188) + five() + crowd("panic") + crown(236, G - 1, 0.9, 24),
    "x04_king:a6": () => kingA(down(150) + crown(238, G - 1, 0.9, 24)),
    "x04_king:a7": () => hall() + throne(196) + table(102, 188) + five() + crowd("stand") + halo(person(84, "stand", { flip: true })) + crown(84, 78),
    "x04_king:a8": () => hall() + throne(196) + table(102, 188) + five() + crowd("stand") + halo(person(84, "stand", { flip: true })) + crown(84, 78),

    // 很節制：肚子撐成一顆球，十四個沒動過的麵包排在前面
    "x04_king:b1": () => hall() + throne(196) + `<ellipse cx="196" cy="86" rx="46" ry="33" fill="${INK}" stroke="${PAPER}" stroke-width="3"/>` + path("M170 74 Q196 60 222 74", "none", 1.8, PAPER) + circ(196, 82, 2.4, PAPER) + circ(196, 48, 9.5, INK) + X(196, 48, 1.1) + crown(200, 41, 0.95, 14) + table(66, 256) + Array.from({ length: 14 }, (_, i) => bread(82 + i * 17.2, 100)).join("") + person(38, "stand") + person(340, "stand"),
    // 枕頭下：早上來叫的僕人
    "x04_king:b2": () => hall() + bed("M118 120 Q126 92 160 98 Q220 92 262 106 L266 128 L112 128 Z", [0, 1, 2].map((i) => bowl(92 + (i % 2) * 5, 116 - i * 8, 0.95, false)).join("") + rot(-14, 92, 88, path("M74 84 Q92 78 112 84 Q116 91 112 97 Q92 101 74 97 Q70 91 74 84 Z", PAPER, 2.6)) + circ(98, 80, 9.5) + X(98, 80, 1.1)) + crown(67.5, 52, 0.9) + person(304, "urge", { flip: true }) + path("M272 78 q-7 8 0 16 M264 74 q-11 12 0 24", "none", 2.2) + person(334, "stand"),
    // 三輪：前兩輪吃完，第三輪剩兩個，人已經在桌子後面
    "x04_king:b3": () => hall() + throne(196) + legs(206, 100) + table(76, 216) + [[100, 5], [136, 5]].map(([x, n]) => Array.from({ length: n }, (_, i) => bowl(x, 100 - i * 8, 0.95, false)).join("")).join("") + [0, 1, 2].map((i) => bowl(168, 100 - i * 8, 0.95, false)).join("") + bowl(250, 100) + bowl(276, 100) + crown(236, 100, 0.9, -18) + person(44, "panic") + person(330, "panic"),
    // 牛奶：整張臉在碗裡，僕人以為他在聞香味
    "x04_king:b4": () => hall() + throne(196) + line([[196, 98], [172, 72], [160, 98]], 12) + table(102, 188) + circ(206, 74, 11) + crown(203, 66, 1, -10) + at(206, 100, 2.1, path("M-14 -11 L14 -11 Q12 0 5 0 L-5 0 Q-12 0 -14 -11 Z", INK) + line([[-9, -7], [7, -7]], 1, PAPER)) + drop(174, 70) + drop(240, 68) + drop(232, 58, 0.8) + bowl(126, 100) + bowl(270, 100) + person(52, "lower") + person(322, "lower", { flip: true }),
    // 被子裡：一個人，沒有人聽見
    "x04_king:b5": () => hall() + bed("M84 128 Q82 66 134 62 Q176 60 190 92 Q230 98 262 108 L266 128 Z", "") + line([[262, 108], [284, 104]], 7) + line([[262, 118], [286, 118]], 7) + path("M112 76 Q134 66 156 78 M128 92 Q146 86 170 100", "none", 2) + crown(67.5, 51, 0.9) + bowl(206, 101, 0.95, false) + bowl(306, G, 1, false) + bread(326, G) + rect(306, 24, 26, 34, INK) + rect(309, 27, 9, 13, PAPER) + rect(321, 27, 8, 13, PAPER) + rect(309, 43, 9, 12, PAPER) + rect(321, 43, 8, 12, PAPER),
    // 敬大家：大家站著，只剩王冠跟一隻手
    "x04_king:b6": () => hall() + throne(196) + crown(188, 101, 1.05, -8) + line([[214, 102], [216, 82]], 7) + glass(217, 74) + table(102, 188) + [120, 146, 252, 276].map((x) => bowl(x, 100, 0.95, false)).join("") + [[34, 0], [66, 0], [300, 1], [334, 1]].map(([x, f]) => person(x, "urge", { flip: !!f }) + glass(x + (f ? -26 : 26), G - 57)).join(""),
    // 打嗝：甜點都還在，王冠被嗝頂起來
    "x04_king:b7": () => hall() + throne(196) + person(196, "stand", { ground: G - 8 }) + crown(200, 46, 1, 16) + path("M190 58 l-4 -6 M198 56 l1 -7 M206 60 l6 -5", "none", 2.2) + circ(222, 76, 5, PAPER, 2) + circ(236, 66, 7, PAPER, 2) + circ(254, 52, 9, PAPER, 2) + table(102, 188) + five() + person(50, "stand") + person(334, "stand"),
    // 鑰匙：四十天後
    "x04_king:b8": () => hall() + rect(196, 34, 74, G - 34) + rect(203, 41, 28, 90, PAPER) + rect(235, 41, 28, 90, PAPER) + path("M226 84 L226 74 Q233 62 240 74 L240 84", "none", 4) + rect(220, 82, 26, 21, RED, 2.5) + circ(233, 91, 2.6) + stink(202, 28) + stink(238, 28) + person(112, "stand", { flip: true }) + crown(112, 78) + path("M96 60 q-8 -14 4 -16 q10 0 6 9 q-4 4 -4 8 M102 66 l0 1", "none", 2.6) + person(40, "stand", { flip: true }) + person(322, "panic"),
  });

  // ---- 汽油 ----
  const night = (x = 300) => skyHatch(8, 100) + moon(x, 38);
  const flameP = "M0 0 C-16 -2 -18 -18 -8 -28 C-8 -20 -3 -19 -3 -24 C-4 -36 4 -42 8 -48 C7 -36 18 -30 16 -14 C15 -4 8 0 0 0 Z";
  const flame = (x, y, k = 1, a = 0) => rot(a, x, y, at(x, y, k, path(flameP, RED, 2.4) + path("M1 -3 C-6 -4 -6 -12 0 -18 C2 -12 8 -11 6 -5 C5 -3 3 -3 1 -3 Z", PAPER)));
  const smoke = (x, y, n = 3) => Array.from({ length: n }, (_, i) => path(`M${x + i * 9} ${y} q-6 -8 0 -15 t0 -15`, "none", 2.2)).join("");
  const grill = (x, glow) => path(`M${x - 30} ${G - 42} L${x + 30} ${G - 42} Q${x + 26} ${G - 20} ${x} ${G - 20} Q${x - 26} ${G - 20} ${x - 30} ${G - 42} Z`, INK) + line([[x - 14, G - 24], [x - 22, G]], 4) + line([[x + 14, G - 24], [x + 22, G]], 4) + line([[x - 34, G - 43], [x + 34, G - 43]], 4) + (glow ? [-16, -4, 8, 18].map((d) => circ(x + d, G - 35, 3.2, RED)).join("") : "");
  const jerry = (x, gy = G) => path(`M${x} ${gy} L${x} ${gy - 22} L${x + 7} ${gy - 30} L${x + 24} ${gy - 30} L${x + 24} ${gy} Z`, RED, 2.5) + line([[x + 5, gy - 5], [x + 19, gy - 22]], 2) + line([[x + 19, gy - 5], [x + 5, gy - 22]], 2) + rect(x + 1, gy - 32, 7, 7);
  const park = () => night() + pines([22, 338], G, 44) + ground();
  const three = (p, xs = [50, 80, 114]) => xs.map((x) => halo(person(x, p))).join("");
  const news = (x, y, a = 0) => rot(a, x, y, rect(x - 12, y - 8, 24, 16, PAPER, 2.4) + line([[x - 8, y - 4], [x + 8, y - 4]], 2.6) + line([[x - 8, y + 1], [x, y + 1]], 1.4) + line([[x - 8, y + 4], [x, y + 4]], 1.4) + rect(x + 3, y, 6, 5));
  const cup = (x, y, a = 0, c = PAPER) => rot(a, x, y, path(`M${x - 7} ${y - 18} L${x + 7} ${y - 18} L${x + 5} ${y} L${x - 5} ${y} Z`, c, 2.4));
  const burnA = () => park() + three("panic") + grill(204, true) + flame(204, 98, 1.2) + halo(person(264, "panic")) + flame(264, 82, 0.9) + jerry(296);
  const safeB = () => park() + three("stand") + grill(204, true) + smoke(194, 92) + jerry(282) + halo(person(156, "stand", { flip: true }));
  Object.assign(S, {
    "w08_bbq_gasoline:a1": burnA, "w08_bbq_gasoline:a2": burnA, "w08_bbq_gasoline:a3": burnA, "w08_bbq_gasoline:a6": burnA, "w08_bbq_gasoline:a8": burnA,
    "w08_bbq_gasoline:a4": () => park() + three("panic") + grill(204, true) + flame(204, 98, 1.5) + halo(rot(60, 276, 40, mini(276, 66, 1, "fly"))) + jerry(296),
    "w08_bbq_gasoline:a5": safeB, "w08_bbq_gasoline:a7": safeB,

    // 飛得很遠：人站到最邊邊，火沿著同一條弧線回來
    "w08_bbq_gasoline:b1": () => park() + three("panic", [36, 66, 96]) + grill(148, true) + flame(148, 98, 1.1) + path("M154 82 Q220 6 296 74", "none", 13) + path("M154 82 Q220 6 296 74", "none", 8, RED) + [[186, 47, -30], [224, 36, 10], [260, 46, 40]].map(([x, y, a]) => flame(x, y, 0.55, a)).join("") + halo(person(316, "panic")) + flame(316, 80, 0.8),
    // 甩手：手上的火甩到汽油桶
    "w08_bbq_gasoline:b2": () => park() + three("panic") + grill(180, true) + halo(line([[236, 84], [236, 114]], 7.5) + line([[236, 114], [228, G]], 7.5) + line([[236, 114], [246, G]], 7.5) + line([[236, 96], [218, 88]], 7.5) + line([[236, 96], [262, 78]], 7.5) + circ(236, 84, 8)) + flame(266, 78, 0.8, 30) + dash("M282 66 Q308 62 312 88") + jerry(302) + flame(314, 112, 1) + news(204, 66, -20) + flame(204, 60, 0.6),
    // 搧了十分鐘：炭紅透了，還在搧
    "w08_bbq_gasoline:b3": () => park() + three("stand") + grill(204, true) + [-22, -10, 2, 14, 25].map((d) => circ(204 + d, G - 46, 5, RED, 1.6)).join("") + halo(person(272, "work", { flip: true })) + rot(-24, 248, 100, path("M248 104 L236 84 Q250 72 264 84 Z", PAPER, 2.4) + line([[248, 104], [243, 80]], 1.4) + line([[248, 104], [254, 79]], 1.4)) + path("M214 92 Q232 66 252 92", "none", 12) + path("M214 92 Q232 66 252 92", "none", 7, RED) + flame(262, 96, 0.75) + drop(284, 74, 0.9) + drop(288, 88, 0.7) + jerry(300),
    // 又潑了一點：火柱沖上去，大家都退到最旁邊
    "w08_bbq_gasoline:b4": () => park() + grill(210, true) + flame(210, 102, 2.7) + three("panic", [24, 46, 68, 90]) + halo(person(262, "stand", { flip: true })) + flame(262, 84, 0.9) + jerry(292) + dash("M126 132 L104 132"),
    // 很會生火：坐著等人誇，汽油收走了
    "w08_bbq_gasoline:b5": () => park() + grill(204, true) + flame(196, 98, 0.8) + flame(212, 98, 0.7) + [178, 230].map((x) => line([[x, 92], [x + 8, 96]], 3)).join("") + three("urge", [54, 90, 126]) + rect(256, G - 12, 34, 12) + halo(person(272, "sit", { flip: true, ground: G - 4 })) + path("M258 95 L272 78 L286 95 Z", PAPER, 2.4) + line([[266, 90], [278, 90]], 1.8) + rays(272, 84),
    // 一小杯：杯子融在手上
    "w08_bbq_gasoline:b6": () => park() + three("panic") + grill(204, true) + flame(204, 98, 0.9) + halo(person(276, "reach", { flip: true })) + path("M224 82 L242 82 Q240 94 242 100 Q240 112 237 104 Q235 98 232 108 Q229 118 227 104 Q222 94 224 82 Z", PAPER, 2.4) + drop(230, 126, 0.8) + drop(238, 120, 0.7) + flame(233, 82, 0.85),
    // 拿錯杯子：可樂，火滅了，大家看著你
    "w08_bbq_gasoline:b7": () => park() + grill(204, false) + smoke(178, 92, 7) + [[190, 84], [204, 78], [218, 86]].map(([x, y]) => drop(x, y, 1, INK)).join("") + three("stand", [44, 70, 96, 122]) + halo(person(276, "reach", { flip: true })) + cup(234, 104, -64) + rect(292, G - 20, 14, 20, PAPER, 2.4) + line([[298, G - 20], [303, G - 32]], 2.4) + jerry(312),
    // 泡一下：人跟報紙一起著了
    "w08_bbq_gasoline:b8": () => park() + three("panic") + grill(190, true) + halo(person(262, "reach", { flip: true })) + rot(-18, 222, 92, rect(214, 78, 8, 26, PAPER, 2.4) + line([[214, 86], [222, 86]], 1.6) + line([[214, 94], [222, 94]], 1.6)) + flame(214, 80, 0.9) + flame(248, 80, 0.7) + flame(268, 100, 0.8) + cup(296, G) + path("M289 126 L303 126", "none", 3, RED),
  });
  function rays(cx, cy) { return [-60, -30, 0, 30, 60].map((a) => rot(a, cx, cy, line([[cx, cy - 16], [cx, cy - 24]], 2.4))).join(""); }

  // ---- 泳池 ----
  const pool = (x, gy = G) => `<ellipse cx="${x}" cy="${gy - 12}" rx="38" ry="8" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>` + poolFront(x, gy) + path(`M${x - 18} ${gy - 13} q4 -4 8 0 t8 0 t8 0`, "none", 1.6);
  const poolFront = (x, gy = G) => path(`M${x - 40} ${gy - 12} Q${x - 46} ${gy} ${x - 34} ${gy} L${x + 34} ${gy} Q${x + 46} ${gy} ${x + 40} ${gy - 12} Q${x} ${gy + 4} ${x - 40} ${gy - 12} Z`, RED, 2.5);
  const pillow = (x, y, a = 0) => rot(a, x, y, path(`M${x - 16} ${y - 7} Q${x} ${y - 11} ${x + 16} ${y - 7} Q${x + 12} ${y} ${x + 16} ${y + 7} Q${x} ${y + 11} ${x - 16} ${y + 7} Q${x - 12} ${y} ${x - 16} ${y - 7} Z`, PAPER, 2.4) + line([[x - 7, y - 2], [x + 5, y - 3]], 1.3));
  const two = (p, a = 296, b = 328) => person(a, p, { flip: true }) + person(b, p === "panic" ? "panic" : "phone", { flip: true });
  const hitA = (hero) => flats() + pool(232) + hero + two("panic");
  const topA = () => flats() + mini(117, 49, 0.56, "stand") + pool(232) + two("stand");
  const sitDead = (x, gy) => halo(person(x, "sit", { ground: gy })) + X(x, gy - 38);
  const hit = (x) => burst(x, G - 4, 26, 13, 10, PAPER);
  Object.assign(S, {
    "c06_balcony_pool:a1": () => hitA(legs(166)), "c06_balcony_pool:a3": () => hitA(down(120)), "c06_balcony_pool:a4": () => hitA(down(120)),
    "c06_balcony_pool:a5": () => hitA(legs(166)), "c06_balcony_pool:a6": () => hitA(down(120)), "c06_balcony_pool:a7": () => hitA(legs(166)),
    "c06_balcony_pool:a2": topA, "c06_balcony_pool:a8": topA,

    // 坐好了：真的坐在正中間，水都在外面
    "c06_balcony_pool:b1": () => flats() + `<ellipse cx="220" cy="128" rx="38" ry="8" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>` + sitDead(214, 134) + poolFront(220) + [[166, 96, 1.2], [180, 72, 1.5], [204, 58, 1.2], [246, 62, 1.5], [264, 88, 1.2], [156, 122, 1], [276, 116, 1]].map(([x, y, k]) => drop(x, y, k)).join("") + two("panic", 304, 334),
    // 三樓的鄰居：只剩兩條腿在窗外
    "c06_balcony_pool:b2": () => flats() + rect(56, 74, 46, 40, PAPER, 3) + line([[56, 94], [70, 94]], 2) + circ(72, 90, 8) + line([[72, 98], [72, 112]], 7.5) + line([[74, 98], [92, 94]], 6) + halo(line([[90, 98], [116, 94], [132, 104]], 7.5) + line([[90, 104], [116, 108], [130, 122]], 7.5)) + dash("M124 58 Q132 74 122 88") + pool(232) + two("urge"),
    // 枕頭進去了：枕頭在裡面，人在旁邊
    "c06_balcony_pool:b3": () => flats() + pool(256) + pillow(256, 122, -6) + hit(196) + down(150) + dash("M124 40 Q210 34 252 108") + dash("M120 58 Q172 66 186 112") + person(334, "panic"),
    // 枕頭沒事：彈出來
    "c06_balcony_pool:b4": () => flats() + pool(166) + pillow(166, 122) + rays(166, 116) + dash("M124 50 Q160 60 166 104") + dash("M172 104 Q210 40 250 122") + down(238) + person(334, "panic"),
    // 撿枕頭：泳池剛好被拖走
    "c06_balcony_pool:b5": () => flats() + dash("M122 58 L166 96") + hit(170) + legs(170) + line([[196, 134], [226, 134]], 2) + line([[204, 128], [226, 128]], 2) + pool(272) + pillow(284, 118, 14) + person(332, "reach", { flip: true }),
    // 貼著牆：掛在二樓冷氣上
    "c06_balcony_pool:b6": () => flats() + pool(150) + [0, 1].map((i) => rect(100, 76 + i * 0, 40, 20, PAPER, 3)).join("") + circ(118, 86, 7, PAPER, 2) + line([[118, 80], [118, 92]], 1.5) + line([[112, 86], [124, 86]], 1.5) + line([[132, 81], [132, 91]], 1.6) + halo(line([[108, 72], [134, 71]], 7.5) + line([[134, 71], [148, 88]], 7.5) + line([[134, 71], [154, 80]], 7.5) + line([[108, 72], [100, 60]], 7.5) + circ(150, 98, 8)) + X(150, 98) + two("panic", 270, 310),
    // 雨遮：三樓、二樓都坐破，一樓沒有
    "c06_balcony_pool:b7": () => flats() + [60, 92].map((y) => path(`M100 ${y} L112 ${y + 4} L110 ${y + 12} L100 ${y + 9} Z M148 ${y + 16} L138 ${y + 12} L140 ${y + 5} L152 ${y + 9} Z`, RED, 2.4) + path(`M112 ${y + 4} l5 7 l3 -5 M138 ${y + 12} l-4 6 l-4 -5`, "none", 2)).join("") + dash("M125 56 L125 100") + hit(126) + sitDead(122, G) + pool(222) + two("panic"),
    // 看完全程：吊著看泳池流光
    "c06_balcony_pool:b8": () => flats() + halo(at(124, 54, 0.8, line([[-6, 0], [0, 26]], 7.5) + line([[8, 0], [2, 26]], 7.5) + line([[1, 26], [1, 50]], 7.5) + line([[1, 50], [-5, 76]], 7.5) + line([[1, 50], [8, 74]], 7.5) + circ(1, 17, 8))) + path(`M168 ${G} Q172 128 192 131 Q206 122 222 131 Q240 126 246 ${G} Z`, RED, 2.5) + path(`M176 ${G + 5} q8 -5 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0`, "none", 3, PAPER) + [[254, 126], [266, 132], [160, 130]].map(([x, y]) => drop(x, y, 0.9)).join("") + rect(148, 128, 14, 12, PAPER, 2.4) + two("stand", 300, 330),
  });
  // B 把鏡頭拉近到出事的地方：[看向的 x, 倍率]
  const ZOOM = { x04_king: [188, 1.12], w08_bbq_gasoline: [188, 1.2], c06_balcony_pool: [214, 1.25],
    "w08_bbq_gasoline:b1": [180, 1.08], "w08_bbq_gasoline:b4": [160, 1.12], "x04_king:b2": [200, 1.2], "x04_king:b5": [190, 1.2], "x04_king:b8": [190, 1.1],
    "c06_balcony_pool:b2": [178, 1.25], "c06_balcony_pool:b6": [188, 1.25], "c06_balcony_pool:b7": [186, 1.25], "c06_balcony_pool:b8": [200, 1.2] };
  for (const key of Object.keys(S)) {
    if (!/:b\d$/.test(key)) continue;
    const draw = S[key], [cx, k] = ZOOM[key] || ZOOM[key.split(":")[0]];
    S[key] = () => `<g transform="translate(${180 - cx * k} ${G - G * k}) scale(${k})">${draw()}</g>`;
  }
  global.WoodcutArt.register(S, {});
})(window);
