// 《魔物保險公司：理賠窗口》非保險事件：公司日常、魔界大小事
// 格式同 cards.js 的故事線；每天會抽 1 條保險故事線＋1 條事件故事線。
window.DESK_EVENTS = (() => {
const WHO = {
  intern: { name: '史萊姆實習生', glyph: '實', color: '#7fd6a0' },
  reporter: { name: '《魔界日報》記者', glyph: '報', color: '#5a5a7a' },
  isekai: { name: '轉生勇者', glyph: '轉', color: '#f5e08a' },
  tour: { name: '新手村旅行社', glyph: '旅', color: '#f2a65a' },
  union: { name: '冒險者工會代表', glyph: '工', color: '#5b8fd6' },
  mayor: { name: '新手村村長', glyph: '村', color: '#c7b07a' },
  accountant: { name: '會計骷髏', glyph: '帳', color: '#cfc9b8' },
  chef: { name: '員工餐廳廚師', glyph: '廚', color: '#b07a4a' },
  bard: { name: '吟遊詩人', glyph: '詩', color: '#d68fd6' },
  merchant: { name: '寶箱補貨商人', glyph: '商', color: '#d6b25a' },
  heroMom: { name: '勇者的媽媽', glyph: '媽', color: '#f0b8a0' }
};

// story: true 的兩條（ledger、retire）已併入主線 story.js，不再隨機抽；留著給舊的局中存檔用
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
      left: { label: '無可奉告', stamp: 'deny', fx: { c: -1 }, after: '記者在筆記本上寫了很大的「無可奉告」，還畫了底線。', next: 'bad' },
      right: { label: '我們很照顧魔物', fx: { g: -1 }, after: '記者點點頭，倒掛在天花板上寫筆記。臨走前，記者要了一筆車馬費。', next: 'good' } },
    good: { mood: 'nervous', text: '「報導刊出了：〈理賠窗口的溫柔〉。不過有讀者投書問：『那為什麼我被拒賠？』」',
      left: { label: '不回應', stamp: 'deny', fx: { c: -1 }, after: '報導效應還在，投保的魔物多了幾位。投書越來越多，有幾位魔物退保了。', next: null },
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
      left: { label: '勇者不能錄用', stamp: 'deny', fx: { t: 1 }, after: '轉生勇者垂頭喪氣地回去打魔物，下手特別重。', next: null },
      right: { label: '錄用', fx: { g: -2, c: -1, t: -1 }, set: 'isekaiHired', after: '轉生勇者換上了公司制服。勇者小隊少了一個人，魔物們則嚇得退了幾張保單。', next: 'sales' } },
    sales: { mood: 'proud', text: '「報告！我一天賣出了 15 張保單。客戶是……冒險者公會的勇者們。」',
      left: { label: '退掉！我們只保魔物', fx: { g: -1 }, after: '轉生勇者把保單一張一張撕掉，邊撕邊哭。退費手續費公司出。', next: null },
      right: { label: '照收', fx: { g: 2, c: -1 }, after: '魔物們發現勇者也買了同一家的保險，心情很複雜。', next: null } }
  } },

  { id: 'tour', who: 'tour', nodes: {
    start: { mood: 'happy', text: '「我們想辦『地城一日遊』，帶人類觀光客參觀魔物的日常。保險公司能幫忙協調嗎？」',
      left: { label: '太危險了', stamp: 'deny', fx: { c: 1, t: 1 }, after: '旅行社改辦「遠眺魔王城一日遊」，用望遠鏡看。觀光客回去到處說魔王城的弱點。魔物們倒是鬆了一口氣。', next: null },
      right: { label: '試試看', fx: { g: 1, t: 1 }, after: '第一團觀光客出發了，每人都簽了切結書。團員裡混了幾個便服勇者。', next: 'day' } },
    day: { mood: 'nervous', text: '「觀光客把史萊姆當成可愛的寵物，一直摸。史萊姆們有點困擾，但也有點開心。」',
      left: { label: '停辦', fx: { g: -1 }, after: '你賠了旅行社一筆違約金。史萊姆們有點失落，在門口等了一整天。', next: null },
      right: { label: '繼續辦', fx: { g: 1, c: -1, t: -1 }, after: '人類開始覺得魔物沒那麼可怕，公會的討伐委託變少了。不過有幾隻史萊姆被摸到受不了，退保了。', next: null } }
  } },

  { id: 'birthday', who: 'king', nodes: {
    start: { mood: 'stern', text: '「下週是我即位三百年。保險公司打算怎麼表示？」',
      left: { label: '獻上一份保單', fx: { g: -1 }, after: '你獻上「紀念日當天被打倒險」。魔王看了條款三秒：「你在詛咒我？」還是收下了。（保費是你自掏腰包付的）', next: 'claim' },
      right: { label: '全體員工列隊致敬', fx: { g: -2, c: 1 }, after: '魔物們在王座廳排得歪歪扭扭。魔王一句話也沒說，只點了點頭。隔天，有魔物說想跟著這種老闆，來投保了。', next: null } },
    claim: { mood: 'angry', text: '「紀念日當天，真的有一隊勇者溜進王座廳。照你的保單，理賠。……宴會也被他們吃光了，一併算進去。」',
      left: { label: '只賠被打倒的部分', fx: { g: -1 }, after: '魔王收下理賠金，一言不發。那天晚上，王座廳的燈亮到天亮。', next: null },
      right: { label: '連宴會一起賠', fx: { g: -2, c: 1 }, after: '魔王用理賠金重辦宴會，請全公司吃飯。致詞只有一句：「明年，城門不會再破。」魔物們聽了很安心，又多了一位保戶。', next: null } }
  } },

  { id: 'heroMom', who: 'heroMom', nodes: {
    start: { mood: 'sad', text: '「我兒子是勇者阿爾文。他每天在外面打打殺殺……能不能幫他保個險？媽媽很擔心。」',
      left: { label: '我們只保魔物', stamp: 'deny', fx: { t: 1 }, after: '勇者的媽媽留下一盒自己烤的餅乾，說「那請你們手下留情」。勇者聽說媽媽被拒絕，有點生氣。', next: null },
      right: { label: '好的，媽媽', fx: { g: 1, c: -1 }, set: 'momClient', after: '勇者的媽媽付了一年保費，附上一張紙條：「請多照顧我兒子」。', next: 'call' } },
    call: { who: 'hero', mood: 'shock', text: '「你們……幫我媽保了險？她每天寫信叫我『不要讓保險公司為難』。」',
      left: { label: '我們只是做生意', fx: { c: -1, t: -1 }, after: '勇者這週出任務時，特別小心不打壞東西。但魔物們聽說你跟勇者攀關係，有點不高興。', next: null },
      right: { label: '你媽很愛你', fx: { c: -2, t: -2 }, after: '勇者哭了，決定這週回家吃飯，不出任務。魔物們知道後，覺得你跟勇者走太近，有兩位退保了。', next: null } }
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
      left: { label: '不贊助', stamp: 'deny', fx: { t: 1 }, after: '村長很失望，改請哥布林酒館贊助。（哥布林酒館答應了）勇者祭改成了「打魔物祭」。', next: null },
      right: { label: '贊助「開寶箱」攤位', fx: { g: -1, t: -1 }, after: '攤位招牌寫著：「開寶箱，抽好禮」。', next: 'booth' } },
    booth: { who: 'mimic', mood: 'proud', text: '「攤位大受歡迎！我自願當道具……今天被打開了 300 次。」',
      left: { label: '這是志工服務', fx: { c: -1 }, after: '寶箱怪工會發表聲明：「志工不是免費勞工」。', next: null },
      right: { label: '給咪咪加班費', fx: { g: -1, c: 1 }, after: '咪咪說，這是牠這輩子最受歡迎的一天。', next: null } }
  } },

  { id: 'ledger', story: true, who: 'accountant', nodes: {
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
      left: { label: '不接受採訪', stamp: 'deny', fx: { t: 1 }, after: '詩人寫了一首〈沉默的保險公司〉。很難聽。勇者們聽了這首歌，更討厭保險公司了。', next: null },
      right: { label: '請他喝酒，說說魔物的辛酸', fx: { g: -1, t: -1 }, after: '你請詩人喝了一整晚。詩人聽著聽著，在筆記本上滴了好幾滴眼淚。', next: 'song' } },
    song: { mood: 'proud', text: '「新歌〈寶箱怪的眼淚〉在酒館爆紅了！冒險者們聽了都說，以後開寶箱要溫柔一點。」',
      left: { label: '要求版稅', fx: { g: 1, t: 1 }, after: '詩人不情願地付了。新歌被改名成〈某保險公司很貪財〉。', next: null },
      right: { label: '免費授權', fx: { g: -1, c: 1, t: -1 }, after: '這首歌傳遍大陸。魔物們覺得終於有人懂他們了。你還出錢幫他印了歌本。', next: null } }
  } },

  { id: 'merchant', who: 'merchant', nodes: {
    start: { mood: 'nervous', text: '「我負責幫地城的寶箱補貨。最近勇者太多，補都補不完。想跟貴公司談個合作。」',
      left: { label: '沒興趣', stamp: 'deny', fx: { t: 1 }, after: '商人扛著一袋藥草走了，袋子上寫著「掉落物」。商人轉頭把地城地圖賣給了勇者。', next: null },
      right: { label: '什麼合作？', fx: { g: -1 }, after: '商人壓低聲音，從懷裡拿出一疊傳單。（先收了一筆諮詢費）', next: 'ad' } },
    ad: { mood: 'smug', text: '「寶箱裡改放貴公司的傳單。勇者一打開寶箱，就會看到你們的廣告。」',
      left: { label: '太缺德了', stamp: 'deny', fx: { c: -1 }, after: '商人聳聳肩，改放自己的傳單。商人改放自己的傳單：「魔物互助會，理賠比較快」。', next: null },
      right: { label: '好主意', fx: { g: 1, c: 1, t: 1 }, after: '勇者們打開寶箱，只看到一張保險傳單，氣得把寶箱也砸了。', next: null } }
  } },

  { id: 'retire', story: true, who: 'king', nodes: {
    start: { mood: 'sad', text: '「三百年了。勇者殺不完，城門修不完。……如果我不當魔王，你覺得我還能做什麼？」',
      left: { label: '魔王城需要您', fx: { g: -1, c: 1 }, after: '魔王閉上眼：「……也是。」然後繼續批公文，順手把你的現金也批掉一點。魔物們聽說魔王不走，安心續了保。', next: null },
      right: { label: '幫您規劃退休金', fx: { g: -1 }, set: 'kingRetire', after: '你熬夜做了一份試算表。魔王看了一整晚，在背面寫下三個字：「麵包店」。', next: null } }
  } },

  // ---------- 擴充魔界大小事（10 條） ----------
  { id: 'slimeIpo', who: 'accountant', nodes: {
    start: { mood: 'proud', text: '「史萊姆一家提議把公司『股份分裂化』上市上櫃，讓全魔界都能買我們的股票。」',
      left: { label: '太冒險了', stamp: 'deny', fx: { c: -1 }, after: '會計骷髏收起簡報，史萊姆們失望地合體回原本大小。', next: null },
      right: { label: '籌備上市！', fx: { g: -1, c: 1 }, after: '你和會計連夜寫了公開說明書，史萊姆負責蓋黏黏的騎縫章。', next: 'bell' } },
    bell: { who: 'slime', mood: 'happy', text: '「上市鐘準備好了！只要我們正式敲鐘，公司就會變成全魔界第一家上市保險公司！」',
      left: { label: '還是先穩健經營', fx: { g: 1, c: -1 }, after: '你退還了認購金，史萊姆小股東們有點失落。', next: null },
      right: { label: '敲鐘上市！', fx: { g: 2, t: 1 }, set: 'slimeIpo', after: '鐘聲響徹地城！魔物們瘋狂搶購股票，連新手村的勇者都好奇跑來圍觀。', next: null } }
  } },

  { id: 'heroTax', who: 'mayor', nodes: {
    start: { mood: 'stern', text: '「你們地城半夜魔物叫太大聲，新手村睡不著！來收一筆『魔界噪音環境稅』。」',
      left: { label: '拒繳，去找魔王談', fx: { t: 1 }, after: '村長氣呼呼地回村，把懸賞單的獎金提高了一點。', next: null },
      right: { label: '繳錢買耳塞送村民', fx: { g: -1, t: -1 }, after: '新手村這幾天睡得特別香，勇者都睡過頭了。', next: 'gift' } },
    gift: { who: 'mayor', mood: 'happy', text: '「耳塞好評如潮！村民問能不能再贊助一批『防打呼眼罩』？」',
      left: { label: '我們不是百貨公司', stamp: 'deny', fx: { t: 1 }, after: '村長嘆了口氣：「好吧，那勇者們準時起床囉。」', next: null },
      right: { label: '贊助！順便印廣告', fx: { g: -1, t: -1, c: 1 }, after: '眼罩上印滿了魔物保險的標誌，意外很有宣傳效果。', next: null } }
  } },

  { id: 'chefStrike', who: 'chef', nodes: {
    start: { mood: 'angry', text: '「物價漲太兇了！不幫員工餐廳加預算，明天起全公司只供應大蒜麵包！」',
      left: { label: '大蒜麵包很好吃啊', fx: { c: -1 }, after: '吸血鬼伯爵經過餐廳門口直接暈倒，氣得退保。', next: 'garlicWar' },
      right: { label: '追加伙食費', fx: { g: -1, c: 1 }, after: '餐廳端出炭烤龍息牛排，魔物們為了蹭飯紛紛續保。', next: null } },
    garlicWar: { who: 'vampire', mood: 'angry', text: '「員工餐廳的大蒜味飄到理賠窗口了！立刻停賣，否則我號召不死族抗議！」',
      left: { label: '餐廳歸廚師管', stamp: 'deny', fx: { c: -2 }, after: '不死族在窗口外舉牌抗議，臭氣與怨氣沖天。', next: null },
      right: { label: '加裝抽油煙機', fx: { g: -2, t: -1 }, after: '抽油煙機把蒜味全排向城外，順便燻走了兩個潛行的盜賊。', next: null } }
  } },

  { id: 'bardRoast', who: 'bard', nodes: {
    start: { mood: 'smug', text: '「我在酒館辦了『魔界吐槽大會』，壓軸單元是模仿你面無表情蓋駁回章！」',
      left: { label: '發律師函警告', fx: { g: -1, t: 1 }, after: '詩人把律師函當成演出海報貼在門口，票房翻倍。', next: null },
      right: { label: '買票去現場自嘲', fx: { g: -1, c: 1 }, after: '你上台講了三個史萊姆詐保笑話，全場笑翻。', next: 'encore' } },
    encore: { who: 'bard', mood: 'happy', text: '「觀眾愛死你的冷面笑話了！要不要合辦一場『魔物防詐宣導巡演』？」',
      left: { label: '我還要上班', stamp: 'deny', fx: { c: -1 }, after: '詩人遺憾地抱著魯特琴走了。', next: null },
      right: { label: '合辦巡演！', fx: { g: -1, c: 1, t: -1 }, after: '巡演大成功，魔物們學乖了，勇者也在台下聽得入迷。', next: null } }
  } },

  { id: 'merchantFake', who: 'merchant', nodes: {
    start: { mood: 'smug', text: '「我進了一批『厚紙板假寶箱』，成本只要原價一成！買去擺地城，勇者絕對看不出來！」',
      left: { label: '太敷衍了，不買', stamp: 'deny', fx: { c: -1 }, after: '商人嘀咕著：「真寶箱怪工會才不想你們省錢呢。」', next: null },
      right: { label: '買一批試試', fx: { g: 1, t: -1 }, after: '勇者砍開十個紙箱全是空的，懷疑人生地回村了。', next: 'rain' } },
    rain: { who: 'merchant', mood: 'nervous', text: '「糟糕……地城太潮濕，那批紙板寶箱全部軟掉塌下來了。要補貨木頭的嗎？」',
      left: { label: '自己吞下去', fx: { c: -1 }, after: '魔物們看著滿地濕紙板，覺得公司越來越寒酸。', next: null },
      right: { label: '貼錢換防水木箱', fx: { g: -2, c: 1 }, after: '新木箱結實耐用，寶箱怪們試躺後給了五星好評。', next: null } }
  } },

  { id: 'tourBoss', who: 'tour', nodes: {
    start: { mood: 'happy', text: '「人類觀光客瘋狂敲碗『跟骷髏將軍合照 VIP 團』！團費公司可以分紅！」',
      left: { label: '將軍會生氣，拒絕', fx: { t: 1 }, after: '旅行社把方案改成「討伐骷髏將軍實戰團」賣給公會了。', next: null },
      right: { label: '安排將軍接客', fx: { g: 2, c: -1 }, after: '骷髏將軍被迫比了整天愛心，其他魔物覺得這公司太血汗了。', next: 'photo' } },
    photo: { who: 'boss', mood: 'angry', text: '「今天有個觀光客趁合照偷拔我一根手指骨當紀念品！這是工傷吧！」',
      left: { label: '算表演耗損', fx: { c: -2 }, after: '骷髏將軍氣得把 VIP 牌子折成兩半。', next: null },
      right: { label: '發雙倍出場費安撫', fx: { g: -1, c: 1, t: -1 }, after: '將軍收下獎金，順便在合照區貼上「摸骨頭一律格殺」。', next: null } }
  } },

  { id: 'impAudit', who: 'imp', nodes: {
    start: { mood: 'stern', text: '「突擊內稽！把你抽屜打開，檢查有沒有漏蓋章的申請書或偷藏點心！」',
      left: { label: '大方給他查', fx: { g: -1, c: 1 }, after: '小惡魔只查到半包餅乾，順手沒收了，但給了你一份「廉潔窗口」認證。', next: 'report' },
      right: { label: '塞一袋金幣打發', fx: { g: -1, t: -1 }, after: '小惡魔秒懂，轉身去查冒險者公會的逃漏稅了。', next: null } },
    report: { who: 'imp', mood: 'happy', text: '「廉潔窗口評鑑通過！魔王問你要發『公開表揚獎狀』還是『低調發獎金』？」',
      left: { label: '公開表揚', fx: { c: 1, t: 1 }, after: '大紅布條掛在城門口，魔物紛紛來投保，勇者也知道了窗口位置。', next: null },
      right: { label: '低調發獎金', fx: { g: 2, c: -1 }, after: '獎金入帳，但小惡魔碎念你太市儈，少介紹了一位保戶。', next: null } }
  } },

  { id: 'kingSleep', who: 'king', nodes: {
    start: { mood: 'sleepy', text: '「本王批公文批到失眠了。保險公司有沒有賣『一夜好眠險』？」',
      left: { label: '本公司沒這險種', stamp: 'deny', fx: { g: -1 }, after: '魔王揉著太陽穴：「連這點創意都沒有。」隔天扣了你一點現金。', next: null },
      right: { label: '立刻特調熱牛奶保單', fx: { g: -1, c: 1 }, after: '魔王喝完熱牛奶罕見地睡了八小時，隔天精神百倍地替公司背書。', next: 'dream' } },
    dream: { who: 'king', mood: 'proud', text: '「本王夢到勇者還沒走到城門就迷路了。把這份好兆頭印成文宣發下去。」',
      left: { label: '印黑白傳單省錢', fx: { c: 1, t: 1 }, after: '魔物士氣上升，但勇者拿到傳單氣得加緊練等。', next: null },
      right: { label: '印精裝版畫海報', fx: { g: -1, t: -1, c: 1 }, after: '精美的海報讓新手村以為魔王城固若金湯，好幾個勇者打退堂鼓。', next: null } }
  } }
];

