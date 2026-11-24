# 唱片音樂：Google Flow Music 生成提示詞與匯入步驟

小木屋音樂盒的 5 張唱片（`scripts/core/products.gd` 的 `RECORDS`）要換成用 Google Flow Music 產生的正式音樂。
**請用開發者自己的 Google 帳號在 Flow Music 操作、下載**（https://www.flowmusic.app/）。

**2026-11-24 已產生並放進專案**（五首都是 `audio/music/<唱片 id>.ogg.bin`，來源與處理方式記在 `docs/assets/MUSIC.md`）。
之後想重做某一首，照下面的步驟換檔即可。

遊戲會優先播 `audio/music/<唱片 id>.mp3.bin`（或 `.ogg.bin`）；檔案還沒放進來時，自動改播 `scripts/autoload/Sfx.gd` 的程式合成小曲，
所以可以一張一張慢慢補，不會壞掉。

## 檔名對照表

| 唱片 | id | 稀有度 | 取得方式 | 放這個檔名 | 目前的合成小曲 |
|---|---|---|---|---|---|
| 木屋搖籃曲 | `rec_lullaby` | 一般 | 一開始就有 | `audio/music/rec_lullaby.mp3.bin` | lullaby（八音盒，84 BPM） |
| 營火之歌 | `rec_campfire` | 稀有 | 商店 2,000 金幣 | `audio/music/rec_campfire.mp3.bin` | campfire（拇指琴，104 BPM） |
| 雨滴 | `rec_raindrop` | 稀有 | 釣魚的稀有獎勵 | `audio/music/rec_raindrop.mp3.bin` | raindrop（手搖鈴，72 BPM） |
| 山頂的風 | `rec_summit` | 珍貴 | 森林探險爬到第 10 層 | `audio/music/rec_summit.mp3.bin` | summit（木琴，96 BPM） |
| 祭典之夜 | `rec_festival` | 傳說 | 完成一次季節祭典的全部關卡 | `audio/music/rec_festival.mp3.bin` | festival（拇指琴，132 BPM） |
| 森林的早晨 | `rec_dawn` | 一般 | 商店 600 金幣 | `audio/music/rec_dawn.mp3.bin` | dawn（木琴，92 BPM） |
| 小溪散步 | `rec_brook` | 一般 | 商店 900 金幣 | `audio/music/rec_brook.mp3.bin` | brook（拇指琴，110 BPM） |
| 野餐日 | `rec_picnic` | 稀有 | 商店 1,800 金幣 | `audio/music/rec_picnic.mp3.bin` | picnic（木琴，120 BPM） |
| 初雪 | `rec_snow` | 稀有 | 商店 2,500 金幣 | `audio/music/rec_snow.mp3.bin` | snow（八音盒，80 BPM） |
| 午後茶會 | `rec_teatime` | 稀有 | 商店 3,000 金幣 | `audio/music/rec_teatime.mp3.bin` | teatime（拇指琴，96 BPM） |
| 螢火蟲 | `rec_firefly` | 稀有 | 釣魚的稀有獎勵 | `audio/music/rec_firefly.mp3.bin` | firefly（手搖鈴，76 BPM） |
| 星空下 | `rec_starry` | 珍貴 | 釣魚的稀有獎勵 | `audio/music/rec_starry.mp3.bin` | starry（手搖鈴，66 BPM） |
| 豐收舞曲 | `rec_harvest` | 珍貴 | 商店 6,000 金幣 | `audio/music/rec_harvest.mp3.bin` | harvest（木琴，128 BPM） |
| 雲上的山頂 | `rec_peak` | 珍貴 | 森林探險爬到山頂（第 15 層） | `audio/music/rec_peak.mp3.bin` | peak（木琴，100 BPM） |
| 極光 | `rec_aurora` | 傳說 | 集滿貼紙簿的全部貼紙 | `audio/music/rec_aurora.mp3.bin` | aurora（八音盒，70 BPM） |

2026-11-25 加的十張（`rec_dawn`～`rec_aurora`）也已經用下面的提示詞 6～15 產生並放進專案（都是 `.ogg.bin`，來源記在 `docs/assets/MUSIC.md` 的「唱片第二批」）。
表格裡「目前的合成小曲」只在檔案不見時才會播。

