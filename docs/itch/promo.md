# 推廣素材與文案（2026-11-27）

遊戲頁：https://shiba077.itch.io/blockforest

## 素材（docs/itch/promo/）
| 檔案 | 用途 |
|---|---|
| `gameplay.gif`（405×720，約 1 MB，23 秒） | itch 截圖區第一張、Reddit／論壇貼文 |
| `gameplay_720x1280.mp4`（直式，無聲，23 秒） | TikTok、YouTube Shorts、IG Reels、X、Threads |
| `banner_960x300.png`（透明背景） | itch「Edit theme → Banner」 |
| `../screenshots/1~5_*.png` | itch 截圖區 |

重錄影片：
```
godot --path . --write-movie <資料夾>/f.png --fixed-fps 30 res://tools/promo_video.tscn -- --pixel
ffmpeg -framerate 30 -i <資料夾>/f%08d.png -vf "scale=720:1280:flags=neighbor,format=yuv420p" -c:v libx264 -crf 20 -an gameplay_720x1280.mp4
ffmpeg -framerate 30 -i <資料夾>/f%08d.png -vf "fps=12,scale=405:720:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" gameplay.gif
```

## itch 頁面外觀（Edit theme）
| 欄位 | 值 |
|---|---|
| BG | `#e9d3ad`（木頭米色） |
| BG 2 | `#fff8ec`（內容區淡米白） |
| Text | `#3a2414`（深咖啡） |
| Link | `#d9692b`（橘） |
| Font | Lato 不變；Size：Large |
| Screenshots | Auto |
| Banner | `banner_960x300.png` |

---

## Devlog：上線公告（itch → 遊戲頁 → Devlog → Create devlog）
**標題：** 方塊森林上線了！Block Forest is out!

> 點一下，方塊就朝箭頭滑出；湊滿 3 個同色就消除。
> 方塊森林是一款可以在瀏覽器直接玩的小品解謎遊戲：70 個主線關卡（每關清完拼出一幅像素圖）、每 5 關一場頭目戰、破關後解鎖的困難模式、每日挑戰、無限模式和森林探險，還有一間可以慢慢佈置的小木屋。
> 手機、電腦都能玩，不用下載。歡迎留言告訴我你卡在哪一關！
>
> Tap a block and it slides out along its arrow. Line up 3 of the same color in the tray to clear them.
> Block Forest is a cozy browser puzzle game with 70 hand-picked levels (each one reveals a pixel-art picture), a boss every 5 levels, a hard mode after you finish, a daily puzzle, endless mode, a forest expedition and a little cabin to decorate.
> Plays on phone and desktop, no download. Let me know which level got you stuck!

（附上 `gameplay.gif`）

## itch 論壇（Community → Forums → Release Announcements）
**Title:** Block Forest — a cozy tap-to-slide color puzzle (browser, mobile friendly)
> Hi! I just released **Block Forest**, a small puzzle game you can play in your browser.
> Tap a block and it slides out along its arrow; blocks go into a 5-slot tray and 3 of the same color clear. The order is everything!
> • 70 levels, each reveals a pixel-art picture
> • Boss fights every 5 levels with a countdown
> • Hard mode, daily puzzle, endless mode, forest expedition, a cabin to decorate
> • English / 日本語 / Español / 繁體中文 / 简体中文
> Play: https://shiba077.itch.io/blockforest
> Feedback very welcome — especially if a level feels unfair!

## Reddit
**r/WebGames** — Title：`Block Forest – tap blocks to slide them out, match 3 colors in a tiny tray (cozy pixel puzzle)`
內文：附 GIF，一兩句玩法＋連結。r/WebGames 只收免費、瀏覽器直接玩的遊戲，符合。

**r/playmygame／r/IndieGaming** — Title：`I made a cozy tap-to-slide puzzle game with 70 pixel-art levels and boss fights — feedback welcome!`

**r/godot**（週末的作品分享串或一般貼文）— Title：`My first finished Godot 4 game: a cozy slide-out color puzzle (web export, portrait)`
可以多講一點技術：Godot 4、網頁匯出、直式 720×1280、用自動玩家量難度。

> 發 Reddit 前先看各版規（自我宣傳的頻率限制、標題格式）；同一篇不要一次貼太多版，隔天再貼下一個。

## X／Bluesky（附 mp4 或 GIF）
> Tap → slide → match 3 🧩
> Block Forest is a cozy pixel puzzle you can play in your browser: 70 levels, boss fights, a little cabin to decorate 🦊🌲
> ▶ https://shiba077.itch.io/blockforest
> #indiedev #pixelart #godotengine #puzzle #indiegame

## Threads／Facebook／巴哈姆特（中文，附 mp4）
> 做了一款可以直接在瀏覽器玩的小解謎遊戲「方塊森林」🦊🌲
> 點一下方塊就會朝箭頭滑出去，湊滿 3 個同色就消除——但暫存區只有 5 格，順序很重要！
> 70 個關卡、每關拼出一幅像素圖，每 5 關還有頭目戰（倒數內要點下一塊 😱）。
> 手機電腦都能玩，不用下載，歡迎來挑戰，卡關也歡迎留言跟我抱怨 🙏
> 👉 https://shiba077.itch.io/blockforest
> #獨立遊戲 #像素風 #解謎遊戲 #Godot

## TikTok／YouTube Shorts／IG Reels
- 影片：`gameplay_720x1280.mp4`（平台上可再配背景音樂）
- 標題：`點一下就滑出，湊 3 個同色消除 🧩 你能撐過頭目的倒數嗎？`
- 說明欄放 itch 連結；hashtag：#獨立遊戲 #解謎 #像素遊戲 #indiegame #puzzlegame
