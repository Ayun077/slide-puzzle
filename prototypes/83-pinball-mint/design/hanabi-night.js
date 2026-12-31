// 花火一場（2027-01-01）：天上不放圖案，只有花火。引擎用遊戲的 ../hanabi.js，載入時改三件事：夜更暗、火花細而密、整片天都用上
(async () => {
  'use strict';
  let src = await (await fetch('./hanabi-woodcut.js')).text();
  const cut = (a, b, n = 1) => { if (src.split(a).length !== n + 1) throw new Error('hanabi.js 改過了，這裡要跟著改：' + a.slice(0, 50)); src = src.split(a).join(b); };
  // 火花：fine 的不縮量不加粗；一次最多 8000 根
  cut("    o = o.pts ? {", "    o = o.fine ? o : o.pts ? {");
  cut("const MAX = 340,", "const MAX = 8000,");
  cut("if (!(GL && GL.ok) && o.n > 60) o = { ...o, n: Math.round(o.n * 0.45), w: o.w * 1.3 };", "if (!(GL && GL.ok) && o.n > 60) o = { ...o, n: Math.min(260, Math.round(o.n * 0.45)), w: o.w * 1.6 };");
  // 筆觸：頭亮、尾巴收進暗紅；兩端都收尖
  cut("* w * .5 * (1. - b.x / 3.4) * b.y; }", "* w * .5 * (b.x < .5 ? .5 : 1.15 - b.x / 2.9) * b.y; vc = mix(vc, vec3(.30, .10, .12), b.x * .2); }");
  // 夜：沒有花火時只剩剪影和燈，炸開才看得到河岸
  cut("sky = L ? VU : '#2b3b8f', low = L ? '#5a70d8' : '#3247a6'", "sky = L ? '#232f78' : '#0e1230', low = L ? '#2c3b8f' : '#141a40'");
  cut("L ? '#2b3b8f' : '#202c70'", "L ? '#1a2460' : '#0a0d24'"); cut("L ? '#2f45a4' : '#1f2a68'", "L ? '#1b2566' : '#0a0e28'");
  cut("const red = L ? '#e0503f' : VR", "const red = L ? '#a83428' : '#43191c'"); cut("rect(x, cx - w * 0.32, y - 25, w * 0.64, 27, VK, 0, i + 9);", "rect(x, cx - w * 0.32, y - 25, w * 0.64, 27, '#0b0c1c', 0, i + 9);");
  cut("[cx + w * 0.76, y - 20]], VR, 2.4", "[cx + w * 0.76, y - 20]], L ? '#8e2c24' : '#2c1420', 2.4");
  cut("L ? smock[i % 6] : ['#a84f49', '#a58238', '#9d9788', '#3b509c', '#7a2b25', '#547560'][i % 6]", "L ? ['#8a3f3c', '#8a6b30', '#837e74', '#32437f', '#6b2622', '#465f50'][i % 6] : ['#241722', '#23202a', '#262632', '#171c3c', '#20131c', '#182028'][i % 6]");
  cut("obi = [VK, VR, VU, VY, VP, VK][i % 6]", "obi = L ? [VK, '#7a2822', '#26367f', '#a88436', '#9a9488', VK][i % 6] : '#12121f'");
  cut("rect(x, a - 4.5 * s, b + 3 * s, 9 * s, 9 * s, '#e8b48c', 0, i);", "rect(x, a - 4.5 * s, b + 3 * s, 9 * s, 9 * s, L ? '#b98a6c' : '#3a2a30', 0, i);");
  cut("if (i % 4 === 1) rect(x, a - 11 * s, b - 11 * s, 22 * s, 5 * s, VP, 0, i);", "if (i % 4 === 1) rect(x, a - 11 * s, b - 11 * s, 22 * s, 5 * s, L ? '#a8a294' : '#2a2a3a', 0, i);");
  cut("round(x, a + 26 * s, b - 14 * s, 11 * s, 11 * s, VP, 2.4, i); round(x, a + 26 * s, b - 14 * s, 5.6 * s, 5.6 * s, VS, 0, i);", "round(x, a + 26 * s, b - 14 * s, 11 * s, 11 * s, L ? '#a8a294' : '#2a2a3a', 2.4, i); round(x, a + 26 * s, b - 14 * s, 5.6 * s, 5.6 * s, L ? '#a34a40' : '#3a1c26', 0, i);");
  cut("L ? '#c79a5b' : '#7d6448'", "L ? '#5c4a45' : '#181522'");
  cut("cut(x, a + 3 * s, b - 22 * s, a + 17 * s, b - 27 * s, 3, 2, VS); dot(x, a + 17 * s, b - 27 * s, 3.4 * s, VS);", "cut(x, a + 3 * s, b - 22 * s, a + 17 * s, b - 27 * s, 3, 2, L ? '#b0574c' : '#3a1c26'); dot(x, a + 17 * s, b - 27 * s, 3.4 * s, L ? '#b0574c' : '#3a1c26');");
  { const i = src.indexOf("    { const a = 322, b = by + 40;"), j = src.indexOf("    [[14, 1], [56, 4]"); if (i < 0 || j < i) throw new Error('麵攤那段改過了'); src = src.slice(0, i) + src.slice(j); } // 前景不要一攤最亮的
  // 倒影：一大把細橫筆，跟著花火的顏色碎開
  cut("    if (falls > 0) { falls -= dt;", `    for (const b of bursts) { if (!b.fine || !b.lum) continue; const u = b.t / b.life; if (u >= 1) continue; const col = (b.cols.find(q => u < q[0]) || b.cols[b.cols.length - 1])[1], f = Math.min(1, b.t * 3) * (1 - u), tk = Math.floor(now * 9);
      const N = b.R < 90 ? 7 : 90; for (let i = 0; i < N; i++) { const v = Math.pow((i + hsh(b.x * 1.3 + b.y + i)) / N, 0.8), r1 = hsh(i * 3.7 + tk), r2 = hsh(i * 1.9 + tk * 0.37 + b.x); if (r1 > 0.35 + f * 0.6) continue; const w = (5 + 26 * r2) * (0.5 + v), x = b.x + (r2 - 0.5) * b.R * (1.9 - v * 0.7), y = wy + 4 + v * (by - wy + 8); cut(c, x - w / 2, y, x, y, 0.2, 0.9 + v * 1.3, col); cut(c, x, y, x + w / 2, y, 0.9 + v * 1.3, 0.2, col); } }
    if (falls > 0) { falls -= dt;`);
  cut("bursts.filter(b => b.R >= 40 && !b.fan)", "bursts.filter(b => b.R >= 40 && !b.fan && !b.fine)");
  cut("if (o.R > 45 && !o.fan) smoke.push", "if (o.R > 45 && !o.fan && !o.fine) smoke.push");
  cut("[a + 62, b - 18]], VS, 2.4, 71)", "[a + 62, b - 18]], L ? '#b0493c' : '#4a1f22', 2.4, 71)");
  cut("a + w, b, 2.6 + (b - wy) * 0.02, 0.4, i % 5 ? low : VP)", "a + w, b, 2.6 + (b - wy) * 0.02, 0.4, low)"); cut("a + w * 0.4, b + 1, 0.4, 2.6 + (b - wy) * 0.02, i % 5 ? low : VP)", "a + w * 0.4, b + 1, 0.4, 2.6 + (b - wy) * 0.02, low)");
  cut("let j = 1; j < 9; j++) { const q = P2(Math.max(0, u - j * 0.022)); cut(c, q[0], q[1], a[0], a[1], 4 - j * 0.45, 4.4 - j * 0.45,", "let j = 1; j < 9; j++) { const q = P2(Math.max(0, u - j * 0.05)); cut(c, q[0], q[1], a[0], a[1], 2.2 - j * 0.24, 2.4 - j * 0.24,");
  cut("for (const b of bursts) { b.t += dt; if (b.t < 0.07) dot(", "for (const b of bursts) { b.t += dt; if (b.t < 0.05 && !b.fine) dot(");
  cut("light - dt * (light > 0.7 ? 1.1 : 0.42)", "light - dt * (light > 0.7 ? 0.9 : 0.26)");
  // 節目：暗 → 一發 → 靜 → 對開 → 千輪 → 停 → 滿天垂金
  cut('  function perform(id, ev) {', `  function perform(id, ev, night) {
    if (night) {
      jobs = []; show = { t: 0, end: 22.5, ev }; const h = waterY() + EX, Y = q => 0 - EX + h * q, z = Math.min(1.15, h / 560);
      const G = [[0.05, PAPER], [0.42, GOLD], [0.72, AMBER], [1, EMBER]], one = { fine: 1, k: 2, g: 34, life: 3.6, trail: 0.62, w: 1.9 };
      const shell = (x, y, R, cols, core, m = 1) => { puff({ ...one, x, y, R, n: Math.round(620 * m), cols, lum: 0.9 }); puff({ ...one, x, y, R: R * 0.62, n: Math.round(260 * m), life: 3.1, trail: 0.4, cols: core[0] }); puff({ ...one, x, y, R: R * 0.32, n: Math.round(110 * m), life: 2.8, trail: 0.3, cols: core[1] }); boom(0.75); };
      const kamuro = (x, y, R, n) => { puff({ fine: 1, x, y, R, n, k: 1.75, g: 88 * z, life: 6.4, trail: 1.7, w: 1.75, tw: 1, glit: 1, cols: G, lum: 1.1 }); boom(1); at(1.9, () => crackle(2.6)); };
      const stars = (x, y, R, cols, n) => puff({ fine: 1, x, y, R, n, k: 3, g: 18, life: 2.1, trail: 0.3, w: 2.1, cols, lum: 0.45 });
      send(0.9, 195, Y(0.36), (x, y) => shell(x, y, 172 * z, [[0.06, PAPER], [0.44, GOLD], [0.8, RED], [1, EMBER]], [[[0.1, PAPER], [1, BLUE]], [[1, PAPER]]]));
      send(5, 112, Y(0.42), (x, y) => shell(x, y, 118 * z, [[0.08, PAPER], [0.5, BLUE], [1, PAPER]], [[[1, GOLD]], [[1, RED]]], 0.75));
      send(5.35, 284, Y(0.27), (x, y) => shell(x, y, 128 * z, [[0.08, PAPER], [0.5, RED], [1, GOLD]], [[[1, PAPER]], [[1, BLUE]]], 0.8));
      at(8.6, () => whistle()); for (let i = 0; i < 40; i++) { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / 40); at(9 + i * 0.026 + hsh(i) * 0.3, () => { stars(195 + Math.cos(a) * d * 178, Y(0.36) + Math.sin(a) * d * 205 * z, (44 + hsh(i + 4) * 26) * z, [[0.2, PAPER], [1, [GOLD, PAPER, RED, GOLD, BLUE][i % 5]]], 90); if (i % 4 === 0) boom(0.18); }); }
      send(12.2, 195, Y(0.24), (x, y) => kamuro(x, y, 215 * z, 1500)); send(13.1, 62, Y(0.36), (x, y) => kamuro(x, y, 150 * z, 700)); send(13.35, 330, Y(0.33), (x, y) => kamuro(x, y, 155 * z, 700)); return;
    }`);
  cut('  return { perform, destroy,', '  return { stop() { if (show) show.t = show.end; jobs = []; shells = []; }, get at() { return show ? show.t : -1; }, perform, destroy,');
  new Function(src)();
  const $ = id => document.getElementById(id), app = $('app'); let ac = null, busy = false;
  const E = window.SHOWA_HANABI.create($('stage'), { tip: 50, word: '', still: matchMedia('(prefers-reduced-motion: reduce)').matches, sound: () => ac && { ac, vol: 0.5 } });
  function go() { if (busy) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) {} busy = true; app.classList.add('show'); E.perform('kiku', { end: () => { busy = false; app.classList.remove('show'); } }, 1); }
  $('go').onclick = go; $('back').onclick = () => E.stop(); window.__night = { E, go, busy: () => busy };
})().catch(e => { console.error(e); document.getElementById('go').textContent = '載不到，請重新整理'; });
