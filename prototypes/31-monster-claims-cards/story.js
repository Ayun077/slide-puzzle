// 《魔物保險公司》主線「金庫每天少一枚金幣」：六章漫畫＋六張主線申請書＋真結局
// 第 n 章：年資到第 n 級、前一章的申請書蓋過章才解鎖；漫畫在兩局之間播，申請書在下一局第 2 天打烊前出現
// 因果（2026-12-19 重寫）：你蓋「不賠」的隔天就少一枚 → 被拒絕的魔物門口都多一枚 → 是魔王半夜送的
//   → 他從小不會拒絕人，麵包店就是這樣倒的，所以才找外地人來顧窗口 → 你幫他把「偷偷給」變成正式的急難金
//   → 他睡得著了，週末重開麵包店；勇者忙著排隊，週末沒人攻城
// 改動劇情順序或章數時 v 要加 1，舊存檔會從第一章重新播
window.DESK_STORY = (() => {
const { K, Y, R, L, page, coin, speed, floor, you, back, paper, book, tome, moon, vault, castle, smoke, loaf, awning, sword } = window.DESK_COMIC_KIT;
const pile = (x, y, n) => Array.from({ length: n }, (_, i) => coin(x, y - i * 11)).join('');
const piles = last => `${floor(430, 184)}${pile(240, 176, 7)}${pile(280, 176, 7)}${pile(320, 176, 7)}${pile(360, 176, last)}`;
const shade = `<path d="M58 220 V150 Q58 126 78 120 Q60 98 64 70 Q78 92 92 96 Q105 88 118 96 Q132 92 146 70 Q150 98 132 120 Q152 126 152 150 V220 Z" fill="${K}"/>`;
const door = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-44 0 V-92 Q0 -128 44 -92 V0 Z" fill="#b5793f" ${L}/><path d="M0 -110 V0" ${L}/><circle cx="14" cy="-46" r="5" fill="${K}"/></g>`;

const chapters = [
  { title: '少一枚', pages: [page({ grid: 'g3', panels: [
    { set: 'books', bg: 'sun', cap: '你來上班以後。', say: [{ t: '三個月來，帳第一次對得起來！', at: 'tr' }], art: at => `${at('accountant', 'happy', 8, 34, 176)}${piles(7)}` },
    { set: 'books', cap: '隔天早上。', say: [{ t: '奇怪，少了一枚金幣。', at: 'tr' }], art: at => `${at('accountant', 'nervous', 8, 34, 176)}${piles(6)}` },
    { set: 'books', bg: 'red', cap: '再隔天。', say: [{ t: '又少一枚！門鎖好好的！', at: 'tr' }], art: at => `${at('accountant', 'shock', 8, 34, 176)}${piles(5)}` }
  ] }), page({ grid: 'g12', panels: [
    { set: 'steel', say: [{ t: '金庫的鑰匙，只有我有。', at: 'tc' }], art: at => at('accountant', 'stern', 12, 104, 186) },
    { set: 'books', bg: 'sun', say: [{ t: '那不就是你？', at: 'tc' }], art: () => you(105, 138, 1.2) },
    { set: 'books', bg: 'red', say: [{ t: '所以我才睡不著啊！', at: 'br big' }], art: at => at('accountant', 'shock', 50, 40, 320) }
  ] })],
    card: { who: 'accountant', mood: 'nervous', text: '「我數了三遍，每天都是剛好少一枚。這件事要往上報嗎？」',
      left: { label: '先別報，我補上', fx: { g: -1 }, stamp: 'neutral', after: '你自己補了一枚。隔天早上，又是剛好少一枚。' },
      right: { label: '查清楚再報', fx: { c: 1, g: -1 }, stamp: 'ok', after: '會計骷髏搬來這個月的帳本，跟你從頭對起。宵夜你請。' } } },

  { title: '星期三沒有少', pages: [page({ grid: 'g13', panels: [
    { set: 'books', cap: '你們對了一整晚的帳。', say: [{ t: '每一筆都沒錯。', at: 'mr' }], art: at => `${at('accountant', 'sleepy', 20, 44, 166)}${tome(246, 188, 134, R)}${tome(258, 166, 112, '#fff')}${tome(242, 144, 134, Y)}${tome(262, 122, 104, '#fff')}` },
    { set: 'desk', bg: 'sun', say: [{ t: '星期一，少一枚。', at: 'tc' }], art: () => book(105, 142, 1.35, 1) },
    { set: 'desk', bg: 'sun', say: [{ t: '星期二，少一枚。', at: 'tc' }], art: () => book(105, 142, 1.35, 1) },
    { set: 'books', say: [{ t: '星期三……沒有少？', at: 'br big' }], art: at => `${at('accountant', 'nervous', 10, 16, 250)}${book(330, 110, 1.4)}` }
  ] }), page({ grid: 'g12', panels: [
    { set: 'books', bg: 'sun', say: [{ t: '星期三怎麼了？', at: 'tc' }], art: () => you(105, 138, 1.2) },
    { set: 'books', say: [{ t: '星期二來的，你全都賠了。', at: 'tc' }], art: at => at('accountant', 'stern', 12, 104, 186) },
    { set: 'books', bg: 'red', say: [{ t: '只要你蓋「不賠」，', at: 'tl w' }, { t: '隔天就會少一枚。', at: 'br big' }], art: at => `${at('accountant', 'shock', -6, 84, 250)}${paper(322, 170, 2, 8)}<g transform="rotate(-14 322 190)"><rect x="268" y="166" width="108" height="50" fill="none" stroke="${R}" stroke-width="8"/><path d="M290 178 L354 204 M354 178 L290 204" stroke="${R}" stroke-width="8" stroke-linecap="round"/></g>` }
  ] })],
    card: { who: 'imp', mood: 'smug', text: '「稽查處聽說金庫短少。這個月進城的新人，只有你一個。你有什麼要說的？」',
      left: { label: '申請書全部給你查', fx: { g: -1 }, stamp: 'ok', after: '小惡魔把你拒絕過的申請書排成一排，日期一張張對上了：「那要先問問，這些魔物後來怎麼了。」影印費算你的。' },
      right: { label: '給我一個星期', fx: { c: -1 }, stamp: 'neutral', after: '小惡魔看了看錶：「七天。第八天我帶手銬來。」排隊的保戶聽到手銬，走了一位。' } } },

  { title: '門口的金幣', pages: [page({ grid: 'g13', panels: [
    { set: 'village', cap: '你去找被你拒絕過的咪咪。', say: [{ t: '你怎麼跑來我家？', at: 'br' }], art: at => `${door(44, 210, .95)}${at('mimic', 'nervous', 72, 56, 140)}${back(350, 78, 1.1)}` },
    { set: 'village', bg: 'sun', say: [{ t: '門口那枚呢？', at: 'tc' }], art: () => `${door(60, 214, 1.15)}${coin(152, 190, -10, 2.2)}` },
    { set: 'cave', say: [{ t: '你不賠的隔天，就在那裡了。', at: 'tc' }], art: at => at('mimic', 'nervous', 24, 66, 160) },
    { set: 'village', bg: 'red', say: [{ t: '咦，我也有。', at: 'tl' }, { t: '我還以為是你放的。', at: 'br' }], art: at => `${at('skeleton', 'shock', 6, 96, 140)}${at('slime', 'shock', 146, 84, 130)}${at('boss', 'nervous', 264, 60, 160)}${coin(92, 250, 8, 1.4)}${coin(214, 228, -8, 1.4)}${coin(330, 238, 8, 1.4)}` }
  ] }), page({ grid: 'g12', panels: [
    { set: 'desk', cap: '金幣下面壓著紙條。', art: () => `${paper(105, 176, 1.7, -6)}${coin(126, 246, -10, 1.8)}` },
    { set: 'desk', bg: 'sun', cap: '每一張都寫：', say: [{ t: '「拿去修房子。別說出去。」', at: 'br' }], art: () => paper(105, 130, 1.5, 5) },
    { set: 'village', say: [{ t: '被我拒絕的，', at: 'tl' }, { t: '有人偷偷去補。', at: 'br big' }], art: () => you(215, 120, 2) }
  ] })],
    card: { who: 'mimic', mood: 'nervous', text: '「紙條我留著。寫字的人很用力，紙都戳破了。你要拿去查嗎？」',
      left: { label: '你收好就好', fx: { c: 1 }, stamp: 'neutral', after: '咪咪把紙條放進肚子最裡面：「那我告訴你，他都半夜來，走路很輕。可是他很大一隻。」' },
      right: { label: '借我比對筆跡', fx: { g: -1 }, stamp: 'ok', after: '你調出全城的公文，一張一張比。比到最後一張的簽名，你把紙條收進口袋，沒跟任何人說。' } } },

  { title: '半夜的金庫', pages: [page({ grid: 'g13', panels: [
    { set: 'plate', bg: 'night', cap: '半夜三點，你躲在金庫裡。', art: () => `${vault(214, 124, 1.15)}<rect x="28" y="140" width="112" height="80" fill="${R}" stroke="#fff" stroke-width="4"/><path d="M28 162 H140" stroke="#fff" stroke-width="4"/><rect x="36" y="146" width="96" height="13" fill="${K}"/><circle cx="72" cy="152" r="4.5" fill="#fff"/><circle cx="96" cy="152" r="4.5" fill="#fff"/>` },
    { set: 'steel', bg: 'sun', cap: '有人用備用鑰匙開門。', art: () => shade },
    { set: 'steel', cap: '他只拿一枚。', art: () => `<path d="M-10 220 L52 150 Q70 132 92 140 L128 152 Q140 160 128 168 L98 168 L150 176 Q160 188 146 194 L84 200 L60 220 Z" fill="#b49bd6" ${L}/>${coin(122, 118, -14, 2.8)}` },
    { set: 'steel', bg: 'ray', say: [{ t: '你怎麼還沒下班？', at: 'br big' }], art: at => `${at('king', 'nervous', 70, 0, 290)}${coin(66, 214, -12, 2)}` }
  ] }), page({ grid: 'g12', panels: [
    { set: 'hall', say: [{ t: '今天，你拒絕了史萊姆。', at: 'tc' }], art: at => at('king', 'sad', 8, 106, 194) },
    { set: 'cave', bg: 'sun', say: [{ t: '條款是沒寫錯。', at: 'tc' }, { t: '可是牠家真的漏水。', at: 'br', wb: '真的' }], art: at => `${at('slime', 'sad', 48, 88, 112)}<path d="M40 96 v14 M104 64 v14 M168 96 v14" stroke="#4a90d9" stroke-width="6" stroke-linecap="round"/>` },
    { set: 'night', bg: 'night', say: [{ t: '叫你說「不」的是我。', at: 'tl w' }, { t: '睡不著的也是我。', at: 'br big' }], art: at => `${moon(364, 70, 34)}${at('king', 'sad', 60, 100, 290)}` }
  ] })],
    card: { who: 'king', mood: 'nervous', text: '「昨晚的事，你打算怎麼辦？」',
      left: { label: '我什麼都沒看到', fx: { g: -1 }, stamp: 'neutral', after: '魔王點點頭，走了兩步又走回來：「史萊姆家的屋頂，你覺得一枚夠嗎？」隔天，金庫少了兩枚。' },
      right: { label: '那是保戶的錢', fx: { c: 1 }, stamp: 'ok', after: '魔王很久沒說話：「你說得對。可是他們來找本王的時候，本王真的說不出口。」' } } },

  { title: '倒掉的麵包店', pages: [page({ grid: 'g13', panels: [
    { set: 'counter', cap: '魔王的媽媽來送便當。', say: [{ t: '他從小就不會拒絕人。', at: 'mr' }], art: at => `${at('mom', 'happy', 6, 44, 166)}${floor(430, 194, '#fff')}${loaf(310, 176, 1.3)}` },
    { set: 'bakery', bg: 'sun', cap: '三百年前，他開過麵包店。', art: at => `${at('king', 'happy', 34, 66, 140)}${loaf(150, 190, 1.1)}` },
    { set: 'bakery', say: [{ t: '今天沒帶錢……', at: 'tc' }], art: at => `${at('slime', 'sad', 6, 92, 110)}${at('goblin', 'sad', 100, 84, 112)}` },
    { set: 'bakery', cap: '三個月就倒了。', say: [{ t: '沒關係，先拿去吃。', at: 'br big' }], art: at => `${at('slime', 'happy', -14, 160, 104)}${at('goblin', 'happy', 70, 146, 110)}${at('king', 'happy', 176, 20, 220)}${loaf(36, 148, .9)}${loaf(126, 134, .9)}` }
  ] }), page({ grid: 'g3', panels: [
    { set: 'hills', bg: 'red', cap: '後來，村子被勇者燒了。', art: at => `${smoke(96, 84, 1.2)}${castle(130, 208, 1, true)}${at('guild', 'angry', 270, 50, 156)}` },
    { set: 'hills', cap: '吃過他麵包的，都跟著他走。', art: at => `${floor(430, 190, '#fff')}${at('king', 'stern', 286, 40, 150)}${at('goblin', 'nervous', 196, 96, 96)}${at('slime', 'nervous', 108, 98, 94)}${at('skeleton', 'nervous', 20, 94, 96)}` },
    { set: 'hills', bg: 'sun', cap: '蓋了城，總要有人當魔王。', say: [{ t: '……一定要是我嗎？', at: 'br' }], art: at => `${castle(330, 150, .9)}${at('king', 'nervous', 20, 36, 176)}` }
  ] })],
    card: { who: 'mom', mood: 'nervous', text: '「他今天又把便當分給排隊的魔物了，自己餓肚子。你幫我勸勸他，好不好？」',
      left: { label: '這我勸不動', fx: { g: 1 }, stamp: 'neutral', after: '媽媽把便當盒蓋好：「三百年了，我也勸不動。」她留了一個便當給你，你省下一頓午餐。' },
      right: { label: '我想想辦法', fx: { g: -1, c: 1 }, stamp: 'ok', after: '你熬夜翻完所有條款。最後一頁有一欄叫「急難金」，從來沒有人填過。' } } },

  { title: '魔王的申請書', pages: [page({ grid: 'g13', panels: [
    { set: 'counter', bg: 'night', cap: '打烊以後，有人敲窗口。', art: () => `<rect x="140" y="52" width="150" height="170" fill="${Y}" stroke="#fff" stroke-width="5"/><path d="M170 222 V150 Q170 130 188 124 Q174 106 178 84 Q190 100 202 104 Q215 98 228 104 Q240 100 252 84 Q256 106 242 124 Q260 130 260 150 V222 Z" fill="${K}"/>` },
    { set: 'counter', say: [{ t: '本王來申請理賠。', at: 'tc' }], art: at => at('king', 'nervous', 22, 56, 160) },
    { set: 'desk', bg: 'sun', cap: '事由：金庫短少。', art: () => paper(105, 142, 1.5, -6) },
    { set: 'counter', bg: 'ray', say: [{ t: '錢都是本王拿的。', at: 'tl' }, { t: '照規定，該怎麼辦？', at: 'br big' }], art: at => `${at('king', 'sad', 90, 4, 280)}${back(60, 200, 1.1)}` }
  ] }), page({ grid: 'g12', panels: [
    { set: 'desk', cap: '你也拿出一張表。', art: () => paper(105, 178, 2, 6) },
    { set: 'counter', bg: 'sun', say: [{ t: '這一欄叫「急難金」。', at: 'tc' }], art: () => you(105, 138, 1.2) },
    { set: 'counter', bg: 'ray', say: [{ t: '填了它，就不用半夜', at: 'tl w' }, { t: '自己一個人去送了。', at: 'br big' }], art: at => `${at('king', 'shock', 120, 84, 300)}${back(76, 270, 1.3)}` }
  ] })],
    card: { who: 'king', mood: 'nervous', text: '「所以蓋了這個章，以後就可以白天給？」', again: '「本王又來了。上次那張急難金的表……還在嗎？」',
      left: { label: '不行，先把錢還清', fx: {}, stamp: 'deny', after: '魔王把口袋翻出來，裡面只有麵包屑：「……本王下次再來。」' },
      right: { label: '可以。我蓋了', fx: {}, stamp: 'ok', after: '隔天金庫一枚都沒少，魔王也睡過頭了。他說週末有空，想再開一次麵包店。' } } }
];

// 決戰第三關改成這張：魔王去賣麵包了，窗口只剩你
const last = { who: 'hero', mood: 'angry', text: '「我終於打進來了！魔王在哪裡？」',
  left: { label: '號召投保魔物保衛魔王城', fx: {}, stamp: 'neutral' },
  right: { label: '他今天休假，在賣麵包', fx: {}, stamp: 'ok' } };

const finale = [
  page({ grid: 'g3', panels: [
    { set: 'counter', bg: 'red', say: [{ t: '魔王也有休假？！', at: 'tr' }], art: at => `${you(82, 46, 1.2)}${at('hero', 'shock', 240, 60, 150)}` },
    { set: 'village', bg: 'sun', cap: '新手村口，新開的店。', say: [{ t: '請問，有看到魔王嗎？', at: 'mr' }], art: at => `${awning(430, -4, 46)}${at('king', 'nervous', 20, 58, 140)}${at('hero', 'angry', 148, 92, 104)}${floor(430, 190, '#fff')}` },
    { set: 'bakery', say: [{ t: '……沒有。要不要吃麵包？', at: 'tr' }], art: at => `${at('king', 'nervous', 8, 34, 176)}${loaf(216, 160, 1.5)}${at('hero', 'shock', 300, 96, 112)}` }
  ] }),
  page({ grid: 'g12', panels: [
    { set: 'village', cap: '他吃了三個。', say: [{ t: '明天還有嗎？', at: 'br' }], art: at => `${at('hero', 'happy', 16, 60, 170)}${loaf(50, 214, .8)}` },
    { set: 'bakery', bg: 'sun', say: [{ t: '週末都有。', at: 'tc' }], art: at => `${at('king', 'proud', 18, 108, 180)}${loaf(164, 268, 1)}` },
    { set: 'village', cap: '從此，週末沒有人攻城。', say: [{ t: '勇者都在排隊。', at: 'br big' }], art: at => `<rect x="-40" y="30" width="510" height="400" fill="${Y}"/><g transform="translate(-30 0)">${awning(490, 24, 76)}</g>${at('king', 'happy', 0, 150, 190)}${at('hero', 'happy', 176, 188, 124)}${at('guild', 'happy', 256, 196, 118)}${at('isekai', 'happy', 330, 192, 118)}${floor(430, 320, '#fff')}<path d="M-60 338 H490" stroke="${R}" stroke-width="8"/>${loaf(46, 304, 1)}${loaf(110, 304, 1)}` }
  ] })
];
// 第二部「魔王的弱點」（2026-12-25）：看過真結局才開始，三章，每過一局播一章；接在六章後面，存檔的 seen／done 繼續往上數（7～9），v 不用加
// 因果：麵包店開張後沒人去打魔王 → 公會派小布來查 → 小布發現他的弱點是不會說「不」→ 公會知道後不帶劍，改用「要」的
//   → 要到整座城的時候，魔王為了後面那些魔物，三百年來第一次說「不行」
const sequel = [
  { title: '沒人接的任務', pages: [page({ grid: 'g3', panels: [
    { set: 'bakery', bg: 'sun', cap: '麵包店開張一個月。', say: [{ t: '今天也賣完了。', at: 'tr' }], art: at => `${at('king', 'happy', 8, 34, 176)}${at('hero', 'happy', 236, 92, 116)}${at('isekai', 'happy', 326, 92, 116)}` },
    { set: 'village', bg: 'red', cap: '公會的任務板。', say: [{ t: '除了總攻擊，沒人去打魔王？！', at: 'tr' }], art: at => `${at('guild', 'stern', 8, 34, 176)}${paper(262, 146, 1.1, -6)}${paper(346, 150, 1.1, 5)}` },
    { set: 'village', say: [{ t: '小布，你去查清楚！', at: 'tl' }, { t: '我嗎？', at: 'mr' }], art: at => `${at('guild', 'stern', 6, 50, 160)}${at('rookie', 'shock', 250, 66, 144)}` }
  ] }), page({ grid: 'g12', panels: [
    { set: 'counter', cap: '三天後。', say: [{ t: '請問，這裡是魔王城嗎？', at: 'br' }], art: at => at('rookie', 'nervous', 24, 44, 164) },
    { set: 'counter', bg: 'sun', say: [{ t: '對。你有預約嗎？', at: 'tc' }], art: () => you(105, 138, 1.2) },
    { set: 'counter', say: [{ t: '沒有。', at: 'tl' }, { t: '可以先借我坐一下嗎？', at: 'br big' }], art: at => `${at('rookie', 'teary', 40, 84, 290)}` }
  ] })],
    card: { who: 'rookie', mood: 'nervous', text: '「公會叫我來查，為什麼大家平常都不打魔王了。我可以在你旁邊坐幾天嗎？」',
      left: { label: '椅子在那邊', fx: { g: -1 }, stamp: 'ok', after: '椅子是你買的。小布坐下來，腳碰不到地，劍靠在牆上，一直滑下去。' },
      right: { label: '順便幫忙發號碼牌', fx: { c: 1, g: -1 }, stamp: 'ok', after: '小布發得很認真，還會問每一位「你哪裡痛」。午餐你請。' } } },

  { title: '他不會說不', pages: [page({ grid: 'g13', panels: [
    { set: 'counter', cap: '小布在窗口坐了三天。', say: [{ t: '魔物也會排隊耶。', at: 'tr' }], art: at => `${at('rookie', 'happy', 4, 50, 156)}${at('medusa', 'happy', 176, 88, 118)}${at('cerberus', 'happy', 296, 84, 124)}` },
    { set: 'desk', bg: 'sun', cap: '她寄了第一份報告。', art: () => paper(105, 142, 1.5, -6) },
    { set: 'village', bg: 'red', say: [{ t: '全在寫午餐！', at: 'tc' }], art: at => at('guild', 'stern', 22, 62, 160) },
    { set: 'village', bg: 'red', say: [{ t: '魔王一定有弱點，', at: 'tl w' }, { t: '給我找出來！', at: 'br big' }], art: at => at('guild', 'stern', 70, 20, 280) }
  ] }), page({ grid: 'g12', panels: [
    { set: 'hall', say: [{ t: '還沒吃吧？這個給你。', at: 'tc' }], art: at => `${at('king', 'happy', 10, 104, 180)}${loaf(158, 264, 1.1)}` },
    { set: 'hall', bg: 'sun', say: [{ t: '會冷嗎？披風也給你。', at: 'tc' }], art: at => at('king', 'nervous', 14, 104, 180) },
    { set: 'hall', say: [{ t: '我知道他的弱點了。', at: 'tl' }, { t: '他不會說「不」。', at: 'br big' }], art: at => `${at('rookie', 'shock', 60, 90, 280)}` }
  ] })],
    card: { who: 'rookie', mood: 'sad', text: '「我找到魔王的弱點了，可是我不想害他。公會明天就要報告，我該寫嗎？」',
      left: { label: '先別寫', fx: { c: 1, g: -1 }, stamp: 'neutral', after: '小布交了白紙。公會長問她是不是知道什麼，她不會說謊，一問就全說了。' },
      right: { label: '照實寫吧', fx: { g: -1 }, stamp: 'ok', after: '小布只寫了一句：「他不會說不。」公會長看完，叫大家明天不用帶劍。' } } },

  { title: '三百年來第一次', pages: [page({ grid: 'g13', panels: [
    { set: 'hall', cap: '勇者來了，都沒帶劍。', say: [{ t: '聽說跟你要，你都給？', at: 'mr' }], art: at => `${at('king', 'nervous', 6, 50, 160)}${at('isekai', 'smug', 196, 92, 116)}${at('guild', 'smug', 304, 84, 124)}` },
    { set: 'hall', bg: 'sun', say: [{ t: '金庫的鑰匙給我。', at: 'tc' }, { t: '……好。', at: 'br' }], art: at => at('king', 'nervous', 22, 52, 146) },
    { set: 'hall', bg: 'sun', say: [{ t: '王座也給我。', at: 'tc' }, { t: '……好。', at: 'br' }], art: at => at('king', 'sad', 22, 52, 146) },
    { set: 'hall', bg: 'red', say: [{ t: '那，整座城', at: 'tl w' }, { t: '也給我們吧。', at: 'br big' }], art: at => at('guild', 'smug', 70, 20, 280) }
  ] }), page({ grid: 'g12', panels: [
    { set: 'hall', cap: '魔王回頭看了一眼。', art: at => `${at('mummy', 'nervous', 58, 60, 104)}${at('slime', 'nervous', -4, 156, 110)}${at('skeleton', 'nervous', 102, 156, 110)}` },
    { set: 'hall', bg: 'sun', say: [{ t: '我去幫他說！', at: 'tc' }, { t: '等一下。', at: 'br' }], art: at => `${back(56, 150, 1)}${at('rookie', 'nervous', 88, 112, 120)}` },
    { set: 'hall', bg: 'ray', say: [{ t: '不行。', at: 'tl big' }, { t: '大家都住在這裡。', at: 'br big' }], art: at => at('king', 'stern', 60, 84, 300) }
  ] })],
    card: { who: 'king', mood: 'nervous', text: '「本王剛剛說了『不行』。……他們會不會生氣？」',
      left: { label: '會，過幾天就好', fx: { c: 1, g: -1 }, stamp: 'ok', after: '第三天，勇者把鑰匙和王座都還回來，順便買了麵包。小布的報告改了一行：「弱點：沒有了。」' },
      right: { label: '我每天都在說', fx: { c: 1, g: -1 }, stamp: 'ok', after: '魔王想了一下，說你辛苦了。隔天你桌上多了一個麵包。小布的報告改了一行：「弱點：沒有了。」' } } }
];

return { v: 2, chapters, sequel, last, finale };
})();
