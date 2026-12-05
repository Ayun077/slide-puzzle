extends RefCounted
## 插頁廣告的時機（純邏輯，2026-11-23 補上；KICKOFF 里程碑 2 的規格）：
## 主線（簡單／困難）第 10 關以後（2026-11-23 開發者改成 10），每過 3 關才播一次；只在過關後「下一關／選關」時播，永遠不在關卡進行中出現。
## 買了「移除廣告」或新手禮包（shop.no_ads）就完全不播。看廣告換獎勵的激勵廣告不受影響（玩家自己選）。
## 存檔 data["ads"] = {count: 第 10 關以後累積過關幾次}

const FROM_LEVEL := 10
const EVERY := 3
const MODES := ["a", "h"]


## 過了一關：回傳這次離開時要不要播插頁廣告
static func note_clear(store, mode: String, level_no: int) -> bool:
	if not mode in MODES or level_no < FROM_LEVEL or bool(store.data["shop"].get("no_ads", false)):
		return false
	var st: Dictionary = store.data["ads"]
	st["count"] = int(st.get("count", 0)) + 1
	if int(st["count"]) >= EVERY:
		st["count"] = 0
		return true
	return false


## 2026-12-05 試玩檢查：按「下一關」時玩家正開心，先不播，記下來等回營地／選關時再播；
## 但已經延後一次還沒播（連續按下一關），這次就照播，避免一路連玩都不播。
## 回傳 true = 現在就播
static func defer_on_next(store) -> bool:
	var st: Dictionary = store.data["ads"]
	if bool(st.get("pending", false)):
		st["pending"] = false
		return true
	st["pending"] = true
	return false


## 離開關卡回營地／選關：有延後的插頁廣告就播（播完清掉）
static func take_pending(store) -> bool:
	var st: Dictionary = store.data["ads"]
	if bool(st.get("pending", false)):
		st["pending"] = false
		return true
	return false


## ---------- 外圍養成的激勵廣告（2026-11-26 開發者）----------
## 玩家「主動想點」的看廣告換好處，每種每天一次，不打斷遊戲、不影響排行榜：
##   fish       釣魚次數用完時，看廣告多釣 FISH_BONUS 竿（fishing.gd 的 left 會算進去）
##   visitor    領完訪客委託後，看廣告委託金幣再拿一次（×2）
##   expedition 森林探險今天的出發次數用完時，看廣告多出發一次（第 3 趟；expedition.gd 的 runs_left 會算進去）
## 存檔 data["ads"]["bonus"] = {date: 本機日期, used: [用過的種類]}；換日歸零
## ---------- 入口站（CrazyGames）的激勵廣告節制（2026-11-27）----------
## 規定：不要太常提供看廣告、沒有廣告（基本上架期間、擋廣告）時按鈕不能按了沒反應。
## 看過一次激勵廣告後 REWARDED_GAP_MS 內不再提供；確定沒有廣告可看就整個不提供
const REWARDED_GAP_MS := 120000


static func can_offer_rewarded(now_ms: int, last_ms: int, unavailable: bool) -> bool:
	if unavailable:
		return false
	return last_ms <= 0 or now_ms - last_ms >= REWARDED_GAP_MS


## 關卡結算畫面（過關「金幣 ×2」、失敗「暫存區 +1」）能不能提供看廣告（2026-11-29，CrazyGames 廣告規定）：
## - 前 REWARDED_FROM_LEVEL - 1 關是教學，新玩家先好好玩，不出現看廣告
## - 同一個關卡之間不能「插頁廣告」和「看廣告按鈕」都出現：這次離開要播插頁廣告（midgame_due）就不提供
const REWARDED_FROM_LEVEL := 3


static func level_offer_ok(level_no: int, midgame_due: bool) -> bool:
	return level_no >= REWARDED_FROM_LEVEL and not midgame_due


## 看廣告按鈕的文字：前面加 ▶ 讓玩家一眼看出要看廣告（平台規定要有影片圖示之類的提示）
static func ad_label(text: String) -> String:
	return "▶ " + text


const BONUS_KINDS := ["fish", "visitor", "expedition"]
const FISH_BONUS := 3


static func _bonus(store, date: String) -> Dictionary:
	var ads: Dictionary = store.data["ads"]
	var b = ads.get("bonus")
	if not b is Dictionary or String(b.get("date", "")) != date:
		b = {"date": date, "used": []}
		ads["bonus"] = b
	return b


## 今天用過這種廣告獎勵了嗎（只讀，不建立存檔欄位）
static func bonus_used(store, date: String, kind: String) -> bool:
	var b = store.data.get("ads", {}).get("bonus")
	return b is Dictionary and String(b.get("date", "")) == date and kind in b.get("used", [])


## 看完廣告：記下今天用過了。回傳 false = 今天已經用過（或種類不對）
static func use_bonus(store, date: String, kind: String) -> bool:
	if not kind in BONUS_KINDS or bonus_used(store, date, kind):
		return false
	_bonus(store, date)["used"].append(kind)
	return true
