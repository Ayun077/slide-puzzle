# 《百鬼注連 / Shimenawa》上架文案（繁中／English／日本語）

> 這份是給開發者貼到各平台後台用的，不會部署到網站（build_portfolio 已排除 `store/`）。
> 內容以 2026-12-06 版本為準：主線 4 章 22 關、妖怪 20 種、每日急件、無盡委託、繁中／英／日三語。

## 共通設定

| 項目 | 內容 |
|---|---|
| 類型 | 益智（Puzzle）／邏輯（Logic） |
| 定價 | 免費。Google Play 版有一項選購的一次性內購「永久執照」（商品 ID `remove_ads`，去廣告＋一組外觀，NT$150），以及可重複購買的「勾玉直購」（商品 ID `magatama_600`／`magatama_1800`／`magatama_3000`／`magatama_6000`，NT$30／90／150／300，一律 NT$1 換 20 勾玉）；CrazyGames／網頁版沒有內購 |
| 廣告 | 只有激勵廣告（玩家自己選擇看廣告換天眼通提示、無盡續命、古社香油錢），沒有強制插頁廣告 |
| 年齡分級建議 | 輕度恐怖（日本怪談題材、無血腥、無暴力畫面）；Google Play 問卷「恐怖元素：輕微」 |
| 語言 | 繁體中文、English、日本語（遊戲內主頁右上角切換） |
| 操作 | 單指點擊（直式），支援滑鼠 |
| 存檔 | 本機 localStorage，不需登入、不收集個資 |

### 需要開發者本人處理

- [ ] 截圖：直式 1080×1920 至少 4 張（建議：主頁、第四章盤面、妖怪現身卡、百鬼圖鑑；三語各一套或只做英文）
- [ ] Google Play 主題圖 1024×500、圖示 512×512
- [ ] CrazyGames 封面 1920×1080／800×1200／800×800
- [ ] 五隻新妖怪（絡新婦、轆轤首、塗壁、貓又、經凜々）的立繪——上架截圖會比較好看
- [ ] 隱私權政策網址（Google Play 必填）
- [ ] 廣告帳號與廣告單元 ID（CrazyGames SDK／AdMob）
- [ ] Google Play 付款商家帳戶與稅務資料；在 Play Console 建立受管理商品 `remove_ads` 並定價
- [ ] Android 外殼實作購買橋接（約定見 HANDOFF.md「永久執照」一節）

---

## 一、繁體中文（zh-TW）

### 名稱（≤30 字）
`百鬼注連：紅線推理解謎`

### 簡短說明（≤80 字）
`午夜接案，跟毒舌黑貓用一條紅線封印妖怪。每關唯一解、不用猜，純邏輯推理的和風怪談解謎。`

### 完整說明
舊城區暗巷裡的除靈鋪「紅線事務所」，只在午夜營業。
你是見習結界師，搭檔是嘴巴很壞的黑貓式神「墨丸」。委託機一吐出求救紙條，就得趕到現場——用一條紅線，把作亂的妖怪圈進結界。

【玩法】
• 點格子劃出封印區，外圍自動連成紅線；拉出一條閉合的紅線就能發動結界。
• 盤面上的符紙寫著數字：四周剛好有這麼多條紅線，符才會生效。
• 墨丸和牠的紙貓式神要留在線外，別把搭檔也封進去。
• 鳥居一定要經過、水流不能碰、狐面數字會說謊……規則一層一層加上來。

【每隻妖怪都有自己的妖術】
提燈小僧的燈要照到人、管狐只鑽得過細縫、雪女的雪花往斜角飄、轆轤首的脖子剛好三格長、貓又的兩條尾巴要成直角……20 種日本妖怪，各帶一條獨特規則。大妖玉藻前、大天狗、經凜々的妖術更難纏。

【保證公平】
每一關都只有唯一解，而且一定能靠推理解開，不需要猜。卡住時可以用「天眼通」看穿一格。

【內容】
• 主線四章 22 關：深夜電鐵、雨夜神社、狐面怪談、黑貓的鑰匙——墨丸的身世藏在最後一章
• 每日急件：每天一題新委託，零失誤可拿三枚朱印
• 無盡委託：一夜接一夜，看你能撐到第幾夜
• 百鬼圖鑑：收服的妖怪都會留下怪談檔案

免費遊玩；廣告只在你自己選擇時播放。想完全不看廣告，可以一次買斷「永久執照」（選購，不影響任何謎題內容）。支援繁體中文、English、日本語。

---

## 二、English（en-US）

### App Name (≤30 chars)
`Shimenawa: Red Thread Logic`

### Short Description (≤80 chars)
`Seal yokai with one red thread. One solution, no guessing, pure logic.`

### Full Description
Down a back alley in the old town, the Red Thread Agency opens only at midnight.

You're an apprentice barrier master, partnered with Sumimaru, a sharp-tongued black cat familiar. When the request machine spits out a call for help, you head to the scene and trap the troublemaking yokai inside a barrier drawn with a single red thread.

