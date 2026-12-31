// 玻璃攤試玩頁：每天三顆限定花色。珠子是立體算出來的（WebGL），拖著轉、在盤面上滾都看得到不同面
(() => {
  'use strict';
  const $ = id => document.getElementById(id), INK = '#29211f', PAPER = '#eae3d0';
  const PRICE = [800, 1500, 3000], comma = n => n.toLocaleString();
  const rnd = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const A = window.GLASS_ART, made = new Map(), MODE = { face: 1, wrap: 2, in: 3, burst: 4, silk: 5 }, FXN = { bubble: 1, snow: 2, star: 3 };
  // 一顆珠的編號＝價位-主題-顏色；每天換一個主題，三種顏色輪完才會再看到同一顆
  function byId(id) {
    if (made.has(id)) return made.get(id);
    const [k, i, v] = id.split('-').map(Number), d = A.LIST[k][i], g = { id, k, price: PRICE[k], name: d.n[v], pal: d.pal[v], mode: MODE[d.k], fx: FXN[d.fx] || 0, wig: d.wig || 0, d, v, tex: null };
    made.set(id, g); return g;
  }
  const glass = (day, k) => { const n = A.LIST[k].length, x = day + k * 2; return byId(`${k}-${x % n}-${Math.floor(x / n) % 3}`); };

  // ---- 玻璃珠 ----
  const glc = document.createElement('canvas'); glc.width = glc.height = 560;
  const gl = glc.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }), U = {};
  const FS = `precision highp float;
  uniform float S,T,FX,WIG,L,TM; uniform mat3 M; uniform vec3 P0,P1,P2,P3; uniform sampler2D X;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
  vec2 ball(vec3 o,vec3 d,float k){float b=dot(o,d),e=b*b-dot(o,o)+k*k;return e<0.?vec2(-1.):vec2(-b-sqrt(e),-b+sqrt(e));}
  float band(vec3 q,float n,float w){q=normalize(q);return fract((atan(q.y,q.x)+w*q.z)/6.28318*n);}
  float silk(vec3 q){return abs(normalize(q).z)>.985||band(q,9.,1.7)<.2?1.:0.;}
  // 玻璃裡飄的：泡泡往上、雪往下、星星不動。一律照螢幕的上下，珠子怎麼滾雪都往下掉
  float bits(vec2 u,float k){float sp=FX<1.5?-.16:FX<2.5?.2:0.;vec2 g=u*k+vec2(FX<2.5?sin(TM*1.3+u.y*3.)*.12:0.,TM*sp*k),i=floor(g),f=fract(g)-.5;float a=h(i+k);if(a<.62)return 0.;f+=vec2(h(i+3.)-.5,h(i+7.)-.5)*.5;float l=length(f),w=.12+.12*h(i+11.);if(FX<1.5)return l<w&&(l>w*.62)?1.:0.;return l<w*(FX>2.5?.6:.8)?1.:0.;}
  vec3 shade(vec2 p,float R,float W){
    vec2 u=p/(R-W*.5);float z=sqrt(max(0.,1.-dot(u,u)));vec3 n=vec3(u,z),q=M*n,c=P0;bool solid=false;
    if(T==1.){vec2 t=q.xy/(1.+abs(q.z));if(q.z<0.)t.x=-t.x;t=vec2(t.x*.496,-t.y*.99)*.5+vec2(q.z<0.?.75:.25,.5);c=texture2D(X,t).rgb;solid=true;}
    else if(T==2.){c=texture2D(X,vec2(atan(q.x,q.z)/6.28318+.5,acos(clamp(q.y,-1.,1.))/3.14159)).rgb;solid=true;}
    else{
      vec3 d=refract(vec3(0,0,-1),n,.78),D=M*d;
      if(u.y*.8-u.x*.35<-.42)c=mix(P0,P3,.6);
      if(T==5.){vec2 e=ball(q,D,.86),k=ball(q,D,.4);
        if(e.x>0.&&silk(q+D*e.x)>.5)c=P1;else if(k.x>0.)c=band(q+D*k.x,3.,1.2)<.5?P2:P3;else if(e.y>0.&&silk(q+D*e.y)>.5)c=mix(P0,P1,.38);}
      else if(T==4.){ // 花火：從中間炸開、垂下、再一次
        float t=fract(TM*.42),ro=(1.-exp(-5.*t))*.9,fa=smoothstep(1.,.62,t);
        for(int i=0;i<34;i++){float k=float(i),y=1.-(2.*k+1.)/34.,a=k*2.39996;vec3 v=vec3(sqrt(1.-y*y)*vec2(cos(a),sin(a)),y)*M;vec2 e=v.xy*ro-vec2(0.,t*t*.22),s=e*max(0.,1.-1.5*(1.-t*.5));float o=clamp(dot(u-s,e-s)/max(dot(e-s,e-s),1e-4),0.,1.),w=mix(.012,.036,o)*mix(1.,1.7,L)*fa;
          if(length(u-mix(s,e,o))<w)c=v.z<-.2?mix(P0,P1,.5):mod(k,3.)<1.?P3:P1;if(length(u-e)<.045*fa*mix(1.,1.5,L))c=v.z<-.2?P1:P2;}}
      else{
        if(FX>.5){if(bits(u*1.1,5.)>.5&&length(u)<.93)c=mix(c,vec3(.97,.95,.89),.55);}
        float s=sin(TM*1.1)*.22*WIG,cs=cos(s),sn=sin(s);vec3 o=vec3(q.x*cs-q.z*sn,q.y,q.x*sn+q.z*cs),e=vec3(D.x*cs-D.z*sn,D.y,D.x*sn+D.z*cs);
        float H=.12+.1*WIG,iz=abs(e.z)<1e-3?1e3:1./e.z,t0=(-H-o.z)*iz,t1=(H-o.z)*iz,a=max(0.,min(t0,t1)),b=min(max(t0,t1),-2.*dot(o,e)),st=(b-a)/30.;
        if(b>a)for(int i=0;i<30;i++){vec3 g=o+e*(a+st*(float(i)+.01));float bend=WIG*.1*sin(TM*5.-g.x*3.)*smoothstep(-.3,.8,g.x);vec2 t=g.xy/.8;if(abs(g.z-bend)>.12||max(abs(t.x),abs(t.y))>1.)continue;vec4 m=texture2D(X,vec2(t.x*.953,-t.y*.953)*.5+.5);if(m.a>.5){c=m.rgb/m.a;if(.12-abs(g.z-bend)>.022+st*abs(e.z))c=mix(P1,vec3(.161,.129,.122),.45);break;}}
        if(FX>.5&&FX<2.5&&bits(u*.9+.3,3.4)>.5&&length(u)<.9)c=vec3(.97,.96,.92);
      }
    }
    if(solid&&dot(n,vec3(-.45,.6,.62))<.02)c*=vec3(.74,.71,.82);
    vec2 g=mat2(.8,.6,-.6,.8)*(u-vec2(-.5,.6));if(length(g*vec2(1.,2.3))<mix(.2,.24,L))c=vec3(.98,.96,.91);
    if(L<.5&&length(u-vec2(.56,-.62))<.05)c=mix(c,vec3(.98,.96,.91),.75);return c;}
  void main(){
    vec2 p=(gl_FragCoord.xy/S*2.-1.);float r=length(p),px=2./S,R=.985,W=mix(.045,.15,L);
    float al=clamp((R-r)/px,0.,1.);if(al<=0.){gl_FragColor=vec4(0);return;}
    vec3 c=.25*(shade(p+px*vec2(.25,.1),R,W)+shade(p+px*vec2(-.1,.25),R,W)+shade(p+px*vec2(-.25,-.1),R,W)+shade(p+px*vec2(.1,-.25),R,W));
    c=mix(c,vec3(.161,.129,.122),clamp((r-(R-W))/px+.5,0.,1.));gl_FragColor=vec4(c*al,al);}`;
  if (gl) {
    const pr = gl.createProgram(); [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, FS]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    'S T FX WIG L TM M P0 P1 P2 P3'.split(' ').forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
  }
  function bind(g) { // 每種花色的貼圖第一次用到才畫
    if (g.mode > 3) return;
    if (!g.tex) { g.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, g.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, A.texture(g.d, g.v)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    gl.bindTexture(gl.TEXTURE_2D, g.tex);
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  let still = null; // 小格子裡的珠子停在好看的那一刻
  // 把一顆珠畫到 2D 畫布的 (x,y) 半徑 r；small＝盤面和小格，墨線粗一點才看得清楚
  function draw(c, g, m, x, y, r, small) {
    if (!gl || gl.isContextLost()) { c.fillStyle = g.pal[0]; c.strokeStyle = INK; c.lineWidth = r * 0.15; c.beginPath(); c.arc(x, y, r * 0.92, 0, 7); c.fill(); c.stroke(); c.fillStyle = g.pal[1]; c.beginPath(); c.arc(x, y, r * 0.45, 0, 7); c.fill(); return; }
    const s = Math.min(560, Math.ceil(r * (r < 100 ? 4 : 2 * fine)));
    gl.viewport(0, 0, s, s); gl.uniform1f(U.S, s); gl.uniform1f(U.T, g.mode); gl.uniform1f(U.FX, g.fx); gl.uniform1f(U.WIG, g.wig); gl.uniform1f(U.TM, still ?? performance.now() / 1000 % 600); bind(g); gl.uniform1f(U.L, small ? (r < 40 ? 1 : 0.35) : 0);
    gl.uniformMatrix3fv(U.M, false, m); g.pal.forEach((h, i) => gl.uniform3fv(U[`P${i}`], rgb(h)));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); c.drawImage(glc, 0, 560 - s, s, s, x - r, y - r, r * 2, r * 2);
  }
  // 姿勢：3×3，直行存。spin＝在畫面上往 (dx,dy) 滾
  const mul = (a, b) => { const o = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o.push(a[i] * b[j * 3] + a[3 + i] * b[j * 3 + 1] + a[6 + i] * b[j * 3 + 2]); return o; };
  function spin(m, dx, dy) { // dx 往右、dy 往下（弧度）
    const a = Math.hypot(dx, dy); if (a < 1e-5) return m;
    const x = dy / a, y = dx / a, c = Math.cos(-a), s = Math.sin(-a), t = 1 - c; // 轉軸在畫面平面上；反轉視線方向＝珠子往前滾
    return mul(m, [t * x * x + c, t * x * y, -s * y, t * x * y, t * y * y + c, s * x, s * y, -s * x, c]);
  }
  const pose = g => spin([1, 0, 0, 0, 1, 0, 0, 0, 1], (g && g.d.yaw) || -0.22, 0.12); // 正面，稍微側一點

  // ---- 聲音：短雜訊敲共振器，玻璃碰玻璃、碰木頭 ----
  let ac = null, fine = 1, slow = 0;
  function knock(freqs, vol, q) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * 0.004, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      freqs.forEach((f, i) => { const s = ac.createBufferSource(), p = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; p.type = 'bandpass'; p.frequency.value = f * (0.985 + Math.random() * 0.03); p.Q.value = q; g.gain.value = vol * 9 / (1 + i * 0.7); s.connect(p); p.connect(g); g.connect(ac.destination); s.start(t); });
    } catch (_) { /* 沒聲音就算了 */ }
  }
  const clink = (v, up = 1) => knock([3150 * up, 5420 * up, 8130 * up], v, 34), wood = v => knock([310, 640], v, 9);

  // ---- 狀態 ----
  const KEY = 'showa-glass-demo3', today0 = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  let sv = { gems: 8000, own: [], use: '', skip: 0 }; try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.own)) sv = { ...sv, ...o }; } catch (_) { /* 新的 */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (_) { /* 無痕模式 */ } };
  let goods = [], cur = null, M = pose(), vx = 0, vy = 0, drag = null;
  const hero = $('hero'), hx = hero.getContext('2d');

  function stock() { const d = today0 + sv.skip; goods = [0, 1, 2].map(k => glass(d, k)); }
  function pick(g, roll) { cur = g; M = pose(g); vx = 0; vy = 0; if (roll) { hero.classList.remove('in'); void hero.offsetWidth; hero.classList.add('in'); } paint(); }
  function paint() {
    $('gold').lastChild.textContent = comma(sv.gems); $('mine').children[0].textContent = sv.own.length;
    $('name').textContent = cur.name;
    const tray = $('tray'); if (tray.children.length !== 3) { tray.innerHTML = '<button><canvas width="234" height="234"></canvas><span></span></button>'.repeat(3); [...tray.children].forEach((b, i) => b.addEventListener('click', () => { if (cur.id !== goods[i].id) { clink(0.5); pick(goods[i], true); } })); }
    [...tray.children].forEach((b, i) => {
      const g = goods[i], got = sv.own.includes(g.id), c = b.firstChild.getContext('2d'); b.className = `${g.id === cur.id ? 'on' : ''}${got ? ' got' : ''}`; b.setAttribute('aria-label', g.name);
      c.clearRect(0, 0, 234, 234); c.fillStyle = '#133b2d'; c.beginPath(); c.ellipse(117, 132, 98, 84, 0, 0, 7); c.fill(); if (g.id === cur.id) { c.strokeStyle = '#f6c453'; c.lineWidth = 7; c.stroke(); }
      still = 0.85; draw(c, g, pose(g), 117, g.id === cur.id ? 100 : 112, 86, true); still = null; b.lastChild.textContent = got ? '已買' : comma(g.price);
    });
    const own = sv.own.includes(cur.id), use = sv.use === cur.id, buy = $('buy'); buy.className = use ? 'worn' : own || sv.gems >= cur.price ? '' : 'poor';
    buy.textContent = use ? '使用中' : own ? '換上' : `買　${comma(cur.price)}`;
    clock();
  }
  function clock() {
    const t = new Date(), s = 86400 - (t.getHours() * 3600 + t.getMinutes() * 60 + t.getSeconds()), late = goods.every(g => g.id !== cur.id);
    $('left').textContent = late ? '' : `只賣今天，還有 ${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    if (today0 !== Math.floor((Date.now() - t.getTimezoneOffset() * 6e4) / 864e5)) location.reload(); // 過了半夜換貨
  }
  setInterval(clock, 1000);
  if (document.fonts && document.fonts.load) document.fonts.load('900 40px "Shippori Mincho B1"', '昭和祭酒福').then(() => { made.forEach(g => { g.tex = null; }); paint(); }).catch(() => {}); // 字型晚到，貼圖上的字重畫
  $('buy').addEventListener('click', () => {
    if (sv.use === cur.id) return;
    if (sv.own.includes(cur.id)) { sv.use = cur.id; keep(); wood(0.8); paint(); return; }
    if (sv.gems < cur.price) { const g = $('gold'); g.classList.remove('no'); void g.offsetWidth; g.classList.add('no'); wood(0.5); return; }
    sv.gems -= cur.price; sv.own.push(cur.id); keep(); [0, 90, 210].forEach((ms, i) => setTimeout(() => clink(0.9 - i * 0.2), ms)); vx = 0.42; paint();
    $('buy').disabled = true; setTimeout(() => { $('buy').disabled = false; }, 500); // 連點不會順手換上
  });
  $('next').addEventListener('click', () => { sv.skip++; keep(); stock(); pick(goods[0], true); });
  $('rich').addEventListener('click', () => { sv.gems += 5000; keep(); paint(); });

  // 拖著轉，放手會再滾一下
  const look = $('look');
  look.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, performance.now()]; look.setPointerCapture(e.pointerId); vx = vy = 0; });
  look.addEventListener('pointermove', e => { if (!drag) return; const k = 2 / hero.clientWidth, dx = (e.clientX - drag[0]) * k, dy = (e.clientY - drag[1]) * k; M = spin(M, dx, dy); vx = vx * 0.5 + dx * 0.5; vy = vy * 0.5 + dy * 0.5; drag = [e.clientX, e.clientY, performance.now()]; });
  ['pointerup', 'pointercancel'].forEach(n => look.addEventListener(n, () => { if (drag && performance.now() - drag[2] > 80) vx = vy = 0; drag = null; }));

  // ---- 我的珠 ----
  $('mine').addEventListener('click', () => {
    const box = $('box'); box.innerHTML = sv.own.length ? '' : '<p>還沒有買</p>';
    [...sv.own].reverse().forEach(id => { const g = byId(id), b = document.createElement('button'); b.innerHTML = '<canvas width="216" height="216"></canvas><span></span>'; b.lastChild.textContent = g.name; if (id === sv.use) { b.className = 'worn'; b.lastChild.textContent = `✓ ${g.name}`; } const c = b.firstChild.getContext('2d'); c.fillStyle = '#133b2d'; c.beginPath(); c.ellipse(108, 120, 98, 88, 0, 0, 7); c.fill(); still = 0.85; draw(c, g, pose(g), 108, 104, 84, true); still = null; b.addEventListener('click', () => { shut(); clink(0.5); pick(g, true); }); box.appendChild(b); });
    $('bag').classList.add('on');
  });
  const shut = () => { document.querySelectorAll('.page').forEach(p => p.classList.remove('on')); balls = []; };
  document.querySelectorAll('.back').forEach(b => b.addEventListener('click', shut));

  // ---- 試滾：真的第 5 關盤面，釘子位置和大小照抄 ----
  const PEGS = [[150,185,14],[278,185,14],[406,185,14],[118,280,14],[438,280,14],[100,380,14],[168,445,14],[388,445,14],[456,380,14],[120,510,14],[215,510,14],[341,510,14],[436,510,14],[450,155,5.5],[75,215,5.5],[210,215,5.5],[346,215,5.5],[482,215,5.5],[68,315,5.5],[488,315,5.5],[484,465,5.5],[65,585,5.5],[122,585,5.5],[182,585,5.5],[374,585,5.5],[434,585,5.5]];
  const SEG = [[278, 250, 222, 335], [278, 250, 334, 335], [24, 345, 50, 405], [50, 405, 24, 465], [534, 345, 508, 405], [508, 405, 534, 465], [125, 668, 125, 736], [228, 668, 228, 736], [330, 668, 330, 736], [433, 668, 433, 736]];
  const bx = $('board').getContext('2d'), bg = new Image(); bg.src = './glass-board.webp?v=1';
  let balls = [], acc = 0, fx = [];
  const BOUNCE = 0.97, R = 10.5; // 遊戲裡玻璃珠（昭和紅白玉）的彈性和大小
  const toss = () => { if (balls.length > 5) balls.shift(); balls.push({ x: 518, y: 118, vx: -330 - Math.random() * 330, vy: -150 - Math.random() * 120, m: pose(), n: 0, cd: {}, hits: {} }); wood(0.4); };
  $('try').addEventListener('click', () => { $('roll').classList.add('on'); balls = []; toss(); });
  $('again').addEventListener('click', toss); $('board').addEventListener('pointerdown', toss);
  function bounce(b, nx, ny, e) { const v = b.vx * nx + b.vy * ny; if (v >= 0) return 0; b.vx = (b.vx - 2 * v * nx) * e; b.vy = (b.vy - 2 * v * ny) * e; if (ny < -0.94 && Math.abs(nx) < 0.12) b.vx += (Math.random() < 0.5 ? -1 : 1) * 32; return -v; }
  function step(dt) {
    fx.forEach(f => { f.t += dt; }); fx = fx.filter(f => f.t < f.d);
    balls.forEach((b, i) => {
      b.vy += 680 * dt; const ox = b.x, oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      PEGS.forEach(([x, y, r], k) => {
        const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1; if (d >= r + R) return;
        const nx = dx / d, ny = dy / d; b.x = x + nx * (r + R); b.y = y + ny * (r + R);
        const v = bounce(b, nx, ny, BOUNCE); b.vx += (Math.random() - 0.5) * 16; b.hits[k] = (b.hits[k] || 0) + 1; if (b.hits[k] > 4) b.vy = Math.max(b.vy, 90); // 同一根釘彈四下就往下掉，和遊戲一樣
        if (v > 40 && !(b.cd[k] > performance.now())) { b.cd[k] = performance.now() + 180; b.n++; clink(Math.min(0.7, 0.16 + v / 900), 1 + Math.min(b.n, 12) * 0.035); fx.push({ x, y, r, nx, ny, t: 0, d: 0.32, v }); }
      });
      SEG.forEach(([x1, y1, x2, y2]) => { const ux = x2 - x1, uy = y2 - y1, t = Math.max(0, Math.min(1, ((b.x - x1) * ux + (b.y - y1) * uy) / (ux * ux + uy * uy))), dx = b.x - x1 - ux * t, dy = b.y - y1 - uy * t, d = Math.hypot(dx, dy) || 1, k = R + 5; if (d < k) { b.x += dx / d * (k - d); b.y += dy / d * (k - d); const v = bounce(b, dx / d, dy / d, 0.8); if (v > 60) wood(Math.min(0.5, v / 900)); } });
      const wall = (nx, ny) => { const v = bounce(b, nx, ny, 0.8); if (v > 60) wood(Math.min(0.4, v / 1200)); };
      if (b.x < 28 + R) { b.x = 28 + R; wall(1, 0); } if (b.x > 530 - R) { b.x = 530 - R; wall(-1, 0); } if (b.y < 52 + R) { b.y = 52 + R; wall(0, 1); }
      [[128, 1], [430, -1]].forEach(([cx, s]) => { const dx = b.x - cx, dy = b.y - 152, d = Math.hypot(dx, dy); if (dx * s < 0 && dy < 0 && d > 100 - R) { b.x = cx + dx / d * (100 - R); b.y = 152 + dy / d * (100 - R); wall(-dx / d, -dy / d); } }); // 上面兩個圓角
      for (let j = 0; j < i; j++) { const o = balls[j], dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < R * 2) { const nx = dx / d, ny = dy / d, p = (R * 2 - d) / 2, v = ((b.vx - o.vx) * nx + (b.vy - o.vy) * ny) * 0.97; b.x += nx * p; b.y += ny * p; o.x -= nx * p; o.y -= ny * p; if (v < 0) { b.vx -= v * nx; b.vy -= v * ny; o.vx += v * nx; o.vy += v * ny; if (v < -60) clink(Math.min(0.6, -v / 700), 0.9); } } }
      b.m = spin(b.m, (b.x - ox) / R * 0.6, (b.y - oy) / R * 0.6);
      if (b.y > 706) { b.out = true; wood(0.9); const xs = [28, 125, 228, 330, 433, 530], q = Math.max(0, Math.min(4, xs.findIndex(x => x > b.x) - 1)); fx.push({ slot: [xs[q] + 8, xs[q + 1] - xs[q] - 16], t: 0, d: 0.4 }); }
    });
    balls = balls.filter(b => !b.out);
  }
  function drawFx(c) { // 撞到的釘亮一下、圈往外擴、四點碎光；落袋那格亮一下
    fx.forEach(f => {
      const k = f.t / f.d; c.globalAlpha = 1 - k;
      if (f.slot) { c.fillStyle = '#f6c453'; c.globalAlpha = (1 - k) * 0.7; c.fillRect(f.slot[0], 698, f.slot[1], 36); }
      else {
        if (k < 0.45) { c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill(); }
        c.strokeStyle = '#fff6dc'; c.lineWidth = 3 * (1 - k) + 0.5; c.beginPath(); c.arc(f.x, f.y, f.r + 4 + 20 * k, 0, 7); c.stroke();
        const a = Math.atan2(f.ny, f.nx); c.fillStyle = cur.pal[1]; for (let i = 0; i < 4; i++) { const g = a + (i - 1.5) * 0.55, l = f.r + (14 + (i % 2) * 8) * Math.sqrt(k) * Math.min(2, 0.7 + f.v / 500); c.beginPath(); c.arc(f.x + Math.cos(g) * l, f.y + Math.sin(g) * l, 2.6 * (1 - k) + 0.6, 0, 7); c.fill(); }
      }
    }); c.globalAlpha = 1;
  }

  // ---- 場景：夜裡的攤子，紅白棚、一盞燈、綠絨檯面 ----
  function scene() {
    const cv = $('scene'), w = cv.clientWidth, h = cv.clientHeight, q = Math.min(2, devicePixelRatio || 1); cv.width = w * q; cv.height = h * q;
    const c = cv.getContext('2d'); c.scale(q, q); const r = rnd(5), poly = (col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
    const ty = $('tray').offsetTop, top = document.querySelector('.top').offsetTop + 48;
    c.fillStyle = '#1b2145'; c.fillRect(0, 0, w, h);
    // 遠處的攤子和燈籠
    for (let i = 0; i < 9; i++) { const x = i * w / 8 - 20 + r() * 14, hh = 60 + r() * 70; c.fillStyle = '#141935'; c.fillRect(x, ty - hh, w / 9, hh); }
    for (let i = 0; i < 9; i++) { const x = (i + 0.5) * w / 9, y = ty - 118 - Math.sin(i / 8 * Math.PI) * -16; c.fillStyle = i % 3 ? '#c9583d' : '#d99a3c'; c.beginPath(); c.ellipse(x, y, 7, 9, 0, 0, 7); c.fill(); c.fillStyle = '#0f1329'; c.fillRect(x - 4, y - 10, 8, 2.4); c.fillRect(x - 4, y + 8, 8, 2.4); }
    // 燈照下來的地方
    poly('#2b3060', [w / 2 - 16, top + 78], [w / 2 + 16, top + 78], [w * 0.96, ty], [w * 0.04, ty]);
    // 棚子
    const n = 9, sw = w / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? PAPER : '#a5332a'; c.beginPath(); c.moveTo(i * sw - 0.5, top); c.lineTo((i + 1) * sw + 0.5, top); c.lineTo((i + 1) * sw + 0.5, top + 34 + r() * 2); c.quadraticCurveTo((i + 0.5) * sw, top + 58, i * sw - 0.5, top + 34); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < n; i++) { c.moveTo(i * sw, top + 34); c.quadraticCurveTo((i + 0.5) * sw, top + 58, (i + 1) * sw, top + 34); } c.stroke();
    c.beginPath(); c.moveTo(w / 2, top + 46); c.lineTo(w / 2, top + 64); c.stroke(); poly(INK, [w / 2 - 9, top + 62], [w / 2 + 9, top + 62], [w / 2 + 24, top + 78], [w / 2 - 24, top + 78]); c.fillStyle = '#f6c453'; c.beginPath(); c.arc(w / 2, top + 80, 9, 0, Math.PI); c.fill();
    // 檯面
    poly('#1f5a45', [0, ty], [w, ty + 2], [w, h], [0, h]); poly('#c98f3c', [0, ty - 6], [w, ty - 4], [w, ty + 5], [0, ty + 3]); c.fillStyle = INK; c.fillRect(0, ty + 4, w, 3);
    const by = $('acts').offsetTop; poly(INK, [0, by], [w, by + 1], [w, h], [0, h]);
  }
  { const c = $('gold').firstChild.getContext('2d'); c.lineJoin = 'round'; c.fillStyle = '#f6c453'; c.beginPath(); [[12, 6], [49, 7], [56, 33], [4, 34]].forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); c.fillStyle = '#eae3d0'; c.beginPath(); [[15, 9], [45, 10], [47, 16], [13, 16]].forEach(p => c.lineTo(...p)); c.fill(); }

  let last = 0;
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    slow = slow * 0.95 + (dt > 0.023 ? 0.05 : 0); if (slow > 0.6 && fine > 0.5) { fine *= 0.8; slow = 0; } // 跑不動就把大顆的畫粗一點
    if ($('roll').classList.contains('on')) {
      acc += dt; while (acc > 1 / 240) { step(1 / 240); acc -= 1 / 240; }
      bx.setTransform(2, 0, 0, 2, 0, 0); bx.clearRect(0, 0, 600, 760); if (bg.complete && bg.naturalWidth) bx.drawImage(bg, 0, 0, 600, 760); drawFx(bx); balls.forEach(b => draw(bx, cur, b.m, b.x, b.y, R * 1.09, true));
    } else if (!$('bag').classList.contains('on')) {
      if (!drag) { const f = dt * 60; M = spin(M, vx * f, vy * f); vx += (Math.cos(t / 1100) * 0.0075 - vx) * 0.05 * f; vy *= Math.pow(0.95, f); }
      hx.clearRect(0, 0, 560, 560); draw(hx, cur, M, 280, 280, 278, false);
    }
    requestAnimationFrame(frame);
  }
  stock(); pick(goods[1]); scene(); addEventListener('resize', scene); requestAnimationFrame(frame);
  window.__glass = { glass, byId, A, draw, pose, spin, sv: () => sv, sim(n) { const o = []; for (let i = 0; i < n; i++) { balls = []; fx = []; toss(); const b = balls[0]; let t = 0, up = 0, k = 0, peg = 0; while (balls.length && t < 30) { const v = b.vy; step(1 / 240); b.cd = {}; t += 1 / 240; if (v >= 0 && b.vy < -120) up++; k = b.n; } o.push([t, k, up]); } balls = []; return o; } };
})();
