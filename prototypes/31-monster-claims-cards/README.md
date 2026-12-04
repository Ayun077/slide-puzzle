# 《魔物保險公司：理賠窗口》Monster Claims Desk（第四版・核心玩法與版畫畫風全面升級）

你坐在魔王城保險公司的理賠窗口。魔物、勇者、魔王本人輪流上門，每件申請只有左右兩個選擇。勇者小隊三週後就會打到魔王城。

## 三條量表（互相牽動）
| 量表 | 意義 | 影響 |
|---|---|---|
| 預算 | 理賠要花錢；每天打烊要付薪水和營運成本 1 | 歸零就被開除。開局 10 |
| 投保魔物 | 駁回太多魔物會退保 | 每天打烊收保費：3～6 位 +1、7 位以上 +2、2 位以下沒收入；歸零被開除。開局 6 |
| 勇者出動量 | 得罪公會、勇者升級都會上升 | 5 以上每天多 1 件「突襲理賠」、8 以上多 2 件；滿 10 勇者打進公司。開局 2 |

- 每天打烊的淨收入：投保魔物 2 位以下倒賠 1、3～6 位打平、7 位以上淨賺 1。想靠利息躺著賺，就得一直把魔物數量養在 7 以上，而每次理賠都要花預算。
- 勇者每週會自己升級（出動量 +2）。
- 每張申請書的兩個按鈕都會直接標出「預算 −2、魔物 +1」這類數值，玩家不用猜。
- 投保魔物欄會顯示每一位保戶的頭像；剛理賠過的魔物會加進來，退保時從最舊的開始離開。

## 每局都不一樣
- **本局卡池與跨局保鮮**：每局從 **17 條保險故事線**和 **21 條魔界大小事**（共 **38 條故事線**）裡各抽 6 條（優先排開上一局抽過的故事線，並保證有寶箱怪或史萊姆、實習生或貓當開場）。連玩多局也不會反覆遇到同一批事件。
- **條件觸發稀有突發（`RARE_EVENTS`）**：共 **10 張**平常抽不到的隱藏事件，只有滿足極端局勢條件（預算見底、保戶爆滿、勇者威脅逼近、累計識破多次詐保、學會多條條款）才會突然插隊進當日隊列（每天最多 1 件、單局最多 3 件），部分事件還帶有專屬隱藏結局旗標。
- **週一報紙**：每週一的《魔界日報》有一則新聞改變那一週的規則，共 12 種，例如：
  - 勇者祭：突襲門檻降到 4。
  - 金價大漲：所有花預算的選項多花 1。
  - 消費者保護會：所有讓魔物退保的選項多退 1。
  - 地城大掃除：沒有突襲，但營運成本 +1。
  - 寒流：週一勇者出動量 −2，但保費收入 −1。
- **本局委託**：每局從 12 個目標中抽 3 個（例如「第三週週五投保魔物至少 9 位」「整局突襲理賠不超過 4 件」「學會至少 3 條條款」）。結局報紙依完成數打「年度考績」：丁（被開除）、丙、乙、甲、特優。
- **開局身份**：每種被開除方式第一次發生時，解鎖一個身份，之後開場可以選（都有好有壞，模擬測試沒有哪個明顯比較強）：
  - 前勇者（勇者被打進公司後解鎖）：勇者 −2、魔物 −1。
  - 魔王的遠房親戚（預算歸零後解鎖）：預算 +2、勇者 +1（原本 +3 太好過，模擬下修）。
  - 退休寶箱怪（魔物歸零後解鎖）：魔物 +2、預算 −2。
- **魔王的每週指令**：達成預算 +2、沒達成 −1（週一新聞可能加碼）。

## 故事線（前後關聯）
- **保險故事線**：17 位角色各有 2～5 張卡，選擇決定下一張卡。
- **魔界大小事**（`events.js`）：21 條不只跟保險有關的事件。
- **條件觸發稀有事件**（`RARES`）：10 張滿足極端條件才會插隊的稀有突發事件。
- 接續的卡片最上面會有一行「上回　寶箱怪咪咪・理賠」；選完如果還有後續，結果下方會提示「這件事還沒完……」。
- 每天抽 1 條保險故事線＋1 條魔界大小事（各自優先接續進行中的），再加上突襲理賠、詐保考驗與條件稀有事件；完整的一局約 33～40 張卡。
- 另有 **12 張**「突襲理賠」（`RAIDS`）與 **9 張**「未投保硬凹理賠」（`FRAUDS`）。
- **結局優先權與 17 種結局**：共 17 種結局（含新增〈地下錢莊接管保險公司〉與〈史萊姆保險上市上櫃〉）。玩家辛苦達成的特殊劇情旗標（地下錢莊、魔王保戶、魔王退休、惡龍結盟、史萊姆上市、轉生勇者、幽靈哄睡）嚴格優先於單純數值結局（勇者退散、堡壘無敵、滿額理賠等）。

