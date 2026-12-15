// 聖杯・水（Cups）14 案與 42 個結局（E113 - E154）
// 依附於 cases.js 的 CASES / ENDINGS / TAROT_DECK 之上

const CUPS_ENDINGS = {
  E113: {
    id: "E113",
    tier: "upright",
    title: "正位・柵欄外的手",
    subtitle: "退回步道，留下被笑掃興的背影",
    cause: "在眾人圍觀下選擇收手，忍受「都翻上去了還縮回來」的起鬨聲。",
    summary: "你把廣角手機伸向空中喬出完美借位，看起來就像手掌正貼在雄獅頭頂上。照片發出去瞬間騙到上百個讚，朋友還以為你真有膽摸到獅子。",
    survival: "倖存（損失面子）",
    lesson: "動物園的雙層護欄之間不是緩衝區，而是掠食者視線裡最容易被鎖定的距離。"
  },
  E114: {
    id: "E114",
    tier: "upright",
    title: "正位・遠焦鏡頭的距離",
    subtitle: "隔著安全線拍完照，接受沒有近距特寫的遺憾",
    cause: "沒有跨過第二道警戒線，只用長焦鏡頭交差。",
    summary: "你退回步道切到 10 倍長焦鏡頭抓拍獅子打呵欠的特寫，畫面震撼到朋友直接閉嘴，當晚你完整走出園區大門。",
    survival: "倖存（構圖平庸）",
    lesson: "畫面可以靠裁切放大，有些距離一旦縮短就沒有第二次對焦的機會。"
  },
  E115: {
    id: "E115",
    tier: "reversed",
    title: "逆位・獅群的午茶",
    subtitle: "獅子根本沒睡著",
    cause: "無視雙層護欄與警告牌，翻入猛獸展示區試圖觸摸或投餵。",
    summary: "他翻過鐵網，剛站穩、舉起手機，獅子不到兩秒就衝到面前。他當場死亡。",
    survival: "當場罹難（猛獸區襲擊）",
    lesson: "看似慵懶的頂級掠食者並不是沒有動靜，牠們只是在等獵物自己走進射程。"
  },

  E116: {
    id: "E116",
    tier: "upright",
    title: "正位・岸邊的汗水",
    subtitle: "忍住暑熱留在木棧道，看著河面自嘲",
    cause: "頂著 37 度高溫與友人嘲笑，仍決定不踏入濁水。",
    summary: "你把「小心鱷魚」木牌拍下來發限動，接著把飲料賭注推給最愛吹牛的朋友。不到半小時兩條短吻鱷從蘆葦叢滑進河裡，沒人敢再提誰先跳下水。",
    survival: "倖存（悶熱白跑一趟）",
    lesson: "警告牌不會因為今天水面上看起來風平浪靜就自動失效。"
  },
  E117: {
    id: "E117",
    tier: "upright",
    title: "正位・踩到泥濘就折返",
    subtitle: "在淺灘邊緣停住腳步，狼狽爬回岸上",
    cause: "水剛淹到腳踝就察覺水面波紋異常，立刻抽身。",
    summary: "你大喊一聲「有浮木在逆流游泳！」接著連拖鞋都不要直接飛奔上岸。渾身泥巴雖然搞笑，至少兩條腿都還在。",
    survival: "倖存（遺失拖鞋一雙）",
    lesson: "伏擊型掠食者最擅長的偽裝，就是讓整條河看起來像沒有任何危險。"
  },
  E118: {
    id: "E118",
    tier: "reversed",
    title: "逆位・濁水下的翻滾",
    subtitle: "警告牌沒有過期",
    cause: "把水域警告牌當成多餘的免責聲明，直接游向河心。",
    summary: "他喊了一聲「這裡根本沒有鱷魚」，就跳進河心。混濁的水面下，鱷魚早就等著。他當場死亡。",
    survival: "當場罹難（水下咬擊溺斃）",
    lesson: "越是混濁平靜的熱帶水域，水底越常藏著你看不見的齒列。"
  },

  E119: {
    id: "E119",
    tier: "upright",
    title: "正位・放回木箱的響尾聲",
    subtitle: "把手從蛇籠抽回，承擔「花錢來看卻不敢碰」的虧損",
    cause: "聽到尾端連續響聲後停止伸手，放棄零距離合照。",
    summary: "你站兩步外比了個讚拍完合照並配上「尊重野生動物・保持兩公尺社交距離」發文，既保住手指又順便賺了一波環保好感。",
    survival: "倖存（自拍計畫取消）",
    lesson: "響尾蛇尾端的節響不是舞台音效，那是牠給你的最後一次退場通知。"
  },
  E120: {
    id: "E120",
    tier: "upright",
    title: "正位・兩公尺外的構圖",
    subtitle: "退到安全射程外拍攝，只得到一張模糊側影",
    cause: "發現毒蛇盤起身軀成 S 形後立刻後退。",
    summary: "你看牠頸部縮成 S 形直接往後跳進沙地，順便大喊「牠剛剛想偷親我！」雖然摔得滿身沙子逗樂全場，卻避開了不到半秒的毒牙突刺。",
    survival: "倖存（褲子磨破、出糗）",
    lesson: "蛇類的攻擊距離往往超過牠體長的一半，借位只要算錯十公分就是實擊。"
  },
  E121: {
    id: "E121",
    tier: "reversed",
    title: "逆位・毒牙上的唇印",
    subtitle: "蛇沒有看鏡頭",
    cause: "在起鬨與鏡頭前試圖徒手抓蛇並貼臉自拍。",
    summary: "他捏著蛇頭，湊上去等朋友按快門。蛇在他手裡一扭，咬中他的臉。送醫後不治。",
    survival: "送醫不治（毒液中毒）",
    lesson: "野生毒蛇從來不配合人類的鏡頭節奏，牠的本能只有反擊。"
  },

  E122: {
    id: "E122",
    tier: "upright",
    title: "正位・月台邊的嘔吐",
    subtitle: "在最後幾十公尺跳離枕木，跌進碎石堆裡",
    cause: "聽到氣笛與鐵軌震動後放棄賭氣，滾出淨空區。",
    summary: "汽笛響起那秒你直接側撲進碎石堆大喊「戰術閃避，賭金算平手！」列車強風把外套掀翻過頭頂，膝蓋擦傷但雙腿完好。",
    survival: "倖存（輕傷、輸掉賭金）",
    lesson: "時速上百公里的列車煞車距離以數百公尺計算，鐵軌上沒有「誰先閃」的公平對決。"
  },
  E123: {
    id: "E123",
    tier: "upright",
    title: "正位・承認認輸的酒杯",
    subtitle: "還沒等車頭出現就走下路基，承受整晚嘲弄",
    cause: "在朋友倒數起鬨前先一步退出鐵道，拒絕比膽量。",
    summary: "你把空啤酒罐擺在鐵軌中央宣布「讓鐵罐替我跟火車比膽量」，幾分鐘後列車把鋁罐壓成一張紙片，朋友看著那塊鋁箔瞬間酒醒一半。",
    survival: "倖存（社交名聲受損）",
    lesson: "酒精會放大勇氣與判斷力的落差，但從來不會幫你加快逃跑的速度。"
  },
  E124: {
    id: "E124",
    tier: "reversed",
    title: "逆位・頭燈裡的對峙",
    subtitle: "他晚了一步",
    cause: "在酒精與賭局驅使下硬撐到最後一秒才想側身閃開。",
    summary: "他想再撐三秒就贏了。喝了酒的腳沒有跟上，火車先到了。他當場死亡。",
    survival: "當場罹難（列車撞擊）",
    lesson: "在數千噸重的鋼鐵面前，人類的膽量連減速一毫秒都做不到。"
  },

  E125: {
    id: "E125",
    tier: "upright",
    title: "正位・枯水期的石階",
    subtitle: "先拿長竹竿探測水深，打消跳水念頭",
    cause: "用樹枝探底發現水深不到腰部，決定沿石階走下去。",
    summary: "你從九公尺高岩壁先丟了一顆大石頭下去當探測器，只聽見「咚」一聲悶響——水面下一公尺半就撞到堅硬岩塊，全場瞬間安靜。",
    survival: "倖存（掃了大家的興）",
    lesson: "混濁水域看不見底並不代表很深，往往只是把暗礁藏得剛剛好。"
  },
  E126: {
    id: "E126",
    tier: "upright",
    title: "正位・改從淺灘入水",
    subtitle: "放棄從十公尺岩壁躍下，只泡了半身潭水",
    cause: "站在崖邊猶豫時注意到水色發白，決定走旁邊緩坡。",
    summary: "你優雅改走旁邊緩坡進水，擺出地質專家的嚴肅臉勸退大家。等走進淺灘一摸，水底果然全是去年颱風沖下來的尖銳水泥塊。",
    survival: "倖存（被貼上膽小標籤）",
    lesson: "每一次沒有事前探勘的跳水，都是拿頸椎當探測棒。"
  },
  E127: {
    id: "E127",
    tier: "reversed",
    title: "逆位・不見底的暗礁",
    subtitle: "潭裡有一塊石頭",
    cause: "未經探水深淺即從高處助跑跳水。",
    summary: "他姿勢漂亮地入水。水面下一公尺半，躺著一塊被泥沙蓋住的大石頭。他沒有再浮上來。",
    survival: "當場罹難（撞擊岩石溺斃）",
    lesson: "水面反射的是天空的顏色，不是水底的深度。"
  },

  E128: {
    id: "E128",
    tier: "upright",
    title: "正位・陽台欄杆內的啤酒",
    subtitle: "把腳收回陽台，認賠這場派對的瘋狂賭注",
    cause: "在朋友架起手機準備錄影時臨時煞車，不願從四樓往下跳。",
    summary: "你抱來一顆大西瓜從四樓陽台往下丟：「如果西瓜沒碎我就跳！」只見西瓜偏出充氣池半公尺在磁磚上砸成紅泥，底下二十人瞬間鴉雀無聲。",
    survival: "倖存（派對笑柄）",
    lesson: "從四層樓高看下去，目標永遠比物理拋物線容許的誤差更小。"
  },
  E129: {
    id: "E129",
    tier: "upright",
    title: "正位・改走樓梯下樓",
    subtitle: "跨出欄杆前改口說先去拿救生圈，藉機溜下樓",
    cause: "體感風勢與距離後臨陣退縮，選擇走樓梯到一樓。",
    summary: "你趁大家倒數時喊一聲「我去拿件酷泳褲」，接著神不知鬼不覺沿樓梯下到一樓、直接坐進水深只到小腿的充氣池裡裝傻，保住一命。",
    survival: "倖存（被噓到不行）",
    lesson: "高度帶來的重力加速度，不會因為底下放了塑膠氣墊就對你手下留情。"
  },
  E130: {
    id: "E130",
    tier: "reversed",
    title: "逆位・塑膠邊緣之外",
    subtitle: "偏了半公尺",
    cause: "高估空中控制身體的能力，直接從四樓跳水。",
    summary: "他在歡呼聲中跳下去，落點偏了半公尺。他沒有落進泳池，落在旁邊的水泥地上。他當場死亡。",
    survival: "當場罹難（高處墜落重創）",
    lesson: "充氣泳池的水深與緩衝力，連二樓的衝擊力都吸不住，更別說四樓。"
  },

  E131: {
    id: "E131",
    tier: "upright",
    title: "正位・放棄的手機與報廢費",
    subtitle: "忍痛盯著深坑，寧願花錢買新機與補辦資料",
    cause: "聞到刺鼻腐敗氣味後立刻退開，沒有攀入地下槽。",
    summary: "你蓋回人孔蓋宣布「恭喜它正式成為沼氣生態系的一員」，隔天直接去買新手機。資料雖然飛了，人孔底下的硫化氫沒有機會奪走呼吸。",
    survival: "倖存（損失手機與資料）",
    lesson: "手機裡的資料可以花錢重建，無氧沼氣槽裡的意識只有幾秒鐘的期限。"
  },
  E132: {
    id: "E132",
    tier: "upright",
    title: "正位・叫來專業清運車",
    subtitle: "守在人孔蓋外等水肥車抽乾，花掉一筆冤枉錢",
    cause: "沒有自行爬入狹窄槽體，花錢請專業人員處理。",
    summary: "你先用釣線綁磁鐵當地下娃娃機試撈兩下撈不到，乖乖花錢叫來專業清運車。師傅的氣體偵測儀一放下去就狂叫，鄰居看得冷汗直流。",
    survival: "倖存（花費清運費、手機報銷）",
    lesson: "密閉化糞池看不見的不是髒污，而是比溺水更快奪命的無色毒氣。"
  },
  E133: {
    id: "E133",
    tier: "reversed",
    title: "逆位・深井裡的靜默",
    subtitle: "一口氣不夠用",
    cause: "憋氣不足且未通風即攀入密閉沼氣槽。",
    summary: "他才爬到一半，池裡的毒氣就讓他昏了過去，掉進池底。趕來救他的家人也差點送命。",
    survival: "當場罹難（沼氣中毒與窒息）",
    lesson: "密閉地下槽的毒氣會讓人在來不及喊救命前就失去肌力。"
  },

  E134: {
    id: "E134",
    tier: "upright",
    title: "正位・倒進水槽的藍水",
    subtitle: "聞到怪味立刻吐掉並整瓶倒掉，浪費了一瓶飲料錢",
    cause: "在還沒吞下肚前察覺氣味不對，直接吐出漱口。",
    summary: "你聞到那股詭異的甜膩味後當機立斷全倒進水槽，寧可多走兩百步去超商買真運動飲料，沒拿自己的腎臟去賭過期藍水。",
    survival: "倖存（口渴多跑一趟）",
    lesson: "分裝進飲料瓶裡的工業溶劑，從來不會在標籤上提醒你它有多甜。"
  },
  E135: {
    id: "E135",
    tier: "upright",
    title: "正位・急診室的洗胃管",
    subtitle: "喝下一小口察覺異常後馬上就醫，忍受整夜痛苦治療",
    cause: "發現味道甜得不自然且帶有黏稠感，立刻帶著原瓶衝急診。",
    summary: "你一口吐掉並立刻把原瓶藍水帶去急診室：「醫生，我剛跟防凍劑親密接觸」，省去繁瑣問診流程並及時打了解毒劑保住腎臟。",
    survival: "倖存（洗胃住院一晚）",
    lesson: "乙二醇在體內代謝後才會變成致命結晶，拖延半天往往就來不及了。"
  },
  E136: {
    id: "E136",
    tier: "reversed",
    title: "逆位・甜味的藍色飲料",
    subtitle: "那瓶不是飲料",
    cause: "未確認瓶內液體來源，將乙二醇當成補水飲料暢飲。",
    summary: "瓶子裡裝的是汽車防凍劑。幾小時後他開始嘔吐，接著腎衰竭，沒有救回來。",
    survival: "器官衰竭不治（乙二醇中毒）",
    lesson: "工業防凍劑之所以危險，正是因為它嚐起來甜得像糖漿。"
  },

  E137: {
    id: "E137",
    tier: "upright",
    title: "正位・眼睜睜看著保險桿",
    subtitle: "跳開斜坡讓車滑進水溝，承擔高額拖吊與維修費",
    cause: "在車身加速滑動時放棄徒手阻擋，退到路旁。",
    summary: "你往旁邊草皮一閃讓保險桿去跟社區花圃談判：「保險公司每年收這麼多錢，今天終於派上用場」，心痛修車費但雙腿完整。",
    survival: "倖存（車輛受損、賠償花圃）",
    lesson: "一輛滑動中的汽車動能不是雙手能抵消的，鐵皮凹了可以鈑金，骨頭碎了不行。"
  },
  E138: {
    id: "E138",
    tier: "upright",
    title: "正位・追著車門拉手煞車",
    subtitle: "沒有擋在車前方，而是冒險摔在柏油路上保命",
    cause: "想伸手拉開駕駛座門卻被帶倒，順勢滾開輪胎路徑。",
    summary: "你放棄當人肉墊木，抓起路邊大石頭往後輪底下一塞再滾開閃避，車子卡住後只有輕微擦傷，沒被捲入車底。",
    survival: "倖存（皮肉擦傷、車體刮傷）",
    lesson: "只要沒有站在斜坡下方那條直線上，一切碰撞都還有退路。"
  },
  E139: {
    id: "E139",
    tier: "reversed",
    title: "逆位・斜坡上的肉盾",
    subtitle: "車子停了，停在他身上",
    cause: "試圖以雙手與肩膀頂住重達一點五噸的滑動休旅車。",
    summary: "他只想著別撞壞保險桿。一點五噸的車沒有慢下來，把他壓在車尾和牆中間。他當場死亡。",
    survival: "當場罹難（重物夾擊內出血）",
    lesson: "人類對愛車的捨不得，常常讓人忘記自己比車身脆弱得多。"
  },

  E140: {
    id: "E140",
    tier: "upright",
    title: "正位・防波堤內的雨衣",
    subtitle: "退回堤防內側的馬路，拍不到激浪鏡頭",
    cause: "聽見海巡廣播與浪擊聲後離開消波塊區。",
    summary: "你躲在堤防水泥牆內側把自拍棒伸出去拍大浪，影片傳上網只有壯觀浪花完全看不出你其實安全待在牆後，穩穩當了一回一級演員。",
    survival: "倖存（影片畫面平淡）",
    lesson: "消波塊的縫隙設計是用來消耗海浪能量的，不是給攝影師當腳架的。"
  },
  E141: {
    id: "E141",
    tier: "upright",
    title: "正位・濕透鏡頭的折返",
    subtitle: "剛踏上第一層消波塊就被浪花潑醒，連忙爬回岸上",
    cause: "感覺腳下青苔滑溜與長浪湧近，立刻撤回堤頂。",
    summary: "浪霧一潑上鏡頭你立刻手腳並用爬回安全區宣布「今日直播素材夠震撼了，下播！」下一波越堤巨浪直接蓋過你剛才站的位置。",
    survival: "倖存（全身濕透、器材進水）",
    lesson: "颱風天最致命的不是每一道看得見的浪，而是週期更長、突然疊加的瘋狗浪。"
  },
  E142: {
    id: "E142",
    tier: "reversed",
    title: "逆位・消波塊的縫隙",
    subtitle: "大浪在他背後",
    cause: "無視封鎖線與長浪預警，站上濕滑消波塊頂端迎浪自拍。",
    summary: "他對著鏡頭喊：「這浪太狂了！」背後一道比海堤高兩倍的浪打下來，把他捲進海裡。他沒有再浮上來。",
    survival: "當場罹難（捲入海浪溺斃）",
    lesson: "大自然從來不會為了讓你的畫面更壯觀而控制浪高。"
  },

  E143: {
    id: "E143",
    tier: "upright",
    title: "正位・留在冰川導覽線內",
    subtitle: "聽從嚮導收起相機，看著別組人拍完對岸風景",
    cause: "在雪橋邊緣停步，遵守安全繩距限制。",
    summary: "你舉高相機用遠距長焦拉近拍完對岸藍冰壁：「修圖軟體拉一下亮度一樣藍！」不用跨過懸空薄雪橋一樣交出大片。",
    survival: "倖存（錯過對岸構圖）",
    lesson: "冰川表面的積雪常常是一層懸空的薄蓋，下面什麼都沒有。"
  },
  E144: {
    id: "E144",
    tier: "upright",
    title: "正位・冰爪卡在邊緣的警告",
    subtitle: "剛踩出第一步雪層就下陷，立刻往後撲倒保命",
    cause: "感受到雪橋鬆動塌陷，迅速把重心壓回實冰面。",
    summary: "腳下白雪一沉那秒你立刻往後撲倒在實冰上，笑稱「剛才是在幫大家測試雪橋承重力」，雖然被嚮導罵翻卻保住一命。",
    survival: "倖存（遭嚮導斥責、驚魂未定）",
    lesson: "雪橋能承受的重量永遠不是用眼睛看得出來的。"
  },
  E145: {
    id: "E145",
    tier: "reversed",
    title: "逆位・萬年冰縫的回音",
    subtitle: "雪底下是空的",
    cause: "未綁安全繩即試圖跨過偽裝在雪層下的冰河裂縫。",
    summary: "他踩上對面的雪，整片雪就垮了。底下是三十公尺深的冰河裂縫，而他沒有綁安全繩。",
    survival: "當場罹難（失溫與墜落創傷）",
    lesson: "在冰川上，看起來最平坦的那塊雪地，底下往往正對著最深的裂谷。"
  },

  E146: {
    id: "E146",
    tier: "upright",
    title: "正位・車窗裡的遠景",
    subtitle: "把車門重新鎖上，隔著車窗拍一張普通照片",
    cause: "遵守國家公園與安全距離規定，不下車靠近野牛。",
    summary: "你降下駕駛座車窗半截架好手機倒數，隔著鋼板與車門和九百公斤野牛同框自拍，安全度與畫面感一次兼顧。",
    survival: "倖存（照片有車窗反光）",
    lesson: "野牛看起來像溫馴的巨型牛隻，其實牠們的衝刺速度比奧運短跑選手還快。"
  },
  E147: {
    id: "E147",
    tier: "upright",
    title: "正位・退回汽車引擎蓋後",
    subtitle: "發現野牛抬頭瞪視後立刻跑回車內",
    cause: "察覺野牛停止吃草並轉向自己，迅速退回車門內。",
    summary: "看見野牛跺蹄瞬間你立刻啟動戰術撤退衝回車內鎖門：「剛才那是野牛的送客禮！」下一秒野牛就撞凹了旁邊的木樁。",
    survival: "倖存（驚險逃脫、遭遊客嘲笑）",
    lesson: "草食性巨獸不需要把你當成食物才會攻擊你，牠只是覺得你站得太近了。"
  },
  E148: {
    id: "E148",
    tier: "reversed",
    title: "逆位・九百公斤的衝撞",
    subtitle: "野牛衝進了鏡頭",
    cause: "闖入警戒距離內背對野牛擺姿勢合照。",
    summary: "他蹲著調整角度，還比了個讚。不到兩秒，九百公斤的野牛就把他頂上半空。他傷重不治。",
    survival: "傷重不治（遭野牛頂撞踐踏）",
    lesson: "在野生動物的世界裡，把背轉向一頭九百公斤的公牛從來不是什麼友善的訊號。"
  },

  E149: {
    id: "E149",
    tier: "upright",
    title: "正位・結冰岸邊的認輸",
    subtitle: "脫了鞋踩到冰水就穿回羽絨衣，認賠這場賭注",
    cause: "在酒桌起鬨下走到河邊，感覺刺骨寒意後放棄下水。",
    summary: "你只把大腳趾伸進冰水一秒就縮回穿羽絨衣：「經科學實測這水溫會嚴重縮水，今晚酒錢我請客！」花點小錢保住體溫與尊嚴。",
    survival: "倖存（認賠請客、被笑一整晚）",
    lesson: "冰水奪走核心體溫的速度是空氣的二十五倍，肌肉僵硬只要兩分鐘。"
  },
  E150: {
    id: "E150",
    tier: "upright",
    title: "正位・剛過膝蓋就爬上岸",
    subtitle: "下水三秒發現無法呼吸，狼狽爬回冰岸",
    cause: "剛走進河裡就觸發冷休克喘息反應，立刻回頭。",
    summary: "水剛淹過膝蓋觸發冷休克喘息，你立刻轉身大喊「水底有食人魚！」狼狽爬回冰岸，用荒謬藉口瞬間終止這場賭約。",
    survival: "倖存（輕微凍傷、輸掉賭金）",
    lesson: "冷休克反應會讓人在毫無心理準備下強制吸氣，這在冰河裡等同於直接嗆水。"
  },
  E151: {
    id: "E151",
    tier: "reversed",
    title: "逆位・冰層下的賭約",
    subtitle: "游到一半就停了",
    cause: "在寒冬高估體能與酒精帶來的假暖感，執意游向對岸。",
    summary: "前十公尺他還覺得身體發熱。到了河中央，手腳突然不聽使喚，他沉了下去。",
    survival: "當場罹難（失溫抽搐溺斃）",
    lesson: "酒精帶來的體表發熱只是血管擴張的錯覺，進了冰河反而會讓你冷得更快。"
  },

  E152: {
    id: "E152",
    tier: "upright",
    title: "正位・深潛前的海流警報",
    subtitle: "看見直升機低空盤旋便立刻潛回礁岩邊，取消今日潛水",
    cause: "察覺水面異常與消防機具接近，提早浮出撤離海域。",
    summary: "看見消防直升機低空吊著巨大水桶逼近湖灣，你立刻游回礁岩收好裝備：「我可不想成為今日消防空投配重！」",
    survival: "倖存（潛水行程中斷）",
    lesson: "當整個山頭都在燃燒時，附近每一片開闊水域都可能是救火隊的取水點。"
  },
  E153: {
    id: "E153",
    tier: "upright",
    title: "正位・吐掉呼吸器的掙扎",
    subtitle: "在水桶靠近前一秒潛向深處，躲過吸力卻丟了氣瓶配重",
    cause: "在巨大水桶壓頂前緊急下潛並卸除部分裝備。",
    summary: "水桶渦流壓頂前一秒，你狠心卸掉配重往深水湖底猛潛：「蛙鞋送你拿去滅火了！」斷尾求生逃出致命吸力。",
    survival: "倖存（遺失蛙鞋、驚魂未定）",
    lesson: "這則流傳已久的火場奇談提醒著人們：有些意外離奇到連編劇都不敢這樣寫。"
  },
  E154: {
    id: "E154",
    tier: "reversed",
    title: "逆位・樹梢上的潛水服",
    subtitle: "他被載去救火",
    cause: "在火警取水區潛水，遭消防水桶一口氣舀起並投向燃燒森林。",
    summary: "消防直升機來湖裡取水，把他一起撈走，倒進了火場。這是流傳很久的都市傳說，不是真實事故。",
    survival: "當場罹難（高空墜落撞擊樹冠）",
    lesson: "【都市傳說特輯】現實往往比傳說更離奇，但消防水桶的開口其實小於成年人展開的體寬。"
  }
};

