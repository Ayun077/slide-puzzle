// 寶劍・風（Swords）14 案與 42 個結局（E155 - E196）
// 依附於 cases.js 的 CASES / ENDINGS / TAROT_DECK 之上

const SWORDS_ENDINGS = {
  E155: {
    id: "E155",
    tier: "upright",
    title: "正位・摸黑找石頭的狼狽",
    subtitle: "把槍插回腰間，改在路邊草叢摸黑找石塊",
    cause: "在荒郊拋錨時放棄拿佩槍當鐵鎚，忍受朋友嫌棄慢動作。",
    summary: "你把槍插回腰間、反問副駕借那雙硬底登山靴來踹輪圈蓋，雖然鞋頭踹到脫膠還是沒搞定，最後乖乖找石塊敲開，至少沒有子彈貫穿胸口。",
    survival: "倖存（弄髒雙手、延誤行程）",
    lesson: "所有實彈武器無論看起來多像一塊沉重的鐵塊，內部結構都不適合拿來承受撞擊。"
  },
  E156: {
    id: "E156",
    tier: "upright",
    title: "正位・等道路救援的拖吊費",
    subtitle: "退回車旁打電話叫拖吊車，承擔高額夜間出車費",
    cause: "看見槍管對準自己胸口後立刻收手，拒絕硬敲。",
    summary: "你盯著對準自己肋骨的槍口突然清醒：「這工作交給道路救援比較划算」，花三千塊等拖吊車來處理，省下一筆外科手術費。",
    survival: "倖存（破財三千元、苦等兩小時）",
    lesson: "拿槍柄敲東西時，槍口唯一能朝向的方向通常就是拿著它的人。"
  },
  E157: {
    id: "E157",
    tier: "reversed",
    title: "逆位・握把上的撞擊波",
    subtitle: "握住槍管拿實彈手槍當鐵鎚敲擊，走火擊中自己",
    cause: "將上膛手槍反握當作鎚具用力敲擊堅硬輪圈／車窗。",
    summary: "你雙手握住槍管，打算用厚實的金屬握把猛力砸開卡死的輪軸蓋。第一下敲擊產生的劇烈震動直接觸發擊針，近距離射出的子彈貫穿胸口，現場只剩副駕同伴呆愣在原地。",
    survival: "當場罹難（近距離走火貫穿）",
    lesson: "擊發機構只需要一瞬間的慣性錯位，就會把鐵鎚變回手槍。"
  },

  E158: {
    id: "E158",
    tier: "upright",
    title: "正位・去租電動綠籬機",
    subtitle: "放下發動中的草坪機，花錢去五金行租正規樹籬剪",
    cause: "拒絕同行鄰居的「省錢妙招」，不將輪式割草機抬離地面。",
    summary: "你把割草機熄火推回倉庫，順便虧鄰居「今天主場讓給你，我去五金行買冰飲順便租正規綠籬機」，多花八百租金但十隻手指都在。",
    survival: "倖存（花錢租機具、被鄰居笑太謹慎）",
    lesson: "推式割草機的重量與旋轉力矩是靠四顆輪子在地面平衡的，一旦離地就會變成失控的風扇。"
  },
  E159: {
    id: "E159",
    tier: "upright",
    title: "正位・丟掉機身的退場",
    subtitle: "剛抬到腰際感覺機身甩偏，立刻鬆手跳開保命",
    cause: "察覺高速刀片帶來的陀螺效應把人往樹叢拉，馬上放手。",
    summary: "感覺三千轉鋼片快脫手時你立刻大喊「爆走啦！」同時鬆手跳開，機器砸爛半排花盆後熄火，花盆碎了可以再買，人沒事就好。",
    survival: "倖存（機器摔壞、花盆全毀）",
    lesson: "在空中高速旋轉的鋼片會像陀螺一樣反抗任何角度改變，雙手根本抓不住。"
  },
  E160: {
    id: "E160",
    tier: "reversed",
    title: "逆位・空中的三千轉鋼刃",
    subtitle: "兩人抬起運轉中的割草機修剪樹籬，機身失衡反切",
    cause: "將未熄火的輪式割草機抬至胸口高度橫向揮動。",
    summary: "為了省下請園藝師傅的工錢，你們一人一邊把運轉中的割草機舉到樹籬高度。刀片掃進粗樹枝瞬間產生強烈反彈，失衡的機身直接朝內側滑落，高速鋼刃切開了主動脈。",
    survival: "傷重不治（高速刀刃切割）",
    lesson: "永遠不要讓應該貼地運作的旋轉刀片進入與你胸腹齊平的高度。"
  },

  E161: {
    id: "E161",
    tier: "upright",
    title: "正位・玻璃窗內的反光",
    subtitle: "把頭縮回車廂內隔窗拍攝，接受畫面有窗框反光",
    cause: "聽到車長警告與風聲嘯叫後關上氣窗，不再探身。",
    summary: "你用外套遮住背後反光貼緊雙層玻璃按下快門，笑稱「這叫電影感冷調濾鏡，網美都這樣拍」，靠攝影技巧交出一張安全大片。",
    survival: "倖存（照片畫質平庸）",
    lesson: "時速一百公里的風壓下，你聽不見旁邊鐵塔或號誌桿逼近的聲音。"
  },
  E162: {
    id: "E162",
    tier: "upright",
    title: "正位・擦過髮梢的鐵架風壓",
    subtitle: "在號誌架閃過前一秒猛地縮頭，嚇出整身冷汗",
    cause: "眼角餘光瞥見前方電氣化門架貼近車身，瞬間下蹲。",
    summary: "眼角瞥見鋼柱黑影瞬間你像地鼠一樣縮進車廂座位，事後淡定笑說「剛才那叫風壓閃避」，帽子送給峽谷當紀念品。",
    survival: "倖存（遺失帽子與驚嚇）",
    lesson: "鐵路沿線的淨空界限是為車廂寬度設計的，從來沒有多算二十公分的頭顱空間。"
  },
  E163: {
    id: "E163",
    tier: "reversed",
    title: "逆位・彎道旁的鐵柱",
    subtitle: "把頭伸出高速觀光列車外拍照，遭軌道旁號誌架擊中",
    cause: "在高速行駛列車上將頭部與上半身探出車窗取景。",
    summary: "你對著前方車廂裡的旅伴大喊幫我錄影，整個頭顱探出車窗迎風對焦。列車高速通過橋樑轉轍處，距離車體不到十五公分的鋼製號誌支柱在零點一秒內迎面撞上。",
    survival: "當場罹難（高速鈍器撞擊頭部）",
    lesson: "車窗上的「禁止探頭」貼紙不是為了美觀，每一公分外都是鋼鐵淨空線。"
  },

  E164: {
    id: "E164",
    tier: "upright",
    title: "正位・坐在車廂裡的兩個小時",
    subtitle: "按下緊急通話鈕待在原地等消防隊，忍受悶熱與遲到",
    cause: "儘管門縫已露出半層走廊，仍堅持不攀爬半卡住的電梯。",
    summary: "你盤腿坐在電梯裡並在公司群組發實況：「各位先開會，我在五樓半當 VIP 觀眾」，合法蹺班七十分鐘等消防員安全救出。",
    survival: "倖存（會議大遲到、被笑膽小）",
    lesson: "只要電梯還沒完全斷電鎖死，看起來最穩的半開門縫正是整棟樓最危險的剪刀口。"
  },
  E165: {
    id: "E165",
    tier: "upright",
    title: "正位・縮回腳踝的瞬間",
    subtitle: "剛準備把腳伸出門縫就聽見馬達嗡鳴，立刻縮回箱內",
    cause: "察覺轎廂微震與鋼索聲響，迅速退回安全區。",
    summary: "聽見控制室「喀」一聲繼電器吸合聲瞬間縮回雙腿：「誰敢在斷頭台門縫前當試吃品！」下一秒轎廂猛地往上升了半層。",
    survival: "倖存（膝蓋撞傷、驚魂未定）",
    lesson: "故障電梯最常發生的致命意外，就是在人身體一半在裡面、一半在外面的時候突然恢復供電。"
  },
  E166: {
    id: "E166",
    tier: "reversed",
    title: "逆位・五樓半的剪刀口",
    subtitle: "電梯故障停在樓層間強行爬出，遭突然啟動的轎廂夾斷",
    cause: "未斷電確認即從半懸空電梯門縫攀爬逃生。",
    summary: "你看著外面寬敞明亮的走廊，心想再不爬出去就會趕不上重要報告。當你上半身剛探出走廊地板、腰部還卡在門檻之間時，保護電路意外重啟，電梯轎廂瞬間向上拉升。",
    survival: "當場罹難（電梯井道剪夾重創）",
    lesson: "困在電梯裡絕對不會窒息，強行跨過樓層縫隙才會。"
  },

  E167: {
    id: "E167",
    tier: "upright",
    title: "正位・被吹飛的安全帽",
    subtitle: "眼睜睜看著帽子被吸進廢氣區報廢，保住停機坪位置",
    cause: "嚴守安全黃線外距離，不為撿拾個人物品靠近引擎。",
    summary: "你站在安全紅線外向那頂被氣流吹走的限量工作帽行注目禮：「祝你在渦輪裡旅途愉快，我明天重買一頂」，一頂帽子換自己不被絞碎。",
    survival: "倖存（賠帽子、遭主管責罵）",
    lesson: "噴射引擎在地面怠速時的吸氣範圍，比你以為的進氣口半徑還要寬上好幾倍。"
  },
  E168: {
    id: "E168",
    tier: "upright",
    title: "正位・撲倒在柏油線外的警告",
    subtitle: "剛跨過紅線就被氣流扯歪領口，立刻就地臥倒爬回",
    cause: "感受到強大吸力拉扯衣擺，瞬間趴低重心往後退。",
    summary: "感覺衣領被無形吸力扯住瞬間你使出「海豹趴地爬行」退回紅線外：「今天停機坪地板蠻燙的」，醜歸醜但沒被吸進引擎。",
    survival: "倖存（手掌擦傷、停飛處分）",
    lesson: "一旦進入渦輪扇葉的氣流錐體內，人類腿部的摩擦力根本抓不住柏油地面。"
  },
  E169: {
    id: "E169",
    tier: "reversed",
    title: "逆位・渦輪扇葉的漩渦",
    subtitle: "在噴射機進氣口旁跨線撿帽子，連人帶衣被吸入",
    cause: "無視地面安全警戒線，走入運轉中噴射引擎的進氣危險區。",
    summary: "你心想只要低頭快跑過去抓了就回，不會耽誤機坪作業。就在你彎腰伸手的一瞬間，怠速運轉中的噴射引擎吸氣氣流將你整個人連同衣物拔離地面，瞬間捲入高速旋轉的鈦合金扇葉之中。",
    survival: "當場罹難（吸入噴射引擎）",
    lesson: "渦輪進氣口前方的吸力沒有漸進過程，跨過那條線的瞬間就已經沒有回頭力氣。"
  },

  E170: {
    id: "E170",
    tier: "upright",
    title: "正位・從樹下借來梯子",
    subtitle: "放棄省事的樹上鋸法，乖乖爬下樹去借長梯",
    cause: "發現自己正坐在要被鋸掉的那一側樹幹上，立刻停鋸。",
    summary: "電鋸才切兩公分你突然發現自己好像在演卡通片，趕緊熄火爬下樹去倉庫架長梯：「差點成為牛頓力學的活教材。」",
    survival: "倖存（被屋主嫌拖延工時）",
    lesson: "在樹冠上工作前，永遠要先確認你坐的那一端連著樹幹，還是連著空氣。"
  },
  E171: {
    id: "E171",
    tier: "upright",
    title: "正位・抓緊主幹的狼狽",
    subtitle: "樹枝發出裂響時抱住主幹跳開，擦傷手臂保命",
    cause: "聽到木纖維劈裂聲後立刻丟下電鋸，抱住內側樹幹。",
    summary: "聽見木頭劈裂聲你立刻把電鋸往草地一扔、當場表演「無尾熊死抱主樹幹」，電鋸摔壞了至少人還穩穩掛在樹上。",
    survival: "倖存（電鋸摔壞、手臂擦傷）",
    lesson: "動畫片裡常出現的搞笑橋段，在現實中有六公尺高的重力加速度等著。"
  },
  E172: {
    id: "E172",
    tier: "reversed",
    title: "逆位・鋸斷支點的重力",
    subtitle: "站在樹枝外側鋸斷自己坐的那一段，連人帶枝墜落",
    cause: "誤判力學支點，站在懸空外側往樹幹方向鋸斷樹枝。",
    summary: "你騎在粗壯的橡樹橫枝上，專注盯著靠近主幹那側的鋸線，還得意自己手起刀落非常俐落。最後一公分的木纖維應聲斷裂時，你和整根重達兩百公斤的樹枝一起垂直砸向下方石磚庭院。",
    survival: "傷重不治（高處墜落與樹枝壓砸）",
    lesson: "無論電鋸多鋒利，地心引力永遠站在斷口的外側那一邊。"
  },

  E173: {
    id: "E173",
    tier: "upright",
    title: "正位・拔掉點火線的報廢品",
    subtitle: "忍住大家起鬨，把拆下來的氣囊直接送去報廢場",
    cause: "意識到火藥推進器威力相當於炸藥，放棄惡作劇實驗。",
    summary: "你拔掉電瓶接頭反虧同事：「這顆氣囊威力比鞭炮猛十倍，誰想飛上屋頂誰先坐」，宵夜沒賺到但車廠屋頂保住了。",
    survival: "倖存（掃了整間車廠的興）",
    lesson: "安全氣囊不是靠打氣機膨脹的，它是用固體火藥在千分之三十秒內爆開的。"
  },
  E174: {
    id: "E174",
    tier: "upright",
    title: "正位・只敢壓一塊輪胎試爆",
    subtitle: "改放一顆舊輪胎上去測試，被彈飛的高度嚇得臉色發白",
    cause: "臨時決定先拿廢輪胎替代真人坐上去通電。",
    summary: "你臨時搬來一顆二十公斤廢輪胎當替身試爆，一聲巨響過後輪胎直接飛穿車廠鐵皮屋頂，現場四名起鬨同事瞬間安靜。",
    survival: "倖存（屋頂砸破一個洞）",
    lesson: "能把一顆二十公斤的輪胎炸上三層樓高的威力，絕對不是屁股受得了的。"
  },
  E175: {
    id: "E175",
    tier: "reversed",
    title: "逆位・千分之三十秒的彈射",
    subtitle: "拆汽車安全氣囊當彈射坐墊玩，通電瞬間遭衝擊重創",
    cause: "直接坐在未固定之汽車安全氣囊模組上通電引爆。",
    summary: "你在同事的歡呼與鏡頭前盤腿坐上那個墊在木箱上的安全氣囊，大喊「三、二、一、通電！」。時速超過三百公里的爆轟氣囊瞬間把你拋撞上天花板鋼樑，脊椎與內臟同時遭受毀滅性重創。",
    survival: "傷重不治（爆炸衝擊與顱骨重創）",
    lesson: "安全氣囊在車內能救命，是因為有整個方向盤跟安全帶在分擔它的爆發力。"
  },

  E176: {
    id: "E176",
    tier: "upright",
    title: "正位・留在車廂連接處",
    subtitle: "吹著冷風待在車廂內，放棄上車頂拍「都市衝浪」",
    cause: "看見隧道口低矮警示燈後打消爬上車頂的念頭。",
    summary: "你把運動相機黏在車窗內側開縮時攝影：「裡面冷氣這麼涼，幹嘛去車頂吃風沙」，吹著冷氣一樣交出高架風景片。",
    survival: "倖存（影片素材泡湯）",
    lesson: "列車車頂距離高壓接觸網往往不到一公尺，不需要撞到天橋就已經進入電弧區。"
  },
  E177: {
    id: "E177",
    tier: "upright",
    title: "正位・伏在車頂縫隙逃生",
    subtitle: "剛爬上車頂就聽見風嘯與天橋逼近，死命趴平逃過一劫",
    cause: "察覺風速過快與前方陰影，立刻貼緊車頂鋼板。",
    summary: "看見前方天橋陰影壓過來瞬間你切換「貼地壁虎模式」死趴在凹槽裡，後背差五公分被鋼樑削平，下一站立刻逃下車。",
    survival: "倖存（衣物撕裂、遭鐵路警察開罰）",
    lesson: "在時速八十公里的列車頂上站立，你面對的不只是風壓，還有每一座跨線橋。"
  },
  E178: {
    id: "E178",
    tier: "reversed",
    title: "逆位・天橋底下的剪影",
    subtitle: "爬上行駛中的貨車／地鐵車頂衝浪，撞上跨線橋樑",
    cause: "在高速行駛列車車頂站立取景，未注意前方限高結構。",
    summary: "你雙手張開站在高速奔馳的列車頂端對鏡頭大笑，迎面而來的氣流讓你完全沒聽見同伴在後面的尖叫。當列車衝進低矮的跨線水泥天橋時，一切在瞬間歸於黑暗。",
    survival: "當場罹難（高速撞擊高架橋樑）",
    lesson: "隧道與天橋只替列車留出了高度，從來沒有替站在車頂上的人留過位置。"
  },

  E179: {
    id: "E179",
    tier: "upright",
    title: "正位・關閉主電源再清淤",
    subtitle: "忍住多花十五分鐘等刀盤停轉的麻煩，先切斷總開關",
    cause: "遵守機械安全規範，徹底斷電鎖定後才清理進料口。",
    summary: "你把長鋼筋遞給催最兇的工頭說「我剛好去上廁所，不然這根你先捅捅看？」最後還是關掉總電源等刀盤徹底停轉才清淤。",
    survival: "倖存（被工頭嫌動作慢）",
    lesson: "碎木機吃掉一根硬木只需要零點一秒，它根本分不出鋼筋跟手臂的差別。"
  },
  E180: {
    id: "E180",
    tier: "upright",
    title: "正位・鋼筋被咬走的瞬間放手",
    subtitle: "鋼筋一被捲入立刻鬆手退開，整根鐵條被絞成鐵屑",
    cause: "刀片咬住鋼筋前端時果斷放手，沒跟機器硬拔。",
    summary: "感覺刀齒咬住鋼筋瞬間你像摸到燙山芋一樣十指張開往後跌坐：「這條鐵送你當加菜！」機器絞斷鋼筋卡死，至少雙手完好。",
    survival: "倖存（機器損毀、遭扣工資）",
    lesson: "永遠不要把任何手持工具伸進還在旋轉的進料斗，因為機器的扭力比你大一百倍。"
  },
  E181: {
    id: "E181",
    tier: "reversed",
    title: "逆位・進料斗裡的反咬",
    subtitle: "拿鋼筋伸進運轉中的碎木機通阻塞，連人帶條被捲入",
    cause: "未關閉引擎即手持長鐵條伸入高速碎木機進料口疏通。",
    summary: "樹枝卡在進料口動彈不得，你拿起手邊的鐵條使勁往裡一捅，想趁機推下去。高速滾筒一瞬間咬住鐵條與你的袖口，甚至連眨眼的時間都不給，強大的扭力瞬間將你拖進進料斗。",
    survival: "當場罹難（機械捲入重創）",
    lesson: "對工業碎木機來說，你抓得越緊的工具，越像一條幫它把你拉進去的繩索。"
  },

  E182: {
    id: "E182",
    tier: "upright",
    title: "正位・朝地面斜角退彈",
    subtitle: "把槍口朝向空曠泥地靜待三十秒，不拿眼睛湊上去看",
    cause: "遵守射擊安全守則，啞彈時維持槍口朝向安全方向。",
    summary: "你反問起鬨朋友：「要照手電筒你自己站槍口前面照，我在後面幫你按」，穩穩朝沙包牆靜等一分鐘再退匣安全下場。",
    survival: "倖存（取消該輪射擊成績）",
    lesson: "所謂「遲發火」（Hangfire）的定義，就是子彈在扣完扳機幾秒後才決定真正點燃。"
  },
  E183: {
    id: "E183",
    tier: "upright",
    title: "正位・舉起槍管那一刻轉向",
    subtitle: "正想湊近瞄一眼時突然想起警告，趕緊把槍口移開",
    cause: "低頭查看槍膛前及時想起遲發火風險，將槍口指向地面。",
    summary: "低頭前突然覺得槍管有點詭異、順手往泥地一壓——兩秒後「砰」一聲子彈炸進腳邊三寸土裡，差點當場穿腦。",
    survival: "倖存（耳朵耳鳴、差三寸喪命）",
    lesson: "很多啞彈不是壞掉了，它只是燒得比你以為的慢了兩秒。"
  },
  E184: {
    id: "E184",
    tier: "reversed",
    title: "逆位・槍口對準的瞳孔",
    subtitle: "用眼睛貼近槍口確認有沒有卡彈，剛好遇上遲發擊發",
    cause: "發生不發火故障時未等待安全時間，直接將槍口對準臉部查看。",
    summary: "扣下扳機沒有聲音，你皺起眉頭把槍身翻轉過來，湊近右眼想從槍口看清楚裡面是不是卡住。就在視線對準黑洞洞的膛線那一刻，遲來的底火點燃了推進藥。",
    survival: "當場罹難（近距離射擊頭部）",
    lesson: "槍口唯一永遠不能對準的地方，就是任何你不想毀掉的東西。"
  },

  E185: {
    id: "E185",
    tier: "upright",
    title: "正位・放回傘架的折疊傘",
    subtitle: "撐開雨傘比劃一下就被風吹翻傘骨，立刻放棄跳樓實驗",
    cause: "在三樓窗邊感受風力後發現傘面根本撐不住，取消起跳。",
    summary: "你把大黑傘伸出三樓窗外先給風吹一下：傘骨瞬間開花變形，你笑著收傘對室友說「經實測本傘不飛」，免費幫大家上一堂物理課。",
    survival: "倖存（雨傘吹壞、錯失獎金）",
    lesson: "降落傘面積動輒數十平方公尺，一把不到一平方公尺的雨傘連減速十分之一都辦不到。"
  },
  E186: {
    id: "E186",
    tier: "upright",
    title: "正位・雙手抓回窗台救命",
    subtitle: "單腳跨出窗台時低頭嚇醒，撐住窗框狼狽翻回屋內",
    cause: "意識到三樓水泥地距離後中止起跳，爬回房間。",
    summary: "單腳跨出窗台看了一眼底下硬邦邦的水泥地，你淡定把腳收回來：「今天風向不對，改天再飛」，腿骨完整比當紳士重要。",
    survival: "倖存（被笑整學期）",
    lesson: "童話故事裡撐傘飛行不需要計算終端速度，現實的水泥地會。"
  },
  E187: {
    id: "E187",
    tier: "reversed",
    title: "逆位・反折的黑色傘骨",
    subtitle: "拿普通雨傘當降落傘從三樓跳下，傘面瞬間反折墜地",
    cause: "高估日常雨傘的空氣阻力與骨架強度，從三樓縱身跳下。",
    summary: "你雙手緊握傘柄喊了一聲「我看起來像不像紳士」，從三樓窗台帥氣躍出。下墜不到半秒，向上灌入的空氣就把細弱的鋁製傘骨整個掀翻成喇叭花形狀，你毫無減速地砸向一樓水泥地。",
    survival: "傷重不治（高處墜落顱內出血）",
    lesson: "普通雨傘的設計用途是擋雨，不是承受一個成年人的自由落體動能。"
  },

  E188: {
    id: "E188",
    tier: "upright",
    title: "正位・乖乖雙手握緊龍頭",
    subtitle: "停在路肩老實騎完山路，交出一支毫無看點的平庸影片",
    cause: "拒絕同行車友的雙手放開炫技挑戰。",
    summary: "你雙手牢牢握著握把騎完下坡，回家在剪輯軟體把畫面放大裁掉車把：「看！我全程無手御風（才怪）」，後期剪輯一樣騙到讚。",
    survival: "倖存（被嘲笑保守無聊）",
    lesson: "雙輪車輛的穩定靠的是龍頭微調與重心配合，只要一顆小石頭就能讓放手的車把劇烈死亡搖擺。"
  },
  E189: {
    id: "E189",
    tier: "upright",
    title: "正位・龍頭晃動瞬間抓回握把",
    subtitle: "放手三秒車頭開始抖動，立刻抓回煞車擦撞護欄倒地",
    cause: "車把出現搖擺前兆時緊急握回並減速，僅輕微摔車。",
    summary: "車頭壓過貓眼石開始狂抖瞬間你火速抓回握把點煞減速：「剛才那段叫做測試前輪極限，懂不懂」，車殼磨爛但人只有皮肉擦傷。",
    survival: "倖存（車殼磨爛、皮肉擦傷）",
    lesson: "拍出一支帥氣短片的代價，不該是一場不可逆的死亡搖擺。"
  },
  E190: {
    id: "E190",
    tier: "reversed",
    title: "逆位・死亡搖擺的終點",
    subtitle: "騎機車雙手放開拍炫技影片，失控高速撞毀護欄",
    cause: "在高速行駛中雙手放開機車龍頭並站立／比劃動作。",
    summary: "為了讓鏡頭拍出完美的無手御風感，你在時速九十公里的彎前下坡徹底放開雙手張開雙臂。前輪剛壓到路面接縫，龍頭瞬間劇烈左右擺動將車身甩偏，整台車高速撞上外側鋼製護欄。",
    survival: "當場罹難（高速撞擊護欄）",
    lesson: "路面不會為了配合你的剪輯節奏而變得完全平整。"
  },

  E191: {
    id: "E191",
    tier: "upright",
    title: "正位・盯著轉速歸零再動手",
    subtitle: "任由警報響了十分鐘也不撬蓋，等馬達徹底停轉再報修",
    cause: "遵守實驗室高轉速離心機安全規範，拒絕強行解鎖。",
    summary: "你一把按住拿起子的同事：「裡面一萬四千轉像子彈一樣，你先穿防彈衣再來撬」，堅持等到轉速表歸零才安全報修。",
    survival: "倖存（樣本報廢、熬夜重做）",
    lesson: "每分鐘上萬轉的金屬轉子所蘊含的動能，足以輕易貫穿混凝土牆面。"
  },
  E192: {
    id: "E192",
    tier: "upright",
    title: "正位・起子插進縫隙前退縮",
    subtitle: "聽到裡面高頻嗡鳴像飛機引擎，放下起子退出房間",
    cause: "感覺機身劇烈震動與高頻嘯叫，中止強拆蓋子。",
    summary: "聽到裡面轉子像在敲門一樣轟轟作響，你立刻丟下起子衝出門拉下總閘：「樣本明天再養就有了，牆壁不想多個大洞！」",
    survival: "倖存（機器徹底報廢）",
    lesson: "安全連鎖裝置卡住不是故障，它正在用整個金屬外殼保護你的臉。"
  },
  E193: {
    id: "E193",
    tier: "reversed",
    title: "逆位・萬轉轉子的破片",
    subtitle: "強行撬開高速空轉中的離心機蓋子，遭飛散轉子重創",
    cause: "在萬轉離心機未減速停機前強行破壞安全鎖掀蓋。",
    summary: "因為急著搶救裡面的實驗樣本，你用鐵撬硬生生撬開了上鎖的厚重機蓋。蓋子彈開的同時，失衡的高速金屬轉子與試管架化作破片以子彈般的速度朝你的胸口與頭部四散射出。",
    survival: "當場罹難（高速金屬破片貫穿）",
    lesson: "你撬開的不是一個塑膠蓋子，而是一座關著動能炸彈的防爆門。"
  },

  E194: {
    id: "E194",
    tier: "upright",
    title: "正位・眼睜睜看著氣球升空",
    subtitle: "鬆開手裡的纜繩讓無人熱氣球飄走，承擔巨額賠償責任",
    cause: "看見熱氣球突然獲得強大浮力上升，果斷放手。",
    summary: "感覺雙腳快被扯離地面你直接舉手投降放繩：「各位觀眾，熱氣球決定自己去環遊世界了！」百萬氣球飄走總比你跟著升空好。",
    survival: "倖存（巨額設備賠償）",
    lesson: "數百公斤升力的熱氣球不是人力拉得住的，放手是唯一能留在地面上的方式。"
  },
  E195: {
    id: "E195",
    tier: "upright",
    title: "正位・在離地一公尺時甩開繩圈",
    subtitle: "趕在繩圈勒緊前用力抽手摔回草地，扭傷手腕逃生",
    cause: "發現繩子往上升且開始收緊時立刻甩開手腕。",
    summary: "被拉離草皮半公尺瞬間你狠心甩開手腕上的繩圈重重摔回地面：「我還沒買機票不想升空！」扭傷腳踝換免於兩百米自由落體。",
    survival: "倖存（腳踝扭傷、器材飛走）",
    lesson: "任何時候抓著會往高空移動的纜繩，都絕對不能把它纏繞在身體任何部位上。"
  },
  E196: {
    id: "E196",
    tier: "reversed",
    title: "逆位・雲端下的單手死結",
    subtitle: "把繩子繞在手腕上死拉失控熱氣球，被拖上百米高空",
    cause: "將失控熱氣球牽引繩纏繞手腕企圖靠體重拉住，遭吊至高空墜落。",
    summary: "為了不讓價值百萬的熱氣球飛走，你把粗麻繩在右手腕上牢牢繞了三圈，雙腳蹬地想死命拖住它。下一陣熱氣流瞬間把氣球拉向雲端，繩圈把你的手腕越勒越死，將你一路拖上兩百公尺高空後才力竭鬆脫。",
    survival: "當場罹難（高空墜落重創）",
    lesson: "當你把自己的體重跟上升的熱氣球綁在一起時，你就再也無法自己決定何時放手。"
  }
};

