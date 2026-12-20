# 背景音樂來源紀錄

> **2026-11-26 壓縮**：原本 18 首共 53 MB（約 150～180 kbps），佔網頁版包體八成以上。全部用 ffmpeg 轉成 OGG Vorbis `-q:a 0`（約 64 kbps）、44.1 kHz 立體聲，拿掉內嵌封面與標籤；曲長、循環點不變。主畫面、遊戲中、每日挑戰三首也從 MP3 改成 `.ogg.bin`。原始高音質檔在 git 歷史（commit 60801ae 以前）。

| 檔案 | 用途 | Flow Music 曲名 | 下載格式 |
|---|---|---|---|
| `audio/music/menu.ogg.bin` | 主畫面、選單 | Cozy Puzzle Main Menu | MP3 |
| `audio/music/game.ogg.bin` | 主線／推動模式／自製關卡遊玩中 | Cozy Puzzle Gameplay Loop | MP3 |
| `audio/music/daily.ogg.bin` | 每日挑戰遊玩中 | Daily Challenge Loop | MP3 |

- **產生工具**：Google Flow Music（https://www.flowmusic.app/，Google Labs 官方連結；前身 ProducerAI），模型 Lyria
- **帳號與方案**：開發者本人的 Google 帳號、Flow Music 付費方案（付費方案包含商業使用權；正式上架前請再確認 Google 當時的條款）
- **產生日期**：2026-11-23（UTC+8 約 02:11～02:20），同一個 session「Cozy Puzzle Menu Loop」
  （https://www.flowmusic.app/session/511d88ef-faa1-459c-8983-2b56520887ed）
- **下載**：開發者在 Flow Music 介面點 Download → MP3，2026-11-23 02:23
- 輸出音訊帶有 Google SynthID 浮水印（標示 AI 產生，不影響使用）
- 檔名加上 `.bin` 是為了讓 Godot 不匯入、遊戲直接讀原始 MP3（見 `scripts/autoload/Sfx.gd`）

## 提示詞

1. 主畫面：Create an instrumental background track for the main menu of a cozy casual puzzle mobile game. Warm, handmade, wooden-toy feel: marimba, soft felt piano, light acoustic guitar, gentle shaker and hand claps. Cheerful but relaxed, 100 BPM, major key, about 90 seconds, no vocals, designed to loop seamlessly (same energy at start and end, no big intro or fade-out).
2. 遊戲中：Next, please create a second instrumental track for the in-game puzzle screen: calm and unobtrusive so players can concentrate. Same warm handmade wooden-toy palette (soft felt piano, kalimba, light marimba, warm pad, very soft brushed percussion), 80 BPM, major key, about 2 minutes, no vocals, seamless loop with no intro or ending.
3. 每日挑戰：Now a third instrumental track for the Daily Challenge screen: a bit more upbeat and focused, playful and lightly adventurous, same warm handmade wooden-toy palette (marimba, felt piano, plucked ukulele, woodblock and soft kick), 110 BPM, major key, about 90 seconds, no vocals, seamless loop with no intro or ending.

## 唱片（小木屋音樂盒，2026-11-24）

| 檔案 | 唱片 | Flow Music 曲名 | 原始下載 |
|---|---|---|---|
| `audio/music/rec_lullaby.ogg.bin` | 木屋搖籃曲 | Cozy Cabin Lullaby（/song/fb1e6381-4283-42e7-99e3-9b6fe8357370） | MP3，2:58 |
| `audio/music/rec_campfire.ogg.bin` | 營火之歌 | Dusk Campfire Gathering（/song/d4ac5ba8-f441-4a30-a352-af195d8884ee） | MP3，2:53 |
| `audio/music/rec_raindrop.ogg.bin` | 雨滴 | Rainy Window Tea Time（/song/52ef6985-920b-49df-a264-f01f54df1b2b） | MP3，2:58 |
| `audio/music/rec_summit.ogg.bin` | 山頂的風 | Windy Summit Horizon（/song/33f6766d-9971-43ad-a8b4-35c08ed627c5） | MP3，3:00 |
| `audio/music/rec_festival.ogg.bin` | 祭典之夜 | Lantern Festival Celebration（/song/29578481-932c-439e-b0ce-2ec30f80f346） | MP3，2:56 |

- **產生**：2026-11-24（UTC+8 約 20:54～21:03），開發者的 Google 帳號（PLUS 方案），由 Claude 在內建瀏覽器依 `docs/music_prompts.md` 的提示詞操作；
  同一個 session「Cozy Music Box Lullaby」（https://www.flowmusic.app/session/acb24cbc-0ca4-416d-a925-7566ecd300b1）