// ---------- 條件觸發稀有事件（平常抽不到，達成特定極端狀態才突然插隊） ----------
const RARE_EVENTS = [
  { id: 'rare_loan', cond: 'lowG', who: 'imp', noVerify: true, mood: 'smug',
    text: '「聽說金庫快見底了？我們『魔界地下錢莊』提供無抵押救急金 3 G！利息……第 2 週結算時再算。」',
    left: { label: '寧可吃土也不借', stamp: 'deny', fx: { c: -1 }, after: '小惡魔嘖了一聲收起契約。消息傳開，有位魔物擔心公司倒閉先退保了。' },
    right: { label: '簽下緊急借款！', fx: { g: 3, t: 1 }, set: 'loanShark', after: '金庫瞬間回血！但小惡魔笑得令人發毛：「第 2 週結算時若還不出 5 G，這間公司就歸我們囉。」' } },

  { id: 'rare_sellDesk', cond: 'lowG', who: 'king', noVerify: true, mood: 'stern',
    text: '「金庫只剩幾個銅板了。要我把你窗口的吊燈和紅布條拆去典當換現金嗎？」',
    left: { label: '拆吧，活下去要緊', fx: { g: 2, c: -1 }, after: '辦公室變得光禿禿的，但金庫撐住了。有隻魔物覺得公司快倒了，退保。' },
    right: { label: '我撐得住，別拆！', fx: { c: 1, t: 1 }, after: '魔王點頭：「有骨氣。」魔物們被你的堅持感動，勇者卻聽說你們快破產而蠢蠢欲動。' } },

  { id: 'rare_crowded', cond: 'highC', who: 'mimicUnion', noVerify: true, mood: 'shock',
    text: '「保戶太多了！排隊魔物把窗口大門都擠裂了，史萊姆被壓成薄餅！」',
    left: { label: '限號排隊，先到先審', fx: { c: -1, g: 1 }, after: '窗口恢復秩序，省下一筆裝修費，但排在最後的魔物氣得退保。' },
    right: { label: '緊急擴建二號窗口', fx: { g: -2, c: 1, t: -1 }, after: '雙窗口同時蓋章效率翻倍！排隊盛況把偵查的勇者直接嚇跑了。' } },

  { id: 'rare_poach', cond: 'highC', who: 'goblin', noVerify: true, mood: 'smug',
    text: '「隔壁『地城互助會』派商業間諜混在排隊人潮裡發傳單，號稱『投保就送免費麥酒』來挖角！」',
    left: { label: '請骷髏將軍轟出去', fx: { t: 1 }, after: '間諜被轟飛出城門，正好撞到路過的冒險者小隊引來騷動。' },
    right: { label: '加碼送保戶紀念印章', fx: { g: -1, c: 1 }, after: '魔物們愛死了限定橡皮章，反而把對面的商業間諜也拉來投保了。' } },

  { id: 'rare_spy', cond: 'highT', who: 'box', noVerify: true, mood: 'nervous',
    text: '「咳……我是普通的箱子。請問魔王城的後門鑰匙放哪裡？……我只是替理賠檔案問的。」（箱子縫裡露出一把勇者長劍）',
    left: { label: '故意給他假地圖！', fx: { t: -2, g: -1 }, after: '紙箱搖搖晃晃地溜走了。隔天勇者小隊照著假地圖全部掉進史萊姆沼澤。（畫假圖花了一點墨水錢）' },
    right: { label: '當場掀開紙箱抓包！', fx: { c: 1, t: -1 }, after: '勇者阿爾文尷尬地抱著紙箱奪門而出，全公司魔物拍手叫好。' } },

  { id: 'rare_evac', cond: 'highT', who: 'slime', noVerify: true, mood: 'shock',
    text: '「勇者大軍已經集結在山腳下了！大家想連夜搬家，申請集體加買『逃難旅平險』！」',
    left: { label: '穩住軍心，拒保逃難', fx: { c: -2, t: -1 }, after: '幾隻膽小的魔物退保逃跑，留下的魔物則咬牙準備死守。' },
    right: { label: '照單全收！', fx: { g: 2, t: 1 }, after: '逃難保費塞滿金庫，但地城防線變空，勇者推進得更快了。' } },

  { id: 'rare_ace', cond: 'frauds2', who: 'reporter', noVerify: true, mood: 'proud',
    text: '「聽說你連續識破了好幾起無保單詐保！《魔界日報》想專訪『魔眼稽查員』傳奇！」',
    left: { label: '高調受訪，震懾騙子', fx: { g: 2, t: 1 }, after: '專訪見報後，保險公司名聲大噪、公會卻決定派高手來會會你。' },
    right: { label: '低調婉拒，專心看名冊', fx: { c: 1, t: -1 }, after: '保戶們覺得你沉穩可靠，連勇者都聽說這家窗口不好惹。' } },

  { id: 'rare_lawyer', cond: 'clauses3', who: 'mimicUnion', noVerify: true, mood: 'angry',
    text: '「你手上的免責條款越來越多，字還印得比螞蟻小！工會要求重印大字版合約！」',
    left: { label: '白紙黑字，恕不重印', stamp: 'deny', fx: { c: -1, g: 1 }, after: '省下了印刷費，但寶箱怪們開始互相提醒簽約要帶放大鏡。' },
    right: { label: '重印大字版＋附贈茶水', fx: { g: -1, c: 2 }, after: '工會大讚你童叟無欺，立刻拉了兩位新魔物來簽約。' } },

  { id: 'rare_boycott', cond: 'denyMany', who: 'mimicUnion', noVerify: true, mood: 'angry',
    text: '「連拒這麼多單！魔物們在窗口外拉布條抗議『黑心保險』！」',
    left: { label: '硬撐不理，照章辦事', stamp: 'deny', fx: { c: -2, t: 1 }, after: '抗議登上《魔界日報》，兩位保戶憤而退保、勇者也趁亂看笑話。' },
    right: { label: '發慰問金平息眾怒', fx: { g: -2, c: 1 }, after: '撒錢發點心才把群眾勸散，金庫痛失一筆。' } },

  { id: 'rare_grudge', cond: 'denySame', who: 'dragon', noVerify: true, mood: 'angry',
    text: '「你已經連續拒我兩次了！今天不給個交代，我就拆了你的招牌！」',
    left: { label: '請保全架出去', stamp: 'deny', fx: { c: -1, t: 2 }, after: '大吵一架驚動整條街！保戶心寒退保，勇者循著火藥味逼近。' },
    right: { label: '賠禮道歉＋補貼', fx: { g: -2 }, after: '掏出賠禮才把對方安撫下來，好險招牌保住了。' } },

  { id: 'rare_class', cond: 'frauds2', who: 'goblin', noVerify: true, mood: 'nervous',
    text: '「騙子們開會，說你的窗口最難騙。大家想請你去上一堂課。」',
    left: { label: '教他們改行', fx: { g: -1, t: -1 }, after: '來了十二個，有三個真的改行去賣鞋，專賣勇者太緊的鞋。' },
    right: { label: '收學費', fx: { g: 2, t: 1 }, after: '學費收到了。學生畢業以後，都去幫勇者騙門票。' } },

  { id: 'rare_borrow', cond: 'frauds2', who: 'imp', noVerify: true, mood: 'smug',
    text: '「你抓騙子很行。別的窗口想借你去一天，有加班費。」',
    left: { label: '我這裡走不開', fx: { c: 1 }, after: '排隊的魔物聽到了，回家叫朋友也來投保。' },
    right: { label: '去一天', fx: { g: 2, c: -1 }, after: '加班費拿到了。有位老客戶等不到你，先退保回家。' } },

  { id: 'rare_tea', cond: 'highC', who: 'mom', noVerify: true, mood: 'happy',
    text: '「你們的隊伍排到我家門口了。我煮了茶，結果大家坐下就不走。」',
    left: { label: '請大家先回去', fx: { g: 1, c: -1 }, after: '隊伍散了。媽媽把剩下的茶賣給路人，分你一半。' },
    right: { label: '付茶錢', stamp: 'ok', fx: { g: -2, t: -2 }, after: '整條街都坐滿魔物在喝茶。勇者看了一眼，轉頭就走。' } },

  { id: 'rare_ladder', cond: 'highT', who: 'trapper', noVerify: true, mood: 'smug',
    text: '「勇者要在城外蓋梯子，木頭是跟我買的。要賣他短一點的嗎？」',
    left: { label: '賣短的', fx: { c: -1, t: -2 }, after: '梯子差了一截。勇者跑來退貨，在你的窗口大吵，嚇跑一位保戶。' },
    right: { label: '賣貴一點', fx: { g: 3, t: 1 }, after: '木頭賣了好價錢。梯子也剛好夠長。' } },

  { id: 'rare_dragonLoan', cond: 'lowG', who: 'dragon', noVerify: true, mood: 'sleepy',
    text: '「聽說你們沒錢了。我可以給你 3 枚，可是你下班要來講故事給我聽。」',
    left: { label: '下班去講故事', fx: { g: 3, c: -1 }, after: '惡龍每次都聽到一半就睡著。有位魔物來找你，等不到人就退保了。' },
    right: { label: '不用了，謝謝', fx: { c: 1, t: 1 }, after: '大家聽說你沒錢了，有位魔物拿零錢來投保。勇者也聽說了。' } }
];

