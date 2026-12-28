// 酉市熊手（試作）：由 design/kumade.html 放進真的遊戲裡執行，只蓋掉商店最下面那一塊。
// 門檻、名稱、效果都讀遊戲自己的 spendLadder()／spendRewardInfo()，這裡不另外抄數字。
{
  const W = 360, H = 540;
  const css = document.createElement('style');
  css.textContent = `
    .kmd { grid-column: 1 / -1; position: relative; width: 100%; max-width: 420px; margin: 0 auto; }
    .kmd-head { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #29211f; color: #eae3d0; font-family: var(--font-display); }
    .kmd-head strong { font-size: 19px; } .kmd-head span { font-size: 15px; font-weight: 900; color: #f6c453; }
    .kmd-rake { position: relative; width: 100%; aspect-ratio: ${W} / ${H}; }
    .kmd-rake > canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .kmd-it { position: absolute; transform: translate(-50%, -50%); padding: 0; border: 0; background: none; font: inherit; cursor: pointer; }
    .kmd-it::after { content: ''; position: absolute; left: 50%; top: 50%; width: max(100%, 44px); height: max(100%, 44px); transform: translate(-50%, -50%); }
    .kmd-it canvas { display: block; width: 100%; height: 100%; }
    .kmd-it small { position: absolute; z-index: 1; left: 50%; bottom: -8px; transform: translateX(-50%); padding: 0 4px; background: #29211f; color: #eae3d0; font-size: 12px; font-weight: 900; line-height: 15px; white-space: nowrap; }
    .kmd-it.next small { background: #f6c453; color: #29211f; }
    .kmd-it:focus-visible { outline: 3px solid #3d55c2; outline-offset: 2px; }
    .kmd-it.hide canvas { visibility: hidden; }
    .kmd-it.tied { animation: kmdTie .5s cubic-bezier(.3,1.5,.5,1); }
    .kmd-tag { position: absolute; left: 50%; bottom: 1.5%; transform: translateX(-50%); min-width: 176px; min-height: 44px; padding: 5px 14px; border: 3px solid #29211f; background: #eae3d0; color: #29211f; font: 900 16px/1.3 var(--font-display); text-align: center; white-space: nowrap; cursor: pointer; }
    .kmd-tag b { color: #a5332a; }
    .kmd-fly { position: fixed; z-index: 9999; pointer-events: none; transition: transform .42s cubic-bezier(.5,0,.7,1); }
    @keyframes kmdTie { 0% { transform: translate(-50%, -50%) scale(1.5); } 55% { transform: translate(-50%, -50%) rotate(-9deg); } 100% { transform: translate(-50%, -50%); } }
    @media (prefers-reduced-motion: reduce) { .kmd-it.tied { animation: none; } .kmd-fly { transition: none; } }`;
  document.head.append(css);

  // 熊手上不再掛熊手：8,000 那檔改叫大入袋（中央大當加錢，效果不變）
  Object.assign(MAIN_CHARMS.rake, { zh: '大入袋', ja: '大入袋', en: 'Full-House Bag' });
  CHARM_ART.rake = q => {
    q.f(q.b(21, 6, 58, 88, 3), CA.W, CA.Wd);
    q.n(q.b(27, 12, 46, 76, 1), CA.G);
    q.n('M21 6H79V19L50 28L21 19Z', CA.W);
    c2(q, '大', 46); c2(q, '入', 71);
  };
  function c2(q, s, y) { q.c.fillStyle = SIL.ink; q.c.font = '900 27px "Noto Serif TC", serif'; q.c.textAlign = 'center'; q.c.textBaseline = 'middle'; q.c.fillText(s, 50, y); }
  Object.keys(charmCv).filter(k => k.startsWith('rake:')).forEach(k => delete charmCv[k]);

  // 位置：越往上越貴；御用金塞在每排兩端
  const SLOT = {
    0: [116, 396, 54], 150: [180, 402, 54], 200: [244, 396, 54], 30: [64, 384, 30], 60: [296, 384, 30],
    450: [84, 324, 56], 600: [148, 330, 56], 1000: [212, 330, 56], 1600: [276, 324, 56], 300: [30, 324, 32], 800: [330, 324, 32],
    2000: [52, 252, 58], 2500: [116, 256, 58], 3600: [180, 258, 58], 4400: [244, 256, 58], 5000: [308, 252, 58],
    8000: [104, 178, 64], 10000: [180, 170, 78], 9000: [256, 178, 64], 1300: [48, 184, 36], 6000: [312, 184, 36]
  };

  function drawRake(cv) {
    const c = cv.getContext('2d'); c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); c.lineJoin = c.lineCap = 'round';
    const line = (d, w, col, out = 5) => { const p = new Path2D(d); c.strokeStyle = PRINT.K; c.lineWidth = w + out; c.stroke(p); c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
    // 竹柄
    line('M180 392V534', 19, PRINT.Y);
    [446, 462].forEach(y => { c.fillStyle = PRINT.K; c.fillRect(169, y, 22, 3); });
    // 竹爪：從柄頭往外散開，尖端往前彎成鉤
    for (const i of [-4, 4, -3, 3, -2, 2, -1, 1, 0]) {
      const x = 180 + i * 39, y = 22 + i * i * 4.2, k = i < 0 ? -1 : 1, lean = i * 5;
      line(`M${180 + i * 11} 400Q${180 + i * 30} 230 ${x - lean} ${y + 30}Q${x} ${y - 4} ${x + k * 9} ${y - 2}Q${x + k * 17} ${y + 2} ${x + k * 13} ${y + 17}`, 10, PRINT.Y, 5);
    }
    // 一道紅繩把竹爪綁成一排
    line('M22 128Q180 34 338 128', 5, PRINT.RD, 4);
    // 底板：收在竹爪中段，吉祥物疊在上面
    const fan = new Path2D('M92 424Q180 446 268 424L340 282Q352 186 296 158Q180 104 64 158Q8 186 20 282Z');
    c.fillStyle = PRINT.RD; c.fill(fan); c.strokeStyle = PRINT.K; c.lineWidth = 5; c.stroke(fan);
    c.save(); c.clip(fan);
    for (let i = 0; i < 26; i++) { const a = Math.PI * (1.02 + i / 26 * 0.98); printCut(c, 180 + Math.cos(a) * 70, 428 + Math.sin(a) * 70, 180 + Math.cos(a) * 340, 428 + Math.sin(a) * 340, 2.6 + printWob(i, 1), '#d9584b'); }
    c.restore();
    // 注連繩與紙垂，壓在柄頭
    line('M84 428Q180 456 276 428', 11, PRINT.PP, 5);
    for (let i = 0; i < 13; i++) { const t = i / 12, x = 88 + t * 184, y = 430 + Math.sin(t * Math.PI) * 13; printCut(c, x - 3, y + 5, x + 4, y - 5, 1.2, PRINT.K); }
    [112, 248].forEach(x => { printPoly(c, [[x - 7, 440], [x + 7, 440], [x + 7, 454], [x + 13, 454], [x + 2, 474], [x + 2, 461], [x - 7, 461]], PRINT.PP); c.strokeStyle = PRINT.K; c.lineWidth = 2; c.stroke(); });
  }

  const spentNow = () => Math.max(0, Number(walletState().spend) || 0);
  const owned = t => t.charm ? vsCharmState().unlocked.includes(t.charm) : t.gmarble ? save.unlockedMarbles.includes(t.gmarble)
    : t.gpart ? giftPartsOwned().includes(t.gpart) : t.mcharm ? mainCharmsOwned().includes(t.mcharm) : spentNow() >= t.spend;
  const nt = n => `NT$${n.toLocaleString()}`;

  // 吉祥物本體：還沒拿到的只剩紙色剪影和虛線
  function paintItem(cv, t, own) {
    const c = cv.getContext('2d'), info = spendRewardInfo(t);
    const draw = c1 => {
      const k = cv.width / 48; c1.setTransform(k, 0, 0, k, 0, 0); c1.clearRect(0, 0, 48, 48);
      if (t.ingot) { c1.lineWidth = 2; c1.strokeStyle = PRINT.K; drawKoban(c1, 24, 24, 31); }
      else if (t.charm || t.mcharm) drawRelicIcon(c1, t.charm || t.mcharm, 24, 24, 22);
      else info.draw(c1.canvas);
    };
    if (own) { draw(c); return; }
    const k = cv.width / 48, body = () => { c.beginPath(); if (t.ingot) c.ellipse(24, 24, 15.5, 21.7, 0, 0, Math.PI * 2); else c.arc(24, 24, 20.5, 0, Math.PI * 2); };
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 48, 48);
    body(); c.fillStyle = PRINT.PP; c.fill();
    const off = document.createElement('canvas'); off.width = off.height = cv.width; draw(off.getContext('2d'));
    c.save(); body(); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'grayscale(1)'; c.globalAlpha = 0.3; c.drawImage(off, 0, 0); c.restore();
    c.setTransform(k, 0, 0, k, 0, 0); body(); c.setLineDash([4, 3.2]); c.lineWidth = 2; c.strokeStyle = PRINT.K; c.stroke();
  }
  const titleOf = t => t.ingot ? L(`御用金 ${t.ingot.toLocaleString()}`, `御用金 ${t.ingot.toLocaleString()}`, `${t.ingot.toLocaleString()} Koban`) : spendRewardInfo(t).name;
  const need = t => t.spend ? L(`累計 ${nt(t.spend)}，還差 ${nt(Math.max(0, t.spend - spentNow()))}`, `累計 ${nt(t.spend)}`, `At ${nt(t.spend)} total`) : L('買支持包附贈', '応援パックに付属', 'Comes with the Support Pack');

  let hidden = new Set(); // 正要綁上去、還沒秀的
  const look = t => {
    const info = spendRewardInfo(t), own = owned(t);
    openModeSheet({ draw: cv => paintItem(cv, t, true), title: titleOf(t), badge: own ? L('已綁上', '付いています', 'Tied on') : need(t), jade: own, sheet: () => ({ info: info.lines.filter(Boolean) }) });
  };

  buildCharmLadder = function () {
    const tiers = spendLadder(), next = tiers.find(t => t.spend && !owned(t)) || tiers.find(t => !owned(t));
    const el = document.createElement('div'); el.className = 'kmd';
    el.innerHTML = `<div class="kmd-head"><strong>${L('酉市熊手', '酉の市の熊手', 'Lucky Rake')}</strong><span>${L('累計', '累計', 'Total')} ${nt(spentNow())}</span></div><div class="kmd-rake"><canvas width="${W * 3}" height="${H * 3}"></canvas></div>`;
    const rake = el.lastChild; drawRake(rake.firstChild);
    tiers.forEach(t => {
      const s = SLOT[t.spend]; if (!s) throw new Error(`熊手上沒有留位置：${t.spend}`);
      const own = owned(t) && !hidden.has(t.spend), b = document.createElement('button');
      b.type = 'button'; b.className = `kmd-it${own ? ' on' : t === next ? ' next' : ''}`; b.dataset.spend = t.spend;
      b.style.cssText = `left:${s[0] / W * 100}%;top:${s[1] / H * 100}%;width:${s[2] / W * 100}%;aspect-ratio:1`;
      if (t.ingot) b.style.width = `${s[2] * 1.25 / W * 100}%`;
      const cv = document.createElement('canvas'); cv.width = cv.height = 192; paintItem(cv, t, own); b.append(cv);
      b.setAttribute('aria-label', `${titleOf(t)}，${own ? L('已綁上', '付いています', 'Tied on') : need(t)}`);
      if (!own) b.insertAdjacentHTML('beforeend', `<small>${t.spend ? t.spend.toLocaleString() : L('支持包', '応援', 'Pack')}</small>`);
      b.addEventListener('click', () => look(t)); rake.append(b);
    });
    const tag = document.createElement('button'); tag.type = 'button'; tag.className = 'kmd-tag';
    tag.innerHTML = !next ? L('綁滿了', '満願', 'All tied on') : !next.spend ? L(`只差支持包的<br>${titleOf(next)}`, `あとは応援パックの<br>${titleOf(next)}`, `Only the Support Pack's<br>${titleOf(next)} left`) : !spentNow() ? L('常來光顧<br>攤主就多綁一件', 'ひいきにすると<br>縁起物がひとつ増える', 'Every visit,<br>one more charm')
      : L(`再 <b>${nt(next.spend - spentNow())}</b><br>綁上${titleOf(next)}`, `あと <b>${nt(next.spend - spentNow())}</b><br>${titleOf(next)}`, `<b>${nt(next.spend - spentNow())}</b> more<br>${titleOf(next)}`);
    if (next) tag.addEventListener('click', () => look(next)); else tag.disabled = true;
    rake.append(tag);
    return el;
  };

  // 儲值到帳後：一次秀一件，按下去就飛上熊手。同一次的御用金合成一件，免得連點六次
  window.__kmdShow = fresh => {
    const gold = fresh.filter(t => t.ingot), queue = fresh.filter(t => !t.ingot).map(t => [t]);
    if (gold.length) queue.unshift(gold);
    hidden = new Set(fresh.map(t => t.spend)); renderHub();
    const slot = t => document.querySelector(`.kmd-it[data-spend="${t.spend}"]`);
    const center = () => { const r = document.querySelector('.kmd-rake'); if (r) r.scrollIntoView({ block: 'center' }); };
    const finish = () => { hidden.clear(); renderHub(); requestAnimationFrame(center); };
    const tie = (group, done) => {
      group.forEach(t => hidden.delete(t.spend)); sfxWoodThud();
      const from = modeSheetEl.querySelector('.ms-top canvas').getBoundingClientRect();
      renderHub(); center();
      let left = group.length;
      group.forEach(t => {
        const b = slot(t), to = b.getBoundingClientRect(), f = document.createElement('canvas');
        b.classList.add('hide'); f.width = f.height = 192; paintItem(f, t, true); f.className = 'kmd-fly';
        f.style.cssText = `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px;transform:translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`;
        document.body.append(f); void f.offsetWidth; f.style.transform = 'none';
        setTimeout(() => { f.remove(); b.classList.remove('hide'); b.classList.add('tied'); sfxChinJara(); if (!--left) setTimeout(done, 520); }, 430);
      });
    };
    const step = () => {
      const g = queue.shift(); if (!g) { finish(); return; }
      const t = g[0], sum = g.reduce((n, x) => n + (x.ingot || 0), 0);
      const buttons = [{ label: L('綁上去', '結ぶ', 'Tie it on'), onClick: () => tie(g, step) }];
      if (queue.length >= 3) buttons.push({ label: L(`剩下 ${queue.length} 件一起綁`, `残り${queue.length}つもまとめて`, `Tie the other ${queue.length} too`), cls: 'secondary', onClick: () => tie(g.concat(...queue.splice(0)), step) });
      openModeSheet({ draw: cv => paintItem(cv, t, true), title: sum ? L(`御用金 ${sum.toLocaleString()}`, `御用金 ${sum.toLocaleString()}`, `${sum.toLocaleString()} Koban`) : titleOf(t),
        sheet: () => ({ noBack: true, info: [sum ? L('直接加進御用金', 'そのまま加算', 'Added to your Koban') : spendRewardInfo(t).lines[0]], buttons }) });
      // 點外面或返回鍵不會把東西弄丟：直接當作已綁上
      const el = modeSheetEl, seen = () => { if (!el.classList.contains('hidden')) return; ob.disconnect(); setTimeout(() => { if (hidden.has(t.spend) && el.classList.contains('hidden')) { queue.length = 0; finish(); } }, 0); };
      const ob = new MutationObserver(seen); ob.observe(el, { attributes: true, attributeFilter: ['class'] });
    };
    step();
  };
}
1;