- **下載**：Download → MP3，2026-11-24 21:08，原始檔留在開發者的下載資料夾（`D:/Downloads/<曲名>.mp3`）
- **處理**（ffmpeg）：五首結尾都有 5～8 秒淡出，在淡出前裁掉，結尾 3 秒和開頭 3 秒交叉淡化（從第 3 秒開始存），
  讓循環接得上；輸出 OGG Vorbis q5（Vorbis 循環沒有 MP3 編碼補白造成的小空隙），每首約 2:45、3 MB
- 輸出音訊帶有 Google SynthID 浮水印

## 唱片第二批（2026-11-25 新增的十張）

| 檔案 | 唱片 | Flow Music 曲名 | 原始下載 | 循環長度 |
|---|---|---|---|---|
| `audio/music/rec_dawn.ogg.bin` | 森林的早晨 | Quiet Forest Sunrise（/song/a9947f89-cb64-43eb-a65a-0f38db99cf97） | MP3，2:45 | 2:32 |
| `audio/music/rec_brook.ogg.bin` | 小溪散步 | Sparkling Brook Stroll（/song/377d48d4-0b35-44ba-8925-7cf462a589c5） | MP3，3:01 | 2:52 |
| `audio/music/rec_picnic.ogg.bin` | 野餐日 | Sunny Meadow Picnic（/song/f1012e64-3536-4fb2-95a9-dd47690778fa） | MP3，3:00 | 2:53 |
| `audio/music/rec_snow.ogg.bin` | 初雪 | First Snowfall Magic（/song/5eba511e-ebce-4f7c-a8b7-3af04bae15bb） | MP3，2:59 | 2:47 |
| `audio/music/rec_teatime.ogg.bin` | 午後茶會 | Tea & Cookie Afternoon（/song/5709f238-8dc3-4f25-ae6c-357e09323efe） | MP3，2:59 | 2:49 |
| `audio/music/rec_firefly.ogg.bin` | 螢火蟲 | Summer Night Fireflies（/song/2bd07d53-afb7-4b8a-9f01-36ef6249e7b1） | MP3，2:54 | 2:41 |
| `audio/music/rec_starry.ogg.bin` | 星空下 | Stargazing Meadow（/song/8a5422f2-0336-4dd6-8498-7938ca36b70d） | MP3，2:57 | 2:48 |
| `audio/music/rec_harvest.ogg.bin` | 豐收舞曲 | Golden Harvest Dance（/song/adb96e42-7b7b-4d95-b8d9-74882c3e0bcf） | MP3，2:36 | 2:30 |
| `audio/music/rec_peak.ogg.bin` | 雲上的山頂 | Above the Cloudline（/song/0e6829e6-b8f1-4589-9d71-75cd81197ee9） | MP3，2:53 | 2:43 |
| `audio/music/rec_aurora.ogg.bin` | 極光 | Aurora Night Sky（/song/3161c0f3-8df1-4196-9b2b-cfcaeb16600e） | MP3，2:43 | 2:36 |

- **產生**：2026-11-25（UTC+8 約 02:14～02:27），開發者的 Google 帳號（PLUS 方案），由 Claude 在內建瀏覽器依 `docs/music_prompts.md` 的提示詞 6～15 操作；
  和第一批同一個 session「Cozy Music Box Lullaby」（https://www.flowmusic.app/session/acb24cbc-0ca4-416d-a925-7566ecd300b1），每首各一個版本
- **下載**：開發者同意後由 Claude 點 Download → MP3，2026-11-25 02:29～02:33，原始檔留在開發者的下載資料夾（`D:/Downloads/<曲名>.mp3`）
- **處理**（ffmpeg＋numpy，和第一批相同）：用每秒音量找結尾淡出開始的位置
  （倒數 30～8 秒音量中位數的 60% 以下算淡出；有些曲子最後一段本來就比較輕，不能拿整首當基準），在那之前裁掉；
  結尾 3 秒和開頭 3 秒等功率交叉淡化（從第 3 秒開始存），輸出 OGG Vorbis q5，每首約 2.7～3.3 MB
- 輸出音訊帶有 Google SynthID 浮水印

## 2026-12-20 音質升級與主力曲重製（共 19 首）

- **重製／新增 8 首**（Google Flow Music，同帳號 PLUS 方案，下載為 MP3，以 `master_bgm.py` 裁切頭尾、烘焙 3 秒等功率無縫循環、兩階段 `loudnorm` 對齊 `-18 LUFS`）：

