// 昭和：對戰段、劇情版畫、首領立繪
const { boot } = require('./web'); const O = process.argv[2], only = process.argv[3];
(async () => {
  const p = await boot('D:/bf-master/prototypes/83-pinball-mint', only === 'g' ? 9740 : 8970, { w: 432, h: 636, scale: 2.5, fps: 60, audio: 120 });
  await p.go('index.html?full=1'); await p.T(600); await p.ev(`[...document.querySelectorAll('body *')].forEach(e=>{if(e.children.length===0&&e.textContent.trim()==='全滿測試')e.style.display='none'})`); await p.E(`save.settings.bgm=false`);
  if (only === 'g') {
    await p.E(`startVersus(CHAIRS_ID,null,'president',...chairsGear())`);
    const ph = () => p.E('run.vs.phase'); let last = '';
    const step = async () => { const s = await ph(); if (s !== last) { console.log(s, await p.ev('performance.now()/1000')); last = s; }
      if (await p.E('storyOpen')) await p.E('closeStory(true)');
      if (s === 'marble') await p.ev(`(()=>{const b=document.getElementById('vsMarbleOk');if(!b.disabled)b.click()})()`);
      else if (s === 'draft') await p.ev(`(()=>{const b=[...document.querySelectorAll('.vs-draft-item')].find(e=>!e.disabled);if(b)b.click()})()`);
      else if (s === 'place') await p.E(`(()=>{const inv=run.vs.inv[0],k=Object.keys(inv).find(k=>inv[k]>0),e=run.pegs.filter(q=>q.type==='empty');if(run.vs.placer===0){if(k&&e.length)vsInput(0,'place',{pegId:e[Math.floor(e.length/2)].id,part:k});else document.getElementById('vsReadyBtn').click()}})()`);
      return s; };
    for (let i = 0; i < 200 && (await step()) !== 'play'; i++) await p.T(350);
    await p.T(500); let down = 0, nxt = .3; const pw = [.62, .7, .56, .66, .74, .6];
    let k = 0; await p.clip(O + '/g', 11, async (i, t, log) => { if (!down && t > nxt && k < 6 && await ph() === 'play') { const b = await p.pos('#vsPlunger0'); await p.mouse('mousePressed', b[0], b[1]); down = 1; log.push({ t, k: 'down', x: b[0], y: b[1] }); } else if (down && (await p.E('run.vs.charge[0].pull')) >= pw[k]) { const b = await p.pos('#vsPlunger0'); await p.mouse('mouseReleased', b[0], b[1]); down = 0; k++; nxt = t + .7; log.push({ t, k: 'up' }); } log.push({ t, ...JSON.parse(await p.E('JSON.stringify({p:run.vs.phase,c:run.vs.cash,r:run.vs.roundCash,n:run.balls.length})')) }); });
    await p.saveAudio();
  } else {
    for (const n of [1, 2, 3, 6, 7, 20, 22, 23, 25, 29, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]) { const u = await p.ev(`(()=>{const c=document.createElement('canvas');return window.drawStoryScene(c,${n},'zh-Hant')?c.toDataURL('image/png'):''})()`); if (u) require('fs').writeFileSync(`${O}/st_${String(n).padStart(2, '0')}.png`, Buffer.from(u.split(',')[1], 'base64')); }
    for (let i = 0; i < 10; i++) { const u = await p.ev(`(()=>{const c=document.createElement('canvas');c.width=480;c.height=600;return window.drawStoryPortrait(c,'bs${i}',true)?c.toDataURL('image/png'):''})()`); if (u) require('fs').writeFileSync(`${O}/bs_${i}.png`, Buffer.from(u.split(',')[1], 'base64')); }
    console.log(await p.E(`JSON.stringify(Array.from({length:10},(_,i)=>{const b=bossWho(i);return b&&(b.whoZh||b.zh||b)}))`));
  }
  await p.close();
})().catch(e => { console.error(e); process.exit(1); });
