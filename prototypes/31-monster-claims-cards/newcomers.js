// 《魔物保險公司》第二批角色與故事線（2026-12-25）
// 只放資料：載入後併進 DESK_DATA、DESK_EVENTS、DESK_LINKS、DESK_FRIENDS、DESK_HOOKS、DESK_OFFICE，格式都跟原本的檔案一樣
// 頭像在 portraits.js；見習勇者小布是人類，不能投保（game.js 的 NOT_CLIENT）
window.DESK_NEWCOMERS = (() => {
const WHO = {
  medusa: { name: '蛇髮美杜莎', glyph: '蛇', color: '#6fbf8f' },
  cerberus: { name: '三頭犬阿旺', glyph: '犬', color: '#8a6a5a' },
  mummy: { name: '木乃伊先生', glyph: '布', color: '#e6d9b8' },
  cyclops: { name: '獨眼巨人', glyph: '眼', color: '#8fa6d6' },
  reaper: { name: '死神', glyph: '鐮', color: '#5b5470' },
  rookie: { name: '見習勇者小布', glyph: '布', color: '#d9824a' }
};

const DENY = { c: -1 };

// ---------- 魔物的申請（每局抽 6 條） ----------
const ARCS = [
  { id: 'medusa', who: 'medusa', nodes: {
    start: { mood: 'sad', text: '「我去新手村拍保單照片。照相館老闆說『看這邊』，我就看了。他現在是石像，他太太要我賠。」',
      left: { label: '誰叫他要你看', stamp: 'deny', fx: { c: -1 }, after: '老闆娘在石像旁邊掛了牌子：「老闆在，歡迎拍照」。勇者覺得很酷，都跑去排隊。', next: 'garden' },
      right: { label: '出錢把他變回來', fx: { g: -1, c: 1 }, learn: 'K5', after: '老闆醒過來，第一句話是：「剛剛那張你眨眼了，再來一張。」', next: 'snakes' },
      clause: { key: 'K5', label: '照條款：只保魔物', fx: {}, after: '老闆娘看完條款說，那她先把老闆搬進去，外面在下雨。', next: 'snakes' } },
    garden: { noVerify: true, mood: 'nervous', text: '「照相館門口有七座勇者石像了，都是想跟我合照的。老闆娘說這樣很擋路。」',
      left: { label: '一座一座放回去', fx: { t: 1 }, after: '勇者醒來都說睡得很好，精神百倍地去打怪了。', next: null },
      right: { label: '搬來城門口擺', fx: { g: -1, t: -1 }, after: '七個勇者石像站在城門口。後面來的勇者看了看，說今天先不打了。', next: null },
      clause: { key: 'K5', label: '照條款：只保魔物', fx: {}, after: '條款不保勇者。老闆娘在石像前面擺了張桌子，開始賣門票。', next: null } },
    snakes: { noVerify: true, mood: 'nervous', text: '「我戴了墨鏡，不會再有人變石像了。可是頭上十二條蛇看不到路，整天吵架。」',
      left: { label: '讓牠們投票', fx: { c: -2, t: -1 }, after: '六票往左，六票往右。她在走廊中間站了一個下午，剛好擋住一隊勇者。', next: null },
      right: { label: '配十二副小墨鏡', fx: { g: -1, c: 2 }, after: '十二條蛇戴上墨鏡，都覺得自己很帥。牠們輪流點頭，替你招呼客人。', next: null } }
  } },

  { id: 'cerberus', who: 'cerberus', nodes: {
    start: { mood: 'sad', text: '「勇者丟了一根骨頭，我們三顆頭一起搶，脖子打結了。大門是勇者自己開的。」',
      left: { label: '自己繞回來', stamp: 'deny', fx: { c: -1, t: 1 }, after: '往左繞，往右繞，最後變成一個蝴蝶結。勇者說很好看，又帶了朋友來。', next: 'sign' },
      right: { label: '請人來解開', fx: { g: -1, c: 1 }, learn: 'K1', after: '骷髏小兵解了兩個小時。三顆頭都說謝謝，舔得他滿臉口水。', next: 'sign' },
      clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '三顆頭看完條款，決定共用一條繃帶。', next: 'sign' } },
    sign: { noVerify: true, mood: 'nervous', text: '「續保要簽名。左邊的說簽，右邊的說不簽，中間的說先吃飯。你說呢？」',
      left: { label: '簽了再吃', fx: { g: 1, c: -1 }, after: '牠們一邊簽一邊流口水，保費倒是付了。中間那顆頭說，下次不來了。', next: 'nap' },
      right: { label: '先吃飯', fx: { g: -1, c: 1 }, after: '吃飽以後，三顆頭都簽了。簽名的地方有三排牙印。', next: 'nap' },
      clause: { key: 'K1', label: '照條款：每戶一份', fx: {}, after: '三顆頭看完條款，擠在一起簽了一個名字。沒有人看得懂是誰的。', next: 'nap' } },
    nap: { noVerify: true, mood: 'sleepy', text: '「我們想排班，一顆頭看門，兩顆頭睡覺。可是睡著的會打呼，看門的聽了也想睡。」',
      left: { label: '三顆都不准睡', fx: { g: 1, c: -1 }, after: '三顆頭互相盯著，誰閉眼就咬誰。勇者在門口看了一下，覺得不要打擾。', next: null },
      right: { label: '那就一起睡', fx: { c: 1, t: 2 }, after: '牠們睡得很香。勇者踮著腳走進去，還替牠們蓋了被子。', next: null } }
  } },

  { id: 'mummy', who: 'mummy', nodes: {
    start: { mood: 'nervous', text: '「勇者看到我的繃帶有個線頭，就幫我拉了一下。我轉了四十圈，現在很暈，也很冷。」',
      left: { label: '自己包回去', stamp: 'deny', fx: DENY, after: '他包得太急，把一支掃把也包進去了。現在他走過的地方都很乾淨。', next: 'rope' },
      right: { label: '賠三捲新繃帶', fx: { g: -1, c: 1 }, after: '他挑了有小花的。他說三千年都穿白的，想換個心情。', next: 'rope' },
      clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '他看完條款說，他精神很好，只是冷。然後自己慢慢轉了回去。', next: 'rope' } },
    rope: { noVerify: true, mood: 'shock', text: '「拆下來的舊繃帶有三公里長。勇者撿去當繩子，從城門一路牽到寶物庫，說這樣不會迷路。」',
      left: { label: '把繩子改到沼澤', fx: { g: -1, t: -1 }, after: '隔天沼澤裡很熱鬧。勇者排成一排，還在問寶物庫是不是快到了。', next: 'museum' },
      right: { label: '拉著走的要付錢', fx: { g: 2, t: 2 }, after: '「扶手使用費，一人一枚。」勇者覺得很合理，介紹了很多朋友來。', next: 'museum' } },
    museum: { noVerify: true, mood: 'nervous', text: '「新手村博物館寄信來，說我是他們弄丟的展品。包吃包住，還有冷氣。我該去嗎？」',
      left: { label: '去看看也好', fx: { c: -1, t: -1 }, after: '他每天晚上都坐起來伸懶腰。村民嚇得不敢出門，勇者全被叫去巡邏了。', next: null },
      right: { label: '這裡也裝冷氣', fx: { g: -1, c: 1 }, after: '冷氣裝好才發現，坐在幽靈小姐旁邊就很涼。插頭到現在還沒插。', next: null } }
  } },

  { id: 'cyclops', who: 'cyclops', nodes: {
    start: { mood: 'sad', text: '「我只有一隻眼睛，看不出遠近。剛剛想踩勇者，結果踩到自己的便當。」',
      left: { label: '下次先量一量', stamp: 'deny', fx: { c: -1, t: -1 }, after: '他真的帶了尺，蹲下來量勇者離他多遠。勇者被量得很不自在，先走了。', next: 'lens' },
      right: { label: '賠你一個便當', fx: { g: -1, c: 1, t: 1 }, after: '他吃得很開心。沒被踩到的勇者回去說，那個巨人很好躲。', next: 'lens' },
      clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '他想了想，便當確實是他自己踩的。他把扁掉的飯糰吃完了。', next: 'lens' } },
    lens: { noVerify: true, mood: 'nervous', text: '「我去配眼鏡。老闆說眼鏡都是兩片一起賣，我只用得到一片，也要付兩片的錢。」',
      left: { label: '多的那片賣掉', fx: { g: 1, c: -1 }, after: '他把多的那片賣給魔法鏡子，錢拿來繳保費。眼鏡掛不住，走兩步就掉。', next: 'knit' },
      right: { label: '公司付兩片', fx: { g: -2, t: -1 }, after: '他戴上眼鏡，第一次看清楚勇者，說：「原來你們長這樣。」勇者發現他看得到，轉身就跑。', next: 'knit' } },
    knit: { noVerify: true, mood: 'happy', text: '「看得清楚以後，我學會打毛線了。我織了一件毛衣想送阿爾文，他的褲子上次破了。可以嗎？」',
      left: { label: '先送自己人', fx: { g: -1 }, after: '毛衣送給老橡，你出毛線錢。老橡說，從來沒有人幫牠量過尺寸。', next: null },
      right: { label: '送吧', fx: { c: -2, t: -2 }, after: '袖子有三公尺長，阿爾文握不住劍，只好請假。有位保戶問，怎麼不是先織給他。', next: null } }
  } },

  { id: 'reaper', who: 'reaper', nodes: {
    start: { mood: 'sad', text: '「勇者一倒下，我就趕過去。可是每次我到的時候，他們都在村口復活了。三百年，我一個都沒接到。」',
      left: { label: '白跑不算損失', stamp: 'deny', fx: { g: 1, c: -1 }, after: '死神說好，坐在你旁邊休息一下。排隊的都說自己突然沒事了，門口的勇者也是。', next: 'form' },
      right: { label: '賠你一雙好鞋', fx: { g: -1, c: 1 }, learn: 'K4', after: '新鞋跑起來沒有聲音。他這次早到了，只好站在旁邊等，勇者打得很不專心。', next: 'form' },
      clause: { key: 'K4', label: '照條款：復活費自理', fx: {}, after: '死神看完條款說，原來復活還要付錢，難怪他們跑得那麼急。', next: 'form' } },
    form: { noVerify: true, mood: 'nervous', text: '「我想請公會讓勇者晚五分鐘復活。櫃台叫我抽號碼牌，前面排的全是剛復活的勇者。」',
      left: { label: '不如換個工作', fx: { c: 1, t: 1 }, after: '他去幫老橡割草。鐮刀很順手，草地割得很整齊，連勇者都跑來野餐。', next: 'card' },
      right: { label: '幫你寫封信', fx: { g: -1, t: -1 }, after: '公會答應了。勇者倒下以後，要先跟他聊五分鐘。聊完的都說想回家看爸媽。', next: 'card' } },
    card: { noVerify: true, mood: 'happy', text: '「我收到一張卡片，是阿爾文的媽媽寄的。她說，謝謝我每次都沒接到她兒子。」',
      left: { label: '那要回信', fx: { g: -1, t: -1 }, after: '他寫了一個晚上，只寫了一句：「請他走路看路。」阿爾文這幾天都走得很慢。', next: null },
      right: { label: '順便問她要不要投保', fx: { g: 1, c: -1 }, after: '她馬上就付錢了。死神說他是來道謝的，不是來拉生意的。', next: null } }
  } },

  { id: 'soldierMom', who: 'skeleton', nodes: {
    start: { mood: 'nervous', text: '「我放假回家，我媽一看到我就哭，說我瘦了。她寄了二十箱雞湯，我站崗的地方都堆滿了。」',
      left: { label: '分給大家喝', fx: { c: 1, t: 1 }, after: '小兵們喝得很高興，雞湯從肋骨流了一地。勇者聞著香味，一路找到大門。', next: 'visit' },
      right: { label: '租個倉庫放', fx: { g: -2, t: -1 }, after: '倉庫就在大門後面。勇者推不開門，以為裡面站滿了人。', next: 'visit' },
      clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '媽媽看完條款說，哭又不用錢。隔天她又寄了五箱。', next: 'visit' } },
    visit: { noVerify: true, mood: 'nervous', text: '「我媽明天要來看我上班。我跟她說，我是將軍。」',
      left: { label: '跟她說實話', fx: { c: 1, t: 1 }, after: '他說了。媽媽說她早就知道，然後坐下來看他站崗。他站得太直，勇者從旁邊走過去都沒發現。', next: null },
      right: { label: '跟將軍借一天', fx: { g: -1, t: -1 }, after: '將軍把頭盔借他，自己在旁邊提水桶。勇者看到兩個將軍，嚇得改天再來。', next: null } }
  } },

  { id: 'thirdSlime', who: 'slime', nodes: {
    start: { mood: 'nervous', text: '「我們家老三說牠要當勇者。牠把鍋子戴在頭上，已經出門了。」',
      left: { label: '快去追回來', fx: { g: -1, c: 1 }, after: '老三在城門口就被你追上了。牠說牠沒有迷路，牠只是走得很慢。', next: 'license' },
      right: { label: '讓牠試試看', fx: { c: -1, t: -1 }, after: '老三在新手村門口喊口號。勇者輪流摸牠的頭，摸到忘記出發。', next: 'license' } },
    license: { noVerify: true, mood: 'shock', text: '「公會真的寄勇者證來了。上面寫，拿到證的七天內，要來打一次魔王城。」',
      left: { label: '讓將軍陪牠打', fx: { c: 1, t: 1 }, after: '老三撞了將軍的腳一下。將軍慢慢倒下，演了很久。旁邊的勇者看了，突然很有信心。', next: null },
      right: { label: '幫牠請病假', fx: { g: -2, t: -1 }, after: '假單上寫：「感冒，一直流水。」公會怕傳染，全隊停工一天。', next: null },
      clause: { key: 'K5', label: '照條款：只保魔物', fx: {}, after: '老三看完條款才想起來，自己是魔物。牠把勇者證折成了紙船。', next: null } }
  } },

  { id: 'dentist', who: 'vampire', nodes: {
    start: { mood: 'sad', text: '「我去看牙。牙醫叫我張開嘴，然後就從窗戶跑了。我的牙到現在還沒補。」',
      left: { label: '先用另一邊咬', stamp: 'deny', fx: { g: 1, c: -1 }, after: '伯爵說話漏風。他對勇者說「歡迎光臨」，勇者聽成「還沒開門」，就回去了。', next: 'brush' },
      right: { label: '陪你換一家', fx: { g: -1, c: 1 }, after: '這次的牙醫是石像鬼，手很穩，膽子也大。伯爵全程握著你的手。', next: 'brush' },
      clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '伯爵想了想，牙醫會跑，確實是因為他張開了嘴。', next: 'brush' } },
    brush: { noVerify: true, mood: 'nervous', text: '「牙醫叫我每天刷牙。可是我照不到鏡子，昨天刷了十分鐘，刷到的都是鼻子。」',
      left: { label: '請魔鏡用說的', fx: { g: -1, c: 1 }, after: '魔鏡站在旁邊報位置：「左邊，再左邊，過頭了，那是耳朵。」', next: null },
      right: { label: '改用漱口的', fx: { c: -2, t: -2 }, after: '他漱了一整晚，聲音傳遍城堡。勇者說裡面有很大的東西在喝水，不敢進去。', next: null } }
  } }
];

