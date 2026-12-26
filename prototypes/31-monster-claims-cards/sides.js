// 電腦版遊戲兩側的檔案櫃（2026-12-26 開發者選定，比較頁 design/desktop-sides.html 的 C）
// 只有遊戲左右有空位時才畫；純裝飾，不收點擊、不放文字
(() => {
const frame = document.getElementById('frame');
const P = window.DESK_PORTRAIT, WHO = window.DESK_DATA && window.DESK_DATA.WHO;
if (!frame || !P || !WHO) return;
const MIN = 60;  // 一側不到這麼寬就不畫
const L = 'stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const face = (k, x, y, s, mood) => P(k, WHO[k].color, 'stamp_lite', mood).replace('<svg ', `<svg x="${x}" y="${y}" width="${s}" height="${s}" `);
const shut = (x, y) => `<rect x="${x + 5}" y="${y + 5}" width="115" height="80" fill="#fff" stroke="#c4c4c4" stroke-width="5"/><rect x="${x + 38}" y="${y + 22}" width="49" height="17" fill="#e6e6e6"/><path d="M${x + 46} ${y + 58}h33" stroke="#a5a5a5" stroke-width="8" stroke-linecap="round"/>`;
const cabinet = `<rect width="500" height="810" fill="#dedede"/>${rep(36, i => shut(i % 4 * 125, (i / 4 | 0) * 90))}`;
// 拉開的抽屜：有魔物就探頭，沒有就是一疊文件
const open = (x, y, k, mood) => `<rect x="${x + 5}" y="${y - 25}" width="115" height="110" fill="#111"/>${k ? face(k, x + 10, y - 48, 105, mood) : rep(3, i => `<path d="M${x + 18 + i * 28} ${y + 45}V${y - 30 + i * 9}h30V${y + 45}Z" fill="#fff" stroke="#111" stroke-width="4"/>`)}<rect x="${x - 3}" y="${y + 38}" width="131" height="64" fill="#fff" ${L}/><path d="M${x + 42} ${y + 72}h42" ${L}/>`;
const ART = {
  left: () => cabinet + open(250, 180, 'slime', 'nervous') + open(125, 360) + open(375, 450, 'ghost', 'sleepy') + open(250, 630, 'mimic', 'happy') + open(0, 540, 'goblin', 'sad'),
  right: () => cabinet + open(125, 90) + open(0, 270, 'skeleton') + open(250, 360, 'fireslime', 'angry') + open(125, 540, 'trapper', 'nervous') + open(375, 630) + open(0, 630)
};
let els = null;
function fit() {
  const r = frame.getBoundingClientRect();
  const w = { left: r.left, right: innerWidth - r.right };
  const on = Math.min(w.left, w.right) >= MIN;
  document.documentElement.classList.toggle('has-sides', on);
  if (!on) return;
  if (!els) {
    els = ['left', 'right'].map(side => {
      const d = document.createElement('div');
      d.className = `side side-${side}`;
      d.setAttribute('aria-hidden', 'true');
      // 對齊遊戲那一邊：視窗變窄時裁掉外側
      d.innerHTML = `<svg viewBox="0 0 500 810" preserveAspectRatio="${side === 'left' ? 'xMaxYMax' : 'xMinYMax'} slice">${ART[side]()}</svg>`;
      document.body.insertBefore(d, frame);
      return d;
    });
  }
  els[0].style.width = `${Math.ceil(w.left)}px`;
  els[1].style.width = `${Math.ceil(w.right)}px`;
}
fit();
addEventListener('resize', () => requestAnimationFrame(fit));
if (window.ResizeObserver) new ResizeObserver(fit).observe(frame);
})();
