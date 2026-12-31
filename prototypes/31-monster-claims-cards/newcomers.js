// 《魔物保險公司》第二批（2026-12-25）、第三批（2026-12-31）角色與故事線
// 只放資料：載入後併進 DESK_DATA、DESK_EVENTS、DESK_LINKS、DESK_FRIENDS、DESK_HOOKS、DESK_OFFICE，格式都跟原本的檔案一樣
// 頭像在 portraits.js；見習勇者小布是人類，不能投保（game.js 的 NOT_CLIENT）
window.DESK_NEWCOMERS = (() => {
const WHO = {
  medusa: { name: '蛇髮美杜莎', glyph: '蛇', color: '#6fbf8f' },
  cerberus: { name: '三頭犬阿旺', glyph: '犬', color: '#8a6a5a' },
  mummy: { name: '木乃伊先生', glyph: '布', color: '#e6d9b8' },
  cyclops: { name: '獨眼巨人', glyph: '眼', color: '#8fa6d6' },
  reaper: { name: '死神', glyph: '鐮', color: '#5b5470' },
  rookie: { name: '見習勇者小布', glyph: '布', color: '#d9824a' },
  // 第三批（2026-12-31）
  dullahan: { name: '無頭騎士', glyph: '頭', color: '#7f8fb8' },
  werewolf: { name: '狼人先生', glyph: '狼', color: '#a39486' },
  yeti: { name: '雪怪', glyph: '雪', color: '#e8f0f4' },
  mermaid: { name: '人魚小姐', glyph: '魚', color: '#6cc0b0' },
  armor: { name: '空鎧甲', glyph: '鎧', color: '#b4bcc6' }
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
  } },

  // 安靜的故事（2026-12-28）：不罰玩家、也沒人揭穿。隔天的後果在下面 LINKS
  { id: 'bribe', who: 'trapper', nodes: {
    start: { noVerify: true, mood: 'nervous', text: '「收據我弄丟了……這個給你，你就當作有看到，好不好？」（他從桌底推來一個紅包。）',
      left: { label: '紅包拿回去', stamp: 'deny', fx: {}, after: '「好啦，我回去再找找。」', next: null },
      right: { label: '收下紅包', stamp: 'ok', fx: { g: 1 }, after: '「謝謝！收據的事，不要跟別人說喔。」', next: null } }
  } },

  { id: 'contact', who: 'mummy', nodes: {
    start: { noVerify: true, mood: 'nervous', text: '「保單這格，要寫一個認識的人。我寫你可以嗎？我只認識你。」',
      left: { label: '寫別人吧', stamp: 'neutral', fx: { c: -1 }, after: '他想了很久，最後那格空著。', next: null },
      right: { label: '可以', stamp: 'ok', fx: { c: 1 }, after: '他寫得很慢，還問你名字怎麼寫。', next: null } }
  } },

  // 第三批（2026-12-31）
  { id: 'dullahan', who: 'dullahan', nodes: {
    start: { mood: 'sad', text: '「勇者把我的頭盔當球踢走了。我追了一個下午，頭盔凹了，我的腳也扭到了，所以我填了兩張。」',
      left: { label: '頭盔要自己抱好', stamp: 'deny', fx: DENY, after: '他回去練習抱緊一點。抱得太緊，另一邊也凹了。', next: 'neck' },
      right: { label: '賠你修頭盔', fx: { g: -1, c: 1 }, after: '鐵匠敲平以後，請他戴戴看。他說不用，他都是用拿的。', next: 'neck' },
      clause: { key: 'K1', label: '照條款：每戶一份', fx: {}, after: '他看完條款，把兩張申請釘在一起，又交了一次。', next: 'neck' } },
    neck: { noVerify: true, mood: 'nervous', text: '「我怕頭盔又被踢走，就把它戴起來了。可是裡面沒有頭，走一步就轉一圈，大家都問我在看哪裡。」',
      left: { label: '裡面塞點報紙', fx: { c: -1, t: -1 }, after: '報紙塞得太滿，把火悶住了。他摸黑巡邏，撞倒三個勇者，還有一位保戶。', next: 'goalie' },
      right: { label: '那就拿下來', fx: { c: 1, t: 1 }, after: '他把頭盔拿回手上，鬆了一口氣。勇者看他一隻手沒空，都覺得比較好打。', next: 'goalie' } },
    goalie: { noVerify: true, mood: 'happy', text: '「踢我頭盔的那群勇者來道歉，還說他們缺一個守門員，想找我去。他們說，我不怕球打到臉。」',
      left: { label: '上班時間不行', stamp: 'deny', fx: DENY, after: '他乖乖站崗，看到有東西飛過來就伸手接。今天接到兩隻蝙蝠。', next: null },
      right: { label: '去吧，球衣我出', fx: { g: -1, t: -1 }, after: '他一球都沒漏。勇者不服氣，踢到天黑，忘了今天要來打城。', next: null } }
  } },
  { id: 'werewolf', who: 'werewolf', nodes: {
    start: { mood: 'nervous', text: '「我來投保的那天是人，昨天被勇者打的時候是狼。可是今天痛的是我。這樣有賠嗎？」',
      left: { label: '我們保的是人', stamp: 'deny', fx: { g: 1, c: -1 }, after: '他說有道理，隔天帶了一張狼的照片，又保了一份。介紹他來的朋友倒是退保了。', next: 'barber' },
      right: { label: '都是你，賠', fx: { g: -1, c: 1 }, after: '他很感動，抱了你一下。你今天一整天都在拍身上的毛。', next: 'barber' },
      clause: { key: 'K5', label: '照條款：只保魔物', fx: {}, after: '他想了想說，那只有左腳不能賠。那天左腳還沒變完。', next: 'barber' } },
    barber: { noVerify: true, mood: 'sad', text: '「我去剪頭髮，剛好碰到滿月。師傅一邊剪，我一邊長，剪到天亮，他跟我收了四十次的錢。」',
      left: { label: '叫師傅算便宜點', fx: DENY, after: '師傅說可以，剪下來的毛要給他。他拿去做圍巾，賣得比保險好。', next: 'song' },
      right: { label: '公司出一半', fx: { g: -1, c: 1 }, after: '他剪得很整齊，走路回家又長回來了。', next: 'song' },
      clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '他翻了翻月曆，跟師傅改約初一。', next: 'song' } },
    song: { noVerify: true, mood: 'happy', text: '「鄰居說我滿月會在屋頂上叫，很吵。我想改成唱歌，今晚可以在城門口練習嗎？」',
      left: { label: '去地下室練', fx: { g: -1 }, after: '地下室有回音。他以為下面還有一隻狼，跟牠聊了整個晚上，蠟燭都用完了。', next: null },
      right: { label: '去吧', fx: { c: -1, t: -1 }, after: '他才唱第一句，勇者就全跑了，排隊的也跑了一位。他問你，是不是選錯歌。', next: null } }
  } },
  { id: 'yeti', who: 'yeti', nodes: {
    start: { mood: 'sad', text: '「勇者在我家裡生火取暖。我家是冰做的。我回去的時候，只剩下一個門把。」',
      left: { label: '冰本來就會融', stamp: 'deny', fx: DENY, after: '牠把門把插在雪地上。每天回家，還是會先轉一下。', next: 'fridge' },
      right: { label: '幫你蓋一間新的', fx: { g: -2, c: 1 }, after: '工匠說要等下雪才能蓋。牠每天都抬頭看天空，看得脖子很痠。', next: 'fridge' } },
    fridge: { noVerify: true, mood: 'nervous', text: '「新家還沒蓋好，我先住在員工餐廳的冰箱裡。廚師每次開門，我都要假裝是一塊肉。」',
      left: { label: '去跟廚師說', fx: { g: -1, c: 1 }, after: '廚師說他早就知道了，肉不會跟他說早安。他每天多煮一份，記在你的帳上。', next: 'hug' },
      right: { label: '再裝幾天', fx: { g: 1, c: -1 }, after: '牠裝得很像。隔天的菜單上寫著「特大塊肉」，牠一個晚上沒睡。', next: 'hug' },
      clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '牠說牠不難過，只是要一直憋氣。', next: 'hug' } },
    hug: { noVerify: true, mood: 'happy', text: '「有個勇者在雪地裡迷路，凍僵了。我抱了他一個晚上。他說很暖，明天要帶朋友一起來。」',
      left: { label: '叫他別帶朋友', fx: { c: -1, t: -1 }, after: '牠在門口貼了「今天不抱」。勇者站了一下就回家了，牠在窗戶後面看了很久。', next: null },
      right: { label: '抱一次收一枚', fx: { g: 2, t: 2 }, after: '門口排了一整排勇者。抱完以後精神都很好，順路就來打城了。', next: null } }
  } },
  { id: 'mermaid', who: 'mermaid', nodes: {
    start: { mood: 'angry', text: '「勇者說要救我，把我從海裡抱上岸。我本來就在家。這個浴缸是跟旅館租的，一天一枚金幣。」',
      left: { label: '叫勇者抱回去', stamp: 'deny', fx: { c: -1, t: 1 }, after: '勇者很樂意，又抱了她一次。這次放進了井裡。', next: 'stairs' },
      right: { label: '浴缸我們付', fx: { g: -1, c: 1 }, after: '她很滿意，又跟你要了一塊肥皂。', next: 'stairs' } },
    stairs: { noVerify: true, mood: 'nervous', text: '「我想在城裡住幾天，可是到處都是樓梯。兩個小兵抬著浴缸，每上一層，水就灑掉一半。」',
      left: { label: '那就住一樓', fx: { c: 1, t: 1 }, after: '她住在大門旁邊，很方便。勇者一進門就看到她，又說要救她。', next: 'sing' },
      right: { label: '接一條水管上去', fx: { g: -2, t: -1 }, after: '她開得太大，水從五樓一路沖下來。樓梯上的勇者全被沖回門口。', next: 'sing' },
      clause: { key: 'K1', label: '照條款：每戶一份', fx: {}, after: '灑掉的水只賠一缸。她叫小兵走慢一點，小兵說他們也想。', next: 'sing' } },
    sing: { noVerify: true, mood: 'happy', text: '「在海裡，我一唱歌，船就會撞上石頭。這裡沒有船，我總可以唱了吧？」',
      left: { label: '在房間裡小聲唱', fx: { g: -1, c: 1 }, after: '她真的唱得很小聲。走廊上的人都靠過去聽，頭撞在一起，你賠了三包冰塊。', next: null },
      right: { label: '去陽台唱', fx: { c: -1, t: -1 }, after: '勇者抬著頭聽，一個接一個走進護城河。住在河裡的保戶說太擠，搬走了。', next: null } }
  } },
  { id: 'armor', who: 'armor', nodes: {
    start: { mood: 'sad', text: '「我站在走廊上，勇者以為我是寶物，就把我穿走了。我跟他打了三天的怪，打到的都是我同事。」',
      left: { label: '你怎麼不說一聲', stamp: 'deny', fx: DENY, after: '牠說牠有說。勇者以為是自己肚子在叫，就停下來吃飯。', next: 'diary' },
      right: { label: '賠你三天薪水', fx: { g: -1, c: 1 }, after: '牠把錢分給被打到的同事，一人一枚，自己剛好沒有。', next: 'diary' },
      clause: { key: 'K5', label: '照條款：只保魔物', fx: {}, after: '牠看完條款說，那拳頭是勇者的，牠只負責袖子。', next: 'diary' } },
    diary: { noVerify: true, mood: 'nervous', text: '「勇者把東西忘在我裡面了。半個三明治、一雙襪子，還有他的日記。我不是故意要看的。」',
      left: { label: '拿去還他', fx: { c: 1, t: 1 }, after: '勇者抱著日記說謝謝，精神都來了。三明治他也吃了。', next: 'rent' },
      right: { label: '日記寫什麼', fx: { g: -1, t: -1 }, after: '上面寫了下次要走哪條路。你請工匠先去挖了一個洞。', next: 'rent' } },
    rent: { noVerify: true, mood: 'nervous', text: '「有三隻史萊姆想搬進來，說我裡面空著很可惜。我沒有給人住過。勇者那次不算，他沒有先問。」',
      left: { label: '先談房租', fx: { g: 1, c: -1 }, after: '牠們住了一個月，嫌貴，搬走了。鎧甲說，現在走路沒有水聲，有點不習慣。', next: null },
      right: { label: '讓牠們住', fx: { c: 1, t: 1 }, after: '牠現在走路會有水聲。勇者以為牠口渴，請牠喝了一碗湯，大家就熟了。', next: null } }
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
  // 安靜的故事。quiet：蓋章當下不預告誰會來；noCause：牌頂不寫「你之前說了什麼」；wait：隔幾天才來；tag：左上角的分類
  // 魔王不知道紅包的事，只說「還好有你」，不要再加解釋
  { id: 'coffee', on: ['bribe.start.R'], who: 'king', by: 'trapper', quiet: true, noCause: true, tag: '早上', mood: 'happy',
    text: '「還好有你。」（魔王端來一杯咖啡。）',
    left: { label: '謝謝', stamp: 'neutral', fx: {}, after: '魔王點點頭，回去看他的報表。' },
    right: { label: '應該的', stamp: 'neutral', fx: {}, after: '魔王把杯子往你這邊推了一點。' } },
  { id: 'nameList', on: ['guild.deal.R'], who: 'slime', by: 'guild', quiet: true, tag: '理賠申請', mood: 'happy',
    text: '「我們要加保一天！明天要帶小孩去郊遊。」（公會送來的名單上，第一個就是牠們。）',
    left: { label: '不賣', stamp: 'deny', fx: { c: -1 }, then: 'tripBare', after: '「一天也不行喔？好吧。」' },
    right: { label: '賣', stamp: 'ok', fx: { g: 1 }, then: 'tripSafe', after: '「太好了，這樣我們就放心了。」' } },
  { id: 'tripSafe', on: [], who: 'slime', by: 'slime', tag: '理賠申請', mood: 'sad',
    text: '「我們在郊遊的路上被勇者打了。好險昨天有買，謝謝你。」',
    left: { label: '照合約賠', stamp: 'ok', fx: { g: -1, c: 1 }, after: '牠們一隻一隻跟你說謝謝，最小的那隻說了兩次。' },
    right: { label: '多賠一點', stamp: 'ok', fx: { g: -2, c: 2 }, after: '「這麼多？你人真好。」' } },
  { id: 'tripBare', on: [], who: 'slime', by: 'slime', tag: '上次的事', mood: 'sad',
    text: '「我們在郊遊的路上被勇者打了。你昨天是不是知道？」',
    left: { label: '不知道', stamp: 'neutral', fx: {}, after: '「喔。那是我們想太多了，對不起。」' },
    right: { label: '知道', stamp: 'neutral', fx: { c: -2 }, after: '牠們抱起最小的那隻，沒有再說話。' } },
  { id: 'refund', on: ['cyclops.start.R'], who: 'cyclops', by: 'cyclops', tag: '上次的事', mood: 'nervous',
    text: '「你上次多給我一枚。我數了三遍。」（他的鞋子破了一個洞。）',
    left: { label: '收回來', stamp: 'neutral', fx: { g: 1 }, after: '「那就好，我昨天都睡不著。」他踩著破鞋走了。' },
    right: { label: '你留著', stamp: 'ok', fx: { c: 1 }, like: ['cyclops'], after: '「真的可以嗎？」隔天他穿了新鞋，特地抬腳給你看。' } },
  { id: 'pickup', on: ['contact.start.R'], who: 'intern', by: 'mummy', quiet: true, wait: 2, tag: '上次的事', mood: 'nervous',
    text: '「醫院打來，說木乃伊先生腳扭到了，要有人去接他。聯絡人寫的是你。」',
    left: { label: '下班就去', stamp: 'ok', fx: { c: 1 }, like: ['mummy'], after: '他在醫院門口等到天黑。看到你，他說：「你真的來了。」' },
    right: { label: '現在就去', stamp: 'ok', fx: { g: -1, c: 2 }, like: ['mummy'], after: '窗口關了半小時。他看到你，說：「你真的來了。」' } },
  { id: 'limp', on: ['contact.start.L'], who: 'mummy', by: 'mummy', wait: 2, tag: '上次的事', mood: 'sad',
    text: '「我腳扭到了。醫院問我要打給誰，我說不用打，我自己走回來。」',
    left: { label: '下次寫我', stamp: 'ok', fx: { c: 1 }, like: ['mummy'], after: '他馬上拿出保單，已經翻到那一格了。' },
    right: { label: '幫你叫車', stamp: 'ok', fx: { g: -1, c: 1 }, like: ['mummy'], after: '他在車上跟你揮手，揮到轉彎才停。' } },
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
    right: { label: '買個新鍋蓋', fx: { g: -1, c: 1 }, like: ['trapper', 'slime'], after: '工匠把舊的送給老三，還在上面刻了名字。字刻反了，老三說很帥。' } },
  // 第三批（2026-12-31）
  { id: 'ghostBall', on: ['dullahan.goalie.R'], who: 'ghost', by: 'dullahan', mood: 'nervous', text: '「昨天他們把球踢到我家院子。我好心撿起來還他們，他們看到球自己飄過來，全都跑了。」',
    left: { label: '下次別撿', stamp: 'deny', fx: DENY, after: '球現在還在她家院子。她每天晚上自己踢一下。' },
    right: { label: '賠他們一顆新球', fx: { g: -1, c: 1 }, after: '勇者拿到新球很高興。舊的那顆，幽靈小姐說她想留著。' } },
  { id: 'batChoir', on: ['werewolf.song.R'], who: 'vampire', by: 'werewolf', mood: 'angry', text: '「狼人昨晚在門口唱歌，我養的蝙蝠都學會了。牠們倒掛在我床上，唱到現在還沒停。」',
    left: { label: '過兩天就好', stamp: 'deny', fx: DENY, after: '過了兩天，蝙蝠學會了第二首。' },
    right: { label: '賠你一副耳塞', fx: { g: -1, c: 1 }, after: '伯爵睡得很好。好到天黑了都沒起床，請了一天假。' } },
  { id: 'sneezeMeat', on: ['yeti.fridge.R'], who: 'chef', by: 'yeti', mood: 'shock', text: '「冰箱裡那塊肉剛剛打了一個噴嚏。我煮了三十年的菜，沒看過肉感冒。」',
    left: { label: '你聽錯了', fx: DENY, after: '廚師半信半疑，還是拿了一條毛巾，幫那塊肉蓋上。' },
    right: { label: '那是雪怪', fx: { g: -1, c: 1 }, after: '廚師端了一碗熱湯給牠。牠喝了一口，袖子就融掉一點，改喝涼的。' } },
  { id: 'birdNest', on: ['mermaid.sing.R'], who: 'gargoyle', by: 'mermaid', mood: 'nervous', text: '「昨天陽台有人唱歌，我聽到忘記動。等我回過神，頭上已經有一個鳥巢了。」',
    left: { label: '先頂著吧', stamp: 'deny', fx: DENY, after: '牠站得比平常更直。裡面有三顆蛋，牠數過了。' },
    right: { label: '請人搬走', fx: { g: -1, c: 1 }, after: '鳥巢搬到老橡身上。隔天鳥又搬回來，牠說牠也沒辦法。' } },
  { id: 'sorryPunch', on: ['armor.start.L'], who: 'skeleton', by: 'armor', mood: 'sad', text: '「那套鎧甲打了我一拳，一邊打一邊跟我說對不起。我很氣，可是不知道要氣誰。」',
    left: { label: '氣勇者', stamp: 'deny', fx: DENY, after: '他對著城門外喊了一個下午。勇者跟他揮揮手。' },
    right: { label: '賠你一根肋骨', fx: { g: -1, c: 1 }, after: '新的那根特別白。他看了很久，決定把其他的也刷一刷。' } }
];