| 檔案 | 用途 | Flow Music 曲名與連結 |
|---|---|---|
| `audio/music/menu.ogg.bin` | 主畫面、小木屋預設 | Wooden Cabin Theme（/song/8ceed306-2e7a-4026-99cc-35cac3d6dddb） |
| `audio/music/game.ogg.bin` | 主線第 1 章／一般解題預設 | Forest Camp（/song/3aaca767-9254-47ad-8d86-8b14ec59946e） |
| `audio/music/daily.ogg.bin` | 每日挑戰 | Daily Quest（/song/1a35f9b0-6a5a-4e62-a333-f18ceb5f34dd） |
| `audio/music/boss.ogg.bin` | 章末頭目、小頭目、森林探險頭目層（新增） | Mischief Match（/song/ce9401b1-1b90-4c1e-a69f-332d2780fa6c） |
| `audio/music/rec_dawn.ogg.bin` | 唱片「森林的早晨」＋主線第 2 章 | Forest Dawn（/song/8c6afacb-60ca-4bcc-9fe6-527b1b6b73f3） |
| `audio/music/rec_brook.ogg.bin` | 唱片「小溪散步」＋主線第 3 章 | Forest Brook（/song/3da8731a-7abc-486e-9b6b-39339dacf4bc） |
| `audio/music/rec_teatime.ogg.bin` | 唱片「午後茶會」＋主線第 4 章 | Cafe des Bois（/song/b477328f-3fe1-4e0d-83e1-aaa5964ec7bd） |
| `audio/music/rec_firefly.ogg.bin` | 唱片「螢火蟲」＋主線第 5 章 | Enchanted Waters（/song/cbf54146-5ffd-4760-80e6-2b76e6e40a50） |

- **Session 連結**：`Block Camp Music Upgrade 2026`（https://www.flowmusic.app/session/82053468-7c0d-4a57-bf5e-8d5b2ea97f00?side=1）
- **音樂盒剩餘 11 張唱片全部重製**（2026-12-20，同帳號 PLUS 方案，Session `Block Camp Music Box 11 Upgrade`：https://www.flowmusic.app/session/a1de2df5-52dc-4fac-9703-e10b7f114cc7?side=1）：

| 檔案 | 唱片與用途 | Flow Music 曲名與連結 |
|---|---|---|
| `audio/music/rec_lullaby.ogg.bin` | 木屋搖籃曲（一開始就有） | Cabin Lullaby（/song/34827c28-c673-4516-b53b-66d840e16feb） |
| `audio/music/rec_campfire.ogg.bin` | 營火之歌（商店／營火之夜） | Campfire Glow（/song/51481102-75e8-4bbd-8547-13e1751daa4e） |
| `audio/music/rec_raindrop.ogg.bin` | 雨滴（釣魚稀有） | Raindrop Cabin（/song/baa0c0d0-627b-4ea2-be6a-8998cd3f0551） |
| `audio/music/rec_picnic.ogg.bin` | 野餐日（商店） | Sunny Meadow（/song/17b2404e-c466-467a-b8b3-62fe6c0bba1f） |
| `audio/music/rec_snow.ogg.bin` | 初雪（商店／主線第 6 章） | Winter Tale（/song/49e6c502-4516-496e-bd1d-c2d0b18455a9） |
| `audio/music/rec_starry.ogg.bin` | 星空下（釣魚稀有） | Stargazer（/song/75ed7879-9f4b-4ee3-bc4d-0239d78ffbc2） |
| `audio/music/rec_summit.ogg.bin` | 山頂的風（探險 10 層／探險 1～10 層） | Mountain Trail（/song/15f05318-7f48-425f-9f91-4203ec7f5f5b） |
| `audio/music/rec_harvest.ogg.bin` | 豐收舞曲（商店） | Harvest Reel（/song/2854bfb7-e9f8-4953-8bde-68f7ad72d4e3） |
| `audio/music/rec_peak.ogg.bin` | 雲上的山頂（探險 15 層／探險 11～15 層） | Summit Horizon（/song/7fb714ff-1ba3-42e9-916c-2c7f316686ae） |
| `audio/music/rec_festival.ogg.bin` | 祭典之夜（祭典全通／季節祭典） | Festival Lanterns（/song/d1359c06-a805-4a89-bbcb-e453c8d0a021） |
| `audio/music/rec_aurora.ogg.bin` | 極光（集滿貼紙／主線第 7 章） | Aurora Borealis（/song/6066907b-2b0a-4add-a287-f6c8d3c9f3c6） |

- **編碼格式**：全部 19 首 OGG Vorbis `-q:a 2`，44.1 kHz 立體聲、`-map_metadata -1`，3 秒等功率無縫循環、`-18 LUFS` 響度對齊，並控制在網頁版載入總量 30 MB 以內（`tests/run_tests.gd` 驗證）。

## 其他音效

按鈕、點擊、滑出、推動、撞牆、三消、過關、失敗音效全部由 `scripts/autoload/Sfx.gd` 程式即時合成，沒有外部素材。

## 字型

`assets/fonts/`：Noto Sans TC／Noto Sans JP（Google Fonts，SIL Open Font License 1.1，授權全文 `assets/fonts/OFL.txt`），
由 `tools/build_fonts.py` 裁切成遊戲用字。