## 共同要求（每首提示詞都已經寫進去）

- 純演奏、沒有人聲；和現有主畫面音樂同一套「溫暖手作木頭玩具」的音色，放在一起不突兀
- 長度約 60～90 秒，**可以無縫循環**：開頭沒有前奏、結尾不要淡出或收尾和弦，頭尾的能量一致
- 大調、輕鬆、手機喇叭小聲播也聽得清楚；稀有度越高，編曲越豐富、越有記憶點
- 原創旋律，不要模仿任何現有歌曲

## 提示詞

可以開一個新的 session（例如「Cabin Music Box Records」），依序貼上。每首可以多產生幾個版本，挑最好聽、頭尾接得最順的那個。

1. **木屋搖籃曲 `rec_lullaby`（一般）**

   > Create an instrumental lullaby for a music box in a cozy wooden cabin, for a casual puzzle mobile game. A tiny wind-up music box (celesta-like comb) playing a simple, gentle original melody, with soft felt piano and a warm pad underneath. Sleepy, tender and calm, 84 BPM, major key, about 60–75 seconds, no vocals, no drums. Designed to loop seamlessly: same soft energy at the start and the end, no intro, no fade-out, no final cadence.

2. **營火之歌 `rec_campfire`（稀有）**

   > Create an instrumental campfire song for a cozy casual puzzle mobile game: friends sitting around a campfire outside a wooden cabin at dusk. Kalimba carrying an original folk-like melody, warm acoustic guitar strumming, soft upright bass, light shaker and gentle hand claps, a hint of crackling-fire warmth. Friendly and relaxed, 104 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

3. **雨滴 `rec_raindrop`（稀有）**

   > Create an instrumental rainy-afternoon track for a cozy casual puzzle mobile game: listening to raindrops on the window of a wooden cabin with a cup of tea. Handbells and glockenspiel playing a sparse, dripping original melody like raindrops, soft felt piano chords, warm low pad, very light brushed percussion. Peaceful, slightly dreamy but still bright, 72 BPM, major key, about 75–90 seconds, no vocals, no rain sound effects. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

4. **山頂的風 `rec_summit`（珍貴）**

   > Create an instrumental adventure track for a cozy casual puzzle mobile game: reaching the windy summit after climbing a forest mountain. Marimba and plucked strings playing an uplifting original melody, wooden flute or recorder answering it, acoustic guitar, warm strings swelling gently, soft taiko-like low drum and shaker. Hopeful and open, a little epic but still cozy and handmade, 96 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

5. **祭典之夜 `rec_festival`（傳說）**

   > Create an instrumental festival-night track for a cozy casual puzzle mobile game: a lively seasonal village festival with paper lanterns, food stalls and small fireworks. Kalimba and marimba playing a catchy, bouncy original melody, accordion or melodica, plucked ukulele, festive small hand drums, woodblock, tambourine and claps, bright bells on the accents. Joyful and celebratory, the most special and memorable track of the set, 132 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

6. **森林的早晨 `rec_dawn`（一般）**

   > Create an instrumental morning track for a cozy casual puzzle mobile game: the first sunbeams waking up a quiet forest outside a wooden cabin. Soft marimba playing a simple, rising original melody, light acoustic guitar picking, gentle birdsong-like woodwind trills, soft shaker. Fresh, bright and unhurried, 92 BPM, major key, about 60–75 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

7. **小溪散步 `rec_brook`（一般）**

   > Create an instrumental strolling track for a cozy casual puzzle mobile game: a light walk along a sparkling forest brook. Kalimba playing a skipping, playful original melody, plucked ukulele, soft upright bass walking underneath, light finger snaps and shaker. Carefree and cheerful, 110 BPM, major key, about 60–75 seconds, no vocals, no water sound effects. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

8. **野餐日 `rec_picnic`（稀有）**

   > Create an instrumental picnic-day track for a cozy casual puzzle mobile game: a gingham blanket, sandwiches and friends on a sunny meadow. Bouncy marimba carrying an original sing-along melody, acoustic guitar strumming, whistled or recorder counter-melody, light hand claps, tambourine and a soft kick. Sunny and upbeat, 120 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

