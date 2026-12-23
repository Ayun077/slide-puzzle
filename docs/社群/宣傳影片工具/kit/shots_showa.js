// 昭和遊技場截圖（432×768 @2.5 = 1080×1920）
const { boot } = require('./web'); const fs = require('fs'); const O = process.argv[2]; fs.mkdirSync(O, { recursive: true });
(async () => { const p = await boot('D:/bf-master/prototypes/83-pinball-mint', 9600, { w: 432, h: 768, scale: 2.5, fps: 60, audio: 5 });
  const start = async () => { await p.go('index.html?full=1'); await p.T(600); await p.ev(`[...document.querySelectorAll('body *')].forEach(e=>{if(e.children.length===0&&e.textContent.trim()==='全滿測試')e.style.display='none'})`); await p.E(`save.settings.bgm=false;save.settings.autoFire=false;save.tutorialDone=true`); };
  const stage = async (i) => { await p.E(`startStage(${i})`); await p.T(200); for (let k = 0; k < 12 && await p.E('storyOpen||bossIntroOpen'); k++) { await p.E('storyOpen?closeStory(true):closeBossIntro()'); await p.T(200); } await p.T(3200); };
  await start(); await p.E(`activeTab='stages';renderHub()`); await p.T(1200); await p.shot(O + '/home.png');
  for (const t of ['story', 'codex', 'shop', 'rank']) { try { await p.E(`activeTab='${t}';renderHub()`); await p.T(1200); await p.shot(`${O}/tab_${t}.png`); } catch (e) { console.log(t, e.message); } }
  await start(); await stage(26); await p.E(`(()=>{const K=['split','senryo','raiko','fan','gong','split','abacus','magnet'];let i=0;run.pegs.filter(p=>p.type==='empty').forEach(p=>{Object.assign(p,{type:K[i++%K.length],level:3,hits:0,charge:0})});run.dropsLeft=12;run.tulipOpen=3;renderPartDrawer();updatePlayHUD()})()`);
  for (let i = 0; i < 6; i++) { const b = await p.pos('#plungerBtn'); await p.mouse('mousePressed', b[0], b[1]); await p.T(450 + i * 35); await p.mouse('mouseReleased', b[0], b[1]); await p.T(250); }
  let last = await p.E('run.cash'), n = 0; for (let i = 0; i < 110 && n < 10; i++) { await p.T(100); const c = await p.E('run?run.cash:0'); if (c > last + 1500) { await p.T(180); await p.shot(`${O}/hit_${n++}.png`); console.log(n - 1, last, c); } last = c; }
  await start(); await stage(10); await p.E(`run.wave=1;run.cash=5200;openPatron('kid',()=>{})`); await p.T(900); await p.shot(O + '/patron.png');
  await start(); await stage(10); await p.E(`run.cash=8200;updatePlayHUD();openWaveDraft()`); await p.T(900); await p.shot(O + '/draft.png');
  await p.close(); })().catch(e => { console.error(e); process.exit(1); });
