/** 昭和遊技場的開場店門口。特意獨立一支、排在 style.css 和 game.js 前面：先畫出來，其餘在背後載。
 *  這裡不能用 game.js 的東西；game.js 載好後呼叫 SHOWA_TITLE.attach() 接手音效與暖簾。樣式寫在 index.html 的 <head>。 */
(() => {
  const el = document.getElementById('titleScreen'), cv = document.getElementById('titleCv'), tip = document.getElementById('titleTip');
  const lessMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // 語言：跟 game.js 的 loadSave、detectBrowserLang 同一套規則
  let lang = (() => {
    try {
      const key = /[?&]full=1(&|$)/.test(location.search || '') ? ['pinball_mint_showa_fulltest', 'pinball_mint_showa_fulltest_old'] : ['pinball_mint_showa_v6', 'pinball_mint_showa_v5'];
      const p = JSON.parse(localStorage.getItem(key[0]) || localStorage.getItem(key[1]) || 'null');
      if (p && typeof p.gems === 'number' && p.settings && p.settings.lang) return p.settings.lang;
    } catch (_) {}
    const nav = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
    if (nav.startsWith('zh-tw') || nav.startsWith('zh-hk') || nav.includes('hant')) return 'zh-Hant';
    return nav.startsWith('zh') ? 'zh-Hans' : nav.startsWith('ja') ? 'ja' : 'en';
  })();
  const L = (zh, ja, en, hans) => (lang === 'ja' ? ja : lang === 'en' ? en : lang === 'zh-Hans' && hans ? hans : zh);
  function canvasFont(weight, px) {
    if (lang === 'en') return `${weight} ${px}px "Shippori Mincho B1", Georgia, serif`;
    if (lang === 'ja') return `${weight} ${px}px "Shippori Mincho B1", serif`;
    if (lang === 'zh-Hans') return `${weight} ${px}px "Noto Serif SC", serif`;
    return `${weight} ${px}px "Shippori Mincho B1", "Noto Serif TC", serif`;
  }

  // 木紋貼圖（固定算式，不用亂數）：light 正面檜木、back 還沒翻過來的背面、beam 橫樑
  const woodCache = {};
  function woodTexture(kind) {
    if (woodCache[kind] !== undefined) return woodCache[kind];
    let url = '';
    try {
      const beam = kind === 'beam', W = beam ? 480 : 160, H = beam ? 60 : 320;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d', { willReadFrequently: true }); // 要轉成圖檔，見 uiIcon
      const [base, dark, lite] = { light: ['#d9ab68', '#7a4716', '#f7dca6'], back: ['#5b3a22', '#24130a', '#85583a'], beam: ['#4a2a16', '#160a05', '#7d4d2b'] }[kind];
      c.fillStyle = base; c.fillRect(0, 0, W, H);
      const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
      const across = beam ? H : W, along = beam ? W : H;
      const knot = across * 0.68, knotAt = along * 0.62; // 一個節眼，木紋繞著它走
      for (let i = 0; i < across * 1.3; i++) {
        const p0 = hash(i) * across, w = 0.4 + hash(i + 300) * 1.5;
        c.strokeStyle = hash(i + 700) > 0.36 ? dark : lite;
        c.globalAlpha = 0.05 + hash(i + 900) * 0.2;
        c.lineWidth = w;
        c.beginPath();
        for (let q = 0; q <= along; q += 8) {
          const d = (q - knotAt) / 30, off = p0 - knot;
          const p = p0 + Math.sin(q * 0.012 + p0 * 0.035) * 4 + (beam ? 0 : Math.sign(off || 1) * 9 * Math.exp(-d * d) * Math.exp(-Math.abs(off) / 26));
          if (beam) c.lineTo(q, p); else c.lineTo(p, q);
        }
        c.stroke();
      }
      if (!beam) { c.globalAlpha = 0.5; c.fillStyle = dark; c.beginPath(); c.ellipse(knot, knotAt, 3.4, 8, 0, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1;
      url = cv.toDataURL('image/png');
    } catch (err) { url = ''; }
    return (woodCache[kind] = url);
  }

  // 平色版畫：夜空分層、遠處街景、瓦屋頂、真木紋招牌。lit 0→1 是點燈進度，t 是秒（燈籠、暖簾、貓尾巴一直在動），push 是最後往門口走近
  function drawTitleShop(c, w, h, lit, t = 0, push = 0) {
    const ink = (...a) => { if (inkReady) c.fillText(...a); };
    const ease = x => 1 - (1 - x) ** 3, on = (from, len = 0.12) => Math.max(0, Math.min(1, (lit - from) / len));
    // 老燈管：先閃一下、暗掉、才真的亮
    const spark = at => lit >= at + 0.05 || (lit >= at && lit < at + 0.018);
    const box = (x, y, bw, bh, col) => { c.fillStyle = col; c.fillRect(x, y, bw, bh); };
    const disc = (x, y, rad, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill(); };
    const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
    const K = '#17110d', CREAM = '#f3e6cb', RED = '#a82b24', mid = w / 2, base = h * 0.84, roof = h * 0.3;
    c.save();
    if (push) { const z = 1 + push * 0.55; c.translate(mid, base - 70); c.scale(z, z); c.translate(-mid, -(base - 70)); }
    // 夜空一層層淺下來
    ['#14223f', '#1a2c50', '#223a63', '#2f4c78'].forEach((col, i) => box(-40, roof * [0, 0.34, 0.6, 0.8][i], w + 80, h, col));
    [[0.1, 0.07], [0.22, 0.15], [0.36, 0.05], [0.5, 0.11], [0.62, 0.06], [0.94, 0.05], [0.07, 0.19], [0.44, 0.18]].forEach(([x, y], i) => disc(w * x, h * y, 1.1 + 0.8 * Math.abs(Math.sin(t * 1.3 + i * 1.9)), CREAM));
    disc(w * 0.78, h * 0.12, 33, CREAM);
    c.fillStyle = '#1a2c50'; [[0.6, 0.122, 74, 5], [0.72, 0.139, 96, 6]].forEach(([x, y, l, th], i) => { c.beginPath(); c.roundRect(w * x + Math.sin(t * 0.25 + i) * 7, h * y, l, th, 3); c.fill(); });
    // 遠處：五重塔、煙囪、電線桿
    const far = '#101a30', sk = roof - 34;
    [[-10, 30], [28, 46], [70, 26], [292, 40], [336, 28], [372, 52]].forEach(([x, up]) => box(x, sk - up, 44, 120, far));
    for (let i = 0; i < 4; i++) { const y = sk - 34 - i * 17, hw = 25 - i * 4; poly([[92 - hw, y], [92 + hw, y], [92 + hw - 9, y - 8], [92 - hw + 9, y - 8]], far); box(92 - hw + 10, y - 17, hw * 2 - 20, 20, far); }
    box(91, sk - 122, 2.5, 30, far);
    [[36, 22], [306, 24], [320, 24], [384, 34]].forEach(([x, up], i) => { if (Math.sin(t * 0.4 + i * 2) > -0.75) box(x, sk - up, 5, 7, '#d9a557'); });
    box(352, sk - 104, 5, 150, K); box(334, sk - 94, 41, 4, K); box(339, sk - 80, 31, 4, K);
    c.strokeStyle = K; c.lineWidth = 1.4; [[-94, 24], [-80, 34]].forEach(([y, sag]) => { c.beginPath(); c.moveTo(354, sk + y); c.quadraticCurveTo(180, sk + y + sag, -20, sk + y - 14); c.stroke(); });
    // 瓦屋頂
    poly([[-16, roof], [30, roof - 56], [w - 30, roof - 56], [w + 16, roof]], K);
    c.strokeStyle = '#3a4a63'; c.lineWidth = 1.5;
    for (let row = 0; row < 4; row++) { const y = roof - 46 + row * 12, x0 = 24 - row * 10; for (let x = x0; x < w - x0; x += 15) { c.beginPath(); c.arc(x + 7.5, y, 7.5, 0.15, Math.PI - 0.15); c.stroke(); } }
    box(22, roof - 63, w - 44, 9, K); [[22, 1], [w - 22, -1]].forEach(([x, d]) => poly([[x, roof - 54], [x - d * 11, roof - 72], [x + d * 16, roof - 63], [x + d * 16, roof - 54]], K));
    box(-16, roof - 3, w + 32, 9, '#0f0a07');
    for (let x = 4; x < w; x += 15) { disc(x, roof + 1, 5, '#2b3547'); disc(x, roof + 1, 2, K); }
    // 牆：木板
    box(10, roof + 6, w - 20, base - roof - 6, '#2a1b12');
    c.fillStyle = '#1e130c'; for (let x = 10; x < w - 10; x += 24) c.fillRect(x, roof + 6, 2, base - roof);
    box(10, base - 26, w - 20, 26, '#1a110b');
    // 招牌：真木紋，燈亮了才看得見
    const sy = roof + 26, sh = 88, sx = 30, sw = w - 60, signLit = spark(0.42), bulbs = [], nb = 13;
    [sx + 40, sx + sw - 40].forEach(x => box(x - 2, roof + 4, 4, 22, K));
    box(sx - 8, sy - 8, sw + 16, sh + 16, K); box(sx - 5, sy - 5, sw + 10, sh + 10, signLit ? '#8c2a20' : '#35150f');
    c.drawImage(titleWood(), sx + 7, sy + 7, sw - 14, sh - 14);
    if (!signLit) box(sx + 7, sy + 7, sw - 14, sh - 14, 'rgba(18, 12, 10, 0.78)');
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = canvasFont(900, L(45, 45, 32));
    const name = L('昭和遊技場', '昭和遊技場', 'SHOWA PARLOR', '昭和游技场');
    if (signLit) { c.fillStyle = '#f7dca4'; ink(name, mid + 1.5, sy + sh / 2 + 4); }
    c.fillStyle = signLit ? '#2a150a' : '#0d0806'; ink(name, mid, sy + sh / 2 + 2);
    for (let i = 0; i < nb; i++) { const x = sx + (sw) * i / (nb - 1); bulbs.push([x, sy - 1.5, i], [x, sy + sh + 1.5, i]); }
    [1, 2, 3].forEach(i => bulbs.push([sx - 1.5, sy + sh * i / 4, 0.5], [sx + sw + 1.5, sy + sh * i / 4, nb - 0.5]));
    bulbs.forEach(([x, y, i]) => {
      const up = spark(0.03 + i * 0.026), run2 = lit > 0.62 && Math.floor(t * 9 + i) % 4 === 0; // 全亮之後跑馬燈
      if (up) disc(x, y, run2 ? 10 : 8, 'rgba(255, 206, 96, 0.3)');
      disc(x, y, 5.4, K); disc(x, y, 4.2, up ? (run2 ? '#fffbe2' : '#ffd866') : '#4b3c2b'); if (up) disc(x - 1.2, y - 1.3, 1.3, '#fffdf0');
    });
    // 窗：紙門透出店裡的人和機台
    const top = sy + sh + 36, wh = base - top - 30, doorW = 124, dx = mid - doorW / 2;
    [[28, dx - 46, 0.62], [dx + doorW + 18, w - 28 - (dx + doorW + 18), 0.68]].forEach(([x, ww, at], side) => {
      const up = spark(at);
      box(x - 6, top - 6, ww + 12, wh + 12, K); box(x, top, ww, wh, up ? '#f2c877' : '#241c17');
      if (up) {
        box(x, top, ww, wh * 0.3, '#f9dd9c');
        c.save(); c.beginPath(); c.rect(x, top, ww, wh); c.clip();
        const f = top + wh, bob = Math.sin(t * 2.2 + side * 2) * 1.6, S = '#7a4520';
        c.fillStyle = S; const mx = x + (side ? ww - 34 : 4); c.beginPath(); c.roundRect(mx, f - 104, 30, 110, [15, 15, 0, 0]); c.fill(); disc(mx + 15, f - 84, 8, '#f2c877');
        const px = x + (side ? 22 : ww - 24); disc(px, f - 82 + bob, 10, S); c.fillStyle = S; c.beginPath(); c.roundRect(px - 14, f - 71 + bob, 28, 80, 9); c.fill();
        c.strokeStyle = S; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, f - 60 + bob); c.lineTo(mx + (side ? 2 : 28), f - 54 - bob * 2); c.stroke(); c.lineCap = 'butt';
        c.restore();
      }
      c.fillStyle = K; for (let i = 1; i < 4; i++) c.fillRect(x + ww * i / 4 - 1.25, top, 2.5, wh);
      for (let i = 1; i < 6; i++) c.fillRect(x, top + wh * i / 6 - 1.25, ww, 2.5);
    });
    // 地面：石板；門一開，光一路鋪出來
    box(-40, base, w + 80, h - base + 80, '#151a26');
    const door = ease(on(0.76, 0.2)), gap = doorW / 2 * door;
    if (door > 0) { const len = (h - base + 20) * door; poly([[mid - gap, base], [mid + gap, base], [mid + gap + len * 0.85, base + len], [mid - gap - len * 0.85, base + len]], '#8a6a3a'); poly([[mid - gap * 0.7, base], [mid + gap * 0.7, base], [mid + gap * 0.7 + len * 0.42, base + len], [mid - gap * 0.7 - len * 0.42, base + len]], '#c79a4e'); }
    c.strokeStyle = '#0d1019'; c.lineWidth = 2; [0.2, 0.5].forEach(k => { const y = base + (h - base) * k; c.beginPath(); c.moveTo(-40, y); c.lineTo(w + 40, y); c.stroke(); });
    for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(mid + i * 46 + 23, base); c.lineTo(mid + (i * 46 + 23) * 2, h + 20); c.stroke(); }
    box(-40, base - 2, w + 80, 6, '#0f0a07');
    // 門：兩扇往旁邊拉開
    box(dx - 7, top - 6, doorW + 14, base - top + 6, K); box(dx, top, doorW, base - top, '#1a130e');
    if (door > 0) { box(mid - gap, top, gap * 2, base - top, '#f7dfa6'); c.save(); c.beginPath(); c.rect(mid - gap, top, gap * 2, base - top); c.clip(); [[-38, 0], [8, 1]].forEach(([ox, i]) => { c.fillStyle = '#b9803a'; c.beginPath(); c.roundRect(mid + ox, base - 96, 32, 100, [16, 16, 0, 0]); c.fill(); disc(mid + ox + 16, base - 74, 9, i ? '#a82b24' : '#1f6b6b'); }); c.restore(); }
    [-1, 1].forEach(d => { const lw = doorW / 2 - gap; if (lw < 1) return; const x = d < 0 ? dx : mid + gap; box(x, top, lw, base - top, '#33241a'); c.fillStyle = K; c.fillRect(d < 0 ? x + lw - 3 : x, top, 3, base - top); for (let i = 1; i < 5; i++) c.fillRect(x, top + (base - top) * i / 5, lw, 2.5); });
    // 暖簾：四片，微風輕輕擺
    const nh = Math.min(86, (base - top) * 0.42), nl = lit >= 0.76, glyph = ['い', 'ら', 'っ', 'しゃい'];
    for (let i = 0; i < 4; i++) {
      const x = dx + i * doorW / 4 + 1, nw = doorW / 4 - 2, sway = Math.sin(t * 1.5 + i * 0.7) * (2 + door * 3);
      c.fillStyle = nl ? RED : '#45191a'; c.beginPath(); c.moveTo(x, top); c.lineTo(x + nw, top); c.quadraticCurveTo(x + nw, top + nh * 0.6, x + nw + sway, top + nh); c.lineTo(x + sway, top + nh); c.quadraticCurveTo(x, top + nh * 0.6, x, top); c.fill();
      if (i === 1 || i === 2) { c.save(); c.translate(x + nw / 2 + sway * 0.5, top + nh * 0.55); c.fillStyle = nl ? CREAM : '#6b4a3c'; c.font = canvasFont(900, 21); ink(i === 1 ? '昭' : '和', 0, 0); c.restore(); }
    }
    box(dx - 10, top - 6, doorW + 20, 6, nl ? '#c9973b' : '#4b3c2b');
    // 燈籠
    [[dx - 9, 0.5, 0], [dx + doorW + 9, 0.56, 1]].forEach(([x, at, i]) => {
      const up = spark(at), y = top + 58;
      c.save(); c.translate(x, top - 6); c.rotate(Math.sin(t * 1.25 + i * 1.4) * 0.045); c.translate(-x, -(top - 6));
      if (up) { disc(x, y, 47, 'rgba(255, 150, 70, 0.16)'); disc(x, y, 38, 'rgba(255, 170, 80, 0.2)'); }
      box(x - 1.5, top - 6, 3, y - top - 26, K);
      c.fillStyle = up ? '#d63d2e' : '#45191a'; c.beginPath(); c.ellipse(x, y, 22, 31, 0, 0, Math.PI * 2); c.fill();
      if (up) { c.fillStyle = '#ee7a45'; c.beginPath(); c.ellipse(x, y + 3, 13, 20, 0, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = up ? '#8e2419' : '#2a0f0f'; c.lineWidth = 1.4; [-20, -10, 0, 10, 20].forEach(d => { const rx = 22 * Math.sqrt(1 - (d / 31) ** 2); c.beginPath(); c.ellipse(x, y + d, rx, 3.2, 0, 0, Math.PI); c.stroke(); });
      c.strokeStyle = K; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, 22, 31, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = up ? '#2a0f0a' : '#170908'; c.font = canvasFont(900, 19); ink(i ? '技' : '遊', x, y + 1);
      box(x - 11, y - 34, 22, 6, K); box(x - 11, y + 28, 22, 6, K); box(x - 1, y + 34, 2, 11, up ? RED : '#45191a');
      c.restore();
    });
    // 門口的黑貓：燈亮了耳朵一豎、眼睛亮
    const gx = 72, gy = base + (h - base) * 0.3, tail = Math.sin(t * 2.1) * 9, wake = lit > 0.45;
    c.strokeStyle = '#07060a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx - 10, gy - 3); c.quadraticCurveTo(gx - 32, gy - 2, gx - 28 + tail * 0.4, gy - 22 - Math.abs(tail)); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#07060a'; c.beginPath(); c.ellipse(gx, gy - 14, 14, 18, 0, 0, Math.PI * 2); c.fill(); disc(gx + 5, gy - 37, 11, '#07060a');
    [[-3, -1], [13, 1]].forEach(([ox, d]) => poly([[gx + ox - 5, gy - 42], [gx + ox + 5, gy - 42], [gx + ox + d * 2, gy - (wake ? 56 : 52)]], '#07060a'));
    if (wake) [2, 10].forEach(ox => disc(gx + ox, gy - 38, 1.9, '#ffd866')); else { c.strokeStyle = '#4b4a55'; c.lineWidth = 1.4; [2, 10].forEach(ox => { c.beginPath(); c.moveTo(gx + ox - 2, gy - 37); c.lineTo(gx + ox + 2, gy - 37); c.stroke(); }); }
    c.restore();
  }
  let titleWoodImg = null; // 招牌木紋：載好前先用平色
  function titleWood() {
    if (titleWoodImg) return titleWoodImg.ready ? titleWoodImg : titleWoodImg.plain;
    const im = titleWoodImg = new Image(), p = im.plain = document.createElement('canvas');
    p.width = p.height = 8; const pc = p.getContext('2d'); pc.fillStyle = '#d9a557'; pc.fillRect(0, 0, 8, 8);
    im.onload = () => { im.ready = true; if (up && !t0) paint(0); };
    setTimeout(() => { im.src = woodTexture('light'); }, 120); // 算木紋要一點時間，等第一個畫面出來再算
    return p;
  }

  let up = false, game = null, readyAt = 0, t0 = 0, skip = false, done = false, left = false, raf = 0, sounded = 0;
  let inkReady = false; // 招牌的字型到了才寫字，免得先閃一下系統字
  const born = performance.now(), LIT_MS = 2100; // 點燈全程；途中再點一下就跳過
  let bw = 0, bh = 0; // 畫面大小只在變動時量：每格都量，會逼瀏覽器把還在載的主頁一直重新排版
  const paint = (lit, sec = 0, push = 0) => {
    if (!bw) { bw = el.clientWidth; bh = el.clientHeight; }
    const w = 390, h = Math.max(560, w * bh / Math.max(1, bw)), k = 2;
    if (cv.width !== w * k || cv.height !== Math.round(h * k)) { cv.width = w * k; cv.height = Math.round(h * k); }
    const c = cv.getContext('2d');
    c.setTransform(k, 0, 0, k, 0, 0);
    drawTitleShop(c, w, h, lit, sec, push);
  };
  const hint = () => {
    const s = t0 ? L('開門中', 'もうすぐ開きます', 'Opening', '开门中') : L('點一下開燈', 'タップで灯りをつける', 'Tap to light up', '点一下开灯');
    tip.textContent = inkReady ? s : ''; // 字型沒到就放字，瀏覽器會先去翻系統字型，第一個畫面慢一秒
    if (t0) tip.style.color = '#17110d'; // 燈亮後地面是黃的，字改深色
    el.setAttribute('aria-label', s);
  };
  const resize = () => { bw = 0; if (up && !t0) paint(0); };
  const leave = () => {
    if (done || !game) return;
    done = true;
    game.leave(() => { cancelAnimationFrame(raf); el.classList.add('hidden'); up = false; window.removeEventListener('resize', resize); });
  };
  let last = -99;
  const step = now => {
    // 還在載、還沒點燈：一秒畫十二格就好，手機的力氣留給載入
    if (!t0 && now - last < 80 && (!game || (game.busy && game.busy()))) { raf = requestAnimationFrame(step); return; }
    last = now;
    const still = lessMotion(), sec = still ? 0 : (now - born) / 1000;
    const lit = !t0 ? 0 : still ? 1 : Math.max(0, Math.min(1, (now - t0) / LIT_MS));
    const walk = Math.max(t0 + LIT_MS * 0.86, readyAt); // 開始往門口走近；店還沒準備好就先停在門口
    paint(lit, sec, t0 && game && !still ? Math.min(1, Math.max(0, now - walk) / 700) ** 2 : 0);
    if (!sounded && lit >= 0.42) { sounded = 1; if (game) game.thud(); }
    if (sounded === 1 && lit >= 0.76) { sounded = 2; if (game) game.jara(); }
    if (lit >= 1 && !game && tip.classList.contains('hidden')) { hint(); tip.classList.remove('hidden'); }
    if (lit >= 1 && game && !left && (still || now >= walk + LIT_MS * 0.14)) { left = true; setTimeout(leave, 120); }
    if (up && (!still || (t0 && !left))) raf = requestAnimationFrame(step); // 暖簾拉上之前都還在動
  };
  window.SHOWA_TITLE = {
    wood: woodTexture, draw: drawTitleShop,
    up: () => up, lit: () => t0 > 0,
    attach(g) {
      game = g; readyAt = performance.now();
      tip.classList.toggle('hidden', !!t0);
      if (g.lang && g.lang !== lang) { lang = g.lang; hint(); if (!t0) paint(0); }
      if (skip) setTimeout(leave, 0);
    }
  };

  // 從 Google 登入導回來的人已經在玩了，不再擋一次
  if (!el || !cv || /[?&#](code|access_token|error)=/.test((location.search || '') + (location.hash || ''))) return;
  up = true;
  document.documentElement.classList.add('shut'); // 後面的主頁先不排版，game.js 要畫主頁時才拿掉（openShop）
  document.documentElement.dataset.lang = lang;
  if (window.showaLangFonts) window.showaLangFonts(lang);
  hint();
  el.classList.remove('hidden');
  paint(0);
  const inkOn = () => { if (inkReady) return; inkReady = true; hint(); if (up && !t0) paint(0); };
  setTimeout(inkOn, 2500);
  const css = new Promise(ok => { window.showaFontsCss = ok; }); // fonts.css 排在這支後面，載好會叫一聲
  if (document.fonts) css.then(() => window.SHOWA_FONTS).then(() => document.fonts.load(canvasFont(900, 45), '昭和遊技場 SHOWA PARLOR')).then(inkOn, inkOn); else inkOn();
  window.addEventListener('resize', resize);
  if (!lessMotion()) raf = requestAnimationFrame(step);
  el.addEventListener('click', () => {
    if (t0) { skip = true; leave(); return; } // 亮燈途中再點一下就直接進店
    t0 = performance.now();
    tip.classList.add('hidden');
    if (game) game.thud();
    if (lessMotion()) raf = requestAnimationFrame(step);
  });
  try { el.focus({ preventScroll: true }); } catch (_) {}
})();
