/**
 * 錢幣花色的木刻版畫：每案兩題場景、一張結局（全部程式繪製）
 * 共用零件來自 woodcut.js 與 woodcut-cups.js 的 kit
 */
(function (global) {
  const K = global.WoodcutArt.kit;
  const { move, PAPER, INK, RED, W, H, G, line, skyHatch, sun, ground, person } = K;
  const { rot, poly, rect, circ, path, mini } = K;

  // ---- 裁縫：鐵塔 ----
  // 斜撐：兩條邊柱之間一格一格的叉
  function lattice(a, b, n, w = 2) {
    const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    let s = "";
    for (let i = 0; i < n; i++) {
      const a0 = mix(a[0], a[1], i / n), a1 = mix(a[0], a[1], (i + 1) / n);
      const b0 = mix(b[0], b[1], i / n), b1 = mix(b[0], b[1], (i + 1) / n);
      s += line([a0, b1], w) + line([b0, a1], w) + line([a1, b1], w);
    }
    return s + line(a, w * 2.2) + line(b, w * 2.2);
  }
  // 塔腳到第一層，再往上收到塔頂
  function tower(cx) {
    const L = [[cx - 100, G], [cx - 58, 14]], L2 = [[cx - 64, G], [cx - 34, 14]];
    const flip = (pts) => pts.map(([x, y]) => [2 * cx - x, y]);
    const back = poly([...L, L2[1], L2[0]], PAPER) + poly([...flip(L), flip(L2)[1], flip(L2)[0]], PAPER) +
      poly([[cx - 48, 0], [cx - 22, -92], [cx + 22, -92], [cx + 48, 0]], PAPER) + poly([[cx - 18, -104], [cx - 5, -206], [cx + 5, -206], [cx + 18, -104]], PAPER);
    return back + lattice(L, L2, 5) + lattice(flip(L), flip(L2), 5) +
      path(`M${cx - 62} 118 C${cx - 50} 34 ${cx + 50} 34 ${cx + 62} 118`, "none", 5) +
      rect(cx - 70, 0, 140, 15) + line([[cx - 64, 7], [cx + 64, 7]], 1.4, PAPER) +
      lattice([[cx - 48, 0], [cx - 22, -92]], [[cx - 24, 0], [cx - 8, -92]], 4, 1.7) + lattice([[cx + 48, 0], [cx + 22, -92]], [[cx + 24, 0], [cx + 8, -92]], 4, 1.7) +
      rect(cx - 30, -104, 60, 12) + lattice([[cx - 18, -104], [cx - 5, -206]], [[cx + 18, -104], [cx + 5, -206]], 7, 1.7);
  }
  // 摺起來的降落傘大衣：比一般大衣厚，背後有兜帽
  function coat(x, gy = G) {
    return path(`M${x - 6} ${gy - 50} C${x - 20} ${gy - 58} ${x - 21} ${gy - 38} ${x - 13} ${gy - 34} Z`, RED, 2.2) +
      path(`M${x - 7} ${gy - 48} L${x + 7} ${gy - 48} L${x + 12} ${gy - 28} L${x + 15} ${gy - 11} Q${x} ${gy - 6} ${x - 15} ${gy - 11} L${x - 12} ${gy - 28} Z`, RED, 2.4) +
      line([[x, gy - 46], [x, gy - 10]], 1.6) + line([[x - 6, gy - 32], [x - 9, gy - 13]], 1.2, PAPER) + line([[x + 6, gy - 32], [x + 9, gy - 13]], 1.2, PAPER);
  }
  const tailor = (x, gy = G) => person(x, "stand", { ground: gy }) + move("flap", coat(x, gy), x, gy - 48);
  // 三腳架上的老攝影機，鏡頭朝右（flip 朝左）
  function camera(x, flip, gy = G, rolling = false) {
    const f = flip ? -1 : 1;
    const X = (d) => x + d * f;
    return line([[x, gy - 40], [X(-11), gy]], 3) + line([[x, gy - 40], [X(11), gy]], 3) + line([[x, gy - 40], [x, gy]], 3) +
      rect(x - 11, gy - 58, 22, 18) + rect(f > 0 ? x + 11 : x - 18, gy - 53, 7, 8, PAPER, 2) + circ(X(-3), gy - 49, 4, PAPER) + circ(X(-3), gy - 49, 1.6) +
      (rolling ? move("crank", line([[X(-11), gy - 49], [X(-11), gy - 57]], 2.6) + circ(X(-11), gy - 58, 2.6), X(-11), gy - 49) : "");
  }
  // 靠在箱子旁的假人：沒有白線的布偶，關節用圓點
  function dummy(x, gy = G) {
    return line([[x, gy - 46], [x, gy - 24]], 9) + line([[x, gy - 46], [x, gy - 24]], 5, PAPER) +
      [[[x, gy - 24], [x - 6, gy]], [[x, gy - 24], [x + 6, gy]], [[x, gy - 43], [x - 11, gy - 29]], [[x, gy - 43], [x + 11, gy - 29]]].map((l) => line(l, 6.5) + line(l, 2.8, PAPER)).join("") +
      circ(x, gy - 55, 7.5, PAPER, 2.4) + line([[x - 4, gy - 58], [x + 4, gy - 52]], 1.4) + line([[x + 4, gy - 58], [x - 4, gy - 52]], 1.4);
  }
  // 第一層平台往外看：腳下是城市屋頂
  function rooftops() {
    let s = "";
    [[176, 26, 24], [204, 22, 34], [240, 30, 20], [272, 24, 30], [300, 26, 22], [328, 26, 32]].forEach(([x, w, h]) => {
      s += rect(x, 152 - h, w, h, PAPER, 1.8) + poly([[x - 2, 152 - h], [x + 4, 144 - h], [x + w - 4, 144 - h], [x + w + 2, 152 - h]]);
      for (let i = x + 5; i < x + w - 4; i += 7) s += rect(i, 158 - h, 3, 4);
    });
    return s;
  }
  function deck(x1 = 172) {
    // 上方的鋼架與左側塔柱
    let s = lattice([[20, K.tall ? K.SKY : 8], [20, 112]], [[58, K.tall ? K.SKY : 8], [58, 112]], K.tall ? 9 : 3, 2.2);
    s = rect(20, K.tall ? K.SKY : 8, 38, 340, PAPER) + s;
    s += rect(8, 112, x1 - 8, 42) + line([[14, 118], [x1 - 6, 118]], 1.4, PAPER);
    for (let x = 14; x < x1 - 14; x += 20) s += line([[x, 124], [x + 20, 148]], 1.6, PAPER) + line([[x + 20, 124], [x, 148]], 1.6, PAPER);
    return s;
  }
  const rail = (x0, x1, gy) => line([[x0, gy - 24], [x1, gy - 24]], 4) + [x0, (x0 + x1) / 2, x1].map((x) => line([[x, gy - 24], [x, gy]], 3)).join("");

  const S = {
    "p20_tailor_coat:step1": () =>
      skyHatch() + sun(310, 24, 15) + tower(180) + ground() + camera(44) + person(20, "stand") + person(78, "phone").replace(/<rect[^>]*>/, "") +
      tailor(180) + person(222, "stand") + dummy(268) + rect(284, G - 20, 30, 20) + line([[288, G - 14], [310, G - 14]], 1.3, PAPER) + person(334, "stand"),
    "p20_tailor_coat:step2": () =>
      skyHatch(8, 100) + sun(280, 20, 15) + rooftops() + deck() + K.wind(8, 176, 236) + K.wind(74, 196, 262) + camera(78, false, 112, true) + person(110, "stand", { ground: 112 }) + rail(130, 168, 112) + tailor(148, 112),
    "p20_tailor_coat:end": () =>
      skyHatch(8, 100) + sun(300, 0, 15) + rooftops() + deck(128) + camera(70, false, 112) + mini(102, 112, 1, "panic") + rail(112, 126, 112) +
      // 裹成一團的大衣，紙片還在上面飄
      rot(158, 214, 66, line([[208, 86], [204, 104]], 7) + line([[220, 86], [226, 102]], 7) + circ(214, 34, 8) +
        path("M206 42 C188 52 194 82 202 90 C210 96 222 95 228 88 C236 76 238 52 222 42 Z", RED, 2.6) + line([[200, 58], [230, 70]], 1.8) + line([[199, 70], [226, 84]], 1.8) + line([[208, 48], [232, 58]], 1.4, PAPER)) +
      [[190, 6, 26], [214, -4, 32], [236, 8, 24]].map(([x, y, l]) => line([[x, y], [x, y + l]], 2.2)).join("") +
      path("M126 -36 L162 -48 L168 -26 L132 -14 Z", PAPER, 3) + line([[136, -30], [156, -37]], 1.4) + line([[139, -23], [154, -28]], 1.4) + path("M174 -46 q9 -7 17 0", "none", 2.4) + path("M120 -8 q-9 6 -17 0", "none", 2.4),
  };

  K.pentacles = { tower, rooftops, deck, rail, camera, dummy, coat }; // 給 woodcut-fate*.js（落選結局）用
  global.WoodcutArt.register(S, {});
})(window);
