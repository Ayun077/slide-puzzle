/**
 * 塔羅木刻版畫風的題目場景（2026-12-15，使用者從五種畫風提案中選定）
 * 米色紙、粗黑刻線、只有一處朱紅；全部用程式畫，不用外部圖檔。
 * WoodcutArt.render(caseId, nodeId) 回傳 SVG 字串；沒有這一題的畫面時回傳 null。
 */
(function (global) {
  const PAPER = "#ede1c6";
  const INK = "#1b140e";
  const RED = "#9c2a1a";
  // 題目文字點名顏色的東西才用，其他一律朱紅
  const TEAL = "#1f6d78", ICE = "#8dbac8", DEEP = "#1c5a5e", LEMON = "#dcae2c", BRASS = "#c08c2e";
  const W = 360;
  const H = 160;
  const G = 140; // 地面
  const SKY = -220; // 滿版時畫面往上長到這裡（kit.tall）

  const P = (pts) => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const line = (pts, w = 2, c = INK) =>
    `<path d="${P(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // 會動的零件包這一層；動作寫在 style.css 的 .mv-*，只有題目畫面與牌冊放大牌會動
  // ox、oy 是轉軸；delay 由位置算，同一畫面的東西才不會整齊劃一
  const move = (name, inner, ox = 0, oy = 0) =>
    `<g class="mv mv-${name}" style="transform-origin:${(+ox).toFixed(1)}px ${(+oy).toFixed(1)}px;animation-delay:-${(Math.abs(ox * 7 + oy * 3) % 60 / 10).toFixed(1)}s">${inner}</g>`;

  // ---- 背景 ----
  function skyHatch(top = 8, bottom = 112) {
    let s = "";
    if (kit.tall) {
      for (let y = top - 5; y > SKY - 5; y -= 5) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${INK}" stroke-width="${(1.5 + (1.3 * (8 - y)) / 228).toFixed(2)}"/>`;
      s += "<!--sun-->";
      s += kit.tall % 2 ? bigCloud(210, -118, 1.1) + bigCloud(-10, -168, 1.4) : bigCloud(20, -122, 1.2) + bigCloud(236, -172, 1.3);
    }
    for (let y = top; y < bottom; y += 5) {
      s += `<line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="${INK}" stroke-width="${y < top + 40 ? 1.5 : 0.8}"/>`;
    }
    return s;
  }
  const bigCloud = (x, y, k) =>
    `<g class="wc-cloud">${move("drift", at(x, y, k, `<path d="M0 0 C-4 -12 10 -18 20 -13 C26 -28 50 -28 56 -15 C66 -24 86 -18 86 -7 C96 -8 102 -2 100 4 L4 4 Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.2"/>` +
      line([[18, -4], [44, -4]], 1.2) + line([[54, -8], [78, -8]], 1.2) + line([[30, -14], [46, -16]], 1.2)), x, y)}</g>`;
  function plankWall(top = 8, bottom = G) {
    if (kit.tall && top === 8) top = SKY;
    let s = `<rect x="8" y="${top}" width="${W - 16}" height="${bottom - top}" fill="${PAPER}"/>`;
    for (let x = 14; x < W - 8; x += 16) s += `<line x1="${x}" y1="${top}" x2="${x}" y2="${bottom}" stroke="${INK}" stroke-width="1.1"/>`;
    for (let x = 14; x < W - 8; x += 16) s += `<line x1="${x + 7}" y1="${top + 10 + (x % 32)}" x2="${x + 7}" y2="${top + 22 + (x % 32)}" stroke="${INK}" stroke-width=".6"/>`;
    // 牆高了就釘兩道橫木
    if (top === SKY) s += [-150, -64].map((y) => `<rect x="0" y="${y}" width="${W}" height="11" fill="${INK}"/>` + line([[8, y + 4], [W - 8, y + 4]], 1.1, PAPER)).join("");
    return s;
  }
  function sun(cx, cy, r = 18) {
    if (kit.tall && cx) {
      kit.tall = 0; // 內層照原尺寸畫
      kit.hasSun = true;
      const big = at(Math.min(286, Math.max(74, cx)), cy - 46, 1.5, sun(0, 0, r));
      kit.tall = 1;
      return big;
    }
    let s = `<circle cx="${cx}" cy="${cy}" r="${r + 24}" fill="${PAPER}"/>`;
    const beams = ["", ""]; // 單數、雙數兩組光芒輪流伸長；整圈轉會像齒輪
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      beams[i % 2] += line([[cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6)], [cx + Math.cos(a) * (r + 18), cy + Math.sin(a) * (r + 18)]], 2.2);
    }
    return s + move("beams", beams[0], cx, cy) + move("beams mv-beams-b", beams[1], cx, cy) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${RED}" stroke="${INK}" stroke-width="2"/>`;
  }
  function ground(path) {
    let s = `<path d="${path || `M8 ${G} L${W - 8} ${G} L${W - 8} ${H - 8} L8 ${H - 8} Z`}" fill="${INK}"/>`;
    if (kit.tall) return s;
    for (let x = 14; x < W - 12; x += 9) s += `<path d="M${x} ${G + 8} l3 -5 l3 5" fill="none" stroke="${PAPER}" stroke-width="1.1"/>`;
    return s;
  }
  function floorBoards() {
    let s = `<rect x="8" y="${G}" width="${W - 16}" height="${H - 8 - G}" fill="${INK}"/>`;
    if (kit.tall) return s;
    for (let x = 20; x < W - 10; x += 26) s += `<line x1="${x}" y1="${G + 3}" x2="${x - 6}" y2="${H - 10}" stroke="${PAPER}" stroke-width="1"/>`;
    return s;
  }
  function frame(inner) {
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img">
      <rect width="${W}" height="${H}" fill="${PAPER}"/>
      <svg x="4" y="4" width="${W - 8}" height="${H - 8}" viewBox="4 4 ${W - 8} ${H - 8}" overflow="hidden">${inner}</svg>
      <rect x="4" y="4" width="${W - 8}" height="${H - 8}" fill="none" stroke="${INK}" stroke-width="4"/>
      <rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="none" stroke="${INK}" stroke-width="1"/>
    </svg>`;
  }

  // ---- 人物：粗墨線＋一條刻出來的白線 ----
  const POSES = {
    push: { head: [8, -50], limbs: [[[6, -42], [-6, -22]], [[-6, -22], [-18, 0]], [[-6, -22], [4, -12], [-2, 0]], [[5, -39], [22, -36]], [[4, -35], [22, -28]]] },
    sit: { head: [0, -38], limbs: [[[0, -30], [0, -8]], [[0, -8], [15, -10], [17, 0]], [[0, -8], [12, -6], [10, 0]], [[0, -26], [12, -16]], [[0, -26], [-8, -12]]] },
    drink: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-7, -30]], [[0, -44], [15, -46], [11, -57]]] },
    dive: { head: [0, -56], limbs: [[[0, -48], [0, -24]], [[0, -24], [-3, 4]], [[0, -24], [4, 4]], [[0, -45], [-5, -72]], [[0, -45], [5, -72]]] },
    panic: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-8, 0]], [[0, -26], [8, 0]], [[0, -44], [-11, -52], [-13, -66]], [[0, -44], [11, -52], [13, -66]]] },
    fly: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-13, -6]], [[0, -26], [12, -4]], [[0, -44], [-18, -54]], [[0, -44], [18, -56]]] },
    stand: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-6, -30]], [[0, -44], [6, -30]]] },
    phone: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-6, -30]], [[0, -44], [9, -50], [8, -58]]], phone: [3, -70, 9, 13] },
    reach: { head: [12, -56], limbs: [[[8, -48], [-2, -24]], [[-2, -24], [-12, 0]], [[-2, -24], [6, 0]], [[6, -44], [-6, -32]], [[7, -45], [28, -48], [42, -42]]] },
    crouch: { head: [6, -36], limbs: [[[3, -29], [-4, -14]], [[-4, -14], [8, -9], [7, 0]], [[-4, -14], [-9, 0]], [[2, -25], [14, -14]]] },
    urge: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-6, -30]], [[0, -44], [14, -48], [24, -52]]] },
    work: { head: [4, -56], limbs: [[[3, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [7, 0]], [[2, -44], [14, -36], [22, -34]], [[3, -42], [16, -32], [24, -31]]] },
    pat: { head: [0, -56], limbs: [[[0, -48], [0, -26]], [[0, -26], [-6, 0]], [[0, -26], [6, 0]], [[0, -44], [-6, -30]], [[0, -44], [10, -58], [18, -60]]] },
    lower: { head: [7, -48], limbs: [[[5, -40], [-2, -22]], [[-2, -22], [10, -15], [9, 0]], [[-2, -22], [-7, 0]], [[3, -36], [14, -27]], [[3, -36], [-8, -26]]] },
  };
  // 只有空著的手會揮；拿東西的姿勢整個人一起微微晃，免得手跟道具分開
  const WAVING = { urge: [4], pat: [4], panic: [3, 4] };
  function person(x, pose, opt = {}) {
    const p = POSES[pose] || POSES.stand;
    const f = opt.flip ? -1 : 1;
    const gy = opt.ground == null ? G : opt.ground;
    const T = (pt) => [x + pt[0] * f, gy + pt[1]];
    let s = "";
    p.limbs.forEach((l, i) => {
      const limb = line(l.map(T), 7.5);
      s += (WAVING[pose] || []).includes(i) ? move(pose === "panic" ? "flail" : "wave", limb, ...T(l[0])) : limb;
    });
    const h = T(p.head);
    s += `<circle cx="${h[0]}" cy="${h[1]}" r="8" fill="${INK}"/>`;
    const t = p.limbs[0].map(T);
    s += line([[t[0][0] + 1.6 * f, t[0][1] + 3], [t[1][0] + 1.6 * f, t[1][1] - 3]], 1.1, PAPER);
    if (p.phone) {
      const [px, py, pw, ph] = p.phone;
      const X = f > 0 ? x + px : x - px - pw;
      s += `<rect x="${X}" y="${gy + py}" width="${pw}" height="${ph}" rx="1.5" fill="${opt.phoneRed ? RED : PAPER}" stroke="${INK}" stroke-width="2"/>`;
    }
    return move("sway", s, x, gy);
  }

  // ---- 道具 ----
  function lion(ox = 0, oy = 0, awake = false) {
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
    s += awake
      ? `<circle cx="241" cy="118" r="3.4" fill="${PAPER}"/><circle cx="240" cy="118" r="1.5" fill="${INK}"/>` + line([[232, 128], [236, 125.5], [239, 128.5], [243, 126]], 1.3, PAPER)
      : line([[239, 118], [242, 120.4], [245, 118]], 1.4, PAPER);
    s += `<path d="M276 126 C296 120 318 120 330 128" fill="none" stroke="${PAPER}" stroke-width="1.4"/>`;
    s += `<path d="M282 132 C300 127 316 127 328 133" fill="none" stroke="${PAPER}" stroke-width="1.2"/>`;
    return move("breathe", g(s), 300 + ox, G + oy);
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
    return move("swing", line([[x, kit.tall ? SKY : 8], [x, 30]], 1.5) + `<path d="M${x - 12} 40 L${x - 6} 30 L${x + 6} 30 L${x + 12} 40 Z" fill="${INK}"/>` +
      line([[x - 18, 46], [x - 26, 54]], 1.2) + line([[x, 46], [x, 56]], 1.2) + line([[x + 18, 46], [x + 26, 54]], 1.2), x, kit.tall ? SKY : 8);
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
    if (kit.tall) return [0, 1, 2].map((i) => { const y = G - 9 * (i + 1), a = x - 6 + i * 2, b = a + w + 12 - i * 4; return `<path d="M${a + 3} ${y} L${b - 5} ${y} Q${b + 3} ${y + 4.5} ${b - 5} ${y + 9} L${a + 3} ${y + 9} Q${a - 3} ${y + 4.5} ${a + 3} ${y} Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.4"/><path d="M${a + 5} ${y + 4.5} L${b - 4} ${y + 4.5}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="5 4"/>`; }).join("");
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
    [[14, 52, 40], [58, 70, 34], [96, 44, 46], [146, 62, 30], [180, 38, 52], [236, 56, 36], [276, 46, 44], [324, 64, 28]].forEach(([x, top, w], i) => {
      if (kit.tall) top -= 70 + ((i * 37) % 60);
      s += `<rect x="${x}" y="${top}" width="${w}" height="${G - top}" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`;
      for (let wy = top + 8; wy < G - 12; wy += 12) for (let wx = x + 6; wx < x + w - 6; wx += 10) s += `<rect x="${wx}" y="${wy}" width="4" height="5" fill="${INK}"/>`;
    });
    return s;
  }
  function wind(y, x0, x1) {
    return move("gust", `<path d="M${x0} ${y} C${x0 + 20} ${y - 6} ${x1 - 30} ${y + 6} ${x1} ${y - 2}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M${x1} ${y - 2} c6 -2 6 -9 0 -9" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`, x0, y);
  }
  const zz = (x, y) => move("float", `<text x="${x}" y="${y}" font-size="13" font-weight="700" fill="${INK}" font-family="Georgia,serif" font-style="italic">z z</text>`, x, y);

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
      person(40, "phone") + person(68, "phone") + person(168, "stand"),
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
      person(42, "phone") + person(70, "phone") + person(98, "phone") + person(140, "stand"),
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

    // ---- 結局 ----
    "c01_zoo_fence:end": () =>
      skyHatch() + sun(300, 40) + ground(moatGround) + `<rect x="222" y="${G}" width="24" height="12" fill="${INK}"/>` +
      woodRail(112) + mesh(176, 204) + lion(0, 0, true) +
      droppedPhone(86, G - 4, 78) + droppedPhone(216, G - 5, -80) +
      person(38, "panic") + person(70, "panic"),
    "s07_airbag_seat:end": () =>
      plankWall() + `<rect x="8" y="8" width="${W - 16}" height="20" fill="${INK}"/>` + line([[14, 23], [W - 14, 23]], 1.2, PAPER) +
      burst(220, 26, 34, 21, 12, PAPER, 0.26) + `<rect x="0" y="0" width="${W}" height="8" fill="${PAPER}"/>` +
      (kit.tall ? [...Array(22)].map((_, i) => `<line x1="${14 + i * 16}" y1="0" x2="${14 + i * 16}" y2="8" stroke="${INK}" stroke-width="1.1"/>`).join("") : "") +
      line([[220, 10], [220, 36]], 10) + line([[220, 36], [206, 50], [198, 68]], 8) + line([[220, 36], [233, 52], [246, 64]], 8) +
      line([[198, 68], [190, 68]], 6) + line([[246, 64], [252, 70]], 6) +
      line([[176, 48], [176, 72]], 1.8) + line([[220, 56], [220, 76]], 1.8) + line([[266, 48], [266, 72]], 1.8) +
      floorBoards() + blankets(186, 66) + airbag(176, G - 58, 88, 32) + battery(300) +
      `<path d="M306 ${G - 22} C298 ${G - 50} 278 ${G - 30} 264 ${G - 44}" fill="none" stroke="${INK}" stroke-width="2.2"/>` +
      person(42, "phone") + person(72, "phone") + person(104, "panic"),
    "p07_roof_sofa:end": () => {
      let posts = "";
      for (let x = 30; x < W; x += 80) posts += line([[x, 150], [x, 62]], 3) + line([[x, 62], [x + 18, 62]], 3);
      return skyHatch(8, 92) + posts + `<rect x="8" y="${G - 2}" width="${W - 16}" height="16" fill="${INK}"/>` + line([[8, G + 4], [W - 8, G + 4]], 1.2, PAPER) +
        line([[8, G - 12], [W - 8, G - 12]], 3) + car(206, G - 2) +
        `<g transform="translate(58 34) scale(1.15)">${sofa(0, 0, 64, -24)}</g>` +
        `<g transform="rotate(-62 168 62)">${person(168, "fly", { ground: 92 })}</g>` +
        wind(112, 40, 130) + wind(30, 200, 290) + wind(100, 130, 190);
    },
  };

  // 鋸齒爆炸星芒
  function burst(cx, cy, r1, r2, n, fill, phase = 0) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = phase + (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r2 : r1 * (i % 4 ? 0.86 : 1);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return `<path d="${P(pts)}Z" fill="${fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="miter"/>`;
  }
  const droppedPhone = (x, y, a) =>
    `<rect x="${x - 4.5}" y="${y - 7}" width="9" height="14" rx="1.5" fill="${PAPER}" stroke="${INK}" stroke-width="2.2" transform="rotate(${a} ${x} ${y})"/>`;

  // ---- 直式牌面（160×200）----
  const CW = 160, CH = 200;
  // 以地面為準縮小，讓高處的東西留在結局頁那條矮畫面裡
  const shrink = (k, inner, x = 0) => `<g transform="translate(${x * (1 - k)} ${G * (1 - k)}) scale(${k})">${inner}</g>`;
  const stars = (pts) => pts.map(([x, y]) => move("flicker", `<circle cx="${x}" cy="${y}" r="7" fill="${PAPER}"/>` + [0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 4, c = Math.cos(a) * 5, d = Math.sin(a) * 5; return line([[x - c, y - d], [x + c, y + d]], 1.8); }).join(""), x, y)).join("");
  const at = (x, y, k, inner) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
  function rays(cx, cy, r1, r2, n, w = 2.4) {
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      s += line([[cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2]], i % 2 ? w * 0.6 : w);
    }
    return s;
  }
  function cardHatch(top, bottom) {
    let s = "";
    for (let y = top; y < bottom; y += 5) s += `<line x1="10" y1="${y}" x2="${CW - 10}" y2="${y}" stroke="${INK}" stroke-width="${y < top + 40 ? 1.6 : 0.9}"/>`;
    return s;
  }
  function cardGround(y) {
    let s = `<rect x="8" y="${y}" width="${CW - 16}" height="${CH - 8 - y}" fill="${INK}"/>`;
    for (let j = 0; y + 8 + j * 9 < CH - 12; j++) for (let x = 14 + (j % 2) * 6; x < CW - 14; x += 12) s += `<path d="M${x} ${y + 10 + j * 9} l3 -5 l3 5" fill="none" stroke="${PAPER}" stroke-width="1.2"/>`;
    return s;
  }
  const cardFrame = (inner) =>
    `<svg viewBox="0 0 ${CW} ${CH}" xmlns="http://www.w3.org/2000/svg"><rect width="${CW}" height="${CH}" fill="${PAPER}"/><svg x="4" y="4" width="${CW - 8}" height="${CH - 8}" viewBox="4 4 ${CW - 8} ${CH - 8}" overflow="hidden">${inner}</svg>` +
    `<rect x="3" y="3" width="${CW - 6}" height="${CH - 6}" fill="none" stroke="${INK}" stroke-width="6"/><rect x="9.5" y="9.5" width="${CW - 19}" height="${CH - 19}" fill="none" stroke="${INK}" stroke-width="1.4"/></svg>`;

  const CARDS = {
    // 太陽下睡著的獅子，前面一整排鐵欄杆
    c01_zoo_fence: () => {
      let bars = "";
      for (let x = 20; x <= 140; x += 20) bars += line([[x, 84], [x, 178]], 4.5) + `<path d="M${x - 5} 86 L${x} 74 L${x + 5} 86 Z" fill="${INK}"/>`;
      return cardHatch(16, 112) + at(80, 48, 1.15, sun(0, 0)) + bars + line([[12, 100], [148, 100]], 5) +
        `<g stroke="${PAPER}" stroke-width="5">${at(-203, 26, 0.97, lion()).replace(/<(path|circle)([^>]*?) stroke="[^"]*" stroke-width="[^"]*"/g, "<$1$2")}</g>` +
        at(-203, 26, 0.97, lion()) + cardGround(160);
    },
    // 氣囊放在墊子上，像王座，後面七把劍似的光芒
    s07_airbag_seat: () => {
      let swords = "";
      for (let i = 0; i < 7; i++) {
        const a = -90 + (i - 3) * 23;
        swords += `<g transform="translate(80 122) rotate(${a})"><path d="M40 -3.2 L80 -3.2 L90 0 L80 3.2 L40 3.2 Z" fill="${INK}"/><line x1="46" y1="0" x2="80" y2="0" stroke="${PAPER}" stroke-width="1.1"/><rect x="38" y="-9" width="5" height="18" fill="${INK}"/></g>`;
      }
      return swords + cardGround(168) + at(-158.6, -28, 1.4, blankets(138, 66)) + at(-140, -64, 1.4, airbag(127, 112, 60, 27)) +
        `<path d="M126 108 C148 112 140 140 134 150" fill="none" stroke="${INK}" stroke-width="3"/>` + at(84, 47, 0.86, battery(44));
    },
    // 車頂扛著沙發的轎車
    p07_roof_sofa: () =>
      cardHatch(16, 120) + at(80, 50, 1.1, sun(0, 0)) + cardGround(164) + line([[12, 176], [148, 176]], 2, PAPER) +
      at(6, 10, 1.15, car(2, 134)) + at(44, 66, 1.15, sofa(0, 0, 64, -4)),
  };

  function renderCard(caseId) {
    return CARDS[caseId] ? cardFrame(CARDS[caseId]()) : null;
  }
  // 其餘牌面：原本的金線圖改成紙、墨、朱紅，線條加粗
  function inkify(svg) {
    const body = svg
      .replace(/<defs>[\s\S]*?<\/defs>/, "")
      .replace(/<rect x="(?:4|9|13)" y="(?:4|9|13)"[^>]*\/>/g, "")
      .replace(/url\(#tarotGlow\)/g, "none")
      .replace(/#e7c873/gi, INK)
      .replace(/rgba\(231, ?200, ?115, ?([\d.]+)\)/g, (m, a) => (a < 0.18 ? PAPER : INK))
      .replace(/#e05252/gi, RED)
      .replace(/rgba\(224, ?82, ?82, ?[\d.]+\)/g, RED)
      .replace(/#0e1017/gi, PAPER)
      .replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${(w * 1.7 + 0.3).toFixed(1)}"`);
    const inner = body.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    return cardFrame(`<g opacity=".38">${cardHatch(16, 186)}</g><g fill="none" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`);
  }

  const SUN_X = { c04_train_chicken: 120, c05_shallow_dive: 160, c06_balcony_pool: 250, c07_septic_phone: 74, c09_stop_rolling_car: 120, c11_glacier_crevasse: 110, c15_scuba_tree: 220, s05_jet_intake_hat: 90, s10_woodchipper_bar: 90, s12_barrel_peek: 170, s13_umbrella_jump: 240, s20_balloon_wrist: 90, p07_roof_sofa: 90 };
  // 第二題跟第一題構圖幾乎一樣的，把鏡頭拉近：[看向的 x, 倍率]
  const CLOSE_UPS = { c11_glacier_crevasse: [190, 1.5], c01_zoo_fence: [228, 1.4], s14_nohands_moto: [225, 1.5], s17_centrifuge_lid: [185, 1.45], s10_woodchipper_bar: [200, 1.4], glass_window: [215, 1.6], w08_bbq_gasoline: [204, 1.4], w11_pocket_firework: [200, 1.35], s05_jet_intake_hat: [225, 1.4], w15_electric_fishing: [175, 1.4] };

  // tall：滿版用，不加框、上方多出一大片天空或牆面；畫面貼齊底部，高度不夠就裁掉天空
  function render(caseId, nodeId, opt = {}) {
    const fn = SCENES[`${caseId}:${nodeId}`];
    if (!fn) return null;
    if (!opt.tall) return frame(fn());
    const seed = 1 + (caseId.length % 2);
    kit.tall = seed;
    kit.hasSun = false;
    let inner = fn();
    const close = nodeId === "step2" && CLOSE_UPS[caseId];
    if (close) inner = `<g transform="translate(${180 - close[0] * close[1]} ${G - G * close[1]}) scale(${close[1]})">${inner}</g>`;
    kit.tall = seed;
    // 原圖沒有太陽的戶外場景，天空拉高後補一顆，免得上半部空白
    if (!kit.hasSun) inner = inner.replace("<!--sun-->", sun(SUN_X[caseId] || 280, 2, 18));
    kit.tall = 0;
    return `<svg viewBox="9 ${SKY} ${W - 18} ${H - 9 - SKY}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax slice" role="img"><rect x="0" y="${SKY}" width="${W}" height="${H - SKY}" fill="${PAPER}"/>${inner}</svg>`;
  }
  // 圖被壓矮、切到人頭或字時：先把拉近的鏡頭退回來，還不夠就少露一點地面。兩邊沒畫東西，不能再縮小
  const GROUND_CUT = 7; // 地面在畫面裡只露 11，留 4 給腳
  function fitHeads(svg) {
    const full = H - 9 - SKY;
    const zoom = svg.querySelector(".wc-zoom");
    const [cx, most] = zoom ? zoom.dataset.zoom.split(",").map(Number) : [0, 1];
    const aim = (k, cut) => {
      if (zoom) zoom.setAttribute("transform", `translate(${Math.min(0, Math.max(W - W * k, W / 2 - cx * k)).toFixed(1)} ${(G - G * k).toFixed(1)}) scale(${k})`);
      svg.setAttribute("viewBox", `9 ${SKY} ${W - 18} ${full - cut}`);
    };
    aim(most, 0);
    const view = svg.getBoundingClientRect();
    if (!view.width) return;
    const unit = view.width / (W - 18);
    const marks = [...svg.querySelectorAll("circle, text")].filter((el) => {
      if (el.tagName === "text") return true;
      const r = el.getBoundingClientRect().height / unit;
      return el.getAttribute("fill") === INK && r > 9 && r < 30;
    });
    // 最高的人頭或字超出上緣多少（畫布單位）；只剩一點點邊被切到不算
    const over = () => Math.max(0, ...marks.map((el) => {
      const r = el.getBoundingClientRect();
      return r.right < view.left || r.left > view.right || view.top - r.top < r.height * 0.2 ? 0 : (view.top - r.top) / unit + 3;
    }));
    let k = most;
    while (over() && k > 1) aim(k = Math.max(1, +(k - 0.04).toFixed(2)), 0);
    const rest = over();
    if (rest) aim(k, Math.min(GROUND_CUT, rest));
  }

  // 印章平常蓋在右下角；那裡有人頭、字或紅色重點，而左下角比較空，就改蓋左邊
  function dodgeStamp(svg) {
    const wrap = svg.closest(".ending-plate-wrap");
    const stamp = wrap && wrap.querySelector(".rubber-stamp");
    if (!stamp) return;
    stamp.classList.remove("is-left");
    const view = svg.getBoundingClientRect();
    const base = wrap.getBoundingClientRect();
    const unit = view.width / (W - 18);
    // 用 offset 量，蓋章動畫放大的瞬間才不會量錯
    const top = base.top + stamp.offsetTop - 3;
    const width = stamp.offsetWidth;
    const gap = base.width - stamp.offsetLeft - width;
    const covered = { right: 0, left: 0 };
    svg.querySelectorAll("circle, text, path, rect, polygon, ellipse").forEach((el) => {
      const r = el.getBoundingClientRect();
      const fill = el.getAttribute("fill");
      const big = r.height / unit;
      const head = el.tagName === "circle" && fill === INK && big > 9 && big < 30 && r.bottom < view.bottom - 12; // 貼地的黑圓是輪子
      const worth = el.tagName === "text" || head ? 3 : fill === RED && big > 10 ? 1 : 0;
      const high = Math.min(r.bottom, view.bottom) - Math.max(r.top, top);
      if (!worth || high <= 0) return;
      for (const side of ["right", "left"]) {
        const x = side === "left" ? base.left + gap : base.right - gap - width;
        const wide = Math.min(r.right, x + width) - Math.max(r.left, x);
        if (wide > 0 && wide * high > r.width * r.height * 0.3) covered[side] += worth;
      }
    });
    stamp.classList.toggle("is-left", covered.left < covered.right);
  }

  // 畫面矮的時候天空會被裁掉；雲只剩一截底邊會像一條畫壞的黑線，裁掉超過三分之一就整朵不畫
  const cloudWatch = new ResizeObserver((entries) => entries.forEach(({ target }) => {
    if (target.matches(".wc-end")) { fitHeads(target); dodgeStamp(target); }
    const top = target.getBoundingClientRect().top;
    target.querySelectorAll(".wc-cloud").forEach((c) => {
      const r = c.getBoundingClientRect();
      c.style.visibility = top - r.top > r.height / 3 ? "hidden" : "";
    });
  }));
  function settle(root) {
    root.querySelectorAll("svg").forEach((svg) => cloudWatch.observe(svg));
  }
  function has(caseId, nodeId) {
    return Boolean(SCENES[`${caseId}:${nodeId}`]);
  }

  // 九種走法的結局圖：猜中當年用 end，其他用 woodcut-fate*.js 的 f0～f8；還沒畫的案子退回第二題那張
  function ending(caseId, won, index) {
    const node = won ? "end" : has(caseId, `f${index}`) ? `f${index}` : "step2";
    return (render(caseId, node, { tall: true }) || "").replace("<svg ", '<svg class="wc-end" ');
  }

  // 各花色的版畫放在 woodcut-*.js，透過 register 掛進來
  function register(scenes, cards) {
    Object.assign(SCENES, scenes);
    Object.assign(CARDS, cards);
  }
  const kit = { tall: 0, SKY, PAPER, INK, RED, TEAL, ICE, DEEP, LEMON, BRASS, W, H, G, CW, CH, P, line, at, move, skyHatch, plankWall, sun, ground, floorBoards, person, lamp, bench, car, buildings, wind, zz, burst, droppedPhone, rays, shrink, stars, cardHatch, cardGround, POSES, lion, woodRail, mesh, airbag, battery };

  global.WoodcutArt = { render, ending, settle, has, renderCard, inkify, register, kit };
})(window);
