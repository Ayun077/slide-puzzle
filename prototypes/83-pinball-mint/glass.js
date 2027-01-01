// 玻璃珠（商店「彈珠收藏」裡的「玻璃珠」）：19 個主題各三色。要用到才下載；名字的三國語言在 game.js 的 GLASS_NAMES
// k：face＝正反兩面各一張圓圖；wrap＝繞一圈的長圖；in＝玻璃裡的立體剪影；burst／silk 直接算
(() => {
const ART = (() => {
  'use strict';
  const INK = '#29211f', PP = '#f3ecdb', TAU = Math.PI * 2;
  const kit = c => ({
    c, fill(col) { c.fillStyle = col; c.fillRect(-9, -9, 18, 18); },
    e(x, y, rx, ry, col, rot = 0, line = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); if (col) { c.fillStyle = col; c.fill(); } if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } },
    p(col, pts, line = 0) { c.beginPath(); pts.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } if (line) { c.lineWidth = line; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); } },
    s(col, w, d) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); }, f(col, d) { c.fillStyle = col; c.fill(new Path2D(d)); },
    t(txt, x, y, size, col) { c.save(); c.translate(x, y); c.scale(0.01, 0.01); c.font = `900 ${size * 100}px "Shippori Mincho B1","Noto Serif TC",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); }
  });
  const ring = (n, f) => { for (let i = 0; i < n; i++) f(i / n * TAU, i); }, pol = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const petal = (k, a, r0, r1, w, col, line) => { k.c.save(); k.c.rotate(a); k.c.beginPath(); k.c.moveTo(r0, 0); k.c.bezierCurveTo(r0 + (r1 - r0) * 0.3, -w, r1, -w, r1, 0); k.c.bezierCurveTo(r1, w, r0 + (r1 - r0) * 0.3, w, r0, 0); k.c.fillStyle = col; k.c.fill(); if (line) { k.c.lineWidth = line; k.c.strokeStyle = INK; k.c.stroke(); } k.c.restore(); };

  // [三種名字, 三組顏色(底,一,二,三), 畫法, 畫圖(正面), 畫圖(背面)]
  const EASY = [
    { id: 'suika', n: ['紅肉西瓜', '黃肉西瓜', '墨皮西瓜'], pal: [['#3f8a44', '#d8403a', '#1d4a2a', '#f3ecdb'], ['#6fa843', '#f3bf3f', '#2f6a30', '#f7f3d8'], ['#2b3d33', '#f7ecc8', '#141f1a', '#a9c48a']], k: 'face', yaw: 0.95,
      a(k, p) { k.fill(p[0]); k.e(0, 0, 0.94, 0.94, p[3]); k.e(0, 0, 0.8, 0.8, p[1]); [[0.34, 9], [0.6, 14]].forEach(([r, n]) => ring(n, (a, i) => { const [x, y] = pol(a + r * 5, r + (i % 2) * 0.05); k.e(x, y, 0.062, 0.034, INK, a + r * 5); })); },
      b(k, p) { k.fill(p[0]); ring(9, a => { let d = ''; for (let i = 0; i <= 9; i++) { const [x, y] = pol(a + (i % 2 ? 0.1 : -0.08), i / 9 * 1.45); d += `${i ? 'L' : 'M'}${x},${y}`; } k.s(p[2], 0.13, d); }); k.e(0, 0, 0.09, 0.09, '#a98a4a'); } },
    { id: 'daruma', n: ['紅達摩', '白達摩', '墨達摩'], pal: [['#c4352b', '#f6c453', PP, INK], ['#f0e8d6', '#c4352b', '#fbe3c4', INK], ['#322a2c', '#f6c453', '#f3d9b8', INK]], k: 'face',
      a(k, p) { k.fill(p[0]); k.c.save(); k.c.translate(0, -0.06); k.c.scale(0.86, 0.86); const F = new Path2D('M-.52,.04C-.52,-.3 -.18,-.34 0,-.18C.18,-.34 .52,-.3 .52,.04C.53,.4 .28,.56 0,.56C-.28,.56 -.53,.4 -.52,.04Z'); k.c.fillStyle = '#f5dcbc'; k.c.fill(F); k.c.lineWidth = 0.05; k.c.strokeStyle = INK; k.c.stroke(F); // 臉只占中間偏下，額頭和兩側留給身體的顏色，縮到盤面大小才分得出三色
        [-1, 1].forEach(s => { k.e(s * 0.23, 0.08, 0.175, 0.175, '#fff', 0, 0.045); k.e(s * 0.19, 0.09, 0.085, 0.085, INK); k.s(INK, 0.09, `M${s * 0.43},-.14Q${s * 0.26},-.24 ${s * 0.09},-.1`); }); k.s('#a5332a', 0.08, 'M-.14,.4Q0,.34 .14,.4'); k.c.restore(); [-1, 1].forEach(s => k.s(p[1], 0.08, `M${s * 0.12},-.66Q${s * 0.18},-.44 ${s * 0.46},-.46M${s * 0.6},.2Q${s * 0.48},.62 ${s * 0.12},.66`)); },
      b(k, p) { k.fill(p[0]); k.t('福', 0, 0.03, 1.05, p[1]); } },
    { id: 'temari', n: ['紅線手鞠', '藍線手鞠', '紫線手鞠'], pal: [['#f0e4cc', '#c4352b', '#e8a13a', '#2f6a5c'], ['#eee6d4', '#2f55b8', '#6cc4d8', '#c4352b'], ['#efe2ee', '#6b4097', '#d78fc0', '#e8a13a']], k: 'face',
      a(k, p) { k.fill(p[0]); for (let j = 6; j > 0; j--) ring(8, a => petal(k, a, 0, 0.28 + j * 0.11, 0.05 + j * 0.036, [p[1], p[0], p[2]][j % 3])); ring(8, a => petal(k, a + TAU / 16, 0, 0.42, 0.07, p[3])); k.e(0, 0, 0.09, 0.09, p[2]); k.c.lineWidth = 0.1; k.c.strokeStyle = p[3]; k.c.beginPath(); k.c.arc(0, 0, 1.02, 0, TAU); k.c.stroke(); } },
    { id: 'ball', n: ['紅線野球', '藍線野球', '泥土野球'], pal: [['#f3ecdb', '#c4352b', '#d9cdb2', INK], ['#f3ecdb', '#2f55b8', '#d3d5d6', INK], ['#c9a87a', '#8c2f22', '#a88456', INK]], k: 'face',
      a(k, p) { k.fill(p[0]); k.s(p[2], 0.05, 'M-.5,-1.2C-.12,-.5 -.12,.5 -.5,1.2M.5,-1.2C.12,-.5 .12,.5 .5,1.2'); for (let i = -8; i <= 8; i++) { const y = i * 0.12, x = 0.215 + y * y * 0.24; [-1, 1].forEach(s => k.s(p[1], 0.045, `M${s * (x - 0.1)},${y + 0.05}L${s * x},${y}L${s * (x + 0.1)},${y + 0.05}`)); } } },
    { id: 'kasa', n: ['紅蛇目傘', '藍蛇目傘', '紫蛇目傘'], pal: [['#b32d28', PP, '#7a1b1b', '#f6c453'], ['#2a4a9c', PP, '#182c64', '#f6c453'], ['#5c3580', PP, '#381d52', '#f6c453']], k: 'face',
      a(k, p) { k.fill(p[0]); k.e(0, 0, 0.76, 0.76, p[1]); k.e(0, 0, 0.46, 0.46, p[0]); ring(20, a => { const [x, y] = pol(a, 1.5); k.s(p[2], 0.028, `M0,0L${x},${y}`); }); k.e(0, 0, 0.15, 0.15, INK); k.e(0, 0, 0.07, 0.07, p[3]); },
      b(k, p) { k.fill('#d9b98a'); ring(20, a => { const [x, y] = pol(a, 1.5); k.s('#8a5a34', 0.04, `M0,0L${x},${y}`); }); k.c.lineWidth = 0.05; k.c.strokeStyle = p[0]; [0.4, 0.75].forEach(r => { k.c.beginPath(); k.c.arc(0, 0, r, 0, TAU); k.c.stroke(); }); k.e(0, 0, 0.13, 0.13, '#5a3420'); } },
    { id: 'neko', n: ['三花貓', '黑貓', '橘貓'], pal: [['#f6efe0', '#d9822b', '#3a2f2c', '#f0a9a0'], ['#302a30', '#302a30', '#1d191e', '#e58f94'], ['#e8953c', '#c96f22', '#c96f22', '#f3b3a4']], k: 'face',
      a(k, p) { const dk = p[0] === '#302a30', L = dk ? PP : INK; k.fill(p[0]); if (p[0] === '#f6efe0') { k.f(p[1], 'M-1.2,-1.2L.02,-1.2L-.04,-.5C-.2,-.1 -.6,-.1 -1.2,-.2Z'); k.f(p[2], 'M1.2,-1.2L.3,-1.2L.3,-.55C.5,-.2 .8,-.24 1.2,-.3Z'); } else k.s(p[2], 0.09, 'M0,-.86L0,-.5M-.2,-.8L-.16,-.54M.2,-.8L.16,-.54M-.98,.1L-.74,.14M.98,.1L.74,.14'); [-1, 1].forEach(s => { k.p(p[3], [[s * 0.42, -0.62], [s * 0.76, -0.86], [s * 0.72, -0.4]], 0.05); k.e(s * 0.34, -0.06, 0.17, 0.19, dk ? '#f6c453' : '#fff', 0, 0.045); k.e(s * 0.32, -0.05, dk ? 0.05 : 0.1, 0.14, INK); k.s(L, 0.032, `M${s * 0.5},.22L${s * 0.92},.14M${s * 0.5},.32L${s * 0.9},.38`); }); k.p(p[3], [[-0.08, 0.17], [0.08, 0.17], [0, 0.26]]); k.s(L, 0.045, 'M0,.26Q-.02,.4 -.18,.38M0,.26Q.02,.4 .18,.38'); },
      b(k, p) { k.fill(p[0]); if (p[0] === '#f6efe0') { k.e(0.4, -0.3, 0.5, 0.36, p[1], 0.5); k.e(-0.5, 0.4, 0.4, 0.3, p[2], 0.4); } k.s(p[2], 0.24, 'M.1,.9C.7,.6 .6,-.1 .1,0C-.3,.1 -.2,.5 .1,.4'); } }
  ];
  const wave = (k, y, a, n, ph) => { const c = k.c; c.beginPath(); c.moveTo(-1.1, 2); for (let i = 0; i <= 60; i++) c.lineTo(-1 + i / 30, y + Math.sin(i / 60 * TAU * n + ph) * a); c.lineTo(1.1, 2); c.closePath(); c.fill(); };
  const MID = [
    { id: 'fuji', n: ['赤富士', '青富士', '月夜富士'], pal: [['#e9d9b8', '#b8412e', '#2f5a4a', '#e8694a'], ['#a9cfe0', '#2f55a8', '#2c4a6a', '#f7efe0'], ['#232a55', '#46508c', '#151a38', '#f6d77a']], k: 'wrap',
      a(k, p) { k.fill(p[0]); k.e(0.34, -0.22, 0.1, 0.2, p[3]); [[-0.75, -0.32], [-0.2, -0.45], [0.75, -0.42]].forEach(([x, y], i) => { k.e(x, y, 0.15, 0.035, PP); k.e(x + 0.06, y + 0.06, 0.12, 0.03, PP); if (i) k.e(x - 0.05, y - 0.05, 0.08, 0.025, PP); }); k.f(p[1], 'M-.66,.36C-.3,.24 -.16,-.12 -.09,-.36L.09,-.36C.16,-.12 .3,.24 .66,.36Z'); k.f(PP, 'M-.145,-.18L-.09,-.36L.09,-.36L.145,-.18L.09,-.24L.045,-.1L0,-.22L-.05,-.08L-.085,-.23Z'); k.f(p[2], 'M-1.1,.4C-.9,.3 -.7,.34 -.5,.3C-.2,.38 .2,.36 .5,.31C.7,.34 .9,.28 1.1,.4L1.1,2L-1.1,2Z'); for (let i = 0; i < 16; i++) { const x = -0.97 + i * 0.129, y = 0.42 + (i * 7 % 3) * 0.05; k.p(INK, [[x, y - 0.17], [x + 0.035, y + 0.06], [x - 0.035, y + 0.06]]); } } },
    { id: 'nami', n: ['藍大浪', '朱大浪', '夜大浪'], pal: [['#e8dcc0', '#2c56a0', '#1b3468', '#f3ecdb'], ['#f3d9a8', '#c9452f', '#7c2118', '#fbf1dc'], ['#2b2f5c', '#4a7fb0', '#16193a', '#dfeaf0']], k: 'face',
      a(k, p) { k.fill(p[0]); k.e(0.42, -0.46, 0.2, 0.2, '#e8694a'); k.f(p[1], 'M-1.3,1.3L-1.3,-.2C-.9,-.8 -.2,-.95 .28,-.5C.5,-.28 .5,0 .32,.1C.36,-.12 .16,-.3 -.06,-.24C-.34,-.14 -.3,.26 .1,.44C.5,.6 .9,.5 1.3,.2L1.3,1.3Z'); k.s(p[3], 0.07, 'M-1.1,.1C-.8,-.4 -.4,-.62 -.02,-.52M-1,.5C-.8,0 -.62,-.2 -.44,-.3M-.8,.8C-.5,.6 -.5,.2 -.42,.1'); [[0.3, -0.5], [0.44, -0.36], [0.5, -0.18], [0.46, 0], [0.34, 0.12], [0.14, -0.6], [0.6, -0.3], [0.58, -0.02], [0.24, 0.2]].forEach(([x, y], i) => k.e(x, y, 0.09 - i % 3 * 0.015, 0.09 - i % 3 * 0.015, p[3])); k.f(p[2], 'M-1.3,1.3L-1.3,.75Q-.6,.5 0,.72T1.3,.62L1.3,1.3Z'); k.s(p[3], 0.05, 'M-.8,.76Q-.4,.6 0,.8T.9,.74'); },
      b(k, p) { k.fill(p[1]); k.c.lineWidth = 0.045; k.c.strokeStyle = p[3]; for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) { const x = -1.2 + i * 0.4 + (j % 2) * 0.2, y = -1 + j * 0.24; [0.2, 0.12].forEach(r => { k.c.beginPath(); k.c.arc(x, y + 0.2, r, Math.PI, TAU); k.c.stroke(); }); } } },
    { id: 'nekome', n: ['金貓眼', '翠貓眼', '青貓眼'], pal: [['#f0b52e', '#8c4a12', '#ffe58a', INK], ['#5fae5a', '#1f5a34', '#d3ee9a', INK], ['#58a9d8', '#1f4684', '#d3f0fa', INK]], k: 'face',
      a(k, p) { k.fill(INK); k.e(0, 0, 0.93, 0.93, p[0]); ring(34, (a, i) => { const r = i % 2 ? 0.9 : 0.8, [x, y] = pol(a, r), [u, v] = pol(a, 0.45); k.s(i % 3 ? p[1] : p[2], 0.045, `M${u},${v}L${x},${y}`); }); k.f(p[2], 'M0,-.72C.34,-.3 .34,.3 0,.72C-.34,.3 -.34,-.3 0,-.72Z'); k.f(INK, 'M0,-.8C.2,-.3 .2,.3 0,.8C-.2,.3 -.2,-.3 0,-.8Z'); },
      b(k, p) { k.fill(INK); [0.95, 0.7, 0.45, 0.2].forEach((r, i) => k.e(0, 0, r, r, i % 2 ? INK : p[1])); } },
    { id: 'tsubaki', n: ['紅椿', '白椿', '黃菊'], pal: [['#2f5a44', '#cf3a3a', '#8f1f2a', '#f6c453'], ['#35506a', '#f6efe4', '#cfc0b4', '#f0b53a'], ['#5a2f4a', '#f3bd3a', '#c9801c', '#a5452a']], k: 'face',
      a(k, p) { k.fill(p[0]); const many = p[1] === '#f3bd3a'; if (many) [0.98, 0.76, 0.52].forEach((r, j) => ring(18 - j * 4, a => petal(k, a + j * 0.2, 0.06, r, 0.13 - j * 0.02, j % 2 ? '#ffd968' : p[1], 0.03))); else { ring(6, a => petal(k, a, 0, 0.98, 0.42, p[1], 0.045)); ring(5, a => petal(k, a + 0.5, 0, 0.66, 0.32, p[1], 0.045)); } k.e(0, 0, 0.2, 0.2, p[3], 0, 0.04); ring(8, a => { const [x, y] = pol(a, 0.12); k.e(x, y, 0.03, 0.03, p[2]); }); },
      b(k, p) { k.fill(p[0]); ring(5, a => { petal(k, a, 0.05, 0.95, 0.24, '#5f9a5a', 0.04); const [x, y] = pol(a, 0.85); k.s('#2f5a34', 0.035, `M0,0L${x},${y}`); }); } },
    { id: 'record', n: ['紅標唱片', '藍標唱片', '黃標唱片'], pal: [['#26211f', '#c4352b', '#5a504a', PP], ['#26211f', '#2f55b8', '#5a504a', PP], ['#26211f', '#eeb02f', '#5a504a', INK]], k: 'face',
      a(k, p) { k.fill(p[0]); k.c.strokeStyle = p[2]; [0.5, 0.6, 0.7, 0.8, 0.9, 1.0].forEach((r, i) => { k.c.lineWidth = i % 2 ? 0.02 : 0.035; k.c.beginPath(); k.c.arc(0, 0, r, 0, TAU); k.c.stroke(); }); [0.4, 0.4 + Math.PI].forEach(a => { k.c.beginPath(); k.c.moveTo(...pol(a, 0.45)); k.c.arc(0, 0, 1.3, a, a + 0.36); k.c.lineTo(...pol(a + 0.36, 0.45)); k.c.fillStyle = '#80746a'; k.c.fill(); }); k.e(0, 0, 0.42, 0.42, p[1]); k.t('昭和', 0, -0.2, 0.2, p[3]); k.s(p[3], 0.03, 'M-.24,.18L.24,.18M-.16,.27L.16,.27'); k.e(0, 0, 0.055, 0.055, p[0]); } },
    { id: 'chochin', n: ['紅燈籠', '白燈籠', '藍燈籠'], pal: [['#d2402f', INK, '#9c2a22', '#fbe9c4'], ['#f3e6c8', INK, '#cdb98e', '#a5332a'], ['#2f55b8', INK, '#1d357a', '#fbe9c4']], k: 'wrap',
      a(k, p) { k.fill(p[0]); for (let i = -4; i <= 4; i++) { k.c.fillStyle = p[2]; k.c.fillRect(-1, i * 0.155 - 0.012, 2, 0.028); } k.c.fillStyle = p[1]; k.c.fillRect(-1, -1, 2, 0.27); k.c.fillRect(-1, 0.73, 2, 0.4); k.c.fillStyle = '#f6c453'; k.c.fillRect(-1, -0.72, 2, 0.04); k.c.fillRect(-1, 0.68, 2, 0.04); [[0, '祭'], [-1, '酒'], [1, '酒']].forEach(([x, t]) => { k.c.save(); k.c.translate(x, 0); k.c.scale(0.5, 1); k.t(t, 0, 0.03, 0.92, p[3]); k.c.restore(); }); } },
    { id: 'kinu', n: ['金魚絹絲', '夜空絹絲', '薄荷絹絲'], pal: [['#d63a2a', '#f7efe0', '#f6c453', '#7a1717'], ['#2f2d4a', '#9aa4e6', '#f6c453', '#a5332a'], ['#3f9c86', '#e2f6ec', '#f6c453', '#174a40']], k: 'silk' }
  ];
  const TOP = [
    { id: 'kingyo', n: ['紅金魚', '墨金魚', '黃金魚'], pal: [['#8fd0e0', '#d8402f', '#f59a7c', '#4a9fc0'], ['#a9d8c4', '#33292e', '#7a6a72', '#5aa58e'], ['#4a78c0', '#f3b52e', '#ffe39a', '#2c4f92']], k: 'in', fx: 'bubble', wig: 1,
      a(k, p) { k.f(p[2], 'M.02,.02C.3,-.55 .75,-.8 .98,-.62C.9,-.4 .74,-.2 .62,0C.74,.2 .9,.46 .94,.66C.7,.78 .28,.5 .02,.02Z'); k.s(INK, 0.045, 'M.02,.02C.3,-.55 .75,-.8 .98,-.62C.9,-.4 .74,-.2 .62,0C.74,.2 .9,.46 .94,.66C.7,.78 .28,.5 .02,.02ZM.3,-.02L.76,-.5M.3,.04L.74,.48'); k.f(p[2], 'M-.42,-.3C-.3,-.72 .05,-.74 .18,-.6L.12,-.22Z'); k.s(INK, 0.045, 'M-.42,-.3C-.3,-.72 .05,-.74 .18,-.6L.12,-.22'); k.e(-0.34, 0.02, 0.56, 0.38, p[1], 0, 0.05); k.f(p[2], 'M-.3,.26C-.2,.4 -.24,.62 -.4,.68C-.5,.56 -.48,.4 -.42,.28Z'); for (let i = 0; i < 8; i++) k.s(p[2], 0.035, `M${-0.3 + (i % 4) * 0.13},${-0.12 + (i >> 2) * 0.16}q.06,.06 0,.12`); k.e(-0.66, -0.08, 0.1, 0.1, '#fff', 0, 0.035); k.e(-0.68, -0.08, 0.05, 0.05, INK); } },
    { id: 'yuki', n: ['雪國小屋', '夕雪小屋', '夜雪小屋'], pal: [['#7fb0d0', '#a5332a', '#f3ecdb', '#4a7fa6'], ['#ee9468', '#5a3a4a', '#fbeede', '#b8573c'], ['#262c5a', '#4a5aa0', '#e8edf6', '#141838']], k: 'in', fx: 'snow', wig: 0,
      a(k, p) { k.e(0, 0.7, 0.84, 0.24, p[2], 0, 0.05); k.p('#8a5a38', [[-0.56, -0.02], [0.56, -0.02], [0.56, 0.64], [-0.56, 0.64]], 0.06); k.p(p[1], [[-0.88, 0.1], [0, -0.86], [0.88, 0.1]], 0.07); k.c.beginPath(); k.c.moveTo(0, -0.88); k.c.lineTo(0.5, -0.33); k.c.quadraticCurveTo(0.4, -0.16, 0.25, -0.3); k.c.quadraticCurveTo(0.1, -0.1, -0.08, -0.28); k.c.quadraticCurveTo(-0.28, -0.12, -0.5, -0.33); k.c.closePath(); k.c.fillStyle = p[2]; k.c.fill(); k.c.lineWidth = 0.05; k.c.strokeStyle = INK; k.c.stroke(); k.p('#f6c453', [[-0.25, 0.2], [0.25, 0.2], [0.25, 0.56], [-0.25, 0.56]], 0.06); k.s(INK, 0.05, 'M0,.2L0,.56'); } }, // 只留屋頂、積雪、一扇亮窗：樹和門縮到盤面大小會糊
    { id: 'hanabi', n: ['金花火', '紅花火', '青花火'], pal: [['#1d2148', '#f6c453', '#fbf1d0', '#c9583d'], ['#2a1a3c', '#ff7d6a', '#ffe0b0', '#d9409a'], ['#142a44', '#7fd0f0', '#eafaff', '#7f8cf0']], k: 'burst' },
    { id: 'usagi', n: ['月見兔', '赤月兔', '青月兔'], pal: [['#262c5a', '#f6d77a', '#f7f1e4', '#141838'], ['#3a1f38', '#ee7a52', '#fbeede', '#200f22'], ['#20505c', '#cfeee6', '#ffffff', '#103038']], k: 'in', fx: 'star', wig: 0,
      a(k, p) { k.e(0, 0, 0.9, 0.9, p[1], 0, 0.05); k.e(-0.5, -0.4, 0.14, 0.1, 'rgba(120,80,40,.22)'); k.e(0.55, 0.32, 0.18, 0.12, 'rgba(120,80,40,.22)'); k.e(-0.1, -0.42, 0.09, 0.34, p[2], -0.14, 0.045); k.e(0.12, -0.42, 0.09, 0.34, p[2], 0.2, 0.045); k.e(0.1, 0.42, 0.44, 0.36, p[2], 0, 0.045); k.e(0, -0.02, 0.3, 0.26, p[2], 0, 0.045); k.e(-0.11, -0.03, 0.045, 0.06, INK); k.e(0.12, -0.03, 0.045, 0.06, INK); k.e(0, 0.08, 0.035, 0.025, '#d9605a'); k.e(-0.36, 0.42, 0.2, 0.09, '#c98f3c', 0, 0.04); [[-0.42, 0.3], [-0.28, 0.3], [-0.35, 0.18]].forEach(([x, y]) => k.e(x, y, 0.08, 0.08, '#fff', 0, 0.035)); } },
    { id: 'tsuru', n: ['紅紙鶴', '金紙鶴', '藍紙鶴'], pal: [['#f0dcb4', '#d2402f', '#8f221c', '#d9b878'], ['#3f7a68', '#f3b52e', '#b87a18', '#26544a'], ['#f0b9b0', '#2f55b8', '#1b3478', '#dc8f88']], k: 'in', fx: '', wig: 0,
      a(k, p) { k.p(p[2], [[-0.1, 0.1], [0.5, -0.86], [0.34, 0.2]], 0.045); k.p(p[1], [[-0.24, 0.06], [-0.26, -0.92], [0.3, 0.16]], 0.045); k.p(p[2], [[0.1, 0.24], [0.96, -0.3], [0.32, 0.4]], 0.045); k.p(p[1], [[-0.2, 0.3], [-0.72, -0.42], [-0.42, 0.24]], 0.045); k.p(p[2], [[-0.72, -0.42], [-0.96, -0.2], [-0.6, -0.24]], 0.045); k.p(p[1], [[-0.46, 0.22], [0.02, 0.02], [0.42, 0.24], [0, 0.64]], 0.045); k.p(p[2], [[0, 0.64], [0.02, 0.18], [0.42, 0.24]], 0.03); } },
    { id: 'soda', n: ['青瓶汽水', '草莓汽水', '蜜柑汽水'], pal: [['#f3e2b8', '#6cc4d8', '#c8ecf2', '#e0b45c'], ['#c6ecdc', '#f07a8c', '#ffd3da', '#7fc4ac'], ['#6a9fd0', '#f0953a', '#ffdca0', '#3f70a4']], k: 'in', fx: 'bubble', wig: 0,
      a(k, p) { k.f(p[1], 'M-.16,-.72L.16,-.72L.16,-.44C.16,-.3 .1,-.28 .12,-.2C.34,-.06 .36,.02 .36,.16L.36,.86L-.36,.86L-.36,.16C-.36,.02 -.34,-.06 -.12,-.2C-.1,-.28 -.16,-.3 -.16,-.44Z'); k.f(p[2], 'M-.28,.12C-.26,.02 -.2,-.04 -.12,-.08L-.12,.8L-.28,.8Z'); k.s(INK, 0.05, 'M-.16,-.72L.16,-.72L.16,-.44C.16,-.3 .1,-.28 .12,-.2C.34,-.06 .36,.02 .36,.16L.36,.86L-.36,.86L-.36,.16C-.36,.02 -.34,-.06 -.12,-.2C-.1,-.28 -.16,-.3 -.16,-.44Z'); k.p('#2f55b8', [[-0.2, -0.92], [0.2, -0.92], [0.2, -0.72], [-0.2, -0.72]], 0.045); k.e(0, -0.36, 0.1, 0.1, '#fff', 0, 0.035); k.p(PP, [[-0.36, 0.3], [0.36, 0.3], [0.36, 0.64], [-0.36, 0.64]], 0.04); k.e(0, 0.47, 0.1, 0.1, '#d2402f'); } }
  ];
  // 2026-12-31 使用者：唱片留 1,500、花火留 3,000，這兩檔其餘的對調
  const disc = MID.find(d => d.n[0] === '紅標唱片'), hana = TOP.find(d => d.k === 'burst');
  const LIST = [EASY, [disc, ...TOP.filter(d => d !== hana)], [hana, ...MID.filter(d => d !== disc)]];
  function texture(d, v) { // face、wrap：1024×512；in：512×512
    const cv = document.createElement('canvas'), c = cv.getContext('2d'), p = d.pal[v]; cv.width = d.k === 'in' ? 512 : 1024; cv.height = 512; c.scale(2, 2);
    const one = (x, w, sx, f) => { c.save(); c.beginPath(); c.rect(x, 0, w, 256); c.clip(); c.translate(x + w / 2, 128); c.scale(sx, 128); f(kit(c), p); c.restore(); };
    if (d.k === 'wrap') one(0, 512, 256, d.a); else if (d.k === 'in') one(0, 256, 122, d.a); else { one(0, 256, 128, d.a); one(256, 256, 128, d.b || d.a); }
    return cv;
  }
  return { LIST, texture };
})();

  const INK = '#29211f', PRICE = [800, 1500, 3000], MODE = { face: 1, wrap: 2, in: 3, burst: 4, silk: 5 }, FXN = { bubble: 1, snow: 2, star: 3 }, made = new Map();
  // 編號＝主題＋第幾種顏色。每天每個價位換一個主題，三種顏色輪完才會再看到同一顆
  function byId(id) {
    if (made.has(id)) return made.get(id);
    const v = +String(id).slice(-1), key = String(id).slice(0, -1), k = ART.LIST.findIndex(l => l.some(d => d.id === key)); if (k < 0 || !(v >= 0 && v < 3)) return null;
    const d = ART.LIST[k].find(q => q.id === key), g = { id, key, v, k, price: PRICE[k], pal: d.pal[v], mode: MODE[d.k], fx: FXN[d.fx] || 0, wig: d.wig || 0, d, tex: null }; made.set(id, g); return g;
  }
  const today = day => ART.LIST.map((l, k) => { const n = l.length, x = day + k * 2; return byId(l[x % n].id + Math.floor(x / n) % 3); });
  // ---- 玻璃珠 ----
  const glc = document.createElement('canvas'); glc.width = glc.height = 560;
  const gl = glc.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }), U = {};
  const FS = `precision highp float;
  uniform float S,T,FX,WIG,L,TM; uniform vec2 O; uniform mat3 M; uniform vec3 P0,P1,P2,P3; uniform sampler2D X;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
  vec2 ball(vec3 o,vec3 d,float k){float b=dot(o,d),e=b*b-dot(o,o)+k*k;return e<0.?vec2(-1.):vec2(-b-sqrt(e),-b+sqrt(e));}
  float band(vec3 q,float n,float w){q=normalize(q);return fract((atan(q.y,q.x)+w*q.z)/6.28318*n);}
  float silk(vec3 q){return abs(normalize(q).z)>.985||band(q,9.,1.7)<.2?1.:0.;}
  // 玻璃裡飄的：泡泡往上、雪往下、星星不動。一律照螢幕的上下，珠子怎麼滾雪都往下掉
  float bits(vec2 u,float k){float sp=FX<1.5?-.16:FX<2.5?.2:0.;vec2 g=u*k+vec2(FX<2.5?sin(TM*1.3+u.y*3.)*.12:0.,TM*sp*k),i=floor(g),f=fract(g)-.5;float a=h(i+k);if(a<.62)return 0.;f+=vec2(h(i+3.)-.5,h(i+7.)-.5)*.5;float l=length(f),w=.12+.12*h(i+11.);if(FX<1.5)return l<w&&(l>w*.62)?1.:0.;return l<w*(FX>2.5?.6:.8)?1.:0.;}
  vec3 shade(vec2 p,float R,float W){
    vec2 u=p/(R-W*.5);float z=sqrt(max(0.,1.-dot(u,u)));vec3 n=vec3(u,z),q=M*n,c=P0;bool solid=false;
    if(T==1.){vec2 t=q.xy/(1.+abs(q.z));if(q.z<0.)t.x=-t.x;t=vec2(t.x*.496,-t.y*.99)*.5+vec2(q.z<0.?.75:.25,.5);c=texture2D(X,t).rgb;solid=true;}
    else if(T==2.){c=texture2D(X,vec2(atan(q.x,q.z)/6.28318+.5,acos(clamp(q.y,-1.,1.))/3.14159)).rgb;solid=true;}
    else{
      vec3 d=refract(vec3(0,0,-1),n,.78),D=M*d;
      if(u.y*.8-u.x*.35<-.42)c=mix(P0,P3,.6);
      if(T==5.){vec2 e=ball(q,D,.86),k=ball(q,D,.4);
        if(e.x>0.&&silk(q+D*e.x)>.5)c=P1;else if(k.x>0.)c=band(q+D*k.x,3.,1.2)<.5?P2:P3;else if(e.y>0.&&silk(q+D*e.y)>.5)c=mix(P0,P1,.38);}
      else if(T==4.){ // 花火：從中間炸開、垂下、再一次
        float t=fract(TM*.42),ro=(1.-exp(-5.*t))*.9,fa=smoothstep(1.,.62,t);
        for(int i=0;i<34;i++){float k=float(i),y=1.-(2.*k+1.)/34.,a=k*2.39996;vec3 v=vec3(sqrt(1.-y*y)*vec2(cos(a),sin(a)),y)*M;vec2 e=v.xy*ro-vec2(0.,t*t*.22),s=e*max(0.,1.-1.5*(1.-t*.5));float o=clamp(dot(u-s,e-s)/max(dot(e-s,e-s),1e-4),0.,1.),w=mix(.012,.036,o)*mix(1.,1.7,L)*fa;
          if(length(u-mix(s,e,o))<w)c=v.z<-.2?mix(P0,P1,.5):mod(k,3.)<1.?P3:P1;if(length(u-e)<.045*fa*mix(1.,1.5,L))c=v.z<-.2?P1:P2;}}
      else{
        if(FX>.5){if(bits(u*1.1,5.)>.5&&length(u)<.93)c=mix(c,vec3(.97,.95,.89),.55);}
        float s=sin(TM*1.1)*.22*WIG,cs=cos(s),sn=sin(s);vec3 o=vec3(q.x*cs-q.z*sn,q.y,q.x*sn+q.z*cs),e=vec3(D.x*cs-D.z*sn,D.y,D.x*sn+D.z*cs);
        float H=.12+.1*WIG,iz=abs(e.z)<1e-3?1e3:1./e.z,t0=(-H-o.z)*iz,t1=(H-o.z)*iz,a=max(0.,min(t0,t1)),b=min(max(t0,t1),-2.*dot(o,e)),st=(b-a)/30.;
        if(b>a)for(int i=0;i<30;i++){vec3 g=o+e*(a+st*(float(i)+.01));float bend=WIG*.1*sin(TM*5.-g.x*3.)*smoothstep(-.3,.8,g.x);vec2 t=g.xy/.8;if(abs(g.z-bend)>.12||max(abs(t.x),abs(t.y))>1.)continue;vec4 m=texture2D(X,vec2(t.x*.953,-t.y*.953)*.5+.5);if(m.a>.5){c=m.rgb/m.a;if(.12-abs(g.z-bend)>.022+st*abs(e.z))c=mix(P1,vec3(.161,.129,.122),.45);break;}}
        if(FX>.5&&FX<2.5&&bits(u*.9+.3,3.4)>.5&&length(u)<.9)c=vec3(.97,.96,.92);
      }
    }
    if(solid&&dot(n,vec3(-.45,.6,.62))<.02)c*=vec3(.74,.71,.82);
    vec2 g=mat2(.8,.6,-.6,.8)*(u-vec2(-.5,.6));if(length(g*vec2(1.,2.3))<mix(.2,.24,L))c=vec3(.98,.96,.91);
    if(L<.5&&length(u-vec2(.56,-.62))<.05)c=mix(c,vec3(.98,.96,.91),.75);return c;}
  void main(){
    vec2 p=((gl_FragCoord.xy-O)/S*2.-1.);float r=length(p),px=2./S,R=.985,W=mix(.045,.15,L);
    float al=clamp((R-r)/px,0.,1.);if(al<=0.){gl_FragColor=vec4(0);return;}
    vec3 c=.25*(shade(p+px*vec2(.25,.1),R,W)+shade(p+px*vec2(-.1,.25),R,W)+shade(p+px*vec2(-.25,-.1),R,W)+shade(p+px*vec2(.1,-.25),R,W));
    c=mix(c,vec3(.161,.129,.122),clamp((r-(R-W))/px+.5,0.,1.));gl_FragColor=vec4(c*al,al);}`;
  function setup() {
    const pr = gl.createProgram(); [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, FS]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    'S T FX WIG L TM O M P0 P1 P2 P3'.split(' ').forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
  }
  if (gl) setup();
  function bind(g) { // 每種花色的貼圖第一次用到才畫
    if (g.mode > 3) return;
    if (!g.tex) { g.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, g.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ART.texture(g.d, g.v)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    gl.bindTexture(gl.TEXTURE_2D, g.tex);
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const lost = () => !gl || gl.isContextLost();
  glc.addEventListener('webglcontextrestored', () => { made.forEach(g => { g.tex = null; }); setup(); });
  function plain(c, g, x, y, r) { c.fillStyle = g.pal[0]; c.strokeStyle = INK; c.lineWidth = r * 0.15; c.beginPath(); c.arc(x, y, r * 0.92, 0, 7); c.fill(); c.stroke(); c.fillStyle = g.pal[1]; c.beginPath(); c.arc(x, y, r * 0.45, 0, 7); c.fill(); } // 手機不給畫立體的時候
  const paint = (g, m, s, line, still) => { gl.uniform1f(U.S, s); gl.uniform1f(U.T, g.mode); gl.uniform1f(U.FX, g.fx); gl.uniform1f(U.WIG, g.wig); gl.uniform1f(U.TM, still ?? performance.now() / 1000 % 600); bind(g); gl.uniform1f(U.L, line); gl.uniformMatrix3fv(U.M, false, m); g.pal.forEach((h, i) => gl.uniform3fv(U[`P${i}`], rgb(h))); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const wipe = () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
  // 一顆：畫到 2D 畫布的 (x,y) 半徑 r。small＝小格，墨線粗一點；still＝停在好看的那一刻
  function draw(c, g, m, x, y, r, small, still) {
    if (lost()) { plain(c, g, x, y, r); return; }
    const s = Math.min(560, Math.ceil(r * 2)); gl.viewport(0, 0, s, s); gl.uniform2f(U.O, 0, 0); wipe(); paint(g, m, s, small ? (r < 40 ? 1 : 0.35) : 0, still); c.drawImage(glc, 0, 560 - s, s, s, x - r, y - r, r * 2, r * 2);
  }
  // 盤面上全部的珠子：先在同一張圖上一格一格畫完，再各自貼過去（一顆一顆來回，手機會卡）
  const CELL = 70;
  function sheet(g, list) {
    if (lost()) return; gl.viewport(0, 0, 560, 560); wipe();
    list.slice(0, 64).forEach((m, i) => { const x = i % 8 * CELL, y = Math.floor(i / 8) * CELL; gl.viewport(x, y, CELL, CELL); gl.uniform2f(U.O, x, y); paint(g, m, CELL, 1); });
  }
  function stamp(c, g, i, x, y, r) { if (lost()) { plain(c, g, x, y, r); return; } i = i % 64; c.drawImage(glc, i % 8 * CELL, 560 - (Math.floor(i / 8) + 1) * CELL, CELL, CELL, x - r, y - r, r * 2, r * 2); }
  // 姿勢：3×3，直行存。spin＝在畫面上往 (dx,dy) 滾
  const mul = (a, b) => { const o = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o.push(a[i] * b[j * 3] + a[3 + i] * b[j * 3 + 1] + a[6 + i] * b[j * 3 + 2]); return o; };
  function spin(m, dx, dy) { // dx 往右、dy 往下（弧度）
    const a = Math.hypot(dx, dy); if (a < 1e-5) return m;
    const x = dy / a, y = dx / a, c = Math.cos(-a), s = Math.sin(-a), t = 1 - c; // 轉軸在畫面平面上；反轉視線方向＝珠子往前滾
    return mul(m, [t * x * x + c, t * x * y, -s * y, t * x * y, t * y * y + c, s * x, s * y, -s * x, c]);
  }
  const pose = g => spin([1, 0, 0, 0, 1, 0, 0, 0, 1], (g && g.d.yaw) || -0.22, 0.12); // 正面，稍微側一點
  window.SHOWA_GLASS = { byId, today, draw, sheet, stamp, pose, spin, redo: () => made.forEach(g => { g.tex = null; }), all: () => ART.LIST.flatMap(l => l.flatMap(d => [0, 1, 2].map(v => d.id + v))) };
})();
