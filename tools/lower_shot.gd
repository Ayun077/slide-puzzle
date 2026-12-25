extends Node
## 主頁下半部比較截圖（2026-12-25）：--tool=lower_shot --pixel --out=<資料夾> [--looks=old,a,b] [--cases=…] [--langs=zh] [--h=1280]
## 情況：關數:日期:時刻[:主題]。用假的存檔，不動真正的存檔。
var _sv: SubViewport


func _arg(key: String, def: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + key + "="):
			return a.substr(key.length() + 3)
	return def


func _ready() -> void:
	SaveData.enabled = false
	var HG = load("res://scripts/ui/home_ground.gd")
	for lang in _arg("langs", "zh").split(","):
		I18n.set_language(lang, false)
		for case in _arg("cases", "60:2026-12-25:12,60:2026-12-28:12,2:2026-12-28:12,60:2026-12-25:21").split(","):
			var c := String(case).split(":")
			load("res://scripts/ui/cabin_view.gd").clock_hour = int(c[2])
			for lk in _arg("looks", "old,a,b").split(","):
				HG.look = "" if lk == "old" else lk
				var st = load("res://scripts/core/save_store.gd").new()
				for lv in range(1, int(c[0]) + 1):
					st.mark_cleared("a", lv, 3)
				st.data["seen_intro"].append("ftue_welcome")
				st.data["seen_intro"].append("name_ask")
				st.data["shop"]["theme"] = String(c[3]) if c.size() > 3 else ""  # 第四格：主頁主題
				SaveData.store = st
				if _sv:
					_sv.queue_free()
					await get_tree().process_frame
				_sv = SubViewport.new()
				_sv.size = Vector2i(720, int(_arg("h", "1280")))
				_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
				add_child(_sv)
				var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
				_sv.add_child(menu)
				await get_tree().process_frame
				menu.adventure.date_override = c[1]
				menu.show_main()
				for i in 14:
					await get_tree().process_frame
				var nm := "%s_%s_%s_%s_%s" % [lk, lang, c[0], c[1].substr(8), c[2] + ("_" + c[3] if c.size() > 3 else "")]
				_sv.get_texture().get_image().save_png(_arg("out", "") + "/" + nm + ".png")
				print("shot ", nm)
				if "--tap" in OS.get_cmdline_user_args() and lk != "old":
					await _tap_all(menu, nm)
	get_tree().quit()


## 每個東西都用滑鼠點一次中心，看有沒有真的離開主頁（或開始關卡）
func _tap_all(menu: Node, nm: String) -> void:
	var spots := []
	for b: Button in menu._home_scene.find_children("*", "Button", true, false):
		if b.get_global_rect().position.y > 600:
			spots.append(b.get_global_rect())
	for r: Rect2 in spots:
		var hit := []
		for b: Button in menu._home_scene.find_children("*", "Button", true, false):
			if b.get_global_rect().is_equal_approx(r):
				for c in b.pressed.get_connections():
					b.pressed.disconnect(c["callable"])
				b.pressed.connect(func() -> void: hit.append(1))
		var at := r.position + Vector2(r.size.x * 0.5, 12)
		for down in [true, false]:
			var e := InputEventMouseButton.new()
			e.button_index = MOUSE_BUTTON_LEFT
			e.pressed = down
			e.position = at
			e.global_position = at
			_sv.push_input(e)
			await get_tree().process_frame
		print("shot tap ", nm, " ", r.position, " ", "OK" if hit.size() == 1 else "NG", " 在畫面內" if Rect2(0, 0, 720, _sv.size.y - 112).encloses(r) else " 超出")
