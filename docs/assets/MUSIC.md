# 背景音樂來源紀錄

| 檔案 | 用途 | Flow Music 曲名 | 下載格式 |
|---|---|---|---|
| `audio/music/menu.mp3.bin` | 主畫面、選單 | Cozy Puzzle Main Menu | MP3 |
| `audio/music/game.mp3.bin` | 主線／推動模式／自製關卡遊玩中 | Cozy Puzzle Gameplay Loop | MP3 |
| `audio/music/daily.mp3.bin` | 每日挑戰遊玩中 | Daily Challenge Loop | MP3 |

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

## 其他音效

按鈕、點擊、滑出、推動、撞牆、三消、過關、失敗音效全部由 `scripts/autoload/Sfx.gd` 程式即時合成，沒有外部素材。

## 字型

`assets/fonts/`：Noto Sans TC／Noto Sans JP（Google Fonts，SIL Open Font License 1.1，授權全文 `assets/fonts/OFL.txt`），
由 `tools/build_fonts.py` 裁切成遊戲用字。