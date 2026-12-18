// 《魔物保險公司》主線「金庫每天少一枚金幣」：六章漫畫＋六張主線申請書＋真結局
// 第 n 章：年資到第 n 級、前一章的申請書蓋過章才解鎖；漫畫在兩局之間播，申請書在下一局第 2 天打烊前出現
// 因果（2026-12-19 重寫）：你蓋「不賠」的隔天就少一枚 → 被拒絕的魔物門口都多一枚 → 是魔王半夜送的
//   → 他從小不會拒絕人，麵包店就是這樣倒的，所以才找外地人來顧窗口 → 你幫他把「偷偷給」變成正式的急難金
//   → 他睡得著了，週末重開麵包店；勇者忙著排隊，週末沒人攻城
// 改動劇情順序或章數時 v 要加 1，舊存檔會從第一章重新播
window.DESK_STORY = (() => {
const { K, Y, R, L, svg, wide, half, big, coin, speed, floor, you, back, paper, book, tome, moon, vault, castle, smoke, loaf, awning, sword } = window.DESK_COMIC_KIT;
const pile = (x, y, n) => Array.from({ length: n }, (_, i) => coin(x, y - i * 11)).join('');
const piles = last => `${floor(430, 184)}${pile(240, 176, 7)}${pile(280, 176, 7)}${pile(320, 176, 7)}${pile(360, 176, last)}`;
const shade = `<path d="M58 220 V150 Q58 126 78 120 Q60 98 64 70 Q78 92 92 96 Q105 88 118 96 Q132 92 146 70 Q150 98 132 120 Q152 126 152 150 V220 Z" fill="${K}"/>`;
const door = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-44 0 V-92 Q0 -128 44 -92 V0 Z" fill="#b5793f" ${L}/><path d="M0 -110 V0" ${L}/><circle cx="14" cy="-46" r="5" fill="${K}"/></g>`;

const chapters = [
  { title: '少一枚', pages: [{ grid: 'g3', panels: [
    { bg: 'sun', cap: '你來上班以後。', say: [{ t: '三個月來，帳第一次對得起來！', at: 'tr' }], art: at => wide(`${at('accountant', 'happy', 8, 34, 176)}${piles(7)}`) },
    { cap: '隔天早上。', say: [{ t: '奇怪，少了一枚金幣。', at: 'tr' }], art: at => wide(`${at('accountant', 'nervous', 8, 34, 176)}${piles(6)}`) },
    { bg: 'red', cap: '再隔天。', say: [{ t: '又少一枚！門鎖好好的！', at: 'tr' }], art: at => wide(`${at('accountant', 'shock', 8, 34, 176)}${piles(5)}`) }
  ] }, { grid: 'g12', panels: [
    { say: [{ t: '金庫的鑰匙，只有我有。', at: 'tc' }], art: at => svg(210, 290, at('accountant', 'stern', 12, 104, 186)) },
    { bg: 'sun', say: [{ t: '那不就是你？', at: 'tc' }], art: () => svg(210, 290, you(105, 138, 1.2)) },
    { bg: 'red', say: [{ t: '所以我才睡不著啊！', at: 'br big' }], art: at => svg(430, 430, at('accountant', 'shock', 50, 40, 320)) }
  ] }],
    card: { who: 'accountant', mood: 'nervous', text: '「我數了三遍，每天都是剛好少一枚。這件事要往上報嗎？」',
      left: { label: '先別報，我補上', fx: { g: -1 }, stamp: 'neutral', after: '你自己補了一枚。隔天早上，又是剛好少一枚。' },
      right: { label: '查清楚再報', fx: { c: 1, g: -1 }, stamp: 'ok', after: '會計骷髏搬來這個月的帳本，跟你從頭對起。宵夜你請。' } } },

  { title: '星期三沒有少', pages: [{ grid: 'g13', panels: [
    { cap: '你們對了一整晚的帳。', say: [{ t: '每一筆都沒錯。', at: 'br' }], art: at => wide(`${tome(16, 178, 130, R)}${tome(26, 156, 112, '#fff')}${tome(12, 134, 134, Y)}${tome(30, 112, 104, '#fff')}${at('accountant', 'sleepy', 142, 44, 166)}`) },
    { bg: 'sun', say: [{ t: '星期一，少一枚。', at: 'tc' }], art: () => half(book(105, 142, 1.35, 1)) },
    { bg: 'sun', say: [{ t: '星期二，少一枚。', at: 'tc' }], art: () => half(book(105, 142, 1.35, 1)) },
    { say: [{ t: '星期三……沒有少？', at: 'br big' }], art: at => big(`${at('accountant', 'nervous', 10, 16, 250)}${book(330, 110, 1.4)}`) }
  ] }, { grid: 'g12', panels: [
    { bg: 'sun', say: [{ t: '星期三怎麼了？', at: 'tc' }], art: () => svg(210, 290, you(105, 138, 1.2)) },
    { say: [{ t: '那天來的，你全都賠了。', at: 'tc' }], art: at => svg(210, 290, at('accountant', 'stern', 12, 104, 186)) },
    { bg: 'red', say: [{ t: '只要你蓋「不賠」，', at: 'tl w' }, { t: '隔天就會少一枚。', at: 'br big' }], art: at => svg(430, 430, `${at('accountant', 'shock', -6, 84, 250)}${paper(322, 170, 2, 8)}<g transform="rotate(-14 322 190)"><rect x="268" y="166" width="108" height="50" fill="none" stroke="${R}" stroke-width="8"/><path d="M290 178 L354 204 M354 178 L290 204" stroke="${R}" stroke-width="8" stroke-linecap="round"/></g>`) }
  ] }],
    card: { who: 'imp', mood: 'smug', text: '「稽查處聽說金庫短少。這個月進城的新人，只有你一個。你有什麼要說的？」',
      left: { label: '申請書全部給你查', fx: { g: -1 }, stamp: 'ok', after: '小惡魔把你拒絕過的申請書排成一排，日期一張張對上了：「那要先問問，這些魔物後來怎麼了。」影印費算你的。' },
      right: { label: '給我一個星期', fx: { c: -1 }, stamp: 'neutral', after: '小惡魔看了看錶：「七天。第八天我帶手銬來。」排隊的保戶聽到手銬，走了一位。' } } },

  { title: '門口的金幣', pages: [{ grid: 'g13', panels: [
    { cap: '你去找被你拒絕過的咪咪。', say: [{ t: '你怎麼跑來我家？', at: 'br' }], art: at => wide(`${door(62, 210, 1.1)}${at('mimic', 'nervous', 112, 52, 160)}${back(350, 78, 1.1)}`) },
    { bg: 'sun', say: [{ t: '門口那枚呢？', at: 'tc' }], art: () => half(`${door(60, 214, 1.15)}${coin(152, 190, -10, 2.2)}`) },
    { say: [{ t: '你不賠的隔天，就在那裡了。', at: 'tc' }], art: at => half(at('mimic', 'nervous', 24, 66, 160)) },
    { bg: 'red', say: [{ t: '咦，我也有。', at: 'tl' }, { t: '我還以為是你放的。', at: 'br' }], art: at => big(`${at('skeleton', 'shock', 6, 96, 140)}${at('slime', 'shock', 146, 120, 130)}${at('boss', 'nervous', 264, 60, 160)}${coin(92, 250, 8, 1.4)}${coin(214, 262, -8, 1.4)}${coin(330, 238, 8, 1.4)}`) }
  ] }, { grid: 'g12', panels: [
    { cap: '金幣下面壓著紙條。', art: () => svg(210, 290, `${paper(105, 176, 1.7, -6)}${coin(126, 246, -10, 1.8)}`) },
    { bg: 'sun', cap: '每一張都寫：', say: [{ t: '「拿去修房子。別說出去。」', at: 'br' }], art: () => svg(210, 290, paper(105, 130, 1.5, 5)) },
    { say: [{ t: '被我拒絕的，', at: 'tl' }, { t: '有人偷偷去補。', at: 'br big' }], art: () => svg(430, 430, you(215, 120, 2)) }
  ] }],
    card: { who: 'mimic', mood: 'nervous', text: '「紙條我留著。寫字的人很用力，紙都戳破了。你要拿去查嗎？」',
      left: { label: '你收好就好', fx: { c: 1 }, stamp: 'neutral', after: '咪咪把紙條放進肚子最裡面：「那我告訴你，他都半夜來，走路很輕。可是他很大一隻。」' },
      right: { label: '借我比對筆跡', fx: { g: -1 }, stamp: 'ok', after: '你調出全城的公文，一張一張比。比到最後一張的簽名，你把紙條收進口袋，沒跟任何人說。' } } },

  { title: '半夜的金庫', pages: [{ grid: 'g13', panels: [
    { bg: 'night', cap: '半夜三點，你躲在金庫裡。', art: () => wide(`${moon(376, 46, 26)}${vault(214, 124, 1.15)}<rect x="28" y="140" width="112" height="80" fill="${R}" stroke="#fff" stroke-width="4"/><path d="M28 162 H140" stroke="#fff" stroke-width="4"/><rect x="36" y="146" width="96" height="13" fill="${K}"/><circle cx="72" cy="152" r="4.5" fill="#fff"/><circle cx="96" cy="152" r="4.5" fill="#fff"/>`) },
    { bg: 'sun', cap: '門開了。', art: () => half(shade) },
    { cap: '他只拿一枚。', art: () => half(`<path d="M-10 220 L52 150 Q70 132 92 140 L128 152 Q140 160 128 168 L98 168 L150 176 Q160 188 146 194 L84 200 L60 220 Z" fill="#b49bd6" ${L}/>${coin(122, 118, -14, 2.8)}`) },
    { bg: 'ray', say: [{ t: '你怎麼還沒下班？', at: 'br big' }], art: at => big(`${at('king', 'nervous', 70, 0, 290)}${coin(66, 214, -12, 2)}`) }
  ] }, { grid: 'g12', panels: [
    { say: [{ t: '今天，你拒絕了史萊姆。', at: 'tc' }], art: at => svg(210, 290, at('king', 'sad', 8, 106, 194)) },
    { bg: 'sun', say: [{ t: '條款是沒寫錯。', at: 'tc' }, { t: '可是牠家真的漏水。', at: 'br' }], art: at => svg(210, 290, `${at('slime', 'sad', 44, 112, 120)}<path d="M40 96 v14 M104 90 v14 M168 96 v14" stroke="#4a90d9" stroke-width="6" stroke-linecap="round"/>`) },
    { bg: 'night', say: [{ t: '叫你說「不」的是我。', at: 'tl w' }, { t: '睡不著的也是我。', at: 'br big' }], art: at => svg(430, 430, `${moon(364, 70, 34)}${at('king', 'sad', 60, 100, 290)}`) }
  ] }],
    card: { who: 'king', mood: 'nervous', text: '「昨晚的事，你打算怎麼辦？」',
      left: { label: '我什麼都沒看到', fx: { g: -1 }, stamp: 'neutral', after: '魔王點點頭，走了兩步又走回來：「史萊姆家的屋頂，你覺得一枚夠嗎？」隔天，金庫少了兩枚。' },
      right: { label: '那是保戶的錢', fx: { c: 1 }, stamp: 'ok', after: '魔王很久沒說話：「你說得對。可是他們來找本王的時候，本王真的說不出口。」' } } },

  { title: '倒掉的麵包店', pages: [{ grid: 'g13', panels: [
    { cap: '魔王的媽媽來送便當。', say: [{ t: '他從小就不會拒絕人。', at: 'br' }], art: at => wide(`${at('mom', 'happy', 6, 44, 166)}${floor(430, 194, '#fff')}${loaf(330, 110, 1.1)}`) },
    { bg: 'sun', cap: '三百年前，他開過麵包店。', art: at => half(`${at('king', 'happy', 34, 66, 140)}${loaf(150, 190, 1.1)}`) },
    { say: [{ t: '今天沒帶錢……', at: 'tc' }], art: at => half(`${at('slime', 'sad', 6, 92, 110)}${at('goblin', 'sad', 100, 84, 112)}`) },
    { cap: '三個月就倒了。', say: [{ t: '沒關係，先拿去吃。', at: 'br big' }], art: at => big(`${at('slime', 'happy', -4, 190, 104)}${at('goblin', 'happy', 84, 176, 110)}${at('king', 'happy', 176, 20, 220)}${loaf(44, 180, .9)}${loaf(140, 168, .9)}`) }
  ] }, { grid: 'g3', panels: [
    { bg: 'red', cap: '後來，村子被勇者燒了。', art: at => wide(`${smoke(96, 84, 1.2)}${castle(130, 208, 1, true)}${at('guild', 'angry', 270, 50, 156)}`) },
    { cap: '吃過他麵包的，都跟著他走。', art: at => wide(`${floor(430, 190, '#fff')}${at('king', 'stern', 286, 40, 150)}${at('goblin', 'nervous', 196, 96, 96)}${at('slime', 'nervous', 108, 98, 94)}${at('skeleton', 'nervous', 20, 94, 96)}`) },
    { bg: 'sun', cap: '蓋了城，總要有人當魔王。', say: [{ t: '……一定要是我嗎？', at: 'br' }], art: at => wide(`${castle(330, 150, .9)}${at('king', 'nervous', 20, 36, 176)}`) }
  ] }],
    card: { who: 'mom', mood: 'nervous', text: '「他今天又把便當分給排隊的魔物了，自己餓肚子。你幫我勸勸他，好不好？」',
      left: { label: '這我勸不動', fx: { g: 1 }, stamp: 'neutral', after: '媽媽把便當盒蓋好：「三百年了，我也勸不動。」她留了一個便當給你，你省下一頓午餐。' },
      right: { label: '我想想辦法', fx: { g: -1, c: 1 }, stamp: 'ok', after: '你熬夜翻完所有條款。最後一頁有一欄叫「急難金」，從來沒有人填過。' } } },

  { title: '魔王的申請書', pages: [{ grid: 'g13', panels: [
    { bg: 'night', cap: '打烊以後，有人敲窗口。', art: () => wide(`${moon(58, 120, 24)}<rect x="140" y="52" width="150" height="170" fill="${Y}" stroke="#fff" stroke-width="5"/><path d="M170 222 V150 Q170 130 188 124 Q174 106 178 84 Q190 100 202 104 Q215 98 228 104 Q240 100 252 84 Q256 106 242 124 Q260 130 260 150 V222 Z" fill="${K}"/>`) },
    { say: [{ t: '本王來申請理賠。', at: 'tc' }], art: at => half(at('king', 'nervous', 22, 56, 160)) },
    { bg: 'sun', cap: '事由：金庫短少。', art: () => half(paper(105, 142, 1.5, -6)) },
    { bg: 'ray', say: [{ t: '錢都是本王拿的。', at: 'tl' }, { t: '照規定，該怎麼辦？', at: 'br big' }], art: at => big(`${at('king', 'sad', 90, 4, 280)}${back(60, 200, 1.1)}`) }
  ] }, { grid: 'g12', panels: [
    { cap: '你也拿出一張表。', art: () => svg(210, 290, paper(105, 178, 2, 6)) },
    { bg: 'sun', say: [{ t: '這一欄叫「急難金」。', at: 'tc' }], art: () => svg(210, 290, you(105, 138, 1.2)) },
    { bg: 'ray', say: [{ t: '填了它，就不用半夜', at: 'tl w' }, { t: '自己一個人去送了。', at: 'br big' }], art: at => svg(430, 430, `${at('king', 'shock', 120, 84, 300)}${back(76, 270, 1.3)}`) }
  ] }],
    card: { who: 'king', mood: 'nervous', text: '「所以蓋了這個章，以後就可以白天給？」', again: '「本王又來了。上次那張急難金的表……還在嗎？」',
      left: { label: '不行，先把錢還清', fx: {}, stamp: 'deny', after: '魔王把口袋翻出來，裡面只有麵包屑：「……本王下次再來。」' },
      right: { label: '可以。我蓋了', fx: {}, stamp: 'ok', after: '隔天金庫一枚都沒少，魔王也睡過頭了。他說週末有空，想再開一次麵包店。' } } }
];

// 決戰第三關改成這張：魔王去賣麵包了，窗口只剩你
const last = { who: 'hero', mood: 'angry', text: '「我終於打進來了！魔王在哪裡？」',
  left: { label: '號召投保魔物保衛魔王城', fx: {}, stamp: 'neutral' },
  right: { label: '他今天休假，在賣麵包', fx: {}, stamp: 'ok' } };

const finale = [
  { grid: 'g3', panels: [
    { bg: 'red', say: [{ t: '魔王也有休假？！', at: 'tr' }], art: at => wide(`${you(82, 46, 1.2)}${at('hero', 'shock', 240, 60, 150)}`) },
    { bg: 'sun', cap: '新手村口，新開的店。', say: [{ t: '請問，有看到魔王嗎？', at: 'br' }], art: at => wide(`${awning(430, -4, 46)}${at('king', 'nervous', 20, 58, 140)}${at('hero', 'angry', 152, 66, 130)}${floor(430, 190, '#fff')}`) },
    { say: [{ t: '……沒有。要不要吃麵包？', at: 'tr' }], art: at => wide(`${at('king', 'nervous', 8, 34, 176)}${loaf(216, 160, 1.5)}${at('hero', 'shock', 300, 96, 112)}`) }
  ] },
  { grid: 'g12', panels: [
    { cap: '他吃了三個。', say: [{ t: '明天還有嗎？', at: 'br' }], art: at => svg(210, 290, `${at('hero', 'happy', 16, 60, 170)}${loaf(50, 214, .8)}`) },
    { bg: 'sun', say: [{ t: '週末都有。', at: 'tc' }], art: at => svg(210, 290, `${at('king', 'proud', 18, 108, 180)}${loaf(164, 268, 1)}`) },
    { cap: '從此，週末沒有人攻城。', say: [{ t: '勇者都在排隊。', at: 'br big' }], art: at => svg(430, 430, `<rect width="430" height="430" fill="${Y}"/>${awning(430, -6, 84)}${at('king', 'happy', 0, 122, 190)}${at('hero', 'happy', 176, 160, 124)}${at('guild', 'happy', 264, 168, 118)}${at('isekai', 'happy', 346, 164, 118)}${floor(430, 292, '#fff')}${loaf(50, 276, 1)}${loaf(112, 276, 1)}`) }
  ] }
];
return { v: 2, chapters, last, finale };
})();