const ENDINGS = {
  isekai: { title: '轉生業務員的話術', desc: '轉生勇者走到城門口，對勇者小隊推銷「魔王城討伐險」。小隊聽完一個小時的說明，決定改天再來。' },
  retire: { title: '魔王的麵包店', desc: '魔王週末在村口賣麵包。勇者忙著排隊，沒空攻城。金庫再也沒少過一枚金幣。' },
  loan: { title: '地下錢莊接管保險公司', desc: '第 2 週結算日，金庫還不出高利貸的 5 G。小惡魔把保險公司改成「魔界融資中心」，連勇者進門都被推銷辦了分期付款。' },
  ipo: { title: '史萊姆保險上市上櫃', desc: '勇者衝進城門口時，正逢魔物保險公司掛牌上市。魔王順手塞給勇者兩張原始股，勇者立刻決定先別拆魔王城，等漲停再說。' },
  fired_quota: { title: '修城費短缺，就地解雇', desc: '週五查帳日，修城費沒湊齊，城牆的洞補不起來，下週又有一堆房子要賠。魔王面無表情地把你的印章收走，宣布明天起改由寶箱怪兼任理賠窗口。' },
  daily_win: { title: '今日特勤完美結案！', desc: '你在魔鬼特規下撐滿五天並準時繳清修城費！魔王滿意地點頭，把你的名字刻在本日榮譽榜上。' }
};

