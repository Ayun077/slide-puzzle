// 酉市熊手（試作）：由 design/kumade.html 放進真的遊戲裡執行，只蓋掉商店最下面那一塊。
// 門檻、名稱、效果都讀遊戲自己的 spendLadder()／spendRewardInfo()，這裡不另外抄數字。
{
  const W = 360;
  window.__kmdLook = window.__kmdLook || 'p'; // 竹爪三種：p 寬竹片、q 細竹片、r 青竹色
  const css = document.createElement('style');
  css.textContent = `
    .kmd { grid-column: 1 / -1; position: relative; width: 100%; max-width: 420px; margin: 0 auto; }
    .kmd-head { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #29211f; color: #eae3d0; font-family: var(--font-display); }
    .kmd-head strong { font-size: 19px; } .kmd-head span { font-size: 15px; font-weight: 900; color: #f6c453; }
    .kmd-rake { position: relative; width: 100%; }
    .kmd-rake > canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .kmd-it { position: absolute; transform: translate(-50%, -50%); padding: 0; border: 0; background: none; font: inherit; cursor: pointer; }
    .kmd-it::after { content: ''; position: absolute; left: 50%; top: 50%; width: max(100%, 44px); height: max(100%, 44px); transform: translate(-50%, -50%); }
    .kmd-it canvas { display: block; width: 100%; height: 100%; }
    .kmd-it small { position: absolute; z-index: 1; left: 50%; bottom: 8%; transform: translateX(-50%); color: #fff8ea; font-size: 12px; font-weight: 900; line-height: 14px; white-space: nowrap; text-shadow: 0 0 2px #29211f, 0 0 2px #29211f, 0 0 3px #29211f; }
    .kmd-it.next small { padding: 0 4px; background: #f6c453; color: #29211f; text-shadow: none; }
    .kmd-it:focus-visible { outline: 3px solid #3d55c2; outline-offset: 2px; }
    .kmd-it.hide canvas { visibility: hidden; }
    .kmd-it.tied { animation: kmdTie .5s cubic-bezier(.3,1.5,.5,1); }
    .kmd-tag { position: absolute; left: 50%; bottom: 2%; z-index: 2; transform: translateX(-50%); min-width: 176px; min-height: 44px; padding: 5px 14px; border: 3px solid #29211f; background: #eae3d0; color: #29211f; font: 900 16px/1.3 var(--font-display); text-align: center; white-space: nowrap; cursor: pointer; }
    .kmd-tag b { color: #a5332a; }
    .kmd-fly { position: fixed; z-index: 9999; pointer-events: none; transition: transform .42s cubic-bezier(.5,0,.7,1); }
    @keyframes kmdTie { 0% { transform: translate(-50%, -50%) scale(1.5); } 55% { transform: translate(-50%, -50%) rotate(-9deg); } 100% { transform: translate(-50%, -50%); } }
    @media (prefers-reduced-motion: reduce) { .kmd-it.tied { animation: none; } .kmd-fly { transition: none; } }`;
  document.head.append(css);

  // 熊手上不再掛熊手：8,000 那檔改叫大入袋（中央大當加錢，效果不變）
  Object.assign(MAIN_CHARMS.rake, { zh: '大入袋', ja: '大入袋', en: 'Full-House Bag' });
  CHARM_ART.rake = q => {
    q.f(q.b(21, 6, 58, 88, 3), CA.W, CA.Wd);
    q.n(q.b(27, 12, 46, 76, 1), CA.G);
    q.n('M21 6H79V19L50 28L21 19Z', CA.W);
    c2(q, '大', 46); c2(q, '入', 71);
  };
  function c2(q, s, y) { q.c.fillStyle = SIL.ink; q.c.font = '900 27px "Noto Serif TC", serif'; q.c.textAlign = 'center'; q.c.textBaseline = 'middle'; q.c.fillText(s, 50, y); }
  Object.keys(charmCv).filter(k => k.startsWith('rake:')).forEach(k => delete charmCv[k]);

  // ===== 外觀 =====
  // 浮世繪：貴的塞在草繩上面，御用金一串串垂在草繩下面
  const EDO = {
    3600: [122, 196, 72], 2000: [182, 184, 48], 1600: [240, 184, 52], 2500: [298, 212, 68], 1000: [62, 222, 50], 5000: [82, 276, 64], 10000: [184, 274, 128], 8000: [286, 294, 84], 600: [337, 262, 48],
    4400: [52, 338, 74], 9000: [326, 350, 58], 150: [112, 390, 52], 0: [160, 396, 52], 200: [212, 392, 52], 450: [268, 378, 58],
    30: [40, 452, 42], 60: [84, 476, 42], 300: [130, 488, 42], 800: [230, 488, 42], 1300: [276, 474, 42], 6000: [320, 450, 46]
  };
  const SLOT = Object.fromEntries(Object.entries(EDO).map(([t, [x, y, s]]) => [t, [x, y - 18, s]]));
  const LOOKS = { p: { n: 7, w: 17, gap: 40, reach: 72, skin: PRINT.U }, q: { n: 11, w: 10, gap: 25, reach: 62, skin: PRINT.U }, r: { n: 7, w: 17, gap: 40, reach: 72, skin: '#6f8f5a' } };
  const TALL = 592;
  const look0 = () => LOOKS[window.__kmdLook];

  const line = (c, d, w, col, out = 5) => { const p = new Path2D(d); c.strokeStyle = PRINT.K; c.lineWidth = w + out; c.stroke(p); c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
  const blob = (c, x, y, rx, ry, col, w = 3) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); if (w) { c.strokeStyle = PRINT.K; c.lineWidth = w; c.stroke(); } };
  const GREEN = '#2c6b50', DEEP = '#a5332a';
  // ---- 竹耙本體 ----
  const BAM = { hi: '#ecd08a', mid: '#d6ad5c', lo: '#a97c38', in: '#8a5f2a' };
  // 竹柄：一根圓竹，三節
  function pole(c, x, y0, y1, w) {
    c.fillStyle = BAM.mid; c.fillRect(x - w / 2, y0, w, y1 - y0); c.fillStyle = BAM.hi; c.fillRect(x - w * 0.34, y0, w * 0.2, y1 - y0); c.fillStyle = BAM.lo; c.fillRect(x + w * 0.2, y0, w * 0.3, y1 - y0);
    c.strokeStyle = PRINT.K; c.lineWidth = 3; c.strokeRect(x - w / 2, y0, w, y1 - y0);
  }
  // ---- 浮世繪的熊手：竹片又薄又扁，整排朝同一邊彎過去，外皮青、內側黃；整支微斜 ----
  const STRAW = { hi: '#efd793', mid: '#dcb864', lo: '#b98f42', in: '#8f6a2c' };
  // 一片竹從根到尖同寬、末端平切：先直直上去，再彎過去垂下來。外側一條是竹皮，內側是竹肉
  function hook(c, x0, y0, x, y, o) {
    const P = [], bez = (a, b, d, e, n) => { for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; P.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * d[k] + t * t * t * e[k])); } };
    P.push([x0, y0]); const m = 12; for (let i = 1; i <= m; i++) P.push([x0 + (x - x0) * i / m, y0 + (y - y0) * i / m]);
    const k = (x - x0) / (y0 - y), R = o.reach, top = [x - R * 0.42, y - 50];
    bez([x, y], [x + k * 30, y - 30], [x - R * 0.08, y - 50], top, 16); bez(top, [x - R * 0.68, y - 50], [x - R * 0.9, y - 42], [x - R * 1.08, y - 20], 16);
    const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); // 朝外（右、上）
    const half = i => o.w / 2 * Math.min(1, 0.6 + 0.4 * i / m), edge = (i, f) => [P[i][0] + N[i][0] * half(i) * f, P[i][1] + N[i][1] * half(i) * f];
    const strip = (i0, f, g) => { const p = new Path2D(), a = [], b = []; for (let i = i0; i < P.length; i++) { a.push(edge(i, f(i))); b.unshift(edge(i, g(i))); }
      const e = P.length - 1, d = [N[e][1] * o.w * 0.45, -N[e][0] * o.w * 0.45]; a[a.length - 1] = a[a.length - 1].map((v, j) => v + d[j]); a.concat(b).forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], q[1])); p.closePath(); return p; };
    const all = strip(0, () => 1, () => -1), from = m - 1, skin = strip(from, () => 1, i => 1 - 1.35 * Math.min(1, (i - from) / 9));
    c.lineJoin = 'round'; c.fillStyle = STRAW.hi; c.fill(all); c.fillStyle = STRAW.mid; c.fill(strip(0, () => 1, () => 0.1));
    c.fillStyle = o.skin; c.fill(skin); c.strokeStyle = PRINT.K; c.lineWidth = 1.6; c.stroke(skin);
    c.lineWidth = 3; c.stroke(all);
    [m - 2, m + 15].forEach(i => { const a = edge(i, 1), b = edge(i, -1); c.lineWidth = 2; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }); // 竹節
  }
  function bale(c, x, y, r) { // 米俵的圓頭
    blob(c, x, y, r, r, STRAW.mid, 3);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; c.strokeStyle = STRAW.lo; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2); c.lineTo(x + Math.cos(a + 0.12) * r * 0.74, y + Math.sin(a + 0.12) * r * 0.74); c.stroke(); }
    c.strokeStyle = STRAW.hi; c.lineWidth = r * 0.13; c.beginPath(); c.arc(x, y, r * 0.86, 0, Math.PI * 2); c.stroke(); // 外圈一道繩
    c.strokeStyle = PRINT.K; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r * 0.78, 0, Math.PI * 2); c.stroke();
    blob(c, x, y, r * 0.12, r * 0.12, STRAW.in, 0);
  }
  function shimenawa(c, a, m, b, w) { // 粗草繩：中間粗、兩頭細，一股股斜斜地絞
    const at = t => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1]], N = 19;
    const half = t => w * (0.42 + 0.58 * Math.sin(Math.PI * t));
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.02)), h = half(t);
      c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x) + 0.62);
      blob(c, 0, 0, 14, h * 1.2, STRAW.hi, 2.6); [-5, 0, 5].forEach(k => printCut(c, k, -h * 0.8, k + 1, h * 0.8, 1.3, STRAW.lo)); c.restore();
    }
  }
  function shide(c, x, y, s) { // 紙垂
    const pts = [[0, 0], [15, 0], [15, 17], [24, 17], [24, 36], [33, 36], [33, 60], [15, 60], [15, 39], [7, 39], [7, 20], [0, 20]].map(p => [x + p[0] * s, y + p[1]]);
    printPoly(c, pts, '#fff8ea'); c.strokeStyle = PRINT.K; c.lineWidth = 2.4; c.lineJoin = 'miter'; c.stroke(); c.lineJoin = 'round';
  }
  function edoRake(c, H) {
    c.fillStyle = PRINT.PP; c.fillRect(0, 0, W, H);
    c.translate(0, -18);
    blob(c, 196, 222, 158, 158, PRINT.RD, 0); // 背後一輪紅日
    c.save(); c.translate(180, 330); c.rotate(0.07); c.translate(-180, -330);
    pole(c, 180, 520, H + 50, 20);
    const o = look0(), X = Array.from({ length: o.n }, (_, j) => { const i = j - (o.n - 1) / 2, q = i / ((o.n - 1) / 2); return [180 + q * 40, 212 + i * o.gap, 122 + q * q * 34]; });
    X.forEach(([x0, x, y]) => hook(c, x0, 545, x, y, o)); // 由左往右疊，後一片壓前一片
    c.restore();
    [[70, 214, 40], [312, 212, 44], [330, 288, 38], [34, 300, 36], [252, 202, 42], [196, 214, 40], [84, 344, 48], [292, 344, 50], [150, 330, 50], [226, 320, 54], [276, 268, 44]].forEach(b => bale(c, ...b));
    for (const [id, [x, y]] of Object.entries(EDO)) if (y > 430) { const t = x / W, ry = 392 + 4 * 34 * t * (1 - t); line(c, `M${x} ${ry}V${y - 14}`, 2.6, PRINT.RD, 2.4); }
    shide(c, 26, 408, -0.8); shide(c, 334, 402, 0.75);
    shimenawa(c, [12, 392], [180, 462], [348, 384], 17);
  }
  function drawRake(cv) {
    const H = TALL, c = cv.getContext('2d'); c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); c.lineJoin = c.lineCap = 'round';
    edoRake(c, H);
  }

  // 御守不裝圓框，直接畫成一件東西：沿用遊戲的 CHARM_ART，改用版畫平塗色
  const TONE = { [CA.R]: PRINT.RD, [CA.Rd]: DEEP, [CA.G]: PRINT.Y, [CA.Gl]: '#fff0b8', [CA.Gd]: '#c4881f', [CA.W]: '#fff8ea', [CA.Wd]: '#d8ceb2', [CA.K]: PRINT.K, [CA.J]: GREEN, [CA.Jd]: '#1f5a45', [CA.B]: PRINT.U, [CA.Bd]: '#2b3c8c', [CA.S]: '#b9b3a3', [CA.Sd]: '#7d776b', [CA.N]: '#8a5a34' };
  const tone = (col, or = PRINT.K) => TONE[col] || (typeof col === 'string' ? col : or);
  function bareCharm(c, id) {
    const q = charmPen(c, SIL.indigo), p = d => typeof d === 'string' ? new Path2D(d) : d;
    q.f = (d, col) => { const x = p(d); c.fillStyle = tone(col); c.fill(x); c.strokeStyle = PRINT.K; c.lineWidth = 4.4; c.stroke(x); };
    q.n = (d, col) => { c.fillStyle = tone(col); c.fill(p(d)); };
    q.l = (d, col, w) => { c.strokeStyle = tone(col); c.lineWidth = Math.max(2.6, w * 0.8); c.stroke(p(d)); };
    q.r = (d, col, w) => { const x = p(d); c.strokeStyle = PRINT.K; c.lineWidth = w + 5; c.stroke(x); c.strokeStyle = tone(col); c.lineWidth = w; c.stroke(x); };
    q.t = (s, x, y, px, col) => { c.fillStyle = col ? tone(col) : '#fff8ea'; c.font = `900 ${px}px "Noto Serif TC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + px * 0.04); };
    c.save(); c.lineJoin = c.lineCap = 'round'; c.translate(2, 2); c.scale(0.44, 0.44); CHARM_ART[id](q); c.restore();
  }

  const spentNow = () => Math.max(0, Number(walletState().spend) || 0);
  const owned = t => t.charm ? vsCharmState().unlocked.includes(t.charm) : t.gmarble ? save.unlockedMarbles.includes(t.gmarble)
    : t.gpart ? giftPartsOwned().includes(t.gpart) : t.mcharm ? mainCharmsOwned().includes(t.mcharm) : spentNow() >= t.spend;
  const nt = n => `NT$${n.toLocaleString()}`;

  // 還沒拿到的：同一個形狀的暗影，不另外畫框
  function paintItem(cv, t, own) {
    const c = cv.getContext('2d'), k = cv.width / 48;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 48, 48); c.save();
    if (t.ingot) { c.lineWidth = 2; c.strokeStyle = PRINT.K; drawKoban(c, 24, 24, 31); }
    else if (t.charm || t.mcharm) bareCharm(c, t.charm || t.mcharm);
    else spendRewardInfo(t).draw(cv);
    c.restore();
    if (own) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.86;
    c.fillStyle = '#a27a38'; c.fillRect(0, 0, cv.width, cv.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  const titleOf = t => t.ingot ? L(`御用金 ${t.ingot.toLocaleString()}`, `御用金 ${t.ingot.toLocaleString()}`, `${t.ingot.toLocaleString()} Koban`) : spendRewardInfo(t).name;
  const need = t => t.spend ? L(`累計 ${nt(t.spend)}，還差 ${nt(Math.max(0, t.spend - spentNow()))}`, `累計 ${nt(t.spend)}`, `At ${nt(t.spend)} total`) : L('買支持包附贈', '応援パックに付属', 'Comes with the Support Pack');

  let hidden = new Set(); // 正要綁上去、還沒秀的
  const look = t => {
    const info = spendRewardInfo(t), own = owned(t);
    openModeSheet({ draw: cv => paintItem(cv, t, true), title: titleOf(t), badge: own ? L('已綁上', '付いています', 'Tied on') : need(t), jade: own, sheet: () => ({ info: info.lines.filter(Boolean) }) });
  };

  buildCharmLadder = function () {
    const tiers = spendLadder(), next = tiers.find(t => t.spend && !owned(t)) || tiers.find(t => !owned(t));
    const el = document.createElement('div'); el.className = 'kmd';
    el.innerHTML = `<div class="kmd-head"><strong>${L('酉市熊手', '酉の市の熊手', 'Lucky Rake')}</strong><span>${L('累計', '累計', 'Total')} ${nt(spentNow())}</span></div><div class="kmd-rake"><canvas width="${W * 3}" height="${TALL * 3}"></canvas></div>`;
    const rake = el.lastChild, H = TALL; rake.style.aspectRatio = `${W} / ${H}`; drawRake(rake.firstChild);
    tiers.forEach(t => {
      const s = SLOT[t.spend]; if (!s) throw new Error(`熊手上沒有留位置：${t.spend}`);
      const own = owned(t) && !hidden.has(t.spend), b = document.createElement('button');
      b.type = 'button'; b.className = `kmd-it${own ? ' on' : t === next ? ' next' : ''}`; b.dataset.spend = t.spend;
      b.style.cssText = `left:${s[0] / W * 100}%;top:${s[1] / H * 100}%;width:${s[2] / W * 100}%;aspect-ratio:1`;
      const cv = document.createElement('canvas'); cv.width = cv.height = 192; paintItem(cv, t, own); b.append(cv);
      b.setAttribute('aria-label', `${titleOf(t)}，${own ? L('已綁上', '付いています', 'Tied on') : need(t)}`);
      if (!own) b.insertAdjacentHTML('beforeend', `<small>${t.spend ? t.spend.toLocaleString() : L('支持包', '応援', 'Pack')}</small>`);
      b.addEventListener('click', () => look(t)); b.style.zIndex = t === next ? 1 : 0; rake.append(b);
    });
    const tag = document.createElement('button'); tag.type = 'button'; tag.className = 'kmd-tag';
    tag.innerHTML = !next ? L('綁滿了', '満願', 'All tied on') : !next.spend ? L(`只差支持包的<br>${titleOf(next)}`, `あとは応援パックの<br>${titleOf(next)}`, `Only the Support Pack's<br>${titleOf(next)} left`) : !spentNow() ? L('常來光顧<br>攤主就多綁一件', 'ひいきにすると<br>縁起物がひとつ増える', 'Every visit,<br>one more charm')
      : L(`再 <b>${nt(next.spend - spentNow())}</b><br>綁上${titleOf(next)}`, `あと <b>${nt(next.spend - spentNow())}</b><br>${titleOf(next)}`, `<b>${nt(next.spend - spentNow())}</b> more<br>${titleOf(next)}`);
    if (next) tag.addEventListener('click', () => look(next)); else tag.disabled = true;
    rake.append(tag);
    return el;
  };

  // 儲值到帳後：一次秀一件，按下去就飛上熊手。同一次的御用金合成一件，免得連點六次
  window.__kmdShow = fresh => {
    const gold = fresh.filter(t => t.ingot), queue = fresh.filter(t => !t.ingot).map(t => [t]);
    if (gold.length) queue.unshift(gold);
    hidden = new Set(fresh.map(t => t.spend)); renderHub();
    const slot = t => document.querySelector(`.kmd-it[data-spend="${t.spend}"]`);
    const center = () => { const r = document.querySelector('.kmd-rake'); if (r) r.scrollIntoView({ block: 'center' }); };
    const finish = () => { hidden.clear(); renderHub(); requestAnimationFrame(center); };
    const tie = (group, done) => {
      group.forEach(t => hidden.delete(t.spend)); sfxWoodThud();
      const from = modeSheetEl.querySelector('.ms-top canvas').getBoundingClientRect();
      renderHub(); center();
      let left = group.length;
      group.forEach(t => {
        const b = slot(t), to = b.getBoundingClientRect(), f = document.createElement('canvas');
        b.classList.add('hide'); f.width = f.height = 192; paintItem(f, t, true); f.className = 'kmd-fly';
        f.style.cssText = `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px;transform:translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`;
        document.body.append(f); void f.offsetWidth; f.style.transform = 'none';
        setTimeout(() => { f.remove(); b.classList.remove('hide'); b.classList.add('tied'); sfxChinJara(); if (!--left) setTimeout(done, 520); }, 430);
      });
    };
    const step = () => {
      const g = queue.shift(); if (!g) { finish(); return; }
      const t = g[0], sum = g.reduce((n, x) => n + (x.ingot || 0), 0);
      const buttons = [{ label: L('綁上去', '結ぶ', 'Tie it on'), onClick: () => tie(g, step) }];
      if (queue.length >= 3) buttons.push({ label: L(`剩下 ${queue.length} 件一起綁`, `残り${queue.length}つもまとめて`, `Tie the other ${queue.length} too`), cls: 'secondary', onClick: () => tie(g.concat(...queue.splice(0)), step) });
      openModeSheet({ draw: cv => paintItem(cv, t, true), title: sum ? L(`御用金 ${sum.toLocaleString()}`, `御用金 ${sum.toLocaleString()}`, `${sum.toLocaleString()} Koban`) : titleOf(t),
        sheet: () => ({ noBack: true, info: [sum ? L('直接加進御用金', 'そのまま加算', 'Added to your Koban') : spendRewardInfo(t).lines[0]], buttons }) });
      // 點外面或返回鍵不會把東西弄丟：直接當作已綁上
      const el = modeSheetEl, seen = () => { if (!el.classList.contains('hidden')) return; ob.disconnect(); setTimeout(() => { if (hidden.has(t.spend) && el.classList.contains('hidden')) { queue.length = 0; finish(); } }, 0); };
      const ob = new MutationObserver(seen); ob.observe(el, { attributes: true, attributeFilter: ['class'] });
    };
    step();
  };
}
1;
