extends "res://scripts/core/leaderboard_service.gd"
## Google Play 遊戲服務（PGS v2）排行榜 —— 尚未接上
##
## 接上步驟（開發者建好 Play Console 與 OAuth 用戶端之後）：
##   1. 查清楚目前維護中、支援 Godot 4.5+ 的 PGS 外掛，安裝到 addons/，在進度紀錄寫下版本
##   2. 把 Play Console 建立的排行榜 ID 填進 config/leaderboards.cfg
##   3. 實作下面的函式：sign_in → 外掛登入；submit_score → 上傳；load_board → 讀取排名（玩家自己的名次與前幾名）
##   4. 每日挑戰排行榜在 Play Console 設定為「分數越大越好」，用 PGS 的「每日」時間範圍顯示
## 在接上之前，這個實作回報「未登入」，遊戲照常運作，排行榜按鈕顯示「登入以查看排名」。

const CONFIG := "res://config/leaderboards.cfg"

var ids := {}


func _init() -> void:
	var cfg := ConfigFile.new()
	if cfg.load(CONFIG) == OK:
		for key in BOARDS:
			ids[key] = String(cfg.get_value("leaderboards", key, ""))


func is_available() -> bool:
	return false  # TODO：外掛安裝完成且 ids 都有值時回傳 true
