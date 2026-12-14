// 錢幣・土（Pentacles）14 案與 42 個結局（E197 - E238）
// 依附於 cases.js 的 CASES / ENDINGS / TAROT_DECK 之上

const PENTACLES_ENDINGS = {
  E197: {
    id: "E197",
    tier: "upright",
    title: "正位・空手下塔的寒風",
    subtitle: "看見瓷絕緣子還在嗡嗡作響便立刻爬下鐵塔",
    cause: "確認高壓輸電線仍在供電後放棄行竊，空手撤離。",
    summary: "你聽見瓷絕緣子還在滋滋唱歌，笑稱「電塔還在加班，我們明天請早」，頂著同夥碎念爬回地面，紅銅雖香但變烤肉就不香了。",
    survival: "倖存（空手而回、遭同夥抱怨）",
    lesson: "沒有掛上接地線的高壓電塔，就算看起來像荒廢在田中央，裡面依然隨時有上萬伏特。"
  },
  E198: {
    id: "E198",
    tier: "upright",
    title: "正位・絕緣剪柄閃過藍光",
    subtitle: "剛舉剪靠近導線就看見電弧拉絲，嚇得直接丟掉工具逃跑",
    cause: "察覺電弧異響後中止剪線，迅速沿塔梯撤退。",
    summary: "看到十公分外竄出藍紫電弧瞬間你果斷「棄剪投降」，把大號鐵剪送給下方草叢後狂爬下塔，剪刀買新的就好、人沒焦掉就是賺。",
    survival: "倖存（工具遺失、驚嚇過度）",
    lesson: "高壓電不需要你真的剪到銅線，只要距離縮短到空氣被擊穿的範圍就會主動跳過來。"
  },
  E199: {
    id: "E199",
    tier: "reversed",
    title: "逆位・夜空中的藍白閃光",
    subtitle: "半夜爬上高壓電塔偷剪帶電銅線，遭電弧擊穿墜落",
    cause: "誤判高壓輸電線已停電，於塔頂直接以鐵剪剪斷帶電導線。",
    summary: "你雙腳踩在鋼架上，對準那根手臂粗的銅線用力合上大號鐵剪。在刀刃咬破外皮的那一微秒，數萬伏特高壓電流化作刺眼藍白火球吞沒整個塔頂，附近整個社區同時陷入停電黑暗。",
    survival: "當場罹難（高壓電擊與高處墜落）",
    lesson: "一公斤廢銅的價格，永遠換不回跨過安全氣隙後的那一道電弧。"
  },

  E200: {
    id: "E200",
    tier: "upright",
    title: "正位・剪斷拖車繩逃逸",
    subtitle: "發現貨卡尾端被鐵鍊拉歪後立刻割斷繩索棄贓",
    cause: "察覺重達半噸的機台讓車輛失控，選擇放棄贓物逃離。",
    summary: "發現四百公斤提款機像船錨一樣拉歪車尾，你立刻下車砍斷鋼纜：「這筆錢銀行自己留著吧！」踩油門先溜，至少貨卡沒被自己拽翻。",
    survival: "倖存（空手逃逸、損失拖車索）",
    lesson: "重達數百公斤的鋼鐵保險櫃在柏油路上拖行時，產生的慣性與反彈力不是普通貨卡控得住的。"
  },
  E201: {
    id: "E201",
    tier: "upright",
    title: "正位・撞凹水溝蓋後棄車",
    subtitle: "ATM 猛烈甩尾撞爛自己貨車後斗，連忙棄車落跑",
    cause: "機台甩動砸壞車尾後立刻停車逃離，避開翻車危險。",
    summary: "ATM 甩尾狠狠砸凹貨斗後你立刻踩死煞車棄車：「這台提款機比警車還想撞死我們，快閃！」偷錢不成反賠犯案車，至少沒在駕駛座被砸扁。",
    survival: "倖存（貨車報廢、狼狽逃逸）",
    lesson: "把重物綁在車尾高速轉彎，等同於替自己的車子裝上一顆失控的鋼鐵擺錘。"
  },
  E202: {
    id: "E202",
    tier: "reversed",
    title: "逆位・反彈的鋼鐵擺錘",
    subtitle: "把偷來的 ATM 綁在車尾拖行，急煞時機台反砸進駕駛座",
    cause: "以貨車高速拖行重型 ATM 並於路口急煞／轉彎。",
    summary: "警車警報在後方街角響起，你一腳把油門踩到底想甩掉追兵，在十字路口猛踩煞車準備右轉。後方那台重達半噸的鋼鐵 ATM 沒有減速，順著慣性與緊繃的鋼纜直直飛撞進貨車後窗。",
    survival: "當場罹難（重物高速撞擊駕駛艙）",
    lesson: "拖車繩能把重物往前拉，但從來沒有辦法替它踩煞車。"
  },

  E203: {
    id: "E203",
    tier: "upright",
    title: "正位・改用塑膠虹吸管",
    subtitle: "把插上插座的手伸回來，改用傳統透明軟管手動虹吸",
    cause: "想到馬達火花風險後拔掉吸塵器插頭，放棄電動抽油。",
    summary: "你拔掉吸塵器插頭改拿軟管當「原始人虹吸管」：「寧可喝一口汽油也不當人體火箭」，雖然口腔消毒了一番，巷子安然無恙。",
    survival: "倖存（口腔嗆到汽油味）",
    lesson: "家用有刷馬達運轉時內部全都是高溫電火花，跟汽油蒸氣是天生的引爆組合。"
  },
  E204: {
    id: "E204",
    tier: "upright",
    title: "正位・集塵桶冒煙時拔掉插頭",
    subtitle: "剛按下開關聞到濃重油氣味便瞬間關機跳開",
    cause: "察覺吸塵器排氣口噴出濃厚油霧後立刻斷電撤離。",
    summary: "聞到排風口噴出濃厚汽油霧氣，你一腳踢飛延長線往外狂奔：「這台吸塵器快起飛了！」差半秒整個車棚就會變成火球。",
    survival: "倖存（吸塵器報銷、驚魂未定）",
    lesson: "流進集塵桶裡的不是液態汽油而已，而是瞬間能充滿整個房間的可燃氣體。"
  },
  E205: {
    id: "E205",
    tier: "reversed",
    title: "逆位・集塵桶裡的氣爆",
    subtitle: "用家用吸塵器從汽車油箱偷抽汽油，馬達火花引爆油氣",
    cause: "使用非防爆家用電氣吸塵器抽取揮發性汽油。",
    summary: "你把吸塵器軟管深深插進油箱口，滿意地按下紅色電源鍵，看著透明管路裡的汽油嘩啦啦被吸進機身。不到三秒，吸塵器馬達內的電火花直接點燃了高濃度汽油蒸氣，整台機器在你懷裡炸成火球。",
    survival: "傷重不治（氣爆燒灼傷）",
    lesson: "家用吸塵器把油氣吸進馬達冷卻風道的那一刻，就已經是一顆正在倒數的油氣彈。"
  },

  E206: {
    id: "E206",
    tier: "upright",
    title: "正位・去借兩顆安全頂車架",
    subtitle: "嫌麻煩還是多跑一趟借來實心鐵支架與輪擋才鑽下去",
    cause: "拒絕只靠單支隨車千斤頂支撐車重，補齊支撐架後再作業。",
    summary: "你把朋友推進駕駛座踩煞車、自己跑去鄰居那借兩座頂車架：「我不把胸口借給這根細螺桿」，多花二十分鐘保住整個胸腔。",
    survival: "倖存（多花半小時借工具）",
    lesson: "隨車千斤頂的設計只用來應急換備胎，從來不是為了讓你把胸口放在一噸半鐵塊下方。"
  },
  E207: {
    id: "E207",
    tier: "upright",
    title: "正位・車身嘎吱一聲趕緊滾出",
    subtitle: "剛把肩膀探進車底就聽見金屬扭曲聲，瞬間滾出輪胎外",
    cause: "察覺千斤頂底座傾斜發出異響，立刻放棄修理並退開。",
    summary: "聽見千斤頂在柏油路上嘎吱偏斜一聲，板手直接送給車底、雙腳一蹬極限滑壘滾出輪胎外，一秒後車身重重砸爛工具箱。",
    survival: "倖存（扳手壓斷、驚魂未定）",
    lesson: "只要沒有第二道實心支架，千斤頂偏斜往往只有半秒鐘的預警。"
  },
  E208: {
    id: "E208",
    tier: "reversed",
    title: "逆位・塌陷的單臂千斤頂",
    subtitle: "只用隨車千斤頂頂車沒放支架鑽入車底，千斤頂滑脫壓斃",
    cause: "未放置安全頂車架或輪擋，直接鑽入僅以隨車千斤頂支撐之車底。",
    summary: "為了解決底盤異音，你直接用後車廂的菱形千斤頂把車頭頂高就鑽進去用力扳動螺絲。施力的瞬間車身微微晃動，細弱的千斤頂隨即側翻滑脫，一點四噸的引擎蓋底盤直接壓在胸口上。",
    survival: "當場罹難（重物壓胸窒息）",
    lesson: "永遠不要把自己的生命交給單一根靠摩擦力撐在柏油路上的千斤頂。"
  },

  E209: {
    id: "E209",
    tier: "upright",
    title: "正位・乖乖補票待在月台",
    subtitle: "摸摸鼻子走回售票機刷卡補票，放棄省這幾百塊車資",
    cause: "看見車頂上方密佈的高壓電纜後，決定回月台買票搭車。",
    summary: "你抬頭看了一眼兩萬五千伏特高壓架空線：「花六百買張絕緣站票比當人體烤雞划算太多了」，乖乖進站搭車。",
    survival: "倖存（花錢買票、站了兩小時）",
    lesson: "電氣化鐵路車頂上的高壓電網不需要你摸到它，只要靠近就能隔空擊穿空氣。"
  },
  E210: {
    id: "E210",
    tier: "upright",
    title: "正位・爬到一半聽到電弧聲退下",
    subtitle: "剛探出車頂就聽見高壓線滋滋作響，連忙爬回月台端",
    cause: "感覺頭髮微麻與上方高壓電暈異音，立刻沿階梯下撤。",
    summary: "頭剛冒出車頂邊緣就感覺手臂汗毛集體立正敬禮，你立刻原梯撤退：「連汗毛都在叫我不要上去」，全身冷汗翻牆逃離。",
    survival: "倖存（逃票失敗、全身冷汗）",
    lesson: "當你的汗毛在電氣化鐵路旁豎起來時，那代表空氣已經快要被兩萬五千伏特擊穿了。"
  },
  E211: {
    id: "E211",
    tier: "reversed",
    title: "逆位・兩萬五千伏特的免票",
    subtitle: "為了逃票爬上高速電氣化火車車頂，遭高壓電網擊斃",
    cause: "攀爬電氣化列車車頂躲避查票，進入高壓接觸網放電距離。",
    summary: "你自以為只要趴低一點就能省下這趟車錢，順利爬上車頂正準備找個角落躺平。你起身跨步時肩膀進入高壓架空線一公尺範圍內，兩萬五千伏特電弧瞬間凌空劈下。",
    survival: "當場罹難（超高壓電擊碳化）",
    lesson: "那幾百塊的火車票買的不只是座位，還包括車頂那層把兩萬五千伏特隔在外面的鋼板。"
  },

  E212: {
    id: "E212",
    tier: "upright",
    title: "正位・從煙囪口爬回屋頂",
    subtitle: "發現鐵管窄到肩膀過不去，放棄行竊原路離開",
    cause: "試探排油煙管寬度後發現根本鑽不下去，中止闖入。",
    summary: "伸手一摸煙囪內壁油垢厚到能炒菜，你立刻把蓋子蓋回去：「神偷也是會挑工作環境的，今晚換搶別家」，滿身油煙味撤退。",
    survival: "倖存（滿身油煙味、空手而回）",
    lesson: "商用廚房的排油煙管不是聖誕老人的磚砌大壁爐，裡面充滿收縮彎頭與油污。"
  },
  E213: {
    id: "E213",
    tier: "upright",
    title: "正位・卡在第一截彎頭就報警求救",
    subtitle: "半身卡住動彈不得只好喊路人幫忙打 119 救自己",
    cause: "才下滑一公尺就被縮口鐵皮卡住，趕緊呼救讓消防員切管救出。",
    summary: "腰卡在第一截縮口動彈不得，你乾脆開嗓大喊 119：「抓我去關總比憋死在油煙管裡好！」最後消防員切開煙囪救你出來順便直接送警局。",
    survival: "倖存（遭逮捕入獄、滿身油污）",
    lesson: "順著重力滑進漏斗形金屬管道只要兩秒，沒有工具想往上爬一公分都辦不到。"
  },
  E214: {
    id: "E214",
    tier: "reversed",
    title: "逆位・黑夜裡的油煙漏斗",
    subtitle: "偷竊從餐廳煙囪往下滑卡死在裡面，無人聽見呼救",
    cause: "夜間獨自爬入狹窄商用廚房排煙管，遭倒鉤卡死窒息。",
    summary: "你深吸一口氣縮起肩膀，順著滑溜的油垢一路往下滑進餐廳煙囪深處。管徑在二樓轉折處驟然縮窄，你的肋骨被死死壓迫到無法擴張吸氣，直到隔天早班廚師點火熱鍋才發現異常。",
    survival: "當場罹難（壓迫性窒息與脫水）",
    lesson: "越是往下滑越緊的金屬煙囪，每一口呼氣都會讓你多卡進一公分。"
  },

  E215: {
    id: "E215",
    tier: "upright",
    title: "正位・花錢請小型貨車載運",
    subtitle: "看了一眼車頂沒有行李架，放棄硬載去叫搬家平台",
    cause: "意識到光滑車頂綁不住雙人沙發，付費找小貨車運送。",
    summary: "摸了摸光滑沒行李架的車頂鐵皮，你立刻打開平台叫了小貨車：「為了省一千五撞爛十萬車頭太不划算」，花錢消災。",
    survival: "倖存（用小錢避開高速公路飛天沙發）",
    lesson: "省下來的搬家費，永遠不夠賠一組沙發在高速公路上飛出去引發的連環車禍。"
  },
  E216: {
    id: "E216",
    tier: "upright",
    title: "正位・開出巷口風一吹立刻停車",
    subtitle: "時速才三十沙發就開始歪斜，連忙停路邊拆下來",
    cause: "感覺車頂沙發因風壓飄移，馬上靠邊卸貨改叫支援。",
    summary: "沙發剛被側風掀起來那一秒你大喊停車：「我們不是在賣飛毯，快搬下來！」及時靠邊卸貨沒讓沙發在快速道起飛。",
    survival: "倖存（沙發刮爛、手臂扭傷）",
    lesson: "一張面積超過兩平方公尺的沙發在車頂上，就是一塊等著迎風起飛的風箏。"
  },
  E217: {
    id: "E217",
    tier: "reversed",
    title: "逆位・車頂起飛的雙人沙發",
    subtitle: "省搬家費把雙人沙發放車頂靠手扶，失控拋飛翻車",
    cause: "未做確實綁紮即於車頂放置大型沙發，靠乘客伸手扶住並高速行駛。",
    summary: "為了趕在天黑前省下運費，你坐在車頂沙發上或探出車窗死壓著沙發邊緣，催促駕駛開上快速道路。時速突破七十公里時，強大氣流瞬間將整張沙發掀離車頂連人帶椅甩飛到內線車道上。",
    survival: "當場罹難（高速拋飛重創）",
    lesson: "人的手臂抓力在時速七十公里的風壓面前，連一隻枕頭都按不住。"
  },

  E218: {
    id: "E218",
    tier: "upright",
    title: "正位・留在岸邊捨棄半堆廢鐵",
    subtitle: "看見吃水線逼近船舷，把多撿的鋼板全卸回岸上",
    cause: "察覺小船載重已達極限，不貪多硬裝，分批載運。",
    summary: "看著吃水線離船緣只剩六公分，你忍痛把幾塊大鑄鐵踢回岸邊：「少賺兩千免去潛水」，分兩趟載運安全回港。",
    survival: "倖存（少賺一半回收金）",
    lesson: "船隻的浮力不會因為這批廢鐵是免費撿來的就自動幫你多撐幾百公斤。"
  },
  E219: {
    id: "E219",
    tier: "upright",
    title: "正位・剛划離岸邊立刻把鐵塊推下水",
    subtitle: "船尾開始進水時趕緊推掉所有廢鐵，狼狽游回淺灘",
    cause: "發現浪花漫過船緣後果斷棄貨跳船，游回岸邊。",
    summary: "河水漫進船艙瞬間你把廢鐵狂推下河：「龍王爺，這批廢五金算我孝敬您的！」棄貨跳船順利游回淺灘。",
    survival: "倖存（小船沉沒、鐵塊全賠）",
    lesson: "滿載重金屬的小船一旦開始進水，從進水到沉底往往不需要十秒鐘。"
  },
  E220: {
    id: "E220",
    tier: "reversed",
    title: "逆位・沉入河心的回收夢",
    subtitle: "撿太多免費廢鐵塞滿小船導致沉沒，來不及脫身溺斃",
    cause: "嚴重超載廢棄金屬導致小船於河心翻覆沉沒。",
    summary: "為了省下再跑一趟的油錢與體力，你把最後幾塊沉重的鑄鐵齒輪也硬塞進船艙，還伸手壓著搖晃的鐵堆保持平衡。船行至河心一陣側浪打來，船身瞬間傾覆把你與幾百公斤廢鐵一同捲進深水淤泥。",
    survival: "當場罹難（超載翻覆溺斃）",
    lesson: "想要一口氣帶走所有免費的重量，最後只會被那些重量拖進河底。"
  },

  E221: {
    id: "E221",
    tier: "upright",
    title: "正位・看見警告標誌轉身離開",
    subtitle: "手電筒照到腐蝕的劇毒骷髏標籤後，立刻放下板手撤退",
    cause: "辨識出儲槽殘留化學品警告標誌，放棄偷拆黃銅閥門。",
    summary: "手電筒照到儲槽上的骷髏黃標後你默默把板手插回腰帶：「這顆銅閥留給不怕毒的勇者」，兩手空空翻牆撤離。",
    survival: "倖存（白跑一趟、兩手空空）",
    lesson: "廢棄工廠最危險的東西，往往就是那些看起來已經沒人管、裡面卻還封著壓力的舊儲槽。"
  },
  E222: {
    id: "E222",
    tier: "upright",
    title: "正位・螺絲剛鬆發出嘶嘶聲立刻鎖回",
    subtitle: "聞到刺鼻氯氣酸味瞬間閉氣跳下鐵梯狂奔",
    cause: "察覺管線內仍有殘餘高壓氣體洩漏，馬上逆風逃離廠區。",
    summary: "聽到法蘭縫隙嘶嘶噴出黃綠酸霧瞬間你閉氣扔下板手、百米衝刺逃出大門：「這不是廢五金！」早跑三秒免於當場窒息。",
    survival: "倖存（呼吸道灼傷住院）",
    lesson: "封閉金屬管線裡的毒氣不會因為工廠倒閉就自己揮發消失。"
  },
  E223: {
    id: "E223",
    tier: "reversed",
    title: "逆位・法蘭縫隙裡的黃煙",
    subtitle: "偷拆工廠廢棄儲槽閥門放出高壓毒氣，當場中毒窒息",
    cause: "強行拆卸廢棄化工廠帶壓儲槽黃銅閥門導致劇毒氣體噴發。",
    summary: "那顆沉甸甸的黃銅閥門至少能賣兩千塊，你使出吃奶力氣把最後幾顆生鏽螺栓徹底轉開。高壓閥體在壓力推動下整顆噴飛，濃烈的殘留氯氣與硫化氫氣團瞬間吞沒了整座鐵梯平台。",
    survival: "當場罹難（劇毒氣體中毒窒息）",
    lesson: "你以為自己拆下的是廢五金，其實是最後一道關住毒氣的門栓。"
  },

  E224: {
    id: "E224",
    tier: "upright",
    title: "正位・多跑一趟去買合格油桶",
    subtitle: "在加油站旁改花兩百塊買紅色防爆油桶，放棄省小錢",
    cause: "接受店員勸阻，不使用薄塑膠袋盛裝汽油。",
    summary: "看著薄薄的超市白塑膠袋嘆了口氣，你轉頭花兩百塊買了正規紅油桶：「總不能拿買菜袋裝炸彈上高架橋。」",
    survival: "倖存（多花兩百元買油桶）",
    lesson: "汽油是極強的有機溶劑，它可以在幾分鐘內把一般薄塑膠袋溶穿或滲漏得滿車廂都是。"
  },
  E225: {
    id: "E225",
    tier: "upright",
    title: "正位・開出兩百公尺聞到濃烈油味立刻丟棄",
    subtitle: "發現袋底已經滲油立刻停路邊處理，不敢再抽菸開窗",
    cause: "在油氣充滿車室前及時停車打開所有車門通風並妥善回收。",
    summary: "聞到整車濃烈油氣味立刻靠邊熄火開門跳車通風，把打火機遠遠丟進口袋：「地毯臭掉總比整台車燒成火球好。」",
    survival: "倖存（後車廂地毯全毀）",
    lesson: "後車廂的電瓶、尾燈接線或任何一個靜電火花，都足以點燃整車汽油蒸氣。"
  },
  E226: {
    id: "E226",
    tier: "reversed",
    title: "逆位・後車廂裡的移動火球",
    subtitle: "用超市薄塑膠袋裝滿汽油放後車廂，摩擦靜電引爆車輛",
    cause: "以薄塑膠袋盛裝大量汽油置於密閉後車廂行駛，因滲漏與靜電起火。",
    summary: "為了搶在漲價前多囤二十公升便宜汽油，你一口氣裝了四個超市塑膠袋疊在後車廂裡開上高架橋。袋身磨破滲出的汽油蒸氣充滿整個座艙，就在你按下電動車窗或打火機那一秒，整台車在橋面上炸成移動火球。",
    survival: "當場罹難（車內爆燃焚毀）",
    lesson: "把沒有防漏認證的塑膠袋當油箱，等於把自己坐進一顆隨時會被靜電點燃的燃料罐。"
  },

  E227: {
    id: "E227",
    tier: "upright",
    title: "正位・老實拿出錢包補票罰款",
    subtitle: "站在車門邊看了一眼窗外飛逝的碎石，乖乖轉身向列車長補票",
    cause: "看見時速 80 公里的地表流速後打消跳車逃票念頭。",
    summary: "拉開門縫看了一眼時速八十的碎石地面，你轉頭向列車長敬禮：「這兩千五我服！」兩千五買雙腿完整超便宜。",
    survival: "倖存（遭罰款數千元）",
    lesson: "幾千塊的逃票罰款分期都能還清，時速八十公里的地面摩擦力一秒鐘就能磨光所有運氣。"
  },
  E228: {
    id: "E228",
    tier: "upright",
    title: "正位・抓緊門框把跨出的腳縮回來",
    subtitle: "風壓打在臉上瞬間清醒，寧願當場被移送警局也不跳",
    cause: "開門後體感高速氣流強度遠超預期，立刻關門回座。",
    summary: "門才拉開就被時速八十狂風呼了一巴掌瞬間清醒，你乖乖關門舉雙手：「長官我補票！」風壓讓你一秒決定老實做人。",
    survival: "倖存（被列車長扭送警局）",
    lesson: "坐在車廂裡看風景會覺得火車開得很溫柔，直到你把腳伸到車門外的那一刻。"
  },
  E229: {
    id: "E229",
    tier: "reversed",
    title: "逆位・時速八十的碎石跑道",
    subtitle: "為了躲避查票在時速 80 公里時跳車，撞擊月台柱體身亡",
    cause: "於高速行駛列車強行扳開車門跳車逃避查票。",
    summary: "眼看查票員已經走近，你一咬牙掰開緊急門鎖對著損友比了個手勢，從時速八十公里的列車階梯上往前跳了出去。人類雙腿根本跟不上每秒二十二公尺的水平速度，你像一顆失控的砲彈般重重砸向路旁水泥基座。",
    survival: "當場罹難（高速墜地撞擊）",
    lesson: "不管跳下去的時候跑得多快，身體依然帶著火車那每小時八十公里的慣性。"
  },

  E230: {
    id: "E230",
    tier: "upright",
    title: "正位・乖乖去停收費停車場",
    subtitle: "看了一眼沙灘上的潮汐線痕跡，認命掏出兩百塊停車費",
    cause: "注意濕沙與海藻線高度後決定不冒險停在無人沙灘。",
    summary: "指著沙灘高處那條濕海藻潮汐線笑說：「大海每天都在這裡收過夜費，還是停停車場吧」，掏兩百塊免了買新車。",
    survival: "倖存（花兩百元停車費）",
    lesson: "海灘之所以看起來那麼平坦開闊，就是因為海水每天都會上來把它重新抹平兩次。"
  },
  E231: {
    id: "E231",
    tier: "upright",
    title: "正位・半夜聽見浪聲摸黑棄車跑上岸",
    subtitle: "車輪已經陷進濕沙發動不了，只能拿著證件逃回防波堤",
    cause: "漲潮海水湧入輪下時及時放棄車輛撤離到高處。",
    summary: "半夜被冰涼海水拍門驚醒，你抓起錢包手機就棄車涉水上岸：「車子先借海龍王開一晚」，眼睜睜看愛車泡水至少人沒事。",
    survival: "倖存（愛車徹底報廢）",
    lesson: "為了省下兩百元停車費，最後得花幾十萬去買一台新車。"
  },
  E232: {
    id: "E232",
    tier: "reversed",
    title: "逆位・漲潮後的車頂氣泡",
    subtitle: "為省停車費把車停在退潮沙灘上過夜，醉睡車內遭潮水淹沒",
    cause: "夜間將車輛停放於潮間帶沙灘並於車內熟睡，漲潮後無法開門逃生。",
    summary: "喝完幾瓶啤酒後你在沙灘車內放倒座椅熟睡，想著明天一早起來看日出剛好。凌晨漲潮的暗湧無聲推高海平面，海水淹過車門與排氣管熄火，水壓死死頂住電動車門與失靈的車窗，直到退潮後人們才在沙灘看見被海藻覆蓋的車頂。",
    survival: "當場罹難（車內受困溺斃）",
    lesson: "漲潮不會敲你的車窗叫你起床，它只會一吋一吋把整輛車變成水底的鐵棺材。"
  },

  E233: {
    id: "E233",
    tier: "upright",
    title: "正位・搬到戶外草坪請鎖匠開鎖",
    subtitle: "放棄在臥室床墊上直接用砂輪機切，改請老師傅技術開鎖",
    cause: "想到床上易燃棉被與電鋸火花風險後停手，另尋鎖匠。",
    summary: "看看柔軟床墊又看看砂輪機：「床上火花太浪漫了，我們還是搬去院子找鎖匠吧」，打開雖然是空的至少沒把臥室炸飛。",
    survival: "倖存（多花開鎖費、裡面是空的）",
    lesson: "來歷不明的舊保險箱裡面除了生鏽發票之外，有時還會留著上任屋主忘記帶走的彈藥。"
  },
  E234: {
    id: "E234",
    tier: "upright",
    title: "正位・火星燒焦床單後嚇得停手",
    subtitle: "砂輪機一冒火就聞到床單焦味，趕緊拔掉插頭撲滅火星",
    cause: "切出第一道火星引燃床墊邊緣後立刻斷電滅火並放棄。",
    summary: "床單冒煙那一秒你立刻拔插頭拿棉被撲火：「果然不能在床墊上當鐵工！」雙手輕燙傷卻沒引爆裡面殘留的老彈藥。",
    survival: "倖存（床墊燒毀、雙手燙傷）",
    lesson: "這就是為什麼所有的金屬切割作業都嚴禁在臥室床墊上進行。"
  },
  E235: {
    id: "E235",
    tier: "reversed",
    title: "逆位・床墊上的鐵盒爆音",
    subtitle: "買二手保險箱搬到床上用電鋸強開，高溫引爆內部舊彈藥",
    cause: "於臥室床墊上以砂輪機切割未知內容物之密封二手保險箱。",
    summary: "你在臥室大床上跨坐著，握緊高速砂輪機沿著二手保險箱側壁一路切出漫天火星。高溫鐵屑穿透縫隙落入箱底——剛好點燃上一任屋主遺留在裡面的整盒獵槍子彈與備用黑火藥，整張雙人床在爆響中陷入火海。",
    survival: "當場罹難（爆炸破片與室內火災）",
    lesson: "永遠不要把一個不知道裡面裝什麼的密封鐵盒搬到自己睡覺的床上拿電鋸切開。"
  },

  E236: {
    id: "E236",
    tier: "upright",
    title: "正位・打電話通報未爆彈處理組",
    subtitle: "擦去泥土看見尾翼與引信紋路後停手，遠離田埂報警",
    cause: "辨識出圓筒外觀符合舊式砲彈特徵，停止挖掘與敲擊。",
    summary: "刷掉泥土看見奇怪黃銅螺紋與尾翼後你立刻舉雙手後退：「這罐金幣怎麼長得這麼像未爆砲彈！」通報防爆組封鎖田地一天。",
    survival: "倖存（沒有寶藏、田地封鎖一天）",
    lesson: "在曾經經歷過戰火的農田裡，土底下挖出來的密封圓筒九成九不是金幣罐。"
  },
  E237: {
    id: "E237",
    tier: "upright",
    title: "正位・聽到金屬內壁空響後收手",
    subtitle: "用鐵鎚輕敲兩下感覺異常沉重且沒有零錢晃動聲，立刻住手",
    cause: "覺得重量與結構不對勁，決定放棄暴力破壞並撤離。",
    summary: "看這厚實鑄鐵殼越看越像砲彈，你趕緊關掉手提電鑽：「發財機會留給防爆小組吧」，被鄰居笑放過暴富機會至少沒炸飛院子。",
    survival: "倖存（沒拿高速電鑽幫砲彈開蓋）",
    lesson: "一個生鏽了半世紀的金屬引信，對振動跟熱能依然保有出廠時的脾氣。"
  },
  E238: {
    id: "E238",
    tier: "reversed",
    title: "逆位・農田裡的鑽頭火花",
    subtitle: "拿電鑽鑽開田裡挖到的神秘金屬圓筒，當場引爆舊砲彈",
    cause: "將農田掘出之戰時未爆彈誤認為藏寶罐，以高速電鑽直接鑽孔。",
    summary: "你把生鏽的金屬圓筒夾在工作檯虎鉗上，想像著鑽開後會倒出滿滿的金幣與古董，咬牙把高速電鑽狠狠頂進圓筒頂端。鑽頭高溫摩破引信外殼的瞬間，沉睡了七十年的戰時高爆砲彈徹底甦醒。",
    survival: "當場罹難（炸藥爆轟）",
    lesson: "如果一個神秘鐵罐在土裡埋了七十年都沒鏽穿，那裡面裝的通常比金幣更不歡迎電鑽。"
  }
};

