const { boot } = require('./web'); const O = process.argv[2];
(async () => { const p = await boot('D:/bf-master/prototypes', 8820);
  await p.go('31-monster-claims-cards/index.html?holiday=none&lang=zh-Hant'); await p.T(1200); await p.shot(O + '/m0.png');
  await p.E(`store.set(PROLOGUE_KEY,'1');store.set(ONBOARD_KEY,'1')`);
  console.log(await p.ev(`[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+':'+b.textContent.trim().slice(0,14)).join(' | ')`));
  await p.E('openPrologue()'); for (let i = 0; i < 5; i++) { await p.T(900); await p.shot(`${O}/m_c${i}.png`); await p.tap(180, 400); }
  await p.close(); })().catch(e => { console.error(e); process.exit(1); });