// ---------- 公司日常與大小事（每局抽 6 條） ----------
const EVENTS = [
  { id: 'rookie', who: 'rookie', nodes: {
    start: { mood: 'nervous', text: '「請問這裡是新手村的報名處嗎？我走了三天。」（她背著一把比自己還高的劍。）',
      left: { label: '對，請填表', fx: { g: -2, t: -1 }, after: '小布填了三張表，寫得很認真。職業那一欄，她寫「還在想」。', next: 'homework' },
      right: { label: '這裡是魔王城', fx: { c: 1, t: 1 }, after: '小布說「喔」，然後問廁所在哪裡。將軍帶她去，回來說這孩子很有禮貌。', next: 'homework' } },
    homework: { mood: 'sad', text: '「公會的作業是打倒一隻史萊姆。可是牠剛剛分我半個便當。我可以寫別的嗎？」',
      left: { label: '那就輕輕打一下', fx: { c: -2, t: -1 }, after: '小布推了一下，史萊姆躺了十分鐘。公會說她合格了，她說她不想再來了。', next: null },
      right: { label: '改寫訪問報告', fx: { c: 1, t: 2 }, after: '題目是〈史萊姆的一天〉。公會給零分，酒館把它貼在牆上，客人都看哭了。', next: 'sword' } },
    sword: { mood: 'nervous', text: '「我的劍太重了，公會說不能退。可以寄放在你們這裡嗎？」',
      left: { label: '可以，要收保管費', fx: { g: 1, c: -2 }, after: '劍就插在窗口旁邊。來申請的魔物都坐得離它很遠，有一位乾脆不坐了。', next: null },
      right: { label: '幫你換一把小的', fx: { g: -1, c: 1, t: -1 }, after: '陷阱工匠把它磨成水果刀。小布削了一盤蘋果，請排隊的魔物吃。', next: null } }
  } },

  { id: 'lostFound', who: 'imp', nodes: {
    start: { mood: 'stern', text: '「失物招領處滿了。勇者逃跑時掉了一百隻鞋，我數過，全部都是左腳。」',
      left: { label: '拿去賣掉', fx: { g: 2, t: 2 }, after: '來買的都是原本的主人。他們付了錢才發現還是只有左腳，非常生氣。', next: 'rightFoot' },
      right: { label: '請他們來領', fx: { c: -2, t: -2 }, after: '一百個勇者在門口試鞋，試到天黑，沒人記得要攻城。來辦事的魔物也擠不進來。', next: 'rightFoot' } },
    rightFoot: { mood: 'shock', text: '「右腳找到了，一百隻都在史萊姆的肚子裡。牠說牠以為那是點心。」',
      left: { label: '洗乾淨還人家', fx: { c: 1, t: 2 }, after: '史萊姆的肚子舒服多了。勇者穿上成雙的鞋，跑得比以前還快。', next: null },
      right: { label: '留在牠肚子裡', fx: { c: -1, t: -1 }, after: '勇者用一隻腳跳著來攻城，跳到一半就累了。史萊姆走路也開始有腳步聲。', next: null } }
  } },

  { id: 'bento', who: 'heroMom', nodes: {
    start: { mood: 'happy', text: '「我在市場認識了魔王的媽媽，我們很聊得來。想借你們大廳開便當班，可以嗎？」',
      left: { label: '大廳要辦公', stamp: 'deny', fx: { g: 1, t: 2 }, after: '她們改在新手村開班。阿爾文天天吃得很飽，力氣也變大了。', next: null },
      right: { label: '星期二借你們', fx: { g: -1, c: 1 }, after: '兩位媽媽站在一起切菜，誰也沒問對方的兒子在做什麼。', next: 'swap' } },
    swap: { who: 'mom', mood: 'nervous', text: '「糟糕，兩盒便當長得一樣，我送反了。我兒子的那盒，現在在阿爾文手上。」',
      left: { label: '快去換回來', fx: { g: -2, c: 1 }, after: '你跑到城門口，他們兩個正在打。兩邊停下來，換好便當，吃完才繼續。', next: null },
      right: { label: '先別說', fx: { c: -1, t: -2 }, after: '阿爾文吃得太飽，睡了一下午。魔王那盒裡有張紙條：「要贏喔。」他收進口袋，一整天都在笑。', next: null } }
  } },

  { id: 'villainPoll', who: 'reporter', nodes: {
    start: { mood: 'smug', text: '「本報在辦『最可怕反派』票選。魔王目前第四名，輸給一顆會絆倒人的石頭。」',
      left: { label: '這種票選別登', fx: { g: -2, t: -1 }, after: '報社收了錢，改登食譜。勇者照著煮，整隊拉了兩天肚子。', next: 'result' },
      right: { label: '叫保戶去投票', fx: { c: -1, t: -1 }, after: '魔王衝到第二名。有幾位保戶說，他們其實是投給石頭。', next: 'result' } },
    result: { who: 'king', mood: 'nervous', text: '「本王聽說有個票選。……第一名是誰？」',
      left: { label: '是一顆石頭', fx: { c: 1, t: 2 }, after: '魔王去看了那顆石頭，看了很久，回來說：「它確實很穩重。」大家聽了都笑出來。', next: null },
      right: { label: '還在開票', fx: { g: -1, c: 1 }, after: '魔王每個小時都來問一次，每次都帶點心。票開了三天，大家都胖了。', next: null } }
  } },

  { id: 'fieldTrip', who: 'mayor', nodes: {
    start: { mood: 'happy', text: '「新手村小學想來參觀。孩子們都說長大要當勇者，老師想帶他們看看別的工作。」',
      left: { label: '我們很忙', stamp: 'deny', fx: { t: 2 }, after: '他們改去參觀公會，每個人領到一把木劍，回家就把門打壞了。', next: null },
      right: { label: '教他們蓋章', fx: { g: -1, t: -1 }, after: '孩子們蓋了一下午。桌子、椅子、將軍的背後，全都蓋滿了「不賠」。', next: 'essay' } },
    essay: { mood: 'nervous', text: '「作文收回來了。有十二個孩子說長大要當理賠員，家長很擔心。」',
      left: { label: '勸他們再想想', fx: { c: 1, t: 2 }, after: '重寫以後，六個想當勇者，六個想當史萊姆。史萊姆一家把作文裱起來了。', next: null },
      right: { label: '一人送一顆印章', fx: { g: -2, t: -2 }, after: '勇者早上要出門，門上全被蓋了「駁回」。他們很守規矩，就沒有出門。', next: null } }
  } },

  { id: 'dayOff', who: 'accountant', nodes: {
    start: { mood: 'nervous', text: '「人事室說我三百年沒休假，叫我今天就去休。可是我不知道放假要做什麼。」',
      left: { label: '那你繼續算帳', fx: { g: 1, c: -2 }, after: '他高興地坐回去，又多算出一枚金幣。隔壁的魔物聽說這裡不放假，把保單退了。', next: null },
      right: { label: '去海邊走走', fx: { g: -1, c: 1 }, after: '他帶了算盤和防曬油。你跟他說骨頭不用擦，他還是擦了。', next: 'sand' } },
    sand: { mood: 'happy', text: '「海邊很好。我在數沙子，數到四百萬顆，被海浪沖散了。我想再請七天，重數一次。」',
      left: { label: '該回來了', fx: { g: 1, c: -1 }, after: '他回來了，口袋裡都是沙，走到哪裡掉到哪裡。每一顆他都記在帳上。', next: null },
      right: { label: '數完再回來', fx: { g: -2, c: 1, t: -1 }, after: '勇者路過海邊，看他數得那麼認真，坐下來幫忙。到現在還沒有人回來。', next: null } }
  } }
];

