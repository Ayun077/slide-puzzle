  // ==== 兩個玩法的試玩（替別人打、末班車）：由 two-plays-pack.py 塞進 game.js 的 renderPlay 前面，正式遊戲沒有這段 ====
  // parts：[第幾個孔, 零件, 星數]，孔的編號＝buildPegs 的順序
  const DUO = {
    noodle: { p: 'noodle', stage: 4, cash: 820, bill: 2200, parts: [[0, 'gold', 1], [5, 'mult', 1], [6, 'gold', 1], [10, 'abacus', 1]],
      ask: ['「我只剩五顆珠，帳單還差一大截。」', '「零件我全裝在左邊了，你看怎麼救？」'], win: '「救回來了！今天這碗麵我請。」', lose: '「沒關係，麵還熱著，吃一碗再走。」' },
    kid: { p: 'kid', stage: 3, cash: 640, bill: 1600, parts: [[7, 'gold', 2], [10, 'mult', 2], [6, 'piggy', 1]],
      ask: ['「我的零用錢只剩五顆珠了。」', '「好東西都裝在最下面，可是打不到…」'], win: '「哇！我要跟同學說是你打的！」', lose: '「沒關係，我明天再來！」' },
    rival: { p: 'rival', stage: 9, cash: 1500, bill: 3700, parts: [[8, 'saisen', 1], [5, 'omikuji', 1], [6, 'mult', 1], [4, 'split', 1]],
      ask: ['「我跟人打賭會贏，結果只剩五顆。」', '「這台交給你了，輸了算我的。」'], win: '「好！這次算我欠你的。」', lose: '「願賭服輸。走，吃麵去！」' },
    train: { p: 'guard', stage: 12, cash: 0, bill: 52000, secs: 60, inv: { gold: 2, split: 1, mult: 1, lantern: 1, recycle: 1 },
      ask: ['「末班車還有一分鐘，珠子隨你打。」', '「打到帳單的錢，就上車吧！」'], win: '「趕上了，快上車！」', lose: '「車開走了。明天同一時間再來。」' }
  };
  const DUO_BALLS = 5, DUO_GAP = 0.72, DUO_MAX = 30;
  let duoId = null;
  const duoBest = {};
  function duoStart(id) {
    const d = DUO[id];
    duoId = id;
    document.querySelectorAll('.modal:not(.hidden)').forEach(m => (m.id === 'featModal' ? m.remove() : m.classList.add('hidden')));
    // 大家同一個條件：不算自己買的改造、御守、磨珠與魂
    Object.assign(save, { gems: 999999, upgrades: {}, mainCharms: [], artifacts: [], marbleLv: {}, marbleSouls: {}, conqueredRegions: [], equippedMarble: 'glass', kugiTicket: 0 });
    save.settings.lang = 'zh-Hant'; save.settings.bgm = false; if (!d.secs) save.settings.autoFire = false; // 末班車留著主線的連發，手點也不會比它快
    startStage(d.stage, 'campaign', false, { duo: id });
    run.duo = { id, left: d.secs || 0, going: false, gap: 9, beep: 0, over: false, say: '', sayT: 0, cash: d.cash };
    run.stage = { ...run.stage, bills: [d.bill], boss: null };
    Object.assign(run, { mutator: null, synergyActive: false, relics: [], relicLevels: {}, mainCharms: [], cash: d.cash, dropsLeft: d.secs ? 9 : DUO_BALLS,
      wrenchLeft: d.secs ? 0 : 1, pinPulls: 0, nudgesLeft: d.secs ? 0 : 2, starterSwap: null, tulipOpen: 0, inventory: Object.fromEntries(Object.keys(PARTS).map(k => [k, (d.inv && d.inv[k]) || 0])) });
    const holes = run.pegs.filter(p => p.type !== 'pin');
    holes.forEach(p => { p.gold = false; p.lucky = false; if (p.type !== 'basic') p.type = 'empty'; });
    (d.parts || []).forEach(([i, type, level]) => { holes[i].type = type; holes[i].level = level; });
    run.selectedPeg = Object.keys(run.inventory).find(k => run.inventory[k] > 0) || 'split';
    gameView.classList.add('duo'); gameView.classList.toggle('duo-train', !!d.secs);
    const sh = document.getElementById('duoShut'); if (sh) sh.classList.remove('down');
    renderPartDrawer();
    updatePlayHUD();
  }
  function duoAsk(id) {
    const d = DUO[id], P = PATRONS[d.p];
    playStory({ bg: STAGES[d.stage].ch, badge: P.zh, title: d.secs ? '末班車' : '替別人打', endHint: '開打',
      lines: d.ask.map(text => ({ who: P.zh, face: P.face, scene: P.scene, text })) }, () => duoStart(id));
  }
  // 能不能射：末班車可以一直射，但手指連點有最短間隔，場上太多顆也先等
  function duoMayFire() {
    const u = run.duo;
    if (u.over) return false;
    if (!DUO[u.id].secs) return true;
    if (u.gap < DUO_GAP || run.balls.length >= DUO_MAX) return false;
    u.gap = 0; u.going = true;
    run.dropsLeft = 10; // 扣掉這顆還有 9 顆：珠子不限
    return true;
  }
  function duoTick(dt) {
    const u = run && run.duo;
    if (!u || u.over || run.gameOver) return;
    const d = DUO[u.id];
    u.sayT -= dt;
    if (!d.secs) {
      if (run.cash - u.cash >= (d.bill - d.cash) * 0.25) duoSay('好球！'); // 一次補上四分之一
      u.cash = run.cash;
      if (run.cash >= d.bill && run.dropsLeft > 0 && !run.balls.length) { run.dropsLeft = 0; run.waveHold = 0.8; } // 救回來了就不用再打
      return;
    }
    u.gap += dt;
    if (!u.going) return;
    const was = Math.ceil(u.left);
    u.left = Math.max(0, u.left - dt);
    if (u.left <= 10) {
      u.beep -= dt;
      if (u.beep <= 0) { u.beep = 0.5; u.lamp = !u.lamp; duoBell(u.lamp); }
    }
    if (Math.ceil(u.left) !== was || u.left <= 10) duoTrack();
    if (u.left <= 0) duoShut();
  }
  function duoSay(t) { const u = run.duo; u.say = t; u.sayT = 1.6; }
  function duoBell(hi) {
    if (!save.settings.sfx || sfxScale() <= 0) return;
    try { playHit(getAudio(), 'bell', BELL_HAND, 0.12 * sfxScale(), 0, hi ? 0.62 : 0.55); } catch (_) {}
  }
  function duoShut() {
    const u = run.duo;
    u.over = true; run.charging = false;
    const won = run.cash >= DUO[u.id].bill, at = run;
    const sh = document.getElementById('duoShut'); if (sh) sh.classList.add('down');
    setTimeout(() => { run === at && playSafeThud(); }, 420);
    setTimeout(() => { if (run === at) finishRun(won); }, 1300);
  }
  function playSafeThud() { try { playHit(getAudio(), 'taiko', DRUM_TAIKO, 0.4 * sfxScale(), 0); } catch (_) {} }
  // 盤面上方那一條：電車往車站開，開到就關門
  function duoTrack() {
    const cv = document.getElementById('duoTrack'), u = run && run.duo;
    if (!cv || !u || !DUO[u.id].secs) return;
    const c = cv.getContext('2d'), w = 640, k = 1 - u.left / DUO[u.id].secs, x = 128 + k * (w - 128 - 124);
    c.clearRect(0, 0, w, 52);
    c.fillStyle = '#eadbbf'; c.fillRect(0, 0, w, 52);
    c.fillStyle = '#241912'; c.fillRect(120, 43, w - 120, 3);
    for (let i = 128; i < w; i += 15) c.fillRect(i, 46, 6, 4);
    c.font = '900 30px "Shippori Mincho B1", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = u.left <= 10 ? '#a82b24' : '#241912'; c.fillText(String(Math.ceil(u.left)), 42, 28);
    c.fillStyle = '#241912'; c.fillRect(w - 26, 14, 4, 30); c.fillRect(w - 44, 4, 40, 18); // 站牌
    c.fillStyle = '#eadbbf'; c.fillRect(w - 40, 8, 32, 10); c.fillStyle = '#a82b24'; c.fillRect(w - 40, 14, 32, 4);
    c.fillStyle = '#a82b24'; c.fillRect(x, 13, 76, 26); // 車廂：下紅上奶油，兩扇窗
    c.fillStyle = '#f3e6cb'; c.fillRect(x, 13, 76, 12);
    c.fillStyle = '#241912'; c.fillRect(x - 1, 10, 78, 4); [9, 31, 53].forEach(q => c.fillRect(x + q, 16, 14, 8));
    [16, 60].forEach(q => { c.beginPath(); c.arc(x + q, 40, 5, 0, Math.PI * 2); c.fill(); });
    if (u.left <= 10) [80, 100].forEach((q, i) => { c.beginPath(); c.arc(q, 26, 8, 0, Math.PI * 2); c.fillStyle = !!i === !!u.lamp ? '#d8402f' : '#5c3419'; c.fill(); });
  }
  function duoHud() {
    const d = DUO[run.duo.id], P = PATRONS[d.p];
    putText(stageShortTitle, d.secs ? '末班車' : `${P.zh}的台`);
    putText(waveVal, '');
    duoTrack();
    const seat = document.getElementById('duoSeat');
    if (!seat || d.secs) return;
    if (seat.dataset.p !== d.p) { seat.dataset.p = d.p; if (window.drawStoryPortrait) window.drawStoryPortrait(seat.querySelector('canvas'), P.face); }
    const gap = Math.max(0, Math.round(d.bill - run.cash));
    putText(seat.querySelector('b'), gap ? `還差 $${gap.toLocaleString()}` : '夠了！');
    putText(seat.querySelector('span'), run.duo.sayT > 0 ? run.duo.say : '');
  }
  function duoHint() {
    const d = DUO[run.duo.id];
    if (!Object.values(run.inventory).some(n => n > 0)) { // 沒零件可裝時，這一行改講現在能做什麼
      const t = d.secs ? save.settings.autoFire ? '連發中' : '一直射！' : run.wrenchMode ? '點一個零件拔起來' : run.wrenchLeft > 0 ? '可以換一個零件的位置' : '瞄準，發射';
      if (drawerHint.dataset.k !== t) { drawerHint.dataset.k = t; drawerHint.innerHTML = `<span>${t}</span>`; }
    }
  }
  // 結果：請他出來講一句
  function duoEnd(won) {
    run.gameOver = true; run.duo.over = true;
    try { localStorage.removeItem(RUN_KEY); } catch (_) {}
    const id = run.duo.id, d = DUO[id], P = PATRONS[d.p], cash = Math.round(run.cash), face = document.createElement('canvas');
    face.width = 240; face.height = 300;
    if (window.drawStoryPortrait) window.drawStoryPortrait(face, P.face);
    const record = d.secs && cash > (duoBest[id] || 0); if (record) duoBest[id] = cash;
    const next = { noodle: 'kid', kid: 'rival', rival: 'noodle' }[id];
    if (won) sfxJackpotBell(true);
    openDemoPaper({
      title: d.secs ? (won ? '趕上了' : '沒趕上') : (won ? '救回來了' : '沒救成'), tag: d.secs ? `最高 $${(duoBest[id] || 0).toLocaleString()}` : '',
      demo: c => {
        c.fillStyle = won ? '#3d6b62' : '#4a4038'; c.fillRect(0, 0, 300, 170);
        c.drawImage(face, 20, 10, 128, 160);
        c.fillStyle = '#f3e6cb'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '900 27px "Shippori Mincho B1", serif'; c.fillText(`$${cash.toLocaleString()}`, 222, 66);
        c.font = '700 15px "Shippori Mincho B1", serif'; c.fillText(won ? `帳單 $${d.bill.toLocaleString()}` : `還差 $${(d.bill - cash).toLocaleString()}`, 222, 100);
      },
      say: won ? d.win : d.lose,
      buttons: d.secs ? [['再一次', '', () => duoStart(id)]] : [['再一次', won ? 'ghost' : '', () => duoStart(id), 1], ['下一位', won ? '' : 'ghost', () => duoAsk(next)]]
    });
  }
  function duoBoot() {
    const add = (html, at, where) => { const t = document.createElement('div'); t.innerHTML = html; at.insertAdjacentElement(where, t.firstElementChild); };
    add('<canvas id="duoTrack" width="640" height="52"></canvas>', document.getElementById('playfieldBezel'), 'beforebegin');
    add('<div id="duoShut"></div>', document.getElementById('playfieldBezel'), 'beforeend');
    add('<div id="duoSeat"><canvas width="96" height="120"></canvas><div><b></b><span></span></div></div>', document.querySelector('.tray-left'), 'afterbegin');
    const css = document.createElement('style');
    css.textContent = `.duo #hudBadgeBar, .duo #backToHubBtn, .duo:not(.duo-train) #autoFireBtn, .duo .relic-strip, .duo-train .tray-strip, .duo #regionArrivalStamp, .duo #boardRuleBanner { display: none !important; }
#duoTrack { display: none; width: 100%; height: 30px; flex-shrink: 0; } .duo-train #duoTrack { display: block; }
#duoSeat { display: none; align-items: center; gap: 7px; color: #f3e6cb; white-space: nowrap; } .duo .tray-lbl { display: none; } .duo:not(.duo-train) #duoSeat { display: flex; }
#duoSeat canvas { width: 32px; height: 40px; } #duoSeat b { display: block; font-size: 18px; line-height: 1.15; } .duo-train #wrenchBtn { display: none; } #duoSeat span { display: block; font-size: 13px; line-height: 1.2; }
#duoShut { position: absolute; inset: 0; z-index: 30; pointer-events: none; transform: translateY(-101%); background: repeating-linear-gradient(#6d6a62 0 15px, #4d4a44 15px 18px); }
#playfieldBezel { overflow: hidden; } #duoShut.down { transform: none; transition: transform .45s cubic-bezier(.6,0,1,.7); }`;
    document.head.appendChild(css);
    window.addEventListener('message', e => { if (e.source === window.parent && e.data && DUO[e.data.duo]) duoAsk(e.data.duo); });
    window.addEventListener('load', () => setTimeout(() => window.parent.postMessage({ duoReady: 1 }, '*'), 600));
  }
  if (!globalThis.__SHOWA_HEADLESS) duoBoot();
