// 《魔物保險公司：理賠窗口》外圍系統資料（人事檔案室）
// 純資料、繁中原文；game.js 用 L() 翻譯後使用。i18n/extract.js 會一起收字串。
// - AFTER：保戶檔案櫃的後日談（每位角色一則）
// - CAREER：跨局職級（年資門檻、解鎖內容）
// - RANK_RELICS／RANK_IDS／RANK_ARCS：隨職級解鎖的小物、身份、事件
// - MAIL：魔王來函（每天一封小任務）
// - DECOR：辦公桌布置（年終獎金購買）
// - HOLIDAYS：節慶限定卡池與限定頭版
window.DESK_OFFICE = (() => {
const AFTER = {
  mimic: '咪咪後來去牙醫診所當候診椅。被打開的次數沒變，但現在有人付掛號費。',
  mimicUnion: '工會爭取到「開箱前請先敲門」的告示牌。冒險者敲完門，照樣打開。',
  slime: '史萊姆一家搬到草皮比較耐踩的地城。家族從 4 隻分裂成 31 隻，戶口名簿重印了三次。',
  boss: '骷髏將軍把被打爛的房間照片集結出版，書名叫《本月第 4 次》，在新手村賣得很好。',
  dragon: '巴洛斯找回了那 3 枚最喜歡的金幣，放進保險箱，然後把保險箱的鑰匙吞了。',
  tavern: '酒館推出「隱藏寶箱特調」，冒險者要先付錢才能打開杯蓋。',
  vampire: '伯爵改裝了遙控電動窗簾。勇者現在進門會先找遙控器。',
  treant: '老橡身上的刻字被登錄為魔界文化資產。勇者想再刻，要先填申請表。',
  ghost: '幽靈小姐搬進新房子。房東看不到她，所以一直沒收房租。',
  trapper: '工匠把陷阱洞改成真的電梯，按次收費。寶物庫的營收反而變高了。',
  mom: '魔王的媽媽每週來窗口一次，說是查保單，其實是送便當。',
  guild: '公會開了「被骷髏將軍打倒後的心理輔導」課程，報名人數比打怪的還多。',
  hero: '阿爾文到現在還在讀他的理賠回函。讀到第 3 頁就會睡著。',
  king: '魔王的辦公桌多了一個抽屜，專門放你寫的報告。抽屜沒有鑰匙孔。',
  imp: '小惡魔的稽查報告寫了 66 頁，結論只有一句：「點心沒收。」',
  gargoyle: '石像鬼頭上的鳥巢孵出九隻鴿子。牠現在是城裡最受歡迎的雕像。',
  box: '普通的箱子在身上貼了「我不是寶箱怪」。勇者看了，更確定要砍三刀。',
  skeleton: '骷髏小兵買了復活快速通關卡，被打倒後只要排 20 分鐘。',
  mirror: '魔鏡把勇者練台詞的錄音賣給吟遊詩人，版稅比理賠金還高。',
  fireslime: '火焰史萊姆戴上防噴嚏口罩。木橋重建了，這次是石頭做的。',
  goblin: '迷路的哥布林在新手村開了糖果店。還是常常找不到回家的路，但已經不在意了。',
  intern: '實習生學會歸檔以後，再也沒吃過文件。只吃過一次訂書機。',
  reporter: '記者把你的訪談寫成週末專欄〈窗口裡的人〉。配圖是一顆印章。',
  isekai: '轉生勇者的業績連續三個月第一名。他說前世也是做這個，只是那邊的客戶比較少噴火。',
  tour: '地城一日遊推出夜間行程，最受歡迎的景點是你的理賠窗口。',
  union: '工會和魔王城簽了勞資協議：週末不攻城，國定假日加倍。',
  mayor: '村長把勇者祭的攤位費拿去修路，路一直通到魔王城門口。這件事他還沒想清楚。',
  accountant: '會計骷髏終於把帳本的洞補起來了，用的是另一本帳本。',
  chef: '員工餐廳的史萊姆果凍成了招牌菜。史萊姆一家要求分紅。',
  bard: '吟遊詩人的新歌〈駁回之章〉在酒館點播率第一。副歌只有蓋章聲。',
  merchant: '商人轉行賣「真的是空的」寶箱，標榜童叟無欺。銷量很差。',
  heroMom: '勇者的媽媽每個月準時繳保費，附一張紙條：「請多照顧我兒子，他常忘記帶傷藥。」'
};

// 跨局職級：每局結算累積年資
const CAREER = [
  { xp: 0, title: '新進理賠員', gain: '' },
  { xp: 3, title: '窗口熟手', gain: '小物「純金鑲鑽大印章」「魔界八卦佈告欄」加入配給' },
  { xp: 8, title: '資深專員', gain: '假履歷「資深老鳥」・小物「黃金搖鈴」加入配給' },
  { xp: 15, title: '理賠組長', gain: '新事件「年度人事考核」・小物「史萊姆王冠」加入配給' },
  { xp: 24, title: '分部經理', gain: '假履歷「分部經理」' },
  { xp: 36, title: '魔王特助', gain: '新事件「魔王的特助」・布置「魔王紫檯燈」' }
];
const RANK_RELICS = { goldStamp: 1, memeBoard: 1, vipBell: 2, slimeCrown: 3 };

const RANK_IDS = [
  { id: 'veteran', rank: 2, name: '資深老鳥', desc: '看過大風大浪：週末配給小物多 1 個選項；被挖角過：初始現金 −1。', fx: { g: -1 } },
  { id: 'manager', rank: 4, name: '分部經理', desc: '帶著舊辦公桌上任：到職自帶 1 件隨機小物；保戶跟著舊分部走了：保戶 −1。', fx: { c: -1 } }
];

// 隨職級解鎖的事件故事線（格式同 events.js）
const RANK_ARCS = [
  { id: 'review', who: 'imp', rank: 3, nodes: {
    start: { mood: 'smug', text: '「年度人事考核。你的檔案厚度排全城第三，想升組長還差一封推薦信。」',
      left: { label: '自己寫一封', fx: { g: -1 }, after: '小惡魔一眼認出你的筆跡，在推薦信上蓋了「可疑」。補件手續費自付。', next: 'bonus' },
      right: { label: '請咪咪幫忙寫', fx: { c: 1, t: 1 }, after: '咪咪寫了三頁，第三頁被牠吃掉了。冒險者聽說寶箱怪會寫字，跑來看熱鬧。', next: 'bonus' } },
    bonus: { who: 'accountant', mood: 'nervous', text: '「考核通過了。年終獎金……帳本的洞又變大了，只能發一半，另一半用『魔王親筆感謝狀』抵。」',
      left: { label: '我要現金', fx: { g: 2, c: -1 }, after: '會計骷髏把自己的金牙拔下來給你。保戶聽說公司連金牙都拿出來發，有一位退保了。', next: null },
      right: { label: '感謝狀就好', fx: { g: -1, t: -1 }, after: '你把感謝狀裱框掛在窗口。勇者看到魔王的簽名，以為這裡重兵駐守，繞道走了。裱框費自付。', next: null } }
  } },
  { id: 'aide', who: 'king', rank: 5, nodes: {
    start: { mood: 'stern', text: '「本王缺一個特助。工作內容：幫本王蓋章、擋勇者、陪媽媽聊天。你考慮一下。」',
      left: { label: '我比較喜歡窗口', fx: { g: -1 }, after: '魔王沉默了三秒：「也好，窗口比較需要你。」他把你這個月的加給收回去了。', next: null },
      right: { label: '兼任，薪水領兩份', fx: { g: 2, t: 1 }, after: '你開始兩邊跑。窗口沒人的時候，有個勇者溜進來填了一張理賠申請書。', next: 'dark' } },
    dark: { who: 'mom', mood: 'happy', text: '「你就是新來的特助？我兒子小時候很怕黑，現在還是。這件事請保密，然後幫他保個『怕黑險』。」',
      left: { label: '我會保密的', fx: { c: -1 }, after: '媽媽有點失望：「保密跟投保是兩回事啊。」保戶聽說連魔王的媽媽都被拒，有一位退保了。', next: null },
      right: { label: '承保，從特助薪水扣', fx: { g: -1, c: 1, t: -1 }, after: '魔王城每條走廊都裝了夜燈。勇者以為城裡在辦燈會，決定改天再來。', next: null } }
  } }
];

// 魔王來函：每天一封；任何一局達成就能領
const MAIL = [
  { id: 'm_fraud', task: '一局識破 2 件詐保', text: '最近冒名理賠的太多了。抓兩個給本王看。' },
  { id: 'm_clause', task: '一局蓋 1 次法務藍章', text: '條款不是印來裝飾的。用。' },
  { id: 'm_survive', task: '撐到結局，不被開除', text: '本王不想再看到人事異動的公告。撐到最後。' },
  { id: 'm_clients', task: '結局時保戶 8 位以上', text: '保戶太少，城門口顯得冷清。結算時給本王看到 8 位。' },
  { id: 'm_calm', task: '不被開除，結局時勇者 3 以下', text: '勇者的事你處理一下。結算時壓在 3 以下。' },
  { id: 'm_order', task: '達成 1 次魔王指令', text: '上週的指令，有人當耳邊風。你不會吧。' },
  { id: 'm_learn', task: '一局學會 3 條條款', text: '法務部說新人都不讀條款。讀三條給他們看。' },
  { id: 'm_arcs', task: '一局走完 2 條故事線', text: '事情要辦完，不要辦一半。完整結案兩件。' },
  { id: 'm_project', task: '讓 1 項重點專案成案', text: '本王需要一點好消息。辦成一件大事。' },
  { id: 'm_daily', task: '完成今日特勤', text: '今天的特勤，本王會親自看結果。' },
  { id: 'm_gentle', task: '不被開除，一局駁回不超過 3 次', text: '保護會又來投訴了。這週少蓋幾個駁回章。' },
  { id: 'm_reserve', task: '不被開除，結局時現金剩 10 以上', text: '金庫要有存糧。別把最後一枚都花掉。' }
];

// 辦公桌布置：每類第一件是預設（免費）；pro＝豪華版限定；rank＝職級解鎖
const DECOR_CATS = { stamp: '印章與印泥', paper: '申請書紙張', lamp: '檯燈' };
const DECOR = [
  { id: 's_square', cat: 'stamp', name: '方形公文章', price: 0, desc: '總務處標準配發。' },
  { id: 's_round', fan: 'slime', cat: 'stamp', name: '圓角私章', price: 60, desc: '蓋起來比較像在簽名。' },
  { id: 's_oval', fan: 'boss', cat: 'stamp', name: '橢圓官印', price: 90, desc: '魔王城正式公文才用的款式。' },
  { id: 's_wax', fan: 'mimic', cat: 'stamp', name: '火漆封印', price: 120, desc: '蓋下去會聞到一股燒焦的蠟味。' },
  { id: 's_seal', fan: 'trapper', cat: 'stamp', name: '魔王璽印', price: 0, pro: true, desc: '雙框金邊，蓋下去連魔王都要多看一眼。' },
  { id: 's_spring', fan: 'fireslime', cat: 'stamp', name: '春字斗方章', price: 0, set: 'lunar', desc: '菱形大章，蓋下去像貼春聯。' },
  { id: 'i_faded', fan: 'skeleton', cat: 'stamp', name: '褪色舊印泥', price: 60, desc: '斑駁得像三百年前蓋的。' },
  { id: 'i_gold', fan: 'dragon', cat: 'stamp', name: '金粉印泥', price: 90, desc: '每一個駁回都閃閃發亮。' },
  { id: 'i_glow', fan: 'ghost', cat: 'stamp', name: '夜光印泥', price: 0, pro: true, desc: '關燈也看得見誰被駁回。' },
  { id: 'i_holly', fan: 'box', cat: 'stamp', name: '冬青紅綠印泥', price: 0, set: 'xmas', desc: '紅綠相間，連駁回都有過節的味道。' },
  { id: 'p_cream', cat: 'paper', name: '米黃申請書', price: 0, desc: '總務處標準配發。' },
  { id: 'p_ledger', fan: 'trapper', cat: 'paper', name: '藍線帳冊紙', price: 60, desc: '會計骷髏最愛的紙。' },
  { id: 'p_vellum', fan: 'treant', cat: 'paper', name: '羊皮紙', price: 90, desc: '據說是某隻不願具名的羊捐的。' },
  { id: 'p_black', fan: 'gargoyle', cat: 'paper', name: '魔界黑函', price: 0, pro: true, desc: '黑底金框，收到的魔物都會先抖一下。' },
  { id: 'p_xmas', fan: 'mimic', cat: 'paper', name: '聖誕包裝紙', price: 0, set: 'xmas', desc: '每張申請書都像禮物，寶箱怪看了很不是滋味。' },
  { id: 'p_pumpkin', fan: 'ghost', cat: 'paper', name: '南瓜燈籠紙', price: 0, set: 'halloween', desc: '橘底黑紋，幽靈小姐說這是她最上相的背景。' },
  { id: 'p_red', fan: 'tavern', cat: 'paper', name: '紅紙灑金', price: 0, set: 'lunar', desc: '大紅灑金，駁回也要喜氣洋洋。' },
  { id: 'l_warm', cat: 'lamp', name: '暖黃檯燈', price: 0, desc: '總務處標準配發。' },
  { id: 'l_moon', fan: 'goblin', cat: 'lamp', name: '月光藍檯燈', price: 60, desc: '加班到深夜的顏色。' },
  { id: 'l_candle', fan: 'vampire', cat: 'lamp', name: '燭台', price: 90, desc: '風一吹，申請書上的字就會跳舞。' },
  { id: 'l_king', fan: 'boss', cat: 'lamp', name: '魔王紫檯燈', price: 150, rank: 5, desc: '魔王特助專用。照到的地方都很有威嚴。' },
  { id: 'l_crystal', fan: 'mirror', cat: 'lamp', name: '水晶吊燈', price: 0, pro: true, desc: '從王座廳拆下來的。光一晃，申請書上全是彩虹。' },
  { id: 'l_jack', fan: 'fireslime', cat: 'lamp', name: '南瓜燈', price: 0, set: 'halloween', desc: '橘光從南瓜眼睛裡透出來，照得申請書陰森森的。' }
];
// 節慶布置組：節慶期間才上架（跟節慶卡池同時），買下永久保留；Play 內購商品 ID 是 set_<id>
const DECOR_SETS = {
  xmas: { name: '聖誕布置組', price: 'NT$30' },
  halloween: { name: '萬聖布置組', price: 'NT$30' },
  lunar: { name: '新春布置組', price: 'NT$30' }
};

// 節慶限定：日期區間（月-日，含頭尾）內，每局把 1 條事件換成節慶故事線，第 1 週早報改成節慶頭條，結局頭版加印特刊
const HOLIDAYS = [
  { id: 'xmas', from: '12-08', to: '12-31', name: '魔界聖誕節', band: '聖誕特刊',
    news: { id: 'hol_xmas', kicker: '節慶', head: '魔界聖誕節　寶箱怪全數綁上蝴蝶結', lede: '城裡到處掛滿聖誕襪，寶箱怪被當成禮物盒，從早被拆到晚。', body: '每天保費 +1，但週一勇者 +1。', mod: { incomeBonus: 1, mondayT: 1 }, pics: ['mimic:happy', 'king:stern'], props: ['ribbon'], bg: 'castle', snow: true, cap: '魔王在王座旁掛起聖誕襪。' },
    arcs: [
      { id: 'xmasGift', who: 'mimic', nodes: {
        start: { mood: 'sad', text: '「聖誕節到了，大家都把我當成禮物盒。今天被拆了 60 次，還有人在我頭上綁蝴蝶結。申請精神損失。」',
          left: { label: '節日氣氛，忍一下', fx: { c: -1 }, after: '咪咪把蝴蝶結咬斷，整晚背對窗口生悶氣，隔天退保了。', next: null },
          right: { label: '賠緞帶清除費', fx: { g: -2, c: 1 }, learn: 'K3', after: '咪咪拿理賠金買了更大的蝴蝶結：「既然要被拆，至少拆得有面子。」', next: 'swap' },
          clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '咪咪看了看條款，把蝴蝶結默默收進嘴裡。', next: 'swap' } },
        swap: { who: 'mimicUnion', mood: 'happy', text: '「工會要在城裡辦交換禮物大會，全體寶箱怪扮成禮物盒站崗。保險公司承不承保『被拆險』？」',
          left: { label: '風險太高，婉拒', fx: { c: -1 }, after: '寶箱怪們自己辦了，被拆得很開心，但理賠的時候才發現沒人保。', next: null },
          right: { label: '承保，按次計價', fx: { c: 2, t: 1 }, after: '冒險者聽說城裡在發免費禮物，扛著雪橇來排隊。', next: null } }
      } },
      { id: 'xmasSock', who: 'king', nodes: {
        start: { mood: 'stern', text: '「媽媽堅持在王座旁掛聖誕襪，說會有人從煙囪進來。……勇者會不會也從煙囪進來？」',
          left: { label: '把煙囪封死', fx: { g: -1, t: -1 }, after: '煙囪封死了，整座城堡的暖氣也跟著封死了。工程費自己付。', next: 'wish' },
          right: { label: '投保「煙囪入侵險」', fx: { g: -2, c: 1 }, after: '勇者沒來，聖誕老人來了，被骷髏衛兵當成入侵者扣在地牢。', next: 'wish' } },
        wish: { who: 'mom', mood: 'happy', text: '「我兒子每年都寫信給聖誕老人。今年他許願『勇者不要來』。保險公司能不能幫他實現？」',
          left: { label: '這不在承保範圍', stamp: 'deny', fx: { c: -1 }, after: '媽媽把信收回圍裙口袋：「那我自己織一件刀槍不入的毛衣給他。」保戶覺得窗口太冷淡，有一位退保。', next: null },
          right: { label: '全城加班站崗', fx: { g: -2, t: -2 }, after: '全城魔物輪班站崗到天亮。魔王醒來，在襪子裡找到一張「勇者 −2」的收據。', next: null } }
      } }
    ] },
  { id: 'halloween', from: '10-17', to: '11-07', name: '萬聖夜', band: '萬聖夜特刊',
    news: { id: 'hol_halloween', kicker: '節慶', head: '萬聖夜　新手村滿街都是假魔物', lede: '冒險者忙著變裝討糖，真正的魔物混在裡面也沒人發現。', body: '突襲門檻提高 1 點，但讓保戶減少的選項多減 1。', mod: { raidOffset: -1, denyExtra: 1 }, pics: ['ghost:smug', 'vampire:angry'], bg: 'village', cap: '幽靈小姐（左）表示自己沒有變裝。' },
    arcs: [
      { id: 'hallowGhost', who: 'ghost', nodes: {
        start: { mood: 'sad', text: '「萬聖夜有小孩扮成幽靈來討糖，把我當成同學，拉著我挨家挨戶走了一整晚。真的幽靈很沒面子，申請精神損失。」',
          left: { label: '至少拿到很多糖', fx: { c: -1 }, after: '糖果全部穿過她的手掉在地上，一顆都沒吃到。她氣得退保了。', next: null },
          right: { label: '賠尊嚴修復費', fx: { g: -1, c: 1 }, learn: 'K3', after: '她用理賠金訂做了一件「我是真的」背心。小孩們說扮得很逼真。', next: 'house' },
          clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '幽靈小姐嘆了口氣，飄回走廊：「白紙黑字，連鬼都怕。」', next: 'house' } },
        house: { who: 'mayor', mood: 'nervous', text: '「新手村想辦鬼屋，想跟貴公司借幾位真的魔物當工作人員。萬一嚇壞冒險者，算誰的？」',
          left: { label: '魔物不是道具', stamp: 'deny', fx: { t: 1 }, after: '村長只好自己扮殭屍。冒險者覺得太無聊，決定去真的地城找刺激。', next: null },
          right: { label: '借，但要投保', fx: { g: 2, t: 1 }, after: '鬼屋大排長龍，三位冒險者嚇到當場轉職成牧師。保費入帳，但其他冒險者聽說地城更刺激。', next: null } }
      } },
      { id: 'hallowVamp', who: 'vampire', nodes: {
        start: { mood: 'angry', text: '「新手村流行扮吸血鬼，滿街都是我的盜版。我去買番茄汁，店員還說『你扮得好像喔』。」',
          left: { label: '這是一種肯定', fx: { c: -1 }, after: '伯爵把披風翻過來穿，宣布今年改扮狼人，順便退保。', next: null },
          right: { label: '替伯爵申請肖像權', fx: { g: -2, c: 1, t: -1 }, after: '肖像權通過了。每賣一件披風，伯爵抽一成。勇者們忙著排隊試穿，沒空出門。', next: null } }
      } }
    ] },
  { id: 'lunar', from: '01-20', to: '02-20', name: '魔界新春', band: '新春特刊',
    news: { id: 'hol_lunar', kicker: '節慶', head: '魔界新春　勇者挨家挨戶討紅包', lede: '過年期間勇者暫停打怪，改成到每個地城拜年。', body: '週一勇者 −1，但花現金的選項多花 1。', mod: { mondayT: -1, payExtra: 1 }, pics: ['dragon:angry', 'hero:happy'], props: ['coins'], bg: 'dungeon', cap: '惡龍巴洛斯守著金幣不肯開門。' },
    arcs: [
      { id: 'lunarRed', who: 'dragon', nodes: {
        start: { mood: 'angry', text: '「過年了，勇者跑來跟我要紅包，說龍年龍要包。我一枚金幣都不想給。」',
          left: { label: '不給，關門', fx: { t: 1 }, after: '勇者在洞口貼了一張「惡龍小氣」的春聯，路過的冒險者都停下來看。', next: 'feast' },
          right: { label: '公司代墊紅包', fx: { g: -2, c: 1 }, learn: 'K5', after: '勇者收了紅包，鞠躬拜年，臨走順手拿了一枚金幣當開運。', next: 'feast' },
          clause: { key: 'K5', label: '照條款：勇者不在承保範圍', fx: {}, after: '巴洛斯指著條款第五條。勇者看不太懂，但覺得很有道理，摸摸鼻子走了。', next: 'feast' } },
        feast: { who: 'chef', mood: 'happy', text: '「年夜飯要辦幾桌？全城魔物都想來，預算只夠十桌。」',
          left: { label: '十桌，輪流吃', fx: { c: -1 }, after: '骷髏小兵排到最後一輪，只剩湯。牠沒有胃，不太在意；有隻哥布林很在意，退保了。', next: null },
          right: { label: '加開流水席', fx: { g: -2, c: 2 }, after: '流水席從城門擺到地城。勇者路過聞到香味，坐下吃了一碗才想起自己是來打魔王的。', next: null } }
      } },
      { id: 'lunarFire', who: 'fireslime', nodes: {
        start: { mood: 'shock', text: '「過年大家放鞭炮，都拿我去點。我只是打了個噴嚏，整條街就燒起來了。」',
          left: { label: '誰叫你噴嚏打那麼準', fx: { c: -1 }, after: '火焰史萊姆委屈地縮成一團，看起來更像鞭炮了。牠退保了。', next: null },
          right: { label: '賠滅火費', fx: { g: -2, c: 1 }, learn: 'K2', after: '火焰史萊姆拿理賠金買了防火圍巾。隔天又被拿去點了一次。', next: null },
          clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: { g: -1 }, after: '條款說噴嚏是自己打的。你自掏腰包請牠吃了一碗湯圓，牠難過地噴出一朵小煙火。', next: null } }
      } }
    ] }
];

return { AFTER, CAREER, RANK_RELICS, RANK_IDS, RANK_ARCS, MAIL, DECOR_CATS, DECOR, DECOR_SETS, HOLIDAYS };
})();