// ---------- 牽連：昨天的決定，今天讓別人找上門 ----------
const LINKS = [
  { id: 'betterStatue', on: ['medusa.garden.R'], who: 'gargoyle', by: 'medusa', mood: 'angry',
    text: '「城門口多了七座石像，每一座都比我有表情。我在屋頂站了五百年，沒有人跟我合照過。」',
    left: { label: '你也做個表情', fx: { c: 1, t: 1 }, like: ['gargoyle'], after: '石像鬼練了一晚。勇者說牠看起來像肚子痛，都靠過來關心。' },
    right: { label: '幫你打一盞燈', fx: { g: -1, t: -1 }, like: ['gargoyle'], after: '燈從下巴往上照，非常可怕。石像鬼說牠終於找到自己的角度了。' } },
  { id: 'shades', on: ['medusa.snakes.R'], who: 'vampire', by: 'medusa', mood: 'sad',
    text: '「聽說美杜莎的蛇，每條都有墨鏡。我怕光怕了一輩子，怎麼沒有人問過我？」',
    left: { label: '你有窗簾了', stamp: 'deny', fx: { c: -1 }, hate: ['vampire'], after: '伯爵用斗篷遮住臉，撞到門框，才走出去。' },
    right: { label: '也配一副給你', fx: { g: -1, t: -1 }, like: ['vampire', 'medusa'], after: '伯爵白天也敢出門了。勇者認不出他，還跟他問路，他全部指反方向。' } },
  { id: 'chewToy', on: ['cerberus.sign.R'], who: 'skeleton', by: 'cerberus', mood: 'nervous',
    text: '「阿旺吃飽以後，還想啃點東西。牠看我的眼神，六隻眼睛都一樣。」',
    left: { label: '你走另一邊', fx: { c: 1, t: 1 }, like: ['skeleton'], after: '小兵改去後門站崗。阿旺在前門等了他一整天，忘了要看勇者。' },
    right: { label: '買三根磨牙棒', fx: { g: -1, c: 1 }, like: ['skeleton', 'cerberus'], after: '一顆頭一根，剛剛好。現在小兵負責丟，阿旺負責撿，撿回來有時候是別人的腳。' } },
  { id: 'swampTour', on: ['mummy.rope.L'], who: 'goblin', by: 'mummy', mood: 'happy',
    text: '「我跟著一條白繩子走，走到沼澤去了。裡面好多勇者，大家都在等我帶路。」',
    left: { label: '帶他們出來', fx: { g: 1, t: 1 }, like: ['goblin'], after: '哥布林帶他們走了一天，這次真的走出來了。勇者很感動，湊了一筆錢謝你。' },
    right: { label: '那你就帶吧', fx: { c: 1, t: -2 }, like: ['goblin', 'mummy'], after: '哥布林很認真地帶。他們昨天經過同一棵樹九次，每次牠都介紹一遍。' } },
  { id: 'jam', on: ['cyclops.lens.R'], who: 'ghost', by: 'cyclops', mood: 'nervous',
    text: '「巨人戴了眼鏡以後，看得到我了。我偷吃果醬三百年，昨天第一次被人說『早安』。」',
    left: { label: '果醬的錢要還', fx: { g: 1, c: -1 }, hate: ['ghost'], after: '她還了錢，從此只敢在半夜吃。每天早上，果醬蓋子都沒關好。' },
    right: { label: '以後一起吃早餐', fx: { g: -1, c: 1 }, like: ['ghost', 'cyclops'], after: '巨人幫她留了位子。別人看到的是，他對著空椅子笑得很開心。' } },
  { id: 'quietGuest', on: ['reaper.start.L'], who: 'tavern', by: 'reaper', mood: 'nervous',
    text: '「死神沒事做，每晚都來我們店裡坐。他很安靜，可是客人看到他，都突然說要早點睡。」',
    left: { label: '請他別來了', fx: { c: 1, t: 1 }, like: ['tavern'], hate: ['reaper'], after: '客人都回來了，喝到天亮。死神坐在對街，看著窗戶裡的燈。' },
    right: { label: '讓他當酒保', fx: { g: -1, t: -1 }, like: ['tavern', 'reaper'], after: '他調了一杯酒，叫「最後一杯」。勇者聽到名字，喝完真的就回家了。' } },
  { id: 'jobFair', on: ['reaper.form.R'], who: 'boss', by: 'reaper', mood: 'angry',
    text: '「跟死神聊過的勇者，都跑來問我怎麼當骷髏。本將軍在站崗，不是在徵人。」',
    left: { label: '叫他們回家', fx: { c: -1, t: -1 }, like: ['boss'], after: '將軍吼了一聲，他們都回家了。排隊的保戶也以為是在說自己。' },
    right: { label: '發傳單就好', fx: { g: -1, c: 1 }, like: ['boss', 'skeleton'], after: '傳單上寫：「包吃包住，不用減肥。」小兵說，當初沒有人跟他講這麼清楚。' } },
  { id: 'potLid', on: ['thirdSlime.start.R'], who: 'trapper', by: 'slime', mood: 'angry',
    text: '「史萊姆家老三借走我的鍋蓋當盾牌。那是我蓋陷阱用的，今天我只好自己坐在洞口上。」',
    left: { label: '叫老三還你', fx: { c: -1, t: -1 }, like: ['trapper'], hate: ['slime'], after: '老三還了鍋蓋，頭上改戴一片葉子。工匠把洞蓋好，馬上就掉進去三個勇者。' },
    right: { label: '買個新鍋蓋', fx: { g: -1, c: 1 }, like: ['trapper', 'slime'], after: '工匠把舊的送給老三，還在上面刻了名字。字刻反了，老三說很帥。' } }
];