// ---------- 交情 ----------
const HELP = {
  medusa: { label: '拿下墨鏡', fx: { t: -1 }, after: '她在城門口拿下墨鏡，說了聲「嗨」。最前面的勇者到現在還舉著手。' },
  cerberus: { label: '三顆頭一起叫', fx: { t: -1 }, after: '左邊叫，右邊叫，中間的打了個哈欠。勇者以為有三隻，跑了。' },
  mummy: { label: '翻翻繃帶', fx: { g: 2 }, after: '他從繃帶裡翻出兩枚金幣。上面印的國王，現在也在博物館裡。' },
  cyclops: { label: '替你顧窗口', skip: true, after: '巨人蹲下來，用一隻眼睛看著窗口。對方說他改天再來。' },
  reaper: { label: '去門口站一下', fx: { t: -1 }, after: '死神只是去門口站了一下。勇者想起家裡的瓦斯好像沒關。' },
  dullahan: { label: '去門口掉頭盔', fx: { t: -1 }, after: '他的頭盔滾到勇者腳邊。勇者撿起來要還他，一抬頭，就跑了。' },
  werewolf: { label: '叫一聲', fx: { t: -1 }, after: '他清清喉嚨叫了一聲。遠方的狗都回他，勇者決定改天。' },
  yeti: { label: '在路上吹雪', fx: { t: -1 }, after: '牠對著路口吹了一口氣。勇者回家拿外套，就沒有再出來。' },
  mermaid: { label: '撈護城河', fx: { g: 2 }, after: '她在護城河裡游了一圈，撈到兩枚金幣，還有很多勇者的鞋子。' },
  armor: { label: '替你顧窗口', skip: true, after: '牠坐在你的位子上，一動也不動。對方以為休息了，就先回去。' }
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
  rookie: ['這算偷襲嗎？', '我要記在筆記裡。'],
  dullahan: ['別戳，會滾走。', '那是頭盔，我在上面。'],
  werewolf: ['我會掉毛喔。', '今天不是滿月吧？'],
  yeti: ['冰冰的，對不對？', '手別放太久，會融。'],
  mermaid: ['水冷了，幫我加熱的。', '不用救我，謝謝。'],
  armor: ['敲敲看，有回音。', '裡面沒有人喔。']
};
const SORE = {
  medusa: '「上次你沒賠我。我氣到照了鏡子，在家裡站了兩天。」',
  cerberus: '「上次你拒絕我們。左邊的很氣，右邊的很難過，中間的現在才聽懂。」',
  mummy: '「上次你不賠，我悶到把自己多包了三層。今天是滾過來的。」',
  cyclops: '「上次被你拒絕，我哭了。我只有一隻眼睛，全部都從那裡流。」',
  reaper: '「上次你不賠。沒關係，我記性很好，我們以後一定還會見面。」',
  dullahan: '「上次你不賠。我氣到脖子一直冒火，你看，到現在還沒熄。」',
  werewolf: '「上次你不賠。我難過到毛都豎起來了，三天都壓不下去。」',
  yeti: '「上次你不賠。我哭了一下，眼淚結成冰，今天才把眼睛打開。」',
  mermaid: '「上次你不賠。我在浴缸裡生氣，水都變熱了。」',
  armor: '「上次你不賠。我回去想了很久，心裡空空的。不過我本來就是。」'
};
const FOND = {
  medusa: '「上次謝謝你。勇者最近很吵對吧？要不要我去看他們一眼？」',
  cerberus: '「上次你對我們很好，這件事三顆頭都同意。要不要我們去門口叫一叫？」',
  mummy: '「上次多虧你。我在繃帶裡找到一點舊東西，不知道你用不用得到。」',
  cyclops: '「上次你幫了我。你去休息吧，這裡我看著，我眼睛很大。」',
  reaper: '「上次謝謝你。今天我也沒有客人，可以替你去門口站一下。」',
  dullahan: '「上次謝謝你。我今天有空，要不要我去門口，讓勇者幫我撿頭盔？」',
  werewolf: '「上次謝謝你。我今天嗓子很好，要不要我去門口叫一聲？」',
  yeti: '「上次謝謝你。這幾天有點熱吧？我可以幫你在路口下一點雪。」',
  mermaid: '「上次謝謝你。我看護城河底下亮亮的，要不要我下去撈？」',
  armor: '「上次謝謝你。你去休息，我替你坐著，沒有人看得出來。」'
};
// 檔案室：看完牠的故事以後的近況
const AFTER = {
  medusa: '美杜莎的保單照片拍好了。攝影師是用背影拍的，她說這張最像她。',
  cerberus: '三頭犬阿旺排好了班表。每顆頭都說自己排到的時段最差。',
  mummy: '木乃伊先生把小花繃帶洗乾淨，曬在城門口。勇者以為是投降的旗子。',
  cyclops: '獨眼巨人開了毛線班。第一件作品是城門的圍巾，因為風很大。',
  reaper: '死神開始寫明信片，寄給沒接到的勇者，上面都寫：「不急。」',
  rookie: '小布還是見習勇者。職業那一欄，她改寫成「幫忙的人」。',
  dullahan: '無頭騎士當上正式守門員。頭盔放在球門邊，常常有人拿去裝水喝。',
  werewolf: '狼人先生參加了合唱團。滿月那場要多準備一套大一點的衣服。',
  yeti: '雪怪的新家蓋好了。門口貼著：「請勿生火，可以抱。」',
  mermaid: '人魚小姐回海裡了。她寄信來，說浴缸比較舒服，問還能不能租。',
  armor: '空鎧甲現在站在走廊上，脖子掛了一個牌子：「有人」。'
};

