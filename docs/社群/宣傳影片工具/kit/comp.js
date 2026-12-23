// 合成：node comp.js <頁面.html> <輸出資料夾> <fps> <總秒數> [只看這些秒數…]   暫存根目錄掛在 /cap/
const { open } = require('./rig'); const fs = require('fs'), path = require('path'); const [, , html, OUT, fps, dur, ...at] = process.argv; const S = path.resolve(__dirname, '..');
(async () => { fs.mkdirSync(OUT, { recursive: true }); const N = at.length || Math.round(fps * dur), W = at.length ? 1 : 3, t0 = Date.now(); let done = 0;
  await Promise.all([...Array(W)].map(async (_, w) => { const p = await open({ w: 1080, h: 1920, scale: 1, clock: false, mount: S, port: 9300 + w * 4 }); await p.go('cap/comp/' + html); await p.ev('window.ready.then(()=>1)');
    for (let i = w; i < N; i += W) { const t = at.length ? +at[i] : i / fps; await p.ev(`seek(${t}).then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))`); await p.shot(`${OUT}/${String(i).padStart(4, '0')}.jpg`, 95); if (++done % 300 === 0) console.log(done, ((Date.now() - t0) / 1000 | 0) + 's'); } await p.close(); }));
})().catch(e => { console.error(e); process.exit(1); });
