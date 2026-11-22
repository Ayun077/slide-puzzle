extends RefCounted
## 讀取主線關卡 JSON（levels/<a|b>/level_###.json）

const MAX_LEVELS := 999


static func path(proto: String, n: int) -> String:
	return "res://levels/%s/level_%03d.json" % [proto, n]


static func load_level(proto: String, n: int) -> Dictionary:
	var p := path(proto, n)
	if not FileAccess.file_exists(p):
		return {}
	var d = JSON.parse_string(FileAccess.get_file_as_string(p))
	return d if d is Dictionary else {}


static func count(proto: String) -> int:
	var n := 0
	while n < MAX_LEVELS and FileAccess.file_exists(path(proto, n + 1)):
		n += 1
	return n
