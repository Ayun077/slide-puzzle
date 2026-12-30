/** 昭和遊技場的開場店門口。特意獨立一支、排在 style.css 和 game.js 前面：先畫出來，其餘在背後載。
 *  這裡不能用 game.js 的東西；game.js 載好後呼叫 SHOWA_TITLE.attach() 接手音效與暖簾。樣式寫在 index.html 的 <head>。 */
(() => {
  // 手機收回顯示記憶體時，放在顯示卡上的圖會整張變空白，畫一次就留著的圖不會自己回來。
  // 所以畫布預設放一般記憶體；每格都重畫的大畫布才在 getContext 自己寫 willReadFrequently: false。
  const Canvas = window.HTMLCanvasElement, getCtx = Canvas && Canvas.prototype.getContext;
  if (getCtx) Canvas.prototype.getContext = function (type, opt) { return getCtx.call(this, type, type === '2d' ? { willReadFrequently: true, ...opt } : opt); };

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

  // 早上六點到晚上六點是紙底（day），其他時間是墨底（night）；看玩家裝置的時間
  const rootEl = document.documentElement;
  let skin = '';
  function setSkin(force) {
    const h = new Date().getHours(), next = force || (h >= 6 && h < 18 ? 'day' : 'night'), old = skin;
    if (next === skin) return false;
    skin = next;
    if (rootEl && rootEl.dataset) rootEl.dataset.skin = skin;
    if (!old || !document.querySelectorAll) return true;
    const swap = ['light', 'back', 'beam'].map(k => [woodCache[k + old], woodTexture(k)]); // 已經鋪好的板子換成新的顏色
    document.querySelectorAll('[style*="--wood"], [style*="--beam"]').forEach(e => ['--wood', '--wood-back', '--wood-beam', '--beam'].forEach(n => {
      const v = e.style.getPropertyValue(n), hit = v && swap.find(([a]) => a && v.includes(a));
      if (hit) e.style.setProperty(n, `url(${hit[1]})`);
    }));
    return true;
  }
  // 木板貼圖：版畫刻法，平色加幾道粗細不一的刀痕（固定算式，不用亂數）。light 掛牌、back 牆面、beam 橫樑
  const woodCache = {};
  function woodTexture(kind) {
    const key = kind + skin;
    if (woodCache[key] !== undefined) return woodCache[key];
    let url = '';
    try {
      const beam = kind === 'beam', W = beam ? 480 : 320, H = beam ? 60 : 480;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d', { willReadFrequently: true }); // 要轉成圖檔，見 uiIcon
      const [base, cut] = kind === 'light' ? ['#eae3d0', '#d3c8ab'] : skin === 'day' ? ['#cfc19c', '#bcac83'] : ['#29211f', '#40353a'];
      c.fillStyle = base; c.fillRect(0, 0, W, H);
      const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
      const across = beam ? H : W, along = beam ? W : H, n = beam ? 4 : 11;
      c.fillStyle = cut;
      for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { // 每道刀痕中間粗、兩頭尖，斷成兩截
        const p = (i + 0.3 + hash(i * 7 + k) * 0.4) * across / n, a = along * (k * 0.5 + hash(i * 7 + k + 50) * 0.14), b = a + along * (0.2 + hash(i * 7 + k + 90) * 0.28), w = 1 + hash(i * 7 + k + 130) * 2.2;
        const pts = [];
        for (let q = 0; q <= 14; q++) { const s = q / 14, at = a + (b - a) * s, mid = p + Math.sin(at * 0.014 + i) * across * 0.018, fat = w * Math.sin(Math.PI * s) * (0.75 + hash(i * 31 + q) * 0.5); pts.push([at, mid - fat, mid + fat]); }
        c.beginPath();
        pts.forEach(([at, x]) => beam ? c.lineTo(at, x) : c.lineTo(x, at));
        pts.reverse().forEach(([at, , x]) => beam ? c.lineTo(at, x) : c.lineTo(x, at));
        c.closePath(); c.fill();
      }
      url = cv.toDataURL('image/png');
    } catch (err) { url = ''; }
    return (woodCache[key] = url);
  }
  setSkin();

  // ---------- 店門口：藍、淺紅、墨、紙四色版畫 ----------
  // lit 0→1 是點燈進度，t 是秒（燈籠、暖簾、貓尾巴、珠子一直在動），push 是最後往門口走近，look 是燈全亮後看玩家看了幾秒
  let c, seed = 1;
  const hash = n => { let t = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); t = Math.imul(t ^ t >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
  const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hash(i + seed * 977) * (1 - u) + hash(i + 1 + seed * 977) * u) * 2 - 1; };
  const grp = n => { seed = n * 1000; }; // 每一組固定起點，亮燈前後線條才不會跳
  function spl(p, closed) {
    const n = p.length, out = [], at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2), k = Math.max(1, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) / 3));
      for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(q => 0.5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t2 + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t3))); }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  const trace = q => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  let rough = 0.5; // 色塊邊緣有多毛
  const fillPts = (q, col) => { seed++; trace(q.map((a, i) => [a[0] + noise(i * 0.6) * rough, a[1] + noise(i * 0.6 + 500) * rough])); c.closePath(); c.fillStyle = col; c.fill(); };
  const blob = (p, col) => fillPts(spl(p, true), col);
  const poly = (p, col) => { const q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let j = 0; j < k; j++) q.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); }); fillPts(q, col); };
  const box = (x, y, w, h, col) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col);
  const ring = (x, y, rx, ry = rx, n = rx > 30 ? 24 : 12) => Array.from({ length: n }, (_, i) => [x + Math.cos(i * 2 * Math.PI / n) * rx, y + Math.sin(i * 2 * Math.PI / n) * ry]);
  const disc = (x, y, rx, col, ry) => blob(ring(x, y, rx, ry), col);
  function brush(p, w, col, ends = [0.6, 0.35], wob = 0.2) {
    seed++;
    const q = spl(p), n = q.length - 1, A = [], B = [];
    for (let i = 0; i <= n; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n || 1);
      const h = w / 2 * Math.min(1, ends[0] + t * 4 * (1 - ends[0]), ends[1] + (1 - t) * 3 * (1 - ends[1])) * (1 + noise(i * 0.35) * wob * 1.6), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, s = noise(i * 0.3 + 70) * wob * 1.2;
      A.push([q[i][0] + nx * (h + s), q[i][1] + ny * (h + s)]); B.unshift([q[i][0] - nx * (h - s), q[i][1] - ny * (h - s)]);
    }
    trace(A.concat(B)); c.closePath(); c.fillStyle = col; c.fill();
  }
  const loop = (x, y, rx, ry, w, col) => { const r = ring(x, y, rx, ry); brush(r.concat([r[0], r[1]]), w, col, [0.7, 0.3]); };
  const edge = (x, y, w, h, t, col) => { brush([[x - 1, y], [x + w / 2, y], [x + w + 1, y]], t, col, [0.8, 0.6]); brush([[x + w, y], [x + w, y + h / 2], [x + w, y + h]], t, col, [0.8, 0.6]); brush([[x + w, y + h], [x + w / 2, y + h], [x, y + h]], t, col, [0.8, 0.6]); brush([[x, y + h], [x, y + h / 2], [x, y]], t, col, [0.8, 0.6]); };
  const clip = (x, y, w, h, fn) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); };
  const put = (x, y, rot, s, fn) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, Math.abs(s)); fn(); c.restore(); };
  const glint = (x, y, r, col, rot = 0.2) => put(x, y, rot, 1, () => { trace([[0, -r], [r * 0.09, -r * 0.09], [r * 0.62, 0], [r * 0.09, r * 0.09], [0, r], [-r * 0.09, r * 0.09], [-r * 0.62, 0], [-r * 0.09, -r * 0.09]]); c.closePath(); c.fillStyle = col; c.fill(); });
  const ink = (s, x, y, px, col) => { if (!inkReady) return; c.font = canvasFont(900, px); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };

  // 眼神：照清單輪流看，停一陣子、快速轉過去；每隔幾秒閉一下眼。at＝[左右 -1～1, 上下 0～1]
  // stare＝開始看玩家之後過了幾秒（0＝還沒）；這時眼睛不閉
  let stare = 0;
  const gaze = (t, list, hold, off) => {
    const q = t / hold + off, i = Math.floor(q), u = Math.min(1, (q - i) * hold / 0.18), a = list[(i + list.length - 1) % list.length], b = list[i % list.length];
    const v = Math.min(1, stare / 0.18), you = [0, 0.5];
    return { at: [0, 1].map(k => { const own = a[k] + (b[k] - a[k]) * u; return own + (you[k] - own) * v; }), shut: t > 0 && !(stare > 0 && stare < 5) && (t + off * 5) % 3.7 < 0.13 };
  };
  // k＝{ white, iris, ink, look }
  const eye = (x, y, w, h, k, lid = 2.6) => {
    const { at, shut } = k.look;
    if (shut) { brush([[x - w / 2 - 1, y + h * 0.4], [x, y + h * 0.7], [x + w / 2 + 1, y + h * 0.4]], lid, k.ink === k.fur ? k.mark : k.ink, [0.5, 0.5]); return; }
    const s = [[x - w / 2, y], [x - w / 2, y], [x, y - 0.6], [x + w / 2, y], [x + w / 2, y], [x + w * 0.3, y + h * 0.8], [x, y + h], [x - w * 0.3, y + h * 0.8]], ix = x + at[0] * w * 0.24, iy = y + h * (0.32 + at[1] * 0.36);
    blob(s, k.white); c.save(); trace(spl(s, true)); c.clip(); disc(ix, iy, w * 0.27, k.iris); disc(ix, iy, w * 0.13, k.ink); c.restore();
    brush([[x - w / 2 - 1.5, y + 0.4], [x, y - 0.8], [x + w / 2 + 2, y]], lid, k.ink, [0.5, 0.5]);
  };
  // 窗裡的客人（原點在臉中央）
  function lady(k) {
    blob([[-27, -8], [-19, -33], [3, -39], [24, -27], [28, 0], [31, 80], [-32, 80]], k.hair);
    blob([[-38, 90], [-30, 44], [-9, 34], [12, 34], [30, 44], [40, 90]], k.cloth);
    blob([[-7, 14], [8, 14], [9, 36], [1, 44], [-8, 36]], k.skin); blob([[-7, 19], [8, 18], [6, 28], [-5, 25]], k.shade);
    blob([[-18, -16], [16, -18], [19, 0], [13, 16], [3, 25], [-9, 19], [-18, 4]], k.skin);
    if (k.blush) { disc(10, 11, 6.5, k.blush); disc(-11, 11, 5, k.blush); }
    eye(-8, 0, 12, 6.5, k); eye(9, -1, 13, 7, k);
    brush([[-15, -8], [-8, -9], [-3, -6]], 2.4, k.ink); brush([[4, -7], [10, -10], [17, -8]], 2.4, k.ink);
    brush([[1, 0], [3.5, 9], [0, 10.5]], 1.6, k.ink); brush([[-2, 17], [2, 16.4], [8, 17.6]], 2, k.ink);
    blob([[-22, 0], [-20, -28], [3, -36], [22, -23], [22, -2], [15, -13], [9, -8], [3, -15], [-3, -8], [-9, -14], [-15, -6]], k.hair);
    if (k.contour) { brush([[-24, 40], [-28, -4], [-18, -31], [4, -37], [22, -26], [27, 2], [28, 44]], 1.1, k.contour); [[-12, -29, -15, -10], [-2, -33, -3, -12], [9, -31, 9, -12]].forEach(([a, b, d, e]) => brush([[a, b], [(a + d) / 2 - 1.5, (b + e) / 2], [d, e]], 0.9, k.contour)); }
    k.knit(-1);
  }
  function gent(k) {
    blob([[-40, 90], [-32, 42], [-10, 31], [12, 31], [30, 42], [38, 90]], k.cloth);
    blob([[-16, -14], [18, -16], [21, 0], [17, 16], [6, 27], [-8, 23], [-17, 6]], k.skin);
    blob([[-16, -14], [-19, -2], [-17, 11], [-11, 4], [-10, -14]], k.hair);
    if (k.blush) disc(11, 11, 6, k.blush);
    eye(1, 0, 11, 6, k); eye(15, 0, 9, 6, k);
    brush([[-6, -7], [1, -9], [7, -5]], 3.4, k.ink); brush([[11, -5], [16, -8], [20, -7]], 3.4, k.ink);
    brush([[9, 0], [14, 9], [8, 11]], 1.8, k.ink);
    blob([[-3, 17], [8, 13], [19, 16], [13, 20], [8, 18], [2, 21]], k.hair);
    blob([[-20, -11], [-21, -25], [-4, -36], [15, -33], [22, -19], [22, -13], [2, -15]], k.cap); blob([[2, -17], [18, -19], [28, -14], [26, -11], [15, -13], [3, -12]], k.hair);
    if (k.contour) { brush([[-20, -12], [-21, -25], [-4, -36], [15, -33], [22, -19]], 1.1, k.contour); brush([[-32, 60], [-30, 43], [-10, 32]], 1.1, k.contour); }
    k.knit(1);
  }
  const GPU = { willReadFrequently: false }; // 店門口的圖層大，放顯示卡第一個畫面才快；被收回時由 contextrestored 丟掉重畫
  let slotMem = GPU; // 進店後（意見箱）改放一般記憶體：把顯示卡上的圖貼進一般畫布，那張也會跟著被收回
  // 不會動的部分只畫一次，存成圖重複貼
  const kept = {};
  const layer = (key, w, h, fn) => {
    let q = kept[key];
    if (!q || q.h0 !== h) { q = kept[key] = document.createElement('canvas'); q.width = w * 2; q.height = Math.round(h * 2); q.h0 = h; const back = c; c = q.getContext('2d', GPU); c.scale(2, 2); fn(); c = back; }
    c.drawImage(q, 0, 0, w, h);
  };
  // 很少變的小東西（人、貓、燈籠、窗框）：key 變了才重畫，平常貼上去就好
  const slots = {};
  const slot = (name, key, x, y, w, h, fn) => {
    let q = slots[name];
    if (!q || q.key !== key) {
      if (!q || q.w0 !== w || q.h0 !== h) { q = slots[name] = document.createElement('canvas'); q.width = Math.ceil(w * 2); q.height = Math.ceil(h * 2); q.w0 = w; q.h0 = h; }
      const back = c; q.key = key; c = q.getContext('2d', slotMem); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, w, h); c.translate(-x, -y); fn(); c = back;
    }
    c.drawImage(q, x, y, Math.ceil(w * 2) / 2, Math.ceil(h * 2) / 2);
  };
  const eyesKey = k => k.look.shut + k.look.at.map(v => v.toFixed(2)).join();

  // 門口的貓（原點在身體底下正中央）
  function cat(k, t, wake) {
    const tail = Math.sin(t * 2.1) * 8;
    const tl = [[-12, -5], [-34, 0], [-46, -14], [-40 + tail * 0.5, -34 - Math.abs(tail)], [-46 + tail, -46 - Math.abs(tail)]];
    if (k.contour) brush(tl, 11.4, k.contour, [1, 0.8]);
    brush(tl, 9, k.fur, [1, 0.8]);
    slot(k.slot || 'cat', wake + eyesKey(k), -44, -100, 88, 108, () => {
    const body = [[-20, 0], [-24, -18], [-14, -42], [4, -54], [20, -44], [25, -20], [25, 0], [4, 3]], ear = wake ? -92 : -86;
    const head = [[-17, -62], [-18, -76], [-15, ear], [-15, ear], [-4, -81], [11, -81], [22, ear + 1], [22, ear + 1], [26, -74], [25, -60], [15, -49], [-6, -49]];
    if (k.contour) { c.lineJoin = 'round'; c.strokeStyle = k.contour; c.lineWidth = 2.4; [body, head].forEach(p => { trace(spl(p, true)); c.closePath(); c.stroke(); }); }
    blob(body, k.fur); blob(head, k.fur);
    brush([[-2, -2], [-4, -20], [2, -34]], 1.3, k.mark); brush([[12, -1], [13, -18], [10, -32]], 1.3, k.mark); brush([[-16, -12], [-17, -24], [-10, -37]], 1.1, k.mark);
    if (k.blush) { disc(-9, -59, 4.6, k.blush, 3.6); disc(19, -59, 4.6, k.blush, 3.6); }
    if (wake) { eye(-4, -69, 12, 8, k, 2); eye(14, -69, 12, 8, k, 2); } else [-4, 14].forEach(x => brush([[x - 5, -67], [x, -64.6], [x + 5, -67]], 1.8, k.mark));
    brush([[3, -60], [5, -58], [7, -60]], 2.2, k.nose);
    [[-14, -60, -29, -63], [-14, -57, -28, -55], [24, -60, 38, -63], [24, -57, 37, -55]].forEach(([a, b, d, e]) => brush([[a, b], [d, e]], 1, k.mark, [0.8, 0.2]));
    blob([[-9, -50], [5, -46], [18, -50], [17, -45], [5, -41], [-8, -45]], k.collar); disc(5, -41, 3.4, k.bell);
    });
  }

  // 摸了三下：起身小跑，從門縫鑽進店裡
  function catRun(p, mid, base, y0, { K, P, R }) {
    const k = Math.min(1, p / 0.72), slip = Math.max(0, (p - 0.72) / 0.28), leg = Math.sin(p * 40) * 7;
    if (p > 0.55) box(mid - 20, base - 58, 40, 58, P); // 門縫透出來的光
    c.save();
    if (slip) { c.beginPath(); c.rect(mid - 80, base - 90, 100, 96); c.clip(); }
    put(CAT_X + (mid - CAT_X) * k + slip * 76, y0 + (base + 2 - y0) * k, 0, 1.08 - k * 0.2, () => {
      [[-17, leg], [-10, -leg], [12, -leg], [19, leg]].forEach(([x, d]) => brush([[x, -20], [x + d * 0.5, -9], [x + d, 0]], 7, K, [1, 0.8]));
      brush([[-24, -30], [-40, -34], [-42, -50], [-37, -62]], 8, K, [1, 0.7]);
      blob([[-27, -24], [-20, -38], [4, -37], [25, -38], [30, -24], [18, -14], [-16, -14]], K);
      blob([[20, -40], [20, -52], [22, -65], [22, -65], [30, -57], [38, -57], [46, -64], [46, -64], [47, -48], [42, -35], [27, -34]], K);
      brush([[24, -35], [32, -31], [40, -34]], 4.5, R); disc(33, -46, 2.6, P); disc(42, -46, 2.4, P);
    });
    c.restore();
  }

  const frame = (cx, w, h, lit) => {
    c = cx; const on = (from, len = 0.12) => Math.max(0, Math.min(1, (lit - from) / len));
    const base = h * 0.84, roof = h * 0.3, sy = roof + 26, sh = 88, top = sy + sh + 36, doorW = 124, dx = w / 2 - 62;
    return { spark: at => lit >= at + 0.05 || (lit >= at && lit < at + 0.018), mid: w / 2, base, roof, sy, sh, sx: 30, sw: w - 60, top, wh: base - top - 30, doorW, dx, door: 1 - (1 - on(0.76, 0.2)) ** 3,
      wins: [[28, dx - 46, 0.62], [dx + doorW + 18, w - 28 - (dx + doorW + 18), 0.68]] };
  };
  const bulbsOf = f => { const a = [], nb = 13; for (let i = 0; i < nb; i++) { const x = f.sx + f.sw * i / (nb - 1); a.push([x, f.sy - 1.5, i], [x, f.sy + f.sh + 1.5, i]); } [1, 2, 3].forEach(i => a.push([f.sx - 1.5, f.sy + f.sh * i / 4, 0.5], [f.sx + f.sw + 1.5, f.sy + f.sh * i / 4, nb - 0.5])); return a; };
  const grain = (f, col, w) => [[0.12, 5], [0.25, -4], [0.4, 6], [0.6, -5], [0.75, 4], [0.88, -6]].forEach(([k, a]) => { const y = f.sy + 7 + (f.sh - 14) * k; brush([[f.sx + 12, y], [f.sx + f.sw * 0.3, y + a], [f.sx + f.sw * 0.66, y - a], [f.sx + f.sw - 12, y + a * 0.5]], w, col, [0.3, 0.3]); });
