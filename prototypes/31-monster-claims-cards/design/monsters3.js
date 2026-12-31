// 第三批魔物的故事（2026-12-31 試讀中，還沒進遊戲）。格式跟 newcomers.js 一樣，定案後併過去
window.DESK_MONSTERS3 = (() => {
const WHO = {
  dullahan: { name: '無頭騎士', glyph: '頭', color: '#7f8fb8' },
  werewolf: { name: '狼人先生', glyph: '狼', color: '#a39486' },
  yeti: { name: '雪怪', glyph: '雪', color: '#e8f0f4' },
  mermaid: { name: '人魚小姐', glyph: '魚', color: '#6cc0b0' },
  armor: { name: '空鎧甲', glyph: '鎧', color: '#b4bcc6' }
};
const DENY = { c: -1 };
const TITLE = { dullahan: '頭盔被踢走了', werewolf: '投保的是人', yeti: '只剩一個門把', mermaid: '我本來就在家', armor: '被勇者穿走三天' };
const ARCS = [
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
// 牽連：選了那一邊，隔天鄰居找上門
const LINKS = [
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
const POKE = {
  dullahan: ['別戳，會滾走。', '那是頭盔，我在上面。'],
  werewolf: ['我會掉毛喔。', '今天不是滿月吧？'],
  yeti: ['冰冰的，對不對？', '手別放太久，會融。'],
  mermaid: ['水冷了，幫我加熱的。', '不用救我，謝謝。'],
  armor: ['敲敲看，有回音。', '裡面沒有人喔。']
};
const HELP = {
  dullahan: { label: '去門口掉頭盔', fx: { t: -1 }, after: '他的頭盔滾到勇者腳邊。勇者撿起來要還他，一抬頭，就跑了。' },
  werewolf: { label: '叫一聲', fx: { t: -1 }, after: '他清清喉嚨叫了一聲。遠方的狗都回他，勇者決定改天。' },
  yeti: { label: '在路上吹雪', fx: { t: -1 }, after: '牠對著路口吹了一口氣。勇者回家拿外套，就沒有再出來。' },
  mermaid: { label: '撈護城河', fx: { g: 2 }, after: '她在護城河裡游了一圈，撈到兩枚金幣，還有很多勇者的鞋子。' },
  armor: { label: '替你顧窗口', skip: true, after: '牠坐在你的位子上，一動也不動。對方以為休息了，就先回去。' }
};
const SORE = {
  dullahan: '「上次你不賠。我氣到脖子一直冒火，你看，到現在還沒熄。」',
  werewolf: '「上次你不賠。我難過到毛都豎起來了，三天都壓不下去。」',
  yeti: '「上次你不賠。我哭了一下，眼淚結成冰，今天才把眼睛打開。」',
  mermaid: '「上次你不賠。我在浴缸裡生氣，水都變熱了。」',
  armor: '「上次你不賠。我回去想了很久，心裡空空的。不過我本來就是。」'
};
const FOND = {
  dullahan: '「上次謝謝你。我今天有空，要不要我去門口，讓勇者幫我撿頭盔？」',
  werewolf: '「上次謝謝你。我今天嗓子很好，要不要我去門口叫一聲？」',
  yeti: '「上次謝謝你。這幾天有點熱吧？我可以幫你在路口下一點雪。」',
  mermaid: '「上次謝謝你。我看護城河底下亮亮的，要不要我下去撈？」',
  armor: '「上次謝謝你。你去休息，我替你坐著，沒有人看得出來。」'
};
const AFTER = {
  dullahan: '無頭騎士當上正式守門員。頭盔放在球門邊，常常有人拿去裝水喝。',
  werewolf: '狼人先生參加了合唱團。滿月那場要多準備一套大一點的衣服。',
  yeti: '雪怪的新家蓋好了。門口貼著：「請勿生火，可以抱。」',
  mermaid: '人魚小姐回海裡了。她寄信來，說浴缸比較舒服，問還能不能租。',
  armor: '空鎧甲現在站在走廊上，脖子掛了一個牌子：「有人」。'
};
return { WHO, TITLE, ARCS, LINKS, POKE, HELP, SORE, FOND, AFTER };
})();
