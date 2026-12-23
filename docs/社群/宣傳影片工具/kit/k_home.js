// 百鬼：新首頁「事務所」，墨丸走動＋主動開口
process.env.GAME = 'D:/小遊戲/prototypes/88-kekkai-seal';
const { open } = require('./rig'); const fs = require('fs'), path = require('path'); const O = process.argv[2];
const SRC = fs.readFileSync(__dirname + '/capture.js', 'utf8'); const SEED = eval(SRC.match(/const SEED = (`[\s\S]*?`);\n/)[1]); const OWN = eval(SRC.match(/const OWN = (`[\s\S]*?`);\n/)[1]);
(async () => { const p = await open({ scale: 4, port: 9500 }); const T = async (ms) => { for (let i = 0; i < ms; i += 50) await p.tick(50); };
  await p.go('index.html?a=1'); await p.ev(SEED); await p.ev(OWN); await p.go('index.html?talk=1&b=2'); await T(900);
  fs.mkdirSync(O, { recursive: true }); for (let i = 0; i < 240; i++) { await p.shot(path.join(O, String(i).padStart(4, '0') + '.jpg'), 92); await p.tick(1000 / 30); } await p.close(); })().catch(e => { console.error(e); process.exit(1); });
