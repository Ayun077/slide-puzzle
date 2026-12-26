// 比較頁用：在遊戲自己的作用域裡執行（__g.ev），把金錠、小判、齒輪、魂、電視、名物的畫法換成版畫版。GOODS.use(true/false) 整組切換
window.GOODS = (() => {
  const K = '#29211f', PP = '#eae3d0', U = '#3d55c2', RD = '#ff7d6a', Y = '#f6c453', MUD = '#94866c';
  const poly = (c, pts, col) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } };
  const cut = (c, x1, y1, x2, y2, w, col) => { const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, X = Math.cos(a) * w, Z = Math.sin(a) * w, mx = x1 + (x2 - x1) * 0.35, my = y1 + (y2 - y1) * 0.35; poly(c, [[x1, y1], [mx + X, my + Z], [x2, y2], [mx - X * 0.6, my - Z * 0.6]], col); };
  const wob = (i, k = 1) => (Math.sin(i * 12.9898) * 43758.5453 % 1) * k; // 固定的手抖
  const N = {
    // 金錠：黃色塊、紙色頂面、右邊兩刀
    drawIngotBar(c, cx, by, w) {
      const h = w * 0.5, l = cx - w / 2, r = cx + w / 2, t = by - h;
      c.save(); c.lineJoin = 'round'; c.strokeStyle = K;
      poly(c, [[l + w * 0.13, t], [r - w * 0.1, t + h * 0.04], [r, by - h * 0.03], [l, by]], Y); c.stroke();
      poly(c, [[l + w * 0.17, t + h * 0.1], [r - w * 0.14, t + h * 0.13], [r - w * 0.12, t + h * 0.34], [l + w * 0.13, t + h * 0.36]], PP);
      cut(c, r - w * 0.09, by - h * 0.1, r - w * 0.36, by - h * 0.22, h * 0.07, K);
      if (w >= 24) { cut(c, r - w * 0.12, by - h * 0.36, r - w * 0.3, by - h * 0.42, h * 0.05, K); cut(c, l + w * 0.08, by - h * 0.14, l + w * 0.24, by - h * 0.2, h * 0.05, K); }
      c.restore();
    },
    // 小判：刀切的橢圓、兩側刻痕、淺紅方印
    drawKoban(c, cx, cy, w) {
      const rx = w / 2, ry = w * 0.7, pts = [];
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, q = 1 + wob(i + 3, 0.035); pts.push([Math.cos(a) * rx * q, Math.sin(a) * ry * q]); }
      c.save(); c.translate(cx, cy); c.lineJoin = 'round'; c.strokeStyle = K; poly(c, pts, Y); c.stroke();
      const rows = w >= 18 ? [-0.62, -0.42, -0.2, 0.04, 0.27, 0.5, 0.7] : [-0.5, 0.52];
      rows.forEach((y, i) => { const e = Math.sqrt(1 - y * y) * rx; [-1, 1].forEach(s => cut(c, s * e * 0.94, y * ry, s * e * (0.52 + wob(i * 2 + s, 0.12)), y * ry + wob(i, ry * 0.05), Math.max(0.5, w * 0.028), K)); });
      const k = w * 0.48;
      poly(c, [[-k / 2, -k * 0.52], [k * 0.52, -k / 2], [k / 2, k * 0.53], [-k * 0.53, k / 2]], RD);
      if (w >= 18) { c.fillStyle = K; c.font = `900 ${Math.round(k * 0.84)}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('御', 0, k * 0.04); }
      c.restore();
    },
    // 齒輪：平塗一色，輪身是長短不一的刀痕（轉動時看得出在轉）
    drawWallGear(cv, state, odd) {
      const c = cv.getContext('2d'), W = cv.width, n = GEAR_TEETH, p = Math.PI * 2 / n, off = odd ? p / 2 : 0;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W); c.setTransform(W / 112, 0, 0, W / 112, W / 2, W / 2);
      c.beginPath();
      for (let i = 0; i < n; i++) { const a = i * p + off; [[-0.31, 45.2], [-0.17, 53.6], [0.16, 53.2], [0.29, 45.6]].forEach(([k, r], j) => c.lineTo(Math.cos(a + p * (k + wob(i * 4 + j, 0.02))) * r, Math.sin(a + p * (k + wob(i * 4 + j, 0.02))) * r)); }
      c.closePath();
      for (let i = 0; i <= 20; i++) { const a = -i / 20 * Math.PI * 2, r = 30 + wob(i % 20, 0.7); i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(r, 0); }
      c.fillStyle = { max: Y, on: PP, off: MUD }[state]; c.fill('evenodd'); c.lineWidth = 2.2; c.strokeStyle = K; c.lineJoin = 'round'; c.stroke();
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + off, l = 5 + Math.abs(wob(i + 7, 7)); cut(c, Math.cos(a) * 31.5, Math.sin(a) * 31.5, Math.cos(a + 0.03) * (31.5 + l), Math.sin(a + 0.03) * (31.5 + l), 0.95, K); }
    },
    // 魂：三層平塗的火，一格一格跳
    drawSoul(c, id, x, y, r, t, mini = false, day = false) {
      if (day) return OLD.drawSoul(c, id, x, y, r, t, mini, day); // 盤面不改
      const so = SOULS[id], f = Math.floor(t * 7), s = (k, q) => Math.sin(f * 1.7 + k) * q;
      const flame = (q, col) => { c.beginPath(); c.moveTo(s(1, 0.2) * q, -2 * q); c.quadraticCurveTo(0.25 * q, -1.2 * q, 0.62 * q + s(2, 0.08) * q, -0.75 * q); c.lineTo((0.78 + s(3, 0.06)) * q, -1.12 * q); c.quadraticCurveTo(1.15 * q, -0.2 * q, 0.92 * q, 0.35 * q); c.quadraticCurveTo(0.6 * q, 0.95 * q, 0, 0.95 * q); c.quadraticCurveTo(-0.7 * q, 0.95 * q, -0.95 * q, 0.3 * q); c.quadraticCurveTo(-1.12 * q, -0.3 * q, (-0.72 + s(4, 0.06)) * q, -0.95 * q); c.lineTo(-0.5 * q, -0.6 * q); c.quadraticCurveTo(-0.15 * q, -1.1 * q, s(1, 0.2) * q, -2 * q); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } };
      c.save(); c.translate(x, y); c.lineJoin = 'round';
      flame(r); c.lineWidth = r * (mini ? 0.5 : 0.3); c.strokeStyle = K; c.stroke(); flame(r, so.col);
      c.translate(0, r * 0.22); flame(r * 0.6, PP); c.restore();
      if (!mini) drawMarbleShowa(c, marbleById(id), x, y + r * 0.35, r * 0.43);
    },
    drawSoulRing(c, x, y, r) {
      const disc = (q, col, k) => { const pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, g = q + wob(i + k, r * 0.05); pts.push([x + Math.cos(a) * g, y + Math.sin(a) * g]); } poly(c, pts, col); };
      disc(r * 1.2, K, 1); disc(r * 1.06, PP, 5); disc(r * 0.88, K, 9);
    },
    // 廣告電視：淺紅機身、藍色光芒的螢幕
    drawAdTv(c, s, left) {
      c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = K; c.lineWidth = 3.4;
      cut(c, 60, 22, 36, 2, 2.6, K); cut(c, 60, 22, 87, 1, 2.6, K); cut(c, 26, 80, 20, 95, 3.4, K); cut(c, 94, 80, 100, 95, 3.4, K);
      poly(c, [[9, 20], [60, 17.5], [111, 19], [113, 52], [111, 84], [58, 85.5], [8, 83], [6.5, 50]], RD); c.stroke();
      [[88, 80, 108, 79], [90, 75.5, 109, 74.5], [12, 24, 34, 22.4]].forEach(q => cut(c, ...q, 1.1, K));
      const scr = () => poly(c, [[19, 29], [50, 27.4], [80, 29.5], [82.5, 51], [80.5, 74], [49, 76], [18, 74], [16, 50]]);
      scr(); c.fillStyle = left > 0 ? U : '#4a403a'; c.fill(); c.save(); c.clip();
      if (left > 0) { for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9 + s * 0.5; cut(c, 49 + Math.cos(a) * 60, 51 + Math.sin(a) * 60, 49 + Math.cos(a) * 15, 51 + Math.sin(a) * 15, 6 + wob(i, 2), PP); } c.lineWidth = 2.6; N.drawIngotBar(c, 49, 62 + Math.sin(s * 3) * 1.5, 42); }
      c.restore(); c.strokeStyle = K; c.lineWidth = 3.4; scr(); c.stroke(); c.lineWidth = 2;
      for (let i = 0; i < AD_TV.perDay; i++) { c.beginPath(); c.arc(97, 34 + i * 14.5, 5, 0, Math.PI * 2); c.fillStyle = i < left ? Y : K; c.fill(); c.stroke(); }
      c.restore();
    },
    // 名物：原本的圖收成六色、邊緣改成刀刻、亮面加幾刀
    drawKeepsakeIcon(c, id, x, y, r, owned = true) {
      if (!owned || !KS_ART[id]) return OLD.drawKeepsakeIcon(c, id, x, y, r, owned);
      const z = r * 2.3; c.drawImage(printed(id), x - z / 2, y - z / 2, z, z);
    }
  };
  const mem = {}, PAL = [K, PP, U, RD, Y, '#a5332a', '#8fa3dc', '#c98a3a'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  function printed(id) {
    if (mem[id]) return mem[id];
    const S = 480, a = document.createElement('canvas'), o = document.createElement('canvas'); a.width = a.height = o.width = o.height = S;
    const c = a.getContext('2d'); c.scale(S / 48, S / 48); c.lineJoin = c.lineCap = 'round'; KS_ART[id](flatPen(c), c);
    const src = c.getImageData(0, 0, S, S), q = o.getContext('2d'), out = q.createImageData(S, S), near = new Map();
    const pick = k => { let v = near.get(k); if (v) return v; const R = k >> 16, G = k >> 8 & 255, B = k & 255; let best = 1e9; PAL.forEach(p => { const m = (R + p[0]) / 2, d = (2 + m / 256) * (R - p[0]) ** 2 + 4 * (G - p[1]) ** 2 + (2 + (255 - m) / 256) * (B - p[2]) ** 2; if (d < best) { best = d; v = p; } }); near.set(k, v); return v; };
    const tri = v => Math.abs(((v % 1) + 1) % 1 * 2 - 1) * 2 - 1; // 折線的抖動，邊緣才像刀切
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = Math.min(S - 1, Math.max(0, Math.round(x + tri(y / 118 + x / 260) * 4.5))), Z = Math.min(S - 1, Math.max(0, Math.round(y + tri(x / 109 + y / 240) * 4.5))), i = (Z * S + X) * 4, j = (y * S + x) * 4;
      if (src.data[i + 3] < 128) continue;
      const v = pick(src.data[i] << 16 | src.data[i + 1] << 8 | src.data[i + 2]); out.data[j] = v[0]; out.data[j + 1] = v[1]; out.data[j + 2] = v[2]; out.data[j + 3] = 255;
    }
    q.putImageData(out, 0, 0); q.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 9; i++) { const x = 300 + wob(i, 110), y = 90 + i * 38; cut(q, x + 60, y - 20, x - 8 + wob(i + 4, 24), y + 6, 3.2, i % 3 ? K : PP); }
    return (mem[id] = o);
  }
  const names = Object.keys(N), OLD = { openSoulBox };
  names.forEach(n => { OLD[n] = eval(n); });
  // 魂匣上半：拿掉柔光的連線、影子和絨布
  let box = OLD.openSoulBox.toString();
  const swap = (a, b) => { if (box.split(a).length !== 2) throw new Error('遊戲改過了，找不到：' + a.slice(0, 40)); box = box.replace(a, () => b); };
  swap("const g = c.createLinearGradient(x, y, cx, cy); g.addColorStop(0, SOULS[id].col); g.addColorStop(1, 'rgba(255,255,255,0)');", '');
  swap('c.strokeStyle = g; c.lineWidth = 5 + Math.sin(t * 4 + i) * 1.5;', "c.lineCap = 'round'; c.setLineDash([9, 8]); c.lineDashOffset = -Math.floor(t * 7) * 4; c.strokeStyle = SOULS[id].col; c.lineWidth = 4;");
  swap('cx, cy); c.stroke();', 'cx, cy); c.stroke(); c.setLineDash([]);');
  box = box.replace(/const sh = c\.createRadialGradient[^\n]*?c\.fillStyle = sh; c\.fillRect\(-64, -64, 128, 128\);/, `c.fillStyle = '${K}'; c.beginPath(); c.arc(0, 0, 50, 0, 7); c.fill();`);
  if (box.includes('createRadialGradient')) throw new Error('遊戲改過了，找不到珠子的影子');
  N.openSoulBox = eval('(' + box + ')');
  const ground = KS_GROUND.slice(), bare = document.createElement('canvas'); bare.width = bare.height = 8; let felt = null;
  // 擺成玩到一半的樣子：齒輪三種、成就五種牌、蓋了三個章、名物缺幾件、電視有開
  GEAR_WALL.forEach((id, i) => { const u = UPGRADES.find(q => q.id === id); save.upgrades[id] = [u.max, 1, 0, u.max][(i + (i >> 2)) % 4]; if (u.max < 2 && save.upgrades[id] === 1) save.upgrades[id] = 0; });
  save.claimedAch = ACH_CHAINS.flatMap((a, i) => a.tiers.slice(0, [0, 1, Math.ceil(a.tiers.length / 2), a.tiers.length][i % 4]).map((_, k) => achTierId(a, k)));
  weekStamp().days = [1, 2, 3]; save.artifacts = save.artifacts.filter((_, i) => i % 4 !== 2); adTvOn = () => true;
  const server = walletOn;
  return {
    wallet(v) { walletOn = v ? () => true : server; walletState().gold = v ? 1280 : 0; updateHubKoban(); },
    use(on) {
      const f = on ? N : OLD;
      ({ drawIngotBar, drawKoban, drawWallGear, drawSoul, drawSoulRing, drawAdTv, drawKeepsakeIcon, openSoulBox } = f);
      if (soulFelt && soulFelt !== bare) felt = soulFelt; soulFelt = on ? bare : felt;
      ground.forEach((g, i) => { KS_GROUND[i] = on ? [U, K][i % 2] : g; });
      document.documentElement.toggleAttribute('data-goods', on);
      drawIngot(); drawKobanIcon();
    }
  };
})();
