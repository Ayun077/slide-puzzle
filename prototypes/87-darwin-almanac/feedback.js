/** 達爾文牌冊的回饋單：讀者投書。海報上的達爾文盯著你看，三張牌選一張。核心在 feedback-core.js。 */
(function () {
  'use strict';
  const text = {
    zh: {
      entry: '讀者投書', title: '讀者投書',
      q: [
        { key: '好玩嗎', ask: '這本牌冊，讀得下去嗎？', opts: ['想睡', '還可以', '停不下來'] },
        { key: '難度', ask: '當年那一步，好猜嗎？', opts: ['太好猜', '剛剛好', '太難猜'] },
        { key: '哪裡掃興', ask: '哪裡最掃興？', opts: ['字太多', '選項都很像', '圖看不懂', '不知道要幹嘛', '沒有'] }
      ],
      fill: [['讀到', '的時候，我想闔上。'], ['下一案，我想看', '']],
      note: '可以空著。不記名，只附上你收了幾張牌。',
      send: '寄出', back: '上一題', close: '闔上',
      stamp: '收訖', sent: '編輯會讀，達爾文也會。', kept: '郵差還沒來。信先夾在牌冊裡，下次翻開再寄。',
      got: '編輯部回信了。', you: '你寫的：', take: '收下', again: '看回信'
    },
    en: {
      entry: 'Write to us', title: 'Letter to the Editor',
      q: [
        { ask: 'Is this almanac a good read?', opts: ['Sleepy', 'Decent', 'Hooked'] },
        { ask: 'Were their choices easy to guess?', opts: ['Too easy', 'Just right', 'Too hard'] },
        { ask: 'What spoils it most?', opts: ['Too much text', 'Choices too alike', 'Unclear pictures', 'Unsure what to do', 'Nothing'] }
      ],
      fill: [['I nearly closed the book when', ''], ['Next, I want a case about', '']],
      note: 'Blanks are fine. Anonymous — we only add how many cards you\'ve collected.',
      send: 'Post it', back: 'Back', close: 'Close',
      stamp: 'RECEIVED', sent: 'The editor will read it. So will Darwin.', kept: 'No post today. Your letter stays in the book until you open it again.',
      got: 'The editor replied.', you: 'You wrote: ', take: 'Got it', again: 'Read reply'
    },
    ja: {
      entry: '読者の声', title: '読者の声',
      q: [
        { ask: 'この札帳、読み進められる？', opts: ['眠くなる', 'まあまあ', '止まらない'] },
        { ask: '当時の一手、当てやすい？', opts: ['簡単すぎ', 'ちょうどいい', '難しすぎ'] },
        { ask: '一番興ざめなのは？', opts: ['文字が多い', '選択肢が似ている', '絵が分かりにくい', '何をするのか不明', '特にない'] }
      ],
      fill: [['', 'のとき、閉じたくなった。'], ['次は', 'の話が読みたい。']],
      note: '空欄でもOK。匿名です。集めた札の数だけ添えます。',
      send: '投函する', back: '戻る', close: '閉じる',
      stamp: '受領', sent: '編集者が読みます。ダーウィンも。', kept: '郵便屋がまだ来ません。札帳に挟んで、次に開いたとき送ります。',
      got: '編集部から返事です。', you: 'あなたの声：', take: '受け取る', again: '返事を見る'
    }
  };
  const lang = () => (typeof I18N !== 'undefined' ? I18N.getLang() : 'zh');

  // 海報的達爾文只留眉眼；眼皮、眉毛跟著答案動。clipPath 的 id 要換掉，才不會跟海報搶
  function face(look) {
    const src = document.getElementById('darwinPoster');
    if (!src) return '';
    const s = src.cloneNode(true);
    s.removeAttribute('id');
    s.setAttribute('viewBox', '112 225 372 215');
    s.setAttribute('class', `fb-face ${look}`);
    s.querySelectorAll('clipPath').forEach(c => { c.id = `fb-${c.id}`; });
    s.querySelectorAll('[clip-path]').forEach(g => g.setAttribute('clip-path', g.getAttribute('clip-path').replace('#', '#fb-')));
    return s.outerHTML;
  }
  const NUM = ['I', 'II', 'III'];

  const fb = window.FeedbackCore.create({
    game: 'darwin', version: (document.querySelector('script[src*="/game.js"]') || { src: '' }).src.split('v=')[1], text, lang,
    progress: () => `收了 ${JSON.parse(localStorage.getItem('darwin_almanac_v1_unlocked') || '[]').length} 個結局`,
    cls: { root: 'fb-da' },
    top: (step, picks) => face(step === 'sent' || step === 'mail' ? 'wide' : step === 'kept' ? 'shut' : step === 1 ? ['shut', 'calm', 'wide'][picks[0]] : step === 'fill' ? 'down' : 'calm'),
    art: (step, i) => step < 2 ? `<i aria-hidden="true">${NUM[i]}</i>` : '',
    doneArt: s => s === 'sent' ? `<b class="fb-stamp">${fb.text().stamp}</b>` : '',
    sfx: k => { if (typeof SoundFX !== 'undefined') k === 'send' ? SoundFX.playStamp() : SoundFX.playCardFlip(); }
  });
  window.GameFeedback = fb;

  const foot = document.querySelector('.intro-footer');
  if (!foot) return;
  const b = document.createElement('button');
  b.id = 'introFeedbackBtn'; b.type = 'button'; b.className = 'fb-entry';
  const label = () => { b.textContent = fb.text().entry; };
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  b.addEventListener('click', () => { if (!(history.state && history.state.inGame)) history.pushState({ inGame: true }, ''); fb.open(); }); // 首頁沒有返回紀錄，先放一筆，返回鍵才收得起投書
  foot.appendChild(b);
  const about = document.getElementById('introDarwinQuote'); // 收在「關於這本牌冊」裡，首頁不多字
  if (about) about.insertAdjacentHTML('beforeend', '<a class="fb-privacy" href="./privacy.html" target="_blank" rel="noopener">隱私 Privacy</a>');
})();
