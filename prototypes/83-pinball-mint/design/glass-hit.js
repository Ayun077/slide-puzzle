// 玻璃珠撞擊試玩：效果都在 ../glass-fx.js（遊戲用的同一份），這頁只是把還沒開放的花色也打開，讓珠子一直打
(() => {
  'use strict';
  const G = (id, ...items) => ({ id, name: id, items: items.map(([k, name]) => ({ id: k + '0', name, price: 0 })) });
  let flip = () => {};
  window.TRY_SHELF({
    key: 'showa_glass_hit_try2', none: false, css: '.game-view,.game-view *{visibility:hidden!important}',
    free: { text: v => (v ? '關掉效果比比看' : '打開效果'), flip: v => flip(v) },
    groups: [G('a', ['daruma', '達摩'], ['temari', '手鞠'], ['ball', '野球'], ['kasa', '蛇目傘']), G('b', ['neko', '貓'], ['fuji', '富士山'], ['nami', '大浪'], ['nekome', '貓眼']), G('c', ['tsubaki', '椿'], ['chochin', '燈籠'], ['kinu', '絹絲'], ['kingyo', '金魚']), G('d', ['yuki', '雪國'], ['usagi', '月見兔'], ['tsuru', '紙鶴'], ['soda', '汽水'])],
    patch(swap) {
      swap('function soloPaused() {', 'function soloPaused() { return false;'); // 第二次打開時新手導覽會跳出來：這頁把它藏著，遊戲卻一直暫停，珠子不發射
      swap("const linkLive = () => !!run && !run.vs && playOn('link');", 'const linkLive = () => false;'); swap('function boardEvOn() { return !!(', 'function boardEvOn() { return false && !!(');
    },
    icon(c, g, id, w) { const L = w && w.SHOWA_GLASS, k = L && L.byId(id); if (k) L.draw(c, k, L.pose(k), 50, 50, 42, true, 0.85); },
    apply(w, now, tab) { const v = now[tab]; if (!v) return; w.__g.ev(`save.glass = { own: ['${v}'], on: '${v}' }; if (run) run.balls.forEach(b => glassAt.delete(b)); 1`); try { w.__g.ev('getAudio()'); } catch (_) {} },
    start(w, app) {
      const ev = w.__g.ev; flip = v => w.SHOWA_HIT && w.SHOWA_HIT.flip(v);
      ev('save.settings.bgm = false; save.settings.sfx = true; glassFetch(); 1');
      const t = setInterval(() => { if (!w.SHOWA_GLASS || !w.SHOWA_HIT) return; clearInterval(t); w.SHOWA_HIT.READY.push(...w.SHOWA_HIT.KINDS); dispatchEvent(new Event('try-paint')); setTimeout(() => dispatchEvent(new Event('try-paint')), 1500); }, 100);
      const fit = () => { const cv = ev('canvas'), fr = app.querySelector('iframe'), top = app.querySelector('#panel').offsetTop, r = cv.getBoundingClientRect(), h = r.height, k = Math.min(1, (top - 12) / h), y = Math.max(6, (top - h * k) / 2); fr.style.transformOrigin = '50% 0'; fr.style.transform = `translateY(${y - r.top * k}px) scale(${k})`; };
      setTimeout(fit, 60); addEventListener('resize', () => setTimeout(fit, 120));
      ev("canvas.style.setProperty('visibility', 'visible', 'important');1");
      ev("(() => { save.tours = Object.assign([], { includes: () => true }); localStorage.removeItem(RUN_KEY); greetDue = false; startStage(1, 'campaign'); run.coachStep = 0; partIntroTick = () => false; run.pegs.forEach(p => { if (p.hole) { p.hole = false; p.type = 'basic'; } }); 1; })()");
      ev("window.__n = 0; setInterval(() => { if (!run || document.hidden) return; run.dropsLeft = 5; run.cash = Math.min(run.cash, 300); if (run.balls.length < 2) launchFromPlunger([0.62, 0.74, 0.68, 0.82, 0.57][window.__n++ % 5]); run.dropsLeft = 5; }, 1300); 1");
    }
  });
})();
