// 解牌＝主線（中文）：三張牌（他是誰、他為了什麼、他怎麼結束），從三個人裡選出牌在說誰，選完進現場猜他當年怎麼做
// 一題接一題，照 READINGS 的順序（排過：陪襯盡量是還沒解過的人，免得用刪去法；相鄰兩題不用同一張牌）；桌角的日曆進「每日解題」（three-run.js）。測試用 ?read=5 從第五題開始，不留紀錄
const ASK = "這三張牌在說誰？<small>只能選一次</small>";
const DAILY_STORAGE_KEY = "darwin_almanac_v1_daily"; // 舊的每日解牌紀錄：{ 日期: 選了哪一案 }，讀一次就併進下面那份
const READING_STORAGE_KEY = "darwin_almanac_v1_daily_extra"; // { 答案: 選了哪一案 }
const SEAL_STORAGE_KEY = "darwin_almanac_v1_sealed"; // { ids: 解對過的案子（牌冊蓋印，重來也不會不見）, run: 現在連對幾題, last: 剛解完、還沒換題的那一案, seen: 每日解題看過真相的案子，先看的在前, lay: 換你排牌的紀錄 }

const READING_SPOTS = ["他是誰", "他為了什麼", "他怎麼結束"];

// cards：[花色, 第幾張（從 0 算）, 牌義, 對到這個人的哪件事, 逆位]。前兩張的「哪件事」解完牌就看得到，不可以透露結局或他怎麼選；第三張的要猜中當年兩步才會出現。
// 不可以用到答案自己那張牌，也不要寫出他當年選的那兩步
// people：第一個是答案，畫面上會洗過；另外兩個要對得上其中一、兩張牌
const READINGS = [
  {
    cards: [
      ["wands", 13, "大家都聽他的", "他真的是國王"],
      ["pentacles", 3, "抓著不肯放", "明天開始就不能吃了"],
      ["major", 14, "過了頭，停不下來", "他吃到再也吃不下", true],
    ],
    people: [["x04_king", "國王，今晚吃最後一頓大餐"], ["c08_antifreeze_drink", "剛跑完十公里，渴得要命"], ["x02_general", "將軍，隊伍排歪了，他去看看"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他在田裡工作"],
      ["pentacles", 0, "手上有一枚錢幣", "他以為裡面有銀幣"],
      ["major", 16, "一瞬間全部炸開", "裡面裝的是炸藥"],
    ],
    people: [["p19_drill_shell", "在田裡挖到一個鐵罐"], ["p08_scrap_boat", "想用小船載廢鐵過河"], ["w08_bbq_gasoline", "烤肉，炭火一直點不著"]],
  },
  {
    cards: [
      ["swords", 10, "躲起來打壞主意", "他在家裡做了炸彈", true],
      ["swords", 6, "偷偷來，以為沒人知道", "他想害討厭的人"],
      ["major", 10, "轉了一圈，又回來了", "包裹退回他家"],
    ],
    people: [["postage_due", "做了包裹，寄給討厭的人"], ["p06_chimney_burglar", "小偷，想從煙囪爬進餐廳"], ["p05_train_roof_fare", "沒買票，爬到火車車頂上"]],
  },
  {
    cards: [
      ["cups", 11, "很有魅力，想討人喜歡", "他放假就去表演跳水"],
      ["cups", 8, "很有把握，覺得會成功", "他跳過很多次高台"],
      ["major", 18, "底下是很深的水", "他沒有再浮上來"],
    ],
    people: [["x05_niagara_barrel", "理髮師，要坐木桶過瀑布"], ["s13_umbrella_jump", "大學生，打賭撐傘跳三樓"], ["c15_scuba_tree", "潛水員，旁邊的山在燒"]],
  },
  {
    cards: [
      ["swords", 11, "想到就衝進去", "他帶著散彈槍到沙漠"],
      ["wands", 6, "站在前面，不肯退", "他跟一株仙人掌打"],
      ["major", 16, "以為很穩，突然掉下來", "仙人掌上面那一截掉下來"],
    ],
    people: [["desert_cactus", "在沙漠裡，拿散彈槍打仙人掌"], ["x02_general", "將軍，前面有人在開槍"], ["c12_bison_selfie", "遊客，想跟野牛合照"]],
  },
  {
    cards: [
      ["wands", 12, "很有活力，閒不下來", "他剛跑完十公里"],
      ["cups", 0, "一杯滿出來的水", "他渴得要命"],
      ["major", 13, "不管是誰，都有結束的一天", "他送到醫院，沒有救回來"],
    ],
    people: [["c08_antifreeze_drink", "剛跑完十公里，找到半瓶飲料"], ["s06_saw_own_branch", "爬到樹上，鋸掉擋光的樹枝"], ["w10_bathtub_charger", "泡澡，想一邊幫手機充電"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他在工地清樹枝"],
      ["wands", 7, "想快一點", "重新開機要二十分鐘"],
      ["major", 15, "被綁住，走不掉", "機器咬住他的袖子"],
    ],
    people: [["s10_woodchipper_bar", "碎木機卡住了一根樹枝"], ["w12_hairdryer_fuel", "車子的油管結冰，發不動"], ["s02_mower_hedge", "抬起割草機修樹籬"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他沒帶鐵鎚，想別的辦法"],
      ["swords", 8, "半夜還在煩惱", "他半夜在荒郊爆胎"],
      ["major", 20, "一聲巨響，大家都醒了", "他的槍響了"],
    ],
    people: [["s01_gun_hammer", "半夜爆胎，輪圈蓋拆不下來"], ["p11_gas_bag", "用塑膠袋裝便宜的汽油"], ["vending_shake", "半夜口渴，去投販賣機"]],
  },
  {
    cards: [
      ["wands", 13, "大家都聽他的", "客人都上山來問他"],
      ["cups", 3, "雲裡伸出一隻手", "他在等天空回答"],
      ["major", 16, "天上打下一道閃電", "天空真的回答了"],
    ],
    people: [["storm_ritual", "占卜師，在山頂替客人問事"], ["x04_king", "國王，今晚吃最後一頓大餐"], ["w17_storm_golf", "打高爾夫，剩最後一洞"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他弄到一支軍用火箭"],
      ["wands", 7, "想快一點", "老車也想跑得飛快"],
      ["major", 21, "飄在半空中", "車子離開了地面"],
    ],
    people: [["jato_rocket_car", "把火箭裝在自己的車上"], ["s14_nohands_moto", "跟車友比誰放手騎最久"], ["lawnchair_flight", "綁了氣球，想飛上去看風景"]],
  },
  {
    cards: [
      ["cups", 11, "很有魅力，想討人喜歡", "朋友都在看他"],
      ["wands", 4, "不想輸給別人", "朋友賭他摸不到"],
      ["major", 18, "野獸醒著，正看著你", "獅子醒過來了"],
    ],
    people: [["c01_zoo_fence", "動物園裡，獅子正在睡覺"], ["c04_train_chicken", "打賭，誰最晚離開鐵軌"], ["s13_umbrella_jump", "大學生，打賭撐傘跳三樓"]],
  },
  {
    cards: [
      ["swords", 12, "什麼都要講證據", "他想查出槍哪裡有問題"],
      ["swords", 1, "蒙著眼睛，什麼都看不見", "他從外面看不出原因"],
      ["major", 20, "一聲巨響，大家都醒了", "子彈晚了幾秒才出來"],
    ],
    people: [["s12_barrel_peek", "在靶場，子彈沒有打出來"], ["gas_station", "半夜開小貨車去加油"], ["glass_window", "律師，說 24 樓的玻璃撞不破"]],
  },
  {
    cards: [
      ["cups", 12, "看到別人有事就幫", "他在幫大家烤肉"],
      ["wands", 7, "想快一點", "八個人都喊餓了"],
      ["major", 14, "兩樣東西，不該放在一起", "汽油碰到了炭火", true],
    ],
    people: [["w08_bbq_gasoline", "烤肉，炭火一直點不著"], ["s20_balloon_wrist", "路過，看到熱氣球飛走了"], ["s04_elevator_crawl", "電梯卡在兩層樓中間"]],
  },
  {
    cards: [
      ["wands", 11, "什麼都想衝第一個", "他一定要贏"],
      ["wands", 4, "不想輸給別人", "最晚閃開的人贏五千塊"],
      ["major", 7, "一直往前衝", "火車沒有停下來"],
    ],
    people: [["c04_train_chicken", "打賭，誰最晚離開鐵軌"], ["x03_channel", "坐熱氣球，想飛越海峽"], ["c09_stop_rolling_car", "忘了拉手煞車，車子在滑"]],
  },
  {
    cards: [
      ["pentacles", 12, "很會持家，能省就省", "停車場一晚要兩百塊"],
      ["swords", 3, "想好好睡一覺", "他想在車上睡一晚"],
      ["major", 18, "底下是很深的水", "半夜海水漲上來了"],
    ],
    people: [["p14_tide_park", "開車看海，要在車上過夜"], ["p07_roof_sofa", "自己用車頂載沙發回家"], ["w10_bathtub_charger", "泡澡，想一邊幫手機充電"]],
  },
  {
    cards: [
      ["wands", 11, "什麼都想衝第一個", "他是第一批飛上天的人"],
      ["wands", 4, "不想輸給別人", "別人先飛過海了"],
      ["major", 16, "著火，從高處掉下來", "氣球飛到一半燒起來"],
    ],
    people: [["x03_channel", "坐熱氣球，想飛越海峽"], ["s14_nohands_moto", "跟車友比誰放手騎最久"], ["w18_jet_bike", "把噴射罐焊在腳踏車上"]],
  },
  {
    cards: [
      ["cups", 11, "很有魅力，想討人喜歡", "他對著鏡頭大笑"],
      ["cups", 2, "跟朋友玩得很開心", "朋友說影片會破百萬點閱"],
      ["major", 7, "一直往前衝", "火車沒有停下來"],
    ],
    people: [["s09_train_surfing", "跟朋友在火車上拍影片"], ["c06_balcony_pool", "派對上，想從四樓跳進泳池"], ["c09_stop_rolling_car", "忘了拉手煞車，車子在滑"]],
  },
  {
    cards: [
      ["swords", 10, "躲起來打壞主意", "他等到餐廳打烊", true],
      ["pentacles", 5, "看著別人手上的錢", "他想拿收銀機裡的錢"],
      ["major", 15, "被綁住，走不掉", "他卡在管子裡"],
    ],
    people: [["p06_chimney_burglar", "小偷，想從煙囪爬進餐廳"], ["p02_atm_drag", "半夜用貨車拖走提款機"], ["s04_elevator_crawl", "電梯卡在兩層樓中間"]],
  },
  {
    cards: [
      ["wands", 12, "很有活力，閒不下來", "他想自己把車修好"],
      ["pentacles", 4, "沒有錢，日子難過", "修車廠太貴了"],
      ["major", 16, "以為很穩，突然垮下來", "車子垮了下來"],
    ],
    people: [["cinder_block", "想自己修車，要先把車墊高"], ["s02_mower_hedge", "抬起割草機修樹籬"], ["w15_electric_fishing", "帶電魚器去溪裡抓魚"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他連泡澡都在工作"],
      ["wands", 9, "東西多到抱不動", "主管又丟來急件"],
      ["major", 17, "一隻腳踩在水裡", "電從水裡傳過來"],
    ],
    people: [["w10_bathtub_charger", "泡澡，想一邊幫手機充電"], ["s04_elevator_crawl", "電梯卡在兩層樓中間"], ["p07_roof_sofa", "有人送沙發，用車頂載回家"]],
  },
  {
    cards: [
      ["cups", 10, "看到什麼都覺得可愛", "他一路都在拍照"],
      ["cups", 6, "眼裡只有漂亮的東西", "外面的峽谷很漂亮"],
      ["major", 7, "一直往前衝", "火車開得很快"],
    ],
    people: [["s03_train_head_out", "坐觀光火車，想拍外面的峽谷"], ["cliff_selfie", "站在懸崖邊，想拍到海"], ["c11_glacier_crevasse", "冰河健行，想拍對面的冰壁"]],
  },
  {
    cards: [
      ["wands", 12, "很有活力，閒不下來", "他跟朋友一個地方接一個地方跑"],
      ["cups", 4, "只看著失去的東西", "等了半天，煙火沒有響"],
      ["major", 20, "一聲巨響，大家都醒了", "過了一陣子，它才響"],
    ],
    people: [["w11_pocket_firework", "跨年夜，煙火點了沒有響"], ["w02_head_firework", "慶祝會上，要放最大的煙火"], ["c07_septic_phone", "手機掉進化糞池裡"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "大衣縫了一年半"],
      ["wands", 5, "想聽到大家歡呼", "底下有人等，還有攝影機"],
      ["major", 16, "以為很穩，突然掉下來", "他從五十七公尺高的地方跳下去"],
    ],
    people: [["p20_tailor_coat", "裁縫，做了一件降落傘大衣"], ["glass_window", "律師，說 24 樓的玻璃撞不破"], ["s13_umbrella_jump", "大學生，打賭撐傘跳三樓"]],
  },
  {
    cards: [
      ["wands", 12, "很有活力，閒不下來", "他帶著鏈鋸爬上樹"],
      ["pentacles", 7, "專心做手上的事", "屋主請他鋸掉擋光的樹枝"],
      ["major", 0, "沒想太多，就出發了", "他從六公尺高的地方掉下去"],
    ],
    people: [["s06_saw_own_branch", "爬到樹上，鋸掉擋光的樹枝"], ["s14_nohands_moto", "跟車友比誰放手騎最久"], ["cliff_selfie", "站在懸崖邊，想拍到海"]],
  },
  {
    cards: [
      ["swords", 10, "躲起來打壞主意", "他溜進停工的工廠", true],
      ["pentacles", 0, "手上有一枚錢幣", "銅閥門可以賣兩千塊"],
      ["cups", 0, "裡面的東西滿出來", "鐵槽不是空的"],
    ],
    people: [["p10_tank_valve", "停工的工廠裡，有一顆銅閥門"], ["p01_copper_theft", "晚上去剪電塔的銅線"], ["p05_train_roof_fare", "沒買票，偷偷坐上貨運火車"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他想自己做一條彈力繩"],
      ["swords", 7, "身上綁著繩子", "他帶了一大袋彈力繩"],
      ["major", 16, "以為很穩，突然掉下來", "繩子比橋還長"],
    ],
    people: [["bungee_stretch", "站在鐵路橋上，想玩高空彈跳"], ["s13_umbrella_jump", "大學生，打賭撐傘跳三樓"], ["w18_jet_bike", "把噴射罐焊在腳踏車上"]],
  },
  {
    cards: [
      ["pentacles", 10, "還在學的人", "他是學徒"],
      ["wands", 7, "想快一點", "師傅在樓上一直催"],
      ["major", 20, "一聲巨響，大家都醒了", "樓上的人都聽到了"],
    ],
    people: [["w13_paint_room", "學徒，去地下室找白色油漆"], ["gas_station", "半夜開小貨車去加油"], ["p03_vacuum_gas", "用吸塵器抽鄰居不要的汽油"]],
  },
  {
    cards: [
      ["cups", 10, "看到什麼都覺得可愛", "他覺得野牛很溫馴"],
      ["cups", 8, "很有把握，覺得會成功", "旁邊的人也說沒事"],
      ["major", 8, "旁邊有一頭猛獸", "野牛有九百公斤"],
    ],
    people: [["c12_bison_selfie", "遊客，想跟野牛合照"], ["frozen_lake", "帶著狗，開車到結冰的湖上"], ["c02_alligator_swim", "天氣太熱，想在鱷魚河游泳"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他要買汽油回家割草"],
      ["swords", 1, "蒙著眼睛，什麼都看不見", "頂上的燈壞了"],
      ["major", 19, "四周突然變得很亮", "汽油碰到了火", true],
    ],
    people: [["gas_station", "半夜開小貨車去加油"], ["s02_mower_hedge", "抬起割草機修樹籬"], ["c07_septic_phone", "手機掉進化糞池裡"]],
  },
  {
    cards: [
      ["swords", 13, "發號施令的人", "他是將軍"],
      ["wands", 6, "站在前面，不肯退", "副官叫他別過去"],
      ["major", 11, "做了什麼，就得到什麼", "他話才說完，就中彈了"],
    ],
    people: [["x02_general", "將軍，前面有人在開槍"], ["x01_lawyer", "律師，要證明死者打到自己"], ["bulletproof_test", "買了防彈背心，朋友不相信"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他忙到沒有吃飯"],
      ["wands", 7, "想快一點", "再兩分鐘就要開會"],
      ["major", 20, "一聲巨響，大家都醒了", "密封的罐頭炸開了"],
    ],
    people: [["w05_microwave_can", "快開會了，罐頭還打不開"], ["c07_septic_phone", "手機掉進化糞池裡"], ["s04_elevator_crawl", "電梯卡在兩層樓中間"]],
  },
  {
    cards: [
      ["wands", 12, "很有活力，閒不下來", "樹籬他要自己修"],
      ["pentacles", 2, "大家一起動手做", "鄰居也來幫忙"],
      ["major", 10, "輪子一直轉", "刀片還在轉，機器翻過來"],
    ],
    people: [["s02_mower_hedge", "抬起割草機修樹籬"], ["invincible_potion", "請法師煮藥，全村一起塗"], ["s17_centrifuge_lid", "離心機當機，蓋子打不開"]],
  },
  {
    cards: [
      ["cups", 13, "旁邊都是水，還是很冷靜", "要下雨了，他不緊張"],
      ["wands", 5, "想聽到大家歡呼", "再一桿就能破紀錄"],
      ["major", 16, "天上打下一道閃電", "雷打在球場上"],
    ],
    people: [["w17_storm_golf", "快下雨了，高爾夫剩最後一洞"], ["w02_head_firework", "慶祝會上，要放最大的煙火"], ["downed_powerline", "電線掉在路上，擋住了車"]],
  },
  {
    cards: [
      ["cups", 11, "很有魅力，想討人喜歡", "大家拿著手機等他"],
      ["wands", 4, "不想輸給別人", "朋友賭他不敢"],
      ["major", 8, "旁邊有一頭猛獸", "那條蛇有毒"],
    ],
    people: [["c03_rattlesnake_selfie", "露營，旁邊有一條響尾蛇"], ["c06_balcony_pool", "派對上，想從四樓跳進泳池"], ["c13_winter_river_bet", "喝了酒，打賭游過冰河"]],
  },
  {
    cards: [
      ["pentacles", 12, "很會持家，能省就省", "被抓到要罰兩千五百塊"],
      ["swords", 6, "偷偷來，以為沒人知道", "他沒有買票"],
      ["major", 7, "一直往前衝", "火車開得很快"],
    ],
    people: [["p13_train_jump_fare", "火車上，查票員快走過來了"], ["p01_copper_theft", "晚上去剪電塔的銅線"], ["p07_roof_sofa", "自己用車頂載沙發回家"]],
  },
  {
    cards: [
      ["cups", 11, "很有魅力，想討人喜歡", "大家的手機都在拍他"],
      ["cups", 2, "跟朋友玩得很開心", "同事說宵夜他們請"],
      ["major", 21, "飄在半空中", "他整個人飛起來"],
    ],
    people: [["s07_airbag_seat", "跟同事打賭，試安全氣囊"], ["w09_dry_ice_bottle", "派對上，把乾冰塞進寶特瓶"], ["s20_balloon_wrist", "路過，看到熱氣球飛走了"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他有一台很大的吸塵器"],
      ["pentacles", 5, "有人大方送他東西", "鄰居說汽油可以拿走"],
      ["major", 14, "兩樣東西，不該放在一起", "汽油碰到了火花", true],
    ],
    people: [["p03_vacuum_gas", "用吸塵器抽鄰居不要的汽油"], ["p07_roof_sofa", "有人送沙發，用車頂載回家"], ["w09_dry_ice_bottle", "派對上，把乾冰塞進寶特瓶"]],
  },
  {
    cards: [
      ["swords", 11, "想到就衝進去", "他不想等消防隊"],
      ["wands", 7, "想快一點", "他等一下要開會"],
      ["major", 10, "停住的輪子又轉了", "電梯又動了"],
    ],
    people: [["s04_elevator_crawl", "電梯卡在兩層樓中間"], ["vending_shake", "半夜口渴，去投販賣機"], ["s05_jet_intake_hat", "工作帽被吹到飛機引擎前面"]],
  },
  {
    cards: [
      ["cups", 12, "看到別人有事就幫", "他想讓村子不怕子彈"],
      ["cups", 8, "很有把握，覺得會成功", "法師說已經有效了"],
      ["major", 13, "不管是誰，都有結束的一天", "草藥沒有擋住子彈"],
    ],
    people: [["invincible_potion", "請法師煮藥，全村一起塗"], ["bulletproof_test", "買了防彈背心，朋友不相信"], ["s20_balloon_wrist", "路過，看到熱氣球飛走了"]],
  },
  {
    cards: [
      ["pentacles", 12, "很會持家，能省就省", "明天汽油要漲價"],
      ["pentacles", 3, "抓著不肯放", "他想多存一點"],
      ["major", 14, "裝不住，漏出來了", "車裡都是汽油的味道", true],
    ],
    people: [["p11_gas_bag", "用塑膠袋裝便宜的汽油"], ["p05_train_roof_fare", "沒買票，偷偷坐上貨運火車"], ["p07_roof_sofa", "有人送沙發，用車頂載回家"]],
  },
  {
    cards: [
      ["cups", 12, "看到別人有事就幫", "有人大喊：快拉住"],
      ["wands", 8, "撐著，不肯放", "氣球拖著一條繩子"],
      ["major", 12, "掛在半空中", "他跟著飛上去了"],
    ],
    people: [["s20_balloon_wrist", "路過，看到熱氣球飛走了"], ["lawnchair_flight", "綁了氣球，想飛上去看風景"], ["c09_stop_rolling_car", "忘了拉手煞車，車子在滑"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "冰太厚，他帶了炸藥"],
      ["pentacles", 6, "等著看收成", "他想釣到魚"],
      ["major", 10, "轉了一圈，又回來了", "狗把丟出去的東西撿回來"],
    ],
    people: [["frozen_lake", "帶著狗，去結冰的湖上釣魚"], ["w09_dry_ice_bottle", "派對上，把乾冰塞進寶特瓶"], ["giant_catfish", "釣魚，一條大魚上鉤了"]],
  },
  {
    cards: [
      ["swords", 12, "什麼都要講證據", "他要讓朋友相信"],
      ["cups", 1, "兩個朋友面對面", "朋友帶了槍來他家"],
      ["major", 13, "不管是誰，都有結束的一天", "鋼板沒有擋住子彈"],
    ],
    people: [["bulletproof_test", "買了防彈背心，朋友不相信"], ["x01_lawyer", "律師，要證明死者打到自己"], ["glass_window", "律師，說 24 樓的玻璃撞不破"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他買了一張草坪椅"],
      ["cups", 5, "想起小時候的事", "他從小就想飛"],
      ["major", 12, "掛在半空中", "他最後掛在電線上"],
    ],
    people: [["lawnchair_flight", "綁了氣球，想飛上去看風景"], ["s13_umbrella_jump", "大學生，打賭撐傘跳三樓"], ["w18_jet_bike", "把噴射罐焊在腳踏車上"]],
  },
  {
    cards: [
      ["pentacles", 12, "很會持家，能省就省", "叫拖吊要九十美元"],
      ["pentacles", 4, "在大雪裡走不動", "早上零下十八度"],
      ["major", 19, "熱過頭了", "整個車頭著了火", true],
    ],
    people: [["w12_hairdryer_fuel", "車子的油管結冰，發不動"], ["c11_glacier_crevasse", "冰河健行，想拍對面的冰壁"], ["p05_train_roof_fare", "沒買票，偷偷坐上貨運火車"]],
  },
  {
    cards: [
      ["pentacles", 10, "還在學的人", "他在實驗室做樣本"],
      ["pentacles", 6, "等著看收成", "他已經等了三天"],
      ["major", 10, "輪子一直轉", "機器還沒有停"],
    ],
    people: [["s17_centrifuge_lid", "離心機當機，蓋子打不開"], ["w13_paint_room", "學徒，去地下室找白色油漆"], ["giant_catfish", "釣魚，一條大魚上鉤了"]],
  },
  {
    cards: [
      ["cups", 13, "旁邊都是水，還是很冷靜", "他站在海邊的懸崖上"],
      ["cups", 6, "眼裡只有漂亮的東西", "他飛了六個小時來看海"],
      ["major", 0, "沒想太多，就出發了", "他從懸崖掉下去"],
    ],
    people: [["cliff_selfie", "站在懸崖邊，想拍到海"], ["c11_glacier_crevasse", "冰河健行，想拍對面的冰壁"], ["c13_winter_river_bet", "喝了酒，打賭游過冰河"]],
  },
  {
    cards: [
      ["pentacles", 12, "很會持家，能省就省", "車票要六百塊，他嫌貴"],
      ["swords", 3, "想好好睡一覺", "他想躺著睡到天亮"],
      ["major", 17, "夜裡突然亮了一下", "他太靠近頭上的電線"],
    ],
    people: [["p05_train_roof_fare", "沒買票，想在貨運火車上睡一覺"], ["p07_roof_sofa", "有人送沙發，用車頂載回家"], ["downed_powerline", "電線掉在路上，擋住了車"]],
  },
  {
    cards: [
      ["wands", 11, "什麼都想衝第一個", "他要比大家都久"],
      ["wands", 5, "想聽到大家歡呼", "車友正在拍影片"],
      ["major", 7, "一直往前衝", "下坡，車子越來越快"],
    ],
    people: [["s14_nohands_moto", "跟車友比誰放手騎最久"], ["c05_shallow_dive", "站在岩台上，想跳進水潭"], ["s13_umbrella_jump", "大學生，打賭撐傘跳三樓"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他在河邊坐了一整天"],
      ["pentacles", 3, "抓著不肯放", "這條魚比他還重"],
      ["major", 18, "底下是很深的水", "魚把他拖進河裡"],
    ],
    people: [["giant_catfish", "釣魚，一條大魚上鉤了"], ["p08_scrap_boat", "想用小船載廢鐵過河"], ["w15_electric_fishing", "帶電魚器去溪裡抓魚"]],
  },
  {
    cards: [
      ["pentacles", 10, "還在學的人", "他是大學生"],
      ["wands", 5, "想聽到大家歡呼", "樓下擠滿等著錄影的人"],
      ["major", 16, "以為很穩，突然掉下來", "他從三樓掉下去"],
    ],
    people: [["s13_umbrella_jump", "大學生，打賭撐傘跳三樓"], ["w02_head_firework", "慶祝會上，要放最大的煙火"], ["w13_paint_room", "學徒，去地下室找白色油漆"]],
  },
  {
    cards: [
      ["swords", 11, "想到就衝進去", "早市再半小時就開了"],
      ["pentacles", 4, "沒有錢，日子難過", "沒有魚，他就沒有收入"],
      ["major", 17, "一隻腳踩在水裡", "電從水裡傳到他腳上"],
    ],
    people: [["w15_electric_fishing", "帶電魚器去溪裡抓魚"], ["last_pillar", "去空工廠找鐵來賣"], ["c02_alligator_swim", "天氣太熱，想在鱷魚河游泳"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他每天在機場工作"],
      ["pentacles", 3, "抓著不肯放", "他不想弄丟帽子"],
      ["major", 21, "飄在半空中", "他整個人離開地面"],
    ],
    people: [["s05_jet_intake_hat", "工作帽被吹到飛機引擎前面"], ["c07_septic_phone", "手機掉進化糞池裡"], ["c09_stop_rolling_car", "忘了拉手煞車，車子在滑"]],
  },
  {
    cards: [
      ["swords", 12, "什麼都要講證據", "大家不相信，他就示範"],
      ["cups", 8, "很有把握，覺得會成功", "他示範過很多次了"],
      ["major", 0, "沒想太多，就出發了", "他從 24 樓掉下去"],
    ],
    people: [["glass_window", "律師，說 24 樓的玻璃撞不破"], ["lemon_bank", "搶匪，以為自己會隱形"], ["c05_shallow_dive", "站在岩台上，想跳進水潭"]],
  },
  {
    cards: [
      ["cups", 11, "很有魅力，想討人喜歡", "朋友的手機都在拍他"],
      ["cups", 2, "跟朋友玩得很開心", "他們喝了半箱啤酒"],
      ["major", 19, "亮得睜不開眼睛", "最大的那筒煙火響了", true],
    ],
    people: [["w02_head_firework", "慶祝會上，要放最大的煙火"], ["c06_balcony_pool", "派對上，想從四樓跳進泳池"], ["starry_roof", "派對上，跟喜歡的人看星星"]],
  },
  {
    cards: [
      ["wands", 12, "很有活力，閒不下來", "凌晨一點，他還沒睡"],
      ["cups", 4, "只看著失去的東西", "汽水卡住，沒有掉下來"],
      ["major", 13, "再厲害的人也會倒下", "倒下來的是販賣機"],
    ],
    people: [["vending_shake", "半夜口渴，去投販賣機"], ["s14_nohands_moto", "跟車友比誰放手騎最久"], ["w16_frozen_tank", "雪地裡，車子油箱結冰了"]],
  },
  {
    cards: [
      ["pentacles", 13, "身邊都是值錢的東西", "那是他剛買的新車"],
      ["pentacles", 3, "抓著不肯放", "他不想讓車子撞壞"],
      ["major", 7, "一直往前衝", "車子沒有停下來"],
    ],
    people: [["c09_stop_rolling_car", "忘了拉手煞車，車子在滑"], ["p07_roof_sofa", "自己用車頂載沙發回家"], ["w18_jet_bike", "把噴射罐焊在腳踏車上"]],
  },
  {
    cards: [
      ["swords", 11, "想到就衝進去", "颱風剛走，他就上路了"],
      ["wands", 9, "快到家了，再撐一下", "他急著回家"],
      ["major", 16, "天上打下一道閃電", "電線裡還有電"],
    ],
    people: [["downed_powerline", "電線掉在路上，擋住了車"], ["w16_frozen_tank", "雪地裡，車子油箱結冰了"], ["w17_storm_golf", "打高爾夫，剩最後一洞"]],
  },
  {
    cards: [
      ["cups", 11, "很有魅力，想討人喜歡", "他想在喜歡的人面前耍帥"],
      ["cups", 1, "兩個人舉著杯子，看著對方", "對方舉著杯子等他"],
      ["major", 0, "沒想太多，就出發了", "他從屋頂上掉下去"],
    ],
    people: [["starry_roof", "派對上，跟喜歡的人看星星"], ["c06_balcony_pool", "派對上，想從四樓跳進泳池"], ["c04_train_chicken", "打賭，誰最晚離開鐵軌"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他弄了一個下午"],
      ["pentacles", 4, "沒有錢，日子難過", "明天要繳房租，他還差六百塊"],
      ["major", 2, "坐在兩根柱子中間", "撐住天花板的柱子斷了"],
    ],
    people: [["last_pillar", "去空工廠找鐵來賣"], ["p01_copper_theft", "晚上去剪電塔的銅線"], ["p16_safe_bed", "撿到一個打不開的保險箱"]],
  },
  {
    cards: [
      ["wands", 12, "很有活力，閒不下來", "他走了兩小時的山路"],
      ["wands", 5, "想聽到大家歡呼", "大家要他先示範"],
      ["major", 18, "底下是很深的水", "看起來很深，底下有石頭"],
    ],
    people: [["c05_shallow_dive", "站在岩台上，想跳進水潭"], ["p08_scrap_boat", "想用小船載廢鐵過河"], ["s14_nohands_moto", "跟車友比誰放手騎最久"]],
  },
  {
    cards: [
      ["swords", 12, "什麼都要講證據", "他要替客人翻案"],
      ["cups", 8, "很有把握，覺得會成功", "他相信死者打到自己"],
      ["major", 11, "做了什麼，就得到什麼", "他說會打到自己，就真的打到了"],
    ],
    people: [["x01_lawyer", "律師，要證明死者打到自己"], ["lemon_bank", "搶匪，以為自己會隱形"], ["x02_general", "將軍，前面有人在開槍"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他自己做了一台噴射腳踏車"],
      ["wands", 5, "想聽到大家歡呼", "朋友架好了攝影機"],
      ["major", 7, "一直往前衝", "噴射罐還沒有燒完"],
    ],
    people: [["w18_jet_bike", "把噴射罐焊在腳踏車上"], ["p20_tailor_coat", "裁縫，做了一件降落傘大衣"], ["w09_dry_ice_bottle", "派對上，把乾冰塞進寶特瓶"]],
  },
  {
    cards: [
      ["pentacles", 12, "很會持家，能省就省", "廢鐵可以賣五千塊"],
      ["wands", 9, "東西多到抱不動", "廢鐵堆得跟山一樣"],
      ["major", 18, "底下是很深的水", "船沉到河底"],
    ],
    people: [["p08_scrap_boat", "想用小船載廢鐵過河"], ["p07_roof_sofa", "有人送沙發，用車頂載回家"], ["c10_typhoon_wave", "颱風天，到海邊拍大浪"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他想讓乾冰變成鞭炮"],
      ["cups", 2, "跟朋友玩得很開心", "三個朋友在旁邊起鬨"],
      ["major", 20, "一聲巨響，大家都醒了", "瓶子最後還是炸了"],
    ],
    people: [["w09_dry_ice_bottle", "派對上，把乾冰塞進寶特瓶"], ["c06_balcony_pool", "派對上，想從四樓跳進泳池"], ["s14_nohands_moto", "跟車友比誰放手騎最久"]],
  },
  {
    cards: [
      ["pentacles", 11, "一件事可以做很久", "他開了一整夜的車"],
      ["pentacles", 4, "在大雪裡走不動", "車子在雪地裡拋錨"],
      ["major", 16, "一瞬間全部炸開", "油箱炸成一團火"],
    ],
    people: [["w16_frozen_tank", "雪地裡，車子油箱結冰了"], ["c11_glacier_crevasse", "冰河健行，想拍對面的冰壁"], ["c13_winter_river_bet", "喝了酒，打賭游過冰河"]],
  },
  {
    cards: [
      ["wands", 12, "很有活力，閒不下來", "他開了兩小時的車來玩"],
      ["cups", 2, "跟朋友玩得很開心", "朋友說那塊牌子很舊了"],
      ["major", 18, "水裡有東西爬出來", "鱷魚就在水裡"],
    ],
    people: [["c02_alligator_swim", "天氣太熱，想在鱷魚河游泳"], ["c10_typhoon_wave", "颱風天，到海邊拍大浪"], ["c05_shallow_dive", "站在岩台上，想跳進水潭"]],
  },
  {
    cards: [
      ["pentacles", 12, "很會持家，能省就省", "叫貨車要一千五百塊"],
      ["pentacles", 3, "抓著不肯放", "免費的沙發，他不想放棄"],
      ["major", 21, "飄在半空中", "風把沙發和他一起掀走"],
    ],
    people: [["p07_roof_sofa", "有人送沙發，用車頂載回家"], ["c07_septic_phone", "手機掉進化糞池裡"], ["lawnchair_flight", "綁了氣球，想飛上去看風景"]],
  },
  {
    cards: [
      ["wands", 11, "什麼都想衝第一個", "他第一個舉手"],
      ["cups", 2, "跟朋友玩得很開心", "派對喝到一半"],
      ["major", 0, "踩空了，沒到想去的地方", "他沒有掉進泳池", true],
    ],
    people: [["c06_balcony_pool", "派對上，想從四樓跳進泳池"], ["c04_train_chicken", "打賭，誰最晚離開鐵軌"], ["c13_winter_river_bet", "喝了酒，打賭游過冰河"]],
  },
  {
    cards: [
      ["pentacles", 12, "很會持家，能省就省", "請人來撿要三千塊"],
      ["pentacles", 3, "抓著不肯放", "手機的資料沒有備份"],
      ["major", 18, "底下是很深的水", "他昏過去，掉進池底"],
    ],
    people: [["c07_septic_phone", "手機掉進化糞池裡"], ["p02_atm_drag", "半夜用貨車拖走提款機"], ["p16_safe_bed", "買到一個打不開的保險箱"]],
  },
  {
    cards: [
      ["wands", 11, "什麼都想衝第一個", "他想趕快到對面去"],
      ["cups", 6, "眼裡只有漂亮的東西", "對面的冰壁很藍"],
      ["major", 9, "一個人站在雪地上", "雪底下是很深的裂縫"],
    ],
    people: [["c11_glacier_crevasse", "冰河健行，想拍對面的冰壁"], ["w16_frozen_tank", "雪地裡，車子油箱結冰了"], ["c10_typhoon_wave", "颱風天，到海邊拍大浪"]],
  },
  {
    cards: [
      ["wands", 10, "有了點子就想試", "他想了一個安靜的辦法"],
      ["pentacles", 13, "身邊都是值錢的東西", "他覺得裡面有寶物"],
      ["major", 20, "關很久的箱子打開了", "裡面放的是火藥"],
    ],
    people: [["p16_safe_bed", "買到一個打不開的保險箱"], ["p02_atm_drag", "半夜用貨車拖走提款機"], ["p10_tank_valve", "停工的工廠裡，有一顆銅閥門"]],
  },
  {
    cards: [
      ["cups", 13, "旁邊都是水，還是很冷靜", "他站在海堤上拍浪"],
      ["cups", 2, "跟朋友玩得很開心", "他跟朋友騎車來看浪"],
      ["major", 18, "底下是很深的水", "他被浪捲進海裡"],
    ],
    people: [["c10_typhoon_wave", "颱風天，跟朋友去拍大浪"], ["s09_train_surfing", "跟朋友在火車上拍影片"], ["c15_scuba_tree", "潛水員，旁邊的山在燒"]],
  },
  {
    cards: [
      ["swords", 11, "想到就衝進去", "他一天搶了兩家銀行"],
      ["swords", 6, "偷偷來，以為沒人知道", "他以為監視器拍不到他"],
      ["major", 19, "照得清清楚楚", "監視器拍得很清楚"],
    ],
    people: [["lemon_bank", "搶匪，以為自己會隱形"], ["p01_copper_theft", "晚上去剪電塔的銅線"], ["p02_atm_drag", "半夜用貨車拖走提款機"]],
  },
  {
    cards: [
      ["cups", 13, "旁邊都是水，還是很冷靜", "他在湖裡潛水"],
      ["swords", 5, "想去安靜的地方", "水底下很安靜"],
      ["major", 16, "著火，從高處掉下來", "他掉進森林大火裡"],
    ],
    people: [["c15_scuba_tree", "潛水員，旁邊的山在燒"], ["c13_winter_river_bet", "喝了酒，打賭游過冰河"], ["w08_bbq_gasoline", "烤肉，炭火一直點不著"]],
  },
  {
    cards: [
      ["swords", 10, "躲起來打壞主意", "他趁沒人的時候動手", true],
      ["pentacles", 13, "身邊都是值錢的東西", "提款機裡都是錢"],
      ["major", 7, "一直往前衝", "後面那台沒有煞車"],
    ],
    people: [["p02_atm_drag", "半夜用貨車拖走提款機"], ["p06_chimney_burglar", "小偷，想從煙囪爬進餐廳"], ["p01_copper_theft", "晚上去剪電塔的銅線"]],
  },
  {
    cards: [
      ["cups", 13, "旁邊都是水，還是很冷靜", "他站在結冰的河邊"],
      ["wands", 4, "不想輸給別人", "他跟朋友打賭"],
      ["major", 18, "底下是很深的水", "他沉到河裡去了"],
    ],
    people: [["c13_winter_river_bet", "喝了酒，打賭游過冰河"], ["s14_nohands_moto", "跟車友比誰放手騎最久"], ["c15_scuba_tree", "潛水員，旁邊的山在燒"]],
  },
  {
    cards: [
      ["swords", 10, "躲起來打壞主意", "他趁沒人的時候去偷", true],
      ["pentacles", 13, "身邊都是值錢的東西", "銅線可以賣錢"],
      ["major", 16, "天上打下一道閃電", "電塔一直都有電"],
    ],
    people: [["p01_copper_theft", "晚上去剪電塔的銅線"], ["p02_atm_drag", "半夜用貨車拖走提款機"], ["p10_tank_valve", "停工的工廠裡，有一顆銅閥門"]],
  },
];

const Reading = (function () {
  const view = document.getElementById("readingView");
  const from = Number(new URLSearchParams(location.search).get("read"));
  const trial = Boolean(READINGS[from - 1]);
  let index = null; // 正在解第幾題
  let turned = 0; // 翻開了幾張
  let front = 0; // 三個人裡拿起來看的是第幾張
  let tapped = -Infinity; // 不能從 0 起算，開頁後馬上按的第一下會被當成連點。上次換畫或選定的時間：連點的第二下不算，免得一路按過答案
  let solved = {};
  try {
    if (!trial) solved = JSON.parse(localStorage.getItem(READING_STORAGE_KEY) || "{}") || {};
    const old = JSON.parse(localStorage.getItem(DAILY_STORAGE_KEY) || "null");
    if (old && !trial) {
      if (old["2026-12-24"]) solved.x04_king = old["2026-12-24"]; // 舊版只開放過這一天
      localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(solved));
      localStorage.removeItem(DAILY_STORAGE_KEY);
    }
  } catch {
    // 忽略讀取失敗
  }
  let seal = { ids: Object.keys(solved).filter((id) => solved[id] === id), run: 0 }; // 沒有這份紀錄的人，從以前解過的補
  try {
    if (!trial) seal = JSON.parse(localStorage.getItem(SEAL_STORAGE_KEY) || "null") || seal;
  } catch {
    // 忽略讀取失敗
  }
  // 換你排牌（lay.js）的紀錄：{ done: 排過或跳過的題, at: 那時解了幾題 }
  const laid = () => (seal.lay && Array.isArray(seal.lay.done) ? seal.lay : { done: [], at: 0 });
  function setLaid(lay) {
    seal.lay = lay;
    save();
  }
  const sealed = (id) => seal.ids.includes(id);
  // 這張牌在解過的題目裡說過誰：同一個牌義收在一起 { 牌義: [人…] }
  function told(suit, i) {
    const said = {};
    READINGS.forEach(({ cards, people }) => {
      const [id, who] = people[0];
      if (!solved[id] && !sealed(id)) return;
      cards.filter((c) => c[0] === suit && c[1] === i).forEach((c) => {
        const key = (c[4] ? "逆位・" : "") + c[2];
        (said[key] = said[key] || []).push(who);
      });
    });
    return said;
  }
  function save() {
    if (trial) return;
    try {
      localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(solved));
      localStorage.setItem(SEAL_STORAGE_KEY, JSON.stringify(seal));
    } catch {
      // 忽略寫入失敗
    }
  }

  const cardName = ([suit, i, , , rev]) => getSuitCards(suit)[i].name + (rev ? "・逆位" : "");
  const answerAt = (i) => READINGS[i].people[0][0];
  const whoOf = (id) => READINGS.find((r) => r.people[0][0] === id).people[0][1]; // 這一案的人是誰、正要做什麼；每日解題也用
  const count = () => Object.keys(solved).length;
  const left = () => READINGS.map((_, i) => i).filter((i) => !solved[answerAt(i)]);
  const missed = () => READINGS.map((_, i) => i).filter((i) => solved[answerAt(i)] && solved[answerAt(i)] !== answerAt(i));

  // 每日解題看過真相的案子排到最後，隔久一點再出現
  const seen = () => seal.seen || [];
  function saw(ids) {
    seal.seen = [...new Set([...seen(), ...ids])];
    save();
  }
  const fresh = () => left().filter((i) => !seen().includes(answerAt(i)));

  // 下一題：照順序，看過真相的最後才輪到（先看的先出）；全部解完先重來解錯的，都對了就從頭
  function pick() {
    if (index === null && trial) return from - 1;
    if (!left().length) {
      const again = missed();
      if (again.length) again.forEach((i) => delete solved[answerAt(i)]);
      else {
        solved = {};
        seal.seen = [];
      }
      index = null; // 重來就從第一題開始，不要從剛才那題往後數
      save();
    }
    const rest = fresh();
    if (!rest.length) return READINGS.findIndex((_, i) => answerAt(i) === seen().find((id) => left().some((j) => answerAt(j) === id)));
    return rest.find((i) => i > (index ?? -1)) ?? rest[0];
  }
  let daily = false; // 第一次看到桌角的日曆：圈到點過為止
  function enter() {
    state.desk = "reading";
    if (Lay.resume()) return;
    const dealt = index === null;
    if (dealt) {
      // 解完還沒猜他怎麼做就關掉的人，回來接著猜，不要跳過真相
      const held = !trial && seal.last && solved[seal.last] && state.nineBest[seal.last] === undefined;
      index = held ? READINGS.findIndex((r) => r.people[0][0] === seal.last) : pick();
    } else if (!trial && !turned && !solved[answerAt(index)] && seen().includes(answerAt(index)) && fresh().length) index = pick(); // 還沒翻牌的這題剛好在每日看過，先換一題
    turned = solved[answerAt(index)] ? 3 : dealt ? 0 : turned;
    render();
    switchView("reading");
    if (dealt) view.querySelector(".rd-cards").classList.add("is-dealt");
    if (!count() && !turned) Run.circle(view.querySelector(".rd-flip"));
  }
  // 解完了才換下一題；還沒解就留在這一題
  function next() {
    if (index !== null && solved[answerAt(index)]) {
      if (!trial && Lay.cut()) return; // 每隔幾題換你排牌，排完再回來這裡
      index = pick();
      turned = 0;
      front = 0;
      seal.last = null;
      save();
      SoundFX.playCardFlip();
      enter();
      view.querySelector(".rd-cards").classList.add("is-dealt");
    } else enter();
  }

  const personArt = (id) => WoodcutArt.render(id, "step1", { tall: true });
  // 桌角的日曆。先解過三題才出現，新玩家不要一進場就分心
  function dailyHtml() {
    if (count() < 3 && !Run.seasoned() && !Run.invited()) return "<span></span>";
    return `<button type="button" class="rd-daily ${Run.doneToday() ? "is-done" : ""}" data-act="daily"><i>${new Date().getDate()}</i>${Run.doneToday() ? "今天的號外" : "每日解題"}</button>`;
  }

  function render() {
    const reading = READINGS[index];
    const answer = answerAt(index);
    const chosen = solved[answer];
    // 三個人的順序每題固定，但看不出規律（用題號算的話答案會輪流出現在下、中、上）
    const roll = [...answer].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7) >>> 4;
    const people = [0, 1, 2].map((i) => reading.people[(roll % 2 ? 3 - i + roll : i + roll) % 3]);

    const cards = reading.cards.map((c, i) => `
      <button type="button" class="rd-card ${i < turned ? "is-open" : ""} ${c[4] ? "is-reversed" : ""}" data-i="${i}" ${i < turned ? "disabled" : ""}>
        <i>${READING_SPOTS[i]}</i>
        <span class="rd-flip" style="--i:${i}"><span class="rd-back">${TarotArt.getCardBackSVG()}</span><span class="rd-front">${TarotArt.getOriginalArt(c[0], c[1])}</span></span>
        <b>${cardName(c)}</b>
        <em>${chosen && (i < 2 || known(answer)) ? c[3] : c[2]}</em>
      </button>`).join("");

    let below;
    if (chosen) {
      const won = chosen === answer;
      const picked = reading.people.find(([id]) => id === chosen);
      const more = left().length ? "再解一題" : missed().length ? "再解錯的" : "從頭再解";
      below = `
        <div class="rd-result"><span class="rd-art">${personArt(answer)}</span><span class="rubber-stamp ${won ? "cat-winner" : "cat-honorable"}">${won ? "解對了" : "解錯了"}</span></div>
        <p class="rd-who">${reading.people[0][1]}</p>
        ${won ? (seal.run > 1 ? `<p class="rd-run">連對 ${seal.run} 題</p>` : "") : `<p class="rd-picked">你選了：${picked ? picked[1] : ""}</p>`}
        <button type="button" class="ticket" data-act="play"><span>猜他怎麼做</span><i>→</i></button>
        <div class="rd-foot">${dailyHtml()}<button type="button" class="rd-more" data-act="more"><i>${TarotArt.getCardBackSVG()}</i>${more}</button></div>`;
    } else {
      const hint = Run.newcomer() && !count() ? "<small>大多改編自真人真事</small>" : "";
      below = `
        <p class="rd-ask">${turned < 3 ? `翻開三張牌${hint}` : ASK}</p>
        <div class="rd-people ${turned < 3 ? "is-waiting" : ""}">${people.map(([id, who], i) => `<button type="button" class="rd-person ${i === front ? "is-front" : ""}" data-id="${id}" aria-label="${who}" ${turned < 3 ? "disabled" : ""}><span class="rd-art">${personArt(id)}</span><span>${who}</span></button>`).join("")}</div>
        <button type="button" class="ticket rd-pick" data-act="pick" ${turned < 3 ? "disabled" : ""}><span>就是他</span><i>→</i></button>
        <div class="rd-foot">${dailyHtml()}</div>`;
    }
    view.innerHTML = `<div class="rd-cards ${chosen ? "is-solved" : ""}">${cards}</div>${below}`;
    WoodcutArt.settle(view);
    view.scrollTop = 0;
    const cal = view.querySelector(".rd-daily");
    if (cal && Run.learn("daily")) daily = true;
    if (cal && daily) Run.circle(cal);
  }

  // 一張一張翻；翻完三張，底下的人才亮起來
  function turn(card) {
    if (card.classList.contains("is-open")) return;
    card.classList.add("is-open");
    card.disabled = true;
    view.querySelector(".rd-card .pen")?.remove();
    turned += 1;
    SoundFX.playCardFlip();
    if (turned < 3) return;
    view.querySelector(".rd-ask").innerHTML = ASK;
    view.querySelector(".rd-people").classList.remove("is-waiting");
    view.querySelectorAll(".rd-person, .rd-pick").forEach((el) => { el.disabled = false; });
  }

  // 第三張牌講的是結局：猜中當年兩步，才寫在結局頁上
  const known = (id) => state.nineBest[id] === 2;
  function endLine(caseId) {
    if (state.desk !== "reading" || index === null || answerAt(index) !== caseId || !solved[caseId]) return "";
    const card = READINGS[index].cards[2];
    return `<b>${cardName(card)}</b>${card[3]}`;
  }

  // 把這一張拿起來看，原本那張放回旁邊
  function lift(person) {
    const people = [...view.querySelectorAll(".rd-person")];
    if (people.indexOf(person) === front) return;
    front = people.indexOf(person);
    people.forEach((el, i) => el.classList.toggle("is-front", i === front));
    SoundFX.playClick();
  }

  function choose(id) {
    const answer = answerAt(index);
    solved[answer] = id;
    seal.run = id === answer ? seal.run + 1 : 0;
    if (id === answer && !sealed(answer)) seal.ids.push(answer);
    seal.last = answer;
    save();
    SoundFX.playStamp(id === answerAt(index) ? "winner" : "honorable");
    render();
  }

  async function share(text, el) {
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      el.textContent = "複製好了";
    } catch {
      window.prompt("複製這段文字", text);
    }
  }

  view.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el || el.disabled) return;
    if (el.classList.contains("rd-card")) return turn(el);
    if (e.timeStamp - tapped < 350) return;
    if (el.dataset.id || el.dataset.act === "pick") tapped = e.timeStamp;
    if (el.dataset.id) return lift(el);
    if (el.dataset.act === "pick") return choose(view.querySelector(".rd-person.is-front").dataset.id);
    if (el.dataset.act === "more") return next();
    SoundFX.playClick();
    if (el.dataset.act === "daily") {
      daily = false;
      Run.open();
    } else if (el.dataset.act === "play") {
      Run.begin(null);
      startCase(answerAt(index), "reversed");
    }
  });

  function wipe() {
    solved = {};
    index = null;
    turned = 0;
    front = 0;
    daily = false;
    state.desk = "reading";
    localStorage.removeItem(DAILY_STORAGE_KEY);
    localStorage.removeItem(READING_STORAGE_KEY);
    seal = { ids: [], run: 0 };
    localStorage.removeItem(SEAL_STORAGE_KEY);
    Lay.wipe();
  }

  return { count, endLine, enter, has: (id) => Boolean(solved[id]), laid, next, saw, sealed, setLaid, told, shareOut: share, wipe, whoOf };
})();