HOW TO PLAY
• Tap cells to mark the seal zone. Its border becomes a red thread; close the loop and cast the barrier.
• Paper talismans show numbers: a talisman only works when exactly that many red-thread edges surround it.
• Keep Sumimaru and his paper-cat familiars outside the line. Don't seal your partner!
• Torii gates must be crossed, water must be avoided, fox-mask numbers lie... new rules stack up as you go.

EVERY YOKAI HAS A HEX
The Lantern Boy wants his light to reach people, the pipe fox only slips through narrow gaps, the snow woman's flakes drift diagonally, Rokurokubi's neck is exactly three cells long, Nekomata's two tails must form a right angle... 20 yokai from Japanese folklore, each with its own rule. Great yokai like Tamamo-no-Mae, the Great Tengu and Kyōrinrin are even trickier.

ALWAYS FAIR
Every puzzle has exactly one solution and can be solved by logic alone. No guessing required. Stuck? Use the Third Eye to reveal one cell.

FEATURES
• 4 story chapters, 22 handcrafted cases: the midnight subway, a rainy shrine, fox-mask tales, and the black cat's key, where Sumimaru's past is finally revealed
• Daily Rush: a new case every day; finish flawlessly for three seals
• Endless Nights: one night after another. How far can you last?
• Yokai Codex: every yokai you seal leaves behind a ghost-story file

Free to play. Ads only play when you choose to watch one. An optional one-time purchase, the Permanent License, removes ads for good and does not gate any puzzle. Available in English, Traditional Chinese and Japanese.

---

## 三、日本語（ja-JP）

### アプリ名（30 文字以内）
`百鬼注連：紅い糸の推理パズル`

### 簡単な説明（80 文字以内）
`真夜中の依頼を受け、毒舌な黒猫と紅い糸一本で妖怪を封じる。答えは必ずひとつ、推理だけで解ける和風怪談パズル。`

### 詳しい説明
旧市街の路地裏にある除霊屋「紅線事務所」は、真夜中しか開いていない。
あなたは見習い結界師。相棒は口の悪い黒猫の式神「墨丸」。依頼機が救難信号を吐き出したら現場へ急ぎ、暴れる妖怪を紅い糸一本で結界に閉じ込めよう。

【遊び方】
• マスをタップして封印区を決めると、外周が自動で紅い糸になる。一本の閉じた輪ができたら結界発動。
• 盤面の札には数字が書かれている：周りにちょうどその本数の紅い糸があると札が成立する。
• 墨丸と紙猫の式神は線の外に。相棒まで封じないように。
• 鳥居は必ず通る、水流には触れない、狐面の数字は嘘をつく……ルールは少しずつ増えていく。

【妖怪ごとに妖術がある】
提灯小僧は人を照らしたい、管狐は細い隙間しか通れない、雪女の雪は斜めに舞う、ろくろ首の首はちょうど三マス、猫又の二本の尾は直角に……日本の妖怪 20 種が、それぞれ独自のルールを持つ。玉藻前・大天狗・経凛々といった大妖の妖術はさらに手ごわい。

【必ずフェア】
どの問題も答えはひとつだけ。推理だけで必ず解けるので、当て推量は不要。詰まったら「天眼通」で一マスを見抜こう。

【収録内容】
• 本編 4 章 22 話：深夜の電鉄、雨夜の神社、狐面怪談、黒猫の鍵——最終章で墨丸の過去が明かされる
• 本日の急件：毎日新しい依頼がひとつ。ノーミスで御朱印三枚
• 終わらない依頼：一夜また一夜、どこまで耐えられるか
• 百鬼図鑑：封じた妖怪は怪談ファイルとして残る

基本無料。広告は自分で選んだときだけ再生されます。買い切りの「永久免許」（任意）で広告をなくせます。謎解きの内容には影響しません。日本語・English・繁體中文に対応。

---

## 四、CrazyGames 後台欄位

- **Title**：`Shimenawa: Red Thread Logic`
- **Category**：Puzzle → Logic
- **Tags**：`puzzle`、`logic`、`japanese`、`yokai`、`cat`、`daily`、`relaxing`
- **Short description**：同上英文簡短說明
- **Controls**：`Tap or click a cell: seal zone → safe zone → clear. Press "Cast Barrier" when the red thread forms one closed loop.`
- **已接好的 SDK 呼叫**（`platform.js`）：`rewarded` 廣告、`gameplayStart`／`gameplayStop`、`happytime`（過關時）
- **語言**：遊戲依瀏覽器語言自動選繁中／日文／英文，也可在主頁切換

## 五、itch.io 欄位

- **Kind of project**：HTML（上傳 zip，index.html 在根目錄，視窗 720×1280 或勾選 Mobile friendly）
- **Genre**：Puzzle
- **Tags**：`logic`、`puzzle`、`yokai`、`japanese`、`cats`、`short`、`singleplayer`
- **Description**：使用上面的英文完整說明，可在下方附上日文版與繁中版
