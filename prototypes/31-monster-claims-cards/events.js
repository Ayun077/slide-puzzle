// 《魔物保險公司：理賠窗口》非保險事件：公司日常、魔界大小事
// 格式同 cards.js 的故事線；每天會抽 1 條保險故事線＋1 條事件故事線。
window.DESK_EVENTS = (() => {
const WHO = {
  intern: { name: '史萊姆實習生', glyph: '實', color: '#7fd6a0' },
  reporter: { name: '《魔界日報》記者', glyph: '報', color: '#5a5a7a' },
  isekai: { name: '轉生勇者', glyph: '轉', color: '#f5e08a' },
  tour: { name: '新手村旅行社', glyph: '旅', color: '#f2a65a' },
  crow: { name: '魔界氣象台', glyph: '鴉', color: '#4a4a5a' },
  union: { name: '冒險者工會代表', glyph: '工', color: '#5b8fd6' },
  mayor: { name: '新手村村長', glyph: '村', color: '#c7b07a' },
  accountant: { name: '會計骷髏', glyph: '帳', color: '#cfc9b8' },
  cat: { name: '魔王的貓', glyph: '貓', color: '#3a3a3a' },
  chef: { name: '員工餐廳廚師', glyph: '廚', color: '#b07a4a' },
  bard: { name: '吟遊詩人', glyph: '詩', color: '#d68fd6' },
  merchant: { name: '寶箱補貨商人', glyph: '商', color: '#d6b25a' },
  heroMom: { name: '勇者的媽媽', glyph: '媽', color: '#f0b8a0' }
};

const EVENTS = [
  { id: 'intern', who: 'intern', nodes: {
    start: { mood: 'nervous', text: '「您好！我是新來的實習生。請問文件要放哪裡？……啊，我好像把它吃掉了。」',
      left: { label: '叫他去倉庫幫忙', fx: { c: -1 }, after: '實習生開心地滑向倉庫，留下一道黏黏的痕跡。有位來辦事的魔物踩到黏液滑倒，氣得退保。', next: 'warehouse' },
      right: { label: '耐心教他歸檔', fx: { g: -1 }, after: '你花了一整個下午，實習生終於學會「文件不能吃」。', next: 'filing' } },
    warehouse: { mood: 'proud', text: '「報告！倉庫裡的過期申請書，我全部消化掉了！」',
      left: { label: '誰叫你吃的！', fx: { c: -1 }, after: '有幾位魔物的申請書不見了，他們很不高興。', next: null },
      right: { label: '做得好', fx: { g: 1, t: 1 }, after: '倉庫空出來了，魔王把它租給哥布林開了第二家酒館。冒險者也跟著來喝酒了。', next: null } },
    filing: { mood: 'happy', text: '「我學會歸檔了！而且我分裂成 3 隻，可以同時處理 3 件申請。」',
      left: { label: '只付一隻的薪水', fx: { g: 1, c: -1 }, after: '3 隻實習生同時嘆了一口氣。窗口變得很冷淡，有位魔物退保。', next: null },
      right: { label: '轉成正職', fx: { g: -1, c: 1 }, set: 'internHired', after: '實習生成了正式員工。魔物們覺得窗口變親切了。（也變黏了）', next: null } }
  } },

  { id: 'reporter', who: 'reporter', nodes: {
    start: { mood: 'smug', text: '「我是《魔界日報》的記者。聽說貴公司常常拒賠？能發表一下看法嗎？」',
      left: { label: '無可奉告', fx: { c: -1 }, after: '記者在筆記本上寫了很大的「無可奉告」，還畫了底線。', next: 'bad' },
      right: { label: '我們很照顧魔物', fx: { g: -1 }, after: '記者點點頭，倒掛在天花板上寫筆記。臨走前，記者要了一筆車馬費。', next: 'good' } },
    good: { mood: 'nervous', text: '「報導刊出了：〈理賠窗口的溫柔〉。不過有讀者投書問：『那為什麼我被拒賠？』」',
      left: { label: '不回應', fx: { c: -1 }, after: '報導效應還在，投保的魔物多了幾位。投書越來越多，有幾位魔物退保了。', next: null },
      right: { label: '公開道歉並補賠', fx: { g: -2, c: 2 }, after: '頭版標題：〈保險公司認錯了！〉。魔物們排隊來投保。', next: null } },
    bad: { mood: 'smug', text: '「報導刊出了：〈保險公司的冷血窗口〉，配圖是你的大頭照。」',
      left: { label: '告報社', fx: { g: -1 }, after: '官司打輸了，報社還加印了一萬份。', next: null },
      right: { label: '買廣告挽回形象', fx: { g: -2, c: 2 }, after: '廣告標語：「我們有溫度（大約攝氏 2 度）」。效果意外地好。', next: null } }
  } },

  { id: 'isekai', who: 'isekai', nodes: {
    start: { mood: 'nervous', text: '「我是從別的世界轉生過來的勇者。在原本的世界，我其實是……保險業務員。」',
      left: { label: '所以呢？', fx: { t: 1 }, after: '轉生勇者推了推眼鏡：「所以我很懂你們的痛。」他回去跟隊友抱怨保險公司態度很差。', next: 'pitch' },
      right: { label: '請坐請坐', fx: { g: -1 }, after: '轉生勇者熟練地遞出名片，名片上印著另一個世界的公司名稱。（你泡了公司最貴的茶）', next: 'pitch' } },
    pitch: { mood: 'happy', text: '「我不想打魔王了。能讓我在這裡上班嗎？我很會推銷保單。」',
      left: { label: '勇者不能錄用', fx: { t: 1 }, after: '轉生勇者垂頭喪氣地回去打魔物，下手特別重。', next: null },
      right: { label: '錄用', fx: { g: -2, c: -1, t: -1 }, set: 'isekaiHired', after: '轉生勇者換上了公司制服。勇者小隊少了一個人，魔物們則嚇得退了幾張保單。', next: 'sales' } },
    sales: { mood: 'proud', text: '「報告！我一天賣出了 15 張保單。客戶是……冒險者公會的勇者們。」',
      left: { label: '退掉！我們只保魔物', fx: { g: -1 }, after: '轉生勇者把保單一張一張撕掉，邊撕邊哭。退費手續費公司出。', next: null },
      right: { label: '照收', fx: { g: 2, c: -1 }, after: '魔物們發現勇者也買了同一家的保險，心情很複雜。', next: null } }
  } },

  { id: 'tour', who: 'tour', nodes: {
    start: { mood: 'happy', text: '「我們想辦『地城一日遊』，帶人類觀光客參觀魔物的日常。保險公司能幫忙協調嗎？」',
      left: { label: '太危險了', fx: { c: 1, t: 1 }, after: '旅行社改辦「遠眺魔王城一日遊」，用望遠鏡看。觀光客回去到處說魔王城的弱點。魔物們倒是鬆了一口氣。', next: null },
      right: { label: '試試看', fx: { g: 1, t: 1 }, after: '第一團觀光客出發了，每人都簽了切結書。團員裡混了幾個便服勇者。', next: 'day' } },
    day: { mood: 'nervous', text: '「觀光客把史萊姆當成可愛的寵物，一直摸。史萊姆們有點困擾，但也有點開心。」',
      left: { label: '停辦', fx: { g: -1 }, after: '你賠了旅行社一筆違約金。史萊姆們有點失落，在門口等了一整天。', next: null },
      right: { label: '繼續辦', fx: { g: 1, c: -1, t: -1 }, after: '人類開始覺得魔物沒那麼可怕，公會的討伐委託變少了。不過有幾隻史萊姆被摸到受不了，退保了。', next: null } }
  } },

  { id: 'birthday', who: 'king', nodes: {
    start: { mood: 'stern', text: '「下週是我即位三百年。保險公司打算怎麼表示？」',
      left: { label: '獻上一份保單', fx: { g: -1 }, after: '你獻上「紀念日當天被打倒險」。魔王看了條款三秒：「你在詛咒我？」還是收下了。（保費是你自掏腰包付的）', next: 'claim' },
      right: { label: '全體員工列隊致敬', fx: { g: -2, c: 1 }, after: '魔物們在王座廳排得歪歪扭扭。魔王一句話也沒說，只點了點頭。隔天，有魔物說想跟著這種老闆，來投保了。', next: null } },
    claim: { mood: 'angry', text: '「紀念日當天，勇者真的打進了王座廳。照你的保單，理賠。……宴會也被他們吃光了，一併算進去。」',
      left: { label: '只賠被打倒的部分', fx: { g: -1 }, after: '魔王收下理賠金，一言不發。那天晚上，王座廳的燈亮到天亮。', next: null },
      right: { label: '連宴會一起賠', fx: { g: -2, c: 1 }, after: '魔王用理賠金重辦宴會，請全公司吃飯。致詞只有一句：「明年，城門不會再破。」魔物們聽了很安心，又多了一位保戶。', next: null } }
  } },

  { id: 'heroMom', who: 'heroMom', nodes: {
    start: { mood: 'sad', text: '「我兒子是勇者阿爾文。他每天在外面打打殺殺……能不能幫他保個險？媽媽很擔心。」',
      left: { label: '我們只保魔物', fx: { t: 1 }, after: '勇者的媽媽留下一盒自己烤的餅乾，說「那請你們手下留情」。勇者聽說媽媽被拒絕，有點生氣。', next: null },
      right: { label: '好的，媽媽', fx: { g: 1, c: -1 }, set: 'momClient', after: '勇者的媽媽付了一年保費，附上一張紙條：「請多照顧我兒子」。', next: 'call' } },
    call: { who: 'hero', mood: 'shock', text: '「你們……幫我媽保了險？她每天寫信叫我『不要讓保險公司為難』。」',
      left: { label: '我們只是做生意', fx: { c: -1, t: -1 }, after: '勇者這週出任務時，特別小心不打壞東西。但魔物們聽說你跟勇者攀關係，有點不高興。', next: null },
      right: { label: '你媽很愛你', fx: { c: -2, t: -2 }, after: '勇者哭了，決定這週回家吃飯，不出任務。魔物們知道後，覺得你跟勇者走太近，有兩位退保了。', next: null } }
  } },

  { id: 'eclipse', who: 'crow', nodes: {
    start: { mood: 'happy', text: '「嘎！氣象預報：本週將有日蝕，魔物們力量大增，勇者會很難打。」',
      left: { label: '通知魔物們低調點', fx: { g: -1, c: 1 }, after: '魔物們很低調地度過了日蝕，順便睡了個午覺。（發公告花了一點錢）', next: null },
      right: { label: '推出「日蝕強化險」', fx: { g: 2, t: 1 }, after: '魔物們買了強化險，日蝕當天跑去挑釁勇者。勇者記仇了。', next: 'after' } },
    after: { who: 'slime', mood: 'nervous', text: '「日蝕結束了，我們的力量也沒了。那些被我們挑釁過的勇者全都回來了……強化險能延長嗎？」',
      left: { label: '只保日蝕當天', fx: { c: -1, t: 1 }, after: '史萊姆們被追著打了一整天，邊逃邊罵合約。', next: null },
      right: { label: '幫忙寫道歉信', fx: { g: -1, t: -1 }, after: '史萊姆們寫了一封黏黏的道歉信。勇者們讀完，手也被黏住，三天拿不了劍。', next: null } }
  } },

  { id: 'flood', who: 'crow', nodes: {
    start: { mood: 'shock', text: '「嘎！暴雨警報：地下城可能會淹水。」',
      left: { label: '不用準備', fx: {}, after: '你看了看窗外，覺得雨好像沒那麼大。', next: 'flooded' },
      right: { label: '發沙包給魔物', fx: { g: -1, c: 1 }, after: '地下城保住了。史萊姆們用剩下的沙包堆了一座城堡。', next: null } },
    flooded: { who: 'boss', mood: 'shock', text: '「地下城淹水了！我的房間變成游泳池，勇者們跑來玩水。」',
      left: { label: '天災不賠', fx: { c: -1 }, after: '骷髏將軍穿著泳圈在房間裡漂來漂去，看起來很憂鬱。', next: null },
      right: { label: '理賠', fx: { g: -2, c: 1 }, after: '骷髏將軍把房間改成室內泳池，向勇者收門票。', next: null } }
  } },

  { id: 'strike', who: 'union', nodes: {
    start: { mood: 'angry', text: '「冒險者工會宣布罷工！委託報酬太低，大家拒絕出任務！」',
      left: { label: '看戲就好', fx: { c: -1, t: -1 }, after: '魔物們度過了平靜的幾天，地城裡傳出了久違的打呼聲。沒有勇者上門，有位魔物覺得保險好像沒必要，退保了。', next: 'end' },
      right: { label: '偷偷贊助罷工基金', fx: { g: -2, t: -3 }, after: '罷工延長了一週。冒險者們在公會門口烤肉，魔物們在地城裡烤肉。', next: null } },
    end: { who: 'guild', mood: 'happy', text: '「罷工結束了，公會調高了報酬。冒險者們幹勁十足。」',
      left: { label: '……', fx: { t: 2 }, after: '久違出門的冒險者們打得特別起勁。', next: null },
      right: { label: '送花籃祝賀復工', fx: { g: -1, t: 1 }, after: '冒險者們收到花籃，覺得魔物保險公司人還不錯，下手輕了一點。', next: null } }
  } },

  { id: 'festival', who: 'mayor', nodes: {
    start: { mood: 'happy', text: '「新手村要辦『勇者祭』，想請貴公司贊助一個攤位。」',
      left: { label: '不贊助', fx: { t: 1 }, after: '村長很失望，改請哥布林酒館贊助。（哥布林酒館答應了）勇者祭改成了「打魔物祭」。', next: null },
      right: { label: '贊助「開寶箱」攤位', fx: { g: -1, t: -1 }, after: '攤位招牌寫著：「開寶箱，抽好禮」。', next: 'booth' } },
    booth: { who: 'mimic', mood: 'proud', text: '「攤位大受歡迎！我自願當道具……今天被打開了 300 次。」',
      left: { label: '這是志工服務', fx: { c: -1 }, after: '寶箱怪工會發表聲明：「志工不是免費勞工」。', next: null },
      right: { label: '給咪咪加班費', fx: { g: -1, c: 1 }, after: '咪咪說，這是牠這輩子最受歡迎的一天。', next: null } }
  } },

  { id: 'ledger', who: 'accountant', nodes: {
    start: { mood: 'nervous', text: '「我是公司的會計。帳本有個洞，好像有人一直在偷拿金幣。」',
      left: { label: '你查查看', fx: { g: -1 }, after: '會計骷髏推了推眼鏡（他沒有眼睛，但戴了眼鏡）。（會計的加班費要算你的）', next: 'culprit' },
      right: { label: '別查了，補上就好', fx: { g: -1 }, after: '帳本的洞補上了。過了幾天，又破了一個。', next: null } },
    culprit: { mood: 'nervous', text: '「查到了。是魔王。每天一枚金幣，從來沒簽過單。」',
      left: { label: '假裝沒看到', fx: { g: -1 }, after: '帳本上的洞一天比一天大。你學會了在這座城裡，有些東西不該看。', next: null },
      right: { label: '寄帳單給魔王', fx: { g: 2, c: -1 }, after: '魔王付錢了，但看你的眼神不太對勁。魔物們聽說你連魔王都敢收錢，有點怕你。', next: 'revenge' } },
    revenge: { who: 'king', mood: 'stern', text: '「你寄了帳單給我。」（王座廳安靜得連骨頭都不敢響。）',
      left: { label: '是我錯了', fx: { g: -1 }, after: '魔王拿起帳單，當著你的面慢慢撕成兩半：「記住你今天說的話。」', next: null },
      right: { label: '帳就是帳', fx: { g: -2, c: 2 }, after: '魔王沉默很久，然後笑了：「很好。這座城需要不怕死的人。」你的獎金拿去補帳了。魔物們聽說連魔王都照帳付錢，放心來投保。', next: null } }
  } },

  { id: 'cat', who: 'cat', nodes: {
    start: { mood: 'smug', text: '「喵。」（魔王的貓把一份理賠申請推下了桌子。）',
      left: { label: '撿起來', fx: { g: -1 }, after: '貓看著你撿起來，然後又推了一次。你花了一整個早上撿文件。', next: 'sit' },
      right: { label: '讓牠推', fx: { c: -1 }, after: '那份申請是骷髏將軍的。骷髏將軍很傷心。', next: 'sit' } },
    sit: { mood: 'sleepy', text: '「喵。」（貓坐在今天所有的文件上，不肯走。）',
      left: { label: '把貓抱走', fx: { g: -1 }, after: '貓抓花了你的手，也抓花了三份合約。', next: null },
      right: { label: '今天提早下班', fx: { g: 1, c: -1 }, after: '你跟貓一起曬了一下午的太陽。這是你上班以來最平靜的一天。', next: null } }
  } },

  { id: 'canteen', who: 'chef', nodes: {
    start: { mood: 'nervous', text: '「員工餐廳的預算被砍了。今天午餐只剩史萊姆果凍……不是用史萊姆做的，我保證。」',
      left: { label: '就吃果凍吧', fx: { c: -1 }, after: '果凍在盤子裡微微地抖了一下。應該只是錯覺。來辦事的魔物看到午餐只有果凍，覺得公司快倒了。', next: 'jelly' },
      right: { label: '自掏腰包加菜', fx: { g: -1, c: 1 }, after: '大家吃得很開心，來辦事的魔物聞香而來，順便續了保。', next: null } },
    jelly: { who: 'slime', mood: 'shock', text: '「我們聽說員工餐廳在賣史萊姆果凍……真的不是用我們做的嗎？」',
      left: { label: '真的不是', fx: { c: -1 }, after: '史萊姆一家半信半疑地走了，邊走邊回頭。', next: null },
      right: { label: '請你們來試吃', fx: { g: -1, c: 1 }, after: '史萊姆們試吃後說「有家的味道」。大家都不敢多問。', next: null } }
  } },

  { id: 'bard', who: 'bard', nodes: {
    start: { mood: 'happy', text: '「我想寫一首勇者打倒魔王的英雄歌。可以採訪一下魔物保險公司嗎？」',
      left: { label: '不接受採訪', fx: { t: 1 }, after: '詩人寫了一首〈沉默的保險公司〉。很難聽。勇者們聽了這首歌，更討厭保險公司了。', next: null },
      right: { label: '請他喝酒，說說魔物的辛酸', fx: { g: -1, t: -1 }, after: '你請詩人喝了一整晚。詩人聽著聽著，在筆記本上滴了好幾滴眼淚。', next: 'song' } },
    song: { mood: 'proud', text: '「新歌〈寶箱怪的眼淚〉在酒館爆紅了！冒險者們聽了都說，以後開寶箱要溫柔一點。」',
      left: { label: '要求版稅', fx: { g: 1, t: 1 }, after: '詩人不情願地付了。新歌被改名成〈某保險公司很貪財〉。', next: null },
      right: { label: '免費授權', fx: { g: -1, c: 1, t: -1 }, after: '這首歌傳遍大陸。魔物們覺得終於有人懂他們了。你還出錢幫他印了歌本。', next: null } }
  } },

  { id: 'merchant', who: 'merchant', nodes: {
    start: { mood: 'nervous', text: '「我負責幫地城的寶箱補貨。最近勇者太多，補都補不完。想跟貴公司談個合作。」',
      left: { label: '沒興趣', fx: { t: 1 }, after: '商人扛著一袋藥草走了，袋子上寫著「掉落物」。商人轉頭把地城地圖賣給了勇者。', next: null },
      right: { label: '什麼合作？', fx: { g: -1 }, after: '商人壓低聲音，從懷裡拿出一疊傳單。（先收了一筆諮詢費）', next: 'ad' } },
    ad: { mood: 'smug', text: '「寶箱裡改放貴公司的傳單。勇者一打開寶箱，就會看到你們的廣告。」',
      left: { label: '太缺德了', fx: { c: -1 }, after: '商人聳聳肩，改放自己的傳單。商人改放自己的傳單：「魔物互助會，理賠比較快」。', next: null },
      right: { label: '好主意', fx: { g: 1, c: 1, t: 1 }, after: '勇者們打開寶箱，只看到一張保險傳單，氣得把寶箱也砸了。', next: null } }
  } },

  { id: 'retire', who: 'king', nodes: {
    start: { mood: 'sad', text: '「三百年了。勇者殺不完，城門修不完。……如果我不當魔王，你覺得我還能做什麼？」',
      left: { label: '魔王城需要您', fx: { g: -1, c: 1 }, after: '魔王閉上眼：「……也是。」然後繼續批公文，順手把你的預算也批掉一點。魔物們聽說魔王不走，安心續了保。', next: null },
      right: { label: '幫您規劃退休金', fx: { g: -1 }, set: 'kingRetire', after: '你熬夜做了一份試算表。魔王看了一整晚，在背面寫下三個字：「麵包店」。', next: null } }
  } }
];

const ENDINGS = {
  isekai: { title: '轉生業務員的話術', desc: '轉生勇者走到城門口，對勇者小隊推銷「魔王城討伐險」。小隊聽完一個小時的說明，決定改天再來。' },
  retire: { title: '魔王的麵包店', desc: '勇者打到城門口，發現魔王已經退休，正在門口賣麵包。勇者買了一條，回家了。' }
};

return { WHO, EVENTS, ENDINGS };
})();
