// 檔案室的圖：入口五格漫畫、下排小圖、剪報照片（2026-12-29 開發者選定 C 漫畫頁，比較頁 design/office-room.html）
// 只放圖；at(角色, 表情, x, y, 大小) 和布置圖由 game.js 傳入
window.DESK_OFFICE_ART = (() => {
const KIT = window.DESK_COMIC_KIT;
const L = 'stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const svg = (w, h, body, fit = 'xMidYMax slice') => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const brief = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 -38 v-14 q0 -8 8 -8 h28 q8 0 8 8 v14" fill="none" stroke="#111" stroke-width="9"/><rect x="-66" y="-38" width="132" height="86" fill="#e8112d" ${L}/><path d="M-66 0 h132" ${L}/><rect x="-11" y="-9" width="22" height="20" fill="#ffe100" ${L}/></g>`;
const news = (at, x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-55" y="-70" width="110" height="140" fill="#fff" ${L}/><path d="M-42 -54 h84" stroke="#111" stroke-width="12"/><rect x="-42" y="-38" width="84" height="48" fill="#ffe100" ${L}/>${at('dragon', 'happy', -24, -38, 48)}<path d="M-42 26 h84 M-42 40 h84 M-42 54 h50" stroke="#111" stroke-width="5"/></g>`;
// 入口：底色 class、圖
const hub = {
  story: ['red', at => svg(450, 250, `${KIT.vault(316, 128, 1.2)}${at('king', 'shock', 14, 22, 244)}${KIT.coin(232, 212, -10, 1.8)}`)],
  files: ['ray', at => svg(262, 260, `${at('ghost', 'happy', -14, 48, 118)}${at('dragon', 'angry', 96, 30, 150)}${at('mimic', 'happy', -16, 130, 146)}${at('slime', 'happy', 114, 154, 118)}`)],
  career: ['sun', () => svg(207, 270, `${KIT.you(112, 76, 1.28)}${brief(134, 250, .76)}`)],
  decor: ['', (at, item) => svg(212, 286, `<rect y="216" width="212" height="90" fill="#e8112d"/><path d="M0 216 h212" stroke="#111" stroke-width="8"/>${item('lamp', -2, 92, 146)}${item('stamp', 102, 154, 92)}`)],
  papers: ['red', at => svg(262, 286, `${news(at, 96, 166, 1.15, -9)}${news(at, 184, 194, 1.15, 8)}`, 'xMidYMid slice')]
};
const tab = {
  story: at => svg(100, 100, at('king', 'happy', 2, 2, 96)),
  files: at => svg(100, 100, at('mimic', 'happy', 2, 2, 96)),
  career: () => svg(140, 140, brief(70, 76)),
  decor: (at, item) => svg(100, 100, item('lamp', 2, 2, 96)),
  papers: at => svg(150, 150, news(at, 75, 75, .92))
};
const me = () => svg(110, 122, `<rect width="110" height="122" fill="#ffe100"/>${KIT.you(55, 30, .82)}`);
// 剪報照片：場景＋人物，跟漫畫同一套畫法
const PLACE = { castle: 'hall', gate: 'wall', office: 'counter', village: 'village' }, TINT = ['sun', '', 'red'];
function photo(at, pics, bg, i = 0) {
  const n = pics.length, z = n === 1 ? 190 : n === 2 ? 168 : 146;
  const art = pics.map((p, j) => { const [who, mood] = p.split(':'); return at(who, mood || 'happy', 430 * (j + 1) / (n + 1) - z / 2, 212 - z, z); }).join('');
  return `<div class="or-fill ${TINT[i % 3]}">${KIT.page({ grid: 'g3', panels: [{ set: PLACE[bg] || 'hall', bg: TINT[i % 3], art: () => art }] }).panels[0].art(at)}</div>`;
}
// 主線封面：用那一章第一頁的最後一格
const cover = (at, pages) => { const p = pages[0].panels[pages[0].panels.length - 1]; return `<div class="or-fill ${p.bg || ''}">${p.art(at)}</div>`; };
return { hub, tab, me, photo, cover };
})();