const RUSHES = [
  { id: 'gateVsRent',
    a: { who: 'dragon', mood: 'angry', text: '「城門火球陣沒油了！快撥款補火！」', miss: '勇者逼近' },
    b: { who: 'tavern', mood: 'happy', text: '「前線大爆滿！快批許可，今晚稅金翻倍！」', miss: '錯失進帳' },
    left: { label: '先救火球陣', fx: { g: -1, t: -1 }, stamp: 'ok', after: '火牆重燃把勇者烤回山坡，酒館老闆氣到把酒倒進護城河。' },
    right: { label: '先批酒館許可', fx: { g: 2, t: 1 }, stamp: 'ok', after: '稅金爆賺入庫！順便把城門火油借去烤串，勇者趁隙摸上來。' } },
  { id: 'shieldVsRoster',
    a: { who: 'boss', mood: 'shock', text: '「骷髏防線快散架了！急需骨粉補給！」', miss: '勇者逼近' },
    b: { who: 'slime', mood: 'sad', text: '「地下室漏水淹到巢穴，快賠我們搬家！」', miss: '保戶退保' },
    left: { label: '先補骷髏防線', fx: { c: -1, t: -1 }, stamp: 'ok', after: '骨粉一撒骷髏全員站直，史萊姆氣呼呼游出城退保。' },
    right: { label: '先安撫史萊姆', fx: { c: 1, t: 1 }, stamp: 'ok', after: '史萊姆搬進乾爽新窩留五星好評，勇者靠定位找到外牆缺口。' } },
  { id: 'trapVsGold',
    a: { who: 'trapper', mood: 'angry', text: '「落石陷阱卡彈，撥 1G 立刻修好！」', miss: '保戶受傷' },
    b: { who: 'vampire', mood: 'smug', text: '「我要買戰時尊榮險，現在簽就付現！」', miss: '錯失現金' },
    left: { label: '先修落石陷阱', fx: { g: -1, c: 1 }, stamp: 'ok', after: '機關咔噠復位，伯爵等不及甩披風走人，差點被門夾到。' },
    right: { label: '先簽伯爵大單', fx: { g: 2, c: -1 }, stamp: 'ok', after: '現金直接進帳！外頭傳來「叩」一聲——落石誤砸了路過保戶。' } },
  { id: 'gargoyleVsGhost',
    a: { who: 'gargoyle', mood: 'angry', text: '「瞭望塔被箭射裂了，批料修塔！」', miss: '勇者逼近' },
    b: { who: 'ghost', mood: 'sad', text: '「聖光彈照進宿舍，我們快被超渡了！」', miss: '保戶退保' },
    left: { label: '先修瞭望塔', fx: { c: -1, t: -1 }, stamp: 'ok', after: '石像鬼爬回高塔警戒，宿舍幽靈頂著聖光含淚退保搬家。' },
    right: { label: '先遮宿舍聖光', fx: { c: 1, t: 1 }, stamp: 'ok', after: '拉上黑布保住幽靈宿舍，瞭望塔少一角讓勇者當成觀景台。' } },
  { id: 'mimicVsTreant',
    a: { who: 'mimic', mood: 'happy', text: '「趁亂賣『防勇者假寶箱』，收益對分！」', miss: '錯失現金' },
    b: { who: 'treant', mood: 'shock', text: '「勇者放火燒護城林了！急調滅火理賠！」', miss: '勇者逼近' },
    left: { label: '先分假寶箱利潤', fx: { g: 2, t: 1 }, stamp: 'ok', after: '金幣叮噹入袋！護城林煙燻香味飄太遠，勇者以為在烤肉衝過來。' },
    right: { label: '先撥款救護城林', fx: { g: -1, t: -1 }, stamp: 'ok', after: '大雨滅火擋下突襲，咪咪失望地把樣品箱拖回倉庫自己咬。' } },
  { id: 'momVsFire',
    a: { who: 'mom', mood: 'angry', text: '「我兒子的愛心便當保單被延誤了！現在處理！」', miss: '保戶退保' },
    b: { who: 'fireslime', mood: 'happy', text: '「我們來團保戰時高溫險，現金帶齊了！」', miss: '錯失現金' },
    left: { label: '先安撫魔王媽媽', fx: { g: -1, c: 2 }, stamp: 'ok', after: '媽媽滿意離去，轉頭在魔王城媽媽群組幫你團購兩張新保單。' },
    right: { label: '先收火焰團保費', fx: { g: 2, c: -1 }, stamp: 'ok', after: '團保現金入袋，但魔王媽媽在走廊碎念三小時逼退一位保戶。' } },
  { id: 'soldiersVsBall',
    a: { who: 'boss', mood: 'angry', text: '「今晚要守城，兵不夠，快給錢雇人！」', miss: '勇者逼近' },
    b: { who: 'vampire', mood: 'smug', text: '「我要包下整座城開舞會，付現！」', miss: '錯失現金' },
    left: { label: '先雇人守城', stamp: 'ok', fx: { g: -2, t: -2 }, after: '城門口站滿了人。伯爵改在自己家跳舞，只來了蝙蝠。' },
    right: { label: '先接伯爵的舞會', stamp: 'ok', fx: { g: 2, t: 1 }, after: '舞會很熱鬧。守城的兵也都跑去跳了。' } },
  { id: 'campVsMirror',
    a: { who: 'goblin', mood: 'shock', text: '「我找到勇者的營地了，快派人跟我走！」', miss: '勇者逼近' },
    b: { who: 'mirror', mood: 'sad', text: '「搬家工人把我放反了，我照了一整天的牆！」', miss: '保戶退保' },
    left: { label: '先跟哥布林走', stamp: 'ok', fx: { c: -1, t: -2 }, after: '哥布林迷路了，繞到營地後面，反而把勇者嚇跑。鏡子還在照牆。' },
    right: { label: '先把鏡子轉正', stamp: 'ok', fx: { c: 1, t: 1 }, after: '鏡子轉過來，第一眼就看到勇者站在城門口。' } },
  { id: 'lidVsSoup',
    a: { who: 'trapper', mood: 'nervous', text: '「洞挖好了，只差一塊蓋子，快給錢！」', miss: '勇者逼近' },
    b: { who: 'mom', mood: 'happy', text: '「我煮了一百碗湯，叫大家趁熱來喝！」', miss: '保戶退保' },
    left: { label: '先買蓋子', stamp: 'ok', fx: { g: -1, t: -1 }, after: '勇者掉進洞裡。湯涼了，媽媽自己喝了十碗。' },
    right: { label: '先去喝湯', stamp: 'ok', fx: { c: 2, t: 1 }, after: '大家喝得很飽，守城的時候都在打瞌睡。' } },
  { id: 'roofVsGold',
    a: { who: 'gargoyle', mood: 'sad', text: '「屋頂漏水，我全身都長青苔了！」', miss: '保戶退保' },
    b: { who: 'dragon', mood: 'proud', text: '「我有一箱金幣要存，現在收不收？」', miss: '錯失現金' },
    left: { label: '先修屋頂', stamp: 'ok', fx: { g: -1, c: 1 }, after: '屋頂不漏了。惡龍等太久，抱著金幣回家睡覺。' },
    right: { label: '先收金幣', stamp: 'ok', fx: { g: 3, c: -1 }, after: '金幣入庫。石像鬼長滿青苔，看起來像一棵樹。' } },
  { id: 'dogVsSword',
    a: { who: 'skeleton', mood: 'shock', text: '「我的骨頭被野狗叼走了，快幫我追！」', miss: '保戶退保' },
    b: { who: 'tavern', mood: 'nervous', text: '「勇者在我店裡喝醉了，要不要把他的劍搬走？」', miss: '勇者逼近' },
    left: { label: '先追野狗', stamp: 'ok', fx: { c: 1, t: 1 }, after: '骨頭追回來了，上面有牙印。勇者酒醒，劍還在。' },
    right: { label: '先去搬劍', stamp: 'ok', fx: { c: -1, t: -2 }, after: '劍搬走了，換成一條長麵包。勇者隔天要拔劍才發現。' } },
  { id: 'furnitureVsBird',
    a: { who: 'box', mood: 'nervous', text: '「有人出高價，要買我回家當椅子，賣不賣？」', miss: '錯失現金' },
    b: { who: 'treant', mood: 'angry', text: '「啄木鳥在我身上開了九個洞！」', miss: '保戶退保' },
    left: { label: '先談價錢', stamp: 'ok', fx: { g: 2, c: -1 }, after: '箱子賣掉了，當晚自己走回來。老橡身上多了第十個洞。' },
    right: { label: '先趕啄木鳥', stamp: 'ok', fx: { g: -1, c: 1 }, after: '啄木鳥搬走了。箱子鬆了一口氣，說牠不想當椅子。' } }
];

return { WHO, EVENTS, RARES: RARE_EVENTS, RUSHES, ENDINGS };
})();
