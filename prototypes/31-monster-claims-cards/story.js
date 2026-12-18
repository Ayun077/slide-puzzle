// 《魔物保險公司》主線「金庫每天少一枚金幣」：六章漫畫＋六張主線申請書＋真結局
// 第 n 章：年資到第 n 級、前一章的申請書蓋過章才解鎖；漫畫在兩局之間播，申請書在下一局第 2 天打烊前出現
// 六章的因果：少一枚 → 洞有三百年 → 是魔王拿的 → 寄放在惡龍那裡 → 想開麵包店但不敢走 → 申請休假
window.DESK_STORY = (() => {
const { K, Y, R, L, svg, wide, half, big, coin, speed, floor, you, back, paper, book, tome, moon, vault, hoard, castle, loaf, awning, sword } = window.DESK_COMIC_KIT;
const pile = (x, y, n) => Array.from({ length: n }, (_, i) => coin(x, y - i * 11)).join('');

const chapters = [
  { title: '少一枚', pages: [{ grid: 'g3', panels: [
    { bg: 'sun', cap: '你來了以後。', say: [{ t: '帳終於平了！', at: 'tr' }], art: at => wide(`${at('accountant', 'happy', 8, 34, 176)}${floor(430, 184)}${pile(240, 176, 7)}${pile(280, 176, 7)}${pile(320, 176, 7)}${pile(360, 176, 7)}`) },
    { cap: '隔天。', say: [{ t: '……少一枚。', at: 'tr' }], art: at => wide(`${at('accountant', 'nervous', 8, 34, 176)}${floor(430, 184)}${pile(240, 176, 7)}${pile(280, 176, 7)}${pile(320, 176, 7)}${pile(360, 176, 6)}`) },
    { bg: 'red', cap: '再隔天。', say: [{ t: '又少一枚！', at: 'tr' }], art: at => wide(`${at('accountant', 'shock', 8, 34, 176)}${floor(430, 184)}${pile(240, 176, 7)}${pile(280, 176, 7)}${pile(320, 176, 7)}${pile(360, 176, 5)}`) }
  ] }],
    card: { who: 'accountant', mood: 'nervous', text: '「每天剛好少一枚金幣。要查，還是我偷偷補上？」',
      left: { label: '先補上', fx: { g: -1 }, stamp: 'neutral', after: '會計骷髏補了一枚。隔天，又少一枚。他氣得去翻舊帳本。' },
      right: { label: '查到底', fx: { c: 1, g: -1 }, stamp: 'ok', after: '會計骷髏搬來三箱舊帳本。最底下那本，比這間公司還老。' } } },

  { title: '三百年的洞', pages: [{ grid: 'g13', panels: [
    { cap: '舊帳本，一本一本翻。', art: at => wide(`${tome(16, 178, 130, R)}${tome(26, 156, 112, '#fff')}${tome(12, 134, 134, Y)}${tome(30, 112, 104, '#fff')}${tome(300, 178, 120, '#fff')}${tome(292, 156, 130, R)}${tome(306, 134, 104, Y)}${at('accountant', 'nervous', 142, 44, 166)}`) },
    { bg: 'sun', say: [{ t: '去年，少 365 枚。', at: 'tc' }], art: () => half(book(105, 142, 1.35, 1)) },
    { bg: 'sun', say: [{ t: '前年，也是 365 枚。', at: 'tc' }], art: () => half(book(105, 142, 1.35, 1)) },
    { bg: 'red', say: [{ t: '這個洞……三百年了！', at: 'br big' }], art: at => big(`${at('accountant', 'shock', 10, 16, 250)}${book(330, 110, 1.4, 1)}`) }
  ] }],
    card: { who: 'imp', mood: 'smug', text: '「嫌犯三名：寶箱怪、幽靈小姐、你。先查誰？」',
      left: { label: '查寶箱怪', fx: { c: -1 }, stamp: 'neutral', after: '咪咪打開蓋子給你看：三張傳單、一顆糖。……看來只能自己去金庫蹲點了。' },
      right: { label: '我去金庫蹲點', fx: { t: -1 }, stamp: 'ok', after: '你帶著毯子和半包餅乾，躲進金庫的空箱子裡。' } } },

  { title: '半夜的金庫', pages: [{ grid: 'g13', panels: [
    { bg: 'night', cap: '半夜三點，金庫。', art: () => wide(`${moon(376, 46, 26)}${vault(214, 118, 1.2)}<rect x="28" y="140" width="112" height="80" fill="${R}" stroke="#fff" stroke-width="4"/><path d="M28 162 H140" stroke="#fff" stroke-width="4"/><rect x="36" y="146" width="96" height="13" fill="${K}"/><circle cx="72" cy="152" r="4.5" fill="#fff"/><circle cx="96" cy="152" r="4.5" fill="#fff"/>`) },
    { bg: 'sun', say: [{ t: '喀、喀、喀……', at: 'tc' }], art: () => half(`<path d="M58 220 V150 Q58 126 78 120 Q60 98 64 70 Q78 92 92 96 Q105 88 118 96 Q132 92 146 70 Q150 98 132 120 Q152 126 152 150 V220 Z" fill="${K}"/>`) },
    { cap: '只拿一枚。', art: () => half(`<path d="M-10 220 L52 150 Q70 132 92 140 L128 152 Q140 160 128 168 L98 168 L150 176 Q160 188 146 194 L84 200 L60 220 Z" fill="#b49bd6" ${L}/>${coin(122, 118, -14, 2.8)}`) },
    { bg: 'ray', say: [{ t: '……你什麼都沒看到。', at: 'br big' }], art: at => big(`${at('king', 'nervous', 70, 0, 290)}${coin(66, 214, -12, 2)}`) }
  ] }],
    card: { who: 'king', mood: 'stern', text: '「昨晚的事……你寫進報告了？」',
      left: { label: '我什麼都沒看到', fx: { g: 1 }, stamp: 'neutral', after: '魔王往你桌上放了一枚金幣。是昨晚那枚。金幣背面，有龍的爪印。' },
      right: { label: '寫了。一枚也是帳', fx: { g: -1, c: 1 }, stamp: 'ok', after: '魔王沉默很久：「……本王沒看錯人。」他走後，地上留著一片龍鱗。' } } },

  { title: '龍的金山', pages: [{ grid: 'g13', panels: [
    { bg: 'sun', say: [{ t: '十萬枚，一枚都沒少。', at: 'tl' }], art: at => wide(`${at('dragon', 'smug', 228, 6, 160)}${hoard(310, 210, 330, 92)}`) },
    { say: [{ t: '這些都是你的？', at: 'tc' }], art: () => half(you(105, 84, 1.05)) },
    { say: [{ t: '不是。幫人保管。', at: 'tc' }], art: at => half(at('dragon', 'stern', 22, 48, 166)) },
    { bg: 'night', cap: '一天一枚，存了三百年。', say: [{ t: '最舊的三枚，我最喜歡。', at: 'br' }], art: at => big(`${moon(58, 96, 28)}${hoard(290, 320, 400, 190)}${at('dragon', 'happy', 236, 12, 130)}${at('king', 'happy', 6, 196, 124)}${coin(134, 262, -10, 1.3)}`) }
  ] }],
    card: { who: 'dragon', mood: 'smug', text: '「他存錢要做什麼？我答應過不說。去問他媽媽。」',
      left: { label: '拿點心套話', fx: { g: -1 }, stamp: 'neutral', after: '巴洛斯吃完點心，只說了兩個字：「很香。」你不確定牠在說哪一個。' },
      right: { label: '好，不逼你', fx: { t: -1 }, stamp: 'ok', after: '巴洛斯很滿意，順口朝城外噴了一口火。「給你一個提示：很香。」' } } },

  { title: '為什麼不走', pages: [{ grid: 'g13', panels: [
    { say: [{ t: '他從小就想開麵包店。', at: 'tr' }], art: at => wide(`${at('mom', 'happy', 6, 34, 176)}${floor(430, 190, '#fff')}${loaf(250, 170, 1.1)}${loaf(330, 170, 1.1)}${loaf(290, 144, 1.1)}`) },
    { bg: 'sun', cap: '三百年前。', art: at => half(`${at('king', 'happy', 34, 56, 140)}${loaf(150, 184, 1.1)}`) },
    { say: [{ t: '那他怎麼不去？', at: 'tc' }], art: () => half(you(105, 84, 1.05)) },
    { bg: 'red', say: [{ t: '他一走，勇者就會打他們。', at: 'br' }], art: at => big(`${sword(36, 118, 100, 1.1)}${sword(30, 190, 84, 1.1)}${at('slime', 'nervous', 282, 120, 92)}${at('goblin', 'nervous', 344, 96, 88)}${at('mimic', 'sad', 340, 164, 88)}${at('king', 'stern', 80, 14, 240)}`) }
  ] }],
    card: { who: 'mom', mood: 'nervous', text: '「別說是我講的。……對了，你們有沒有賣『休假險』？」',
      left: { label: '沒有這種險', fx: { c: -1 }, stamp: 'neutral', after: '媽媽嘆了口氣：「三百年了，沒有人問過他要不要休假。」那天晚上，你睡不著。' },
      right: { label: '我來想辦法', fx: { g: -1, c: 1 }, stamp: 'ok', after: '你熬夜寫了一張新保單，承保項目：休假。被保險人那一欄，先空著。' } } },

  { title: '最後一位', pages: [{ grid: 'g13', panels: [
    { bg: 'night', cap: '打烊以後，有人敲窗口。', art: () => wide(`${moon(58, 112, 24)}<rect x="140" y="52" width="150" height="170" fill="${Y}" stroke="#fff" stroke-width="5"/><path d="M170 222 V150 Q170 130 188 124 Q174 106 178 84 Q190 100 202 104 Q215 98 228 104 Q240 100 252 84 Q256 106 242 124 Q260 130 260 150 V222 Z" fill="${K}"/>`) },
    { say: [{ t: '本王要理賠。', at: 'tc' }], art: at => half(at('king', 'nervous', 22, 50, 166)) },
    { bg: 'sun', cap: '事由：三百年沒休假。', art: () => half(paper(105, 142, 1.5, -6)) },
    { bg: 'ray', say: [{ t: '賠，還是不賠？', at: 'br big' }], art: at => big(`${at('king', 'sad', 90, 4, 280)}${back(60, 176, 1.2)}`) }
  ] }],
    card: { who: 'king', mood: 'nervous', text: '「當初找你，就是因為你敢說『不賠』。……說吧。」', again: '「本王又來了。還是沒休到假。……這次呢？」',
      left: { label: '不賠', fx: {}, stamp: 'deny', after: '魔王把申請書摺好，收進口袋：「……嗯。本王下次再來問。」' },
      right: { label: '賠。准你休假', fx: {}, stamp: 'ok', after: '魔王看著那個章，看了很久：「那勇者怎麼辦？」你說：「交給我。我是賣保險的。」' } } }
];

// 決戰第三關改成這張：魔王休假了，窗口只剩你
const last = { who: 'hero', mood: 'angry', text: '「魔王在哪裡？！」',
  left: { label: '號召投保魔物保衛魔王城', fx: {}, stamp: 'neutral' },
  right: { label: '他休假。要買保險嗎？', fx: {}, stamp: 'ok' } };

const finale = [
  { grid: 'g3', panels: [
    { bg: 'sun', say: [{ t: '打壞東西，保費會漲喔。', at: 'tr' }], art: at => wide(`${you(82, 46, 1.2)}${paper(188, 132, 1.1, 8)}${at('hero', 'angry', 268, 76, 136)}`) },
    { bg: 'red', say: [{ t: '……漲多少？', at: 'tr' }], art: at => wide(`${at('hero', 'shock', 20, 16, 196)}${at('guild', 'nervous', 200, 92, 120)}`) },
    { cap: '那天，勇者全隊都投保了。', art: at => wide(`${at('hero', 'happy', 6, 72, 130)}${at('guild', 'happy', 108, 76, 126)}${at('isekai', 'happy', 208, 72, 130)}${at('union', 'happy', 310, 78, 124)}${floor(430, 190, '#fff')}${paper(88, 186, .6, -8, 'ok')}${paper(190, 186, .6, 6, 'ok')}${paper(292, 186, .6, -5, 'ok')}${paper(394, 186, .6, 8, 'ok')}`) }
  ] },
  { grid: 'g12', panels: [
    { say: [{ t: '今天……沒人打我們？', at: 'tc' }], art: at => svg(210, 290, `${at('slime', 'shock', -2, 176, 108)}${at('skeleton', 'shock', 102, 168, 110)}`) },
    { bg: 'sun', say: [{ t: '平日上班，週末烤麵包。', at: 'tc' }], art: at => svg(210, 290, `${at('king', 'proud', 18, 122, 170)}${loaf(164, 264, 1)}`) },
    { cap: '金庫，再也沒少過一枚。', say: [{ t: '歡迎光臨。', at: 'br big' }], art: at => svg(430, 430, `<rect width="430" height="430" fill="${Y}"/>${awning(430, -6, 84)}${at('king', 'happy', 112, 104, 230)}${at('mom', 'happy', 300, 190, 140)}${floor(430, 324, '#fff')}${loaf(58, 308, 1.3)}${loaf(136, 308, 1.3)}${loaf(97, 278, 1.3)}`) }
  ] }
];
return { chapters, last, finale };
})();
