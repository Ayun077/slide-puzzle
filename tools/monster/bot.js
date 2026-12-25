// 自動玩家（在頁面裡執行）：照箭頭選、查名冊、有剩就蓋藍章。window.__run() 玩一局並回傳結果
const D = window.__desk, $ = i => document.getElementById(i), vis = i => !$(i).classList.contains('hidden'), nap = ms => window.__nap(ms / 4);
window.__run = async () => {
  // 老手存檔：主線看完、不帶上一局留下的東西
  const of = D.loadOffice(), S = window.DESK_STORY, chapters = S.chapters.length + S.sequel.length;
  of.runs = of.runs || 3; of.xp = 10; of.story = { v: S.v, seen: chapters, done: chapters, no: 0, end: true }; of.hook = null; of.next = null;
  const t = D.termLog(); t.n = t.best = 1; t.ban = 'K2'; t.offer = null;
  ['endModal', 'weekModal', 'relicModal', 'proModal', 'officeModal'].forEach(i => $(i).classList.add('hidden'));
  $('introModal').classList.remove('hidden'); $('introBtn').disabled = false; $('introBtn').click();
  if (vis('proModal')) $('proActions').querySelector('.btn.primary').click();
  await nap(20);
  const by = {}; let clause = 0, moved = performance.now();
  for (;;) {
    const s = D.state();
    if (vis('letterModal')) { document.querySelector('#letterModal button').click(); await nap(4); continue; }
    if (vis('coach')) { $('coach').click(); await nap(2); continue; }
    if (vis('endModal')) return { kind: s.endingKind, clause, by };
    if (performance.now() - moved > 4e5) return { kind: 'STUCK', at: `第 ${s.week} 週第 ${s.day + 1} 天，${s.queue.map(x => x.kind).join('、') || '沒有卡'}` };
    if (vis('prologue')) { $('proSkip').click(); await nap(4); continue; }
    if (vis('relicModal')) { $('relicChoices').querySelector('button,.relic-opt')?.click(); await nap(4); continue; }
    if (vis('weekModal')) { $('weekGoBtn').click(); await nap(4); continue; }
    if (vis('introModal') || s.sliding || (!s.queue.length && !s.waitingNext)) { await nap(2); continue; }
    if (s.waitingNext) { D.advanceCard(); await nap(3); continue; }
    moved = performance.now(); s.aidLeft = 0;
    const it = s.queue[0], c = D.cardOf(it);
    while (s.week === 2 && D.canReinforce() && s.gate < s.m.t + 2 && s.m.g - D.gateCost() >= 3) D.reinforceGate();
    let side;
    if (it.kind === 'finale' && !(it.n < 3)) side = s.m.c >= 7 ? 'left' : 'right';
    else if (it.kind === 'fraud' && vis('verifyBtn')) side = 'verify';
    else {
      const w = { g: s.week === 1 && s.m.g < 10 ? 1.4 : s.m.g <= 3 ? 1.8 : 1, c: s.m.c <= 4 ? 1.7 : 1, t: s.m.t >= 6 ? 1.7 : 1 };
      const score = x => { const f = D.effective(c, x).fx; return Math.sign(f.g || 0) * w.g + Math.sign(f.c || 0) * w.c - Math.sign(f.t || 0) * w.t; };
      const a = score('left'), b = score('right');
      side = a > b ? 'left' : b > a ? 'right' : Math.random() < .5 ? 'left' : 'right';
      if (vis('clauseBtn') && !$('clauseBtn').disabled && Math.max(a, b) < 1) side = 'clause';
    }
    const m = { ...s.m }; D.choose(side); if (side === 'clause') clause++;
    const r = by[it.kind] = by[it.kind] || [0, 0, 0, 0]; r[0]++; r[1] += s.m.g - m.g; r[2] += s.m.c - m.c; r[3] += s.m.t - m.t;
    await nap(3);
  }
};
