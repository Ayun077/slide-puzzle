// 方塊露營網頁版外框（2026-11-29，CrazyGames 退件後改善電腦版畫面）
// 1. 遊戲是 720×1280 直式：寬視窗（電腦瀏覽器）時把遊戲畫布縮成直式置中，手機直式照舊填滿
//    （匯出設定 html/canvas_resize_policy=0：畫布大小由這支腳本決定，Godot 會跟著畫布大小調整）
// 2. 兩側空白畫上像素風森林（全部用程式畫，沒有外部圖檔），取代原本的黑邊
// 3. 第一次打開不用乾等（2026-12-31）：引擎一啟動就編譯 3D 場景的著色程式，電腦上要卡 13～19 秒，
//    這款遊戲是純 2D，完全用不到 → 攔下來換成空程式。以後要是用了 3D 物件，要先拿掉這段
(function () {
  var G = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype;
  if (!G) { return; }
  var orig = G.shaderSource;
  G.shaderSource = function (sh, src) {
    if (String(src).indexOf('MAX_DIRECTIONAL_LIGHT_DATA_STRUCTS') >= 0) {
      src = this.getShaderParameter(sh, this.SHADER_TYPE) === this.VERTEX_SHADER
        ? '#version 300 es\nvoid main() { gl_Position = vec4(0.0); }'
        : '#version 300 es\nprecision mediump float;\nout vec4 c;\nvoid main() { c = vec4(0.0); }';
    }
    return orig.call(this, sh, src);
  };
})();