// 突襲與騙子（接在原本的後面；存檔用排第幾張來記，不要插隊或改順序）
const RAIDS = [
  { who: 'medusa', mood: 'sad', text: '「勇者拿鏡子照我。我現在膝蓋以下都是石頭，走不動。」',
    left: { label: '那先站著上班', fx: { c: -1, t: -1 }, after: '她在走廊站了一天。勇者以為是新的雕像，蹲在她腳邊綁鞋帶，一抬頭就起不來了。' },
    right: { label: '請人敲開', fx: { g: -1, c: 1 }, after: '工匠敲了一下午。她說，鞋子上的泥巴也順便敲乾淨了。' } },
  { who: 'medusa', mood: 'angry', text: '「勇者進門都閉著眼睛，一路撞壞我三個花盆。」',
    left: { label: '請他睜開眼睛', fx: { c: -1, t: -1 }, after: '他睜開了。現在門口多了一座石像，手還在摸牆壁。' },
    right: { label: '賠三個花盆', fx: { g: -1, c: 1 }, after: '她買了鐵的。這次換勇者的腳受傷。' },
    clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '三個花盆算一份。她挑了最大的那個，擺在門的正中間。' } },
  { who: 'cerberus', mood: 'shock', text: '「勇者丟了一顆球，我們追了三公里。回來的時候，城已經被逛完了。」',
    left: { label: '球先交出來', fx: { c: -1 }, after: '三顆頭都不肯鬆口。最後球分成了三塊。' },
    right: { label: '買顆球在家玩', fx: { g: -2, c: 1, t: -1 }, after: '勇者一開門，球就滾到腳邊。他們陪玩到天黑，忘了來做什麼。' },
    clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '沒有人叫牠們追。左邊的說是右邊先跑的，右邊的說是中間的。' } },
  { who: 'cerberus', mood: 'sleepy', text: '「勇者在門口唱搖籃曲。左邊的睡了，右邊的睡了，中間的還跟著唱。」',
    left: { label: '買六個耳塞', fx: { g: -1, t: -1 }, after: '牠們聽不到搖籃曲了，也聽不到你叫牠們吃飯。' },
    right: { label: '請他再唱一次', fx: { c: 1, t: 1 }, after: '大家都睡得很好。勇者自己走進去，出來的時候還小聲跟你說晚安。' } },
  { who: 'mummy', mood: 'shock', text: '「勇者受傷了，看我身上有繃帶，就撕去包。他們有五個人。」',
    left: { label: '當作做好事', fx: { c: -1, t: 1 }, after: '五個人都包好了，精神很好，馬上又打了一輪。' },
    right: { label: '賠你新繃帶', fx: { g: -1, c: 1 }, after: '這次他在上面寫了名字。隔天，五個勇者身上都寫著「木乃伊」。' },
    clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '五段算一份。他請五個勇者排成一排，量了總長度。' } },
  { who: 'cyclops', mood: 'angry', text: '「勇者往我眼睛撒胡椒。我只有一隻，沒有別的可以用。」',
    left: { label: '閉著眼睛打', fx: { c: -1, t: -1 }, after: '他亂揮了三個小時。勇者沒被打到，但是躲得很累，先回家了。' },
    right: { label: '賠一副蛙鏡', fx: { g: -1, c: 1 }, after: '蛙鏡也是兩片的。他戴歪一點，剛好蓋住眼睛。' } },
  { who: 'cyclops', mood: 'happy', text: '「勇者說不打了，想跟我合照。外面排了二十個人。」',
    left: { label: '請他們回去', fx: { c: -1, t: -1 }, after: '勇者走了。他在原地蹲了一會，問你他是不是笑得不好看。' },
    right: { label: '一個人收一枚', fx: { g: 2, t: 1 }, after: '他們付得很高興，說明年還要帶全家來。' } },
  { who: 'reaper', mood: 'nervous', text: '「勇者說，下棋贏了就不用跟我走。我輸了。」',
    left: { label: '再下一盤', fx: { c: -1, t: -1 }, after: '他們下到第四天。勇者說他認輸，能不能先讓他回家洗澡。' },
    right: { label: '請人教你下棋', fx: { g: -2, c: 1 }, after: '老師是老橡。第一課上了三天，只走了一步。' },
    clause: { key: 'K2', label: '照條款：自己招來的不賠', fx: {}, after: '是他自己答應要下的。他說對，然後問你要不要也來一盤。' } },
  { who: 'ghost', mood: 'sad', text: '「勇者拿吸塵器追我。我現在有一半在袋子裡。」',
    left: { label: '先用這一半', fx: { c: -1, t: 1 }, after: '勇者拿著袋子回公會，說抓到半隻，領了一半的獎金。' },
    right: { label: '把袋子買回來', fx: { g: -2, c: 1 }, after: '袋子裡還有兩隻襪子和一枚金幣。她說，都是她的。' },
    clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '她說這不是精神損失，是下半身損失。想了想，自己鑽出來了。' } },
  { who: 'dragon', mood: 'shock', text: '「勇者說要幫我刷牙。我張開嘴，他拔了一顆就跑。」',
    left: { label: '你還有很多顆', fx: { c: -1, t: 1 }, after: '牠數了一下，還有六十三顆。勇者把那顆掛在脖子上，到處說是打贏的。' },
    right: { label: '賠一顆金牙', fx: { g: -2, c: 1 }, after: '牠很喜歡，每天晚上都要拿下來數一次。數來數去都是一顆。' } },
  { who: 'vampire', mood: 'angry', text: '「勇者一大早拉開我的窗簾，說房間要通風。我冒煙了。」',
    left: { label: '躲進棺材就好', fx: { c: -1, t: 1 }, after: '伯爵躲了一整天。勇者幫他掃了地、曬了被子，說明天再來。' },
    right: { label: '賠三層窗簾', fx: { g: -2, c: 1, t: -1 }, after: '房間變得很暗。勇者走進去找不到路，兩小時後又從同一個門出來。' } },
  // 第三批（2026-12-31）：新卡一律接在最後面
  { who: 'dullahan', mood: 'angry', text: '「勇者拿水桶潑我的脖子。他說他以為失火了。」',
    left: { label: '自己再點起來', fx: { c: -1, t: -1 }, after: '他跟火焰史萊姆借了火，點得太大。勇者遠遠看到，以為整座城都燒起來了，沒敢進來。' },
    right: { label: '賠你一把傘', fx: { g: -1, c: 1 }, after: '傘撐了一下就燒掉了。他說沒關係，那一下很涼。' } },
  { who: 'werewolf', mood: 'nervous', text: '「勇者幫我戴上項圈，還取了名字。我現在聽到有人叫小黑，就會回頭。」',
    left: { label: '不要回頭就好', fx: { c: -1 }, after: '他忍了一整天。下班的時候有人喊小黑，他還是回頭了。人家在叫一隻貓。' },
    right: { label: '賠條領帶遮住', fx: { g: -1, c: 1 }, after: '領帶打好就看不到了。只是他走路的時候，還是會叮叮噹噹。' },
    clause: { key: 'K3', label: '照條款：精神損失不賠', fx: {}, after: '他說好吧。項圈他自己留著，說尺寸剛好。' } },
  { who: 'yeti', mood: 'sad', text: '「勇者以為我是雪人，在我臉上插了一根紅蘿蔔。我不好意思動，站到現在。」',
    left: { label: '現在可以動了', fx: { c: -1, t: -1 }, after: '牠一動，勇者嚇得連圍巾都沒拿就跑了。牠把圍巾掛在門口，等他回來拿。' },
    right: { label: '賠你看醫生', fx: { g: -2, c: 1 }, after: '醫生把紅蘿蔔拔下來了。牠捨不得丟，放在冰箱裡，每天去看一下。' } },
  { who: 'mermaid', mood: 'shock', text: '「勇者在我的浴缸裡釣魚。他勾到我的頭髮，還說這條很大。」',
    left: { label: '請他放生', fx: { c: -1, t: 1 }, after: '勇者放了她，還跟她合照。隔天，他帶了三個釣友一起來。' },
    right: { label: '賠你一組浴簾', fx: { g: -2, c: 1, t: -1 }, after: '浴簾一拉，勇者說這裡沒有魚，收一收就回家了。' } },
  { who: 'armor', mood: 'nervous', text: '「勇者幫我上油，上得太滑了。我現在站著站著，兩隻手就掉下來。」',
    left: { label: '掉了就撿起來', fx: { c: -1, t: -1 }, after: '有一隻手掉在勇者的肩膀上，像在跟他打招呼。勇者叫得很大聲，跑得也很快。' },
    right: { label: '賠你一盒螺絲', fx: { g: -2, c: 1 }, after: '螺絲鎖得很緊。牠舉手跟你說謝謝，手就放不下來了。' },
    clause: { key: 'K1', label: '照條款：每戶一份', fx: { g: -1 }, after: '兩隻手算一份。牠先裝好右手，再用右手裝左手。' } }
];
const FRAUDS = [
  { who: 'medusa', mood: 'smug', text: '「我是美杜莎。今天頭髮比較乖，沒有動。」',
    left: { label: '那你看我一眼', fx: { c: -1 }, after: '牠看了，你沒有變石像。牠說今天狀況不好，先回去休息。' },
    right: { label: '賠護髮費', fx: { g: -1, c: 1 }, after: '牠拿錢去買了兩條真的蛇。現在不敢回家。' },
    caught: '「名冊上沒有你，蛇上面還有玩具店的標價。」牠說，那天有打折。' },
  { who: 'cerberus', mood: 'nervous', text: '「我是三頭犬。另外兩顆頭今天請假。」',
    left: { label: '三顆到齊再來', fx: { c: -1 }, after: '隔天牠帶了兩個朋友，三隻擠在同一件外套裡。' },
    right: { label: '先賠一顆頭', fx: { g: -1, c: 1 }, after: '牠說謝謝，明天換另外一顆來領。' },
    caught: '「名冊上沒有你，你只是一隻狗。」牠汪了一聲，問你有沒有骨頭。' },
  { who: 'mummy', mood: 'smug', text: '「我睡了三千年，沒空來投保。你們應該從第一天開始算。」',
    left: { label: '那要補三千年保費', fx: { g: 1, c: -1 }, after: '牠算了很久，說可能記錯了，是三天。牠真的付了三天的。' },
    right: { label: '算你有保', fx: { g: -2, c: 1 }, after: '牠領了錢就走。走廊上留下一長條衛生紙。' },
    caught: '「名冊上沒有你，你包的是衛生紙。」外面在下雨，牠問可不可以等雨停再走。' },
  { who: 'cyclops', mood: 'nervous', text: '「我是獨眼巨人。我比較矮，是因為我還在長。」',
    left: { label: '長高了再來', fx: { c: -1 }, after: '五分鐘後牠又來了。這次踩著一張椅子。' },
    right: { label: '賠一箱牛奶', fx: { g: -1, c: 1 }, after: '牠喝完，把貼紙撕掉，兩隻眼睛都跟你說謝謝。' },
    caught: '「名冊上沒有你，另一隻眼睛在貼紙下面。」牠眨了一下，貼紙掉了。' },
  { who: 'reaper', mood: 'proud', text: '「我是死神。你今天不賠我，我明天就來接你。」',
    left: { label: '那明天見', fx: { c: -1, t: -1 }, after: '牠氣得走出門。勇者看到斗篷，嚇得繞路走。隔天牠睡過頭，沒有來。' },
    right: { label: '趕快賠給牠', fx: { g: -2, c: 1 }, after: '牠走得太急，把鐮刀忘在這裡。是掃把做的。' },
    caught: '「名冊上沒有你，鐮刀是紙板做的。」牠說，真的那把拿去磨了。' },
  { who: 'dragon', mood: 'happy', text: '「我是巴洛斯。我變這麼小，是因為洗澡縮水了。」',
    left: { label: '晾乾了再來', fx: { c: -1 }, after: '牠在窗台上曬了一下午，還是只有那麼大。' },
    right: { label: '賠一瓶柔軟精', fx: { g: -1, c: 1 }, after: '牠整瓶倒進澡盆，泡泡從二樓流到大門口。' },
    caught: '「名冊上沒有你，你是一隻壁虎。」牠問，那你們收不收壁虎。' },
  { who: 'treant', mood: 'nervous', text: '「我是一棵樹。葉子都掉光了，現在看起來像一支棍子。」',
    left: { label: '春天再來看看', fx: { c: -1 }, after: '春天到了，牠真的長出一片葉子。牠自己也嚇一跳。' },
    right: { label: '賠一個花盆', fx: { g: -1, c: 1 }, after: '牠站進去，覺得很舒服，就不走了。現在大家都把傘插在那裡。' },
    caught: '「名冊上沒有你，你是我們門口的掃把。」難怪今天沒有人掃地。' },
  { who: 'vampire', mood: 'smug', text: '「我就是伯爵。我白天也能出門，因為有擦防曬。」',
    left: { label: '晚上再來一次', fx: { c: -1 }, after: '牠晚上沒有來。牠寫了一張紙條，說牠怕黑。' },
    right: { label: '賠一瓶防曬', fx: { g: -1, c: 1 }, after: '牠帶去海邊用了。伯爵收到一張明信片，上面寫：「海很漂亮。」' },
    caught: '「名冊上的伯爵，不會吃大蒜麵包。」牠把手上那半條藏到背後。' },
  { who: 'mimic', mood: 'happy', text: '「我是寶箱怪。我今天不咬人，因為在減肥。」',
    left: { label: '打開來看看', fx: { c: -1 }, after: '裡面坐著兩個小孩，正在吃便當。他們請你把蓋子關上。' },
    right: { label: '賠一份減肥餐', fx: { g: -1, c: 1 }, after: '箱子裡伸出一隻手，把餐盒拿進去。過了一會，又遞出來一個空的。' },
    caught: '「名冊上沒有你，箱子下面有四隻腳。」四隻腳站起來，往兩個方向跑。' },
  { who: 'fireslime', mood: 'sad', text: '「我是火焰史萊姆。今天風太大，火被吹熄了。」',
    left: { label: '點著了再來', fx: { c: -1 }, after: '牠跟酒館借了一根火柴，點了很久，只聞到番茄味。' },
    right: { label: '賠一盒火柴', fx: { g: -1, c: 1 }, after: '牠點不著自己，就拿去烤地瓜，還分了你一個。' },
    caught: '「名冊上沒有你，你是番茄醬。」牠問，那薯條可不可以投保。' },
  // 第三批（2026-12-31）：新卡一律接在最後面
  { who: 'dullahan', mood: 'smug', text: '「我是無頭騎士。我的頭放在家裡，沒有帶出來。」',
    left: { label: '那你怎麼看路', fx: { c: -1 }, after: '牠說靠感覺。牠轉身走出去，撞到門，喊了一聲好痛。' },
    right: { label: '賠頂新頭盔', fx: { g: -2, c: 1 }, after: '牠接過去就戴上了，大小剛剛好。' },
    caught: '「名冊上沒有你，你的領子裡有人在打噴嚏。」牠把領子拉高一點，問你這樣呢。' },
  { who: 'werewolf', mood: 'happy', text: '「我是狼人。今天不是滿月，所以我看起來比較像羊。」',
    left: { label: '滿月再來', fx: { c: -1, t: -1 }, after: '滿月那天牠真的來了，對著月亮「咩」了一整晚。勇者在城外數著數著，全都睡著了。' },
    right: { label: '賠一把梳子', fx: { g: -1, c: 1 }, after: '牠梳了一個下午，用梳下來的毛打了一件毛衣送你。' },
    caught: '「名冊上沒有你，你的尖牙掉在桌上了。」牠撿起來戴回去，問你剛剛有沒有看到。' },
  { who: 'yeti', mood: 'nervous', text: '「我是雪怪。我一直掉毛，是因為冬天快過完了。」',
    left: { label: '冬天再來', fx: { c: -1 }, after: '牠走了以後，地上全是羽毛。史萊姆滾過去，變成一隻小雞。' },
    right: { label: '賠一床棉被', fx: { g: -1, c: 1 }, after: '牠把棉花也黏到身上，變得好大一隻，卡在大門口出不去。' },
    caught: '「名冊上沒有你，你黏的是枕頭裡的羽毛。」牠問你有沒有膠水，後面又掉了一塊。' },
  { who: 'mermaid', mood: 'proud', text: '「我是人魚。尾巴有一點皺，是因為我泡太久了。」',
    left: { label: '泡好了再來', fx: { c: -1 }, after: '牠站起來，鞠了一個躬，走了出去。走了三步才想起來，改用跳的。' },
    right: { label: '賠一條新尾巴', fx: { g: -2, c: 1 }, after: '隔天牠拿回來，說腰太緊，想換大一號的。' },
    caught: '「名冊上沒有你，你的尾巴有拉鍊。」牠趕快拉好，問你是從什麼時候開始沒拉的。' },
  { who: 'armor', mood: 'smug', text: '「我是空鎧甲。裡面沒有人。不信你問我。」',
    left: { label: '沒有人就不用賠', fx: { c: -1 }, after: '牠想了想，說有道理，就回去了。走到家才覺得哪裡怪怪的。' },
    right: { label: '賠一罐油', fx: { g: -1, c: 1 }, after: '隔天牠拿來還你，說這罐炒菜不好吃。' },
    caught: '「名冊上沒有你，而且裡面有人在吃餅乾。」聲音停了。一隻手伸出來，問你要不要吃一塊。' }
];

