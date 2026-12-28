/* 試玩：封印失敗的妖怪搬進主頁。只給 design/move-in/index.html 用，正式遊戲不載入。 */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const home = $('#homeScreen');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // line：剛搬來；stay：答應讓牠住；chat：住下來之後點牠
  const Y = {
    sodehiki: { ep: 2, name: '袖引小僧', line: '「你走太快了，我跟著袖子回來的。」', stay: '「那我站這裡。你要走再叫我。」', chat: ['「沒有啊，我沒拉。」', '「燈籠比較好拉。」', '「今天也很晚耶。」'] },
    ameonna: { ep: 18, name: '雨女', line: '「外面沒地方躲雨。雨是我帶來的就是了。」', stay: '「那先跟你說，窗台會濕。」', chat: ['「我有試過去晴天的地方。到了就下雨了。」', '「貓好像不喜歡我。」', '「傘借你，屋裡用得到。」'] },
    makuragaeshi: { ep: 42, name: '枕返', line: '「你家枕頭在哪？沒有？那我翻別的。」', stay: '「太好了，我今晚從貓開始。」', chat: ['「反過來比較好看啊。」', '「你摸一下就正了，很方便吧。」', '「我只翻，不偷。」'] }
  };
  const inside = new Map(); // id -> { el, kept, timer }
  let arriving = [];

  const css = document.createElement('style');
  css.textContent = `
  .mv { position: absolute; z-index: 16; padding: 0; border: 0; background: none; cursor: pointer; transform-origin: 50% 100%; -webkit-tap-highlight-color: transparent; }
  .mv img { display: block; width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; transform-origin: 50% 100%; pointer-events: none; }
  .mv:focus-visible { outline: 3px solid #f2c14e; }
  .mv.come { animation: mvCome .55s cubic-bezier(.3, .8, .4, 1) both; }
  .mv.go { animation: mvGo .4s ease-in both; pointer-events: none; }
  .mv.pull img { animation: mvPull .7s ease-in-out; }
  .mv.hop img { animation: mvHop .5s ease-out; }
  @keyframes mvCome { from { translate: 0 -46px; opacity: 0; } 60% { translate: 0 4px; opacity: 1; } }
  @keyframes mvGo { to { translate: 0 -60px; opacity: 0; } }
  @keyframes mvPull { 0%, 100% { rotate: 0deg; } 25%, 65% { rotate: -11deg; } 45% { rotate: -4deg; } }
  @keyframes mvHop { 40% { translate: 0 -12px; } }
  .mv-rain { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 50%; pointer-events: none; }
  .home-stage .mv, .home-stage .mv-wet { z-index: 3; } /* 墨丸和泡泡從前面經過 */
  .mv-wet { position: absolute; pointer-events: none; overflow: visible; }
  .mv-wet ellipse { fill: #7f9ed0; transform-origin: 50% 50%; transform-box: fill-box; animation: mvWet 7s ease-out both; }
  .mv-wet path { fill: #7f9ed0; animation: mvDrip 1.9s ease-in infinite; }
  .mv-wet path + path { animation-delay: -.8s; animation-duration: 2.6s; }
  @keyframes mvWet { from { transform: scaleX(.2); } }
  @keyframes mvDrip { 0% { transform: translateY(0) scale(.3); opacity: 1; } 35% { transform: translateY(2px); opacity: 1; } 95% { transform: translateY(var(--fall)); opacity: 1; } 100% { transform: translateY(var(--fall)); opacity: 0; } }
  .mv-turn { transition: rotate .42s cubic-bezier(.5, 0, .3, 1.35) !important; }
  .mv-flip { rotate: 180deg; }
  .mv-card { position: absolute; z-index: 40; width: 236px; padding: 6px 12px 8px; border: 5px solid transparent; border-image: url(assets/home/edge.webp) 20 / 5px stretch; background: #faf1d8 url(assets/ink/paper_lt.webp?v=3) 0 0 / 256px padding-box; color: #17100d; font-family: var(--wenkai), serif; }
  .mv-card b { display: block; color: #a52a22; font-size: 14px; }
  .mv-card p { margin: 2px 0 6px; font-size: 17px; line-height: 1.5; font-weight: 700; }
  .mv-card div { display: flex; align-items: center; justify-content: space-between; }
  .mv-card button { min-height: 44px; padding: 0 14px; border: 0; background: none; color: #a52a22; font: 700 17px var(--wenkai), serif; text-decoration: underline; text-underline-offset: 5px; cursor: pointer; }
  .mv-card button.main { background: #c83c32; color: #fff6e6; text-decoration: none; }
  .home-screen:has(.mv-card) #homeCatBubble { visibility: hidden; }
  .mv-flee { position: fixed; z-index: 90; pointer-events: none; }
  .mv-flee img { width: 100%; height: 100%; object-fit: contain; }
  @media (prefers-reduced-motion: reduce) { .mv, .mv img, .mv-wet * { animation: none !important; } .mv-turn { transition: none !important; } }`;
  document.head.append(css);

  const atHome = () => !home.classList.contains('hidden') && home.offsetHeight > 0;
  const idle = () => atHome() && !document.hidden && !$('.overlay.open') && !card;
  const box = sel => { // 換算成主頁裡的座標
    const r = (typeof sel === 'string' ? $(sel) : sel).getBoundingClientRect(), h = home.getBoundingClientRect();
    return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height, r: r.right - h.left, b: r.bottom - h.top };
  };
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const tell = () => parent.postMessage({ inside: [...inside.keys()] }, '*');

  /* ---- 站的位置：照真的層板量 ---- */
  function place() {
    // 已經進屋的，窗外就沒有牠的剪影
    const out = Object.keys(Y).find(id => Y[id].ep === Number(($('#homeCaseNo').textContent.match(/\d+/) || [])[0]));
    $('#homeCaseImg').style.visibility = inside.has(out) ? 'hidden' : '';
    for (const [id, y] of inside) {
      let h, bottom, x;
      if (id === 'sodehiki') { // 御朱印帳和燈籠中間
        const a = box('#homeStampBtn .home-tab-ic'), b = box('#homeShrineBtn .home-tab-ic');
        h = 66; bottom = box('#cabPlankTabs').y + 3; x = (a.r + b.x) / 2 - h * .36;
      } else if (id === 'ameonna') { // 窗台右邊，左邊會被墨丸的泡泡蓋住
        const s = box('.home-sill');
        h = Math.min(118, box('.home-moon').h * .8); bottom = s.y + 5; x = s.r - h * .66;
      } else { // 櫃頂左邊
        h = 84; bottom = box('.home-cabinet').y - 11; x = Math.max(58, box('#homeOmikujiBtn').r + 8);
      }
      const o = id === 'ameonna' ? box('.home-stage') : { x: 0, y: 0 };
      const [iw, ih] = { sodehiki: [373, 512], ameonna: [380, 512], makuragaeshi: [336, 512] }[id];
      Object.assign(y.el.style, { left: `${x - o.x}px`, top: `${bottom - h - o.y}px`, height: `${h}px`, width: `${h * iw / ih}px` });
    }
    if (wet) {
      const s = box('.home-sill'), o = box('.home-stage'), fall = box('.home-cabinet').y - 18 - s.y - s.h;
      Object.assign(wet.style, { left: `${s.r - 128 - o.x}px`, top: `${s.y - 1 - o.y}px`, width: '124px', height: `${s.h}px` });
      wet.setAttribute('viewBox', `0 0 124 ${s.h}`);
      wet.style.setProperty('--fall', `${fall}px`);
      wet.innerHTML = `<ellipse cx="60" cy="3" rx="58" ry="3.4"/><path d="M34 ${s.h - 2}q-4 7 0 9 4-2 0-9Z"/><path d="M92 ${s.h - 2}q-3 6 0 8 3-2 0-8Z"/>`;
    }
  }

  /* ---- 雨女：窗外下雨、窗台積水 ---- */
  let rain = null, wet = null;
  function startRain() {
    const c = document.createElement('canvas'), moon = $('.home-moon'), g = c.getContext('2d');
    c.className = 'mv-rain'; c.width = c.height = 440; moon.append(c);
    wet = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wet.setAttribute('class', 'mv-wet'); $('.home-stage').append(wet);
    const drops = Array.from({ length: 34 }, () => ({ x: Math.random() * 480, y: Math.random() * 440, l: 20 + Math.random() * 26, v: 6 + Math.random() * 4 }));
    rain = { c, raf: 0 };
    const draw = () => {
      if (!rain) return;
      if (!calm) rain.raf = requestAnimationFrame(draw);
      if (!atHome()) return;
      g.clearRect(0, 0, 440, 440); g.strokeStyle = '#5f7fb8'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
      for (const d of drops) {
        g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * .16, d.y + d.l);
        d.y += d.v; d.x -= d.v * .16;
        if (d.y > 440) { d.y = -d.l; d.x = Math.random() * 500; }
      }
      g.stroke();
    };
    draw();
  }
  function stopRain() { if (rain) { cancelAnimationFrame(rain.raf); rain.c.remove(); wet.remove(); rain = wet = null; } }

  /* ---- 枕返：把東西翻過來，摸到就翻正。「繼續」不翻 ---- */
  const FLIP = ['#homeDailyBtn', '#homeEndlessBtn', '#homeZukanBtn .home-tab-ic', '#homeStampBtn .home-tab-ic', '#homeShrineBtn .home-tab-ic', '#homeGramophone img', '#homeOmikujiBtn', '#homeRulesBtn .hang-tag-txt', '#homeGearBtn .hang-tag-txt', '#homeCaseCat .sumimaru-rig'];
  const flipped = () => [...document.querySelectorAll('.mv-flip')];
  const upright = el => { el.classList.remove('mv-flip'); };
  function flipOne() {
    const all = flipped();
    if (all.length >= 3) return upright(all[0]);
    const pool = FLIP.map($).filter(e => e && !all.includes(e) && e.offsetHeight && !e.closest('.hidden') && !e.closest('.mv-tug'));
    const el = pool[Math.floor(Math.random() * pool.length)];
    if (!el) return;
    el.classList.add('mv-turn');
    el.style.transformOrigin = el.style.transformOrigin || '50% 50%';
    void el.offsetWidth;
    el.classList.add('mv-flip');
    if (el.matches('.sumimaru-rig')) setTimeout(() => upright(el), 2600); // 貓自己會翻回來
  }

  /* ---- 袖引小僧：拉你碰到的東西 ---- */
  function tug(el) {
    const y = inside.get('sodehiki'); if (!y || !el) return;
    replay(y.el, 'pull');
    if (calm) return;
    const a = box(el), b = box(y.el), dx = b.x + b.w / 2 - a.x - a.w / 2, dy = b.y + b.h / 2 - a.y - a.h / 2, n = Math.hypot(dx, dy) || 1;
    const t = `${dx / n * 11}px ${dy / n * 7}px`;
    el.animate([{ translate: '0 0' }, { translate: t, offset: .25 }, { translate: '0 0', offset: .45 }, { translate: t, offset: .65 }, { translate: '0 0' }], { duration: 700, easing: 'ease-in-out' });
  }

  const act = {
    sodehiki: () => tug($(Math.random() < .6 ? '#homeShrineBtn .home-tab-ic' : '#homeStampBtn .home-tab-ic')),
    ameonna: () => {},
    makuragaeshi: () => { replay(inside.get('makuragaeshi').el, 'hop'); flipOne(); }
  };
  function schedule(id, first) {
    const y = inside.get(id); if (!y) return;
    const base = y.kept ? 14000 : 6500; // 答應讓牠住，牠就收斂一點
    y.timer = setTimeout(() => { if (idle()) act[id](); schedule(id); }, first ? 1600 : base + Math.random() * 3000);
  }

  /* ---- 紙條 ---- */
  let card = null;
  function closeCard() { card?.remove(); card = null; }
  function openCard(id, text, ask) {
    closeCard();
    const y = inside.get(id); if (!y) return;
    card = document.createElement('div');
    card.className = 'mv-card'; card.setAttribute('role', 'dialog');
    card.innerHTML = `<b>${Y[id].name}</b><p>${text}</p><div><button type="button" class="${ask ? 'main' : ''}" data-a="seal">去封印</button>${ask ? '<button type="button" data-a="keep">讓牠住</button>' : ''}</div>`;
    home.append(card);
    const b = box(y.el), W = home.clientWidth, h = card.offsetHeight;
    card.style.left = `${Math.max(10, Math.min(W - 246, b.x + b.w / 2 - 118))}px`;
    card.style.top = `${b.y - h - 8 > 8 ? b.y - h - 8 : b.b + 8}px`;
    const go = box('#homeStartBtn'); // 「繼續」永遠不能被擋住：會壓到就改放牠左邊、委託紙下面
    if (card.offsetTop < go.b && card.offsetTop + h > go.y) {
      card.style.width = '216px';
      card.style.left = `${Math.max(6, b.x - 222)}px`;
      card.style.top = `${box('#cabPlankCase').y + 4}px`;
    }
    card.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'seal') { closeCard(); enter(Y[id].ep); }
      if (a === 'keep') { y.kept = true; openCard(id, Y[id].stay, false); }
    });
  }
  function enter(ep) { // 借用圖鑑「案件」裡的接取按鈕
    $('#homeZukanBtn').click(); $('#tabLevelsBtn').click();
    document.querySelectorAll('#levelList .level-item')[ep - 1].querySelector('.li-go').click();
  }

  /* ---- 搬進、搬走 ---- */
  function add(id, greet) {
    if (inside.has(id)) return;
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'mv come'; el.setAttribute('aria-label', Y[id].name);
    el.innerHTML = `<img src="assets/${id}.png" alt="">`;
    (id === 'ameonna' ? $('.home-stage') : home).append(el);
    const y = { el, kept: false, said: 0 };
    inside.set(id, y);
    el.addEventListener('click', () => {
      if (card) return closeCard();
      replay(el, 'hop');
      openCard(id, y.kept ? Y[id].chat[y.said++ % 3] : Y[id].line, !y.kept);
    });
    if (id === 'ameonna') startRain();
    place(); schedule(id, true); tell();
    if (greet) setTimeout(() => { if (inside.has(id) && atHome() && !$('.overlay.open')) openCard(id, Y[id].line, true); }, 700);
  }
  function drop(id) {
    const y = inside.get(id); if (!y) return;
    clearTimeout(y.timer); inside.delete(id); closeCard();
    y.el.classList.remove('come'); y.el.classList.add('go'); setTimeout(() => y.el.remove(), 420);
    if (id === 'ameonna') stopRain();
    if (id === 'makuragaeshi') flipped().forEach(upright);
    place(); tell();
  }

  /* ---- 接上真的遊戲 ---- */
  const current = () => Object.keys(Y).find(id => Y[id].ep === Number(($('#levelIndicator').textContent.match(/\d+/) || [])[0]));
  // 發動失敗：妖怪從盤面跳出去，往「主頁」的方向跑
  let wasShaking = false;
  new MutationObserver(() => {
    const on = $('#boardWrap').classList.contains('shake');
    if (on && !wasShaking) {
      const id = current();
      if (id && !inside.has(id) && !arriving.includes(id)) { arriving.push(id); flee(id); }
    }
    wasShaking = on;
  }).observe($('#boardWrap'), { attributes: true, attributeFilter: ['class'] });
  function flee(id) {
    if (calm) return;
    const from = $('#boardWrap').getBoundingClientRect(), to = $('#backHomeBtn').getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'mv-flee'; f.innerHTML = `<img src="assets/${id}.png" alt="">`;
    const s = 96, x0 = from.left + from.width / 2 - s / 2, y0 = from.top + from.height / 2 - s / 2, x1 = to.left + to.width / 2 - s / 2, y1 = to.top + to.height / 2 - s / 2;
    Object.assign(f.style, { width: `${s}px`, height: `${s}px`, left: '0', top: '0' });
    document.body.append(f);
    f.animate([
      { translate: `${x0}px ${y0}px`, opacity: 1 }, { translate: `${x0}px ${y0 - 34}px`, offset: .22 }, { translate: `${x0}px ${y0}px`, offset: .4 },
      { translate: `${(x0 + x1) / 2}px ${Math.min(y0, y1) + 30}px`, offset: .7 }, { translate: `${x1}px ${y1}px`, scale: '.35', opacity: 1 }
    ], { duration: 1150, easing: 'ease-in-out' }).onfinish = () => {
      f.remove();
      $('#backHomeBtn').animate([{ rotate: '0deg' }, { rotate: '9deg' }, { rotate: '-6deg' }, { rotate: '0deg' }], 420);
    };
  }
  // 封住了：從家裡離開
  const set = localStorage.setItem;
  localStorage.setItem = (k, v) => {
    set(k, v);
    if (k !== 'kekkai_seal_cleared_v2') return;
    const done = JSON.parse(v);
    for (const id in Y) if (done.includes(Y[id].ep)) { arriving = arriving.filter(a => a !== id); drop(id); }
  };
  new MutationObserver(() => {
    closeCard();
    if (!atHome()) return;
    requestAnimationFrame(place);
    if (arriving.length) { const list = arriving; arriving = []; setTimeout(() => list.forEach((id, i) => add(id, i === 0)), 450); }
  }).observe(home, { attributes: true, attributeFilter: ['class'] });

  home.addEventListener('pointerdown', e => {
    if (card && !card.contains(e.target) && !e.target.closest('.mv')) closeCard();
    const b = e.target.closest('button');
    if (!b || b.closest('.mv, .mv-card')) return;
    if (b.id !== 'homeStartBtn') tug(b.querySelector('.home-tab-ic') || b);
    const f = b.matches('.mv-flip') ? b : b.querySelector('.mv-flip');
    if (f) upright(f);
  }, true);
  addEventListener('resize', () => { closeCard(); place(); });
  document.fonts?.ready.then(place);

  window.moveIn = {
    toggle: id => { if (inside.has(id)) return drop(id); if (atHome()) return add(id, true); if (!arriving.includes(id)) arriving.push(id); $('#backHomeBtn').click(); },
    act: id => act[id](), state: () => ({ inside: [...inside.keys()], arriving, flipped: flipped().length })
  };
  tell();
})();
