// 店貓的東西（2027-01-01）：首頁風景窗前那隻貓。筆刷直接拿 ../title.js 的，跟店門口的貓同一隻
(async () => {
  'use strict';
  const K = '#29211f', P = '#eae3d0', R = '#ff7d6a', DR = '#b8392d', B = '#3d55c2', Y = '#f6c453', W = 210, H = 132, TAU = Math.PI * 2;
  let T = null; // 筆刷
  const src = (await (await fetch('../title.js')).text()).replace(/\r\n/g, '\n'), a = src.indexOf('  let c, seed = 1;'), b = src.indexOf('  // 眼神：照清單輪流看');
  if (a < 0 || b < 0) throw new Error('title.js 改過了');
  T = new Function('canvasFont', 'inkReady', src.slice(a, b) + '\nreturn { set: x => c = x, grp, blob, poly, box, disc, brush, put, rough: v => rough = v };')((w, px) => `${w} ${px}px "Shippori Mincho B1", serif`, true);
  const { grp, blob, poly, box, disc, brush, put } = T;
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  // ---- 貓的零件 ----
  const head = (x, y, o = {}) => put(x, y, o.rot || 0, o.s || 1, () => { // 原點＝臉中間；look [-1～1, -1～1]、shut 閉眼、wide 睜大
    grp(11); const e = o.wide ? 29 : 26, l = o.look || [0, 0];
    blob([[-20, 7], [-21, -8], [-19, -e], [-19, -e], [-7, -14], [7, -14], [19, -e], [19, -e], [22, -8], [20, 7], [10, 17], [-10, 17]], K);
    if (o.shut) [-9, 9].forEach(q => brush([[q - 5, -1], [q, 2], [q + 5, -1]], 2, P)); else [-9, 9].forEach(q => { const r = o.wide ? 6.4 : 5.2; disc(q, -1, r + 0.6, P, r); disc(q + l[0] * 2.2, -1 + l[1] * 2, r * 0.58, B, r * 0.72); disc(q + l[0] * 2.4, -1 + l[1] * 2.2, r * 0.27, K, r * 0.4); });
    [-15, 15].forEach(q => disc(q, 7, 4.2, R, 3.2)); brush([[-2.4, 6], [0, 8], [2.4, 6]], 2.4, R); [[-17, 5, -31, 2], [-17, 8, -30, 10], [17, 5, 31, 2], [17, 8, 30, 10]].forEach(p => brush([[p[0], p[1]], [p[2], p[3]]], 1.1, P, [0.8, 0.2]));
  });
  const collar = (x, y, w = 15) => { blob([[x - w, y - 3], [x, y + 1], [x + w, y - 3], [x + w - 1, y + 2], [x, y + 6], [x - w + 1, y + 2]], R); disc(x, y + 5, 3.3, Y); };
  const paw = (x, y, r = 0) => put(x, y, r, 1, () => { disc(0, 0, 7.5, K, 6); [-2.6, 1.6].forEach(q => brush([[q, 0], [q, 4.6]], 1.1, P)); });
  const tail = (p, w = 8) => brush(p, w, K, [1, 0.8]);
  const sit = (x, y, t, o) => { // 坐著（原點＝屁股底下）
    const s = Math.sin(t * 2) * 7; tail([[x - 16, y - 5], [x - 36, y - 2], [x - 46, y - 18], [x - 42 + s, y - 36]]);
    grp(12); blob([[x - 21, y], [x - 25, y - 20], [x - 15, y - 44], [x, y - 54], [x + 16, y - 44], [x + 24, y - 20], [x + 23, y], [x, y + 2]], K); brush([[x - 5, y - 3], [x - 6, y - 22]], 1.4, P); brush([[x + 7, y - 3], [x + 7, y - 22]], 1.4, P);
    head(x + 1, y - 66, o); collar(x + 1, y - 49);
  };
  const idle = t => { const q = t % 9; return { look: q < 3 ? [0.9, 0.2] : q < 6 ? [-0.9, 0.3] : [0, 0], shut: t % 3.7 < 0.14 }; };

  // ---- 每樣東西：f(t 秒, k 點過之後幾秒；沒點過是 99) ----
  const ROOM = {
    ''(t, k) { sit(118, 128, t, k < 1.6 ? { wide: true, look: [0, 0] } : idle(t)); },
    hako(t, k) { // 紙箱：躲著只露耳朵，偶爾探頭；點一下整顆頭彈出來
      const q = t % 8, peek = k < 2.2 ? 1.25 * sm(k / 0.14) * (1 - sm((k - 1.8) / 0.4)) + 0.05 : sm((q - 1) / 0.5) * (1 - sm((q - 6.4) / 0.5)), y = 92 - peek * 36;
      grp(20); poly([[66, 72], [158, 70], [152, 84], [72, 86]], '#8a5a34'); if (peek > 0.3) { grp(22); blob([[92, 100], [95, y + 14], [112, y + 6], [129, y + 14], [132, 100]], K); } head(112, y, k < 2.2 ? { wide: true } : { look: [Math.sin(t * 0.9) > 0 ? 0.9 : -0.9, 0.2], shut: t % 3.3 < 0.14 }); if (peek > 0.8) collar(112, y + 19); if (peek > 0.55) { paw(92, 84); paw(132, 83); }
      grp(21); poly([[62, 80], [162, 78], [158, 129], [66, 130]], '#d09a5c'); brush([[62, 80], [112, 82], [162, 78]], 3.4, K, [1, 1]); brush([[62, 80], [66, 130], [112, 131], [158, 129], [162, 78]], 3.4, K, [1, 1]);
      poly([[62, 80], [44, 96], [50, 103], [65, 90]], '#e5b677'); brush([[62, 80], [44, 96], [50, 103], [65, 90]], 2.8, K, [1, 1]); poly([[162, 78], [180, 93], [175, 101], [160, 90]], '#b57f45'); brush([[162, 78], [180, 93], [175, 101], [160, 90]], 2.8, K, [1, 1]);
      box(102, 82, 20, 47, '#e9cf9f'); put(140, 110, -0.06, 1, () => { brush([[-9, 0], [0, -9], [9, 0]], 2.6, DR, [1, 1]); brush([[0, -8], [0, 9]], 2.6, DR, [1, 1]); });
    },
    zabuton(t, k) { // 坐墊：捲成一團睡；點一下抬頭看你，又睡回去
      const up = sm(k / 0.2) * (1 - sm((k - 1.8) / 0.5)), br = Math.sin(t * 1.7) * 1.6;
      grp(30); blob([[34, 116], [38, 106], [110, 101], [182, 106], [188, 116], [182, 128], [110, 131], [38, 128]], K); blob([[38, 116], [42, 109], [110, 104.5], [178, 109], [184, 116], [178, 125], [110, 128], [42, 125]], DR); for (let i = 0; i < 5; i++) disc(62 + i * 25, 117 + (i % 2) * 2, 4.4, P); [[36, 127], [185, 127]].forEach(([x, y]) => { disc(x, y, 5, Y); });
      grp(31); blob([[62, 110], [56, 92 - br], [78, 74 - br], [112, 70 - br], [146, 80 - br], [158, 98], [150, 112], [106, 116]], K); brush([[84, 82 - br], [70, 96], [80, 110]], 1.5, P);
      head(140, 97 - up * 26, up > 0.5 ? { look: [0, 0], rot: 0 } : { shut: true, rot: 0.14 * (1 - up) }); tail([[62, 104], [64, 116], [92, 118], [118, 115 + Math.sin(t * 1.1) * 1.5]], 9);
      if (up < 0.1) [0, 1].forEach(i => { const u = (t * 0.32 + i * 0.5) % 1; grp(33 + i); put(168 + u * 16, 78 - u * 44, 0.1, 0.6 + u * 0.5, () => { brush([[-6, -6], [6, -6]], 3, P, [1, 1]); brush([[6, -6], [-6, 6]], 3, P, [1, 1]); brush([[-6, 6], [6, 6]], 3, P, [1, 1]); }); });
    },
    keito(t, k) { // 毛線球：趴著撥來撥去；點一下球滾走，追過去抱回來
      const go = k < 3 ? sm(k / 0.55) * (1 - sm((k - 1.7) / 1)) : 0, run = k < 3 ? sm((k - 0.35) / 0.6) * (1 - sm((k - 1.7) / 1)) : 0, sw = k < 3 ? 0 : Math.sin(t * 2.4), bx = 142 + go * 46 + sw * 7, cx = 84 + run * 44, hop = k < 3 ? Math.abs(Math.sin(k * 9)) * 9 * (run > 0.02 && run < 0.98 ? 1 : 0) : 0, wig = k >= 3 ? Math.sin(t * 7) * 1.5 * (t % 5 < 1.4 ? 1 : 0) : 0;
      brush([[bx, 124], [bx - 24, 128], [cx - 10, 126], [26, 128], [12, 122]], 2.6, R, [1, 1]);
      tail([[cx - 30, 104 - hop], [cx - 48, 96 - hop], [cx - 50, 78 - hop + sw * 4], [cx - 42, 66 - hop]]);
      grp(41); blob([[cx - 36, 126 - hop], [cx - 40, 104 - hop], [cx - 24, 90 - hop + wig], [cx, 98 - hop], [cx + 26, 108 - hop], [cx + 30, 126 - hop]], K); brush([[cx - 20, 124 - hop], [cx - 24, 110 - hop]], 1.4, P);
      head(cx + 24, 96 - hop, { look: [0.9, 0.7], wide: k < 3, shut: k > 3 && t % 4.1 < 0.14 }); paw(cx + 34, 124 - hop); put(0, 0, 0, 1, () => paw(Math.min(bx - 12, cx + 54), 118 - hop - Math.max(0, sw) * 7, 0.3));
      put(bx, 112, bx / 16, 1, () => { grp(42); disc(0, 0, 17.5, K); disc(0, 0, 15, R); [[-12, -6, 0, -11, 12, -5], [-14, 2, 0, -3, 14, 3], [-10, 10, 2, 5, 12, 10]].forEach(q => brush([[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]], 2, DR, [1, 1])); [[-6, -12, -2, 0, -7, 12], [5, -13, 9, 0, 4, 13]].forEach(q => brush([[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]], 2, '#ffc3b6', [1, 1])); });
    },
    hachi(t, k) { // 金魚缸：眼睛跟著魚；點一下伸手撈，魚嚇得亂竄
      const fast = k < 2.2, a = fast ? t * 7 : t * 1.3, fx = 148 + Math.cos(a) * 19, fy = 96 + Math.sin(a * 1.7) * 7, dir = -Math.sin(a) >= 0 ? 1 : -1, dip = fast ? sm(k / 0.25) * (1 - sm((k - 1.5) / 0.5)) : 0;
      sit(74, 128, t, { look: [(fx - 100) / 60, (fy - 70) / 40], wide: fast, shut: !fast && t % 4.3 < 0.14, rot: 0.06 });
      grp(50); disc(148, 97, 37, K, 32); disc(148, 97, 34, '#cfe6ea', 29); blob([[115, 92], [130, 89], [148, 92], [166, 89], [181, 92], [178, 112], [164, 124], [148, 126], [132, 124], [118, 112]], '#5fa9c4');
      brush([[131, 124], [127, 110], [133, 100]], 3.4, '#3f8a66'); brush([[137, 125], [140, 114], [136, 106]], 3, '#3f8a66'); [[160, 121], [168, 118], [152, 123]].forEach(q => disc(q[0], q[1], 3.4, P, 2.4));
      put(fx, fy, 0, 1, () => { const g = [dir, 1]; grp(51); blob([[-9, 0], [-19, -7], [-16, 0], [-19, 7]].map(q => [q[0] * g[0], q[1]]), R); disc(0, 0, 10, DR, 6.6); disc(5 * dir, -1.5, 2, P); disc(5.4 * dir, -1.5, 1, K); });
      if (dip) { for (let i = 0; i < 4; i++) { const u = (k * 1.8 + i * 0.27) % 1; disc(118 + i * 9 + (i - 1.5) * u * 12, 72 - Math.sin(u * Math.PI) * 24, 2.8, P); } }
      grp(52); disc(148, 68, 24, K, 6.4); disc(148, 68, 20, dip ? K : '#9fcbd8', 3.6); brush([[122, 82], [119, 96], [124, 110]], 3.6, P, [0.5, 0.5]);
      if (dip) { const d = dip * 20; grp(53); brush([[86, 92], [98, 72], [116, 52 - dip * 4], [134, 56 + d * 0.5], [139, 66 + d]], 11, K, [1, 1], 0.08); paw(139, 70 + d); }
    },
    kotatsu(t, k) { // 被爐：只露一顆頭；點一下縮進去，過一會兒從另一邊冒出來
      const inn = k < 2.6 ? (k < 1.3 ? sm(k / 0.25) : 1 - sm((k - 1.5) / 0.5)) : 0, odd = taps % 2 === 1, side = k < 1.4 ? !odd : odd;
      grp(60); blob([[26, 128], [38, 92], [56, 74], [110, 70], [164, 74], [180, 92], [194, 128], [110, 131]], K); blob([[30, 126], [41, 94], [58, 77], [110, 73], [162, 77], [177, 94], [190, 126], [110, 128]], B);
      [[52, 90], [82, 96], [112, 90], [142, 96], [168, 92], [46, 112], [76, 118], [144, 118], [174, 114]].forEach(([x, y]) => { disc(x, y, 5, P); disc(x, y, 2, R); });
      box(40, 62, 140, 11, K); box(43, 64.5, 134, 6, '#c67a35');
      [[98, 53], [116, 53], [107, 41]].forEach(([x, y]) => { disc(x, y, 10, K, 8.8); disc(x, y, 7.8, '#f09a2c', 6.6); brush([[x - 2, y - 5], [x + 2, y - 7]], 2.4, '#3f8a66', [1, 1]); });
      const hx = side ? 66 : 154; grp(62); blob([[hx - 30, 129], [hx - 24, 104], [hx, 97], [hx + 24, 104], [hx + 30, 129]], K); if (inn < 0.95) { c0.save(); c0.beginPath(); c0.rect(0, 0, W, 131); c0.clip(); head(hx, 106 + inn * 34, k < 0.3 || k > 1.5 && k < 2.6 ? { wide: true } : { shut: t % 6 < 3.4, look: [0, 0.2] }); c0.restore(); }
      grp(63); brush([[hx - 32, 130], [hx - 20, 122], [hx, 126], [hx + 20, 122], [hx + 32, 130]], 6.5, P, [1, 1]);
      if (inn < 0.2) { paw(hx - 15, 124); paw(hx + 15, 124); }
    }
  };
  let c0 = null, taps = 0;
  const paint = (c, id, t, k) => { c0 = c; T.set(c); T.rough(0.5); ROOM[id](t, k); };
  const it = (id, name, price) => ({ id, name, price });
  let cur = '', tap = -99, cv = null, timer = 0, seat = '';
  window.TRY_SHELF({
    key: 'showa_cat_room_try', none: false, hint: '點一樣放看看，再點一下貓',
    css: '.hub-cat{display:none!important}.cat-room{position:absolute;z-index:6;cursor:pointer;filter:drop-shadow(1px 0 0 #eae3d0) drop-shadow(-1px 0 0 #eae3d0)}',
    groups: [{ id: 'room', name: '店貓', items: [it('hako', '紙箱', 500), it('zabuton', '坐墊', 600), it('keito', '毛線球', 800), it('hachi', '金魚', 1200), it('kotatsu', '被爐', 1500)] }],
    icon(c, g, id) { c.save(); c.translate(2, 24); c.scale(0.46, 0.46); paint(c, id, 2.5, 99); c.restore(); },
    apply(w, on) { if (cur !== (on.room || '')) { cur = on.room || ''; tap = -99; taps = 0; } },
    start(w) {
      w.__g.ev("save.tours = Object.assign([], { includes: () => true }); greetDue = false; greetNow = null; run = null; hubView.classList.remove('hidden'); gameView.classList.add('hidden'); activeTab = 'home'; 1");
      const t0 = performance.now(), sec = () => (performance.now() - t0) / 1000, slow = matchMedia('(prefers-reduced-motion: reduce)').matches;
      clearInterval(timer); timer = setInterval(() => {
        if (document.hidden) return;
        const v = w.document.querySelector('.parlor-vista-wrap'); if (cv) cv.style.visibility = v && v.getBoundingClientRect().height ? 'visible' : 'hidden';
        if (!v) return;
        if (!cv || !cv.isConnected) { cv = w.document.createElement('canvas'); cv.className = 'cat-room'; cv.width = W * 2; cv.height = H * 2; cv.addEventListener('click', e => { e.stopPropagation(); if (sec() - tap < 0.5) return; tap = sec(); taps += 1; try { w.__g.ev('triggerHaptic(8);sfxWoodThud()'); } catch (_) {} }); w.document.querySelector('#hubView').append(cv); seat = ''; }
        // 坐在窗框上面：名字和唱盤中間那塊空位，不擋風景、地名、客人。捲動區會切掉上半身，所以掛在外層
        const q = v.getBoundingClientRect(), o = cv.offsetParent ? cv.offsetParent.getBoundingClientRect() : { left: 0, top: 0 }, at = [q.left - o.left, q.top - o.top, q.width].join();
        if (at !== seat) { seat = at; const sw = Math.min(132, q.width * (q.width < 300 ? 0.37 : 0.42)), sh = sw * H / W; cv.style.cssText = `position:absolute!important;margin:0;flex:none;width:${sw}px;height:${sh}px;left:${q.left - o.left + q.width * 0.885 - sw}px;top:${q.top - o.top - sh + 4}px`; }
        const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H); const t = sec(); paint(c, cur, slow && t - tap > 3 ? 2.5 : t, t - tap);
      }, 50);
    }
  });
})().catch(e => { document.body.textContent = '載入失敗：' + e.message; });
