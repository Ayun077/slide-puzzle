extends RefCounted
## 排行榜服務介面。遊戲其他地方只透過這個介面使用排行榜，換實作不用改別處。
##   MockLeaderboard        電腦上開發用：分數存本機，搭配假的其他玩家產生排名
##   PlayGamesLeaderboard   Android 上使用 Google Play 遊戲服務（PGS v2）
##
## 所有排行榜都是「分數越大越好」。
## 讀取函式在真實實作中是非同步的，呼叫端一律用 await（模擬版會立刻回傳，await 也沒問題）。

const DAILY := "daily"    # 每日挑戰（PGS 內建「每日」時間範圍）
const TOTAL := "total"    # 總分（主線＋推動模式每關最佳分數加總，全部時間）
const ENDLESS := "endless"  # 無限模式（每週；date 參數傳週代號）
const LEVEL_TIME := "level_time"  # 每關第一次完美過關耗時（越短越好；見 submit_level_time）
# 連續天數不做排行榜（2026-11-22 開發者決定），只在遊戲內給玩家自己看

const BOARDS := {
	DAILY: {"name": "每日挑戰", "unit": "分"},
	TOTAL: {"name": "總分", "unit": "分"},
	ENDLESS: {"name": "無限模式", "unit": "分"},
}


func is_available() -> bool:
	return false


func is_signed_in() -> bool:
	return false


func sign_in() -> void:
	pass


## date：每日挑戰的 UTC 日期（PGS 版不需要，模擬版用來分天記錄）
func submit_score(_board_id: String, _score: int, _date: String = "") -> void:
	pass


## 讀取排行榜。date 只對每日挑戰有意義（UTC 日期）。
## 回傳 {signed_in, entries: [{rank, name, score, me}], me: {rank, score}（沒有成績時為空）, total}
func load_board(_board_id: String, _date: String = "") -> Dictionary:
	return {"signed_in": false, "entries": [], "me": {}, "total": 0}


## ---------- 關卡最快完美過關（2026-11-27 開發者：選關頁依每位玩家「第一次完美通關耗時」排行） ----------
## 這個排行榜是「時間越短越好」，每位玩家每關只算第一次完美過關（不是最佳）。
## key = "a:12"（模式:關卡）。精簡版（Release.ONLINE = false）只有自己的成績；
## 之後接線上後端（例如網頁版用的伺服器）時，實作 submit_level_time／load_level_times 就好，畫面不用改。
## 2026-12-09 開發者：「把關卡通關時間跟連擊分合算，重新排行」→ 排名看 rank_ms（用時減掉連消加分，每 1 分算 1 秒）；
## chain = 那一次完美過關拿到的連消加分（ABoard.chain_bonus，0～100）。畫面只列前 LEVEL_TOP 名和自己
const CHAIN_MS := 1000
const LEVEL_TOP := 10


static func rank_ms(ms: int, chain: int) -> int:
	return maxi(0, ms - chain * CHAIN_MS)


func submit_level_time(_key: String, _ms: int, _chain: int = 0) -> void:
	pass


## 回傳 {signed_in, entries: [{rank, name, ms, chain, rank_ms, me}]（成績最好的在前）, me: {rank, ms, chain, rank_ms}（沒有成績時為空）, total}
func load_level_times(_key: String) -> Dictionary:
	return {"signed_in": false, "entries": [], "me": {}, "total": 0}


## 開啟系統內建的排行榜畫面（PGS 才有；模擬版由遊戲自己的畫面顯示）
func show_native(_board_id: String) -> bool:
	return false


## 成績顯示：分:秒.十分位
static func time_text(ms: int) -> String:
	return "%d:%02d.%d" % [ms / 60000, (ms / 1000) % 60, (ms / 100) % 10]