const SWORDS_CASES = [
  {
    id: "s01_gun_hammer",
    category: "classic",
    tarot: { num: 1, roman: "A", name: "寶劍王牌", suit: "swords", keyword: "錯置刃鋒" },
    year: "1998",
    location: "郊區路肩・拋錨車輪旁",
    title: "拿來敲輪圈的金屬握把",
    prophecy: "「把利器當成鈍器使用的人，往往忘了裡面還睡著一顆火種。」",
    meta: {
      "現場工具": "缺乏千斤頂與鐵鎚",
      "手持物件": "上膛九公釐半自動手槍",
      "同行催促": "副駕朋友催著快敲開"
    },
    steps: {
      1: {
        title: "漆黑路肩的卡死輪圈",
        sceneHint: { bg: "highway", caption: "荒郊夜路・車輪外蓋鏽死敲不開", actorX: 0.45, crowdCount: 1 },
        text: "荒郊爆胎沒帶鐵鎚，輪圈蓋死咬不開。副駕朋友指著你的九公釐佩槍催促：「拿槍柄敲兩下！」",
        choices: [
          {
            label: "覺得拿槍敲不妥，改借登山靴來踹",
            hint: "先用朋友的鞋子出氣再說",
            next: "E155",
            actionHint: { type: "safe" }
          },
          {
            label: "拔槍握住槍管，比劃握把角度",
            hint: "這把全鋼的應該很耐敲",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "蹲在輪胎前",
        sceneHint: { bg: "highway", caption: "蹲在輪胎前・握把舉起準備用力砸下", actorX: 0.55, crowdCount: 1 },
        text: "你握著槍管把握把對準輪圈，角度有點彆扭，槍口剛好朝著自己。保險是關著的，手指也離扳機很遠。",
        choices: [
          {
            label: "算了，花錢叫夜間拖吊車",
            hint: "多花點錢省下看外科的費用",
            next: "E156",
            actionHint: { type: "safe" }
          },
          {
            label: "保險關著又沒碰扳機，敲下去",
            hint: "手槍沒有那麼容易走火吧",
            next: "E157",
            actionHint: { type: "shoot" }
          }
        ]
      }
    }
  },
  {
    id: "s02_mower_hedge",
    category: "classic",
    tarot: { num: 2, roman: "II", name: "寶劍二", suit: "swords", keyword: "失衡之刃" },
    year: "2001",
    location: "住宅前院・高大灌木樹籬",
    title: "飛離地面的草坪刀盤",
    prophecy: "「離開地面的雙刃不再安分，它會尋找最靠近它的支點。」",
    meta: {
      "機具重量": "約 28 公斤輪式割草機",
      "刀片轉速": "每分鐘 3,000 轉",
      "樹籬高度": "約 1.4 公尺（齊胸高）"
    },
    steps: {
      1: {
        title: "長得雜亂的前院樹籬",
        sceneHint: { bg: "courtyard", caption: "前院草坪・輪式割草機引擎轟鳴", actorX: 0.45, crowdCount: 1 },
        text: "樹籬齊胸高，請人修剪要三千塊。鄰居說把割草機抬起來橫掃，十分鐘就搞定。",
        choices: [
          {
            label: "熄火改去五金行租綠籬機",
            hint: "花點小錢租專用機・省得手痠",
            next: "E158",
            actionHint: { type: "safe" }
          },
          {
            label: "發動引擎，找朋友試抬看看",
            hint: "好像也沒有想像中那麼重",
            next: 2,
            actionHint: { type: "brace" }
          }
        ]
      },
      2: {
        title: "抬到腰間的割草機",
        sceneHint: { bg: "courtyard", caption: "樹籬前・兩人合力抬著割草機", actorX: 0.56, crowdCount: 1 },
        text: "兩人把割草機抬到腰間，引擎轟轟響，機身比想像中重，一直往一邊偏。樹籬頂端就在眼前，掃過去大概只要一下。",
        choices: [
          {
            label: "手痠撐不住，喊停放手往後退開",
            hint: "花盆碎了可以再買・手不能",
            next: "E159",
            actionHint: { type: "safe" }
          },
          {
            label: "握緊把手，往前掃過樹籬頂",
            hint: "一口氣修平就不用再租工具",
            next: "E160",
            actionHint: { type: "shoot" }
          }
        ]
      }
    }
  },
  {
    id: "s03_train_head_out",
    category: "classic",
    tarot: { num: 3, roman: "III", name: "寶劍三", suit: "swords", keyword: "迎風截斷" },
    year: "2014",
    location: "山區鐵道・高速觀光列車",
    title: "氣窗外的彎道絕景",
    prophecy: "「把視線交給風的人，總會錯過貼近耳邊的鐵。」",
    meta: {
      "列車時速": "約 95 公里／小時",
      "車窗距離": "距離沿線鐵柱僅 15 公分",
      "車廂氛圍": "前排乘客都在探頭拍照"
    },
    steps: {
      1: {
        title: "駛入山谷高架橋的車廂",
        sceneHint: { bg: "bridge", caption: "觀光列車・前排乘客紛紛拉開車窗", actorX: 0.45, crowdCount: 2 },
        text: "列車駛入峽谷彎道，前排紛紛開窗拍照。同伴拍肩催促：「探出去跟車頭合影！」",
        choices: [
          {
            label: "不想探頭，拿外套遮反光隔窗拍",
            hint: "靠攝影技巧照樣能出大片",
            next: "E161",
            actionHint: { type: "safe" }
          },
          {
            label: "拉開氣窗，把相機和額頭探出去",
            hint: "旁邊看起來很空曠",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "差一點的全景",
        sceneHint: { bg: "bridge", caption: "氣窗邊・同伴舉著手機等你", actorX: 0.62, crowdCount: 2 },
        text: "風很大但視野絕佳，車頭和峽谷都在畫面裡。同伴說：「再出來一點就能拍到整列車身！」",
        choices: [
          {
            label: "不甘心地縮回來，隔著窗拍",
            hint: "帽子送給峽谷當紀念品",
            next: "E162",
            actionHint: { type: "safe" }
          },
          {
            label: "肩膀也探出去，拍整列車身",
            hint: "這張照片一定會爆紅",
            next: "E163",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "s04_elevator_crawl",
    category: "classic",
    tarot: { num: 4, roman: "IV", name: "寶劍四", suit: "swords", keyword: "停滯陷阱" },
    year: "2008",
    location: "商辦大樓・五樓半電梯井",
    title: "半開門縫外的走廊",
    prophecy: "「看似靜止的巨獸，有時只是正在重新吸一口氣。」",
    meta: {
      "停機位置": "5 樓與 6 樓正中間",
      "門縫高度": "約 55 公分（僅夠爬出）",
      "同梯狀況": "同事已經爬出去催你快點"
    },
    steps: {
      1: {
        title: "悶熱卡住的電梯廂",
        sceneHint: { bg: "corridor", caption: "商辦電梯・門被掰開露出半截走廊", actorX: 0.45, crowdCount: 2 },
        text: "電梯卡在五樓半，同事掰開半公尺門縫已爬出兩人：「別等消防隊了，快爬出來！」",
        choices: [
          {
            label: "不敢鑽那道縫，盤腿坐下等消防隊",
            hint: "合法蹺班一個小時的好機會",
            next: "E164",
            actionHint: { type: "safe" }
          },
          {
            label: "只差半身，先探頭看能不能跨",
            hint: "走廊地毯就在眼前而已",
            next: 2,
            actionHint: { type: "climb" }
          }
        ]
      },
      2: {
        title: "眼前的走廊地毯",
        sceneHint: { bg: "corridor", caption: "半開的電梯門・走廊就在眼前", actorX: 0.62, crowdCount: 2 },
        text: "已經有兩個人安全爬出去了，走廊地毯就在眼前。你不想當最後一個被困在裡面的人。",
        choices: [
          {
            label: "一個人坐回去，悶著等消防隊",
            hint: "寧可多坐一小時也不被夾成兩截",
            next: "E165",
            actionHint: { type: "safe" }
          },
          {
            label: "前兩人都沒事，撐地快點爬出",
            hint: "五秒就爬出去了不會這麼巧",
            next: "E166",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "s05_jet_intake_hat",
    category: "classic",
    tarot: { num: 5, roman: "V", name: "寶劍五", suit: "swords", keyword: "無形漩渦" },
    year: "2006",
    location: "軍民機場・停機坪安全紅線",
    title: "紅線彼端的工作帽",
    prophecy: "「無形之風一旦收攏成漩渦，便不再區分羽毛與骨肉。」",
    meta: {
      "引擎狀態": "地面怠速運轉中",
      "帽子距離": "跨過警戒紅線約 2 公尺",
      "現場壓力": "菜鳥同事喊著快撿免得挨罵"
    },
    steps: {
      1: {
        title: "強風吹過的停機坪",
        sceneHint: { bg: "highway", caption: "停機坪・紅色警戒線外停著發動中的客機", actorX: 0.45, crowdCount: 2 },
        text: "側風把工作帽吹進引擎前兩公尺紅線內。同事催促：「主管快點名了，快去撈！」",
        choices: [
          {
            label: "怕被點名也認了，帽子不要明天重買",
            hint: "一頂帽子換自己不被絞成碎片",
            next: "E167",
            actionHint: { type: "safe" }
          },
          {
            label: "壓低身體跨線，試探一下風壓",
            hint: "現在還只是怠速應該還好",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "一臂之外的帽子",
        sceneHint: { bg: "highway", caption: "停機坪紅線邊・帽子落在一臂外", actorX: 0.62, crowdCount: 2 },
        text: "帽子就在一臂外，引擎聲沒有比剛才大。你只想在被主管發現前把它撿回來。",
        choices: [
          {
            label: "趴低爬回紅線外，被主管唸",
            hint: "醜歸醜・沒被吸進去就是贏",
            next: "E168",
            actionHint: { type: "safe" }
          },
          {
            label: "只差一步，跨過去抓了就跑",
            hint: "只差半公尺就拿到了",
            next: "E169",
            actionHint: { type: "pull" }
          }
        ]
      }
    }
  },
  {
    id: "s06_saw_own_branch",
    category: "classic",
    tarot: { num: 6, roman: "VI", name: "寶劍六", suit: "swords", keyword: "斷絕退路" },
    year: "2003",
    location: "私人庭院・六公尺高老橡樹",
    title: "坐在斷口外側的鋸手",
    prophecy: "「當你決定切斷與根基的連結時，先看清自己站在線的哪一邊。」",
    meta: {
      "樹枝離地": "約 6 公尺高",
      "工具種類": "汽油鏈鋸",
      "地面狀況": "下方是石磚庭院"
    },
    steps: {
      1: {
        title: "老橡樹的粗壯橫枝",
        sceneHint: { bg: "courtyard", caption: "六公尺樹冠・手握鏈鋸跨坐粗樹枝", actorX: 0.45, crowdCount: 1 },
        text: "橡樹枝遮住採光，屋主在下面催收工。你跨坐六公尺高枝幹，往主幹方向鋸最順手。",
        choices: [
          {
            label: "下樹改架長梯，多花一小時",
            hint: "不要跟卡通片主角學力學",
            next: "E170",
            actionHint: { type: "safe" }
          },
          {
            label: "啟動鏈鋸，往內側開定位缺口",
            hint: "這樣切面比較平整",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "鋸到三分之二",
        sceneHint: { bg: "courtyard", caption: "樹上・屋主在下面看錶", actorX: 0.56, crowdCount: 1 },
        text: "鏈鋸吃進三分之二，再幾秒就能收工。屋主在下面看錶：「快好了吧？」",
        choices: [
          {
            label: "明知會拖更久，先停鋸抱住主幹想一想",
            hint: "電鋸砸爛了至少人還掛在樹上",
            next: "E171",
            actionHint: { type: "safe" }
          },
          {
            label: "都快斷了，一口氣鋸完",
            hint: "兩公尺寬的樹枝沒那麼快斷",
            next: "E172",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "s07_airbag_seat",
    category: "classic",
    tarot: { num: 7, roman: "VII", name: "寶劍七", suit: "swords", keyword: "暗藏火藥" },
    year: "2009",
    location: "修車廠空地・報廢車零件區",
    title: "草地上的自製彈射椅",
    prophecy: "「把保護你的爆裂物當成玩具，就是替自己點燃引信。」",
    meta: {
      "改裝道具": "汽車前座安全氣囊模組",
      "點火方式": "延長線接 12V 電瓶",
      "現場觀眾": "4 名車廠同事舉機起鬨"
    },
    steps: {
      1: {
        title: "宵夜賭局",
        decoys: [{"label": "拿起電瓶線，自己先碰一下試試", "os": "先知道電有多大，坐上去才不會被笑。"}, {"label": "耳朵貼上氣囊，聽聽裡面有沒有動靜", "os": "先聽聽看，拆過幾十台車了還怕這個？"}],
        truthLabel: "走過去摸摸接線，看墊得夠不夠厚",
        truthOs: "氣囊就是個大枕頭，先摸過才好吹牛。",
        sceneHint: { bg: "workshop", caption: "修車廠空地・拆下的安全氣囊正接電線", actorX: 0.45, crowdCount: 3 },
        text: "同事從報廢車拆出一顆沒爆過的安全氣囊，接上電瓶線，拍著它喊：「誰敢坐這張彈射椅，今晚宵夜我們包！」四支手機已經舉起來了。",
        choices: [
          {
            label: "不拿命換宵夜，先拔掉電瓶線",
            hint: "宵夜我請不起但屋頂我也修不起",
            next: "E173",
            actionHint: { type: "safe" }
          },
          {
            label: "走過去摸摸接線和棉被厚度再說",
            hint: "只是一顆軟氣墊而已吧",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "三層棉被",
        decoys: [{"label": "臉湊到氣囊正上方，錄慢動作特寫", "os": "坐上去太普通，臉貼著拍才會爆紅。"}, {"label": "雙手按住氣囊，叫他們直接接電", "os": "用手壓著，彈起來也頂得回去。"}],
        truthLabel: "氣囊本來就保護人，坐上去",
        truthOs: "車禍都救得了人，坐著哪會怎樣。",
        sceneHint: { bg: "workshop", caption: "車廠鐵皮屋下・同事拿著電線準備搭接", actorX: 0.55, crowdCount: 3 },
        text: "棉被已經墊了三層。同事說：「氣囊本來就是保護人的，車禍時離臉才幾十公分都沒事。」慢動作錄影開好了，大家都在等你。",
        choices: [
          {
            label: "掃興地先拿廢輪胎試爆一次",
            hint: "看輪胎炸穿屋頂瞬間全場安靜",
            next: "E174",
            actionHint: { type: "safe" }
          },
          {
            label: "氣囊本來就保護人，坐上去",
            hint: "有棉被墊著應該像跳彈簧床",
            next: "E175",
            actionHint: { type: "blast" }
          }
        ]
      }
    }
  },
  {
    id: "s09_train_surfing",
    category: "classic",
    tarot: { num: 8, roman: "VIII", name: "寶劍八", suit: "swords", keyword: "天羅無處逃" },
    year: "2015",
    location: "高架鐵道・高速列車車頂",
    title: "迎風站立的車頂衝浪",
    prophecy: "「看不見頭頂的界線，不代表天空沒有設下低矮的門框。」",
    meta: {
      "行進時速": "約 85 公里／小時",
      "上方結構": "連續跨線天橋與電網",
      "同夥狀態": "已經有人在車廂尾端架機"
    },
    steps: {
      1: {
        title: "列車車廂連接處",
        sceneHint: { bg: "bridge", caption: "高架軌道・列車尾端鐵梯通往車頂", actorX: 0.45, crowdCount: 2 },
        text: "高架列車夜色極美，朋友拿運動相機慫恿爬上車頂衝浪，說這支一定破百萬點閱。",
        choices: [
          {
            label: "不賭這支影片，把相機黏在窗內拍",
            hint: "吹冷氣拍縮時一樣交差",
            next: "E176",
            actionHint: { type: "safe" }
          },
          {
            label: "爬兩格鐵梯，探頭看看車頂風勢",
            hint: "趴低一點應該沒事",
            next: 2,
            actionHint: { type: "climb" }
          }
        ]
      },
      2: {
        title: "比想像中平穩的車頂",
        sceneHint: { bg: "bridge", caption: "車頂上・同伴舉著手機", actorX: 0.65, crowdCount: 2 },
        text: "車頂比想像中平穩，風很大但抓得住。同伴喊：「站起來張開手！」前方遠處有一座橋的輪廓，還很遠。",
        choices: [
          {
            label: "寧可被笑，趴在凹槽裡拍就好",
            hint: "後背差五公分被橋削平",
            next: "E177",
            actionHint: { type: "safe" }
          },
          {
            label: "橋還很遠，站起來張手拍一段",
            hint: "那座橋離這裡還很遠吧",
            next: "E178",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "s10_woodchipper_bar",
    category: "classic",
    tarot: { num: 9, roman: "IX", name: "寶劍九", suit: "swords", keyword: "利齒反噬" },
    year: "2005",
    location: "伐木場空地・大型柴油碎木機",
    title: "卡在進料斗裡的粗樹杈",
    prophecy: "「任何伸進利齒咽喉的東西，都會變成把你拉進去的把手。」",
    meta: {
      "機器型號": "大型高扭力柴油碎木機",
      "運轉狀態": "刀鼓持續高速空轉中",
      "手持物品": "1.2 公尺長建築鋼筋"
    },
    steps: {
      1: {
        title: "轟隆作響的進料斗",
        sceneHint: { bg: "workshop", caption: "作業空地・碎木機進料口卡住粗枝", actorX: 0.45, crowdCount: 1 },
        text: "粗樹枝卡住碎木機進料口，工頭看錶催促：「拿鋼筋捅下去！關機重開太慢了！」",
        choices: [
          {
            label: "不想自己動手，把鋼筋遞給工頭",
            hint: "關掉總開關誰都不準搶快",
            next: "E179",
            actionHint: { type: "safe" }
          },
          {
            label: "撿起長鋼筋站在斗外撥弄樹枝",
            hint: "鋼筋有一公尺長應該夠遠",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "重開要二十分鐘",
        sceneHint: { bg: "workshop", caption: "進料口邊・工頭在旁邊盯著", actorX: 0.56, crowdCount: 1 },
        text: "鋼筋頂到樹枝，好像有點鬆動了。滾筒還在轉，工頭說：「再推一下就下去了，別停機，重開要二十分鐘。」",
        choices: [
          {
            label: "還是停機重開，被工頭罵慢",
            hint: "機器卡死總比手臂被吃掉好",
            next: "E180",
            actionHint: { type: "safe" }
          },
          {
            label: "再用力推一下，卡住就拔回來",
            hint: "絕對不能讓鋼筋掉進去",
            next: "E181",
            actionHint: { type: "pull" }
          }
        ]
      }
    }
  },
  {
    id: "s12_barrel_peek",
    category: "classic",
    tarot: { num: 10, roman: "X", name: "寶劍十", suit: "swords", keyword: "遲來一點" },
    year: "1996",
    location: "戶外射擊場・打靶線",
    title: "扣下扳機後的寂靜兩秒",
    prophecy: "「最漫長的兩秒鐘，往往用來測試你對寂靜的誤判。」",
    meta: {
      "故障狀況": "扣下扳機後僅傳來悶響",
      "異常原因": "疑似啞彈或遲發火",
      "同伴玩笑": "叫你湊近看一下槍管裡面"
    },
    steps: {
      1: {
        title: "突然沉默的靶位",
        sceneHint: { bg: "courtyard", caption: "露天靶場・扣下扳機後沒有擊發", actorX: 0.45, crowdCount: 1 },
        text: "扣下扳機只傳來一聲悶響。朋友摘下耳罩開玩笑：「卡彈嗎？拿手電筒照槍口看看。」",
        choices: [
          {
            label: "覺得不對勁，叫朋友要照自己照",
            hint: "靶場第一守則：別對著任何人",
            next: "E182",
            actionHint: { type: "safe" }
          },
          {
            label: "先把槍身轉側面，檢查拋殼窗",
            hint: "應該是舊子彈壞掉了",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "安靜了好幾秒",
        sceneHint: { bg: "courtyard", caption: "靶位前・朋友在旁邊出主意", actorX: 0.52, crowdCount: 1 },
        text: "拋殼窗看起來沒卡東西，槍也安靜了好幾秒，大概是彈藥受潮的瞎火。朋友說：「看一下槍管有沒有塞住就知道了。」",
        choices: [
          {
            label: "耐住性子，槍口朝下放桌上等一分鐘",
            hint: "差三寸就當場穿腦",
            next: "E183",
            actionHint: { type: "safe" }
          },
          {
            label: "從槍口往裡看有沒有塞住",
            hint: "明明就已經啞火了",
            next: "E184",
            actionHint: { type: "shoot" }
          }
        ]
      }
    }
  },
  {
    id: "s13_umbrella_jump",
    category: "classic",
    tarot: { num: 11, roman: "侍者", name: "寶劍侍者", suit: "swords", keyword: "輕信氣流" },
    year: "2004",
    location: "大學宿舍三樓・窗台與草坪",
    title: "三樓窗外的黑色大傘",
    prophecy: "「乘風飛翔的浪漫屬於鳥羽，而不屬於布面與細鋁骨。」",
    meta: {
      "窗台高度": "約 9 公尺（三樓）",
      "飛行工具": "一把直徑 110 公分的黑傘",
      "賭注獎金": "室友湊出的 2,000 元"
    },
    steps: {
      1: {
        title: "起鬨的三樓宿舍窗邊",
        sceneHint: { bg: "roof", caption: "三樓窗台・樓下同學舉著手機仰望", actorX: 0.45, crowdCount: 3 },
        text: "室友湊出兩千塊打賭，誰敢撐這把大黑傘從九公尺高的三樓跳下去就拿走。樓下站滿錄影人群。",
        choices: [
          {
            label: "先伸出窗外吹風測試傘骨",
            hint: "一把爛傘幫大家上了一堂物理課",
            next: "E185",
            actionHint: { type: "safe" }
          },
          {
            label: "撐開黑傘踩窗台瞄一下草坪",
            hint: "這把傘面積很大應該很穩",
            next: 2,
            actionHint: { type: "climb" }
          }
        ]
      },
      2: {
        title: "單腳跨出窗緣的時刻",
        sceneHint: { bg: "roof", caption: "三樓窗緣・樓下用大聲公倒數", actorX: 0.7, crowdCount: 3 },
        text: "撐著傘伸出窗外，一陣風把傘往上一托，感覺真的有點浮力。樓下用大聲公倒數，下面是草坪和人行道。",
        choices: [
          {
            label: "頂著樓下的倒數，藉口傘骨歪了收腳",
            hint: "腿骨完整比當紳士重要",
            next: "E186",
            actionHint: { type: "safe" }
          },
          {
            label: "風把傘托起來了，握緊跳下",
            hint: "空氣阻力應該會接住我",
            next: "E187",
            actionHint: { type: "fall" }
          }
        ]
      }
    }
  },
  {
    id: "s14_nohands_moto",
    category: "classic",
    tarot: { num: 12, roman: "騎士", name: "寶劍騎士", suit: "swords", keyword: "失轡狂飆" },
    year: "2017",
    location: "山區縣道・筆直下坡護欄",
    title: "時速九十的無手巡航",
    prophecy: "「放開韁繩的騎士看起來最自由，直到前輪遇見第一顆碎石。」",
    meta: {
      "行進車速": "約 90 公里／小時",
      "拍攝設備": "安全帽運動攝影機",
      "同夥挑戰": "誰放手撐最久拍最帥"
    },
    steps: {
      1: {
        title: "山道下坡直線段",
        sceneHint: { bg: "highway", caption: "山區縣道・重機高速駛入下坡直線", actorX: 0.45, crowdCount: 1 },
        text: "筆直下坡山道視野極佳，車友約定輪流放開雙手張臂拍「自由御風」短片，誰撐最久誰最帥。",
        choices: [
          {
            label: "寧可不帥，握緊車把騎完全程",
            hint: "後期剪輯一樣能騙到讚",
            next: "E188",
            actionHint: { type: "safe" }
          },
          {
            label: "進直線先放左手，靠腰力平衡",
            hint: "路面看起來蠻平的",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "雙手放開的五秒",
        sceneHint: { bg: "highway", caption: "時速九十・朋友在後面比讚", actorX: 0.56, crowdCount: 1 },
        text: "左手放開後車子很穩，你把右手也鬆開。朋友在後面比讚，你覺得自己帥到不行。",
        choices: [
          {
            label: "手放回握把，被朋友笑太快",
            hint: "車殼擦傷總比飛出護欄好",
            next: "E189",
            actionHint: { type: "safe" }
          },
          {
            label: "晃一下就回正了，再撐五秒",
            hint: "這畫面剪出來絕對超帥",
            next: "E190",
            actionHint: { type: "crush" }
          }
        ]
      }
    }
  },
  {
    id: "s17_centrifuge_lid",
    category: "classic",
    tarot: { num: 13, roman: "皇后", name: "寶劍皇后", suit: "swords", keyword: "破殼之怒" },
    year: "1999",
    location: "生技實驗室・高速離心機室",
    title: "卡死在萬轉的金屬蓋",
    prophecy: "「不肯等待風暴平息的人，往往會把封住風暴的門一起撬開。」",
    meta: {
      "內部轉速": "14,000 RPM（每分鐘一萬四千轉）",
      "異常狀況": "控制面板當機、鎖扣卡死",
      "時間壓力": "明天早會要交的關鍵樣本"
    },
    steps: {
      1: {
        title: "尖嘯中的離心機",
        sceneHint: { bg: "workshop", caption: "實驗室內・離心機持續高頻空轉", actorX: 0.45, crowdCount: 1 },
        text: "跑三天的樣本離心結束，面板卻當機鎖死蓋子。同事拿一字起子：「趁熱撬開搶救！」",
        choices: [
          {
            label: "心急樣本也忍住，去泡咖啡等它停",
            hint: "實驗室牆壁不想多個大洞",
            next: "E191",
            actionHint: { type: "safe" }
          },
          {
            label: "聲音變小了，拿起子輕撥上蓋",
            hint: "計時器應該已經快停了吧",
            next: 2,
            actionHint: { type: "prepare" }
          }
        ]
      },
      2: {
        title: "面板當機的離心機",
        sceneHint: { bg: "workshop", caption: "實驗室・同事在旁邊出主意", actorX: 0.54, crowdCount: 1 },
        text: "起子頂進縫隙，蓋子微微鬆動。機器聲音比剛才小很多，面板還是當機。同事說：「轉子應該快停了，現在開剛好。」",
        choices: [
          {
            label: "擔心樣本也只能再等十分鐘",
            hint: "至少人沒被轉子碎片射穿",
            next: "E192",
            actionHint: { type: "safe" }
          },
          {
            label: "快停了，趁鬆動撬開鎖扣",
            hint: "再不拿出來樣本就壞光了",
            next: "E193",
            actionHint: { type: "blast" }
          }
        ]
      }
    }
  },
  {
    id: "s20_balloon_wrist",
    category: "classic",
    tarot: { num: 14, roman: "國王", name: "寶劍國王", suit: "swords", keyword: "禦風反撲" },
    year: "2002",
    location: "郊外草原・熱氣球升空場",
    title: "纏在手腕上的牽引纜",
    prophecy: "「以為自己能用體重拉住風暴的人，最後只會成為風暴的鐘擺。」",
    meta: {
      "球體規模": "大型載人熱氣球（空籃失控）",
      "當時風速": "突發陣風 40 公里／小時",
      "設備價值": "造價超過百萬"
    },
    steps: {
      1: {
        title: "突來陣風的草坪",
        sceneHint: { bg: "sky", caption: "草原升空場・熱氣球猛地掙脫地錨往上竄", actorX: 0.45, crowdCount: 2 },
        text: "熱氣球沒載客就被陣風扯鬆地錨，猛往天上竄。負責人嘶喊：「快拉住牽引繩！」",
        choices: [
          {
            label: "腳快離地，舉手投降直接放繩",
            hint: "百萬氣球飛走總比我跟著飛走好",
            next: "E194",
            actionHint: { type: "safe" }
          },
          {
            label: "踩穩草地，抓緊麻繩靠體重拉",
            hint: "只要拉住十秒同事就能補錨",
            next: 2,
            actionHint: { type: "brace" }
          }
        ]
      },
      2: {
        title: "被拖慢的氣球",
        sceneHint: { bg: "sky", caption: "起飛場・負責人大喊撐住", actorX: 0.58, crowdCount: 2 },
        text: "你用體重往後拉，氣球被拖慢了，腳尖偶爾離地又落回。負責人喊：「繞手腕一圈才抓得住！撐住就好！」",
        choices: [
          {
            label: "心一橫放開繩子，讓氣球飛走",
            hint: "腳踝扭傷換免於兩百米自由落體",
            next: "E195",
            actionHint: { type: "safe" }
          },
          {
            label: "照指示繞手腕，用體重拉住",
            hint: "絕對不能放開這顆百萬氣球",
            next: "E196",
            actionHint: { type: "pull" }
          }
        ]
      }
    }
  }
];

Object.assign(ENDINGS, SWORDS_ENDINGS);
CASES.push(...SWORDS_CASES);

SWORDS_CASES.forEach((c) => {
  const num = c.tarot && typeof c.tarot.num === "number" ? c.tarot.num : -1;
  const deckEntry = TAROT_DECK.find((entry) => entry.suit === "swords" && entry.num === num);
  if (deckEntry) deckEntry.caseId = c.id;
});
