/**
 * 塔羅木刻版畫風的題目場景（2026-12-15，使用者從五種畫風提案中選定）
 * 米色紙、粗黑刻線、只有一處朱紅；全部用程式畫，不用外部圖檔。
 * WoodcutArt.render(caseId, nodeId) 回傳 SVG 字串；沒有這一題的畫面時回傳 null。
 */
(function (global) {
  const PAPER = "#ede1c6";
  const INK = "#1b140e";
  const RED = "#9c2a1a";
  const W = 360;
  const H = 160;
  const G = 140; // 地面

  const P = (pts) => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const line = (pts, w = 2, c = INK) =>
    `<path d="${P(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // ---- 背景 ----
  function skyHatch(top = 8, bottom = 112) {
    let s = "";
    for (let y = top; y < bottom; y += 5) {
      s += `<line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="${INK}" stroke-width="${y < top + 40 ? 1.5 : 0.8}"/>`;
    }
    return s;
  }
  function plankWall(top = 8, bottom = G) {
    let s = `<rect x="8" y="${top}" width="${W - 16}" height="${bottom - top}" fill="${PAPER}"/>`;
    for (let x = 14; x < W - 8; x += 16) s += `<line x1="${x}" y1="${top}" x2="${x}" y2="${bottom}" stroke="${INK}" stroke-width="1.1"/>`;
    for (let x = 14; x < W - 8; x += 16) s += `<line x1="${x + 7}" y1="${top + 10 + (x % 32)}" x2="${x + 7}" y2="${top + 22 + (x % 32)}" stroke="${INK}" stroke-width=".6"/>`;
    return s;
  }
  function sun(cx, cy, r = 18) {
    let s = `<circle cx="${cx}" cy="${cy}" r="${r + 24}" fill="${PAPER}"/>`;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      s += line([[cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6)], [cx + Math.cos(a) * (r + 18), cy + Math.sin(a) * (r + 18)]], 2.2);
    }
    return s + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${RED}" stroke="${INK}" stroke-width="2"/>`;
  }
  function ground(path) {
    let s = `<path d="${path || `M8 ${G} L${W - 8} ${G} L${W - 8} ${H - 8} L8 ${H - 8} Z`}" fill="${INK}"/>`;
    for (let x = 14; x < W - 12; x += 9) s += `<path d="M${x} ${G + 8} l3 -5 l3 5" fill="none" stroke="${PAPER}" stroke-width="1.1"/>`;
    return s;
  }
  function floorBoards() {
    let s = `<rect x="8" y="${G}" width="${W - 16}" height="${H - 8 - G}" fill="${INK}"/>`;
    for (let x = 20; x < W - 10; x += 26) s += `<line x1="${x}" y1="${G + 3}" x2="${x - 6}" y2="${H - 10}" stroke="${PAPER}" stroke-width="1"/>`;
    return s;
  }
  function frame(inner) {
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img">
      <rect width="${W}" height="${H}" fill="${PAPER}"/>
      ${inner}
      <rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="none" stroke="${INK}" stroke-width="4"/>
      <rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="none" stroke="${INK}" stroke-width="1"/>
    </svg>`;
  }

  // ---- 人物：粗墨線＋一條刻出來的白線 ----
  const POSES = {
    stand: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-6, -30]], [[0, -44], [6, -30]]] },
    phone: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-6, -30]], [[0, -44], [9, -50], [8, -58]]], phone: [3, -70, 9, 13] },
    reach: { head: [12, -56], limbs: [[[8, -48], [-2, -24]], [[-2, -24], [-12, 0]], [[-2, -24], [6, 0]], [[6, -44], [-6, -32]], [[7, -45], [28, -48], [42, -42]]] },
    crouch: { head: [6, -36], limbs: [[[3, -29], [-4, -14]], [[-4, -14], [8, -9], [7, 0]], [[-4, -14], [-9, 0]], [[2, -25], [14, -14]]] },
    urge: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-6, -30]], [[0, -44], [14, -48], [24, -52]]] },
    work: { head: [4, -56], limbs: [[[3, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [7, 0]], [[2, -44], [14, -36], [22, -34]], [[3, -42], [16, -32], [24, -31]]] },
    pat: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-6, -30]], [[0, -44], [10, -58], [18, -60]]] },
    lower: { head: [7, -48], limbs: [[[5, -40], [-2, -22]], [[-2, -22], [10, -15], [9, 0]], [[-2, -22], [-7, 0]], [[3, -36], [14, -27]], [[3, -36], [-8, -26]]] },
  };
  function person(x, pose, opt = {}) {
    const p = POSES[pose] || POSES.stand;
    const f = opt.flip ? -1 : 1;
    const gy = opt.ground == null ? G : opt.ground;
    const T = (pt) => [x + pt[0] * f, gy + pt[1]];
    let s = "";
    p.limbs.forEach((l) => (s += line(l.map(T), 7.5)));
    const h = T(p.head);
    s += `<circle cx="${h[0]}" cy="${h[1]}" r="8" fill="${INK}"/>`;
    const t = p.limbs[0].map(T);
    s += line([[t[0][0] + 1.6 * f, t[0][1] + 3], [t[1][0] + 1.6 * f, t[1][1] - 3]], 1.1, PAPER);
    if (p.phone) {
      const [px, py, pw, ph] = p.phone;
      const X = f > 0 ? x + px : x - px - pw;
      s += `<rect x="${X}" y="${gy + py}" width="${pw}" height="${ph}" rx="1.5" fill="${opt.phoneRed ? RED : PAPER}" stroke="${INK}" stroke-width="2"/>`;
    }
    return s;
  }

  // ---- 道具 ----
  function lion(ox = 0, oy = 0) {
    const g = (s) => `<g transform="translate(${ox} ${oy})">${s}</g>`;
    let s = line([[346, 130], [356, 126], [356, 114], [352, 108]], 3.5);
    s += `<circle cx="352" cy="106" r="4" fill="${INK}"/>`;
    s += `<path d="M258 128 C262 110 300 104 330 110 C348 114 352 130 344 140 L262 140 C254 140 254 134 258 128 Z" fill="${INK}"/>`;
    s += `<path d="M226 136 C226 132 230 131 236 131 L262 131 L262 140 L230 140 C227 140 226 138 226 136 Z" fill="${INK}"/>`;
    const cx = 252, cy = 118, R = 20, N = 11;
    let d = "";
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, am = ((i - 0.5) / N) * Math.PI * 2;
      const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      d += i ? ` Q${(cx + Math.cos(am) * (R + 7)).toFixed(1)} ${(cy + Math.sin(am) * (R + 7)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    s += `<path d="${d}Z" fill="${INK}"/>`;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      if (Math.cos(a) < -0.2) continue; // 臉那一側不刻線
      s += line([[cx + Math.cos(a) * 13, cy + Math.sin(a) * 13], [cx + Math.cos(a) * 21, cy + Math.sin(a) * 21]], 1.3, PAPER);
    }
    s += `<circle cx="244" cy="121" r="11" fill="${INK}"/>`;
    s += `<path d="M235 123 C230 124 230 130 237 130" fill="${INK}" stroke="${INK}" stroke-width="2"/>`;
    s += line([[239, 118], [242, 120.4], [245, 118]], 1.4, PAPER);
    s += `<path d="M276 126 C296 120 318 120 330 128" fill="none" stroke="${PAPER}" stroke-width="1.4"/>`;
    s += `<path d="M282 132 C300 127 316 127 328 133" fill="none" stroke="${PAPER}" stroke-width="1.2"/>`;
    return g(s);
  }
  function woodRail(x) {
    return line([[x, 112], [x, G]], 5) + line([[x + 26, 112], [x + 26, G]], 5) + line([[x - 6, 118], [x + 32, 118]], 5) + line([[x - 6, 128], [x + 32, 128]], 5);
  }
  function mesh(x0, x1, top = 68) {
    let s = "";
    for (let x = x0; x <= x1; x += 4) s += `<line x1="${x}" y1="${top}" x2="${x}" y2="${G}" stroke="${INK}" stroke-width="2.4"/>`;
    return s + line([[x0 - 4, top], [x1 + 4, top]], 5);
  }
  function shell(x, y, len = 46, angle = 0) {
    // 砲彈：黃銅殼（朱紅）＋尖頭
    return `<g transform="translate(${x} ${y}) rotate(${angle})">
      <rect x="0" y="-8" width="${len}" height="16" rx="2" fill="${RED}" stroke="${INK}" stroke-width="2"/>
      <path d="M${len} -8 C${len + 12} -7 ${len + 20} -3 ${len + 22} 0 C${len + 20} 3 ${len + 12} 7 ${len} 8 Z" fill="${INK}"/>
      <line x1="6" y1="-8" x2="6" y2="8" stroke="${INK}" stroke-width="2"/>
      <line x1="${len * 0.45}" y1="-4" x2="${len * 0.85}" y2="-4" stroke="${PAPER}" stroke-width="1.2"/>
    </g>`;
  }
  function bench(x, w = 110, h = 34) {
    return `<rect x="${x}" y="${G - h}" width="${w}" height="7" fill="${INK}"/>` +
      line([[x + 6, G - h + 6], [x + 6, G]], 5) + line([[x + w - 6, G - h + 6], [x + w - 6, G]], 5) +
      line([[x + 12, G - h + 3], [x + w - 12, G - h + 3]], 1, PAPER);
  }
  function lamp(x) {
    return line([[x, 8], [x, 30]], 1.5) + `<path d="M${x - 12} 40 L${x - 6} 30 L${x + 6} 30 L${x + 12} 40 Z" fill="${INK}"/>` +
      line([[x - 18, 46], [x - 26, 54]], 1.2) + line([[x, 46], [x, 56]], 1.2) + line([[x + 18, 46], [x + 26, 54]], 1.2);
  }
  function battery(x) {
    return `<rect x="${x}" y="${G - 18}" width="26" height="18" fill="${INK}"/>` +
      `<rect x="${x + 3}" y="${G - 22}" width="5" height="4" fill="${INK}"/><rect x="${x + 18}" y="${G - 22}" width="5" height="4" fill="${INK}"/>` +
      `<text x="${x + 6}" y="${G - 6}" font-size="9" fill="${PAPER}" font-family="Georgia,serif">+ −</text>`;
  }
  function airbag(x, y, w = 46, h = 22) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${RED}" stroke="${INK}" stroke-width="2"/>` +
      line([[x + 8, y + 6], [x + w - 10, y + 5]], 1.2, PAPER) + line([[x + w * 0.5, y + 3], [x + w * 0.5, y + h - 3]], 1.2, INK);
  }
  function blankets(x, w = 66) {
    let s = "";
    for (let i = 0; i < 3; i++) {
      const y = G - 9 * (i + 1);
      s += `<rect x="${x - i * 2}" y="${y}" width="${w + i * 4}" height="9" rx="3" fill="${i % 2 ? PAPER : INK}" stroke="${INK}" stroke-width="2"/>`;
      if (!(i % 2)) for (let k = x + 6; k < x + w; k += 8) s += line([[k, y + 3], [k + 3, y + 6]], 1, PAPER);
      else for (let k = x + 6; k < x + w; k += 8) s += line([[k, y + 3], [k + 3, y + 6]], 1, INK);
    }
    return s;
  }
  function car(x, gy = G, roofTilt = 0) {
    let s = `<path d="M${x + 4} ${gy - 10} L${x + 4} ${gy - 26} Q${x + 10} ${gy - 30} ${x + 24} ${gy - 32} L${x + 38} ${gy - 46} Q${x + 44} ${gy - 50} ${x + 56} ${gy - 50} L${x + 82} ${gy - 50} Q${x + 90} ${gy - 50} ${x + 96} ${gy - 40} L${x + 106} ${gy - 32} Q${x + 118} ${gy - 30} ${x + 120} ${gy - 22} L${x + 120} ${gy - 10} Z" fill="${INK}"/>`;
    s += `<path d="M${x + 42} ${gy - 33} L${x + 50} ${gy - 44} L${x + 66} ${gy - 44} L${x + 66} ${gy - 33} Z" fill="${PAPER}"/>`;
    s += `<path d="M${x + 71} ${gy - 33} L${x + 71} ${gy - 44} L${x + 84} ${gy - 44} L${x + 92} ${gy - 33} Z" fill="${PAPER}"/>`;
    s += line([[x + 10, gy - 22], [x + 112, gy - 22]], 1, PAPER);
    [x + 28, x + 96].forEach((cx) => {
      s += `<circle cx="${cx}" cy="${gy - 8}" r="11" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/><circle cx="${cx}" cy="${gy - 8}" r="4" fill="${PAPER}"/>`;
    });
    return s;
  }
  function sofa(x, y, w = 62, tilt = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${tilt} ${w / 2} 12)">
      <rect x="0" y="0" width="${w}" height="12" rx="4" fill="${RED}" stroke="${INK}" stroke-width="2"/>
      <rect x="-4" y="6" width="10" height="16" rx="4" fill="${RED}" stroke="${INK}" stroke-width="2"/>
      <rect x="${w - 6}" y="6" width="10" height="16" rx="4" fill="${RED}" stroke="${INK}" stroke-width="2"/>
      <rect x="4" y="12" width="${w - 8}" height="10" rx="2" fill="${RED}" stroke="${INK}" stroke-width="2"/>
      <line x1="${w / 2}" y1="13" x2="${w / 2}" y2="21" stroke="${INK}" stroke-width="1.6"/>
      <line x1="8" y1="4" x2="${w - 10}" y2="4" stroke="${PAPER}" stroke-width="1.2"/>
    </g>`;
  }
  function buildings() {
    let s = "";
    [[14, 52, 40], [58, 70, 34], [96, 44, 46], [146, 62, 30], [180, 38, 52], [236, 56, 36], [276, 46, 44], [324, 64, 28]].forEach(([x, top, w]) => {
      s += `<rect x="${x}" y="${top}" width="${w}" height="${G - top}" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`;
      for (let wy = top + 8; wy < G - 12; wy += 12) for (let wx = x + 6; wx < x + w - 6; wx += 10) s += `<rect x="${wx}" y="${wy}" width="4" height="5" fill="${INK}"/>`;
    });
    return s;
  }
  function wind(y, x0, x1) {
    return `<path d="M${x0} ${y} C${x0 + 20} ${y - 6} ${x1 - 30} ${y + 6} ${x1} ${y - 2}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M${x1} ${y - 2} c6 -2 6 -9 0 -9" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  const zz = (x, y) => `<text x="${x}" y="${y}" font-size="13" font-weight="700" fill="${INK}" font-family="Georgia,serif" font-style="italic">z z</text>`;

  // ---- 各題畫面 ----
  const moatGround = `M8 ${G} L222 ${G} L228 152 L8 152 Z M240 152 L246 ${G} L${W - 8} ${G} L${W - 8} 152 Z`;
  const SCENES = {
    // 聖杯王牌：雙層欄杆之間
    "c01_zoo_fence:step1": () =>
      skyHatch() + sun(300, 40) + ground(moatGround) + `<rect x="222" y="${G}" width="24" height="12" fill="${INK}"/>` +
      woodRail(104) + mesh(196, 224) + lion() + zz(272, 92) +
      person(40, "phone") + person(68, "phone") + person(160, "stand"),
    // 聖杯王牌：最後一道鐵網
    "c01_zoo_fence:step2": () =>
      skyHatch() + sun(300, 40) + ground(moatGround) + `<rect x="222" y="${G}" width="24" height="12" fill="${INK}"/>` +
      woodRail(110) + mesh(196, 224) + lion() +
      person(40, "phone") + person(68, "phone") + person(168, "reach"),
    // 權杖三：三天工錢的黃銅殼
    "w04_uxo_anvil:w04_1": () =>
      plankWall() + lamp(180) + floorBoards() + shell(128, G - 9, 48, 0) +
      person(62, "crouch") + person(92, "crouch") + person(250, "crouch", { flip: true }),
    // 權杖三：磨出來的序號
    "w04_uxo_anvil:w04_2": () => {
      let flakes = "";
      [[214, 86], [222, 80], [230, 88], [208, 78], [236, 82], [218, 72]].forEach(([x, y]) => (flakes += `<rect x="${x}" y="${y}" width="3" height="3" fill="${INK}" transform="rotate(30 ${x} ${y})"/>`));
      return plankWall() + lamp(180) + floorBoards() + bench(140, 120) + shell(156, G - 44, 52, 0) +
        `<rect x="204" y="${G - 56}" width="14" height="10" fill="${INK}"/><circle cx="212" cy="${G - 44}" r="7" fill="none" stroke="${INK}" stroke-width="3"/>` +
        flakes + person(252, "work", { flip: true }) + person(50, "stand") + person(96, "urge");
    },
    // 寶劍七：宵夜賭局
    "s07_airbag_seat:step1": () =>
      plankWall() + lamp(200) + floorBoards() + battery(270) +
      `<path d="M276 ${G - 22} C266 ${G - 40} 240 ${G - 10} 224 ${G - 14}" fill="none" stroke="${INK}" stroke-width="2.2"/>` +
      airbag(176, G - 22) + person(42, "phone") + person(70, "phone") + person(98, "phone") + person(140, "stand"),
    // 寶劍七：三層棉被
    "s07_airbag_seat:step2": () =>
      plankWall() + lamp(200) + floorBoards() + battery(290) +
      `<path d="M296 ${G - 22} C286 ${G - 46} 262 ${G - 30} 246 ${G - 38}" fill="none" stroke="${INK}" stroke-width="2.2"/>` +
      blankets(186, 62) + airbag(194, G - 49, 48, 20) +
      person(42, "phone") + person(70, "phone") + person(98, "phone") + person(160, "lower"),
    // 錢幣七：半小時內搬走就免費
    "p07_roof_sofa:step1": () =>
      skyHatch(8, 60) + buildings() + `<rect x="8" y="${G}" width="${W - 16}" height="12" fill="${INK}"/>` +
      line([[8, G + 4], [W - 8, G + 4]], 1, PAPER) +
      car(150) + sofa(56, G - 22) + person(126, "stand") + person(216, "pat", { flip: true }),
    // 錢幣七：再兩個出口
    "p07_roof_sofa:step2": () => {
      let posts = "";
      for (let x = 30; x < W; x += 80) posts += line([[x, 150], [x, 62]], 3) + line([[x, 62], [x + 18, 62]], 3);
      return skyHatch(8, 92) + posts +
        `<rect x="8" y="${G - 2}" width="${W - 16}" height="16" fill="${INK}"/>` + line([[8, G + 4], [W - 8, G + 4]], 1.2, PAPER) +
        line([[8, G - 12], [W - 8, G - 12]], 3) +
        car(160, G - 2) + sofa(186, G - 74, 64, -9) +
        line([[214, G - 40], [222, G - 58], [230, G - 62]], 6) + line([[244, G - 40], [250, G - 58], [254, G - 64]], 6) +
        wind(60, 60, 150) + wind(78, 40, 140) + wind(46, 270, 340) + wind(96, 290, 346);
    },
  };

  function render(caseId, nodeId) {
    const fn = SCENES[`${caseId}:${nodeId}`];
    return fn ? frame(fn()) : null;
  }
  function has(caseId, nodeId) {
    return Boolean(SCENES[`${caseId}:${nodeId}`]);
  }

  global.WoodcutArt = { render, has };
})(window);
