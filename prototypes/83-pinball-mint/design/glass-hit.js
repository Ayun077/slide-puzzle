// 玻璃珠撞起來各有不同（2027-01-01）：西瓜噴籽、唱片每撞一下播一個音、花火迸火花。只有畫面和聲音，不碰數值
(() => {
  'use strict';
  const K = '#29211f', P = '#f3ecdb', TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  // 顏色照珠子本身；歌都是很久以前的老歌，沒有版權
  const A = 69, SONG = {
    record0: [A, A, A + 2, A, A, A + 2, A, A + 2, A + 3, A + 2, A, A + 2, A, A - 4, A - 5, A - 9, A - 5, A - 4, A - 5, A - 5, A - 9, A - 10, A, A + 2, A + 3, A + 2, A, A + 2, A, A - 4, A, A, A + 2, A, A, A + 2, A - 5, A - 4, A + 2, A, A - 4, A - 5], // 櫻花
    record1: [72, 72, 79, 79, 81, 81, 79, 77, 77, 76, 76, 74, 74, 72, 79, 79, 77, 77, 76, 76, 74, 79, 79, 77, 77, 76, 76, 74, 72, 72, 79, 79, 81, 81, 79, 77, 77, 76, 76, 74, 74, 72], // 小星星
    record2: [76, 76, 77, 79, 79, 77, 76, 74, 72, 72, 74, 76, 76, 74, 74, 76, 76, 77, 79, 79, 77, 76, 74, 72, 72, 74, 76, 74, 72, 72] // 快樂頌
  };
  const LOOK = { suika0: ['#e2483a', '#2f7a4c'], suika1: ['#f6c453', '#2f7a4c'], suika2: ['#e2483a', '#29211f'], record0: ['#c8372a'], record1: ['#3d55c2'], record2: ['#f0b32e'], hanabi0: ['#f6c453', '#ff7d6a', '#fff3d6'], hanabi1: ['#ff5a48', '#f6c453', '#fff3d6'], hanabi2: ['#7fb2ff', '#3d55c2', '#fff3d6'] };
  const SND = {
    suika: { modes: [[148, 0.13, 1], [233, 0.085, 0.75], [397, 0.045, 0.4]], hits: [[0, 1]], bend: [0.28, 0.022], soft: 0.5, wood: 0.25, grit: 0.35 },
    suikaLand: { modes: [[126, 0.17, 1], [310, 0.07, 0.6], [860, 0.035, 0.45], [1720, 0.02, 0.3]], hits: [[0, 1], [0.045, 0.7, 1.15], [0.09, 0.45, 0.9]], bend: [0.3, 0.03], soft: 0.16, wood: 0.7, grit: 1 },
    record: { modes: [[440, 0.5, 1], [880, 0.26, 0.34], [1761, 0.12, 0.2], [2990, 0.05, 0.12]], hits: [[0, 1]], soft: 0.16, wood: 0.06, grit: 0.1 },
    hanabi: { modes: [[2210, 0.035, 0.7], [3480, 0.028, 0.6], [5130, 0.02, 0.5]], hits: [[0, 1], [0.028, 0.6, 1.2], [0.061, 0.75, 0.88], [0.1, 0.35, 1.3]], soft: 0.05, wood: 0.5, grit: 1.3 },
    hanabiLand: { modes: [[62, 0.5, 1], [97, 0.34, 0.7], [151, 0.2, 0.4]], hits: [[0, 1], [0.24, 0.16, 7], [0.31, 0.13, 9], [0.4, 0.1, 8]], bend: [0.5, 0.05], soft: 0.45, wood: 0.3, grit: 1.2 }
  };
  let id = '', on = true, fx = [], step = 0, lastNote = 0, lastHit = 0, play = () => {}, last = 0;
  const kind = () => id.slice(0, -1);
  const add = f => { f.t = 0; fx.push(f); if (fx.length > 90) fx.splice(0, fx.length - 90); };
  const note = (gain, when = 0, up = 0) => { const s = SONG[id], n = s[step % s.length]; step += 1; play('gh:record', SND.record, gain, 2 ** ((n + up - 69) / 12), when); return n; };
  const GH = {
    mute: () => on && !!id,
    hit(b, p) {
      if (!on || !id) return;
      const now = performance.now(), d = Math.hypot(b.x - p.x, b.y - p.y) || 1, nx = (b.x - p.x) / d, ny = (b.y - p.y) / d, x = p.x + nx * (p.r || 6), y = p.y + ny * (p.r || 6), k = kind(), C = LOOK[id], big = p.type !== 'pin', quiet = now - lastHit < 45;
      lastHit = now;
      if (k === 'suika') {
        if (!quiet) play('gh:suika', SND.suika, 0.5, rnd(0.94, 1.08));
        for (let i = 0; i < (big ? 4 : 3); i++) add({ k: 'seed', x, y, vx: nx * rnd(60, 190) + rnd(-90, 90), vy: ny * rnd(60, 170) - rnd(60, 150), a: rnd(0, TAU), w: rnd(-9, 9), life: 0.62, g: 620 });
        for (let i = 0; i < 2; i++) add({ k: 'drop', x, y, vx: nx * rnd(40, 130) + rnd(-70, 70), vy: ny * rnd(40, 130) - rnd(30, 110), r: rnd(2.6, 4.6), c: C[0], life: 0.45, g: 620 });
      } else if (k === 'record') {
        if (now - lastNote < 70) return; // 太密就少一個音，才聽得出是歌
        lastNote = now; const n = note(big ? 0.2 : 0.24);
        add({ k: 'note', x: x + rnd(-4, 4), y: y - 6, vx: rnd(-16, 16), vy: -72 - (n - 66) * 1.6, two: n % 2, c: C[0], life: 0.85, g: 0, ph: rnd(0, TAU) });
        add({ k: 'ring', x: p.x, y: p.y, r: (p.r || 6) + 4, c: C[0], life: 0.3, g: 0 });
      } else {
        if (!quiet) play('gh:hanabi', SND.hanabi, 0.2, rnd(0.9, 1.15));
        const m = big ? 9 : 7, a0 = Math.atan2(ny, nx); for (let i = 0; i < m; i++) { const a = a0 + (i - (m - 1) / 2) * 0.42 + rnd(-0.12, 0.12); add({ k: 'spark', x, y, a, l: rnd(20, big ? 42 : 34), c: C[i % 3], life: rnd(0.26, 0.4), g: 0 }); }
      }
    },
    land(b, slot) {
      if (!on || !id) return;
      const k = kind(), C = LOOK[id], x = b.x, mid = slot === 2; GH.landed = (GH.landed || 0) + 1;
      if (k === 'suika') {
        play('gh:suikaLand', SND.suikaLand, 0.55, 1);
        [-1, 0, 1].forEach(i => add({ k: 'slice', x: x + i * 10, y: GH.h - 62, vx: i * 105 + rnd(-15, 15), vy: -rnd(300, 350) - (i ? 0 : 50), a: i * 0.4, w: i * 3.4 + rnd(-1, 1), c: C[0], rind: C[1], s: mid ? 1.35 : 1, life: 0.95, g: 820 }));
        for (let i = 0; i < 7; i++) add({ k: 'seed', x, y: GH.h - 66, vx: rnd(-190, 190), vy: -rnd(160, 380), a: rnd(0, TAU), w: rnd(-9, 9), life: 0.8, g: 820 });
      } else if (k === 'record') {
        [0, 1, 2].forEach(i => note(0.19, i * 0.11)); // 落袋連播三個音
        add({ k: 'disc', x: Math.max(70, Math.min(GH.w - 70, x)), y: GH.h - 112, r: mid ? 54 : 40, c: C[0], life: 1.1, g: 0 });
        for (let i = 0; i < 3; i++) add({ k: 'note', x: x + (i - 1) * 30, y: GH.h - 130 - i * 8, vx: (i - 1) * 22, vy: -95, two: i % 2, c: C[0], life: 1.1, g: 0, ph: i, wait: i * 0.11 });
      } else {
        play('gh:hanabiLand', SND.hanabiLand, 0.6, 1);
        add({ k: 'rise', x, y: GH.h - 62, to: GH.h - 205, life: 0.16, g: 0, c: C[0] });
        add({ k: 'burst', x, y: GH.h - 205, r: mid ? 128 : 92, c: C, life: 1.15, g: 0, wait: 0.15, seed: rnd(0, 1) });
      }
    },
    draw(c) {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!fx.length) return;
      fx = fx.filter(f => { if (f.wait > 0) { f.wait -= dt; return true; } f.t += dt; return f.t < f.life; });
      c.save(); c.lineCap = c.lineJoin = 'round';
      fx.forEach(f => {
        if (f.wait > 0) return;
        const u = f.t / f.life, x = f.x + (f.vx || 0) * f.t, y = f.y + (f.vy || 0) * f.t + (f.g || 0) * f.t * f.t / 2, fade = u > 0.7 ? (1 - u) / 0.3 : 1;
        c.save(); c.globalAlpha = 1;
        if (f.k === 'seed') { c.translate(x, y); c.rotate(f.a + f.w * f.t); c.scale(fade, fade); c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(5.4, 2, 0, 5.4); c.quadraticCurveTo(-5.4, 2, 0, -7); c.fillStyle = K; c.fill(); c.strokeStyle = P; c.lineWidth = 1.3; c.stroke(); }
        else if (f.k === 'drop') { c.beginPath(); c.arc(x, y, f.r * fade, 0, TAU); c.fillStyle = f.c; c.fill(); }
        else if (f.k === 'slice') { c.translate(x, y); c.rotate(f.a + f.w * f.t); c.scale(f.s * fade, f.s * fade); c.beginPath(); c.moveTo(0, -21); c.lineTo(19, 10); c.quadraticCurveTo(0, 21, -19, 10); c.closePath(); c.fillStyle = f.rind; c.fill(); c.strokeStyle = K; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(0, -18); c.lineTo(15, 7); c.quadraticCurveTo(0, 14.5, -15, 7); c.closePath(); c.fillStyle = '#e9efc4'; c.fill(); c.beginPath(); c.moveTo(0, -18); c.lineTo(13, 4); c.quadraticCurveTo(0, 10.5, -13, 4); c.closePath(); c.fillStyle = f.c; c.fill(); c.fillStyle = K; [[0, -6], [-5, 2], [5, 2]].forEach(q => { c.beginPath(); c.ellipse(q[0], q[1], 1.5, 2.6, 0, 0, TAU); c.fill(); }); }
        else if (f.k === 'note') {
          c.translate(x + Math.sin(f.ph + f.t * 7) * 5, y); const s = Math.min(1, f.t / 0.09) * fade * 1.25; c.scale(s, s); c.rotate(Math.sin(f.ph + f.t * 5) * 0.16);
          const go = (w, col) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; const hd = hx => { c.beginPath(); c.ellipse(hx, 7, 4.6, 3.5, -0.4, 0, TAU); c.fill(); if (w > 4) c.stroke(); };
            if (f.two) { hd(-6); hd(7); c.beginPath(); c.moveTo(-2, 6); c.lineTo(-2, -9); c.lineTo(11, -12); c.lineTo(11, 6); c.stroke(); c.beginPath(); c.moveTo(-2, -8); c.lineTo(11, -11); c.lineWidth = w + 2.4; c.stroke(); }
            else { hd(-2); c.beginPath(); c.moveTo(2, 6); c.lineTo(2, -11); c.quadraticCurveTo(4, -5, 9, -2); c.stroke(); } };
          go(6.4, P); go(2.4, f.c === '#f0b32e' ? K : f.c);
        }
        else if (f.k === 'ring') { c.beginPath(); c.arc(f.x, f.y, f.r + u * 13, 0, TAU); c.strokeStyle = f.c; c.lineWidth = 3.4 * (1 - u); c.stroke(); }
        else if (f.k === 'disc') {
          const s = (u < 0.14 ? u / 0.14 : u > 0.82 ? (1 - u) / 0.18 : 1); c.translate(x, y); c.scale(s, s * 0.96); c.rotate(f.t * 5.5);
          c.beginPath(); c.arc(0, 0, f.r, 0, TAU); c.fillStyle = K; c.fill(); c.strokeStyle = P; c.lineWidth = 2.6; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#6c5f58'; [0.84, 0.68, 0.54].forEach(k => { c.beginPath(); c.arc(0, 0, f.r * k, 0.3, TAU - 0.5); c.stroke(); });
          c.beginPath(); c.arc(0, 0, f.r * 0.38, 0, TAU); c.fillStyle = f.c; c.fill(); c.fillStyle = P; c.fillRect(-f.r * 0.24, -f.r * 0.2, f.r * 0.48, 3); c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill();
        }
        else if (f.k === 'spark') { const h = 1 - (1 - u) ** 2, e = f.l * h, s = f.l * Math.max(0, h * 1.25 - 0.45); c.beginPath(); c.moveTo(f.x + Math.cos(f.a) * (5 + s), f.y + Math.sin(f.a) * (5 + s)); c.lineTo(f.x + Math.cos(f.a) * (5 + e), f.y + Math.sin(f.a) * (5 + e) + u * u * 9); c.strokeStyle = K; c.lineWidth = 5.2 * (1 - u * 0.6); c.stroke(); c.strokeStyle = f.c; c.lineWidth = 3 * (1 - u * 0.6); c.stroke(); }
        else if (f.k === 'rise') { const q = f.y + (f.to - f.y) * u; c.beginPath(); c.moveTo(f.x, q + 34 * (1 - u)); c.lineTo(f.x, q); c.strokeStyle = f.c; c.lineWidth = 4; c.stroke(); }
        else if (f.k === 'burst') { // 一朵菊：三圈細線往外開，最後垂下來
          const o = 1 - Math.exp(-5.2 * u), dn = u * u * 46, w = Math.max(0, 1 - Math.max(0, u - 0.45) / 0.55); [[1, 26, 0], [0.7, 20, 1], [0.38, 12, 2]].forEach(([k, n, ci]) => {
            for (let pass = 0; pass < 2; pass++) { c.beginPath(); for (let i = 0; i < n; i++) { const a = (i + f.seed + ci * 0.5) / n * TAU, L = f.r * k * o * (i % 2 ? 1 : 0.88), s = L * Math.min(0.94, 0.25 + u * 0.95); c.moveTo(f.x + Math.cos(a) * s, f.y + Math.sin(a) * s + dn * 0.5); c.lineTo(f.x + Math.cos(a) * L, f.y + Math.sin(a) * L + dn); } c.strokeStyle = pass ? f.c[ci] : K; c.lineWidth = (pass ? 2.5 : 4.6) * w + 0.01; c.stroke(); }
            c.fillStyle = f.c[(ci + 1) % 3]; for (let i = 0; i < n; i += 2) { const a = (i + f.seed + ci * 0.5) / n * TAU, L = f.r * k * o * 0.9; c.beginPath(); c.arc(f.x + Math.cos(a) * L, f.y + Math.sin(a) * L + dn, 3.1 * w, 0, TAU); c.fill(); } });
        }
        c.restore();
      });
      c.restore();
    },
    set(v) { if (v !== id) { id = v; step = 0; fx = []; } }, flip(v) { on = v; fx = []; }, on: () => on, w: 520, h: 760, count: () => fx.length
  };
  const G = (key, name, ...n) => ({ id: key, name, items: n.map((t, i) => ({ id: key + i, name: t, price: 0 })) });
  window.TRY_SHELF({
    key: 'showa_glass_hit_try', none: false, css: '.game-view,.game-view *{visibility:hidden!important}',
    free: { text: v => (v ? '關掉效果比比看' : '打開效果'), flip: v => GH.flip(v) },
    groups: [G('suika', '西瓜', '紅肉', '黃肉', '墨皮'), G('record', '唱片', '櫻花', '小星星', '快樂頌'), G('hanabi', '花火', '金', '紅', '青')],
    patch(swap) {
      swap('function soloPaused() {', 'function soloPaused() { return false;'); // 第二次打開時新手導覽會跳出來：這頁把它藏著，遊戲卻一直暫停，珠子不發射
      swap("const linkLive = () => !!run && !run.vs && playOn('link');", 'const linkLive = () => false;'); swap('function boardEvOn() { return !!(', 'function boardEvOn() { return false && !!(');
      swap('function sfxBrassPin(combo = 0) {', 'function sfxBrassPin(combo = 0) { if (window.__gh && window.__gh.mute()) return;');
      swap('if (!run.vs && isModPeg(p)) hitTrack(p);', 'if (!run.vs && isModPeg(p)) hitTrack(p); if (window.__gh) window.__gh.hit(b, p);');
      swap('spawnLanding(slotIdx, earned, mult, {', 'if (window.__gh) window.__gh.land(b, slotIdx); spawnLanding(slotIdx, earned, mult, {');
      swap('drawLandingFlash(ctx);', 'if (window.__gh) window.__gh.draw(ctx); drawLandingFlash(ctx);');
    },
    icon(c, g, id, w) {
      const L = w && w.SHOWA_GLASS, k = L && L.byId(id || g + 0); if (k) L.draw(c, k, L.pose(k), 50, 50, 42, true, 0.85);
    },
    ready: w => !!w.SHOWA_GLASS,
    apply(w, now, tab) { const v = now[tab] || tab + 0; GH.set(v); w.__g.ev(`save.glass = { own: ['${v}'], on: '${v}' }; if (run) run.balls.forEach(b => glassAt.delete(b)); 1`); try { w.__g.ev('getAudio()'); } catch (_) {} },
    start(w, app) {
      w.__gh = GH; const B = w.__g.ev('({ W, H })'); GH.h = B.H; GH.w = B.W;
      play = (key, spec, vol, rate = 1, when = 0) => { try { w.__ga(key, spec, vol, rate, when); } catch (_) {} };
      w.__g.ev("window.__ga = (key, spec, vol, rate, when) => { if (!save.settings.sfx || sfxScale() <= 0) return; const ac = getAudio(); if (ac.state !== 'running') return; playHit(ac, key, spec, vol * 0.6 * sfxScale(), when ? ac.currentTime + when : 0, rate); }; save.settings.bgm = false; save.settings.sfx = true; glassFetch(); 1");
      const fit = () => { const cv = w.__g.ev('canvas'), fr = app.querySelector('iframe'), top = app.querySelector('#panel').offsetTop, r = cv.getBoundingClientRect(), k0 = r.width / cv.offsetWidth || 1, h = r.height, k = Math.min(1, (top - 12) / h), y = Math.max(6, (top - h * k) / 2); fr.style.transformOrigin = '50% 0'; fr.style.transform = `translateY(${y - r.top * k}px) scale(${k})`; };
      setTimeout(fit, 60); addEventListener('resize', () => setTimeout(fit, 120));
      w.__g.ev("canvas.style.setProperty('visibility', 'visible', 'important');1");
      w.__g.ev("(() => { save.tours = Object.assign([], { includes: () => true }); localStorage.removeItem(RUN_KEY); greetDue = false; startStage(1, 'campaign'); run.coachStep = 0; partIntroTick = () => false; run.pegs.forEach(p => { if (p.hole) { p.hole = false; p.type = 'basic'; } }); 1; })()");
      w.__g.ev("window.__n = 0; setInterval(() => { if (!run || document.hidden) return; run.dropsLeft = 5; run.cash = Math.min(run.cash, 300); if (run.balls.length < 2) launchFromPlunger([0.62, 0.74, 0.68, 0.82, 0.57][window.__n++ % 5]); run.dropsLeft = 5; }, 1300); 1");
      setTimeout(() => { if (w.SHOWA_GLASS) dispatchEvent(new Event('try-paint')); }, 1200);
    }
  });
})();
