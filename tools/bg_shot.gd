extends "res://tools/result_shot.gd"
## 關卡背景提案截圖：--tool=bg_shot --pixel --out=<資料夾>
func _ready() -> void:
	SaveData.enabled = false
	AdManager.instant = true
	var Bg = load("res://scripts/ui/level_bg.gd")
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			_out = a.substr(6).trim_suffix("/") + "/"
	DirAccess.make_dir_recursive_absolute(_out)
	get_window().mode = Window.MODE_WINDOWED
	get_window().position = Vector2i(-6000, 0)
	I18n.set_language("zh", false)
	SaveData.store = load("res://scripts/core/save_store.gd").new()
	for k: String in load("res://scripts/ui/game_a.gd").INTROS:
		SaveData.store.data["seen_intro"].append(k)
	SaveData.store.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
	for lv: int in [8, 18, 28, 38, 48, 58, 68, 78, 88, 98, 20]:
		for k: String in ["", "A", "B", "C"]:
			Bg.kind = k
			var g: Node = await _open("res://scenes/game_a.tscn", lv)
			if g._overlay:
				g._close_overlay()
			for b in (g.level["solution"] as Array).slice(0, 4):
				g.view.tapped.emit(int(b))
				await _wait(0.5)
			await _wait(0.6)
			await _shot("%s_%d" % ["old" if k == "" else k.to_lower(), lv])
	print("完成")
	get_tree().quit()
