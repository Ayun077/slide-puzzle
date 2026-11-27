# CrazyGames 上架資料（2026-11-27）

技術細節（SDK、廣告規則）見 `docs/itch/crazygames.md`。

## 要上傳的檔案
| 項目 | 檔案 |
|---|---|
| 遊戲 | `D:\小遊戲\build\crazygames\BlockForest_crazygames.zip`（用 `sh tools/export_web.sh build/crazygames "Web CrazyGames"` 匯出後壓縮，含 music/） |
| 橫式封面 16:9 | `cover_landscape_1920x1080.png` |
| 直式封面 2:3 | `cover_portrait_800x1200.png` |
| 方形封面 1:1 | `cover_square_800x800.png` |
| 橫式預覽影片 | `preview_landscape_1920x1080.mp4`（19.5 秒、無聲、第 1 秒是封面） |
| 直式預覽影片 | `preview_portrait_1080x1620.mp4`（同上） |

重做：`python tools/promo_covers.py`（封面＋影片背景）；英文遊戲畫面用
`godot --path . --write-movie <資料夾>/f.png --fixed-fps 30 res://tools/promo_video.tscn -- --pixel --lang=en`，
再用 ffmpeg 疊到 `video_bg_*.png` 上（指令見 git 紀錄 2026-11-27 的 CrazyGames 素材 commit 說明）。

## 表單欄位（英文）
**Game title:** Block Forest

**Short description / tagline:**
Tap blocks to slide them out and match 3 colors in a tiny tray — a cozy pixel puzzle with 70 levels and boss fights.

**Description:**
Tap a block and it slides off the board in the direction of its arrow. Every block that leaves drops into a small tray at the bottom — line up 3 of the same color to clear them. The tray only holds 5 blocks, so the order you tap in is everything!

Clear a board to reveal a hidden pixel-art picture. Every 5 levels a boss shows up with a countdown: keep tapping before it attacks! Later levels add locks and keys, mystery blocks, turning arrows and rainbow blocks.

Features:
- 70 hand-picked levels, each revealing a pixel-art picture
- Boss fights every 5 levels
- Hard mode with brand-new boards after you finish
- A new daily puzzle every day
- Endless mode and a Forest Expedition to climb
- A cozy cabin to decorate with furniture, outfits and pets
- Undo, hint and +1 tray slot items

**Controls:**
- Mouse / touch: tap (click) a block to slide it out along its arrow.
- Bumping into another block costs a heart; lose all 3 hearts and the level fails.
- Buttons at the bottom: Undo, Hint, +1 tray slot.

**Category:** Puzzle　**Tags（可選幾個）:** Match 3, Casual, Pixel, Cute, Logic, 2D, Mouse, Mobile
**Orientation:** Portrait（直式）；Mobile：支援
**Languages:** English, Japanese, Spanish, Chinese (Traditional), Chinese (Simplified)

## 已處理的平台規定
- 英文：瀏覽器是其他語言時自動用英文（I18n.detect）。
- 只有 CrazyGames SDK 的廣告；基本上架期間沒有廣告也能正常玩（看廣告按鈕會自動消失）。
- 沒有外部連結、沒有自己的全螢幕按鈕、沒有登入。
- body 加 `user-select: none`（平板上不會跳放大鏡）。
- 初始下載：引擎約 10 MB＋遊戲約 9.5 MB（gzip 後），約 20 MB，剛好在手機首頁門檻附近。

## 已知風險
- 直式遊戲在電腦的 16:9 小視窗（907×510）裡字會偏小；平台會加左右背景，玩家可用平台的全螢幕。
- 正式上架（Full Launch）要求「打開就直接進遊戲」與 CrazyGames 帳號存檔，被選上時再做。
