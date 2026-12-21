# 差一點工坊：共用工作規則

這份給所有 AI 助手看（Claude Code、Antigravity…）。**開工前先讀這份，再讀要改的那款遊戲的 `docs/games/*.md`。**
這個 repo 是公開的：這裡不寫開發者本名、地址、信箱、帳號之間的關聯。

## 一、五款遊戲在哪裡

| 遊戲 | 程式位置 | 技術 | 詳細文件 |
|---|---|---|---|
| 昭和遊技場（彈珠台、線上對戰） | `prototypes/83-pinball-mint/` | 網頁 JS＋Capacitor（Android）＋Supabase | [docs/games/昭和遊技場.md](docs/games/昭和遊技場.md) |
| 百鬼注連（數迴解謎、墨丸） | `prototypes/88-kekkai-seal/` | 網頁 JS＋Capacitor（Android） | [docs/games/百鬼注連.md](docs/games/百鬼注連.md) |
| 魔物保險（理賠窗口卡牌） | `prototypes/31-monster-claims-cards/` | 網頁 JS | [docs/games/魔物保險.md](docs/games/魔物保險.md) |
| 方塊露營（滑出三消，舊名方塊森林） | repo 根目錄（Godot 專案） | Godot 4／GDScript | [docs/games/方塊露營.md](docs/games/方塊露營.md) |
| 達爾文牌冊（猜當年那一步） | `prototypes/87-darwin-almanac/` | 網頁 JS | [docs/games/達爾文牌冊.md](docs/games/達爾文牌冊.md) |

發佈、上架、網站、宣傳：[docs/games/發佈與上架.md](docs/games/發佈與上架.md)

## 二、兩個工作資料夾（最常踩的坑）

- `D:/小遊戲`：`proto/ai-auction-and-upgrades` 分支，網頁原型平常在這裡改。
- `D:/bf-master`：`master` 分支。**線上網站只從 master 部署**；方塊露營（Godot）一律在這裡改、測、匯出（proto 的 Godot 程式是舊版）。
- 判斷現況先看 `git log -- <遊戲資料夾>`，不要只信文件或記憶；數字要用多種寫法搜（10000、1萬、x0.2）。
- **常常有好幾個 AI 對話同時改同一個資料夾。** commit 前先 `git diff --cached --stat` 和 `git status`，只 `git commit -- <自己改的檔案>`；看到別人的未提交改動不要一起帶走。大改用獨立 worktree。

## 三、上線流程（網頁五款）

1. 在 proto 改好、跑該遊戲的測試，commit（繁體中文訊息）。
2. 推 proto → 把整個遊戲資料夾同步到 `D:/bf-master`（`git checkout origin/proto/ai-auction-and-upgrades -- prototypes/<遊戲>`；master 的 `tools/` 比較新，不要覆蓋）→ 推 master。
3. **先推 proto、再推 master**（後推的會取消前一個部署）。
4. 推 master 後在 `D:/bf-master` 跑 `python tools/build_studio.py`（先不帶 `--publish` 看 `build/studio` 的 git status），確認後 `--publish`，把 nearmiss-studio 對外網站也更新。
5. 改了 JS／CSS 要把 `index.html` 裡的 `?v=N` 加一，否則玩家讀到舊快取。
6. 上線後抓線上 `games/<遊戲>/index.html` 看 `?v=` 有沒有變。

開發者已長期同意：網頁五款改完、測試通過就照上面流程一路推到兩個網站，不必每次問。
**例外要先問**：方塊露營的 `blockforest` repo、Android 打包上傳、任何付費／帳號／後台設定。

## 四、做遊戲的共通原則（開發者一再強調）

1. **文字要少。**「AI 做的遊戲文字總是很多」。一張卡只留名稱、一個關鍵數字、一顆按鈕；規則收進「？」或點開；能用圖示就不用句子；交付前自己數一遍畫面上的字。但**短不等於省略處境**，看不懂一樣會被退。
2. **介面要像實物，不像套版網頁。** 不用米色方框＋白卡長條清單、不用漸層、發光、金邊、圓角膠囊。用場景裡的東西（木牌、紙札、印章、櫃子）。每款有自己定案的畫風，見各遊戲文件。
3. **只改被點名的範圍。** 批評緊接在某個功能後面，就只改那個功能；範圍不明先當小的做。主頁整頁重排、套通用手遊模板、自己畫通用 SVG 小圖示都被否決過。
4. **外觀提案要做成可以實際玩、能並排切換的比較頁**（放在遊戲的 `design/`），不要只給文字描述。
5. **新機制要有教學。**一個示範動畫＋一句話講得完才排進去；功能照進度一關開一項。
6. **新商品價格跟同一分頁的同類商品比**，不靠灌水單價拉長消耗。付費內容可以給優勢，但技術要追得上。
7. **劇情台詞要口語**，說得出前因後果，一句一件事；不要格言、不要刻意的梗。
8. 不得出現其他遊戲名稱；不用來路不明的美術或音效。音效不要用裸 oscillator 單音（被嫌「奇怪的合成音」），用共振撞擊模型，並先做試聽頁讓開發者選編號。
9. 寫程式前先列出相關檔案結構與要改哪些檔。

## 五、技術地雷

- **換行**：部分檔案是 CRLF 或混合換行（昭和 `game.js`／`style.css`、`portraits.js`，百鬼注連 `style.css` 混合，方塊露營 `ui.gd`、`settings_panel.gd`、`store_page.gd`）。不要用 `sed -i` 改；改完看 `git diff --stat` 行數有沒有暴增。
- **字型**：網頁遊戲與 Godot 都用子集字型，**新增中文字要重建字型**，否則缺字或測試失敗（註解裡的字也會被掃）。
- **C 槽空間很少**：複製遊戲去測試時不要帶 `design/`（音檔很大），用完就刪；結果怪怪的先查 `df -h /c`。
- 測試一次跑一個，同時跑好幾個會讓電腦很卡。
- 預覽窗格隱藏時頁面會被節流（動畫、物理變慢），截圖前先讓窗格顯示。
- 預覽伺服器設定在 `.claude/launch.json`；預覽面板會快取 `index.html`，改了 `?v=` 後網址加 `&cb=N`。

## 六、文件維護規則（最重要）

- **定案、被否決的方案、新地雷，當下就寫進對應的 `docs/games/*.md`**，不要只留在對話或某個 AI 的私人記憶裡。
- 寫法：「定案」與「別再做」要寫原因；進度和 commit 號碼不用寫（看 git log）。
- 同一時間只讓一個 AI 改同一款遊戲的程式；討論可以在任何地方，結論一定要回寫文件。
- 需要開發者本人做的事（帳號、付款、金鑰、後台 SQL、手機試玩），寫進該遊戲文件的「等開發者做」清單，同時繼續做其他部分。

## 七、溝通

- 回覆一律**繁體中文**（程式識別字、指令可保留原文）。
- commit 訊息用繁體中文。
- 開網頁操作後台時，用開發者的 Chrome（有登入）。
