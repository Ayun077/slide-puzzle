# CrazyGames 版（2026-11-27）

## 怎麼產生
```
"$G" --headless --path . --export-release "Web CrazyGames" build/crazygames/index.html
```
上傳時 CrazyGames 不收 zip：把 `build/crazygames/` 裡的所有檔案（含 music 資料夾，不含 .import）直接拖進上傳區。
本機測試：`.claude/launch.json` 的 "crazygames"（localhost:8061）。在 localhost 上 SDK 是本機模式，廣告會顯示「A rewarded ad would appear here」的示範畫面。

## 和一般網頁版（itch／GitHub Pages）的差別
- 匯出設定「Web CrazyGames」：自訂功能 `crazygames`，`<head>` 載入 CrazyGames HTML5 SDK v3 與 `window.bfSdk` 橋接。
- `Release.PORTAL = true`、`Release.ADS = true`，付費（IAP）與線上服務照樣關閉。
- 廣告只走 CrazyGames SDK（AdManager）：
  - 插頁（midgame）：主線第 10 關以後每過 3 關、在「下一關／選關」時才請求；頻率另由 SDK 限制（3 分鐘一次）。
  - 激勵（rewarded）：過關「看廣告，金幣 ×2」、失敗畫面「看廣告，暫存區 +1 格」、釣魚多 3 竿、訪客委託 ×2、森林探險第 3 趟。
  - 看完才給獎勵；沒播成功提示「目前沒有廣告可以看，請稍後再試」，不給獎勵。
  - 看過一次激勵廣告後 2 分鐘內不再出現看廣告按鈕；遇到 adsDisabled（基本上架期間）或 adblock 之後整場不再出現。
  - 關卡進行中不出現看廣告（道具用完只提示去商店買），每關每天 3 次的限制也關掉（激勵廣告不能是過關必要條件）。
  - 廣告真的開始播才靜音，播完恢復；播放期間擋住畫面。
- 平台要求靜音（muteAudio）時整個遊戲靜音，遊戲內音量開關打不開。
- gameplayStart／gameplayStop：關卡進行中且沒有彈窗 = 正在玩；設定、結算、選單 = 休息。
- happytime：第一次打倒章末大頭目（第 10、20…70 關）。

## 開發者要自己做
1. 到 CrazyGames Developer Portal 註冊開發者帳號（要同意他們的條款）。
2. 把 `build/crazygames/` 裡的檔案直接拖進上傳區（不收 zip），存檔那題選「Yes, using the Data Module from the CrazyGames SDK」，填遊戲資料（可沿用 itch 的介紹與封面，CrazyGames 封面尺寸以後台要求為準）。
3. 用後台的預覽／QA 工具實際玩一次：確認進關卡、過關、看廣告金幣 ×2、失敗看廣告 +1 格都正常。
4. 送審。基本上架期間沒有廣告（按鈕會在第一次失敗後自動隱藏）；數據好才會進正式上架、開始有廣告收入。

## 存檔（2026-11-28）
CrazyGames 規定有存進度的遊戲要用 SDK 的 Data Module。CrazyGames 版的 SaveData：啟動先讀本機檔，SDK 好了以後雲端（key `bf_save`）有存檔就以雲端為準、沒有就把本機的推上去；之後每次存檔兩邊都寫。判斷邏輯在 `scripts/core/portal_save.gd`。

## 2026-11-29 退件後改善
CrazyGames 回覆「The overall quality of the game does not yet meet the expectations of our platform」（制式退件）。對照品質指南（https://docs.crazygames.com/requirements/quality/ ：新玩家直接落在遊戲裡、教學放在玩法中、介面要適合電腦）改了：
- 新玩家打開直接進第 1 關：不問名字（自動名字，之後可在選關卡片改）、不跳故事卡（`scripts/ui/main_menu.gd`，只限 `Release.PORTAL`）。
- 電腦橫向視窗：`web/bf_shell.js` 把畫布縮成直式置中，兩側畫像素森林（匯出設定 `html/canvas_resize_policy=0`，畫布大小由這支腳本決定）。注意網頁上不能多放 `<canvas>`，Godot 會抓第一個 canvas 當遊戲畫布。
- 初始下載：pck 只帶關卡音樂 game.ogg，menu／daily 放 `music/` 用到才下載。
- 匯出一律用 `sh tools/export_web.sh build/crazygames "Web CrazyGames"`（會複製 bf_shell.js 與音樂）。

## 2026-11-30 廣告位置整理（對照 https://docs.crazygames.com/requirements/ads/）
| 位置 | 類型 | 時機與節制 |
|---|---|---|
| 主線過關後按「下一關／選關」 | 插頁（midgame） | 第 10 關以後每過 3 關一次；SDK 另限 3 分鐘一次；永遠不在關卡進行中 |
| 過關結算「▶ 看廣告，金幣 ×2」 | 激勵 | 第 3 關起；這次離開要播插頁廣告時不出現（同一關之間只能擇一）；看過後 2 分鐘內不再出現 |
| 失敗結算「▶ 看廣告，暫存區 +1 格」 | 激勵 | 第 3 關起、只在暫存區滿而失敗時；身上有道具就直接用道具；2 分鐘間隔 |
| 釣魚／訪客委託／森林探險 | 激勵 | 各每天一次 |
- 所有看廣告按鈕前面有 ▶，和「不用了／重來／選關」同樣大小、同樣式（規定：跳過選項不能比較小或比較不顯眼）。
- 替代方案：道具都能在商店用金幣買。
- 沒有廣告（基本上架、擋廣告）時：提示「目前沒有廣告可以看，請稍後再試」，之後整場不再出現看廣告按鈕；不給獎勵。
- 不放橫幅廣告（版面直式、畫面上沒有適合 5 秒以上停留又不擋遊戲的位置）。
