extends Node
## 屋頂比較截圖（2026-12-26）：--tool=roof_shot --pixel --out=<資料夾> --kind=0|1|2 [--only=grass,snow,night,gift,help]
## 用假的存檔，不動真正的存檔。
var _sv: SubViewport


func _arg(key: String, def: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + key + "="):
			return a.substr(key.length() + 3)
	return def


func _ready() -> void:
	SaveData.enabled = false
	I18n.set_language("zh", false)
	load("res://scripts/ui/roof.gd").kind = int(_arg("kind", "0"))
	for it in _arg("only", "grass,snow,night,gift,help").split(","):
		load("res://scripts/ui/cabin_view.gd").clock_hour = 21 if it == "night" else 12
		var st = load("res://scripts/core/save_store.gd").new()
		for lv in range(1, 5 if it == "gift" else 31):
			st.mark_cleared("a", lv, 3)
		st.data["seen_intro"].append_array(["ftue_welcome", "name_ask"])
		st.data["settings"]["seasons"] = it == "snow"  # 關掉季節才是沒下雪的草地
		SaveData.store = st
		if _sv:
			_sv.queue_free()
			await get_tree().process_frame
		_sv = SubViewport.new()
		_sv.size = Vector2i(720, 1280)
		_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		add_child(_sv)
		var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
		_sv.add_child(menu)
		await get_tree().process_frame
		menu.adventure.date_override = "2026-12-28"
		menu.show_main()
		if it == "gift":
			menu._show_welcome_gift()
		elif it == "help":
			menu._show_help_card("map", menu._close_dialog)
		await get_tree().create_timer(0.8).timeout
		_sv.get_texture().get_image().save_png("%s/r%s_%s.png" % [_arg("out", ""), _arg("kind", "0"), it])
		print("shot ", _arg("kind", "0"), " ", it)
	get_tree().quit()
