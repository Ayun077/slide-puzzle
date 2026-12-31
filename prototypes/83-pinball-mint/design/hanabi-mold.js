// 花火模子試玩：引擎直接用改版畫前的 ./hanabi-old.js，載入時補一種「最後整片天空演一場」，不改遊戲本體
(async () => {
  'use strict';
  let src = await (await fetch('./hanabi-old.js')).text();
  const cut = (a, b) => { if (src.split(a).length !== 2) throw new Error('hanabi.js 改過了，這裡要跟著改：' + a.slice(0, 40)); src = src.replace(a, () => b); };
  // 演出：每格算出火花位置蓋章；炸開、水花、噴水用引擎原本的火花
  cut('  function crown(x, y, R) {', `  let play = null, sparks = [];
  function stage(act, demo) { const z = Math.min(1.1, (waterY() + (demo ? -44 : EX - 44)) / 540); play = { act, t: 0, demo, z, done: {} }; }
  function runAct(dt) {
    if (!play) return; play.t += dt; const { act, z, demo, done } = play, top = demo ? 48 : 48 - EX, bot = waterY() - 12, t = play.t, fade = Math.min(1, (act.len - t) / 0.7), tick = Math.floor(now * 14);
    if (t > act.len) { play = null; return; } let n = 0;
    const a = { t, z, span: bot - top, Y: q => top + (bot - top) * q,
      dot(x, y, r, col) { n++; if (y > bot + 6 || x < -8 || x > 398 || (n * 37 + tick) % 23 === 0 || (fade < 1 && (n * 61 % 100) / 100 > fade)) return; spot(col, x, y, r * (0.85 + ((n * 17 + tick * 5) % 9) * 0.035)); },
      ember(x, y, col) { if (Math.random() < dt * 26 && y < bot) sparks.push({ x, y, vx: Math.random() * 30 - 15, vy: Math.random() * 20, t: 0, l: 0.7 + Math.random() * 0.8, col }); },
      once(at, f) { if (t >= at && !done[f = f, at]) { done[at] = 1; f(); } },
      pop(x, y, R, col) { puff({ x, y, R: R * z, n: Math.round(26 + R), trail: 0.3, w: 2.6, life: 1.5, g: 22, cols: [[0.12, PAPER], [0.8, col], [1, EMBER]], tip: PAPER, lum: 0.45 }); boom(0.2 + R / 200); },
      splash(x, y, m) { puff({ x, y: y + 6, R: 190 * z, n: m, fan: 1.5, k: 1.7, g: 250 * z, life: 1.7, trail: 0.35, w: 4, cols: [[0.3, PAPER], [1, BLUE]], tip: PAPER, lum: 0.5 }); boom(0.5); },
      fount(x, y, h, col) { const p = []; for (let i = 0; i < 7; i++) { const q = h + (i - 3) * 0.13; p.push([Math.cos(q), Math.sin(q)]); } puff({ x, y, R: 74 * z, pts: p, k: 1.9, g: 120, life: 1.2, trail: 0.22, w: 3, cols: [[0.3, PAPER], [1, col]], tip: PAPER }); },
      big(x, y, v) { crown(x, y, 170 * z * v); } };
    act.act(t, a);
  }
  function runSparks(dt) { sparks = sparks.filter(e => { e.t += dt; if (e.t > e.l) return false; e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 55 * dt; spot(e.t / e.l < 0.6 ? e.col : EMBER, e.x, e.y, 1.7 * (1 - e.t / e.l) + 0.3); return true; }); }
  function crown(x, y, R) {`);
  cut('if (t >= at && !done[f = f, at])', 'if (t >= at && !done[at])');
  cut('  function perform(id, ev) {', '  function perform(id, ev, act) { play = null; sparks = []; bursts = [];');
  cut('    at(main, () => gifts(', '    if (act) { at(K.end - 1, () => stage(act)); show.end += act.len - 0.2; main = K.end + act.len - 1.6; }\n    at(main, () => gifts(');
  cut('    for (const b of bursts) { b.t += dt; if (b.t < 0.07)', '    runAct(dt); runSparks(dt); c.setTransform(S, 0, 0, S, 0, Math.round(cam * S));\n    for (const b of bursts) { b.t += dt; if (b.t < 0.07)');
  cut('  return { perform, destroy,', '  return { perform, destroy, peek(act) { if (show) return; bursts = []; jobs = []; sparks = []; stage(act, true); }, get act() { return play; },');
  new Function(src)();

  const ART = window.HANABI_ACTS; ART.forEach(a => { a.cost = 300; });
  function points(a) { // 模子上刻的圖：演到最好看那一刻
    if (a.pts) return a.pts; const q = [], none = () => {}; a.act(a.still, { t: a.still, z: 1, span: 540, Y: v => v * 540, dot: (x, y, r, col) => { if (y < 540 && y > -20 && x > 0 && x < 390) q.push([(x - 195) / 270, (y - 270) / 270]); }, ember: none, once: none, pop: none, splash: none, fount: none, big: none });
    const X = q.map(p => p[0]), Y = q.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = 1.75 / Math.max(x1 - x0, y1 - y0); return (a.pts = q.map(([x, y]) => [(x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k]));
  }
  // 模子：一塊刻了圖的木頭
  function block(v, a, own) {
    const x = v.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 168, 168); x.lineJoin = x.lineCap = 'round';
    x.fillStyle = '#5a3420'; x.beginPath(); x.roundRect(10, 16, 148, 146, 10); x.fill(); x.fillStyle = own ? '#c98f55' : '#a5774a'; x.beginPath(); x.roundRect(10, 6, 148, 146, 10); x.fill();
    x.strokeStyle = own ? '#b47a42' : '#93673e'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(14, 22 + i * 24); x.bezierCurveTo(60, 12 + i * 24, 100, 34 + i * 24, 154, 20 + i * 24); x.stroke(); }
    x.fillStyle = '#6e4326'; x.beginPath(); x.roundRect(20, 16, 128, 126, 6); x.fill();
    x.fillStyle = '#f0d3a0'; points(a).forEach(([X, Y]) => { x.beginPath(); x.arc(84 + X * 60, 79 + Y * 60, 1.5, 0, 7); x.fill(); });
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
  const peek = () => E.peek(ART[pick]);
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
  function go() { sv.gems -= FIRE; keep(); busy = true; paint(); app.classList.add('show'); E.perform('kiku', { main: () => false, end: () => { busy = false; app.classList.remove('show'); } }, ART[pick]); }
  $('fire').addEventListener('pointerdown', press); ['pointerup', 'pointercancel', 'pointerleave'].forEach(e => $('fire').addEventListener(e, off));
  $('fire').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) press(); }); $('fire').addEventListener('keyup', off);
  $('fire').addEventListener('contextmenu', e => e.preventDefault());
  $('more').onclick = () => { sv.gems += 9000; sv.koban += 600; keep(); paint(); };
  paint(); setTimeout(peek, 500);
  window.__mold = { ART, points, E, sv: () => sv, busy: () => busy };
})().catch(e => { console.error(e); document.getElementById('name').textContent = '載不到，請重新整理'; });
