// 《魔物保險公司》漫畫：共用畫具、開場、決戰過場（主線六章在 story.js）
// 一頁＝{ grid: 版型, panels: [格, …] }；一格＝{ bg, cap 旁白, say: [{ t 台詞, at 位置 }], art: at => svg }
// 台詞是繁中原文，翻譯走 i18n；art 收到的 at(角色, 表情, x, y, 大小) 由 game.js 傳入
// 版型：g3 三列｜g12 上兩格下一大格｜g13 一列、兩格、一大格｜g3b 兩列加一大列
window.DESK_COMIC_KIT = (() => {
const K = '#111', Y = '#ffe100', R = '#e8112d';
const L = `stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const wide = b => svg(430, 210, b), half = b => svg(210, 210, b), big = b => svg(430, 320, b);
const coin = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="12" ry="9" fill="${Y}" ${L}/><path d="M0 -4 v8" ${L}/></g>`;
const burst = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40 L9 -16 L32 -28 L20 -6 L44 4 L19 11 L28 34 L7 19 L-6 42 L-11 17 L-36 26 L-21 6 L-44 -6 L-19 -11 L-26 -34 L-7 -18 Z" fill="${Y}" ${L}/>`;
const speed = (x1, x2, ys) => ys.map(y => `<path d="M${x1} ${y} H${x2}" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`).join('');
const floor = (w, y, fill = K) => `<rect x="-10" y="${y}" width="${w + 20}" height="200" fill="${fill}" ${L}/>`;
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
const bell = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 26 Q-34 10 -32 -14 Q-28 -44 0 -44 Q28 -44 32 -14 Q34 10 40 26 Z" fill="${Y}" ${L}/><circle cy="36" r="9" fill="${K}"/><path d="M-56 -30 Q-66 -10 -56 10 M56 -30 Q66 -10 56 10" fill="none" ${L}/></g>`;
const loaf = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 12 Q-40 -16 -14 -16 H14 Q40 -16 34 12 Z" fill="#e0a050" ${L}/><path d="M-14 -14 l6 12 M0 -15 l6 12 M14 -14 l6 12" ${L}/></g>`;
const awning = (w, y, h) => { const n = Math.round(w / 43); let s = ''; for (let i = 0; i < n; i++) s += `<path d="M${i * w / n} ${y} H${(i + 1) * w / n} V${y + h} a${w / n / 2} 12 0 0 1 ${-w / n} 0 Z" fill="${i % 2 ? '#fff' : R}" ${L}/>`; return s; };
const sword = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-6 0 V-74 L0 -86 L6 -74 V0 Z" fill="#fff" ${L}/><path d="M-16 0 H16 M0 2 V20" stroke="${K}" stroke-width="7" stroke-linecap="round"/></g>`;
return { K, Y, R, L, svg, wide, half, big, coin, burst, speed, floor, you, back, paper, book, tome, moon, vault, hoard, castle, smoke, fire, bell, loaf, awning, sword };
})();

