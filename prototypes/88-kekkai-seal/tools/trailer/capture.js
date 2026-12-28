// 錄實機畫面：node tools/trailer/capture.js <暫存資料夾> [a b c d]
const { open } = require('./rig'); const fs = require('fs'), path = require('path');
const OUT = process.argv[2], only = process.argv.slice(3); const FPS = 30, BEAT = 60 / 128;
const SEED = `localStorage.clear();Object.entries({kekkai_seal_cleared_v2:JSON.stringify([...Array(100)].map((_,i)=>i+1)),kekkai_seal_prologue_seen_v1:'1',kekkai_seal_tutorial_v1:'1',kekkai_seal_coach2_v1:'1',kekkai_seal_homecat_v1:'1',kekkai_seal_lang_v1:'zh',kekkai_seal_meta_v1:JSON.stringify({magatama:1280,chapterClaims:[1,2,3,4,5,6,7,8,9,10],flawless:[...Array(100)].map((_,i)=>i+1)})}).forEach(([k,v])=>localStorage.setItem(k,v));1`;
const PT = `window.__pt=(r,c)=>{const b=document.querySelector('#boardSvg [data-r="'+r+'"][data-c="'+c+'"]').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]};1`;
(async () => {
  const p = await open({ scale: 4 });
  const T = async (ms) => { for (let i = 0; i < ms; i += 50) await p.tick(50); };
  const tap = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await p.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
  let q = 0; const fresh = async (more) => { await p.go('index.html?a=' + q++); await p.ev(SEED); if (more) await p.ev(more); await p.go('index.html?a=' + q++); await T(900); };
  const level = async (id) => { await p.ev(`document.getElementById('homeZukanBtn').click();document.getElementById('tabLevelsBtn').click();document.querySelectorAll('.level-item')[${id - 1}].click()`); await p.ev(PT); };
  const cells = (id) => p.ev(`(()=>{const l=KEKKAI_LEVELS[${id - 1}],o=[],Y=[l.yokai,l.yokai2].filter(Boolean),C=l.cats;const inY=(r,c)=>Y.some(y=>r>=y.r&&r<y.r+y.h&&c>=y.c&&c<y.c+y.w);const seen=new Set(),Q=[];Y.forEach(y=>{for(let r=0;r<y.h;r++)for(let c=0;c<y.w;c++){Q.push([y.r+r,y.c+c]);seen.add((y.r+r)+','+(y.c+c))}});while(Q.length){const [r,c]=Q.shift();if(!inY(r,c))o.push([r,c]);for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0]]){const k=(r+a)+','+(c+b);if(l.solution[r+a]&&l.solution[r+a][c+b]&&!seen.has(k)){seen.add(k);Q.push([r+a,c+b])}}}return o})()`);
  const clip = async (name, secs, events) => {
    const d = path.join(OUT, name); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); const log = []; let i = 0;
    events.sort((a, b) => a.at - b.at);
    for (let f = 0; f < Math.round(secs * FPS); f++) {
      while (i < events.length && events[i].at <= f / FPS + 1e-6) { const e = events[i++]; const r = await e.run(); if (r) log.push({ at: f / FPS, ...r }); }
      await p.shot(path.join(d, String(f).padStart(4, '0') + '.jpg'), 92); await p.tick(1000 / FPS);
    }
    fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(log)); console.log(name, secs, 's');
  };
  const el = (sel) => async () => { const b = await p.ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`); await tap(...b); return { x: b[0], y: b[1], k: sel }; };
  const want = (n) => !only.length || only.includes(n);

  if (want('a')) { // 雷獸：現身 → 圈 → 發動 → 封印
    await fresh(); await level(10); await T(300);
    const order = [[1, 0], [1, 1], [1, 2], [0, 2], [3, 2], [3, 3], [3, 4], [4, 4], [5, 4], [4, 1], [4, 2], [5, 1]];
    await clip('a', 11.25, [{ at: 1.4, run: el('.yokai-appear') }, ...order.map(([r, c], i) => ({ at: 1.875 + i * BEAT, run: async () => { const b = await p.ev(`__pt(${r},${c})`); await tap(...b); return { x: b[0], y: b[1], k: 'cell' }; } })), { at: 7.5, run: el('#castBtn') }]);
  }
  if (want('b')) for (const id of [30, 70, 100]) { // 大妖：快轉圈完
    await fresh(); await level(id); await T(600); await p.ev(`document.querySelector('.yokai-appear')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));1`); await T(700);
    const o = await cells(id); const n = o.length;
    await clip('b' + id, 0.7, o.map(([r, c], i) => ({ at: 0.04 + i * 0.5 / n, run: async () => { await tap(...await p.ev(`__pt(${r},${c})`)); } })));
  }
  if (want('h')) { // 天眼通：圈到一半卡住 → 按一下，標出下一格和原因
    await fresh(); await level(10); await T(600); await p.ev(`document.querySelector('.yokai-appear')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));1`); await T(900);
    for (const [r, c] of [[3, 2], [3, 3], [3, 4], [4, 4], [5, 4], [4, 1], [4, 2], [5, 1], [1, 0], [1, 1]]) { await tap(...await p.ev(`__pt(${r},${c})`)); await T(150); }
    await T(700);
    await clip('h', 1.95, [{ at: 0.5, run: el('#hintBtn') }]);
  }
  if (want('c')) { // 夜巡：選夜符 → 岔路
    await fresh(`(()=>{const m=JSON.parse(localStorage.kekkai_seal_meta_v1);const N=window.KekkaiNight||window.KEKKAI_NIGHT||window.Night;const r=N.newRun(20261215,{start:1,tier:1,partner:null},{});r.stage=3;r.lit=1;r.phase='fu';r.fuNext=true;m.endless={best:6,run:r};localStorage.kekkai_seal_meta_v1=JSON.stringify(m);return 1})()`);
    await p.ev(`document.getElementById('homeEndlessBtn').click();1`); await T(400); await p.ev(`document.getElementById('nightGoBtn').click();1`); await T(700);
    await p.shot(path.join(OUT, 'c0.png'));
    await clip('c', 1.9, [{ at: BEAT * 1.5, run: el('#fuCards .nt-fu:nth-child(2)') }]);
  }
  if (want('d')) { // 圖鑑
    await fresh(); await p.ev(`document.getElementById('homeZukanBtn').click();1`); await T(900);
    const n = await p.ev(`document.querySelectorAll('.zk-book').length`); console.log('books', n);
    await clip('d', 1.0, [1, 3, 9].map((k, i) => ({ at: i * BEAT / 2 + 0.1, run: async () => { const b = await p.ev(`(()=>{const b=document.querySelectorAll('.zk-book')[${k}].getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`); await tap(...b); return { x: b[0], y: b[1], k: 'book' }; } })));
  }
  const OWN = `(()=>{const m=JSON.parse(localStorage.kekkai_seal_meta_v1);m.look={owned:['bg_ch1','bg_ch2','bg_ch3','bg_vol4','bg_vol5','bg_vol6','bg_vol7','bg_vol8','bg_vol9','bg_vol10','bg_boss','acc_ribbon','acc_raincoat','acc_foxmask','acc_glasses']};localStorage.kekkai_seal_meta_v1=JSON.stringify(m);return 1})()`;
  const at = (sel, k) => async () => { const b = await p.ev(`(()=>{const b=document.querySelectorAll(${JSON.stringify(sel)})[${k}].getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`); await tap(...b); return { x: b[0], y: b[1], k: sel }; };
  if (want('e')) { // 墨丸：首頁戳一下 → 換裝
    await fresh(OWN); await T(2500);
    await clip('e', 1.0, [{ at: .2, run: el('#homeCaseCat') }]);
    await p.ev(`document.getElementById('homeShrineBtn').click();document.querySelector('[data-tab=sumimaru]').click();1`); await T(700);
    console.log(await p.ev(`[...document.querySelectorAll('.cat-tile')].map((e,i)=>i+':'+e.getAttribute('aria-label')).join(' ')`));
    await clip('f', 1.1, [1, 2, 3].map((k, i) => ({ at: .1 + i * .3, run: at('.cat-tile', k) })));
  }
  if (want('g')) { // 音樂：唱片行
    await fresh(OWN); await p.ev(`document.getElementById('homeShrineBtn').click();document.querySelector('[data-tab=decor]').click();[...document.querySelectorAll('.shop-badge.use')].find(e=>e.textContent.includes('挑唱片')).click();1`); await T(800);
    await clip('g', 2.0, [2, 9].map((k, i) => ({ at: .03 + i * BEAT * 2, run: at('.rec-item', k) })));
  }
  await p.close();
})().catch((e) => { console.error(e); process.exit(1); });