// 雙案擠窗口
const RUSHES = [
  { id: 'dogVsDoor',
    a: { who: 'cerberus', mood: 'sleepy', text: '「勇者在門口丟骨頭，我們快忍不住了！」', miss: '勇者逼近' },
    b: { who: 'mummy', mood: 'shock', text: '「我卡在旋轉門裡，越轉越長！」', miss: '保戶退保' },
    left: { label: '先拉住阿旺', stamp: 'ok', fx: { c: -1, t: -2 }, after: '六隻眼睛盯著骨頭，但是沒有跑。木乃伊轉到打烊，整扇門都變白了。' },
    right: { label: '先停旋轉門', stamp: 'ok', fx: { c: 1, t: 1 }, after: '木乃伊出來了。阿旺也叼著骨頭回來了，後面跟著一排勇者。' } },
  { id: 'hairVsParty',
    a: { who: 'medusa', mood: 'angry', text: '「我要剪頭髮，牠們十二條都不肯！」', miss: '保戶退保' },
    b: { who: 'dragon', mood: 'happy', text: '「今天我生日，來吃飯的要交禮金！」', miss: '錯失現金' },
    left: { label: '先哄那些蛇', stamp: 'ok', fx: { g: -1, c: 2 }, after: '你一條一條哄，最後只修了瀏海。惡龍自己把蛋糕吃完了。' },
    right: { label: '先收禮金', stamp: 'ok', fx: { g: 2, c: -1 }, after: '禮金收了一箱。美杜莎沒剪成，那十二條蛇在開慶祝會。' } },
  { id: 'rockVsRent',
    a: { who: 'cyclops', mood: 'shock', text: '「大石頭滾下來了，我先用手擋著！」', miss: '保戶受傷' },
    b: { who: 'mimic', mood: 'happy', text: '「有人要租我放棉被，先付一年！」', miss: '錯失現金' },
    left: { label: '先去擋石頭', stamp: 'ok', fx: { g: -2, c: 1, t: -1 }, after: '石頭停在大門口。勇者進不來，你也出不去。' },
    right: { label: '先簽租約', stamp: 'ok', fx: { g: 2, c: -1 }, after: '咪咪塞了六條棉被，蓋子合不起來。石頭滾過去，壓扁了一位保戶的午餐。' } },
  { id: 'chatVsClimb',
    a: { who: 'reaper', mood: 'nervous', text: '「有位老先生說再聊五分鐘，聊三天了！」', miss: '保戶退保' },
    b: { who: 'gargoyle', mood: 'angry', text: '「勇者在爬牆，已經踩到我的腳了！」', miss: '勇者逼近' },
    left: { label: '先陪老先生聊', stamp: 'ok', fx: { c: 1, t: 1 }, after: '老先生聊得很開心，決定再活十年。勇者爬上來，也坐下來聽。' },
    right: { label: '先趕勇者', stamp: 'ok', fx: { c: -1, t: -2 }, after: '石像鬼把腳抬起來，勇者就下去了。老先生剛講到他上小學。' } },
  { id: 'roomVsGuard',
    a: { who: 'ghost', mood: 'sad', text: '「我的房間被租給別人了，他看不到我！」', miss: '保戶退保' },
    b: { who: 'boss', mood: 'shock', text: '「小兵們全吃壞肚子，今晚沒人站崗！」', miss: '勇者逼近' },
    left: { label: '先找房客談', stamp: 'ok', fx: { c: 1, t: 1 }, after: '房客說，難怪房租這麼便宜。他們決定一起住。城門開了一整晚。' },
    right: { label: '先找人站崗', stamp: 'ok', fx: { g: -1, t: -2 }, after: '你租了二十個稻草人。勇者在遠處看了一晚，說這裡守得很嚴。' } },
  { id: 'glueVsWallet',
    a: { who: 'slime', mood: 'shock', text: '「我們黏在一起，分不出誰是誰了！」', miss: '保戶退保' },
    b: { who: 'goblin', mood: 'nervous', text: '「我撿到勇者的錢包，要不要打開看？」', miss: '錯失現金' },
    left: { label: '先把牠們分開', stamp: 'ok', fx: { g: -1, c: 2 }, after: '分好了，可是多出一隻。牠們說沒關係，家裡還有房間。' },
    right: { label: '先看錢包', stamp: 'ok', fx: { g: 2, t: 1 }, after: '裡面有兩枚金幣，還有一張紙條：「撿到的人，我知道你在哪裡。」' } },
  { id: 'coinVsNap',
    a: { who: 'accountant', mood: 'angry', text: '「帳差一枚金幣，誰都不准下班！」', miss: '錯失現金' },
    b: { who: 'skeleton', mood: 'sleepy', text: '「我站著睡著了，大門好像是開的……」', miss: '勇者逼近' },
    left: { label: '先找金幣', stamp: 'ok', fx: { g: 2, t: 1 }, after: '找到了，墊在桌腳下面。墊了兩枚。門開到早上，桌子也歪了。' },
    right: { label: '先去關門', stamp: 'ok', fx: { g: -1, t: -1 }, after: '門關好了。你幫小兵蓋了毯子，會計骷髏說，毯子也要記帳。' } },
  { id: 'birdVsPit',
    a: { who: 'treant', mood: 'nervous', text: '「小鳥在我頭上下蛋，我不敢動！」', miss: '保戶退保' },
    b: { who: 'trapper', mood: 'smug', text: '「洞裡有四個勇者，要不要收過夜費？」', miss: '錯失現金' },
    left: { label: '先顧小鳥', stamp: 'ok', fx: { g: -1, c: 1 }, after: '蛋孵出來了，小鳥都叫老橡媽媽。洞裡的勇者等太久，自己爬走了。' },
    right: { label: '先收過夜費', stamp: 'ok', fx: { g: 2, c: -1 }, after: '勇者付了錢，還給那個洞四顆星。老橡打了一個噴嚏，小鳥搬家了。' } },
  { id: 'signVsMirror',
    a: { who: 'fireslime', mood: 'shock', text: '「我打了噴嚏，把告示牌燒起來了！」', miss: '保戶退保' },
    b: { who: 'mirror', mood: 'nervous', text: '「我照到一百個勇者！……有些是倒影。」', miss: '勇者逼近' },
    left: { label: '先滅火', stamp: 'ok', fx: { c: 1, t: 1 }, after: '火滅了。牌子剩下一半，寫著「歡迎」。勇者看到，就走進來了。' },
    right: { label: '先數勇者', stamp: 'ok', fx: { c: -1, t: -2 }, after: '數完只有十個。你把鏡子轉過去，勇者看到一百個自己，先跑了。' } },
  { id: 'luggageVsScarf',
    a: { who: 'box', mood: 'shock', text: '「搬家公司以為我是行李，要載我走！」', miss: '保戶退保' },
    b: { who: 'mom', mood: 'happy', text: '「我織了一箱圍巾，一條一枚，快來賣！」', miss: '錯失現金' },
    left: { label: '先去追車', stamp: 'ok', fx: { g: -1, c: 1 }, after: '車追到了。箱子說，新家其實不錯，靠窗。' },
    right: { label: '先賣圍巾', stamp: 'ok', fx: { g: 2, c: -1 }, after: '圍巾賣光了。隔天箱子寄來一張明信片，郵戳很遠。' } }
];
// 稀有突發（cond 是觸發條件，見 game.js 的 condOk）
const RARES = [
  { id: 'rare_piggy', cond: 'lowG', who: 'slime', noVerify: true, mood: 'nervous', text: '「聽說你沒錢了。這是我們全家存的，有三枚，其中一枚是巧克力。」',
    left: { label: '你們自己留著', fx: { c: 1 }, after: '牠們說你人很好，回家拉了一個鄰居來投保。巧克力在路上就吃掉了。' },
    right: { label: '先跟你們借', fx: { g: 2, c: -1 }, after: '你寫了借據。老三把借據貼在門口，每個路過的都看得到。' } },
  { id: 'rare_chair', cond: 'lowG', who: 'mirror', noVerify: true, mood: 'smug', text: '「你沒錢了吧？我照過了，這裡最值錢的是一把椅子。就是你坐的那把。」',
    left: { label: '賣掉，站著上班', fx: { g: 3, c: -1 }, after: '椅子賣了三枚。有位保戶覺得你變高了，以為換了人，就回去了。' },
    right: { label: '椅子要留著', fx: { c: 1, t: 1 }, after: '你坐著，慢慢聽完每個人說話。勇者聽說有位子，也想來坐一下。' } },
  { id: 'rare_cake', cond: 'highC', who: 'mimic', noVerify: true, mood: 'happy', text: '「今天是保戶大會，大家都到了！可是蛋糕只有一個。」',
    left: { label: '切小塊一點', fx: { c: -1, t: -1 }, after: '一人分到一口，有位保戶只舔到盤子。勇者在窗外數了數人頭，決定改天再來。' },
    right: { label: '再買三個', fx: { g: -2, c: 1, t: -1 }, after: '大家吃飽了，唱歌唱到半夜。勇者說太吵，睡不好，隔天沒力氣來。' } },
  { id: 'rare_number', cond: 'highC', who: 'mummy', noVerify: true, mood: 'nervous', text: '「排隊的人太多，號碼牌不夠。我就寫在繃帶上，現在寫到肚子了。」',
    left: { label: '今天發到這裡', fx: { g: 1, c: -1 }, after: '後面的先回家了，大廳也不用點燈。他洗了澡，號碼全部糊掉了。' },
    right: { label: '買一台叫號機', fx: { g: -2, c: 1, t: -1 }, after: '叫號機很大聲。勇者在城外聽到「三百號」，以為裡面有三百個。' } },
  { id: 'rare_tents', cond: 'highT', who: 'reaper', noVerify: true, mood: 'nervous', text: '「山下都是勇者的帳篷。我先來跟你說一聲，我這禮拜會很忙。」',
    left: { label: '請你去散個步', fx: { c: -1, t: -1 }, after: '他走過每一頂帳篷，跟大家說晚安。隔天少了一半。有位保戶也遇到他，退保回鄉下了。' },
    right: { label: '那你先休息', fx: { c: 2, t: 2 }, after: '他在窗口旁邊睡了一下午。排隊的都很安靜，還有兩位當場加保。山下又多了幾頂帳篷。' } },
  { id: 'rare_glasses', cond: 'highT', who: 'medusa', noVerify: true, mood: 'smug', text: '「門口勇者太多了。我出去一下，墨鏡先放你這裡。」',
    left: { label: '好，慢走', fx: { c: -1, t: -1 }, after: '她五分鐘就回來了。門口現在很安靜，也很擠，保戶要側著身體才進得來。' },
    right: { label: '墨鏡戴好', fx: { c: 1, t: 1 }, after: '她陪大家一起排隊。有個勇者走過來，問她墨鏡在哪裡買的。' } },
  { id: 'rare_beard', cond: 'frauds2', who: 'box', noVerify: true, mood: 'sad', text: '「我是賣道具的。你最近抓太多騙子，我的假鬍子都賣不掉了。」',
    left: { label: '買一副來用', fx: { g: -1, t: -1 }, after: '你戴著假鬍子下班。勇者在路上攔住你，問你有沒有看到你。' },
    right: { label: '請他補繳稅', fx: { g: 2, c: -1 }, after: '他繳完稅，店就關了。有位保戶來窗口哭，說他只剩臉上這一副。' } },
  { id: 'rare_confess', cond: 'fooled', who: 'goblin', noVerify: true, mood: 'sad', text: '「我上次騙過你，你沒有發現。我睡不著，拿錢來還。」',
    left: { label: '收下', fx: { g: 2, t: 1 }, after: '哥布林當晚睡得很好。勇者聽說這裡騙得過，也想來試試看。' },
    right: { label: '拿去投保吧', fx: { c: 1 }, after: '牠投保了，這次寫真名。名字很長，寫到背面去了。' } },
  { id: 'rare_song', cond: 'clauses3', who: 'tavern', noVerify: true, mood: 'happy', text: '「有人把你的條款編成歌，今晚在我店裡唱。要不要來收錢？」',
    left: { label: '去收錢', fx: { g: 2, c: -1 }, after: '你收到兩枚。他們當場改了歌詞，改成在罵你，比原本好聽。' },
    right: { label: '請大家喝一杯', fx: { g: -2, c: 2 }, after: '歌紅了。現在保戶一進門，就先唱第三條給你聽。' } },
  { id: 'rare_autograph', cond: 'clauses3', who: 'vampire', noVerify: true, mood: 'proud', text: '「你的條款我全部讀完了。寫得很好，我睡著兩次。可以簽名嗎？」',
    left: { label: '簽在封面', fx: { c: 2, t: 1 }, after: '伯爵每天睡前唸一頁，鄰居聽了，來了兩位投保。勇者也借去看，看得很認真。' },
    right: { label: '一本賣兩枚', fx: { g: 2, c: -1 }, after: '他買了。翻到最後一頁，上面寫「售出概不退錢」。他很佩服，也很生氣。' } }
];

// 併進原本的資料
const D = window.DESK_DATA, E = window.DESK_EVENTS, F = window.DESK_FRIENDS, H = window.DESK_HOOKS, O = window.DESK_OFFICE;
const { rookie, ...clients } = WHO;
if (D) { Object.assign(D.WHO, clients); D.ARCS.push(...ARCS); D.RAIDS.push(...RAIDS); D.FRAUDS.push(...FRAUDS); }
if (E) { E.WHO.rookie = rookie; E.EVENTS.push(...EVENTS); E.RUSHES.push(...RUSHES); E.RARES.push(...RARES); }
if (window.DESK_LINKS) window.DESK_LINKS.push(...LINKS);
if (F) { Object.assign(F.HELP, HELP); F.CHATS.push(...CHATS); Object.assign(F.POKE, POKE); }
if (H) { Object.assign(H.SORE, SORE); Object.assign(H.FOND, FOND); }
if (O) Object.assign(O.AFTER, AFTER);
return { WHO, ARCS, RAIDS, FRAUDS, RUSHES, RARES, EVENTS, LINKS, CHATS, POKE, HELP, SORE, FOND, AFTER };
})();
