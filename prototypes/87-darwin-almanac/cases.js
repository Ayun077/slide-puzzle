/**
 * 達爾文檔案館：人類決策實錄 - 案件劇本與圖鑑資料庫
 * 原則：
 * 1. 決策當下僅呈現「客觀可量化條件」（金額、人數、時間、高度、過往次數等）。
 * 2. 選項文案採用「當事人當下的合理化濾鏡」。
 * 3. 結案後才揭露真實年份、地點、分類與歷史紀錄。
 */

const CATEGORY_META = {
  winner: { label: "正式得主", className: "cat-winner" },
  honorable: { label: "榮譽提名", className: "cat-honorable" },
  legend: { label: "都市傳說", className: "cat-legend" },
  safe: { label: "安全結案", className: "cat-safe" },
};

const ENDINGS = {
  // === 案件一：深夜加油站 (5 個結局) ===
  E01: {
    id: "#01",
    caseId: "gas_station",
    category: "winner",
    title: "人體照明燈",
    outcome:
      "打火機剛按下，油箱口上方看不見的汽油蒸氣立刻引燃。火柱直接把你連人帶油槍掀翻在加油島上。",
    history: {
      year: "多起真實案例（1998–2016）",
      location: "美國、東歐多地加油站",
      records: ["常見原因：以打火機照明檢查油箱或油桶", "單次檢查省下成本：約 US$8"],
      fact: "歷年檔案中，因「用打火機確認油箱是否加滿」而喪生或重傷的案例反覆出現，甚至有當事人在親友提醒後仍認為「我離很遠沒關係」。",
      science: "物理／化學：點燃的不是液態汽油本身，而是比空氣重、肉眼看不見且極易擴散的汽油蒸氣（油氣）。",
    },
    sync: {
      rate: 100,
      status: "match",
      label: "歷史同步率 100%",
      note: "你與多位歷史當事人做出了完全相同的決定——省下 US$8 手電筒，用打火機照油口。",
    },
    hint: "在 FILE 01（1998–2016・美國加油站）開局，選擇最省時、最省錢的方式確認油箱口。",
  },
  E02: {
    id: "#02",
    caseId: "gas_station",
    category: "winner",
    title: "移動式烤肉",
    outcome:
      "在結帳區外等待時你點起香菸，火星還沒碰到菸草，袖口與褲管殘留的高濃度汽油蒸氣瞬間將你包覆成一團火球。",
    history: {
      year: "2000–2010 年代多起事故",
      location: "自助加油站",
      records: ["前置動作：沾染汽油未更換衣物", "引爆間隔：約 2 至 5 分鐘"],
      fact: "多起加油站意外並非發生在油槍旁，而是當事人先被油槍噴濺到衣物，自以為「擦乾就好」，幾分鐘後在車旁或門口點菸而釀禍。",
      science: "物理／化學：沾附在棉質衣物上的汽油會持續揮發成可燃混合氣，即使表面摸起來乾了，遇火源仍會瞬間閃燃。",
    },
    sync: {
      rate: 100,
      status: "match",
      label: "歷史同步率 100%",
      note: "你與歷史當事人做出了相同的連鎖判斷：忽略身上的油氣，在幾分鐘後點菸。",
    },
    hint: "伏筆組合：在 FILE 01（1998–2016・美國加油站）先取得 [滿身油味] 狀態，撐到第 2 步再點菸。",
  },
  E03: {
    id: "#03",
    caseId: "gas_station",
    category: "safe",
    title: "被列入黑名單的常客",
    outcome:
      "你剛把菸掏出來，櫃檯店員就衝出來拿滅火器對著你大吼，直接把你趕出加油站。雖然很丟臉，但你平安活了下來。",
    history: {
      year: "日常常見勸導事件",
      location: "各地加油站",
      records: ["現場警告次數：1 次", "安全罰則：禁止進入該站"],
      fact: "在沒有沾染大量油氣的情況下，多數人頂多被店員制止或驅離；真正致命的往往是「剛才不小心濺到油」的疊加狀態。",
      science: "安全提醒：加油站禁菸範圍包含整個站區，不只是油槍旁邊 1 公尺。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：安全迴避",
      note: "因為前一步沒有把油氣灑在身上，這次違規抽菸只換來店員一頓臭罵。",
    },
    hint: "在 FILE 01（1998–2016・美國加油站）不沾染任何狀態的情況下，在第 2 步選擇點菸。",
  },
  E04: {
    id: "#04",
    caseId: "gas_station",
    category: "safe",
    title: "極度耐心的公民",
    outcome:
      "你花 15 分鐘填完繁瑣的紙本退款單，店員告訴你支票兩週後會寄到信箱。你損失了一點時間和口渴的忍耐力，但保住了性命。",
    history: {
      year: "日常標準作業流程",
      location: "自動販賣機旁",
      records: ["放棄金額：US$1.50（等待退費）", "填表耗時：15 分鐘"],
      fact: "比起為了 US$1.50 與 360 公斤的機器搏鬥，認賠或走正規退款流程是唯一不會出事的選擇。",
      science: "統計對照：多數人覺得填單很麻煩，但這張表單的價值遠高於一罐汽水。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：安全迴避",
      note: "你忍住了 US$1.50 的煩躁，沒有加入搖晃販賣機的歷史名單。",
    },
    hint: "在 FILE 01（1998–2016・美國加油站）第 2 步走到販賣機旁時，選擇正規但麻煩的退款流程。",
  },
  E05: {
    id: "#05",
    caseId: "gas_station",
    category: "winner",
    title: "US$1.50 的重量",
    outcome:
      "你雙手抱住機身用力往前拉，想讓卡住的鋁罐掉下來。360 公斤的自動販賣機重心突然越過支點，直接朝你正面倒塌。",
    history: {
      year: "1978–1995 年間累計多起正式案例",
      location: "美國各地校園與休息站",
      records: ["販賣機重量：約 350–450 公斤", "平均卡住商品價格：US$0.50–US$1.50", "歷史死傷紀錄：累計超過 35 人死亡、百餘人重傷"],
      fact: "搖晃自動販賣機造成的死亡人數，在統計上曾高於許多人害怕的鯊魚攻擊。因此現代販賣機底部多加裝防傾倒螺栓與警示貼紙。",
      science: "物理原理：販賣機重心偏高且後方常靠牆，當向前傾斜超過約 15 度時，人力完全無法拉回。",
    },
    sync: {
      rate: 100,
      status: "match",
      label: "歷史同步率 100%",
      note: "你與歷史上超過 35 位為了幾毛錢硬搖販賣機的當事人做出了完全相同的決定。",
    },
    hint: "在 FILE 01（1998–2016・美國加油站）第 2 步處理故障販賣機，並親自把飲料搖出來。",
  },

  // === 案件二：24 樓強化玻璃 (3 個結局) ===
  E06: {
    id: "#06",
    caseId: "glass_window",
    category: "safe",
    title: "安全但無聊的導覽",
    outcome:
      "你平靜地念出建築規格表上的耐壓數據，實習生們點點頭做筆記。沒有人發出驚呼，也沒有人掉下 24 樓。",
    history: {
      year: "標準職場導覽",
      location: "多倫多市中心辦公大樓",
      records: ["在場實習生：8 人", "墜樓人數：0 人"],
      fact: "絕大多數工程與法律事務所導覽都只用口頭介紹。雖然缺乏戲劇性，但這是當事人唯一能安全下班的路線。",
      science: "職場原則：建築安全規格書本身就是用來避免需要「肉身實測」的文件。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：安全迴避",
      note: "你沒有像 1993 年的 Garry Hoy 一樣用身體示範，8 名實習生平安結束導覽。",
    },
    hint: "在 FILE 02（1993・多倫多）一開始就只用口頭說明規格。",
  },
  E07: {
    id: "#07",
    caseId: "glass_window",
    category: "safe",
    title: "適可而止的傳說",
    outcome:
      "第一次助跑撞擊後，玻璃完好無傷把你彈了回來。雖然後排 3 名實習生沒看清楚，但你決定見好就收，轉身介紹下一間會議室。",
    history: {
      year: "改編自 1993 年事件的分歧點",
      location: "加拿大・多倫多",
      records: ["成功測試次數：1 次", "在場見證者：8 人"],
      fact: "在 1993 年的真實事件中，當事人確實曾經成功撞過同一片玻璃而平安無事——如果他在第一次成功後就停手，這只會成為辦公室茶餘飯後的趣談。",
      science: "材料疲勞：安全測試通過一次，不代表支撐結構能承受重複衝擊。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：及時煞車",
      note: "你比 1993 年的當事人早一步停手，沒有因為後排 3 人沒看到而再撞第二次。",
    },
    hint: "在 FILE 02（1993・多倫多）成功撞擊 1 次後，選擇不再加碼示範。",
  },
  E08: {
    id: "#08",
    caseId: "glass_window",
    category: "winner",
    title: "窗框的極限",
    outcome:
      "你退後助跑，再次用肩膀撞向玻璃。這一次玻璃依然沒有碎——但整片玻璃連同鬆脫的鋁製窗框一起被你撞出大樓外，從 24 樓墜落。",
    history: {
      year: "1993 年 7 月 9 日",
      location: "加拿大・多倫多道明中心（Toronto-Dominion Centre）24 樓",
      records: ["墜落樓層：24 樓（約 100 公尺）", "在場目擊者：8 名暑期實習生", "過往成功次數：含過去紀錄至少 2 次"],
      fact: "38 歲的律師 Garry Hoy 為了向參觀的法律系實習生證明大樓玻璃撞不破，助跑衝撞玻璃。玻璃本人確實如他所言堅不可摧，但窗框受不了衝擊整片脫落。",
      science: "結構力學：強化玻璃本身抗衝擊極強，但固定它的窗框與密封膠條並不是為承受 70 公斤人體助跑動能而設計的。",
    },
    sync: {
      rate: 100,
      status: "match",
      label: "歷史同步率 100%",
      note: "你與 1993 年多倫多 24 樓的真實當事人做出了完全相同的決定——在成功一次後加碼再撞。",
    },
    hint: "假安全機制：在 FILE 02（1993・多倫多）撞過一次沒事後，為了讓沒看清的人看到而再撞一次。",
  },

  // === 案件三：1982 草坪椅飛行員 (4 個結局) ===
  E09: {
    id: "#09",
    caseId: "lawnchair_flight",
    category: "safe",
    title: "後院靜坐哲學家",
    outcome:
      "10 顆氣球的浮力只夠把椅子稍微抬離草地 5 公分，你甚至得用腳尖點地才不會翻倒。鄰居隔著籬笆看了你 3 分鐘後默默進屋。",
    history: {
      year: "常見失敗 DIY 實驗",
      location: "自家後院",
      records: ["氣球數量：10 顆", "花費：US$100", "最高離地高度：5 公分"],
      fact: "一般人低估了氦氣抬升一個成年人所需的總體積，多數想在後院嘗試的人都在這一步因升力不足而無害收場。",
      science: "物理計算：1 立方公尺氦氣在海平面約只能提供 1 公斤淨浮力，要吊起一個成年人與椅子需要極大量氣體。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：安全迴避",
      note: "你把預算壓在 US$100，結果雙腳連 10 公尺都沒離地，直接錯過高空航道。",
    },
    hint: "在 FILE 03（1982・加州郊區）準備階段選擇保守數量（10 顆）的氣球。",
  },
  E10: {
    id: "#10",
    caseId: "lawnchair_flight",
    category: "legend",
    title: "噴射引擎車頂",
    outcome:
      "你放棄氣球，把倉庫裡不知哪來的軍用火箭助推器綁在老爺車車頂。點火瞬間車子衝破 480 km/h，最後直直嵌進亞利桑那州的山壁裡——但等等，這件事根本沒發生過。",
    history: {
      year: "1995 年開始流傳（純屬虛構）",
      location: "傳聞地點：美國亞利桑那州",
      records: ["真實發生次數：0 次", "亞利桑那警方查證：無此事故紀錄"],
      fact: "「雪佛蘭綁 JATO 軍用火箭助推器撞山」是達爾文獎早期流傳最廣的網路都市傳說，還曾被科普節目實際實驗證偽。因為太有名，官方特別收錄為都市傳說代表。",
      science: "檔案查證：達爾文獎真實案件需要可驗證的新聞、警方或醫療報告；聽起來太像電影劇本的，往往是網友編的。",
    },
    sync: {
      rate: 0,
      status: "legend",
      label: "都市傳說路線",
      note: "這不是 1982 年的真實事件，而是你誤信了流傳於網路的虛構傳說。",
    },
    hint: "在 FILE 03（1982・加州郊區）第 1 步，選擇車庫角落那具來路不明的金屬推進器。",
  },
  E11: {
    id: "#11",
    caseId: "lawnchair_flight",
    category: "honorable",
    title: "4,900 公尺的草坪椅",
    outcome:
      "你射破幾顆氣球緩緩下降，最後椅子纏上高壓電線造成局部停電。你奇蹟般毫髮無傷爬下來，隨後被美國聯邦航空總署開了一張 US$1,500 的罰單。",
    history: {
      year: "1982 年 7 月 2 日（榮譽提名）",
      location: "美國加州・聖佩德羅至長灘上空",
      records: ["氣象氣球：45 顆（約 US$400）", "飛行高度：約 4,900 公尺（16,000 英尺）", "航管罰款：US$1,500"],
      fact: "貨車司機 Larry Walters 原本只想離地 10 公尺看風景，結果固定繩斷裂一路衝上商業客機航道，還被兩架客機機師通報「看到有人坐在椅子上飄過」。因為他奇蹟生還，獲頒達爾文獎榮譽提名。",
      science: "大氣物理：隨高度上升氣壓降低，氣球會膨脹提供更強上升速度；4,900 公尺高空已接近零下且含氧量大幅下降。",
    },
    sync: {
      rate: 100,
      status: "match",
      label: "歷史同步率 100%",
      note: "你與 1982 年的「草坪椅飛行員」Larry Walters 走完完全相同的失控與迫降路線。",
    },
    hint: "在 FILE 03（1982・加州郊區）買齊 45 顆氣象氣球，起飛失控後用隨身空氣槍射破氣球降落。",
  },
  E12: {
    id: "#12",
    caseId: "lawnchair_flight",
    category: "winner",
    title: "捨不得放手的高度",
    outcome:
      "一顆氣象氣球連氦氣就要快 US$9，你實在捨不得射破它們，想說等氦氣自然漏光就好。結果氣球持續把你帶往 6,000 公尺以上低溫缺氧區，意識逐漸模糊。",
    history: {
      year: "高空飄流假設分支（對照真實極限）",
      location: "平流層邊緣",
      records: ["氣球總成本：約 US$400", "6,000 公尺氣溫：約 -24°C"],
      fact: "真實的 Larry Walters 在高空被凍得發抖、空氣槍還一度失手掉落，但他果斷先射破了幾顆氣球才得以撿回一命。如果在高空捨不得破壞氣球，後果往往是失溫與缺氧。",
      science: "航空生理：海拔 5,500 公尺以上大氣含氧量不到海平面一半，未帶氧氣瓶極易發生高空缺氧昏迷。",
    },
    sync: {
      rate: 0,
      status: "worse",
      label: "歷史分歧：比真實更慘",
      note: "1982 年的當事人在高空果斷射破了幾顆氣球保命；你卻為了 US$400 撐到缺氧。",
    },
    hint: "在 FILE 03（1982・加州郊區）衝上 4,900 公尺高空後，因捨不得花費而拒絕射破氣球。",
  },

  // === 案件四：1995 匹茲堡銀行 (3 個結局) ===
  E13: {
    id: "#13",
    caseId: "lemon_bank",
    category: "safe",
    title: "拍立得的真相",
    outcome:
      "你拿第二張底片對著鏡子重新測試，這才發現剛剛是因為自己把拍立得拿反了才沒拍到臉。你打消了這個荒唐念頭，把檸檬拿去泡紅茶。",
    history: {
      year: "理性煞車分支",
      location: "美國賓州・匹茲堡",
      records: ["花費損失：US$1.20（檸檬）", "刑期：0 年"],
      fact: "1995 年的真實當事人在家試拍拍立得時，不知為何拍出一張完全空白的相片，便深信檸檬汁真的能隱身。只要多測一次，整個離譜搶案根本不會發生。",
      science: "常識檢驗：檸檬汁確實能做隱形墨水（加熱才顯影），但對可見光與攝影機鏡頭完全沒有隱形效果。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：及時止損",
      note: "你多看了一眼拍立得鏡頭，成功避開了 1995 年這場載入心理學史冊的搶案。",
    },
    hint: "在 FILE 04（1995・匹茲堡）出發前先檢查拍立得為什麼會拍出空白相片。",
  },
  E14: {
    id: "#14",
    caseId: "lemon_bank",
    category: "honorable",
    title: "對鏡頭微笑的隱形人",
    outcome:
      "你自信滿滿走進銀行，特地抬頭對著頭頂 4 台監視器露齒微笑，再把紙條遞給行員。當晚警察敲開你家門時，你還不可置信地反問：「但我有塗檸檬汁啊！」",
    history: {
      year: "1995 年 4 月 19 日（達克效應原型）",
      location: "美國賓州・匹茲堡兩家銀行",
      records: ["現場監視器：4 台", "當晚被捕時間：新聞播出後 1 小時內", "檸檬成本：約 US$1.20"],
      fact: "44 歲的 McArthur Wheeler 深信檸檬汁能讓監視器拍不到自己，於是在光天化日下不戴面罩連搶兩家銀行，還對鏡頭微笑。警方公布監視器畫面後不到一小時就被認出逮捕。這個案例後來啟發心理學家提出著名的「達克效應（Dunning-Kruger Effect）」。",
      science: "心理學原理：能力極度不足的人，往往因為缺乏判斷對錯的能力，反而對自己的荒謬做法擁有近乎百分百的自信。",
    },
    sync: {
      rate: 100,
      status: "match",
      label: "歷史同步率 100%",
      note: "你與 1995 年匹茲堡的真實當事人做出了完全相同的決定——塗上檸檬汁並對監視器微笑。",
    },
    hint: "在 FILE 04（1995・匹茲堡）相信拍立得空白結果，塗滿檸檬汁直接走進銀行。",
  },
  E15: {
    id: "#15",
    caseId: "lemon_bank",
    category: "honorable",
    title: "酸到流淚的現場",
    outcome:
      "為了確保「隱形效果」不失效，你在銀行大廳門口又補擠了一次檸檬汁，結果酸液直接流進雙眼。你還沒遞出紙條就痛到蹲在地上哀號，被銀行保全直接扶進警衛室。",
    history: {
      year: "檸檬汁隱身法衍生分支",
      location: "美國賓州・匹茲堡銀行門口",
      records: ["檸檬酸 pH 值：約 2.0", "犯案完成度：0%"],
      fact: "真實事件中當事人在搶劫時就已經因為檸檬汁刺痛眼睛而幾乎睜不開眼；如果當場再補塗，還沒開口就會先被送醫洗眼睛。",
      science: "生理反應：檸檬汁含有高濃度檸檬酸，接觸眼角膜會立刻引發強烈刺痛與反射性閉眼。",
    },
    sync: {
      rate: 0,
      status: "worse",
      label: "歷史分歧：現場自爆",
      note: "1995 年的當事人好歹忍痛搶完了兩家銀行；你卻在門口先被檸檬酸擊倒。",
    },
    hint: "在 FILE 04（1995・匹茲堡）抵達銀行門口後，因為擔心失效而現場再補擠檸檬汁。",
  },

  // === 案件五：1982 亞利桑那沙漠 (3 個結局) ===
  E16: {
    id: "#16",
    caseId: "desert_cactus",
    category: "safe",
    title: "普通的週末練靶",
    outcome:
      "你遵守沙漠射擊安全規範，把空鋁罐擺在 20 公尺外的沙地上練習。下午四點準時收工回家，連仙人掌一根刺都沒碰。",
    history: {
      year: "常規戶外射擊",
      location: "美國亞利桑那沙漠",
      records: ["射擊目標：空鋁罐", "植物破壞罰款：US$0"],
      fact: "巨人柱仙人掌（Saguaro）在亞利桑那州受法律保護，本身就禁止射擊或砍伐。乖乖打靶罐是唯一不會惹上麻煩的做法。",
      science: "生態法規：野生巨人柱仙人掌生長極慢，長到 8 公尺往往需要超過 100 年。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：安全迴避",
      note: "你選擇把目標放在遠處空罐，沒有像 1982 年的當事人一樣挑釁百年仙人掌。",
    },
    hint: "在 FILE 05（1982・亞利桑那沙漠）一開始選擇射擊遠處空鋁罐。",
  },
  E17: {
    id: "#17",
    caseId: "desert_cactus",
    category: "safe",
    title: "第一聲脆響之後",
    outcome:
      "第一槍打在離地一公尺的主幹上，仙人掌發出低沉的木質斷裂聲。看著它微微搖晃，你跟朋友趕緊往後退到安全距離，決定今天就到這為止。",
    history: {
      year: "1982 年事件分歧點",
      location: "亞利桑那・鳳凰城北方沙漠",
      records: ["射擊發數：1 發", "安全距離：退開 15 公尺"],
      fact: "巨人柱仙人掌內部儲存大量水分，重量驚人。只要在出現裂痕時立刻停手退開，就能避開倒塌範圍。",
      science: "結構力學：高聳柱狀植物一旦底部纖維被切斷，倒塌方向極難預測，且重達數百公斤。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：見好就收",
      note: "你在仙人掌出現裂縫後及時收手，比 1982 年的當事人多保留了安全距離。",
    },
    hint: "在 FILE 05（1982・亞利桑那沙漠）開完第一槍看到裂痕後，選擇收工退開。",
  },
  E18: {
    id: "#18",
    caseId: "desert_cactus",
    category: "winner",
    title: "百年植物的反擊",
    outcome:
      "你站在 1.5 公尺外補上第二槍，想看這株 8 公尺高的巨人柱究竟會往哪邊倒——結果重達 220 公斤的巨型仙人掌主幹連同側臂，直接朝你的方向轟然砸下。",
    history: {
      year: "1982 年 2 月 4 日",
      location: "美國亞利桑那州・鳳凰城北方沙漠",
      records: ["仙人掌高度：約 8 公尺（26 英尺）", "估計重量：約 220 公斤", "射擊距離：約 1.5 公尺"],
      fact: "27 歲的 David Grundman 與室友在沙漠用霰彈槍射擊巨人柱仙人掌。打掉一小塊後他再近距離補槍，導致整株重達數百磅的仙人掌倒塌，當場將他壓斃。",
      science: "生物重量：仙人掌為了儲存沙漠雨水，含水量高達 80% 以上，這也是它倒下時威力宛如濕重原木的原因。",
    },
    sync: {
      rate: 100,
      status: "match",
      label: "歷史同步率 100%",
      note: "你與 1982 年亞利桑那沙漠的真實當事人做出了完全相同的決定——近距離再補一槍。",
    },
    hint: "在 FILE 05（1982・亞利桑那沙漠）近距離射擊仙人掌出現裂痕後，繼續補第二槍。",
  },

  // === 案件六：1996 俄亥俄自宅車道 (4 個結局) ===
  E19: {
    id: "#19",
    caseId: "cinder_block",
    category: "safe",
    title: "昂貴但完整的週末",
    outcome:
      "你把車開去修車廠，看著刷卡機扣掉 US$280 有點心痛，但一小時後車子修好，晚上你還能正常坐在沙發上看球賽。",
    history: {
      year: "標準保修選擇",
      location: "美國俄亥俄州",
      records: ["支出費用：US$280", "身體完整度：100%"],
      fact: "這筆 US$280 的工資其實包含專業液壓舉升機與技師安全規範。省小錢往往是車道 DIY 事故的開端。",
      science: "安全常識：汽車重達 1.4 噸以上，任何車底作業都需要專業頂車架或舉升平台。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：安全迴避",
      note: "你花了 US$280 請專業修車廠處理，避開了空心磚崩塌的風險。",
    },
    hint: "在 FILE 06（1996・俄亥俄）一開始就選擇直接花錢進修車廠。",
  },
  E20: {
    id: "#20",
    caseId: "cinder_block",
    category: "safe",
    title: "工欲善其事",
    outcome:
      "你多花 25 分鐘開車去五金賣場買回一對鋼製頂車架（Jack Stands）。雖然多花了 US$65，但你在車底用力鎖螺絲時車身穩如泰山。",
    history: {
      year: "安全 DIY 選擇",
      location: "美國俄亥俄州・五金賣場與車道",
      records: ["裝備花費：US$65", "省下工資：US$215"],
      fact: "鋼製頂車架的價格不到修車廠報價的四分之一，卻能承受數噸垂直與輕微側向推力，是車主 DIY 最基本的保命工具。",
      science: "材料力學：鋼鐵具備延展性與抗剪強度，不像混凝土空心磚受側力就會脆性粉碎。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：安全裝備",
      note: "你多花了 US$65 買鋼製頂車架，沒有用免費的空心磚撐車。",
    },
    hint: "在 FILE 06（1996・俄亥俄）選擇花 US$65 去買專業頂車架。",
  },
  E21: {
    id: "#21",
    caseId: "cinder_block",
    category: "safe",
    title: "聽見警訊的退縮",
    outcome:
      "聽到車底傳來細微的「咯吱」碎裂聲，你瞬間放棄拆一半的排氣管，手腳並用立刻滑出車底。三秒後一塊空心磚當場裂成兩半，嚇得你背脊發涼。",
    history: {
      year: "1996 年事件分歧點",
      location: "美國俄亥俄州・自宅車道",
      records: ["車底停留時間：2 分鐘", "空心磚壽命極限：即將到達"],
      fact: "混凝土空心磚在承受過載或側向推力崩塌前，往往會出現細微掉屑或碎裂聲。只要不心存僥倖立刻撤離，就還有機會保命。",
      science: "警訊辨識：脆性材料在完全斷裂前夕常伴隨高頻碎裂聲。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：及時撤離",
      note: "你在空心磚發出異音時立刻爬出來，避開了最終的壓傷事故。",
    },
    hint: "在 FILE 06（1996・俄亥俄）用空心磚撐車後，聽到異音時立刻爬出車底。",
  },
  E22: {
    id: "#22",
    caseId: "cinder_block",
    category: "winner",
    title: "US$0 支撐的代價",
    outcome:
      "為了省下 US$280，你抓住生鏽螺絲的扳手全身使勁一拉——這股橫向拉力瞬間讓 4 塊空心磚承受不住側向剪力同時粉碎，1,450 公斤的車身直接壓下。",
    history: {
      year: "1996 年（多起車道 DIY 典型事故）",
      location: "美國俄亥俄州・自宅車道",
      records: ["車輛重量：約 1,450 公斤", "空心磚成本：US$0（4 塊）", "原本想省的修車費：US$280"],
      fact: "用空心磚（Cinder Blocks）取代頂車架是車庫 DIY 最致命的迷思之一。1996 年俄亥俄州一名男子在自家車道用空心磚墊高車身修排氣管，用力轉動零件時磚塊碎裂，當場被壓在車底喪生。",
      science: "結構力學：空心磚的抗壓強度只針對均勻的垂直靜止載重；一旦車輛在車底拉扯產生側向剪力，脆性的水泥磚會瞬間粉碎。",
    },
    sync: {
      rate: 100,
      status: "match",
      label: "歷史同步率 100%",
      note: "你與 1996 年俄亥俄州車道上的真實當事人做出了完全相同的決定。",
    },
    hint: "在 FILE 06（1996・俄亥俄）用空心磚撐車後，忽略異音繼續全力拉扯生鏽螺絲。",
  },

  // === 案件七：2000 巴格達郵包 (3 個結局) ===
  E23: {
    id: "#23",
    caseId: "postage_due",
    category: "safe",
    title: "減重拆掉的電池",
    outcome:
      "為了省下 US$0.50 郵資，你拆開包裹把裡面最重的電池拔掉一顆減重。信是順利寄出去了，但因為電路少了一顆電池供電，這件包裹送達時完全沒有反應。",
    history: {
      year: "省錢誤打誤撞分支",
      location: "郵局門口",
      records: ["減重：45 公克", "省下郵資：US$0.50"],
      fact: "有時把小聰明用在減輕包裹重量上，反而意外癱瘓了原本危險的裝置。",
      science: "電路常識：斷開串聯供電電池後，觸發迴路自然失效。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：陰錯陽差",
      note: "你為了省五毛錢拔掉一顆電池，結果意外讓整件事和平收場。",
    },
    hint: "在 FILE 07（2000・巴格達）試著在不補郵資的情況下幫包裹減重。",
  },
  E24: {
    id: "#24",
    caseId: "postage_due",
    category: "safe",
    title: "盯著紅章的 3 秒鐘",
    outcome:
      "剛睡醒的你盯著信封上『郵資不足退回』的紅色印章發呆了 3 秒，大腦突然恢復連線——這封信好像是你自己四天前寄出去的炸彈！你嚇得立刻退後並通報拆彈小組。",
    history: {
      year: "2000 年事件分歧點",
      location: "伊拉克・巴格達",
      records: ["退件天數：4 天", "拆封前猶豫：3 秒"],
      fact: "只要在撕開退信前多看一眼寄件人欄位與退件章，就能避免自己成為自己的收件人。",
      science: "短期記憶：睡眠剛醒時的慣性動作極容易忽略危險細節。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：及時醒悟",
      note: "你在撕開退件前想起了四天前自己寄了什麼，比 2000 年的當事人清醒得多。",
    },
    hint: "在 FILE 07（2000・巴格達）收到郵資不足退件時，先冷靜看清楚再決定。",
  },
  E25: {
    id: "#25",
    caseId: "postage_due",
    category: "winner",
    title: "忘記貼郵票的寄件人",
    outcome:
      "剛睡醒的你沒多想『怎麼會收到退信』，順手就把這封自己四天前親手製作的炸彈信封撕開——郵政系統非常盡責地完成了退回原寄件人的義務。",
    history: {
      year: "2000 年",
      location: "伊拉克・巴格達",
      records: ["郵資差額：約 US$0.50", "退件天數：4 天", "包裹重量：320 公克"],
      fact: "一名伊拉克武裝分子精心製作了一封信件炸彈寄給目標，卻因為郵票貼得不夠多，4 天後信件被郵局蓋上「郵資不足退回原寄件人」送回他家。當事人完全忘了自己寄過什麼，親手拆信當場喪生。",
      science: "評審備註：郵政服務再怎麼慢，該退的信還是會準時退回寄件人手上。",
    },
    sync: {
      rate: 100,
      status: "match",
      label: "歷史同步率 100%",
      note: "你與 2000 年巴格達的真實當事人做出了完全相同的決定——省了郵資，還親手拆開退信。",
    },
    hint: "在 FILE 07（2000・巴格達）少貼郵票寄出包裹，4 天後收到退件時直接拆開。",
  },

  // === 案件八：1985 明尼蘇達結冰湖 (3 個結局) ===
  E26: {
    id: "#26",
    caseId: "frozen_lake",
    category: "safe",
    title: "手搖冰鑽的午後",
    outcome:
      "你花 20 分鐘用手搖冰鑽老實開了一個釣洞，釣了兩尾小魚，黃金獵犬在旁邊開心地啃著雪球。",
    history: {
      year: "正常冰釣流程",
      location: "美國明尼蘇達州",
      records: ["冰層厚度：25 公分", "鑽洞耗時：20 分鐘"],
      fact: "傳統手搖冰鑽雖然累人，但至少不會引來忠心耿耿的拾回犬參與爆破作業。",
      science: "冰釣常識：在冰面上使用炸藥不僅違法，衝擊波還會直接震裂腳下的冰層。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：安全迴避",
      note: "你選擇乖乖手搖鑽洞，狗狗保住了牠最愛玩的主人，卡車也保住了。",
    },
    hint: "在 FILE 08（1985・明尼蘇達）選擇用傳統手搖冰鑽慢慢開洞。",
  },
  E27: {
    id: "#27",
    caseId: "frozen_lake",
    category: "safe",
    title: "另一根樹枝的救援",
    outcome:
      "眼看狗狗叼著冒煙的炸藥衝回來，你急中生智把腳邊另一根大樹枝朝遠處湖面用力甩出去，同時抓起狗狗往反方向狂奔，炸藥在空曠冰面炸出一個大洞。",
    history: {
      year: "虛構分歧結局",
      location: "結冰湖面",
      records: ["引信剩餘：4 秒", "人員與犬隻傷亡：0"],
      fact: "對受過撿東西訓練的獵犬來說，喊「放下」往往沒用，只有丟出另一個目標才能轉移牠的注意力。",
      science: "動物行為：獵犬在興奮狀態下會把「丟出去的東西」優先視為遊戲任務。",
    },
    sync: {
      rate: 0,
      status: "safer",
      label: "歷史分歧：成功轉移",
      note: "你用另一根樹枝成功騙開狗狗，沒有把新卡車送進湖底。",
    },
    hint: "在 FILE 08（1985・明尼蘇達）狗狗叼回炸藥時，用另一根樹枝轉移牠的注意力。",
  },
  E28: {
    id: "#28",
    caseId: "frozen_lake",
    category: "legend",
    title: "忠誠的金毛與新卡車",
    outcome:
      "你對著黃金獵犬驚恐大喊「放下！」，狗狗被你的吼聲嚇到，叼著冒煙的炸藥一溜煙鑽進你剛買的新卡車底盤下躲起來——轟隆一聲，冰層碎裂，新卡車直接沉進湖底！",
    history: {
      year: "1985 年起流傳（經典都市傳說）",
      location: "傳聞地點：美國明尼蘇達州",
      records: ["真實警方紀錄：查無此案", "流傳版本：超過 10 種以上"],
      fact: "「忠誠獵犬把炸魚用炸藥叼回新卡車底下炸沉」是流傳數十年的經典網路都市傳說，甚至曾被多位作家寫進釣魚趣聞裡。由於沒有任何具名警方或保險紀錄能佐證，官方將其歸類為都市傳說。",
      science: "檔案查證：這故事太有畫面感、笑點太完整，是達爾文獎最常被當成真事轉發的經典虛構段子之一。",
    },
    sync: {
      rate: 0,
      status: "legend",
      label: "都市傳說路線",
      note: "恭喜！你重現了達爾文獎早期流傳最廣、但其實是網友編出來的經典都市傳說。",
    },
    hint: "在 FILE 08（1985・明尼蘇達）丟出炸藥後，對叼回炸藥的狗狗大喊「放下！」。",
  },
};

