// 店貓（首頁風景窗上那隻）：五樣東西各有動作，點牠有反應。用到才下載；筆刷借 title.js 的 SHOWA_TITLE.pen，跟店門口那隻同一種畫法
// 座標 210×132，屁股在底邊；k＝點過之後幾秒（沒點過 99）。位置、買賣在 game.js 的 hubCatMount／openCatShop
(() => {
  'use strict';
  const K = '#29211f', P = '#eae3d0', R = '#ff7d6a', DR = '#b8392d', B = '#3d55c2', Y = '#f6c453', W = 210, H = 132, TAU = Math.PI * 2, KT = 3, KO = 4.2; // KT、KO＝毛線球、被爐點一下演幾秒
  let grp, blob, poly, box, disc, brush, put, c0 = null, taps = 0, gone = false; // gone＝貓出去走走了，只畫東西
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  // ---- 貓的零件 ----
  const head = (x, y, o = {}) => gone || put(x, y, o.rot || 0, o.s || 1, () => { // 原點＝臉中間；look [-1～1, -1～1]、shut 閉眼、wide 睜大
    grp(11); const e = o.wide ? 29 : 26, l = o.look || [0, 0];
    blob([[-20, 7], [-21, -8], [-19, -e], [-19, -e], [-7, -14], [7, -14], [19, -e], [19, -e], [22, -8], [20, 7], [10, 17], [-10, 17]], K);
    if (o.shut) [-9, 9].forEach(q => brush([[q - 5, -1], [q, 2], [q + 5, -1]], 2, P)); else [-9, 9].forEach(q => { const r = o.wide ? 6.4 : 5.2; disc(q, -1, r + 0.6, P, r); disc(q + l[0] * 2.2, -1 + l[1] * 2, r * 0.58, B, r * 0.72); disc(q + l[0] * 2.4, -1 + l[1] * 2.2, r * 0.27, K, r * 0.4); });
    [-15, 15].forEach(q => disc(q, 7, 4.2, R, 3.2)); brush([[-2.4, 6], [0, 8], [2.4, 6]], 2.4, R); [[-17, 5, -31, 2], [-17, 8, -30, 10], [17, 5, 31, 2], [17, 8, 30, 10]].forEach(p => brush([[p[0], p[1]], [p[2], p[3]]], 1.1, P, [0.8, 0.2]));
  });
  const collar = (x, y, w = 15) => { if (gone) return; blob([[x - w, y - 3], [x, y + 1], [x + w, y - 3], [x + w - 1, y + 2], [x, y + 6], [x - w + 1, y + 2]], R); disc(x, y + 5, 3.3, Y); };
  const paw = (x, y, r = 0) => gone || put(x, y, r, 1, () => { disc(0, 0, 7.5, K, 6); [-2.6, 1.6].forEach(q => brush([[q, 0], [q, 4.6]], 1.1, P)); });
  const tail = (p, w = 8) => gone || brush(p, w, K, [1, 0.8]);
  const sit = (x, y, t, o) => { // 坐著（原點＝屁股底下）
    if (gone) return; const s = Math.sin(t * 2) * 7; tail([[x - 16, y - 5], [x - 36, y - 2], [x - 46, y - 18], [x - 42 + s, y - 36]]);
    grp(12); blob([[x - 21, y], [x - 25, y - 20], [x - 15, y - 44], [x, y - 54], [x + 16, y - 44], [x + 24, y - 20], [x + 23, y], [x, y + 2]], K); brush([[x - 5, y - 3], [x - 6, y - 22]], 1.4, P); brush([[x + 7, y - 3], [x + 7, y - 22]], 1.4, P);
    head(x + 1, y - 66, o); collar(x + 1, y - 49);
  };
  const idle = t => { const q = t % 9; return { look: q < 3 ? [0.9, 0.2] : q < 6 ? [-0.9, 0.3] : [0, 0], shut: t % 3.7 < 0.14 }; };

  // ---- 每樣東西：f(t 秒, k 點過之後幾秒；沒點過是 99) ----
  const ROOM = {
    ''(t, k) { sit(118, 128, t, k < 1.6 ? { wide: true, look: [0, 0] } : idle(t)); },
    hako(t, k) { // 紙箱：躲著只露耳朵，偶爾探頭；點一下整顆頭彈出來
      const q = t % 8, peek = k < 2.2 ? 1.25 * sm(k / 0.14) * (1 - sm((k - 1.8) / 0.4)) + 0.05 : sm((q - 1) / 0.5) * (1 - sm((q - 6.4) / 0.5)), y = 92 - peek * 36;
      grp(20); poly([[66, 72], [158, 70], [152, 84], [72, 86]], '#8a5a34'); if (peek > 0.3 && !gone) { grp(22); blob([[92, 100], [95, y + 14], [112, y + 6], [129, y + 14], [132, 100]], K); } head(112, y, k < 2.2 ? { wide: true } : { look: [Math.sin(t * 0.9) > 0 ? 0.9 : -0.9, 0.2], shut: t % 3.3 < 0.14 }); if (peek > 0.8) collar(112, y + 19); if (peek > 0.55) { paw(92, 84); paw(132, 83); }
      grp(21); poly([[62, 80], [162, 78], [158, 129], [66, 130]], '#d09a5c'); brush([[62, 80], [112, 82], [162, 78]], 3.4, K, [1, 1]); brush([[62, 80], [66, 130], [112, 131], [158, 129], [162, 78]], 3.4, K, [1, 1]);
      poly([[62, 80], [44, 96], [50, 103], [65, 90]], '#e5b677'); brush([[62, 80], [44, 96], [50, 103], [65, 90]], 2.8, K, [1, 1]); poly([[162, 78], [180, 93], [175, 101], [160, 90]], '#b57f45'); brush([[162, 78], [180, 93], [175, 101], [160, 90]], 2.8, K, [1, 1]);
      box(102, 82, 20, 47, '#e9cf9f'); put(140, 110, -0.06, 1, () => { brush([[-9, 0], [0, -9], [9, 0]], 2.6, DR, [1, 1]); brush([[0, -8], [0, 9]], 2.6, DR, [1, 1]); });
    },
    zabuton(t, k) { // 坐墊：捲成一團睡；點一下抬頭看你，又睡回去
      const up = sm(k / 0.2) * (1 - sm((k - 1.8) / 0.5)), br = Math.sin(t * 1.7) * 1.6;
      grp(30); blob([[34, 116], [38, 106], [110, 101], [182, 106], [188, 116], [182, 128], [110, 131], [38, 128]], K); blob([[38, 116], [42, 109], [110, 104.5], [178, 109], [184, 116], [178, 125], [110, 128], [42, 125]], DR); for (let i = 0; i < 5; i++) disc(62 + i * 25, 117 + (i % 2) * 2, 4.4, P); [[36, 127], [185, 127]].forEach(([x, y]) => { disc(x, y, 5, Y); });
      if (gone) return; grp(31); blob([[62, 110], [56, 92 - br], [78, 74 - br], [112, 70 - br], [146, 80 - br], [158, 98], [150, 112], [106, 116]], K); brush([[84, 82 - br], [70, 96], [80, 110]], 1.5, P);
      head(140, 97 - up * 26, up > 0.5 ? { look: [0, 0], rot: 0 } : { shut: true, rot: 0.14 * (1 - up) }); tail([[62, 104], [64, 116], [92, 118], [118, 115 + Math.sin(t * 1.1) * 1.5]], 9);
      if (up < 0.1) [0, 1].forEach(i => { const u = (t * 0.32 + i * 0.5) % 1; grp(33 + i); put(168 + u * 16, 78 - u * 44, 0.1, 0.6 + u * 0.5, () => { brush([[-6, -6], [6, -6]], 3, P, [1, 1]); brush([[6, -6], [-6, 6]], 3, P, [1, 1]); brush([[-6, 6], [6, 6]], 3, P, [1, 1]); }); });
    },
    keito(t, k) { // 毛線球：趴著伸手撥球。點一下：壓低、撲過去抱住，再把球撥到另一邊、轉身跟過去（停在另一頭，不會倒著滑回來）
      const on = k < KT, flip = on ? taps % 2 === 0 : taps % 2 === 1; // flip＝整個畫面左右對調
      if (flip) { c0.save(); c0.translate(W, 0); c0.scale(-1, 1); }
      const q = gone ? 0 : (taps ? k - KT : t) % 3.4, blink = !on && t % 4.1 < 0.14;
      const u = Math.max(0, Math.min(1, (k - 0.55) / 0.45)), crouch = on ? sm(k / 0.18) * (1 - sm((k - 0.5) / 0.1)) : 0, held = on ? sm((k - 0.95) / 0.1) * (1 - sm((k - 1.75) / 0.12)) : 0, turn = on ? sm((k - 1.85) / 0.6) : 0;
      const cx = on ? 84 + u * 42 : 84, air = on ? Math.sin(u * Math.PI) * 26 + Math.sin(turn * Math.PI) * 9 : 0, rot = on ? -0.3 * Math.cos(u * Math.PI) * Math.min(1, u * 5, (1 - u) * 5) : 0;
      const v = Math.cos(turn * Math.PI), face = v < 0 ? -1 : 1, mid = turn > 0 && turn < 1, fr = 1 - Math.abs(v); // mid＝轉身中：正面畫法，不壓扁
      const hit = on ? 0 : sm((q - 0.5) / 0.1) * (1 - sm((q - 0.75) / 0.4)), lift = on ? 0 : sm(q / 0.35) * (1 - sm((q - 0.45) / 0.12)), away = on ? 0 : sm((q - 0.55) / 0.5) * (1 - sm((q - 1.3) / 1));
      const bx = on ? 142 + 40 * sm((k - 0.05) / 0.42) - held * 8 + held * Math.sin(k * 24) * 2 - 114 * sm((k - 1.75) / 0.8) : 142 + away * 20, end = on ? 12 + 186 * sm((k - 1.9) / 1) : 12;
      brush([[bx, 125], [bx + (end - bx) * 0.3, 128], [bx + (end - bx) * 0.7, 126], [end, 124]], 2.6, R, [1, 1]);
      const wig = crouch * Math.sin(k * 34) * 2.4, low = crouch * 5, reach = u > 0 && u < 1 ? 1 : held, dx = (bx - cx) * (face < 0 ? -1 : 1);
      if (!gone && mid) { const hw = 24 + 12 * (1 - fr), m = (f, s) => f * fr + s * v;
        c0.save(); c0.translate(cx, 126 - air); tail([[m(4, -30), -20], [m(22, -47), -28], [m(31, -51), -46], [m(26, -43), -60]]);
        grp(41); blob([[-hw, 0], [-hw - 1, -20], [-hw * 0.55, -34], [hw * 0.55, -34], [hw + 1, -20], [hw, 0]], K); paw(m(-9, 18), -3); paw(m(9, 36), -3);
        head(v * 26, -31 - fr * 9, { look: [v * 0.9, 0.7], wide: true }); collar(v * 24, -15 - fr * 8, 12); c0.restore(); }
      else if (!gone) { c0.save(); c0.translate(cx, 126 - air); c0.scale(face, 1); c0.rotate(rot); // 從這裡起 0,0＝貓的腳下，臉朝右
      tail([[-30, -20 + low], [-47, -28], [-51, -46 + Math.sin(t * 2.4) * 4], [-43 + wig * 2, -60]]);
      grp(41); blob([[-36, 0], [-41 + wig, -21], [-25 + wig, -37 + low * 0.3], [0, -29 + low], [26, -19 + low], [31, 0]], K); brush([[-20, -2], [-24, -16]], 1.4, P);
      paw(18, -3);
      head(26, -31 + low + held * 5, { look: on && turn > 0.5 ? [0.9, 0.6] : [0.9, 0.7], wide: on && k < 2.4, shut: blink, rot: held * 0.14 });
      // 手臂連著肩膀：平常伸手撥，撲的時候往前伸，抱住時搭在球上
      const tx = on ? 38 + reach * Math.min(14, Math.max(0, dx - 50)) : 38 + hit * 9, ty = on ? -4 - reach * 14 : -4 - lift * 18 - hit * 5;
      brush([[16, -14 + low], [27, -9 - lift * 7 - reach * 5], [tx, ty]], 11.5, K, [1, 1]); paw(tx, ty, lift * -0.5 + hit * 0.3);
      c0.restore(); }
      put(bx, 108.5, bx / 17, 1, () => { grp(42); disc(0, 0, 17.5, K); disc(0, 0, 15, R); [[-12, -6, 0, -11, 12, -5], [-14, 2, 0, -3, 14, 3], [-10, 10, 2, 5, 12, 10]].forEach(z => brush([[z[0], z[1]], [z[2], z[3]], [z[4], z[5]]], 2, DR, [1, 1])); [[-6, -12, -2, 0, -7, 12], [5, -13, 9, 0, 4, 13]].forEach(z => brush([[z[0], z[1]], [z[2], z[3]], [z[4], z[5]]], 2, '#ffc3b6', [1, 1])); });
      if (held > 0.3) paw(bx - 9, 101, 0.4);
      if (flip) c0.restore();
    },
    hachi(t, k) { // 金魚缸：眼睛跟著魚；點一下搭著缸口撈兩下，魚被撥得跳出來又掉回去
      const on = k < 2.5, jump = Math.max(0, Math.min(1, (k - 1.25) / 0.75)), air = on && jump > 0 && jump < 1, scare = on && !air;
      const a = scare ? t * 6 : t * 1.3, dir = air ? 1 : -Math.sin(a) >= 0 ? 1 : -1;
      const fx = air ? 138 + jump * 22 : 150 + Math.cos(a) * (scare ? 15 : 19), fy = air ? 92 - Math.sin(jump * Math.PI) * 66 : 100 + Math.sin(a * 1.7) * 6;
      const reach = on ? sm(k / 0.28) * (1 - sm((k - 1.6) / 0.4)) : 0, scoop = on && k > 0.28 && k < 1.3 ? Math.sin((k - 0.28) / 1.02 * TAU * 2) : 0, flick = on ? sm((k - 1.2) / 0.14) * (1 - sm((k - 1.5) / 0.3)) : 0;
      const bx = 78 + reach * 7; // 身體往缸邊靠
      sit(bx, 128, t, { look: [(fx - 100) / 50, (fy - 74) / 34].map(v => Math.max(-1, Math.min(1, v))), wide: on, shut: !on && t % 4.3 < 0.14, rot: reach * 0.1 });
      grp(50); disc(150, 97, 37, K, 32); disc(150, 97, 34, '#cfe6ea', 29); blob([[117, 92], [132, 89 + scoop * 2], [150, 92], [168, 89 - scoop * 2], [183, 92], [180, 112], [166, 124], [150, 126], [134, 124], [120, 112]], '#5fa9c4');
      brush([[133, 124], [129, 110], [135, 100]], 3.4, '#3f8a66'); brush([[139, 125], [142, 114], [138, 106]], 3, '#3f8a66'); [[162, 121], [170, 118], [154, 123]].forEach(q => disc(q[0], q[1], 3.4, P, 2.4));
      const fish = () => put(fx, fy, air ? -1.1 + jump * 2.2 : 0, 1, () => { const wag = Math.sin(t * (on ? 26 : 8)) * 2; grp(51); blob([[-9 * dir, 0], [-19 * dir, -7 + wag], [-16 * dir, wag], [-19 * dir, 7 + wag]], R); disc(0, 0, 10, DR, 6.6); disc(5 * dir, -1.5, 2, P); disc(5.4 * dir, -1.5, 1, K); });
      if (!air) fish();
      // 手：肩膀 → 手肘靠在缸口 → 前掌在水裡左右撥
      const px = 112 + reach * 24 + scoop * 6 - flick * 2, py = 104 - Math.sin(Math.min(1, reach) * Math.PI) * 26 - reach * 18 - flick * 22, ex = 104 + reach * 15, ey = 96 - reach * 32;
      if (reach > 0.02) { grp(53); brush([[bx + 14, 90], [ex - 5, ey + 8], [ex + 4, ey - 1], [px, py - 3]], 12.5, K, [1, 1]); paw(px, py, -0.25 + scoop * 0.3 - flick * 0.5); }
      grp(52); brush([[127, 69], [150, 66], [173, 69]], 5.5, K, [1, 1]); brush([[124, 82], [121, 96], [126, 110]], 3.6, P, [0.5, 0.5]);
      if (reach > 0.3) brush([[bx + 22, 84], [ex, ey + 2], [ex + 9, ey + 4]], 12, K, [1, 1]); // 手肘在缸口外面
      if (air) fish();
      const s1 = on ? [0.45, 0.95, 1.25, 2].map(q => (k - q) / 0.42).find(u => u > 0 && u < 1) : 0; if (s1) for (let i = 0; i < 5; i++) { const d = (i - 2) * (7 + s1 * 9); disc(148 + d, 74 - Math.sin(s1 * Math.PI) * (16 - Math.abs(i - 2) * 3) + s1 * 6, 2.8 - s1, '#9fcbd8'); }
    },
    kotatsu(t, k) { // 被爐：平常只露一顆頭。點一下：整隻爬出來看你 → 轉身鑽進去（屁股最後）→ 棉被底下一團移到另一邊 → 掀開探頭
      const on = k < KO, odd = taps % 2 === 1, A = odd ? 154 : 66, Z = odd ? 66 : 154, hx = on && k < 2.85 ? A : odd ? 66 : 154;
      const out = on ? sm((k - 0.1) / 0.45) : 0, go = on ? sm((k - 1.75) / 0.85) : 0, run = on ? sm((k - 2.7) / 0.75) : 0, peek = on ? sm((k - 3.65) / 0.4) : 1;
      const open = !on ? 0 : k < 2 ? out : k < 2.85 ? 1 - sm((k - 2.6) / 0.2) : sm((k - 3.35) / 0.2) * (1 - sm((k - 4) / 0.2)), shake = on && run > 0.02 && run < 0.98 ? Math.sin(k * 40) * 1.4 : 0;
      grp(60); blob([[26, 128], [38, 92], [56, 74], [110, 70], [164, 74], [180, 92], [194, 128], [110, 131]], K); blob([[30, 126], [41, 94], [58, 77], [110, 73], [162, 77], [177, 94], [190, 126], [110, 128]], B);
      [[52, 90], [82, 96], [112, 90], [142, 96], [168, 92], [46, 112], [76, 118], [144, 118], [174, 114]].forEach(([x, y]) => { disc(x, y, 5, P); disc(x, y, 2, R); });
      if (run > 0.01 && run < 0.99) { const x = A + (Z - A) * run, y = 88 + Math.abs(Math.sin(k * 14)) * 4; grp(64); blob([[x - 36, 128], [x - 27, y + 14], [x, y], [x + 27, y + 14], [x + 36, 128]], K); blob([[x - 32, 127], [x - 24, y + 16], [x, y + 4], [x + 24, y + 16], [x + 32, 127]], '#5a70d6'); disc(x - 9, y + 20, 5, P); disc(x - 9, y + 20, 2, R); disc(x + 11, y + 27, 5, P); disc(x + 11, y + 27, 2, R); }
      put(shake, -Math.abs(shake) * 0.7, 0, 1, () => {
        box(40, 62, 140, 11, K); box(43, 64.5, 134, 6, '#c67a35');
        [[98, 53], [116, 53], [107, 41]].forEach(([x, y]) => { disc(x, y, 10, K, 8.8); disc(x, y, 7.8, '#f09a2c', 6.6); brush([[x - 2, y - 5], [x + 2, y - 7]], 2.4, '#3f8a66', [1, 1]); });
      });
      const hem = h => brush([[hx - 32, 130], [hx - 20, 122 - h], [hx, 126 - h * 1.3], [hx + 20, 122 - h], [hx + 32, 130]], 6.5, P, [1, 1]);
      if (open > 0.04) { const h = open * 46; grp(65); blob([[hx - 33, 130], [hx - 28, 128 - h * 0.7], [hx, 128 - h], [hx + 28, 128 - h * 0.7], [hx + 33, 130]], K); blob([[hx - 29, 129], [hx - 24, 128 - h * 0.62], [hx, 130 - h * 0.92], [hx + 24, 128 - h * 0.62], [hx + 29, 129]], '#e0762f'); } // 掀開：裡面是暖爐的光
      if (on && k >= 2.85 && peek < 1) { // 從另一邊掀開：先看到一雙眼睛，再整顆頭出來
        if (open > 0.5 && peek < 0.05) [-8, 8].forEach(q => { disc(hx + q, 112, 5, P); disc(hx + q, 112, 2.4, K); });
        else if (peek >= 0.05) { c0.save(); c0.beginPath(); c0.rect(0, 0, W, 131); c0.clip(); put(hx, 128, 0, 0.6 + peek * 0.4, () => { grp(62); blob([[-30, 1], [-24, -24], [0, -31], [24, -24], [30, 1]], K); head(0, -22, { wide: true }); }); c0.restore(); }
        if (open > 0.04) hem(open * 30); return;
      }
      if (on && k >= 2.85) { hem(0); head(hx, 106, { wide: true }); paw(hx - 15, 124); paw(hx + 15, 124); return; }
      if (on && k >= 1.75) { // 背對著鑽進去：越裡面越小，尾巴最後進去
        if (go < 0.98) { const wob = Math.sin(k * 20) * 3 * (1 - go); put(hx + wob, 128 - go * 4, 0, 1 - go * 0.5, () => {
          grp(66); blob([[-24, 0], [-28, -18], [-18, -40], [0, -46], [18, -40], [28, -18], [24, 0]], K); [[-15, -1], [15, -1]].forEach(([x, y]) => { disc(x, y - 3, 7.5, K, 6); disc(x, y - 2, 3, R); });
          brush([[-17, -28], [-20, -16], [-14, -9]], 1.4, P); brush([[17, -28], [20, -16], [14, -9]], 1.4, P); tail([[0, -24], [7 + wob * 2, -46], [-3 - wob * 2, -62], [6, -74]], 8); }); }
        hem(open * 30); if (go > 0.9 && open < 0.1) hem(0); return;
      }
      if (on) { hem(open * 30); c0.save(); c0.beginPath(); c0.rect(0, 0, W, 131); c0.clip(); sit(hx, 128 + (1 - out) * 44, t, { look: k > 1.3 ? [odd ? -0.9 : 0.9, 0.7] : [0, 0], wide: k < 0.5, shut: k > 0.95 && k < 1.1 }); c0.restore(); return; }
      if (gone) { hem(0); return; } grp(62); blob([[hx - 30, 129], [hx - 24, 104], [hx, 97], [hx + 24, 104], [hx + 30, 129]], K); head(hx, 106, { shut: t % 6 < 3.4, look: [0, 0.2] }); grp(63); hem(0); paw(hx - 15, 124); paw(hx + 15, 124);
    }
  };
  // 每樣東西（含動作）會畫到的範圍：擺位置、點得到的地方都照這個
  const BOX = { '': [66, 32, 148, 132], hako: [40, 16, 184, 132], zabuton: [28, 32, 196, 132], keito: [4, 30, 206, 132], hachi: [28, 16, 190, 132], kotatsu: [22, 28, 198, 132] };
  // ---- 出去走走（2027-01-02）：跳下位子 → 走到左邊 → 做一件事 → 走回來跳上去。0,0＝腳下，臉朝右 ----
  const ACT = { wash: 3.8, stretch: 2.8, moth: 4.2 }, HOP = 0.5, PACE = 36, TURN = 0.7;
  const WALK = {
    turn(t, v) { // 真的轉過來：v -1 朝左、0 正對你、1 朝右。頭維持原大小、從一邊移到另一邊，身體變窄、尾巴繞到後面、四隻腳踩小步（別再整張壓扁翻面，會像紙片）
      const a = Math.abs(v), fr = 1 - a, mix = (f, s) => f * fr + s * v, st = Math.sin(v * Math.PI * 1.5) * fr, hw = 19 + 13 * a;
      tail([[mix(3, -29), -30], [mix(17, -43), -40], [mix(27, -47), -58 + Math.sin(t * 3) * 3], [mix(24, -38), -72]]);
      grp(81); [[-12, -25, 1], [12, -16, -1], [8, 13, 1], [-8, 21, -1]].forEach(([f, s, d]) => { const x = mix(f, s), up = Math.max(0, st * d) * 5; brush([[x, -22], [x, -12], [x, -3 - up]], 9.5, K, [1, 1]); disc(x + v * 2, -3.4 - up, 5.4, K, 4); });
      grp(82); blob([[-hw, -22], [-hw, -37], [-hw * 0.45, -43], [hw * 0.45, -43], [hw, -37], [hw, -22], [hw * 0.5, -14], [-hw * 0.5, -14]], K); brush([[v * -17, -21], [v * -21, -33]], 1.4, P);
      head(v * 32, -49 - fr * 3, { s: 0.94, look: [v * 0.9, 0.2 + fr * 0.3], shut: t % 3.3 < 0.13 }); collar(v * 29, -34 - fr * 1.5, 11 + fr * 3);
    },
    walk(t, u) { // u＝步伐；0 是站著
      const bob = Math.abs(Math.sin(u)) * 1.6;
      tail([[-29, -32], [-43, -38], [-47, -56 + Math.sin(t * 3) * 3], [-38, -68]]);
      grp(81); [[-25, 0], [-16, Math.PI], [13, Math.PI * 0.6], [21, Math.PI * 1.6]].forEach(([x, p]) => { const s = u ? Math.sin(u + p) * 8 : 0, up = u ? Math.max(0, Math.cos(u + p)) * 5 : 0; brush([[x, -22 - bob], [x + s * 0.3, -12], [x + s, -3 - up]], 9.5, K, [1, 1]); disc(x + s + 2, -3.4 - up, 5.4, K, 4); });
      grp(82); blob([[-33, -22 - bob], [-32, -37 - bob], [-14, -42 - bob], [8, -39 - bob], [27, -42 - bob], [31, -25 - bob], [16, -15 - bob], [-16, -15 - bob]], K); brush([[-17, -21 - bob], [-21, -33 - bob]], 1.4, P);
      head(32, -49 - bob, { s: 0.94, look: [0.9, 0.2], shut: t % 3.3 < 0.13 }); collar(29, -34 - bob, 11);
    },
    leap(t, u) { // u 0～1
      const a = (u - 0.5) * 0.7; c0.save(); c0.translate(0, -24); c0.rotate(a); c0.translate(0, 24);
      tail([[-30, -28], [-46, -32], [-58, -42], [-64, -38]]); grp(83); brush([[-22, -24], [-34, -15], [-44, -12]], 10, K, [1, 1]); brush([[18, -24], [32, -18], [44, -22]], 10, K, [1, 1]);
      blob([[-35, -24], [-29, -38], [-8, -41], [14, -40], [29, -34], [27, -19], [6, -15], [-20, -15]], K); paw(44, -21, -0.6); head(31, -44, { s: 0.94, wide: true, look: [0.9, 0.4] }); c0.restore();
    },
    wash(t, u) { // 坐下來舔手、抹臉
      const on = sm((u - 0.4) / 0.3) * (1 - sm((u - 3.2) / 0.3)), m = Math.sin(u * 7.5) * on;
      sit(0, 0, t * 0.6, { shut: on > 0.4, rot: on * (0.1 + m * 0.07), look: [0.4, 0.2] });
      if (on > 0.02) { grp(84); brush([[12, -34], [27, -40], [17 + m * 4, -34 - on * (20 + m * 7)]], 10.5, K, [1, 1]); paw(16 + m * 4, -35 - on * (22 + m * 7), -0.5); }
    },
    stretch(t, u) { // 前腳往前伸、屁股翹高
      const d = sm(u / 0.6) * (1 - sm((u - 2.2) / 0.5)), q = Math.sin(u * 30) * 0.7 * (d > 0.9 ? 1 : 0);
      tail([[-29, -32 - d * 3], [-41, -46], [-43 + q, -62 - d * 5], [-33 + q * 2, -73 - d * 5]]);
      grp(85); [-25, -16].forEach(x => { brush([[x, -24], [x - 1, -12], [x, -3]], 9.5, K, [1, 1]); disc(x + 2, -3.4, 5.4, K, 4); });
      [13, 21].forEach(x => { brush([[x, -24 + d * 9], [x + 2 + d * 12, -12 + d * 4], [x + d * 27, -4]], 9.5, K, [1, 1]); disc(x + 2 + d * 27, -3.6, 5.4, K, 4); });
      blob([[-33, -22], [-33, -38 - d * 4], [-16, -42 - d * 2], [6, -39 + d * 12], [27, -42 + d * 21], [31, -25 + d * 14], [14, -15 + d * 6], [-16, -16 - d * 3]], K);
      head(32 + d * 7, -49 + d * 25, { s: 0.94, shut: d > 0.5, look: [0.9, 0.2], rot: -d * 0.12 });
    },
    moth(t, u) { // 蝴蝶飛過來：抬頭看、壓低、往上撲，沒撲到
      const j = Math.max(0, Math.min(1, (u - 1.75) / 0.6)), up = Math.sin(j * Math.PI), low = sm((u - 1.3) / 0.25) * (1 - sm((u - 1.72) / 0.08)), fled = sm((u - 1.95) / 1.1), come = sm(u / 0.9);
      const mx = 62 - come * 44 + Math.sin(u * 3.1) * 9 - fled * 62, my = -124 + come * 16 + Math.sin(u * 5) * 5 - fled * 34;
      c0.save(); c0.translate(0, -up * 24); sit(0, 0, t, { wide: u > 0.5, look: [Math.max(-1, Math.min(1, mx / 30)), -1], rot: low * Math.sin(u * 40) * 0.03 });
      if (up > 0.12) [-1, 1].forEach(s => { grp(86 + s); brush([[s * 12, -38], [s * 29, -46 - up * 6], [s * 33, -46 - up * 42]], 10.5, K, [1, 1]); paw(s * 33, -48 - up * 42, s * 0.2); });
      c0.restore();
      if (fled < 0.98) { const f = 0.35 + Math.abs(Math.sin(u * 15)) * 0.65; grp(89); put(mx, my, 0.3, 1, () => { [-1, 1].forEach(s => { blob([[0, -1], [s * 5 * f, -11], [s * 14 * f, -11], [s * 14 * f, -1], [s * 9 * f, 1], [s * 10 * f, 9], [s * 4 * f, 9]], K); blob([[s, -1], [s * 6 * f, -8.5], [s * 11.5 * f, -8.5], [s * 11.5 * f, -2], [s * 3 * f, 0]], R); disc(s * 6 * f, 4.5, 2.6, Y, 2.2); }); brush([[0, -6], [0, 7]], 2.6, K, [1, 1]); }); }
    },
    look(t, u) { sit(0, 0, t, { wide: true, look: [0, 0] }); }
  };
  // 走一趟：d＝要走多遠（跟貓同一種單位）、s＝出門幾秒 → 在哪、什麼姿勢；回到位子是 null
  function trip(d, act, s) {
    const h = Math.min(24, d / 2), w = (d - h) / PACE;
    if (s < HOP) return { x: h * s / HOP, air: Math.sin(s / HOP * Math.PI) * 20, pose: 'leap', u: s / HOP, face: -1 };
    if ((s -= HOP) < w) return { x: h + s * PACE, air: 0, pose: 'walk', u: 0.01 + s * 9, face: -1 };
    const sits = act !== 'stretch', from = sits ? 0 : -1, span = -from + 1, turn = (a, b, q) => ({ x: d, air: 0, pose: 'turn', u: a + (b - a) * sm(q), face: 1 }); // 坐著做的事臉朝你：先轉正，做完再從正面轉出去
    s -= w; if (sits) { if (s < TURN / 2) return turn(-1, 0, s / TURN * 2); s -= TURN / 2; }
    if (s < ACT[act]) return { x: d, air: 0, pose: act, u: s, face: -1 };
    const T2 = TURN * span / 2; if ((s -= ACT[act]) < T2) return turn(from, 1, s / T2);
    if ((s -= T2) < w) return { x: d - s * PACE, air: 0, pose: 'walk', u: 0.01 + s * 9, face: 1 };
    if ((s -= w) < HOP) return { x: h * (1 - s / HOP), air: Math.sin(s / HOP * Math.PI) * 20, pose: 'leap', u: s / HOP, face: 1 };
    return null;
  }
  const ROAM = { W: 160, H: 156, half: 60, tall: 84, acts: Object.keys(ACT), trip, // half、tall＝走路時佔的半寬和高；撲蝴蝶要整個 H
    draw(c, t, p) { c0 = c; gone = false; window.SHOWA_TITLE.pen(c, 0.5, q => { ({ grp, blob, poly, box, disc, brush, put } = q); c.save(); c.translate(80, 153 - p.air); c.scale(p.face, 1); WALK[p.pose](t, p.u); c.restore(); }); } };
  window.SHOWA_CAT = { ROAM, // busy：演完才能再點，不然會跳一格
    W, H, BOX, busy: { keito: KT, kotatsu: KO }, price: { hako: 500, zabuton: 600, keito: 800, hachi: 1200, kotatsu: 1500 },
    draw(c, id, t, k = 99, n = 0, away = false) { c0 = c; taps = n; gone = away; if (away) k = 99; window.SHOWA_TITLE.pen(c, 0.5, q => { ({ grp, blob, poly, box, disc, brush, put } = q); (ROOM[id] || ROOM[''])(t, k); }); }
  };
})();
