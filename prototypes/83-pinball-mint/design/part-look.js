// 零件換造型（2027-01-01）：只換樣子。大小、撞到的範圍、能力、星數標記、銅鑼和達摩的計數點都照舊
(() => {
  'use strict';
  const K = '#29211f', P = '#f3e6cb', R = '#c8372a', Y = '#f6c453', TAU = Math.PI * 2;
  const pen = (c, r) => {
    const f = (col, d, w = 2.2) => { c.beginPath(); d(); c.fillStyle = col; c.fill(); if (w) { c.strokeStyle = K; c.lineWidth = w * r / 15; c.lineJoin = 'round'; c.stroke(); } };
    const line = (col, w, ...p) => { c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] * r, q[1] * r)); c.strokeStyle = col; c.lineWidth = w * r / 15; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
    return { f, line, dot: (col, x, y, q, w) => f(col, () => c.arc(x * r, y * r, q * r, 0, TAU), w), ell: (col, x, y, a, b, w, t = 0) => f(col, () => c.ellipse(x * r, y * r, a * r, b * r, t, 0, TAU), w), poly: (col, p, w) => f(col, () => { p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] * r, q[1] * r)); c.closePath(); }, w), rect: (col, x, y, w, h, q, l) => f(col, () => c.roundRect(x * r, y * r, w * r, h * r, q * r), l) };
  };
  const ART = {
    himawari(c, r, h, spin, q) { // 向日葵：花瓣跟著轉
      c.rotate(spin); for (let i = 0; i < 10; i++) { c.save(); c.rotate(i / 10 * TAU); q.ell(i % 2 ? Y : '#f09a2c', 0, -0.82, 0.3, 0.42, 1.8); c.restore(); }
      q.dot('#6b3d1e', 0, 0, 0.55); for (let i = 0; i < 6; i++) q.dot(Y, Math.cos(i / 6 * TAU) * 0.3, Math.sin(i / 6 * TAU) * 0.3, 0.08, 0); q.dot(Y, 0, 0, 0.08, 0);
    },
    senpu(c, r, h, spin, q) { // 電風扇：藍葉片、鐵網
      q.dot('#eaf1ec', 0, 0, 1.16, 2.6); c.save(); c.rotate(spin); for (let i = 0; i < 3; i++) { c.save(); c.rotate(i / 3 * TAU); q.ell('#3f8fb0', 0.12, -0.55, 0.4, 0.5, 2, 0.35); c.restore(); } c.restore();
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; q.line('rgba(41,33,31,.45)', 1, [Math.cos(a) * 0.3, Math.sin(a) * 0.3], [Math.cos(a) * 1.05, Math.sin(a) * 1.05]); } q.dot(R, 0, 0, 0.27, 2);
    },
    okan(c, r, h, spin, q) { // 汽水瓶蓋：鋸齒邊
      q.f('#3f9c86', () => { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, k = (i % 2 ? 0.98 : 1.17) * r; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); }, 2.4);
      q.dot(P, 0, 0, 0.72, 1.8); q.poly(R, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i / 10 * TAU, k = i % 2 ? 0.24 : 0.56; return [Math.cos(a) * k, Math.sin(a) * k]; }), 1.4);
    },
    taiyaki(c, r, h, spin, q) { // 鯛魚燒
      q.f('#d9913c', () => { c.moveTo(-1.15 * r, 0.06 * r); c.bezierCurveTo(-0.9 * r, -0.95 * r, 0.25 * r, -1.0 * r, 0.62 * r, -0.2 * r); c.lineTo(1.2 * r, -0.74 * r); c.lineTo(1.04 * r, 0.05 * r); c.lineTo(1.2 * r, 0.78 * r); c.lineTo(0.6 * r, 0.36 * r); c.bezierCurveTo(0.2 * r, 1.0 * r, -0.9 * r, 0.98 * r, -1.15 * r, 0.06 * r); c.closePath(); }, 2.6);
      q.dot(P, -0.68, -0.16, 0.19, 1.6); q.dot(K, -0.68, -0.16, 0.08, 0); q.line('#7a4319', 2, [-0.34, -0.62], [-0.2, 0], [-0.36, 0.62]); [[0.02, -0.3], [0.02, 0.24], [0.34, -0.04]].forEach(([x, y]) => q.line('#7a4319', 1.8, [x - 0.07, y - 0.15], [x + 0.1, y], [x - 0.07, y + 0.15])); q.line('#f4c77d', 2.2, [-0.5, -0.68], [-0.1, -0.76]);
    },
    suika(c, r, h, spin, q) { // 西瓜切面：綠皮紅肉，中間一圈籽
      q.dot('#2f7a4c', 0, 0, 1.16, 2.6); q.dot('#dcecb4', 0, 0, 0.94, 0); q.dot('#e2483a', 0, 0, 0.83, 1.4); for (let i = 0; i < 7; i++) { c.save(); c.rotate(i / 7 * TAU); q.ell(K, 0, -0.52, 0.085, 0.15, 0); c.restore(); } q.ell('#f58a72', -0.3, -0.2, 0.16, 0.08, 0, -0.6);
    },
    denwa(c, r, h, spin, q) { // 撥盤電話：一圈數字孔
      q.dot('#29211f', 0, 0, 1.18, 2); q.dot('#4a3d3a', 0, 0, 1.0, 0); q.dot(P, 0, 0, 0.42, 1.6); q.dot(R, 0, 0, 0.18, 0);
      for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.62 - i / 11 * TAU; q.dot(P, Math.cos(a) * 0.73, Math.sin(a) * 0.73, 0.175, 0); } q.line(Y, 3.2, [0.66, 0.5], [0.98, 0.74]);
    },
    buta(c, r, h, spin, q) { // 撲滿豬
      [[-0.52, 0.66], [0.42, 0.66]].forEach(([x, y]) => q.rect('#e88f8a', x - 0.02, y, 0.28, 0.4, 0.08, 2)); q.poly('#e88f8a', [[-0.8, -0.5], [-0.72, -1.08], [-0.3, -0.72]], 2); q.ell('#f4a9a2', 0, 0.02, 1.14, 0.84, 2.4);
      q.ell('#e88f8a', -0.72, 0.12, 0.3, 0.25, 1.7); [-0.81, -0.63].forEach(x => q.dot(K, x, 0.12, 0.055, 0)); q.dot(K, -0.42, -0.24, 0.1, 0); q.rect(K, -0.12, -0.72, 0.62, 0.14, 0.05, 0); q.dot(Y, 0.2, -0.98, 0.3, 1.8); q.ell('#f4a9a2', 0.2, -0.52, 0.5, 0.16, 0);
    },
    post(c, r, h, spin, q) { // 紅郵筒
      q.rect('#8f2319', -0.78, 0.82, 1.56, 0.32, 0.06, 2); q.rect(R, -0.64, -0.62, 1.28, 1.5, 0.06, 2.4); q.f('#d9503f', () => { c.ellipse(0, -0.6 * r, 0.86 * r, 0.5 * r, 0, Math.PI, 0); c.closePath(); }, 2.4); q.rect(K, -0.44, -0.4, 0.88, 0.2, 0.06, 0); q.rect(P, -0.36, 0.02, 0.72, 0.56, 0.04, 1.6); q.line(R, 2.4, [-0.2, 0.18], [0.2, 0.18]); q.line(R, 2.4, [-0.2, 0.32], [0.2, 0.32]); q.line(R, 2.4, [0, 0.34], [0, 0.48]);
    },
    denkyu(c, r, h, spin, q) { // 電燈泡
      q.rect('#8c8272', -0.34, 0.58, 0.68, 0.5, 0.08, 2); q.line(K, 1.3, [-0.3, 0.8], [0.3, 0.74]); q.f('#ffdf6b', () => { c.arc(0, -0.2 * r, 0.92 * r, Math.PI * 0.72, Math.PI * 0.28); c.lineTo(0.36 * r, 0.64 * r); c.lineTo(-0.36 * r, 0.64 * r); c.closePath(); }, 2.4);
      q.line('#c8571e', 2.4, [-0.2, 0.56], [-0.3, -0.1], [-0.12, -0.36], [0, -0.06], [0.12, -0.36], [0.3, -0.1], [0.2, 0.56]); q.ell('#fff8dc', -0.44, -0.58, 0.2, 0.11, 0, -0.7);
    },
    fugu(c, r, h, spin, q) { // 河豚提燈：圓滾滾帶刺
      q.line(K, 2.2, [0, -1.25], [0, -0.9]); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; q.poly('#d89a3a', [[Math.cos(a - 0.14) * 0.9, Math.sin(a - 0.14) * 0.9], [Math.cos(a) * 1.2, Math.sin(a) * 1.2], [Math.cos(a + 0.14) * 0.9, Math.sin(a + 0.14) * 0.9]], 1.4); } q.dot('#eab04e', 0, 0, 0.98, 2.2);
      q.f('#fff3cf', () => { c.arc(0, 0, 0.9 * r, 0.12, Math.PI - 0.12); c.closePath(); }, 0); [-0.44, 0.44].forEach(x => { q.dot(P, x, -0.26, 0.25, 1.8); q.dot(K, x * 0.9, -0.24, 0.11, 0); }); q.ell(R, 0, 0.24, 0.22, 0.13, 1.6); [-0.66, 0.66].forEach(x => q.dot('#f08f6a', x, 0.14, 0.14, 0));
    },
    dorayaki(c, r, h, spin, q) { // 銅鑼燒：兩片餅夾紅豆，咬一口；計數點照舊
      const bite = () => { c.arc(0, 0, 1.12 * r, -0.28, TAU - 1.02); c.arc(0.94 * r, -0.72 * r, 0.42 * r, Math.PI * 1.12, Math.PI * 0.42, true); c.closePath(); };
      c.save(); c.translate(0.05 * r, 0.1 * r); q.f('#5a2c20', bite, 2.4); c.restore(); q.f('#c67a35', bite, 2.4); q.dot('#e3a558', -0.08, 0.08, 0.6, 0); q.line('#f4cf92', 2.4, [-0.62, -0.5], [-0.28, -0.74]);
      for (let d = 0; d < 4; d++) { const a = d / 4 * TAU + Math.PI * 0.25; q.dot(d < h ? '#a82b24' : '#fff3d6', Math.cos(a) * 0.52, Math.sin(a) * 0.52 + 0.06, 0.16, 1.4); }
    },
    record(c, r, h, spin, q) { // 黑膠唱片；計數點照舊
      q.dot('#29211f', 0, 0, 1.16, 2); [0.98, 0.64].forEach(k => { c.beginPath(); c.arc(0, 0, k * r, 0, TAU); c.strokeStyle = '#7b6c66'; c.lineWidth = r / 15 * 1.2; c.stroke(); }); q.dot('#e2574a', 0, 0, 0.46, 0); q.dot(P, 0, 0, 0.13, 0);
      for (let d = 0; d < 4; d++) { const a = d / 4 * TAU - Math.PI / 4; q.dot(d < h ? Y : '#c9bfae', Math.cos(a) * 0.81, Math.sin(a) * 0.81, 0.15, 1); }
    }
  };
  const draw = (c, id, r, hits, spin) => ART[id](c, r, hits || 0, spin || 0, pen(c, r));
  const G = (id, name, ...items) => ({ id, name, items: items.map(([i, n, price]) => ({ id: i, name: n, price })) });
  window.TRY_SHELF({
    key: 'showa_part_look_try', css: '.game-view,.game-view *{visibility:hidden!important}',
    groups: [G('split', '風車', ['himawari', '向日葵', 1000], ['senpu', '電風扇', 1500]), G('gold', '小判砧', ['okan', '汽水蓋', 1000], ['taiyaki', '鯛魚燒', 1500]), G('mult', '太鼓', ['suika', '西瓜', 1000], ['denwa', '撥盤電話', 1500]), G('saisen', '賽錢箱', ['buta', '撲滿豬', 1000], ['post', '紅郵筒', 1500]), G('lantern', '提燈', ['denkyu', '電燈泡', 1000], ['fugu', '河豚燈', 1500]), G('gong', '銅鑼', ['dorayaki', '銅鑼燒', 1000], ['record', '唱片', 1500])],
    patch(swap) {
      swap("const linkLive = () => !!run && !run.vs && playOn('link');", 'const linkLive = () => false;'); swap('function boardEvOn() { return !!(', 'function boardEvOn() { return false && !!(');
      swap("    c.fillStyle = 'rgba(22, 14, 10, 0.35)';\n    c.beginPath(); c.arc(2.5, 4.5, r * 0.95, 0, Math.PI * 2); c.fill();\n", "    c.fillStyle = 'rgba(22, 14, 10, 0.35)';\n    c.beginPath(); c.arc(2.5, 4.5, r * 0.95, 0, Math.PI * 2); c.fill();\n    if (window.__look && window.__look[type] && !window.__plain) { c.save(); window.__lookDraw(c, window.__look[type], r, hits, spin); c.restore(); } else { c.save();\n");
      swap("    if (giftType) {\n      c.strokeStyle = '#fde047'; c.lineWidth = 2;\n", "    c.restore(); }\n    if (giftType) {\n      c.strokeStyle = '#fde047'; c.lineWidth = 2;\n");
    },
    icon(c, g, id, w) {
      if (id) { c.translate(50, 52); draw(c, id, 36, 2, 0.2); return; }
      if (!w) return;
      w.__plain = true; w.__ic = c; try { w.__g.ev(`drawShowaPeg(window.__ic, '${g}', 50, 52, 36, THEMES[0], 2, 0.2, false, 1)`); } finally { w.__plain = false; }
    },
    apply(w, on) { w.__look = on; w.__g.ev('inkArt.clear();1'); },
    start(w, app) {
      // 盤面往上推，底下的袋口不被架子蓋住；螢幕矮就整個縮小
      const fit = () => { const cv = w.__g.ev('canvas'), fr = app.querySelector('iframe'), top = app.querySelector('#panel').offsetTop, r = cv.getBoundingClientRect(), k = Math.min(1, (top - 54) / r.height), y = Math.min(50 + (top - 50 - r.height * k) / 2, top - r.height * k); fr.style.transformOrigin = '50% 0'; fr.style.transform = `translateY(${y - r.top * k}px) scale(${k})`; };
      setTimeout(fit, 60); addEventListener('resize', () => setTimeout(fit, 120));
      w.__lookDraw = draw; w.__g.ev("canvas.style.setProperty('visibility', 'visible', 'important');1");
      w.__g.ev(`(() => { save.tours = Object.assign([], { includes: () => true }); localStorage.removeItem(RUN_KEY); greetDue = false; startStage(1, 'campaign'); run.coachStep = 0; partIntroTick = () => false; 1; })()`);
      w.__g.ev(`window.__fill = () => { const ks = ['split', 'gold', 'mult', 'saisen', 'lantern', 'gong'], h = run.pegs.filter(p => p.type !== 'pin').sort((a, b) => a.y - b.y || a.x - b.x); h.forEach((p, i) => { p.type = ks[i] || 'basic'; p.hole = false; p.level = 1; p.r = Math.max(p.r, ks[i] ? 14 : 0) || 12; p.hits = 0; p.charge = 0; }); [[0, 297, 130], [1, 150, 250], [2, 297, 262], [3, 444, 250], [4, 205, 385], [5, 389, 385]].forEach(([i, x, y]) => { if (h[i]) { h[i].x = x; h[i].y = y; } }); run.pegs = run.pegs.filter(p => ks.includes(p.type) || !h.some((q, i) => i < 6 && Math.hypot(q.x - p.x, q.y - p.y) < 62)); run.boardEv = null; }; __fill(); 1`);
      // 珠子自己一直打，不會過波、不會結束
      w.__g.ev(`window.__n = 0; setInterval(() => { if (!run || document.hidden) return; run.dropsLeft = 5; run.cash = Math.min(run.cash, 390); if (run.balls.length < 3) launchFromPlunger([0.62, 0.74, 0.68, 0.82, 0.57][window.__n++ % 5]); run.dropsLeft = 5; }, 1500); 1`);
    }
  });
})();
