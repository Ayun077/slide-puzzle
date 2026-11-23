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
