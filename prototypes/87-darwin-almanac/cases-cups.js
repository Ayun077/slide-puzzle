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
    subtitle: "翻入猛獸區近距伸手，成為真實記載的標本",
    cause: "無視雙層護欄與警告牌，翻入猛獸展示區試圖觸摸或投餵。",
    summary: "你剛在內側草地上站穩，舉起手機對準那頭看似打瞌睡的雄獅。牠其實沒有睡著，只花不到兩秒就越過乾燥壕溝。園方事後確認這則離奇死亡案例符合達爾文獎的紀錄。",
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
    subtitle: "無視「小心鱷魚」告示跳入河中消暑",
    cause: "把水域警告牌當成多餘的免責聲明，直接游向河心。",
    summary: "你對岸上喊了一句「這裡根本沒有鱷魚」，接著一個猛子扎進混濁的河水。水面下等待的伏擊者比你更熟悉這條河道，只留下岸邊一塊被太陽曬得發燙的警告木牌。",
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
    subtitle: "湊臉親吻野生響尾蛇，被直接咬中臉頰與舌頭",
    cause: "在起鬨與鏡頭前試圖徒手抓蛇並貼臉自拍。",
    summary: "你捏住蛇頭後方自以為掌握了力道，把嘴唇湊過去等朋友按下快門。響尾蛇在掌心扭轉角度，毒牙精準貫穿你的下唇與頸側，神經毒素在送醫前便鎖死了呼吸。",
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
    subtitle: "酒後站在鐵軌中央跟火車比膽量，閃避不及",
    cause: "在酒精與賭局驅使下硬撐到最後一秒才想側身閃開。",
    summary: "你盯著遠處越來越亮的車頭燈，心想再撐三秒就跳出去，就能贏下所有人的歡呼。酒精拖慢了你的平衡與起步，氣動氣浪先把你吸向車身，現場只剩下煞車鐵塊摩擦的尖嘯。",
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
    subtitle: "頭下腳上躍入混濁瀑布深潭，撞上隱藏岩盤",
    cause: "未經探水深淺即從高處助跑跳水。",
    summary: "水面看起來深藍平靜，你助跑三步在眾人歡呼聲中優雅入水。誰知道水面下一公尺半就是一塊被泥沙掩蓋的扁平巨岩，脊椎折斷後你再也沒有浮出水面。",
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
    subtitle: "從四樓陽台縱身躍向充氣小泳池，偏離落點",
    cause: "高估空中控制身體的能力，直接從四樓跳水。",
    summary: "你在歡呼聲中張開雙手躍出陽台，心想只要準確落進那片藍色水花就能成為派對傳說。風勢與起跳角度稍微偏了半公尺，你的頭與胸口直接砸在泳池旁的水泥地磚上。",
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
    subtitle: "為撿手機跳入無氧沼氣化糞池，兩秒內昏迷",
    cause: "憋氣不足且未通風即攀入密閉沼氣槽。",
    summary: "你看見手機螢幕還在泥水裡微弱發亮，心想憋一口氣下去十秒就能撈起來。梯子才下到一半，高濃度硫化氫與缺氧環境瞬間切斷大腦供氧，你無聲滑入池底，連隨後趕來救你的家人也差點賠上性命。",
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
    subtitle: "把藍色防凍劑當成運動飲料大口喝下",
    cause: "未確認瓶內液體來源，將乙二醇當成補水飲料暢飲。",
    summary: "劇烈運動後的喉嚨像著了火，你仰起頭咕嚕咕嚕灌下大半瓶冰涼的藍綠色液體，還覺得比平常的運動飲料更甜、更順口。幾小時後噁心與腎衰竭接連爆發，再也醒不過來。",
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
    subtitle: "用肉身擋住沒拉手煞車滑落的車輛，遭夾擊致死",
    cause: "試圖以雙手與肩膀頂住重達一點五噸的滑動休旅車。",
    summary: "車子往後滑向後方那面水泥牆時，你第一個念頭是「不能撞壞保險桿」，於是直接站到車尾用肩膀死命頂住。一點五噸的鋼鐵沒有減速半吋，直接把你壓在牆面與車尾之間。",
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
    subtitle: "颱風天站上消波塊拍巨浪打卡，被捲入深海",
    cause: "無視封鎖線與長浪預警，站上濕滑消波塊頂端迎浪自拍。",
    summary: "你對著鏡頭大喊「這浪太狂了」，背後一道超過堤頂兩倍高的黑色水牆正悄悄立起。巨浪拍下來的瞬間把你連人帶手機掃進消波塊交錯的深縫與亂流裡，再也沒能浮出水面。",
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
    subtitle: "獨自跨越冰河裂縫只為拍對面風景，雪橋崩塌墜落",
    cause: "未綁安全繩即試圖跨過偽裝在雪層下的冰河裂縫。",
    summary: "你心想這條裂縫看起來不過一公尺寬，跨過去拍兩張就能回來。右腳剛踩上對側看似結實的雪緣，整片懸空雪橋應聲碎裂，你墜入三十公尺深的藍冰裂隙之中。",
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
    subtitle: "背對體重 900 公斤的野生野牛自拍，遭頂飛重創",
    cause: "闖入警戒距離內背對野牛擺姿勢合照。",
    summary: "為了讓野牛完整入鏡，你背對牠蹲下調整角度，還伸手比了個讚。野牛發動衝鋒只花了不到兩秒，九百公斤的肌肉與牛角把你直接頂飛到半空中，再也沒有機會看那張自拍成不成功。",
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
    subtitle: "隆冬打賭裸泳橫渡結冰河流，游到河心後失溫沉沒",
    cause: "在寒冬高估體能與酒精帶來的假暖感，執意游向對岸。",
    summary: "你喊著「五分鐘就游過去」躍入冰冷河水，前十公尺還覺得身體發熱。到了河心，冷休克與肌肉抽搐同時爆發，四肢瞬間失去划水能力，在岸上朋友驚慌的喊叫聲中無聲沉入黑水。",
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
    subtitle: "被森林大火消防直升機連同湖水一起撈起，空投進火場樹梢",
    cause: "在火警取水區潛水，遭消防水桶一口氣舀起並投向燃燒森林。",
    summary: "消防員在濃煙密佈的樹冠上空打開水桶閘門，撲滅火勢後卻在焦黑的松樹枝頭發現一具穿著全套潛水服、背著氣瓶與蛙鞋的遺體。這則經典都市傳說從此成為荒誕意外的代名詞。",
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
        title: "全買單的賭注",
        decoys: [{"label": "折根樹枝伸進去，先戳戳牠的鬃毛", "os": "隔著樹枝也算摸到，賭注照樣算數。"}, {"label": "撿顆石頭丟過去，確認牠睡死了沒", "os": "先確定牠睡熟了，等一下才摸得安心。"}],
        truthLabel: "既然都翻了，貼到鐵網邊拍真的",
        truthOs: "都翻進來了，現在退回去才最丟臉。",
        sceneHint: { bg: "courtyard", caption: "猛獸區護欄・友人舉機圍觀", actorX: 0.45, crowdCount: 2 },
        text: "朋友拍胸脯：「敢摸那頭在睡覺的獅子，今晚全算我們的！」你已經翻過第一道木欄，回頭一看，每支手機都對著你。",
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
        decoys: [{"label": "沿著壕溝繞到牠背後，從後面摸", "os": "從背後過去，牠就算醒了也看不到我。"}, {"label": "蹲在壕溝邊學獅吼，引牠自己走過來", "os": "讓牠自己過來，我連鐵網都不用翻。"}],
        truthLabel: "都到這了，翻過去碰一下就回來",
        truthOs: "碰一下，三秒，大家會記得這晚一輩子。",
        sceneHint: { bg: "courtyard", caption: "內側欄杆邊・朋友的手機全在錄影", actorX: 0.56, crowdCount: 2 },
        text: "鐵網另一邊，獅子側躺著，肚子一起一伏，近到看得見鬃毛被風吹動。朋友在後面喊：「牠睡死了啦！摸一下就好，這攤全包！」",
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
        title: "發燙的木棧道",
        sceneHint: { bg: "river", caption: "濕地河畔・告示牌立在岸邊", actorX: 0.45, crowdCount: 2 },
        text: "開車兩小時到野溪，岸邊插著「小心鱷魚」木牌。朋友笑說這牌子十年前就擺著嚇人。",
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
        title: "混濁的淺灘邊",
        sceneHint: { bg: "river", caption: "河邊淺灘・朋友在對岸樹蔭招手", actorX: 0.62, crowdCount: 2 },
        text: "河水淹到膝蓋，水溫剛好。朋友已經游到對岸樹蔭下招手，河心有一截浮木正慢慢往上游漂。",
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
        title: "營地旁的灌木叢",
        sceneHint: { bg: "courtyard", caption: "沙地營區・眾人圍觀舉機", actorX: 0.45, crowdCount: 3 },
        text: "灌木旁盤著一條響尾蛇，有人起鬨敢同框自拍就請一箱啤酒。牠一動也不動，尾巴發出細細的沙沙聲。",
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
        title: "鏡頭裡的合照",
        sceneHint: { bg: "courtyard", caption: "沙地上・全場等你拍這一張", actorX: 0.55, crowdCount: 3 },
        text: "鏡頭裡牠的脖子慢慢縮成 S 形，舌頭一吐一吐。旁邊的人說：「抓頭後面牠就咬不到，影片都這樣抓。」",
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
        title: "夜色裡的鐵道",
        sceneHint: { bg: "highway", caption: "深夜鐵軌・遠處傳來隱約震動", actorX: 0.45, crowdCount: 2 },
        text: "三輪啤酒下肚，大家把鈔票壓在枕木上，賭誰敢站在鐵軌中間撐到火車進兩百公尺再閃。",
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
        title: "越來越近的頭燈",
        sceneHint: { bg: "highway", caption: "鐵軌上・朋友在路肩數秒", actorX: 0.55, crowdCount: 2 },
        text: "遠方彎道亮起車燈，汽笛響了一聲，看起來還很遠。朋友在路肩數秒：「還早！撐到兩百公尺標再閃！」",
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
        title: "瀑布旁的高岩平台",
        sceneHint: { bg: "cliff", caption: "九公尺岩壁・下方潭水混濁發青", actorX: 0.45, crowdCount: 2 },
        text: "爬山兩小時抵達秘境瀑布，連日下雨讓潭水變成深青色。山友說這裡夏天常有人跳水，催你示範。",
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
        title: "助跑起跳的邊緣",
        sceneHint: { bg: "cliff", caption: "岩壁邊緣・下方岸友舉機倒數", actorX: 0.72, crowdCount: 2 },
        text: "從岩台往下看，潭面寬闊平靜，顏色深得看不見底。下方山友舉著手機：「上次有人在這跳，超帥的！三、二、一！」",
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
        title: "喧鬧的四樓陽台",
        sceneHint: { bg: "roof", caption: "四樓陽台・樓下中庭放著小充氣池", actorX: 0.45, crowdCount: 3 },
        text: "頂樓派對喝到一半，有人把中庭充氣泳池注滿水，賭誰敢從四樓跳進去這輩子免出酒錢。",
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
        title: "樓下的倒數聲",
        sceneHint: { bg: "roof", caption: "四樓陽台・樓下朋友齊聲倒數", actorX: 0.72, crowdCount: 3 },
        text: "單腳踩上欄杆，中庭泳池的藍色圓圈就在正下方。樓下朋友喊：「水有一公尺深！對準中間就好！」",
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
        title: "掀開的人孔蓋口",
        sceneHint: { bg: "ruins", caption: "地下人孔・一股刺鼻腐臭撲面而來", actorX: 0.45, crowdCount: 1 },
        text: "沒備份的新手機滑進化糞池檢修孔，往下照螢幕還在發亮，深度不到兩公尺。底下飄上來一股臭蛋味。",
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
        title: "三千塊的水肥車",
        sceneHint: { bg: "ruins", caption: "狹窄鐵梯・手機螢幕還亮著", actorX: 0.56, crowdCount: 1 },
        text: "鄰居說叫水肥車要三千塊，明天才會來。手機就躺在梯子底下，伸手可及，憋一口氣大概十秒就能來回。",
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
        title: "悶熱的車庫工作桌",
        sceneHint: { bg: "table", caption: "車庫工作檯・一瓶沒撕標籤的藍綠色飲料", actorX: 0.45, crowdCount: 0 },
        text: "跑完十公里喉嚨像著火，車庫桌上放著半瓶冰涼的藍綠色液體，裝在你常喝的運動飲料瓶裡。",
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
        title: "退冰的運動飲料",
        sceneHint: { bg: "table", caption: "車庫架上・喝了一半的瓶子", actorX: 0.45, crowdCount: 0 },
        text: "入口很甜，但沒有運動飲料的柑橘味，口感有點滑。可能是放太久退冰、糖都沉到底了。",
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
        title: "沒拉手煞車的車尾",
        sceneHint: { bg: "highway", caption: "社區斜坡・休旅車正緩緩往後滑", actorX: 0.45, crowdCount: 1 },
        text: "剛下車沒拉緊手煞車，新車順著斜坡往後溜。車速還很慢，跟人散步差不多，後面五公尺就是磚牆。",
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
        title: "車尾與磚牆之間",
        sceneHint: { bg: "highway", caption: "斜坡車道・新車正往後滑", actorX: 0.52, crowdCount: 1 },
        text: "你頂住車尾，鞋底在水泥上一路往後滑，車沒有停。磚牆就在你背後兩公尺，再撐一下或許就停了。",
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
        title: "狂風暴雨的防波堤",
        sceneHint: { bg: "storm", caption: "海岸防波堤・浪花飛濺過堤頂", actorX: 0.45, crowdCount: 2 },
        text: "騎四十分鐘機車到海堤拍颱風，岸巡廣播要大家離開。浪看起來都在外海就碎了，朋友說拍兩秒就好。",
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
        title: "安靜下來的海面",
        sceneHint: { bg: "storm", caption: "消波塊頂端・鏡頭還在錄", actorX: 0.65, crowdCount: 2 },
        text: "前幾道浪都在十幾公尺外碎開，水花只濺到腳邊。海面忽然安靜了一陣，遠處的浪線變得又長又平。",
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
        title: "藍冰谷地邊緣",
        sceneHint: { bg: "cliff", caption: "高山冰原・對岸藍冰壁反射陽光", actorX: 0.45, crowdCount: 2 },
        text: "對面冰壁透出夢幻的藍，中間是一片被新雪蓋得平平的雪面。嚮導在遠處招呼別的團，沒往這邊看。",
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
        title: "只差一大步的對面",
        sceneHint: { bg: "cliff", caption: "純白雪面・隊伍在後方等你", actorX: 0.68, crowdCount: 2 },
        text: "雪面看起來跟腳下一樣平整結實，只是中間微微凹下一道淺淺的線。對面只差一大步，踩上去拍兩張就回來。",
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
        title: "停滿車輛的草原路邊",
        sceneHint: { bg: "courtyard", caption: "公園草原・其他遊客正下車拍照", actorX: 0.45, crowdCount: 3 },
        text: "巨大的美洲野牛在路邊慢慢吃草，看起來跟牧場的牛一樣溫和。前面遊客已經走得很近，車上朋友也催你下車。",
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
        title: "十公尺內的合照",
        sceneHint: { bg: "courtyard", caption: "草原上・旁邊遊客催你比讚", actorX: 0.58, crowdCount: 3 },
        text: "走到十公尺內，野牛抬頭看了你一眼，尾巴翹了起來，又低頭用前蹄扒了扒地。旁邊遊客說：「牠在趕蒼蠅啦，快比讚。」",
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
        title: "結著薄冰的河岸",
        sceneHint: { bg: "river", caption: "冬夜河岸・浮冰碰撞作響", actorX: 0.45, crowdCount: 3 },
        text: "冬夜喝得臉紅耳熱，大家起鬨脫光游過三十公尺結冰河就贏兩萬。你剩內褲站岸邊寒風如刀。",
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
        title: "兩萬塊的對岸",
        sceneHint: { bg: "river", caption: "結冰河岸・朋友在岸上喊加油", actorX: 0.62, crowdCount: 3 },
        text: "冰水淹到大腿，一陣猛烈的喘氣停不下來，心臟跳得很快。岸上朋友喊：「一開始都這樣！游起來身體就熱了！」",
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
        title: "濃煙蔽日的湖灣水面",
        sceneHint: { bg: "storm", caption: "山火湖面・水底傳來低沉螺旋槳震動", actorX: 0.45, crowdCount: 0 },
        text: "遠處山頭在燒森林大火，湖面飄著一層灰黃的煙。你正準備下水練潛水，附近傳來直升機盤旋的聲音。",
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
        title: "忽然變暗的水面",
        sceneHint: { bg: "storm", caption: "水下五公尺・四周很安靜", actorX: 0.56, crowdCount: 0 },
        text: "水下很安靜。頭頂的光線忽然暗了一下，水流開始輕輕把你往上拉，像有什麼東西在攪動水面。",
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