// ---------- 交情 ----------
const HELP = {
  medusa: { label: '拿下墨鏡', fx: { t: -1 }, after: '她在城門口拿下墨鏡，說了聲「嗨」。最前面的勇者到現在還舉著手。' },
  cerberus: { label: '三顆頭一起叫', fx: { t: -1 }, after: '左邊叫，右邊叫，中間的打了個哈欠。勇者以為有三隻，跑了。' },
  mummy: { label: '翻翻繃帶', fx: { g: 2 }, after: '他從繃帶裡翻出兩枚金幣。上面印的國王，現在也在博物館裡。' },
  cyclops: { label: '替你顧窗口', skip: true, after: '巨人蹲下來，用一隻眼睛看著窗口。對方說他改天再來。' },
  reaper: { label: '去門口站一下', fx: { t: -1 }, after: '死神只是去門口站了一下。勇者想起家裡的瓦斯好像沒關。' }
};
const CHATS = [
  { id: 'lookAway', who: 'medusa', mood: 'nervous', text: '「大家跟我講話都看地板。你也是。其實我今天有戴墨鏡，你可以看我。」',
    left: { label: '我看你的鞋子就好', tag: '跟美杜莎講話看鞋子', after: '她說好，然後把腳往前伸了一點。隔天，她換了一雙很漂亮的鞋。' },
    right: { label: '抬頭看她', like: ['medusa'], tag: '敢看美杜莎的臉', after: '她笑了，十二條蛇也跟著笑。你的手指有一點麻，過一下就好了。' },
    echo: { who: 'reaper',
      L: { text: '「美杜莎說你都看她的鞋子。她很高興，這三百年來，沒有人注意過她的鞋。」',
        left: { label: '是真的很好看', like: ['reaper', 'medusa'], after: '死神點點頭，把這句話帶回去了。他說這是他今天唯一送到的東西。' },
        right: { label: '你的鞋也不錯', like: ['reaper'], after: '死神低頭看了很久。他的斗篷太長，他自己都沒看過。' } },
      R: { text: '「聽說你直接看了美杜莎。我那天有過去看一下，怕你需要我。還好，你只是手麻。」',
        left: { label: '讓你白跑了', like: ['reaper'], after: '死神說沒關係，他最喜歡白跑。' },
        right: { label: '下次先敲門', like: ['reaper'], after: '隔天有人敲門，門外沒有人。後來你才想到，他只是在練習。' } } } },
  { id: 'threeAnswers', who: 'cerberus', mood: 'happy', text: '「我們在猜你喜歡狗還是貓。左邊猜狗，右邊猜貓，中間的猜你喜歡下班。」',
    left: { label: '喜歡狗', like: ['cerberus'], tag: '喜歡狗', after: '左邊的頭贏了，得意了一整天。右邊的頭說，你只是客氣。' },
    right: { label: '喜歡下班', like: ['cerberus'], tag: '喜歡下班', after: '中間的頭說牠就知道，然後打了個哈欠。三顆頭都覺得你很老實。' },
    echo: { who: 'mummy',
      L: { text: '「阿旺說你喜歡狗。三千年前我也養過一隻，跟我葬在一起。牠現在還會跟我要點心。」',
        left: { label: '下次帶牠來', like: ['mummy'], after: '隔天他帶來了。小小一隻，也包著繃帶，尾巴搖得繃帶都鬆了。' },
        right: { label: '牠叫什麼名字？', like: ['mummy'], after: '他想了很久，說那時候的字現在沒有人會唸了。所以都叫牠「喂」。' } },
      R: { text: '「阿旺說你喜歡下班。我上一次下班，是三千年前。我躺下來的時候，真的很高興。」',
        left: { label: '那怎麼又起來了？', like: ['mummy'], after: '他說有人來敲門，他不好意思不應。' },
        right: { label: '今天早點走吧', like: ['mummy'], after: '你們一起準時下班。他走到門口，不知道該往哪裡去，又跟你多走了一段。' } } } }
];
const POKE = {
  medusa: ['小心，蛇在睡覺。', '你吵醒七號了。'],
  cerberus: ['再摸！也摸我！', '不公平，換我了。'],
  mummy: ['別拉那個線頭。', '……你拉了對吧？'],
  cyclops: ['你在哪？近一點。', '喔，太近了。'],
  reaper: ['還沒輪到你。', '你的手很暖，很好。'],
  rookie: ['這算偷襲嗎？', '我要記在筆記裡。']
};
const SORE = {
  medusa: '「上次你沒賠我。我氣到照了鏡子，在家裡站了兩天。」',
  cerberus: '「上次你拒絕我們。左邊的很氣，右邊的很難過，中間的現在才聽懂。」',
  mummy: '「上次你不賠，我悶到把自己多包了三層。今天是滾過來的。」',
  cyclops: '「上次被你拒絕，我哭了。我只有一隻眼睛，全部都從那裡流。」',
  reaper: '「上次你不賠。沒關係，我記性很好，我們以後一定還會見面。」'
};
const FOND = {
  medusa: '「上次謝謝你。勇者最近很吵對吧？要不要我去看他們一眼？」',
  cerberus: '「上次你對我們很好，這件事三顆頭都同意。要不要我們去門口叫一叫？」',
  mummy: '「上次多虧你。我在繃帶裡找到一點舊東西，不知道你用不用得到。」',
  cyclops: '「上次你幫了我。你去休息吧，這裡我看著，我眼睛很大。」',
  reaper: '「上次謝謝你。今天我也沒有客人，可以替你去門口站一下。」'
};
// 檔案室：看完牠的故事以後的近況
const AFTER = {
  medusa: '美杜莎的保單照片拍好了。攝影師是用背影拍的，她說這張最像她。',
  cerberus: '三頭犬阿旺排好了班表。每顆頭都說自己排到的時段最差。',
  mummy: '木乃伊先生把小花繃帶洗乾淨，曬在城門口。勇者以為是投降的旗子。',
  cyclops: '獨眼巨人開了毛線班。第一件作品是城門的圍巾，因為風很大。',
  reaper: '死神開始寫明信片，寄給沒接到的勇者，上面都寫：「不急。」',
  rookie: '小布還是見習勇者。職業那一欄，她改寫成「幫忙的人」。'
};

// 併進原本的資料
const D = window.DESK_DATA, E = window.DESK_EVENTS, F = window.DESK_FRIENDS, H = window.DESK_HOOKS, O = window.DESK_OFFICE;
const { rookie, ...clients } = WHO;
if (D) { Object.assign(D.WHO, clients); D.ARCS.push(...ARCS); }
if (E) { E.WHO.rookie = rookie; E.EVENTS.push(...EVENTS); }
if (window.DESK_LINKS) window.DESK_LINKS.push(...LINKS);
if (F) { Object.assign(F.HELP, HELP); F.CHATS.push(...CHATS); Object.assign(F.POKE, POKE); }
if (H) { Object.assign(H.SORE, SORE); Object.assign(H.FOND, FOND); }
if (O) Object.assign(O.AFTER, AFTER);
return { WHO, ARCS, EVENTS, LINKS, CHATS, POKE, HELP, SORE, FOND, AFTER };
})();
