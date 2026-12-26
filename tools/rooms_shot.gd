extends Node
## 滿版營地各空間的截圖：--tool=rooms_shot --pixel --out=<資料夾> --only=out,in… --lang=zh
const CabinView = preload("res://scripts/ui/cabin_view.gd")

func _arg(k: String, d: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.substr(k.length() + 3)
	return d

func _ready() -> void:
	if get_tree().root.has_meta("rooms_shot"):
		return
	get_tree().root.set_meta("rooms_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	CabinView.clock_hour = 12
	TranslationServer.set_locale({"zh": "zh_TW", "cn": "zh_CN"}.get(_arg("lang", "zh"), _arg("lang", "zh")))
	var st = load("res://scripts/core/save_store.gd").new()
	st.data["online_off"] = true
	SaveData.store = st
	for lv in range(1, 101):
		st.mark_cleared("a", lv, 3)
	st.data["gold"] = 1500
	st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
	st.data["seen_intro"].append_array(["ftue_welcome", "help_cabin", "help_garden", "tap_items_tip", "name_ask", "first_furniture_tip", "unlock_character"])
	if _arg("new", "") == "":
		st.data["cabin"].append_array(["pond", "mailbox", "bed", "fireplace", "lamp"])
	var P = load("res://scripts/core/products.gd")
	st.add_gold(90000)
	for id in ["exp_attic", "exp_tree", "exp_boat", String(P.THEMES[0]["id"]), String(P.THEMES[1]["id"])]:
		P.buy_with_gold(st, id)
	st.data["gold"] = 1500
	var sv := SubViewport.new()
	sv.size = Vector2i(720, int(_arg("h", "1280")))
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	var m: Control = load("res://scenes/main_menu.tscn").instantiate()
	sv.add_child(m)
	await get_tree().create_timer(0.5).timeout
	for c: String in _arg("only", "out,in,garden,attic,tree,boat,lake,peak,pier,edit,theme,places,fest").split(","):
		for o: Node in m.get_children():
			if o is ColorRect:
				o.queue_free()
		m._cabin_edit = false
		m._edit_item = ""
		m.show_cabin(c if c in ["out", "in", "garden", "attic", "tree", "boat", "lake", "peak", "pier"] else ("in" if c == "edit" else "out"))
		var R: RefCounted = load("res://scripts/ui/camp_rooms.gd").new(m)
		R._area = "out"
		match c:
			"edit":
				m._start_layout()
				m._edit_item = "rug"
				m.show_cabin("in")
			"theme":
				P.equip(st, String(P.THEMES[0]["id"]))
				m.show_cabin("out")
				R._themes()
			"places":
				R._places()
			"fest":
				var its: Array = load("res://scripts/core/cabin_items.gd").in_area("out").filter(func(i: Dictionary) -> bool: return load("res://scripts/core/cabin_items.gd").source(i) == "fish")
				R._ask_buy(its[0])
		await get_tree().create_timer(0.9).timeout
		sv.get_texture().get_image().save_png("%s/%s_%s.png" % [_arg("out", "."), _arg("lang", "zh"), c])
	print("shot 完成")
	get_tree().quit()
