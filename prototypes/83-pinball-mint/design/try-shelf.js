// 花金錠試玩頁共用（2027-01-01）：上面是真的遊戲（測試存檔，不碰玩家進度、不連伺服器），下面一排架子。零件造型、店貓的東西都用這支
window.TRY_SHELF = cfg => {
  'use strict';
  const get = u => fetch(u, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(u); return r.text(); });
  if (new URLSearchParams(location.search).get('frame')) {
    (async () => {
      const [html, game] = await Promise.all(['../index.html', '../game.js'].map(get)); let s = game.replace(/\r\n/g, '\n');
      // 線上的 game.js 會被去掉空白和註解，所以比對時不管空白
      const swap = (a, b) => { const tk = a.match(/[\w$]+|[^\w\s$]/g).map(x => x.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')), re = new RegExp(tk.join('\\s*'), 'g'); if ((s.match(re) || []).length !== 1) throw new Error('遊戲改過了，找不到：' + a.slice(0, 60)); s = s.replace(re, () => b); };
      swap('  function getStageBackboardCanvas(stage, th) {', '  window.__g = { ev: s => eval(s) };\n  function getStageBackboardCanvas(stage, th) {');
      swap("const FULL_TEST = /[?&]full=1(&|$)/.test(location.search || '');", 'const FULL_TEST = true;');
      if (cfg.patch) cfg.patch(swap);
      const src = URL.createObjectURL(new Blob([s], { type: 'text/javascript' }));
      const out = html.replace('id="titleScreen"', 'id="noTitle"').replace(/<script src="\.\/(net-config|report|save-guard|feedback[\w-]*)\.js[^>]*><\/script>/g, '')
        .replace(/<script[^>]*src="\.\/game\.js[^>]*><\/script>/, () => `<script src="${src}"><\/script>`)
        .replace('<head>', `<head><base href="${new URL('../', location.href)}"><style>#noTitle{display:none!important}.hub-guests,.greet-who,.guest-say,.tour-overlay,.modal{display:none!important}${cfg.css || ''}</style>`);
      document.open(); document.write(out); document.close();
    })().catch(e => { window.__fail = e.message; });
    return;
  }
  const all = cfg.groups.flatMap(g => g.items.map(i => ({ ...i, g: g.id })));
  const blank = () => ({ gold: 5000, own: [], on: {} }); let sv = blank();
  try { const o = JSON.parse(localStorage.getItem(cfg.key)); if (o && Array.isArray(o.own) && o.on && Number.isFinite(o.gold)) sv = o; } catch (_) {}
  const store = () => { try { localStorage.setItem(cfg.key, JSON.stringify(sv)); } catch (_) {} };
  document.body.innerHTML = `<div id="app"><iframe title="遊戲畫面" src="?frame=1&t=${Date.now()}"></iframe><div id="load">準備中…</div><div id="purse"><i></i><span></span></div><button type="button" id="reset">重來</button><div id="panel">${cfg.groups.length > 1 ? '<div id="tabs"></div>' : ''}<div id="rack"></div><button type="button" id="buy"></button></div></div>`;
  if (cfg.groups.length < 2) document.body.className = 'room';
  const $ = q => document.querySelector(q), fr = $('iframe'), buy = $('#buy'); let w = null, tab = cfg.groups[0].id, pick = sv.on[tab] || '', ask = 0, askT = 0, free = true;
  const shown = () => ({ ...sv.on, [tab]: pick }), item = id => all.find(i => i.id === id), price = n => n.toLocaleString('en-US');
  const calm = () => { ask = 0; clearTimeout(askT); };
  const art = (cv, g, id) => { cv.width = cv.height = 168; const c = cv.getContext('2d'); c.scale(1.68, 1.68); cfg.icon(c, g, id, w); };
  function paint() {
    $('#purse span').textContent = price(sv.gold);
    const g = cfg.groups.find(x => x.id === tab), tabs = $('#tabs');
    if (tabs) { tabs.innerHTML = ''; cfg.groups.forEach(x => { const b = document.createElement('button'), cv = document.createElement('canvas'); b.type = 'button'; b.className = x.id === tab ? 'on' : ''; b.setAttribute('aria-label', x.name); art(cv, x.id, x.id === tab ? pick : sv.on[x.id] || (cfg.free ? x.items[0].id : '')); b.append(cv); b.onclick = () => { calm(); tab = x.id; pick = sv.on[tab] || (cfg.free ? x.items[0].id : ''); apply(); }; tabs.append(b); }); }
    const rack = $('#rack'); rack.innerHTML = '';
    (cfg.none === false ? [] : [{ id: '', name: g.base || '原本' }]).concat(g.items).forEach(it => {
      const b = document.createElement('button'), cv = document.createElement('canvas'), used = (sv.on[tab] || '') === it.id, own = !it.id || sv.own.includes(it.id);
      b.type = 'button'; b.dataset.id = it.id; b.className = `${pick === it.id ? 'on' : ''}${used ? ' use' : ''}`; art(cv, tab, it.id);
      b.append(cv); b.insertAdjacentHTML('beforeend', `<b>${it.name}</b><span>${used ? '✓ 使用中' : own ? '已有' : price(it.price)}</span>`);
      b.onclick = () => { calm(); pick = cfg.none === false && !cfg.free && pick === it.id ? '' : it.id; if (cfg.free) sv.on[tab] = pick; apply(); }; rack.append(b);
    });
    if (cfg.free) { buy.disabled = false; buy.textContent = cfg.free.text(free); rack.querySelectorAll('span').forEach(x => x.remove()); return; }
    const it = item(pick), used = (sv.on[tab] || '') === pick, own = !pick || sv.own.includes(pick);
    buy.disabled = used; buy.className = ask ? 'ask' : '';
    buy.textContent = used ? (pick ? '使用中' : cfg.hint || '點一個先試試看') : own ? (pick ? '換上' : '換回原本') : ask ? `確定花 ${price(it.price)}？` : `${price(it.price)} 買下`;
  }
  const apply = () => { if (w) cfg.apply(w, shown(), tab); paint(); };
  // free：不用錢的試玩頁，大按鈕改成開關效果
  if (cfg.free) { $('#purse').hidden = $('#reset').hidden = true; if (!pick) pick = cfg.groups[0].items[0].id; addEventListener('try-paint', () => paint()); }
  buy.onclick = () => {
    if (cfg.free) { free = !free; cfg.free.flip(free); paint(); return; }
    const it = item(pick), own = !pick || sv.own.includes(pick);
    if (!own) {
      if (sv.gold < it.price) { const p = $('#purse'); p.classList.remove('no'); void p.offsetWidth; p.classList.add('no'); return; }
      if (!ask) { ask = performance.now(); clearTimeout(askT); askT = setTimeout(() => { calm(); paint(); }, 3000); paint(); return; } // 花錢要按兩次
      if (performance.now() - ask < 500) return;
      sv.gold -= it.price; sv.own.push(pick);
      try { w.__g.ev('sfxChinJara()'); } catch (_) {}
    }
    calm(); sv.on[tab] = pick; store(); apply();
  };
  $('#reset').onclick = () => { calm(); sv = blank(); pick = ''; store(); apply(); };
  let n = 0; const wait = setInterval(() => {
    const f = fr.contentWindow; if (f && f.__fail) { clearInterval(wait); $('#load').textContent = '載入失敗：' + f.__fail; return; }
    if (++n > 200) { clearInterval(wait); $('#load').textContent = '載入失敗，重新整理再試'; return; }
    if (!f || !f.__g || f.document.readyState !== 'complete') return;
    clearInterval(wait); setTimeout(() => { w = f; try { cfg.start(w, $('#app')); } catch (e) { $('#load').textContent = '載入失敗：' + e.message; return; } $('#load').remove(); apply(); }, 900);
  }, 150);
};
