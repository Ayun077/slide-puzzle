// 花火模子試玩：引擎直接用遊戲的 ../hanabi.js，載入時補一種「最後一發炸成圖案」，不改遊戲本體
(async () => {
  'use strict';
  let src = await (await fetch('../hanabi.js?v=1')).text();
  const cut = (a, b) => { if (src.split(a).length !== 2) throw new Error('hanabi.js 改過了，這裡要跟著改：' + a.slice(0, 40)); src = src.replace(a, () => b); };
  cut('  function crown(x, y, R) {', `  function pic(x, y, R, L) { // 模子：一種顏色一批火花，全部同時炸開才會對齊
    L.forEach(([col, pts], i) => { for (let q = 0; q < pts.length; q += 330) puff({ x, y, R, k: 3.2, trail: 0.07, life: 5.4, g: 7, w: Math.max(3, R * 0.028), pts: pts.slice(q, q + 330), cols: [[0.05, PAPER], [1, col]], tip: col, tw: 1, lum: i ? 0 : 1 }); }); boom(0.9); at(3.4, () => crackle(1));
  }
  function crown(x, y, R) {`);
  cut('  function perform(id, ev) {', '  function perform(id, ev, art) {');
  cut('    at(main, () => gifts(', '    if (art) { send(K.end - 1.7, 195, top(0.4), (x, y) => pic(x, y, 150 * z, art)); show.end += 4.6; main = K.end + 2.2; }\n    at(main, () => gifts(');
  cut('  return { perform, destroy,', '  return { perform, destroy, peek(art) { if (show) return; bursts = []; jobs = []; pic(195, 74 + (waterY() - 74) * 0.42, 118 * big(), art); },');
  new Function(src)();

  // ---- 圖案：線條一段一段等距取點；大當是實心字 ----
  const P = '#f3ecd9', R = '#ff6a55', B = '#7f9bff', G = '#f6c35a', N = '#7fcfa0', K = '#ff9fb0';
  const oval = (x, y, a, b = a) => `M${x - a},${y}a${a},${b} 0 1 0 ${a * 2},0a${a},${b} 0 1 0 ${-a * 2},0`;
  const flip = d => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${-x},${y}`), both = d => d + flip(d);
  const ART = [
    { n: '招財貓', cost: 300, L: [
      [P, 'M-.5,-.12C-.54,-.35 -.52,-.6 -.5,-.86C-.4,-.78 -.28,-.68 -.2,-.6C-.08,-.64 .08,-.64 .2,-.6C.28,-.68 .4,-.78 .5,-.86C.52,-.6 .54,-.35 .5,-.12C.48,.16 .3,.3 0,.3C-.3,.3 -.48,.16 -.5,-.12M.52,.16C.66,.04 .62,-.24 .64,-.5C.66,-.76 .98,-.76 .98,-.48C.98,-.06 .9,.32 .66,.5M-.4,.28C-.7,.52 -.72,.86 -.5,.98L.5,.98C.7,.88 .72,.66 .66,.5'],
      [G, oval(0, 0.68, 0.17, 0.23) + 'M0,.56L0,.8' + both('M-.34,-.12C-.3,-.28 -.16,-.28 -.12,-.12')], [R, 'M-.38,.3C-.2,.44 .2,.44 .38,.3' + both('M-.42,-.66L-.4,-.5L-.3,-.58') + 'M-.05,-.02L.05,-.02' + 'M.72,-.5L.9,-.5'], [K, 'M-.14,.12C-.1,.2 -.02,.18 0,.08C.02,.18 .1,.2 .14,.12'], [B, both('M-.62,-.08L-.86,-.14M-.62,.04L-.86,.08')]] },
    { n: '達摩', cost: 300, L: [
      [R, 'M0,-.96C.5,-.96 .9,-.56 .9,0C.9,.6 .56,.96 0,.96C-.56,.96 -.9,.6 -.9,0C-.9,-.56 -.5,-.96 0,-.96M0,-.86C.44,-.86 .8,-.5 .8,0C.8,.54 .5,.86 0,.86C-.5,.86 -.8,.54 -.8,0C-.8,-.5 -.44,-.86 0,-.86'],
      [P, 'M0,-.42C.16,-.66 .6,-.62 .62,-.2C.64,.2 .34,.36 0,.36C-.34,.36 -.64,.2 -.62,-.2C-.6,-.62 -.16,-.66 0,-.42' + both(oval(-0.27, -0.1, 0.05))], [B, both('M-.54,-.34C-.42,-.5 -.2,-.48 -.1,-.34M-.5,.16C-.4,.26 -.3,.2 -.26,.12')], [G, both(oval(-0.27, -0.1, 0.17)) + 'M-.14,.2C-.06,.14 .06,.14 .14,.2' + both('M-.6,.44C-.5,.66 -.34,.76 -.16,.78M-.42,.44C-.36,.56 -.26,.62 -.14,.64') + 'M0,.5L0,.78']] },
    { n: '富士', cost: 300, L: [
      [B, 'M-1,.5C-.6,.34 -.36,-.1 -.2,-.46L.2,-.46C.36,-.1 .6,.34 1,.5M-.6,.38L-.5,.24M-.36,.4L-.3,.16M0,.4L0,.1M.36,.4L.3,.16M.6,.38L.5,.24'], [P, 'M-.2,-.46L.2,-.46M-.34,-.14L-.22,-.24L-.12,-.06L0,-.22L.12,-.06L.22,-.24L.34,-.14' + 'M-.94,-.16L-.6,-.16M-.86,-.26L-.68,-.26'],
      [R, oval(0.6, -0.62, 0.24) + oval(0.6, -0.62, 0.15) + oval(0.6, -0.62, 0.06)], [G, 'M-1,.68C-.86,.56 -.72,.56 -.6,.68C-.46,.56 -.32,.56 -.2,.68C-.06,.56 .08,.56 .2,.68C.34,.56 .48,.56 .6,.68C.74,.56 .88,.56 1,.68M-.8,.86C-.66,.74 -.52,.74 -.4,.86C-.26,.74 -.12,.74 0,.86C.14,.74 .28,.74 .4,.86C.54,.74 .68,.74 .8,.86']] },
    { n: '蝴蝶', cost: 300, L: [
      [K, both('M-.06,-.1C-.2,-.6 -.6,-.96 -.94,-.8C-1.08,-.5 -.86,-.06 -.5,.04C-.34,.06 -.16,.04 -.06,.02M-.06,.08C-.3,.1 -.66,.2 -.7,.5C-.7,.8 -.44,.94 -.3,.78C-.16,.6 -.1,.36 -.06,.2')], [B, both('M-.2,-.2C-.36,-.5 -.6,-.7 -.8,-.64C-.88,-.44 -.7,-.16 -.48,-.1C-.38,-.08 -.28,-.12 -.2,-.2M-.22,.26C-.4,.26 -.54,.38 -.54,.54C-.5,.7 -.36,.68 -.3,.56C-.26,.46 -.24,.36 -.22,.26')],
      [G, 'M0,-.26C.07,-.1 .07,.3 0,.6C-.07,.3 -.07,-.1 0,-.26' + both('M-.02,-.3C-.06,-.5 -.16,-.66 -.28,-.74')], [P, both(oval(-0.62, -0.42, 0.06) + oval(-0.4, 0.46, 0.05))]] },
    { n: '大當', cost: 300, L: [[G, oval(0, 0, 0.99) + oval(0, 0, 0.9)]], text: '大當' }
  ];
  function points(a) {
    if (a.pts) return a.pts;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'), out = [];
    a.L.forEach(([col, d]) => { const q = []; d.split(/(?=M)/).forEach(s => { el.setAttribute('d', s); const n = el.getTotalLength(), m = Math.max(2, Math.round(n / 0.034)); for (let i = 0; i <= m; i++) { const p = el.getPointAtLength(n * i / m); q.push([p.x, p.y]); } }); out.push([col, q]); });
    if (a.text) { const v = document.createElement('canvas'); v.width = v.height = 200; const x = v.getContext('2d', { willReadFrequently: true }); x.font = '800 78px "Shippori Mincho B1","Noto Serif TC",serif'; x.lineWidth = 3; x.textAlign = 'center'; x.textBaseline = 'middle'; [...a.text].forEach((t, i) => { x.fillText(t, 62 + i * 76, 103); x.strokeText(t, 62 + i * 76, 103); }); const D = x.getImageData(0, 0, 200, 200).data, q = []; for (let j = 0; j < 66; j++) for (let i = 0; i < 66; i++) { const X = Math.round(i * 3 + (j % 2) * 1.5), Y = j * 3; if (D[(Y * 200 + X) * 4 + 3] > 120) q.push([X / 100 - 1, Y / 100 - 1]); } out.unshift([R, q]); }
    return (a.pts = out);
  }
  // 模子：一塊刻了圖的木頭
  function block(v, a, own) {
    const x = v.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 168, 168); x.lineJoin = x.lineCap = 'round';
    x.fillStyle = '#5a3420'; x.beginPath(); x.roundRect(10, 16, 148, 146, 10); x.fill(); x.fillStyle = own ? '#c98f55' : '#a5774a'; x.beginPath(); x.roundRect(10, 6, 148, 146, 10); x.fill();
    x.strokeStyle = own ? '#b47a42' : '#93673e'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(14, 22 + i * 24); x.bezierCurveTo(60, 12 + i * 24, 100, 34 + i * 24, 154, 20 + i * 24); x.stroke(); }
    x.fillStyle = '#6e4326'; x.beginPath(); x.arc(84, 79, 65, 0, 7); x.fill();
    points(a).forEach(([, q]) => { x.fillStyle = '#f0d3a0'; q.forEach(([X, Y]) => { x.beginPath(); x.arc(84 + X * 54, 79 + Y * 54, a.text ? 1.5 : 2.1, 0, 7); x.fill(); }); });
  }

  const $ = id => document.getElementById(id), KEY = 'showa-mold-demo', FIRE = 3000, app = $('app');
  let sv = { gems: 9000, koban: 800, own: [] }; try { sv = { ...sv, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (_) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (_) {} }, comma = n => n.toLocaleString('en-US');
  try { await document.fonts.load('800 40px "Shippori Mincho B1"', '大當'); } catch (_) {}
  let ac = null, pick = 0, hold = null, busy = false;
  const E = window.SHOWA_HANABI.create($('stage'), { tip: 50, word: '接住！', still: matchMedia('(prefers-reduced-motion: reduce)').matches, sound: () => ac && { ac, vol: 0.5 } });
  const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) {} };
  const owns = () => sv.own.includes(ART[pick].n);
  function paint() {
    $('gems').textContent = comma(sv.gems); $('koban').textContent = comma(sv.koban); $('name').textContent = ART[pick].n;
    [...$('rack').children].forEach((b, i) => { const o = sv.own.includes(ART[i].n); b.className = i === pick ? 'on' : ''; b.setAttribute('aria-pressed', i === pick); block(b.firstChild, ART[i], o); b.lastChild.textContent = o ? '✓' : comma(ART[i].cost); });
    $('fire').classList.toggle('buy', !owns()); $('fire').lastElementChild.innerHTML = owns() ? `按住點火<i class="g"></i>${comma(FIRE)}` : `買模子<i class="k"></i>${ART[pick].cost}`;
  }
  const no = id => { const e = $(id).parentNode; e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); };
  const peek = () => E.peek(points(ART[pick]));
  ART.forEach((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', a.n); b.innerHTML = '<canvas width="168" height="168"></canvas><span></span>'; b.onclick = () => { if (busy || hold) return; wake(); pick = i; paint(); peek(); }; $('rack').appendChild(b); });
  let bought = 0;
  function press() {
    wake(); if (busy || hold) return;
    if (!owns()) { const a = ART[pick]; if (sv.koban < a.cost) return no('koban'); sv.koban -= a.cost; sv.own.push(a.n); keep(); bought = performance.now(); paint(); peek(); return; }
    if (performance.now() - bought < 500) return; // 買完手還沒放開，不要接著點火
    if (sv.gems < FIRE) return no('gems');
    const t0 = performance.now(), bar = $('fire').firstElementChild;
    const step = () => { if (!hold) return; const u = Math.min(1, (performance.now() - t0) / 900); bar.style.transform = `scaleX(${u})`; if (u < 1) return requestAnimationFrame(step); hold = null; bar.style.transform = ''; go(); };
    hold = true; step();
  }
  const off = () => { hold = null; $('fire').firstElementChild.style.transform = ''; };
  function go() { sv.gems -= FIRE; keep(); busy = true; paint(); app.classList.add('show'); E.perform('kiku', { main: () => false, end: () => { busy = false; app.classList.remove('show'); } }, points(ART[pick])); }
  $('fire').addEventListener('pointerdown', press); ['pointerup', 'pointercancel', 'pointerleave'].forEach(e => $('fire').addEventListener(e, off));
  $('fire').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) press(); }); $('fire').addEventListener('keyup', off);
  $('fire').addEventListener('contextmenu', e => e.preventDefault());
  $('more').onclick = () => { sv.gems += 9000; sv.koban += 600; keep(); paint(); };
  paint(); setTimeout(peek, 500);
  window.__mold = { ART, points, E, sv: () => sv, busy: () => busy };
})().catch(e => { console.error(e); document.getElementById('name').textContent = '載不到，請重新整理'; });
