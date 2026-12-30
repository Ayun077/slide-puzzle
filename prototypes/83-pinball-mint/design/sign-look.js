// 主頁招牌的三個提案（比較頁 sign-look.html 用）。畫面全用店門口那支筆刷；按鈕轉按原本的按鈕，所以都是真的能按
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
    const key = [kind, lang, name, gold, kob, hasK, doll, title, shop, spin, W].join('|');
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
    if (kind === 'A') { // 暖簾：人站在櫃檯後面，從暖簾底下看出來
      ink('bg', RW, k => { k.box(0, 0, RW, H, P); k.box(0, 60, RW, 50, T); });
      ink('fg', RW, (k, x) => {
        const n = 5, w = RW / n; for (let i = 0; i < n; i++) { const d = [38, 41, 37, 40, 38][i]; k.poly([[i * w + 1, 8], [(i + 1) * w - 1, 8], [(i + 1) * w - 2, d], [i * w + 2, d + 1]], U); k.brush([[i * w + w * 0.18, 12], [i * w + w * 0.15, d - 5]], 2.4, DU); }
        k.brush([[-4, 7], [RW / 2, 8], [RW + 4, 7]], 8, K, [1, 1]); });
      fig(0, 0, 150, 106, 160, -12, 0);
      ink('fg', RW, k => { k.box(-4, 104, RW + 8, 40, K); k.brush([[0, 105], [RW / 2, 104], [RW, 105]], 3, LR, [0.7, 0.7]); });
      text('shop', shop, { left: 142, top: 15, fontSize: /[a-z]/i.test(shop) ? '12px' : '17px', letterSpacing: /[a-z]/i.test(shop) ? '0' : '1px' });
      text('nm', name, { left: 148, top: 66, fontSize: fit(RW - 160, 34) + 'px', color: K }); if (title) text('ti', title, { left: 148, top: 45 }, true);
      me(); tools(4, 1, K, P, 12, 105, 6, 88);
    } else if (kind === 'B') { // 紅藍對開：跟對戰畫面同一套
      ink('bg', RW, k => { k.box(0, 0, RW, H, R); for (let i = 0; i < 6; i++) k.brush([[RW * 0.3, 40 + i * 26], [RW + 10, -14 + i * 26]], 4, DR); k.poly([[0, 0], [RW * 0.5, 0], [RW * 0.36, H], [0, H]], U); for (let i = 0; i < 6; i++) k.brush([[-6, 34 + i * 26], [RW * 0.4, 0 + i * 26]], 4, DU); k.brush([[RW * 0.5, -4], [RW * 0.43, H / 2], [RW * 0.36, H + 4]], 9, K, [1, 1]); });
      fig(0, 0, RW * 0.5, 106, 184, -26, -12);
      ink('fg', RW, k => k.poly([[-4, 104], [RW + 4, 98], [RW + 4, H + 4], [-4, H + 4]], K));
      text('shop', shop, { left: RW * 0.5 + 10, top: /[a-z]/i.test(shop) ? 7 : 13, fontSize: '14px', width: '84px', whiteSpace: 'normal', lineHeight: '16px' });
      text('nm', name, { left: RW * 0.47, top: 62, fontSize: fit(RW * 0.53 - 14, 36) + 'px' }); if (title) text('ti', title, { left: RW * 0.48, top: 41 }, true);
      me(); tools(2, 0, K, P, 12, 104, 6, 86);
    } else { // 立看板：直的店名招牌，人像襯一顆紅太陽
      ink('bg', RW, k => { k.box(0, 4, RW, H - 4, K); k.disc(104, 62, 50, LR); k.brush([[52, 104], [RW / 2, 103], [RW + 4, 104]], 3, P, [0.6, 0.6]); });
      fig(44, 0, 122, 103, 158, -20, -4);
      ink('fg', RW, k => { k.poly([[6, 0], [42, 1], [41, 128], [7, 127]], R); k.brush([[11, 5], [37, 6], [36, 123], [12, 122], [11, 5]], 2.2, P, [0.8, 0.8]); });
      text('shop', shop, { left: 13, top: 10, width: '22px', height: '108px', writingMode: 'vertical-rl', textAlign: 'center', fontSize: /[a-z]/i.test(shop) ? '12px' : '19px', lineHeight: '22px' });
      text('nm', name, { left: 164, top: 62, fontSize: fit(RW - 176, 34) + 'px' }); if (title) text('ti', title, { left: 164, top: 42 }, true);
      me(); tools(2, 2, P, K, 54, 104, 6, 88);
    }
  }
  window.SG = { set(k) { kind = k; last = ''; if (k === '0') { if (el) { el.remove(); el = null; } const s = $('sgCss'); if (s) s.remove(); } else { build(); } } };
  setInterval(() => { if (kind && kind !== '0') try { build(); } catch (e) { console.error(e); } }, 400);
})();