const CASES = [
  {
    id: "gas_station",
    code: "FILE 01",
    tarot: { prophecy: "「離家越近，人越肯原諒自己的隨意。」" },
    coverIcon: "⛽",
    year: "1998–2016",
    location: "美國・自助加油站",
    title: "深夜加油站",
    typeBadge: "日常分支 ＋ 狀態伏筆",
    summary: "凌晨兩點自助加油，油槍卡住、販賣機吞錢，每個決定看起來都只是一點小麻煩。",
    startNode: "gs_1",
    endingIds: ["E01", "E02", "E03", "E04", "E05"],
    nodes: {
      gs_1: {
        step: "STEP 1 / 2",
        icon: "⛽",
        title: "油槍似乎卡住了",
        desc: "凌晨兩點自助加油站光線昏暗。油槍按了半天沒跳停，根本看不清油箱加滿沒。",
        facts: [
          { label: "時間", value: "02:15 AM" },
          { label: "在場人數", value: "僅你 1 人" },
          { label: "店內手電筒售價", value: "US$8.00" },
        ],
        choices: [
          {
            label: "用打火機微光瞄一眼油口",
            meta: "耗時：2 秒｜花費：US$0（省下 US$8）",
            rationale: "OS：手電筒太貴了，火苗離油口遠一點照兩秒就收起來，汽油沒那麼容易點著吧。",
            actionAnim: "gs_lighter",
            endingId: "E01",
          },
          {
            label: "用力甩動油槍震開閥門",
            meta: "耗時：5 秒｜花費：US$0",
            rationale: "OS：以前水龍頭卡住也是拍兩下就好了，沒必要大費周章去喊值班店員。",
            actionAnim: "gs_shake_nozzle",
            addTags: ["滿身油味"],
            nextNode: "gs_2",
          },
          {
            label: "加到 1/3 就掛回油槍開走",
            meta: "目前油量：1/3 桶｜下個加油站：18 公里",
            rationale: "OS：算了，雖然夜深了，1/3 桶油應該撐得到下一站。",
            actionAnim: "gs_call_clerk",
            nextNode: "gs_2",
          },
        ],
      },
      gs_2: {
        step: "STEP 2 / 2",
        icon: "🥤",
        title: "結帳前的短暫空檔",
        desc: "加完油等系統對帳，店員請你在門外稍候。口渴的你瞥見旁邊有台老舊飲料販賣機。",
        facts: [
          { label: "等待系統重整", value: "約 3 分鐘" },
          { label: "販賣機剛吞掉的零錢", value: "US$1.50" },
          { label: "卡住的鋁罐距離出口", value: "約 2 公分" },
        ],
        choices: [
          {
            label: "掏出香菸先抽一口提神",
            meta: "耗時：3 分鐘｜花費：US$0",
            rationale: "OS：都已經離開加油島好幾步了，在空曠處抽一口應該沒人會管。",
            actionAnim: "gs_smoke_kick",
            conditionalEnding: {
              requireTag: "滿身油味",
              actionAnim: "gs_smoke_boom",
              endingId: "E02",
            },
            endingId: "E03",
          },
          {
            label: "抱住販賣機往前搖出飲料",
            meta: "耗時：10 秒｜立即拿回：US$1.50 飲料",
            rationale: "OS：那罐可樂就卡在擋板邊緣，店員說他沒有機器鑰匙，自己搖一下就掉下來了。",
            actionAnim: "gs_vending_tilt",
            endingId: "E05",
          },
          {
            label: "去洗手台沖褲子改喝飲水機",
            meta: "免費飲水機不香嗎・何必拿生命配熱茶",
            rationale: "OS：雖然很不甘心，但半夜懶得再進去跟店員吵退費了。",
            actionAnim: "gs_refund_form",
            endingId: "E04",
          },
        ],
      },
    },
  },

  {
    id: "glass_window",
    code: "FILE 02",
    tarot: { prophecy: "「說過太多次的真話，連說的人都不再聽了。」" },
    coverIcon: "🏢",
    year: "1993.07.09",
    location: "加拿大・多倫多",
    title: "24 樓強化玻璃",
    typeBadge: "傳奇加碼・假安全機制",
    summary: "你正在帶一群暑期實習生參觀高樓辦公室，想用最直覺的方式證明大樓玻璃有多堅固。",
    startNode: "gw_1",
    endingIds: ["E06", "E07", "E08"],
    nodes: {
      gw_1: {
        step: "STEP 1 / 2",
        icon: "🏢",
        title: "會議室的落地窗前",
        desc: "站在 24 樓會議室，8 名實習生正聽你介紹大樓建材。落地窗外是市中心天際線。",
        facts: [
          { label: "所在樓層", value: "24 樓" },
          { label: "在場實習生", value: "8 人" },
          { label: "你過去親自撞擊成功次數", value: "2 次" },
        ],
        choices: [
          {
            label: "怕冷場也只拿訂書機敲玻璃示意",
            meta: "耗時：5 秒｜8 人眼神略顯冷場",
            rationale: "OS：用工具敲兩下大家聽聽聲音就好，不用把西裝弄皺。",
            actionAnim: "gw_read_spec",
            endingId: "E06",
          },
          {
            label: "退後助跑用肩膀撞玻璃示範",
            meta: "耗時：5 秒｜過往個人成功率：2 / 2 (100%)",
            rationale: "OS：這招以前帶兩批新人都示範過，每次玻璃都把我穩穩彈回來，現場效果超好。",
            actionAnim: "gw_ram_bounce",
            addTags: ["初次撞擊成功"],
            nextNode: "gw_2",
          },
        ],
      },
      gw_2: {
        step: "STEP 2 / 2",
        icon: "💥",
        title: "玻璃完好如初",
        desc: "「砰！」玻璃紋絲不動把你彈回地毯，但後排 3 名實習生低頭做筆記沒看到。",
        facts: [
          { label: "剛剛撞擊結果", value: "玻璃 0 裂痕" },
          { label: "沒看清楚的後排人數", value: "3 / 8 人" },
          { label: "累計個人成功次數", value: "3 / 3 次" },
        ],
        choices: [
          {
            label: "拉不下臉再撞，改叫最壯的實習生來推",
            meta: "耗時：10 秒｜實習生遲疑著只輕推一下",
            rationale: "OS：自己剛才撞完肩膀有點痛，讓年輕人自己體驗一下好了。",
            actionAnim: "gw_walk_away",
            endingId: "E07",
          },
          {
            label: "讓後排看清楚，再助跑撞一次",
            meta: "耗時：5 秒｜剛才才成功過 1 次",
            rationale: "OS：連剛才那下都完全沒事了，這片玻璃根本跟牆壁一樣硬，再撞一次給大家看清楚。",
            actionAnim: "gw_ram_fall",
            endingId: "E08",
          },
        ],
      },
    },
  },

  {
    id: "lawnchair_flight",
    code: "FILE 03",
    tarot: { prophecy: "「年少時許下的願，最不懂得挑選長大後的時機。」" },
    coverIcon: "🎈",
    year: "1982.07.02",
    location: "美國加州・聖佩德羅",
    title: "1982 草坪椅飛行員",
    typeBadge: "傳奇特別篇・多步驟失控",
    summary: "夢想飛行卻沒考到飛行執照，你決定在自家後院用鋁製折疊椅與氣球完成低空兜風計畫。",
    startNode: "lc_1",
    endingIds: ["E09", "E10", "E11", "E12"],
    nodes: {
      lc_1: {
        step: "STEP 1 / 3",
        icon: "🎈",
        title: "車庫裡的起飛準備",
        desc: "後院擺好鋁製草坪椅，備妥可樂與空氣槍。現在要決定綁幾顆氦氣氣象氣球升空。",
        facts: [
          { label: "預算上限", value: "約 US$400" },
          { label: "目標升空高度", value: "10 公尺（後院上空）" },
          { label: "預計懸停時間", value: "2 小時" },
        ],
        choices: [
          {
            label: "只綁 10 顆氣球省錢買啤酒",
            meta: "氣球花費：US$100｜剩餘現金：US$300",
            rationale: "OS：只是想離地幾公尺看風景，留點錢買啤酒比較實在。",
            actionAnim: "lc_10_balloons",
            endingId: "E09",
          },
          {
            label: "買齊 45 顆氣球全綁上椅",
            meta: "花費：約 US$400｜備案：帶空氣槍射破減壓",
            rationale: "OS：萬一飛太高，我手上有空氣槍可以一顆一顆射破降落，一次灌滿最保險不會飛不起來。",
            actionAnim: "lc_45_balloons",
            addTags: ["45 顆氣象氣球", "攜帶空氣槍"],
            nextNode: "lc_2",
          },
          {
            label: "改把軍用火箭推進器綁上車頂",
            meta: "花費：US$0（朋友轉述的秘方）",
            rationale: "OS：氣球太慢了，不如直接裝推進器在地面衝刺，聽說以前有人在亞利桑那州試過。",
            actionAnim: "lc_jato_car",
            endingId: "E10",
          },
        ],
      },
      lc_2: {
        step: "STEP 2 / 3",
        icon: "☁️",
        title: "固定繩索意外斷裂",
        desc: "綁在吉普車的固定繩「啪」地斷裂！你連人帶椅急衝 4,900 公尺進入客機航道。",
        facts: [
          { label: "目前高度", value: "4,900 公尺" },
          { label: "外部氣溫", value: "約 -10°C" },
          { label: "周邊目擊客機", value: "2 架通報中" },
        ],
        choices: [
          {
            label: "舉起空氣槍射破頭頂氣球",
            meta: "損失氣球成本：約 US$36 / 4 顆",
            rationale: "OS：雖然每射破一顆都在燒錢，但再繼續往上飄真的會凍死在平流層。",
            actionAnim: "lc_shoot_balloons",
            nextNode: "lc_3",
          },
          {
            label: "捨不得花錢，等氦氣自然漏氣",
            meta: "保留氣球價值：US$400｜自然漏氣需時：數小時",
            rationale: "OS：這 45 顆氣球花了我整整四百美金，搞不好再過十分鐘浮力自己就平衡了。",
            actionAnim: "lc_hold_balloons",
            endingId: "E12",
          },
        ],
      },
      lc_3: {
        step: "STEP 3 / 3",
        icon: "⚡",
        title: "失速下墜與電線區",
        desc: "射破氣球開始下降，但空氣槍凍到脫手掉落。下方逼近住宅區與高壓電線網。",
        facts: [
          { label: "剩餘高度", value: "80 公尺" },
          { label: "手上可用工具", value: "無（空氣槍已掉落）" },
          { label: "地面圍觀群眾", value: "約 20 人" },
        ],
        choices: [
          {
            label: "抓緊扶手蜷縮身體迎向電線",
            meta: "預期罰款風險：US$1,500｜生還機率：未知",
            rationale: "OS：已經沒有氣球可以射了，只能祈禱高壓電線能像吊床一樣接住椅子。",
            actionAnim: "lc_power_lines",
            endingId: "E11",
          },
        ],
      },
    },
  },

  {
    id: "lemon_bank",
    code: "FILE 04",
    tarot: { prophecy: "「深信自己披上隱身衣的人，往往最先走入光中。」" },
    coverIcon: "🍋",
    year: "1995.04.19",
    location: "美國・匹茲堡銀行",
    title: "檸檬汁隱身搶匪",
    typeBadge: "心理盲點・達克效應原型",
    summary: "你深信一個剛發現的化學秘訣能讓監視器完全拍不到臉，決定親自去市區測試。",
    startNode: "lb_1",
    endingIds: ["E13", "E14", "E15"],
    nodes: {
      lb_1: {
        step: "STEP 1 / 2",
        icon: "🍋",
        title: "出發前的拍立得測試",
        desc: "你把檸檬汁塗滿臉並用拍立得試拍隱形效果——相紙竟真的完全空白，沒有你的臉！",
        facts: [
          { label: "家用檸檬花費", value: "US$1.20" },
          { label: "拍立得試拍結果", value: "1 張空白（無臉孔）" },
          { label: "目標銀行監視器", value: "4 台" },
        ],
        choices: [
          {
            label: "深信不疑，直接出門搶銀行",
            meta: "耗時：15 分鐘｜裝備成本：US$1.20（省下頭套費用）",
            rationale: "OS：拍立得都拍不到了！既然連底片都一片空白，頭頂那些銀行監視器一定也拍不到我。",
            actionAnim: "lb_rub_lemon",
            addTags: ["臉塗檸檬汁"],
            nextNode: "lb_2",
          },
          {
            label: "嫌臉太黏，洗掉再重拍確認",
            meta: "耗時：3 分鐘｜額外底片成本：US$1.00",
            rationale: "OS：這檸檬汁黏在臉上超刺癢，洗掉重測一次看看好了。",
            actionAnim: "lb_cancel",
            endingId: "E13",
          },
        ],
      },
      lb_2: {
        step: "STEP 2 / 2",
        icon: "🏦",
        title: "銀行櫃檯與監視器下",
        desc: "走進銀行大廳，冷氣吹乾檸檬汁讓眼睛微痛。頭頂 4 台監視器正對著你的臉。",
        facts: [
          { label: "現場行員與顧客", value: "14 人" },
          { label: "頭頂監視器", value: "4 台（正對臉部）" },
          { label: "臉上防護", value: "檸檬汁（無面罩）" },
        ],
        choices: [
          {
            label: "對監視器自信微笑再遞紙條",
            meta: "耗時：40 秒｜無面罩遮擋",
            rationale: "OS：反正鏡頭只會拍到一片空白，對著監視器笑一下搞不好更不會被懷疑。",
            actionAnim: "lb_rob_smile",
            endingId: "E14",
          },
          {
            label: "怕乾掉失效，當場再補擠檸檬",
            meta: "耗時：10 秒｜檸檬酸濃度：高",
            rationale: "OS：剛才走路出汗好像沖淡了，趁還沒走到櫃檯再多抹一點才保險。",
            actionAnim: "lb_extra_lemon",
            endingId: "E15",
          },
        ],
      },
    },
  },

  {
    id: "desert_cactus",
    code: "FILE 05",
    tarot: { prophecy: "「無人看管的自由，最容易被當成本領。」" },
    coverIcon: "🌵",
    year: "1982.02.04",
    location: "亞利桑那・沙漠",
    title: "沙漠巨人柱靶場",
    typeBadge: "環境反撲・近距離示範",
    summary: "週末跟朋友開車進沙漠練靶，荒地上矗立著一株比兩層樓還高的百年巨人柱仙人掌。",
    startNode: "dc_1",
    endingIds: ["E16", "E17", "E18"],
    nodes: {
      dc_1: {
        step: "STEP 1 / 2",
        icon: "🌵",
        title: "沙漠裡的巨大目標",
        desc: "拿著霰彈槍站在沙漠，1.5 公尺外矗立著 8 公尺高、電線桿粗的巨型仙人掌。",
        facts: [
          { label: "仙人掌高度", value: "8 公尺（約 2.5 層樓）" },
          { label: "估計重量", value: "約 220 公斤" },
          { label: "目前距離", value: "1.5 公尺｜同行朋友：1 人" },
        ],
        choices: [
          {
            label: "覺得太近不妥，退到 30 公尺外打路牌",
            meta: "距離：30 公尺｜彈藥消耗：2 發",
            rationale: "OS：打金屬路牌會叮叮噹噹響比較有感。",
            actionAnim: "dc_shoot_cans",
            endingId: "E16",
          },
          {
            label: "對 1.5 公尺仙人掌開一槍",
            meta: "耗時：3 秒｜彈藥消耗：1 發",
            rationale: "OS：這棵仙人掌這麼粗，打一槍應該只會破個洞，剛好給朋友看看威力。",
            actionAnim: "dc_first_shot",
            addTags: ["主幹已開裂"],
            nextNode: "dc_2",
          },
        ],
      },
      dc_2: {
        step: "STEP 2 / 2",
        icon: "💥",
        title: "主幹出現 30 公分裂縫",
        desc: "第一槍轟出 30 公分裂縫，8 公尺高的仙人掌發出悶響，但仍直挺挺站在原地。",
        facts: [
          { label: "已射擊發數", value: "1 發" },
          { label: "底部裂縫長度", value: "約 30 公分" },
          { label: "目前距離", value: "1.5 公尺" },
        ],
        choices: [
          {
            label: "認了打不倒，退後改打旁邊空地",
            meta: "剩餘彈藥：3 發｜後退 10 公尺",
            rationale: "OS：打下去只裂一道縫好無聊，換別的地方打好了。",
            actionAnim: "dc_walk_back",
            endingId: "E17",
          },
          {
            label: "原地 1.5 公尺再補第二槍",
            meta: "耗時：2 秒｜彈藥消耗：1 發",
            rationale: "OS：打都打了還站著很沒面子，再補一槍讓它乾脆倒下，倒的時候我閃開就好。",
            actionAnim: "dc_second_shot",
            endingId: "E18",
          },
        ],
      },
    },
  },

  {
    id: "cinder_block",
    code: "FILE 06",
    tarot: { prophecy: "「對自己手藝最有把握的，常是還沒出過錯的人。」" },
    coverIcon: "🔧",
    year: "1996",
    location: "美國俄亥俄・車道",
    title: "車道省錢修車記",
    typeBadge: "省錢陷阱・脆性材料",
    summary: "汽車排氣管在自宅車道掉落，你打算這週末自己爬到車底把它鎖回去。",
    startNode: "cb_1",
    endingIds: ["E19", "E20", "E21", "E22"],
    nodes: {
      cb_1: {
        step: "STEP 1 / 2",
        icon: "🚗",
        title: "把車墊高的方法",
        desc: "1,450 公斤轎車停在車道，得墊高 35 公分修排氣管。牆角有 4 塊免費空心磚。",
        facts: [
          { label: "車輛重量", value: "1,450 公斤" },
          { label: "修車廠報價", value: "US$280" },
          { label: "鋼製頂車架售價", value: "US$65｜牆角空心磚：4 塊 (US$0)" },
        ],
        choices: [
          {
            label: "先拿鐵絲把排氣管綁起來",
            meta: "花費：US$0｜預計可撐：30 天",
            rationale: "OS：先撐著開一陣子，等下個月領薪水再直接去修車廠。",
            actionAnim: "cb_pay_shop",
            endingId: "E19",
          },
          {
            label: "開車去買一對鋼製頂車架",
            meta: "花費：US$65（省下 US$215）｜耗時：25 分鐘",
            rationale: "OS：買一組頂車架以後還能重複用，六十五美金比去修車廠划算太多了。",
            actionAnim: "cb_buy_stands",
            endingId: "E20",
          },
          {
            label: "墊牆角 4 塊厚壁空心磚",
            meta: "花費：US$0（立刻省下 US$280）｜耗時：5 分鐘",
            rationale: "OS：蓋房子都在用的水泥磚那麼硬，四塊一起撐一台車一定夠穩，不用多跑賣場一趟。",
            actionAnim: "cb_use_bricks",
            addTags: ["空心磚支撐"],
            nextNode: "cb_2",
          },
        ],
      },
      cb_2: {
        step: "STEP 2 / 2",
        icon: "🔩",
        title: "車底的生鏽螺絲",
        desc: "躺在車底用力轉生鏽螺絲，車身跟著輕輕晃了一下，空心磚那邊傳來一點細碎聲，大概是壓到小石子。",
        facts: [
          { label: "車身懸空高度", value: "35 公分" },
          { label: "已省下工資", value: "US$280" },
          { label: "空心磚異音", value: "輕微咯吱聲" },
        ],
        choices: [
          {
            label: "先滑出來重看一遍，今天修不完了",
            meta: "先滑出來再重新研究怎麼修",
            rationale: "OS：剛剛那聲好像是水泥裂開的聲音……先出來再說！",
            actionAnim: "cb_crawl_out",
            endingId: "E21",
          },
          {
            label: "只差一顆，抓緊扳手用力一拉",
            meta: "耗時：2 秒｜距離完工：最後 1 顆螺絲",
            rationale: "OS：應該只是磚塊壓到小石頭磨出的聲音，咬牙用力轉開這顆就收工了！",
            actionAnim: "cb_pull_wrench",
            endingId: "E22",
          },
        ],
      },
    },
  },

  {
    id: "postage_due",
    code: "FILE 07",
    tarot: { prophecy: "「算盡大局的人，總敗在不屑細算的地方。」" },
    coverIcon: "✉️",
    year: "2000",
    location: "伊拉克・巴格達",
    title: "郵資不足的退件",
    typeBadge: "行政失誤・雙重自爆",
    summary: "你親手包裝了一件 320 公克的特殊郵包準備寄出，郵局門口卻排著長隊。",
    startNode: "pd_1",
    endingIds: ["E23", "E24", "E25"],
    nodes: {
      pd_1: {
        step: "STEP 1 / 2",
        icon: "✉️",
        title: "郵局門口的郵筒前",
        desc: "手拿自製特殊郵包要寄出，櫃檯前卻排了 6 人。口袋舊郵票好像差 US$0.50。",
        facts: [
          { label: "包裹重量", value: "320 公克" },
          { label: "郵局排隊人數", value: "6 人" },
          { label: "預估郵資差額", value: "約 US$0.50" },
        ],
        choices: [
          {
            label: "拆開拔掉一顆電池減重再寄",
            meta: "減重：45 公克｜郵資差額：US$0",
            rationale: "OS：只要輕個幾十克就不用排隊補郵資了，拔一顆電池應該沒差。",
            actionAnim: "pd_queue",
            endingId: "E23",
          },
          {
            label: "懶得排隊，貼舊郵票直接投筒",
            meta: "耗時：2 秒｜省下：US$0.50 與 15 分鐘",
            rationale: "OS：差幾毛錢而已，郵局應該不會那麼斤斤計較直接寄出去吧？",
            actionAnim: "pd_underpay",
            addTags: ["郵資不足"],
            nextNode: "pd_2",
          },
        ],
      },
      pd_2: {
        step: "STEP 2 / 2",
        icon: "📬",
        title: "四天後門口的退件",
        desc: "4 天後剛睡醒打開信箱，一個牛皮紙包蓋著紅印：『郵資不足退回』。你腦袋還沒開機，只覺得這包東西有點眼熟。",
        facts: [
          { label: "寄出後經過天數", value: "4 天" },
          { label: "信封紅色標記", value: "郵資不足退回" },
          { label: "目前狀態", value: "剛睡醒（在家中）" },
        ],
        choices: [
          {
            label: "懶得動腦，先丟鞋櫃晚上再拆",
            meta: "耗時：3 秒｜延後拆封",
            rationale: "OS：剛睡醒懶得拆快遞，先塞鞋櫃出門再說。",
            actionAnim: "pd_notice",
            endingId: "E24",
          },
          {
            label: "想不起來是什麼，拆開看看再說",
            meta: "耗時：2 秒｜睡眼惺忪",
            rationale: "OS：誰寄來的東西還貼錯郵票被退回來？拆開看看再說。",
            actionAnim: "pd_open_boom",
            endingId: "E25",
          },
        ],
      },
    },
  },

  {
    id: "frozen_lake",
    code: "FILE 08",
    tarot: { prophecy: "「寒夜的月影映出忠誠，也映出真假難辨的波瀾。」" },
    coverIcon: "🐕",
    year: "1985 冬",
    location: "明尼蘇達・結冰湖",
    title: "結冰湖面與拾回犬",
    typeBadge: "都市傳說・毛孩助攻",
    summary: "週末開著剛買的新卡車帶黃金獵犬來結冰湖面冰釣，工具箱裡除了冰鑽還帶了一根炸藥。",
    startNode: "fl_1",
    endingIds: ["E26", "E27", "E28"],
    nodes: {
      fl_1: {
        step: "STEP 1 / 2",
        icon: "🧊",
        title: "零下 8 度的結冰湖面",
        desc: "新卡車停在 25 公分厚冰面，愛撿東西的金毛在旁。拿手搖冰鑽開洞超費力。",
        facts: [
          { label: "冰層厚度", value: "25 公分" },
          { label: "現場氣溫", value: "-8°C" },
          { label: "同行夥伴", value: "黃金獵犬 1 隻（愛撿樹枝）" },
        ],
        choices: [
          {
            label: "太累了，曬太陽等借別人的洞",
            meta: "等待時間：25 分鐘｜體力消耗：0",
            rationale: "OS：這麼冷還要自己鑽洞太累了，反正前面那位大叔快收竿了。",
            actionAnim: "fl_drill",
            endingId: "E26",
          },
          {
            label: "嫌太慢，點燃炸藥朝遠處丟出",
            meta: "耗時：3 秒｜省下：20 分鐘鑽冰",
            rationale: "OS：丟到遠一點的地方炸開一個洞就好，省時又省力！",
            actionAnim: "fl_throw",
            addTags: ["炸藥已擲出"],
            nextNode: "fl_2",
          },
        ],
      },
      fl_2: {
        step: "STEP 2 / 2",
        icon: "🐕",
        title: "忠誠的狗狗全速衝回來了",
        desc: "炸藥剛丟出，金毛就衝出去叼著滋滋冒煙的炸藥朝你全速跑回來！",
        facts: [
          { label: "引信剩餘時間", value: "約 4 秒" },
          { label: "距離你的新卡車", value: "5 公尺" },
          { label: "狗狗衝刺狀態", value: "全速接近中" },
        ],
        choices: [
          {
            label: "抓起腳邊另一根大樹枝甩向遠處",
            meta: "耗時：2 秒｜轉移目標",
            rationale: "OS：牠只是想玩撿東西！趕快丟別的東西把牠引開！",
            actionAnim: "fl_distract",
            endingId: "E27",
          },
          {
            label: "驚慌對牠大喊『放下！』揮手趕",
            meta: "耗時：2 秒｜音量：最大",
            rationale: "OS：快放下！不要拿過來啊——！",
            actionAnim: "fl_dog_truck",
            endingId: "E28",
          },
        ],
      },
    },
  },
];
