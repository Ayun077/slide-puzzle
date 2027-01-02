// 導覽提案（nav-look.html 用）：在真的遊戲上改排法，不動 game.js。v='A' 現在、'B' 方案
window.NAV_LOOK = g => {
  const ev = g.ev, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hub = $('#hubView'), on = () => g.v === 'B';
  const go = s => { ev(`${s}; sfxWoodThud(); renderHub()`); };
  const btn = (text, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', fn); return b; };
  // 底欄五格：劇情收進手帖，空出來的一格給「整備」（改造、彈珠、御守）
  const TABS = { stages: ['店面', 'home'], codex: ['手帖', 'codex'], story: ['整備', 'gear'], shop: ['商店', 'shop'], rank: ['排行', 'rank'] };
  const PREP = ['upgrades', 'marbles'];
  const where = () => { const t = ev('activeTab'); return t === 'story' ? 'codex' : t === 'shop' && PREP.includes(ev('shopView')) ? 'story' : t; };
  $('.bottom-tabs').addEventListener('click', e => {
    const t = e.target.closest('.b-tab'); if (!t || !on()) return;
    if (t.dataset.tab === 'story') { e.stopPropagation(); go(`activeTab = 'shop'; shopView = 'upgrades'`); }
    if (t.dataset.tab === 'shop') { e.stopPropagation(); go(`activeTab = 'shop'; shopView = 'cosmetics'`); }
  }, true);
  const head = document.createElement('div'); head.className = 'nv-head'; $('.sg').prepend(head);
  g.pre = () => {
    if (!on()) return;
    if (ev('activeTab') === 'stages' && ev('hubStageView') === 'parlor') ev('parlorDisplayCh = null'); // 主票永遠是正在打的那一關
  };
  g.post = () => {
    document.documentElement.classList.toggle('nv', on());
    if (!on()) { hub.classList.remove('nv-in'); ev('applyLocale()'); return; }
    const tab = ev('activeTab'), view = ev('hubStageView'), box = $('#hubContent'), home = tab === 'stages' && view === 'parlor';
    hub.classList.toggle('nv-in', !home);
    const now = where();
    $$('.b-tab').forEach(t => {
      const [n, ic] = TABS[t.dataset.tab];
      t.innerHTML = ev(`uiIcon('${ic}')`) + `<span>${n}</span>`;
      t.classList.toggle('active', t.dataset.tab === now);
      if (t.dataset.tab === 'story') t.classList.toggle('hidden', !ev(`featureOn('upgrades')`));
    });
    // 子頁頂端一條：從店面走進去的才有返回，返回永遠在左上、永遠回店面
    head.innerHTML = '';
    if (!home) {
      if (tab === 'stages') head.append(btn('‹ 店面', () => go(`hubStageView = 'parlor'`)));
      const b = document.createElement('b');
      b.textContent = tab === 'stages' ? { region: '選關', map: '地圖', challenge: '挑戰', versus: '對戰' }[view] : TABS[now][0];
      head.append(b);
    }
    if (home) homePage(box);
    if (tab === 'stages' && view === 'region') {
      const bar = $('.region-nav-bar', box); if (bar) bar.firstElementChild.replaceWith(btn('地圖', () => go(`hubStageView = 'map'`), 'sub-pill'));
    }
    if (tab === 'shop') {
      const ids = ['upgrades', 'marbles', 'cosmetics', 'hanabi', 'store', 'rake'], bar = $('.shop-sub-bar', box);
      if (bar) {
        $$('.sub-pill', bar).forEach((p, i) => { if (PREP.includes(ids[i]) !== (now === 'story')) p.remove(); });
        if (now === 'story') bar.append(btn('御守', () => ev('sfxWoodThud(); openStageKit()'), 'sub-pill'));
      }
    }
    if (now === 'codex') {
      let bar = $('.codex-tabs', box);
      if (!bar) { bar = document.createElement('div'); bar.className = 'sub-filter-bar codex-tabs'; box.prepend(bar); }
      const cv = tab === 'story' ? 'story' : ev('codexView'), col = ['keepsake', 'back', 'book'], dots = $$('.sub-pill.has-dot', bar).map(p => p.innerText.trim());
      bar.innerHTML = '';
      [['quests', '懸賞'], ['ach', '成就'], ['keepsake', '收藏'], ['story', '劇情']].forEach(([id, n]) => {
        const act = id === cv || (id === 'keepsake' && col.includes(cv));
        bar.append(btn(n, () => go(id === 'story' ? `activeTab = 'story'` : `activeTab = 'codex'; codexView = '${id}'`), `sub-pill${act ? ' active' : ''}${dots.includes(n) ? ' has-dot' : ''}`));
      });
      if (col.includes(cv)) {
        const two = document.createElement('div'); two.className = 'nv-sub2 full-span-card';
        [['keepsake', '名物'], ['back', '名畫'], ['book', '圖鑑']].forEach(([id, n]) => two.append(btn(n, () => go(`codexView = '${id}'`), id === cv ? 'on' : '')));
        bar.after(two);
      }
    }
  };
  // 放不下時只縮內容，分頁鈕不縮：原本整頁一起縮，換分頁會忽大忽小
  g.fit = (el, min) => {
    const bars = '.codex-tabs, .shop-sub-bar, .nv-sub2';
    if (!on() || el.id !== 'hubContent' || !$(bars, el)) return false;
    el.style.zoom = el.style.width = el.style.maxWidth = el.style.marginLeft = el.style.marginRight = ''; el.classList.remove('overfull');
    const rest = [...el.children].filter(c => !c.matches(bars)), set = z => rest.forEach(c => { c.style.zoom = z; }), over = () => el.scrollHeight > el.clientHeight + 1;
    set('');
    if (!el.clientHeight) return true;
    const used = el.scrollHeight - rest.reduce((h, c) => h + c.getBoundingClientRect().height, 0);
    for (let i = 0, z = 1; i < 6 && over(); i++) {
      z = z * (el.clientHeight - used) / (el.scrollHeight - used) - 0.002;
      if (z < min) { set(''); el.classList.add('overfull'); break; }
      set(z.toFixed(4));
    }
    if (over() && !el.classList.contains('overfull')) { set(''); el.classList.add('overfull'); }
    return true;
  };
  function homePage(box) {
    const ch = ev('homeCh()'), vista = $('#parlorVista', box), shelf = $('.home-shelf', box);
    if (!vista) return;
    const open = e => { e.stopImmediatePropagation(); go(`activeChapter = ${ch}; hubStageView = 'region'`); };
    vista.addEventListener('click', e => { if (!e.target.closest('.hub-guests, .guest-say, .greet-say, .hub-cat')) open(e); }, true); // 整張風景就是選關
    const pick = document.createElement('div'); pick.className = 'nv-pick';
    pick.innerHTML = `${ev(`regionShort(${ch})`)}<span>${ev(`STAGES.filter(s => s.ch === ${ch}).map(s => save.clearedStages.includes(s.id) ? 1 : 0)`).map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span><em>選關 ›</em>`;
    vista.append(pick);
    $('#parlorMarbleItem', shelf).addEventListener('click', e => { if (!ev(`featureOn('marbles')`)) return; e.stopImmediatePropagation(); go(`activeTab = 'shop'; shopView = 'marbles'`); }, true);
    const kit = ev('stageKitBtn()');
    if (kit) {
      const c = document.createElement('button'); c.type = 'button'; c.className = 'shelf-item tappable nv-charms';
      c.innerHTML = '<span class="nv-pair"></span><strong>御守</strong>'; c.firstElementChild.append(...$$('canvas', kit));
      c.addEventListener('click', () => ev('sfxWoodThud(); openStageKit()')); shelf.append(c);
    }
    const hero = $('.parlor-hero-card', box), resume = $('#parlorResumeBtn', box);
    hero.classList.toggle('nv-resume', !!resume);
    const stub = $('#parlorPlayBtn .ticket-stub b', box); if (stub && stub.textContent === '首領戰') stub.textContent = '開始';
    const vs = $('.parlor-mode-card.versus .pm-text b', box); if (vs) vs.textContent = '對戰';
    box.querySelectorAll('.parlor-mode-card .pm-text b').forEach(b => { b.textContent = b.textContent.replace(/\s*›$/, ''); });
  }
};
