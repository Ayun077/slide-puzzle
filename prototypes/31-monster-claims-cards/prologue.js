// 《魔物保險公司》開場漫畫：魔王為什麼要雇用你（六格、兩頁，點一下出一格）
// at(角色, 表情, x, y, 大小) 由 game.js 傳入，回傳放好位置的角色頭像；台詞是繁中原文，翻譯走 i18n
window.DESK_PROLOGUE = (() => {
const K = '#111', Y = '#ffe100', R = '#e8112d';
const L = `stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const coin = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="12" ry="9" fill="${Y}" ${L}/><path d="M0 -4 v8" ${L}/></g>`;
const burst = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40 L9 -16 L32 -28 L20 -6 L44 4 L19 11 L28 34 L7 19 L-6 42 L-11 17 L-36 26 L-21 6 L-44 -6 L-19 -11 L-26 -34 L-7 -18 Z" fill="${Y}" ${L}/>`;
const speed = (x1, x2, ys) => ys.map(y => `<path d="M${x1} ${y} H${x2}" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`).join('');
// 你：只給剪影，不畫長相
const you = `<path d="M-46 118 Q-46 62 -14 56 L14 56 Q46 62 46 118 V190 H-46 Z" fill="${K}"/><circle cy="26" r="29" fill="${K}"/><path d="M-30 22 Q-30 -10 2 -8 Q34 -8 30 24 Q18 6 -30 22 Z" fill="${K}"/><path d="M-13 57 L0 72 L13 57 Z" fill="#fff"/><path d="M-5 68 H5 L8 100 L0 110 L-8 100 Z" fill="${R}"/>`;
return {
  pages: [['hit', 'ask', 'pal'], ['broke', 'knock', 'hire']],
  panels: {
    hit: { cap: '勇者天天來打怪。', say: [], art: at => svg(430, 230,
      `${speed(150, 250, [70, 100, 160, 190])}${at('hero', 'happy', -6, 46, 190)}${burst(232, 138, 1.5)}${at('slime', 'shock', 262, 30, 104)}${at('mimic', 'sad', 312, 112, 116)}`) },
    ask: { say: [{ t: '魔王大人，賠錢！', at: 'tl' }, { t: '……開間保險公司吧。', at: 'br' }], art: at => svg(430, 230,
      `${at('skeleton', 'angry', 78, 66, 92)}${at('mimic', 'angry', -2, 112, 114)}${at('slime', 'sad', 98, 136, 92)}${at('king', 'nervous', 236, 4, 170)}`) },
    pal: { cap: '窗口交給魔物自己顧。', say: [{ t: '自己人嘛，賠！', at: 'tr' }], art: at => svg(430, 230,
      `${at('skeleton', 'happy', 18, 66, 150)}${at('slime', 'happy', 238, 92, 108)}${at('goblin', 'happy', 336, 98, 100)}<rect x="-10" y="186" width="450" height="60" fill="${K}"/>${coin(186, 120, -20)}${coin(214, 92, 24)}${coin(232, 150, 8)}${coin(190, 168, -8)}${coin(300, 200)}${coin(326, 204)}${coin(312, 190)}`) },
    broke: { say: [{ t: '金庫空了？！', at: 'tc' }], art: at => svg(210, 260,
      `${at('king', 'shock', 22, 66, 166)}<rect x="-10" y="216" width="230" height="60" fill="#fff" ${L}/>${coin(106, 228, 10)}`) },
    knock: { say: [{ t: '您好，要買保險嗎？', at: 'tc' }], art: () => svg(210, 260,
      `<rect width="210" height="260" fill="${K}"/><path d="M44 260 V112 Q105 52 166 112 V260 Z" fill="${Y}"/><g transform="translate(105 112)">${you}</g><path d="M152 232 V222 Q152 214 160 214 H174 Q182 214 182 222 V232" fill="none" stroke="#fff" stroke-width="5"/><rect x="138" y="230" width="58" height="42" fill="${R}" stroke="#fff" stroke-width="4"/>`) },
    hire: { say: [{ t: '人類，你在這裡沒朋友吧？', at: 'tl' }, { t: '太好了。你敢說「不賠」。', at: 'br big' }], art: at => svg(430, 430,
      `${at('king', 'smug', 62, 62, 320)}<g transform="translate(66 300) scale(1.25)">${you.replace(/<path d="M-13[\s\S]*$/, '')}</g>`) }
  }
};
})();
