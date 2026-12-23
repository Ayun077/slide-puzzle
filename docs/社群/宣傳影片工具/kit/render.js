// 合成：node tools/trailer/render.js <暫存資料夾> <輸出資料夾> [只看這些秒數…]
const { open, ROOT } = require('./rig'); const fs = require('fs'), path = require('path');
const CAP = process.argv[2], OUT = process.argv[3], at = process.argv.slice(4).map(Number);
(async () => {
  const Y = require(ROOT + '/levels.js').YOKAI_CATALOG.map((y) => y.id).filter((i) => fs.existsSync(`${ROOT}/assets/${i}.png`));
  const html = fs.readFileSync(__dirname + '/trailer.html', 'utf8').replace('YLIST', JSON.stringify(Y)).replace('TAPS', fs.readFileSync(CAP + '/a.json', 'utf8')).replace('STAMPF', '268').replace('FREEZE', process.env.FREEZE || '284');
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(CAP + '/trailer.html', html); console.log('妖怪', Y.length);
  const p = await open({ w: 1080, h: 1920, scale: 1, clock: false, mount: path.resolve(CAP), port: 8795 });
  await p.go('cap/trailer.html'); await p.ev(`Promise.all([document.fonts.load('700 40px "LXGW WenKai TC"','百鬼注連封'),document.fonts.load('600 40px "Klee One"','即'),...[...document.images].filter(i=>i.src).map(i=>i.decode().catch(()=>console.error('缺圖',i.src)))]).then(()=>1)`);
  const N = at.length || 1012, t0 = Date.now();
  for (let i = 0; i < N; i++) { const t = at.length ? at[i] : i / 30; await p.ev(`seek(${t}).then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))`); await p.shot(`${OUT}/${String(i).padStart(4, '0')}.jpg`, 96); if (i % 150 === 149) console.log(i + 1, ((Date.now() - t0) / 1000 | 0) + 's'); }
  await p.close();
})().catch((e) => { console.error(e); process.exit(1); });
