/** 昭和遊技場的回饋單：櫃檯的意見箱。答案是紙札，填好投進箱子。核心在 feedback-core.js。 */
(function () {
  'use strict';
  const LANG = { 'zh-Hant': 'zh', 'zh-Hans': 'cn', ja: 'ja', en: 'en' };
  const H = window.SHOWA_FEEDBACK || {}; // game.js 給的圖示、音效、進度

  const text = {
    zh: {
      entry: '寫意見', go: '給店長', title: '意見箱',
      q: [
        { key: '過癮嗎', ask: '今天打得過癮嗎？', opts: ['沒感覺', '還可以', '很過癮'] },
        { key: '帳單', ask: '帳單繳得出來嗎？', opts: ['太好繳', '剛剛好', '繳不出來'] },
        { key: '先修哪裡', ask: '店裡最該先修哪裡？', opts: ['看不懂規則', '字太多', '打久會膩', '畫面太亂', '都很好'] }
      ],
      fill: [['打到', '的時候，最想走人。'], ['店裡要是有', '我天天來。']],
      note: '可以空著。不記名，只附上你打到第幾關。',
      send: '投進去', back: '上一題', close: '關上',
      sent: '收到了。下次來，說不定就修好了。', kept: '現在連不上，先放在箱子裡，下次開店再送。',
      got: '店長回你了。', you: '你寫的：', take: '收下', again: '看回信'
    },
    cn: {
      entry: '写意见', go: '给店长', title: '意见箱',
      q: [
        { ask: '今天打得过瘾吗？', opts: ['没感觉', '还可以', '很过瘾'] },
        { ask: '账单付得出来吗？', opts: ['太好付', '刚刚好', '付不出来'] },
        { ask: '店里最该先修哪里？', opts: ['看不懂规则', '字太多', '打久会腻', '画面太乱', '都很好'] }
      ],
      fill: [['打到', '的时候，最想走人。'], ['店里要是有', '我天天来。']],
      note: '可以空着。不记名，只附上你打到第几关。',
      send: '投进去', back: '上一题', close: '关上',
      sent: '收到了。下次来，说不定就修好了。', kept: '现在连不上，先放在箱子里，下次开店再送。',
      got: '店长回你了。', you: '你写的：', take: '收下', again: '看回信'
    },
    ja: {
      entry: '意見を書く', go: '店長へ', title: 'ご意見箱',
      q: [
        { ask: '今日は楽しく打てた？', opts: ['いまいち', 'まあまあ', '最高'] },
        { ask: '請求書は払える？', opts: ['楽勝', 'ぎりぎり', '払えない'] },
        { ask: 'まず直してほしいのは？', opts: ['ルールが難しい', '文字が多い', '飽きてくる', '画面が騒がしい', '全部いい'] }
      ],
      fill: [['', 'のとき、帰りたくなった。'], ['もし店に', 'があったら、毎日来る。']],
      note: '空欄でもOK。匿名です。どの面まで進んだかだけ添えます。',
      send: '投函する', back: '戻る', close: '閉じる',
      sent: '受け取りました。次に来るころには直っているかも。', kept: '今はつながりません。箱に入れておいて、次の開店時に送ります。',
      got: '店長から返事です。', you: 'あなたの声：', take: '受け取る', again: '返事を見る'
    },
    en: {
      entry: 'Feedback', go: 'To the shop', title: 'SUGGESTION BOX',
      q: [
        { ask: 'Good session today?', opts: ['Meh', 'Not bad', 'Loved it'] },
        { ask: 'Can you pay the bills?', opts: ['Too easy', 'Just right', 'No way'] },
        { ask: 'What should we fix first?', opts: ['Confusing rules', 'Too much text', 'Gets repetitive', 'Messy screen', 'All good'] }
      ],
      fill: [['I felt like leaving when', ''], ['I\'d come every day if you had', '']],
      note: 'Blanks are fine. Anonymous — we only add the stage you reached.',
      send: 'Drop it in', back: 'Back', close: 'Close',
      sent: 'Got it. It may be fixed by your next visit.', kept: 'No connection. It stays in the box and goes out next time you open the game.',
      got: 'The boss wrote back.', you: 'You wrote: ', take: 'Got it', again: 'Read reply'
    }
  };

  // 珠盤（越過癮珠子越多）、帳單（越繳不出來越厚）、框、箱子都用 title.js 的筆刷畫，線條才跟背景同一套
  const desk = window.SHOWA_TITLE && window.SHOWA_TITLE.desk, inked = {};
  const inkOf = (kind, ...a) => { const k = kind + a; return inked[k] || (inked[k] = desk ? desk[kind](...a) : ''); };
  const pic = (kind, n) => `<img class="fb-art" src="${inkOf(kind, n)}" alt="" aria-hidden="true">`;
  function inkFrames(card) {
    if (!desk) return;
    const night = document.documentElement.dataset.skin === 'night';
    card.querySelectorAll('.draft-sign, .fb-x, .fb-main, .fb-opt, .fb-btn, .fb-reply').forEach(e => {
      const w = e.offsetWidth, h = e.offsetHeight; if (!w || !h) return;
      e.style.setProperty('--ink', `url(${inkOf('frame', w, h, e.matches('.fb-x') && !night ? '#eae3d0' : '#29211f')})`);
      e.classList.add('inked');
    });
    card.querySelectorAll('.fb-line input').forEach(e => { e.style.setProperty('--ink', `url(${inkOf('rule', e.offsetWidth)})`); e.classList.add('ruled'); });
    const bx = card.querySelector('.fb-box');
    if (bx) { bx.style.setProperty('--ink', `url(${inkOf('chest', bx.offsetWidth, bx.offsetHeight, '#29211f')})`); bx.classList.add('inked'); }
  }

  // 滿版背景：店裡的櫃檯（title.js 畫），箱子放在檯面上。大小、日夜沒變就沿用上一張
  let scene = null, drawn = '', tick = null, raf = 0, last = 0, born = 0, sentAt = 0;
  const lessMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // 珠子落、貓搖尾巴：一秒三十格；意見箱關掉就停
  function step(now) {
    raf = 0;
    if (!tick || !scene.isConnected || lessMotion()) return;
    // now 是這一格開始的時間，可能比 born 早一點點，不能算出負數
    if (now - last >= 30) { last = now; tick(Math.max(0, now - born) / 1000, sentAt ? (now - sentAt) / 1000 : 0); }
    raf = requestAnimationFrame(step);
  }
  function paint() {
    const m = document.getElementById('feedbackModal'), card = m && m.querySelector('.fb-showa'), draw = window.SHOWA_TITLE && window.SHOWA_TITLE.counter;
    if (!card || !draw || !card.offsetHeight) return; // 關著時轉螢幕，大小是 0，畫了會報錯
    inkFrames(card);
    const a = card.getBoundingClientRect(), b = card.querySelector('.fb-box').getBoundingClientRect(), p = card.querySelector('.fb-main'), w = m.clientWidth, h = card.offsetHeight;
    const left = a.left - m.getBoundingClientRect().left, base = Math.round(b.bottom - a.top), catX = Math.round(left + b.left - a.left - 48);
    const key = [w, h, base, catX, document.documentElement.dataset.skin].join();
    if (!scene) { scene = document.createElement('canvas'); scene.className = 'fb-scene'; scene.setAttribute('aria-hidden', 'true'); }
    if (key !== drawn) { drawn = key; tick = draw(scene, w, h, base, catX); }
    scene.style.cssText = `left:${-left}px;width:${w}px;height:${h}px`;
    card.prepend(scene);
    if (!born) born = performance.now();
    if (!raf && !lessMotion()) raf = requestAnimationFrame(step);
    card.style.setProperty('--drop', `${Math.round(b.top - a.top - p.offsetTop - p.offsetHeight / 2)}px`); // 紙要掉多遠才進投入口
    card.style.setProperty('--slide', `${Math.round(b.left + b.width / 2 - a.left - a.width / 2)}px`);
  }

  const fb = window.FeedbackCore.create({
    game: 'showa', version: (document.querySelector('script[src*="/game.js"]') || { src: '' }).src.split('v=')[1], text,
    lang: () => LANG[document.documentElement.dataset.lang] || 'zh',
    progress: H.progress,
    cls: { root: 'modal show-modal', card: 'fb-showa', title: 'draft-sign', main: 'show-paper', btn: 'show-btn', ghost: 'show-btn ghost', foot: 'show-actions' },
    art: (step, i) => step === 0 ? pic('tray', [1, 3, 7][i]) : step === 1 ? pic('bills', [1, 2, 4][i]) : '',
    bottom: () => { Promise.resolve().then(paint); return '<div class="fb-box" aria-hidden="true"><i></i></div>'; }, // 核心把畫面排好後才量得到位置
    sfx: k => { if (k === 'send') sentAt = performance.now(); const f = H.sfx && H.sfx[k]; if (f) f(); }
  });
  window.GameFeedback = fb;

  const slips = document.querySelector('.radio-slips');
  if (!slips) return;
  window.addEventListener('resize', paint);
  const b = document.createElement('button');
  b.id = 'feedbackBtn'; b.type = 'button'; b.className = 'radio-slip';
  const label = () => { const t = fb.text(); b.innerHTML = `<i class="slip-ico post"></i><b>${t.entry}</b><em>${t.go}</em>`; };
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  b.addEventListener('click', () => { fb.open(); if (H.wood) H.wood(document.getElementById('feedbackModal')); });
  slips.appendChild(b);
})();