## 平衡原則（v3 重新檢查過）
- 每個選項都有代價或風險：沒有「兩邊都沒損失」的白吃午餐，也沒有一邊全面優於另一邊的選項。
- 以前一些「數值不變」的選項都補上了合理的代價，並在結果文字裡說明原因（例如拒絕記者 → 投書增加 → 有魔物退保）。
- 全部 83 個節點用腳本檢查，只剩 3 個刻意設計的例外：
  - 暴雨：延後才爆發的陷阱。
  - 帳本：兩邊代價相同、走向不同的劇情。
  - 魔王退休：走旗標路線。

## 條款（被坑過才學得到）
- 開局沒有任何條款。魔物鑽漏洞（例如史萊姆分裂成 8 隻都要賠）後，學到對應條款。
- 每週一可以挑一條啟用，但**啟用要付代價**：嫌條款太嚴的魔物會退保 1 位。不是每週都值得開。
- 啟用中的條款遇到對應的卡時，右邊選項會變成「照條款處理」。
- 共 5 條：每戶只賠一份、自己招來的不賠、不賠精神損失、復活費自理、勇者不在承保範圍。

## 第四版新增機制
- **海報級木刻封面 ＋ 魔王第 0000 號冷開場 ＋ 窗口剪影與木簾演出**：開場改為雙色木刻海報搭配「蓋章上工」大印章，點擊後直接拉開木刻百葉捲簾、響起櫃台手搖鈴，由魔王親自遞進 `No.0000`《到職切結書》（同時免費發放 1 條職前條款），第一天打烊後再領取首件辦公桌小物。申請書上方設有窗口候診欄，即時顯示窗外排隊魔物的版畫剪影。
- **蓋章定格 → 輕觸翻下一張**：選擇後印章直接蓋上、後果展開於申請書內，讀完再輕觸／滑走或按空白鍵翻下一張；支援手指／滑鼠左右拖曳卡片預覽印章與量表變動，並內建 WebAudio 程序化擬真音效（紙張滑動、橡皮章雙段撞擊、硬幣聲、櫃台鈴、木簾拉動聲）與背景分頁自動靜音（`visibilitychange`）。
- **保戶名冊查核（抓詐保）**：上方保戶頭像列與來訪魔物即時同步；每週隨機混入 2 張「未投保硬凹理賠」卡（共 9 張 `FRAUDS`），點擊「查無保戶」可識破並獲得預算獎勵，誤判有保單的客戶則會遭客訴退保。
- **主動蓋法務藍章**：學會的免責條款整局常駐可用，遇漏洞時於左右按鈕上方出現第三顆藍框印章鈕（每週免費 2 次，超過可額外代價動用）。第 1 週週一提供職前法規講習，第 2～3 週提供理賠風向預告與選修進修。
- **辦公桌小物（Relics）流派構築與指標透視**：共 14 種版畫風文具遺物，於到職及第 1、2 週五結算後三選一領取。按鈕上的現金一律顯示精確金額；保戶與勇者預設只顯示「牽動指標圖示＋幅度墨點（`•`/`••`）」，拿到對應的辦公桌小物才看得到精確數字（保戶：骷髏紙鎮、招財史萊姆盆栽、寶箱怪存錢筒；勇者：稽查放大鏡、公關烏鴉架、安眠薰香爐；會計骷髏的帳本兩者都看得到），「雙層法務印泥」則會標示可學新條款的「新判例」。
- **復古報紙版畫／橡皮章手繪風（Ink & Halftone）**：捨棄幾何感 SVG 與像素字體，改採 `Noto Serif TC` 鉛字明體、銅版畫木刻排線背景（`scene.svg`）與錯位套印網點橡皮章頭像（`portraits.js`）。

## 測試結果（各 100 局自動模擬，v4）
- 隨機亂選：九成五以上被開除。
- 七成照量表、三成憑感覺：約七成被開除，撐完的考績分散在丙到甲。
- 每步都挑眼前最好的一邊（不會預先規劃）：約三到四成被開除；撐完的考績從丙到特優都有，結局分散。
- 被開除的主因是預算見底，其次是勇者在週末升級時衝破 10。

