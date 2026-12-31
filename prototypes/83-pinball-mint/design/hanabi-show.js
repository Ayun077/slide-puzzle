// 花火演出試看：引擎直接用遊戲的 ../hanabi.js，載入時多接一段「演一場」，不改遊戲本體
(async () => {
  'use strict';
  let src = await (await fetch('./hanabi-woodcut.js')).text();
  const cut = (a, b) => { if (src.split(a).length !== 2) throw new Error('hanabi.js 改過了，這裡要跟著改：' + a.slice(0, 40)); src = src.replace(a, () => b); };
  cut('  function crown(x, y, R) {', `  let play = null, frontUsed = false;
  function runAct(dt) {
    if (!play) return; const { act, done } = play, top = 40 - EX, bot = waterY(), z = Math.min(1.08, (bot - top) / 520); play.t += dt; if (play.t > act.len) { play = null; return; }
    const a = { c, t: play.t, z, span: bot - top, Y: q => top + (bot - top) * q, deck: deckY,
      behind() { c.beginPath(); c.moveTo(-9, -EX - 40); c.lineTo(W + 9, -EX - 40); for (let x = W + 9; x >= -9; x -= 13) c.lineTo(x, deckY(x) - 16); c.clip(); },
      x: q => act.way(a)(q)[0], pop(x, y, R, m) { (m % 3 === 2 ? palm : kiku)(x, y, R * z, m); }, big(x, y, v) { crown(x, y, 175 * z * v); },
      splash(x, n) { puff({ x, y: bot + 6, R: 200 * z, n, fan: 1.6, k: 1.7, g: 250 * z, life: 1.7, trail: 0.35, w: 4.4, cols: [[0.4, PAPER], [1, BLUE]], tip: PAPER, lum: 0.5 }); boom(0.5); } };
    play.a = a; c.save(); act.draw(a); c.restore(); act.cues.forEach(([t, f], i) => { if (play && play.t >= t && !done[i]) { done[i] = 1; f(a); } });
  }
  function crown(x, y, R) {`);
  cut('  function perform(id, ev) {', `  function perform(id, ev, act) {
    if (act) { play = null; jobs = []; shells = []; show = { t: 0, end: act.len + 3.4, ev }; at(0.7, () => { play = { act, t: 0, done: {} }; }); return; }`);
  cut('    for (const b of bursts) { b.t += dt; if (b.t < 0.07)', '    runAct(dt); c.setTransform(S, 0, 0, S, 0, Math.round(cam * S));\n    for (const b of bursts) { b.t += dt; if (b.t < 0.07)');
  cut('    chutes = chutes.filter(q => !q.dead);\n  }\n  function word', `    chutes = chutes.filter(q => !q.dead);
    if (frontUsed || (play && play.act.front)) drawTo(oc, () => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, over.width, over.height); c.setTransform(S, 0, 0, S, 0, Math.round(cam * S)); frontUsed = false; if (play && play.a && play.act.front) { frontUsed = true; c.save(); play.act.front({ ...play.a, c, t: play.t }); c.restore(); } });
  }
  function word`);
  cut('  return { perform, destroy,', '  return { stop() { if (show) show.t = show.end; play = null; jobs = []; shells = []; }, get at() { return play && play.t; }, perform, destroy,');
  new Function(src)();
  const ART = window.HANABI_SHOW, $ = id => document.getElementById(id), app = $('app'); let ac = null, busy = false;
  try { await document.fonts.load('900 40px "Shippori Mincho B1"', '大當千兩×'); } catch (_) {}
  const E = window.SHOWA_HANABI.create($('stage'), { tip: 50, word: '', still: matchMedia('(prefers-reduced-motion: reduce)').matches, sound: () => ac && { ac, vol: 0.5 } });
  function thumb(v, act) { // 小圖＝演到最好看那一刻
    v.width = 180; v.height = 240; const c = v.getContext('2d'), [bx, by, hh] = act.box, k = 240 / hh, no = () => {}; c.fillStyle = '#2b3b8f'; c.fillRect(0, 0, 180, 240); c.setTransform(k, 0, 0, k, 90 - bx * k, 120 - by * k);
    c.save(); act.draw({ c, t: act.still, z: 1, span: 520, Y: q => q * 520, deck: () => 500, behind: no }); if (act.front) act.front({ c, t: act.still, z: 1, span: 520, Y: q => q * 520 }); c.restore();
  }
  function go(i) {
    if (busy) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) {}
    busy = true; app.classList.add('show'); E.perform('kiku', { end: () => { busy = false; app.classList.remove('show'); } }, ART[i]);
  }
  ART.forEach((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<canvas></canvas><span>${a.n}</span>`; b.onclick = () => go(i); $('rack').appendChild(b); thumb(b.firstChild, a); });
  $('back').onclick = () => E.stop();
  window.__show = { E, go, busy: () => busy };
})().catch(e => { console.error(e); document.getElementById('rack').textContent = '載不到，請重新整理'; });
