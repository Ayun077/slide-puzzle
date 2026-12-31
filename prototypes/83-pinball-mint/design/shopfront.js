// 布置店門口試玩頁（2027-01-01）：直接拿遊戲的 ../title.js，在四個位置插進可以換的東西
(async () => {
  'use strict';
  let src = await (await fetch('../title.js?v=21')).text(); const art = await (await fetch('./shopfront-art.js?v=4')).text();
  const cut = (a, b) => { if (src.split(a).length !== 2) throw new Error('title.js 改過了：' + a.slice(0, 50)); src = src.replace(a, () => b); };
  const at0 = src.indexOf('  // 從 Google 登入導回來的人'); if (at0 < 0) throw new Error('title.js 改過了：開頭'); src = src.slice(0, at0);
  // 屋頂：在瓦片後面、招牌前面
  cut("    // 招牌：亮燈後紙色底", "    if (ROOF[DECO.roof]) put(mid, roof - 58, 0, Math.min(1.15, (roof - 58 - 20) / ({ tako: 126, neko: 120, koi: 152, balloon: 146 })[DECO.roof]), () => { grp(80); rough = 0.7; ROOF[DECO.roof](t); rough = 1; });\n    // 招牌：亮燈後紙色底");
  cut("    for (let i = 0; i < 4; i++) {\n      grp(45 + i); const x = dx", `    if (NOREN[DECO.noren]) for (let i = 0; i < 4; i++) { const pw = doorW / 4, s2 = Math.sin(t * 1.5 + i * 0.7) * (2 + door * 3); c.save(); c.transform(1, 0, s2 / nh, 1, -s2 * top / nh, 0); c.beginPath(); c.rect(dx + i * pw + 0.7, top, pw - 1.4, nh); c.clip();
      slot('noren', DECO.noren + nl + h, dx, top, doorW, nh, () => { c.save(); c.translate(dx, top); grp(45); NOREN[DECO.noren](doorW, nh); if (!nl) { c.globalAlpha = 0.5; c.fillStyle = K; c.fillRect(0, 0, doorW, nh); c.globalAlpha = 1; } c.restore(); }); c.restore(); grp(46 + i); brush([[dx + i * pw + s2, top + nh], [dx + (i + 1) * pw + s2, top + nh]], 2.2, K); if (i) brush([[dx + i * pw, top], [dx + i * pw + s2 / 2, top + nh / 2], [dx + i * pw + s2, top + nh]], 2.2, K, [1, 0.6]); }
    else for (let i = 0; i < 4; i++) {\n      grp(45 + i); const x = dx`);
  cut("    [[dx - 9, 0.5, '遊'], [dx + doorW + 9, 0.56, '技']].forEach(([x, at, ch], i) => {", "    if (DECO.lamp === 'row') { grp(51); lampRow((22 + dx) / 2 - 2, dx - 26, top - 14, t, spark, 0); lampRow(w - (22 + dx) / 2 + 2, dx - 26, top - 14, t, spark, 4); }\n    else [[dx - 9, 0.5, '遊'], [dx + doorW + 9, 0.56, '技']].forEach(([x, at, ch], i) => {");
  cut("      put(x, top - 6, Math.sin(t * 1.25 + i * 1.4) * 0.045, 1, () => { c.translate(-x, 6 - top);", "      put(x, top - 6, Math.sin(t * 1.25 + i * 1.4) * (LAMP[DECO.lamp] ? 0.08 : 0.045), 1, () => { c.translate(-x, 6 - top);\n        if (LAMP[DECO.lamp]) { slot('lampX' + i, DECO.lamp + up + h, x - 48, top - 10, 96, 146, () => { grp(51); brush([[x, top - 6], [x, y - 32]], 3.4, K, [1, 1]); c.save(); c.translate(x, y); LAMP[DECO.lamp](up); c.restore(); }); return; }");
  cut("    grp(53);\n", "    if (DOOR[DECO.door]) { grp(90); rough = 0.7; put(w - 62, catY(h) + 4, 0, 1, () => { const q = DECO.door === 'hanawa' ? 0 : Math.floor(t * 12) / 12; slot('door', DECO.door + q + inkReady, -74, -120, 136, 130, () => { grp(90); DOOR[DECO.door](q); }); }); rough = 1; }\n    grp(53);\n");
  src += `
  const icon = (cx, kind, id, px) => { const back = c; c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, px, px); const u = px / 100; c.scale(u, u); grp(80); rough = 0.7;
    const go = (x, y, k, fn) => put(x, y, 0, k, fn);
    if (kind === 'roof' && ROOF[id]) go(id === 'koi' ? 48 : 48, id === 'koi' ? 84 : 86, id === 'koi' ? 0.42 : id === 'tako' ? 0.62 : id === 'balloon' ? 0.5 : 0.68, () => ROOF[id](1.3));
    else if (kind === 'noren') { c.save(); c.translate(8, 18); c.scale(84 / 124, 84 / 124); c.beginPath(); c.rect(0, 0, 124, 88); c.clip(); if (NOREN[id]) NOREN[id](124, 88); else { box(-4, -4, 132, 96, DR); ink('昭', 46, 48, 26, DK); ink('和', 78, 48, 26, DK); } c.restore(); [1, 2, 3].forEach(i => brush([[8 + i * 21, 18], [8 + i * 21, 78]], 2, DK, [1, 1])); brush([[3, 17], [97, 17]], 5, DK, [1, 1]); }
    else if (kind === 'lamp') { if (LAMP[id]) go(50, 42, 0.86, () => LAMP[id](true)); else if (id === 'row') { c.save(); c.translate(50, 30); c.scale(0.52, 0.52); lampRow(0, 170, 0, 0, () => true, 0); c.restore(); } else go(50, 46, 0.95, () => { disc(0, 0, 27, DK, 36); disc(0, 0, 24, DR, 33); [-20, 20].forEach(d => brush([[-18, d], [0, d + 3], [18, d]], 2.2, DK)); ink('遊', 0, 1, 23, DK); box(-12, -38, 24, 8, DK); box(-12, 30, 24, 8, DK); }); }
    else if (kind === 'door' && DOOR[id]) go(id === 'zou' ? 57 : 50, 90, 0.76, () => DOOR[id](0.4));
    rough = 0.5; c = back; };
  const ready = () => { inkReady = true; drop(); };
  window.__shop = { draw: drawTitleShop, icon, ready, clear: drop, catY, on: k => stare = k };
})();`;
  src = src.replace("  // ---------- 店門口：藍、淺紅、墨、紙四色版畫 ----------", () => "  const DECO = window.__deco;\n  // ---------- 店門口：藍、淺紅、墨、紙四色版畫 ----------");
  const k = src.indexOf('  // 眼神：照清單輪流看'); if (k < 0) throw new Error('title.js 改過了：眼神'); src = src.slice(0, k) + art + '\n' + src.slice(k);

  const SHOP = [
    ['roof', '屋頂', 1500, [['', '不放'], ['tako', '大章魚'], ['neko', '招財貓'], ['koi', '鯉魚旗'], ['balloon', '廣告氣球']]], ['noren', '暖簾', 500, [['', '原本'], ['nami', '大浪'], ['fuji', '富士'], ['daruma', '達摩']]],
    ['lamp', '燈籠', 600, [['', '原本'], ['kingyo', '金魚'], ['fugu', '河豚'], ['row', '一整串']]], ['door', '門口', 900, [['', '不放'], ['tanuki', '狸貓'], ['hanawa', '花環'], ['zou', '搖搖象'], ['yatai', '麵攤']]]
  ];
  const KEY = 'showa_shopfront_try', blank = () => ({ gold: 5000, own: [], on: { roof: '', noren: '', lamp: '', door: '' } }); let sv = blank();
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.on && Array.isArray(o.own) && typeof o.gold === 'number') sv = o; } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (_) {} };
  window.__deco = { ...sv.on }; new Function(src)(); const S = window.__shop, D = window.__deco;
  const $ = id => document.getElementById(id), app = $('app'), cv = $('cv'), cx = cv.getContext('2d', { willReadFrequently: false }), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tab = 0, sel = '', t0 = 0, guard = 0, dirty = true;
  const has = (k, id) => !id || sv.own.includes(k + ':' + id), comma = n => n.toLocaleString('en-US');
  function paintUi() {
    const [k, , cost, list] = SHOP[tab]; sel = D[k]; $('gold').textContent = comma(sv.gold);
    [...$('tabs').children].forEach((b, i) => { b.className = i === tab ? 'on' : ''; b.setAttribute('aria-pressed', i === tab); });
    [...$('rack').children].forEach((b, i) => { b.hidden = !list[i]; if (!list[i]) return; const id = list[i][0]; b.className = (id === sel ? 'on ' : '') + (id === sv.on[k] ? 'use' : ''); b.setAttribute('aria-pressed', id === sel); S.icon(b.firstChild.getContext('2d'), k, id, 180); b.children[1].textContent = list[i][1]; b.children[2].textContent = id === sv.on[k] ? '掛著' : !id ? '免費' : has(k, id) ? '已買' : comma(cost); });
    const b = $('buy'); b.disabled = sel === sv.on[k]; b.textContent = sel === sv.on[k] ? '現在就是這個' : has(k, sel) ? '換上' : `買　${comma(cost)}`;
  }
  const pick = i => { D[SHOP[tab][0]] = SHOP[tab][3][i][0]; dirty = true; paintUi(); };
  const revert = () => { SHOP.forEach(([k]) => { D[k] = sv.on[k]; }); dirty = true; };
  SHOP.forEach(([, n], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { if (tab === i) return; revert(); tab = i; paintUi(); }; $('tabs').append(b); });
  for (let i = 0; i < 5; i++) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<canvas width="180" height="180"></canvas><b></b><span></span>'; b.onclick = () => pick(i); $('rack').append(b); }
  $('buy').onclick = () => {
    if (performance.now() < guard) return; const [k, , cost] = SHOP[tab]; if (sel === sv.on[k]) return;
    if (!has(k, sel)) { if (sv.gold < cost) { const g = $('purse'); g.classList.remove('no'); void g.offsetWidth; g.classList.add('no'); return; } sv.gold -= cost; sv.own.push(k + ':' + sel); }
    sv.on[k] = sel; guard = performance.now() + 500; save(); paintUi();
  };
  $('open').onclick = () => { if (t0) return; app.classList.add('show'); t0 = performance.now(); fit(); };
  const back = () => { t0 = 0; app.classList.remove('show'); fit(); }; cv.onclick = () => { if (t0) back(); };
  $('reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { if (performance.now() < +b.dataset.sure) return; sv = blank(); save(); revert(); paintUi(); delete b.dataset.sure; b.textContent = '重來'; return; } b.dataset.sure = performance.now() + 500; b.textContent = '確定？'; setTimeout(() => { if (b.dataset.sure) { delete b.dataset.sure; b.textContent = '重來'; } }, 3000); };
  let H = 0;
  function fit() { const w = app.clientWidth, h = app.clientHeight - (t0 ? 0 : $('panel').offsetHeight - 8); H = Math.max(560, Math.round(390 * h / w)); const s = Math.min(w / 390, h / H); cv.width = 780; cv.height = H * 2; cv.style.width = 390 * s + 'px'; cv.style.height = H * s + 'px'; cv.style.left = (w - 390 * s) / 2 + 'px'; S.clear(); dirty = true; }
  addEventListener('resize', fit); cv.addEventListener('contextrestored', fit);
  let last = 0;
  function step(now) {
    requestAnimationFrame(step); if (now - last < 30 || (still && !dirty && !t0)) return; last = now; dirty = false;
    let lit = 1, look = 0; if (t0) { const s = (now - t0) / 1000; lit = still ? 1 : Math.max(0, Math.min(1, (s - 0.7) / 2.1)); look = s > 2.8 ? s - 2.8 : 0; if (s > 7) { back(); return; } }
    cx.setTransform(2, 0, 0, 2, 0, 0); S.draw(cx, 390, H, lit, still ? 1.3 : now / 1000, 0, look);
  }
  paintUi(); fit(); requestAnimationFrame(step);
  document.fonts.load('900 45px "Shippori Mincho B1"', '昭和遊技場祝開店').then(() => { S.ready(); dirty = true; paintUi(); });
  window.__try = { D, fit, go: () => $('open').click(), sv: () => sv, tab: i => $('tabs').children[i].click(), pick };
})().catch(e => { console.error(e); document.getElementById('buy').textContent = '載不到，請重新整理'; });
