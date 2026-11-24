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

五張唱片的正式音樂預計也用 Flow Music 產生，提示詞、檔名對照與匯入步驟見 `docs/music_prompts.md`。
還沒放檔案的唱片播 `scripts/autoload/Sfx.gd` 程式合成的原創小曲。放進檔案後，請在上面的表格補上來源紀錄。

## 其他音效

按鈕、點擊、滑出、推動、撞牆、三消、過關、失敗音效全部由 `scripts/autoload/Sfx.gd` 程式即時合成，沒有外部素材。

## 字型

`assets/fonts/`：Noto Sans TC／Noto Sans JP（Google Fonts，SIL Open Font License 1.1，授權全文 `assets/fonts/OFL.txt`），
由 `tools/build_fonts.py` 裁切成遊戲用字。