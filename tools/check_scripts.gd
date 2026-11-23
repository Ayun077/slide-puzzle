extends Node
## 載入 scripts/ 底下所有 .gd，找出語法錯誤（開發用）
##   godot --headless --path . res://tools/check_scripts.tscn（要用場景跑，自動載入才在）

func _ready() -> void:
	var bad := 0
	var stack := ["res://scripts"]
	while not stack.is_empty():
		var d: String = stack.pop_back()
		for sub in DirAccess.get_directories_at(d):
			stack.append(d + "/" + sub)
		for f in DirAccess.get_files_at(d):
			if f.ends_with(".gd"):
				var s = load(d + "/" + f)
				if s == null or not s.can_instantiate():
					print("✗ ", d + "/" + f)
					bad += 1
	print("檢查完成，錯誤 ", bad)
	get_tree().quit(1 if bad > 0 else 0)
