extends RefCounted
## 讀取主線關卡 JSON（levels/<a|b>/level_###.json）
## 2026-11-25：讀過的關卡和關卡數都快取起來（地圖、圖鑑一次要讀幾十關，每次重讀檔案、解析 JSON 會卡頓）。
## load_level 回傳快取的複本，呼叫端改了也不會影響快取；關卡檔在執行中被改寫時呼叫 clear_cache()。

const MAX_LEVELS := 999

static var _levels := {}
static var _counts := {}


static func path(proto: String, n: int) -> String:
	return "res://levels/%s/level_%03d.json" % [proto, n]


static func load_level(proto: String, n: int) -> Dictionary:
	var key := "%s/%d" % [proto, n]
	if not _levels.has(key):
		var p := path(proto, n)
		var d: Variant = {}
		if FileAccess.file_exists(p):
			d = JSON.parse_string(FileAccess.get_file_as_string(p))
		_levels[key] = d if d is Dictionary else {}
	var out: Dictionary = _levels[key]
	return out.duplicate(true)


static func count(proto: String) -> int:
	if not _counts.has(proto):
		var n := 0
		while n < MAX_LEVELS and FileAccess.file_exists(path(proto, n + 1)):
			n += 1
		_counts[proto] = n
	return int(_counts[proto])


static func clear_cache() -> void:
	_levels = {}
	_counts = {}
