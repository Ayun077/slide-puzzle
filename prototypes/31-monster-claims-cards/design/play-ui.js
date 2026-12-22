// 比較頁專用：跳到指定畫面、替 B、C 版補上選項旁的臉
(() => {
  const D = window.__desk, $ = id => document.getElementById(id), nap = ms => new Promise(r => setTimeout(r, ms));
  const TALK = new Set(['arc', 'raid', 'fraud', 'loop', 'link', 'hook']);
  function faces() {
    const s = D.state(), it = s && s.queue[0];
    if (!it || s.waitingNext) return;
    const c = D.cardOf(it);
    [['leftBtn', 'angry'], ['rightBtn', 'happy']].forEach(([id, mood]) => {
      if ($(id).querySelector('.ui-face')) return;
      const i = document.createElement('i');
      i.className = 'ui-face';
      i.innerHTML = TALK.has(it.kind) && c.whoKey ? D.portrait(c.whoKey, mood) || '' : '';
      $(id).prepend(i);
    });
  }
  new MutationObserver(faces).observe($('choices'), { childList: true, subtree: true });
  // 抽屜裡沒東西就不用佔一整條
  const idle = () => $('trayDrawerBtn').classList.toggle('ui-empty', !!D.state() && !D.state().relics.length);
  new MutationObserver(idle).observe($('traySummary'), { childList: true, characterData: true, subtree: true });
  window.UI = {
    async start() {
      $('introBtn').click();
      for (let i = 0; i < 40 && (D.state().sliding || !D.state().queue.length); i++) await nap(100);
      await nap(700); idle(); faces();
    },
    async jump(j) {
      ['relicModal', 'weekModal', 'endModal', 'proModal', 'introModal'].forEach(i => $(i).classList.add('hidden'));
      const s = D.state(), arcs = D.ARCS.filter(a => a.pool === 'claim' && !a.holiday), all = arcs;
      Object.assign(s, { waitingNext: false, over: false, sliding: false, week: j === 'gate' ? 2 : 1, day: j === 'gate' ? 2 : 1 });
      Object.assign(s.m, { g: 8, c: 6, t: 5 });
      $('nextBar').classList.add('hidden');
      let item = { kind: 'arc', arc: arcs[0] || all[0] };
      if (j === 'clause' || j === 'after') {
        const a = all.find(x => x.nodes.start.clause && x.nodes.start.clause.key !== s.ban);
        if (a) { item = { kind: 'arc', arc: a }; s.learned.add(a.nodes.start.clause.key); s.clauseLeft = 1; }
      }
      if (j === 'rush') item = { kind: 'rush', card: D.RUSHES[0] };
      if (j === 'chat') item = { kind: 'chat', id: D.CHATS[0].id, echo: '' };
      if (j === 'fraud') item = { kind: 'fraud', card: D.FRAUDS[0] };
      s.queue = [item, { kind: 'arc', arc: arcs[1] }, { kind: 'arc', arc: arcs[2] }];
      s.queue.forEach(x => { if (x.arc) s.arcs[x.arc.id] = { node: 'start', nextDay: 0, started: false, done: false, steps: 0, prev: null }; });
      D.showCard();
      D.renderTop();
      if (j === 'after') { await nap(400); D.choose('left'); }
    }
  };
})();
