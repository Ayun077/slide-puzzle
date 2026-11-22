extends RefCounted
## 排行榜服務介面。遊戲其他地方只透過這個介面使用排行榜，換實作不用改別處。
##   MockLeaderboard        電腦上開發用：分數存本機，搭配假的其他玩家產生排名
##   PlayGamesLeaderboard   Android 上使用 Google Play 遊戲服務（PGS v2）
##
## 所有排行榜都是「分數越大越好」。
## 讀取函式在真實實作中是非同步的，呼叫端一律用 await（模擬版會立刻回傳，await 也沒問題）。

const DAILY := "daily"    # 每日挑戰（PGS 內建「每日」時間範圍）
const STARS := "stars"    # 總星數（主線＋推動模式，全部時間）
const STREAK := "streak"  # 最長連續天數（全部時間）

const BOARDS := {
	DAILY: {"name": "每日挑戰", "unit": "分"},
	STARS: {"name": "總星數", "unit": "★"},
	STREAK: {"name": "連續天數", "unit": "天"},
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


## 開啟系統內建的排行榜畫面（PGS 才有；模擬版由遊戲自己的畫面顯示）
func show_native(_board_id: String) -> bool:
	return false