## 畫風（第三版）
- 背景：`scene.svg` 原創插圖：拱形大窗（月亮、遠方的新手村）、吊燈籠、兩側檔案架（曼德拉草盆栽、骷髏紙鎮、魔法鏡、史萊姆）、公司布條、窗口櫃台。
- 字型：全部用像素字體**俐方體 11 號（Cubic 11，SIL Open Font License 1.1，可商用）**，涵蓋繁中、簡中、日文；韓文由 **Galmuri11（OFL 1.1）** 補字。目前從 jsDelivr 載入（`style.css` 的 `@font-face`），沒網路時退回系統字型。正式上架要把字型檔和兩份 OFL 授權檔打包進遊戲。
- 開場、每週一、結局全部統一成《魔界日報》報紙，文字壓到最少（守則一行一條、週報只有新聞一句和魔王指令）：
  - 開場：徵才新聞，附工作守則和本局委託。
  - 每週一：早報，有本週新聞、魔王指令和條款選擇。
  - 結局：頭版，有標題、配圖、圖說、本報統計和年度考績。
- 報紙版型照日報做：黑色版次條（徵才特刊／晨間版／號外）、標題下畫線、頭條配黑白網點新聞照（`newsPhoto()` 把角色頭像擺進城堡、村莊、地城、辦公室、城門等背景）、照片下有圖說、內文繞著照片排，下方兩欄用直線分隔。
- 新聞照會依新聞配表情：`pics` 寫成 `'角色:表情'`（happy、angry、sad、shock、sleepy、nervous、smug、stern、proud），頭像程式會換掉眼睛和嘴巴，並在頭頂畫青筋、汗滴、驚嘆號、Zz、閃光等漫畫符號；`props` 可加金幣、被子、拖把、文件、火焰、綵帶、麵包等前景道具。
- 每張理賠申請書的頭像也依台詞換表情：`cards.js`、`events.js` 每張卡都有 `mood` 欄位（95 張逐張依文字標），頭像旁也畫同一套漫畫符號。蓋章那一刻申請人會反應（`reactMood()`）：核准→開心；駁回→難過（本來就兇的角色→生氣）；依條款→緊張；「已辦」看結果，魔物變多開心、有魔物退保難過。魔王核准是得意、駁回是生氣。閉眼類表情（開心、想睡）連骷髏眼、發光眼也會換掉。
- 報紙不會出現捲軸：內容比畫面高時整張等比縮小置中（`fitPaper()`）；結局的剪報簿平常是一排編號小格，點「翻開」（或點小格）會收起報紙、改列出每則結局的名稱，這次的結局有框。
- 魔王是威嚴的老闆：話少、記仇、會扣你薪水，偶爾露出疲態（三百年即位紀念、退休念頭），不賣萌。
- 不是魔物本人的申請讓魔物增減時，結果欄會寫出「新保戶：○○」「退保：○○」，上方頭像和名字對得上。
- 上方的量表區改成釘在桌上的紙本「營業日報」（膠帶角、報紙標題、帳本式長條），跟下面的理賠申請書是同一套紙張質感。
- 介面不使用表情符號，改用自己畫的小圖示（錢袋、史萊姆、劍、條款書）。
- 每件申請是一張「理賠申請書」，有流水號。選擇後會蓋章：駁回（紅）、核准（綠）、依條款（藍）、其他（棕）。
- 角色頭像：`portraits.js` 用程式畫的原創 SVG，共 42 位角色，沒有用任何外部圖片。
- 這是「可以拿去給人試玩」的程度；正式上架前，建議請美術依這套造型重畫。

## 上方列與設定
- 左上角是小日曆：三張桌曆代表三週，每張五格是週一到週五；過去的天塗黑、今天紅色閃爍，第三週週五畫一把劍（勇者到城門口）。文字版日期放在提示和無障礙標籤裡。
- 右上角齒輪是設定：背景音樂開關、音量、音效開關、語言、重新開始這一局（要按兩次確認）、返回大廳。設定都記在瀏覽器裡。
- 第一天的卡從 14 條理賠故事、13 個事件裡隨機挑（`game.js` 的 `STARTERS`），每天兩張的順序也會打亂，開局不會老是同一張。

## 畫面大小（手機版）
- 整個遊戲畫面固定為 **450×800**（和手機 720×1280 一樣是 9:16），依視窗等比縮放；寬螢幕兩側用模糊的背景補滿。
- 開場、週報、結局的報紙也都在這個畫面裡面捲動，換到 Godot 手機版時版面可以直接照搬（乘 1.6 倍就是 720×1280）。

