extends RefCounted
## 主線連勝與同關連敗軟保底（純資料，不依賴 Node）
## 只套用在主線（proto "a" / "h"），不影響每日挑戰、無限模式與森林探險。

const MODES := ["a", "h"]
const PITY_AT := 3


static func count(store) -> int:
	return maxi(0, int(store.data.get("win_streak", 0)))


static func on_win(store, proto: String, _level_no: int) -> int:
	if not proto in MODES:
		return count(store)
	var ws := count(store) + 1
	store.data["win_streak"] = ws
	store.data["pity"] = {"key": "", "n": 0}
	return ws


static func on_fail(store, proto: String, level_no: int) -> int:
	if not proto in MODES:
		return 0
	store.data["win_streak"] = 0
	var key := "%s:%d" % [proto, level_no]
	var p: Dictionary = store.data.get("pity", {}) if store.data.get("pity") is Dictionary else {}
	var n := (int(p.get("n", 0)) + 1) if String(p.get("key", "")) == key else 1
	store.data["pity"] = {"key": key, "n": n}
	return n


## 依目前主線連續過關送出局內開局好處
static func perks(store) -> Dictionary:
	var ws := count(store)
	return {
		"undo": 1 if ws >= 2 else 0,
		"guard": ws >= 3,
		"hint": 1 if ws >= 5 else 0,
	}


## 同一關連輸 PITY_AT 次以上，開局送免費提示 1 次
static func pity_hint(store, proto: String, level_no: int) -> bool:
	if not proto in MODES:
		return false
	var p: Dictionary = store.data.get("pity", {}) if store.data.get("pity") is Dictionary else {}
	return String(p.get("key", "")) == ("%s:%d" % [proto, level_no]) and int(p.get("n", 0)) >= PITY_AT