const CUPS_CASES = [
  {
    id: "c01_zoo_fence",
    category: "classic",
    tarot: { num: 1, roman: "A", name: "聖杯王牌", suit: "cups", keyword: "溢流之慾" },
    year: "2014",
    location: "猛獸園區・露天獅群區",
    title: "跨過第二道欄杆的手",
    prophecy: "「有些門檻之所以設成兩道，是因為第一道只用來攔住理性。」",
    meta: {
      "場地隔間": "雙層防護欄杆 + 乾燥壕溝",
      "目標距離": "不到 3 公尺的雄獅",
      "現場氣氛": "同行友人已經把手機舉起來了"
    },
    steps: {
      1: {
        title: "摸獅子的賭注",
        ask: "走到第二道鐵網前，他先做了什麼？",
        decoys: ["拿樹枝戳牠屁股，確認是不是真的獅子", "朝牠丟石頭，問牠現在方不方便"],
        truthLabel: "貼上鐵網拍特寫，獅子睡著了不會介意",
        sceneHint: { bg: "courtyard", caption: "猛獸區護欄・友人舉機圍觀", actorX: 0.45, crowdCount: 2 },
        text: "動物園裡，一頭獅子在兩道圍欄後面睡覺。朋友打賭：「摸得到牠，今晚全部我們請！」這位遊客已經翻過第一道圍欄。",
        choices: [
          {
            label: "不想真的進去，退回欄外借位假裝摸到",
            hint: "不用進籠照樣騙讚・贏下這攤買單",
            next: "E113",
            actionHint: { type: "safe" }
          },
          {
            label: "都跨一道了，貼近鐵網拍真的",
            hint: "既然都翻進來了",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "最後一道鐵網",
        ask: "他打算怎麼摸到獅子？",
        decoys: ["從背後偷偷靠近，牠沒看到就不算數", "學母獅子叫，讓牠自己走過來給摸"],
        truthLabel: "翻過去摸一把就走，當作摸一隻大貓",
        sceneHint: { bg: "courtyard", caption: "內側欄杆邊・朋友的手機全在錄影", actorX: 0.56, crowdCount: 2 },
        text: "獅子還在睡，離他不到三公尺，中間只隔一道鐵網。朋友在後面催：「摸一下就好！」",
        choices: [
          {
            label: "認輸退回步道，只用長焦拍一張",
            hint: "遠距抓拍一樣能當限動封面",
            next: "E114",
            actionHint: { type: "safe" }
          },
          {
            label: "都到這了，翻過去碰一下就回來",
            hint: "牠看起來睡得很沉",
            next: "E115",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c02_alligator_swim",
    category: "classic",
    tarot: { num: 2, roman: "II", name: "聖杯二", suit: "cups", keyword: "濁水倒影" },
    year: "2016",
    location: "南方濕地・河畔木棧道",
    title: "平靜河面下的消暑",
    prophecy: "「鏡面越是安靜，底下往往越不想讓你看見動靜。」",
    meta: {
      "現場氣溫": "攝氏 37 度・高濕度",
      "告示牌內容": "禁止游泳：危險鱷魚出沒",
      "同夥狀態": "已經有人在問誰先下水"
    },
    steps: {
      1: {
        title: "立著警告牌的河",
        ask: "看到警告牌之後，他先做了什麼？",
        decoys: ["往河裡丟洋芋片，有鱷魚就會來拿", "把牌子拔掉，這樣就沒有警告了"],
        truthLabel: "走進淺灘泡腳，鱷魚應該不吃腳",
        sceneHint: { bg: "river", caption: "濕地河畔・告示牌立在岸邊", actorX: 0.45, crowdCount: 2 },
        text: "大熱天，一群朋友開車兩小時到河邊玩水。岸上立著「小心鱷魚」的牌子，有人笑說：「這牌子十年前就在了，嚇人的啦！」",
        choices: [
          {
            label: "寧可信那塊木牌，只拍照不下水",
            hint: "把壓力丟回給最愛吹牛的朋友",
            next: "E116",
            actionHint: { type: "safe" }
          },
          {
            label: "先走進淺灘泡泡腳降溫再說",
            hint: "只是腳踝沾水而已",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "朋友在對岸招手",
        ask: "他怎麼到對岸去？",
        decoys: ["抱著浮木漂過去，假裝自己也是木頭", "踩著河底走過去，走路不算游泳"],
        truthLabel: "一頭跳進去游，朋友沒事就代表沒事",
        sceneHint: { bg: "river", caption: "河邊淺灘・朋友在對岸樹蔭招手", actorX: 0.62, crowdCount: 2 },
        text: "河水淹到膝蓋，又涼又舒服。朋友已經游到對岸的樹蔭下，招手要他過去。",
        choices: [
          {
            label: "一個人上岸曬太陽，等他們游回來",
            hint: "管它是不是木頭・先跑先贏",
            next: "E117",
            actionHint: { type: "safe" }
          },
          {
            label: "朋友都游過去了，跟著游到對岸",
            hint: "整條河安靜得很",
            next: "E118",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c03_rattlesnake_selfie",
    category: "classic",
    tarot: { num: 3, roman: "III", name: "聖杯三", suit: "cups", keyword: "狂歡失度" },
    year: "2015",
    location: "荒漠營地・夕陽沙地",
    title: "沙地上的零距離合照",
    prophecy: "「當掌聲替你數拍子時，往往會聽不見另一種節奏。」",
    meta: {
      "動物種類": "野生東部菱背響尾蛇",
      "距離狀態": "不到半公尺",
      "圍觀人數": "5 名營友起鬨錄影"
    },
    steps: {
      1: {
        title: "和響尾蛇合照",
        ask: "他一開始怎麼拍？",
        decoys: ["用樹枝把蛇挑高，幫牠找好看的角度", "趴下來跟蛇對看，先眨眼的人輸"],
        truthLabel: "蹲到蛇旁邊，把牠當成隊友一起入鏡",
        sceneHint: { bg: "courtyard", caption: "沙地營區・眾人圍觀舉機", actorX: 0.45, crowdCount: 3 },
        text: "營地旁的灌木下，盤著一條野生響尾蛇。營友起鬨：「敢跟牠同框自拍，請你一箱啤酒！」",
        choices: [
          {
            label: "站兩公尺外比讚自拍，被笑膽小",
            hint: "遠距拉長焦・畫面一樣夠震撼",
            next: "E119",
            actionHint: { type: "safe" }
          },
          {
            label: "牠好像在曬太陽，蹲近一點拍",
            hint: "只要不碰到牠就好",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "再來一張更猛的",
        ask: "他最後擺了什麼姿勢？",
        decoys: ["把蛇圍在脖子上，晚上剛好有點冷", "抓著尾巴倒吊，順便幫牠量身高"],
        truthLabel: "捏住蛇頭湊上去親，牠又沒說不要",
        sceneHint: { bg: "courtyard", caption: "沙地上・全場等你拍這一張", actorX: 0.55, crowdCount: 3 },
        text: "蛇離他不到半公尺，尾巴沙沙作響。營友又說：「抓住頭的後面，牠就咬不到，影片都這樣抓！」",
        choices: [
          {
            label: "謊稱手機沒電，被笑著走回營地",
            hint: "雖然摔進沙地但戲劇效果滿分",
            next: "E120",
            actionHint: { type: "safe" }
          },
          {
            label: "照影片的方法捏住頭後方合照",
            hint: "全場都在等這張神照",
            next: "E121",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c04_train_chicken",
    category: "classic",
    tarot: { num: 4, roman: "IV", name: "聖杯四", suit: "cups", keyword: "盲目挑釁" },
    year: "2012",
    location: "郊區平交道外・單線鐵軌",
    title: "枕木上的膽量賭局",
    prophecy: "「杯中的烈酒讓人以為世界會讓路，其實鋼鐵從不轉彎。」",
    meta: {
      "酒精狀態": "高度微醺・站姿微晃",
      "賭局金額": "5,000 元",
      "軌道淨空": "兩側碎石斜坡"
    },
    steps: {
      1: {
        title: "鐵軌上的賭局",
        ask: "他怎麼等火車來？",
        decoys: ["躺在枕木上，反正火車底下有空間", "背對火車坐著，看不到就不會怕"],
        truthLabel: "站在鐵軌正中央，讓火車看清楚他是誰",
        sceneHint: { bg: "highway", caption: "深夜鐵軌・遠處傳來隱約震動", actorX: 0.45, crowdCount: 2 },
        text: "幾個朋友喝了三輪啤酒，在鐵路邊打賭五千元：火車來的時候，誰最晚閃開，錢就是誰的。",
        choices: [
          {
            label: "寧可輸錢，放個空啤酒罐上去代打",
            hint: "鐵罐比我扁得更帥氣",
            next: "E123",
            actionHint: { type: "safe" }
          },
          {
            label: "站上鐵軌中央等車燈亮起",
            hint: "腿還很有力，隨時跳得開",
            next: 2,
            actionHint: { type: "brace" }
          }
        ]
      },
      2: {
        title: "車燈亮了",
        ask: "他打算什麼時候閃開？",
        decoys: ["看清楚司機的臉再跳，才有禮貌", "閉上眼睛用聽的，把自己當成蝙蝠"],
        truthLabel: "剩兩百公尺再跳，喝醉時目測最準",
        sceneHint: { bg: "highway", caption: "鐵軌上・朋友在路肩數秒", actorX: 0.55, crowdCount: 2 },
        text: "彎道那頭亮起車燈，汽笛響了一聲。朋友在旁邊幫他數秒：「還早！再撐一下！」",
        choices: [
          {
            label: "現在就閃人，賭金全部輸掉",
            hint: "先退回草坡・賭注等明天再算",
            next: "E122",
            actionHint: { type: "safe" }
          },
          {
            label: "車燈還很小，撐到兩百公尺標再閃",
            hint: "還差兩秒就破紀錄了",
            next: "E124",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "c05_shallow_dive",
    category: "classic",
    tarot: { num: 5, roman: "V", name: "聖杯五", suit: "cups", keyword: "未測之深" },
    year: "2017",
    location: "山區溪谷・瀑布深潭",
    title: "看不見底的青色潭面",
    prophecy: "「水色掩住的不一定是深度，有時只是把堅硬藏得更安靜。」",
    meta: {
      "跳台高度": "約 9 公尺岩壁",
      "水面能見度": "不足 40 公分（混濁）",
      "現場觀眾": "7 名山友等著看後空翻"
    },
    steps: {
      1: {
        title: "瀑布下的深潭",
        ask: "他先做了什麼？",
        decoys: ["站到瀑布頂，讓水流決定什麼時候跳", "叫山友站在潭裡，負責把他接住"],
        truthLabel: "爬上九公尺高的岩台，高一點才有誠意",
        sceneHint: { bg: "cliff", caption: "九公尺岩壁・下方潭水混濁發青", actorX: 0.45, crowdCount: 2 },
        text: "一群山友爬了兩小時的山，走到一座瀑布。潭水是深青色的。大家催他：「聽說夏天常有人在這裡跳水，你示範一下！」",
        choices: [
          {
            label: "不敢賭水深，先丟顆大石頭聽聲音",
            hint: "先讓石頭幫大家測試水底有沒有暗礁",
            next: "E125",
            actionHint: { type: "safe" }
          },
          {
            label: "爬上九公尺岩台看看下面",
            hint: "潭面看起來很寬闊",
            next: 2,
            actionHint: { type: "climb" }
          }
        ]
      },
      2: {
        title: "三、二、一",
        ask: "他用什麼姿勢跳？",
        decoys: ["後空翻讓背先入水，當作免費按摩", "抱住膝蓋當砲彈，把潭水全部炸出來"],
        truthLabel: "助跑三步頭先入水，看起來比較專業",
        sceneHint: { bg: "cliff", caption: "岩壁邊緣・下方岸友舉機倒數", actorX: 0.72, crowdCount: 2 },
        text: "他站在岩台邊緣。底下七個山友舉著手機，開始倒數。",
        choices: [
          {
            label: "改走緩坡下水，被噓整整一分鐘",
            hint: "優雅改路線順便裝成地質專家",
            next: "E126",
            actionHint: { type: "safe" }
          },
          {
            label: "助跑三步，頭先入水比較不痛",
            hint: "以前大家都跳過應該夠深",
            next: "E127",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c06_balcony_pool",
    category: "classic",
    tarot: { num: 6, roman: "VI", name: "聖杯六", suit: "cups", keyword: "童心錯置" },
    year: "2011",
    location: "公寓四樓陽台・中庭充氣泳池",
    title: "從四樓瞄準藍色塑膠圈",
    prophecy: "「把危險看成童年遊戲的代價，就是重力不會配合你的比例尺。」",
    meta: {
      "陽台高度": "約 12 公尺（四樓）",
      "目標尺寸": "直徑 2 公尺充氣泳池",
      "派對氣氛": "底下二十人高喊你的名字"
    },
    steps: {
      1: {
        title: "從四樓跳進泳池",
        ask: "他接受之後，先做了什麼？",
        decoys: ["背上綁一條床單，現在他有降落傘了", "再往上爬到屋頂，四樓顯得不夠帥"],
        truthLabel: "跨到欄杆外瞄準，把自己當成籃球",
        sceneHint: { bg: "roof", caption: "四樓陽台・樓下中庭放著小充氣池", actorX: 0.45, crowdCount: 3 },
        text: "公寓派對喝到一半，有人在中庭擺了一座充氣泳池。大家打賭：「誰敢從四樓跳進去，這輩子喝酒都不用出錢！」",
        choices: [
          {
            label: "心裡沒底，先丟顆西瓜下去試試",
            hint: "先讓西瓜替大家示範自由落體",
            next: "E128",
            actionHint: { type: "safe" }
          },
          {
            label: "跨到陽台欄杆外對準藍色圓圈",
            hint: "站上去試探看看高度",
            next: 2,
            actionHint: { type: "climb" }
          }
        ]
      },
      2: {
        title: "瞄準那個圓圈",
        ask: "他怎麼跳？",
        decoys: ["先套上游泳圈再跳，安全措施做足", "退後助跑衝出去，怕跳得不夠遠"],
        truthLabel: "張開雙手對準中間跳，水會接住他",
        sceneHint: { bg: "roof", caption: "四樓陽台・樓下朋友齊聲倒數", actorX: 0.72, crowdCount: 3 },
        text: "泳池直徑兩公尺，在他腳下十二公尺的地方。樓下的人喊：「水有一公尺深，對準中間就好！」",
        choices: [
          {
            label: "寧可被笑，藉口換泳褲走樓梯下樓",
            hint: "一秒瞬間移動到一樓裝傻",
            next: "E129",
            actionHint: { type: "safe" }
          },
          {
            label: "對準正中間，張開雙手跳下去",
            hint: "全場在倒數了不能漏氣",
            next: "E130",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c07_septic_phone",
    category: "classic",
    tarot: { num: 7, roman: "VII", name: "聖杯七", suit: "cups", keyword: "迷霧幻影" },
    year: "2018",
    location: "老舊巷弄・地下化糞池人孔",
    title: "泥水裡發亮的螢幕",
    prophecy: "「執著於失落之物時，最容易吸進讓人忘記呼吸的空氣。」",
    meta: {
      "槽體深度": "約 3.2 公尺密閉槽",
      "氣體環境": "高濃度硫化氫・無氧",
      "掉落物品": "未備份的工作手機"
    },
    steps: {
      1: {
        title: "手機掉進化糞池",
        ask: "他決定怎麼把手機拿回來？",
        decoys: ["請家人抓住腳，把他倒著放下去", "拿水管一直灌水，等手機自己浮上來"],
        truthLabel: "爬鐵梯下去撿，就當去一趟地下室",
        sceneHint: { bg: "ruins", caption: "地下人孔・一股刺鼻腐臭撲面而來", actorX: 0.45, crowdCount: 1 },
        text: "他的新手機滑進化糞池的檢修孔，裡面的資料都沒有備份。從洞口往下看，螢幕還亮著。",
        choices: [
          {
            label: "臭到反胃，蓋回去直接認賠",
            hint: "舊的不去新的不來・換新機的完美藉口",
            next: "E131",
            actionHint: { type: "safe" }
          },
          {
            label: "鐵梯就在旁邊，下去撿上來",
            hint: "好像只離水面三公尺",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "叫車要三千塊",
        ask: "下去之前，他做了什麼準備？",
        decoys: ["毛巾噴上香水摀住鼻子，以香攻臭", "頭上套個塑膠袋，自備新鮮空氣"],
        truthLabel: "深吸一口氣憋住，十秒就搞定",
        sceneHint: { bg: "ruins", caption: "狹窄鐵梯・手機螢幕還亮著", actorX: 0.56, crowdCount: 1 },
        text: "鄰居說，叫水肥車來要三千塊，還得等到明天。手機就在鐵梯底下，他不想等。",
        choices: [
          {
            label: "綁磁鐵垂釣，不行再花錢叫車",
            hint: "至少不用自己下井吸毒氣",
            next: "E132",
            actionHint: { type: "safe" }
          },
          {
            label: "深吸一口氣憋住，下梯撿了就上來",
            hint: "十秒而已馬上就上來",
            next: "E133",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c08_antifreeze_drink",
    category: "classic",
    tarot: { num: 8, roman: "VIII", name: "聖杯八", suit: "cups", keyword: "偽裝甘泉" },
    year: "2010",
    location: "車庫工作檯・飲料寶特瓶",
    title: "冰涼的藍綠色糖漿",
    prophecy: "「最危險的毒酒從來不苦，它往往甜得讓你捨不得放下杯子。」",
    meta: {
      "液體外觀": "藍綠色清澈液體",
      "真實成分": "乙二醇（汽車防凍劑）",
      "身體狀態": "劇烈運動後極度口渴"
    },
    steps: {
      1: {
        title: "車庫裡的藍色飲料",
        ask: "他先做了什麼？",
        decoys: ["加滿冰塊再喝，冰過就等於消毒", "加一匙鹽再喝，自製電解質水"],
        truthLabel: "先喝一小口，瓶子一樣裡面就一樣",
        sceneHint: { bg: "table", caption: "車庫工作檯・一瓶沒撕標籤的藍綠色飲料", actorX: 0.45, crowdCount: 0 },
        text: "他剛跑完十公里，渴得要命。車庫桌上有半瓶藍綠色液體，裝在他平常喝的運動飲料瓶裡。",
        choices: [
          {
            label: "不確定是誰的，倒掉去超商買",
            hint: "寧可多走兩百步也別喝進工業糖漿",
            next: "E134",
            actionHint: { type: "safe" }
          },
          {
            label: "擰開瓶蓋先喝一小口",
            hint: "這應該就是運動飲料吧",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "味道不太一樣",
        ask: "他接著怎麼做？",
        decoys: ["認定是濃縮的，加水變兩瓶全部喝完", "認定是新口味，喝完還想找哪裡有賣"],
        truthLabel: "認定是糖沉在底下，搖一搖整瓶喝完",
        sceneHint: { bg: "table", caption: "車庫架上・喝了一半的瓶子", actorX: 0.45, crowdCount: 0 },
        text: "喝起來很甜，口感滑滑的，跟平常不太一樣。但他還是很渴。",
        choices: [
          {
            label: "小題大作吐掉，花錢跑一趟急診",
            hint: "帶著原瓶去急診最省溝通時間",
            next: "E135",
            actionHint: { type: "safe" }
          },
          {
            label: "應該只是糖沉底，搖一搖喝完",
            hint: "實在太渴不想浪費",
            next: "E136",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c09_stop_rolling_car",
    category: "classic",
    tarot: { num: 9, roman: "IX", name: "聖杯九", suit: "cups", keyword: "虛妄自負" },
    year: "2019",
    location: "社區斜坡車道・水泥牆前",
    title: "滑向牆面的休旅車",
    prophecy: "「你以為自己在守護擁有的東西，卻忘了自己擋在更重之物的軌跡上。」",
    meta: {
      "車輛重量": "約 1,550 公斤休旅車",
      "斜坡角度": "約 12 度下坡",
      "距離牆面": "不到 4 公尺"
    },
    steps: {
      1: {
        title: "新車自己往後滑",
        ask: "他第一個反應是什麼？",
        decoys: ["把腳伸到輪子底下，當臨時的三角木", "跳上引擎蓋坐好，用體重壓住它"],
        truthLabel: "跑到車尾用雙手頂住，一個人對一點五噸",
        sceneHint: { bg: "highway", caption: "社區斜坡・休旅車正緩緩往後滑", actorX: 0.45, crowdCount: 1 },
        text: "他剛下車，忘了拉手煞車。一點五噸的新車沿著斜坡慢慢往後滑，後面五公尺就是一面牆。",
        choices: [
          {
            label: "心疼新車也閃到草皮，交給保險",
            hint: "讓保險理賠去跟花圃談判",
            next: "E137",
            actionHint: { type: "safe" }
          },
          {
            label: "車還很慢，從車尾雙手頂住",
            hint: "現在速度還不算太快",
            next: 2,
            actionHint: { type: "brace" }
          }
        ]
      },
      2: {
        title: "背後就是牆",
        ask: "車子停不下來，他怎麼辦？",
        decoys: ["坐在地上用兩腳撐，腿比手有力", "脫下外套墊在牆上，免得刮傷車漆"],
        truthLabel: "退到牆邊用肩膀頂，保險桿很貴的",
        sceneHint: { bg: "highway", caption: "斜坡車道・新車正往後滑", actorX: 0.52, crowdCount: 1 },
        text: "他頂著車尾，鞋底一直往後滑，車子沒有停。他背後兩公尺就是牆。",
        choices: [
          {
            label: "鬆手去找石頭，新車撞了就認了",
            hint: "用石頭當墊木比用肩膀聰明",
            next: "E138",
            actionHint: { type: "safe" }
          },
          {
            label: "退到牆前踩穩，用肩膀頂到它停",
            hint: "絕對不能讓新車撞牆",
            next: "E139",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "c10_typhoon_wave",
    category: "classic",
    tarot: { num: 10, roman: "X", name: "聖杯十", suit: "cups", keyword: "滿溢潰堤" },
    year: "2016",
    location: "東海岸防波堤・消波塊頂端",
    title: "颱風天的十公尺巨浪",
    prophecy: "「站在群浪聚首的地方舉杯，海從來不替任何人留座位。」",
    meta: {
      "海象狀態": "強颱外圍・長浪高 6 公尺",
      "腳下表面": "濕滑青苔混凝土消波塊",
      "同行裝備": "自拍棒與運動相機"
    },
    steps: {
      1: {
        title: "颱風天去拍浪",
        ask: "為了拍到大浪，他站到哪裡？",
        decoys: ["爬上路燈桿，叫颱風幫忙扶好", "走到階梯最下面，跟海浪當面談"],
        truthLabel: "踩上海堤外的消波塊，搖滾區第一排",
        sceneHint: { bg: "storm", caption: "海岸防波堤・浪花飛濺過堤頂", actorX: 0.45, crowdCount: 2 },
        text: "強烈颱風的外圍，他和朋友騎了四十分鐘機車到海堤拍浪。岸巡廣播請大家離開，朋友說：「拍兩秒就走！」",
        choices: [
          {
            label: "聽了廣播心裡發毛，躲牆後伸自拍棒拍",
            hint: "一級演員全靠鏡頭角度",
            next: "E140",
            actionHint: { type: "safe" }
          },
          {
            label: "站上第一層消波塊拍五秒就退",
            hint: "拍個十秒馬上就下來",
            next: 2,
            actionHint: { type: "climb" }
          }
        ]
      },
      2: {
        title: "海面忽然安靜",
        ask: "他趁這個空檔做了什麼？",
        decoys: ["往外再跳一塊，浪不來就自己過去", "坐下來把腳泡進海裡，順便洗鞋子"],
        truthLabel: "背對大海多拍兩秒，浪應該在休息",
        sceneHint: { bg: "storm", caption: "消波塊頂端・鏡頭還在錄", actorX: 0.65, crowdCount: 2 },
        text: "浪都在十幾公尺外就碎了，水花只濺到他腳邊。接著，海面忽然平靜下來。",
        choices: [
          {
            label: "沒拍到大景就收工，退回牆後",
            hint: "見好就收才是專業網紅",
            next: "E141",
            actionHint: { type: "safe" }
          },
          {
            label: "趁海面平靜，背對大海多拍兩秒",
            hint: "這個大景一生只有一次",
            next: "E142",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c11_glacier_crevasse",
    category: "classic",
    tarot: { num: 11, roman: "侍者", name: "聖杯侍者", suit: "cups", keyword: "純真錯信" },
    year: "2018",
    location: "高山冰原・冰河裂縫雪橋",
    title: "看似平坦的純白雪橋",
    prophecy: "「最平靜的白雪底下，常常藏著連回音都吞掉的藍。」",
    meta: {
      "裂縫寬度": "約 1.2 公尺",
      "覆雪狀態": "未經探測的懸空雪橋",
      "安全裝備": "未綁安全確保繩"
    },
    steps: {
      1: {
        title: "冰河對面的藍冰",
        ask: "他先做了什麼？",
        decoys: ["先把背包丟過去，這樣就非過去不可", "在雪上用力跳兩下，問它撐不撐得住"],
        truthLabel: "自己走到雪邊看看，嚮導在忙不好打擾",
        sceneHint: { bg: "cliff", caption: "高山冰原・對岸藍冰壁反射陽光", actorX: 0.45, crowdCount: 2 },
        text: "他參加冰河健行，看上對面一面很藍的冰壁。中間隔著一片平平的新雪，嚮導正在忙別的團。",
        choices: [
          {
            label: "不敢踩上去，原地拉長焦拍",
            hint: "科技解決一切・不用拿命換構圖",
            next: "E143",
            actionHint: { type: "safe" }
          },
          {
            label: "趁嚮導在忙，走到雪面邊緣看看",
            hint: "這段雪看起來很厚實",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "只差一大步",
        ask: "他怎麼過去？",
        decoys: ["助跑跳過去，怎麼回來之後再想", "坐下來滑過去，把冰河當溜滑梯"],
        truthLabel: "跨一大步過去，他對自己的腿有信心",
        sceneHint: { bg: "cliff", caption: "純白雪面・隊伍在後方等你", actorX: 0.68, crowdCount: 2 },
        text: "那片雪看起來跟腳下一樣結實，對面只差一大步。他想過去拍兩張就回來。",
        choices: [
          {
            label: "空手走回隊伍，照片就不拍了",
            hint: "順便讓嚮導知道這條不能走",
            next: "E144",
            actionHint: { type: "safe" }
          },
          {
            label: "雪踩起來很實，一大步跨過去",
            hint: "這麼窄一步就跨過去了",
            next: "E145",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c12_bison_selfie",
    category: "classic",
    tarot: { num: 12, roman: "騎士", name: "聖杯騎士", suit: "cups", keyword: "浪漫盲衝" },
    year: "2015",
    location: "國家公園・草原路肩",
    title: "九百公斤的溫馴錯覺",
    prophecy: "「把野獸當成佈景板的人，往往忘記佈景自己也會奔跑。」",
    meta: {
      "目標體重": "約 900 公斤成年公野牛",
      "安全規定": "至少保持 23 公尺（25 碼）",
      "現場狀況": "多台遊客車輛停靠圍觀"
    },
    steps: {
      1: {
        title: "路邊的大野牛",
        ask: "他下車後做了什麼？",
        decoys: ["拔一把草去餵牠，雖然牠站在草原上", "對牠拍手大喊，叫牠笑一個"],
        truthLabel: "走到十公尺外拍，靠近點看起來比較熟",
        sceneHint: { bg: "courtyard", caption: "公園草原・其他遊客正下車拍照", actorX: 0.45, crowdCount: 3 },
        text: "國家公園的草原邊，一頭九百公斤的野牛正在吃草。很多遊客停車圍觀，朋友也催他下車拍照。",
        choices: [
          {
            label: "不想下車冒險，降半截車窗拍",
            hint: "隔著車窗拉近拍・構圖剛剛好",
            next: "E146",
            actionHint: { type: "safe" }
          },
          {
            label: "下車沿草地走到十公尺外拍",
            hint: "牠低頭吃草很溫馴",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "想跟牠拍張合照",
        ask: "他怎麼拍這張合照？",
        decoys: ["站到旁邊搭牠肩膀，像多年老同學", "繞到後面拉尾巴，請牠轉過來"],
        truthLabel: "背對牠蹲下自拍，相信牠會保持原位",
        sceneHint: { bg: "courtyard", caption: "草原上・旁邊遊客催你比讚", actorX: 0.58, crowdCount: 3 },
        text: "野牛抬頭看了他一眼，又低下頭。旁邊的遊客說：「牠在趕蒼蠅啦，快比讚！」",
        choices: [
          {
            label: "承認腿軟，沒拍到就回車上",
            hint: "趁牠還沒加速・先衝回車門旁",
            next: "E147",
            actionHint: { type: "safe" }
          },
          {
            label: "牠忙著吃草，背對牠蹲下自拍",
            hint: "拍完這張馬上就回車上",
            next: "E148",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "c13_winter_river_bet",
    category: "classic",
    tarot: { num: 13, roman: "皇后", name: "聖杯皇后", suit: "cups", keyword: "寒淵吞沒" },
    year: "2013",
    location: "北方城鎮・零下結冰河岸",
    title: "零下十度的橫渡賭約",
    prophecy: "「杯裡裝的若是冰水，溫柔的承諾只會變成凍僵的沉默。」",
    meta: {
      "環境氣溫": "攝氏零下 10 度",
      "水溫估計": "接近攝氏 1 度",
      "賭金條件": "游到對岸即可拿走兩萬元"
    },
    steps: {
      1: {
        title: "零下十度的賭注",
        ask: "他怎麼下水？",
        decoys: ["再灌半瓶酒才跳，出發前先加滿油", "先用雪搓身體，讓河水顯得比較溫暖"],
        truthLabel: "趁酒意直接走進去，酒就是他的暖氣",
        sceneHint: { bg: "river", caption: "冬夜河岸・浮冰碰撞作響", actorX: 0.45, crowdCount: 3 },
        text: "冬天半夜，一群朋友喝了酒，站在結著薄冰的河邊打賭：游過這條三十公尺寬的河，就拿走兩萬元。他脫到只剩內褲。",
        choices: [
          {
            label: "腳趾伸進去一秒就縮回喊認輸",
            hint: "請一輪熱酒・順理成章結束賭局",
            next: "E149",
            actionHint: { type: "safe" }
          },
          {
            label: "趁酒意暖身還在先走進淺水區",
            hint: "游過去五分鐘就結束了",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "冰水淹到大腿",
        ask: "他接著怎麼做？",
        decoys: ["潛到薄冰底下抄近路，可以少游一點", "站在水裡不動，等河水先習慣他"],
        truthLabel: "整個人撲進去游，把河當成還沒熱的澡堂",
        sceneHint: { bg: "river", caption: "結冰河岸・朋友在岸上喊加油", actorX: 0.62, crowdCount: 3 },
        text: "他喘個不停，心跳很快。岸上的朋友喊：「一開始都這樣！游起來就熱了！」",
        choices: [
          {
            label: "說腳抽筋，爬上岸認輸付錢",
            hint: "用荒謬藉口瞬間終止賭局",
            next: "E150",
            actionHint: { type: "safe" }
          },
          {
            label: "游起來就熱了，撲進河裡游向對岸",
            hint: "再撐一下兩萬塊就到手",
            next: "E151",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "c15_scuba_tree",
    category: "legend",
    tarot: { num: 14, roman: "國王", name: "聖杯國王", suit: "cups", keyword: "荒誕水禍" },
    year: "都市傳說",
    location: "加州湖泊・焦黑松林上空",
    title: "樹梢上的全套潛水服",
    prophecy: "「當火向水借力時，連深處的過客都可能被帶上雲端。」",
    meta: {
      "案例屬性": "經典都市傳說（火場取水奇談）",
      "潛水裝備": "蛙鞋、面鏡、氧氣鋼瓶",
      "空中威脅": "消防直升機吊掛取水桶"
    },
    steps: {
      1: {
        title: "森林大火旁的湖",
        ask: "傳說中，他怎麼做？",
        decoys: ["游到湖中央躺著看，當成露天電影", "朝直升機揮手，問它能不能順路載他"],
        truthLabel: "照樣潛下去，水底下又沒有煙",
        sceneHint: { bg: "storm", caption: "山火湖面・水底傳來低沉螺旋槳震動", actorX: 0.45, crowdCount: 0 },
        text: "遠處的山正在燒森林大火，湖面飄著煙，直升機在附近盤旋。他穿好潛水裝備，正準備下水練習。",
        choices: [
          {
            label: "煙太嗆，收裝備游回岸邊",
            hint: "把湖面讓給打火英雄",
            next: "E152",
            actionHint: { type: "safe" }
          },
          {
            label: "水底空氣比較好，潛到五公尺",
            hint: "水面上的事與水底無關",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "頭頂忽然變暗",
        ask: "他怎麼反應？",
        decoys: ["抓住上面那個東西，先搶先贏", "拿手電筒往上照，提醒對方小心會車"],
        truthLabel: "順著水流浮上去，以為遇到免費電梯",
        sceneHint: { bg: "storm", caption: "水下五公尺・四周很安靜", actorX: 0.56, crowdCount: 0 },
        text: "水底下很安靜。頭頂的光忽然暗了，水流開始把他輕輕往上拉。",
        choices: [
          {
            label: "捨不得也卸掉配重，往深處避開",
            hint: "斷尾求生逃出渦流吸力",
            next: "E153",
            actionHint: { type: "safe" }
          },
          {
            label: "順著水流浮上去，看看發生什麼",
            hint: "還以為是大型浮標經過",
            next: "E154",
            actionHint: { type: "pull" }
          }
        ]
      }
    }
  }
];

Object.assign(ENDINGS, CUPS_ENDINGS);
CASES.push(...CUPS_CASES);

CUPS_CASES.forEach((c) => {
  const num = c.tarot && typeof c.tarot.num === "number" ? c.tarot.num : -1;
  const deckEntry = TAROT_DECK.find((entry) => entry.suit === "cups" && entry.num === num);
  if (deckEntry) deckEntry.caseId = c.id;
});