## 背景音樂（Google Flow Music）
- 三首，放在 `music/`：`paper.mp3`（開場、週一早報、結局）、`desk.mp3`（第一、二週上班）、`tense.mp3`（第三週，勇者快到了）。
- 切換時會淡入淡出；右上角「♪ 音樂」可以關掉（記在瀏覽器裡）。檔案不存在時遊戲照常進行，只是沒有音樂。
- 打包單檔版時，`build_single.py` 會把 `music/*.mp3` 內嵌進 HTML。
- 風格：第四版配合復古報紙版畫／橡皮章手繪風，改為**怪奇室內樂／復古散拍小品（Vintage Chamber Ragtime）**（直立式釘頭鋼琴、低音管、撥弦提琴、刷鼓、木魚／懷錶滴答聲）。第三版 8-bit 晶片音樂已停用。
- 提示詞（在 https://www.flowmusic.app/ 用開發者自己的帳號產生，同一個 session「Monster Insurance Loop」依序送出）：
  1. paper（Vintage Newsroom Edition）：Let's change direction again: we updated the game's art style from pixel art to a vintage woodcut newspaper and rubber-stamp ink illustration look. Please create a new instrumental track for the newspaper screens in a quirky vintage chamber ragtime style: upright tack piano, playful bassoon, light pizzicato strings, soft brush snare and subtle typewriter-like woodblock ticks, spooky-cute bureaucratic comedy vibe in a minor-to-major mood, cozy and witty rather than aggressive, 96 BPM, about 90 seconds, no vocals, seamless loop with no intro and no fade-out, same energy at the start and end.
  2. desk（Desk Work & Seals）：Great! Now create the second track in the same warm vintage chamber palette for the main claims desk gameplay screen, where players read claim forms and stamp rubber seals. Calm, unobtrusive, and lightly bouncy so players can concentrate on reading: warm pizzicato cello bassline, mellow clarinet and bassoon duet, gentle harpsichord and tack piano chords, subtle wooden marimba notes, whimsical dark-humored paperwork feel, 88 BPM, minor key, about 2 minutes, no vocals, seamless loop with no intro and no fade-out, steady energy throughout.
  3. tense（Siege Panic at the Desk）：Now create the third track in the same vintage chamber-jazz palette for the final week when the hero party is about to reach the castle gates. Comically urgent and bustling: fast staccato strings, agile bassoon ostinato, driving upright piano, xylophone bones rattle, and a ticking pocket-watch percussion pattern, 112 BPM, minor key, playful bureaucratic panic rather than scary horror, about 90 seconds, no vocals, seamless loop with no intro and no fade-out, steady energy from start to finish.
- 來源紀錄（2026-11-29 下載，Flow Music 標示 allow_public_use）：
  - `paper.mp3` ← Vintage Newsroom Edition（clip 31e50ba8-389a-46c9-b87d-0b499891d580）
  - `desk.mp3` ← Desk Work & Seals（clip 301b6ca3-3ebe-49f6-b1ee-c8e613a808dd）
  - `tense.mp3` ← Siege Panic at the Desk（clip fb9f88b9-177c-49d9-ab1a-8d818e18d79f）
- 處理方式：從第 2 秒起取剛好整數小節（paper 48 小節 119.98 秒、desk 55 小節 150.02 秒、tense 46 小節 98.55 秒，循環點用節奏輪廓比對挑最像的位置並對齊波形相位），再把循環點後一小節以餘弦交叉淡化回開頭，並以固定增益正規化至 -16 dBFS，播完可無縫接回；轉成 96 kbps MP3（1.1～1.7 MB）。

## 多語言
- 繁體中文、简体中文、English、日本語、한국어。開場報紙右下角可以切換（記在瀏覽器裡），網址加 `?lang=en` 等也可以直接指定；第一次開啟依瀏覽器語言決定。
- 繁中原文本身就是 key：`game.js` 的 `T()` 翻介面字串，`L()` 把卡片、事件資料整包翻好；蓋章顏色依繁中原文判斷，換語言不會變。
- 改了中文內容後的流程：
  1. `node i18n/extract.js`：重新收集所有中文字串到 `i18n/strings.json`（編號就是陣列位置）。
  2. 在 `i18n/src/en.tsv`、`ja.tsv`、`ko.tsv` 補上新的編號（格式：`編號<Tab>譯文`，`{0}` 這類佔位符要保留）。
  3. `python i18n/build.py`：產生 `i18n/*.js`，會列出缺漏和佔位符不一致的句子。簡中由 OpenCC 自動轉換（需要 `pip install opencc-python-reimplemented`）。
- 名詞統一：咪咪 Mimi／ミミ／미미、巴洛斯 Balos／バロス／발로스、阿爾文 Alvin／アルヴィン／알빈、《魔界日報》The Demon Daily／魔界日報／마계일보。

## 打包給朋友試玩
- `python prototypes/31-monster-claims-cards/build_single.py`
- 產生 `build/魔物保險公司-試玩版.html`（單檔，雙擊就能玩）和 `build/monster-claims-itch.zip`（可上傳 itch.io）。

## 除錯
- `?debug=1`：`__desk.state()`、`__desk.choose('left'|'right')`、`__desk.go()`（開始這一週）、`__desk.resetEndings()`（清空結局圖鑑）。
- `?seed=XXX`：固定本局卡池、週報新聞、委託和抽卡順序。