9. **初雪 `rec_snow`（稀有）**

   > Create an instrumental first-snow track for a cozy casual puzzle mobile game: watching the first snowflakes fall outside a warm wooden cabin. Music box and celesta playing a delicate original melody, soft felt piano, warm strings pad, very light sleigh-bell sparkles. Quiet, tender and magical, 80 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

10. **午後茶會 `rec_teatime`（稀有）**

   > Create an instrumental afternoon-tea track for a cozy casual puzzle mobile game: hot tea and cookies on a wooden table by the window. Kalimba and felt piano trading a sweet original melody, pizzicato strings, soft brushed snare, a little clarinet. Relaxed, charming and a bit jazzy but still simple, 96 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

11. **螢火蟲 `rec_firefly`（稀有）**

   > Create an instrumental summer-night track for a cozy casual puzzle mobile game: fireflies blinking over a pond near a wooden cabin. Handbells and glockenspiel playing a sparse, twinkling original melody, soft harp arpeggios, warm low pad, very soft crickets-like shaker. Calm, gentle and a little magical, 76 BPM, major key, about 75–90 seconds, no vocals, no nature sound effects. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

12. **星空下 `rec_starry`（珍貴）**

   > Create an instrumental stargazing track for a cozy casual puzzle mobile game: lying on the grass counting stars. Handbells and celesta playing a slow, wide original melody, soft felt piano, warm strings slowly swelling, a distant wooden flute answering. Peaceful, open and quietly emotional, 66 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

13. **豐收舞曲 `rec_harvest`（珍貴）**

   > Create an instrumental harvest-dance track for a cozy casual puzzle mobile game: villagers dancing in a golden autumn wheat field. Marimba and fiddle playing a lively original folk-dance melody, accordion, plucked mandolin, upright bass, stomps, claps and a small frame drum. Joyful and energetic but still warm and handmade, 128 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

14. **雲上的山頂 `rec_peak`（珍貴）**

   > Create an instrumental summit-above-the-clouds track for a cozy casual puzzle mobile game: standing on the highest peak with a sea of clouds below after a long climb. Marimba and plucked strings playing a soaring original melody, wooden flute, warm strings and soft brass swelling, gentle low drums. Triumphant, open and uplifting but still cozy, 100 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

15. **極光 `rec_aurora`（傳說）**

   > Create an instrumental aurora track for a cozy casual puzzle mobile game: green ribbons of light slowly flowing across the night sky above a snowy forest cabin. Music box and celesta playing a slow, shimmering original melody, felt piano, lush warm strings, soft choir-like pad without words, gentle bells on the accents. Awe-inspiring, dreamy and the most special track of the set, 70 BPM, major key, about 75–90 seconds, no vocals. Designed to loop seamlessly: no intro, no fade-out, same energy at the start and end.

## 匯入步驟

1. 在 Flow Music 點 Download → **MP3**（和現有三首一樣；不需要轉檔）。
2. 依上面的對照表改檔名，**副檔名要加 `.bin`**，例如 `rec_campfire.mp3.bin`，放進 `audio/music/`。
   - 加 `.bin` 是為了讓 Godot 不匯入、遊戲直接讀原始 MP3；不加的話 Godot 會把它匯入成資源，遊戲讀不到。
   - 如果拿到的是 OGG，就改成 `rec_campfire.ogg.bin`，一樣可以。同一張唱片兩種都放時，MP3 優先。
3. **循環設定不用調**：程式讀檔時會自動設成循環播放（`Sfx._file_stream`）。
   如果聽起來頭尾接得不順（例如結尾有淡出或一段靜音），請回 Flow Music 重新產生，或用 Audacity 等工具把頭尾的靜音、淡出剪掉再匯出 MP3。
4. **匯出設定不用調**：`export_presets.cfg` 的 `include_filter` 已經包含 `audio/music/*.bin`，APK 會自動帶進去。
   每首 MP3 約 2～3.5 MB，五首大約讓 APK 多 10～15 MB；想省空間可以在剪輯工具裡用 128 kbps 重新匯出。
5. 在 `docs/assets/MUSIC.md` 的表格補上每首的檔名、Flow Music 曲名、session 連結和下載日期（來源紀錄）。
6. 打開遊戲 → 小木屋 → 點音樂盒 → 放這張唱片，確認主頁和小木屋播的是新音樂；商店的「試聽」也會播檔案。
