# 專案規則（Claude Code 每次都會自動讀取）

- 完整需求在 `docs/KICKOFF.md`，開始任何工作前先確認目前做到哪個里程碑（看文末「進度紀錄」）。
- 回覆一律使用**繁體中文**。
- 引擎：Godot 4.5.1 以上、GDScript、直式 720×1280、Android Target SDK 36。
- 遊戲邏輯寫成不依賴 Node 的 `RefCounted` 類別；畫面層只負責顯示與輸入。
- 只能用帶種子的 `RandomNumberGenerator`，不要用全域 `randi()`、`randf()`、`shuffle()`。
- 每完成一個功能就執行 `godot --headless --path . --script res://tests/run_tests.gd`，通過後再 commit（繁體中文訊息）。
- 需要開發者本人處理的事（帳號、付款、金鑰、手機試玩）列成清單告訴他，同時繼續做其他部分。
- 程式碼、註解、資源裡不得出現其他遊戲的名稱，也不得使用來路不明的美術或音效。
