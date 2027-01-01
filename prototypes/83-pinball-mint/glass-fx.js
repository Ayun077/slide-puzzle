// 玻璃珠撞到東西、落袋時的畫面和聲音（2027-01-01 使用者留）。每種花色一套；不碰數值、不碰遊戲的亂數
(() => {
  'use strict';
  const K = '#29211f', P = '#f3ecdb', R = '#c8372a', Y = '#f6c453', TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), A = 69;
  // 遊戲裡開放的花色；其他的先在 design/glass-hit.html 給開發者看過才加進來
  const READY = ['suika', 'record', 'hanabi'];
  const SONG = [ // 都是很久以前的老歌，沒有版權
    [A, A, A + 2, A, A, A + 2, A, A + 2, A + 3, A + 2, A, A + 2, A, A - 4, A - 5, A - 9, A - 5, A - 4, A - 5, A - 5, A - 9, A - 10, A, A + 2, A + 3, A + 2, A, A + 2, A, A - 4, A, A, A + 2, A, A, A + 2, A - 5, A - 4, A + 2, A, A - 4, A - 5], // 櫻花
    [72, 72, 79, 79, 81, 81, 79, 77, 77, 76, 76, 74, 74, 72, 79, 79, 77, 77, 76, 76, 74, 79, 79, 77, 77, 76, 76, 74, 72, 72, 79, 79, 81, 81, 79, 77, 77, 76, 76, 74, 74, 72], // 小星星
    [76, 76, 77, 79, 79, 77, 76, 74, 72, 72, 74, 76, 76, 74, 74, 76, 76, 77, 79, 79, 77, 76, 74, 72, 72, 74, 76, 74, 72, 72] // 快樂頌
  ];
  const KOTO = [0, 1, 5, 7, 8, 12, 13, 17]; // 琴的音階（平調子）
  const LOOK = { suika: [['#e2483a', '#2f7a4c'], ['#f6c453', '#2f7a4c'], ['#e2483a', K]], record: [[R], ['#3d55c2'], ['#f0b32e']], hanabi: [[Y, '#ff7d6a', '#fff3d6'], ['#ff5a48', Y, '#fff3d6'], ['#7fb2ff', '#3d55c2', '#fff3d6']] };
  // [撞到的音量, 做法, 落袋的音量, 做法]
  const S = (modes, hits, soft, wood, grit, more) => ({ modes, hits, soft, wood, grit, ...more });
  const SND = {
    suika: [0.5, S([[148, 0.13, 1], [233, 0.085, 0.75], [397, 0.045, 0.4]], [[0, 1]], 0.5, 0.25, 0.35, { bend: [0.28, 0.022] }), 0.55, S([[126, 0.17, 1], [310, 0.07, 0.6], [860, 0.035, 0.45], [1720, 0.02, 0.3]], [[0, 1], [0.045, 0.7, 1.15], [0.09, 0.45, 0.9]], 0.16, 0.7, 1, { bend: [0.3, 0.03] })],
    record: [0.24, S([[440, 0.5, 1], [880, 0.26, 0.34], [1761, 0.12, 0.2], [2990, 0.05, 0.12]], [[0, 1]], 0.16, 0.06, 0.1)],
    hanabi: [0.2, S([[2210, 0.035, 0.7], [3480, 0.028, 0.6], [5130, 0.02, 0.5]], [[0, 1], [0.028, 0.6, 1.2], [0.061, 0.75, 0.88], [0.1, 0.35, 1.3]], 0.05, 0.5, 1.3), 0.6, S([[62, 0.5, 1], [97, 0.34, 0.7], [151, 0.2, 0.4]], [[0, 1], [0.24, 0.16, 7], [0.31, 0.13, 9], [0.4, 0.1, 8]], 0.45, 0.3, 1.2, { bend: [0.5, 0.05] })],
    daruma: [0.4, S([[410, 0.06, 1], [905, 0.035, 0.6], [1480, 0.02, 0.35]], [[0, 1]], 0.24, 0.5, 0.45), 0.45, S([[196, 0.1, 1], [430, 0.06, 0.7], [910, 0.03, 0.4]], [[0, 1], [0.16, 0.6, 1.08], [0.29, 0.38, 1.13], [0.38, 0.22, 1.18]], 0.3, 0.7, 0.4)], // 紙糊的空殼，落袋晃幾下
    temari: [0.46, S([[232, 0.07, 1], [388, 0.045, 0.5]], [[0, 1]], 0.62, 0.15, 0.9), 0.4, S([[232, 0.08, 1], [2900, 0.3, 0.12], [4350, 0.2, 0.08]], [[0, 1], [0.13, 0.7, 1.12], [0.23, 0.5, 1.26]], 0.1, 0.2, 0.5)], // 布球裡有鈴
    ball: [0.34, S([[760, 0.045, 1], [1530, 0.03, 0.8], [2710, 0.018, 0.5]], [[0, 1]], 0.1, 1.2, 0.5), 0.42, S([[1020, 0.1, 1], [1985, 0.07, 0.8], [3120, 0.04, 0.6], [480, 0.05, 0.5]], [[0, 1]], 0.06, 1.5, 0.6)], // 木棒打中
    kasa: [0.34, S([[620, 0.04, 1], [1120, 0.025, 0.6]], [[0, 1], [0.05, 0.5, 1.15], [0.085, 0.35, 0.92]], 0.2, 0.25, 1.1), 0.42, S([[240, 0.09, 1], [520, 0.05, 0.6], [1300, 0.025, 0.4]], [[0, 0.5, 1.5], [0.05, 0.7, 1.2], [0.1, 1]], 0.2, 0.5, 1.4)], // 雨點打在油紙上，啪地張開
    neko: [0.36, S([[300, 0.05, 1], [520, 0.03, 0.4]], [[0, 1]], 0.8, 0.1, 0.5), 0.17, S([[2640, 0.26, 1], [3970, 0.2, 0.6], [5600, 0.1, 0.35]], [[0, 0.8], [0.09, 1, 1.03], [0.2, 0.5, 0.99]], 0.08, 0.05, 0.1)], // 肉球很輕，項圈的鈴
    fuji: [0.42, S([[330, 0.09, 1], [705, 0.06, 0.6], [1210, 0.03, 0.35]], [[0, 1]], 0.2, 0.25, 0.9), 0.4, S([[130, 0.9, 1], [261, 0.7, 0.7], [392, 0.55, 0.45], [655, 0.3, 0.25]], [[0, 1]], 0.4, 0.1, 0.3)], // 石頭；山頂的梵鐘
    nami: [0.19, S([[300, 0.03, 0.12]], [[0, 1]], 0.5, 0, 0, { wash: [0.17, 0.02, 2.2, 0.3, 0.12] }), 0.28, S([[90, 0.1, 0.1]], [[0, 1]], 0.6, 0, 0, { wash: [1.05, 0.2, 2.4, 0.16, 0.06] })], // 浪：沒有音高，湧上來再退掉
    nekome: [0.22, S([[2480, 0.12, 1], [4110, 0.09, 0.7], [6300, 0.05, 0.4]], [[0, 1]], 0.05, 0.1, 0.2), 0.22, S([[1245, 0.45, 1], [1867, 0.35, 0.6], [3120, 0.18, 0.3]], [[0, 0.7], [0.14, 1, 1.5]], 0.07, 0.08, 0.1)],
    tsubaki: [0.3, S([[590, 0.05, 1], [1390, 0.03, 0.4]], [[0, 1]], 0.34, 0.4, 0.2), 0.46, S([[455, 0.13, 1], [1180, 0.07, 0.5], [2240, 0.035, 0.3]], [[0, 1]], 0.14, 0.9, 0.2)], // 花整朵掉下來，像庭院的竹筒敲石頭
    chochin: [0.36, S([[1130, 0.045, 1], [1960, 0.03, 0.8], [3310, 0.02, 0.4]], [[0, 1]], 0.1, 0.8, 0.25), 0.4, S([[1130, 0.07, 1], [1960, 0.05, 0.8], [3310, 0.03, 0.4]], [[0, 0.9], [0.17, 0.9], [0.28, 1, 1.02]], 0.08, 0.9, 0.3)], // 夜巡的拍子木
    kinu: [0.26, S([[440, 0.55, 1], [881, 0.38, 0.6], [1325, 0.24, 0.42], [1772, 0.16, 0.3], [2665, 0.08, 0.18]], [[0, 1]], 0.07, 0.12, 0.18, { bend: [0.03, 0.03] })], // 琴弦
    kingyo: [0.36, S([[760, 0.09, 1], [1520, 0.04, 0.2]], [[0, 1]], 0.14, 0.02, 0.2, { bend: [-0.42, 0.028] }), 0.42, S([[540, 0.11, 1], [980, 0.06, 0.4]], [[0, 1], [0.1, 0.7, 1.4], [0.17, 0.5, 1.8]], 0.16, 0.05, 1, { bend: [-0.42, 0.03] })], // 水滴
    yuki: [0.44, S([[210, 0.035, 1], [350, 0.02, 0.5]], [[0, 1], [0.03, 0.7, 1.2], [0.055, 0.5, 0.9]], 0.5, 0.1, 2.2), 0.15, S([[3140, 0.3, 1], [4710, 0.22, 0.6], [6290, 0.12, 0.3]], [[0, 1], [0.11, 0.7, 1.06], [0.22, 0.9, 0.95], [0.33, 0.5, 1.02]], 0.07, 0.03, 0.1)], // 踩雪；雪橇鈴
    usagi: [0.46, S([[260, 0.055, 1], [475, 0.03, 0.4]], [[0, 1], [0.022, 0.4, 1.9]], 0.5, 0.15, 1.1, { bend: [-0.3, 0.02] }), 0.5, S([[168, 0.1, 1], [355, 0.06, 0.6], [820, 0.03, 0.5]], [[0, 1], [0.19, 0.8, 1.25], [0.33, 1, 1]], 0.24, 0.9, 0.7)], // 黏；杵臼搗三下
    tsuru: [0.32, S([[1850, 0.018, 1], [3050, 0.012, 0.8]], [[0, 1], [0.02, 0.6, 1.2], [0.05, 0.4, 0.85]], 0.08, 0.05, 1.7), 0.34, S([[900, 0.03, 1], [1700, 0.02, 0.7]], [[0, 0.9], [0.13, 0.8, 1.05], [0.26, 0.7, 1.1], [0.39, 0.5, 1.15]], 0.14, 0.08, 1.8)], // 紙；拍翅膀
    soda: [0.24, S([[3350, 0.09, 1], [5120, 0.06, 0.6]], [[0, 1], [0.05, 0.3, 1.01]], 0.05, 0.12, 0.3), 0.4, S([[680, 0.05, 1], [2900, 0.12, 0.3]], [[0, 1], [0.1, 0.5, 1.5]], 0.07, 0.2, 1.2, { roll: 0.7 })] // 瓶口的珠子；噗咻
  };
  let g = null, k = '', C = [], pal = [], fx = [], step = 0, lastNote = 0, lastHit = 0, last = 0, W = 600, H = 760, play = () => {}, on = true;
  const add = f => { f.t = 0; fx.push(f); if (fx.length > 90) fx.splice(0, fx.length - 90); };
  const note = (vol, when = 0) => {
    const s = SND[k][1]; let n;
    if (k === 'record') { const q = SONG[g.v]; n = q[step % q.length]; step += 1; } else { step = Math.max(0, Math.min(7, step % 8 + (Math.random() < 0.55 ? 1 : -1) * (Math.random() < 0.3 ? 2 : 1))); n = 62 + g.v * 2 + KOTO[step]; }
    play('gh:' + k, s, vol, 2 ** ((n - 69) / 12), when); return n;
  };
  const fan = (n, nx, ny, x, y, o) => { for (let i = 0; i < n; i++) add({ x, y, vx: nx * rnd(50, 150) + rnd(-80, 80), vy: ny * rnd(50, 140) - rnd(40, 130), a: rnd(0, TAU), w: rnd(-7, 7), life: 0.6, g: 560, ...o(i) }); };
  // 撞到：x、y＝碰到的那一點，nx、ny＝往外的方向
  const HIT = {
    suika(x, y, nx, ny, big) { fan(big ? 4 : 3, nx, ny, x, y, () => ({ k: 'seed', life: 0.62, g: 620 })); fan(2, nx, ny, x, y, () => ({ k: 'drop', r: rnd(2.6, 4.6), c: C[0], life: 0.45 })); },
    record(x, y, nx, ny, big, p, n) { add({ k: 'note', x: x + rnd(-4, 4), y: y - 6, vx: rnd(-16, 16), vy: -72 - (n - 66) * 1.6, two: n % 2, c: C[0], life: 0.85, ph: rnd(0, TAU) }); add({ k: 'ring', x: p.x, y: p.y, r: (p.r || 6) + 4, c: C[0], life: 0.3 }); },
    hanabi(x, y, nx, ny, big) { const m = big ? 9 : 7, a0 = Math.atan2(ny, nx); for (let i = 0; i < m; i++) add({ k: 'spark', x, y, a: a0 + (i - (m - 1) / 2) * 0.42 + rnd(-0.12, 0.12), l: rnd(20, big ? 42 : 34), c: C[i % 3], life: rnd(0.26, 0.4) }); },
    daruma(x, y, nx, ny) { [-1, 0, 1].forEach(i => add({ k: 'puff', x: x + i * 7, y: y + 2, vx: i * 34 + nx * 30, vy: ny * 30 - 12, r: i ? 5 : 7, c: P, life: 0.42 })); fan(2, nx, ny, x, y, () => ({ k: 'chip', c: pal[0] })); },
    temari(x, y, nx, ny) { for (let i = 0; i < 3; i++) add({ k: 'yarn', x, y, vx: nx * 70 + (i - 1) * 55, vy: ny * 60 - 55, a: rnd(-0.8, 0.8), w: rnd(-2, 2), c: pal[1 + i], life: 0.62, g: 190 }); },
    ball(x, y, nx, ny) { add({ k: 'bang', x, y, a: Math.atan2(ny, nx), life: 0.24, c: Y }); fan(3, nx, ny, x, y, () => ({ k: 'drop', r: rnd(2, 3.6), c: '#b98a55', life: 0.42 })); },
    kasa(x, y, nx, ny) { fan(4, nx, ny, x, y, () => ({ k: 'rain', c: '#7fb0d0', life: 0.5 })); add({ k: 'ring', x, y, r: 5, c: pal[0], life: 0.32 }); },
    neko(x, y, nx, ny) { add({ k: 'paw', x: x + nx * 7, y: y + ny * 7, a: Math.atan2(ny, nx) + Math.PI / 2, life: 0.8, c: pal[1] === pal[0] ? K : pal[1] }); },
    fuji(x, y, nx) { [-1, 1].forEach(i => add({ k: 'cloud', x: x + i * 7, y: y - 3, vx: i * 42 + nx * 20, vy: -14, life: 0.75, s: i > 0 ? 1 : 0.75 })); },
    nami(x, y, nx, ny) { fan(4, nx, ny, x, y, i => ({ k: 'tear', c: i % 2 ? pal[1] : '#8fc4e0', life: 0.55, s: rnd(0.8, 1.2) })); add({ k: 'curl', x: x + nx * 8, y: y + ny * 8, life: 0.4, c: pal[1], s: nx < 0 ? -1 : 1 }); },
    nekome(x, y) { add({ k: 'slit', x, y: y - 12, life: 0.5, c: pal[0], r: 11 }); },
    tsubaki(x, y, nx, ny) { fan(2, nx, ny, x, y, () => ({ k: 'petal', c: pal[1], life: 0.95, g: 130, w: rnd(-3, 3), sway: 1, ph: rnd(0, 6) })); },
    chochin(x, y) { for (let i = 0; i < 3; i++) add({ k: 'flame', x: x + (i - 1) * 9, y: y - 3, vx: (i - 1) * 9, vy: -rnd(40, 70), c: i === 1 ? Y : '#f0893a', life: rnd(0.4, 0.6), s: i === 1 ? 1.2 : 0.85 }); },
    kinu(x, y, nx, ny, big, p, n) { add({ k: 'string', x, y, a: Math.atan2(ny, nx) + Math.PI / 2, life: 0.55, c: pal[1 + n % 3], l: 34 }); },
    kingyo(x, y, nx, ny) { add({ k: 'rip', x, y, life: 0.55, c: pal[3] }); fan(2, nx, ny, x, y, () => ({ k: 'tear', c: pal[0], life: 0.5, s: 0.9 })); },
    yuki(x, y, nx, ny) { fan(4, nx, ny, x, y, i => ({ k: 'flake', life: 0.95, g: 90, w: rnd(-2, 2), s: rnd(0.7, 1.15), sway: 1, ph: i })); },
    usagi(x, y, nx, ny, big, p) { add({ k: 'mochi', x: p.x + nx * (p.r || 6) * 0.6, y: p.y + ny * (p.r || 6) * 0.6, a: Math.atan2(ny, nx), life: 0.36, l: 30 }); fan(2, nx, ny, x, y, () => ({ k: 'drop', r: rnd(2.4, 4), c: pal[2], ink: 1, life: 0.42 })); },
    tsuru(x, y, nx, ny) { fan(4, nx, ny, x, y, i => ({ k: 'paper', c: i % 2 ? P : pal[0], life: 0.85, g: 170, sway: 1, ph: i })); },
    soda(x, y) { for (let i = 0; i < 4; i++) add({ k: 'bub', x: x + rnd(-9, 9), y, vx: rnd(-14, 14), vy: -rnd(50, 105), r: rnd(3, 6.5), c: pal[0], life: rnd(0.45, 0.75), sway: 1, ph: i }); }
  };
  // 落袋：x＝袋子的位置，m＝進中央比較大
  const LAND = {
    suika(x, m) { [-1, 0, 1].forEach(i => add({ k: 'slice', x: x + i * 10, y: H - 62, vx: i * 105 + rnd(-15, 15), vy: -rnd(300, 350) - (i ? 0 : 50), a: i * 0.4, w: i * 3.4 + rnd(-1, 1), c: C[0], rind: C[1], s: m ? 1.35 : 1, life: 0.95, g: 820 })); for (let i = 0; i < 7; i++) add({ k: 'seed', x, y: H - 66, vx: rnd(-190, 190), vy: -rnd(160, 380), a: rnd(0, TAU), w: rnd(-9, 9), life: 0.8, g: 820 }); },
    record(x, m) { add({ k: 'disc', x, y: H - 112, r: m ? 54 : 40, c: C[0], life: 1.1 }); for (let i = 0; i < 3; i++) add({ k: 'note', x: x + (i - 1) * 30, y: H - 130 - i * 8, vx: (i - 1) * 22, vy: -95, two: i % 2, c: C[0], life: 1.1, ph: i, wait: i * 0.11 }); },
    hanabi(x, m) { add({ k: 'rise', x, y: H - 62, to: H - 205, life: 0.16, c: C[0] }); add({ k: 'burst', x, y: H - 205, r: m ? 128 : 92, c: C, life: 1.15, wait: 0.15, seed: rnd(0, 1) }); },
    daruma: 'daruma', temari: 'spool', ball: 'homer', kasa: 'umbrella', neko: 'cat', fuji: 'mount', nami: 'surge', nekome: 'eye', tsubaki: 'flower', chochin: 'lantern', kinu: 'silks', kingyo: 'fish', yuki: 'hut', usagi: 'rabbit', tsuru: 'crane', soda: 'bottle'
  };
  const EXTRA = { kingyo: ['tear', 6, () => pal[0]], nami: ['tear', 8, i => (i % 2 ? pal[1] : '#8fc4e0')], yuki: ['flake', 8, () => P], soda: ['bub', 9, () => pal[0]], tsubaki: ['petal', 5, () => pal[1]], tsuru: ['paper', 5, i => (i % 2 ? P : pal[0])] };
  // ---- 畫：都先把原點移到 (x,y) ----
  const ink = (c, d, col, w = 2.6, e = K) => { c.beginPath(); d(c); if (col) { c.fillStyle = col; c.fill(); } if (w) { c.strokeStyle = e; c.lineWidth = w; c.stroke(); } };
  const ln = (c, col, w, ...q) => { c.beginPath(); q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const el = (x, y, a, b, t = 0) => c => c.ellipse(x, y, a, b == null ? a : b, t, 0, TAU);
  const poly = (...q) => c => { q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); };
  const two = (c, col, w, d) => { c.beginPath(); d(c); c.strokeStyle = K; c.lineWidth = w + 2.4; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }; // 有墨邊的線
  const pop = (u, a = 0.16, b = 0.82) => (u < a ? 1 - (1 - u / a) ** 3 + Math.sin(u / a * Math.PI) * 0.16 : u > b ? Math.max(0, (1 - u) / (1 - b)) : 1);
  const ART = {
    seed(c) { ink(c, () => { c.moveTo(0, -7); c.quadraticCurveTo(5.4, 2, 0, 5.4); c.quadraticCurveTo(-5.4, 2, 0, -7); }, K, 1.3, P); },
    drop(c, f) { ink(c, el(0, 0, f.r), f.c, f.ink ? 1.5 : 0); },
    slice(c, f) { c.scale(f.s, f.s); ink(c, () => { c.moveTo(0, -21); c.lineTo(19, 10); c.quadraticCurveTo(0, 21, -19, 10); c.closePath(); }, f.rind, 3); ink(c, () => { c.moveTo(0, -18); c.lineTo(15, 7); c.quadraticCurveTo(0, 14.5, -15, 7); c.closePath(); }, '#e9efc4', 0); ink(c, () => { c.moveTo(0, -18); c.lineTo(13, 4); c.quadraticCurveTo(0, 10.5, -13, 4); c.closePath(); }, f.c, 0); [[0, -6], [-5, 2], [5, 2]].forEach(q => ink(c, el(q[0], q[1], 1.5, 2.6), K, 0)); },
    note(c, f) {
      const s = Math.min(1, f.t / 0.09) * 1.25; c.translate(Math.sin(f.ph + f.t * 7) * 5, 0); c.scale(s, s); c.rotate(Math.sin(f.ph + f.t * 5) * 0.16);
      const go = (w, col) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; const hd = hx => { c.beginPath(); c.ellipse(hx, 7, 4.6, 3.5, -0.4, 0, TAU); c.fill(); if (w > 4) c.stroke(); };
        if (f.two) { hd(-6); hd(7); c.beginPath(); c.moveTo(-2, 6); c.lineTo(-2, -9); c.lineTo(11, -12); c.lineTo(11, 6); c.stroke(); c.beginPath(); c.moveTo(-2, -8); c.lineTo(11, -11); c.lineWidth = w + 2.4; c.stroke(); }
        else { hd(-2); c.beginPath(); c.moveTo(2, 6); c.lineTo(2, -11); c.quadraticCurveTo(4, -5, 9, -2); c.stroke(); } };
      go(6.4, P); go(2.4, f.c === '#f0b32e' ? K : f.c);
    },
    ring(c, f, u) { ink(c, el(0, 0, f.r + u * 13), null, 3.4 * (1 - u), f.c); },
    disc(c, f, u) {
      const s = pop(u, 0.14); c.scale(s, s * 0.96); c.rotate(f.t * 5.5); ink(c, el(0, 0, f.r), K, 2.6, P); c.lineWidth = 1.5; c.strokeStyle = '#6c5f58'; [0.84, 0.68, 0.54].forEach(q => { c.beginPath(); c.arc(0, 0, f.r * q, 0.3, TAU - 0.5); c.stroke(); });
      ink(c, el(0, 0, f.r * 0.38), f.c, 0); c.fillStyle = P; c.fillRect(-f.r * 0.24, -f.r * 0.2, f.r * 0.48, 3); ink(c, el(0, 0, 3.4), P, 0);
    },
    spark(c, f, u) { const h = 1 - (1 - u) ** 2, e = 5 + f.l * h, s = 5 + f.l * Math.max(0, h * 1.25 - 0.45), q = 1 - u * 0.6, x = Math.cos(f.a), y = Math.sin(f.a); c.rotate(-f.a); [[K, 5.2], [f.c, 3]].forEach(([o, w]) => ln(c, o, w * q, [x * s, y * s], [x * e, y * e + u * u * 9])); },
    rise(c, f, u) { const q = (f.to - f.y) * u; ln(c, f.c, 4, [0, q + 34 * (1 - u)], [0, q]); },
    burst(c, f, u) { // 一朵菊：三圈細線往外開，最後垂下來
      const o = 1 - Math.exp(-5.2 * u), dn = u * u * 46, w = Math.max(0, 1 - Math.max(0, u - 0.45) / 0.55);
      [[1, 26, 0], [0.7, 20, 1], [0.38, 12, 2]].forEach(([q, n, ci]) => {
        for (let pass = 0; pass < 2; pass++) { c.beginPath(); for (let i = 0; i < n; i++) { const a = (i + f.seed + ci * 0.5) / n * TAU, L = f.r * q * o * (i % 2 ? 1 : 0.88), s = L * Math.min(0.94, 0.25 + u * 0.95); c.moveTo(Math.cos(a) * s, Math.sin(a) * s + dn * 0.5); c.lineTo(Math.cos(a) * L, Math.sin(a) * L + dn); } c.strokeStyle = pass ? f.c[ci] : K; c.lineWidth = (pass ? 2.5 : 4.6) * w + 0.01; c.stroke(); }
        c.fillStyle = f.c[(ci + 1) % 3]; for (let i = 0; i < n; i += 2) { const a = (i + f.seed + ci * 0.5) / n * TAU, L = f.r * q * o * 0.9; c.beginPath(); c.arc(Math.cos(a) * L, Math.sin(a) * L + dn, 3.1 * w, 0, TAU); c.fill(); }
      });
    },
    // 撞到時的小東西
    puff(c, f, u) { ink(c, el(0, 0, f.r * (0.6 + u)), f.c, 1.8); },
    chip(c, f) { ink(c, poly([-4, -2], [3, -4], [4, 3], [-2, 4]), f.c, 1.4); },
    yarn(c, f, u) { two(c, f.c, 2.6, () => { for (let i = 0; i <= 14; i++) c[i ? 'lineTo' : 'moveTo'](i * 2 - 14, Math.sin(i * 0.9 + u * 9) * 4.5); }); },
    bang(c, f, u) { const q = Math.sin(Math.min(1, u * 1.6) * Math.PI / 2); c.scale(q, q); ink(c, c2 => { for (let i = 0; i < 16; i++) { const r = i % 2 ? 7 : 17, a = i / 16 * TAU; c2[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c2.closePath(); }, f.c, 2.2); },
    rain(c, f) { c.rotate(-f.a - f.w * f.t); ln(c, K, 4.4, [0, -6], [0, 5]); ln(c, f.c, 2.4, [0, -6], [0, 5]); },
    paw(c, f, u) { const s = Math.min(1, u * 7) * 1.15; c.scale(s, s); [[0, 3, 5.6, 4.8], [-6.4, -3, 2.4, 3], [-2.3, -6.6, 2.5, 3.1], [2.3, -6.6, 2.5, 3.1], [6.4, -3, 2.4, 3]].forEach(q => ink(c, el(...q), f.c, 1.3, P)); },
    cloud(c, f) { c.scale(f.s, f.s); ink(c, () => { c.moveTo(-15, 4); c.quadraticCurveTo(-18, -4, -8, -4); c.quadraticCurveTo(-4, -12, 4, -7); c.quadraticCurveTo(14, -9, 15, -1); c.quadraticCurveTo(18, 4, 12, 4); c.closePath(); }, P, 2); },
    tear(c, f) { c.rotate(-f.a - f.w * f.t + Math.atan2(f.vy + f.g * f.t, f.vx) - Math.PI / 2); c.scale(f.s, f.s); ink(c, () => { c.moveTo(0, -7); c.quadraticCurveTo(5.6, 1, 3.6, 4); c.quadraticCurveTo(0, 7, -3.6, 4); c.quadraticCurveTo(-5.6, 1, 0, -7); }, f.c, 1.5); },
    curl(c, f, u) { c.scale(f.s * (0.6 + u * 0.6), 0.6 + u * 0.6); two(c, f.c, 3.4, () => c.arc(0, 0, 9, Math.PI * 0.9, Math.PI * 2.1)); },
    slit(c, f, u) { const o = Math.sin(Math.min(1, u * 1.25) * Math.PI); if (o < 0.06) return; ink(c, () => { c.moveTo(-f.r, 0); c.quadraticCurveTo(0, -f.r * 1.3 * o, f.r, 0); c.quadraticCurveTo(0, f.r * 1.3 * o, -f.r, 0); }, f.c, 2); ink(c, el(0, 0, 1.9, f.r * 0.58 * o), K, 0); },
    petal(c, f) { c.scale(f.s || 1, f.s || 1); ink(c, () => { c.moveTo(0, 8); c.bezierCurveTo(-9, 2, -7, -8, 0, -6); c.bezierCurveTo(7, -8, 9, 2, 0, 8); }, f.c, 1.7); },
    flame(c, f) { c.scale(f.s, f.s); ink(c, () => { c.moveTo(0, -10); c.quadraticCurveTo(7, 0, 0, 6); c.quadraticCurveTo(-7, 0, 0, -10); }, f.c, 1.7); },
    string(c, f, u) { const a = Math.sin(f.t * 75) * 9 * (1 - u); two(c, f.c, 2.4 * (1 - u * 0.5), () => { c.moveTo(-f.l, 0); c.quadraticCurveTo(0, a * 2, f.l, 0); }); },
    rip(c, f, u) { [0, 0.3].forEach(d => { const q = u - d; if (q > 0) ink(c, el(0, 0, 8 + q * 30, 4 + q * 14), null, 3 * (1 - u), f.c); }); },
    flake(c, f) { c.scale(f.s, f.s); [[K, 4.4], [P, 2.2]].forEach(([o, w]) => { for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI, x = Math.cos(a) * 7, y = Math.sin(a) * 7; ln(c, o, w, [-x, -y], [x, y]); } }); },
    mochi(c, f, u) { const q = Math.sin(Math.min(1, u * 1.15) * Math.PI), L = f.l * q; ink(c, () => { c.moveTo(0, -7); c.quadraticCurveTo(L * 0.5, -2.5, L, -5 * q); c.quadraticCurveTo(L + 6, 0, L, 5 * q); c.quadraticCurveTo(L * 0.5, 2.5, 0, 7); c.quadraticCurveTo(-4, 0, 0, -7); }, '#fbf3e2', 1.9); },
    paper(c, f) { c.scale(1, Math.cos(f.t * 9 + f.ph)); ink(c, poly([-7, 5], [7, 5], [0, -7]), f.c, 1.6); },
    bub(c, f, u) { ink(c, el(0, 0, f.r), u > 0.9 ? null : f.c, 1.7); if (u < 0.9) ink(c, el(-f.r * 0.3, -f.r * 0.35, f.r * 0.25), '#fff', 0); },
    // 落袋時跳出來的：腳底在 (0,0)，大約 90 高
    daruma(c, f, u) { c.rotate(Math.sin(f.t * 11) * 0.55 * Math.exp(-f.t * 2.4)); c.translate(0, -36); ink(c, el(0, 0, 36, 38), pal[0], 3.4); ink(c, () => { c.moveTo(-23, -6); c.bezierCurveTo(-22, -24, -7, -25, 0, -17); c.bezierCurveTo(7, -25, 22, -24, 23, -6); c.bezierCurveTo(23, 12, 12, 19, 0, 19); c.bezierCurveTo(-12, 19, -23, 12, -23, -6); }, '#f5dcbc', 2); [-10, 10].forEach(x => { ink(c, el(x, -4, 7), '#fff', 1.8); ink(c, el(x, -4, 3), K, 0); ln(c, K, 4.4, [x - 8, -14 - (x < 0 ? -2 : 2) * 0], [x + 8, -16]); }); two(c, pal[0] === '#c4352b' ? Y : R, 2.2, () => { c.moveTo(-6, 9); c.lineTo(6, 9); }); ink(c, () => { c.moveTo(-15, 27); c.quadraticCurveTo(0, 34, 15, 27); }, null, 3, Y); },
    spool(c, f, u) { c.translate(0, -48); c.rotate(f.t * 2.6); const n = 9, e = Math.min(1, u * 2.2); ink(c, el(0, 0, 32), pal[0], 3.2); for (let j = 0; j < 3; j++) { c.save(); c.rotate(j * TAU / 6); two(c, pal[1 + j], 2.6, () => { c.ellipse(0, 0, 30, 11, 0, 0, TAU * e); }); c.restore(); } ink(c, el(0, 0, 6), pal[1], 2); two(c, pal[1], 2.8, () => { for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU * 1.2 * e, r = 34 + i * 1.5 * e; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }); },
    homer(c, f, u) { const x = f.dir * u * 150, y = -40 - 300 * u + 70 * u * u, s = 1.15 - u * 0.75; [0.1, 0.2, 0.3].forEach(d => { const q = Math.max(0, u - d); ink(c, el(f.dir * q * 150, -40 - 300 * q + 70 * q * q, 4 - d * 8), P, 1.4); }); c.translate(x, y); c.scale(s, s); c.rotate(f.t * 9); ink(c, el(0, 0, 21), pal[0], 3); [-1, 1].forEach(i => { c.beginPath(); c.arc(i * 25, 0, 17, i > 0 ? Math.PI * 0.72 : -Math.PI * 0.28, i > 0 ? Math.PI * 1.28 : Math.PI * 0.28); c.strokeStyle = pal[1]; c.lineWidth = 2.8; c.stroke(); for (let j = -2; j <= 2; j++) ln(c, pal[1], 2, [i * 11 - 1 + Math.abs(j) * i, j * 6], [i * 5 + Math.abs(j) * i, j * 6 - 2]); }); },
    umbrella(c, f, u) { const o = Math.min(1, u * 4.2); c.translate(0, -58); c.rotate(f.t * 2.2); const r = 46 * (0.3 + 0.7 * (1 - (1 - o) ** 3)), N = 12, rim = q => c2 => { for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, m = (a + b) / 2; if (!i) c2.moveTo(Math.cos(a) * q, Math.sin(a) * q); c2.quadraticCurveTo(Math.cos(m) * q * 0.9, Math.sin(m) * q * 0.9, Math.cos(b) * q, Math.sin(b) * q); } c2.closePath(); }; ink(c, rim(r), pal[0], 3.2); ink(c, rim(r * 0.74), P, 0); ink(c, rim(r * 0.47), pal[0], 0); for (let i = 0; i < N; i++) { const a = i / N * TAU; ln(c, K, 1.5, [0, 0], [Math.cos(a) * r, Math.sin(a) * r]); } ink(c, el(0, 0, 5), pal[3], 2); },
    cat(c, f, u) { const col = pal[0], dark = col === '#302a30', e = dark ? P : K; c.translate(0, -30 + Math.sin(f.t * 9) * 1.5); [-1, 1].forEach(i => { ink(c, poly([i * 31, -2], [i * 29, -42], [i * 7, -25]), i > 0 && g.v === 0 ? pal[1] : col, 3.2); ink(c, poly([i * 25, -16], [i * 25, -33], [i * 14, -24]), pal[3], 0); }); ink(c, el(0, 0, 36, 29), col, 3.2); if (g.v === 0) { ink(c, () => { c.moveTo(-7, -27); c.quadraticCurveTo(-34, -24, -33, -2); c.quadraticCurveTo(-14, 0, -7, -27); }, pal[1], 0); } const bl = u > 0.45 && u < 0.55; [-13, 13].forEach(x => { if (bl) ln(c, e, 3, [x - 7, -3], [x + 7, -3]); else { ink(c, el(x, -4, 8), dark ? Y : '#fff', 1.6, e); ink(c, el(x, -4, dark ? 2.6 : 4.6, 6.4), K, 0); } }); ink(c, poly([-4, 7], [4, 7], [0, 11]), pal[3], 0); ln(c, e, 2, [-7, 15], [0, 12], [7, 15]); [-1, 1].forEach(i => { ln(c, e, 1.7, [i * 21, 8], [i * 41, 4]); ln(c, e, 1.7, [i * 21, 12], [i * 40, 14]); }); [-1, 1].forEach(i => ink(c, el(i * 21, 29, 9, 7), col, 2.6)); },
    mount(c, f, u) { const o = 1 - (1 - Math.min(1, u * 3)) ** 3; ink(c, el(26, -74 * o - 6, 17), g.v === 2 ? '#f6d77a' : '#e8694a', 2.8); c.save(); c.beginPath(); c.rect(-90, -110, 180, 112); c.clip(); c.translate(0, 78 * (1 - o)); const m = g.v === 1 ? '#2f55a8' : g.v === 2 ? '#46508c' : '#b8412e'; ink(c, () => { c.moveTo(-66, 2); c.quadraticCurveTo(-26, -24, -13, -74); c.lineTo(13, -74); c.quadraticCurveTo(26, -24, 66, 2); c.closePath(); }, m, 3.2); ink(c, () => { c.moveTo(-13, -74); c.lineTo(13, -74); c.lineTo(21, -48); c.lineTo(11, -55); c.lineTo(4, -44); c.lineTo(-5, -55); c.lineTo(-12, -45); c.lineTo(-21, -49); c.closePath(); }, P, 2.2); c.restore(); [[-46, -26], [44, -16]].forEach(([x, y], i) => { c.save(); c.translate(x + (i ? -1 : 1) * u * 16, y); ART.cloud(c, { s: 1.15 }); c.restore(); }); },
    surge(c, f, u) { const o = Math.sin(Math.min(1, u * 1.15) * Math.PI); [1, -1].forEach(i => { c.save(); c.scale(i * (0.55 + o * 0.6), 0.25 + o * 0.95); ink(c, () => { c.moveTo(0, 4); c.bezierCurveTo(6, -40, 20, -66, 50, -66); c.bezierCurveTo(74, -64, 76, -40, 62, -36); c.bezierCurveTo(64, -50, 50, -54, 42, -44); c.bezierCurveTo(32, -28, 48, -8, 70, 4); c.closePath(); }, pal[1], 3.2); [[52, -66], [66, -60], [72, -48], [62, -37]].forEach(([x, y], j) => ink(c, el(x, y, 7 - j * 0.6), P, 2)); ln(c, P, 2.6, [12, -14], [22, -38], [34, -52]); c.restore(); }); },
    eye(c, f, u) { const o = Math.max(0.02, pop(u, 0.2, 0.78)), x = Math.sin(Math.max(0, u - 0.2) * 9) * 13; c.translate(0, -48); ink(c, () => { c.moveTo(-54, 0); c.quadraticCurveTo(0, -56 * o, 54, 0); c.quadraticCurveTo(0, 56 * o, -54, 0); }, pal[0], 3.6); c.save(); c.beginPath(); c.moveTo(-54, 0); c.quadraticCurveTo(0, -56 * o, 54, 0); c.quadraticCurveTo(0, 56 * o, -54, 0); c.clip(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; ln(c, pal[1], 1.8, [x + Math.cos(a) * 13, Math.sin(a) * 16], [x + Math.cos(a) * 24, Math.sin(a) * 27]); } ink(c, el(x, 0, 7, 25), K, 0); ink(c, el(x - 11, -11, 5), '#fff', 0); c.restore(); },
    flower(c, f, u) { const o = Math.min(1, u * 3.4), dy = u > 0.62 ? ((u - 0.62) / 0.38) ** 2 * 58 : 0; c.translate(0, -62 + dy); c.rotate(u > 0.62 ? (u - 0.62) * 1.5 : 0); const r = 40 * (0.3 + 0.7 * (1 - (1 - o) ** 3)); [0.5, 2.4].forEach(a => { c.save(); c.rotate(a); ink(c, () => { c.moveTo(18, 0); c.quadraticCurveTo(r, -15, r * 1.32, 0); c.quadraticCurveTo(r, 15, 18, 0); }, '#3f7a52', 2.4); c.restore(); }); const n = g.v === 2 ? 14 : 6; for (let L = 0; L < (g.v === 2 ? 2 : 1); L++) for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU + L * 0.2); const q = r * (1 - L * 0.32), w = g.v === 2 ? 7 : 21; ink(c, () => { c.moveTo(4, 0); c.bezierCurveTo(q * 0.4, -w, q, -w, q, 0); c.bezierCurveTo(q, w, q * 0.4, w, 4, 0); }, L ? '#ffd968' : pal[1], 2.3); c.restore(); } ink(c, el(0, 0, 11), pal[3], 2.4); for (let i = 0; i < 6; i++) ink(c, el(Math.cos(i * 1.047) * 6, Math.sin(i * 1.047) * 6, 1.7), K, 0); },
    lantern(c, f) { c.translate(0, -104); c.rotate(Math.sin(f.t * 7) * 0.34 * Math.exp(-f.t * 1.2)); ln(c, K, 3, [0, -14], [0, 4]); ink(c, el(0, 46, 33, 38), pal[0], 3.4); c.strokeStyle = pal[2]; c.lineWidth = 2; [-22, -11, 0, 11, 22].forEach(y => { const x = 33 * Math.sqrt(1 - (y / 38) ** 2) - 2; c.beginPath(); c.moveTo(-x, 46 + y); c.quadraticCurveTo(0, 51 + y, x, 46 + y); c.stroke(); }); [[4, 9], [80, 9]].forEach(([y, h]) => { c.fillStyle = K; c.fillRect(-18, y, 36, h); }); c.fillStyle = pal[3]; c.font = '900 30px "Shippori Mincho B1", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('祭', 0, 47); },
    silks(c, f, u) { const e = 1 - (1 - Math.min(1, u * 1.9)) ** 2, s = Math.max(0, (u - 0.5) * 2); for (let j = 0; j < 5; j++) two(c, pal[1 + j % 3], 3.2, () => { for (let i = 0; i <= 24; i++) { const q = s + (1 - s) * (i / 24), h = q * e * (112 + (j % 2) * 24), x = (j - 2) * 15 * (0.3 + q) + Math.sin(q * 7 + f.t * 6 + j) * 11 * q; c[i ? 'lineTo' : 'moveTo'](x, -h); } }); },
    fish(c, f, u) { const x = f.dir * (u * 128 - 64), y = -128 * Math.sin(u * Math.PI), a = Math.atan2(-128 * Math.PI * Math.cos(u * Math.PI), 128); c.translate(x, y); c.scale(f.dir, 1); c.rotate(a); const w = Math.sin(f.t * 24) * 6; ink(c, () => { c.moveTo(-16, 0); c.bezierCurveTo(-32, -10, -42, -23 + w, -50, -17 + w); c.quadraticCurveTo(-42, -4, -43, w); c.quadraticCurveTo(-42, 8, -50, 19 + w); c.bezierCurveTo(-36, 18, -28, 9, -16, 0); }, pal[2], 2.6); ink(c, () => { c.moveTo(-7, -14); c.quadraticCurveTo(0, -30, 13, -15); }, pal[2], 2.4); ink(c, el(4, 0, 25, 17), pal[1], 3); ink(c, () => { c.moveTo(2, 9); c.quadraticCurveTo(-8, 24, -14, 17); c.quadraticCurveTo(-9, 10, 2, 9); }, pal[2], 2.2); ink(c, el(17, -5, 5), '#fff', 1.7); ink(c, el(18, -5, 2.3), K, 0); },
    hut(c, f, u) { c.scale(1, 0.25 + 0.75 * pop(Math.min(1, u * 2), 0.5, 2)); const wl = g.v === 0 ? '#8a5a3c' : pal[1]; c.fillStyle = wl; ink(c, poly([-34, 0], [-34, -34], [34, -34], [34, 0]), wl, 3); ink(c, poly([-9, 0], [-9, -23], [9, -23], [9, 0]), Y, 2.4); ln(c, K, 2, [0, 0], [0, -23]); ink(c, poly([17, -12], [17, -24], [28, -24], [28, -12]), Y, 2); ink(c, () => { c.moveTo(-50, -28); c.quadraticCurveTo(-20, -48, -6, -84); c.quadraticCurveTo(0, -91, 6, -84); c.quadraticCurveTo(20, -48, 50, -28); c.quadraticCurveTo(40, -20, 30, -28); c.quadraticCurveTo(18, -20, 6, -28); c.quadraticCurveTo(-6, -20, -18, -28); c.quadraticCurveTo(-34, -20, -50, -28); }, '#f7f3ea', 3.2); ink(c, el(0, 2, 58, 8), '#f7f3ea', 2.6); },
    rabbit(c, f, u) { ink(c, el(0, -60, 47), pal[1], 3); const h = Math.abs(Math.sin(f.t * 8.5)), b = h * 22; c.translate(0, -18 - b); const sq = 1 - (h < 0.25 ? 0.16 : 0); c.scale(1 / sq, sq); [-1, 1].forEach(i => { c.save(); c.translate(i * 7, -42); c.rotate(i * 0.16 - 0.1 * h * i); ink(c, el(0, -15, 6, 19), '#fbf5e8', 2.6); ink(c, el(0, -14, 2.4, 11), '#f0a9a0', 0); c.restore(); }); ink(c, el(0, -4, 21, 20), '#fbf5e8', 3); ink(c, el(0, -32, 17, 15), '#fbf5e8', 3); [-6, 6].forEach(x => ink(c, el(x, -33, 2.5, 3.2), R, 0)); ln(c, K, 1.8, [-3, -26], [0, -28], [3, -26]); [-9, 9].forEach(x => ink(c, el(x, 15, 9, 5), '#fbf5e8', 2.4)); },
    crane(c, f, u) { const w = Math.sin(f.t * 15), s = 1.05 - u * 0.2; c.translate(f.dir * u * 74, -34 - u * 150); c.scale(f.dir * s, s); const bk = pal[1] === K || pal[1] === pal[0] ? P : pal[1]; ink(c, poly([-4, 2], [-20, -38 * w - 6], [14, -2]), bk, 2.4); ink(c, poly([-18, 4], [-50, -20], [-4, -6]), pal[0], 2.6); ink(c, poly([10, 4], [38, -32], [22, -4]), pal[0], 2.6); ink(c, poly([38, -32], [50, -24], [33, -25]), R === pal[0] ? P : pal[0], 2.4); ink(c, poly([-20, 2], [0, -11], [24, 0], [2, 15]), pal[0], 2.8); ink(c, poly([-8, 2], [2, -46 * w - 8], [18, 0]), P, 2.6); },
    bottle(c, f, u) { c.rotate(Math.sin(f.t * 26) * 0.09 * Math.max(0, 1 - u * 2.6)); ink(c, () => { c.moveTo(-17, 0); c.lineTo(-17, -42); c.quadraticCurveTo(-17, -50, -9, -54); c.quadraticCurveTo(-15, -62, -9, -70); c.lineTo(-8, -84); c.lineTo(8, -84); c.lineTo(9, -70); c.quadraticCurveTo(15, -62, 9, -54); c.quadraticCurveTo(17, -50, 17, -42); c.lineTo(17, 0); c.closePath(); }, '#a9dcd8', 3.2); ink(c, poly([-14, -3], [-14, -37 + u * 12], [14, -37 + u * 12], [14, -3]), pal[0], 0); ink(c, el(0, -61, 6.6), '#eaf7f5', 2.2); ln(c, '#fff', 3, [-10, -10], [-10, -36]); c.fillStyle = K; c.fillRect(-10, -89, 20, 7); const q = Math.min(1, u * 2.4); if (q < 1) [-1, 0, 1].forEach(i => two(c, '#eaf7f5', 3.4 * (1 - q * 0.5), () => { c.moveTo(i * 5, -92); c.quadraticCurveTo(i * 14, -92 - 44 * q, i * 34 * q + i * 6, -92 - 34 * q + 30 * q * q * Math.abs(i)); })); }
  };
  const STILL = { ring: 1, paw: 0, rise: 1, burst: 1, spark: 1, disc: 1, string: 1, mochi: 1, rip: 1, slit: 1, bang: 1, fish: 1, homer: 1, crane: 1, surge: 1, eye: 1, silks: 1, spool: 0 }; // 自己收尾的，不用再縮小
  const API = {
    READY, SND, KINDS: Object.keys(SND), setup(o) { W = o.W; H = o.H; play = o.play; },
    // 這顆有沒有自己的效果；有就把顏色換好
    use(m) { if (!on || !m || !READY.includes(m.key)) return false; if (g !== m) { if (k !== m.key) fx = []; g = m; k = m.key; pal = m.pal; C = (LOOK[k] || [])[m.v] || pal; step = 0; } return true; },
    hit(b, p) {
      const now = performance.now(), d = Math.hypot(b.x - p.x, b.y - p.y) || 1, nx = (b.x - p.x) / d, ny = (b.y - p.y) / d, r = p.r || 6, big = !!p.type && p.type !== 'pin', tune = k === 'record' || k === 'kinu'; let n = 0;
      if (tune) { if (now - lastNote < 70) return; lastNote = now; n = note(SND[k][0] * (big ? 0.85 : 1)); } // 太密就少一個音，才聽得出是歌
      else if (now - lastHit >= 45) play('gh:' + (SND[k][4] || k), SND[k][1], SND[k][0], rnd(0.94, 1.08));
      lastHit = now; HIT[k](p.x + nx * r, p.y + ny * r, nx, ny, big, p, n);
    },
    land(x, mid) {
      const s = SND[k], L = LAND[k]; x = Math.max(70, Math.min(W - 110, x));
      if (s[3]) play('gh:' + (s[4] || k) + 'L', s[3], s[2], 1); else for (let i = 0; i < 3; i++) note(s[0] * 0.8, i * 0.11); // 唱片、琴：連三個音
      if (typeof L === 'function') L(x, mid); else add({ k: L, x, y: H - 62, vx: 0, vy: 0, big: 1, dir: x > W * 0.45 ? -1 : 1, s0: mid ? 1.3 : 1, life: L === 'homer' ? 0.9 : 1.15 });
      const e = EXTRA[k]; if (e) for (let i = 0; i < e[1]; i++) { const up = e[0] === 'bub'; add({ k: e[0], x: x + rnd(-16, 16), y: H - 68, vx: rnd(-130, 130) * (up ? 0.35 : 1), vy: -rnd(150, 330) * (up ? 0.6 : 1), g: up ? 0 : e[0] === 'tear' ? 760 : 320, a: rnd(0, TAU), w: rnd(-5, 5), r: rnd(3, 7), s: rnd(0.8, 1.25), c: e[2](i), life: rnd(0.6, 0.95), ph: i }); }
    },
    demo(m, x, y) { fx = []; if (!API.use(m)) return false; lastNote = lastHit = 0; API.hit({ x: x - 40, y: y - 60 }, { x, y, r: 72, type: 'basic' }); return true; },
    draw(c) {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; if (!fx.length) return;
      fx = fx.filter(f => { if (f.wait > 0) { f.wait -= dt; return true; } f.t += dt; return f.t < f.life; });
      c.save(); c.lineCap = c.lineJoin = 'round';
      fx.forEach(f => {
        if (f.wait > 0) return; const u = f.t / f.life; f.g = f.g || 0;
        c.save(); c.translate(f.x + (f.vx || 0) * f.t + (f.sway ? Math.sin(f.ph + f.t * 6) * 5 : 0), f.y + (f.vy || 0) * f.t + f.g * f.t * f.t / 2);
        if (f.big) { const s = f.s0 * (STILL[f.k] ? 1 : pop(u, 0.14, 0.86)); c.scale(s, s); } else { c.rotate((f.a || 0) + (f.w || 0) * f.t); if (!STILL[f.k] && u > 0.7) { const q = (1 - u) / 0.3; c.scale(q, q); } }
        ART[f.k](c, f, u); c.restore();
      });
      c.restore();
    },
    flip(v) { on = v; fx = []; }, count: () => fx.length
  };
  window.SHOWA_HIT = API;
})();
