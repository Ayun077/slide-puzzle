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
  - 魔王的遠房親戚（預算歸零後解鎖）：預算 +3、勇者 +1。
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
- 字型：霞鶩文楷 TC（LXGW WenKai TC，SIL Open Font License 1.1，可商用），目前從 Google Fonts 載入；沒網路時退回系統字型。正式上架要把字型檔打包進遊戲。
- 開場、每週一、結局全部統一成《魔界日報》報紙，文字壓到最少（守則一行一條、週報只有新聞一句和魔王指令）：
  - 開場：徵才新聞，附工作守則和本局委託。
  - 每週一：早報，有本週新聞、魔王指令和條款選擇。
  - 結局：頭版，有標題、配圖、圖說、本報統計和年度考績。
- 上方的量表區改成釘在桌上的紙本「營業日報」（膠帶角、報紙標題、帳本式長條），跟下面的理賠申請書是同一套紙張質感。
- 介面不使用表情符號，改用自己畫的小圖示（錢袋、史萊姆、劍、條款書）。報紙標題用思源宋體 Noto Serif TC（OFL）。
- 每件申請是一張「理賠申請書」，有流水號。選擇後會蓋章：駁回（紅）、核准（綠）、依條款（藍）、其他（棕）。
- 角色頭像：`portraits.js` 用程式畫的原創 SVG，共 42 位角色，沒有用任何外部圖片。
- 這是「可以拿去給人試玩」的程度；正式上架前，建議請美術依這套造型重畫。

## 畫面大小（手機版）
- 整個遊戲畫面固定為 **450×800**（和手機 720×1280 一樣是 9:16），依視窗等比縮放；寬螢幕兩側用模糊的背景補滿。
- 開場、週報、結局的報紙也都在這個畫面裡面捲動，換到 Godot 手機版時版面可以直接照搬（乘 1.6 倍就是 720×1280）。

## 背景音樂（Google Flow Music）
- 三首，放在 `music/`：`paper.mp3`（開場、週一早報、結局）、`desk.mp3`（第一、二週上班）、`tense.mp3`（第三週，勇者快到了）。
- 切換時會淡入淡出；右上角「♪ 音樂」可以關掉（記在瀏覽器裡）。檔案不存在時遊戲照常進行，只是沒有音樂。
- 打包單檔版時，`build_single.py` 會把 `music/*.mp3` 內嵌進 HTML。
- 提示詞（在 https://www.flowmusic.app/ 用開發者自己的帳號產生，同一個 session 依序送出）：
  1. paper：Create an instrumental background track for the newspaper screens of a cozy, darkly comic mobile card game set in a demon lord's castle, where the player works the claims window of a monster insurance company. Feel: a quirky old-fashioned office morning, reading the paper over coffee. Pizzicato strings, bassoon, clarinet, harpsichord, light glockenspiel, soft brushed snare. Playful and slightly mischievous, spooky-cute, 96 BPM, about 90 seconds, no vocals, designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.
  2. desk：Next, a second instrumental track with the same palette for the main gameplay screen, where the player reads claim forms and stamps approve or deny. Calm, unobtrusive and lightly bouncy so players can concentrate on reading. Pizzicato strings, soft harpsichord, muted tuba bass, celesta, gentle woodblock ticks like a rubber stamp, 88 BPM, minor key with a whimsical spooky-cute feel, about 2 minutes, no vocals, seamless loop with no intro or ending.
  3. tense：Now a third instrumental track for the final week, when the hero party is about to reach the castle gates. Same quirky office palette but more urgent and comically tense: fast pizzicato ostinato, staccato low strings, timpani rolls, bassoon, harpsichord, ticking clock percussion, 112 BPM, minor key, still playful rather than scary, about 90 seconds, no vocals, seamless loop with no intro or ending.
- 下載 MP3 後的處理：裁掉結尾淡出、頭尾交叉淡化讓循環接得上，轉成 128 kbps MP3（網頁各瀏覽器都能播）；做成 Godot 手機版時再另外轉 OGG。來源紀錄寫在這一節。

## 打包給朋友試玩
- `python prototypes/31-monster-claims-cards/build_single.py`
- 產生 `build/魔物保險公司-試玩版.html`（單檔，雙擊就能玩）和 `build/monster-claims-itch.zip`（可上傳 itch.io）。

## 除錯
- `?debug=1`：`__desk.state()`、`__desk.choose('left'|'right')`、`__desk.go()`（開始這一週）、`__desk.resetEndings()`（清空結局圖鑑）。
- `?seed=XXX`：固定本局卡池、週報新聞、委託和抽卡順序。
