(function (root) {
  'use strict';

  // 主線 100 關與圖鑑由 tools/build-levels.js 產生；台詞可以直接改這個檔，重跑 build 會保留。
  const STORY_DATA = {
  "prologue": [
    {"speaker": "00:00・紅線事務所", "text": "舊城區的暗巷裡，有一間只在午夜營業的除靈鋪。"},
    {"speaker": "00:00・紅線事務所", "text": "剛過零點，桌上的舊委託機突然自己動了起來。", "fx": "shake", "shot": [1.7, 52, 56]},
    {"speaker": "00:00・紅線事務所", "text": "一張接一張，全是從地下電鐵發來的匿名求救。", "shot": [1.75, 18, 64]},
    {"speaker": "式神・墨丸", "text": "「別睡了主人！這不是普通鬧鬼。」", "bg": "office", "act": "wake"},
    {"speaker": "式神・墨丸", "text": "「我聞到九尾狐火的臭味了。」", "bg": "office", "act": "sniff"},
    {"speaker": "式神・墨丸", "text": "「上禮拜，神社裡那本《百鬼錄》被撕開一道口子，前面幾卷的妖怪全跑出來了。」", "bg": "office", "act": "book"},
    {"speaker": "式神・墨丸", "text": "「委託費跟勾玉都算好了，少囉嗦，快出門！」", "bg": "office", "act": "count"},
    {"speaker": "式神・墨丸", "text": "「現在連電鐵站都有妖怪。我們順著妖氣，一隻一隻抓回來。」", "bg": "train", "act": "track"},
    {"speaker": "式神・墨丸", "text": "「我負責在現場盯著牠們。你可別手滑，把我也封進紅線裡。」", "bg": "train", "act": "tangle"},
    {"speaker": "式神・墨丸", "text": "「不然今晚沒人幫你收爛攤子。」", "bg": "train", "act": "lounge"}
  ],
  "ch1Mid": [
    {
      "speaker": "02:50・地下通道",
      "bg": "train",
      "text": "牛車讓開以後，牆上露出一排燒焦的腳印，一路往月台盡頭去。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "trail",
      "bg": "train",
      "text": "「是狐狸的腳印，還燙的。她剛剛才從這裡走過去！」"
    }
  ],
  "ch1Epilogue": [
    {
      "speaker": "04:30・紅線事務所",
      "text": "電鐵線最後一封求救訊號也轉為「已結案」。雷獸縮成一團電光被收進《百鬼錄》第一卷末頁，變電所的跳電警報總算停了。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "report",
      "bg": "office",
      "text": "「電鐵站的騷動壓下來了，但剛才幾位委託人在備註裡都提到——月台盡頭閃過『九條紅色的尾巴』……看來玉藻前已經往城北的朧月神社去了。」"
    }
  ],
  "ch2Prologue": [
    {
      "speaker": "00:00・紅線事務所",
      "text": "隔天午夜，委託機吐出一張被雨水泡軟的紙。寄件人：朧月神社・見習巫女 小鈴。「神社已經連下七天雨了。宮司爺爺病倒，參道的石燈籠一盞一盞熄掉……拜託，今晚就來。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "guard",
      "bg": "office",
      "text": "「朧月神社……七十年前，《百鬼錄》就是在那裡被封起來的。玉藻前往那邊跑，絕對不是去參拜。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "umbrella",
      "text": "「下雨天本貓最討厭了。主人你撐傘，本貓躲你外套裡。小鈴會一路傳簡訊給我們——紅線事務所，出發。」"
    }
  ],
  "ch2Mid": [
    {
      "speaker": "02:20・小鈴的簡訊",
      "text": "「前輩，爺爺剛才醒了一下，一直問：『黑貓來了沒有？』……他認識墨丸嗎？」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "wring",
      "text": "「……不認識。舊城的黑貓那麼多，他認錯了。」"
    }
  ],
  "ch2Epilogue": [
    {
      "speaker": "05:20・朧月神社",
      "text": "大天狗的團扇歸入卷軸後，連下七日的暴雨驟然停歇。宮司爺爺握著你的手：「七十年前封住《百鬼錄》的，正是這座神社。那本書鎖的不是身子，是名字。」"
    },
    {
      "speaker": "05:22・朧月神社",
      "text": "「大妖整隻關在裡面；小妖只收名字，照樣在原地安分過日子。書一破，名字管不住，才會到處鬧，現在只能整隻請進書裡了。要再鎖上……當年可是用了兩把鑰匙。」"
    },
    {
      "speaker": "05:24・朧月神社",
      "text": "小鈴從神木的樹洞裡撿到一張白色狐面，背面用朱砂寫著：「第二把鑰匙，在黑貓身上。」墨丸看了一眼，什麼也沒說。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "mask",
      "text": "「……走吧主人。泥地上的狐狸腳印一路往稻荷巷去，那裡的路牌今晚全戴上了狐面具。接下來的數字，別全信。」"
    }
  ],
  "ch3Prologue": [
    {
      "speaker": "00:15・稻荷巷入口",
      "text": "踏進稻荷巷，整條街的路燈都蒙上一層暖黃狐火。路牌、郵筒、甚至超商招牌上都掛著白色狐面具，街角傳來若有似無的鼓笛聲。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "foxfire",
      "text": "「是狐狸嫁娶的迷陣。這條巷子的數字會騙人，連樹葉都能變成油豆腐。主人，盯緊我的位置，別被狐火帶去繞圈子了。」"
    }
  ],
  "ch3Mid": [
    {
      "speaker": "02:18・稻荷巷轉角",
      "text": "稻香味一散，牆上的狐面具全轉了過來，對著墨丸小聲說：「是牠，是牠。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "turnmask",
      "text": "「看什麼看！……主人，走快一點，別理它們。」"
    }
  ],
  "ch3Epilogue": [
    {
      "speaker": "05:58・紅線事務所",
      "text": "玉藻前入畫後，《百鬼錄》表面的裂痕終於合上了。書頁裡，提燈小僧在舔燈芯，河童抱著小黃瓜打盹，九條火紅的尾巴乖乖蜷成一團。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "onbook",
      "bg": "office",
      "text": "「說起來，玉藻前為什麼要撕書？……她被收進去之前跟我說了一句話：『那隻黑貓，以前也是書裡的。』」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "groom",
      "bg": "office",
      "text": "「別那樣看我。本貓現在是你的式神，簽了約的，哪裡也不去。——喂，委託機又響了。」"
    }
  ],
  "ch4Prologue": [
    {
      "speaker": "00:00・紅線事務所",
      "fx": "shake",
      "text": "隔天午夜，書架上的《百鬼錄》自己翻開了。合上的裂痕還在，但書背的鎖孔空著一個——宮司爺爺說過，那本書當年用了兩把鑰匙才鎖上。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "flop",
      "fx": "flash",
      "text": "「……好啦，瞞不住了。七十年前，本貓是書裡的貓又。老宮司——小鈴爺爺的師父——把我拉出來當第二把鑰匙，再讓我簽約變成式神。鑰匙跟著人走，書就打不開。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "cover",
      "text": "「書鎖的是名字嘛。所以他把我寫在書上的名字塗掉了，書想叫也叫不回我。……原本叫什麼？忘了。不准問。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "leash",
      "text": "「現在書靈醒了，喚醒古董街的付喪神要把鑰匙收回去。主人……這次你得把我看緊一點。」"
    }
  ],
  "ch4Mid": [
    {
      "speaker": "02:15・古董街",
      "bg": "alley",
      "text": "墨丸項圈上的紅線忽然繃緊。線頭不在你手上，正往事務所的方向拉。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "tug",
      "bg": "alley",
      "text": "「不是我要走，是書在拉我！主人，抓緊！」"
    }
  ],
  "ch4Epilogue": [
    {
      "speaker": "04:46・紅線事務所",
      "text": "紅線把《百鬼錄》的書背重新鎖住。然而就在書頁合攏前的最後一秒，後半冊泛黃的幾卷忽然震脫裝訂，化作幾縷黑霧竄出窗縫，往舊城老宅、北山與港口飄去。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "swat",
      "text": "「糟了……書靈是鎖住了，但後面幾卷的名字全趁隙溜出去了。沒有名字壓著，大的小的都要鬧起來——天快亮了，主人，先睡一覺，明晚再出門。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "lampoff",
      "text": "「……飛出去的名字裡，有一隻三花貓，就寫在本貓隔壁。小不點一隻，老愛追著我喊哥哥。……沒什麼，隨口說說。關燈。」"
    }
  ],
  "ch5Prologue": [
    {
      "speaker": "00:10・舊城老宅街",
      "text": "又過一夜，黑霧滲入舊城區的木造老宅、錢湯與老舊公寓。剛過零點，事務所的委託機一口氣吐出整疊屋敷異聞，紙背全都透著一股潮濕的木頭與線香味。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "listen",
      "text": "「老屋子最容易藏東西了……澡堂、走廊、天花板、甚至紙門後面。不過我還聞到一股很重的怨念哭聲，源頭就在這條街盡頭。」"
    }
  ],
  "ch5Mid": [
    {
      "speaker": "02:16・舊城老宅街",
      "text": "對面屋簷上坐著一隻三花貓。你一抬頭，牠就不見了，只剩一片瓦還在晃。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "lookup",
      "text": "「……野貓而已。走啦，下一家還在等。」"
    }
  ],
  "ch5Epilogue": [
    {
      "speaker": "04:22・廢棄老戲院",
      "text": "般若的鬼面止住哭聲化入卷中，籠罩舊城屋宅的紫霧逐漸散去。戲院舞台中央留下一枚被刻意撕斷的《百鬼錄》書角，墨跡指向北方群山。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "scrap",
      "text": "「這不是巧合……有人在幫書裡的妖怪開門。殘頁的妖氣一路往北山古道去了。主人，回去把厚外套找出來，明晚我們上山。」"
    }
  ],
  "ch6Prologue": [
    {
      "speaker": "00:20・北山古道",
      "text": "隔夜踏上北山古道，山風比平常冷了十倍。本該安靜沉睡的山野精怪全被驚動，枯枝與雪地上到處是被利刃與鬼爪劈開的痕跡。"
    },
    {
      "speaker": "00:22・小鈴的簡訊",
      "text": "「前輩，神社的風鈴響了一整晚！北山方向妖氣很重，多帶幾條紅線，小心保暖喔。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "cold",
      "text": "「山裡的精怪平常不愛惹事，會這麼躁動，肯定是後面那些大傢伙派了先鋒下山開路。小心腳下，雪林裡藏著不少麻煩。」"
    }
  ],
  "ch6Mid": [
    {
      "speaker": "02:32・北山古道",
      "text": "山屋的人追上來，說小鈴寄了東西：一條小圍巾，紙條上寫著「給墨丸前輩」。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "scarf",
      "text": "「誰要圍這種東西。……欸，別拿走，本貓又沒說不要。」"
    }
  ],
  "ch6Epilogue": [
    {
      "speaker": "04:15・北山斷橋",
      "text": "茨木童子的鬼切落地，銀髮鬼將不甘地退回畫卷。臨消失前，他冷笑著望向南方海霧的方向：「那張書角是我撕的，路也是我開的。太遲了——老大已經在霧港設好酒宴，等著鬼門大開了！」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "go",
      "text": "「大江山的副手都跑出來替他開路了……看來酒吞童子就躲在霧港。走，下山去海邊！」"
    }
  ],
  "ch7Prologue": [
    {
      "speaker": "00:10・霧港古宅",
      "text": "又過一夜，深夜的舊港被濃霧封住，海潮拍打石階的聲音像有人在門外敲門。百年老旅宿「潮音莊」的老闆娘發來急件：走廊每晚都響起木屐聲，房客清早全都失蹤了。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "nose",
      "text": "「海霧裡夾著濃濃的鬼酒味……酒吞童子肯定躲在古宅深處。主人，先從港邊與碼頭查起——對了，要是看到三花貓的影子，別急著拉線。」"
    }
  ],
  "ch7Mid": [
    {
      "speaker": "02:17・潮音莊老闆娘的簡訊",
      "text": "「失蹤客人的木屐找到了！一雙一雙排在酒窖門口，全是濕的。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "clogs",
      "text": "「排這麼整齊，是被請進去喝酒的。人應該還在，快走。」"
    }
  ],
  "ch7Epilogue": [
    {
      "speaker": "04:15・霧港碼頭",
      "fx": "flash",
      "text": "酒吞童子的朱紅酒盞倒扣進經卷裡，籠罩舊港三夜的海霧終於散開。臨入畫前，大妖哈哈大笑：「小黑貓，你以為封住我就結束了嗎？那條八個頭的大蛇與大嶽丸，已經把大江山的鬼門撐開了！」"
    },
    {
      "speaker": "04:15・霧港碼頭",
      "text": "「大嶽丸說了，堂堂鬼神，憑什麼讓一本書管著？等鬼門全開，書上的名字通通作廢。到時候，看你們拿什麼封我們！」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "deaf",
      "text": "「……真是喝醉了也這麼吵。不過他沒騙人，名字一作廢，紅線就圈不住誰了。鬼門才開一道縫，城郊的舊墓與古寺就要先遭殃——我們得一路殺回山裡去。」"
    }
  ],
  "ch8Prologue": [
    {
      "speaker": "00:30・城郊古寺街",
      "text": "隔夜深夜，大江山鬼門被撐開了一道縫，紫紅陰氣順著古道倒灌進城郊的荒廢佛堂、枯井與舊墓街。夜風裡夾雜著咬牙聲與白骨碰撞的脆響。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "hiss",
      "text": "「通往大江山的路被這群惡鬼和怨靈堵死了。主人，今晚是最硬的一段——把這條古街清乾淨，我們才能進山。」"
    }
  ],
  "ch8Mid": [
    {
      "speaker": "02:33・古寺街",
      "text": "整條街的燈籠一起熄了，手機也沒訊號，伸手看不見路。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "lead",
      "text": "「抓著本貓的尾巴走。……輕一點！只有今天可以。」"
    }
  ],
  "ch8Epilogue": [
    {
      "speaker": "03:50・古寺山門",
      "text": "荒骷髏的蒼白眼窩熄滅，散落一地的白骨化作微塵歸入《百鬼錄》第八卷。遮蔽星空的怨霧退去，山腳古塚的石階重新露了出來。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "stretch",
      "text": "「呼……總算打通出城的路了。前面就是深山溪谷，連山林百獸跟神獸都感覺到鬼門在震動了。」"
    }
  ],
  "ch9Prologue": [
    {
      "speaker": "04:00・古國溪谷",
      "text": "踏入無人涉足的深山古塚與溪谷，霧氣裡迴盪著獸吼與神祠的鈴音。鬼門撐開的波動讓沉睡在古塚中的百獸精怪與太古大妖同時甦醒。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "brace",
      "text": "「這種壓迫感……不只有普通妖怪，連神獸白澤都出來了，古潭底下那條八岐大蛇也醒著。主人，抓緊紅線軸，過了古潭就是大江山。」"
    }
  ],
  "ch9Nekomata": [
    {
      "speaker": "04:22・古潭前石階",
      "text": "一隻雙尾三花貓站在石燈籠上望著墨丸：「哥哥，書已經不再強迫你回來了……你真的決定跟這個結界師走到底嗎？」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "contract",
      "text": "「廢話，本貓簽了約的——哪裡也不去！」"
    },
    {
      "speaker": "貓又",
      "text": "「哥哥選了你啊。那我先回書裡等。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "farewell",
      "text": "「……嗯，等天亮我再去翻那一頁看妳。」"
    },
    {
      "speaker": "04:22・古潭前石階",
      "text": "貓又輕巧地化入書頁，古潭深處隨即掀起巨浪。"
    }
  ],
  "ch9Mid": [
    {
      "speaker": "04:18・古國溪谷",
      "text": "鐵鍊斷了，犬神沒有馬上進書裡。牠走到墨丸面前，聞了聞牠的項圈。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "bellpaw",
      "text": "「這個不一樣，是本貓自己要戴的。」"
    }
  ],
  "ch9Epilogue": [
    {
      "speaker": "04:29・大江山古潭",
      "fx": "flash",
      "text": "八岐大蛇的八顆巨首同時垂落，捲起數日的暴雨雷雲終於散開。雲海盡頭，通往大江山山頂鬼門的石階在黎明前的微光中現身。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "march",
      "text": "「最後十個大傢伙全堵在山頂鬼門前了……全是《百鬼錄》最深處鎮壓的凶煞。走吧主人，撐過這一夜，天就亮了！」"
    }
  ],
  "ch10Prologue": [
    {
      "speaker": "04:30・大江山鬼門",
      "fx": "shake",
      "text": "大江山古道上的石階寸步難行，山風帶著鐵鏽與妖火的味道。鳥居後方原本應是清晨微光的方向，此刻卻翻湧著紫紅色的逢魔霧氣。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "ready",
      "text": "「最難纏的壓軸凶妖全都列陣在前面。天亮以前關不上鬼門，書上一百個名字就全部作廢，前面的都白封了。主人，握緊紅線軸，一路封到山頂鳥居！」"
    }
  ],
  "ch10Mid": [
    {
      "speaker": "04:50・鬼門石階",
      "text": "紅線軸越轉越輕。你低頭一看，線只剩最後幾圈。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "lastline",
      "text": "「還有五隻，夠用。不夠就拆本貓的項圈去接。」"
    }
  ],
  "finale": [
    {
      "speaker": "05:32・大江山山頂",
      "fx": "flash",
      "text": "三明劍的餘鳴散盡，大嶽丸化作一抹墨光歸入卷軸。鳥居後方的鬼門失了支撐，緩緩闔上。東方透出晨光，紫紅妖霧像退潮般消散，只餘松風穿過鳥居。"
    },
    {
      "speaker": "06:00・紅線事務所",
      "text": "回到事務所，攤開的《百鬼錄》百頁自動合攏。書背鎖孔裡的紅線微微發亮，把十卷百鬼連同過去七十年的裂痕一併封牢。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "nap",
      "bg": "office",
      "text": "「大嶽丸、八岐大蛇、酒吞童子……一百隻總算全塞回書裡了。書現在不需要本貓當鑰匙，本貓也可以名正言順在桌上睡到中午啦。」"
    },
    {
      "speaker": "06:20・紅線事務所",
      "act": "beside",
      "text": "說是要睡，墨丸卻把《百鬼錄》翻到貓又那一頁，在旁邊趴了下來。頁上的三花貓睜開一隻眼睛，把兩條尾巴往旁邊挪了挪，讓出一個位子。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "beside",
      "bg": "office",
      "text": "「……說好天亮來看妳的，本貓沒忘。欸主人，這一百隻進了書裡還是好吵，每一隻都說，那天晚上跟報告寫的不一樣。還沒問完的，改天繼續。本貓問，你記。」"
    },
    {
      "speaker": "終章・完",
      "text": "十卷一百話主線委託圓滿結案！封印過的妖怪，都在「百鬼圖鑑」裡等著說自己的供詞。每日急件與深夜夜巡也仍在持續。感謝遊玩《百鬼注連・怪談封印》。"
    }
  ],
  "secretErasedName": [
    {
      "speaker": "06:30・紅線事務所",
      "text": "翻到《百鬼錄》最前頭的夾頁，有一張被濃墨反覆塗黑的空白頁，邊角只看得出七十年前老宮司的筆跡。"
    },
    {
      "speaker": "式神・墨丸",
      "act": "shut",
      "bg": "office",
      "text": "「……我都說忘了還翻！名字被塗掉有什麼不好？沒寫在書上，本貓才能一輩子待在紅線事務所。」"
    },
    {
      "speaker": "式神・墨丸",
      "act": "brush",
      "bg": "office",
      "text": "「欸主人，墨漬旁邊還有位子吧？改天拿紅筆寫『墨丸』兩個字上去好了——這名字還是你叫起來順耳。」"
    }
  ]
};

  const YOKAI_VOLUMES = [
    { vol: 1, title: '卷一・夜路行燈', target: 10 },
    { vol: 2, title: '卷二・雨夜水魅', target: 10 },
    { vol: 3, title: '卷三・狐狸嫁娶', target: 10 },
    { vol: 4, title: '卷四・古物付喪', target: 10 },
    { vol: 5, title: '卷五・屋敷異聞', target: 10 },
    { vol: 6, title: '卷六・山野精怪', target: 10 },
    { vol: 7, title: '卷七・海港怪談', target: 10 },
    { vol: 8, title: '卷八・怨念惡鬼', target: 10 },
    { vol: 9, title: '卷九・百獸神異', target: 10 },
    { vol: 10, title: '卷十・百鬼大妖', target: 10 }
  ];

  const YOKAI_CATALOG = [
  {
    "id": "chochin",
    "vol": 1,
    "name": "提燈小僧",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/chochin.png",
    "lore": "深夜巷弄裡吐著長舌的紙燈籠，喜歡突然跳出來嚇唬晚歸的行人。",
    "taunt": "「嘿嘿～嚇到了吧？再靠近一點嘛！」",
    "sealLine": "「舌、舌頭打結了啦……」"
  },
  {
    "id": "wanyudo",
    "vol": 1,
    "name": "輪入道",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/wanyudo.png",
    "lore": "燃燒著業火的牛車巨輪，據說在街道轉角看見它輪軸中的鬼面會被奪去魂魄。",
    "taunt": "「看著我的臉——你的魂就歸我了！」",
    "sealLine": "「火……熄了……」"
  },
  {
    "id": "aoandon",
    "vol": 1,
    "name": "青行燈",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/aoandon.png",
    "lore": "百物語講到第一百個時現身的青面女妖，提著幽火引領人們步入異界。",
    "taunt": "「第九十九個故事講完了。第一百個……是你。」",
    "sealLine": "「燈芯，燒盡了。」"
  },
  {
    "id": "nopperabo",
    "vol": 1,
    "name": "野篦坊",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/nopperabo.png",
    "lore": "在夜路上背對行人的無臉妖。叫住她的人轉過頭來，只會看見一張光滑得像蛋殼的臉。",
    "taunt": "「你在找我的臉嗎？……是不是長這樣？」",
    "sealLine": "「謝謝你……沒有被我嚇跑。」"
  },
  {
    "id": "nurikabe",
    "vol": 1,
    "name": "塗壁",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/nurikabe.png",
    "lore": "夜路上突然擋在面前、看不見也推不動的牆。往左往右都走不過去，只有坐下來休息一會兒，它才會自己消失。",
    "taunt": "「…………」（牆不會說話，但你就是過不去）",
    "sealLine": "「…………」（牆，好像有一點點高興）"
  },
  {
    "id": "oboroguruma",
    "vol": 1,
    "name": "朧車",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/oboroguruma.png",
    "lore": "朦朧月夜裡在大路上緩緩前進的牛車，車簾的位置是一張巨大的臉。據說是從前爭車位輸掉的怨氣變的。",
    "taunt": "「讓路——這條路從前是我先來的！」",
    "sealLine": "「……車位，這次總算停好了。」"
  },
  {
    "id": "katawa",
    "vol": 1,
    "name": "片輪車",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/katawa.png",
    "lore": "只剩一個輪子、燒著火在夜路上滾的牛車。偷看它的人，家裡會少一樣東西。",
    "taunt": "「誰在門縫後面偷看？看了就別想睡。」",
    "sealLine": "「輪子……不轉了。」"
  },
  {
    "id": "sodehiki",
    "vol": 1,
    "name": "袖引小僧",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/sodehiki.png",
    "lore": "傍晚走在路上，袖子被人輕輕拉了一下，回頭卻什麼也沒有。牠只是想有人陪牠走一段。",
    "taunt": "「欸、欸，等我一下嘛。」",
    "sealLine": "「袖子借我抓到天亮就好……」"
  },
  {
    "id": "ittan",
    "vol": 1,
    "name": "一反木綿",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/ittan.png",
    "lore": "夜空中飄著的一長條白布，會悄悄纏上晚歸行人的脖子。其實很怕剪刀。",
    "taunt": "「晚風真好——借你的脖子繞一圈。」",
    "sealLine": "「皺、皺掉了啦……」"
  },
  {
    "id": "mikoshi",
    "vol": 1,
    "name": "見越入道",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/mikoshi.png",
    "lore": "夜路上遇到的和尚，你越抬頭看他就長得越高。只要先說一句「我看穿你了」他就會消失。",
    "taunt": "「再抬頭看啊，看你的脖子能仰多高！」",
    "sealLine": "「……被看穿了，沒意思。」"
  },
  {
    "id": "kappa",
    "vol": 2,
    "name": "河童",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kappa.png",
    "lore": "潛伏在地下暗渠與舊井旁的水妖，只要頭頂碟子裡的水沒灑出就力大無窮。",
    "taunt": "「哪個傢伙敢靠近我的水池？」",
    "sealLine": "「碟子！碟子裡的水灑出來了啦！」"
  },
  {
    "id": "ameonna",
    "vol": 2,
    "name": "雨女",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/ameonna.png",
    "lore": "總在雨夜現身、濕髮垂肩的女子。她走到哪裡，雨就下到哪裡，從來不撐傘。",
    "taunt": "「雨不會停的。永遠、永遠不會。」",
    "sealLine": "「雨……停了？」"
  },
  {
    "id": "nureonna",
    "vol": 2,
    "name": "濡女",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/nureonna.png",
    "lore": "女子的頭、大蛇的身軀，棲息在水邊。被她盯上的人，會被長尾纏住拖進水裡。",
    "taunt": "「過來洗洗手吧，水很涼喔。」",
    "sealLine": "「尾巴、尾巴被綁住了！」"
  },
  {
    "id": "azukiarai",
    "vol": 2,
    "name": "小豆洗",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/azukiarai.png",
    "lore": "河邊傳來「沙沙沙」洗紅豆的聲音，走近卻沒有人。有人說聽到是好兆頭。",
    "taunt": "「洗紅豆呢，還是抓人來吃呢——沙沙沙。」",
    "sealLine": "「豆子……還沒洗完啊。」"
  },
  {
    "id": "kawahime",
    "vol": 2,
    "name": "川姬",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kawahime.png",
    "lore": "水車旁邊出現的美麗女子。年輕人看得出神時，精氣就順著水流走了。",
    "taunt": "「水這麼涼，下來坐一會兒嘛。」",
    "sealLine": "「水車還在轉，我先走了。」"
  },
  {
    "id": "amefuri",
    "vol": 2,
    "name": "雨降小僧",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/amefuri.png",
    "lore": "頂著破傘、提著燈籠的小孩，替雨神跑腿。把牠的傘搶來戴，就再也摘不下來。",
    "taunt": "「雨師大人說，今晚還要再下三個時辰！」",
    "sealLine": "「傘還我……會被罵的。」"
  },
  {
    "id": "hashihime",
    "vol": 2,
    "name": "橋姬",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/hashihime.png",
    "lore": "守在老橋上的女神，也是善妒的女鬼。在她的橋上誇別座橋，會出事。",
    "taunt": "「你剛剛，是不是說了別座橋比較好？」",
    "sealLine": "「這座橋……記得常來走。」"
  },
  {
    "id": "kawauso",
    "vol": 2,
    "name": "川獺",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kawauso.png",
    "lore": "住在河邊、愛喝酒的水獺妖，會戴著斗笠扮成小孩去買酒，問牠是誰只會答「是我呀」。",
    "taunt": "「是我呀、是我呀——打一壺酒！」",
    "sealLine": "「酒錢……先欠著。」"
  },
  {
    "id": "gangi",
    "vol": 2,
    "name": "岸涯小僧",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/gangi.png",
    "lore": "蹲在河堤石階上啃魚的小妖，牙齒像銼刀，吃魚只吃頭。",
    "taunt": "「喀哩喀哩……你身上有魚的味道。」",
    "sealLine": "「魚尾巴留給你。」"
  },
  {
    "id": "suiko",
    "vol": 2,
    "name": "水虎",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/suiko.png",
    "lore": "比河童更兇的水中妖，全身披著硬鱗，只把膝蓋露出水面，像老虎的爪子。",
    "taunt": "「膝蓋浮在水上的那個就是我。敢摸嗎？」",
    "sealLine": "「水……退了。」"
  },
  {
    "id": "kitsunebi",
    "vol": 3,
    "name": "狐火",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kitsunebi.png",
    "lore": "深夜田埂上成串浮現的青白火球，傳說是狐狸嫁娶時點的燈。跟著它走的人，會在同一個路口繞到天亮。",
    "taunt": "「跟我來呀——這邊、這邊。」",
    "sealLine": "「噗。」（變成一縷青煙）"
  },
  {
    "id": "kudagitsune",
    "vol": 3,
    "name": "管狐",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kudagitsune.png",
    "lore": "細得能鑽進竹管的小狐狸，被修行者養在竹筒裡使喚，替主人偷東西、打聽消息。",
    "taunt": "「嘻嘻，鑽得進來就抓抓看嘛。」",
    "sealLine": "「竹筒……好窄……出不去了啦。」"
  },
  {
    "id": "hakuzosu",
    "vol": 3,
    "name": "白藏主",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/hakuzosu.png",
    "lore": "扮成老和尚勸獵人別再殺狐的白狐，裝了五十年，連自己都快忘了原本的樣子。",
    "taunt": "「施主，殺生是不好的——尤其是狐狸。」",
    "sealLine": "「這身袈裟，也該脫了。」"
  },
  {
    "id": "kuzunoha",
    "vol": 3,
    "name": "葛葉",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kuzunoha.png",
    "lore": "報恩嫁給人類的白狐。被孩子看見尾巴的那天，她在紙門上留了一首歌就回森林去了。",
    "taunt": "「若是想念，就到信太的森林來找吧。」",
    "sealLine": "「門上的字，別擦掉。」"
  },
  {
    "id": "yako",
    "vol": 3,
    "name": "野狐",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/yako.png",
    "lore": "還沒修成正果的狐狸，最愛把路人的便當變成樹葉。",
    "taunt": "「你包袱裡是油豆腐吧？我聞到了。」",
    "sealLine": "「下次……帶兩塊來。」"
  },
  {
    "id": "kiko",
    "vol": 3,
    "name": "氣狐",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kiko.png",
    "lore": "修行過半、已經沒有實體的狐，只是一陣帶著稻香的風。",
    "taunt": "「看不見我吧？你耳朵後面那陣風就是。」",
    "sealLine": "「風停了，我也歇會兒。」"
  },
  {
    "id": "osaki",
    "vol": 3,
    "name": "御先狐",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/osaki.png",
    "lore": "住在某些人家裡的小狐，會把別人家的東西一點一點搬回來，搬到主人不敢再開倉庫。",
    "taunt": "「這個也搬回去、那個也搬回去。」",
    "sealLine": "「搬太多了……放不下。」"
  },
  {
    "id": "tanukibayashi",
    "vol": 3,
    "name": "狸囃子",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/tanukibayashi.png",
    "lore": "深夜遠處傳來的鼓聲與笛聲，循著聲音走到天亮，會發現自己還在原地。",
    "taunt": "「咚咚鏘——來找我啊，就在前面！」",
    "sealLine": "「鼓皮……敲破了。」"
  },
  {
    "id": "mamedanuki",
    "vol": 3,
    "name": "豆狸",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/mamedanuki.png",
    "lore": "雨夜裡披著一張大得不像話的斗篷去買下酒菜的小狸。那張斗篷其實是牠自己的皮。",
    "taunt": "「下雨天最適合喝一杯了，對吧？」",
    "sealLine": "「斗篷淋濕了，好重。」"
  },
  {
    "id": "kuko",
    "vol": 3,
    "name": "空狐",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kuko.png",
    "lore": "活過三千年、捨去尾巴的狐，位階僅次於天狐。牠不害人，只是看。",
    "taunt": "「三千年了，我只是想看看這一夜怎麼收場。」",
    "sealLine": "「看夠了。封吧。」"
  },
  {
    "id": "kasa",
    "vol": 4,
    "name": "唐傘小僧",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kasa.png",
    "lore": "被遺忘在神社角落的舊油紙傘，百年後化作單腳木屐跳躍的獨眼妖。",
    "taunt": "「啪嗒、啪嗒——抓得到我就給你撐！」",
    "sealLine": "「被收起來了……好久沒有人撐我了。」"
  },
  {
    "id": "biwabokuboku",
    "vol": 4,
    "name": "琵琶牧牧",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/biwabokuboku.png",
    "lore": "被遺忘了一百年的琵琶長出手腳，半夜坐在走廊上自己彈自己。",
    "taunt": "「這一曲沒人聽過，你是第一個。」",
    "sealLine": "「弦……斷了一根。」"
  },
  {
    "id": "kotofurunushi",
    "vol": 4,
    "name": "琴古主",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kotofurunushi.png",
    "lore": "無人再彈的古琴，琴弦披散成亂髮，琴身裂出一張嘴，還記得從前的每一首曲子。",
    "taunt": "「從前有人天天擦我。後來他不來了。」",
    "sealLine": "「調音……就拜託你了。」"
  },
  {
    "id": "ungaikyo",
    "vol": 4,
    "name": "雲外鏡",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/ungaikyo.png",
    "lore": "掛了百年的老鏡子，鏡面會浮出一張臉，照出來的不是你，是躲在你身後的東西。",
    "taunt": "「別回頭。看我就好，我照得比較清楚。」",
    "sealLine": "「鏡面……起霧了。」"
  },
  {
    "id": "bakezori",
    "vol": 4,
    "name": "化草履",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/bakezori.png",
    "lore": "被隨手丟掉的草鞋長出手腳和一隻眼睛，夜裡在屋裡跑來跑去唱歌。",
    "taunt": "「喀啦、叩隆、喀啦啦——眼睛三個牙兩顆！」",
    "sealLine": "「鞋帶……鬆了。」"
  },
  {
    "id": "narikama",
    "vol": 4,
    "name": "鳴釜",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/narikama.png",
    "lore": "會自己發出鳴聲的飯鍋。鳴聲宏亮是吉，沒聲音是凶，牠自己也控制不了。",
    "taunt": "「嗡——今晚是吉是凶，我也想知道。」",
    "sealLine": "「不叫了、不叫了。」"
  },
  {
    "id": "mokugyo",
    "vol": 4,
    "name": "木魚達摩",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/mokugyo.png",
    "lore": "寺裡被敲了一輩子的木魚變的，圓滾滾的，整夜不睡，也不讓別人睡。",
    "taunt": "「叩、叩、叩——醒著嗎？醒著就好。」",
    "sealLine": "「終於……可以闔眼了。」"
  },
  {
    "id": "shirouneri",
    "vol": 4,
    "name": "白溶裔",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/shirouneri.png",
    "lore": "用到發霉的舊抹布變成的小龍，會撲到人臉上，那個味道一輩子忘不了。",
    "taunt": "「讓我擦擦你的臉——」",
    "sealLine": "「把我……洗一洗再收。」"
  },
  {
    "id": "abumiguchi",
    "vol": 4,
    "name": "鐙口",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/abumiguchi.png",
    "lore": "戰死武士留在原野上的馬鐙，長了毛，還在等主人回來騎牠。",
    "taunt": "「是主人嗎？……不是啊。」",
    "sealLine": "「我再等一下就好。」"
  },
  {
    "id": "setotaisho",
    "vol": 4,
    "name": "瀨戶大將",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/setotaisho.png",
    "lore": "碎瓷碗碎酒瓶拼成的小將軍，披掛整齊，見了盤子就要打仗。",
    "taunt": "「眾將聽令！今夜拿下這張桌子！」",
    "sealLine": "「全軍……碎、碎了。」"
  },
  {
    "id": "rokurokubi",
    "vol": 5,
    "name": "轆轤首",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/rokurokubi.png",
    "lore": "白天是安靜的房客，睡著以後脖子會自己伸長，沿著走廊、穿過窗縫，去偷看別人家裡的燈。醒來時什麼都不記得，只覺得脖子有點痠。",
    "taunt": "「我只是看看而已嘛……你家的燈，比較暖。」",
    "sealLine": "「啊……脖子縮回來了。好久沒睡得這麼沉。」"
  },
  {
    "id": "zashiki",
    "vol": 5,
    "name": "座敷童子",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/zashiki.png",
    "lore": "住在老宅和室裡的小女孩精靈。聽見她在走廊拍手鞠的聲音時，表示家運正在興旺。",
    "taunt": "「大哥哥、來陪我拍球嘛——一、二、三！」",
    "sealLine": "「嘻嘻……今天玩得好開心，明天再見喔。」"
  },
  {
    "id": "akaname",
    "vol": 5,
    "name": "垢嘗",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/akaname.png",
    "lore": "半夜溜進澡堂舔浴桶污垢的小妖。牠不傷人，只是提醒你該刷浴缸了。",
    "taunt": "「嘶——這個浴桶，多久沒刷了？」",
    "sealLine": "「還有一圈……沒舔完。」"
  },
  {
    "id": "tenjoname",
    "vol": 5,
    "name": "天井嘗",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/tenjoname.png",
    "lore": "個子很高、舌頭很長的妖怪，專舔天花板。你家天花板上那塊水漬就是牠留的。",
    "taunt": "「你家的天花板，味道不錯。」",
    "sealLine": "「搆不到了……」"
  },
  {
    "id": "makuragaeshi",
    "vol": 5,
    "name": "枕返",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/makuragaeshi.png",
    "lore": "趁人睡著把枕頭換到腳那一頭的小妖。醒來頭腳顛倒，就是牠來過。",
    "taunt": "「睡得真熟。枕頭借我翻一下。」",
    "sealLine": "「這次……換我睡。」"
  },
  {
    "id": "yanari",
    "vol": 5,
    "name": "家鳴",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/yanari.png",
    "lore": "讓老房子半夜嘎吱作響的一群小鬼。沒有風、沒有地震，是牠們在搖柱子。",
    "taunt": "「一、二、三——搖！」",
    "sealLine": "「柱子……搖不動了。」"
  },
  {
    "id": "mokumokuren",
    "vol": 5,
    "name": "目目連",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/mokumokuren.png",
    "lore": "破紙門的每一格都長出一隻眼睛，整面盯著你看。把紙門補好，牠就走了。",
    "taunt": "「看到你了、看到你了、看到你了。」",
    "sealLine": "「糊上紙……就看不見了。」"
  },
  {
    "id": "kurabokko",
    "vol": 5,
    "name": "倉坊主",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kurabokko.png",
    "lore": "住在倉庫裡的守護小妖。牠在的時候倉庫不會失火，牠走的那年，家就敗了。",
    "taunt": "「這間倉庫我守的，鑰匙放下。」",
    "sealLine": "「倉門……記得上鎖。」"
  },
  {
    "id": "keukegen",
    "vol": 5,
    "name": "毛羽毛現",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/keukegen.png",
    "lore": "一團會走路的長毛，住在潮濕的地板下。牠出現的房子，住的人容易生病。",
    "taunt": "「這裡又濕又暗，真舒服。」",
    "sealLine": "「把窗戶……打開吧。」"
  },
  {
    "id": "futakuchi",
    "vol": 5,
    "name": "二口女",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/futakuchi.png",
    "lore": "後腦杓多一張嘴的女人。前面的嘴不吃飯，後面的嘴用頭髮抓飯糰，一餐吃一斗米。",
    "taunt": "「我不餓。餓的是後面那一張。」",
    "sealLine": "「……還想再吃一口。」"
  },
  {
    "id": "yukionna",
    "vol": 6,
    "name": "雪女",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/yukionna.png",
    "lore": "暴風雪夜裡穿著素白和服的女子，她吐出的寒氣能瞬間凍結整座月台。",
    "taunt": "「好冷的夜。留下來，陪我一下吧。」",
    "sealLine": "「……原來紅線，是暖的。」"
  },
  {
    "id": "jorogumo",
    "vol": 6,
    "name": "絡新婦",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/jorogumo.png",
    "lore": "白天是織布的美女，夜裡露出蜘蛛的本相。她吐的絲比紅繩還細，被纏上的人會跟不認識的人綁在一起，一輩子分不開。",
    "taunt": "「繩子是我綁的喔。綁錯了？那就剪斷呀——咯咯咯。」",
    "sealLine": "「……結得真漂亮，比我的網還整齊。」"
  },
  {
    "id": "kamaitachi",
    "vol": 6,
    "name": "鐮鼬",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kamaitachi.png",
    "lore": "乘著旋風現身的三隻一組鼬妖，一陣冷風吹過就會在旅人小腿留下不流血也不痛的割傷。其實只是風太急，牠們自己也煞不住車。",
    "taunt": "「風來了喔——站穩了沒？嘶嘶！」",
    "sealLine": "「呼……總算停下來了，風吹得爪子好累。」"
  },
  {
    "id": "yamawaro",
    "vol": 6,
    "name": "山童",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/yamawaro.png",
    "lore": "河童入秋後上山變成的小妖，會幫樵夫搬木頭，報酬是一顆飯糰，要先講好。",
    "taunt": "「木頭我搬。飯糰呢？先講好的。」",
    "sealLine": "「飯糰……有鹽嗎？」"
  },
  {
    "id": "kodama",
    "vol": 6,
    "name": "木靈",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kodama.png",
    "lore": "住在老樹裡的精靈。砍倒那棵樹的人，會聽見山整夜替它哭。",
    "taunt": "「這棵樹比你爺爺的爺爺還老。」",
    "sealLine": "「年輪……又多了一圈。」"
  },
  {
    "id": "yamabiko",
    "vol": 6,
    "name": "山彥",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/yamabiko.png",
    "lore": "在山谷裡把你的話再說一遍的小妖。牠不是在學你，是很久沒人跟牠說話了。",
    "taunt": "「喂——！……喂——！」",
    "sealLine": "「再見——！……再見——。」"
  },
  {
    "id": "satori",
    "vol": 6,
    "name": "覺",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/satori.png",
    "lore": "能讀出人心的山中妖怪，你想什麼牠就先說出來。牠最怕的是連你自己都沒想到的事。",
    "taunt": "「你在想：『這傢伙怎麼知道。』」",
    "sealLine": "「這一步……我沒讀到。」"
  },
  {
    "id": "ippondatara",
    "vol": 6,
    "name": "一本踏鞴",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/ippondatara.png",
    "lore": "只有一隻眼、一條腿的山妖，雪地上留下一排單腳的腳印。每年只在臘月二十那天出來。",
    "taunt": "「咚、咚、咚——今天山是我的。」",
    "sealLine": "「腳……痠了。」"
  },
  {
    "id": "yukinko",
    "vol": 6,
    "name": "雪童子",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/yukinko.png",
    "lore": "下雪的夜裡跟在雪女身邊的孩子，在雪地上跑過不留腳印。",
    "taunt": "「雪還不夠厚，再下一點！」",
    "sealLine": "「手……好冷喔。」"
  },
  {
    "id": "yamauba",
    "vol": 6,
    "name": "山姥",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/yamauba.png",
    "lore": "住在深山的白髮老婦，留迷路的旅人過夜，半夜在廚房磨刀。也有人說，她養大過一位英雄。",
    "taunt": "「天黑了，進來坐。我去磨個……菜刀。」",
    "sealLine": "「飯……還熱著呢。」"
  },
  {
    "id": "umibozu",
    "vol": 7,
    "name": "海坊主",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/umibozu.png",
    "lore": "深夜從漆黑海面緩緩浮現的巨大僧侶形海妖，會向夜航船隻索討水桶。",
    "taunt": "「……把水桶，借給貧僧吧……」",
    "sealLine": "「海浪平息了……貧僧這便退去。」"
  },
  {
    "id": "funayurei",
    "vol": 7,
    "name": "船幽靈",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/funayurei.png",
    "lore": "死在海上的人變的幽靈，夜裡靠過來討勺子，要把海水舀進你的船。給牠沒有底的勺子就沒事。",
    "taunt": "「勺子……借我一支勺子……」",
    "sealLine": "「這支……沒有底啊。」"
  },
  {
    "id": "isoonna",
    "vol": 7,
    "name": "磯女",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/isoonna.png",
    "lore": "坐在礁石上梳長髮的女人，下半身看不清楚。靠岸的船要是多看她兩眼，隔天就少一個船員。",
    "taunt": "「船纜繫牢了嗎？我幫你看看。」",
    "sealLine": "「潮退了，我回去了。」"
  },
  {
    "id": "tomokazuki",
    "vol": 7,
    "name": "共潛",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/tomokazuki.png",
    "lore": "海女潛到深處時，遇見的另一個「自己」，笑著遞鮑魚過來。接了，就上不來了。",
    "taunt": "「這顆鮑魚給你。再往下一點，還有更多。」",
    "sealLine": "「氣……換不過來了。」"
  },
  {
    "id": "shin",
    "vol": 7,
    "name": "蜃",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/shin.png",
    "lore": "沉在海底的巨大蛤蜊，吐出的氣在海面上變成樓閣與城市。水手說那叫海市。",
    "taunt": "「看見那座城了嗎？想去就划過來吧。」",
    "sealLine": "「殼……闔上了。」"
  },
  {
    "id": "ningyo",
    "vol": 7,
    "name": "人魚",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/ningyo.png",
    "lore": "網裡撈起來的人面魚。傳說吃了牠的肉會長生不老，但吃過的人沒有一個說是好事。",
    "taunt": "「放我回去。你不會想知道那個味道的。」",
    "sealLine": "「海……好遠。」"
  },
  {
    "id": "sazaeoni",
    "vol": 7,
    "name": "榮螺鬼",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/sazaeoni.png",
    "lore": "活了三十年的海螺變的妖怪，月夜裡浮上海面跳舞，還會扮成旅人去客棧投宿。",
    "taunt": "「月亮這麼圓，不跳舞可惜了。」",
    "sealLine": "「蓋子……蓋好了。」"
  },
  {
    "id": "umizato",
    "vol": 7,
    "name": "海座頭",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/umizato.png",
    "lore": "月底在海面上拄著杖行走的盲眼法師，背著琵琶。問你話時要老實回答。",
    "taunt": "「你怕我嗎？說實話。」",
    "sealLine": "「這一曲……彈到這裡。」"
  },
  {
    "id": "shiranui",
    "vol": 7,
    "name": "不知火",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/shiranui.png",
    "lore": "夏末的夜裡，海面上一排數不清的火光。船越靠近它就退得越遠，沒有人追上過。",
    "taunt": "「追啊，再划快一點——」",
    "sealLine": "「天要亮了，熄燈。」"
  },
  {
    "id": "ushioni",
    "vol": 7,
    "name": "牛鬼",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/ushioni.png",
    "lore": "牛頭蜘蛛身的海妖，從浪裡爬上岸，吐出的氣會讓整個村子的人發燒。",
    "taunt": "「這片海灘今晚歸我。浪退之前，誰也別想走。」",
    "sealLine": "「浪……把我帶回去吧。」"
  },
  {
    "id": "honeonna",
    "vol": 8,
    "name": "骨女",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/honeonna.png",
    "lore": "每晚提著牡丹燈籠來找情人的美人。隔著紙門看，是一副骷髏抱著他。",
    "taunt": "「今晚也來了。燈籠替我掛門口。」",
    "sealLine": "「牡丹……謝了。」"
  },
  {
    "id": "hinoenma",
    "vol": 8,
    "name": "飛緣魔",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/hinoenma.png",
    "lore": "生得極美的女妖，被她看上的男人會一天天憔悴，直到連血都乾了。",
    "taunt": "「你氣色真好。借我一點。」",
    "sealLine": "「……還差一點就滿了。」"
  },
  {
    "id": "ubume",
    "vol": 8,
    "name": "產女",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/ubume.png",
    "lore": "抱著嬰兒站在路邊的女人，求過路人替她抱一下。那孩子越抱越重，撐到最後的人會得到力氣。",
    "taunt": "「求求你，替我抱一下這孩子……」",
    "sealLine": "「謝謝你……抱得真穩。」"
  },
  {
    "id": "itsumade",
    "vol": 8,
    "name": "以津真天",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/itsumade.png",
    "lore": "在無人收葬的屍體上空盤旋的怪鳥，整夜叫著「要到何時、要到何時」。",
    "taunt": "「要放到何時——要放到何時——」",
    "sealLine": "「……總算有人來收了。」"
  },
  {
    "id": "kasha",
    "vol": 8,
    "name": "火車",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/kasha.png",
    "lore": "葬禮上從雷雲裡撲下來搶屍體的妖怪，拉著一輛燒著火的車。生前作惡的人，牠來得特別快。",
    "taunt": "「棺材讓開！這一位我載走。」",
    "sealLine": "「車……熄火了。」"
  },
  {
    "id": "gaki",
    "vol": 8,
    "name": "餓鬼",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/gaki.png",
    "lore": "肚子鼓脹、喉嚨細得像針的鬼，看到的食物一入口就變成火。",
    "taunt": "「好餓……什麼都好，給我一口……」",
    "sealLine": "「這一口……是涼的。」"
  },
  {
    "id": "tesso",
    "vol": 8,
    "name": "鐵鼠",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/tesso.png",
    "lore": "含恨絕食而死的高僧變成的大老鼠，石頭的身體、鐵的牙，帶著鼠群啃光了一整座寺的經卷。",
    "taunt": "「答應我的事呢？經書一卷也別想留！」",
    "sealLine": "「牙……鈍了。」"
  },
  {
    "id": "onmoraki",
    "vol": 8,
    "name": "陰摩羅鬼",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/onmoraki.png",
    "lore": "沒有好好超渡的屍體，氣化成的黑鳥，臉像人，會在寺裡叫偷懶的和尚起來念經。",
    "taunt": "「喂，起來。今天的經還沒念。」",
    "sealLine": "「這一段……念得不錯。」"
  },
  {
    "id": "kyokotsu",
    "vol": 8,
    "name": "狂骨",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kyokotsu.png",
    "lore": "從枯井裡升起來的白骨幽靈，身上還掛著吊桶的繩子。恨意太久，連恨誰都忘了。",
    "taunt": "「是誰把我丟在井裡的……是你嗎？」",
    "sealLine": "「井蓋……蓋上吧。」"
  },
  {
    "id": "kiyohime",
    "vol": 8,
    "name": "清姬",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kiyohime.png",
    "lore": "被心上人騙了的少女，追到河邊化成大蛇，繞著他藏身的吊鐘，連人帶鐘燒成了灰。",
    "taunt": "「你說過會回來的。我來接你了。」",
    "sealLine": "「鐘……已經涼了。」"
  },
  {
    "id": "nekomata",
    "vol": 9,
    "name": "貓又",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/nekomata.png",
    "lore": "活得太久的貓，尾巴會從根部分成兩條，能用後腳站立、學人說話。據說會趁夜把附近的貓全叫出去開會。",
    "taunt": "「哥哥在哪裡？書在叫他回去喔。」",
    "sealLine": "「……哥哥選了你啊。那我先回書裡等。」"
  },
  {
    "id": "inugami",
    "vol": 9,
    "name": "犬神",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/inugami.png",
    "lore": "被人用殘忍的法子煉成的犬靈，替主家招財，也替主家記仇，一代一代傳下去。",
    "taunt": "「主人說咬誰，我就咬誰。」",
    "sealLine": "「項圈……可以解開了嗎。」"
  },
  {
    "id": "hakutaku",
    "vol": 9,
    "name": "白澤",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/hakutaku.png",
    "lore": "人面牛身、身上長著九隻眼的神獸，通曉天下一萬一千五百二十種妖怪，還會教你怎麼對付。",
    "taunt": "「你那本書裡有的，我都認得。考考你？」",
    "sealLine": "「這一題……算你答對。」"
  },
  {
    "id": "kudan",
    "vol": 9,
    "name": "件",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/kudan.png",
    "lore": "人面牛身、生下來就會說話的小牛。牠只說一句預言，說完就死，預言從來沒錯過。",
    "taunt": "「聽好，我只說一次——」",
    "sealLine": "「……說完了。」"
  },
  {
    "id": "hihi",
    "vol": 9,
    "name": "狒狒",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/hihi.png",
    "lore": "深山裡的大猿妖，看到人就咧嘴大笑，笑到上唇翻起來蓋住眼睛，那時候才逃得掉。",
    "taunt": "「嘻、嘻嘻嘻——看到人了！」",
    "sealLine": "「笑不……出來了。」"
  },
  {
    "id": "okuriinu",
    "vol": 9,
    "name": "送犬",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/okuriinu.png",
    "lore": "夜裡走山路時跟在身後的狗。你不跌倒，牠就一路護你到家；你一跌倒，牠就撲上來。",
    "taunt": "「走穩一點。我在後面看著。」",
    "sealLine": "「到家了。草鞋給我一隻。」"
  },
  {
    "id": "baku",
    "vol": 9,
    "name": "貘",
    "rank": "妖怪",
    "sizeLabel": "1×1",
    "img": "assets/baku.png",
    "lore": "象鼻虎腳的小獸，專吃惡夢。對牠說三次「這個夢給你」，就能睡個好覺。",
    "taunt": "「這個夢看起來很難吃。不過我不挑。」",
    "sealLine": "「吃飽了……換我作夢。」"
  },
  {
    "id": "tsuchigumo",
    "vol": 9,
    "name": "土蜘蛛",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/tsuchigumo.png",
    "lore": "盤踞在古塚裡的巨大蜘蛛，扮成僧人去探病，趁人昏睡時吐絲。牠肚子裡滾出過一千九百九十個骷髏。",
    "taunt": "「病得不輕啊。貧僧替你……綁一綁。」",
    "sealLine": "「絲……用完了。」"
  },
  {
    "id": "omukade",
    "vol": 9,
    "name": "大蜈蚣",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/omukade.png",
    "lore": "繞山七圈半的大蜈蚣，連龍神都怕牠。弱點是人的唾沫。",
    "taunt": "「這座山我繞了七圈半，你要從哪一圈進來？」",
    "sealLine": "「腳……太多了，收不齊。」"
  },
  {
    "id": "nue",
    "vol": 9,
    "name": "鵺",
    "rank": "妖怪",
    "sizeLabel": "2×2",
    "img": "assets/nue.png",
    "lore": "猿面、狸身、虎足、蛇尾，乘著黑雲停在屋頂上，叫聲讓天子夜夜作惡夢。",
    "taunt": "「咿——咿——今晚誰也別想睡。」",
    "sealLine": "「雲……散了。」"
  },
  {
    "id": "tengu",
    "vol": 10,
    "name": "大天狗",
    "rank": "大妖",
    "sizeLabel": "2×2",
    "img": "assets/tengu.png",
    "lore": "棲息於深山古社的黑翼山神，揮動團扇便能掀起吹散結界的狂風。",
    "taunt": "「區區人類，也敢踏進天狗的山門？」",
    "sealLine": "「吾之團扇……竟被一介貓妖奪去！」"
  },
  {
    "id": "raiju",
    "vol": 10,
    "name": "雷獸",
    "rank": "大妖",
    "sizeLabel": "2×2",
    "img": "assets/raiju.png",
    "lore": "隨落雷一同墜地的妖獸，渾身纏繞電光，平時蜷在雷雲裡沉睡，被吵醒時會撕裂樹木。",
    "taunt": "「嘎嚕嚕嚕嚕——！」",
    "sealLine": "「……嗚。」（縮成一團）"
  },
  {
    "id": "kyorinrin",
    "vol": 10,
    "name": "經凜々",
    "rank": "大妖",
    "sizeLabel": "2×2",
    "img": "assets/kyorinrin.png",
    "lore": "被收藏太久、沒人讀的經卷所化的付喪神。全身是攤開的紙卷，會把讀不懂它的人捲進字裡行間。《百鬼錄》的書靈。",
    "taunt": "「鑰匙，歸還。書，必須鎖上。」",
    "sealLine": "「……以紅線為鎖。可。」"
  },
  {
    "id": "hannya",
    "vol": 10,
    "name": "般若",
    "rank": "大妖",
    "sizeLabel": "2×2",
    "img": "assets/hannya.png",
    "lore": "由極致怨念與嫉妒凝結而成的鬼面，凝視太久會讓人聽見不存在的哭聲。",
    "taunt": "「為什麼……為什麼只有我被丟下……」",
    "sealLine": "「哭聲……終於停了。」"
  },
  {
    "id": "tamamo",
    "vol": 10,
    "name": "玉藻前",
    "rank": "大妖",
    "sizeLabel": "3×3",
    "img": "assets/tamamo.png",
    "lore": "擁有九條火焰長尾的絕世大妖狐，其妖力足以扭曲整座街區的空間與法則。",
    "taunt": "「呵呵，你就是那隻貓的新主人？」",
    "sealLine": "「這一次……就算你贏了。」"
  },
  {
    "id": "gashadokuro",
    "vol": 10,
    "name": "荒骷髏",
    "rank": "大妖",
    "sizeLabel": "3×3",
    "img": "assets/gashadokuro.png",
    "lore": "無數戰死者怨氣與白骨凝結而成的巨大骸骨妖，出沒時耳邊會響起「嘎吱、嘎吱」的咬牙聲。",
    "taunt": "「嘎吱……把你的溫熱氣息，分給我……」",
    "sealLine": "「骨灰……終於能安眠了……」"
  },
  {
    "id": "shuten",
    "vol": 10,
    "name": "酒吞童子",
    "rank": "大妖",
    "sizeLabel": "3×3",
    "img": "assets/shuten.png",
    "lore": "盤據大江山的百鬼之王，端著烈焰大酒盞豪飲，連神佛都要忌憚三分的鬼族霸主。",
    "taunt": "「哈哈哈哈！區區紅線，也想鎖住本王的酒興？」",
    "sealLine": "「好酒……可惜這盞，喝不完囉……」"
  },
  {
    "id": "ibaraki",
    "vol": 10,
    "name": "茨木童子",
    "rank": "大妖",
    "sizeLabel": "2×2",
    "img": "assets/ibaraki.png",
    "lore": "酒吞童子的副手，曾在羅生門被斬斷一臂後又親手奪回的銀髮鬼將。",
    "taunt": "「想斷我一臂？先接住這把鬼切再說！」",
    "sealLine": "「切……這條紅線，比刀還利。」"
  },
  {
    "id": "orochi",
    "vol": 10,
    "name": "八岐大蛇",
    "rank": "大妖",
    "sizeLabel": "3×3",
    "img": "assets/orochi.png",
    "lore": "擁有八首八尾、盤踞古國溪谷的太古邪龍，吐息便能喚來連日暴雨與雷雲。",
    "taunt": "「嘶——八顆頭同時盯著你，你逃得掉嗎？」",
    "sealLine": "「八首……全數垂下了……」"
  },
  {
    "id": "otakemaru",
    "vol": 10,
    "name": "大嶽丸",
    "rank": "大妖",
    "sizeLabel": "3×3",
    "img": "assets/otakemaru.png",
    "lore": "鈴鹿山的傳說鬼神，身後懸浮三口神通魔劍，能召來黑雲與金雷護體。",
    "taunt": "「三劍齊發！天雷地火，豈容你結界！」",
    "sealLine": "「三劍折鋒……鈴鹿山，靜下來了。」"
  }
];

  const KEKKAI_LEVELS = [
  {
    "id": 1,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "末班車的紅線",
    "subtitle": "4×4・只看數字與墨丸",
    "lore": "深夜巷弄裡吐著長舌的紙燈籠，喜歡突然跳出來嚇唬晚歸的行人。",
    "rows": 4,
    "cols": 4,
    "cats": [
      [
        0,
        3
      ],
      [
        3,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 1
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      }
    ],
    "fixedEdges": [],
    "blockedEdges": [],
    "solution": [
      [
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0
      ],
      [
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "chochin",
      "r": 1,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "noRule": true,
    "catLine": "「這種只會舔月台廣告牌的傢伙也敢出來嚇人？快拉線把它打包，別弄髒我的毛。」",
    "catWinLine": "「搞定！這蠢燈籠進《百鬼錄》裡還一直伸舌頭，真沒品。」",
    "aftermath": "06:40 委託人回報：「奇怪，回過神來天已經亮了，那盞燈籠不見了，謝謝你們！」",
    "intro": [
      {
        "speaker": "01:42・匿名來訊",
        "text": "「我在末班車月台等車，玻璃倒影裡，我身後多了一盞在滴口水的燈籠……」"
      }
    ]
  },
  {
    "id": 2,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "暗巷的輕扯",
    "subtitle": "4×4・只看數字與墨丸",
    "lore": "傍晚走在路上，袖子被人輕輕拉了一下，回頭卻什麼也沒有。牠只是想有人陪牠走一段。",
    "rows": 4,
    "cols": 4,
    "cats": [
      [
        1,
        1
      ],
      [
        0,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 0,
        "c": 2,
        "val": 0
      },
      {
        "r": 1,
        "c": 0,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 0
      },
      {
        "r": 1,
        "c": 3,
        "val": 0
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 3
      }
    ],
    "fixedEdges": [],
    "blockedEdges": [],
    "solution": [
      [
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "sodehiki",
      "r": 3,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "catLine": "「看到盤面上的本貓了嗎？有墨丸的格子一定要留在紅線外面，別把我也圈進去。」",
    "catWinLine": "「抓到袖子還一直蹭，其實只是想找人陪牠走一段路吧。」",
    "aftermath": "06:50 學生回報：「剛才經過那條巷子，袖子終於沒再被拉住了，感謝事務所！」",
    "intro": [
      {
        "speaker": "01:55・晚歸學生的委託",
        "text": "「走過站前暗巷時，外套袖子一直被輕輕往後拉，可回頭看什麼都沒有……」"
      }
    ]
  },
  {
    "id": 3,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "天橋上的白布",
    "subtitle": "5×5・只看數字與墨丸",
    "lore": "夜空中飄著的一長條白布，會悄悄纏上晚歸行人的脖子。其實很怕剪刀。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        0,
        4
      ],
      [
        4,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 0
      },
      {
        "r": 1,
        "c": 0,
        "val": 0
      },
      {
        "r": 1,
        "c": 2,
        "val": 0
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 3
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 0,
        "val": 3
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 2
      }
    ],
    "fixedEdges": [],
    "blockedEdges": [],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        1,
        0,
        0,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "ittan",
      "r": 4,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "catLine": "「一反木綿最怕剪刀跟整齊的線。照著數字把牠四周圈緊，別讓牠飄出去。」",
    "catWinLine": "「摺得整整齊齊收進書裡了。下次再亂飄就拿去當抹布。」",
    "aftermath": "07:02 加班族回報：「天橋上空乾淨了，總算敢回家睡覺了。」",
    "intro": [
      {
        "speaker": "02:08・加班族的委託",
        "text": "「站前天橋半夜飄來一長條白布，差點纏住我的脖子！我現在躲在便利商店裡！」"
      }
    ]
  },
  {
    "id": 4,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "門縫後的火輪",
    "subtitle": "5×5・只看數字與墨丸",
    "lore": "只剩一個輪子、燒著火在夜路上滾的牛車。偷看它的人，家裡會少一樣東西。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        3,
        4
      ],
      [
        4,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 2
      },
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 4,
        "val": 2
      },
      {
        "r": 1,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 3
      },
      {
        "r": 1,
        "c": 2,
        "val": 1
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 2,
        "c": 3,
        "val": 1
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 0,
        "val": 0
      },
      {
        "r": 3,
        "c": 1,
        "val": 0
      },
      {
        "r": 3,
        "c": 3,
        "val": 3
      }
    ],
    "fixedEdges": [],
    "blockedEdges": [],
    "solution": [
      [
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "katawa",
      "r": 1,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "catLine": "「片輪車跑得快，但數字都很老實。先把『0』周圍的空地清出來就很好找。」",
    "catWinLine": "「輪子停了，這條街今晚總算不用聞烤焦味了。」",
    "aftermath": "07:15 住戶回報：「早上開門檢查，地上只有一圈淡淡的灰，家裡東西都在。」",
    "intro": [
      {
        "speaker": "02:20・商店街住戶的委託",
        "text": "「鐵捲門外面傳來單輪滾動的聲音跟燒焦味……老人家說絕對不能從門縫偷看！」"
      }
    ]
  },
  {
    "id": 5,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "不讓路的牛車",
    "subtitle": "5×5・鳥居必經",
    "lore": "朦朧月夜裡在大路上緩緩前進的牛車，車簾的位置是一張巨大的臉。據說是從前爭車位輸掉的怨氣變的。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        4,
        2
      ],
      [
        0,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 3
      },
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 1,
        "c": 3,
        "val": 1
      },
      {
        "r": 2,
        "c": 0,
        "val": 0
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 4,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 0,
        "c": 3
      }
    ],
    "blockedEdges": [],
    "solution": [
      [
        0,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "oboroguruma",
      "r": 2,
      "c": 3,
      "w": 2,
      "h": 2
    },
    "catLine": "「這關開始有鳥居囉！鳥居立在哪一條邊，紅線就一定要從那條邊經過。」",
    "catWinLine": "「佔著車道兩百年的大臉車總算停進車位了，司機可以收班啦。」",
    "aftermath": "07:20 司機回報：「通道通了！不過車頭前面多了一張寫著『謝』的古紙。」",
    "intro": [
      {
        "speaker": "02:35・接駁車司機的委託",
        "text": "「地下通道口停著一輛舊牛車，車簾長著一張大臉，死活不肯讓末班接駁車過去！」"
      }
    ]
  },
  {
    "id": 6,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "空車廂的腳步聲",
    "subtitle": "5×5・只看數字與墨丸",
    "lore": "燃燒著業火的牛車巨輪，據說在街道轉角看見它輪軸中的鬼面會被奪去魂魄。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        3,
        0
      ],
      [
        0,
        2
      ],
      [
        1,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 0,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 3
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 0
      },
      {
        "r": 4,
        "c": 0,
        "val": 3
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      },
      {
        "r": 4,
        "c": 3,
        "val": 3
      }
    ],
    "fixedEdges": [],
    "blockedEdges": [],
    "solution": [
      [
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "wanyudo",
      "r": 3,
      "c": 2,
      "w": 1,
      "h": 1
    },
    "catLine": "「輪入道會把軸心卡在線中間——牠那格的上下兩格或左右兩格，只能選相對的兩側圈進紅線（上＋下，或左＋右）。」",
    "catWinLine": "「車輪熄火了。下次再追電車，本貓就把牠拿去當烤魚架。」",
    "aftermath": "07:35 車長室回報：「車廂冷氣恢復正常了，鐵軌上的焦痕也莫名消失。」",
    "intro": [
      {
        "speaker": "03:00・末班車司機的委託",
        "text": "「隧道轉彎處一直有燃燒的牛車輪追著車尾跑，車廂溫度飆到四十度！」"
      }
    ]
  },
  {
    "id": 7,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "最後一盞藍燈",
    "subtitle": "5×5・鳥居必經",
    "lore": "百物語講到第一百個時現身的青面女妖，提著幽火引領人們步入異界。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        4,
        0
      ],
      [
        3,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 0
      },
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 0,
        "val": 0
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 2,
        "val": 3
      },
      {
        "r": 3,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 3
      }
    ],
    "blockedEdges": [],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        1,
        1,
        1,
        0
      ],
      [
        0,
        1,
        0,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "aoandon",
      "r": 1,
      "c": 3,
      "w": 2,
      "h": 2
    },
    "catLine": "「她佔了 2×2 四格，只要把她整個人包進單一迴路裡就好。別在這裡講第一百個故事喔。」",
    "catWinLine": "「燈熄了。第九十九個故事就在這裡打住，挺好。」",
    "aftermath": "07:45 警衛回報：「廣播系統沒壞，天亮後燈光也都變回正常的白色了。」",
    "intro": [
      {
        "speaker": "03:20・夜班警衛的委託",
        "text": "「地下候車室的廣播自己在講鬼故事，講到第九十九個時，所有燈都變成青藍色了……」"
      }
    ]
  },
  {
    "id": 8,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "沒有臉的路人",
    "subtitle": "5×5・鳥居必經",
    "lore": "在夜路上背對行人的無臉妖。叫住她的人轉過頭來，只會看見一張光滑得像蛋殼的臉。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        3,
        4
      ],
      [
        3,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 3
      },
      {
        "r": 2,
        "c": 4,
        "val": 0
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 3,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 0
      }
    ],
    "blockedEdges": [],
    "solution": [
      [
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "nopperabo",
      "r": 3,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "catLine": "「野篦坊最怕被人看穿。她的妖術是『她所在的整橫排圈內格數，必須剛好等於她所在的整直列圈內格數』！」",
    "catWinLine": "「看吧，只要看穿哪裡不能圈，她就沒地方躲了。」",
    "aftermath": "07:55 上班族回報：「早上去車站確認，拉麵店老闆好端端地在煮麵，臉還在！」",
    "intro": [
      {
        "speaker": "03:40・夜歸上班族的委託",
        "text": "「我跟月台邊的女生問路，她轉過來……沒有臉。我逃進拉麵店，老闆問我『是不是長這樣』……」"
      }
    ]
  },
  {
    "id": 9,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "看不見的牆",
    "subtitle": "6×6・鳥居必經",
    "lore": "夜路上突然擋在面前、看不見也推不動的牆。往左往右都走不過去，只有坐下來休息一會兒，它才會自己消失。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        3,
        2
      ],
      [
        4,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 0
      },
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 2
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 0
      },
      {
        "r": 5,
        "c": 0,
        "val": 0
      },
      {
        "r": 5,
        "c": 3,
        "val": 1
      },
      {
        "r": 5,
        "c": 5,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 4
      }
    ],
    "blockedEdges": [],
    "solution": [
      [
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "nurikabe",
      "r": 4,
      "c": 2,
      "w": 1,
      "h": 1
    },
    "catLine": "「塗壁會把牆立在外面——從牠往上下左右各隔 1 格的那 4 格（有磚牆記號）都必須留在紅線外。先喝口茶冷靜推演吧。」",
    "catWinLine": "「牆融掉了。外送員小弟，趁麵還沒糊趕快送過去吧！」",
    "aftermath": "08:10 外送員回報：「突然就走過去了！客人還多給了我五十塊小費！」",
    "intro": [
      {
        "speaker": "04:00・外送員的委託",
        "text": "「我在送宵夜，導航說穿過地下道出口就到了，可是正中間有一面看不見的牆，怎麼推都推不動！」"
      }
    ]
  },
  {
    "id": 10,
    "chapter": 1,
    "chapterTitle": "卷一・夜路行燈",
    "title": "大妖封印・雷獸",
    "subtitle": "6×6・鳥居必經・水流禁止",
    "lore": "隨落雷一同墜地的妖獸，渾身纏繞電光，平時蜷在雷雲裡沉睡，被吵醒時會撕裂樹木。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        3,
        5
      ],
      [
        5,
        3
      ],
      [
        5,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 1
      },
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 1,
        "c": 3,
        "val": 1
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 2
      },
      {
        "r": 5,
        "c": 0,
        "val": 1
      },
      {
        "r": 5,
        "c": 1,
        "val": 3
      },
      {
        "r": 5,
        "c": 4,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 0
      },
      {
        "type": "h",
        "r": 5,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 2
      },
      {
        "type": "h",
        "r": 4,
        "c": 4
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        1,
        1,
        0,
        1,
        0
      ],
      [
        0,
        1,
        0,
        0,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "raiju",
      "r": 2,
      "c": 0,
      "w": 2,
      "h": 2
    },
    "catLine": "「是盤踞夜街盡頭的大妖・雷獸！牠所在的那幾排、那幾列，圈進紅線的格子都要連成一整段，不能斷開。這關還多了水流——被水擋住的邊，紅線不能走。別被電到鬍鬚了，主人！」",
    "catWinLine": "「總算把這隻大電貓壓回書裡了……不過月台盡頭閃過去的那九條紅尾巴，看來是往朧月神社跑了。」",
    "aftermath": "08:30 電力班回報：「雷雲散得一乾二淨，變電所供電恢復正常！」",
    "intro": [
      {
        "speaker": "04:18・電鐵變電所急件",
        "text": "「變電所屋頂劈下一道紫雷！一隻渾身冒電光的野獸在電纜上亂竄，整條地鐵快停電了！」"
      }
    ]
  },
  {
    "id": 11,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "搶傘的小孩",
    "subtitle": "5×5・鳥居必經・水流禁止",
    "lore": "頂著破傘、提著燈籠的小孩，替雨神跑腿。把牠的傘搶來戴，就再也摘不下來。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        0,
        1
      ],
      [
        3,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 0
      },
      {
        "r": 0,
        "c": 4,
        "val": 2
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 0,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 3,
        "val": 2
      },
      {
        "r": 4,
        "c": 2,
        "val": 0
      },
      {
        "r": 4,
        "c": 3,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 1
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        1,
        0,
        0,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        1,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "amefuri",
      "r": 1,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "catLine": "「雨降小僧只是替雨神跑腿的小鬼。雨下成這樣，到處都是水流——記得被水擋住的邊，紅線不能走喔。」",
    "catWinLine": "「破傘收好了！雨勢小了一點，但真正的源頭還在神社裡面。」",
    "aftermath": "小鈴回報：「參道口的小孩不見了，只是石階上留了一把小巧的油紙傘。」",
    "intro": [
      {
        "speaker": "00:25・小鈴的簡訊",
        "text": "「你們到山腳了嗎？參道口站著一個頂破傘的小孩，一直說今晚還要再下三個時辰，還想搶路人的傘！」"
      }
    ]
  },
  {
    "id": 12,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "溪畔的洗豆聲",
    "subtitle": "5×5・鳥居必經・水流禁止",
    "lore": "河邊傳來「沙沙沙」洗紅豆的聲音，走近卻沒有人。有人說聽到是好兆頭。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        0,
        4
      ],
      [
        1,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 2
      },
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 3,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 0
      },
      {
        "r": 3,
        "c": 0,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 4
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "azukiarai",
      "r": 2,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "catLine": "「小豆洗沒什麼惡意，就是太吵了。順著水流邊把牠圈起來，讓牠回書裡繼續洗吧。」",
    "catWinLine": "「總算耳根清淨了。接下來往參道裡面走吧。」",
    "aftermath": "小鈴回報：「水聲變回正常的溪流聲了，義工伯伯終於敢去開機了！」",
    "intro": [
      {
        "speaker": "00:50・小鈴的簡訊",
        "text": "「神社後溪一直在響『沙沙沙』的洗紅豆聲，守夜的義工嚇得不敢去開抽水機！」"
      }
    ]
  },
  {
    "id": 13,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "買酒的斗笠客",
    "subtitle": "5×5・鳥居必經・水流禁止",
    "lore": "住在河邊、愛喝酒的水獺妖，會戴著斗笠扮成小孩去買酒，問牠是誰只會答「是我呀」。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        0,
        2
      ],
      [
        3,
        3
      ]
    ],
    "clues": [
      {
        "r": 1,
        "c": 0,
        "val": 0
      },
      {
        "r": 1,
        "c": 3,
        "val": 2
      },
      {
        "r": 1,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 3,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "kawauso",
      "r": 4,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "catLine": "「是愛喝酒的水獺妖。小心別把紅線畫進水流裡，先把牠跟本貓的格子分清楚。」",
    "catWinLine": "「酒壺還沒打開就被封起來囉。欠的酒錢進書裡慢慢還吧。」",
    "aftermath": "小鈴回報：「雜貨店婆婆說斗笠留在櫃檯上，裡面還放了幾片亮晶晶的魚鱗。」",
    "intro": [
      {
        "speaker": "01:15・小鈴的簡訊",
        "text": "「參道旁的雜貨店說，半夜來了個戴斗笠的小孩要打一壺酒，問牠是誰只會回答『是我呀』！」"
      }
    ]
  },
  {
    "id": 14,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "石階上的啃魚聲",
    "subtitle": "5×5・鳥居必經・水流禁止",
    "lore": "蹲在河堤石階上啃魚的小妖，牙齒像銼刀，吃魚只吃頭。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        0,
        1
      ],
      [
        0,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 1
      },
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 0,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        0,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        1,
        0
      ],
      [
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "gangi",
      "r": 2,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "catLine": "「岸涯小僧把魚從中間一口咬斷了！牠那一橫排也一樣：圈內的格子剛好要斷成 2 段，中間隔著沒圈的格子。」",
    "catWinLine": "「搞定。至少牠還懂事地把魚尾巴留著。」",
    "aftermath": "小鈴回報：「魚籃安靜下來了，今晚供品總算保住啦。」",
    "intro": [
      {
        "speaker": "01:40・小鈴的簡訊",
        "text": "「河堤石階上蹲著一隻牙齒像銼刀的小妖，把神社供奉的鮮魚全啃到只剩魚尾巴！」"
      }
    ]
  },
  {
    "id": 15,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "水車旁的倩影",
    "subtitle": "6×6・鳥居必經・水流禁止",
    "lore": "水車旁邊出現的美麗女子。年輕人看得出神時，精氣就順著水流走了。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        2,
        2
      ],
      [
        1,
        1
      ]
    ],
    "clues": [
      {
        "r": 1,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 3,
        "c": 5,
        "val": 3
      },
      {
        "r": 4,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 1,
        "val": 0
      },
      {
        "r": 5,
        "c": 4,
        "val": 1
      },
      {
        "r": 5,
        "c": 5,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 2
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        1,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kawahime",
      "r": 1,
      "c": 5,
      "w": 1,
      "h": 1
    },
    "catLine": "「川姬專門趁人發呆吸走精氣。離水邊遠一點，用鳥居跟數字鎖死她的退路！」",
    "catWinLine": "「水車照常轉，人也醒過來了。還好來得及。」",
    "aftermath": "小鈴回報：「警衛叔叔說只記得水很涼，現在已經裹著毛毯在社務所喝熱茶了。」",
    "intro": [
      {
        "speaker": "02:05・小鈴的簡訊",
        "text": "「舊水車小屋那邊有個穿濕和服的女生一直朝夜巡警衛招手，警衛差點自己走進水裡！」"
      }
    ]
  },
  {
    "id": 16,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "莫誇他橋",
    "subtitle": "6×6・鳥居必經・水流禁止",
    "lore": "守在老橋上的女神，也是善妒的女鬼。在她的橋上誇別座橋，會出事。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        3,
        4
      ],
      [
        2,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 0,
        "c": 2,
        "val": 2
      },
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 5,
        "val": 1
      },
      {
        "r": 1,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 3
      },
      {
        "r": 4,
        "c": 0,
        "val": 2
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 2
      }
    ],
    "solution": [
      [
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "hashihime",
      "r": 3,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "catLine": "「橋姬的脾氣比這座老木橋還硬。別跟她爭哪座橋好，直接拉紅線請她進書裡吧。」",
    "catWinLine": "「木橋可以通行了！待會兒走過去記得多誇兩句這座橋好看。」",
    "aftermath": "小鈴回報：「過橋的時候覺得風特別溫柔，橋姬大人應該消氣了。」",
    "intro": [
      {
        "speaker": "02:30・小鈴的簡訊",
        "text": "「通往本殿的木橋突然被黑霧鎖住了！剛才好像有登山客隨口誇了一句山下那座新鐵橋比較堅固……」"
      }
    ]
  },
  {
    "id": 17,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "排水溝的鴨笑聲",
    "subtitle": "6×6・鳥居必經・水流禁止",
    "lore": "潛伏在地下暗渠與舊井旁的水妖，只要頭頂碟子裡的水沒灑出就力大無窮。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        2,
        3
      ],
      [
        5,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 4,
        "val": 1
      },
      {
        "r": 0,
        "c": 5,
        "val": 3
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 5,
        "val": 0
      },
      {
        "r": 3,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 4
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        0,
        0,
        1,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kappa",
      "r": 0,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "catLine": "「臭死了……又是愛吃小黃瓜的河童。牠愛玩相撲：把牠當成一個寫著 2 的格子——圍住牠的紅線剛好兩條。」",
    "catWinLine": "「頭頂碟子灑乾了就乖多了嘛，下次別再偷翻神社供品。」",
    "aftermath": "小鈴回報：「水溝安靜了！早上收拾的時候，供桌邊莫名多了一根沒咬過的小黃瓜……」",
    "intro": [
      {
        "speaker": "02:55・小鈴的簡訊",
        "text": "「手水舍下面的排水溝一直傳出鴨子般的笑聲，供桌上的小黃瓜全不見了！」"
      }
    ]
  },
  {
    "id": 18,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "雨中的朱紅鳥居",
    "subtitle": "6×6・鳥居必經・水流禁止",
    "lore": "總在雨夜現身、濕髮垂肩的女子。她走到哪裡，雨就下到哪裡，從來不撐傘。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        1,
        3
      ],
      [
        5,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 0,
        "c": 3,
        "val": 1
      },
      {
        "r": 0,
        "c": 4,
        "val": 2
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 5,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        1,
        0,
        1,
        1
      ],
      [
        1,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "ameonna",
      "r": 2,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "catLine": "「雨女的妖術會讓雨水往外擴散——『她正上、正下、正左、正右這四格，也全都要圈進結界裡』！」",
    "catWinLine": "「雨勢總算小下來了！本貓全身都快長香菇了啦。」",
    "aftermath": "小鈴回報：「雨滴變細了！鳥居底下只剩一攤正在慢慢蒸發的水漬。」",
    "intro": [
      {
        "speaker": "03:20・小鈴的簡訊",
        "text": "「鳥居下面站著一個沒撐傘的女人，渾身濕透卻一直在笑。她每往前走一步，雨就越大一分！」"
      }
    ]
  },
  {
    "id": 19,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "被沖斷的御手洗",
    "subtitle": "6×6・鳥居必經・水流禁止",
    "lore": "女子的頭、大蛇的身軀，棲息在水邊。被她盯上的人，會被長尾纏住拖進水裡。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        2,
        4
      ],
      [
        0,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 0,
        "val": 3
      },
      {
        "r": 2,
        "c": 2,
        "val": 0
      },
      {
        "r": 3,
        "c": 0,
        "val": 2
      },
      {
        "r": 4,
        "c": 5,
        "val": 0
      },
      {
        "r": 5,
        "c": 0,
        "val": 1
      },
      {
        "r": 5,
        "c": 2,
        "val": 2
      },
      {
        "r": 5,
        "c": 3,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 4,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 1
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "nureonna",
      "r": 2,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "catLine": "「是濡女！她上下左右 4 格裡，只能有『剛好 1 格』圈進紅線（其餘 3 格都在線外）！」",
    "catWinLine": "「蛇尾收進書裡了。御手洗的水位總算退回去。」",
    "aftermath": "小鈴回報：「泉水變清澈了，只是水面還留著一道長長的波紋。」",
    "intro": [
      {
        "speaker": "03:50・小鈴的簡訊",
        "text": "「手水舍的水一直往外湧，水面下有一條好長好長的……蛇尾？剛才它差點把我的木杓捲走！」"
      }
    ]
  },
  {
    "id": 20,
    "chapter": 2,
    "chapterTitle": "卷二・雨夜水魅",
    "title": "大妖封印・大天狗",
    "subtitle": "6×6・鳥居必經・水流禁止",
    "lore": "棲息於深山古社的黑翼山神，揮動團扇便能掀起吹散結界的狂風。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        5,
        3
      ],
      [
        2,
        4
      ],
      [
        4,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 4,
        "val": 0
      },
      {
        "r": 2,
        "c": 1,
        "val": 3
      },
      {
        "r": 2,
        "c": 2,
        "val": 3
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 5,
        "val": 3
      },
      {
        "r": 4,
        "c": 0,
        "val": 2
      },
      {
        "r": 4,
        "c": 1,
        "val": 1
      },
      {
        "r": 4,
        "c": 5,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 3
      },
      {
        "type": "h",
        "r": 3,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 1
      },
      {
        "type": "v",
        "r": 0,
        "c": 4
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        0,
        1,
        0,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        0,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "tengu",
      "r": 3,
      "c": 3,
      "w": 2,
      "h": 2
    },
    "fogCells": [
      [
        5,
        0
      ],
      [
        5,
        1
      ],
      [
        5,
        2
      ],
      [
        5,
        3
      ],
      [
        5,
        4
      ],
      [
        5,
        5
      ]
    ],
    "catLine": "「鎮守雨夜參道的大妖・大天狗！他的團扇能掀起神隱白霧——霧裡面沒有數字，還得靠我們自己推算，加油啊主人！」",
    "catWinLine": "「團扇收繳成功！你看，頭頂的雨雲終於開始散開了。」",
    "aftermath": "05:15 宮司爺爺與小鈴望著放晴的夜空長舒一口氣，七日豪雨終於畫下句點。",
    "intro": [
      {
        "speaker": "04:20・小鈴的簡訊",
        "text": "「繪馬殿的繪馬全部翻到背面了！屋頂上坐著一個長著黑翅膀、拿著團扇的大妖怪，白霧把整座院子都遮住了！」"
      }
    ]
  },
  {
    "id": 21,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "變成樹葉的便當",
    "subtitle": "5×5・鳥居必經・水流禁止・狐面說謊",
    "lore": "還沒修成正果的狐狸，最愛把路人的便當變成樹葉。",
    "rows": 5,
    "cols": 5,
    "cats": [
      [
        3,
        2
      ],
      [
        4,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 1
      },
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 3,
        "val": 3
      },
      {
        "r": 1,
        "c": 3,
        "val": 3,
        "liar": true
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 3
      },
      {
        "r": 2,
        "c": 4,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        0,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        1,
        0,
        1
      ],
      [
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "yako",
      "r": 1,
      "c": 2,
      "w": 1,
      "h": 1
    },
    "catLine": "「野狐最愛騙吃的。從這卷開始小心『狐面符紙』——上面寫的數字在說謊，真正的紅線條數一定『不是』那個數！」",
    "catWinLine": "「樹葉變回油豆腐了。這隻小狐狸，進書裡吃空氣去吧。」",
    "aftermath": "06:30 店長回報：「便當全恢復原狀了，不過多出來的幾片楓葉我掃掉了。」",
    "intro": [
      {
        "speaker": "00:20・超商店員的委託",
        "text": "「客人剛買的豆皮壽司跟油豆腐便當一轉眼全變成枯樹葉了！貨架後面還蹲著一隻紅眼睛的小狐狸！」"
      }
    ]
  },
  {
    "id": 22,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "雨夜大斗篷",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊",
    "lore": "雨夜裡披著一張大得不像話的斗篷去買下酒菜的小狸。那張斗篷其實是牠自己的皮。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        2,
        3
      ],
      [
        1,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 0
      },
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 3,
        "c": 0,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 5,
        "val": 0
      },
      {
        "r": 4,
        "c": 0,
        "val": 3
      },
      {
        "r": 4,
        "c": 2,
        "val": 3,
        "liar": true
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 5,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 4
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "mamedanuki",
      "r": 4,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "catLine": "「那是豆狸把自己的皮撐開當斗篷啦。盯緊那些假數字的狐面，別被牠糊弄過去。」",
    "catWinLine": "「斗篷縮回去了吧？想白吃白喝，先問過我的紅線。」",
    "aftermath": "06:45 老闆回報：「櫃檯上留了一串真的零錢，還有一對小狸腳印。」",
    "intro": [
      {
        "speaker": "00:48・居酒屋老闆的委託",
        "text": "「巷口來了個披著巨大斗篷的小個子要買下酒菜，結果付的鈔票過五分鐘全變成了破樹葉！」"
      }
    ]
  },
  {
    "id": 23,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "走不到的鼓聲",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊",
    "lore": "深夜遠處傳來的鼓聲與笛聲，循著聲音走到天亮，會發現自己還在原地。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        0,
        0
      ],
      [
        4,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 2,
        "val": 2
      },
      {
        "r": 1,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 3,
        "val": 1
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 1,
        "c": 5,
        "val": 1
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 0
      },
      {
        "r": 3,
        "c": 5,
        "val": 1
      },
      {
        "r": 4,
        "c": 5,
        "val": 0,
        "liar": true
      },
      {
        "r": 5,
        "c": 2,
        "val": 2,
        "liar": true
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 3,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "tanukibayashi",
      "r": 3,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "catLine": "「聽牠們的鼓聲——咚咚、停，咚咚、停！狸囃子的橫排和直列，最多連圈 2 格，就要空一格。」",
    "catWinLine": "「鼓聲停了，路終於是直的了。」",
    "aftermath": "07:00 男子回報：「突然就走出巷口了，原來我一直在同一面牆前面打轉。」",
    "intro": [
      {
        "speaker": "01:15・夜跑男子的委託",
        "text": "「巷子深處一直傳來『咚咚鏘』的祭典鼓笛聲，我好奇走過去找，結果繞了半小時還在同一個路燈底下！」"
      }
    ]
  },
  {
    "id": 24,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "滿出來的倉庫",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊",
    "lore": "住在某些人家裡的小狐，會把別人家的東西一點一點搬回來，搬到主人不敢再開倉庫。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        2,
        3
      ],
      [
        4,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 3,
        "liar": true
      },
      {
        "r": 0,
        "c": 2,
        "val": 2
      },
      {
        "r": 0,
        "c": 4,
        "val": 3
      },
      {
        "r": 0,
        "c": 5,
        "val": 2
      },
      {
        "r": 1,
        "c": 1,
        "val": 3
      },
      {
        "r": 1,
        "c": 2,
        "val": 1
      },
      {
        "r": 1,
        "c": 5,
        "val": 3
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 0,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 3,
        "c": 4,
        "val": 3
      },
      {
        "r": 3,
        "c": 5,
        "val": 1
      },
      {
        "r": 4,
        "c": 0,
        "val": 3
      },
      {
        "r": 4,
        "c": 5,
        "val": 0
      },
      {
        "r": 5,
        "c": 0,
        "val": 1
      },
      {
        "r": 5,
        "c": 1,
        "val": 0
      },
      {
        "r": 5,
        "c": 3,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 2
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        0,
        1,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        1,
        0,
        1,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "osaki",
      "r": 1,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "catLine": "「御先狐偷東西是一流，算數可不一定。看清楚狐面符紙的反話，把牠連贓物一起封住。」",
    "catWinLine": "「倉庫門關得上了。偷來的東西明天早上再挨家挨戶還回去吧。」",
    "aftermath": "07:20 老闆回報：「一早鄰居們來領東西，大家還以為是哪來的熱心義工幫忙收好呢。」",
    "intro": [
      {
        "speaker": "01:40・雜貨店老闆的委託",
        "text": "「我倉庫的門快被撐爆了！裡面莫名其妙多出整條街鄰居家的拖鞋、雨傘跟零錢罐，全是半夜自己搬進來的！」"
      }
    ]
  },
  {
    "id": 25,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "耳後的稻香風",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊",
    "lore": "修行過半、已經沒有實體的狐，只是一陣帶著稻香的風。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        2,
        2
      ],
      [
        2,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 0,
        "c": 1,
        "val": 0,
        "liar": true
      },
      {
        "r": 1,
        "c": 0,
        "val": 1
      },
      {
        "r": 1,
        "c": 1,
        "val": 1
      },
      {
        "r": 1,
        "c": 3,
        "val": 2
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 1,
        "c": 5,
        "val": 1
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 3,
        "c": 3,
        "val": 3
      },
      {
        "r": 4,
        "c": 2,
        "val": 3
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 4,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 0,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 3
      }
    ],
    "solution": [
      [
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kiko",
      "r": 3,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "catLine": "「氣狐已經修到沒有實體了，全靠紅線才抓得住這陣風。耐心把假數排除掉吧。」",
    "catWinLine": "「風停了，稻香味也沒了。郵差先生，信件記得重投一次啊。」",
    "aftermath": "07:35 郵局回報：「那陣怪風散了以後，投遞路線總算恢復正常。」",
    "intro": [
      {
        "speaker": "02:05・夜間郵差的委託",
        "text": "「剛才送信的時候，耳朵後面一直有一陣帶著稻穀香味的怪風在吹，害我把信全投錯信箱！」"
      }
    ]
  },
  {
    "id": 26,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "勸戒的老和尚",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊",
    "lore": "扮成老和尚勸獵人別再殺狐的白狐，裝了五十年，連自己都快忘了原本的樣子。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        1,
        2
      ],
      [
        0,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 3
      },
      {
        "r": 2,
        "c": 1,
        "val": 2,
        "liar": true
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 0
      },
      {
        "r": 4,
        "c": 1,
        "val": 1,
        "liar": true
      },
      {
        "r": 5,
        "c": 1,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 3,
        "c": 5
      }
    ],
    "solution": [
      [
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "hakuzosu",
      "r": 4,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "catLine": "「裝了五十年的老和尚，說的話全要反著聽！隔著牠正對面的兩格，一定是一格圈、一格不圈，斜對面也一樣。」",
    "catWinLine": "「袈裟脫下來就乖了。本貓最討厭狐狸裝正經。」",
    "aftermath": "07:50 巡守員回報：「老和尚不見了，地上留著一串念珠和一張空白護身符。」",
    "intro": [
      {
        "speaker": "02:30・巷口巡守員的委託",
        "text": "「稻荷巷中段站著一個戴狐面的老和尚，一直拉著路人唸經說不要殺生，可腳邊露出一條大白尾巴！」"
      }
    ]
  },
  {
    "id": 27,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "紙門上的留歌",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊",
    "lore": "報恩嫁給人類的白狐。被孩子看見尾巴的那天，她在紙門上留了一首歌就回森林去了。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        4,
        1
      ],
      [
        0,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 3,
        "val": 3
      },
      {
        "r": 0,
        "c": 5,
        "val": 0
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 3,
        "liar": true
      },
      {
        "r": 3,
        "c": 5,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 2
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 1,
        "val": 1
      },
      {
        "r": 5,
        "c": 2,
        "val": 2
      },
      {
        "r": 5,
        "c": 4,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        0,
        1,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kuzunoha",
      "r": 2,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "catLine": "「是葛葉……她並不想害人，只是還在找昔日留在人間的信物。溫柔點把她請回書裡吧。」",
    "catWinLine": "「紙門上的墨跡還留著呢。這一次，就好好安歇吧。」",
    "aftermath": "08:05 老闆娘回報：「那位女子臨走前對店裡行了個禮，紙門上的字我想一直留著。」",
    "intro": [
      {
        "speaker": "02:55・舊和服店老闆娘的委託",
        "text": "「店裡的紙門突然自己浮現一首和歌，門口站著一位溫柔的白狐女子，一直望著巷子裡面不肯走。」"
      }
    ]
  },
  {
    "id": 28,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "路口的青白火",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "深夜田埂上成串浮現的青白火球，傳說是狐狸嫁娶時點的燈。跟著它走的人，會在同一個路口繞到天亮。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        3,
        5
      ],
      [
        5,
        0
      ],
      [
        2,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 1,
        "liar": true
      },
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 0,
        "c": 5,
        "val": 0
      },
      {
        "r": 0,
        "c": 6,
        "val": 1
      },
      {
        "r": 1,
        "c": 0,
        "val": 0
      },
      {
        "r": 1,
        "c": 5,
        "val": 1
      },
      {
        "r": 2,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 4,
        "c": 1,
        "val": 3
      },
      {
        "r": 5,
        "c": 3,
        "val": 2
      },
      {
        "r": 5,
        "c": 4,
        "val": 3
      },
      {
        "r": 6,
        "c": 1,
        "val": 0
      },
      {
        "r": 6,
        "c": 4,
        "val": 3
      },
      {
        "r": 6,
        "c": 5,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 2
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0,
        1
      ],
      [
        0,
        1,
        1,
        0,
        1,
        0,
        1
      ],
      [
        1,
        1,
        1,
        0,
        1,
        0,
        1
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "kitsunebi",
      "r": 4,
      "c": 6,
      "w": 1,
      "h": 1
    },
    "catLine": "「狐火的妖術很狡猾：『牠斜對角的四個角落，全都必須留在結界外面』！別被鬼火帶偏了！」",
    "catWinLine": "「噗的一聲滅掉了！司機大哥，你可以開出這條巷子囉。」",
    "aftermath": "08:20 計程車司機回報：「突然就開上大馬路了！後座只剩下一片枯葉……」",
    "intro": [
      {
        "speaker": "03:20・計程車司機的委託",
        "text": "「路口飄著一團青白色的火，我怎麼繞都繞回同一個紅綠燈！後座還坐著一個戴狐面的乘客！」"
      }
    ]
  },
  {
    "id": 29,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "竹筒裡的小偷",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "細得能鑽進竹管的小狐狸，被修行者養在竹筒裡使喚，替主人偷東西、打聽消息。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        3,
        0
      ],
      [
        0,
        6
      ],
      [
        2,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 0,
        "c": 1,
        "val": 2,
        "liar": true
      },
      {
        "r": 0,
        "c": 3,
        "val": 0,
        "liar": true
      },
      {
        "r": 1,
        "c": 5,
        "val": 0
      },
      {
        "r": 2,
        "c": 0,
        "val": 3
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 0
      },
      {
        "r": 5,
        "c": 0,
        "val": 1
      },
      {
        "r": 5,
        "c": 2,
        "val": 0
      },
      {
        "r": 5,
        "c": 4,
        "val": 0
      },
      {
        "r": 6,
        "c": 6,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 4,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 3
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        0,
        1,
        0
      ],
      [
        0,
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        1,
        0,
        1,
        0
      ],
      [
        0,
        1,
        0,
        1,
        0,
        1,
        1
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kudagitsune",
      "r": 2,
      "c": 5,
      "w": 1,
      "h": 1
    },
    "catLine": "「管狐身子細，最愛鑽窄縫。記住牠的妖術：『結界裡面絕對不能出現 2×2 的大方塊』！」",
    "catWinLine": "「塞進竹筒裡帶走啦！偷走的硬幣記得吐出來。」",
    "aftermath": "08:35 店員回報：「收銀機裡的零錢都自己滾回來了，竹筒也安靜了。」",
    "intro": [
      {
        "speaker": "03:50・便利商店店員的委託",
        "text": "「收銀台旁邊的竹筒一直有東西鑽來鑽去，細細長長的，像白色的鼬鼠！客人的零錢全不見了！」"
      }
    ]
  },
  {
    "id": 30,
    "chapter": 3,
    "chapterTitle": "卷三・狐狸嫁娶",
    "title": "大妖封印・玉藻前",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "擁有九條火焰長尾的絕世大妖狐，其妖力足以扭曲整座街區的空間與法則。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        5,
        1
      ],
      [
        2,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 6,
        "val": 0
      },
      {
        "r": 0,
        "c": 0,
        "val": 3,
        "liar": true
      },
      {
        "r": 1,
        "c": 5,
        "val": 1
      },
      {
        "r": 2,
        "c": 1,
        "val": 0
      },
      {
        "r": 2,
        "c": 4,
        "val": 3
      },
      {
        "r": 2,
        "c": 6,
        "val": 2
      },
      {
        "r": 4,
        "c": 1,
        "val": 1,
        "liar": true
      },
      {
        "r": 4,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 6,
        "val": 2
      },
      {
        "r": 5,
        "c": 6,
        "val": 3
      },
      {
        "r": 6,
        "c": 1,
        "val": 1
      },
      {
        "r": 6,
        "c": 4,
        "val": 3,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 4
      },
      {
        "type": "h",
        "r": 6,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 5
      },
      {
        "type": "h",
        "r": 2,
        "c": 6
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        1,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "tamamo",
      "r": 3,
      "c": 3,
      "w": 3,
      "h": 3
    },
    "catLine": "「來了——統御狐林鳥居的大妖・玉藻前！除了本體 3×3，她還要『恰好再多圈 9 格』代表九條尾巴，而且身邊一定藏著說謊的狐面！」",
    "catWinLine": "「……九條尾巴全收進去了。可是她最後說的話，『那隻黑貓以前也是書裡的』，是什麼意思？」",
    "aftermath": "05:58 《百鬼錄》表面裂痕合攏，但委託機卻在此刻再度震響。",
    "intro": [
      {
        "speaker": "04:30・紅線委託機",
        "text": "委託機吐出一張沒有寄件人的紙，上面沒有地址，只有一行字與九道爪痕：「把那隻黑貓，帶來巷尾。」"
      }
    ]
  },
  {
    "id": 31,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "唱歌的舊草鞋",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "被隨手丟掉的草鞋長出手腳和一隻眼睛，夜裡在屋裡跑來跑去唱歌。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        4,
        3
      ],
      [
        5,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 3
      },
      {
        "r": 1,
        "c": 3,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 1,
        "liar": true
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 4,
        "c": 1,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 3
      },
      {
        "r": 5,
        "c": 3,
        "val": 1
      },
      {
        "r": 5,
        "c": 5,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 4,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 0
      }
    ],
    "solution": [
      [
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        0,
        1,
        0
      ],
      [
        0,
        1,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "bakezori",
      "r": 1,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          0,
          3
        ],
        "b": [
          0,
          5
        ],
        "same": true
      }
    ],
    "catLine": "「從這卷開始有『紅繩結緣』！綁在一起的兩格要同進同出；繩子斷開的那種，則是一格圈內、一格圈外。」",
    "catWinLine": "「鞋帶綁緊了就老實了。古董街的東西果然不能亂丟。」",
    "aftermath": "06:30 鞋匠回報：「草鞋靜靜躺回門口竹籃裡，我決定幫它重新編一編。」",
    "intro": [
      {
        "speaker": "00:15・古董街鞋匠的委託",
        "text": "「店門口那雙丟了十年的舊草鞋長出手腳了！現在正在街上邊跑邊唱『眼睛三個牙兩顆』！」"
      }
    ]
  },
  {
    "id": 32,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "發霉的抹布龍",
    "subtitle": "6×6・鳥居必經・水流禁止",
    "lore": "用到發霉的舊抹布變成的小龍，會撲到人臉上，那個味道一輩子忘不了。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        3,
        3
      ],
      [
        5,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 3,
        "val": 1
      },
      {
        "r": 1,
        "c": 1,
        "val": 0
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 0
      },
      {
        "r": 2,
        "c": 2,
        "val": 3
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 4,
        "c": 1,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 1
      },
      {
        "r": 5,
        "c": 1,
        "val": 0
      },
      {
        "r": 5,
        "c": 4,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "shirouneri",
      "r": 0,
      "c": 5,
      "w": 1,
      "h": 1
    },
    "catLine": "「哇，這味道連本貓都要打噴嚏！鳥居那條邊先拉線，趕快把這條白溶裔收進書裡！」",
    "catWinLine": "「封進去了……主人，回去以後千萬別讓我聞到這條抹布。」",
    "aftermath": "06:45 食堂老闆回報：「白龍不見了，我立刻把廚房抹布全換成新的！」",
    "intro": [
      {
        "speaker": "00:42・老食堂老闆的委託",
        "text": "「廚房那條用到發霉的抹布突然騰空飛起來，變成一條白布龍到處亂撲，臭得要命！」"
      }
    ]
  },
  {
    "id": 33,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "鳴響不止的飯鍋",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "會自己發出鳴聲的飯鍋。鳴聲宏亮是吉，沒聲音是凶，牠自己也控制不了。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        2,
        0
      ],
      [
        3,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 2
      },
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 5,
        "val": 3
      },
      {
        "r": 2,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 3
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 2,
        "liar": true
      },
      {
        "r": 5,
        "c": 1,
        "val": 0
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 3
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        0,
        1,
        0
      ],
      [
        0,
        1,
        1,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "narikama",
      "r": 1,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          4,
          0
        ],
        "b": [
          4,
          4
        ],
        "same": true
      }
    ],
    "catLine": "「鳴釜燒得正旺，蒸氣全往上衝！牠上面那 3 格，圈的格數要比下面那 3 格多。」",
    "catWinLine": "「總算不叫了。吉凶什麼的，等我們把書鎖好再說。」",
    "aftermath": "07:00 鐵器行回報：「早上飯鍋安安靜靜擺在架上，還發出一聲清脆的吉鳴呢。」",
    "intro": [
      {
        "speaker": "01:08・鐵器行老闆的委託",
        "text": "「庫房裡那口古早鐵飯鍋半夜自己轟轟作響，震碎了兩面玻璃窗，整條巷子都被吵醒了！」"
      }
    ]
  },
  {
    "id": 34,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "不讓人睡的叩叩聲",
    "subtitle": "6×6・鳥居必經・水流禁止",
    "lore": "寺裡被敲了一輩子的木魚變的，圓滾滾的，整夜不睡，也不讓別人睡。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        1,
        4
      ],
      [
        1,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 1
      },
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 1
      },
      {
        "r": 1,
        "c": 3,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 3
      },
      {
        "r": 2,
        "c": 4,
        "val": 0
      },
      {
        "r": 3,
        "c": 0,
        "val": 3
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 2,
        "val": 2
      },
      {
        "r": 5,
        "c": 1,
        "val": 1
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 4,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 4
      }
    ],
    "solution": [
      [
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "mokugyo",
      "r": 4,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "catLine": "「木魚達摩最愛盯著人保持清醒。我們得趕在天亮前把它按回書頁裡！」",
    "catWinLine": "「叩叩聲終於停了。看它一臉想睡的樣子，進書裡剛好補眠。」",
    "aftermath": "07:15 夥計回報：「木魚安靜下來，整條街的住戶終於補了一覺。」",
    "intro": [
      {
        "speaker": "01:35・典當行夥計的委託",
        "text": "「昨天剛收進來的老木魚長出臉了！它自己跳上櫃檯一直叩叩叩地敲個不停，整個街區都睡不著！」"
      }
    ]
  },
  {
    "id": 35,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "等待主人的馬鐙",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "戰死武士留在原野上的馬鐙，長了毛，還在等主人回來騎牠。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        6,
        5
      ],
      [
        4,
        2
      ],
      [
        2,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 0
      },
      {
        "r": 1,
        "c": 2,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 2,
        "c": 2,
        "val": 0
      },
      {
        "r": 3,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 3,
        "val": 0,
        "liar": true
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 5,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 3
      },
      {
        "r": 5,
        "c": 0,
        "val": 0
      },
      {
        "r": 5,
        "c": 5,
        "val": 1
      },
      {
        "r": 6,
        "c": 0,
        "val": 1
      },
      {
        "r": 6,
        "c": 4,
        "val": 3
      },
      {
        "r": 6,
        "c": 6,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 7,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        1,
        1,
        0,
        1,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "abumiguchi",
      "r": 5,
      "c": 6,
      "w": 1,
      "h": 1
    },
    "catLine": "「鐙口也是被遺忘太久的古物，只是想等舊主人回來。先封進《百鬼錄》免得牠追上大馬路。」",
    "catWinLine": "「安靜下來了……等了幾百年，也是辛苦牠了。」",
    "aftermath": "07:30 管理員回報：「馬鐙回到玻璃櫃裡了，明天我會多替它擦拭乾淨。」",
    "intro": [
      {
        "speaker": "02:02・古物市集管理員的委託",
        "text": "「展覽櫃裡那個長毛的舊武士馬鐙自己跑出來了，一路追著騎腳踏車經過的路人喊主人！」"
      }
    ]
  },
  {
    "id": 36,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "走廊上的無名曲",
    "subtitle": "7×7・鳥居必經・水流禁止・紅繩結緣",
    "lore": "被遺忘了一百年的琵琶長出手腳，半夜坐在走廊上自己彈自己。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        1,
        6
      ],
      [
        2,
        5
      ],
      [
        3,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 3,
        "val": 1
      },
      {
        "r": 0,
        "c": 5,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 3
      },
      {
        "r": 3,
        "c": 0,
        "val": 3
      },
      {
        "r": 3,
        "c": 5,
        "val": 3
      },
      {
        "r": 4,
        "c": 4,
        "val": 3
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 2,
        "val": 0
      },
      {
        "r": 6,
        "c": 2,
        "val": 2
      },
      {
        "r": 6,
        "c": 5,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 3,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 2
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "biwabokuboku",
      "r": 4,
      "c": 2,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          0,
          0
        ],
        "b": [
          0,
          2
        ],
        "same": true
      }
    ],
    "catLine": "「琵琶有四條弦，少一條都彈不成調。琵琶牧牧的橫排剛好圈 4 格，直列也剛好圈 4 格，牠自己也算一格。」",
    "catWinLine": "「弦斷了，曲子也收尾了。彈得其實還不賴嘛。」",
    "aftermath": "07:45 老闆回報：「早上我替那把老琵琶換上了新弦，感覺它高興多了。」",
    "intro": [
      {
        "speaker": "02:28・舊樂器行老闆的委託",
        "text": "「二樓角落那把沒人彈的百年琵琶長出手腳了！現在坐在走廊上一邊自彈自唱一邊哭！」"
      }
    ]
  },
  {
    "id": 37,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "裂口古琴的思念",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "無人再彈的古琴，琴弦披散成亂髮，琴身裂出一張嘴，還記得從前的每一首曲子。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        6,
        0
      ],
      [
        1,
        3
      ],
      [
        5,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 4,
        "val": 1
      },
      {
        "r": 1,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 1,
        "c": 6,
        "val": 0
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 3
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 2,
        "val": 2
      },
      {
        "r": 4,
        "c": 5,
        "val": 3
      },
      {
        "r": 5,
        "c": 2,
        "val": 3
      },
      {
        "r": 5,
        "c": 5,
        "val": 1
      },
      {
        "r": 6,
        "c": 3,
        "val": 0
      },
      {
        "r": 6,
        "c": 4,
        "val": 2,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 1
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        1,
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        1,
        0,
        0,
        1,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kotofurunushi",
      "r": 0,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "catLine": "「琴古主被書靈喚醒以後怨氣特別重。別被琴聲晃神，專心算好每個數字的邊界！」",
    "catWinLine": "「琴聲停了，孩子們也安全回家。這條古董街還真多寶貝。」",
    "aftermath": "08:00 古董商回報：「琴身裂口合起來了，還找了老匠師幫忙調音。」",
    "intro": [
      {
        "speaker": "02:55・古董商的委託",
        "text": "「倉庫裡那張琴弦亂飛的古琴裂出一張嘴，用琴音把路過的小孩都吸引到閣樓前面去了！」"
      }
    ]
  },
  {
    "id": 38,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "照出背後的古鏡",
    "subtitle": "7×7・鳥居必經・水流禁止",
    "lore": "掛了百年的老鏡子，鏡面會浮出一張臉，照出來的不是你，是躲在你身後的東西。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        5,
        1
      ],
      [
        6,
        0
      ],
      [
        2,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 2
      },
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 4,
        "val": 0
      },
      {
        "r": 0,
        "c": 6,
        "val": 1
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 0,
        "val": 3
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 3,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 0
      },
      {
        "r": 5,
        "c": 6,
        "val": 1
      },
      {
        "r": 6,
        "c": 2,
        "val": 2
      },
      {
        "r": 6,
        "c": 6,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 2
      }
    ],
    "solution": [
      [
        1,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        1
      ],
      [
        1,
        0,
        1,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "ungaikyo",
      "r": 2,
      "c": 2,
      "w": 1,
      "h": 1
    },
    "catLine": "「雲外鏡在幫書靈找本貓！鏡子照出來兩邊一樣：牠的橫排左右對稱，直列上下對稱，超出盤面的不用管。」",
    "catWinLine": "「呼……鏡面起霧了，總算沒被照出我的尾巴位置。」",
    "aftermath": "08:15 師傅回報：「老鏡子變回普通玻璃了，照出來的只有我自己。」",
    "intro": [
      {
        "speaker": "03:20・老理髮廳師傅的委託",
        "text": "「牆上掛了百年的老鏡子忽然起霧，鏡子裡浮出一張陌生的臉，而且照出來我背後站著一排書頁黑影！」"
      }
    ]
  },
  {
    "id": 39,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "失物招領處的舊傘",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "被遺忘在神社角落的舊油紙傘，百年後化作單腳木屐跳躍的獨眼妖。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        6,
        4
      ],
      [
        6,
        5
      ],
      [
        0,
        2
      ]
    ],
    "clues": [
      {
        "r": 1,
        "c": 0,
        "val": 0
      },
      {
        "r": 1,
        "c": 3,
        "val": 2
      },
      {
        "r": 1,
        "c": 5,
        "val": 0
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 5,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 5,
        "val": 3,
        "liar": true
      },
      {
        "r": 3,
        "c": 6,
        "val": 0
      },
      {
        "r": 4,
        "c": 0,
        "val": 2
      },
      {
        "r": 4,
        "c": 1,
        "val": 1
      },
      {
        "r": 4,
        "c": 6,
        "val": 2
      },
      {
        "r": 5,
        "c": 1,
        "val": 3
      },
      {
        "r": 5,
        "c": 3,
        "val": 0
      },
      {
        "r": 5,
        "c": 4,
        "val": 2
      },
      {
        "r": 5,
        "c": 6,
        "val": 2
      },
      {
        "r": 6,
        "c": 0,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 3,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        1,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "kasa",
      "r": 2,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          1,
          1
        ],
        "b": [
          1,
          4
        ],
        "same": true
      }
    ],
    "catLine": "「唐傘小僧也被書靈召來搶鑰匙了！他只有一隻腳——『正下方那格一定要圈進來』，不然他一跳就跑！」",
    "catWinLine": "「傘骨收起來了！這傢伙跳起來還真有點力氣。」",
    "aftermath": "事務所玄關重新暢通，桌上的委託機蓋子卻在此時猛然彈開。",
    "intro": [
      {
        "speaker": "03:48・紅線事務所門口",
        "text": "「啪嗒、啪嗒——車站失物招領處那把單眼油紙傘，自己從門口跳進來了，堵在玄關不讓我們出去！」"
      }
    ]
  },
  {
    "id": 40,
    "chapter": 4,
    "chapterTitle": "卷四・古物付喪",
    "title": "大妖封印・經凜々",
    "subtitle": "7×7・鳥居必經・狐面說謊",
    "lore": "被收藏太久、沒人讀的經卷所化的付喪神。全身是攤開的紙卷，會把讀不懂它的人捲進字裡行間。《百鬼錄》的書靈。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        1,
        2
      ],
      [
        0,
        6
      ],
      [
        5,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 2,
        "val": 0
      },
      {
        "r": 0,
        "c": 4,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 0,
        "val": 2
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 2,
        "val": 2
      },
      {
        "r": 6,
        "c": 0,
        "val": 2,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 0
      }
    ],
    "blockedEdges": [],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        0,
        1,
        0,
        0
      ],
      [
        0,
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kyorinrin",
      "r": 3,
      "c": 3,
      "w": 2,
      "h": 2
    },
    "catLine": "「是古物庫房的大妖・經凜々！『牠佔住的兩橫排各自圈內格數必須相等，兩直列各自圈內格數也要相等』——快，用紅線鎖住書靈！」",
    "catWinLine": "「『以紅線為鎖』……牠認可我們了！……等等，書背合起來那一秒，後面幾卷怎麼整疊飛出去了！？」",
    "aftermath": "04:46 書靈歸位，然而後半冊的泛黃書頁化作黑霧竄出窗縫，飛向全城與山海。",
    "intro": [
      {
        "speaker": "04:15・紅線委託機",
        "text": "委託機沒有吐紙，而是自己打開了蓋子——裡面湧出漫天撕碎的《百鬼錄》書頁，化作書靈親臨事務所！"
      }
    ]
  },
  {
    "id": 41,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "深夜澡堂的舔水聲",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊",
    "lore": "半夜溜進澡堂舔浴桶污垢的小妖。牠不傷人，只是提醒你該刷浴缸了。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        3,
        4
      ],
      [
        2,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 2
      },
      {
        "r": 0,
        "c": 4,
        "val": 3
      },
      {
        "r": 0,
        "c": 5,
        "val": 3
      },
      {
        "r": 2,
        "c": 1,
        "val": 0
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 3
      },
      {
        "r": 4,
        "c": 4,
        "val": 0,
        "liar": true
      },
      {
        "r": 5,
        "c": 1,
        "val": 2
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 4,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 3
      },
      {
        "type": "h",
        "r": 6,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 5
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "akaname",
      "r": 5,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "catLine": "「垢嘗不會傷人，只是嫌你們浴桶沒刷乾淨而已。順手封進書裡，順便提醒老闆娘多刷兩下吧。」",
    "catWinLine": "「收工。這家錢湯的檜木桶明天應該會香噴噴的。」",
    "aftermath": "06:30 老闆娘回報：「浴桶乾淨得發亮！雖然不知道是不是牠舔的……」",
    "intro": [
      {
        "speaker": "00:18・老錢湯老闆娘的委託",
        "text": "「打烊以後男湯那邊一直傳來『嘶、嘶』的聲音，我以為是賊，結果看到一個紅臉小妖在舔木頭浴桶！」"
      }
    ]
  },
  {
    "id": 42,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "顛倒的枕頭",
    "subtitle": "6×6・鳥居必經・水流禁止・紅繩結緣",
    "lore": "趁人睡著把枕頭換到腳那一頭的小妖。醒來頭腳顛倒，就是牠來過。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        1,
        2
      ],
      [
        0,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 4,
        "val": 3
      },
      {
        "r": 1,
        "c": 3,
        "val": 3
      },
      {
        "r": 3,
        "c": 4,
        "val": 3
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      },
      {
        "r": 4,
        "c": 3,
        "val": 3
      },
      {
        "r": 4,
        "c": 5,
        "val": 2
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 2
      },
      {
        "type": "h",
        "r": 3,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 5
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        0,
        1
      ],
      [
        0,
        1,
        1,
        0,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "makuragaeshi",
      "r": 5,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          0,
          0
        ],
        "b": [
          2,
          0
        ],
        "same": true
      }
    ],
    "catLine": "「枕返最喜歡趁人睡熟時翻枕頭。幸好本貓睡覺都蜷成一團，牠沒地方翻。」",
    "catWinLine": "「枕頭歸位！住戶們今晚可以安穩睡個整覺了。」",
    "aftermath": "06:50 住戶回報：「昨晚一覺到天亮，枕頭好好地待在原本的地方！」",
    "intro": [
      {
        "speaker": "00:44・老公寓住戶的委託",
        "text": "「這棟樓整排住戶這兩天早上醒來全都頭朝床尾、腳朝床頭，大家嚇得不敢關燈睡覺！」"
      }
    ]
  },
  {
    "id": 43,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "天花板的水漬",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "個子很高、舌頭很長的妖怪，專舔天花板。你家天花板上那塊水漬就是牠留的。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        4,
        3
      ],
      [
        2,
        1
      ],
      [
        5,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 3,
        "val": 1
      },
      {
        "r": 1,
        "c": 0,
        "val": 1
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 3
      },
      {
        "r": 2,
        "c": 5,
        "val": 1
      },
      {
        "r": 2,
        "c": 6,
        "val": 0,
        "liar": true
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 6,
        "val": 3
      },
      {
        "r": 5,
        "c": 5,
        "val": 2
      },
      {
        "r": 5,
        "c": 6,
        "val": 1
      },
      {
        "r": 6,
        "c": 1,
        "val": 0
      },
      {
        "r": 6,
        "c": 3,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 0,
        "c": 5
      },
      {
        "type": "h",
        "r": 2,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 1
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "tenjoname",
      "r": 3,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "catLine": "「天井嘗的舌頭長得離譜，一伸就舔到天花板！從牠正上方一路到盤頂，整條都要圈進來。」",
    "catWinLine": "「舌頭捲回書裡了。天花板水漬明天叫水電工來看一下比較好。」",
    "aftermath": "07:05 宿管回報：「沒有新水漬了，走廊燈也亮起來了。」",
    "intro": [
      {
        "speaker": "01:10・舊員工宿舍的委託",
        "text": "「走廊天花板每天多一塊水漬，剛才我抬頭看，竟然看到一條兩公尺長的舌頭從天花板角落垂下來！」"
      }
    ]
  },
  {
    "id": 44,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "無風自搖的木柱",
    "subtitle": "7×7・鳥居必經・水流禁止",
    "lore": "讓老房子半夜嘎吱作響的一群小鬼。沒有風、沒有地震，是牠們在搖柱子。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        5,
        3
      ],
      [
        1,
        2
      ],
      [
        4,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 1,
        "c": 4,
        "val": 1
      },
      {
        "r": 1,
        "c": 5,
        "val": 3
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 0
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 5,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 6,
        "val": 1
      },
      {
        "r": 5,
        "c": 5,
        "val": 3
      },
      {
        "r": 6,
        "c": 4,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 5
      },
      {
        "type": "v",
        "r": 2,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 6
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "yanari",
      "r": 0,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "catLine": "「是一群家鳴在搖樑柱！這群小鬼最怕安靜的結界，把紅線圍好就能讓整棟屋子靜下來。」",
    "catWinLine": "「柱子不搖了。老房子其實也想好好休息吧。」",
    "aftermath": "07:20 屋主回報：「整棟宅子一夜都很安穩，連地板都不再嘎吱響。」",
    "intro": [
      {
        "speaker": "01:36・百年木造老宅屋主的委託",
        "text": "「沒有地震也沒有風，整棟老房子卻『嘎吱嘎吱』地搖個不停，茶杯都從桌上震下來了！」"
      }
    ]
  },
  {
    "id": 45,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "潮濕地板下的毛團",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "一團會走路的長毛，住在潮濕的地板下。牠出現的房子，住的人容易生病。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        1,
        1
      ],
      [
        3,
        3
      ],
      [
        6,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 0,
        "c": 4,
        "val": 0
      },
      {
        "r": 0,
        "c": 5,
        "val": 0
      },
      {
        "r": 1,
        "c": 3,
        "val": 0,
        "liar": true
      },
      {
        "r": 1,
        "c": 6,
        "val": 3
      },
      {
        "r": 2,
        "c": 1,
        "val": 3
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 6,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 1
      },
      {
        "r": 4,
        "c": 0,
        "val": 0
      },
      {
        "r": 4,
        "c": 3,
        "val": 2
      },
      {
        "r": 4,
        "c": 6,
        "val": 2
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 4,
        "val": 2
      },
      {
        "r": 6,
        "c": 2,
        "val": 3
      },
      {
        "r": 6,
        "c": 4,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 7,
        "c": 6
      },
      {
        "type": "h",
        "r": 3,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 6,
        "c": 5
      },
      {
        "type": "h",
        "r": 1,
        "c": 0
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0,
        1
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "keukegen",
      "r": 6,
      "c": 6,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          1,
          5
        ],
        "b": [
          5,
          5
        ],
        "same": true
      }
    ],
    "catLine": "「毛羽毛現專挑又濕又暗的房子住。這團毛比本貓還蓬鬆，快封起來順便叫屋主開窗通風！」",
    "catWinLine": "「收進去後空氣清爽多了。記得把窗戶打開曬太陽啊。」",
    "aftermath": "07:35 租客回報：「開窗透氣以後大家燒都退了，地板下也沒再有怪聲。」",
    "intro": [
      {
        "speaker": "02:02・老屋租客的委託",
        "text": "「榻榻米底下一直有沙沙聲，掀開一看竟有一團會走路的黑長毛！家裡這幾天每個人都在發低燒！」"
      }
    ]
  },
  {
    "id": 46,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "拒絕交鑰匙的倉庫",
    "subtitle": "7×7・鳥居必經・水流禁止",
    "lore": "住在倉庫裡的守護小妖。牠在的時候倉庫不會失火，牠走的那年，家就敗了。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        3,
        5
      ],
      [
        4,
        3
      ],
      [
        1,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 5,
        "val": 1
      },
      {
        "r": 1,
        "c": 4,
        "val": 2
      },
      {
        "r": 1,
        "c": 5,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 0
      },
      {
        "r": 2,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 6,
        "val": 3
      },
      {
        "r": 6,
        "c": 1,
        "val": 1
      },
      {
        "r": 6,
        "c": 2,
        "val": 1
      },
      {
        "r": 6,
        "c": 3,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 7
      },
      {
        "type": "v",
        "r": 3,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 3
      },
      {
        "type": "h",
        "r": 3,
        "c": 0
      }
    ],
    "solution": [
      [
        1,
        1,
        0,
        0,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        1,
        0,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        0,
        1,
        0,
        1
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        1
      ],
      [
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kurabokko",
      "r": 3,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "catLine": "「倉坊主點貨都是兩個兩個數，多一個牠就要重數！牠的橫排和直列，圈的格數都要是雙數，牠自己也算一格。」",
    "catWinLine": "「鎖開了。記得以後倉庫門還是要好好上鎖喔。」",
    "aftermath": "07:50 負責人回報：「門順利打開了，裡頭保存得完好無缺，一點受潮都沒有。」",
    "intro": [
      {
        "speaker": "02:30・老商行負責人的委託",
        "text": "「我們準備整理舊倉庫，可是門怎麼打都打不開，門縫裡有個小聲音一直喊著『這間倉庫我守的』！」"
      }
    ]
  },
  {
    "id": 47,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "滿門的視線",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "破紙門的每一格都長出一隻眼睛，整面盯著你看。把紙門補好，牠就走了。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        1,
        5
      ],
      [
        4,
        3
      ],
      [
        2,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 6,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 6,
        "val": 3
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 3,
        "c": 4,
        "val": 0
      },
      {
        "r": 4,
        "c": 5,
        "val": 1,
        "liar": true
      },
      {
        "r": 5,
        "c": 6,
        "val": 1
      },
      {
        "r": 6,
        "c": 3,
        "val": 0
      },
      {
        "r": 6,
        "c": 5,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 0
      },
      {
        "type": "v",
        "r": 0,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 4,
        "c": 6
      },
      {
        "type": "h",
        "r": 1,
        "c": 1
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "mokumokuren",
      "r": 0,
      "c": 3,
      "w": 2,
      "h": 2
    },
    "catLine": "「目目連佔了 2×2 的大塊面積，被盯得毛骨悚然對吧？把整扇破紙門連牠一起包進紅線裡！」",
    "catWinLine": "「眼睛全部閉上了。快拿和紙把破門糊好就沒事啦。」",
    "aftermath": "08:10 仲介回報：「重新糊上紙門後，屋子看起來明亮又溫暖，客人已經簽約了！」",
    "intro": [
      {
        "speaker": "02:58・看房仲介的委託",
        "text": "「我帶客人來看這間空置老宅，結果破紙門每一格裡竟然都長出一隻眼睛，整面門盯著我們看！」"
      }
    ]
  },
  {
    "id": 48,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "走廊盡頭的手鞠聲",
    "subtitle": "7×7・鳥居必經・水流禁止・紅繩結緣",
    "lore": "住在老宅和室裡的小女孩精靈。聽見她在走廊拍手鞠的聲音時，表示家運正在興旺。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        2,
        0
      ],
      [
        3,
        5
      ],
      [
        1,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 3
      },
      {
        "r": 0,
        "c": 5,
        "val": 1
      },
      {
        "r": 0,
        "c": 6,
        "val": 0
      },
      {
        "r": 1,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 0,
        "val": 2
      },
      {
        "r": 3,
        "c": 3,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 2
      },
      {
        "r": 4,
        "c": 5,
        "val": 1
      },
      {
        "r": 5,
        "c": 3,
        "val": 2
      },
      {
        "r": 6,
        "c": 0,
        "val": 1
      },
      {
        "r": 6,
        "c": 5,
        "val": 1
      },
      {
        "r": 6,
        "c": 6,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 1
      },
      {
        "type": "v",
        "r": 3,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 2
      },
      {
        "type": "v",
        "r": 6,
        "c": 3
      }
    ],
    "solution": [
      [
        1,
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "zashiki",
      "r": 2,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          2,
          6
        ],
        "b": [
          4,
          6
        ],
        "same": true
      }
    ],
    "catLine": "「座敷童子只肯待在一間和室裡！包含她的 2×2 方塊有四個，剛好只有 1 個能四格全圈——多一間少一間，她都不肯回書裡喔。」",
    "catWinLine": "「陪她拍完這局球了。難怪這間老旅社以前生意那麼好。」",
    "aftermath": "08:25 房東回報：「走廊安靜了，早上在榻榻米上看到一顆紅白花紋的小手鞠。」",
    "intro": [
      {
        "speaker": "03:24・老旅社房東的委託",
        "text": "「二樓東側走廊每到凌晨一點就響起童謠與拍手鞠聲，請兩位幫幫忙，別傷到孩子，只要請她回該去的地方就好。」"
      }
    ]
  },
  {
    "id": 49,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "偷看五樓窗戶的脖子",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "白天是安靜的房客，睡著以後脖子會自己伸長，沿著走廊、穿過窗縫，去偷看別人家裡的燈。醒來時什麼都不記得，只覺得脖子有點痠。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        1,
        3
      ],
      [
        5,
        4
      ],
      [
        3,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 4,
        "val": 1
      },
      {
        "r": 1,
        "c": 0,
        "val": 1
      },
      {
        "r": 1,
        "c": 5,
        "val": 0
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 5,
        "val": 1,
        "liar": true
      },
      {
        "r": 5,
        "c": 1,
        "val": 2
      },
      {
        "r": 5,
        "c": 5,
        "val": 3
      },
      {
        "r": 6,
        "c": 1,
        "val": 3
      },
      {
        "r": 6,
        "c": 5,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 6,
        "c": 4
      },
      {
        "type": "v",
        "r": 2,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 6
      },
      {
        "type": "h",
        "r": 2,
        "c": 5
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        1,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "rokurokubi",
      "r": 3,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "catLine": "「轆轤首睡著時脖子會自己伸長——『從她往上下左右直直延伸、連續不斷的圈內格子，四方向加起來必須剛好 3 格』！」",
    "catWinLine": "「脖子縮回去了。讓她回書裡好好睡一覺吧，看著我都脖子痠了。」",
    "aftermath": "08:40 管理員回報：「窗外沒東西了，三樓的小姐睡醒還說昨晚難得沒落枕。」",
    "intro": [
      {
        "speaker": "03:52・老公寓管理員的委託",
        "text": "「三樓、四樓、連五樓住戶都打來說窗外有人在偷看！可是這棟公寓外面根本沒有陽台啊！」"
      }
    ]
  },
  {
    "id": 50,
    "chapter": 5,
    "chapterTitle": "卷五・屋敷異聞",
    "title": "大妖封印・般若",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "由極致怨念與嫉妒凝結而成的鬼面，凝視太久會讓人聽見不存在的哭聲。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        0,
        4
      ],
      [
        1,
        0
      ],
      [
        4,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 5,
        "val": 0
      },
      {
        "r": 1,
        "c": 1,
        "val": 3
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 1,
        "c": 3,
        "val": 1
      },
      {
        "r": 1,
        "c": 4,
        "val": 0,
        "liar": true
      },
      {
        "r": 2,
        "c": 0,
        "val": 0
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 2,
        "c": 6,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 2
      },
      {
        "r": 4,
        "c": 3,
        "val": 2
      },
      {
        "r": 5,
        "c": 3,
        "val": 0
      },
      {
        "r": 5,
        "c": 6,
        "val": 2
      },
      {
        "r": 6,
        "c": 3,
        "val": 2
      },
      {
        "r": 6,
        "c": 4,
        "val": 2
      },
      {
        "r": 6,
        "c": 5,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 7
      },
      {
        "type": "h",
        "r": 6,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 3
      },
      {
        "type": "h",
        "r": 4,
        "c": 0
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        1,
        1
      ],
      [
        0,
        1,
        0,
        1,
        0,
        0,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        1,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "hannya",
      "r": 5,
      "c": 0,
      "w": 2,
      "h": 2
    },
    "catLine": "「盤踞老宅深處的大妖・般若！她的怨念只往死巷裡鑽——『她緊鄰的四個方向裡，至少要有一格是被三條紅線圍住的死胡同』！」",
    "catWinLine": "「哭聲終於停了……等等，舞台地上怎麼有一角被刻意撕斷的《百鬼錄》書頁，氣味往北山方向去？」",
    "aftermath": "04:22 紫霧散去，斷裂書角透露出北山古道上正有人在替百鬼開路。",
    "intro": [
      {
        "speaker": "04:18・廢棄老戲院的紫霧",
        "text": "整條街的路燈同時變成紫色！老戲院門口浮現戴著鬼面、額頭長角的女妖身影，怨念哭聲震碎了街角玻璃。"
      }
    ]
  },
  {
    "id": 51,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "回應兩次的山谷",
    "subtitle": "6×6・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "在山谷裡把你的話再說一遍的小妖。牠不是在學你，是很久沒人跟牠說話了。",
    "rows": 6,
    "cols": 6,
    "cats": [
      [
        0,
        3
      ],
      [
        5,
        1
      ]
    ],
    "clues": [
      {
        "r": 1,
        "c": 3,
        "val": 1
      },
      {
        "r": 2,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 3,
        "val": 3
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 1
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 3,
        "liar": true
      },
      {
        "r": 5,
        "c": 0,
        "val": 0
      },
      {
        "r": 5,
        "c": 5,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 4
      },
      {
        "type": "h",
        "r": 0,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 5
      },
      {
        "type": "h",
        "r": 3,
        "c": 4
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        1,
        1,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "yamabiko",
      "r": 1,
      "c": 5,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          0,
          0
        ],
        "b": [
          2,
          0
        ],
        "same": true
      }
    ],
    "catLine": "「山彥只是太久沒人陪牠說話才愛學舌。在雪林裡冷靜看清鳥居與水流邊，別被回音騙了。」",
    "catWinLine": "「回音正常了！搜救隊應該能順利找到路。」",
    "aftermath": "06:40 搜救隊回報：「安全找到登山客了，下山時山谷還輕輕回了一聲再見呢。」",
    "intro": [
      {
        "speaker": "00:35・夜間搜救隊的委託",
        "text": "「我們上山找迷路的登山客，結果山谷一直把我們的呼喊原封不動學回去，隊員差點被帶偏進斷崖！」"
      }
    ]
  },
  {
    "id": 52,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "哭泣的千年古木",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "住在老樹裡的精靈。砍倒那棵樹的人，會聽見山整夜替它哭。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        2,
        3
      ],
      [
        4,
        1
      ],
      [
        1,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 2
      },
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 1
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 2,
        "c": 4,
        "val": 2,
        "liar": true
      },
      {
        "r": 3,
        "c": 0,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 0
      },
      {
        "r": 3,
        "c": 5,
        "val": 0
      },
      {
        "r": 4,
        "c": 2,
        "val": 2
      },
      {
        "r": 5,
        "c": 1,
        "val": 1
      },
      {
        "r": 5,
        "c": 4,
        "val": 0
      },
      {
        "r": 6,
        "c": 1,
        "val": 2
      },
      {
        "r": 6,
        "c": 3,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 7
      },
      {
        "type": "h",
        "r": 3,
        "c": 1
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 3
      },
      {
        "type": "h",
        "r": 6,
        "c": 1
      }
    ],
    "solution": [
      [
        1,
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        0,
        1,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kodama",
      "r": 2,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "catLine": "「那是木靈在護著老樹。先封住牠讓工程隊停手改道，別真的去砍這棵千年樹。」",
    "catWinLine": "「哭聲停了。人類啊，對山林還是得留點敬意才行。」",
    "aftermath": "07:00 工程隊回報：「我們決定繞過這棵神木施工，結果機具一試就發動了。」",
    "intro": [
      {
        "speaker": "01:00・林道工程隊的委託",
        "text": "「我們剛在古道旁架好電鋸準備開工，整座山就徹夜傳來老樹哭泣的聲音，機具全都發動不了！」"
      }
    ]
  },
  {
    "id": 53,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "欠一顆飯糰的搬運工",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "河童入秋後上山變成的小妖，會幫樵夫搬木頭，報酬是一顆飯糰，要先講好。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        5,
        5
      ],
      [
        6,
        5
      ],
      [
        0,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 1
      },
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 1,
        "c": 3,
        "val": 0
      },
      {
        "r": 1,
        "c": 4,
        "val": 2,
        "liar": true
      },
      {
        "r": 1,
        "c": 5,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 3
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 4,
        "val": 1
      },
      {
        "r": 5,
        "c": 6,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 2
      },
      {
        "type": "h",
        "r": 5,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 4,
        "c": 0
      },
      {
        "type": "h",
        "r": 4,
        "c": 6
      }
    ],
    "solution": [
      [
        0,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "yamawaro",
      "r": 3,
      "c": 6,
      "w": 1,
      "h": 1
    },
    "catLine": "「欠人家飯糰，活該被堵路！山童肩上那根木頭剛好 4 格長：含牠自己，左右連著圈的那一段要剛好 4 格。」",
    "catWinLine": "「收工。下次記得備好鹽巴飯糰再請牠幫忙。」",
    "aftermath": "07:15 伐木場回報：「木柴自己排回原位了，我們趕緊在山神祠放了一盤飯糰賠罪。」",
    "intro": [
      {
        "speaker": "01:26・山中伐木場的委託",
        "text": "「幫我們搬木頭的怪力小工沒領到飯糰，氣得把整座場的木材全堆成迷宮堵住下山的路！」"
      }
    ]
  },
  {
    "id": 54,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "無腳印的雪中童",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "下雪的夜裡跟在雪女身邊的孩子，在雪地上跑過不留腳印。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        1,
        1
      ],
      [
        2,
        4
      ],
      [
        6,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 3,
        "val": 3
      },
      {
        "r": 0,
        "c": 5,
        "val": 0
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 2,
        "c": 2,
        "val": 0
      },
      {
        "r": 3,
        "c": 2,
        "val": 0
      },
      {
        "r": 3,
        "c": 3,
        "val": 0
      },
      {
        "r": 3,
        "c": 4,
        "val": 3
      },
      {
        "r": 5,
        "c": 0,
        "val": 1
      },
      {
        "r": 6,
        "c": 1,
        "val": 3
      },
      {
        "r": 6,
        "c": 2,
        "val": 1
      },
      {
        "r": 6,
        "c": 4,
        "val": 1,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 3
      },
      {
        "type": "v",
        "r": 4,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 6
      },
      {
        "type": "v",
        "r": 3,
        "c": 2
      }
    ],
    "solution": [
      [
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "yukinko",
      "r": 3,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          0,
          6
        ],
        "b": [
          4,
          6
        ],
        "same": true
      }
    ],
    "catLine": "「雪童子出來代表雪女就在附近了。看清楚狐面符紙的提示，別讓牠把冷氣越引越強。」",
    "catWinLine": "「小傢伙被包進暖呼呼的紅線裡了。山屋那邊的雪應該會停。」",
    "aftermath": "07:30 管理員回報：「門口的積雪沒再變厚，壁爐也重新燒旺了。」",
    "intro": [
      {
        "speaker": "01:52・山屋管理員的委託",
        "text": "「山腰明明已經停雪了，門口卻突然下起大雪，有個不留腳印的小孩一直在雪地裡拉著旅客往前跑！」"
      }
    ]
  },
  {
    "id": 55,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "雪地裡的單腳印",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "只有一隻眼、一條腿的山妖，雪地上留下一排單腳的腳印。每年只在臘月二十那天出來。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        1,
        2
      ],
      [
        3,
        1
      ],
      [
        0,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 1
      },
      {
        "r": 1,
        "c": 5,
        "val": 2
      },
      {
        "r": 1,
        "c": 6,
        "val": 0,
        "liar": true
      },
      {
        "r": 2,
        "c": 1,
        "val": 3
      },
      {
        "r": 2,
        "c": 4,
        "val": 0
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 3,
        "c": 3,
        "val": 3
      },
      {
        "r": 3,
        "c": 5,
        "val": 3
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      },
      {
        "r": 4,
        "c": 5,
        "val": 2
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 5,
        "val": 3
      },
      {
        "r": 6,
        "c": 4,
        "val": 2
      },
      {
        "r": 6,
        "c": 6,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 1
      },
      {
        "type": "h",
        "r": 2,
        "c": 6
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 4
      },
      {
        "type": "v",
        "r": 1,
        "c": 6
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "ippondatara",
      "r": 4,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "catLine": "「一本踏鞴只有一隻眼一條腿，力氣卻大得驚人。從鳥居下手，把牠的落腳點圈死！」",
    "catWinLine": "「咚咚聲停了。這座山今晚的巡守就由我們接手。」",
    "aftermath": "07:45 巡山員回報：「單腳印在半山腰就停了，古道沒有發生雪崩，太好了。」",
    "intro": [
      {
        "speaker": "02:18・古道巡山員的委託",
        "text": "「封山古道的積雪上突然出現一排只有右腳的巨大腳印！『咚、咚、咚』的聲音震得樹枝積雪一直往下掉！」"
      }
    ]
  },
  {
    "id": 56,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "說出心聲的山怪",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "能讀出人心的山中妖怪，你想什麼牠就先說出來。牠最怕的是連你自己都沒想到的事。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        1,
        6
      ],
      [
        4,
        1
      ],
      [
        5,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 0,
        "c": 5,
        "val": 2
      },
      {
        "r": 0,
        "c": 6,
        "val": 3
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 0
      },
      {
        "r": 2,
        "c": 6,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 3,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 2
      },
      {
        "r": 4,
        "c": 5,
        "val": 3
      },
      {
        "r": 5,
        "c": 0,
        "val": 2,
        "liar": true
      },
      {
        "r": 5,
        "c": 6,
        "val": 2
      },
      {
        "r": 6,
        "c": 2,
        "val": 0
      },
      {
        "r": 6,
        "c": 4,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 2
      },
      {
        "type": "v",
        "r": 6,
        "c": 7
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 5
      },
      {
        "type": "h",
        "r": 1,
        "c": 0
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1,
        1,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "satori",
      "r": 3,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "catLine": "「覺會讀心？哼，本貓腦袋裡只有罐頭，看牠怎麼讀！主人你只要照邏輯解題，不用想太多牠就猜不到。」",
    "catWinLine": "「『這一步我沒讀到』——哈哈，邏輯推演比讀心術快多了吧！」",
    "aftermath": "08:00 修行者回報：「那隻山怪搖頭晃腦地離開了，寺裡終於恢復清淨。」",
    "intro": [
      {
        "speaker": "02:45・山寺修行者的委託",
        "text": "「後山來了隻怪猴，不管我心裡在想什麼經文還是想偷吃點心，牠全部先唸出來！」"
      }
    ]
  },
  {
    "id": 57,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "亂綁的緣結繩",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "白天是織布的美女，夜裡露出蜘蛛的本相。她吐的絲比紅繩還細，被纏上的人會跟不認識的人綁在一起，一輩子分不開。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        1,
        3
      ],
      [
        1,
        6
      ],
      [
        5,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 0
      },
      {
        "r": 0,
        "c": 4,
        "val": 2
      },
      {
        "r": 0,
        "c": 5,
        "val": 3
      },
      {
        "r": 1,
        "c": 0,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 3,
        "liar": true
      },
      {
        "r": 3,
        "c": 0,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 6,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 3,
        "val": 1
      },
      {
        "r": 6,
        "c": 1,
        "val": 2
      },
      {
        "r": 6,
        "c": 2,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 5
      },
      {
        "type": "h",
        "r": 5,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 6
      },
      {
        "type": "v",
        "r": 0,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        1,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        1,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        1
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "jorogumo",
      "r": 4,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          5,
          3
        ],
        "b": [
          5,
          5
        ],
        "same": true
      }
    ],
    "catLine": "「是絡新婦！她吐的蛛絲比紅繩還奸詐——『她周圍一圈 8 格（含斜角）裡，必須剛好 4 格在圈內、4 格在圈外』，快剪斷她的網！」",
    "catWinLine": "「結得真整齊，比她的蜘蛛網漂亮多了吧。」",
    "aftermath": "08:15 結緣社回報：「紅繩全部自己飛回繪馬架上整整齊齊排好了！」",
    "intro": [
      {
        "speaker": "03:12・山間結緣社的委託",
        "text": "「社裡祈願的紅繩全部不見了！整片竹林到處被細絲亂綁，連路過的山鳥都被纏在樹枝上！」"
      }
    ]
  },
  {
    "id": 58,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "山道上的無聲疾風",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "乘著旋風現身的三隻一組鼬妖，一陣冷風吹過就會在旅人小腿留下不流血也不痛的割傷。其實只是風太急，牠們自己也煞不住車。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        6,
        1
      ],
      [
        0,
        1
      ],
      [
        3,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 1
      },
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 1,
        "c": 6,
        "val": 2
      },
      {
        "r": 1,
        "c": 7,
        "val": 0
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 2,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 1,
        "val": 2
      },
      {
        "r": 3,
        "c": 5,
        "val": 3
      },
      {
        "r": 3,
        "c": 6,
        "val": 1
      },
      {
        "r": 4,
        "c": 5,
        "val": 3,
        "liar": true
      },
      {
        "r": 4,
        "c": 6,
        "val": 2
      },
      {
        "r": 4,
        "c": 7,
        "val": 3
      },
      {
        "r": 5,
        "c": 1,
        "val": 3
      },
      {
        "r": 5,
        "c": 2,
        "val": 3
      },
      {
        "r": 5,
        "c": 6,
        "val": 1
      },
      {
        "r": 6,
        "c": 4,
        "val": 2
      },
      {
        "r": 7,
        "c": 0,
        "val": 3
      },
      {
        "r": 7,
        "c": 6,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 6,
        "c": 6
      },
      {
        "type": "v",
        "r": 5,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 6
      },
      {
        "type": "v",
        "r": 4,
        "c": 5
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        0,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "kamaitachi",
      "r": 1,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "catLine": "「鐮鼬三兄弟乘著旋風煞不住車！風是順時針轉的：上和右上、右和右下、下和左下、左和左上，每一對都要一起圈，或一起不圈。」",
    "catWinLine": "「三隻一起煞車進書裡啦！跑這麼快，爪子不痠嗎？」",
    "aftermath": "08:30 氣象站回報：「怪風停了，觀測儀器全都完好無損。」",
    "intro": [
      {
        "speaker": "03:38・山岳氣象站的委託",
        "text": "「石階上突然颳起三連旋風，風沒什麼聲音，但我們的防風外套瞬間就被切出三道口子！」"
      }
    ]
  },
  {
    "id": 59,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "凍結的避寒亭",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "暴風雪夜裡穿著素白和服的女子，她吐出的寒氣能瞬間凍結整座月台。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        6,
        2
      ],
      [
        2,
        1
      ],
      [
        5,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 4,
        "val": 1
      },
      {
        "r": 1,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 2,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 1,
        "liar": true
      },
      {
        "r": 1,
        "c": 5,
        "val": 2
      },
      {
        "r": 1,
        "c": 6,
        "val": 1
      },
      {
        "r": 2,
        "c": 2,
        "val": 3
      },
      {
        "r": 2,
        "c": 3,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 2,
        "c": 6,
        "val": 1
      },
      {
        "r": 3,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 4,
        "val": 3
      },
      {
        "r": 3,
        "c": 7,
        "val": 0
      },
      {
        "r": 4,
        "c": 7,
        "val": 1
      },
      {
        "r": 5,
        "c": 6,
        "val": 1
      },
      {
        "r": 6,
        "c": 1,
        "val": 2
      },
      {
        "r": 6,
        "c": 4,
        "val": 2
      },
      {
        "r": 7,
        "c": 1,
        "val": 2
      },
      {
        "r": 7,
        "c": 2,
        "val": 1
      },
      {
        "r": 7,
        "c": 6,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 6,
        "c": 3
      },
      {
        "type": "h",
        "r": 7,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 1
      },
      {
        "type": "v",
        "r": 3,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "yukionna",
      "r": 4,
      "c": 1,
      "w": 2,
      "h": 2
    },
    "catLine": "「雪女佔 2×2 四格，她的寒氣會沿著線往外結冰——『她斜對角（左上、右上、左下、右下）的 4 格都必須圈進紅線』！」",
    "catWinLine": "「紅線是暖的吧？乖乖回書裡取暖去吧。」",
    "aftermath": "08:45 登山客回報：「冰塊一口氣全化了，救援車已經順利上山接我們！」",
    "intro": [
      {
        "speaker": "04:00・受困登山客的委託",
        "text": "「暴風雪把整個避寒亭凍成冰塊了！門外站著一個穿素白和服的女人，一直輕聲叫我們出來陪她……」"
      }
    ]
  },
  {
    "id": 60,
    "chapter": 6,
    "chapterTitle": "卷六・山野精怪",
    "title": "大妖封印・茨木童子",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "酒吞童子的副手，曾在羅生門被斬斷一臂後又親手奪回的銀髮鬼將。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        2,
        0
      ],
      [
        7,
        5
      ],
      [
        0,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 0,
        "c": 4,
        "val": 1
      },
      {
        "r": 0,
        "c": 6,
        "val": 2
      },
      {
        "r": 0,
        "c": 7,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 0,
        "val": 0
      },
      {
        "r": 3,
        "c": 1,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 1
      },
      {
        "r": 3,
        "c": 7,
        "val": 2
      },
      {
        "r": 4,
        "c": 6,
        "val": 3
      },
      {
        "r": 5,
        "c": 1,
        "val": 0
      },
      {
        "r": 5,
        "c": 7,
        "val": 1,
        "liar": true
      },
      {
        "r": 6,
        "c": 3,
        "val": 2
      },
      {
        "r": 6,
        "c": 4,
        "val": 3
      },
      {
        "r": 7,
        "c": 1,
        "val": 0
      },
      {
        "r": 7,
        "c": 4,
        "val": 1
      },
      {
        "r": 7,
        "c": 6,
        "val": 1
      },
      {
        "r": 7,
        "c": 7,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 7
      },
      {
        "type": "h",
        "r": 3,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 7
      },
      {
        "type": "h",
        "r": 6,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1,
        0,
        1,
        1
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "ibaraki",
      "r": 3,
      "c": 4,
      "w": 2,
      "h": 2
    },
    "links": [
      {
        "a": [
          1,
          4
        ],
        "b": [
          1,
          7
        ],
        "same": true
      }
    ],
    "catLine": "「是茨木童子！他斷過一隻手，所以四面裡要有一面整面空著，其他三面都得圈到。別被刀氣嚇到！」",
    "catWinLine": "「這條紅線比刀還利吧？……慢著，他說酒吞童子已經在霧港擺開酒宴了！？」",
    "aftermath": "04:12 銀髮鬼將退入卷中，留下的霧氣與酒香直指南方海港。",
    "intro": [
      {
        "speaker": "04:05・北山斷橋急件",
        "text": "斷橋鐵門被利爪抓出五道裂口！月光下站著一名銀髮鬼將，手提鬼切冷聲問道：「就是你們在追《百鬼錄》的殘頁？」"
      }
    ]
  },
  {
    "id": 61,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "追不上的海面火光",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "夏末的夜裡，海面上一排數不清的火光。船越靠近它就退得越遠，沒有人追上過。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        3,
        4
      ],
      [
        5,
        3
      ],
      [
        0,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 0
      },
      {
        "r": 0,
        "c": 3,
        "val": 3,
        "liar": true
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 3
      },
      {
        "r": 3,
        "c": 3,
        "val": 3
      },
      {
        "r": 3,
        "c": 5,
        "val": 3
      },
      {
        "r": 3,
        "c": 6,
        "val": 2
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 3,
        "val": 3
      },
      {
        "r": 6,
        "c": 1,
        "val": 1
      },
      {
        "r": 6,
        "c": 5,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 1
      },
      {
        "type": "v",
        "r": 3,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 5
      },
      {
        "type": "h",
        "r": 4,
        "c": 2
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        1,
        1
      ],
      [
        1,
        0,
        1,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "shiranui",
      "r": 5,
      "c": 5,
      "w": 1,
      "h": 1
    },
    "catLine": "「是不知火，最愛引船撞礁。海上的火光是一點一點分開的：牠那一橫排剛好圈 3 格，3 格不能左右相連。」",
    "catWinLine": "「海面熄燈了。漁船趕快回港靠岸吧。」",
    "aftermath": "06:35 引水人回報：「燈塔光線重新看清楚了，兩艘漁船都平安進港！」",
    "intro": [
      {
        "speaker": "00:20・港務局引水人的委託",
        "text": "「防波堤外突然浮現一排數不清的鬼火，有兩艘夜歸漁船追著火光開，差點直接撞上礁石！」"
      }
    ]
  },
  {
    "id": 62,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "投宿的月夜舞者",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "活了三十年的海螺變的妖怪，月夜裡浮上海面跳舞，還會扮成旅人去客棧投宿。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        0,
        1
      ],
      [
        1,
        0
      ],
      [
        3,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 0,
        "c": 3,
        "val": 1
      },
      {
        "r": 2,
        "c": 0,
        "val": 0
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 0,
        "val": 3
      },
      {
        "r": 4,
        "c": 2,
        "val": 0,
        "liar": true
      },
      {
        "r": 4,
        "c": 3,
        "val": 3
      },
      {
        "r": 4,
        "c": 5,
        "val": 3
      },
      {
        "r": 5,
        "c": 0,
        "val": 1
      },
      {
        "r": 5,
        "c": 5,
        "val": 0
      },
      {
        "r": 6,
        "c": 0,
        "val": 2
      },
      {
        "r": 6,
        "c": 2,
        "val": 3
      },
      {
        "r": 6,
        "c": 3,
        "val": 2
      },
      {
        "r": 6,
        "c": 5,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 0
      },
      {
        "type": "h",
        "r": 5,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 3,
        "c": 2
      },
      {
        "type": "v",
        "r": 2,
        "c": 6
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "sazaeoni",
      "r": 5,
      "c": 2,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          0,
          4
        ],
        "b": [
          0,
          6
        ],
        "same": true
      }
    ],
    "catLine": "「榮螺鬼愛在滿月夜跳舞，其實皮厚得很。綁著紅繩的兩格先想清楚，再把這顆大海螺蓋緊！」",
    "catWinLine": "「蓋子蓋好了，進書裡慢慢跳去吧。」",
    "aftermath": "06:50 老闆娘回報：「怪客不見了，房間榻榻米上留著一顆漂亮的大海螺殼。」",
    "intro": [
      {
        "speaker": "00:46・潮音莊老闆娘的委託",
        "text": "「今晚有個身上帶著濃重海腥味的怪客來投宿，半夜在海邊大石頭上跳舞，背上好像長著螺旋硬殼……」"
      }
    ]
  },
  {
    "id": 63,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "借一支無底勺",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "死在海上的人變的幽靈，夜裡靠過來討勺子，要把海水舀進你的船。給牠沒有底的勺子就沒事。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        6,
        5
      ],
      [
        3,
        5
      ],
      [
        1,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 0
      },
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 4,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 1,
        "c": 6,
        "val": 3
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 0,
        "val": 0
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 1,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 2
      },
      {
        "r": 4,
        "c": 6,
        "val": 3,
        "liar": true
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 6,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 5
      },
      {
        "type": "v",
        "r": 5,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 3
      },
      {
        "type": "h",
        "r": 6,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "funayurei",
      "r": 2,
      "c": 5,
      "w": 1,
      "h": 1
    },
    "catLine": "「千萬別給牠完整的勺子！給沒有底的就沒事——牠正下方一路到盤底，全都不能圈。」",
    "catWinLine": "「這支結界做的勺子沒有底吧？回海裡安息去吧。」",
    "aftermath": "07:05 守夜人回報：「霧裡的破船散開不見了，碼頭積水也退下去了。」",
    "intro": [
      {
        "speaker": "01:12・港口守夜人的委託",
        "text": "「濃霧裡飄來一艘破爛木船！船上伸出慘白的手臂跟碼頭邊的漁夫一直喊『借我一支勺子』！」"
      }
    ]
  },
  {
    "id": 64,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "礁石上的長髮女",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "坐在礁石上梳長髮的女人，下半身看不清楚。靠岸的船要是多看她兩眼，隔天就少一個船員。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        3,
        5
      ],
      [
        1,
        5
      ],
      [
        5,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 2
      },
      {
        "r": 0,
        "c": 6,
        "val": 3
      },
      {
        "r": 1,
        "c": 0,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 1,
        "c": 3,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 3
      },
      {
        "r": 2,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 2,
        "c": 6,
        "val": 3
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 2
      },
      {
        "r": 5,
        "c": 0,
        "val": 0
      },
      {
        "r": 5,
        "c": 6,
        "val": 0
      },
      {
        "r": 6,
        "c": 3,
        "val": 0
      },
      {
        "r": 6,
        "c": 4,
        "val": 0
      },
      {
        "r": 6,
        "c": 5,
        "val": 1,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 1
      },
      {
        "type": "h",
        "r": 3,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 1
      },
      {
        "type": "v",
        "r": 5,
        "c": 5
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        0,
        1,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "isoonna",
      "r": 1,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          4,
          6
        ],
        "b": [
          6,
          6
        ],
        "same": true
      }
    ],
    "catLine": "「磯女專挑看她的人下手。別直視她，盯著盤面上的數字與水流邊把她鎖住！」",
    "catWinLine": "「潮退了，她也回書裡了。快去把你們副手拉回來！」",
    "aftermath": "07:20 船員回報：「副手醒過來了！完全不記得自己剛才為什麼往水邊走。」",
    "intro": [
      {
        "speaker": "01:38・靠岸貨輪船員的委託",
        "text": "「防波堤礁石上坐著一個一直梳長髮的女人，剛才副手多看了她兩眼，整個人像失了魂一樣往海裡走！」"
      }
    ]
  },
  {
    "id": 65,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "網中的異魚",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "網裡撈起來的人面魚。傳說吃了牠的肉會長生不老，但吃過的人沒有一個說是好事。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        5,
        5
      ],
      [
        2,
        4
      ],
      [
        3,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 2
      },
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 5,
        "val": 1
      },
      {
        "r": 1,
        "c": 5,
        "val": 2
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 2,
        "liar": true
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 6,
        "val": 2
      },
      {
        "r": 5,
        "c": 1,
        "val": 0
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 3,
        "val": 1
      },
      {
        "r": 6,
        "c": 3,
        "val": 0
      },
      {
        "r": 6,
        "c": 4,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 0
      },
      {
        "type": "h",
        "r": 5,
        "c": 6
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 6
      },
      {
        "type": "v",
        "r": 0,
        "c": 5
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        1,
        1
      ],
      [
        1,
        0,
        1,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "ningyo",
      "r": 1,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          0,
          6
        ],
        "b": [
          2,
          6
        ],
        "same": false
      },
      {
        "a": [
          0,
          1
        ],
        "b": [
          4,
          1
        ],
        "same": true
      }
    ],
    "catLine": "「人魚肉吃不得的，誰吃誰倒楣。我們幫老漁夫把牠放回……呃，先收進《百鬼錄》保護起來！」",
    "catWinLine": "「哀歌停了。老先生，明天記得早點收網回家啊。」",
    "aftermath": "07:35 老漁夫回報：「冰庫安靜了，只留下一顆像珍珠一樣的淚滴。」",
    "intro": [
      {
        "speaker": "02:04・老漁夫的委託",
        "text": "「我今晚拖網撈上來一條長著人臉的魚！牠一直在冰庫裡唱哀歌，叫我千萬別吃牠的肉！」"
      }
    ]
  },
  {
    "id": 66,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "深海裡的另一個自己",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "海女潛到深處時，遇見的另一個「自己」，笑著遞鮑魚過來。接了，就上不來了。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        1,
        4
      ],
      [
        7,
        5
      ],
      [
        0,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 4,
        "val": 3
      },
      {
        "r": 1,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 1
      },
      {
        "r": 1,
        "c": 2,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 3
      },
      {
        "r": 2,
        "c": 3,
        "val": 3
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 5,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 5,
        "val": 3
      },
      {
        "r": 4,
        "c": 7,
        "val": 0
      },
      {
        "r": 5,
        "c": 0,
        "val": 1
      },
      {
        "r": 5,
        "c": 1,
        "val": 3,
        "liar": true
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 6,
        "c": 1,
        "val": 3
      },
      {
        "r": 6,
        "c": 3,
        "val": 2
      },
      {
        "r": 6,
        "c": 4,
        "val": 1
      },
      {
        "r": 6,
        "c": 5,
        "val": 3
      },
      {
        "r": 6,
        "c": 7,
        "val": 0
      },
      {
        "r": 7,
        "c": 0,
        "val": 3
      },
      {
        "r": 7,
        "c": 3,
        "val": 2
      },
      {
        "r": 7,
        "c": 7,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 4
      },
      {
        "type": "v",
        "r": 7,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 7,
        "c": 7
      },
      {
        "type": "v",
        "r": 7,
        "c": 7
      }
    ],
    "solution": [
      [
        0,
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "tomokazuki",
      "r": 3,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          5,
          4
        ],
        "b": [
          7,
          4
        ],
        "same": true
      }
    ],
    "catLine": "「是共潛！接了牠手裡的東西就再也上不來了。趁牠還沒貼近碼頭，快用紅線把牠隔離！」",
    "catWinLine": "「氣換過來了吧？水底的工作明天白天再做啦！」",
    "aftermath": "07:50 維修員回報：「潛水燈照過去什麼都沒有了，差點嚇破膽。」",
    "intro": [
      {
        "speaker": "02:30・水下維修員的委託",
        "text": "「我下水檢查港底電纜時，霧氣裡突然游過來一個長得跟我一模一樣的人，還笑著遞給我一顆鮑魚！」"
      }
    ]
  },
  {
    "id": 67,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "踏浪而來的盲眼琵琶",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "月底在海面上拄著杖行走的盲眼法師，背著琵琶。問你話時要老實回答。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        6,
        5
      ],
      [
        4,
        5
      ],
      [
        4,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 2
      },
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 0,
        "c": 5,
        "val": 0
      },
      {
        "r": 0,
        "c": 6,
        "val": 2,
        "liar": true
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 3
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 5,
        "val": 1
      },
      {
        "r": 2,
        "c": 6,
        "val": 1
      },
      {
        "r": 2,
        "c": 7,
        "val": 0
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 1,
        "val": 3
      },
      {
        "r": 4,
        "c": 2,
        "val": 2
      },
      {
        "r": 5,
        "c": 6,
        "val": 2
      },
      {
        "r": 6,
        "c": 1,
        "val": 2
      },
      {
        "r": 6,
        "c": 2,
        "val": 3
      },
      {
        "r": 7,
        "c": 0,
        "val": 3
      },
      {
        "r": 7,
        "c": 5,
        "val": 1
      },
      {
        "r": 7,
        "c": 7,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 0
      },
      {
        "type": "h",
        "r": 7,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 0
      },
      {
        "type": "v",
        "r": 5,
        "c": 5
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        1,
        1,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        0,
        1,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "umizato",
      "r": 3,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "catLine": "「海座頭問話最麻煩，說怕也不行說不怕也不行。直接用結界回答牠最乾脆！」",
    "catWinLine": "「這一曲彈到這裡為止囉。海面總算靜了一點。」",
    "aftermath": "08:10 巡警回報：「琵琶聲消失在海霧裡，港灣浪潮平穩下來了。」",
    "intro": [
      {
        "speaker": "02:56・港邊巡警的委託",
        "text": "「濃霧海面上居然有個背著琵琶的盲眼法師拄著拐杖走過來，一直問值班室的人『你怕我嗎』！」"
      }
    ]
  },
  {
    "id": 68,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "霧中的海市樓閣",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "沉在海底的巨大蛤蜊，吐出的氣在海面上變成樓閣與城市。水手說那叫海市。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        4,
        1
      ],
      [
        4,
        2
      ],
      [
        2,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 0
      },
      {
        "r": 0,
        "c": 2,
        "val": 0
      },
      {
        "r": 0,
        "c": 5,
        "val": 2
      },
      {
        "r": 0,
        "c": 6,
        "val": 2
      },
      {
        "r": 0,
        "c": 7,
        "val": 2
      },
      {
        "r": 1,
        "c": 0,
        "val": 2,
        "liar": true
      },
      {
        "r": 1,
        "c": 7,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 2,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 3,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 2,
        "c": 6,
        "val": 0
      },
      {
        "r": 3,
        "c": 0,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 3,
        "c": 3,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 2
      },
      {
        "r": 6,
        "c": 3,
        "val": 3
      },
      {
        "r": 6,
        "c": 5,
        "val": 2
      },
      {
        "r": 6,
        "c": 7,
        "val": 1
      },
      {
        "r": 7,
        "c": 1,
        "val": 3
      },
      {
        "r": 7,
        "c": 3,
        "val": 1
      },
      {
        "r": 7,
        "c": 4,
        "val": 2
      },
      {
        "r": 7,
        "c": 7,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 0
      },
      {
        "type": "v",
        "r": 7,
        "c": 7
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 7,
        "c": 5
      },
      {
        "type": "v",
        "r": 2,
        "c": 6
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "shin",
      "r": 3,
      "c": 6,
      "w": 2,
      "h": 2
    },
    "links": [
      {
        "a": [
          1,
          3
        ],
        "b": [
          1,
          5
        ],
        "same": true
      }
    ],
    "catLine": "「是海底大蛤蜊『蜃』吐出來的海市蜃樓！倒影上下一個樣：緊貼牠上面那排和下面那排，要圈得一模一樣。」",
    "catWinLine": "「殼闔上了，假城市也像煙一樣散掉。燈塔總算恢復視線！」",
    "aftermath": "08:25 燈塔員回報：「海面空曠得一覽無遺，小艇全都安全掉頭了！」",
    "intro": [
      {
        "speaker": "03:22・霧港燈塔員的委託",
        "text": "「港口外海突然出現一座燈火輝煌的古城！雷達上明明什麼都沒有，好幾艘小艇卻直直朝那座假城開過去！」"
      }
    ]
  },
  {
    "id": 69,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "不退的滿潮黑影",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "深夜從漆黑海面緩緩浮現的巨大僧侶形海妖，會向夜航船隻索討水桶。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        0,
        3
      ],
      [
        5,
        1
      ],
      [
        2,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 4,
        "val": 3
      },
      {
        "r": 0,
        "c": 6,
        "val": 1
      },
      {
        "r": 1,
        "c": 0,
        "val": 1
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 1,
        "c": 5,
        "val": 3
      },
      {
        "r": 1,
        "c": 6,
        "val": 1
      },
      {
        "r": 1,
        "c": 7,
        "val": 2
      },
      {
        "r": 2,
        "c": 0,
        "val": 3
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 3,
        "c": 3,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 3
      },
      {
        "r": 4,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 3,
        "val": 2
      },
      {
        "r": 5,
        "c": 0,
        "val": 0
      },
      {
        "r": 5,
        "c": 7,
        "val": 1
      },
      {
        "r": 6,
        "c": 0,
        "val": 0
      },
      {
        "r": 6,
        "c": 2,
        "val": 0
      },
      {
        "r": 6,
        "c": 3,
        "val": 0
      },
      {
        "r": 6,
        "c": 7,
        "val": 1
      },
      {
        "r": 7,
        "c": 2,
        "val": 0
      },
      {
        "r": 7,
        "c": 3,
        "val": 2,
        "liar": true
      },
      {
        "r": 7,
        "c": 4,
        "val": 0
      },
      {
        "r": 7,
        "c": 6,
        "val": 3
      },
      {
        "r": 7,
        "c": 7,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 8
      },
      {
        "type": "v",
        "r": 3,
        "c": 8
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 3
      },
      {
        "type": "v",
        "r": 0,
        "c": 2
      }
    ],
    "solution": [
      [
        0,
        1,
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0,
        1,
        1
      ],
      [
        1,
        0,
        1,
        1,
        0,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        1,
        1,
        1
      ],
      [
        0,
        1,
        0,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "umibozu",
      "r": 3,
      "c": 5,
      "w": 2,
      "h": 2
    },
    "catLine": "「海坊主把整片滿潮都帶來了！水會一路往下灌：在他腳下，只要圈了一格，正下方到盤底也全都要圈。」",
    "catWinLine": "「海浪退下去了！好了，只剩潮音莊大廳裡那位鬼王了。」",
    "aftermath": "08:40 港口水位迅速退回正常潮汐線。",
    "intro": [
      {
        "speaker": "03:48・霧港碼頭急件",
        "text": "「退潮時間早過了，防波堤外卻還站著一道比屋頂還高的黑色僧影，把整片港灣的海水全都頂住不讓退！」"
      }
    ]
  },
  {
    "id": 70,
    "chapter": 7,
    "chapterTitle": "卷七・海港怪談",
    "title": "大妖封印・酒吞童子",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "盤據大江山的百鬼之王，端著烈焰大酒盞豪飲，連神佛都要忌憚三分的鬼族霸主。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        4,
        2
      ],
      [
        5,
        2
      ],
      [
        1,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 6,
        "val": 2
      },
      {
        "r": 1,
        "c": 4,
        "val": 2
      },
      {
        "r": 1,
        "c": 5,
        "val": 2
      },
      {
        "r": 2,
        "c": 0,
        "val": 0
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 3,
        "val": 1,
        "liar": true
      },
      {
        "r": 3,
        "c": 5,
        "val": 3
      },
      {
        "r": 4,
        "c": 4,
        "val": 1
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 7,
        "c": 0,
        "val": 0
      },
      {
        "r": 7,
        "c": 2,
        "val": 1
      },
      {
        "r": 7,
        "c": 4,
        "val": 3
      },
      {
        "r": 7,
        "c": 5,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 2
      },
      {
        "type": "h",
        "r": 6,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 3
      },
      {
        "type": "v",
        "r": 6,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        1,
        1,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "shuten",
      "r": 4,
      "c": 5,
      "w": 3,
      "h": 3
    },
    "links": [
      {
        "a": [
          2,
          2
        ],
        "b": [
          2,
          6
        ],
        "same": true
      }
    ],
    "catLine": "「大江山的酒吞童子！他醉得走不直，紅線也一樣，直走最多 3 格就得轉彎。主人，穩住呼吸！」",
    "catWinLine": "「朱紅酒盞倒扣進書裡了！……什麼？八岐大蛇跟大嶽丸已經撐開了大江山鬼門！？」",
    "aftermath": "04:15 封港三夜的海霧散了，失蹤的房客在酒窖裡一個個醒來，酒還沒退。北方城郊卻傳來陣陣鬼氣。",
    "intro": [
      {
        "speaker": "04:00・潮音莊大廳",
        "text": "大廳榻榻米上擺著一只巨大的朱紅酒盞，濃烈的鬼酒香氣震開所有門窗，百鬼之王盤坐其中豪飲迎客！"
      }
    ]
  },
  {
    "id": 71,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "入口成火的貢品",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "肚子鼓脹、喉嚨細得像針的鬼，看到的食物一入口就變成火。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        4,
        1
      ],
      [
        2,
        3
      ],
      [
        3,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 3,
        "val": 0
      },
      {
        "r": 0,
        "c": 6,
        "val": 2
      },
      {
        "r": 1,
        "c": 3,
        "val": 1
      },
      {
        "r": 1,
        "c": 6,
        "val": 3
      },
      {
        "r": 2,
        "c": 6,
        "val": 3
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 3,
        "val": 0
      },
      {
        "r": 5,
        "c": 4,
        "val": 1
      },
      {
        "r": 5,
        "c": 6,
        "val": 2
      },
      {
        "r": 6,
        "c": 0,
        "val": 3
      },
      {
        "r": 6,
        "c": 1,
        "val": 1
      },
      {
        "r": 6,
        "c": 5,
        "val": 1
      },
      {
        "r": 6,
        "c": 6,
        "val": 1,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 6,
        "c": 4
      },
      {
        "type": "v",
        "r": 6,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 4
      },
      {
        "type": "h",
        "r": 2,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "gaki",
      "r": 3,
      "c": 2,
      "w": 1,
      "h": 1
    },
    "catLine": "「餓鬼喉嚨細得像針，塞太多只會噎著。牠周圍 8 格最多圈 2 格。趕快收進書裡，讓牠吃一口涼的吧。」",
    "catWinLine": "「總算吞下一口清涼空氣了。山門前的鬼火散了不少。」",
    "aftermath": "06:35 住持回報：「山門外的哭嚎聲停了，佛堂香火也穩住了。」",
    "intro": [
      {
        "speaker": "00:35・荒廢古寺住持的委託",
        "text": "「鬼門裂開以後，山門前來了好多瘦得皮包骨、肚子卻鼓得像球的小鬼，搶供桌上的米飯吃卻越吃越噴火！」"
      }
    ]
  },
  {
    "id": 72,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "催念經的黑鳥",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "沒有好好超渡的屍體，氣化成的黑鳥，臉像人，會在寺裡叫偷懶的和尚起來念經。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        2,
        5
      ],
      [
        1,
        3
      ],
      [
        1,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 0
      },
      {
        "r": 0,
        "c": 5,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 0
      },
      {
        "r": 2,
        "c": 0,
        "val": 0
      },
      {
        "r": 2,
        "c": 1,
        "val": 0
      },
      {
        "r": 2,
        "c": 4,
        "val": 2,
        "liar": true
      },
      {
        "r": 3,
        "c": 0,
        "val": 0
      },
      {
        "r": 3,
        "c": 2,
        "val": 0
      },
      {
        "r": 4,
        "c": 5,
        "val": 1
      },
      {
        "r": 5,
        "c": 0,
        "val": 1
      },
      {
        "r": 5,
        "c": 1,
        "val": 2
      },
      {
        "r": 5,
        "c": 2,
        "val": 2
      },
      {
        "r": 5,
        "c": 3,
        "val": 1
      },
      {
        "r": 5,
        "c": 5,
        "val": 1
      },
      {
        "r": 5,
        "c": 6,
        "val": 3
      },
      {
        "r": 6,
        "c": 3,
        "val": 2
      },
      {
        "r": 6,
        "c": 4,
        "val": 2
      },
      {
        "r": 6,
        "c": 5,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 4
      },
      {
        "type": "h",
        "r": 0,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 6
      },
      {
        "type": "v",
        "r": 2,
        "c": 4
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        0,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "onmoraki",
      "r": 4,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          2,
          3
        ],
        "b": [
          2,
          6
        ],
        "same": true
      }
    ],
    "catLine": "「陰摩羅鬼是沒好好超渡的屍氣化成的。把牠圈進紅線裡，比念一百遍經還有用。」",
    "catWinLine": "「黑鳥飛回書頁裡去了。你們廟裡超渡法事記得做仔細點啊。」",
    "aftermath": "06:50 沙彌回報：「屋樑安靜下來，經書上的字也能好好看清楚了。」",
    "intro": [
      {
        "speaker": "01:02・古寺沙彌的委託",
        "text": "「大殿屋樑上盤旋著一隻長著人臉的黑鳥，聲音沙啞地一直叫我起來念經，可經書一翻開字就自己跑掉！」"
      }
    ]
  },
  {
    "id": 73,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "要到何時的啼叫",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "在無人收葬的屍體上空盤旋的怪鳥，整夜叫著「要到何時、要到何時」。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        6,
        1
      ],
      [
        0,
        5
      ],
      [
        6,
        5
      ]
    ],
    "clues": [
      {
        "r": 1,
        "c": 6,
        "val": 1
      },
      {
        "r": 2,
        "c": 3,
        "val": 1
      },
      {
        "r": 3,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 5,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 0,
        "liar": true
      },
      {
        "r": 4,
        "c": 1,
        "val": 0
      },
      {
        "r": 5,
        "c": 1,
        "val": 2
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 5,
        "val": 3
      },
      {
        "r": 6,
        "c": 4,
        "val": 3
      },
      {
        "r": 6,
        "c": 6,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 5
      },
      {
        "type": "v",
        "r": 5,
        "c": 7
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 4,
        "c": 6
      },
      {
        "type": "h",
        "r": 4,
        "c": 5
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        1,
        0,
        1,
        0,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        1,
        1,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "itsumade",
      "r": 4,
      "c": 5,
      "w": 1,
      "h": 1
    },
    "catLine": "「以津真天的叫聲會喚醒其他怨鬼。盯緊盤面上的數字與狐面，先讓牠閉嘴！」",
    "catWinLine": "「聲音停了。總算有人替無名屍骨收尾了。」",
    "aftermath": "07:05 守墓人回報：「墓園上空清朗了，黑煙也散掉了。」",
    "intro": [
      {
        "speaker": "01:28・舊墓街守墓人的委託",
        "text": "「墓園上空一整夜都在盤旋一隻怪鳥，尖叫著『要放到何時、要放到何時』，引得整片舊墓地都在冒黑煙！」"
      }
    ]
  },
  {
    "id": 74,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "越來越重的嬰兒",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "抱著嬰兒站在路邊的女人，求過路人替她抱一下。那孩子越抱越重，撐到最後的人會得到力氣。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        6,
        1
      ],
      [
        2,
        5
      ],
      [
        1,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 2
      },
      {
        "r": 0,
        "c": 1,
        "val": 3
      },
      {
        "r": 0,
        "c": 4,
        "val": 2
      },
      {
        "r": 0,
        "c": 6,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 0
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 4,
        "c": 5,
        "val": 0
      },
      {
        "r": 5,
        "c": 1,
        "val": 3
      },
      {
        "r": 6,
        "c": 5,
        "val": 0
      },
      {
        "r": 7,
        "c": 6,
        "val": 2,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 8,
        "c": 4
      },
      {
        "type": "h",
        "r": 4,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 6
      },
      {
        "type": "h",
        "r": 2,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        1,
        0,
        0,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "ubume",
      "r": 4,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          4,
          3
        ],
        "b": [
          6,
          3
        ],
        "same": true
      }
    ],
    "catLine": "「那是產女！孩子會越抱越重，千萬別鬆手。從她那排往下，每一排圈的格數都不能比上一排少。」",
    "catWinLine": "「抱穩了。孩子跟母親都好好進書裡安歇吧。」",
    "aftermath": "07:20 護士回報：「懷裡的重量突然變輕消失了，奇怪的是我今天力氣好像變大了一點。」",
    "intro": [
      {
        "speaker": "01:54・夜歸護士的委託",
        "text": "「舊街路口站著一個抱嬰兒的女人，哭著求我替她抱一下孩子，結果接過來以後重得像石頭，手臂快斷了！」"
      }
    ]
  },
  {
    "id": 75,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "牡丹燈籠的邀約",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "每晚提著牡丹燈籠來找情人的美人。隔著紙門看，是一副骷髏抱著他。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        2,
        2
      ],
      [
        0,
        5
      ],
      [
        4,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 6,
        "val": 2
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 0
      },
      {
        "r": 2,
        "c": 7,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 0
      },
      {
        "r": 3,
        "c": 7,
        "val": 0
      },
      {
        "r": 4,
        "c": 0,
        "val": 0
      },
      {
        "r": 4,
        "c": 4,
        "val": 2
      },
      {
        "r": 5,
        "c": 2,
        "val": 3
      },
      {
        "r": 5,
        "c": 7,
        "val": 1
      },
      {
        "r": 6,
        "c": 4,
        "val": 3
      },
      {
        "r": 7,
        "c": 5,
        "val": 1,
        "liar": true
      },
      {
        "r": 7,
        "c": 6,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 3
      },
      {
        "type": "h",
        "r": 0,
        "c": 6
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 4
      },
      {
        "type": "v",
        "r": 6,
        "c": 1
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        0,
        1,
        1
      ],
      [
        1,
        1,
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "honeonna",
      "r": 1,
      "c": 6,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          1,
          0
        ],
        "b": [
          1,
          2
        ],
        "same": false
      },
      {
        "a": [
          4,
          3
        ],
        "b": [
          4,
          6
        ],
        "same": true
      }
    ],
    "catLine": "「骨女執念太深，再讓她進門你精氣就要被吸光了。用紅繩與鳥居把牡丹燈籠隔在門外！」",
    "catWinLine": "「燈籠熄了。書生小弟，深夜還是少給陌生美人開門吧。」",
    "aftermath": "07:35 書生回報：「門口只有一朵枯掉的牡丹花瓣，再也沒聽到叩門聲了。」",
    "intro": [
      {
        "speaker": "02:20・舊宅書生的委託",
        "text": "「每晚都有一位提著牡丹燈籠的美人來敲我房門……可剛才我從紙門縫隙看過去，燈籠照出來的分明是一副骷髏！」"
      }
    ]
  },
  {
    "id": 76,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "借一點氣色",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "生得極美的女妖，被她看上的男人會一天天憔悴，直到連血都乾了。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        1,
        7
      ],
      [
        3,
        6
      ],
      [
        0,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 0
      },
      {
        "r": 0,
        "c": 4,
        "val": 0
      },
      {
        "r": 0,
        "c": 5,
        "val": 1
      },
      {
        "r": 0,
        "c": 6,
        "val": 3
      },
      {
        "r": 1,
        "c": 3,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 3
      },
      {
        "r": 3,
        "c": 5,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 3
      },
      {
        "r": 4,
        "c": 2,
        "val": 2
      },
      {
        "r": 4,
        "c": 3,
        "val": 3
      },
      {
        "r": 4,
        "c": 7,
        "val": 1
      },
      {
        "r": 5,
        "c": 4,
        "val": 2
      },
      {
        "r": 5,
        "c": 5,
        "val": 3
      },
      {
        "r": 5,
        "c": 7,
        "val": 0
      },
      {
        "r": 6,
        "c": 0,
        "val": 1
      },
      {
        "r": 6,
        "c": 1,
        "val": 1
      },
      {
        "r": 6,
        "c": 7,
        "val": 1
      },
      {
        "r": 7,
        "c": 0,
        "val": 2
      },
      {
        "r": 7,
        "c": 2,
        "val": 3
      },
      {
        "r": 7,
        "c": 3,
        "val": 2
      },
      {
        "r": 7,
        "c": 4,
        "val": 3,
        "liar": true
      },
      {
        "r": 7,
        "c": 6,
        "val": 2
      },
      {
        "r": 7,
        "c": 7,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 3
      },
      {
        "type": "v",
        "r": 4,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 6
      },
      {
        "type": "h",
        "r": 4,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        0,
        1
      ],
      [
        1,
        0,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        1,
        1,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "hinoenma",
      "r": 6,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          3,
          4
        ],
        "b": [
          3,
          7
        ],
        "same": true
      }
    ],
    "catLine": "「飛緣魔專門挑精氣旺的人下手。幸好本貓是式神不吃這套——主人你專心畫線，別多看她！」",
    "catWinLine": "「收進去了。這種茶屋還是貼上封條比較保險。」",
    "aftermath": "07:50 老闆回報：「茶屋燈熄了，剛才走進去過的幾位鄰居氣色也恢復了。」",
    "intro": [
      {
        "speaker": "02:46・茶屋老闆的委託",
        "text": "「街角那間已經停業的茶屋半夜亮著燈，裡面坐著一名極美的女子端茶招待路人，出來的人臉色全都慘白如紙！」"
      }
    ]
  },
  {
    "id": 77,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "枯井裡的吊桶繩",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "從枯井裡升起來的白骨幽靈，身上還掛著吊桶的繩子。恨意太久，連恨誰都忘了。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        4,
        0
      ],
      [
        7,
        6
      ],
      [
        3,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 5,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 1
      },
      {
        "r": 1,
        "c": 3,
        "val": 2
      },
      {
        "r": 1,
        "c": 4,
        "val": 0
      },
      {
        "r": 1,
        "c": 5,
        "val": 2
      },
      {
        "r": 1,
        "c": 7,
        "val": 0
      },
      {
        "r": 2,
        "c": 0,
        "val": 1
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 1
      },
      {
        "r": 3,
        "c": 5,
        "val": 0
      },
      {
        "r": 5,
        "c": 0,
        "val": 1,
        "liar": true
      },
      {
        "r": 5,
        "c": 1,
        "val": 1
      },
      {
        "r": 5,
        "c": 2,
        "val": 3
      },
      {
        "r": 6,
        "c": 2,
        "val": 1
      },
      {
        "r": 6,
        "c": 3,
        "val": 2
      },
      {
        "r": 7,
        "c": 1,
        "val": 3
      },
      {
        "r": 7,
        "c": 5,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 0
      },
      {
        "type": "h",
        "r": 4,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 6,
        "c": 6
      },
      {
        "type": "v",
        "r": 7,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kyokotsu",
      "r": 6,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "catLine": "「狂骨的恨意久到連自己恨誰都忘了。抓牢那條井繩：牠那一直列剛好圈 5 格，上下連成一條。」",
    "catWinLine": "「井蓋蓋上了。在書裡面，總算能安靜一會兒。」",
    "aftermath": "08:05 管理員回報：「枯井裡沒再傳出聲音，吊桶繩也斷掉沉下去了。」",
    "intro": [
      {
        "speaker": "03:12・廢院管理員的委託",
        "text": "「荒廢院子的枯井裡自己升起一具掛著吊桶麻繩的白骨！它一直在問路人是不是自己把它丟進井裡的！」"
      }
    ]
  },
  {
    "id": 78,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "啃盡經卷的石鼠",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "含恨絕食而死的高僧變成的大老鼠，石頭的身體、鐵的牙，帶著鼠群啃光了一整座寺的經卷。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        7,
        4
      ],
      [
        7,
        2
      ],
      [
        0,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 2
      },
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 5,
        "val": 1
      },
      {
        "r": 0,
        "c": 7,
        "val": 1
      },
      {
        "r": 1,
        "c": 1,
        "val": 1
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 1,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 5,
        "val": 1
      },
      {
        "r": 2,
        "c": 6,
        "val": 0
      },
      {
        "r": 4,
        "c": 0,
        "val": 3
      },
      {
        "r": 4,
        "c": 1,
        "val": 1,
        "liar": true
      },
      {
        "r": 4,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 3,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 3
      },
      {
        "r": 4,
        "c": 5,
        "val": 2
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 4,
        "val": 1
      },
      {
        "r": 5,
        "c": 7,
        "val": 0
      },
      {
        "r": 6,
        "c": 1,
        "val": 1
      },
      {
        "r": 6,
        "c": 2,
        "val": 1
      },
      {
        "r": 6,
        "c": 3,
        "val": 1
      },
      {
        "r": 6,
        "c": 4,
        "val": 2
      },
      {
        "r": 7,
        "c": 0,
        "val": 3
      },
      {
        "r": 7,
        "c": 5,
        "val": 0
      },
      {
        "r": 7,
        "c": 7,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 0,
        "c": 3
      },
      {
        "type": "h",
        "r": 5,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 2
      },
      {
        "type": "h",
        "r": 7,
        "c": 3
      }
    ],
    "solution": [
      [
        1,
        1,
        0,
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "tesso",
      "r": 1,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          2,
          4
        ],
        "b": [
          2,
          7
        ],
        "same": true
      }
    ],
    "catLine": "「鐵鼠可是高僧含恨化成的，連本貓抓起來都有點硌牙。先把牠們跟經書隔開！」",
    "catWinLine": "「牙鈍了吧？敢在本貓面前撒野，就算石頭老鼠照樣封！」",
    "aftermath": "08:20 住持回報：「鼠群退散了，還好最關鍵的那幾卷古經都保住了！」",
    "intro": [
      {
        "speaker": "03:38・古寺藏經閣的委託",
        "text": "「藏經閣湧進一群眼睛發紅的大老鼠，領頭那隻身子像石頭一樣硬，牙齒像鐵一樣，已經啃掉一整排鎮鬼經書！」"
      }
    ]
  },
  {
    "id": 79,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "雷雲下的火車",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "葬禮上從雷雲裡撲下來搶屍體的妖怪，拉著一輛燒著火的車。生前作惡的人，牠來得特別快。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        5,
        5
      ],
      [
        5,
        3
      ],
      [
        7,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 5,
        "val": 0
      },
      {
        "r": 0,
        "c": 6,
        "val": 1
      },
      {
        "r": 1,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 0
      },
      {
        "r": 2,
        "c": 1,
        "val": 3,
        "liar": true
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 7,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 3
      },
      {
        "r": 4,
        "c": 1,
        "val": 1
      },
      {
        "r": 5,
        "c": 0,
        "val": 2
      },
      {
        "r": 5,
        "c": 1,
        "val": 1
      },
      {
        "r": 5,
        "c": 6,
        "val": 0
      },
      {
        "r": 5,
        "c": 7,
        "val": 0
      },
      {
        "r": 6,
        "c": 0,
        "val": 1
      },
      {
        "r": 6,
        "c": 6,
        "val": 0
      },
      {
        "r": 7,
        "c": 1,
        "val": 1
      },
      {
        "r": 7,
        "c": 6,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 8,
        "c": 3
      },
      {
        "type": "h",
        "r": 7,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 1
      },
      {
        "type": "v",
        "r": 1,
        "c": 2
      }
    ],
    "solution": [
      [
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        0,
        0,
        1,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        0,
        1,
        0,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kasha",
      "r": 3,
      "c": 2,
      "w": 2,
      "h": 2
    },
    "catLine": "「火車佔 2×2 四格，牠只有一條路能衝出去：上下左右剛好 1 個方向，能一路圈到盤邊。看準了截住牠！」",
    "catWinLine": "「鬼車熄火了！前方就是那隻擋住出城山道的龐然大物了。」",
    "aftermath": "08:35 烏雲中燃燒的車轍印消散，墓街重歸寂靜。",
    "intro": [
      {
        "speaker": "03:42・墓街外圍急件",
        "text": "「頭頂烏雲突然劈下閃電，一輛燒著烈火的鬼車從雲裡俯衝下來，要把整條墓街的靈魂全載往鬼門！」"
      }
    ]
  },
  {
    "id": 80,
    "chapter": 8,
    "chapterTitle": "卷八・怨念惡鬼",
    "title": "大妖封印・荒骷髏",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "無數戰死者怨氣與白骨凝結而成的巨大骸骨妖，出沒時耳邊會響起「嘎吱、嘎吱」的咬牙聲。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        6,
        1
      ],
      [
        4,
        4
      ],
      [
        6,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 1
      },
      {
        "r": 0,
        "c": 2,
        "val": 0
      },
      {
        "r": 0,
        "c": 6,
        "val": 0
      },
      {
        "r": 1,
        "c": 0,
        "val": 0,
        "liar": true
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 1,
        "c": 2,
        "val": 1
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 2,
        "c": 7,
        "val": 3
      },
      {
        "r": 3,
        "c": 0,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 5,
        "val": 3
      },
      {
        "r": 3,
        "c": 7,
        "val": 2
      },
      {
        "r": 5,
        "c": 0,
        "val": 2
      },
      {
        "r": 5,
        "c": 1,
        "val": 1
      },
      {
        "r": 5,
        "c": 5,
        "val": 2
      },
      {
        "r": 5,
        "c": 6,
        "val": 2
      },
      {
        "r": 5,
        "c": 7,
        "val": 1
      },
      {
        "r": 6,
        "c": 5,
        "val": 2,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 0
      },
      {
        "type": "h",
        "r": 8,
        "c": 6
      },
      {
        "type": "v",
        "r": 4,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 7
      },
      {
        "type": "h",
        "r": 1,
        "c": 4
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        1,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        1,
        0,
        0,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "gashadokuro",
      "r": 5,
      "c": 2,
      "w": 3,
      "h": 3
    },
    "links": [
      {
        "a": [
          1,
          5
        ],
        "b": [
          4,
          5
        ],
        "same": true
      }
    ],
    "catLine": "「荒骷髏！肋骨是左右對稱的：他佔住的每一排，左邊圈幾格，右邊就圈幾格。別被震動晃到手！」",
    "catWinLine": "「骨灰終於散落安眠了……快看，通往深山古國溪谷的石階重新露出來了！」",
    "aftermath": "03:50 古寺山門大開，怨氣消散後山路終於恢復通行。",
    "intro": [
      {
        "speaker": "03:45・古寺山門前",
        "text": "地面突然開始有規律地震動！濃霧深處亮起兩點像燈籠一樣的蒼白眼窩，巨骨大妖『嘎吱、嘎吱』地擋住山門！"
      }
    ]
  },
  {
    "id": 81,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "腳步別跌倒",
    "subtitle": "7×7・鳥居必經・水流禁止・狐面說謊",
    "lore": "夜裡走山路時跟在身後的狗。你不跌倒，牠就一路護你到家；你一跌倒，牠就撲上來。",
    "rows": 7,
    "cols": 7,
    "cats": [
      [
        2,
        3
      ],
      [
        5,
        6
      ],
      [
        6,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 6,
        "val": 1
      },
      {
        "r": 1,
        "c": 1,
        "val": 2
      },
      {
        "r": 1,
        "c": 5,
        "val": 1
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 3
      },
      {
        "r": 3,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 4,
        "val": 0
      },
      {
        "r": 4,
        "c": 4,
        "val": 0,
        "liar": true
      },
      {
        "r": 4,
        "c": 5,
        "val": 3
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 2,
        "val": 3
      },
      {
        "r": 6,
        "c": 3,
        "val": 1
      },
      {
        "r": 6,
        "c": 5,
        "val": 2,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 5,
        "c": 6
      },
      {
        "type": "h",
        "r": 6,
        "c": 1
      },
      {
        "type": "v",
        "r": 5,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 3
      },
      {
        "type": "v",
        "r": 6,
        "c": 2
      }
    ],
    "solution": [
      [
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        0,
        1
      ],
      [
        1,
        1,
        1,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        1
      ],
      [
        1,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "okuriinu",
      "r": 4,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "catLine": "「送犬其實會一路護著不跌倒的人到家啦，只是被鬼門驚到才變兇。穩穩走過去順手封了牠吧。」",
    "catWinLine": "「到家了。賞牠一隻草鞋，乖乖回書裡歇著去。」",
    "aftermath": "山腳小路暢通無阻，黑狗臨走前還回頭搖了搖尾巴。",
    "intro": [
      {
        "speaker": "04:02・山腳郵差的委託",
        "text": "「剛踏進深山小路，身後就緊跟著一隻不發出聲音的黑狗！老人說要是不小心跌倒，牠就會撲上來……」"
      }
    ]
  },
  {
    "id": 82,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "吃掉惡夢的小獸",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "象鼻虎腳的小獸，專吃惡夢。對牠說三次「這個夢給你」，就能睡個好覺。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        5,
        5
      ],
      [
        3,
        4
      ],
      [
        2,
        7
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 4,
        "val": 1
      },
      {
        "r": 1,
        "c": 0,
        "val": 1
      },
      {
        "r": 1,
        "c": 3,
        "val": 1
      },
      {
        "r": 1,
        "c": 5,
        "val": 0
      },
      {
        "r": 1,
        "c": 7,
        "val": 0
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 2,
        "c": 3,
        "val": 1
      },
      {
        "r": 2,
        "c": 4,
        "val": 3
      },
      {
        "r": 2,
        "c": 6,
        "val": 1
      },
      {
        "r": 3,
        "c": 0,
        "val": 3
      },
      {
        "r": 3,
        "c": 1,
        "val": 0,
        "liar": true
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 6,
        "val": 1
      },
      {
        "r": 4,
        "c": 7,
        "val": 2
      },
      {
        "r": 5,
        "c": 1,
        "val": 0,
        "liar": true
      },
      {
        "r": 5,
        "c": 7,
        "val": 1
      },
      {
        "r": 6,
        "c": 2,
        "val": 2
      },
      {
        "r": 6,
        "c": 4,
        "val": 1
      },
      {
        "r": 6,
        "c": 5,
        "val": 3
      },
      {
        "r": 7,
        "c": 3,
        "val": 2
      },
      {
        "r": 7,
        "c": 4,
        "val": 2
      },
      {
        "r": 7,
        "c": 6,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 6,
        "c": 2
      },
      {
        "type": "v",
        "r": 7,
        "c": 1
      },
      {
        "type": "v",
        "r": 4,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 0
      },
      {
        "type": "v",
        "r": 6,
        "c": 7
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0,
        1,
        1
      ],
      [
        1,
        1,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "baku",
      "r": 5,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          3,
          5
        ],
        "b": [
          7,
          5
        ],
        "same": true
      }
    ],
    "catLine": "「貘吞了太多鬼門惡夢有點消化不良。快把牠收進《百鬼錄》消化一下，順便清掉這片瘴氣。」",
    "catWinLine": "「打個飽嗝進書裡睡大覺了。村民們應該快醒了。」",
    "aftermath": "村莊裡傳出雞鳴聲，做惡夢的村民陸續清醒過來。",
    "intro": [
      {
        "speaker": "04:06・溪谷村長的委託",
        "text": "「鬼門吹出來的瘴氣讓全村人都在昏睡做惡夢，只有這隻象鼻虎腳的小獸在床頭吃夢，可是吃太多也開始發狂了！」"
      }
    ]
  },
  {
    "id": 83,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "笑翻上唇的大猿",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "深山裡的大猿妖，看到人就咧嘴大笑，笑到上唇翻起來蓋住眼睛，那時候才逃得掉。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        7,
        4
      ],
      [
        1,
        6
      ],
      [
        4,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 0
      },
      {
        "r": 0,
        "c": 4,
        "val": 1
      },
      {
        "r": 1,
        "c": 0,
        "val": 0
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 1,
        "c": 7,
        "val": 2
      },
      {
        "r": 2,
        "c": 0,
        "val": 0
      },
      {
        "r": 3,
        "c": 0,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 3,
        "val": 0
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 3
      },
      {
        "r": 3,
        "c": 7,
        "val": 2
      },
      {
        "r": 4,
        "c": 2,
        "val": 2,
        "liar": true
      },
      {
        "r": 4,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 3,
        "val": 1
      },
      {
        "r": 6,
        "c": 2,
        "val": 2
      },
      {
        "r": 6,
        "c": 5,
        "val": 2
      },
      {
        "r": 7,
        "c": 0,
        "val": 1
      },
      {
        "r": 7,
        "c": 2,
        "val": 2
      },
      {
        "r": 7,
        "c": 5,
        "val": 2,
        "liar": true
      },
      {
        "r": 7,
        "c": 6,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 7,
        "c": 4
      },
      {
        "type": "v",
        "r": 4,
        "c": 3
      },
      {
        "type": "v",
        "r": 5,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 6
      },
      {
        "type": "v",
        "r": 5,
        "c": 2
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        1
      ],
      [
        1,
        0,
        1,
        0,
        1,
        0,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        0,
        1,
        1,
        1,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "hihi",
      "r": 6,
      "c": 7,
      "w": 1,
      "h": 1
    },
    "catLine": "「狒狒只要笑到上唇翻起來就會蓋住眼睛——趁牠笑得看不見時，一口氣把紅線圈上去！」",
    "catWinLine": "「笑不出來了吧？石橋通過！」",
    "aftermath": "石橋恢復平靜，遠處溪谷傳來震耳的水聲。",
    "intro": [
      {
        "speaker": "04:10・山道伐木工的委託",
        "text": "「前面的石橋被一隻咧嘴狂笑的大猿猴堵住了！只要有人靠近牠就張大嘴撲過來！」"
      }
    ]
  },
  {
    "id": 84,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "只說一次的預言",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "人面牛身、生下來就會說話的小牛。牠只說一句預言，說完就死，預言從來沒錯過。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        2,
        1
      ],
      [
        5,
        4
      ],
      [
        2,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 1,
        "c": 6,
        "val": 0,
        "liar": true
      },
      {
        "r": 1,
        "c": 7,
        "val": 3
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 0,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 3,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 5,
        "val": 1
      },
      {
        "r": 4,
        "c": 0,
        "val": 2
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 6,
        "val": 2
      },
      {
        "r": 4,
        "c": 7,
        "val": 1
      },
      {
        "r": 5,
        "c": 1,
        "val": 1
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 6,
        "val": 0
      },
      {
        "r": 6,
        "c": 0,
        "val": 3
      },
      {
        "r": 6,
        "c": 1,
        "val": 1
      },
      {
        "r": 6,
        "c": 2,
        "val": 2,
        "liar": true
      },
      {
        "r": 6,
        "c": 3,
        "val": 1
      },
      {
        "r": 6,
        "c": 4,
        "val": 0
      },
      {
        "r": 6,
        "c": 5,
        "val": 0
      },
      {
        "r": 7,
        "c": 6,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 4,
        "c": 6
      },
      {
        "type": "v",
        "r": 2,
        "c": 0
      },
      {
        "type": "h",
        "r": 2,
        "c": 7
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 1
      },
      {
        "type": "v",
        "r": 5,
        "c": 7
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        0,
        1,
        0,
        1
      ],
      [
        1,
        0,
        0,
        1,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        0,
        1,
        1,
        1
      ],
      [
        1,
        0,
        0,
        1,
        0,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kudan",
      "r": 0,
      "c": 4,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          0,
          5
        ],
        "b": [
          0,
          7
        ],
        "same": true
      }
    ],
    "catLine": "「是神獸『件』……牠說完預言就會倒下。用紅線好好接住這段預言，把牠請回書裡吧。」",
    "catWinLine": "「預言從來沒錯過……看來山頂鳥居那邊確實是最後一戰。」",
    "aftermath": "小牛化作一道溫柔的金光歸入書頁，風中留下淡淡松香。",
    "intro": [
      {
        "speaker": "04:14・古國山神祠",
        "text": "山神祠的石階上蹲著一隻人面小牛，靜靜看著你們開口：「聽好，黎明前，三明劍將落於山頂鳥居。」"
      }
    ]
  },
  {
    "id": 85,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "解不開的項圈",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "被人用殘忍的法子煉成的犬靈，替主家招財，也替主家記仇，一代一代傳下去。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        6,
        2
      ],
      [
        7,
        0
      ],
      [
        3,
        0
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 0
      },
      {
        "r": 0,
        "c": 4,
        "val": 0
      },
      {
        "r": 1,
        "c": 1,
        "val": 1,
        "liar": true
      },
      {
        "r": 1,
        "c": 3,
        "val": 0
      },
      {
        "r": 1,
        "c": 4,
        "val": 1
      },
      {
        "r": 1,
        "c": 5,
        "val": 1
      },
      {
        "r": 1,
        "c": 7,
        "val": 3
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 2,
        "c": 6,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 3,
        "c": 5,
        "val": 2
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      },
      {
        "r": 4,
        "c": 3,
        "val": 3
      },
      {
        "r": 4,
        "c": 4,
        "val": 2
      },
      {
        "r": 4,
        "c": 6,
        "val": 1
      },
      {
        "r": 5,
        "c": 0,
        "val": 1,
        "liar": true
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 5,
        "val": 1
      },
      {
        "r": 5,
        "c": 7,
        "val": 2
      },
      {
        "r": 6,
        "c": 0,
        "val": 2
      },
      {
        "r": 6,
        "c": 5,
        "val": 1
      },
      {
        "r": 7,
        "c": 3,
        "val": 2
      },
      {
        "r": 7,
        "c": 4,
        "val": 2
      },
      {
        "r": 7,
        "c": 5,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 6,
        "c": 0
      },
      {
        "type": "h",
        "r": 3,
        "c": 2
      },
      {
        "type": "v",
        "r": 7,
        "c": 8
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 7
      },
      {
        "type": "v",
        "r": 2,
        "c": 2
      },
      {
        "type": "v",
        "r": 5,
        "c": 7
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        1,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        1,
        1
      ],
      [
        1,
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "inugami",
      "r": 6,
      "c": 6,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          3,
          1
        ],
        "b": [
          5,
          1
        ],
        "same": false
      },
      {
        "a": [
          3,
          7
        ],
        "b": [
          6,
          7
        ],
        "same": true
      }
    ],
    "catLine": "「犬神也是被人類的執念綁了一輩子。牠周圍 8 格剛好圈 7 格，缺的那 1 格就是項圈的扣環，找出來放牠自由吧。」",
    "catWinLine": "「項圈解開了……不用再替誰記仇了，好好睡吧。」",
    "aftermath": "祠堂前的鐵鍊鏽蝕化為塵土，山路再向前延伸。",
    "intro": [
      {
        "speaker": "04:17・深山舊祠堂",
        "text": "被古舊家族世代供奉的犬靈受到鬼氣刺激暴走，沉重的鐵鍊拖過石階，眼中燃著不肯熄滅的怨火。"
      }
    ]
  },
  {
    "id": 86,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "九眼神獸的考驗",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "人面牛身、身上長著九隻眼的神獸，通曉天下一萬一千五百二十種妖怪，還會教你怎麼對付。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        0,
        2
      ],
      [
        6,
        3
      ],
      [
        0,
        3
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 3
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 3
      },
      {
        "r": 3,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 3
      },
      {
        "r": 3,
        "c": 6,
        "val": 0
      },
      {
        "r": 4,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 5,
        "val": 2
      },
      {
        "r": 5,
        "c": 6,
        "val": 0
      },
      {
        "r": 6,
        "c": 0,
        "val": 1
      },
      {
        "r": 6,
        "c": 5,
        "val": 3
      },
      {
        "r": 6,
        "c": 7,
        "val": 3,
        "liar": true
      },
      {
        "r": 7,
        "c": 1,
        "val": 3,
        "liar": true
      },
      {
        "r": 7,
        "c": 7,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 6,
        "c": 2
      },
      {
        "type": "v",
        "r": 3,
        "c": 2
      },
      {
        "type": "h",
        "r": 8,
        "c": 3
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 3,
        "c": 0
      },
      {
        "type": "v",
        "r": 0,
        "c": 4
      },
      {
        "type": "h",
        "r": 4,
        "c": 4
      }
    ],
    "solution": [
      [
        1,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "hakutaku",
      "r": 5,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          2,
          5
        ],
        "b": [
          2,
          7
        ],
        "same": true
      }
    ],
    "catLine": "「白澤在考驗我們的本事呢！牠有九隻眼：牠那條橫排加上直列，合起來剛好圈 9 格，牠自己也算。答給牠看！」",
    "catWinLine": "「『這一題，算你答對。』——哈哈，神獸都點頭認可我們啦！」",
    "aftermath": "白澤緩緩退開讓出山道，並提醒：「再往前，你會遇見你的同族。」",
    "intro": [
      {
        "speaker": "04:20・古國石碑前",
        "text": "人面牛身、身上睜著九隻眼的神獸白澤擋在古潭入口：「天下一萬多種妖怪我都認得——想封鬼門，先過我這一題。」"
      }
    ]
  },
  {
    "id": 87,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "兩條尾巴的訣別",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "活得太久的貓，尾巴會從根部分成兩條，能用後腳站立、學人說話。據說會趁夜把附近的貓全叫出去開會。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        1,
        1
      ],
      [
        7,
        2
      ],
      [
        2,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 3
      },
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 1,
        "c": 4,
        "val": 1,
        "liar": true
      },
      {
        "r": 2,
        "c": 2,
        "val": 3
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 2,
        "c": 6,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 7,
        "val": 0
      },
      {
        "r": 4,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 5,
        "val": 3
      },
      {
        "r": 5,
        "c": 2,
        "val": 3
      },
      {
        "r": 5,
        "c": 4,
        "val": 2
      },
      {
        "r": 5,
        "c": 7,
        "val": 1
      },
      {
        "r": 6,
        "c": 5,
        "val": 1
      },
      {
        "r": 6,
        "c": 7,
        "val": 2,
        "liar": true
      },
      {
        "r": 7,
        "c": 1,
        "val": 3
      },
      {
        "r": 7,
        "c": 5,
        "val": 3
      },
      {
        "r": 7,
        "c": 7,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 5
      },
      {
        "type": "h",
        "r": 0,
        "c": 2
      },
      {
        "type": "v",
        "r": 1,
        "c": 6
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 2
      },
      {
        "type": "v",
        "r": 6,
        "c": 3
      },
      {
        "type": "h",
        "r": 6,
        "c": 0
      }
    ],
    "solution": [
      [
        0,
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        1,
        1,
        0
      ],
      [
        1,
        0,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        0,
        0,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "nekomata",
      "r": 4,
      "c": 0,
      "w": 1,
      "h": 1
    },
    "catLine": "「廢話，本貓簽了約的——哪裡也不去！主人，她上下左右剛好 2 格圈內，而且必須相鄰成 L 型轉角，不能正對面！」",
    "catWinLine": "「『哥哥選了你啊。那我先回書裡等。』……嗯，等天亮我再去翻那一頁看妳。」",
    "aftermath": "貓又輕巧地化入書頁，古潭深處隨即掀起巨浪。",
    "intro": [
      {
        "speaker": "04:22・古潭前石階",
        "text": "一隻雙尾三花貓站在石燈籠上望著墨丸：「哥哥，書已經不再強迫你回來了……你真的決定跟這個結界師走到底嗎？」"
      }
    ]
  },
  {
    "id": 88,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "古塚裡的僧人",
    "subtitle": "9×9・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "盤踞在古塚裡的巨大蜘蛛，扮成僧人去探病，趁人昏睡時吐絲。牠肚子裡滾出過一千九百九十個骷髏。",
    "rows": 9,
    "cols": 9,
    "cats": [
      [
        2,
        1
      ],
      [
        4,
        6
      ],
      [
        3,
        7
      ],
      [
        6,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 4,
        "val": 3
      },
      {
        "r": 0,
        "c": 6,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 3
      },
      {
        "r": 1,
        "c": 5,
        "val": 3
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 3
      },
      {
        "r": 2,
        "c": 6,
        "val": 0
      },
      {
        "r": 2,
        "c": 7,
        "val": 1
      },
      {
        "r": 2,
        "c": 8,
        "val": 2
      },
      {
        "r": 3,
        "c": 0,
        "val": 0
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 6,
        "val": 2
      },
      {
        "r": 3,
        "c": 8,
        "val": 3
      },
      {
        "r": 4,
        "c": 0,
        "val": 2
      },
      {
        "r": 5,
        "c": 3,
        "val": 2
      },
      {
        "r": 5,
        "c": 5,
        "val": 3
      },
      {
        "r": 6,
        "c": 0,
        "val": 3
      },
      {
        "r": 6,
        "c": 3,
        "val": 0,
        "liar": true
      },
      {
        "r": 6,
        "c": 6,
        "val": 1
      },
      {
        "r": 7,
        "c": 4,
        "val": 1,
        "liar": true
      },
      {
        "r": 8,
        "c": 2,
        "val": 1
      },
      {
        "r": 8,
        "c": 4,
        "val": 1
      },
      {
        "r": 8,
        "c": 5,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 0
      },
      {
        "type": "v",
        "r": 0,
        "c": 7
      },
      {
        "type": "v",
        "r": 7,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 6
      },
      {
        "type": "h",
        "r": 5,
        "c": 2
      },
      {
        "type": "v",
        "r": 7,
        "c": 6
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        0,
        1,
        0,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        1,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        1
      ],
      [
        0,
        1,
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "tsuchigumo",
      "r": 4,
      "c": 1,
      "w": 2,
      "h": 2
    },
    "links": [
      {
        "a": [
          7,
          1
        ],
        "b": [
          7,
          3
        ],
        "same": true
      }
    ],
    "catLine": "「是土蜘蛛！佔了 2×2 四格的大怪物，比之前的絡新婦兇十倍——盯緊結緣紅繩，別被絲網纏住！」",
    "catWinLine": "「絲用完了吧？幾千隻骷髏的帳，進書裡慢慢算！」",
    "aftermath": "古塚棧道重現，水面上倒映出極長的扭曲陰影。",
    "intro": [
      {
        "speaker": "04:24・深山古塚",
        "text": "一名自稱行腳僧的身影從古塚走出，袖口卻突然吐出漫天白絲，企圖把整個溪谷棧道封死！"
      }
    ]
  },
  {
    "id": 89,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "繞山七圈半",
    "subtitle": "9×9・鳥居必經・水流禁止・狐面說謊",
    "lore": "繞山七圈半的大蜈蚣，連龍神都怕牠。弱點是人的唾沫。",
    "rows": 9,
    "cols": 9,
    "cats": [
      [
        1,
        2
      ],
      [
        7,
        4
      ],
      [
        5,
        0
      ],
      [
        3,
        8
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 6,
        "val": 2
      },
      {
        "r": 1,
        "c": 4,
        "val": 0,
        "liar": true
      },
      {
        "r": 1,
        "c": 6,
        "val": 1
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 1,
        "val": 1
      },
      {
        "r": 2,
        "c": 4,
        "val": 0
      },
      {
        "r": 3,
        "c": 0,
        "val": 2
      },
      {
        "r": 3,
        "c": 2,
        "val": 1
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 5,
        "val": 2
      },
      {
        "r": 3,
        "c": 7,
        "val": 3
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      },
      {
        "r": 4,
        "c": 3,
        "val": 0,
        "liar": true
      },
      {
        "r": 4,
        "c": 7,
        "val": 1
      },
      {
        "r": 5,
        "c": 1,
        "val": 2
      },
      {
        "r": 5,
        "c": 2,
        "val": 2
      },
      {
        "r": 5,
        "c": 3,
        "val": 2
      },
      {
        "r": 5,
        "c": 4,
        "val": 2
      },
      {
        "r": 5,
        "c": 8,
        "val": 1
      },
      {
        "r": 6,
        "c": 3,
        "val": 2
      },
      {
        "r": 7,
        "c": 1,
        "val": 1
      },
      {
        "r": 7,
        "c": 2,
        "val": 2
      },
      {
        "r": 7,
        "c": 5,
        "val": 0
      },
      {
        "r": 7,
        "c": 7,
        "val": 0
      },
      {
        "r": 8,
        "c": 1,
        "val": 0
      },
      {
        "r": 8,
        "c": 4,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 3
      },
      {
        "type": "v",
        "r": 4,
        "c": 5
      },
      {
        "type": "v",
        "r": 5,
        "c": 7
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 1,
        "c": 6
      },
      {
        "type": "v",
        "r": 6,
        "c": 1
      },
      {
        "type": "h",
        "r": 1,
        "c": 7
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        0,
        1,
        0,
        1,
        1,
        0
      ],
      [
        1,
        1,
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        0,
        0,
        1,
        0
      ],
      [
        1,
        1,
        1,
        0,
        1,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "omukade",
      "r": 0,
      "c": 0,
      "w": 2,
      "h": 2
    },
    "catLine": "「大蜈蚣的身子一節粗、一節細！上下相鄰的兩條橫排，圈的格數都不能一樣，一節一節把牠圈住！」",
    "catWinLine": "「腳太多就是收不齊吧？總算清理乾淨了，接下來是潭底那個大家伙！」",
    "aftermath": "山壁落石止息，古潭水面沸騰如滾水。",
    "intro": [
      {
        "speaker": "04:26・古潭崖壁",
        "text": "整座山壁突然開始剝落碎石！一條繞山七圈半、連龍神都畏懼的巨型蜈蚣從崖縫竄出攔截！"
      }
    ]
  },
  {
    "id": 90,
    "chapter": 9,
    "chapterTitle": "卷九・百獸神異",
    "title": "大妖封印・八岐大蛇",
    "subtitle": "9×9・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "擁有八首八尾、盤踞古國溪谷的太古邪龍，吐息便能喚來連日暴雨與雷雲。",
    "rows": 9,
    "cols": 9,
    "cats": [
      [
        5,
        1
      ],
      [
        1,
        4
      ],
      [
        6,
        8
      ],
      [
        4,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 0
      },
      {
        "r": 0,
        "c": 1,
        "val": 0
      },
      {
        "r": 0,
        "c": 6,
        "val": 0
      },
      {
        "r": 1,
        "c": 5,
        "val": 0
      },
      {
        "r": 1,
        "c": 6,
        "val": 1
      },
      {
        "r": 1,
        "c": 8,
        "val": 3
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 2,
        "c": 6,
        "val": 2
      },
      {
        "r": 2,
        "c": 7,
        "val": 2,
        "liar": true
      },
      {
        "r": 2,
        "c": 8,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 0
      },
      {
        "r": 4,
        "c": 1,
        "val": 0
      },
      {
        "r": 4,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 8,
        "val": 1
      },
      {
        "r": 5,
        "c": 7,
        "val": 2
      },
      {
        "r": 5,
        "c": 8,
        "val": 3
      },
      {
        "r": 6,
        "c": 0,
        "val": 3
      },
      {
        "r": 7,
        "c": 1,
        "val": 2
      },
      {
        "r": 7,
        "c": 2,
        "val": 3
      },
      {
        "r": 7,
        "c": 3,
        "val": 2
      },
      {
        "r": 7,
        "c": 5,
        "val": 3,
        "liar": true
      },
      {
        "r": 7,
        "c": 7,
        "val": 1
      },
      {
        "r": 8,
        "c": 3,
        "val": 1
      },
      {
        "r": 8,
        "c": 6,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 4
      },
      {
        "type": "h",
        "r": 3,
        "c": 5
      },
      {
        "type": "h",
        "r": 9,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 2,
        "c": 1
      },
      {
        "type": "v",
        "r": 7,
        "c": 1
      },
      {
        "type": "h",
        "r": 1,
        "c": 0
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "orochi",
      "r": 4,
      "c": 3,
      "w": 3,
      "h": 3
    },
    "links": [
      {
        "a": [
          0,
          5
        ],
        "b": [
          0,
          8
        ],
        "same": true
      }
    ],
    "catLine": "「盤踞大江山古潭的大妖・八岐大蛇！牠佔住 3×3 的龐大身軀，『本體上下左右緊貼的格子裡，剛好 8 格要圈進紅線，其餘全留在圈外』——主人，撐住啊！」",
    "catWinLine": "「八顆頭……全都垂下來了！看上面，山頂的鬼門鳥居露出來了！」",
    "aftermath": "04:29 暴雨驟歇，雲海盡頭出現了大江山山頂最後十步的逢魔石階。",
    "intro": [
      {
        "speaker": "04:28・大江山古潭",
        "text": "山潭轟然炸開！八首八尾的太古邪龍沖天而起，八對赤紅雙眸同時盯住石階，暴雨雷雲瞬間吞沒山谷！"
      }
    ]
  },
  {
    "id": 91,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "越抬頭越高的黑影",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "夜路上遇到的和尚，你越抬頭看他就長得越高。只要先說一句「我看穿你了」他就會消失。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        2,
        5
      ],
      [
        3,
        6
      ],
      [
        2,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 0,
        "c": 6,
        "val": 0
      },
      {
        "r": 1,
        "c": 2,
        "val": 2
      },
      {
        "r": 1,
        "c": 5,
        "val": 0
      },
      {
        "r": 2,
        "c": 0,
        "val": 3
      },
      {
        "r": 3,
        "c": 0,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 0
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 3
      },
      {
        "r": 4,
        "c": 3,
        "val": 2,
        "liar": true
      },
      {
        "r": 4,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 6,
        "val": 1
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 6,
        "val": 1,
        "liar": true
      },
      {
        "r": 5,
        "c": 7,
        "val": 3
      },
      {
        "r": 6,
        "c": 5,
        "val": 3
      },
      {
        "r": 6,
        "c": 7,
        "val": 1
      },
      {
        "r": 7,
        "c": 0,
        "val": 1
      },
      {
        "r": 7,
        "c": 2,
        "val": 1
      },
      {
        "r": 7,
        "c": 5,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 3,
        "c": 5
      },
      {
        "type": "v",
        "r": 7,
        "c": 2
      },
      {
        "type": "v",
        "r": 6,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 5
      },
      {
        "type": "h",
        "r": 5,
        "c": 4
      },
      {
        "type": "v",
        "r": 4,
        "c": 1
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        1,
        1,
        1,
        0
      ]
    ],
    "yokai": {
      "id": "mikoshi",
      "r": 5,
      "c": 3,
      "w": 2,
      "h": 2
    },
    "catLine": "「見越入道！你越抬頭他越高。別的直列圈的格數，都不能超過他站的那兩條。大喊一句『我看穿你了』！」",
    "catWinLine": "「被看穿了就縮回去了嘛，鬼門守門員也不過如此！」",
    "aftermath": "巨僧身影消散，石階前段暢通無阻。",
    "intro": [
      {
        "speaker": "04:32・大江山石階起點",
        "text": "踏上最後這段石階，眼前立刻矗立著一名巨僧——你越抬頭看他，他就長得越高，幾乎遮住半邊天！"
      }
    ]
  },
  {
    "id": 92,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "露膝而出的水虎",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "比河童更兇的水中妖，全身披著硬鱗，只把膝蓋露出水面，像老虎的爪子。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        2,
        3
      ],
      [
        3,
        0
      ],
      [
        1,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 0
      },
      {
        "r": 0,
        "c": 3,
        "val": 2
      },
      {
        "r": 0,
        "c": 6,
        "val": 3
      },
      {
        "r": 1,
        "c": 0,
        "val": 0
      },
      {
        "r": 2,
        "c": 2,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 3
      },
      {
        "r": 2,
        "c": 6,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 6,
        "val": 2
      },
      {
        "r": 4,
        "c": 3,
        "val": 1
      },
      {
        "r": 4,
        "c": 7,
        "val": 1
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 3,
        "val": 0,
        "liar": true
      },
      {
        "r": 5,
        "c": 5,
        "val": 1
      },
      {
        "r": 5,
        "c": 7,
        "val": 3
      },
      {
        "r": 6,
        "c": 0,
        "val": 0
      },
      {
        "r": 6,
        "c": 3,
        "val": 2
      },
      {
        "r": 6,
        "c": 4,
        "val": 3
      },
      {
        "r": 6,
        "c": 5,
        "val": 1
      },
      {
        "r": 6,
        "c": 6,
        "val": 2
      },
      {
        "r": 7,
        "c": 1,
        "val": 0
      },
      {
        "r": 7,
        "c": 4,
        "val": 1,
        "liar": true
      },
      {
        "r": 7,
        "c": 5,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 8
      },
      {
        "type": "h",
        "r": 1,
        "c": 6
      },
      {
        "type": "v",
        "r": 0,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 6
      },
      {
        "type": "v",
        "r": 3,
        "c": 2
      },
      {
        "type": "v",
        "r": 4,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        1,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        0,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "suiko",
      "r": 2,
      "c": 5,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          0,
          0
        ],
        "b": [
          0,
          2
        ],
        "same": true
      }
    ],
    "catLine": "「水虎比河童兇得多，連水流都壓不住牠的脾氣。小心水流禁止邊，一口氣把牠按回水裡！」",
    "catWinLine": "「水退了！繼續往上衝，離山頂不遠了！」",
    "aftermath": "橋面恢復平靜，遠處傳來古老鐘聲。",
    "intro": [
      {
        "speaker": "04:36・山澗急流橋",
        "text": "石橋下方深潭浮起成排像老虎爪子般的青黑膝蓋！披著硬鱗的水虎揮爪撲上橋面！"
      }
    ]
  },
  {
    "id": 93,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "三千年的旁觀者",
    "subtitle": "8×8・鳥居必經・水流禁止・狐面說謊",
    "lore": "活過三千年、捨去尾巴的狐，位階僅次於天狐。牠不害人，只是看。",
    "rows": 8,
    "cols": 8,
    "cats": [
      [
        0,
        4
      ],
      [
        4,
        6
      ],
      [
        3,
        1
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 0,
        "c": 1,
        "val": 2
      },
      {
        "r": 0,
        "c": 2,
        "val": 2
      },
      {
        "r": 0,
        "c": 3,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 1,
        "liar": true
      },
      {
        "r": 1,
        "c": 5,
        "val": 0
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 0
      },
      {
        "r": 3,
        "c": 6,
        "val": 3
      },
      {
        "r": 3,
        "c": 7,
        "val": 3,
        "liar": true
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 1,
        "val": 2
      },
      {
        "r": 4,
        "c": 3,
        "val": 3
      },
      {
        "r": 4,
        "c": 5,
        "val": 2
      },
      {
        "r": 5,
        "c": 1,
        "val": 3
      },
      {
        "r": 5,
        "c": 3,
        "val": 2
      },
      {
        "r": 5,
        "c": 5,
        "val": 2
      },
      {
        "r": 5,
        "c": 6,
        "val": 0
      },
      {
        "r": 6,
        "c": 0,
        "val": 2
      },
      {
        "r": 6,
        "c": 3,
        "val": 1
      },
      {
        "r": 7,
        "c": 1,
        "val": 1
      },
      {
        "r": 7,
        "c": 3,
        "val": 2
      },
      {
        "r": 7,
        "c": 4,
        "val": 2
      },
      {
        "r": 7,
        "c": 6,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 8,
        "c": 0
      },
      {
        "type": "h",
        "r": 3,
        "c": 3
      },
      {
        "type": "v",
        "r": 3,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 4,
        "c": 7
      },
      {
        "type": "h",
        "r": 3,
        "c": 4
      },
      {
        "type": "v",
        "r": 0,
        "c": 7
      }
    ],
    "solution": [
      [
        1,
        0,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kuko",
      "r": 4,
      "c": 2,
      "w": 1,
      "h": 1
    },
    "catLine": "「是僅次於天狐的『空狐』！雖然牠沒主動攻擊，但鬼門前的考驗不會放水——穩住手，請這位前輩入畫！」",
    "catWinLine": "「『看夠了。封吧。』……連三千年的老狐狸都服氣了呢。」",
    "aftermath": "空狐化作一縷金煙歸入卷軸，山頂風聲越來越急。",
    "intro": [
      {
        "speaker": "04:40・鳥居前石台",
        "text": "一隻捨去全部尾巴、周身泛著淡金靈光的三千年古狐靜立石台：「我看了三千年，今夜也來見證你的紅線。」"
      }
    ]
  },
  {
    "id": 94,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "碎瓷大將的突擊",
    "subtitle": "9×9・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "碎瓷碗碎酒瓶拼成的小將軍，披掛整齊，見了盤子就要打仗。",
    "rows": 9,
    "cols": 9,
    "cats": [
      [
        8,
        2
      ],
      [
        6,
        1
      ],
      [
        2,
        7
      ],
      [
        0,
        6
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 5,
        "val": 0
      },
      {
        "r": 1,
        "c": 5,
        "val": 2
      },
      {
        "r": 1,
        "c": 7,
        "val": 2
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 6,
        "val": 1
      },
      {
        "r": 3,
        "c": 0,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 0
      },
      {
        "r": 3,
        "c": 5,
        "val": 2
      },
      {
        "r": 3,
        "c": 8,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 3
      },
      {
        "r": 4,
        "c": 5,
        "val": 3
      },
      {
        "r": 4,
        "c": 6,
        "val": 1
      },
      {
        "r": 5,
        "c": 2,
        "val": 3
      },
      {
        "r": 6,
        "c": 2,
        "val": 2
      },
      {
        "r": 6,
        "c": 7,
        "val": 2
      },
      {
        "r": 7,
        "c": 0,
        "val": 2
      },
      {
        "r": 7,
        "c": 4,
        "val": 0
      },
      {
        "r": 7,
        "c": 5,
        "val": 0
      },
      {
        "r": 7,
        "c": 6,
        "val": 1,
        "liar": true
      },
      {
        "r": 7,
        "c": 7,
        "val": 3
      },
      {
        "r": 8,
        "c": 4,
        "val": 1
      },
      {
        "r": 8,
        "c": 7,
        "val": 1
      },
      {
        "r": 8,
        "c": 8,
        "val": 0,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 8
      },
      {
        "type": "v",
        "r": 6,
        "c": 2
      },
      {
        "type": "h",
        "r": 0,
        "c": 7
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 7,
        "c": 2
      },
      {
        "type": "h",
        "r": 8,
        "c": 1
      },
      {
        "type": "v",
        "r": 3,
        "c": 7
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        0
      ],
      [
        1,
        0,
        0,
        0,
        1,
        0,
        1,
        1,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        1
      ],
      [
        0,
        1,
        0,
        1,
        1,
        1,
        0,
        0,
        1
      ]
    ],
    "yokai": {
      "id": "setotaisho",
      "r": 7,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          4,
          0
        ],
        "b": [
          6,
          0
        ],
        "same": true
      }
    ],
    "catLine": "「瀨戶大將雖然個子小，手下全是碎瓷片，踩到很痛的！用紅繩結緣跟狐面把這位將軍『敲碎』收好！」",
    "catWinLine": "「全軍碎了一地啦！這場小打小鬧也算熱身完畢。」",
    "aftermath": "碎瓷安靜地落回石庭角落，前方驛站舊屋亮起幽火。",
    "intro": [
      {
        "speaker": "04:44・鬼門前石庭",
        "text": "叮鈴哐啷！數不清的碎瓷碗與破酒瓶拼成一尊披掛整齊的小將軍，揮著竹籤長槍朝腳踝衝鋒！"
      }
    ]
  },
  {
    "id": 95,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "後腦的飢餓之口",
    "subtitle": "9×9・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "後腦杓多一張嘴的女人。前面的嘴不吃飯，後面的嘴用頭髮抓飯糰，一餐吃一斗米。",
    "rows": 9,
    "cols": 9,
    "cats": [
      [
        4,
        7
      ],
      [
        4,
        1
      ],
      [
        4,
        4
      ],
      [
        2,
        7
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 3,
        "val": 3,
        "liar": true
      },
      {
        "r": 0,
        "c": 4,
        "val": 2
      },
      {
        "r": 0,
        "c": 5,
        "val": 3
      },
      {
        "r": 0,
        "c": 7,
        "val": 0
      },
      {
        "r": 1,
        "c": 0,
        "val": 0
      },
      {
        "r": 1,
        "c": 2,
        "val": 1
      },
      {
        "r": 1,
        "c": 3,
        "val": 1,
        "liar": true
      },
      {
        "r": 1,
        "c": 6,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 1
      },
      {
        "r": 2,
        "c": 6,
        "val": 3
      },
      {
        "r": 3,
        "c": 1,
        "val": 3
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 5,
        "val": 1
      },
      {
        "r": 5,
        "c": 0,
        "val": 1
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 6,
        "val": 3
      },
      {
        "r": 5,
        "c": 7,
        "val": 3
      },
      {
        "r": 6,
        "c": 0,
        "val": 3
      },
      {
        "r": 6,
        "c": 6,
        "val": 1
      },
      {
        "r": 6,
        "c": 7,
        "val": 1
      },
      {
        "r": 7,
        "c": 0,
        "val": 2
      },
      {
        "r": 7,
        "c": 3,
        "val": 3
      },
      {
        "r": 7,
        "c": 5,
        "val": 2
      },
      {
        "r": 7,
        "c": 6,
        "val": 1
      },
      {
        "r": 8,
        "c": 1,
        "val": 2
      },
      {
        "r": 8,
        "c": 6,
        "val": 2
      },
      {
        "r": 8,
        "c": 7,
        "val": 2
      },
      {
        "r": 8,
        "c": 8,
        "val": 3
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 3
      },
      {
        "type": "h",
        "r": 7,
        "c": 3
      },
      {
        "type": "v",
        "r": 8,
        "c": 0
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 4
      },
      {
        "type": "h",
        "r": 5,
        "c": 8
      },
      {
        "type": "h",
        "r": 6,
        "c": 7
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        0,
        1,
        1,
        0,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        0,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "futakuchi",
      "r": 6,
      "c": 3,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          2,
          4
        ],
        "b": [
          2,
          8
        ],
        "same": false
      },
      {
        "a": [
          6,
          5
        ],
        "b": [
          6,
          8
        ],
        "same": true
      }
    ],
    "catLine": "「二口女後面那張嘴比較會吃！她那一橫排，右邊圈的格數要比左邊剛好多 2 格。」",
    "catWinLine": "「頭髮全收進書裡了。這頓飯，進《百鬼錄》慢慢吃吧。」",
    "aftermath": "驛站舊屋重新歸於平靜，前方的松林亮起孤燈。",
    "intro": [
      {
        "speaker": "04:48・鬼門驛站舊屋",
        "text": "破舊驛站裡坐著一名低頭的女子，忽然黑髮如無數毒蛇般狂舞起來，後腦勺裂開一張巨口撲向靈火！"
      }
    ]
  },
  {
    "id": 96,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "深山磨刀的老婦",
    "subtitle": "9×9・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "住在深山的白髮老婦，留迷路的旅人過夜，半夜在廚房磨刀。也有人說，她養大過一位英雄。",
    "rows": 9,
    "cols": 9,
    "cats": [
      [
        4,
        7
      ],
      [
        5,
        4
      ],
      [
        8,
        6
      ],
      [
        6,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 1,
        "val": 0
      },
      {
        "r": 0,
        "c": 2,
        "val": 1
      },
      {
        "r": 0,
        "c": 3,
        "val": 0,
        "liar": true
      },
      {
        "r": 0,
        "c": 5,
        "val": 3
      },
      {
        "r": 0,
        "c": 6,
        "val": 2
      },
      {
        "r": 1,
        "c": 1,
        "val": 1
      },
      {
        "r": 1,
        "c": 8,
        "val": 3
      },
      {
        "r": 2,
        "c": 6,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 0
      },
      {
        "r": 3,
        "c": 3,
        "val": 0
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 7,
        "val": 3,
        "liar": true
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      },
      {
        "r": 4,
        "c": 5,
        "val": 3
      },
      {
        "r": 5,
        "c": 1,
        "val": 1
      },
      {
        "r": 5,
        "c": 2,
        "val": 2
      },
      {
        "r": 5,
        "c": 5,
        "val": 2
      },
      {
        "r": 6,
        "c": 0,
        "val": 1
      },
      {
        "r": 6,
        "c": 2,
        "val": 1
      },
      {
        "r": 7,
        "c": 0,
        "val": 3
      },
      {
        "r": 7,
        "c": 5,
        "val": 1
      },
      {
        "r": 7,
        "c": 6,
        "val": 1
      },
      {
        "r": 7,
        "c": 7,
        "val": 2
      },
      {
        "r": 7,
        "c": 8,
        "val": 1
      },
      {
        "r": 8,
        "c": 2,
        "val": 1
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 9,
        "c": 4
      },
      {
        "type": "v",
        "r": 5,
        "c": 4
      },
      {
        "type": "v",
        "r": 8,
        "c": 4
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 4
      },
      {
        "type": "v",
        "r": 3,
        "c": 1
      },
      {
        "type": "h",
        "r": 2,
        "c": 4
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        1
      ],
      [
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        0,
        1,
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        0,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "yamauba",
      "r": 5,
      "c": 6,
      "w": 2,
      "h": 2
    },
    "links": [
      {
        "a": [
          0,
          0
        ],
        "b": [
          3,
          0
        ],
        "same": true
      }
    ],
    "catLine": "「山姥的刀磨得雪亮！整圈紅線剛好要有 1 段直直走滿 5 格，那就是刀口，其他段都要短一點。」",
    "catWinLine": "「飯還熱著，可惜我們趕著去封山頂那位大王。」",
    "aftermath": "石亭燈火熄滅，前方崖壁忽然泛起紫紅瘴氣。",
    "intro": [
      {
        "speaker": "04:53・天狗松石亭",
        "text": "逢魔霧氣中亮起一盞孤燈，白髮老婦坐在石亭內緩緩磨著菜刀，回頭微笑：「天快亮了，進來歇腳？」"
      }
    ]
  },
  {
    "id": 97,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "毒瘴封山的巨影",
    "subtitle": "9×9・鳥居必經・水流禁止・狐面說謊",
    "lore": "牛頭蜘蛛身的海妖，從浪裡爬上岸，吐出的氣會讓整個村子的人發燒。",
    "rows": 9,
    "cols": 9,
    "cats": [
      [
        8,
        3
      ],
      [
        2,
        2
      ],
      [
        6,
        3
      ],
      [
        6,
        2
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 0,
        "c": 1,
        "val": 1
      },
      {
        "r": 0,
        "c": 6,
        "val": 3
      },
      {
        "r": 0,
        "c": 8,
        "val": 3
      },
      {
        "r": 1,
        "c": 3,
        "val": 1
      },
      {
        "r": 1,
        "c": 4,
        "val": 2
      },
      {
        "r": 2,
        "c": 6,
        "val": 1
      },
      {
        "r": 2,
        "c": 8,
        "val": 2
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 2
      },
      {
        "r": 3,
        "c": 8,
        "val": 1
      },
      {
        "r": 4,
        "c": 2,
        "val": 1
      },
      {
        "r": 4,
        "c": 3,
        "val": 1
      },
      {
        "r": 4,
        "c": 4,
        "val": 3
      },
      {
        "r": 4,
        "c": 6,
        "val": 1
      },
      {
        "r": 4,
        "c": 8,
        "val": 1
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 3,
        "val": 3
      },
      {
        "r": 5,
        "c": 8,
        "val": 0
      },
      {
        "r": 6,
        "c": 0,
        "val": 0,
        "liar": true
      },
      {
        "r": 6,
        "c": 6,
        "val": 0
      },
      {
        "r": 7,
        "c": 0,
        "val": 1
      },
      {
        "r": 7,
        "c": 2,
        "val": 2
      },
      {
        "r": 7,
        "c": 3,
        "val": 1
      },
      {
        "r": 7,
        "c": 8,
        "val": 0
      },
      {
        "r": 8,
        "c": 2,
        "val": 2
      },
      {
        "r": 8,
        "c": 5,
        "val": 1,
        "liar": true
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 0,
        "c": 6
      },
      {
        "type": "v",
        "r": 7,
        "c": 1
      },
      {
        "type": "h",
        "r": 5,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 1
      },
      {
        "type": "v",
        "r": 6,
        "c": 6
      },
      {
        "type": "h",
        "r": 7,
        "c": 1
      }
    ],
    "solution": [
      [
        1,
        1,
        1,
        1,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        1,
        1,
        1
      ],
      [
        1,
        1,
        0,
        0,
        1,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        0,
        1,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        0,
        1,
        0
      ],
      [
        1,
        1,
        0,
        1,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "ushioni",
      "r": 2,
      "c": 0,
      "w": 2,
      "h": 2
    },
    "catLine": "「牛鬼佔 2×2 四格，毒氣重得本貓鼻子都快失靈了！先屏住呼吸，靠鳥居跟水流的邊破開這片瘴氣！」",
    "catWinLine": "「毒瘴散了！再過兩隻就到鬼門最頂端了！」",
    "aftermath": "斷崖風勢轉清，前方殘鐘傳出刺耳鳴響。",
    "intro": [
      {
        "speaker": "04:58・鬼門斷崖",
        "text": "一頭牛頭蜘蛛身的巨怪爬上斷崖石階，吐出的紫紅瘴氣讓整片山松瞬間枯萎，逼近鳥居的去路！"
      }
    ]
  },
  {
    "id": 98,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "焚鐘的赤蛇",
    "subtitle": "9×9・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "被心上人騙了的少女，追到河邊化成大蛇，繞著他藏身的吊鐘，連人帶鐘燒成了灰。",
    "rows": 9,
    "cols": 9,
    "cats": [
      [
        7,
        1
      ],
      [
        3,
        3
      ],
      [
        1,
        3
      ],
      [
        8,
        4
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 0,
        "val": 3
      },
      {
        "r": 0,
        "c": 2,
        "val": 3
      },
      {
        "r": 0,
        "c": 4,
        "val": 3
      },
      {
        "r": 1,
        "c": 1,
        "val": 3
      },
      {
        "r": 1,
        "c": 4,
        "val": 1
      },
      {
        "r": 1,
        "c": 5,
        "val": 1,
        "liar": true
      },
      {
        "r": 1,
        "c": 8,
        "val": 0
      },
      {
        "r": 2,
        "c": 0,
        "val": 2
      },
      {
        "r": 2,
        "c": 3,
        "val": 2
      },
      {
        "r": 3,
        "c": 6,
        "val": 3
      },
      {
        "r": 4,
        "c": 1,
        "val": 1
      },
      {
        "r": 4,
        "c": 3,
        "val": 2
      },
      {
        "r": 4,
        "c": 4,
        "val": 1
      },
      {
        "r": 4,
        "c": 6,
        "val": 1
      },
      {
        "r": 5,
        "c": 0,
        "val": 3
      },
      {
        "r": 5,
        "c": 2,
        "val": 1
      },
      {
        "r": 5,
        "c": 3,
        "val": 0
      },
      {
        "r": 5,
        "c": 8,
        "val": 0
      },
      {
        "r": 6,
        "c": 5,
        "val": 1
      },
      {
        "r": 6,
        "c": 8,
        "val": 0
      },
      {
        "r": 7,
        "c": 3,
        "val": 2
      },
      {
        "r": 7,
        "c": 4,
        "val": 1
      },
      {
        "r": 7,
        "c": 5,
        "val": 2,
        "liar": true
      },
      {
        "r": 7,
        "c": 6,
        "val": 3
      },
      {
        "r": 8,
        "c": 0,
        "val": 2
      },
      {
        "r": 8,
        "c": 2,
        "val": 2
      },
      {
        "r": 8,
        "c": 3,
        "val": 3
      },
      {
        "r": 8,
        "c": 8,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "h",
        "r": 2,
        "c": 5
      },
      {
        "type": "v",
        "r": 0,
        "c": 3
      },
      {
        "type": "v",
        "r": 3,
        "c": 1
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 1,
        "c": 7
      },
      {
        "type": "h",
        "r": 8,
        "c": 5
      },
      {
        "type": "h",
        "r": 4,
        "c": 2
      }
    ],
    "solution": [
      [
        1,
        0,
        1,
        0,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        0,
        1,
        0,
        0,
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        1,
        1,
        1,
        0,
        0
      ],
      [
        0,
        1,
        1,
        1,
        1,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        1,
        0,
        0,
        1,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        0,
        0,
        0,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "kiyohime",
      "r": 6,
      "c": 1,
      "w": 1,
      "h": 1
    },
    "links": [
      {
        "a": [
          2,
          4
        ],
        "b": [
          5,
          4
        ],
        "same": true
      }
    ],
    "catLine": "「清姬的執念連銅鐘都能熔化！火勢太旺了，別讓紅線斷在這裡，一口氣封住這團烈焰！」",
    "catWinLine": "「鐘涼下來了……執念放下了，才能真正解脫啊。」",
    "aftermath": "赤蛇與火光一同退入書頁，黑雲壓頂而來。",
    "intro": [
      {
        "speaker": "05:04・鬼門殘鐘前",
        "text": "山頂鳥居旁的古銅殘鐘被一條燒得通紅的大蛇緊緊纏住！少女的聲音在烈焰裡嘶喊：「沒有人能從這裡過去！」"
      }
    ]
  },
  {
    "id": 99,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "黑雲上的百鬼前奏",
    "subtitle": "9×9・鳥居必經・水流禁止・狐面說謊",
    "lore": "猿面、狸身、虎足、蛇尾，乘著黑雲停在屋頂上，叫聲讓天子夜夜作惡夢。",
    "rows": 9,
    "cols": 9,
    "cats": [
      [
        7,
        6
      ],
      [
        2,
        6
      ],
      [
        7,
        5
      ],
      [
        1,
        8
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 5,
        "val": 0
      },
      {
        "r": 0,
        "c": 6,
        "val": 0
      },
      {
        "r": 1,
        "c": 0,
        "val": 0
      },
      {
        "r": 1,
        "c": 4,
        "val": 3
      },
      {
        "r": 1,
        "c": 5,
        "val": 2
      },
      {
        "r": 1,
        "c": 7,
        "val": 3
      },
      {
        "r": 2,
        "c": 0,
        "val": 3,
        "liar": true
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 3,
        "c": 0,
        "val": 0
      },
      {
        "r": 3,
        "c": 4,
        "val": 2
      },
      {
        "r": 3,
        "c": 8,
        "val": 2
      },
      {
        "r": 4,
        "c": 0,
        "val": 1
      },
      {
        "r": 4,
        "c": 1,
        "val": 0
      },
      {
        "r": 4,
        "c": 2,
        "val": 2
      },
      {
        "r": 4,
        "c": 6,
        "val": 3
      },
      {
        "r": 4,
        "c": 8,
        "val": 3
      },
      {
        "r": 5,
        "c": 6,
        "val": 1
      },
      {
        "r": 7,
        "c": 0,
        "val": 3
      },
      {
        "r": 7,
        "c": 2,
        "val": 3
      },
      {
        "r": 7,
        "c": 8,
        "val": 2
      },
      {
        "r": 8,
        "c": 0,
        "val": 0,
        "liar": true
      },
      {
        "r": 8,
        "c": 2,
        "val": 2
      },
      {
        "r": 8,
        "c": 3,
        "val": 2
      },
      {
        "r": 8,
        "c": 4,
        "val": 1
      },
      {
        "r": 8,
        "c": 5,
        "val": 2
      },
      {
        "r": 8,
        "c": 6,
        "val": 2
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 8
      },
      {
        "type": "v",
        "r": 6,
        "c": 7
      },
      {
        "type": "v",
        "r": 1,
        "c": 5
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 3,
        "c": 6
      },
      {
        "type": "v",
        "r": 0,
        "c": 8
      },
      {
        "type": "v",
        "r": 5,
        "c": 4
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        1,
        0
      ],
      [
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        1,
        1
      ],
      [
        0,
        0,
        0,
        1,
        1,
        1,
        0,
        1,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        1
      ],
      [
        1,
        1,
        1,
        1,
        0,
        0,
        1,
        0,
        1
      ],
      [
        0,
        1,
        0,
        1,
        1,
        0,
        0,
        0,
        0
      ],
      [
        1,
        1,
        0,
        1,
        1,
        1,
        1,
        1,
        1
      ]
    ],
    "yokai": {
      "id": "nue",
      "r": 4,
      "c": 3,
      "w": 2,
      "h": 2
    },
    "catLine": "「是傳說怪鳥『鵺』！猿、狸、虎、蛇四樣拼成的，所以牠上、下、左、右圈的格數都不能一樣。劈開黑雲，後面就是大嶽丸了！」",
    "catWinLine": "「黑雲散開了！……主人，最後一戰了。準備好了嗎？」",
    "aftermath": "05:18 鳥居盡頭的迷霧徹底裂開，三柄神通魔劍插在石階正中閃耀寒光。",
    "intro": [
      {
        "speaker": "05:12・山頂鳥居前",
        "text": "鳥居橫樑上停著一團翻滾的黑雲，猿面、狸身、虎足、蛇尾的怪鳥發出劃破黎明前的尖嘯，百鬼夜行最後防線現身！"
      }
    ]
  },
  {
    "id": 100,
    "chapter": 10,
    "chapterTitle": "卷十・百鬼大妖",
    "title": "大妖封印・大嶽丸",
    "subtitle": "10×10・鳥居必經・水流禁止・狐面說謊・紅繩結緣",
    "lore": "鈴鹿山的傳說鬼神，身後懸浮三口神通魔劍，能召來黑雲與金雷護體。",
    "rows": 10,
    "cols": 10,
    "cats": [
      [
        1,
        4
      ],
      [
        4,
        5
      ],
      [
        8,
        1
      ],
      [
        6,
        5
      ]
    ],
    "clues": [
      {
        "r": 0,
        "c": 4,
        "val": 0
      },
      {
        "r": 1,
        "c": 0,
        "val": 0
      },
      {
        "r": 1,
        "c": 2,
        "val": 0
      },
      {
        "r": 1,
        "c": 3,
        "val": 0
      },
      {
        "r": 1,
        "c": 8,
        "val": 0
      },
      {
        "r": 1,
        "c": 9,
        "val": 0
      },
      {
        "r": 2,
        "c": 3,
        "val": 0
      },
      {
        "r": 2,
        "c": 4,
        "val": 1
      },
      {
        "r": 2,
        "c": 5,
        "val": 2
      },
      {
        "r": 3,
        "c": 1,
        "val": 1
      },
      {
        "r": 3,
        "c": 2,
        "val": 2
      },
      {
        "r": 3,
        "c": 8,
        "val": 0
      },
      {
        "r": 4,
        "c": 6,
        "val": 3,
        "liar": true
      },
      {
        "r": 5,
        "c": 1,
        "val": 3
      },
      {
        "r": 5,
        "c": 6,
        "val": 1
      },
      {
        "r": 5,
        "c": 7,
        "val": 2
      },
      {
        "r": 5,
        "c": 9,
        "val": 0
      },
      {
        "r": 6,
        "c": 7,
        "val": 2
      },
      {
        "r": 7,
        "c": 1,
        "val": 1
      },
      {
        "r": 7,
        "c": 3,
        "val": 0,
        "liar": true
      },
      {
        "r": 7,
        "c": 5,
        "val": 2
      },
      {
        "r": 8,
        "c": 0,
        "val": 2
      },
      {
        "r": 8,
        "c": 3,
        "val": 1
      },
      {
        "r": 8,
        "c": 6,
        "val": 1
      },
      {
        "r": 8,
        "c": 7,
        "val": 0
      },
      {
        "r": 8,
        "c": 9,
        "val": 2
      },
      {
        "r": 9,
        "c": 0,
        "val": 3
      },
      {
        "r": 9,
        "c": 2,
        "val": 1
      },
      {
        "r": 9,
        "c": 5,
        "val": 2
      },
      {
        "r": 9,
        "c": 9,
        "val": 0
      }
    ],
    "fixedEdges": [
      {
        "type": "v",
        "r": 4,
        "c": 6
      },
      {
        "type": "h",
        "r": 6,
        "c": 5
      },
      {
        "type": "v",
        "r": 8,
        "c": 2
      }
    ],
    "blockedEdges": [
      {
        "type": "v",
        "r": 5,
        "c": 4
      },
      {
        "type": "v",
        "r": 0,
        "c": 3
      },
      {
        "type": "h",
        "r": 2,
        "c": 3
      }
    ],
    "solution": [
      [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        0,
        0,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        0
      ],
      [
        1,
        0,
        1,
        1,
        1,
        0,
        1,
        1,
        0,
        0
      ],
      [
        1,
        0,
        0,
        0,
        1,
        0,
        1,
        1,
        1,
        1
      ],
      [
        0,
        0,
        1,
        1,
        1,
        0,
        1,
        1,
        1,
        0
      ],
      [
        1,
        1,
        1,
        1,
        1,
        0,
        1,
        1,
        0,
        0
      ]
    ],
    "yokai": {
      "id": "otakemaru",
      "r": 4,
      "c": 2,
      "w": 3,
      "h": 3
    },
    "links": [
      {
        "a": [
          3,
          6
        ],
        "b": [
          6,
          6
        ],
        "same": true
      }
    ],
    "catLine": "「最後一頁，10×10！三面都是紅線的格子就是劍尖。三明劍只有三把，所以整個結界剛好要有三個劍尖。把九十九話學到的本事全拿出來，跟我一起封住他！」",
    "catWinLine": "「……三劍折鋒！鈴鹿山靜下來了，天也亮了！主人，我們做到了！」",
    "aftermath": "05:30 三把三明劍一把接一把掉在石階上，再也沒有浮起來。",
    "intro": [
      {
        "speaker": "05:20・大江山山頂鳥居",
        "text": "鳥居盡頭站著身披黑雲的鈴鹿山鬼神，三柄寒光閃爍的三明劍懸浮身後，整座山的靈氣都在劇烈震盪！"
      }
    ]
  }
];

  root.STORY_DATA = STORY_DATA;
  root.YOKAI_VOLUMES = YOKAI_VOLUMES;
  root.YOKAI_CATALOG = YOKAI_CATALOG;
  root.KEKKAI_LEVELS = KEKKAI_LEVELS;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { STORY_DATA, YOKAI_VOLUMES, YOKAI_CATALOG, KEKKAI_LEVELS };
  }
})(typeof window !== 'undefined' ? window : globalThis);
