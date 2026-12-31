// 花火那頁的版畫版：引擎用改版畫前的 ./hanabi-old.js，載入時換掉顏色、火花筆觸、河岸和人群。「現在」就是原封不動的那份
(async () => {
  'use strict';
  const raw = await (await fetch('./hanabi-old.js')).text();
  const art = `
  const VK = '#29211f', VP = '#eae3d0', VU = '#3d55c2', VS = '#ff7d6a', VY = '#f6c453', VR = '#b8392d';
  const hsh = n => { const t = Math.sin(n * 12.9898) * 43758.5453; return t - Math.floor(t); };
  // 刀刻的邊：每條邊切成小段，稍微歪一點
  function chip(x, p, col, line = 0, seed = 1, k = 1.1) {
    x.beginPath(); let m = seed * 97; p.forEach((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let j = 0; j < n; j++) { m++; x.lineTo(a[0] + (b[0] - a[0]) * j / n + (hsh(m) - 0.5) * k * 2, a[1] + (b[1] - a[1]) * j / n + (hsh(m + 0.5) - 0.5) * k * 2); } }); x.closePath();
    if (line) { x.lineJoin = 'round'; x.strokeStyle = VK; x.lineWidth = line * 2; x.stroke(); } x.fillStyle = col; x.fill();
  }
  const rect = (x, a, b, w, h, col, line, seed) => chip(x, [[a, b], [a + w, b], [a + w, b + h], [a, b + h]], col, line, seed);
  const round = (x, a, b, rx, ry, col, line, seed) => chip(x, Array.from({ length: 22 }, (_, i) => [a + Math.cos(i / 22 * PI2) * rx, b + Math.sin(i / 22 * PI2) * ry]), col, line, seed, 0.6);
  function lampion(x, a, b, r, col) { round(x, a, b, r, r * 1.25, col, 2.2, a); rect(x, a - r * 0.6, b - r * 1.5, r * 1.2, r * 0.36, VK); rect(x, a - r * 0.6, b + r * 1.14, r * 1.2, r * 0.36, VK); cut(x, a - r * 0.8, b - r * 0.3, a + r * 0.8, b - r * 0.3, 0.8, 1.6, VK); cut(x, a - r * 0.8, b + r * 0.4, a + r * 0.8, b + r * 0.4, 0.8, 1.6, VK); }
  function scene(x, L) {
    const wy = waterY(), by = bankY(), sky = L ? VU : '#2b3b8f', low = L ? '#5a70d8' : '#3247a6';
    x.fillStyle = sky; x.fillRect(0, -EX, W, H + EX);
    chip(x, [[-9, wy * 0.72], [60, wy * 0.66], [150, wy * 0.71], [230, wy * 0.65], [330, wy * 0.7], [400, wy * 0.66], [400, H], [-9, H]], low, 0, 3, 1.6);
    for (let i = 0; i < 16; i++) { const a = hsh(i) * W, b = hsh(i + 40) * (wy * 0.55 + EX) - EX, r = 1.6 + hsh(i + 80) * 1.4; cut(x, a - r * 2, b, a + r * 2, b, 0.4, 0.4, VP); dot(x, a, b, r, VP); }
    chip(x, [[-9, wy - 34], [50, wy - 66], [120, wy - 92], [190, wy - 58], [260, wy - 78], [330, wy - 50], [400, wy - 74], [400, wy + 9], [-9, wy + 9]], L ? '#2b3b8f' : '#202c70', 0, 5, 1.5);
    { // 五重塔：墨色大剪影，一層一條紅簷
      const cx = 72, b0 = wy - 4; for (let i = 0; i < 5; i++) { const w = 58 - i * 7, y = b0 - i * 31; rect(x, cx - w * 0.32, y - 25, w * 0.64, 27, VK, 0, i + 9); [-1, 1].forEach(s => rect(x, cx + s * w * 0.15 - 3, y - 14, 6, 9, VY, 0, i)); chip(x, [[cx - w * 0.76, y - 20], [cx - w * 0.4, y - 27], [cx - w * 0.3, y - 36], [cx + w * 0.3, y - 36], [cx + w * 0.4, y - 27], [cx + w * 0.76, y - 20]], VR, 2.4, i + 20, 0.7); }
      cut(x, cx, b0 - 158, cx, b0 - 194, 5, 2, VK); [0, 1, 2].forEach(i => rect(x, cx - 6 + i, b0 - 170 - i * 7, 12 - i * 2, 2.6, VK));
    }
    [[132, 44, 34], [180, 34, 25], [218, 50, 38], [272, 40, 28], [316, 46, 40], [364, 44, 30]].forEach(([a, w, h], i) => { rect(x, a - w / 2, wy - h, w, h + 6, VK, 0, i + 30); chip(x, [[a - w / 2 - 7, wy - h + 2], [a - w / 2 + 6, wy - h - 12], [a + w / 2 - 6, wy - h - 12], [a + w / 2 + 7, wy - h + 2]], VK, 0, i + 40); rect(x, a - w * 0.28, wy - h + 9, 8, 9, VY, 0, i); if (i % 2) rect(x, a + w * 0.1, wy - h + 9, 8, 9, VS, 0, i); });
    x.fillStyle = L ? '#2f45a4' : '#1f2a68'; x.fillRect(0, wy, W, H - wy);
    for (let i = 0; i < 26; i++) { const b = wy + 12 + hsh(i + 7) * (by - wy + 26), a = hsh(i + 60) * W, w = 24 + hsh(i + 90) * 50; cut(x, a, b, a + w * 0.4, b + 1, 0.4, 2.6 + (b - wy) * 0.02, i % 5 ? low : VP); cut(x, a + w * 0.4, b + 1, a + w, b, 2.6 + (b - wy) * 0.02, 0.4, i % 5 ? low : VP); }
    { // 紅色大橋
      const red = L ? '#e0503f' : VR, arc = (d, y0) => { const q = []; for (let a = -12; a <= W + 12; a += 13) q.push([a, deckY(a) + y0]); return q.concat(q.slice().reverse().map(([a, b]) => [a, b + d])); };
      for (let a = 22; a < W; a += 86) { rect(x, a, deckY(a) + 4, 13, wy + 36 - deckY(a), red, 2.4, a); rect(x, a - 7, wy + 12, 27, 6, red, 2.2, a); }
      [[34, '#5c7bd9'], [68, VS], [104, VP], [150, VY], [176, VS], [228, VP], [262, '#5c7bd9'], [306, VY], [352, VS]].forEach(([a, col], i) => { const y = deckY(a) - 6, h = 17 + i % 3 * 3; chip(x, [[a - 8, y], [a - 7, y - h * 0.7], [a, y - h], [a + 7, y - h * 0.7], [a + 8, y]], L ? col : VK, L ? 1.8 : 0, a, 0.5); round(x, a, y - h - 4, 6, 6.4, VK, 0, a); });
      chip(x, arc(11, 0), red, 2.6, 60, 0.6); chip(x, arc(4.5, -15), red, 2, 61, 0.5); for (let a = 8; a < W; a += 32) rect(x, a, deckY(a) - 14, 4.5, 15, red, 1.6, a);
      for (let a = 26; a < W; a += 56) lampion(x, a, deckY(a) + 25, 7, VY);
    }
    { // 屋形船一艘、放花火的船一艘
      const a = 116, b = wy + 70; rect(x, a - 48, b - 21, 96, 21, VY, 2.4, 70); for (let i = 0; i < 5; i++) { rect(x, a - 44 + i * 21, b - 20, 3.5, 20, VK); round(x, a - 33 + i * 20, b - 7, 5, 6, VK, 0, i); } chip(x, [[a - 62, b - 18], [a - 46, b - 35], [a + 46, b - 35], [a + 62, b - 18]], VS, 2.4, 71); chip(x, [[a - 74, b - 3], [a + 82, b - 7], [a + 58, b + 14], [a - 54, b + 14]], VK, 0, 72);
      chip(x, [[BOAT - 50, wy + 20], [BOAT + 50, wy + 20], [BOAT + 36, wy + 36], [BOAT - 36, wy + 36]], VK, 0, 73); [-24, 0, 24].forEach((q, i) => rect(x, BOAT + q - 5, wy + 4, 10, 18, [VS, VP, VY][i], 2, i + 74));
    }
  }
  const smock = [VS, '#f6c453', '#eae3d0', '#5c7bd9', '#b8392d', '#7fae8a'];
  function back(x, a, b, s, i, L) { // 背影：一塊和服、一條腰帶、一顆頭
    const col = L ? smock[i % 6] : ['#a84f49', '#a58238', '#9d9788', '#3b509c', '#7a2b25', '#547560'][i % 6], T = (p, c, l, q) => chip(x, p.map(([u, v]) => [a + u * s, b + v * s]), c, l, q, 0.7), obi = [VK, VR, VU, VY, VP, VK][i % 6];
    T([[-22, 90], [-22, 24], [-16, 13], [-6, 9], [6, 9], [16, 13], [22, 24], [22, 90]], col, 2.8, i + 100); T([[-22, 44], [22, 44], [22, 59], [-22, 59]], obi, 0, i + 110); if (i % 3 === 0) { T([[-12, 40], [-2, 48], [-2, 56], [-13, 62]], obi, 2, i + 111); T([[12, 40], [2, 48], [2, 56], [13, 62]], obi, 2, i + 112); }
    if (i % 3 === 1) for (let j = 0; j < 3; j++) cut(x, a + (-13 + j * 13) * s, b + 18 * s, a + (-13 + j * 13) * s, b + 42 * s, 2.4, 2.4, VK); if (i % 3 === 2) [[-11, 24], [4, 30], [13, 21], [-3, 38]].forEach(([u, v]) => dot(x, a + u * s, b + v * s, 2.9 * s, obi));
    rect(x, a - 4.5 * s, b + 3 * s, 9 * s, 9 * s, '#e8b48c', 0, i); round(x, a, b - 6 * s, 11 * s, 12 * s, VK, 0, i + 120);
    if (i % 4 === 0) { round(x, a, b - 21 * s, 6.5 * s, 6 * s, VK, 0, i); cut(x, a + 3 * s, b - 22 * s, a + 17 * s, b - 27 * s, 3, 2, VS); dot(x, a + 17 * s, b - 27 * s, 3.4 * s, VS); } if (i % 4 === 1) rect(x, a - 11 * s, b - 11 * s, 22 * s, 5 * s, VP, 0, i); if (i % 4 === 2) [-1, 1].forEach(q => round(x, a + q * 11 * s, b - 2 * s, 5.4 * s, 5.4 * s, VK, 0, i));
    if (i % 4 === 3) { cut(x, a + 20 * s, b + 30 * s, a + 25 * s, b - 4 * s, 7, 4, VK); round(x, a + 26 * s, b - 14 * s, 11 * s, 11 * s, VP, 2.4, i); round(x, a + 26 * s, b - 14 * s, 5.6 * s, 5.6 * s, VS, 0, i); }
  }
  function folk(x, L) {
    const by = bankY(); chip(x, [[-9, by + 12], [90, by + 5], [200, by + 11], [300, by + 4], [400, by + 10], [400, H + 40], [-9, H + 40]], L ? '#c79a5b' : '#7d6448', 2.6, 90, 1.5);
    { const a = 322, b = by + 40; [-52, 47].forEach(q => rect(x, a + q, b - 92, 5, 110, VK)); rect(x, a - 47, b - 60, 94, 36, VY, 2.4, 91); rect(x, a - 50, b - 24, 100, 60, VR, 2.6, 92); round(x, a - 6, b - 45, 9, 10, VK, 0, 93); rect(x, a - 16, b - 54, 20, 4.5, VP); rect(x, a - 18, b - 36, 25, 12, VK); [22, 36].forEach(q => round(x, a + q, b - 28, 6, 4, VP, 2, q));
      for (let i = 0; i < 6; i++) { const u = a - 60 + i * 20; chip(x, [[u + 5 - i * 0.6, b - 98], [u + 24 - i * 0.8, b - 98], [u + 20, b - 70], [u + 15, b - 63], [u + 5, b - 63], [u, b - 70]], i % 2 ? VP : VS, 2.2, i + 94); } lampion(x, a - 58, b - 46, 10, VS); lampion(x, a + 58, b - 46, 10, VS); }
    [[14, 1], [56, 4], [100, 2], [146, 3], [190, 0], [236, 5], [284, 2]].forEach(([a, i], j) => back(x, a, by + 34 + (j % 2) * 7, 0.86, i + j, L));
    [[34, 0], [106, 7], [176, 2], [248, 9], [318, 1], [374, 10]].forEach(([a, i], j) => back(x, a, by + 92 + (j % 2) * 12, 1.42, i, L));
  }
`;
  function build(print) {
    let s = raw; const cut = (a, b) => { if (s.split(a).length !== 2) throw new Error('hanabi.js 改過了：' + a.slice(0, 40)); s = s.replace(a, () => b); };
    if (print) {
      cut("RED = '#ff6a55', BLUE = '#7f9bff', GOLD = '#f6c35a', AMBER = '#d48a35', EMBER = '#8a4a2c', GREEN = '#7fcfa0', PINK = '#ff9fb0'", "RED = '#ff7d6a', BLUE = '#a9b8ff', GOLD = '#f6c453', AMBER = '#f0a03c', EMBER = '#b8392d', GREEN = '#a8e0b4', PINK = '#ffb9ac'");
      cut("INK = '#14121c', PAPER = '#f3ecd9'", "INK = '#29211f', PAPER = '#eae3d0'");
      cut('  function folk(x, L) {', '  function folkOld(x, L) {'); cut('  function scene(x, L) {', art + '  function sceneOld(x, L) {');
      // 火花：少一點、粗一點、拖得長一點，像刀刻的一筆一筆
      cut('    const r = rng(seed++ * 7919), d = []', '    o = o.pts ? { ...o, w: o.w * 1.25 } : { ...o, n: Math.max(9, Math.round(o.n * (o.n > 60 ? 0.36 : 0.62))), w: o.w * (o.w > 5 ? 1.5 : 2.15), trail: (o.trail ?? 0.4) * 1.25 };\n    const r = rng(seed++ * 7919), d = []');
      cut('w = wd.x * (1. - u * u * u)', 'w = wd.x * min(1., .22 + T * 1.9) * (1. - u * u * u)'); // 剛炸開時細、散開才變粗，不然中間糊成一團
      cut('gl_PointSize = w * 1.3 * vw.z', 'gl_PointSize = w * 1.12 * vw.z');
      s = s.split("'#5b5e96' : '#2f3058'").join("'#5a70d8' : '#3247a6'");
    }
    const old = window.SHOWA_HANABI; new Function(s)(); const A = window.SHOWA_HANABI; window.SHOWA_HANABI = old; return A;
  }
  const OLD = build(false), NEW = build(true), $ = id => document.getElementById(id), app = $('app');
  const K = [['菊', 'kiku', '主線多 1 顆珠', 30], ['柳', 'yanagi', '主線多開 3 層花瓣', 45], ['千輪', 'senrin', '主線多 2 個零件', 60], ['金魚', 'kingyo', '主線帳單少 5%', 90], ['尺玉', 'shaku', '主線多 1 件小物', 120]];
  try { await document.fonts.load('900 40px "Shippori Mincho B1"', '菊柳千輪金魚尺玉'); } catch (_) {}
  let print = true, pick = 0, E = null, hold = 0, ac = null, gems = 40000, sayT = 0;
  function ball(v, k) { // 版畫的花火玉：平塗、墨邊、一條色帶
    const x = v.getContext('2d'), R = [50, 55, 61, 67, 74][k], y = 170 - R, col = ['#ff7d6a', '#7fae8a', '#3d55c2', '#f6c453', '#b8392d'][k]; x.setTransform(1, 0, 0, 1, 90, y); x.lineJoin = x.lineCap = 'round';
    const wob = (r, f, l) => { x.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, q = r + Math.sin(i * 12.99 + k) * 1.2; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fillStyle = f; x.fill(); if (l) { x.lineWidth = l; x.strokeStyle = '#29211f'; x.stroke(); } };
    x.strokeStyle = '#29211f'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, -R); x.quadraticCurveTo(2, -R - 14, 13, -R - 15); x.stroke(); wob(R, '#d8c08e', 7); x.save(); x.beginPath(); x.arc(0, 0, R - 3, 0, 7); x.clip(); x.fillStyle = '#b5986a'; x.beginPath(); x.arc(0, 0, R + 4, 0, 7); x.arc(-R * 0.3, -R * 0.26, R * 1.04, 0, 7, true); x.fill(); x.fillStyle = col; x.fillRect(-R, -R * 0.36, R * 2, R * 0.72); x.fillStyle = '#29211f'; x.fillRect(-R, -R * 0.4, R * 2, 4); x.fillRect(-R, R * 0.35, R * 2, 4); x.restore();
    x.fillStyle = k === 3 || k === 0 || k === 1 ? '#29211f' : '#eae3d0'; x.font = `900 ${K[k][0].length > 1 ? R * 0.56 : R * 0.62}px "Shippori Mincho B1","Noto Serif TC",serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(K[k][0], 0, 1);
  }
  const comma = n => n.toLocaleString('en-US');
  function paint() {
    $('gold').lastElementChild.textContent = comma(gems); $('info').textContent = `全服${K[pick][2]}・${[60, 60, 60, 60, 60][pick] && ''}`.replace('・', '');
    [...$('rack').children].forEach((b, i) => { b.className = i === pick ? 'on' : ''; b.setAttribute('aria-pressed', i === pick); }); app.classList.toggle('old', !print); $('vNew').setAttribute('aria-pressed', print); $('vOld').setAttribute('aria-pressed', !print);
  }
  function mount() {
    if (E) E.destroy(); app.classList.remove('show'); $('say').classList.remove('on'); $('stage').replaceChildren(); const A = print ? NEW : OLD; $('rack').replaceChildren();
    K.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', k[0]); b.innerHTML = `<canvas width="180" height="180"></canvas><span>${comma(k[3] * 100)}</span>`; print ? ball(b.firstChild, i) : OLD.ball(b.firstChild, i, k[0]); b.onclick = () => { if (!hold && E.idle) { pick = i; paint(); } }; $('rack').appendChild(b); });
    E = A.create($('stage'), { tip: 50, word: '接住！', still: matchMedia('(prefers-reduced-motion: reduce)').matches, sound: () => ac && { ac, vol: 0.5 } }); paint();
  }
  const speak = () => { const v = $('say').querySelector('canvas'); if (window.drawStoryCut) window.drawStoryCut(v, 'pl01'); $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'), 2800); };
  const drop = () => { clearTimeout(hold); hold = 0; $('fire').classList.remove('hold'); };
  $('fire').addEventListener('pointerdown', e => {
    e.preventDefault(); try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (_) {} if (hold || !E.idle) return;
    const cost = K[pick][3] * 100; if (gems < cost) { gems = 40000; paint(); return; } // 試玩頁：用完自動補
    $('fire').classList.add('hold'); hold = setTimeout(() => { drop(); gems -= cost; paint(); app.classList.add('show'); E.perform(K[pick][1], { open: speak, main: () => true, end: () => { app.classList.remove('show'); $('say').classList.remove('on'); } }); }, 900);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => $('fire').addEventListener(n, drop)); $('fire').addEventListener('contextmenu', e => e.preventDefault());
  $('vNew').onclick = () => { if (!print) { drop(); print = true; mount(); } }; $('vOld').onclick = () => { if (print) { drop(); print = false; mount(); } };
  mount(); window.__hp = { E: () => E, build };
})().catch(e => { console.error(e); document.getElementById('info').textContent = '載不到，請重新整理'; });
