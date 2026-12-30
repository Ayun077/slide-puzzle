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
// 特勤、續約、豪華包這幾張的上格：[底色, 圖]。圖貼齊底邊、整張都看得到，背景由底色鋪滿
const wide = (w, h, body) => svg(w, h, body, 'xMidYMax meet');
const desk = `<rect x="-600" y="312" width="1700" height="60" fill="#fff" ${L}/>`;
const sheet = {
  daily: at => ['ray', wide(450, 326, `${at('king', 'angry', -26, 6, 318)}${KIT.bell(354, 194, 1.75)}${desk}`)],
  term: (at, signed) => ['red', wide(450, 326, `${at('king', 'smug', -26, 6, 318)}${KIT.paper(352, 204, 2.3, 7, signed ? 'ok' : '')}${desk}`)],
  // 商品：兩個一排
  goods: arts => ['ray', wide(450, 212 * Math.ceil(arts.length / 2) + 10, arts.map((put, i) => put(i === arts.length - 1 && i % 2 === 0 ? 125 : 15 + (i % 2) * 220, (i >> 1) * 212, 200)).join(''))],
  ad: at => ['sun', wide(450, 326, `${at('merchant', 'happy', 66, 6, 318)}${desk}`)]
};
// 設定的每一格
const pic = (body, fit = 'xMidYMid meet') => svg(160, 124, body, fit);
const set = {
  music: () => pic(`<path d="M62 92 V26 L116 14 V80" fill="none" stroke="#111" stroke-width="10" stroke-linejoin="round"/><path d="M62 44 L116 32" stroke="#111" stroke-width="10"/><ellipse cx="49" cy="94" rx="18" ry="14" fill="#e8112d" ${L}/><ellipse cx="103" cy="82" rx="18" ry="14" fill="#e8112d" ${L}/>`),
  sfx: () => pic(`<path d="M30 42 H54 L88 14 V110 L54 82 H30 Z" fill="#e8112d" ${L}/><path d="M104 42 Q118 62 104 82 M120 28 Q144 62 120 96" fill="none" stroke="#111" stroke-width="9" stroke-linecap="round"/>`),
  pro: (at, item, crystal) => pic(crystal(20, 2, 120)),
  story: at => cover(at, window.DESK_COMICS.prologue),
  help: at => pic(`${KIT.paper(122, 58, 1.05, 8)}${at('king', 'smug', -8, 10, 118)}`, 'xMidYMax meet'),
  restart: () => pic(`<path d="M103 34 A40 40 0 1 0 118 70" fill="none" stroke="#111" stroke-width="15"/><path d="M118 6 V48 H76 Z" fill="#e8112d" ${L}/>`),
  lobby: () => pic(`<rect x="44" y="6" width="72" height="124" fill="#111"/><path d="M44 6 L94 24 V130 H44 Z" fill="#e8112d" ${L}/><circle cx="82" cy="78" r="6" fill="#ffe100"/>`, 'xMidYMax meet'),
  mail: at => pic(`${at('king', 'stern', 46, 10, 118)}${KIT.paper(36, 74, 1, -10)}<path d="M64 24 L46 72 l-9 12 l0 -15 L54 20 Z" fill="#ffe100" ${L}/>`, 'xMidYMax meet')
};
return { hub, tab, me, photo, cover, sheet, set };
})();