window.DESK_COMICS = (() => {
const { K, Y, R, L, svg, wide, half, big, coin, burst, speed, floor, you, back, paper, castle, smoke, fire, bell, sword, vault } = window.DESK_COMIC_KIT;

// ---------- 開場：魔王為什麼雇用你 ----------
const prologue = [
  { grid: 'g3', panels: [
    { bg: 'red', cap: '勇者每天來城外的地城練功。', art: at => svg(430, 230,
      `${speed(150, 250, [70, 100, 160, 190])}${at('hero', 'happy', -6, 46, 190)}${burst(232, 138, 1.5)}${at('slime', 'shock', 262, 30, 104)}${at('mimic', 'sad', 312, 112, 116)}`) },
    { bg: 'sun', say: [{ t: '我家又被拆了！', at: 'tl' }, { t: '好好好，我來想辦法。', at: 'br' }], art: at => svg(430, 230,
      `${at('skeleton', 'angry', 78, 66, 92)}${at('mimic', 'angry', -2, 112, 114)}${at('slime', 'sad', 98, 136, 92)}${at('king', 'nervous', 236, 4, 170)}`) },
    { cap: '魔王開了保險公司，讓魔物顧窗口。', say: [{ t: '都是鄰居，賠吧！', at: 'br' }], art: at => svg(430, 230,
      `${at('skeleton', 'happy', 18, 66, 150)}${at('slime', 'happy', 238, 62, 108)}${at('goblin', 'happy', 336, 60, 100)}${floor(430, 186)}${coin(186, 120, -20)}${coin(214, 92, 24)}${coin(232, 150, 8)}${coin(190, 168, -8)}`) }
  ] },
  { grid: 'g13', panels: [
    { bg: 'red', cap: '三個月後。', say: [{ t: '金庫怎麼空了？！', at: 'tr' }], art: at => wide(`${at('king', 'shock', 20, 34, 176)}${at('accountant', 'nervous', 270, 92, 112)}${floor(430, 190, '#fff')}${coin(226, 202, 10)}`) },
    { say: [{ t: '您好，我是賣保險的。', at: 'tc' }], art: () => svg(210, 260,
      `<rect width="210" height="260" fill="${K}"/><path d="M44 260 V112 Q105 52 166 112 V260 Z" fill="${Y}"/>${you(105, 112)}<path d="M152 232 V222 Q152 214 160 214 H174 Q182 214 182 222 V232" fill="none" stroke="#fff" stroke-width="5"/><rect x="138" y="230" width="58" height="42" fill="${R}" stroke="#fff" stroke-width="4"/>`) },
    { bg: 'sun', say: [{ t: '你在城裡有熟人嗎？', at: 'tc' }], art: at => half(at('king', 'stern', 22, 58, 160)) },
    { bg: 'ray', say: [{ t: '都不認識？太好了。', at: 'tl w' }, { t: '窗口給你顧，該拒絕就拒絕。', at: 'br big' }], art: at => big(`${at('king', 'happy', 112, 22, 270)}${back(58, 190, 1.15)}`) }
  ] }
];

// ---------- 決戰過場：先演你下的決定，再演發生什麼事 ----------
const order = {
  left: { bg: 'sun', say: [{ t: '保戶，集合！', at: 'tr' }], art: at => wide(`${back(70, 58, 1.1)}${bell(176, 112, 1.1)}${at('slime', 'shock', 236, 118, 76)}${at('mimic', 'angry', 296, 104, 88)}${at('skeleton', 'angry', 358, 112, 78)}`) },
  right: { bg: 'sun', say: [{ t: '全額理賠，蓋了！', at: 'tr' }], art: at => wide(`${you(84, 52, 1.15)}${paper(214, 124, 1.5, -8, 'ok')}${at('king', 'shock', 290, 70, 140)}`) }
};
const wreck = { bg: 'red', cap: '魔王城被打爛了。', art: at => wide(`${smoke(110, 100, 1.2)}${castle(170, 200, 1.25, true)}${at('hero', 'happy', 280, 56, 150)}`) };
const battle = {
  loan: [
    { say: [{ t: '先等等。欠我們的 5 G 呢？', at: 'tr' }], art: at => wide(`${at('imp', 'smug', 10, 36, 176)}${at('hero', 'nervous', 280, 96, 116)}${coin(216, 182)}${coin(240, 186)}${coin(228, 172)}`) },
    { bg: 'sun', cap: '公司被錢莊接管了。', say: [{ t: '勇者先生，要辦分期嗎？', at: 'br' }], art: at => big(`${at('imp', 'happy', 0, 60, 240)}${paper(236, 128, 1.1, 8)}${at('hero', 'shock', 266, 70, 160)}`) }],
  client: [
    { say: [{ t: '等等。打壞的話……', at: 'tr' }], art: at => wide(`${castle(350, 210, 1.1)}${at('hero', 'nervous', 30, 40, 170)}`) },
    { bg: 'ray', say: [{ t: '我的保費會漲嗎？！', at: 'br big' }], art: at => big(`${at('hero', 'shock', 40, 10, 290)}${paper(340, 104, 1.3, 10)}`) }],
  dragon: [
    { say: [{ t: '……天怎麼黑了？', at: 'tr' }], art: at => wide(`<path d="M-10 -10 H440 V56 Q330 20 290 70 Q250 30 215 78 Q180 30 140 70 Q100 20 -10 56 Z" fill="${K}"/>${at('hero', 'nervous', 40, 66, 144)}${at('guild', 'shock', 180, 96, 114)}`) },
    { bg: 'red', say: [{ t: '記得，打八折。', at: 'br big' }], art: at => big(`${at('hero', 'shock', 2, 196, 110)}${fire(236, 190, 1.5)}${at('dragon', 'happy', 190, 10, 240)}`) }],
  ipo: [
    { bg: 'sun', cap: '噹——！', say: [{ t: '今天掛牌上市！', at: 'tr' }], art: at => wide(`${bell(96, 124, 1.3)}${at('slime', 'proud', 170, 86, 120)}${at('accountant', 'happy', 300, 92, 118)}`) },
    { say: [{ t: '漲停之前，先別拆！', at: 'br big' }], art: at => big(`${at('king', 'proud', -10, 70, 180)}${paper(196, 120, 1, -10)}${at('hero', 'happy', 210, 20, 220)}<path d="M20 60 L90 44 L140 56 L214 22" fill="none" stroke="${R}" stroke-width="8" stroke-linejoin="round"/>`) }],
  isekai: [
    { say: [{ t: '各位，耽誤一分鐘。', at: 'tr' }], art: at => wide(`${at('isekai', 'happy', 10, 30, 180)}${at('hero', 'shock', 220, 110, 100)}${at('guild', 'shock', 320, 110, 100)}`) },
    { bg: 'sun', cap: '一小時後。', say: [{ t: '……我們改天再來。', at: 'br big' }], art: at => big(`${at('isekai', 'happy', -10, 70, 200)}${at('hero', 'sleepy', 170, 70, 170)}${at('guild', 'sleepy', 300, 90, 140)}`) }],
  sleepy: [
    { cap: '勇者兩週沒睡好。', say: [{ t: '呼……', at: 'tr' }], art: at => wide(`${castle(330, 210, 1.15)}${at('hero', 'sleepy', 60, 46, 164)}`) },
    { bg: 'night', say: [{ t: '噓……抬回去。', at: 'tr big' }], art: at => big(`${at('ghost', 'smug', 10, 20, 180)}<g transform="rotate(-82 230 170)">${at('hero', 'sleepy', 150, 100, 150)}</g>${at('slime', 'happy', 90, 224, 96)}${at('slime', 'happy', 196, 224, 96)}${at('skeleton', 'happy', 312, 200, 116)}`) }],
  peace: [
    { cap: '等了一整天。', say: [{ t: '……沒人來？', at: 'tr' }], art: at => wide(`${castle(92, 210, 1.1)}${at('slime', 'nervous', 180, 120, 90)}${at('skeleton', 'nervous', 262, 110, 100)}${at('mimic', 'sad', 346, 124, 84)}`) },
    { bg: 'sun', cap: '同一時間，新手村。', say: [{ t: '這張表格怎麼填？', at: 'br big' }], art: at => big(`${at('hero', 'nervous', 80, 30, 250)}${paper(60, 210, 1.1, -12)}${paper(112, 252, 1.1, 8)}${paper(370, 120, 1.1, 12)}${paper(40, 120, .9, 6)}`) }],
  shield: [
    { bg: 'red', say: [{ t: '保單沒到期，魔王不能死！', at: 'tc' }], art: at => wide(`${at('treant', 'angry', -10, 70, 144)}${at('slime', 'angry', 104, 108, 104)}${at('boss', 'stern', 178, 76, 136)}${at('mimic', 'angry', 310, 92, 120)}`) },
    { say: [{ t: '……他們好團結。', at: 'br big' }], art: at => big(`${at('hero', 'nervous', 20, 40, 260)}${at('guild', 'sad', 250, 70, 150)}`) }],
  flee: [
    { say: [{ t: '只有我們三個？', at: 'tr' }], art: at => wide(`${castle(80, 210, 1.1)}${at('slime', 'nervous', 160, 110, 96)}${at('slime', 'shock', 246, 118, 88)}${at('slime', 'sad', 326, 114, 92)}`) },
    { bg: 'red', cap: '城沒守住。', say: [{ t: '我們九隻都要理賠！', at: 'br big' }], art: at => big(`${smoke(300, 70, 1.3)}${castle(330, 190, 1.3, true)}${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => at('slime', ['angry', 'sad', 'shock'][i % 3], 4 + (i % 5) * 62, i < 5 ? 130 : 206, 84)).join('')}`) }],
  payout: [wreck,
    { bg: 'ray', cap: '理賠金下來了。', say: [{ t: '新城有電梯。', at: 'br big' }], art: at => big(`${castle(326, 250, 1.7)}${at('king', 'proud', 0, 50, 260)}`) }],
  broke: [wreck,
    { say: [{ t: '……沒錢賠了。', at: 'br big' }], art: at => big(`${vault(328, 110, 1.25)}${at('accountant', 'shock', 0, 60, 240)}`) }]
};
// 過場一頁：你的決定＋那個結局的兩格
const battlePage = (side, kind) => battle[kind] ? [{ grid: 'g3b', panels: [order[side], ...battle[kind]] }] : [];
return { prologue, order, battle, battlePage };
})();