// 彈珠台：a 機身、b 盤面、l 釘子、m 珠子；n 讓每台的珠子走不同的路
  const ROWS = [-79, -71, -63, -55, -47, -40];
  const machine = (x, y, a, b, l, m, t, n) => {
    slot('machine' + n, '', x - 20, y - 98, 40, 100, () => {
    blob([[x - 17, y], [x - 17, y], [x - 17, y - 76], [x, y - 94], [x + 17, y - 76], [x + 17, y], [x + 17, y]], a); disc(x, y - 60, 13, b, 24);
    c.fillStyle = l; c.beginPath(); [[-5, -71], [5, -71], [0, -63], [-8, -61], [8, -61], [-5, -54], [5, -54], [0, -46]].forEach(([p, q]) => { c.moveTo(x + p + 1.2, y + q); c.arc(x + p, y + q, 1.2, 0, 7); }); c.fill();
    });
    let hit = false;
    for (let i = 0; i < 3; i++) {
      const life = t / 1.5 + i / 3 + n * 0.37, run = Math.floor(life), g = (life - run) * 5, k = Math.floor(g), f = g - k;
      const col = q => (q === 0 ? 0 : (hash(run * 31 + q * 7 + i * 101 + n * 997) * 2 - 1) * (q === 5 ? 4 : 8));
      c.fillStyle = m; c.beginPath(); c.arc(x + col(k) + (col(k + 1) - col(k)) * f, y + ROWS[k] + (ROWS[k + 1] - ROWS[k]) * f * f - (k ? Math.sin(f * Math.PI) * 2.6 : 0), 2.5, 0, 7); c.fill();
      if (g < 0.7) hit = true; // 上一顆剛落底
    }
    c.fillStyle = hit ? b : l; c.fillRect(x - 9, y - 27, 18, 6);
  };

  let paper = null, paperSoon = false; // 紙的顆粒和沒吃到墨的白點，只算一次；要一點時間，等第一個畫面出來再算
  function paperTex(w, h) {
    if (paper && paper.h0 === h) return paper;
    if (!paperSoon) { setTimeout(() => { paperSoon = 'go'; if (up && !t0) paint(0); }, 120); paperSoon = true; }
    if (paperSoon !== 'go') return null;
    const p = paper = document.createElement('canvas'); p.width = w * 2; p.height = Math.round(h * 2); p.h0 = h; const x = p.getContext('2d', GPU);
    for (let i = 0; i < 15000; i++) { const r = hash(i * 3 + 5), a = hash(i * 3 + 6), b = hash(i * 3 + 7); x.fillStyle = r < 0.55 ? `rgba(234,227,208,${0.1 + r * 0.55})` : `rgba(40,30,30,${(r - 0.5) * 0.2})`; x.fillRect(a * p.width, b * p.height, 1 + r * 1.3, 1 + r * 1.3); }
    for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(234,227,208,.8)'; x.beginPath(); x.ellipse(hash(i + 9001) * p.width, hash(i + 9501) * p.height, 0.8 + hash(i + 9801) * 1.6, 0.8 + hash(i + 9901) * 3, hash(i + 77) * 3, 0, 7); x.fill(); }
    return p;
  }
  const CAT_X = 76, catY = h => h * 0.84 + h * 0.16 * 0.45; // 貓坐的地方
  function drawTitleShop(cx, w, h, lit, t = 0, push = 0, look = 0, pet = { n: 0, hop: 0, go: 0 }) {
    stare = look;
    const f = frame(cx, w, h, lit), { mid, base, roof, sy, sh, sx, sw, top, dx, doorW, door, spark } = f;
    const P = '#eae3d0', U = '#3d55c2', K = '#29211f', R = '#ff7d6a', R2 = '#ec5f55';
    rough = 1; c.save();
    if (push) { const z = 1 + push * 0.55; c.translate(mid, base - 70); c.scale(z, z); c.translate(-mid, 70 - base); }
    c.fillStyle = P; c.fillRect(0, 0, w, h);
    // 藍底印在紙上，四邊留紙、邊緣不齊
    layer('bg', w, h, () => {
    grp(31); rough = 2.2; poly([[13, 13], [w - 12, 11], [w - 13, base - 4], [12, base - 2]], U); rough = 1;
    disc(w * 0.76, h * 0.13, 40, P); disc(w * 0.76 + 13, h * 0.13 + 12, 13, R);
    // 遠景
    grp(32); const sk = roof - 34;
    for (let i = 0; i < 4; i++) { const y = sk - 22 - i * 20, hw = 33 - i * 5; box(92 - hw + 11, y - 16, hw * 2 - 22, 22, K); blob([[92 - hw - 5, y - 1], [92 - hw - 5, y - 1], [92 - hw + 11, y - 11], [92 + hw - 11, y - 11], [92 + hw + 5, y - 1], [92 + hw + 5, y - 1], [92, y + 2]], K); brush([[92 - hw + 14, y - 14], [92 + hw - 14, y - 14]], 1.6, P); }
    brush([[92, sk - 92], [93, sk - 130]], 4, K, [1, 0.3]);
    [[140, 24, 50], [196, 36, 40], [288, 30, 42]].forEach(([x, up, bw], i) => { box(x, sk - up, bw, 110, K); box(x + 9, sk - up + 9, 6, 8, i % 2 ? R : P); box(x + 24, sk - up + 9, 6, 8, i % 2 ? P : R); });
    grp(33); brush([[355, sk - 118], [354, sk + 40]], 8, K, [0.8, 1]); brush([[330, sk - 100], [379, sk - 104]], 5, K); brush([[336, sk - 85], [374, sk - 87]], 4.4, K);
    [[-102, 26, 2.6], [-87, 38, 2.2], [-85, 60, 1.6]].forEach(([y, sag, tw]) => brush([[354, sk + y], [250, sk + y + sag * 0.9], [120, sk + y + sag * 0.7], [4, sk + y - 10]], tw, K, [1, 0.3], 0.35));
    // 屋頂
    grp(34); blob([[-14, roof + 6], [-14, roof + 6], [10, roof - 26], [30, roof - 56], [16, roof - 76], [16, roof - 76], [44, roof - 63], [w - 44, roof - 63], [w - 16, roof - 76], [w - 16, roof - 76], [w - 30, roof - 56], [w - 10, roof - 26], [w + 14, roof + 6], [w + 14, roof + 6]], K);
    for (let r = 0; r < 3; r++) { const y = roof - 46 + r * 15, x0 = 28 - r * 12; for (let x = x0; x < w - x0 - 10; x += 19) brush([[x, y], [x + 4, y + 7], [x + 9.5, y + 9.5], [x + 15, y + 7], [x + 19, y]], 2.1, U, [0.5, 0.2], 0.35); }
    grp(35); box(10, roof + 2, w - 20, base - roof, K); for (let x = 6; x < w; x += 19) { disc(x, roof + 3, 7, K); disc(x, roof + 3, 4.4, U); }
    for (let i = 0; i < 26; i++) { const x = 16 + hash(i + 40) * (w - 32), y = roof + 14 + hash(i + 80) * (base - roof - 40); brush([[x, y], [x + 0.6, y + 8 + hash(i + 120) * 26]], 0.9, U, [0.2, 0.1]); }
    });
    [[0.12, 0.07], [0.36, 0.12], [0.4, 0.06], [0.52, 0.13], [0.09, 0.2], [0.92, 0.06]].forEach(([x, y], i) => { const r = 3 + 1.3 * Math.sin(t * 1.3 + i * 1.9); brush([[w * x - r, h * y], [w * x + r, h * y]], 2, P); brush([[w * x, h * y - r], [w * x, h * y + r]], 2, P); });
    // 招牌：亮燈後紙色底、墨字，淺紅色套印歪一點
    grp(36); const sl = spark(0.42);
    layer('sign' + sl + inkReady + lang, w, h, () => {
    box(sx - 9, sy - 9, sw + 18, sh + 18, sl ? R : U); edge(sx - 9, sy - 9, sw + 18, sh + 18, 3, K);
    box(sx + 8, sy + 8, sw - 16, sh - 16, sl ? P : K); grain(f, sl ? 'rgba(61,85,194,.5)' : U, 1.5);
    const name = L('昭和遊技場', '昭和遊技場', 'SHOWA PARLOR', '昭和游技场'), px = L(48, 48, 30);
    if (sl) ink(name, mid + 3, sy + sh / 2 + 5, px, R); ink(name, mid, sy + sh / 2 + 2, px, sl ? K : P);
    });
    const lamps = bulbsOf(f).map(([x, y, i]) => [x, y, spark(0.03 + i * 0.026), lit > 0.62 && Math.floor(t * 9 + i) % 4 === 0]);
    slot('bulbs', h + lamps.map(q => (q[3] ? 2 : +q[2])).join(''), 16, sy - 14, w - 32, sh + 28, () => { grp(37); lamps.forEach(([x, y, up, run]) => { disc(x, y, run ? 7.4 : 6, K); disc(x + 0.6, y + 0.4, run ? 5.6 : 4.2, up ? P : U); if (up && !run) disc(x + 1, y + 1.2, 2, R); }); });
    // 窗
    f.wins.forEach(([x, ww, at], side) => {
      const up = spark(at), wh = f.wh, sp = top + wh - 116, bob = Math.sin(t * 2 + side * 2) * 1.4;
      slot('pane' + side, up + '|' + h, x - 4, top - 4, ww + 8, wh + 8, () => { grp(38 + side); box(x, top, ww, wh, up ? P : U); if (up) box(x, sp, ww, 116, side ? P : U); });
      if (up) clip(x, sp, ww, 116, () => {
        const k = { look: side ? gaze(t, [[1, 0.9], [0.8, 0.5], [1, 0.9], [0.6, 1]], 2.3, 0.4) : gaze(t, [[1, 0.5], [0.5, 1], [-0.9, 0.5]], 2.9, 0), white: P, iris: U, ink: K, hair: K, skin: R, blush: R2, shade: K, cloth: side ? U : P, cap: U, knit: () => { const q = side ? P : U; [-24, -14, -4, 6, 16, 26].forEach((v, j) => { for (let y = 42 + (j % 2) * 5; y < 84; y += 11) brush([[v, y], [v + (j % 2 ? 2 : -2), y + 7]], 2, q); }); } };
        if (side) { machine(x + ww - 13, top + wh + 4, R, P, K, U, t, 4); put(x + 29, sp + 48 + bob, 0, 1, () => slot('gent', eyesKey(k), -44, -42, 84, 134, () => { grp(60); gent(k); })); }
        else put(x + 28, sp + 48 + bob, 0, 1, () => slot('lady', eyesKey(k), -44, -42, 86, 134, () => { grp(61); lady(k); }));
      });
      slot('bars' + side, up + '|' + h, x - 8, top - 8, ww + 16, wh + 16, () => { grp(62 + side);
      for (let i = 1; i < 4; i++) brush([[x + ww * i / 4, top], [x + ww * i / 4 + 0.6, sp]], 3, K, [1, 1]); const n = Math.max(2, Math.round((sp - top) / 30)); for (let i = 1; i < n; i++) brush([[x, top + (sp - top) * i / n], [x + ww, top + (sp - top) * i / n]], 3, K, [1, 1]);
      if (!up) [[0.7, 0.3], [0.9, 0.55]].forEach(([a, b]) => brush([[x + ww * a, sp + 14], [x + ww * b, sp + 58]], 2.4, P, [0.4, 0.2]));
      box(x - 3, sp - 5, ww + 6, 8, K); edge(x, top, ww, wh, 4, K); });
    });
    // 地面：紙本身，石板用藍色斷線
    grp(41); rough = 1.6; box(-6, base, w + 12, h - base + 12, P); rough = 1;
    const gap = doorW / 2 * door, len = (h - base + 10) * door;
    if (door > 0) poly([[mid - gap, base], [mid + gap, base], [mid + gap + len * 0.75, base + len], [mid - gap - len * 0.75, base + len]], R);
    grp(42); layer('ground', w, h, () => {
    [0.18, 0.4].forEach((k, r) => { const y = base + (h - base) * k; for (let x = 6 - r * 12; x < w; x += 50) brush([[x, y], [x + 18, y + 1.5], [x + 38, y]], 2.6, U, [0.6, 0.3], 0.35); });
    for (let i = -4; i <= 4; i++) { const a = i * 46 + 23, at = k => [mid + a * (1 + k), base + (h - base) * k]; brush([at(0.04), at(0.17)], 2.4, U); brush([at(0.25), at(0.47)], 2.6, U); if (i !== 0 && i !== -1) brush([at(0.58), at(0.95)], 2.8, U); }
    brush([[2, base], [mid, base + 2], [w - 2, base]], 5, K, [0.5, 0.5], 0.3);
    });
    // 門
    grp(43); box(dx - 5, top - 4, doorW + 10, base - top + 4, K);
    if (door > 0) clip(mid - gap, top, gap * 2, base - top, () => { box(dx, top, doorW, base - top, P); [-42, 0, 42].forEach((o, i) => machine(mid + o, base - 3, i % 2 ? R : U, P, K, i % 2 ? U : R, t, i)); });
    grp(44); [-1, 1].forEach(d => { const lw = doorW / 2 - gap; if (lw < 3) return; const x = d < 0 ? dx : mid + gap; box(x + 1, top, lw - 2, base - top, U); for (let i = 2; i < 5; i++) brush([[x, top + (base - top) * i / 5], [x + lw, top + (base - top) * i / 5]], 3.4, K, [1, 1]); brush([[d < 0 ? x + lw - 1 : x + 1, top], [d < 0 ? x + lw - 1 : x + 1, base]], 4, K, [1, 1]); });
    // 暖簾
    const nh = Math.min(88, (base - top) * 0.42), nl = lit >= 0.76;
    for (let i = 0; i < 4; i++) {
      grp(45 + i); const x = dx + i * doorW / 4 + 0.6, nw = doorW / 4 - 1.2, s2 = Math.sin(t * 1.5 + i * 0.7) * (2 + door * 3), at = (q, k) => [x + nw * q + s2 * k * k, top + nh * k];
      poly([at(0, 0), at(1, 0), at(1, 0.5), at(1, 1), at(0, 1), at(0, 0.5)], nl ? R : P);
      if (i === 0 || i === 3) [0.28, 0.7].forEach(q => [0.12, 0.38, 0.64].forEach(k => brush([at(q, k), at(q + 0.05, k + 0.17)], 2.2, nl ? P : U)));
      if (i) brush([at(0, 0), at(0, 0.5), at(0, 1)], 2.4, K, [1, 0.5]);
      if (i === 1 || i === 2) { const p = at(0.5, 0.55); ink(i === 1 ? '昭' : '和', p[0], p[1], 24, nl ? K : U); }
      brush([at(0, 1), at(0.5, 1.02), at(1, 1)], 2.2, K);
    }
    grp(50); brush([[dx - 14, top - 3], [mid, top - 4], [dx + doorW + 14, top - 3]], 7, K, [0.8, 0.7]);
    // 燈籠
    [[dx - 9, 0.5, '遊'], [dx + doorW + 9, 0.56, '技']].forEach(([x, at, ch], i) => {
      const up = spark(at), y = top + 60; grp(51 + i);
      put(x, top - 6, Math.sin(t * 1.25 + i * 1.4) * 0.045, 1, () => { c.translate(-x, 6 - top);
        slot('lantern' + i, up + '|' + h + inkReady + lang, x - 32, top - 10, 64, 134, () => { grp(51 + i);
        brush([[x, top - 6], [x, y - 32]], 3.4, K, [1, 1]); disc(x, y, 27, K, 36); disc(x + 0.8, y + 0.6, 24, up ? R : U, 33); if (up) disc(x + 7, y + 9, 13, R2, 16);
        [-20, 20].forEach(d => { const rx = 23 * Math.sqrt(1 - (d / 33) ** 2); brush([[x - rx, y + d - 1], [x, y + d + 3], [x + rx, y + d - 1]], 2.2, K, [0.7, 0.3], 0.35); }); [-9, 9].forEach(d => [-1, 1].forEach(q => brush([[x + q * 23, y + d], [x + q * 14, y + d + 1.6]], 2, K)));
        ink(ch, x, y + 1, 23, up ? K : P); box(x - 12, y - 38, 24, 8, K); box(x - 12, y + 30, 24, 8, K); brush([[x, y + 37], [x + 1, y + 54]], 4, up ? R : U, [1, 0.3]); }); });
    });
    grp(53);
    if (pet.go) { if (pet.go < 1) catRun(pet.go, mid, base, catY(h), { K, P, R }); } else put(CAT_X, catY(h) - pet.hop, 0, 1.08, () => cat({ look: gaze(t, [[-1, 0.6], [1, 0.4]], 2, 0.2), fur: K, mark: P, white: P, iris: U, ink: K, blush: R2, nose: R, collar: R, bell: P }, t, lit > 0.45 || pet.n > 0));
    const tex = paperTex(w, h); if (tex) c.drawImage(tex, 0, 0, w, h);
    c.restore();
  }
  let up = false, game = null, readyAt = 0, t0 = 0, skip = false, done = false, left = false, raf = 0, sounded = 0;
  let inkReady = false; // 招牌的字型到了才寫字，免得先閃一下系統字
  const born = performance.now(), LIT_MS = 2100, LOOK_MS = 1000, WALK_MS = 300; // 點燈、大家轉頭看玩家、往門口走近（算在看玩家的那一秒裡）；途中再點一下就跳過
  let bw = 0, bh = 0; // 畫面大小只在變動時量：每格都量，會逼瀏覽器把還在載的主頁一直重新排版
  // 隱藏的「先摸貓」：開燈前點門口的貓，第三下牠就鑽進店裡，那天趴在主頁（game.js 的 eggCat）
  let petN = 0, petAt = 0;
  const PET_RUN = 1100;
  const petLook = () => {
    const ms = performance.now() - petAt;
    return { n: petN, hop: petN && ms < 260 ? Math.sin(ms / 260 * Math.PI) * 7 : 0, go: petN < 3 ? 0 : lessMotion() ? 1 : Math.min(1, Math.max(0.001, ms / PET_RUN)) };
  };
  const onCat = e => {
    if (!e || petN >= 3 || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect(), h = cv.height / 2, k = Math.min(r.width / 390, r.height / h); // 畫布是 object-fit: contain
    const x = (e.clientX - r.left - (r.width - 390 * k) / 2) / k, y = (e.clientY - r.top - (r.height - h * k) / 2) / k;
    return Math.abs(x - CAT_X) < 40 && y > catY(h) - 104 && y < catY(h) + 10;
  };
  const paint = (lit, sec = 0, push = 0, look = 0) => {
    if (!bw) { bw = el.clientWidth; bh = el.clientHeight; }
    const w = 390, h = Math.max(560, w * bh / Math.max(1, bw)), k = 2;
    if (cv.width !== w * k || cv.height !== Math.round(h * k)) { cv.width = w * k; cv.height = Math.round(h * k); }
    const c = cv.getContext('2d', GPU);
    c.setTransform(k, 0, 0, k, 0, 0);
    drawTitleShop(c, w, h, lit, sec, push, look, petLook());
  };
  const hint = () => {
    const s = t0 ? L('開門中', 'もうすぐ開きます', 'Opening', '开门中') : L('點一下開燈', 'タップで灯りをつける', 'Tap to light up', '点一下开灯');
    tip.textContent = inkReady ? s : ''; // 字型沒到就放字，瀏覽器會先去翻系統字型，第一個畫面慢一秒
    el.setAttribute('aria-label', s);
  };
  const resize = () => { bw = 0; if (up && !t0) paint(0); };
  const leave = () => {
    if (done || !game) return;
    done = true;
    game.leave(() => { cancelAnimationFrame(raf); el.classList.add('hidden'); up = false; window.removeEventListener('resize', resize); free(); });
  };
  // 進店後用不到了：圖層和畫布約 32MB，放掉
  const drop = () => { [kept, slots].forEach(o => Object.keys(o).forEach(k => { delete o[k]; })); paper = null; };
  const free = () => { drop(); slotMem = undefined; cv.width = cv.height = 1; };
  let last = -99;
  const step = now => {
    // 還在載、還沒點燈：一秒畫十二格就好，手機的力氣留給載入
    if (!t0 && now - last < 80 && (!game || (game.busy && game.busy()))) { raf = requestAnimationFrame(step); return; }
    if (now - last < 30) { raf = requestAnimationFrame(step); return; } // 一秒三十格就夠
    last = now;
    const still = lessMotion(), sec = still ? 0 : (now - born) / 1000;
    const lit = !t0 ? 0 : still ? 1 : Math.max(0, Math.min(1, (now - t0) / LIT_MS));
    const walk = Math.max(t0 + LIT_MS + LOOK_MS - WALK_MS, readyAt); // 開始往門口走近；店還沒準備好就先停在門口
    paint(lit, sec, t0 && game && !still ? Math.min(1, Math.max(0, now - walk) / 700) ** 2 : 0, !t0 ? 0 : still ? 9 : Math.max(0, now - t0 - LIT_MS) / 1000);
    if (!sounded && lit >= 0.42) { sounded = 1; if (game) game.thud(); }
    if (sounded === 1 && lit >= 0.76) { sounded = 2; if (game) game.jara(); }
    if (lit >= 1 && !game && tip.classList.contains('hidden')) { hint(); tip.classList.remove('hidden'); }
    if (lit >= 1 && game && !left && (still || now >= walk + WALK_MS)) { left = true; setTimeout(leave, 120); }
    if (up && (!still || (t0 && !left))) raf = requestAnimationFrame(step); // 暖簾拉上之前都還在動
  };
  // 店裡的櫃檯（意見箱的背景）：上面暖簾和窗，後面一排彈珠台，下面檯面。base＝檯面高度，catX＝貓坐的位置
  // 不會動的先畫好存著；回傳 tick(秒, 紙投出去幾秒)，每格只重畫彈珠台和貓那一條
  function drawCounter(cv, w, h, base, catX, still, shelf, paint, perch) { // still：電腦版兩側。背景 cv 直接畫在一般記憶體、只畫一次；會動的機台和貓畫在 still 這條上；shelf：彈窗用，機台和貓移到紙卡上緣那一層，檯面照舊在 base；paint：牆換成這個顏色（換區車票）；perch：貓改坐在這個高度（設定頁的收音機頂上），catX 給 null 就不畫貓
    const back = c, r0 = rough, s0 = stare, night = skin !== 'day', P = '#eae3d0', U = '#3d55c2', K = '#29211f', R = '#ff7d6a', D = '#a5332a';
    const bg = still ? cv : document.createElement('canvas');
    cv.width = bg.width = Math.round(w * 2); cv.height = bg.height = Math.round(h * 2);
    c = bg.getContext('2d', still ? { willReadFrequently: true } : undefined); c.scale(2, 2); rough = 1; stare = 0;
    const mid = w / 2, nh = Math.min(74, h * 0.095), tight = shelf && shelf < nh + 124, wall = paint || (night ? K : '#cfc19c'), sky = night ? U : P, foot = shelf || base, winB = shelf ? Math.max(8, shelf - (tight ? 12 : 112)) : Math.max(150, base - 112), side = Math.max(16, mid - 300);
    c.fillStyle = wall; c.fillRect(0, 0, w, h);
    // 窗：外面的天、月亮（白天是太陽）、遠處屋頂
    grp(70); box(side, -10, w - side * 2, winB + 10, sky);
    clip(side, 0, w - side * 2, winB, () => {
      const mx = w >= 620 ? mid - 235 : Math.max(side + 40, mid - 134), my = Math.min(74, h * 0.095) + Math.min(48, h * 0.055); if (h > 680 && winB > my + 40) { disc(mx, my, 23, night ? P : R); if (night) disc(mx + 7, my + 7, 7, R); } // 矮螢幕被招牌和紙擋住，不畫
      for (let x = side - 10, i = 0; x < w - side; i++) { const bw = 38 + hash(i + 300) * 34, up = 26 + hash(i + 340) * 46; box(x, winB - up, bw + 2, up + 10, night ? K : U); box(x + 10, winB - up + 10, 6, 8, i % 2 ? R : P); box(x + 23, winB - up + 10, 6, 8, i % 2 ? P : R); x += bw; }
    });
    const bars = Math.max(4, Math.round((w - side * 2) / 90));
    for (let i = 1; i < bars; i++) { const x = side + (w - side * 2) * i / bars; brush([[x, 0], [x + 0.6, winB / 2], [x, winB]], 4, K, [1, 1]); }
    brush([[side, winB * 0.8], [mid, winB * 0.8 + 1], [w - side, winB * 0.8]], 4, K, [1, 1]);
    edge(side, -8, w - side * 2, winB + 8, 6, K);
    if (night) brush([[side - 6, winB + 5], [mid, winB + 6], [w - side + 6, winB + 5]], 3, U, [0.8, 0.6]);
    // 後面的彈珠台
    grp(71); const n = Math.floor((w + 20) / 46), x0 = mid - (n - 1) * 23;
    const machines = (t, gap = -1) => { if (tight) return; for (let i = 0; i < n; i++) if (Math.abs(x0 + i * 46 - mid) > gap) machine(x0 + i * 46, foot - 8, i % 2 ? P : R, i % 2 ? U : P, K, i % 2 ? P : U, t + 2.2 + i * 0.41, 20 + i); };
    machines(0);
    // 暖簾
    grp(72); const m = Math.max(6, Math.round(w / 62)), nw = w / m;
    for (let i = 0; i < m; i++) { const x = i * nw, sw = i % 2 ? 2 : -2; poly([[x + 1, 0], [x + nw - 1, 0], [x + nw - 1 + sw, nh], [x + 1 + sw, nh]], night ? P : U); [0.3, 0.7].forEach(q => brush([[x + nw * q, nh * 0.42], [x + nw * q + sw / 2, nh * 0.74]], 2.4, night ? U : P)); brush([[x + sw, nh], [x + nw / 2 + sw, nh + 1.5], [x + nw + sw, nh]], 2.4, K); }
    box(-6, -8, w + 12, 18, K);
    if (shelf > nh) { grp(75); box(-6, shelf - 12, w + 12, 14, P); brush([[-4, shelf - 12], [mid, shelf - 11], [w + 4, shelf - 12]], 4, K, [1, 1]); brush([[-4, shelf + 2], [mid, shelf + 3], [w + 4, shelf + 2]], 4, K, [1, 1]); }
    // 櫃檯
    grp(73); box(-6, base - 12, w + 12, h - base + 24, D); box(-6, base - 12, w + 12, 24, P);
    brush([[-4, base - 12], [mid, base - 11], [w + 4, base - 12]], 4, K, [1, 1]); brush([[-4, base + 12], [mid, base + 13], [w + 4, base + 12]], 5, K, [1, 1]);
    for (let x = mid % 58; x < w; x += 58) brush([[x, base + 14], [x + 0.8, (base + h) / 2], [x, h + 4]], 2.6, K, [1, 0.8]);
    // 貓
    // 紙投出去的兩秒（sent）：先抬眼看紙，跟著落到投入口，身體歪過去；紙進箱時小跳一下，閉一下眼再回到平常
    const puss = (t, sent = 0) => { if (catX == null) return; grp(74);
      const look = gaze(t, [[0.9, 0.5], [0.3, 0], [0.9, 0.7], [-0.8, 0.6]], 2.6, 0), v = sent > 0 && sent < 2 ? Math.min(1, sent / 0.12, (2 - sent) / 0.2) : 0;
      if (v) { const f = Math.max(0, Math.min(1, (sent - 0.2) / 0.42)) ** 2; look.at = [0.5 + f * 0.5, f].map((to, i) => look.at[i] + (to - look.at[i]) * v); look.shut = sent > 1.3 && sent < 1.43; }
      const hop = sent > 0.62 && sent < 0.88 ? Math.sin((sent - 0.62) / 0.26 * Math.PI) * 6 : 0;
      put(catX, (perch || foot) + (shelf ? -9 : 3) - hop, v * 0.06, 0.92, () => cat({ slot: 'cat2', look, fur: K, mark: P, white: P, iris: U, ink: K, blush: '#ec5f55', nose: R, collar: R, bell: P, contour: P }, t, true)); };
    if (still) {
      const mem = { willReadFrequently: true }, m0 = slotMem, top = base - 112, tall = 124, under = document.createElement('canvas');
      still.width = under.width = cv.width; still.height = under.height = tall * 2;
      still.style.top = top + 'px'; still.style.height = tall + 'px';
      under.getContext('2d', mem).drawImage(cv, 0, -top * 2);
      slotMem = mem; puss(0); slotMem = m0; c = back; rough = r0; stare = s0;
      return t => {
        const back = c, r0 = rough, s0 = stare, m0 = slotMem;
        c = still.getContext('2d'); rough = 1; stare = 0; slotMem = mem;
        c.setTransform(2, 0, 0, 2, 0, -top * 2);
        c.drawImage(under, 0, top, under.width / 2, tall);
        clip(0, top, w, base - 14 - top, () => machines(t, 200)); // 中間被遊戲擋住，不畫
        puss(t);
        c = back; rough = r0; stare = s0; slotMem = m0;
      };
    }
    c = cv.getContext('2d', GPU); // 每格重畫；底圖 bg 只畫一次，放一般記憶體
    const lay = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.scale(2, 2); puss(0); };
    lay();
    c = back; rough = r0; stare = s0;
    cv.oncontextrestored = () => { const back = c; c = cv.getContext('2d'); lay(); c = back; };
    const y0 = foot - 112, bh = 124; // 機台頂到貓腳底
    return (t, sent) => {
      const back = c, r0 = rough, s0 = stare;
      c = cv.getContext('2d'); rough = 1; stare = 0;
      c.drawImage(bg, 0, y0 * 2, bg.width, bh * 2, 0, y0, bg.width / 2, bh);
      if (perch) { const y = Math.max(0, perch - 112), k = perch + 12 - y; c.drawImage(bg, 0, y * 2, bg.width, k * 2, 0, y, bg.width / 2, k); }
      clip(0, y0, w, foot - 14 - y0, () => machines(t)); // 檯面擋住機台的腳
      puss(t, sent);
      c = back; rough = r0; stare = s0;
    };
  }

  // 意見箱的框、箱子、珠盤、帳單：跟背景同一支筆刷，轉成圖檔給 feedback.js 貼
  const art = (w, h, n, fn) => {
    const cv = document.createElement('canvas'), back = c, r0 = rough;
    cv.width = Math.round(w * 2); cv.height = Math.round(h * 2);
    c = cv.getContext('2d'); c.scale(2, 2); rough = 0.8; grp(n); fn();
    c = back; rough = r0;
    return cv.toDataURL('image/png');
  };
  const rounded = (x, y, w, h, r) => { // 圓角框的一圈點，最後接回起點
    const q = [], side = (ax, ay, bx, by) => { const k = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 16)); for (let i = 0; i < k; i++) q.push([ax + (bx - ax) * i / k, ay + (by - ay) * i / k]); };
    const turn = (cx, cy, a) => { for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 8; q.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r]); } };
    side(x + r, y, x + w - r, y); turn(x + w - r, y + r, -Math.PI / 2); side(x + w, y + r, x + w, y + h - r); turn(x + w - r, y + h - r, 0);
    side(x + w - r, y + h, x + r, y + h); turn(x + r, y + h - r, Math.PI / 2); side(x, y + h - r, x, y + r); turn(x + r, y + r, Math.PI);
    return q;
  };
  const slab = (x, y, w, h, r, fill, line, t) => { const q = rounded(x, y, w, h, r); if (fill) fillPts(q, fill); brush(q.concat([q[0], q[1]]), t, line, [0.9, 0.7], 0.3); };
  const K0 = '#29211f', P0 = '#eae3d0', D0 = '#a5332a';
  // 爺爺的麵碗（挑蔥）：碗只畫一次存起來，蔥每格重畫。座標 330x330，盤子在 (290,42)
  let bowlArt = null;
  function drawBowl(ctx, greens) { // greens：[x, y, 半徑, 第幾根]
    const back = c, r0 = rough, P = '#eae3d0', U = '#3d55c2', K = '#29211f', R = '#ff7d6a', D = '#a5332a', Y = '#f4c04f', G = '#4f8f3a';
    if (!bowlArt) {
      bowlArt = document.createElement('canvas'); bowlArt.width = bowlArt.height = 990;
      c = bowlArt.getContext('2d'); c.scale(3, 3); rough = 1.1; grp(90);
      disc(165, 178, 146, P); disc(165, 178, 141, K); disc(165, 178, 135, U); // 最外圈留紙色，夜裡才看得出碗邊
      for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9 + 0.1, q = (r, d) => [165 + Math.cos(a + d) * r, 178 + Math.sin(a + d) * r]; brush([q(119, -0.05), q(125, 0.01), q(131, 0.07)], 5, P); }
      disc(165, 178, 116, K); disc(165, 178, 111, Y);
      c.save(); trace(spl(ring(165, 178, 110), true)); c.clip();
      for (let i = 0; i < 10; i++) { const y = 84 + i * 21, l = [[44, y + 8], [100, y - 9], [165, y + 7], [230, y + 15], [290, y - 4]]; brush(l, 12, K, [1, 1]); brush(l, 7.5, P, [1, 1]); }
      put(236, 102, 0.12, 1, () => { box(-26, -36, 52, 72, K); [-14, 0, 13].forEach(x => brush([[x, -28], [x + 1, 0], [x, 28]], 1.8, U)); });
      c.restore();
      disc(110, 158, 34, K); disc(110, 158, 30, R); disc(108, 160, 19, D); brush([[96, 160], [108, 154], [119, 162]], 3.5, R);
      disc(178, 204, 31, K); disc(178, 204, 27, P); disc(180, 206, 15, Y); brush([[172, 201], [177, 197], [184, 198]], 2.8, P);
      disc(170, 97, 25, K); disc(170, 97, 21, P); brush(Array.from({ length: 13 }, (_, i) => [170 + Math.cos(i * 0.75) * (2 + i * 1.05), 97 + Math.sin(i * 0.75) * (2 + i * 1.05)]), 4, R);
      disc(290, 42, 38, P); disc(290, 42, 35, K); disc(290, 42, 31, U); disc(290, 42, 24, P);
    }
    c = ctx; c.clearRect(0, 0, 330, 330); c.drawImage(bowlArt, 0, 0, 330, 330); rough = 0.7;
    greens.forEach(([x, y, r, i]) => { grp(91 + i); disc(x, y, r + 2, K); disc(x, y, r, G); disc(x + 0.5, y, r * 0.6, P); disc(x + 0.5, y, r * 0.28, G); });
    c = back; rough = r0;
  }

  const deskArt = {
    frame: (w, h, line, fill = '') => art(w, h, 80 + Math.round(w + h) % 19, () => slab(2.4, 2.4, w - 4.8, h - 4.8, 8, fill, line, 3.6)),
    // 魂匣與名札板（game.js 的 popInk 照大小貼）
    rays: (w, h, line) => art(w, h, 140, () => { // 墨底藍放射紋，中心在珠子那裡
      c.save(); trace(rounded(2.4, 2.4, w - 4.8, h - 4.8, 8)); c.clip(); c.fillStyle = K0; c.fillRect(0, 0, w, h);
      const x = w / 2, y = h * 0.56, r = w; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + hash(i + 700) * 0.16, b = a + 0.17 + hash(i + 740) * 0.12; poly([[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(b) * r, y + Math.sin(b) * r]], '#3d55c2'); }
      c.restore(); slab(2.4, 2.4, w - 4.8, h - 4.8, 8, '', line, 3.6);
    }),
    plank: (w, h) => art(w, h, 150, () => { slab(2.4, 2.4, w - 4.8, h - 6.4, 9, '', K0, 3.6); brush([[8, h - 4], [w / 2, h - 3.4], [w - 8, h - 4]], 6.4, K0, [0.6, 0.5]); }), // 下緣粗一點，看得出木板厚度
    rope: () => art(6, 34, 155, () => brush([[3, 0], [3.5, 17], [3, 34]], 4, D0, [1, 0.9])),
    seal: () => art(44, 44, 160, () => disc(22, 22, 20.5, D0)),
    rail: (w, line) => art(w, 8, 165, () => brush([[1, 4], [w / 2, 4.4], [w - 1, 3.8]], 6, line, [0.8, 0.6])),
    rule: w => art(w, 6, 100, () => brush([[1, 3], [w / 2, 3.4], [w - 1, 3]], 3.8, K0, [0.8, 0.5], 0.3)),
    chest: (w, h, line) => art(w + 24, h, 110, () => { // 箱蓋兩邊各多出 12
      const slot = h > 70 ? 40 : 25; slab(14, 8, w - 4, h - 11, 9, '#3d55c2', line, 3.8); slab(2.5, 2.5, w + 19, 18, 4, P0, line, 3.6);
      slab(w / 2 - 66, slot, 156, 12, 5, K0, P0, 3.4);
    }),
    tray: n => art(100, 54, 120 + n, () => {
      [[50, 32], [32, 32], [68, 32], [41, 17], [59, 17], [14, 32], [86, 32]].slice(0, n).forEach(([x, y]) => { disc(x, y, 9.6, K0); disc(x + 0.4, y - 0.3, 7.3, P0); });
      poly([[1, 35], [99, 35], [91, 52], [9, 52]], K0); poly([[6, 37.6], [94, 37.6], [88.6, 49.4], [11.4, 49.4]], D0);
    }),
    bills: n => art(100, 54, 130 + n, () => { for (let k = n - 1; k >= 0; k--) put(50 + (n > 1 ? (k % 2 ? 5 : -2) : 0), 30 - (n - 1) * 2.5 + k * 5, (n > 1 ? (k % 2 ? 7 : -5) : 0) * Math.PI / 180, 1, () => { box(-22, -15, 44, 26, K0); box(-19.6, -12.8, 39.2, 21.4, P0); box(-19.6, -12.8, 39.2, 5.4, D0); brush([[-14, -1], [-4, -1.6], [5, -1]], 2.6, K0); brush([[-14, 4.4], [-3, 4]], 2.4, K0); }); })
  };

  // 設定的收音機：同一支筆刷。line 是機身的線（白天墨色、晚上紙色），貼在哪由 game.js 的 inkRadio 量
  const B0 = '#3d55c2', R0 = '#ff7d6a', Y0 = '#f6c453';
  const radioArt = {
    body: (w, h, fill, line) => art(w, h, 200, () => slab(3, 3, w - 6, h - 6, 24, fill, line, 5)),
    grille: (w, h) => art(w, h, 210, () => { slab(2.4, 2.4, w - 4.8, h - 4.8, 15, B0, K0, 3.6); for (let x = 12; x < w - 8; x += 9) { const e = Math.max(0, 16 - Math.min(x, w - x)) * 0.5; brush([[x, 5 + e], [x + 0.6, h / 2], [x, h - 5 - e]], 2.6, K0, [1, 0.7]); } }),
    sign: (w, h) => art(w, h, 220, () => slab(2.4, 2.4, w - 4.8, h - 4.8, 8, R0, K0, 3.6)),
    dial: (w, h) => art(w, h, 230, () => { slab(2.4, 2.4, w - 4.8, h - 4.8, 9, Y0, K0, 3.6); for (let i = 0, x = 12; x < w - 9; x += 9, i++) brush([[x, 7], [x, i % 4 ? 13 : 17]], i % 4 ? 2 : 2.8, K0, [1, 0.6]); }),
    needle: h => art(8, h, 240, () => { brush([[4, 1], [4.3, 11], [4, 22]], 4.4, D0, [1, 0.6]); brush([[4, h - 10], [4, h - 1]], 4.4, D0, [0.6, 1]); }),
    ticks: () => art(112, 112, 250, () => { for (let i = 0; i <= 20; i++) { const a = (-225 + i * 13.5) * Math.PI / 180, r = i % 5 ? 48.5 : 46; brush([[56 + Math.cos(a) * r, 56 + Math.sin(a) * r], [56 + Math.cos(a) * 55, 56 + Math.sin(a) * 55]], i % 5 ? 3 : 4, K0, [0.8, 1]); } }),
    knob: line => art(84, 84, 260, () => { disc(42, 42, 41, line); disc(42, 42, 37.6, K0); disc(42, 42, 14, Y0); brush([[42, 7], [42.4, 16], [42, 25]], 6.4, P0, [0.9, 0.7]); }),
    lamp: (on, line) => art(24, 24, 270, () => { disc(12, 12, 11, line); disc(12.2, 11.8, 8, on ? R0 : line === K0 ? P0 : K0); }),
    lever: (on, line) => art(52, 30, 280, () => { slab(2.4, 2.4, 47.2, 25.2, 12.4, on ? R0 : '', line, 3.2); }),
    bead: col => art(20, 20, 290, () => disc(10, 10, 9, col)),
    fold: (w, line) => art(w, 6, 300, () => brush([[1, 3], [w / 3, 3.5], [w * 0.7, 2.6], [w - 1, 3]], 3.2, line, [0.7, 0.4], 0.3)),
    // 四顆琴鍵上的東西：唱片、名札、鑰匙、投了紙的意見箱
    record: () => art(36, 36, 310, () => { disc(18, 18, 16.4, K0); [12.4, 9.4].forEach(r => brush(ring(18, 18, r, r, 14).slice(0, 6), 1.3, P0)); disc(18, 18, 6.2, R0); disc(18, 18, 1.8, P0); }),
    name: () => art(36, 36, 320, () => { brush([[18, 1], [18, 8]], 3, K0); slab(5, 6.5, 26, 27, 4, P0, K0, 3); box(6.8, 8.2, 22.4, 6, B0); brush([[11, 20], [18, 19.6], [25, 20]], 2.6, K0); brush([[11, 26.5], [16, 26.2], [21, 26.5]], 2.6, K0); }),
    key: () => art(36, 36, 330, () => put(18, 18, -0.75, 1, () => { brush([[-2, 0], [6, 0.3], [17, 0]], 7, K0, [1, 1]); brush([[9, 0], [9, 8]], 5.4, K0, [1, 1]); brush([[15, 0], [15, 7]], 5.4, K0, [1, 1]); disc(-8, 0, 9.6, K0); disc(-8, 0, 6.8, Y0); disc(-9.4, 0, 2.6, K0); })),
    post: () => art(36, 36, 340, () => { put(18, 10, 0.1, 1, () => { box(-8.5, -9.5, 17, 18, K0); box(-6.2, -7.3, 12.4, 14, P0); brush([[-3.6, -3], [3.6, -3.2]], 1.9, K0); }); slab(3, 16, 30, 17.5, 3.4, B0, K0, 3); box(8, 18.4, 20, 4, K0); })
  };

  window.SHOWA_TITLE = {
    radio: radioArt,
    pen(ctx, r, fn) { const back = c, r0 = rough; c = ctx; rough = r; try { fn({ grp, box, poly, disc, brush, loop }); } finally { c = back; rough = r0; } }, // 借筆刷給別的畫面
    counter: drawCounter, bowl: drawBowl, desk: deskArt,
    wood: woodTexture, skin: setSkin, draw: drawTitleShop,
    up: () => up, lit: () => t0 > 0, cat: () => petN >= 3,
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
  cv.addEventListener('contextrestored', () => { if (up) { drop(); resize(); } }); // 減少動態時只畫一次，也要補畫
  if (!lessMotion()) raf = requestAnimationFrame(step);
  el.addEventListener('click', e => {
    if (!t0 && onCat(e)) { petN += 1; petAt = performance.now(); if (lessMotion()) paint(0); return; }
    if (t0) { skip = true; leave(); return; } // 亮燈途中再點一下就直接進店
    t0 = performance.now();
    tip.classList.add('hidden');
    if (game) game.thud();
    if (lessMotion()) raf = requestAnimationFrame(step);
  });
  try { el.focus({ preventScroll: true }); } catch (_) {}
})();
