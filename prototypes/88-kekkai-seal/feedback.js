/** 百鬼注連的回饋單：墨丸代問，最後寫成一塊繪馬掛上去。核心在 feedback-core.js。 */
(function () {
  'use strict';
  const text = {
    zh: {
      row: '意見', go: '寫繪馬', title: '繪馬',
      q: [
        { key: '好玩嗎', ask: '收妖好玩嗎？我只是隨口問問。', opts: ['有點無聊', '還行', '很好玩'] },
        { key: '難度', ask: '題目難不難？老實說。', opts: ['太簡單', '剛剛好', '太難'] },
        { key: '哪裡最煩', ask: '哪裡最煩？除了我。', opts: ['規則看不懂', '格子太小', '字太多', '題目重複', '都不煩'] }
      ],
      fill: [['我卡在', ''], ['希望有', '']],
      note: '可以空著。不記名，只附上你收到第幾話。',
      send: '掛上去', back: '上一題', close: '關閉',
      sent: '掛好了。我會盯著他們看。', kept: '現在送不出去。我先叼著，下次開門再送。',
      got: '有人回你了。我叼來的。', you: '你寫的：', take: '收下', again: '看回信'
    },
    en: {
      row: 'Feedback', go: 'Write', title: 'Wishing Plaque',
      q: [
        { ask: 'Having fun? Just asking.', opts: ['A bit dull', 'It\'s okay', 'Great fun'] },
        { ask: 'How hard are the puzzles?', opts: ['Too easy', 'Just right', 'Too hard'] },
        { ask: 'What bugs you most? Besides me.', opts: ['Unclear rules', 'Tiny squares', 'Too much text', 'Repetitive', 'Nothing'] }
      ],
      fill: [['I got stuck on', ''], ['I wish there were', '']],
      note: 'Blanks are fine. Anonymous — we only add how many cases you\'ve cleared.',
      send: 'Hang it up', back: 'Back', close: 'Close',
      sent: 'It\'s up. I\'ll make sure they read it.', kept: 'Can\'t send it now. I\'ll hold on to it until you\'re back.',
      got: 'You got a reply. I carried it here.', you: 'You wrote: ', take: 'Got it', again: 'Read reply'
    },
    ja: {
      row: 'ご意見', go: '絵馬を書く', title: '絵馬',
      q: [
        { ask: '妖怪退治、楽しい？聞いてみただけ。', opts: ['ちょっと退屈', 'まあまあ', '楽しい'] },
        { ask: '問題の難しさは？正直に。', opts: ['簡単すぎ', 'ちょうどいい', '難しすぎ'] },
        { ask: '一番いやなのは？ぼく以外で。', opts: ['ルールが難しい', 'マスが小さい', '文字が多い', '似た問題ばかり', '特にない'] }
      ],
      fill: [['', 'で詰まった。'], ['', 'がほしい。']],
      note: '空欄でもOK。匿名です。何話まで進んだかだけ添えます。',
      send: '掛ける', back: '戻る', close: '閉じる',
      sent: '掛けておいた。ちゃんと読ませるよ。', kept: '今は送れない。ぼくがくわえておくから、また来て。',
      got: '返事が来たよ。ぼくが運んだ。', you: 'あなたの声：', take: '受け取る', again: '返事を見る'
    }
  };
  const lang = () => window.KEKKAI_LANG || 'zh';
  const pose = p => `<i class="fb-cat ${p}" aria-hidden="true"></i>`;

  const fb = window.FeedbackCore.create({
    game: 'shimenawa', version: (document.querySelector('script[src*="game.js"]') || { src: '' }).src.split('v=')[1], text, lang,
    progress: () => { const a = JSON.parse(localStorage.getItem('kekkai_seal_cleared_v2') || '[]'); return `收了 ${a.length} 話`; },
    cls: { root: 'fb-kk', card: 'washi-card', head: 'modal-header', x: 'icon-btn seal-close' },
    // 墨丸蹲在上面問；送出後的話也由牠講
    top: step => step === 'fill' ? '<i class="fb-rope" aria-hidden="true"></i>' : `<i class="fb-asker" aria-hidden="true"></i>`,
    art: (step, i) => step === 0 ? pose(['sleep', 'sit', 'jump'][i]) : '',
    sfx: k => { const a = window.KekkaiAudio; if (a) k === 'send' ? a.playSeal() : a.playStamp(); }
  });
  window.GameFeedback = fb;

  const before = document.getElementById('homePrivacyLink');
  if (!before) return;
  const r = document.createElement('div');
  r.className = 'home-settings-row'; r.setAttribute('data-no-i18n', '');
  r.innerHTML = `<span>${fb.text().row}</span><button class="icon-btn text-pill-btn" id="homeFeedbackBtn" type="button">${fb.text().go}</button>`;
  r.querySelector('button').addEventListener('click', fb.open);
  before.closest('.home-settings-row').before(r);
})();