const PENTACLES_CASES = [
  {
    id: "p01_copper_theft",
    category: "classic",
    tarot: { num: 1, roman: "A", name: "錢幣王牌", suit: "pentacles", keyword: "貪財觸電" },
    year: "2004",
    location: "郊區荒野・高壓電塔中段",
    title: "夜霧裡的免費紅銅",
    prophecy: "「伸手去摘取高處的金屬果實之前，先聽聽夜風裡有沒有電流的耳語。」",
    meta: {
      "電塔高度": "約 28 公尺鋼架",
      "目標物品": "手臂粗的高壓紅銅導線",
      "隨身工具": "大號鐵柄鋼絲剪"
    },
    steps: {
      1: {
        title: "潮濕夜色下的鐵塔鋼架",
        sceneHint: { bg: "powerline", caption: "高壓電塔・上方瓷絕緣子發出細微嗡鳴", actorX: 0.45, crowdCount: 1 },
        text: "荒廢電塔看起來早就斷電，周圍雜草長到腰。同夥在下面催你剪兩截紅銅換錢。爬到中段，上方傳來細細的滋滋聲，像蟲鳴。",
        choices: [
          {
            label: "夜風太冷手麻了，先爬下去",
            hint: "紅銅雖香・變烤肉就不香了",
            next: "E197",
            actionHint: { type: "safe" }
          },
          {
            label: "應該是廢線，先剪一截試試",
            hint: "說不定只是風吹過鐵架的聲音",
            next: 2,
            actionHint: { type: "climb" }
          }
        ]
      },
      2: {
        title: "同夥在下面喊",
        sceneHint: { bg: "powerline", caption: "電塔頂端・同夥在下面把風", actorX: 0.62, crowdCount: 1 },
        text: "你跨上橫擔，剪刀逼近銅線。握把包著厚厚的橡膠，同夥喊：「絕緣的啦，剪！」你想，都爬到這麼高了。",
        choices: [
          {
            label: "不甘心白爬一趟，還是下去改天再來",
            hint: "剪刀買新的就好・人沒焦掉就是賺",
            next: "E198",
            actionHint: { type: "safe" }
          },
          {
            label: "握把有絕緣橡膠，一剪下去",
            hint: "這幾十公斤銅線今天一定要帶走",
            next: "E199",
            actionHint: { type: "spark" }
          }
        ]
      }
    }
  },
  {
    id: "p02_atm_drag",
    category: "classic",
    tarot: { num: 2, roman: "II", name: "錢幣二", suit: "pentacles", keyword: "失控擺錘" },
    year: "2011",
    location: "深夜街角・超商門口柏油路",
    title: "綁在車尾的半噸鋼鐵",
    prophecy: "「拖著沉重貪念狂奔的人，轉彎時總會被身後的重量追上。」",
    meta: {
      "目標重量": "約 450 公斤自動提款機",
      "拖曳工具": "一般家用舊貨卡 + 鋼纜",
      "後方狀況": "遠處已經隱約傳來警笛聲"
    },
    steps: {
      1: {
        title: "拖出門檻的鋼鐵機台",
        sceneHint: { bg: "highway", caption: "深夜街道・貨卡車尾用鋼纜綁著 ATM", actorX: 0.45, crowdCount: 1 },
        text: "鋼纜拖出四百公斤提款機，車尾被扯得左右亂晃。同夥大喊：「再踩油門就進巷子了！」",
        choices: [
          {
            label: "車尾晃太大，砍斷鋼纜放棄",
            hint: "至少貨卡沒被自己拽翻",
            next: "E200",
            actionHint: { type: "safe" }
          },
          {
            label: "死踩油門拖進巷子，快點閃人",
            hint: "這台裡面少說有好幾百萬現金",
            next: 2,
            actionHint: { type: "brace" }
          }
        ]
      },
      2: {
        title: "前面右轉的小巷",
        sceneHint: { bg: "highway", caption: "十字路口・後方警車燈越來越近", actorX: 0.56, crowdCount: 1 },
        text: "後方閃出警車燈，提款機在車後拖得火花四濺。前面路口右轉就是小巷，甩個尾就能把警車擋在後面。",
        choices: [
          {
            label: "棄車分頭跑，提款機不要了",
            hint: "棄車保帥先逃進暗巷",
            next: "E201",
            actionHint: { type: "safe" }
          },
          {
            label: "急煞甩尾過彎，用提款機擋警車",
            hint: "只要過了這個彎就安全了",
            next: "E202",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "p03_vacuum_gas",
    category: "classic",
    tarot: { num: 3, roman: "III", name: "錢幣三", suit: "pentacles", keyword: "電火引燃" },
    year: "2001",
    location: "公寓車棚・深夜停車位",
    title: "延長線接上的抽油幫浦",
    prophecy: "「把風與火放進同一個密封罐裡，只需要一眨眼的旋轉。」",
    meta: {
      "抽油道具": "家用 1200W 有刷吸塵器",
      "目標油箱": "加滿汽油的鄰居休旅車",
      "省錢誘因": "想免費抽滿整桶油省油錢"
    },
    steps: {
      1: {
        title: "插在延長線上的吸塵器",
        sceneHint: { bg: "workshop", caption: "昏暗車棚・吸塵器軟管正對著汽車油箱口", actorX: 0.45, crowdCount: 0 },
        text: "懶得去加油站，你想用大吸塵器抽隔壁廢車幾十公升汽油。軟管已插進油箱，手正握著插頭。",
        choices: [
          {
            label: "懶得拉延長線，用嘴吸管虹吸吧",
            hint: "口腔消毒完畢・巷子沒炸",
            next: "E203",
            actionHint: { type: "safe" }
          },
          {
            label: "馬達離很遠，先點按1秒試吸力",
            hint: "吸進去的是液態油又不是火",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "再十秒就抽滿",
        sceneHint: { bg: "workshop", caption: "車庫・軟管裡的汽油正往上走", actorX: 0.52, crowdCount: 0 },
        text: "吸塵器嗡嗡運轉，軟管裡看得到汽油在往上走。再撐十秒就滿了，你捨不得現在停手。",
        choices: [
          {
            label: "捨不得也先拔插頭，開門通風",
            hint: "差半秒整個車棚變成火球",
            next: "E204",
            actionHint: { type: "safe" }
          },
          {
            label: "吸得正順，撐十秒抽滿再關",
            hint: "再幾秒鐘整桶就滿了",
            next: "E205",
            actionHint: { type: "blast" }
          }
        ]
      }
    }
  },
  {
    id: "p04_car_jack",
    category: "classic",
    tarot: { num: 4, roman: "IV", name: "錢幣四", suit: "pentacles", keyword: "單臂支撐" },
    year: "2010",
    location: "住家車道・略為傾斜的路面",
    title: "單靠細螺桿撐起的車底",
    prophecy: "「把性命託付給單一的支點時，任何微小的晃動都是最後的警告。」",
    meta: {
      "支撐工具": "單支隨車菱形千斤頂",
      "車輛重量": "約 1,450 公斤房車",
      "時間壓力": "朋友催著五分鐘換完墊片出門"
    },
    steps: {
      1: {
        title: "頂起半邊車頭的車道",
        sceneHint: { bg: "workshop", caption: "斜坡車道・房車僅靠單支菱形千斤頂撐起", actorX: 0.45, crowdCount: 1 },
        text: "底盤漏油急著修，朋友看錶催促：「鎖兩顆螺絲不到五分鐘，直接鑽進去就好別借頂車架了。」",
        choices: [
          {
            label: "不賭細螺桿，去借兩座頂車架",
            hint: "去隔壁借兩座支架・多等五分鐘",
            next: "E206",
            actionHint: { type: "safe" }
          },
          {
            label: "檢查頂點穩當後，直接鑽車底",
            hint: "才鎖兩顆螺絲幾分鐘而已",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "最後一顆生鏽螺絲",
        sceneHint: { bg: "workshop", caption: "車底・扳手卡著生鏽螺絲", actorX: 0.56, crowdCount: 1 },
        text: "你滑進車底，扳手卡住生鏽螺絲，得用全身力氣才扳得動。再一下應該就鬆了。",
        choices: [
          {
            label: "滑出來去借頂車架，今天修不完",
            hint: "極限滑壘躲過一點四噸重壓",
            next: "E207",
            actionHint: { type: "safe" }
          },
          {
            label: "再一下就鬆了，用力扳開它",
            hint: "剩下半圈就鎖完了",
            next: "E208",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "p05_train_roof_fare",
    category: "classic",
    tarot: { num: 5, roman: "V", name: "錢幣五", suit: "pentacles", keyword: "無形天網" },
    year: "2013",
    location: "城際鐵路貨站・電氣化車頂",
    title: "省下幾百塊的免費車頂",
    prophecy: "「頭頂看不見的線，比月台上的驗票閘門更不講情面。」",
    meta: {
      "供電電壓": "25,000 伏特交流架空線",
      "省下金額": "跨城列車票價約 600 元",
      "逃票方式": "趁夜攀爬貨車車頂偷渡"
    },
    steps: {
      1: {
        title: "貨場柵欄旁的維修鐵梯",
        sceneHint: { bg: "bridge", caption: "電氣化鐵道・車頂上方懸掛著兩萬五千伏特電網", actorX: 0.45, crowdCount: 1 },
        text: "跨城車票貴得肉痛，旅伴吹噓爬貨車尾梯上車頂就能免費搭。站在鐵絲網缺口，你望著月台。",
        choices: [
          {
            label: "再貴也買票，旅費少一大截",
            hint: "六百塊買一張絕緣車票",
            next: "E209",
            actionHint: { type: "safe" }
          },
          {
            label: "抓車尾鐵梯爬幾格，探頭看看",
            hint: "只要不站起來應該碰不到電線",
            next: 2,
            actionHint: { type: "climb" }
          }
        ]
      },
      2: {
        title: "快開的列車",
        sceneHint: { bg: "bridge", caption: "車頂邊緣・旅伴催你快上來", actorX: 0.62, crowdCount: 1 },
        text: "頭探出車頂，上面黑黑的，只有一排電線在頭上一公尺多。旅伴說：「快上來，車要開了！」你想，躺平應該就碰不到。",
        choices: [
          {
            label: "還是爬下去，乖乖排隊買票",
            hint: "上方怪聲太大・先退回車廂連接處",
            next: "E210",
            actionHint: { type: "safe" }
          },
          {
            label: "車要開了，跨上車頂找凹槽躺平",
            hint: "不要舉手就不會碰到電線吧",
            next: "E211",
            actionHint: { type: "spark" }
          }
        ]
      }
    }
  },
  {
    id: "p06_chimney_burglar",
    category: "classic",
    tarot: { num: 6, roman: "VI", name: "錢幣六", suit: "pentacles", keyword: "窄門反鎖" },
    year: "2007",
    location: "美式餐廳屋頂・金屬排煙管",
    title: "滑進油煙漏斗的神偷",
    prophecy: "「只管往下滑的人，往往忘記自己能不能再往上爬回來。」",
    meta: {
      "管道材質": "不鏽鋼商用廚房排煙管",
      "管道寬度": "中段急遽收窄至 38 公分",
      "目標物": "一樓打烊餐廳收銀機"
    },
    steps: {
      1: {
        title: "打烊餐廳的屋頂排煙罩",
        sceneHint: { bg: "roof", caption: "深夜屋頂・不鏽鋼煙囪蓋子已被撬開", actorX: 0.45, crowdCount: 0 },
        text: "一樓門窗全裝了鐵窗，只剩屋頂排油煙煙囪沒鎖。撬開頂蓋往下看，似乎能直接滑進廚房。",
        choices: [
          {
            label: "油垢厚到能炒菜，蓋回去換家搶",
            hint: "神偷也是會挑工作環境的",
            next: "E212",
            actionHint: { type: "safe" }
          },
          {
            label: "雙腿伸進煙囪，試試能不能撐住",
            hint: "電影裡的偵探都從煙囪進去的",
            next: 2,
            actionHint: { type: "climb" }
          }
        ]
      },
      2: {
        title: "下去一公尺",
        sceneHint: { bg: "roof", caption: "金屬煙囪內・內壁油油滑滑", actorX: 0.65, crowdCount: 0 },
        text: "下去一公尺，內壁油油滑滑的，腰卡在比較窄的地方。舉直雙手讓肩膀變窄，好像就能順著油滑下去。",
        choices: [
          {
            label: "卡著動不了，丟臉打119求救",
            hint: "進警局吃牢飯至少還有呼吸",
            next: "E213",
            actionHint: { type: "safe" }
          },
          {
            label: "舉直雙手，靠油滑到底",
            hint: "再往下半公尺應該就寬了",
            next: "E214",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "p07_roof_sofa",
    category: "classic",
    tarot: { num: 7, roman: "VII", name: "錢幣七", suit: "pentacles", keyword: "微薄之省" },
    year: "2012",
    location: "快速道路引道・轎車車頂",
    title: "伸手壓住的雙人皮沙發",
    prophecy: "「把風帆架在車頂的人，很快就會發現公路上有多少陣風。」",
    meta: {
      "載運物件": "長 1.8 公尺雙人皮沙發",
      "固定方式": "無車頂架・僅靠兩人伸手壓住",
      "省下運費": "1,500 元小貨車費"
    },
    steps: {
      1: {
        title: "半小時內搬走就免費",
        decoys: [{"label": "塞進後座一半，車門開著慢慢開", "os": "塞得進一半，總比放在車頂穩。"}, {"label": "綁在車尾拖著走，皮面應該耐磨", "os": "皮沙發本來就耐操，磨到再擦一擦就好。"}],
        truthLabel: "搬上車頂壓好，低速開出巷子試試",
        truthOs: "一千五夠吃三頓了，慢慢開能出什麼事。",
        sceneHint: { bg: "highway", caption: "巷口路邊・雙人沙發架在無行李架轎車頂", actorX: 0.45, crowdCount: 1 },
        text: "一張雙人皮沙發，半小時內搬走就免費；叫小貨車要一千五。朋友拍拍車頂：「放上面，我們兩個伸手壓著，十公里而已。」",
        choices: [
          {
            label: "車頂太滑了，花一千五叫小貨車",
            hint: "多花一千五百元運費",
            next: "E215",
            actionHint: { type: "safe" }
          },
          {
            label: "搬上車頂壓好，低速開出巷試穩",
            hint: "我們兩個人手臂力氣很大",
            next: 2,
            actionHint: { type: "brace" }
          }
        ]
      },
      2: {
        title: "再兩個出口",
        decoys: [{"label": "叫朋友爬出車窗，坐上沙發壓住", "os": "人坐上去就是最重的一塊，風吹不動。"}, {"label": "邊開邊左右蛇行，讓風從側面吹", "os": "風從正面灌才會掀，換個角度就好。"}],
        truthLabel: "身體再探出去壓住，叫朋友開快",
        truthOs: "開快一點早點到，再撐兩分鐘就好。",
        sceneHint: { bg: "highway", caption: "高架道路・兩人伸手壓著沙發", actorX: 0.54, crowdCount: 1 },
        text: "上了高架，時速六十，沙發被風一陣一陣往上掀，你跟朋友的手臂都快沒力了。再兩個出口就到家。",
        choices: [
          {
            label: "嫌麻煩也在路肩停車，重新想辦法",
            hint: "及時靠邊沒讓沙發起飛",
            next: "E216",
            actionHint: { type: "safe" }
          },
          {
            label: "身體再探出去壓住，叫朋友開快",
            hint: "只要撐過這段高架橋就到了",
            next: "E217",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "p08_scrap_boat",
    category: "classic",
    tarot: { num: 8, roman: "VIII", name: "錢幣八", suit: "pentacles", keyword: "貪載沉舟" },
    year: "2009",
    location: "舊港河道・無動力小鋁船",
    title: "吃水線下的免費廢鐵",
    prophecy: "「水從來不會計較你背上的寶藏值多少錢，它只計算重量。」",
    meta: {
      "載運工具": "小型平底鋁船",
      "裝載物件": "廢棄生鏽鑄鐵與鋼管",
      "剩餘乾舷": "船緣離水面僅剩 6 公分"
    },
    steps: {
      1: {
        title: "堆滿廢鐵的廢棄碼頭",
        sceneHint: { bg: "river", caption: "舊港岸邊・小船已經裝到幾乎貼近水面", actorX: 0.45, crowdCount: 0 },
        text: "對岸廢廠有免費鑄鐵能賺五千。裝完鐵塊，小鋁船吃水很深，但河面平靜得像鏡子，岸上還有馬達沒搬。",
        choices: [
          {
            label: "卸下大塊鑄鐵，少賺一半",
            hint: "分兩趟載比沉船划算",
            next: "E218",
            actionHint: { type: "safe" }
          },
          {
            label: "塞進船頭配重，划離碼頭試試",
            hint: "河面這麼平靜應該撐得住",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "只剩一半的對岸",
        sceneHint: { bg: "river", caption: "河道中央・對岸只剩一半", actorX: 0.62, crowdCount: 0 },
        text: "划出十幾公尺，一艘小艇經過，帶起一陣小小的波浪，船底多了一點水。對岸只剩一半距離。",
        choices: [
          {
            label: "忍痛把鐵塊推下河，空船划回去",
            hint: "棄貨跳船順利游回淺灘",
            next: "E219",
            actionHint: { type: "safe" }
          },
          {
            label: "邊舀水邊划，一口氣划到對岸",
            hint: "捨不得丟掉這幾千塊廢鐵",
            next: "E220",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "p10_tank_valve",
    category: "classic",
    tarot: { num: 9, roman: "IX", name: "錢幣九", suit: "pentacles", keyword: "封存之毒" },
    year: "2006",
    location: "荒廢化工廠・室外老舊儲槽",
    title: "閃著銅光的最後一顆閥門",
    prophecy: "「荒廢院落裡最亮眼的金屬，往往正替某種沉睡的氣息守門。」",
    meta: {
      "目標金屬": "重約 15 公斤高價黃銅閥門",
      "儲槽狀態": "管線腐蝕但內部仍密封",
      "隨身工具": "大號活動板手"
    },
    steps: {
      1: {
        title: "荒草漫漫的化工廠儲槽區",
        sceneHint: { bg: "ruins", caption: "廢棄廠區・斑駁儲槽上連著閃亮黃銅閥門", actorX: 0.45, crowdCount: 0 },
        text: "老化工廠鐵槽上裝著黃銅閥門，拆去賣少說兩三千。你爬上鐵梯，手電筒照到一張褪色的黃色標籤，字已經看不清楚。",
        choices: [
          {
            label: "閥門鏽死了，改撿旁邊散落鐵管",
            hint: "毒氣比兩千塊銅價兇多了",
            next: "E221",
            actionHint: { type: "safe" }
          },
          {
            label: "倒閉這麼久早空了，輕轉半圈試",
            hint: "管線應該早就漏光了吧",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "鬆了半圈的螺栓",
        sceneHint: { bg: "ruins", caption: "鐵梯平台・螺栓鬆了半圈", actorX: 0.56, crowdCount: 0 },
        text: "螺栓轉鬆半圈，接縫處「嘶」了一聲就停了。應該是槽裡殘留的一點點，你覺得再兩圈就拆下來了。",
        choices: [
          {
            label: "覺得不對勁，先爬下去等它散",
            hint: "早跑三秒免於當場窒息",
            next: "E222",
            actionHint: { type: "safe" }
          },
          {
            label: "殘氣而已，拉衣服遮口鼻轉開",
            hint: "漏完就沒事了・銅閥已經鬆了",
            next: "E223",
            actionHint: { type: "blast" }
          }
        ]
      }
    }
  },
  {
    id: "p11_gas_bag",
    category: "classic",
    tarot: { num: 10, roman: "X", name: "錢幣十", suit: "pentacles", keyword: "薄袋盛火" },
    year: "2019",
    location: "自助加油站・搶便宜油價夜",
    title: "裝進超市提袋的廉價汽油",
    prophecy: "「為了一點點差價而把火焰裝進薄紙裡的人，連震動都不敢承受。」",
    meta: {
      "盛裝容器": "超市薄型高密度聚乙烯塑膠袋",
      "省錢動機": "隔天油價每公升調漲兩元",
      "存放位置": "密閉轎車後車廂"
    },
    steps: {
      1: {
        title: "深夜自助加油島旁",
        sceneHint: { bg: "highway", caption: "自助加油站・手裡只剩幾只超市買菜塑膠袋", actorX: 0.45, crowdCount: 0 },
        text: "油價明晚大漲，想多囤二十公升汽油卻沒油桶，車廂只剩兩個塑膠袋，商店油桶賣兩百。",
        choices: [
          {
            label: "花兩百買正規紅色油桶",
            hint: "兩百塊買整台車不被炸毀",
            next: "E224",
            actionHint: { type: "safe" }
          },
          {
            label: "雙層塑膠袋綁緊放車廂",
            hint: "才開十分鐘就到家了不會破",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "開了兩百公尺",
        sceneHint: { bg: "highway", caption: "行駛道路・袋子綁在後車廂", actorX: 0.56, crowdCount: 0 },
        text: "開了兩百公尺，車裡有一點汽油味，袋子綁得很緊，看起來沒破。開窗吹一下應該就散了，你習慣性摸向口袋裡的菸。",
        choices: [
          {
            label: "嫌麻煩也靠邊停，開車門檢查袋子",
            hint: "地毯臭掉總比整台燒光好",
            next: "E225",
            actionHint: { type: "safe" }
          },
          {
            label: "開窗散味，點根菸提神繼續開",
            hint: "把窗戶打開通風就沒事了吧",
            next: "E226",
            actionHint: { type: "blast" }
          }
        ]
      }
    }
  },
  {
    id: "p13_train_jump_fare",
    category: "classic",
    tarot: { num: 11, roman: "侍者", name: "錢幣侍者", suit: "pentacles", keyword: "急功棄車" },
    year: "2010",
    location: "郊外快鐵車廂・緊急手拉門",
    title: "查票員來臨前的八十時速",
    prophecy: "「不想付給車站這張車票的人，往往得用全身骨頭向碎石地繳費。」",
    meta: {
      "列車時速": "約 80 公里／小時",
      "逃票代價": "罰款約 2,500 元",
      "同行慫恿": "損友叫你跳進旁邊草叢滾一下就好"
    },
    steps: {
      1: {
        title: "通往車門的走道",
        sceneHint: { bg: "bridge", caption: "快鐵車廂・查票員正從前一節走進來", actorX: 0.45, crowdCount: 1 },
        text: "沒買票偷搭快車，查票員已到前節。損友拉你到車門低聲說：「快開門跳草坡省兩千五！」",
        choices: [
          {
            label: "乖乖認罰，罰款是票價三倍",
            hint: "兩千五買雙腿完整超便宜",
            next: "E227",
            actionHint: { type: "safe" }
          },
          {
            label: "拉開緊急門鎖推縫，探頭看草坡",
            hint: "旁邊是草地應該不會摔太痛",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "門外的草坡",
        sceneHint: { bg: "bridge", caption: "車門邊・查票員正走過來", actorX: 0.65, crowdCount: 1 },
        text: "門拉開一半，外面是一大片柔軟的草坡，看起來比彈簧床還軟。損友說：「彎腿護頭滾一圈就好，電影都這樣跳。」",
        choices: [
          {
            label: "關上門，舉手跟查票員補票",
            hint: "風壓讓我一秒決定老實做人",
            next: "E228",
            actionHint: { type: "safe" }
          },
          {
            label: "彎腿護頭，往草坡跳下去",
            hint: "電影動作片都是這樣滾過去的",
            next: "E229",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "p14_tide_park",
    category: "classic",
    tarot: { num: 12, roman: "騎士", name: "錢幣騎士", suit: "pentacles", keyword: "忘潮貪夜" },
    year: "2014",
    location: "海灣沙灘・退潮潮間帶",
    title: "省下兩百元的沙灘車位",
    prophecy: "「大海每日兩次收回它借出的土地，從不提前發送催繳通知。」",
    meta: {
      "停車地點": "退潮後的平整硬沙灘",
      "省下費用": "200 元過夜停車費",
      "夜間風險": "凌晨三點滿潮線高過車頂"
    },
    steps: {
      1: {
        title: "夕陽下的寬闊退潮沙灘",
        sceneHint: { bg: "river", caption: "海岸沙灘・退潮沙地平坦寬闊無人收費", actorX: 0.45, crowdCount: 1 },
        text: "過夜停車場一晚兩百，退潮沙灘又寬又硬不會打滑，旁還有車露營。朋友笑說省錢買兩手啤酒。",
        choices: [
          {
            label: "花兩百停車費，開回柏油路",
            hint: "兩百塊停車費免了買新車",
            next: "E230",
            actionHint: { type: "safe" }
          },
          {
            label: "直接停平硬沙地上睡一晚",
            hint: "海水離這裡還有兩百公尺遠",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "淹到輪框一半",
        sceneHint: { bg: "river", caption: "深夜漲潮・冰冷海水淹至車輪輪框一半", actorX: 0.58, crowdCount: 1 },
        text: "凌晨三點，車外嘩嘩的水聲把你吵醒，輪子周圍都是水，不過才淹到輪框一半。倒車應該就能開回硬沙地。",
        choices: [
          {
            label: "只抓錢包手機涉水上岸，車不要了",
            hint: "先退上岸叫拖吊・人別陷在泥裡",
            next: "E231",
            actionHint: { type: "safe" }
          },
          {
            label: "關好門，打倒退檔開回去",
            hint: "再催一下輪胎就抓到沙了",
            next: "E232",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "p16_safe_bed",
    category: "classic",
    tarot: { num: 13, roman: "皇后", name: "錢幣皇后", suit: "pentacles", keyword: "枕畔尋寶" },
    year: "1995",
    location: "民宅臥室・雙人彈簧床墊",
    title: "抬上軟床的舊鐵保險箱",
    prophecy: "「把未知的鐵盒搬進最柔軟的巢穴，卻用最灼熱的齒輪喚醒它。」",
    meta: {
      "物品來源": "跳蚤市場便宜買來的無鑰匙舊保險箱",
      "破拆工具": "高轉速手持砂輪切割機",
      "作業平台": "充滿易燃海綿的雙人床墊"
    },
    steps: {
      1: {
        title: "臥室大床上的沉重鐵盒",
        sceneHint: { bg: "table", caption: "臥室床鋪・五十公斤舊保險箱壓在棉被上", actorX: 0.45, crowdCount: 0 },
        text: "跳蚤市場買的五十公斤鐵保險箱沒密碼，嫌地板太吵，你搬上雙人床墊插上砂輪機想自己切。",
        choices: [
          {
            label: "搬下樓找鎖匠，開鎖費三千",
            hint: "至少沒把臥室跟雙人床炸飛",
            next: "E233",
            actionHint: { type: "safe" }
          },
          {
            label: "戴護目鏡開機，先輕切門鉸鏈",
            hint: "切開門鎖五分鐘就能看寶物了",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "只差幾公釐的鎖舌",
        sceneHint: { bg: "table", caption: "臥室床上・鎖舌只差幾公釐", actorX: 0.54, crowdCount: 0 },
        text: "砂輪片咬進鋼板，鎖舌只差幾公釐，裡面好像有東西在響。你滿腦子只想快點看到裡面。",
        choices: [
          {
            label: "按捺住性子停機，先把床單被子搬開",
            hint: "差點引爆裡面的老彈藥",
            next: "E234",
            actionHint: { type: "safe" }
          },
          {
            label: "差幾公釐，墊條毛巾繼續切",
            hint: "再撐十秒就看到裡面有什麼了",
            next: "E235",
            actionHint: { type: "blast" }
          }
        ]
      }
    }
  },
  {
    id: "p19_drill_shell",
    category: "classic",
    tarot: { num: 14, roman: "國王", name: "錢幣國王", suit: "pentacles", keyword: "掘土驚雷" },
    year: "2003",
    location: "東歐農村院子・虎鉗工作檯",
    title: "田裡挖出的生鏽鐵罐",
    prophecy: "「有些在土裡沉睡了數十年的鐵器，比金幣更不歡迎鑽頭的問候。」",
    meta: {
      "拾獲物品": "生鏽密封的圓柱形重鐵罐",
      "真實身分": "戰時遺留高爆未爆砲彈",
      "破拆工具": "工業用高轉速手提電鑽"
    },
    steps: {
      1: {
        title: "犁田挖出的沉重鐵疙瘩",
        sceneHint: { bg: "workshop", caption: "農村工作檯・虎鉗夾著一顆泥土斑駁的金屬圓筒", actorX: 0.45, crowdCount: 1 },
        text: "翻土挖出沉甸甸的生鏽圓柱鐵罐，鄰居圍觀猜裡面封著戰時銀幣，催你拿工作檯大電鑽鑽洞看。",
        choices: [
          {
            label: "不碰了，打電話請警察來看",
            hint: "先停手通報・這鐵疙瘩看起來不單純",
            next: "E236",
            actionHint: { type: "safe" }
          },
          {
            label: "夾上虎鉗，先拿小鐵鎚輕敲測厚",
            hint: "沉甸甸的搞不好真有寶物",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "鑽頭頂在黃銅帽蓋之前",
        sceneHint: { bg: "workshop", caption: "虎鉗台上・高轉速電鑽正對準頂端黃銅圓帽", actorX: 0.56, crowdCount: 1 },
        text: "鐵罐鏽得很厲害，頂端有個黃銅螺紋蓋，敲起來聲音很悶，裡面像塞得滿滿的。鄰居說：「蓋子轉不開，從黃銅鑽最快。」",
        choices: [
          {
            label: "還是交給警察，被鄰居說膽小",
            hint: "被鄰居笑放過發財機會",
            next: "E237",
            actionHint: { type: "safe" }
          },
          {
            label: "黃銅比較軟，從蓋子鑽進去",
            hint: "這麼厚實一定藏著好東西",
            next: "E238",
            actionHint: { type: "blast" }
          }
        ]
      }
    }
  }
];

Object.assign(ENDINGS, PENTACLES_ENDINGS);
CASES.push(...PENTACLES_CASES);

PENTACLES_CASES.forEach((c) => {
  const num = c.tarot && typeof c.tarot.num === "number" ? c.tarot.num : -1;
  const deckEntry = TAROT_DECK.find((entry) => entry.suit === "pentacles" && entry.num === num);
  if (deckEntry) deckEntry.caseId = c.id;
});
