const { boot } = require('./web'); const O = process.argv[2];
(async () => { const p = await boot('D:/bf-master/prototypes/83-pinball-mint', 8810);
  await p.go('index.html?full=1'); await p.T(1500); console.log(await p.ev('navigator.language'), await p.E('save.settings.lang'));
  await p.shot(O + '/s0.png');
  console.log(await p.ev(`[...document.querySelectorAll('.modal:not(.hidden),.tour-overlay:not(.hidden)')].map(e=>e.id).join()`));
  for (const t of ['codex', 'story', 'shop', 'rank', 'stages']) { await p.ev(`document.querySelector('[data-tab=${t}]').click()`); await p.T(700); await p.shot(`${O}/s_${t}.png`); }
  for (const [i, n] of [[0, 1], [8, 2], [20, 3], [29, 4]]) { await p.E(`startStage(${i})`); await p.T(2500); await p.shot(`${O}/s_g${n}.png`); console.log(i, await p.ev(`[...document.querySelectorAll('.modal:not(.hidden),.tour-overlay:not(.hidden),.story-scene:not(.hidden)')].map(e=>e.id).join()`), await p.E('JSON.stringify([run.stage.id,run.wave,run.dropsLeft,run.inventory,run.gameOver])')); }
  await p.close(); })().catch(e => { console.error(e); process.exit(1); });
