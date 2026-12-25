extends Node
## 新手見面禮截圖（2026-12-26）：--tool=gift_shot --pixel --out=<資料夾> --tag=new [--cases=1:12,2:12] [--langs=zh] [--h=1280] [--box 改點禮物盒]
## 情況：第幾天:幾點。用假的存檔，不動真正的存檔。
var _sv: SubViewport


func _arg(key: String, def: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + key + "="):
			return a.substr(key.length() + 3)
	return def


func _shot(nm: String) -> void:
	_sv.get_texture().get_image().save_png("%s/%s_%s.png" % [_arg("out", ""), _arg("tag", "new"), nm])
	print("shot ", nm)


func _ready() -> void:
	SaveData.enabled = false
	for lang in _arg("langs", "zh").split(","):
		I18n.set_language(lang, false)
		for case in _arg("cases", "1:12,2:12,3:12,1:21").split(","):
			var c := String(case).split(":")
			load("res://scripts/ui/cabin_view.gd").clock_hour = int(c[1])
			var st = load("res://scripts/core/save_store.gd").new()
			for lv in range(1, 3 + int(c[0]) * 3):
				st.mark_cleared("a", lv, 3)
			st.data["seen_intro"].append_array(["ftue_welcome", "name_ask"])
			for i in int(c[0]) - 1:
				st.data["welcome_gift"].append("2026-01-0%d" % (i + 1))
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
			menu.adventure.date_override = "2026-12-28"
			menu.show_main()
			for i in 8:
				await get_tree().process_frame
			menu._show_welcome_gift()
			await get_tree().create_timer(0.8).timeout
			var nm := "%s_%s_%s" % [lang, c[0], c[1]]
			_shot(nm)
			if lang == "zh" and c[1] == "12":  # 真的按一次「領取」
				var before := int(st.data["gold"])
				var bs: Array = menu._dialog.find_children("*", "Button", true, false)
				var at: Vector2 = bs[0 if "--box" in OS.get_cmdline_user_args() else bs.size() - 1].get_global_rect().get_center()
				for down in [true, false]:
					var e := InputEventMouseButton.new()
					e.button_index = MOUSE_BUTTON_LEFT
					e.pressed = down
					e.position = at
					e.global_position = at
					_sv.push_input(e)
					await get_tree().process_frame
				await get_tree().create_timer(0.7).timeout
				print("shot 領取 第", c[0], "天 金幣 ", before, "→", st.data["gold"], " 道具 ", st.data["items"], " 兔子 ", "pet_rabbit" in st.data["shop"].get("pets", []))
				_shot(nm + "_got")
	get_tree().quit()
