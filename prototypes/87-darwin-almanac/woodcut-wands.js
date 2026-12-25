/**
 * 權杖花色的木刻版畫：每案兩題場景、一張結局（牌面沿用金線圖轉紙墨）
 * 題目圖只畫動手前的樣子，人物一律站著，不可暗示選項
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { move, PAPER, INK, RED, W, G, line, at, skyHatch, plankWall, sun, ground, floorBoards, person, lamp, bench, car, burst, droppedPhone } = K;
  const { rot, poly, rect, circ, path, mini, pines, moon, grass, water, invert, garage } = K;

  // ---- 共用零件 ----
  const night = (x = 300) => skyHatch(8, 100) + moon(x, 38);
  const flame = (x, y, k = 1) => move("flicker", at(x, y, k, path("M0 0 C-16 -2 -18 -18 -8 -28 C-8 -20 -3 -19 -3 -24 C-4 -36 4 -42 8 -48 C7 -36 18 -30 16 -14 C15 -4 8 0 0 0 Z", RED, 2.4) + path("M1 -3 C-6 -4 -6 -12 0 -18 C2 -12 8 -11 6 -5 C5 -3 3 -3 1 -3 Z", PAPER)), x, y);
  const bolt = (x, y, k = 1, a = 0) => at(x, y, k, rot(a, 0, 0, poly([[4, -30], [-10, 2], [-1, 1], [-6, 28], [12, -8], [3, -7], [12, -30]], RED, 2)));
  const smoke = (x, y, n = 3) => move("rise", Array.from({ length: n }, (_, i) => path(`M${x + i * 9} ${y} q-6 -8 0 -15 t0 -15`, "none", 2.2)).join(""), x, y);
  const flying = (x, y, k, a) => rot(a, x, y - 26 * k, mini(x, y, k, "fly"));
  const can = (x, gy, c = RED, w = 15, h = 20) => rect(x, gy - h, w, h, c, 2) + line([[x, gy - h + 5], [x + w, gy - h + 5]], 1.6) + rect(x - 1.5, gy - h - 2, w + 3, 4);
  const jerry = (x, gy = G) => path(`M${x} ${gy} L${x} ${gy - 22} L${x + 7} ${gy - 30} L${x + 24} ${gy - 30} L${x + 24} ${gy} Z`, RED, 2.5) + line([[x + 5, gy - 5], [x + 19, gy - 22]], 2) + line([[x + 19, gy - 5], [x + 5, gy - 22]], 2) + rect(x + 1, gy - 32, 7, 7);
  // 黑暗的房間：整面墨色，裡面的東西反白
  const dark = (inner) => rect(0, K.tall ? K.SKY : 0, 360, 400) + (K.tall ? [-170, -110, -50].map((y, j) => [0, 1, 2, 3].map((i) => line([[20 + i * 92 + (j % 2) * 30, y], [58 + i * 92 + (j % 2) * 30, y]], 1.5, PAPER)).join("")).join("") : "") + invert(inner) + line([[8, G + 1], [W - 8, G + 1]], 2.5, PAPER);

  // ---- 廚房 ----
  const gas = (x, y) => move("rise", [0, 16, 32].map((d) => path(`M${x + d} ${y} q-7 -9 0 -17 t0 -17 t0 -14`, "none", 2)).join(""), x, y);
  const sink = (x, open) => rect(x, G - 46, 130, 46) + rect(x - 5, G - 52, 140, 7) + path(`M${x + 26} ${G - 52} L${x + 26} ${G - 70} Q${x + 26} ${G - 78} ${x + 36} ${G - 78} Q${x + 44} ${G - 78} ${x + 44} ${G - 70}`, "none", 5) +
    (open ? rect(x + 12, G - 39, 106, 33, PAPER) + path(`M${x + 30} ${G - 39} q-4 18 18 16 t26 8 t20 -24`, "none", 5) + [0, 1, 2].map((i) => line([[x + 64 + i * 9, G - 21], [x + 68 + i * 11, G - 31]], 1.6)).join("") : line([[x + 65, G - 41], [x + 65, G - 5]], 2, PAPER) + circ(x + 59, G - 24, 2.4, PAPER) + circ(x + 71, G - 24, 2.4, PAPER));
  const home = (x, gy = G) => rect(x, gy - 62, 92, 62, PAPER, 3) + poly([[x - 10, gy - 60], [x + 46, gy - 98], [x + 102, gy - 60]]) + rect(x + 54, gy - 40, 18, 40);

  // ---- 煙火 ----
  const tube = (x, gy, k = 1, a = 0) => at(x, gy, k, rot(a, 0, 0, rect(-9, -40, 18, 40, RED, 2.5) + rect(-12, -5, 24, 5) + line([[-9, -30], [9, -30]], 2) + poly([[0, -25], [3, -18], [0, -11], [-3, -18]], PAPER) + path("M0 -40 q2 -8 9 -8", "none", 2)));
  const spark = (x, y, r, n = 12) => move("flicker", Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return line([[x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 3, i % 2 ? RED : INK) + circ(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5), 2.2, i % 2 ? RED : INK); }).join(""), x, y);
  const beers = (x, gy = G) => rect(x, gy - 15, 32, 15, RED, 2) + [4, 13, 22].map((d) => rect(x + d, gy - 25, 5, 10)).join("");

  // ---- 茶水間 ----
  const oven = (x, gy, on) => rect(x, gy - 36, 62, 36) + rect(x + 5, gy - 30, 38, 24, on ? RED : PAPER, 1.5) + [0, 1, 2].map((i) => circ(x + 52, gy - 26 + i * 9, 2.6, PAPER)).join("");
  const office = () => plankWall() + floorBoards() + circ(60, 44, 17, PAPER, 4) + move("clock", line([[60, 44], [60, 33]], 2.6), 60, 44) + line([[60, 44], [68, 40]], 2.6);

  // ---- 烤肉 ----
  const grill = (x, glow) => path(`M${x - 30} ${G - 42} L${x + 30} ${G - 42} Q${x + 26} ${G - 20} ${x} ${G - 20} Q${x - 26} ${G - 20} ${x - 30} ${G - 42} Z`, INK) + line([[x - 14, G - 24], [x - 22, G]], 4) + line([[x + 14, G - 24], [x + 22, G]], 4) + line([[x - 34, G - 43], [x + 34, G - 43]], 4) + (glow ? [-16, -4, 8, 18].map((d) => circ(x + d, G - 35, 3.2, RED)).join("") : "");

  // ---- 乾冰瓶 ----
  const pet = (x, gy, fat = 0, k = 1, a = 0) => at(x, gy, k, rot(a, 0, 0, path(`M-9 0 C${-12 - fat} -6 ${-12 - fat} -28 -5 -36 L-5 -42 L5 -42 L5 -36 C${12 + fat} -28 ${12 + fat} -6 9 0 Z`, PAPER, 2.8) + rect(-6, -48, 12, 7, RED, 2) + line([[-5, -8], [-5, -26]], 1.6)));
  const iceBag = (x, gy = G) => path(`M${x} ${gy} L${x + 3} ${gy - 28} L${x + 12} ${gy - 34} L${x + 26} ${gy - 34} L${x + 35} ${gy - 28} L${x + 38} ${gy} Z`, PAPER, 2.8) + [[12, 12], [24, 18], [18, 5]].map(([a, b]) => rect(x + a - 4, gy - b - 4, 8, 8, INK)).join("") + smoke(x + 10, gy - 38, 3);

  // ---- 浴室 ----
  const bath = () => {
    let s = rect(0, K.tall ? K.SKY : 8, 360, 400, PAPER);
    for (let y = G - 20; y > (K.tall ? K.SKY : 8); y -= 20) s += line([[8, y], [W - 8, y]], 1.1);
    for (let x = 18; x < W; x += 20) s += line([[x, K.tall ? K.SKY : 8], [x, G]], 1.1);
    return s + (K.tall ? rect(238, -110, 78, 72, PAPER, 5) + line([[277, -110], [277, -38]], 3) + line([[238, -74], [316, -74]], 3) : "") + floorBoards();
  };
  const tub = (x) => path(`M${x} ${G - 46} L${x + 132} ${G - 46} Q${x + 130} ${G - 8} ${x + 112} ${G - 8} L${x + 20} ${G - 8} Q${x + 2} ${G - 8} ${x} ${G - 46} Z`, PAPER, 4) + rect(x - 5, G - 51, 142, 8) + circ(x + 24, G - 4, 5) + circ(x + 108, G - 4, 5) + line([[x + 16, G - 36], [x + 100, G - 36]], 1.6);
  const bather = (x) => move("bob", circ(x, G - 74, 9) + line([[x, G - 64], [x, G - 50]], 15) + line([[x - 8, G - 62], [x - 22, G - 52]], 6) + line([[x + 8, G - 62], [x + 22, G - 52]], 6), x, G - 50);
  const stool = (x) => rect(x, G - 30, 40, 6) + line([[x + 6, G - 26], [x + 3, G]], 4) + line([[x + 34, G - 26], [x + 37, G]], 4);
  const ping = (x, y) => move("flicker", [[-12, -10], [0, -15], [12, -10]].map(([a, b]) => line([[x + a * 0.7, y + b * 0.7], [x + a * 1.3, y + b * 1.3]], 2.2, RED)).join(""), x, y);

  // ---- 車庫、油漆間 ----
  const dryer = (x, y, a = 0) => rot(a, x, y, path(`M${x} ${y} L${x + 26} ${y - 3} Q${x + 38} ${y + 6} ${x + 26} ${y + 14} L${x} ${y + 11} Z`, RED, 2.4) + path(`M${x + 20} ${y + 13} L${x + 25} ${y + 30} L${x + 33} ${y + 28} L${x + 28} ${y + 12} Z`, INK));
  const icicles = (x0, n, y) => Array.from({ length: n }, (_, i) => poly([[x0 + i * 9, y], [x0 + i * 9 + 7, y], [x0 + i * 9 + 3.5, y + 9 + (i % 3) * 5]], PAPER, 1.8)).join("");
  const drops = (x, y) => move("rise", [0, 9, 18].map((d, i) => path(`M${x + (i % 2) * 5} ${y + d} q-4 6 0 7 q4 -1 0 -7 Z`, RED, 1.2)).join(""), x, y);
  const rack = (x, w = 150) => [0, 1, 2].map((j) => rect(x, G - 30 - j * 32, w, 5) + [0, 1, 2, 3, 4].map((i) => (x + 10 + i * 28 + 18 < x + w ? can(x + 10 + i * 28, G - 30 - j * 32, PAPER, 18, 19) : "")).join("")).join("") + line([[x, G - 104], [x, G]], 5) + line([[x + w, G - 104], [x + w, G]], 5);

  // ---- 溪流 ----
  const fish = (x, y, k = 1, a = 0, c = PAPER) => move("wiggle", at(x, y, k, rot(a, 0, 0, path("M-12 0 Q-2 -9 10 0 Q-2 9 -12 0 Z M-11 0 L-20 -6 L-20 6 Z", c, 1.6) + circ(4, -1.5, 1.4))), x, y);
  const pack = (x, gy, f = 1) => rect(x - (f > 0 ? 19 : -5), gy - 48, 14, 22, RED, 2.2) + line([[x - 12 * f, gy - 48], [x - 12 * f, gy - 62]], 2);
  const stones = (xs) => xs.map(([x, r]) => `<ellipse cx="${x}" cy="${G - 2}" rx="${r}" ry="${r * 0.5}" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>`).join("");

  // ---- 貨車 ----
  const truck = (x, gy = G) => rect(x, gy - 66, 96, 52) + [14, 32, 50, 68, 84].map((d) => line([[x + d, gy - 60], [x + d, gy - 20]], 1.5, PAPER)).join("") + path(`M${x + 100} ${gy - 14} L${x + 100} ${gy - 52} L${x + 122} ${gy - 52} L${x + 136} ${gy - 32} L${x + 140} ${gy - 14} Z`) + poly([[x + 107, gy - 46], [x + 119, gy - 46], [x + 128, gy - 32], [x + 107, gy - 32]], PAPER) + rect(x - 2, gy - 17, 140, 5) + rect(x + 46, gy - 18, 28, 12, RED, 2) +
    [20, 120].map((d) => circ(x + d, gy - 9, 11, INK) + `<circle cx="${x + d}" cy="${gy - 9}" r="11" fill="none" stroke="${PAPER}" stroke-width="1.5"/>` + circ(x + d, gy - 9, 4, PAPER)).join("");
  // 兩份一樣的雪上下接著，往下落一整份就回到原樣
  const snow = () => move("snow", K.tall ? [0, -360].map((d) => [...Array(70)].map((_, i) => circ((i * 67) % 340 + 10, K.SKY + d + ((i * 89) % 360), 2.4, PAPER, 1.2)).join("")).join("") : [...Array(26)].map((_, i) => circ((i * 67) % 340 + 10, (i * 43) % 100 + 14, 1.9, PAPER, 1)).join(""), 0, 0);
  const wood = (x) => line([[x - 14, G - 3], [x + 14, G - 9]], 5) + line([[x - 14, G - 9], [x + 14, G - 3]], 5);

  // ---- 高爾夫 ----
  const storm = (x, y, k = 1) => move("drift", at(x, y, k, path("M0 0 C-10 -2 -10 -18 4 -18 C8 -32 32 -34 40 -20 C52 -30 74 -22 72 -10 C86 -10 88 0 78 0 Z", INK, 2, PAPER)), x, y);
  const pin = (x) => line([[x, G], [x, G - 66]], 3) + poly([[x, G - 66], [x + 24, G - 58], [x, G - 50]], RED, 2);
  const shelter = (x) => poly([[x, G - 56], [x + 36, G - 76], [x + 72, G - 56]]) + line([[x + 8, G - 56], [x + 8, G]], 5) + line([[x + 64, G - 56], [x + 64, G]], 5);
  const club = (x, gy = G) => line([[x, gy - 34], [x + 9, gy - 3]], 2.6) + line([[x + 9, gy - 2], [x + 16, gy - 3]], 5);
  const links = () => skyHatch(8, 70) + storm(210, 44, 1.1) + (K.tall ? storm(40, -20, 1.9) + storm(190, -70, 1.7) : "") + grass();

  // ---- 噴射單車（車頭朝右）----
  const bike = (x, gy, k = 1, a = 0, fire = 0) => at(x, gy, k, rot(a, 0, 0, [[-22, 0], [24, 0]].map(([d]) => `<circle cx="${d}" cy="-13" r="12" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/>` + line([[d - 11, -13], [d + 11, -13]], 1) + line([[d, -24], [d, -2]], 1)).join("") + line([[-22, -13], [-6, -32], [16, -32], [2, -13], [-22, -13]], 3.4) + line([[-6, -32], [2, -13]], 3.4) + line([[24, -13], [15, -40], [23, -42]], 3.4) + line([[-12, -37], [-1, -37]], 5) + line([[-34, -30], [-10, -30]], 3) +
    [-42, -34].map((y, i) => rect(-40, y, 26, 7, RED, 2) + (fire ? rot(-90, -42, y + 4, flame(-42, y + 6, 0.5 + i * 0.1)) : "")).join("")));
  const roadDown = () => ground() + [30, 90, 150, 210, 270, 320].map((x) => line([[x, 146], [x + 26, 146]], 2, PAPER)).join("");

  const S = {
    "w02_head_firework:step1": () => night() + ground() + beers(40) + person(100, "stand") + person(136, "urge") + tube(196, G) + person(252, "stand") + person(298, "stand", { flip: true }),
    "w02_head_firework:step2": () => night() + ground() + person(34, "phone") + person(64, "phone") + person(94, "phone") + person(176, "stand") + tube(212, G) + person(268, "phone", { flip: true }) + person(298, "phone", { flip: true }) + person(328, "phone", { flip: true }),
    "w02_head_firework:end": () => night(60) + spark(180, 34, 40, 16) + ground() + burst(180, 80, 28, 15, 11, PAPER) + person(180, "panic") + tube(180, G - 63, 0.85) + person(74, "panic") + person(110, "panic") + person(258, "panic") + person(296, "panic") + droppedPhone(228, G - 6, 70),

    "w05_microwave_can:step1": () => office() + bench(196, 146, 44) + oven(268, G - 44) + can(220, G - 44) + person(130, "stand"),
    "w05_microwave_can:step2": () => office() + bench(196, 146, 44) + oven(250, G - 44, true) + ping(268, 56) + ping(296, 56) + person(130, "stand") + person(44, "stand"),
    "w05_microwave_can:end": () => office() + bench(196, 146, 44) + oven(262, G - 44) + burst(276, 74, 46, 22, 13, RED) + burst(276, 74, 24, 12, 10, PAPER) + rot(-24, 176, 60, rect(152, 44, 42, 30, INK) + rect(158, 50, 30, 18, PAPER)) + flying(100, 128, 0.95, -40) + can(206, 40, RED),

    "w08_bbq_gasoline:step1": () => night() + pines([22, 338], G, 44) + ground() + person(60, "stand") + person(90, "stand") + person(120, "urge") + grill(204) + smoke(194, 92) + person(268, "stand") + jerry(296),
    "w08_bbq_gasoline:step2": () => night() + pines([22, 338], G, 44) + ground() + person(50, "stand") + person(80, "stand") + person(114, "urge") + grill(204, true) + smoke(194, 92) + person(264, "stand") + jerry(282),
    "w08_bbq_gasoline:end": () => night(60) + pines([22, 338], G, 44) + ground() + grill(190, true) + flame(190, 98, 1.3) + path("M196 84 Q220 40 252 66", "none", 9, RED) + burst(258, 66, 36, 17, 12, RED) + burst(258, 66, 18, 9, 9, PAPER) + person(292, "panic") + person(66, "panic") + person(104, "panic"),

    "w09_dry_ice_bottle:step1": () => skyHatch() + sun(60, 40, 16) + ground() + iceBag(204) + pet(266, G) + person(150, "stand") + person(62, "urge") + person(92, "stand") + person(320, "stand", { flip: true }),
    "w09_dry_ice_bottle:step2": () => skyHatch() + sun(60, 40, 16) + ground() + person(34, "urge") + person(62, "stand") + person(90, "stand") + person(170, "stand") + pet(292, G, 9, 1.15),
    "w09_dry_ice_bottle:end": () => skyHatch() + sun(60, 40, 16) + ground() + person(236, "panic") + burst(258, 78, 42, 20, 13, PAPER) + [[222, 44, 30], [300, 52, -20], [306, 96, 60], [270, 30, 80]].map(([x, y, a]) => rot(a, x, y, rect(x, y, 12, 5, PAPER, 2))).join("") + rect(262, 18, 12, 7, RED, 2) + person(50, "panic") + person(84, "panic"),

    "w10_bathtub_charger:step1": () => bath() + bather(116) + tub(52) + rect(294, 84, 18, 14, PAPER, 2.5) + circ(300, 91, 1.6) + circ(306, 91, 1.6) + droppedPhone(160, G - 58, 0) + ping(160, 78),
    "w10_bathtub_charger:step2": () => bath() + bather(116) + tub(52) + stool(236) + droppedPhone(256, G - 38, 90) + ping(256, 96) + path(`M262 ${G - 36} Q300 ${G - 30} 296 ${G - 6} L352 ${G - 6}`, "none", 2.6),
    "w10_bathtub_charger:end": () => bath() + circ(116, G - 74, 9) + line([[108, G - 62], [92, G - 84]], 6) + line([[124, G - 62], [140, G - 84]], 6) + line([[116, G - 64], [116, G - 50]], 15) + burst(170, 84, 32, 15, 11, PAPER) + tub(52) + bolt(168, 74, 0.9) + bolt(84, 54, 0.7, -20) + bolt(204, 50, 0.6, 24) + path(`M182 ${G - 50} Q250 70 296 ${G - 6} L352 ${G - 6}`, "none", 2.6) + stool(240),

    "w11_pocket_firework:step1": () => night() + spark(250, 46, 20, 10) + ground() + person(130, "stand") + tube(180, G) + person(276, "urge") + person(314, "stand"),
    "w11_pocket_firework:step2": () => night() + ground() + person(134, "stand") + rect(112, G - 32, 16, 20, PAPER, 2.5) + rect(140, G - 32, 16, 20, PAPER, 2.5) + tube(196, G, 0.8) + person(284, "urge", { flip: true }) + person(322, "stand"),
    "w11_pocket_firework:end": () => night(60) + ground() + person(178, "panic") + burst(190, 112, 34, 16, 12, RED) + burst(190, 112, 17, 8, 9, PAPER) + spark(190, 112, 50, 12) + person(286, "panic") + person(322, "panic") + rot(30, 120, G - 12, rect(112, G - 24, 16, 20, PAPER, 2.5)),

    "w12_hairdryer_fuel:step1": () => garage() + car(196) + icicles(232, 5, G - 22) + bench(24, 66) + dryer(40, G - 52) + person(140, "stand"),
    "w12_hairdryer_fuel:step2": () => garage() + car(206) + drops(262, G - 22) + path(`M246 ${G} q18 -8 38 0 Z`, RED, 1.5) + person(140, "stand") + dryer(176, G - 16, 0),
    "w12_hairdryer_fuel:end": () => garage() + car(206) + flame(232, G - 28, 1.25) + flame(266, G - 34, 1.7) + flame(304, G - 26, 1.2) + person(130, "panic") + dryer(168, G - 16, 20),

    "w13_paint_room:step1": () => dark(rack(196) + person(120, "stand") + [0, 1, 2, 3].map((i) => rect(24 + i * 12, G - 10 - i * 12, 12, 10 + i * 12)).join("")),
    "w13_paint_room:step2": () => dark(rack(56) + rack(212, 130) + person(30, "stand")),
    "w13_paint_room:end": () => rect(0, K.tall ? K.SKY : 0, 360, 400) + burst(196, 70, 76, 40, 16, RED) + burst(196, 70, 44, 22, 12, PAPER) + [[110, 40, 30], [292, 46, -30], [100, 104, -50], [300, 108, 40]].map(([x, y, a]) => rot(a, x, y, can(x, y, PAPER, 18, 19))).join("") + flying(196, 102, 1, 14) + line([[8, G + 1], [W - 8, G + 1]], 2.5, PAPER),

    "w15_electric_fishing:step1": () => skyHatch(8, 90) + sun(80, 60, 16) + ground(`M8 ${G - 16} L170 ${G - 16} L186 152 L8 152 Z`) + water(G - 4, 176) + pines([24, 330], G - 14, 40) + pack(120, G - 16) + person(120, "stand", { ground: G - 16 }) + fish(250, G + 4, 0.8) + fish(300, G + 5, 0.7),
    "w15_electric_fishing:step2": () => skyHatch(8, 90) + sun(80, 60, 16) + pack(110, G - 8) + person(110, "stand", { ground: G - 8 }) + water(G - 10) + stones([[60, 22], [160, 18]]) + fish(250, G + 2, 1) + fish(284, G + 6, 0.8) + fish(226, G + 7, 0.7),
    "w15_electric_fishing:end": () => skyHatch(8, 90) + sun(80, 60, 16) + pack(166, G - 8) + person(166, "panic", { ground: G - 8 }) + water(G - 14) + bolt(116, 92, 1) + bolt(218, 92, 1, 10) + bolt(264, 108, 0.7, 24) + fish(60, G - 18, 0.9, 180) + fish(300, G - 18, 0.9, 180),

    "w16_frozen_tank:step1": () => night(60) + snow() + ground() + truck(176) + icicles(224, 3, G - 6) + person(116, "stand") + pines([26, 340], G, 40),
    "w16_frozen_tank:step2": () => night(60) + snow() + ground() + truck(196) + wood(96) + flame(96, G - 4, 0.7) + person(146, "stand"),
    "w16_frozen_tank:end": () => night(60) + snow() + ground() + truck(176) + burst(238, 92, 66, 32, 15, RED) + burst(238, 92, 36, 18, 11, PAPER) + flame(196, G - 2, 1) + flame(284, G - 2, 1.1) + flying(84, 120, 0.95, -60),

    "w17_storm_golf:step1": () => links() + pin(300) + person(150, "stand") + club(158) + circ(190, G - 3, 3.2, PAPER, 1.6) + person(60, "stand") + person(88, "urge", { flip: true }),
    "w17_storm_golf:step2": () => links() + pin(318) + person(206, "stand") + club(214) + circ(246, G - 3, 3.2, PAPER, 1.6) + shelter(20) + mini(44, G, 0.72, "urge") + mini(70, G, 0.72, "stand"),
    "w17_storm_golf:end": () => links() + pin(318) + burst(204, 62, 34, 16, 12, PAPER) + poly([[214, 8], [186, 40], [200, 40], [190, 66], [222, 32], [208, 32], [226, 8]], RED, 2.5) + person(196, "panic") + line([[208, G - 66], [204, G - 92]], 3) + shelter(20) + mini(44, G, 0.72, "panic") + mini(70, G, 0.72, "panic"),

    "w18_jet_bike:step1": () => skyHatch() + sun(290, 38, 15) + pines([24, 336], G, 40) + roadDown() + person(60, "phone") + person(92, "phone") + person(124, "phone") + person(178, "stand") + bike(246, G, 1.1),
    "w18_jet_bike:step2": () => skyHatch() + sun(290, 38, 15) + ground(`M8 ${G - 22} L150 ${G - 22} L352 ${G + 8} L352 152 L8 152 Z`) + person(30, "phone", { ground: G - 22 }) + person(58, "phone", { ground: G - 22 }) + person(86, "phone", { ground: G - 22 }) + bike(150, G - 22, 1, 4) + mini(204, G - 13, 1, "stand"),
    "w18_jet_bike:end": () => skyHatch() + sun(60, 38, 15) + ground(`M8 ${G - 22} L150 ${G - 22} L352 ${G + 8} L352 152 L8 152 Z`) + [[40, 70], [60, 86], [30, 100]].map(([x, y]) => line([[x, y], [x + 60, y + 6]], 2.4)).join("") + bike(206, 100, 1.05, 18, 1) + flying(286, 92, 1, 60) + mini(30, G - 22, 0.9, "panic") + mini(58, G - 22, 0.9, "panic"),
  };

  K.wands = { smoke, grill, jerry, bath, bather, bolt, tub, stool, ping, spark, tube, rack, can, dark, oven, club, pin, shelter, dryer, pack, bike, roadDown, pet, snow, truck, wood }; // 給 woodcut-fate*.js（落選結局）用
  global.WoodcutArt.register(S, {});
})(window);
