/** 魔物保險的回饋單：員工寫給魔王的申訴書，魔王當面聽。核心在 feedback-core.js。 */
(function () {
  'use strict';
  const text = {
    zh: {
      entry: '寫申訴書給魔王', title: '員工申訴書',
      q: [
        { key: '好玩嗎', ask: '這份工作，做得開心嗎？', opts: ['想離職', '還行', '很開心'] },
        { key: '難度', ask: '兩週，撐得過去嗎？', opts: ['太輕鬆', '剛剛好', '撐不住'] },
        { key: '先改哪裡', ask: '要我先改哪一樣？', opts: ['規則看不懂', '字太多', '箭頭很難猜', '來的都差不多', '不用改'] }
      ],
      fill: [['我最不懂的是', ''], ['下一個上門的，我想看到', '']],
      note: '可以空著。不記名，只附上你做過幾輪。',
      send: '蓋章送出', back: '上一題', close: '回去上班',
      stamp: '收件', sent: '本王親自看。', kept: '信差出不了城。先放抽屜，下次上班再送。',
      got: '你的申訴，本王批好了。', you: '你寫的：', take: '收下', again: '看批示'
    },
    cn: {
      entry: '写申诉书给魔王', title: '员工申诉书',
      q: [
        { ask: '这份工作，做得开心吗？', opts: ['想离职', '还行', '很开心'] },
        { ask: '两周，撑得过去吗？', opts: ['太轻松', '刚刚好', '撑不住'] },
        { ask: '要我先改哪一样？', opts: ['规则看不懂', '字太多', '箭头很难猜', '来的都差不多', '不用改'] }
      ],
      fill: [['我最不懂的是', ''], ['下一个上门的，我想看到', '']],
      note: '可以空着。不记名，只附上你做过几轮。',
      send: '盖章送出', back: '上一题', close: '回去上班',
      stamp: '收件', sent: '本王亲自看。', kept: '信差出不了城。先放抽屉，下次上班再送。',
      got: '你的申诉，本王批好了。', you: '你写的：', take: '收下', again: '看批示'
    },
    en: {
      entry: 'Complain to the Demon King', title: 'STAFF COMPLAINT',
      q: [
        { ask: 'Enjoying the job?', opts: ['I quit', 'It\'s okay', 'Love it'] },
        { ask: 'Can you survive two weeks?', opts: ['Too easy', 'Just right', 'No chance'] },
        { ask: 'What should I fix first?', opts: ['Unclear rules', 'Too much text', 'Arrows are vague', 'Same old claims', 'Nothing'] }
      ],
      fill: [['What confuses me most is', ''], ['Next at my window, I want to see', '']],
      note: 'Blanks are fine. Anonymous — we only add how many runs you\'ve finished.',
      send: 'Stamp & send', back: 'Back', close: 'Back to work',
      stamp: 'FILED', sent: 'I will read it myself.', kept: 'The courier can\'t leave the city. It waits in the drawer until your next shift.',
      got: 'I have ruled on your complaint.', you: 'You wrote: ', take: 'Got it', again: 'See ruling'
    },
    ja: {
      entry: '魔王に苦情を書く', title: '社員の苦情書',
      q: [
        { ask: 'この仕事、楽しいか？', opts: ['辞めたい', 'まあまあ', '楽しい'] },
        { ask: '二週間、もちそうか？', opts: ['楽すぎる', 'ちょうどいい', 'もたない'] },
        { ask: '最初に直すなら、どれだ？', opts: ['ルールが難しい', '文字が多い', '矢印が読めない', '客が似ている', '今のままで'] }
      ],
      fill: [['いちばん分からないのは', ''], ['次に窓口へ来てほしいのは', '']],
      note: '空欄でもOK。匿名です。何周したかだけ添えます。',
      send: '判を押して出す', back: '戻る', close: '仕事に戻る',
      stamp: '受付', sent: 'わしが自分で読む。', kept: '使いが城を出られん。引き出しに入れて、次の出勤で送る。',
      got: 'お前の苦情、読んで返事を書いた。', you: 'あなたの声：', take: '受け取る', again: '返事を見る'
    },
    ko: {
      entry: '마왕에게 불만 쓰기', title: '직원 불만 신고서',
      q: [
        { ask: '이 일, 즐거운가?', opts: ['그만둘래', '괜찮아', '즐거워'] },
        { ask: '두 주, 버틸 만한가?', opts: ['너무 쉬워', '딱 좋아', '못 버텨'] },
        { ask: '무엇부터 고칠까?', opts: ['규칙이 어려워', '글이 많아', '화살표가 애매해', '손님이 비슷해', '그대로 좋아'] }
      ],
      fill: [['가장 이해가 안 되는 것:', ''], ['다음에 창구에서 보고 싶은 손님:', '']],
      note: '비워도 됩니다. 익명이며, 몇 번 마쳤는지만 함께 보냅니다.',
      send: '도장 찍어 보내기', back: '이전', close: '일하러 가기',
      stamp: '접수', sent: '내가 직접 읽겠다.', kept: '전령이 성을 못 나간다. 서랍에 두었다가 다음 출근 때 보내지.',
      got: '네 불만에 답을 적어 두었다.', you: '내가 쓴 글: ', take: '받기', again: '답장 보기'
    }
  };
  const H = window.DESK_FEEDBACK || {}; // game.js 給的語言、音效、進度
  const LANG = { 'zh-Hant': 'zh', 'zh-Hans': 'cn' };
  const king = mood => (window.DESK_PORTRAIT ? window.DESK_PORTRAIT('king', '#9b6fd6', undefined, mood) : '');

  const fb = window.FeedbackCore.create({
    game: 'monster', version: (document.querySelector('script[src*="/game.js"]') || { src: '' }).src.split('v=')[1], text,
    lang: () => LANG[H.lang] || H.lang || 'zh', progress: H.progress,
    cls: { root: 'fb-mo', card: 'newspaper', title: 'np-title set-title' },
    top: (step, picks) => {
      const mood = step === 'sent' || step === 'mail' ? 'proud' : step === 'kept' ? 'nervous' : step === 'fill' ? 'shock' : step === 1 ? ['sad', 'stern', 'happy'][picks[0]] : step === 2 ? 'nervous' : 'stern';
      return `<div class="fb-king" aria-hidden="true">${king(mood)}</div>`;
    },
    doneArt: s => s === 'sent' ? `<b class="fb-stamp">${fb.text().stamp}</b>` : '',
    sfx: k => { const s = H.sfx; if (s) k === 'send' ? s.stamp('ok') : s.tick(); }
  });
  window.GameFeedback = fb;

  const close = document.getElementById('setClose');
  if (!close) return;
  const b = document.createElement('button');
  b.id = 'setFeedback'; b.className = 'sh-pn'; b.type = 'button'; b.innerHTML = `<i>${H.art ? H.art() : ''}</i><b>${fb.text().entry}</b>`;
  b.addEventListener('click', fb.open);
  document.getElementById('setTiles').append(b);
  const p = document.createElement('a');
  p.className = 'fb-privacy'; p.href = './privacy.html'; p.target = '_blank'; p.rel = 'noopener';
  p.textContent = { cn: '隐私', en: 'Privacy', ja: 'プライバシー', ko: '개인정보' }[LANG[H.lang] || H.lang] || '隱私';
  close.after(p);
})();
