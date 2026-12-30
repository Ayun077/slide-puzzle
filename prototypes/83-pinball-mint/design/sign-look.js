// 主頁招牌第二輪三個提案：店名當主角（第一輪 A 暖簾、B 對開、C 立看板全被退；比較頁 sign-look.html 用）。畫面全用店門口那支筆刷；按鈕轉按原本的按鈕，所以都是真的能按
(() => {
  const K = '#29211f', P = '#eae3d0', U = '#3d55c2', DU = '#2b3d92', R = '#a5332a', DR = '#8b2820', LR = '#ff7d6a', Y = '#f6c453', T = '#cfc19c';
  const H = 136;
  const CSS = `
  .hub-view > .signboard { display: none !important; }
  .sg { position: relative; flex: none; height: ${H}px; margin: 0 -6px 6px; overflow: hidden; border-radius: 8px 8px 0 0; color: ${P}; font-family: var(--font-display); font-weight: 900; }
  .sg > canvas, .sg button, .sg span, .sg b { position: absolute; }
  .sg > .bg, .sg > .fg { left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; }
  .sg button { margin: 0; padding: 0; background: none; border: 0; color: inherit; font: inherit; cursor: pointer; }
  .sg button:active { transform: translateY(2px); } .sg button:focus-visible { outline: 3px solid ${Y}; }
  .sg .me { inset: 0; } .sg .me:active { transform: none; }
  .sg .win { overflow: hidden; pointer-events: none; } .sg .win canvas { position: absolute; }
  .sg .nm { white-space: nowrap; line-height: 1.1; pointer-events: none; } .sg .ti { pointer-events: none; font-size: 12px; } .sg .ti .name-title { position: static; margin: 0; } .sg .ti .name-title * { position: relative; }
  .sg .key { width: 44px; height: 44px; } .sg .key canvas, .sg .rec canvas { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); }
  .sg .rec { width: 46px; height: 46px; } .sg .rec canvas { width: 38px; height: 38px; } .sg .rec.on canvas { animation: sgSpin 4s linear infinite; }
  @keyframes sgSpin { to { transform: translate(-50%, -50%) rotate(360deg); } } @media (prefers-reduced-motion: reduce) { .sg .rec canvas { animation: none !important; } }
  .sg .gold { display: flex; align-items: center; gap: 6px; height: 30px; font-size: 17px; font-variant-numeric: tabular-nums; } .sg .gold canvas { position: static; height: 17px; width: auto; }
  .sg .shop { white-space: nowrap; pointer-events: none; }`;
  const at = (o, s) => Object.entries(s).forEach(([k, v]) => { o.style[k] = typeof v === 'number' ? v + 'px' : v; });
  let kind = '', el = null, last = '';
  const $ = id => document.getElementById(id);
  const mk = (tag, cls, par) => { const e = document.createElement(tag); if (cls) e.className = cls; (par || el).append(e); return e; };
  function ink(cls, W, fn) { const cv = mk('canvas', cls), q = 2; cv.width = W * q; cv.height = H * q; const x = cv.getContext('2d'); x.scale(q, q); SHOWA_TITLE.pen(x, 0.5, k => { k.grp(7); fn(k, x); }); return cv; }
  function icon(btn, what, col, line) { const cv = mk('canvas', '', btn); cv.width = cv.height = 72; cv.style.width = cv.style.height = '36px'; const x = cv.getContext('2d'); x.scale(2, 2);
    SHOWA_TITLE.pen(x, 0.3, k => { k.grp(3); k.disc(18, 18, 15, col);
      if (what === '?') k.brush([[13, 14], [14, 10], [19, 9], [23, 12], [22, 16], [18, 19], [18, 22]], 3.2, line, [0.8, 0.8]), k.disc(18, 27, 2, line);
      else { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.brush([[18 + Math.cos(a) * 5, 18 + Math.sin(a) * 5], [18 + Math.cos(a) * 11, 18 + Math.sin(a) * 11]], 4, line, [1, 1]); } k.disc(18, 18, 7, line); k.disc(18, 18, 3, col); } }); }
  function build() {
    const head = document.querySelector('.hub-view > .signboard'), G = window.__g;
    if (!head || !G) return;
    const lang = document.documentElement.dataset.lang || '', name = $('hubPlayerName').textContent, gold = $('hubGems').textContent, kob = $('hubKoban').textContent, hasK = !$('kobanBox').classList.contains('hidden');
    const doll = G.ev('dollMine()'), title = G.ev('vsTitleHtml()'), shop = head.querySelector('h1').textContent, spin = $('signVinylBtn').classList.contains('spinning'), W = Math.round(head.parentElement.clientWidth) + 2;
    const key = [kind, document.documentElement.dataset.skin, lang, name, gold, kob, hasK, doll, title, shop, spin, W].join('|');
    if (key === last) return; last = key;
    if (el) el.remove();
    if (!$('sgCss')) { const s = document.createElement('style'); s.id = 'sgCss'; s.textContent = CSS; document.head.append(s); }
    el = document.createElement('header'); el.className = 'sg'; head.after(el);
    const RW = el.clientWidth, wide = [...name].reduce((n, c) => n + (c.charCodeAt(0) < 256 ? 0.58 : 1), 0), fit = (w, max) => Math.max(14, Math.min(max, Math.floor(w / Math.max(1, wide))));
    const btn = (cls, label, to) => { const b = mk('button', cls); b.type = 'button'; b.setAttribute('aria-label', label); b.onclick = () => $(to).click(); return b; };
    const fig = (x, y, w, h, F, fx, fy) => { const o = mk('span', 'win'); at(o, { left: x, top: y, width: w, height: h }); const c = mk('canvas', '', o); c.width = c.height = 900; at(c, { width: F, height: F, left: fx, top: fy }); drawStoryCut(c, doll); };
    const text = (cls, t, s, html) => { const e = mk('b', cls); html ? e.innerHTML = t : e.textContent = t; at(e, s); return e; };
    const me = () => btn('me', '我的名札', 'editNameBtn');
    const tools = (kx, ky, col, line, gx, gy, rx, ry) => {
      const q = btn('key', '怎麼玩', 'hubGuideBtn'), g = btn('key', '設定', 'hubSettingsBtn'); at(q, { right: kx + 40, top: ky }); at(g, { right: kx, top: ky }); icon(q, '?', col, line); icon(g, '*', col, line);
      const r = btn('rec' + (spin ? ' on' : ''), '換曲', 'signVinylBtn'), c = mk('canvas', '', r); c.width = c.height = 112; const cx = c.getContext('2d'); cx.scale(2, 2); G.ev('(c => drawVinylRecord(c, resolveContextRecord(), 28, 28, 26))')(cx); at(r, { right: rx, top: ry });
      const m = btn('gold', '金錠', 'ingotIcon'); m.append(copy($('ingotIcon')), gold); at(m, { left: gx, top: gy });
      if (hasK) { const k = btn('gold', '御用金', 'kobanBox'); k.append(copy($('kobanIcon')), kob); at(k, { left: gx + 104, top: gy }); }
    };
    const copy = src => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); return c; };
    const day = document.documentElement.dataset.skin === 'day', en = /[a-z]/i.test(shop), chars = en ? shop.split(' ') : [...shop];
    const edge = (k, q, w, col) => q.forEach((a, i) => k.brush([a, q[(i + 1) % q.length]], w, col, [1, 1])); // 一邊一筆，角才不會彎成圈
    // 下面那一排三款共用：小人像、名字、金錠、唱片
    const row = (y, col, back) => {
      ink('fg', RW, k => k.box(12, y, 46, 52, back)); fig(12, y, 46, 52, 66, -11, -1);
      ink('fg', RW, k => edge(k, [[12, y], [58, y + 1], [57, y + 52], [12, y + 52]], 3, K));
      text('nm', name, { left: 68, top: y + 1, fontSize: fit(RW - 134, 22) + 'px', color: col }); me(); el.style.color = col;
      return [68, y + 25, 6, y + 4];
    };
    const lamp = (b, what) => { b.querySelector('canvas').remove(); const cv = mk('canvas', '', b); cv.width = 80; cv.height = 96; cv.style.width = '40px'; cv.style.height = '48px'; const x = cv.getContext('2d'); x.scale(2, 2);
      SHOWA_TITLE.pen(x, 0.4, k => { k.grp(5); k.brush([[20, 0], [20, 8]], 2.5, K, [1, 1]); const el = Array.from({ length: 20 }, (_, i) => [20 + Math.cos(i * Math.PI / 10) * 16, 25 + Math.sin(i * Math.PI / 10) * 17]); k.poly(el, LR); k.brush(el.concat([el[0], el[1]]), 2.6, K, [1, 1]); const cap = day ? K : P; k.box(12, 6, 16, 5, cap); k.box(12, 39, 16, 5, cap);
        if (what === '?') { k.brush([[15, 21], [16, 17], [21, 16], [25, 19], [24, 23], [20, 26], [20, 29]], 3.2, K, [0.8, 0.8]); k.disc(20, 34, 2, K); }
        else { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.brush([[20 + Math.cos(a) * 5, 25 + Math.sin(a) * 5], [20 + Math.cos(a) * 11, 25 + Math.sin(a) * 11]], 4, K, [1, 1]); } k.disc(20, 25, 7, K); k.disc(20, 25, 3, LR); } }); };
    if (kind === 'D') { // 燈泡大招牌：跟店門口那塊同一塊
      const SW = RW - 92;
      ink('bg', RW, k => { k.box(0, 0, RW, H, K); k.box(8, 8, SW, 62, U); k.box(19, 19, SW - 22, 40, K);
        const n = Math.round(SW / 23); for (let i = 0; i <= n; i++) for (const y of [13.5, 64.5]) k.disc(13.5 + i * (SW - 11) / n, y, 2.8, Y); for (const y of [30, 47]) { k.disc(13.5, y, 2.8, Y); k.disc(SW + 2.5, y, 2.8, Y); } });
      text('shop', shop, { left: 8, width: SW + 'px', top: 19, lineHeight: '40px', textAlign: 'center', color: P, fontSize: en ? '21px' : '34px', letterSpacing: en ? '0px' : '4px', textIndent: en ? '1px' : '4px' });
      const a = row(78, P, U); tools(2, 16, P, K, ...a);
    } else if (kind === 'E') { // 屋簷和暖簾：抬頭看到的店門口，兩顆燈籠就是按鈕
      ink('bg', RW, k => { k.box(0, 0, RW, H, day ? T : K); k.box(0, 0, RW, 22, K); const n = Math.round(RW / 22), w = RW / n;
        for (let r = 0; r < 2; r++) for (let i = -1; i <= n; i++) { const x = (i + r / 2) * w; k.brush([[x + 2, 3 + r * 9], [x + w / 2, 9 + r * 9], [x + w - 2, 3 + r * 9]], 2.2, U, [0.7, 0.7]); }
        const NW = RW - 100, m = en ? 2 : 5, cw = NW / m; for (let i = 0; i < m; i++) k.poly([[8 + i * cw + 1, 22], [8 + (i + 1) * cw - 1, 22], [8 + (i + 1) * cw - 2, [70, 73, 69, 72, 70][i]], [8 + i * cw + 2, [71, 70, 73, 70, 72][i]]], P);
        k.brush([[2, 24], [RW / 2, 25], [RW - 2, 24]], 4, K, [1, 1]); });
      const cw = (RW - 100) / chars.length; chars.forEach((c, i) => text('shop', c, { left: 8 + i * cw, width: cw + 'px', top: 28, lineHeight: '42px', textAlign: 'center', color: U, fontSize: en ? '24px' : '34px' }));
      const a = row(80, day ? K : P, LR); tools(4, 25, P, K, ...a); const [q, g] = el.querySelectorAll('.key'); lamp(q, '?'); lamp(g, '*');
    } else { // 一字一塊的木牌，沒有底色橫幅，直接掛在頁面上
      const m = chars.length, W0 = RW - 104, cw = W0 / m, C = en ? [U, R] : [U, R, K, R, U];
      const tilt = [-2, 1.5, -1, 2, -1.5], line = day ? K : P;
      ink('bg', RW, k => { k.brush([[2, 7], [RW / 2, 6], [RW - 2, 7]], 5, day ? K : '#94866c', [1, 1]);
        for (let i = 0; i < m; i++) { const x = 8 + i * cw, t = tilt[i]; k.brush([[x + cw / 2 - 9, 6], [x + cw / 2 - 9, 20]], 2, line, [1, 1]); k.brush([[x + cw / 2 + 9, 6], [x + cw / 2 + 9, 20]], 2, line, [1, 1]);
          const q = [[x + 2, 18 + t], [x + cw - 3, 18 - t], [x + cw - 2, 69 - t], [x + 3, 69 + t]]; k.poly(q, C[i]); if (!day) edge(k, q, 2, P); } });
      chars.forEach((c, i) => text('shop', c, { left: 8 + i * cw, width: cw + 'px', top: 18, lineHeight: '51px', textAlign: 'center', color: P, fontSize: en ? '23px' : '35px', transform: `rotate(${-tilt[i]}deg)` }));
      const a = row(80, line, Y); tools(2, 21, line, day ? P : K, ...a);
    }
  }
  window.SG = { set(k) { kind = k; last = ''; if (k === '0') { if (el) { el.remove(); el = null; } const s = $('sgCss'); if (s) s.remove(); } else { build(); } } };
  setInterval(() => { if (kind && kind !== '0') try { build(); } catch (e) { console.error(e); } }, 400);
})();
