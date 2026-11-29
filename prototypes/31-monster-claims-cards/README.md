# 《魔物保險公司：理賠窗口》Monster Claims Desk（第三版・難度與重玩性改版）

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
- **本局卡池**：每局只從 15 條保險故事線和 16 條魔界大小事裡各抽 9 條（保證有寶箱怪或史萊姆、實習生或貓當開場）。玩十局也不會每局都看到同一批事件。
- **週一報紙**：每週一的《魔界日報》有一則新聞改變那一週的規則，共 8 種，例如：
  - 勇者祭：突襲門檻降到 4。
  - 金價大漲：所有花預算的選項多花 1。
  - 消費者保護會：所有讓魔物退保的選項多退 1。
  - 地城大掃除：沒有突襲，但營運成本 +1。
  - 寒流：週一勇者出動量 −2，但保費收入 −1。
- **本局委託**：每局從 11 個目標中抽 3 個（例如「第三週週五投保魔物至少 9 位」「整局突襲理賠不超過 4 件」「學會至少 3 條條款」）。結局報紙依完成數打「年度考績」：丁（被開除）、丙、乙、甲、特優。
- **開局身份**：每種被開除方式第一次發生時，解鎖一個身份，之後開場可以選（都有好有壞，模擬測試沒有哪個明顯比較強）：
  - 前勇者（勇者被打進公司後解鎖）：勇者 −2、魔物 −1。
  - 魔王的遠房親戚（預算歸零後解鎖）：預算 +2、勇者 +1（原本 +3 太好過，模擬下修）。
  - 退休寶箱怪（魔物歸零後解鎖）：魔物 +2、預算 −2。
- **魔王的每週指令**：達成預算 +2、沒達成 −1（週一新聞可能加碼）。

## 故事線（前後關聯）
- **保險故事線**：15 位角色各有 2～5 張卡，選擇決定下一張卡。
- **魔界大小事**（`events.js`）：16 條不只跟保險有關的事件。
- 接續的卡片最上面會有一行「上回　寶箱怪咪咪・理賠」；選完如果還有後續，結果下方會提示「這件事還沒完……」。
- 每天抽 1 條保險故事線＋1 條魔界大小事（各自優先接續進行中的），再加上突襲理賠；完整的一局約 33～37 張卡。
- 另有 12 張「突襲理賠」，勇者出動量越高越常出現。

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

## 測試結果（各 40 局自動模擬，三組種子，每局換種子）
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
- 第一天的卡從 11 條理賠故事、7 個事件裡隨機挑（`game.js` 的 `STARTERS`），每天兩張的順序也會打亂，開局不會老是同一張。

## 畫面大小（手機版）
- 整個遊戲畫面固定為 **450×800**（和手機 720×1280 一樣是 9:16），依視窗等比縮放；寬螢幕兩側用模糊的背景補滿。
- 開場、週報、結局的報紙也都在這個畫面裡面捲動，換到 Godot 手機版時版面可以直接照搬（乘 1.6 倍就是 720×1280）。

## 背景音樂（Google Flow Music）
- 三首，放在 `music/`：`paper.mp3`（開場、週一早報、結局）、`desk.mp3`（第一、二週上班）、`tense.mp3`（第三週，勇者快到了）。
- 切換時會淡入淡出；右上角「♪ 音樂」可以關掉（記在瀏覽器裡）。檔案不存在時遊戲照常進行，只是沒有音樂。
- 打包單檔版時，`build_single.py` 會把 `music/*.mp3` 內嵌進 HTML。
- 風格：配合像素字體改成溫暖的晶片音樂（8-bit）。第一版管弦樂（撥弦、低音管、大鍵琴）和畫風不搭，已停用。
- 提示詞（在 https://www.flowmusic.app/ 用開發者自己的帳號產生，同一個 session「Monster Insurance Loop」依序送出）：
  1. paper（Pixel Claims Morning Edition）：Let's change direction: the game now uses a pixel-art font and look, so the orchestral sound doesn't fit. Please create a new instrumental track for the newspaper screens in a warm chiptune style: soft square and pulse wave leads, triangle wave bass, gentle noise-channel percussion, a little bitcrushed music box, quirky and mischievous spooky-cute melody in a minor-to-major mood, cozy rather than aggressive, 96 BPM, about 90 seconds, no vocals, seamless loop with no intro and no fade-out, same energy at the start and end.
  2. desk（Pixel Approve or Deny）：Great. Now a second chiptune track with the same warm 8-bit palette for the main gameplay screen, where the player reads claim forms and stamps approve or deny. Calm, unobtrusive and lightly bouncy so players can concentrate on reading: mellow pulse wave melody, soft triangle bass, gentle arpeggios, light noise ticks like a rubber stamp, 88 BPM, minor key with a whimsical spooky-cute feel, about 2 minutes, no vocals, seamless loop with no intro or ending.
  3. tense（Pixel Heroes at the Gates）：Now the third chiptune track, same warm 8-bit palette, for the final week when the hero party is about to reach the castle gates. More urgent and comically tense: fast pulse wave ostinato, driving triangle bass, quick arpeggios, noise-channel snare rolls and a ticking clock pattern, 112 BPM, minor key, still playful and cute rather than scary, about 90 seconds, no vocals, seamless loop with no intro or ending.
- 來源紀錄（2026-11-29 下載，Flow Music 標示 allow_public_use）：
  - `paper.mp3` ← Pixel Claims Morning Edition（clip 2c4d0353-78c5-40ea-922e-7075fd4af1af）
  - `desk.mp3` ← Pixel Approve or Deny（clip b831f5a8-2e9b-42cb-b336-0f9c19499845）
  - `tense.mp3` ← Pixel Heroes at the Gates（clip 426e27cc-d2f7-4ad3-a6c4-96df9a36f978）
- 處理方式：從第 2 秒起取剛好整數小節（paper 40 小節 99.96 秒、desk 39 小節 106.62 秒、tense 41 小節 87.66 秒，循環點用節奏輪廓比對挑最像的位置），再把循環點後一小節交叉淡化回開頭，所以播完會無縫接回去；原檔結尾的淡出已裁掉。轉成 96 kbps MP3（每首約 1.1 MB）；做成 Godot 手機版時再另外轉 OGG。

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
