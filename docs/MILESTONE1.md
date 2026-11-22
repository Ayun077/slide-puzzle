# 里程碑 1：兩個原型（各 20 關）

## 怎麼試玩

用 Godot 4.5.1 以上開啟本資料夾（`project.godot`），按 F5。主選單選原型 → 選關卡。
原型試玩階段所有關卡都可以直接點選，過關會打勾（存在 `user://save.json`）。

| 原型 | 操作 | 勝利 | 失敗 |
|---|---|---|---|
| A 箭頭 × 暫存區 | 點方塊，它會沿箭頭滑動；路徑淨空就滑進下方 5 格暫存區，被擋就彈回並扣 1 顆愛心 | 盤面清空 | 暫存區 5 格滿了（湊不出 3 個同色）、或 3 顆愛心用完 |
| B 六角分類 × 重力 | 把下方 3 疊之一拖到空格；同色頂端會自動吸到同一疊並連鎖，滿 10 片消除得分；每 5 手盤面朝**預告方向**傾斜，所有疊滑到擋住為止 | 達到目標分數 | 盤面沒有空格 |

## 檔案結構

```
scripts/proto_a/   a_board.gd（規則）、a_solver.gd（解題器＋難度指標）、a_generator.gd（反向生成器，VERSION = 1）
scripts/proto_b/   b_board.gd（規則＋重力）、b_bot.gd（自動遊玩機器人）
scripts/core/      save_store.gd（存檔資料）、level_library.gd、session.gd
scripts/ui/        畫面層（只讀狀態、播動畫、轉送輸入）
scripts/autoload/  AdManager.gd（模擬激勵廣告，沿用彈球原型）、SaveData.gd
levels/a、levels/b 主線關卡 JSON
tools/build_levels.gd      產生關卡＋難度報告
tools/screenshot_runner.gd 自動截圖
tests/run_tests.gd         無畫面測試
```

## 常用指令（在專案資料夾執行，`godot` 換成你的 Godot 執行檔）

```
godot --headless --path . --script res://tests/run_tests.gd          # 測試（0 = 通過）
godot --headless --path . --script res://tools/build_levels.gd -- ab # 重新產生關卡（約 10 分鐘）
godot --path . -- --screenshots                                     # 重拍 docs/screenshots/
```

## 規則細節（設計上的決定，試玩後可以調整）

- **A**：暫存區內同色排在一起；湊滿 3 個立即消除。每色方塊數都是 3 的倍數，所以清空盤面時暫存區也會是空的。
  解題器的狀態只需要「剩餘方塊位元集合」，暫存區內容可以由它推出來。每一步固定移除一個方塊，所以最短解 = 方塊數。
- **A 難度排序**：只用「隨機玩家」過關率時，第 8 關以後幾乎全是 0%，排不出差異，所以另外加了「貪婪玩家」
  （能三消先消，其次選暫存區已有的顏色），排序用 `貪婪 × 0.8 + 隨機 × 0.2`。
- **B 自動分類**：正在處理的疊會把所有「頂端同色」鄰疊的頂端整段吸過來；被吸的疊露出新頂端後再繼續處理，形成連鎖。
  每次吸取都讓盤面色段數減 1，所以連鎖一定會結束。
- **B 重力**：方向由關卡種子決定，**提前顯示**在畫面上（右上角箭頭＋文字倒數），玩家可以預判。
- **B 難度**：機器人（評分＋雜訊 6.0）每關玩 40 局估過關率。每關檔案內附 `proof_seed`，測試時用它重播證明可過關。

## 報告

- [原型 A 難度報告](reports/proto_a_levels.md)
- [原型 B 難度報告](reports/proto_b_levels.md)