(function () {
  var WIDE = 0.9;          // 跟 scripts/core/screen_fit.gd 的 WIDE_RATIO 一致：比這個寬才改成直式置中
  var ASPECT = 720 / 1280; // 遊戲畫面比例
  var PX = 4;              // 背景一格像素放大幾倍（以 CSS 像素計）

  function fit() {
    var c = document.getElementById('canvas');
    if (!c) { return; }
    var W = window.innerWidth, H = window.innerHeight;
    var w = W, h = H;
    if (H > 0 && W / H > WIDE) { w = Math.round(H * ASPECT); }
    c.style.position = 'absolute';
    c.style.top = '0px';
    c.style.left = Math.round((W - w) / 2) + 'px';
    c.style.width = w + 'px';
    c.style.height = h + 'px';
    var d = Math.min(window.devicePixelRatio || 1, 2);  // 2026-12-07 健檢：高 DPR 手機上限 2 倍
    c.width = Math.round(w * d);
    c.height = Math.round(h * d);
    drawForest(W, H, w < W);
  }

  // 固定的偽亂數（同一個位置每次畫出來都一樣，視窗大小改變時樹不會亂跳）
  function rnd(i, k) {
    var x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function drawForest(W, H, show) {
    // 注意：網頁上不能多放 canvas 元素——Godot 會抓頁面上第一個 canvas 當遊戲畫布。
    // 所以森林畫在不放進網頁的 canvas，再轉成圖片貼到 div 背景
    var div = document.getElementById('bf-forest');
    if (!show) { if (div) { div.style.display = 'none'; } return; }
    if (!div) {
      div = document.createElement('div');
      div.id = 'bf-forest';
      div.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;' +
        'background-size:100% 100%;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none;';
      document.body.appendChild(div);
    }
    div.style.display = 'block';
    var w = Math.ceil(W / PX), h = Math.ceil(H / PX);
    var bg = document.createElement('canvas');
    bg.width = w;
    bg.height = h;
    var g = bg.getContext('2d');
    g.imageSmoothingEnabled = false;
    function rect(x, y, rw, rh, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(rw), Math.round(rh)); }

    // 天空：由上往下分幾條色帶（像素風不用平滑漸層）
    var sky = ['#a9d8e6', '#b7dfe7', '#c6e6e5', '#d5ece2', '#e3f1dd'];
    var groundY = Math.round(h * 0.80);
    for (var i = 0; i < sky.length; i++) {
      rect(0, Math.floor(groundY * i / sky.length), w, Math.ceil(groundY / sky.length) + 1, sky[i]);
    }
    // 雲
    for (var n = 0; n < Math.max(2, Math.floor(w / 60)); n++) {
      var cx = rnd(n, 1) * w, cy = h * (0.06 + rnd(n, 2) * 0.2), cw = 10 + rnd(n, 3) * 14;
      rect(cx, cy, cw, 3, '#ffffff');
      rect(cx + 3, cy - 2, cw - 7, 2, '#ffffff');
      rect(cx + 1, cy + 3, cw - 2, 1, '#e8f4f6');
    }
    // 遠山
    for (var x = 0; x < w; x++) {
      var hy = groundY - h * 0.22 - Math.sin(x / 23) * h * 0.035 - Math.sin(x / 9 + 1.3) * h * 0.012;
      rect(x, hy, 1, groundY - hy, '#a6cf98');
    }
    // 遠處小樹一排
    for (var t = 0; t < w; t += 5) {
      pine(t + rnd(t, 4) * 3, groundY - h * 0.12 + rnd(t, 5) * 4, 8 + rnd(t, 6) * 5, '#7db07a', '#6c9f69', '#5d7f4f');
    }
    // 中景草地
    rect(0, groundY - h * 0.06, w, h, '#86bf68');
    // 近處大樹：兩側各一片，越靠近遊戲畫面越稀疏
    var trees = [];
    for (var s = 0; s < w; s += 9) {
      trees.push([s + rnd(s, 7) * 6, groundY + rnd(s, 8) * h * 0.06, 22 + rnd(s, 9) * 20]);
    }
    trees.sort(function (a, b) { return a[1] - b[1]; });
    for (var k = 0; k < trees.length; k++) {
      pine(trees[k][0], trees[k][1], trees[k][2], '#4f8f55', '#3f7a48', '#6b4a2f');
    }
    // 前景地面、小花、蘑菇
    rect(0, groundY + h * 0.07, w, h, '#78b35a');
    rect(0, groundY + h * 0.07, w, 1, '#8cc96a');
    var flowers = ['#f2d24b', '#ef7f6a', '#ffffff', '#f5a7c4'];
    for (var f = 0; f < w; f += 3) {
      var fy = groundY + h * 0.09 + rnd(f, 10) * (h - groundY - h * 0.1);
      if (rnd(f, 11) < 0.35) { rect(f, fy, 1, 1, flowers[Math.floor(rnd(f, 12) * flowers.length)]); }
      else if (rnd(f, 13) < 0.5) { rect(f, fy, 1, 2, '#5f9a47'); }
    }
    for (var m = 0; m < w; m += 37) {
      var mx = m + rnd(m, 14) * 20, my = groundY + h * 0.12 + rnd(m, 15) * h * 0.05;
      rect(mx + 1, my + 2, 1, 2, '#f3e6cf');
      rect(mx, my, 3, 2, '#d9503f');
      rect(mx + 1, my, 1, 1, '#ffffff');
    }
    div.style.backgroundImage = 'url(' + bg.toDataURL() + ')';

    function pine(px, base, ph, light, dark, trunk) {
      px = Math.round(px); base = Math.round(base); ph = Math.round(ph);
      var tw = Math.max(1, Math.round(ph / 10));
      rect(px - Math.floor(tw / 2), base - Math.round(ph * 0.22), tw, Math.round(ph * 0.22), trunk);
      var top = base - ph, body = Math.round(ph * 0.85);
      for (var y = 0; y < body; y++) {
        var layer = (y % Math.max(3, Math.round(body / 3)));        // 三層樹冠：每層由窄變寬
        var half = Math.round((layer + 1) * 0.55 + y * 0.18);
        rect(px - half, top + y, half, 1, light);
        rect(px, top + y, half + 1, 1, dark);
      }
    }
  }

  // 3. 顯示名稱（2026-12-01 改名「方塊露營 Block Camp」；Godot 的專案內部名稱不能改，否則存檔路徑會變）
  document.title = 'Block Camp';

  // 4. 照片分享（2026-12-01 開發者：「拍照連結分享功能」）：遊戲呼叫 window.bfShare(base64 PNG, 文字, 連結, 檔名)
  //    手機瀏覽器有系統分享選單（Web Share API、可帶檔案）就叫出來；不支援時下載照片、把文字和連結複製到剪貼簿。
  //    回傳 'share'／'download'（立即回傳，分享本身是非同步）。CrazyGames 版遊戲端不給連結（url 空字串）。
  window.bfShare = function (b64, text, url, name) {
    var bin = atob(b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var blob = new Blob([arr], { type: 'image/png' });
    var file = null;
    try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { file = null; }
    var data = { files: file ? [file] : [], text: url ? text + ' ' + url : text };
    function fallback() {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(data.text).catch(function () {});
      }
    }
    if (file && navigator.canShare && navigator.share && navigator.canShare(data)) {
      // 在 iframe 裡（itch、入口站）可能沒有分享權限：被拒絕（不是玩家自己取消）就改成下載
      navigator.share(data).catch(function (e) { if (!e || e.name !== 'AbortError') fallback(); });
      return 'share';
    }
    fallback();
    return 'download';
  };

  // 5. 載入進度條（2026-12-17 試玩回饋：原本是瀏覽器預設的藍色條）：木框裡一條燒紅的炭火，前端一小團營火跟著往右走
  var css = document.createElement('style');
  css.textContent =
    '#status-progress{-webkit-appearance:none;appearance:none;box-sizing:border-box;width:min(60%,320px)!important;height:26px;' +
      'bottom:9%!important;border:4px solid #4a3322;border-radius:0;background:#e6d3ac;color:#e8823a;' +
      'box-shadow:0 0 0 4px #a56a3c,0 8px 0 0 #6b4327;overflow:hidden}' +
    '#status-progress::-webkit-progress-bar{background:#e6d3ac}' +
    '#status-progress::-webkit-progress-value{background:repeating-linear-gradient(90deg,#e8823a 0 12px,#d96a2b 12px 16px);box-shadow:inset 0 5px 0 #f7b25a}' +
    '#status-progress::-moz-progress-bar{background:repeating-linear-gradient(90deg,#e8823a 0 12px,#d96a2b 12px 16px);box-shadow:inset 0 5px 0 #f7b25a}' +
    // 兩格火焰輪流顯示：用瀏覽器自己播的動畫，引擎啟動時頁面程式停住也照樣燒（2026-12-31）
    '#bf-fire{position:absolute;width:40px;height:44px;margin:-34px 0 0 -20px;pointer-events:none;z-index:2}' +
    '#bf-fire img{position:absolute;left:0;top:0;width:40px;height:44px;image-rendering:pixelated;will-change:opacity;animation:bf-burn .44s steps(1) infinite}' +
    '#bf-fire img+img{animation-delay:-.22s}' +
    '@keyframes bf-burn{0%{opacity:1}50%{opacity:0}100%{opacity:0}}';
  document.head.appendChild(css);

  var FIRE = [
    ['....r.....', '....rr....', '...roor...', '..rooor.r.', '..rooyorr.', '.rooyyoor.', '.royywyor.', '.royywyor.', '..royyor..', '.bbrrrrbb.', 'b.bbbbbb.b'],
    ['.....r....', '...rr.....', '...roor...', '.r.ooor...', '.rroyoor..', '.rooyyoor.', '.royywyor.', '.royywyor.', '..royyor..', '.bbrrrrbb.', 'b.bbbbbb.b']
  ].map(function (rows) {
    var k = { r: '#d9503f', o: '#f08a35', y: '#f9c74f', w: '#fff4c8', b: '#6b4327' };
    var cv = document.createElement('canvas');  // 不放進網頁，只轉成圖片（頁面上第一個 canvas 要留給遊戲）
    cv.width = 10; cv.height = 11;
    var g = cv.getContext('2d');
    rows.forEach(function (line, y) {
      line.split('').forEach(function (ch, x) { if (k[ch]) { g.fillStyle = k[ch]; g.fillRect(x, y, 1, 1); } });
    });
    return cv.toDataURL();
  });

  function campfire() {
    var bar = document.getElementById('status-progress');
    if (!bar) { return; }
    var im = document.createElement('div');
    im.id = 'bf-fire';
    FIRE.forEach(function (src) {
      var f = document.createElement('img');
      f.alt = '';
      f.src = src;
      im.appendChild(f);
    });
    bar.parentNode.appendChild(im);
    var timer = setInterval(function () {
      if (!bar.isConnected) { clearInterval(timer); return; }  // 載入完 Godot 會把整塊移除
      var on = bar.offsetWidth > 0 && getComputedStyle(bar).display !== 'none';
      im.style.display = on ? 'block' : 'none';
      im.style.left = (bar.offsetLeft + 4 + (bar.offsetWidth - 8) * (bar.hasAttribute('value') ? bar.position : 0)) + 'px';
      im.style.top = bar.offsetTop + 'px';
    }, 80);
  }

  // 瀏覽器沒有 WebGL2 時，把引擎的英文錯誤換成看得懂的處理步驟（2026-12-19）
  // 引擎在頁面解析時就檢查完並寫進 #status-notice，所以 DOMContentLoaded 時換掉即可；其他錯誤維持原文
  function friendlyNoWebgl() {
    var box = document.getElementById('status-notice');
    if (!box || box.textContent.indexOf('WebGL2') < 0) { return; }
    var zh = (navigator.languages || [navigator.language || '']).some(function (l) { return /^zh/i.test(l); });
    var mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    var title = zh ? '遊戲畫面打不開' : "The game can't start";
    var lines;
    if (mobile) {
      lines = zh ? ['請更新瀏覽器，', '或改用 Chrome、Safari 開啟。']
                 : ['Please update your browser,', 'or open this page in Chrome or Safari.'];
    } else {
      lines = zh ? ['瀏覽器的「圖形加速」沒有啟動。', '1. 到瀏覽器設定的「系統」，開啟圖形加速', '2. 重新啟動瀏覽器', '還是不行，請換一個瀏覽器。']
                 : ['Graphics acceleration is not running.', '1. Turn it on in browser settings, under System', '2. Restart the browser', 'Still stuck? Try another browser.'];
    }
    box.textContent = '';
    [title].concat(lines).forEach(function (t, i) {
      var p = document.createElement('div');
      p.textContent = t;
      p.style.cssText = i === 0 ? 'font-size:20px;font-weight:700;color:#c8602a;margin-bottom:8px' : 'margin-top:4px';
      box.appendChild(p);
    });
    box.style.cssText += ';background:#fffaf0;border:3px solid #3a2417;border-radius:12px;color:#4a3020;' +
      'font-family:"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif;font-size:16px;line-height:1.5;' +
      'text-align:' + (mobile ? 'center' : 'left') + ';margin:12px 16px 0;padding:14px 20px;flex:none';
    // 啟動圖原本鋪滿整頁、會被說明蓋住：裁掉上下留白，排在說明上方
    var img = document.getElementById('status-splash');
    if (img) {
      img.style.cssText = 'position:static;width:auto;height:min(45%,300px);aspect-ratio:9/8;margin:0;' +
        'object-fit:cover;object-position:50% 53%;flex:0 1 auto;min-height:0';
    }
  }

  window.addEventListener('resize', fit);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', friendlyNoWebgl);
    document.addEventListener('DOMContentLoaded', campfire);
  } else {
    campfire();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fit);
  } else {
    fit();
  }
  window.bfFit = fit;
})();
