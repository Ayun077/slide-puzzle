// 《魔物保險公司》漫畫：共用畫具、開場、決戰過場（主線六章在 story.js）
// 一頁＝{ grid: 版型, panels: [格, …] }；一格＝{ set 場景, bg, cap 旁白, say: [{ t 台詞, at 位置, wb 太長時從這個詞前面換行 }], art: at => 人物與道具 }，page() 會接上場景變成滿版
// 台詞是繁中原文，翻譯走 i18n；art 收到的 at(角色, 表情, x, y, 大小) 由 game.js 傳入
// 版型：g3 三列｜g12 上兩格下一大格｜g13 一列、兩格、一大格｜g3b 兩列加一大列
window.DESK_COMIC_KIT = (() => {
const K = '#111', Y = '#ffe100', R = '#e8112d';
const L = `stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const coin = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="12" ry="9" fill="${Y}" ${L}/><path d="M0 -4 v8" ${L}/></g>`;
const burst = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40 L9 -16 L32 -28 L20 -6 L44 4 L19 11 L28 34 L7 19 L-6 42 L-11 17 L-36 26 L-21 6 L-44 -6 L-19 -11 L-26 -34 L-7 -18 Z" fill="${Y}" ${L}/>`;
const speed = (x1, x2, ys) => ys.map(y => `<path d="M${x1} ${y} H${x2}" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`).join('');
const floor = (w, y, fill = K) => `<rect x="-60" y="${y}" width="${w + 120}" height="200" fill="${fill}" ${L}/>`;
// 你：只給剪影，不畫長相。you＝正面（領帶），back＝背影
const body = `<path d="M-46 118 Q-46 62 -14 56 L14 56 Q46 62 46 118 V190 H-46 Z" fill="${K}"/><circle cy="26" r="29" fill="${K}"/><path d="M-30 22 Q-30 -10 2 -8 Q34 -8 30 24 Q18 6 -30 22 Z" fill="${K}"/>`;
const tie = `<path d="M-13 57 L0 72 L13 57 Z" fill="#fff"/><path d="M-5 68 H5 L8 100 L0 110 L-8 100 Z" fill="${R}"/>`;
const put = (g, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
const you = (x, y, s = 1) => put(body + tie, x, y, s);
const back = (x, y, s = 1) => put(body, x, y, s);
const paper = (x, y, s = 1, r = 0, mark = '') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-32" y="-42" width="64" height="84" fill="#fff" ${L}/><path d="M-20 -26 H20 M-20 -12 H20 M-20 2 H8" ${L}/>${mark === 'ok' ? `<circle cx="10" cy="22" r="14" fill="none" stroke="${R}" stroke-width="5"/><path d="M3 22 l5 6 l9 -12" fill="none" stroke="${R}" stroke-width="5"/>` : ''}</g>`;
const book = (x, y, s = 1, hole = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 -36 Q-28 -48 0 -34 Q28 -48 60 -36 V38 Q28 26 0 40 Q-28 26 -60 38 Z" fill="#fff" ${L}/><path d="M0 -34 V40" ${L}/><path d="M-48 -20 H-14 M-48 -6 H-14 M-48 8 H-14 M14 -20 H48 M14 -6 H48 M14 8 H48" stroke="${K}" stroke-width="3"/>${hole ? `<path d="M30 -22 l9 8 l13 -3 l-4 12 l8 10 l-14 2 l-6 12 l-9 -10 l-13 0 l6 -11 l-5 -12 l13 1 Z" fill="${K}"/>` : ''}</g>`;
const tome = (x, y, w, fill) => `<rect x="${x}" y="${y}" width="${w}" height="22" fill="${fill}" ${L}/><path d="M${x + 12} ${y} v22 M${x + w - 12} ${y} v22" ${L}/>`;
const moon = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${Y}"/>`;
const vault = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="62" fill="#fff" ${L}/><circle r="46" fill="#d8d8d8" ${L}/><path d="M0 -30 V30 M-30 0 H30 M-21 -21 L21 21 M-21 21 L21 -21" ${L}/><circle r="12" fill="${R}" ${L}/></g>`;
const hoard = (x, y, w, h) => {
  let c = '';
  for (let i = 0; i < 26; i++) { const k = (i * 37 % 100) / 100, d = (i * 61 % 100) / 100; const yy = y - h * (1 - d) * .86 + 8; const span = w * .42 * (.18 + d * .8); c += coin(x + (k - .5) * 2 * span, yy, (i * 47) % 50 - 25, .8); }
  return `<path d="M${x - w / 2} ${y + 10} Q${x - w * .2} ${y - h * .5} ${x} ${y - h} Q${x + w * .2} ${y - h * .5} ${x + w / 2} ${y + 10} Z" fill="${Y}" ${L}/>${c}`;
};
const castle = (x, y, s = 1, broken = false, fill = K) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${broken ? 'M-80 0 V-40 L-62 -52 L-50 -34 L-34 -60 L-20 -30 L-4 -46 L10 -26 L30 -58 L42 -38 L60 -50 L80 -24 V0 Z' : 'M-80 0 V-70 H-66 V-58 H-54 V-70 H-40 V-50 H-26 V-104 L0 -134 L26 -104 V-50 H40 V-70 H54 V-58 H66 V-70 H80 V0 Z'}" fill="${fill}" ${L}/>${broken ? '' : `<path d="M-14 0 V-24 Q0 -42 14 -24 V0 Z" fill="${Y}"/>`}</g>`;
const smoke = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-18" cy="0" r="18" fill="#fff" ${L}/><circle cx="14" cy="-10" r="24" fill="#fff" ${L}/><circle cx="38" cy="8" r="15" fill="#fff" ${L}/></g>`;
const fire = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-60 -34 -120 -14 Q-96 0 -132 12 Q-100 14 -118 36 Q-50 40 0 8 Z" fill="${R}" ${L}/><path d="M-10 4 Q-50 -10 -84 2 Q-66 8 -82 20 Q-40 22 -10 6 Z" fill="${Y}"/></g>`;
const bell = (x, y, s = 1, quiet = false) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 26 Q-34 10 -32 -14 Q-28 -44 0 -44 Q28 -44 32 -14 Q34 10 40 26 Z" fill="${Y}" ${L}/><circle cy="36" r="9" fill="${K}"/>${quiet ? '' : `<path d="M-56 -30 Q-66 -10 -56 10 M56 -30 Q66 -10 56 10" fill="none" ${L}/>`}</g>`;
const loaf = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 12 Q-40 -16 -14 -16 H14 Q40 -16 34 12 Z" fill="#e0a050" ${L}/><path d="M-14 -14 l6 12 M0 -15 l6 12 M14 -14 l6 12" ${L}/></g>`;
const awning = (w, y, h) => { const n = Math.round(w / 43); let s = ''; for (let i = 0; i < n; i++) s += `<path d="M${i * w / n} ${y} H${(i + 1) * w / n} V${y + h} a${w / n / 2} 12 0 0 1 ${-w / n} 0 Z" fill="${i % 2 ? '#fff' : R}" ${L}/>`; return s; };
const sword = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-6 0 V-74 L0 -86 L6 -74 V0 Z" fill="#fff" ${L}/><path d="M-16 0 H16 M0 2 V20" stroke="${K}" stroke-width="7" stroke-linecap="round"/></g>`;
const bricks = (w, y, h, fill, line) => { let s = `<rect x="-10" y="${y}" width="${w + 20}" height="${h}" fill="${fill}"/>`; for (let r = 0; r * 26 < h; r++) { s += `<path d="M-10 ${y + r * 26} H${w + 10}" stroke="${line}" stroke-width="2.5"/>`; for (let x = r % 2 ? 10 : 38; x < w; x += 56) s += `<path d="M${x} ${y + r * 26} v26" stroke="${line}" stroke-width="2.5"/>`; } return s; };
// ---------- 場景：每格都畫得出「在哪裡」。畫在人物後面，用兩個淡色，不跟人物搶 ----------
// c：[牆面, 東西, 線]，跟著那一格的底色換；h 是底邊，東西從底邊往上排，矮手機只裁掉上面
const TONE = { '': ['#fff', '#e4e4e4', '#bdbdbd'], sun: [Y, '#ffc400', '#d99a00'], ray: ['none', '#ffc400', '#b87f00'], red: ['none', '#f7a3ae', '#8d0a1b'], night: ['#111', '#2c2c2c', '#5a5a5a'] };
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const pen = (d, c, fill = 'none', sw = 3) => `<path d="${d}" fill="${fill}" stroke="${c[2]}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const wallOf = (w, h, c) => `<rect x="-10" y="-10" width="${w + 20}" height="${h + 20}" fill="${c[0]}"/>`;
const cloud = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${pen('M-50 14 Q-62 -8 -38 -12 Q-30 -36 -4 -28 Q18 -44 32 -18 Q58 -18 50 14 Z', c, c[1])}</g>`;
const house = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${pen('M-44 0 V-62 H44 V0 Z', c, c[1])}${pen('M-56 -58 L0 -108 L56 -58 Z', c, c[2])}${pen('M-10 0 V-34 H12 V0 M-32 -44 h16 v16 h-16 Z M20 -44 h16 v16 h-16 Z', c, c[0] === 'none' ? '#fff' : c[0])}</g>`;
const SETS = {
  // 帳房：整面帳本架
  books: (w, h, c) => wallOf(w, h, c) + row(6, r => { const y = h - 50 - r * 66; let x = 4 - (r % 2) * 14, s = ''; for (let i = 0; x < w; i++) { const t = 13 + (i * 7 + r * 5) % 12, k = 38 + (i * 11 + r * 7) % 16; if ((i + r * 3) % 9 !== 5) s += pen(`M${x} ${y} v${-k} h${t} v${k} Z M${x} ${y - k + 9} h${t}`, c, (i + r) % 3 ? c[1] : 'none', 2.5); x += t + 3; } return s + pen(`M-10 ${y} H${w + 10} v7 H-10 Z`, c, c[2]); }),
  // 桌面：從上面往下看
  desk: (w, h, c) => wallOf(w, h, c) + row(8, i => pen(`M-10 ${h - 24 - i * 52} H${w + 10}`, c)) + row(8, i => pen(`M${(i * 83 + 30) % w} ${h - 24 - i * 52} v-52`, c)) + pen(`M${w - 50} ${h - 200} h34 v34 h-34 Z M${w - 40} ${h - 200} v-14 h14 v14 M14 ${h - 190} l44 -34 l8 10 l-44 34 l-14 4 Z`, c, c[1]),
  // 理賠窗口
  counter: (w, h, c) => wallOf(w, h, c) + `<g opacity="${c[0] === 'none' ? .55 : 1}">${row(17, r => pen(`M-10 ${h - 8 - r * 26} H${w + 10} ${row(Math.ceil(w / 56) + 1, i => `M${i * 56 + (r % 2 ? 10 : 38)} ${h - 8 - r * 26} v-26`)}`, c, 'none', 2))}</g>` + pen(`M${w * .1} ${h - 40} V${h - 196} H${w * .9} V${h - 40} Z`, c, c[1], 9) + row(4, i => pen(`M${w * .1} ${h - 184 + i * 11} H${w * .9}`, c)),
  // 金庫裡：鋼板牆、鉚釘、圓門
  steel: (w, h, c) => SETS.plate(w, h, c) + `<circle cx="${w * .7}" cy="${h - 130}" r="${w > 300 ? 92 : 62}" fill="${c[1]}" stroke="${c[2]}" stroke-width="5"/><circle cx="${w * .7}" cy="${h - 130}" r="${w > 300 ? 72 : 46}" fill="none" stroke="${c[2]}" stroke-width="3"/>`,
  // 只有鋼板牆：人物那一層自己會畫金庫門時用
  plate: (w, h, c) => wallOf(w, h, c) + row(6, r => pen(`M-10 ${h - 20 - r * 82} H${w + 10}`, c)) + row(Math.ceil(w / 108), i => pen(`M${i * 108 + 54} -10 V${h}`, c)) + row(6, r => row(Math.ceil(w / 36), i => `<circle cx="${i * 36 + 10}" cy="${h - 30 - r * 82}" r="3" fill="${c[2]}"/>`)),
  // 村子的路上
  village: (w, h, c) => wallOf(w, h, c) + cloud(w * .24, h - 236, .9, c) + cloud(w * .82, h - 300, 1.1, c) + cloud(w * .3, h - 390, 1.2, c) + pen(`M-10 ${h - 84} Q${w * .25} ${h - 138} ${w * .5} ${h - 92} T${w + 10} ${h - 100} V${h + 10} H-10 Z`, c, c[1]) + (w > 300 ? house(70, h - 62, 1.1, c) + house(214, h - 78, .9, c) + house(356, h - 62, 1.15, c) : house(58, h - 62, .9, c) + house(166, h - 70, .8, c)),
  // 魔物家裡：木板牆、窗、漏水的屋頂
  cave: (w, h, c) => wallOf(w, h, c) + row(Math.ceil(w / 34), i => pen(`M${i * 34 + 8} -10 V${h - 26}`, c, 'none', 2.5)) + pen(`M-10 ${h - 26} H${w + 10} V${h + 10} H-10 Z`, c, c[1]) + pen(`M${w - 74} ${h - 206} h54 v54 h-54 Z M${w - 47} ${h - 206} v54 M${w - 74} ${h - 179} h54`, c, c[1], 4) + pen(`M10 ${h - 178} h56 v7 h-56 Z M18 ${h - 178} v-22 h14 v22 M40 ${h - 178} v-16 h16 v16`, c, c[1]),
  // 麵包店：一架一架的麵包
  bakery: (w, h, c) => wallOf(w, h, c) + row(6, r => { const y = h - 74 - r * 62; return row(Math.ceil(w / 58) + 1, i => pen(`M${i * 58 - 12 + (r % 2) * 20} ${y} q-7 -28 18 -28 h10 q25 0 18 28 Z M${i * 58 + 2 + (r % 2) * 20} ${y - 24} l5 11 m8 -12 l5 11`, c, c[1], 2.5)) + pen(`M-10 ${y} H${w + 10} v7 H-10 Z`, c, c[2]); }),
  // 魔王城大廳：柱子和旗子
  hall: (w, h, c) => wallOf(w, h, c) + row(Math.ceil(w / 130) + 1, i => pen(`M${i * 130 - 16} -10 V${h - 28} M${i * 130 + 20} -10 V${h - 28} M${i * 130 - 26} ${h - 28} h56`, c, c[1], 3) + pen(`M${i * 130 + 50} ${h - 420} V${h - 150} l24 20 l24 -20 V${h - 420} Z M${i * 130 + 60} ${h - 190} h28 M${i * 130 + 74} ${h - 206} v32`, c, c[1])) + pen(`M-10 ${h - 28} H${w + 10} V${h + 10} H-10 Z`, c, c[1]),
  // 荒野和遠山
  hills: (w, h, c) => wallOf(w, h, c) + cloud(w * .2, h - 262, 1, c) + cloud(w * .74, h - 226, .8, c) + cloud(w * .6, h - 340, 1.2, c) + pen(`M-10 ${h - 90} L${w * .16} ${h - 176} L${w * .3} ${h - 110} L${w * .5} ${h - 208} L${w * .68} ${h - 112} L${w * .86} ${h - 184} L${w + 10} ${h - 120} V${h + 10} H-10 Z`, c, c[1]) + pen(`M-10 ${h - 44} Q${w * .3} ${h - 74} ${w * .55} ${h - 48} T${w + 10} ${h - 56} M20 ${h - 26} h30 M${w * .5} ${h - 18} h44 M${w * .8} ${h - 30} h26`, c),
  // 城門外：城牆垛口
  wall: (w, h, c) => wallOf(w, h, c) + cloud(w * .22, h - 268, 1, c) + cloud(w * .78, h - 310, 1.1, c) + pen(`M-10 ${h + 10} V${h - 170} ${row(Math.ceil(w / 60) + 1, i => `H${i * 60 - 10} v-28 h30 v28 `)} H${w + 10} V${h + 10} Z`, c, c[1]) + row(6, r => pen(`M-10 ${h - 144 + r * 28} H${w + 10} ${row(Math.ceil(w / 70) + 1, i => `M${i * 70 + (r % 2) * 35} ${h - 144 + r * 28} v28`)}`, c, 'none', 2)),
  // 夜裡：星星和城的剪影
  night: (w, h, c) => wallOf(w, h, c) + row(26, i => `<circle cx="${(i * 97 + 20) % w}" cy="${h - 190 - (i * 61) % 360}" r="${1.6 + i % 3}" fill="#fff"/>`) + pen(`M-10 ${h + 10} V${h - 110} H30 V${h - 190} L56 ${h - 226} L82 ${h - 190} V${h - 130} H150 V${h - 96} H280 V${h - 140} H330 V${h - 214} L360 ${h - 254} L390 ${h - 214} V${h - 120} H${w + 10} V${h + 10} Z`, c, c[1]) + `<path d="M50 ${h - 176} h12 v18 h-12 Z M354 ${h - 196} h12 v18 h-12 Z M200 ${h - 80} h12 v18 h-12 Z" fill="${Y}"/>`
};
// 滿版的一頁：每格原本的構圖貼齊底邊，後面接場景。[畫布寬, 高, 構圖寬, 高, 底下留給按鈕的高度]
// 畫布比格子高，矮手機只裁掉上面；最後一格下面鋪地板，「略過／點一下繼續」壓在上面
const FRAME = {
  g3: [[430, 330, 430, 210, 0], [430, 330, 430, 210, 0], [430, 345, 430, 210, 72]],
  g3b: [[430, 285, 430, 210, 0], [430, 285, 430, 210, 0], [430, 420, 430, 320, 72]],
  g13: [[430, 285, 430, 210, 0], [215, 285, 210, 210, 0], [215, 285, 210, 210, 0], [430, 420, 430, 320, 72]],
  g12: [[215, 380, 210, 290, 0], [215, 380, 210, 290, 0], [430, 570, 430, 430, 72]]
};
const page = pg => ({ full: 1, grid: pg.grid, panels: pg.panels.map((p, i) => {
  const [w, h, ow, oh, lift] = FRAME[pg.grid][i], s = lift ? .9 : w / ow;
  return { ...p, art: at => svg(w, h, `${SETS[p.set](w, h - lift, TONE[p.bg || ''])}<g transform="translate(${(w - ow * s) / 2} ${h - lift - oh * s}) scale(${s})">${p.art(at)}</g>${lift ? floor(w, h - lift - 2, p.bg === 'night' ? '#2c2c2c' : R) + `<path d="M-10 ${h - lift + 12} H${w + 10}" stroke="#fff" stroke-width="4"/>` : ''}`) };
}) });
return { K, Y, R, L, svg, page, bricks, coin, burst, speed, floor, you, back, paper, book, tome, moon, vault, hoard, castle, smoke, fire, bell, loaf, awning, sword };
})();

window.DESK_COMICS = (() => {
const { K, Y, R, L, svg, page, bricks, coin, burst, speed, floor, you, back, paper, castle, smoke, fire, bell, sword, vault } = window.DESK_COMIC_KIT;

// ---------- 開場：魔王為什麼雇用你 ----------
// 開場是滿版（full）：每格的圖畫得比格子高，對齊底邊，矮手機只裁掉上面的背景。
// 要緊的東西放在下面：一列格 250、半格 220、大格 320（都從底邊算起）；每頁最下面 60 是按鈕的位置，只放地板或桌子
const prologue = [
  { full: 1, grid: 'g3', panels: [
    { bg: 'red', cap: '勇者每天來打魔物。', art: at => svg(430, 320,
      `<path d="M-10 -10 H440 V96 L418 58 L400 128 L376 48 L352 84 L330 34 L300 62 L276 22 L236 46 L200 16 L168 50 L140 26 L112 70 L88 40 L62 116 L38 54 L14 98 L-10 60 Z" fill="${K}"/><path d="M-10 272 L30 262 L70 274 L130 264 L200 276 L270 262 L330 274 L390 264 L440 272 V330 H-10 Z" fill="${K}"/>${speed(168, 262, [150, 176, 236, 258])}${at('hero', 'happy', -22, 84, 236)}${burst(250, 206, 1.75)}${at('slime', 'shock', 276, 76, 116)}${at('mimic', 'sad', 304, 178, 132)}<path d="M196 300 l16 -16 l18 14 Z M268 304 l10 -12 l14 12 Z" fill="#fff" ${L}/>`) },
    { bg: 'sun', cap: '魔物的家被打壞了。', say: [{ t: '好好好，我來賠。', at: 'br' }], art: at => svg(430, 320,
      `<path d="M8 330 V176 L36 146 L52 164 L70 120 L104 92 L122 118 L142 104 L160 142 L178 132 L214 172 V330 Z" fill="#fff" ${L}/><path d="M-8 182 L36 140 L30 126 L104 66 L116 88" fill="none" stroke="${R}" stroke-width="14" stroke-linejoin="round"/><path d="M58 330 V214 H102 V330 Z" fill="${K}"/><path d="M150 182 h34 v32 h-34 Z M167 182 v32 M150 198 h34" fill="${Y}" ${L}/>${smoke(168, 104, .8)}<rect x="-10" y="298" width="450" height="40" fill="${K}"/>${at('skeleton', 'angry', 70, 158, 104)}${at('mimic', 'angry', -10, 192, 124)}${at('slime', 'sad', 126, 210, 104)}${at('king', 'nervous', 208, 66, 236)}`) },
    { cap: '魔王開了保險公司，每一件都賠。', say: [{ t: '又賠了！謝謝！', at: 'tr' }], art: at => svg(430, 320,
      `<rect x="-10" y="-10" width="450" height="340" fill="${Y}"/>${bricks(430, -4, 190, '#fff', '#c9c9c9')}<rect x="14" y="92" width="196" height="150" fill="${K}"/>${at('skeleton', 'happy', 36, 88, 156)}<path d="M14 92 H210 V242 H14 Z" fill="none" stroke="${R}" stroke-width="12"/>${at('slime', 'happy', 226, 134, 122)}${at('goblin', 'happy', 322, 126, 124)}<rect x="-10" y="238" width="450" height="100" fill="${R}" ${L}/><path d="M-10 252 H440" stroke="#fff" stroke-width="5"/>${paper(64, 246, .5, 82)}${coin(196, 158, -20)}${coin(222, 122, 24)}${coin(236, 176, 8)}${coin(206, 206, -8)}${coin(262, 244, 14)}${coin(150, 246, -12)}`) }
  ] },
  { full: 1, grid: 'g13', panels: [
    { bg: 'red', cap: '三個月後，錢賠光了。', say: [{ t: '金庫怎麼空了？！', at: 'tr' }], art: at => svg(430, 280,
      `<rect x="-10" y="236" width="450" height="60" fill="${K}"/><circle cx="228" cy="174" r="80" fill="${K}" ${L}/><circle cx="228" cy="174" r="64" fill="#333" stroke="#fff" stroke-width="4"/><path d="M183 129 L228 174 M228 110 V174 M273 129 L228 174 M196 142 Q228 158 260 142 M206 152 Q228 162 250 152" fill="none" stroke="#aaa" stroke-width="2.5"/>${coin(228, 222, 10)}${at('king', 'shock', -2, 84, 190)}${at('accountant', 'nervous', 288, 134, 136)}`) },
    { bg: 'sun', say: [{ t: '都是鄰居，我不敢說「不賠」。', at: 'tc', wb: '我不敢' }], art: at => svg(215, 285, `<path d="M14 290 V110 H201 V290 Z" fill="#ffc400" ${L}/>${at('skeleton', 'nervous', 36, 100, 144)}<rect x="-10" y="240" width="240" height="60" fill="${R}" ${L}/>${paper(60, 246, .7, -10)}${paper(150, 250, .7, 8)}`) },
    { cap: '這時候，你來了。', say: [{ t: '您好，我是賣保險的。', at: 'br' }], art: () => svg(215, 285,
      `<rect width="215" height="285" fill="${K}"/><path d="M28 285 V120 Q108 20 188 120 V285 Z" fill="${Y}"/><path d="M28 285 V120 Q108 20 188 120 V285" fill="none" stroke="#fff" stroke-width="5"/>${you(108, 134, 1.05)}<path d="M154 236 V228 Q154 220 162 220 H178 Q186 220 186 228 V236" fill="none" stroke="#fff" stroke-width="5"/><rect x="138" y="236" width="64" height="44" fill="${R}" stroke="#fff" stroke-width="4"/>`) },
    { bg: 'ray', say: [{ t: '你在這裡沒有熟人？太好了！', at: 'tl w', wb: '太好了' }, { t: '你來當理賠員！', at: 'br big' }], art: at => svg(430, 420, `${at('king', 'happy', 150, 88, 236)}<rect x="-10" y="336" width="450" height="100" fill="${R}" ${L}/><path d="M-10 350 H440" stroke="#fff" stroke-width="5"/>${back(60, 226, 1.35)}`) }
  ] },
  // 第三頁（2026-12-29）：你要做什麼、什麼時候結束、撐過去有什麼
  page({ grid: 'g3', panels: [
    { set: 'counter', bg: 'sun', cap: '你的工作：該賠的賠，不該賠的拒絕。', art: at => `<g transform="translate(172 118)"><rect x="-42" y="-54" width="84" height="108" fill="#fff" ${L}/><circle r="27" fill="none" stroke="${R}" stroke-width="10"/></g><g transform="translate(268 118)"><rect x="-42" y="-54" width="84" height="108" fill="#fff" ${L}/><path d="M-24 -24 L24 24 M24 -24 L-24 24" stroke="${K}" stroke-width="12" stroke-linecap="round"/></g>${at('slime', 'happy', 4, 72, 122)}${at('goblin', 'angry', 306, 72, 122)}${floor(430, 184, R)}` },
    { set: 'wall', bg: 'red', cap: '兩週後，勇者會來總攻擊。', say: [{ t: '要存錢修城牆！', at: 'tr' }], art: at => `${at('hero', 'happy', 14, 30, 180)}${at('king', 'nervous', 224, 30, 180)}` },
    { set: 'hall', bg: 'sun', say: [{ t: '撐過這兩週，就正式錄用你。', at: 'br' }], art: at => `${at('king', 'happy', 210, -14, 196)}${back(66, 62, 1.15)}${`<g transform="translate(-18 -64) rotate(-12 196 120)"><path d="M178 150 V122 Q168 112 168 98 Q168 78 192 78 Q216 78 216 98 Q216 112 206 122 V150 Z" fill="#b5793f" ${L}/><rect x="158" y="148" width="68" height="22" fill="${K}" ${L}/><path d="M164 174 H220" stroke="${R}" stroke-width="8" stroke-linecap="round"/></g>`}` }
  ] })
];

// 開場一格一頁（2026-12-29 開發者選定，比較頁 design/opening-comic.html）：文字和順序讀上面的 prologue，只換成直式滿版大圖
// 畫布 430×930 貼齊底邊，矮手機裁掉上面；y 850 以下留給按鈕。有旁白的格子，對話框自動排在旁白下面；沒旁白的用 say 寫位置
const prologueSolo = (() => {
const H = 930, tall = b => svg(430, H, b);
const desk=(y,f=R)=>`<rect x="-10" y="${y}" width="450" height="${H-y+20}" fill="${f}" ${L}/><path d="M-10 ${y+15} H440" stroke="#fff" stroke-width="5"/>`;
const cave=`<path d="M-10 -10 H440 V150 L416 96 L394 214 L366 84 L340 146 L314 60 L280 108 L250 44 L204 88 L164 36 L128 124 L98 70 L64 206 L36 98 L12 176 L-10 110 Z" fill="${K}"/>`;
const cloud=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-50 14 Q-62 -8 -38 -12 Q-30 -36 -4 -28 Q18 -44 32 -18 Q58 -18 50 14 Z" fill="#ffc400" stroke="#d99a00" stroke-width="3"/>`;
const stamp=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 -20 V-48 Q-24 -58 -24 -72 Q-24 -92 0 -92 Q24 -92 24 -72 Q24 -58 14 -48 V-20 Z" fill="#b5793f" ${L}/><rect x="-34" y="-22" width="68" height="22" fill="${K}" ${L}/><path d="M-28 6 H28" stroke="${R}" stroke-width="8" stroke-linecap="round"/></g>`;
const form=(x,y,s,ok)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-42" y="-54" width="84" height="108" fill="#fff" ${L}/>${ok?`<circle r="27" fill="none" stroke="${R}" stroke-width="10"/>`:`<path d="M-24 -24 L24 24 M24 -24 L-24 24" stroke="${K}" stroke-width="12" stroke-linecap="round"/>`}</g>`;
const banner=x=>`<path d="M${x} -10 V330 l38 34 l38 -34 V-10 Z" fill="#ffc400" stroke="#d99a00" stroke-width="4"/>`;
const ART = [
 { say: [], art: at => tall(`${cave}<path d="M-10 838 L60 822 L140 842 L230 824 L330 844 L440 826 V940 H-10 Z" fill="${K}"/>${burst(330,452,2.3)}${at('hero','happy',-92,330,450)}${at('slime','shock',250,196,176)}${at('mimic','sad',266,694,164)}`)},
 { say: [], art: at => tall(`${cloud(90,190,1.5)}${cloud(330,120,1.2)}<g transform="translate(-6 330) scale(1.72)"><path d="M8 330 V176 L36 146 L52 164 L70 120 L104 92 L122 118 L142 104 L160 142 L178 132 L214 172 V330 Z" fill="#fff" ${L}/><path d="M-8 182 L36 140 L30 126 L104 66 L116 88" fill="none" stroke="${R}" stroke-width="14" stroke-linejoin="round"/><path d="M150 182 h34 v32 h-34 Z M167 182 v32 M150 198 h34" fill="${Y}" ${L}/></g>${smoke(300,470,1.3)}<rect x="-10" y="846" width="450" height="100" fill="${K}"/>${at('king','nervous',150,520,336)}${at('skeleton','angry',28,560,150)}${at('mimic','angry',-24,700,166)}${at('slime','sad',116,722,142)}`)},
 { say: [], art: at => tall(`<rect x="-10" y="-10" width="450" height="950" fill="${Y}"/>${bricks(430,-10,760,'#fff','#c9c9c9')}<rect x="26" y="400" width="378" height="380" fill="${K}"/>${at('skeleton','happy',58,440,316)}<rect x="26" y="400" width="378" height="380" fill="none" stroke="${R}" stroke-width="16"/>${desk(752)}${at('slime','happy',-26,640,190)}${at('goblin','happy',252,634,200)}${paper(200,770,1,82)}${[[66,470,-20],[120,430,24],[360,500,8],[330,440,-8],[210,420,14],[196,690,-12],[240,720,20]].map(c=>coin(c[0],c[1],c[2],1.4)).join('')}`)},
 { say: [], art: at => tall(`<rect x="-10" y="800" width="450" height="140" fill="${K}"/><circle cx="215" cy="430" r="196" fill="${K}" ${L}/><circle cx="215" cy="430" r="166" fill="#333" stroke="#fff" stroke-width="6"/><path d="M98 312 L215 430 M215 264 V430 M332 312 L215 430 M130 350 Q215 392 300 350 M158 380 Q215 404 272 380" fill="none" stroke="#aaa" stroke-width="4"/>${at('king','shock',-34,470,360)}${at('accountant','nervous',246,620,206)}${coin(216,846,10,1.5)}`)},
 { say:['left:0;right:0;margin:0 auto;width:fit-content;top:16px'], art: at => tall(`<path d="M34 940 V330 H396 V940 Z" fill="#ffc400" ${L}/>${at('skeleton','nervous',28,430,374)}${desk(782)}${paper(80,800,1.25,-10)}${paper(196,812,1.25,6)}${paper(330,802,1.25,-5)}`)},
 { say: [], art: at => tall(`<rect x="-10" y="-10" width="450" height="950" fill="${K}"/><path d="M50 940 V640 Q215 420 380 640 V940 Z" fill="${Y}" stroke="#fff" stroke-width="7"/>${you(215,640,1.75)}<path d="M292 800 V790 Q292 780 302 780 H324 Q334 780 334 790 V800" fill="none" stroke="#fff" stroke-width="6"/><rect x="266" y="800" width="94" height="62" fill="${R}" stroke="#fff" stroke-width="5"/>`)},
 { say:['left:12px;top:22px','right:12px;top:128px'], art: at => tall(`${at('king','happy',66,330,400)}${desk(760)}${back(86,560,2)}`)},
 { say: [], art: at => tall(`${bricks(430,-10,800,'#ffe100','#ffc400')}<rect x="30" y="270" width="370" height="540" fill="#ffc400" stroke="${K}" stroke-width="10"/>${form(130,410,1.6,1)}${form(300,410,1.6,0)}${at('slime','happy',14,560,214)}${at('goblin','angry',204,556,224)}${desk(764)}`)},
 { say: [], art: at => tall(`<g opacity=".55">${castle(215,640,2.1,false,'#f7a3ae')}</g><path d="M-10 940 V650 H20 v-40 h52 v40 h50 v-40 h52 v40 h50 v-40 h52 v40 h50 v-40 h52 v40 h50 v-40 h72 V940 Z" fill="#fff" ${L}/><path d="M-10 712 H440 M-10 772 H440 M60 650 v62 M180 650 v62 M300 650 v62 M120 712 v60 M240 712 v60 M360 712 v60" stroke="${K}" stroke-width="3"/>${at('hero','happy',-40,540,286)}${at('king','nervous',196,560,266)}<rect x="-10" y="820" width="450" height="120" fill="${K}"/>`)},
 { say:['right:12px;top:22px'], art: at => tall(`${banner(30)}${banner(177)}${banner(324)}${at('king','happy',84,320,410)}${stamp(120,690,1.5)}${desk(770)}${back(360,700,1.6)}`)}
];
return [{ full: 1, grid: 'solo', panels: prologue.flatMap(p => p.panels).map((p, i) => ({ ...p, art: ART[i].art, say: (p.say || []).map((s, j) => ({ ...s, at: /big/.test(s.at) ? 'big' : '', pos: ART[i].say[j] })) })) }];
})();

// ---------- 決戰過場：先演你下的決定，再演發生什麼事 ----------
const order = {
  left: { set: 'wall', bg: 'sun', say: [{ t: '保戶，集合！', at: 'tr' }], art: at => `${back(70, 58, 1.1)}${bell(176, 112, 1.1)}${at('slime', 'shock', 236, 118, 76)}${at('mimic', 'angry', 296, 104, 88)}${at('skeleton', 'angry', 358, 112, 78)}` },
  right: { set: 'counter', bg: 'sun', say: [{ t: '全額理賠，蓋了！', at: 'tr' }], art: at => `${you(84, 52, 1.15)}${paper(214, 124, 1.5, -8, 'ok')}${at('king', 'shock', 290, 70, 140)}` }
};
const wreck = { set: 'hills', bg: 'red', cap: '魔王城被打爛了。', art: at => `${smoke(110, 100, 1.2)}${castle(170, 200, 1.25, true)}${at('hero', 'happy', 280, 56, 150)}` };
const battle = {
  loan: [
    { set: 'hall', say: [{ t: '先等等。欠我們的 5 G 呢？', at: 'tr' }], art: at => `${at('imp', 'smug', 10, 36, 176)}${at('hero', 'nervous', 280, 96, 116)}${coin(216, 182)}${coin(240, 186)}${coin(228, 172)}` },
    { set: 'hall', bg: 'sun', cap: '公司被錢莊接管了。', say: [{ t: '勇者先生，要辦分期嗎？', at: 'br' }], art: at => `${at('imp', 'happy', 0, 60, 240)}${paper(236, 128, 1.1, 8)}${at('hero', 'shock', 266, 44, 160)}` }],
  client: [
    { set: 'wall', say: [{ t: '等等。打壞的話……', at: 'tr' }], art: at => `${castle(350, 210, 1.1)}${at('hero', 'nervous', 30, 40, 170)}` },
    { set: 'wall', bg: 'ray', say: [{ t: '我的保費會漲嗎？！', at: 'br big' }], art: at => `${at('hero', 'shock', 40, 10, 290)}${paper(340, 104, 1.3, 10)}` }],
  dragon: [
    { set: 'hills', say: [{ t: '……天怎麼黑了？', at: 'tr' }], art: at => `<path d="M-40 -240 H470 V56 Q330 20 290 70 Q250 30 215 78 Q180 30 140 70 Q100 20 -40 56 Z" fill="${K}"/>${at('hero', 'nervous', 40, 66, 144)}${at('guild', 'shock', 180, 96, 114)}` },
    { set: 'hills', bg: 'red', say: [{ t: '記得，打八折。', at: 'br big' }], art: at => `${at('hero', 'shock', 2, 196, 110)}${fire(236, 190, 1.5)}${at('dragon', 'happy', 190, 10, 240)}` }],
  ipo: [
    { set: 'counter', bg: 'sun', cap: '噹——！', say: [{ t: '今天掛牌上市！', at: 'tr' }], art: at => `${bell(96, 124, 1.3)}${at('slime', 'proud', 170, 86, 120)}${at('accountant', 'happy', 300, 92, 118)}` },
    { set: 'wall', say: [{ t: '漲停之前，先別拆！', at: 'br big' }], art: at => `${at('king', 'proud', -10, 70, 180)}${paper(196, 120, 1, -10)}${at('hero', 'happy', 210, 20, 220)}<path d="M20 60 L90 44 L140 56 L214 22" fill="none" stroke="${R}" stroke-width="8" stroke-linejoin="round"/>` }],
  isekai: [
    { set: 'wall', say: [{ t: '各位，耽誤一分鐘。', at: 'tr' }], art: at => `${at('isekai', 'happy', 10, 30, 180)}${at('hero', 'shock', 220, 110, 100)}${at('guild', 'shock', 320, 110, 100)}` },
    { set: 'wall', bg: 'sun', cap: '一小時後。', say: [{ t: '……我們改天再來。', at: 'br big' }], art: at => `${at('isekai', 'happy', -10, 70, 200)}${at('hero', 'sleepy', 170, 70, 170)}${at('guild', 'sleepy', 300, 90, 140)}` }],
  sleepy: [
    { set: 'wall', cap: '勇者兩週沒睡好。', say: [{ t: '呼……', at: 'tr' }], art: at => `${castle(330, 210, 1.15)}${at('hero', 'sleepy', 60, 46, 164)}` },
    { set: 'night', bg: 'night', say: [{ t: '噓……抬回去。', at: 'tr big' }], art: at => `${at('ghost', 'smug', 10, 20, 180)}<g transform="rotate(-82 230 170)">${at('hero', 'sleepy', 150, 100, 150)}</g>${at('slime', 'happy', 90, 224, 96)}${at('slime', 'happy', 196, 224, 96)}${at('skeleton', 'happy', 312, 200, 116)}` }],
  peace: [
    { set: 'wall', cap: '等了一整天。', say: [{ t: '……沒人來？', at: 'tr' }], art: at => `${castle(92, 210, 1.1)}${at('slime', 'nervous', 180, 120, 90)}${at('skeleton', 'nervous', 262, 110, 100)}${at('mimic', 'sad', 346, 124, 84)}` },
    { set: 'village', bg: 'sun', cap: '同一時間，新手村。', say: [{ t: '這張表格怎麼填？', at: 'br big' }], art: at => `${at('hero', 'nervous', 80, 30, 250)}${paper(60, 210, 1.1, -12)}${paper(112, 252, 1.1, 8)}${paper(370, 120, 1.1, 12)}${paper(40, 120, .9, 6)}` }],
  shield: [
    { set: 'wall', bg: 'red', say: [{ t: '保單沒到期，魔王不能死！', at: 'tc' }], art: at => `${at('treant', 'angry', -10, 70, 144)}${at('slime', 'angry', 104, 108, 104)}${at('boss', 'stern', 178, 76, 136)}${at('mimic', 'angry', 310, 92, 120)}` },
    { set: 'wall', say: [{ t: '……他們好團結。', at: 'br big' }], art: at => `${at('hero', 'nervous', 20, 40, 260)}${at('guild', 'sad', 250, 70, 150)}` }],
  flee: [
    { set: 'wall', say: [{ t: '只有我們三個？', at: 'tr' }], art: at => `${castle(80, 210, 1.1)}${at('slime', 'nervous', 160, 110, 96)}${at('slime', 'shock', 246, 118, 88)}${at('slime', 'sad', 326, 114, 92)}` },
    { set: 'hills', bg: 'red', cap: '城沒守住。', say: [{ t: '我們九隻都要理賠！', at: 'tr big' }], art: at => `${smoke(300, 70, 1.3)}${castle(330, 190, 1.3, true)}${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => at('slime', ['angry', 'sad', 'shock'][i % 3], 4 + (i % 5) * 62, i < 5 ? 130 : 206, 84)).join('')}` }],
  payout: [wreck,
    { set: 'hills', bg: 'ray', cap: '理賠金下來了。', say: [{ t: '新城有電梯。', at: 'br big' }], art: at => `${castle(326, 250, 1.7)}${at('king', 'proud', 0, 50, 260)}` }],
  broke: [wreck,
    { set: 'plate', say: [{ t: '……沒錢賠了。', at: 'br big' }], art: at => `${vault(328, 110, 1.25)}${at('accountant', 'shock', 0, 60, 240)}` }]
};
// 第一格每種結局不同，交代「為什麼會走到這個結局」；兩種選擇都走得到的結局左右各一張，沒寫到的用 order
const GATHER = '保戶，集合！', PAY = '全額理賠，蓋了！';
const stock = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-54" y="-38" width="108" height="76" fill="#fff" ${L}/><path d="M-42 24 H42" ${L}/><path d="M-40 14 L-16 -2 L2 8 L36 -24 M20 -24 H36 V-8" fill="none" stroke="${R}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></g>`;
const phone = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 -34 Q-24 0 -8 34" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round"/><path d="M-8 -34 Q-24 0 -8 34" fill="none" stroke="${R}" stroke-width="13" stroke-linecap="round"/><path d="M-8 -34 h14 M-8 34 h14" stroke="${R}" stroke-width="17" stroke-linecap="round"/></g>`;
const opening = {
  loan: {
    left: { set: 'wall', bg: 'sun', say: [{ t: GATHER, at: 'tr' }], art: at => `${back(60, 58, 1.1)}${bell(158, 114, 1)}${at('slime', 'shock', 212, 126, 68)}${at('mimic', 'nervous', 264, 116, 76)}${at('imp', 'smug', 318, 72, 130)}` },
    right: { set: 'counter', bg: 'sun', say: [{ t: PAY, at: 'tr' }], art: at => `${you(76, 52, 1.15)}${paper(194, 126, 1.4, -8, 'ok')}${at('imp', 'smug', 262, 62, 148)}` } },
  client: {
    left: { set: 'wall', bg: 'sun', say: [{ t: GATHER, at: 'tl' }, { t: '有！', at: 'tr' }], art: at => `${back(60, 76, 1)}${bell(150, 128, .85)}${at('slime', 'shock', 196, 132, 70)}${at('hero', 'happy', 296, 72, 136)}${at('mimic', 'shock', 244, 120, 82)}` },
    right: { set: 'counter', bg: 'sun', say: [{ t: PAY, at: 'tl' }, { t: '那我的呢？', at: 'tr' }], art: at => `${you(66, 76, 1)}${paper(176, 136, 1.25, -8, 'ok')}${at('hero', 'nervous', 262, 66, 144)}` } },
  dragon: {
    left: { set: 'counter', bg: 'sun', say: [{ t: '喂？可以過來了。', at: 'tr' }], art: at => `${you(100, 48, 1.2)}${phone(142, 80, .85)}<g transform="rotate(-5 312 146)"><rect x="232" y="96" width="162" height="100" fill="#fff" ${L}/>${at('dragon', 'happy', 236, 100, 92)}<path d="M336 122 H380 M336 142 H380 M336 162 H362" ${L}/></g>` } },
  sleepy: {
    left: { set: 'wall', say: [{ t: '噓，先別搖。', at: 'tr' }], art: at => `${back(64, 58, 1.1)}${bell(176, 118, 1.05, true)}${at('ghost', 'smug', 262, 64, 146)}` },
    right: { set: 'counter', say: [{ t: '噓，小聲蓋。', at: 'tr' }], art: at => `${you(78, 52, 1.15)}${paper(200, 126, 1.4, -8, 'ok')}${at('ghost', 'smug', 268, 64, 146)}` } },
  peace: {
    left: { set: 'wall', bg: 'sun', say: [{ t: GATHER, at: 'tr' }], art: at => `${back(56, 58, 1.1)}${at('boss', 'stern', 112, 84, 122)}${sword(232, 186, 8, .95)}${at('skeleton', 'angry', 236, 106, 98)}${sword(334, 186, 8, .8)}${at('slime', 'angry', 338, 120, 84)}` },
    right: { set: 'counter', bg: 'sun', say: [{ t: '先蓋好放著。', at: 'tr' }], art: at => `${you(78, 52, 1.15)}${paper(236, 150, 1.05, 10, 'ok')}${paper(166, 152, 1.05, -12, 'ok')}${paper(202, 134, 1.15, -2, 'ok')}${at('king', 'proud', 276, 66, 146)}` } },
  shield: {
    left: { set: 'wall', bg: 'ray', say: [{ t: GATHER, at: 'tl' }, { t: '來了！', at: 'tr' }], art: at => `${back(54, 76, 1)}${bell(140, 128, .85)}${at('treant', 'angry', 178, 66, 140)}${at('boss', 'angry', 330, 78, 112)}${at('mimic', 'angry', 278, 118, 88)}${at('slime', 'angry', 192, 144, 64)}` } },
  flee: {
    left: { set: 'wall', say: [{ t: GATHER, at: 'tl' }, { t: '我今天請假！', at: 'tr' }], art: at => `${back(54, 76, 1)}${bell(140, 128, .85)}${speed(196, 232, [118, 144, 170])}${at('goblin', 'nervous', 224, 98, 106)}<path d="M296 172 v-8 h16 v8" fill="none" ${L}/><rect x="284" y="172" width="40" height="28" fill="${R}" ${L}/>${at('skeleton', 'nervous', 322, 86, 116)}` } },
  ipo: {
    right: { set: 'counter', bg: 'sun', say: [{ t: PAY, at: 'tr' }], art: at => `${you(76, 52, 1.15)}${paper(172, 118, 1.15, -10, 'ok')}${stock(238, 152, .95)}${at('slime', 'proud', 286, 74, 134)}` } },
  isekai: {
    right: { set: 'counter', bg: 'sun', say: [{ t: '這裡交給我。', at: 'tr' }], art: at => `${you(76, 52, 1.15)}${paper(188, 134, 1.25, -8, 'ok')}${at('isekai', 'happy', 246, 58, 160)}` } },
  payout: {
    right: { set: 'plate', say: [{ t: PAY, at: 'tl' }, { t: '錢夠賠。', at: 'tr' }], art: at => `${you(62, 76, 1)}${[7, 9, 8, 10, 6].map((n, i) => Array.from({ length: n }, (_, k) => coin(136 + i * 31, 194 - k * 11)).join('')).join('')}${at('accountant', 'happy', 280, 64, 146)}` } },
  broke: {
    right: { set: 'plate', say: [{ t: PAY, at: 'tl' }, { t: '等等，錢……', at: 'tr' }], art: at => `${you(62, 76, 1)}${paper(166, 138, 1.2, -8, 'ok')}${coin(236, 190, -10, 1.2)}${at('accountant', 'shock', 268, 64, 146)}` } }
};
// 過場一頁：你的決定＋那個結局的兩格
const battlePage = (side, kind) => battle[kind] ? [page({ grid: 'g3b', panels: [(opening[kind] && opening[kind][side]) || order[side], ...battle[kind]] })] : [];
return { prologue, prologueSolo, order, opening, battle, battlePage };
})();
