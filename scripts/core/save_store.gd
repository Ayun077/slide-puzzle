extends RefCounted
## 存檔資料（純資料，可在無畫面測試中做讀寫往返）

const VERSION := 1
const START_UNDO := 3  # 新玩家贈送的撤銷次數

var data := {}


func _init() -> void:
	data = defaults()


static func defaults() -> Dictionary:
	return {
		"version": VERSION,
		"gold": 0,
		"cleared": {"a": [], "b": []},  # 已過關的關卡編號
		"best": {"a": {}, "b": {}},      # 關卡編號(字串) -> 最佳成績
		"items": {"undo": START_UNDO},    # 道具數量
		"settings": {"sound": true, "vibration": true},
	}


func is_cleared(proto: String, level: int) -> bool:
	return level in data["cleared"][proto]


func mark_cleared(proto: String, level: int, result: int = 0) -> void:
	var arr: Array = data["cleared"][proto]
	if not level in arr:
		arr.append(level)
		arr.sort()
	var best: Dictionary = data["best"][proto]
	var key := str(level)
	if not best.has(key) or result > int(best[key]):
		best[key] = result


func item_count(item: String) -> int:
	return int(data["items"].get(item, 0))


func add_item(item: String, n: int = 1) -> void:
	data["items"][item] = item_count(item) + n


## 用掉一個道具；沒有就回傳 false
func use_item(item: String) -> bool:
	if item_count(item) <= 0:
		return false
	data["items"][item] = item_count(item) - 1
	return true


func to_json() -> String:
	return JSON.stringify(data)


func from_json(text: String) -> bool:
	var d = JSON.parse_string(text)
	if not d is Dictionary:
		return false
	var base := defaults()
	for k in base:
		if d.has(k):
			base[k] = d[k]
	# JSON 讀回來的數字都是 float，整數值轉回 int
	base = _intify(base)
	for p in ["a", "b"]:
		if not base["cleared"].has(p):
			base["cleared"][p] = []
		if not base["best"].has(p):
			base["best"][p] = {}
	if not base["items"] is Dictionary:
		base["items"] = {"undo": START_UNDO}
	data = base
	return true


static func _intify(v: Variant) -> Variant:
	if v is float and is_equal_approx(v, roundf(v)) and absf(v) < 9.0e15:
		return int(v)
	if v is Dictionary:
		var out := {}
		for k in v:
			out[k] = _intify(v[k])
		return out
	if v is Array:
		var out := []
		for x in v:
			out.append(_intify(x))
		return out
	return v


func save_to(path: String) -> bool:
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(to_json())
	f.close()
	return true


func load_from(path: String) -> bool:
	if not FileAccess.file_exists(path):
		return false
	return from_json(FileAccess.get_file_as_string(path))
