/**
 * 每案來源（2026-12-19 逐案查過英文報導與官方報告）。結局的「事件檔案」標題會顯示這個標籤。
 * report  有報導：行為與結果都對得上的報導
 * similar 類似事故改編：找得到同類事故，但人、事、時、地或結果不同
 * legend  都市傳說：查證網站認定是流傳的故事
 * none    查無出處：沒找到對應的報導
 * 沒列在這裡的案子還沒查，沿用「改編」。查無出處的不可以改標有報導，也不要寫「真實案例」。
 */
const CASE_SOURCES = {
  x01_lawyer: "report", // 同伴提醒三發子彈、兩把槍並排放：當時報導與傳記；Wikipedia「Clement Vallandigham」、alphahistory.com
  x02_general: "report", // 副官的警告與那句話：副官自己的回憶；emergingcivilwar.com、battlefields.org。常說成最後一句話，並不準
  x03_channel: "report", // 複合氣球、勸退貴族、當時說半空起火（確切原因沒有定論）：Wikipedia「Jean-François Pilâtre de Rozier」
  x04_king: "legend", // 醫生記的是中風，吃甜麵包撐死是流傳的說法：livrustkammaren.se、Snopes
  x05_niagara_barrel: "report", // 1920 尼加拉瀑布，鐵砧綁腳、不肯先放空桶：niagarafallsinfo.com、Wikipedia「Charles Stephens (daredevil)」
  w10_bathtub_charger: "report", // 2017 倫敦、2025 都柏林死因調查（RTÉ、Irish Times）
  p20_tailor_coat: "report", // 1912 年當時的報紙與新聞影片；Wikipedia「Franz Reichelt」

  glass_window: "report", // 1993 年加拿大，玻璃沒破、整片脫框；Wikipedia、Snopes「Through a Glass, Quickly」
  bungee_stretch: "report", // 1997 年美國鐵路橋，警方說接出來的繩子比橋高還長；Spokesman-Review（AP）1997-07-13

  lawnchair_flight: "report", // 1982 年加州，四十二顆氣球、電線、罰款；Smithsonian、Wikipedia「Lawnchair Larry flight」
  lemon_bank: "report", // 1995 年兩家銀行、拍立得、檸檬汁那句話；Wikipedia「1995 Greater Pittsburgh bank robberies」
  desert_cactus: "report", // 1982 年亞利桑那；Snopes、Phoenix New Times

  bulletproof_test: "report", // 2019 亞利桑那，朋友用步槍打穿背心與防彈板；Fox News、Global News
  invincible_potion: "report", // 2001 迦納，塗草藥兩週後自願試槍；ABC News、Irish Times

  cliff_selfie: "similar", // 2020 澳洲 Boroka Lookout，翻過圍欄拍照墜落（iol、DIYPhotography）
  p01_copper_theft: "similar", // 美國多起剪銅線觸電（Fox News、CBS）；賓州一件剪到有電的粗銅線（重傷）
  p05_train_roof_fare: "similar", // 2018 美國 Metro-North，爬出車廂上車頂碰到電線；沒找到貨車逃票的那一件
  p06_chimney_burglar: "similar", // 2021 紐澤西 Galloway，卡在餐廳屋頂抽風口（ABC7、6abc）
  p08_scrap_boat: "similar", // 2011 密蘇里 Niangua 河，超載翻船四死（Missourinet）；沒找到載廢鐵的
  p13_train_jump_fare: "similar", // 2005 巴基斯坦躲查票員（Dawn）；2019 埃及為躲罰款跳車（The National）
  last_pillar: "similar", // 拆舊建築鋼架賣廢鐵被壓死（NIOSH 2015、OSHA 多起）；沒找到拆承重柱的
  p02_atm_drag: "similar", // 美國多起用車拖提款機（田納西一件卡在車底，ATM Marketplace）；沒找到有人死亡
  p03_vacuum_gas: "similar", // 2012 瑞典 Örnsköldsvik（The Local）；2022 威斯康辛 Janesville 燒傷（Firehouse）
  p10_tank_valve: "similar", // 華盛頓州回收廠氯氣鋼瓶，一死（NIOSH、PubMed 29645284）；沒找到偷閥門的
  p11_gas_bag: "similar", // 2018 華盛頓州 Moses Lake，後座垃圾桶裝油，點菸燒傷（Spokesman-Review、HeraldNet）
  p14_tide_park: "similar", // 聖地牙哥 Mission Bay，睡在車裡被淹，平安（Fox News）
  p16_safe_bed: "similar", // 佛蒙特，用切割火焰開舊保險箱，裡面的 M-80 爆炸，一死
  storm_ritual: "similar", // 2010 哥倫比亞，山頂祈禱遭雷擊，三死一百多傷（Colombia Reports）
  gas_station: "similar", // 2011 田納西，用打火機照溶劑桶（STI/SPFA 事故彙整）；用打火機看油箱的多半是燒傷
  downed_powerline: "similar", // 2025 匹茲堡，貨車被電線壓到，拿棍子去移（WVVA）
  p19_drill_shell: "similar", // 2008 維吉尼亞，收藏者處理南北戰爭砲彈（NPR）
  giant_catfish: "similar", // 2000 奧地利，釣客被鯰魚拖進湖（Game & Fish 引 Daily Express）
  starry_roof: "similar", // 2007 南卡，情侶從辦公樓斜屋頂墜落（NBC、Fox News）
  cinder_block: "similar", // 俄亥俄 Darke 郡，車架在墊塊上掉落（Dayton Daily News）；沒找到 1996 年車道那一件
  vending_shake: "similar", // CPSC 1978 年起至少 37 死；1998 加拿大大學宿舍一案（Times Higher Education）
  w11_pocket_firework: "similar", // 科羅拉多泉，口袋煙火被火花引燃
  w13_paint_room: "similar", // 2004 密西根，地下室溶劑蒸氣被母火引燃（FACE）
  w18_jet_bike: "similar", // 明尼蘇達 Willmar，自製火箭腳踏車衝下屋頂受傷

  frozen_lake: "legend", // Snopes、Truth or Fiction
  postage_due: "legend", // Snopes 假新聞清單，1998 年春天開始流傳
  jato_rocket_car: "legend", // 亞利桑那公共安全局否認；電視節目重現失敗

  w12_hairdryer_fuel: "none",
  w16_frozen_tank: "none",

  // 2026-12-24 逐案重查，史料改寫成查到的事
  w08_bbq_gasoline: "report", // 2018 英國死因調查（East Anglian Daily Times、Daily Mirror）；猶他 American Fork 澆炭火燒傷（KSL）
  w02_head_firework: "report", // 2015 美國國慶派對（CBS、CBS Boston）；當事人可查，畫面與註解都不寫年齡、城市
  w15_electric_fishing: "report", // 2025 台中后里（Focus Taiwan）；自製電魚器觸電，Practical Fishkeeping
  c01_zoo_fence: "similar", // 2024 印度，爬圍欄想跟獅子自拍（Yahoo、Telangana Today）
  c08_antifreeze_drink: "similar", // 2023 中國，裝在飲料瓶裡（China Daily）
  s09_train_surfing: "similar", // 2023 紐約 J 線撞到橋；2022 年車頂跳舞影片（CBS、Fox）
  w17_storm_golf: "similar", // 2025 紐澤西（AOL／NY Post、ABC7）
  c11_glacier_crevasse: "similar", // 2022 阿拉斯加 Mount Hunter（NPS、Yahoo）
  w09_dry_ice_bottle: "similar", // 聖地牙哥，用襪子撿起結霜的瓶子（10News，報導沒寫年份）
  c09_stop_rolling_car: "similar", // 紐西蘭死因調查，2014 年見報（Otago Daily Times）
  s20_balloon_wrist: "similar", // 2025 印度 Rajasthan（Deccan Herald、Republic）
  s10_woodchipper_bar: "similar", // 2005 奧勒岡（NIOSH FACE 05OR043，只讀到搜尋摘要）；OSHA 另有用鋼索疏通被拉過去的
  c10_typhoon_wave: "similar", // 2014 沖繩，颱風巴蓬（Stars and Stripes）
  c02_alligator_swim: "similar", // 2015 德州 Orange，牌子是那個禮拜才立的（KSL）
  c04_train_chicken: "similar", // 2013 喬治亞州 Rome（IBTimes、AJC）
  c03_rattlesnake_selfie: "similar", // 2025 田納西拿起響尾蛇（CBS）；2017 佛州（生還）
  c07_septic_phone: "similar", // 2014 中國新鄉，手機約兩千元人民幣（SCMP、AJC）
  c06_balcony_pool: "similar", // 2013 檀香山（Star-Advertiser）
  c05_shallow_dive: "similar", // 2023 德州 Lake Gladewater（KOLD、AccuWeather）
  s03_train_head_out: "similar", // 2016 倫敦 Balham（RAIB 09/2017）
  s13_umbrella_jump: "similar", // 2017 蘇州，孩童撐傘跳樓，電線擋了一下（生還，SCMP）
  c12_bison_selfie: "similar", // 2015 黃石公園（CDC MMWR）
  c13_winter_river_bet: "similar", // 2010 佛州，生日打賭（NBC Miami；不是冬天）
  s05_jet_intake_hat: "similar", // 2006-01 El Paso，NTSB DFW06FA056；撿帽子只有論壇說法
  s04_elevator_crawl: "similar", // 2015 紐約布魯克林（CBS New York）
  w05_microwave_can: "similar", // 2004 華盛頓州，熔岩燈放爐上加熱（Seattle Times、NBC）
  p07_roof_sofa: "similar", // 2018 北卡，貨車後斗壓沙發（Washington Times／AP，只讀到搜尋摘要）；2011 北卡壓床墊摔出（NBC）
  c15_scuba_tree: "legend", // Snopes「Corpus Crispy」
  s02_mower_hedge: "legend", // Snopes；1978 年法學期刊已提到
  s14_nohands_moto: "none", // 2026-12-24 重查，找不到放手騎車的那一篇
  s17_centrifuge_lid: "none",
  s07_airbag_seat: "none", // 2026-12-24 重查，只有影片和假人實驗（GIGAZINE）
  s01_gun_hammer: "none", // 拿槍當棍子而走火：Ammoland 2015
  s06_saw_own_branch: "none",
  s12_barrel_peek: "none", // 只有論壇說法
};
