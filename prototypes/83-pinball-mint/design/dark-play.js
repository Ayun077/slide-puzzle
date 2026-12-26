// 摸黑打（提案試玩）：只在記憶體裡疊一層黑，不改數值、不改機率。由 dark-play.html 載入。
window.DARK = (() => {
  const GLOW = 1.1, LIGHT = 1, FADE = 0.35, WALL = 95;
  const cv = document.createElement('canvas');
  let mode = 'A', at = null, wave = -1, t = 0, last = 0, tulip = 0, light = -9, spots = [];
  let pegs = new Map(), cds = new WeakMap();
  const stat = { dark: 0, lit: 0, flash: 0 };
  const isPart = p => !['pin', 'empty', 'basic'].includes(p.type) && !p.pulled;
  const active = r => mode !== '開燈' && !!r && !r.vs && (r.ballsThisWave || 0) > 0; // 每波發第一顆前開著燈，讓人裝零件
  const glow = s => (s === undefined ? 0 : Math.max(0, 1 - (t - s) / GLOW));
  const reset = r => { at = r; wave = r.wave; pegs = new Map(); spots = []; cds = new WeakMap(); tulip = r.tulipOpen; light = -9; };
  return {
    stat,
    set(v) { mode = v; at = null; },
    get mode() { return mode; },
    // 瞄準線遇到看不見的釘子不能停，否則等於偷看
    known(r, p) { return !active(r) || isPart(p) || (mode === 'B' ? pegs.has(p) : glow(pegs.get(p)) > 0); },
    // 撞到木條、牆
    hit(x, y) { spots.push({ x, y, r: 24, s: t }); if (spots.length > 60) spots.shift(); },
    draw(c, r, W, H, chute) {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      if (at !== r || wave !== r.wave) reset(r);
      r.pegs.forEach(p => { if (p.flash >= 8) pegs.set(p, t); });
      r.balls.forEach(b => { // 風土機關：冷卻時間變長＝剛碰到
        const cd = b.gimmickCd || 0;
        if (cd > (cds.get(b) || 0) + 0.05) spots.push({ x: b.x, y: b.y, r: 46, s: t });
        cds.set(b, cd);
      });
      if (r.tulipOpen > tulip) { if (t - light > LIGHT) stat.flash += 1; light = t; } // 中央開花：全店亮一秒
      tulip = r.tulipOpen;
      if (mode !== 'B') spots = spots.filter(s => glow(s.s) > 0);
      if (!active(r)) return;
      const a = Math.max(0, Math.min(1, (t - light - LIGHT) / FADE));
      if (r.balls.length) stat[a < 0.5 ? 'lit' : 'dark'] += dt;
      if (a <= 0) return;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const d = cv.getContext('2d');
      d.globalAlpha = 1;
      d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
      d.fillStyle = '#120d12'; d.fillRect(0, 0, chute - 4, H - WALL);
      d.globalAlpha = 0.6; d.fillRect(chute - 4, 0, W - chute + 4, H - WALL); d.globalAlpha = 1; // 發射道暗一點，拉桿還看得到
      d.globalCompositeOperation = 'destination-out';
      const hole = (x, y, rad, k) => { if (k <= 0) return; d.globalAlpha = Math.min(1, k); d.beginPath(); d.arc(x, y, rad, 0, Math.PI * 2); d.fill(); };
      const rest = mode === 'B' ? 0.3 : 0;
      const placing = (r.inventory[r.selectedPeg] || 0) > 0 && !r.balls.some(b => b.inPlay);
      r.pegs.forEach(p => {
        if (isPart(p)) hole(p.x, p.y, p.r + 5, 0.85);
        else if (placing && (p.type === 'empty' || p.pulled)) hole(p.x, p.y, 15, 0.6); // 手上有零件：只露出能裝的孔
        if (pegs.has(p)) hole(p.x, p.y, p.r + 9, Math.max(rest, glow(pegs.get(p))));
      });
      spots.forEach(s => hole(s.x, s.y, s.r, Math.max(rest, glow(s.s))));
      if (mode === 'C') r.balls.forEach(b => hole(b.x, b.y, 62, 0.92));
      d.globalAlpha = 1;
      c.save(); c.globalAlpha = a; c.drawImage(cv, 0, 0); c.restore();
    }
  };
})();
