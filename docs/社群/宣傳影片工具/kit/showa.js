// 昭和遊技場：錄實機畫面  node showa.js <輸出> [段名…]
const { boot } = require('./web'); const fs = require('fs'), path = require('path'); const O = process.argv[2], only = process.argv.slice(3);
const want = (n) => !only.length || only.includes(n); const W = 432, H = 636;
const HIDE = `(()=>{const s=document.createElement('style');s.textContent='#trailerHide{}';document.head.appendChild(s);[...document.querySelectorAll('body *')].forEach(e=>{if(e.children.length===0&&e.textContent.trim()==='全滿測試')e.style.display='none'})})()`;
(async () => {
  let port = 8830 + (only.length ? only[0].charCodeAt(0) % 40 * 4 : 0);
  const page = async (q = '', sec = 90) => { const p = await boot('D:/bf-master/prototypes/83-pinball-mint', port, { w: W, h: H, scale: 2.5, fps: 60, audio: sec });
    await p.go('index.html?full=1' + q); await p.T(600); await p.ev(HIDE); await p.E(`save.settings.bgm=false;save.settings.autoFire=false;Object.assign(save,{tutorialDone:true})`);
    p.pegXY = (x, y) => p.ev(`(()=>{const b=document.getElementById('mintCanvas').getBoundingClientRect();return [b.x+${x}/600*b.width,b.y+${y}/760*b.height]})()`);
    p.stage = async (i, wait = 3200) => { await p.E(`startStage(${i})`); await p.T(200); for (let k = 0; k < 12 && await p.E('storyOpen||bossIntroOpen'); k++) { await p.E('storyOpen?closeStory(true):closeBossIntro()'); await p.T(200); } await p.E(`(document.getElementById('boardRuleBanner')||{classList:{add(){}}}).classList.add('hidden')`); await p.T(wait); };
    p.S = () => p.E('JSON.stringify({w:run.wave,c:Math.round(run.cash),n:run.balls.length,d:run.dropsLeft,j:run.jackpotsHit,l:run.linksHit||0,m:[...document.querySelectorAll(".modal:not(.hidden),.tour-overlay:not(.hidden),.story-scene:not(.hidden)")].map(e=>e.id).join()})').then(JSON.parse);
    return p; };
  const hold = async (p, log, t) => { const b = await p.pos('#plungerBtn'); await p.mouse('mousePressed', b[0], b[1]); log.push({ t, k: 'down', x: b[0], y: b[1] }); };
  const rel = async (p, log, t) => { const b = await p.pos('#plungerBtn'); await p.mouse('mouseReleased', b[0], b[1]); log.push({ t, k: 'up', x: b[0], y: b[1] }); };
  // 拉桿：在 at 秒按下、拉到 pwr 放開
  const shoot = (list) => { const st = list.map(() => 0); return async (p, t, log) => { for (let i = 0; i < list.length; i++) { const [at, pw] = list[i]; if (!st[i] && t >= at) { st[i] = 1; await hold(p, log, t); } else if (st[i] === 1 && (await p.E('run.plungerPull')) >= pw) { st[i] = 2; await rel(p, log, t); } } }; };
  const track = async (p, t, log) => { const s = await p.S(); log.push({ t, ...s }); };

  if (want('a')) { const p = await page(); await p.stage(0); const f = shoot([[.3, .62], [3.3, .7]]); await p.clip(O + '/a', 7, async (i, t, log) => { await f(p, t, log); await track(p, t, log); }); await p.saveAudio(); await p.close(); }
  if (want('b')) { // 裝零件、牽繩、連動
    const p = await page(); await p.stage(12); await p.E(`run.inventory=Object.fromEntries(Object.keys(run.inventory).map(k=>[k,0]));Object.assign(run.inventory,{split:2,senryo:2,mult:1});run.selectedPeg='split';renderPartDrawer();updatePlayHUD()`); await p.T(200);
    const E = JSON.parse(await p.E(`JSON.stringify(run.pegs.filter(p=>p.type==='empty').map(p=>({id:p.id,x:p.x,y:p.y})))`)); console.log('空孔', JSON.stringify(E));
    // 找一串彼此最近的 5 個空孔
    let best = null; for (const s of E) { const c = [s]; while (c.length < 5 && c.length < E.length) { const n = E.filter(e => !c.includes(e)).sort((a, b) => Math.min(...c.map(q => Math.hypot(q.x - a.x, q.y - a.y))) - Math.min(...c.map(q => Math.hypot(q.x - b.x, q.y - b.y))))[0]; c.push(n); } const d = c.slice(1).reduce((a, n, i) => a + Math.min(...c.slice(0, i + 1).map(q => Math.hypot(q.x - n.x, q.y - n.y))), 0); if (!best || d < best.d) best = { d, c }; }
    const kinds = ['split', 'senryo', 'mult', 'split', 'senryo']; let k = 0; const f = shoot([[3.0, .66], [4.4, .6], [5.4, .72]]);
    await p.clip(O + '/b', 11, async (i, t, log) => { if (k < 5 && t >= .4 + k * .45) { const q = best.c[k]; await p.E(`run.selectedPeg='${kinds[k]}';renderPartDrawer()`); const [x, y] = await p.pegXY(q.x, q.y); await p.tap(x, y); log.push({ t, k: 'tap', x, y }); k++; } await f(p, t, log); await track(p, t, log); }); await p.saveAudio(); await p.close(); }
  if (want('c')) { // 後期盤面：全盤★3、連發
    const p = await page(); await p.stage(26); await p.E(`(()=>{const K=['split','senryo','raiko','fan','gong','split','abacus','magnet'];let i=0;run.pegs.filter(p=>p.type==='empty').forEach(p=>{Object.assign(p,{type:K[i++%K.length],level:3,hits:0,charge:0})});run.inventory=Object.fromEntries(Object.keys(run.inventory).map(k=>[k,0]));run.dropsLeft=12;run.tulipOpen=3;renderPartDrawer();updatePlayHUD()})()`);
    const f = shoot([[.2, .62], [1.0, .7], [1.8, .58], [2.6, .66], [3.4, .74], [4.2, .6], [5, .68]]); await p.clip(O + '/c', 13, async (i, t, log) => { await f(p, t, log); await track(p, t, log); }); await p.saveAudio(); await p.close(); }
  if (want('e')) { // 過波三選一
    const p = await page(); await p.stage(10); await p.E(`run.cash=8200;updatePlayHUD();openWaveDraft()`); await p.T(700);
    let d = 0; await p.clip(O + '/e', 2.4, async (i, t, log) => { if (!d && t > 1.2) { d = 1; const b = await p.ev(`(()=>{const e=document.querySelectorAll('#draftChoices > *')[1].getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]})()`); await p.tap(...b); log.push({ t, k: 'tap', x: b[0], y: b[1] }); } }); await p.saveAudio(); await p.close(); }
  if (want('f')) for (const id of ['noodle', 'kid', 'rival', 'guard', 'nail', 'broker']) { // 常客
    const p = await page('', 30); await p.stage(10); await p.E(`run.wave=1;run.cash=5200;openPatron('${id}',()=>{})`); await p.T(900); await p.shot(`${O}/f_${id}.png`);
    if (id === 'kid') { let d = 0; await p.clip(O + '/f', 2.6, async (i, t, log) => { if (!d && t > 1.1) { d = 1; const b = await p.tapEl('#eventAcceptBtn'); log.push({ t, k: 'tap', x: b[0], y: b[1] }); } }); await p.saveAudio(); } await p.close(); }
  if (want('g')) { // 對戰
    const p = await page('', 120); console.log('師傅', await p.E(`typeof VS_BOTS!=='undefined'?JSON.stringify(Object.keys(VS_BOTS)):'?'`)); await p.E(`startVersus(CHAIRS_ID,null,'president',...chairsGear())`);
    for (let s = 0; s < 14; s++) { await p.T(1500); if (s % 2 === 0) await p.shot(`${O}/g_${String(s).padStart(2, '0')}.png`); console.log(s, await p.E('run&&run.vs&&run.vs.phase'), await p.ev(`[...document.querySelectorAll('.modal:not(.hidden),.story-scene:not(.hidden)')].map(e=>e.id).join()`)); if (await p.E('storyOpen')) await p.E('closeStory(true)'); if (await p.ev(`!document.getElementById('vsMarble').classList.contains('hidden')`)) { await p.ev(`document.querySelector('#vsMarbleGrid button,#vsMarbleGrid > *')?.click();document.getElementById('vsMarbleOk').click();1`); } else if (await p.E(`run.vs.phase==='place'`)) await p.ev(`document.getElementById('vsReadyBtn').click();1`); }
    await p.close(); }
  if (want('h')) { const p = await page(); for (const [n, js] of [['home', `activeTab='stages';renderHub()`], ['list', `[...document.querySelectorAll('#hubContent *')].find(e=>e.children.length===0&&e.textContent.trim()==='關卡列表')?.click()`]]) { await p.E(js); await p.T(1200); await p.shot(`${O}/h_${n}.png`); } await p.close(); }
})().catch(e => { console.error(e); process.exit(1); });
