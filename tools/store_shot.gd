extends Node
## 商店截圖：--tool=store_shot --pixel --out=<資料夾> [--lang=es] [--h=1600] [--gold=9000] [--only=items,pets,cabin,looks,music]
## 每個分類拍一張、點第一樣商品再拍一張
func _arg(k: String, d: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.substr(k.length() + 3)
	return d

func _ready() -> void:
	if get_tree().root.has_meta("store_shot"):
		return
	get_tree().root.set_meta("store_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	TranslationServer.set_locale(_arg("lang", "zh_TW"))
	var st = load("res://scripts/core/save_store.gd").new()
	st.data["online_off"] = true
	SaveData.store = st
	for lv in range(1, 41):
		st.mark_cleared("a", lv, 3)
	st.data["seen_intro"].append_array(["ftue_welcome", "help_cabin", "help_store", "name_ask"])
	st.add_gold(int(_arg("gold", "9000")))
	var sv := SubViewport.new()
	sv.size = Vector2i(720, int(_arg("h", "1280")))
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	var m: Control = load("res://scenes/main_menu.tscn").instantiate()
	sv.add_child(m)
	await get_tree().create_timer(0.4).timeout
	var Page = load("res://scripts/ui/store_page.gd")
	for t: String in _arg("only", "items,pets,cabin,looks,music").split(","):
		Page.tab = t
		m.show_store()
		await get_tree().create_timer(0.8).timeout
		sv.get_texture().get_image().save_png("%s/%s_%s.png" % [_arg("out", "."), _arg("lang", "zh_TW"), t])
		for b: Button in m._home_scene.find_children("*", "Button", true, false):
			if b.has_meta("ware"):
				b.pressed.emit()
				break
		await get_tree().create_timer(0.7).timeout
		sv.get_texture().get_image().save_png("%s/%s_%s2.png" % [_arg("out", "."), _arg("lang", "zh_TW"), t])
		m._store_page._close_dialog()
	print("shot 完成")
	get_tree().quit()
