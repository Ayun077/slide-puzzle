/**
 * 倒推玩法的現場圖與牌面：只畫事後的樣子，不畫出原因
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { PAPER, INK, RED, G, line, at, skyHatch, sun, ground, person, car, rays, cardHatch, cardGround } = K;
  const { rot, poly, rect, circ, path, moon, disc, gun, tire, oak, bough, chainsaw, umbrella, night } = K;

  // 躺在地上的人：頭朝右
  const lying = (x, gy = G) => rot(90, x, gy - 7, person(x, "stand", { ground: gy + 23 }));
  // 燒過的樹：只剩樹幹與斷枝
  const burnt = (x, gy, h) => line([[x, gy], [x, gy - h]], 6) + [[0.45, -1], [0.6, 1], [0.78, -1]].map(([t, d]) => line([[x, gy - h * t], [x + d * h * 0.2, gy - h * (t + 0.13)]], 3.5)).join("");
  const smoke = (x, y) => path(`M${x} ${y} q-7 -8 0 -15 t0 -15 t0 -13`, "none", 1.8);
  const diver = (x, y) => rot(18, x, y, person(x, "fly", { ground: y + 30 }) + rect(x - 14, y - 20, 9, 23, RED, 2) + line([[x - 5, y - 28], [x + 7, y - 28]], 5, PAPER) + poly([[x - 12, y + 24], [x - 28, y + 34], [x - 10, y + 35]]) + poly([[x + 12, y + 24], [x + 26, y + 36], [x + 8, y + 35]]));
  const hubcap = (x, y, r) => circ(x, y, r) + circ(x, y, r * 0.66, PAPER) + [0, 60, 120].map((a) => rot(a, x, y, line([[x - r * 0.55, y], [x + r * 0.55, y]], r * 0.11))).join("") + circ(x, y, r * 0.18) + path(`M${x + r * 0.2} ${y - r * 0.5} l${r * 0.22} ${r * 0.06} l-${r * 0.08} ${r * 0.2} l-${r * 0.22} -${r * 0.1} Z`, RED, 1.6);

  const scenes = {
    "c15_scuba_tree:reverse": () => skyHatch() + ground() + [26, 66, 108, 238, 284, 330].map((x, i) => burnt(x, G, 52 + (i % 3) * 14)).join("") + [46, 130, 262, 308].map((x) => smoke(x, 126)).join("") + burnt(176, G, 88) + diver(178, 44) + person(212, "urge", { flip: true }),
    "s06_saw_own_branch:reverse": () => skyHatch() + sun(322, 34, 13) + ground() + oak(true) + at(156, 88, 0.62, bough().replace("M88 62", "M112 63").replace("L88 82 Z", "L112 81 Z")) + lying(186) + chainsaw(142, G - 7, 0),
    "s01_gun_hammer:reverse": () => night(60) + ground() + car(206) + hubcap(230, G - 10, 13) + lying(140) + gun(184, G - 10, 0.75, 0) + person(46, "panic"),
    "s13_umbrella_jump:reverse": () => skyHatch(8, 70) + rect(8, 12, 92, G - 12) + ground() + [0, 1, 2, 3].map((f) => [0, 1, 2].map((i) => rect(18 + i * 27, 18 + f * 32, 15, 17, PAPER)).join("")).join("") + rect(72, 50, 15, 17, INK) + path("M74 50 q14 2 22 -2 q8 -3 14 3 q-5 5 -3 12 q-9 -3 -16 1 q-8 4 -17 3 Z", PAPER, 2) + lying(160) + rot(38, 206, G - 4, umbrella(206, G - 2, 0.95, true)) + [[130, 40, 34], [150, 52, 26], [214, 34, 30]].map(([x, y, l]) => line([[x, y], [x + l, y]], 1.8)).join("") + [284, 322].map((x) => person(x, "panic")).join(""),
  };
  const cards = {
    "c15_scuba_tree:reverse": () => cardHatch(16, 120) + at(120, 44, 0.8, sun(0, 0)) + cardGround(170) + burnt(28, 172, 70) + burnt(134, 172, 60) + burnt(80, 172, 96) + smoke(52, 160) + smoke(108, 160) + diver(82, 66),
    "s06_saw_own_branch:reverse": () => cardHatch(16, 120) + at(116, 44, 0.9, sun(0, 0)) + poly([[9, 30], [40, 20], [46, 80], [74, 84], [72, 102], [43, 104], [52, 191], [9, 191]]) + `<ellipse cx="73" cy="93" rx="4" ry="9" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>` + cardGround(170) + chainsaw(114, 162, 0),
    "s01_gun_hammer:reverse": () => rays(80, 92, 54, 96, 26) + disc(80, 92, 50) + cardGround(164) + hubcap(80, 92, 44),
    "s13_umbrella_jump:reverse": () => cardHatch(16, 120) + at(80, 50, 1, sun(0, 0)) + cardGround(162) + umbrella(80, 164, 1.5, true),
  };
  global.WoodcutArt.register(scenes, cards);
})(window);
