extends RefCounted
## 高光時刻 Google Play 星星鼓勵引導（純資料，不依賴 Node）
## 只在主線打倒第 1 章頭目（第 10 關）、蓋好地標或第 25 關時跳出，終生最多 MAX_ASKS 次。

const MAX_ASKS := 2


static func should_ask(store, proto: String, level_no: int, landmark_built: bool, date: String) -> bool:
	if proto != "a":
		return false
	var rv: Dictionary = store.data.get("review", {}) if store.data.get("review") is Dictionary else {}
	if bool(rv.get("done", false)) or int(rv.get("asked", 0)) >= MAX_ASKS:
		return false
	if String(rv.get("last", "")) == date:
		return false
	return level_no == 10 or landmark_built or level_no == 25


static func mark_asked(store, date: String) -> void:
	var rv: Dictionary = store.data.get("review", {}) if store.data.get("review") is Dictionary else {}
	rv["asked"] = int(rv.get("asked", 0)) + 1
	rv["last"] = date
	store.data["review"] = rv


static func mark_done(store) -> void:
	var rv: Dictionary = store.data.get("review", {}) if store.data.get("review") is Dictionary else {}
	rv["done"] = true
	store.data["review"] = rv
