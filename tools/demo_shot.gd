extends Node
## 道具示範截圖：--tool=demo_shot --pixel --out=<資料夾> [--lang=es] [--h=1280] [--fps=10]
## 每樣道具整段拍成 <道具>_NN.png
func _arg(k: String, d: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.substr(k.length() + 3)
	return d

func _ready() -> void:
	if get_tree().root.has_meta("demo_shot"):
		return
	get_tree().root.set_meta("demo_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	TranslationServer.set_locale(_arg("lang", "zh_TW"))
	var st = load("res://scripts/core/save_store.gd").new()
	st.data["online_off"] = true
	SaveData.store = st
	for lv in range(1, 41):
		st.mark_cleared("a", lv, 3)
	st.data["seen_intro"].append_array(["ftue_welcome", "help_cabin", "help_store", "name_ask"])
	st.add_gold(9000)
	var sv := SubViewport.new()
	sv.size = Vector2i(720, int(_arg("h", "1280")))
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	var m: Control = load("res://scenes/main_menu.tscn").instantiate()
	sv.add_child(m)
	await get_tree().create_timer(0.4).timeout
	load("res://scripts/ui/store_page.gd").tab = "items"
	m.show_store()
	await get_tree().create_timer(0.4).timeout
	var Demo = load("res://scripts/ui/item_demo.gd")
	var P = load("res://scripts/core/products.gd")
	for p: Dictionary in P.GOLD_ITEMS:
		var it := String(p["item"])
		m._home_scene.get_meta("page")._ask(p, "item")
		await get_tree().create_timer(0.5).timeout
		var d: Control = m._store_page._dlg.find_children("*", "Control", true, false).filter(func(c: Node) -> bool: return c.get_script() == Demo)[0]
		var fps := float(_arg("fps", "10"))
		for k in int(float(Demo.LOOP[it]) * fps):
			d.at = k / fps
			await get_tree().process_frame
			await RenderingServer.frame_post_draw
			sv.get_texture().get_image().save_png("%s/%s_%02d.png" % [_arg("out", "."), it, k])
		m._store_page._close_dialog()
	print("shot 完成")
	get_tree().quit()
