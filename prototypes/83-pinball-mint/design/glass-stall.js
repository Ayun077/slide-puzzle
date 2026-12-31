// 玻璃攤試玩頁：每天三顆限定花色。珠子是立體算出來的（WebGL），拖著轉、在盤面上滾都看得到不同面
(() => {
  'use strict';
  const $ = id => document.getElementById(id), INK = '#29211f', PAPER = '#eae3d0';
  // 顏色：底、花一、花二、花三
  const PAL = [
    ['朝燒', '#e8694a', '#f6c453', '#eae3d0', '#8c2f3a'], ['深海', '#234a8c', '#6cc4d8', '#eae3d0', '#101f44'], ['抹茶', '#5f8a3c', '#e0dd92', '#eae3d0', '#2b4a24'], ['牡丹', '#b8375a', '#ffb9c8', '#f6c453', '#561730'],
    ['藤花', '#6b4f9e', '#cdb8ea', '#eae3d0', '#33205c'], ['薄荷', '#3f9c86', '#c6ecdc', '#f6c453', '#174a40'], ['夜空', '#2f2d4a', '#8a93d6', '#f6c453', '#eae3d0'], ['紅茶', '#93451f', '#edb56c', '#eae3d0', '#471c10'],
    ['雪國', '#a9c8dc', '#f7f3e8', '#3d55c2', '#5b7d9c'], ['檸檬', '#e3b81f', '#fff1a8', '#3f7a5c', '#a5332a'], ['金魚', '#d63a2a', '#f7efe0', '#f6c453', '#7a1717'], ['瑠璃', '#2b56c8', '#8fd0ff', '#f6c453', '#152a6e'],
    ['若葉', '#7fb04a', '#eaf2b8', '#b8375a', '#34602c'], ['葡萄', '#56296a', '#c07fc0', '#a9d07a', '#24102f'], ['汽水', '#6cc4d8', '#eef8f5', '#ff7d6a', '#2a7f97'], ['柿子', '#d9782b', '#ffd9a0', '#3f6b46', '#7a3413']
  ];
  // 花紋：t 是畫法；一格價位三種，隔天一定換一種
  const KIND = [
    [{ t: 6, n: '蛇目' }, { t: 1, n: '渦卷' }, { t: 2, n: '水玉' }],
    [{ t: 0, n: '貓眼' }, { t: 3, n: '花散' }, { t: 4, n: '流雲' }],
    [{ t: 8, n: '玉中玉' }, { t: 5, n: '絹絲' }, { t: 7, n: '金箔' }]
  ];
  const PRICE = [800, 1500, 3000], comma = n => n.toLocaleString();
  const rnd = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // 同一格 48 天內不會出現同名的；形狀參數跟日期走，同名也不會一模一樣
  function glass(day, k) {
    const r = rnd(day * 31 + k * 977), i = ((day % 48) + 48) % 48, kd = KIND[k][i % 3], p = PAL[(Math.floor(i / 3) * 7 + (i % 3) * 3 + k * 5) % 16];
    return { id: `${day}-${k}`, day, k, price: PRICE[k], name: p[0] + kd.n, t: kd.t, pal: p.slice(1), a: r(), b: r(), c: r() };
  }
  const byId = id => glass(...id.split('-').map(Number));

  // ---- 玻璃珠 ----
  const glc = document.createElement('canvas'); glc.width = glc.height = 560;
  const gl = glc.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }), U = {};
  const FS = `precision highp float;
  uniform float S,T,A,B,C,L; uniform mat3 M; uniform vec3 P0,P1,P2,P3;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72))+A*50.)*43758.5);}
  float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  vec4 near(vec3 q,float n){float bd=-2.,bi=0.;vec3 bp=vec3(0);for(int i=0;i<30;i++){float k=float(i);if(k>=n)break;float z=1.-(2.*k+1.)/n,a=k*2.39996+A*6.;vec3 p=vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z);float d=dot(p,q);if(d>bd){bd=d;bp=p;bi=k;}}
    vec3 u=normalize(cross(bp,vec3(.31,.52,.79))),v=cross(bp,u);return vec4(dot(q,u),dot(q,v),bd,bi);}
  // 表面的花：-1＝透明，看得到裡面
  float surf(vec3 q){
    float a=atan(q.y,q.x),z=q.z;
    if(T==1.){float n=3.+floor(B*3.),s=fract((a+(2.+C*2.5)*z)/6.28318*n);return s<.34?1.:s<.46?3.:s<.6?2.:0.;}
    if(T==2.){vec4 d=near(q,12.+floor(B*10.));float r=length(d.xy),w=.2+C*.06;return d.z<0.?0.:r<w*.45?2.:r<w?1.:0.;}
    if(T==3.){vec4 d=near(q,11.+floor(B*4.));float r=length(d.xy),pe=.2+.11*abs(cos(atan(d.y,d.x)*2.5));return r<.08?2.:r<pe?1.:0.;}
    if(T==4.){vec3 p=q*(1.5+B*.7);p+=1.1*vec3(ns(p+3.),ns(p+7.),ns(p+11.));float s=ns(p*1.5);return s<.36?3.:s<.47?0.:s<.6?1.:s<.67?2.:0.;}
    if(T==6.){float s=acos(clamp(z,-1.,1.))/3.14159*(5.+floor(B*3.));float f=fract(s),m=mod(floor(s),2.);return f<.42?(m<1.?1.:2.):f<.54?3.:0.;}
    return -1.;}
  // 玻璃裡面的東西
  float inner(vec3 q){
    float r=length(q.xy),a=atan(q.y,q.x),l=length(q);
    if(T==0.){float n=3.+floor(B*2.),e=.62*sqrt(max(0.,1.-q.z*q.z*1.5)),k=(a+(.5+C*1.)*q.z)/6.28318*n,f=abs(fract(k)-.5)/n*6.28318*r;return r<e&&f<.05?(mod(floor(k+n*4.),2.)<1.?1.:2.):-1.;}
    if(T==5.){if(l<.36)return fract((a+3.*q.z)/6.28318*4.)<.5?2.:3.;float n=9.,k=(a+(2.6+C)*q.z)/6.28318*n,e=.82*sqrt(max(0.,1.-q.z*q.z)),f=abs(fract(k)-.5)/n*6.28318*r;return abs(r-e)<.05&&f<.055?1.:-1.;}
    if(T==7.){vec3 g=q*4.2,i=floor(g);float s=h(i);if(s>.52&&l<.86){vec3 o=vec3(h(i+5.),h(i+9.),h(i+13.))*.5+.25,d=fract(g)-o;float w=.16+.2*h(i+17.);if(abs(d.x)+abs(d.y)*1.4+abs(d.z)*.8<w)return s>.9?2.:4.;}if(l<.3)return 1.;return -1.;}
    if(T==8.){if(l<.56){float s=fract((atan(q.z,q.x)+2.2*q.y)/6.28318*(3.+floor(B*3.)));return s<.42?1.:s<.54?2.:3.;}return -1.;}
    return -1.;}
  void main(){
    vec2 p=(gl_FragCoord.xy/S*2.-1.);float r=length(p),px=2./S,R=.985,W=mix(.045,.15,L);
    float al=clamp((R-r)/px,0.,1.);if(al<=0.){gl_FragColor=vec4(0);return;}
    vec2 u=p/(R-W*.5);float z=sqrt(max(0.,1.-dot(u,u)));vec3 n=vec3(u,z);float id=surf(M*n);bool deep=false;
    if(id<0.){vec3 d=refract(vec3(0,0,-1),n,.78),o=n;for(int i=1;i<84;i++){vec3 q=o+d*float(i)*.024;if(dot(q,q)>1.)break;id=inner(M*q);if(id>=0.){deep=true;break;}}}
    vec3 c=id<0.?P0:id<.5?P0:id<1.5?P1:id<2.5?P2:id<3.5?P3:vec3(.965,.769,.325);
    if(id<0.&&T!=8.)c=mix(c,P3,step(.0,-(u.y*.8-u.x*.35)-.42)*.45);
    if(!deep&&dot(n,vec3(-.45,.6,.62))<.02)c*=vec3(.72,.69,.8);
    vec2 g=mat2(.8,.6,-.6,.8)*(u-vec2(-.4,.5));float hl=length(g*vec2(1.,2.1));if(hl<mix(.27,.34,L))c=vec3(.97,.95,.89);
    if(L<.5&&length(u-vec2(.5,-.56))<.06)c=mix(c,vec3(.97,.95,.89),.75);
    c=mix(c,vec3(.161,.129,.122),clamp((r-(R-W))/px+.5,0.,1.));gl_FragColor=vec4(c*al,al);}`;
  if (gl) {
    const pr = gl.createProgram(); [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, FS]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    'S T A B C L M P0 P1 P2 P3'.split(' ').forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  // 把一顆珠畫到 2D 畫布的 (x,y) 半徑 r；small＝盤面和小格，墨線粗一點才看得清楚
  function draw(c, g, m, x, y, r, small) {
    if (!gl || gl.isContextLost()) { c.fillStyle = g.pal[0]; c.strokeStyle = INK; c.lineWidth = r * 0.15; c.beginPath(); c.arc(x, y, r * 0.92, 0, 7); c.fill(); c.stroke(); c.fillStyle = g.pal[1]; c.beginPath(); c.arc(x, y, r * 0.45, 0, 7); c.fill(); return; }
    const s = Math.min(560, Math.ceil(r * (r < 100 ? 4 : 2 * fine)));
    gl.viewport(0, 0, s, s); gl.uniform1f(U.S, s); gl.uniform1f(U.T, g.t); gl.uniform1f(U.A, g.a); gl.uniform1f(U.B, g.b); gl.uniform1f(U.C, g.c); gl.uniform1f(U.L, small ? (r < 40 ? 1 : 0.35) : 0);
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
  const pose = () => spin([1, 0, 0, 0, 1, 0, 0, 0, 1], 0.55, 1.05);

  // ---- 聲音：短雜訊敲共振器，玻璃碰玻璃、碰木頭 ----
  let ac = null, fine = 1, slow = 0;
  function knock(freqs, vol, q) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * 0.004, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      freqs.forEach((f, i) => { const s = ac.createBufferSource(), p = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; p.type = 'bandpass'; p.frequency.value = f * (0.985 + Math.random() * 0.03); p.Q.value = q; g.gain.value = vol * 9 / (1 + i * 0.7); s.connect(p); p.connect(g); g.connect(ac.destination); s.start(t); });
    } catch (_) { /* 沒聲音就算了 */ }
  }
  const clink = v => knock([2310, 3870, 5640], v, 42), wood = v => knock([310, 640], v, 9);

  // ---- 狀態 ----
  const KEY = 'showa-glass-demo', today0 = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  let sv = { gems: 8000, own: [], use: '', skip: 0 }; try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.own)) sv = { ...sv, ...o }; } catch (_) { /* 新的 */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (_) { /* 無痕模式 */ } };
  let goods = [], cur = null, M = pose(), vx = 0.012, vy = 0, drag = null;
  const hero = $('hero'), hx = hero.getContext('2d');

  function stock() { const d = today0 + sv.skip; goods = [0, 1, 2].map(k => glass(d, k)); }
  function pick(g, roll) { cur = g; M = pose(); vx = 0.012; vy = 0; if (roll) { vx = -0.3; hero.classList.remove('in'); void hero.offsetWidth; hero.classList.add('in'); } paint(); }
  function paint() {
    $('gold').lastChild.textContent = comma(sv.gems); $('mine').children[0].textContent = sv.own.length;
    $('name').textContent = cur.name;
    const tray = $('tray'); if (tray.children.length !== 3) { tray.innerHTML = '<button><canvas width="234" height="234"></canvas><span></span></button>'.repeat(3); [...tray.children].forEach((b, i) => b.addEventListener('click', () => { if (cur.id !== goods[i].id) { clink(0.5); pick(goods[i], true); } })); }
    [...tray.children].forEach((b, i) => {
      const g = goods[i], got = sv.own.includes(g.id), c = b.firstChild.getContext('2d'); b.className = `${g.id === cur.id ? 'on' : ''}${got ? ' got' : ''}`; b.setAttribute('aria-label', g.name);
      c.clearRect(0, 0, 234, 234); c.fillStyle = '#133b2d'; c.beginPath(); c.ellipse(117, 132, 98, 84, 0, 0, 7); c.fill(); if (g.id === cur.id) { c.strokeStyle = '#f6c453'; c.lineWidth = 7; c.stroke(); }
      draw(c, g, pose(), 117, g.id === cur.id ? 100 : 112, 86, true); b.lastChild.textContent = got ? '已買' : comma(g.price);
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
    [...sv.own].reverse().forEach(id => { const g = byId(id), b = document.createElement('button'); b.innerHTML = '<canvas width="216" height="216"></canvas><span></span>'; b.lastChild.textContent = g.name; if (id === sv.use) { b.className = 'worn'; b.lastChild.textContent = `✓ ${g.name}`; } const c = b.firstChild.getContext('2d'); c.fillStyle = '#133b2d'; c.beginPath(); c.ellipse(108, 120, 98, 88, 0, 0, 7); c.fill(); draw(c, g, pose(), 108, 104, 84, true); b.addEventListener('click', () => { shut(); clink(0.5); pick(g, true); }); box.appendChild(b); });
    $('bag').classList.add('on');
  });
  const shut = () => { document.querySelectorAll('.page').forEach(p => p.classList.remove('on')); balls = []; };
  document.querySelectorAll('.back').forEach(b => b.addEventListener('click', shut));

  // ---- 試滾：真的第 5 關盤面，釘子位置和大小照抄 ----
  const PEGS = [[150,185,14],[278,185,14],[406,185,14],[118,280,14],[438,280,14],[100,380,14],[168,445,14],[388,445,14],[456,380,14],[120,510,14],[215,510,14],[341,510,14],[436,510,14],[450,155,5.5],[75,215,5.5],[210,215,5.5],[346,215,5.5],[482,215,5.5],[68,315,5.5],[488,315,5.5],[484,465,5.5],[65,585,5.5],[122,585,5.5],[182,585,5.5],[374,585,5.5],[434,585,5.5]];
  const SEG = [[278, 250, 222, 335], [278, 250, 334, 335], [24, 345, 50, 405], [50, 405, 24, 465], [534, 345, 508, 405], [508, 405, 534, 465], [125, 668, 125, 736], [228, 668, 228, 736], [330, 668, 330, 736], [433, 668, 433, 736]];
  const bx = $('board').getContext('2d'), bg = new Image(); bg.src = './glass-board.webp?v=1';
  let balls = [], acc = 0;
  const toss = () => { if (balls.length > 5) balls.shift(); balls.push({ x: 180 + Math.random() * 200, y: 70, vx: (Math.random() - 0.5) * 160, vy: 0, m: pose(), rest: 0 }); };
  $('try').addEventListener('click', () => { $('roll').classList.add('on'); balls = []; toss(); });
  $('again').addEventListener('click', toss); $('board').addEventListener('pointerdown', toss);
  function hit(b, nx, ny, e, snd) { const v = b.vx * nx + b.vy * ny; if (v >= 0) return; b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; if (v < -70) snd(Math.min(0.6, -v / 900)); }
  function step(dt) {
    const R = 12;
    balls.forEach((b, i) => {
      b.vy += 680 * dt; const ox = b.x, oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      PEGS.forEach(([x, y, r]) => { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1, k = r + R; if (d < k) { const nx = dx / d + (Math.random() - 0.5) * 0.04; b.x = x + dx / d * k; b.y = y + dy / d * k; hit(b, nx, dy / d, 0.72, clink); } });
      SEG.forEach(([x1, y1, x2, y2]) => { const ux = x2 - x1, uy = y2 - y1, t = Math.max(0, Math.min(1, ((b.x - x1) * ux + (b.y - y1) * uy) / (ux * ux + uy * uy))), dx = b.x - x1 - ux * t, dy = b.y - y1 - uy * t, d = Math.hypot(dx, dy) || 1, k = R + 5; if (d < k) { b.x += dx / d * (k - d); b.y += dy / d * (k - d); hit(b, dx / d, dy / d, 0.45, wood); } });
      if (b.x < 28 + R) { b.x = 28 + R; hit(b, 1, 0, 0.6, wood); } if (b.x > 530 - R) { b.x = 530 - R; hit(b, -1, 0, 0.6, wood); }
      if (b.y > 735 - R) { b.y = 735 - R; hit(b, 0, -1, 0.35, wood); b.vx *= 0.985; b.rest += dt; }
      for (let j = 0; j < i; j++) { const o = balls[j], dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < R * 2) { const nx = dx / d, ny = dy / d, p = (R * 2 - d) / 2, v = ((b.vx - o.vx) * nx + (b.vy - o.vy) * ny) * 0.9; b.x += nx * p; b.y += ny * p; o.x -= nx * p; o.y -= ny * p; if (v < 0) { b.vx -= v * nx; b.vy -= v * ny; o.vx += v * nx; o.vy += v * ny; } } }
      b.m = spin(b.m, (b.x - ox) / R * 0.7, (b.y - oy) / R * 0.7);
    });
    balls = balls.filter(b => b.rest < 2.5);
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
      bx.setTransform(2, 0, 0, 2, 0, 0); bx.clearRect(0, 0, 600, 760); if (bg.complete && bg.naturalWidth) bx.drawImage(bg, 0, 0, 600, 760); balls.forEach(b => draw(bx, cur, b.m, b.x, b.y, 13.1, true));
    } else if (!$('bag').classList.contains('on')) {
      if (!drag) { const f = dt * 60; M = spin(M, vx * f, vy * f); vx += (0.012 - vx) * 0.05 * f; vy *= Math.pow(0.95, f); }
      hx.clearRect(0, 0, 560, 560); draw(hx, cur, M, 280, 280, 278, false);
    }
    requestAnimationFrame(frame);
  }
  stock(); pick(goods[1]); scene(); addEventListener('resize', scene); requestAnimationFrame(frame);
  window.__glass = { glass, draw, pose, spin, sv: () => sv };
})();
