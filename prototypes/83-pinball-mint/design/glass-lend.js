// 借一顆玻璃珠（試玩，2027-01-01）：新玩家第 4 關第一波，小學生把西瓜珠借他打，第二波還他。真的遊戲，存檔另外放，不碰玩家進度、不連伺服器
(() => {
  'use strict';
  const get = u => fetch(u, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(u); return r.text(); });
  if (!/[?&]frame=/.test(location.search)) {
    document.body.insertAdjacentHTML('afterbegin', '<iframe title="遊戲畫面"></iframe><div id="load">準備中…</div><button type="button" id="again" hidden>重來</button>');
    const fr = document.querySelector('iframe'), ld = document.querySelector('#load'), again = document.querySelector('#again'); let n = 0, t = 0;
    const open = () => {
      ld.hidden = false; ld.style.display = ''; ld.textContent = '準備中…'; again.hidden = true; n = 0; clearInterval(t); fr.src = '?frame=1&t=' + Date.now();
      t = setInterval(() => {
        const w = fr.contentWindow; if (w && w.__fail || ++n > 250) { clearInterval(t); ld.textContent = '載入失敗：' + (w && w.__fail || '重新整理再試'); again.hidden = false; return; }
        if (w && w.__ready) { clearInterval(t); ld.style.display = 'none'; again.hidden = false; }
      }, 120);
    };
    again.onclick = open; open(); return;
  }
  (async () => {
    const [html, game] = await Promise.all(['../index.html', '../game.js'].map(get)); let s = game.replace(/\r\n/g, '\n');
    const swap = (a, b) => { const tk = a.match(/[\w$]+|[^\w\s$]/g).map(x => x.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')), re = new RegExp(tk.join('\\s*'), 'g'); if ((s.match(re) || []).length !== 1) throw new Error('遊戲改過了，找不到：' + a.slice(0, 60)); s = s.replace(re, () => b); };
    swap('function getStageBackboardCanvas(stage, th) {', 'window.__g = { ev: s => eval(s) };\n  function getStageBackboardCanvas(stage, th) {');
    // 要接進遊戲的就是下面這一段 ↓
    swap("const id = run && !run.vs && save.glass && save.glass.on;", "const id = run && !run.vs && (run.glassLend === 1 ? 'suika0' : save.glass && save.glass.on);");
    swap('function partIntroTick() {', `function glassLendTick(calm) { // 回傳 true＝正在說話，其他提示先等
      if (run.mode !== 'campaign' || tourSeen('glasslend')) return false;
      const say = (t, key) => { partIntroUntil = performance.now() + 5200; showPerkTip('<canvas class="lend-face" width="240" height="300"></canvas>', L('小學生', '小学生', 'Kid'), t, 'lend:' + key, 5200); const c = document.querySelector('#perkTip .lend-face'); if (c && window.drawStoryPortrait) window.drawStoryPortrait(c, PATRONS.kid.face); return true; };
      if (run.glassLend === 1) {
        if (run.wave < 1) return false;
        if (calm < 9) { partIntroCalm = calm + 1; return true; } // 等完納的印章收起來
        run.glassLend = 2; tourMark('glasslend');
        return say(L('好玩吧？還我囉！過了這關，店裡有賣。', '楽しかった？返してね。この台をクリアしたら、お店で買えるよ！', 'Fun, right? I need it back. Beat this stage and the shop sells them!'), 'back');
      }
      if (run.stage.id !== 3 || run.wave !== 0 || (save.glass && save.glass.own && save.glass.own.length)) return false;
      if (!GL || !HIT) { glassFetch().catch(() => {}); return false; }
      run.glassLend = 1;
      return say(L('我的西瓜珠借你打一波！', 'スイカの玉、この波だけ貸してあげる！', 'Borrow my melon marble for this wave!'), 'take');
    }
    function partIntroTick() {`);
    swap('if (performance.now() < partIntroUntil) return true;\n const sel = run.selectedPeg,', 'if (performance.now() < partIntroUntil) return true;\n if (glassLendTick(calm)) return true;\n const sel = run.selectedPeg,');
    // ↑ 到這裡
    s = s.replace(/\blocalStorage\b/g, '__ls'); // 存檔放在這一頁自己的記憶裡
    const mem = { pinball_mint_showa_v6: JSON.stringify({ tutorialDone: true, playerName: '你', clearedStages: [0, 1, 2], gems: 260, storySeen: Object.fromEntries(['prologue', ...[...Array(10).keys()].flatMap(i => ['ch' + i, 'end' + i, 'region' + i, 'r' + i, 'say' + i, String(i)])].map(k => [k, 1])), featVer: 4, featSeen: ['link', 'upgrades'], lessonDone: ['link'], tours: ['home', 'map', 'codex', 'region', 'arrows', 'kit', 'upgrades', 'replay', 'auto', 'sect1', 'sect2', 'pegs', 'tap', 'move'] }) };
    window.__mem = mem;
    const boot = 'window.__ls={getItem:k=>k in parent.__m?parent.__m[k]:null,setItem:(k,v)=>{parent.__m[k]=String(v)},removeItem:k=>{delete parent.__m[k]},key:i=>Object.keys(parent.__m)[i],get length(){return Object.keys(parent.__m).length}};';
    parent.__m = mem;
    const src = URL.createObjectURL(new Blob([boot + s], { type: 'text/javascript' }));
    const out = html.replace('id="titleScreen"', 'id="noTitle"').replace(/<script src="\.\/(net-config|report|save-guard|feedback[\w-]*)\.js[^>]*><\/script>/g, '')
      .replace(/<script[^>]*src="\.\/game\.js[^>]*><\/script>/, () => `<script src="${src}"><\/script>`)
      .replace('<head>', `<head><base href="${new URL('../', location.href)}"><style>#noTitle{display:none!important}.lend-face{width:52px;height:65px}</style>`);
    const tail = `<script>(() => { let n = 0; const t = setInterval(() => { if (++n > 150) { clearInterval(t); window.__fail = '遊戲沒有啟動'; return; } if (!window.__g || document.readyState !== 'complete') return; clearInterval(t); setTimeout(() => { try { __g.ev("(() => { try { closeStory(false); } catch (_) {} greetDue = false; glassFetch().catch(() => {}); document.querySelectorAll('.modal:not(.hidden)').forEach(m => m.classList.add('hidden')); startStage(3, 'campaign'); 1; })()"); window.__ready = true; } catch (e) { window.__fail = e.message; } }, 900); }, 100); })();<\/script></body>`;
    document.open(); document.write(out.replace('</body>', () => tail)); document.close();
  })().catch(e => { window.__fail = e.message; });
})();
