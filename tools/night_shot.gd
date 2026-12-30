extends "res://tools/help_shot.gd"
## 晚上的營地、擺滿的小木屋（--tool=night_shot --pixel --out=<資料夾> [--h=1600] [--themes=halloween,beach 只拍擺滿的小木屋換主題] [--hour=22 那幾張拍晚上]、[--only=evening 晚上的小木屋]）：家具擺滿、只有幾件、白天對照

func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	I18n.set_language("zh", false)
	var Items = load("res://scripts/core/cabin_items.gd")
	var V = load("res://scripts/ui/cabin_view.gd")
	var all := []
	var room := []
	for it: Dictionary in Items.in_area("in"):
		if int(it.get("price", 0)) > 0:
			room.append(String(it["id"]))
	for it: Dictionary in Items.in_area("out"):
		if int(it.get("price", 0)) > 0:
			all.append(String(it["id"]))
	var full: Array = room + Items.in_area("in").map(func(i: Dictionary) -> String: return String(i["id"]))
	var themes: Array = Array(_arg("themes", "").split(",", false)).map(func(t: String) -> Array: return ["room_" + t, int(_arg("hour", "12")), full, t])
	if _arg("only", "") == "evening":
		themes = [["room_new", 22, []], ["room_lamp", 22, ["lamp", "table", "chair", "bookshelf"]], ["room_fire", 22, room], ["room_day", 12, room], ["room_moved", 22, ["lamp", "table", "fireplace"]], ["room_drag", 22, ["lamp", "table", "fireplace"]]]
	for c: Array in themes if not themes.is_empty() else [["full_night", 22, all], ["few_night", 22, ["mailbox", "flowers", "tree"]], ["full_day", 12, all], ["room_buy", 12, room], ["room_all", 12, full]]:
		V.clock_hour = c[1]
		var st = load("res://scripts/core/save_store.gd").new()
		SaveData.store = st
		for lv in range(1, 12):
			st.mark_cleared("a", lv, 3)
		st.data["nickname"] = "Mori"
		st.data["gold"] = 90000
		if c.size() > 3:
			st.data["shop"]["theme"] = c[3]
		for id: String in c[2]:
			st.buy(id, 1)
		st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask", "help_cabin", "tap_items_tip", "first_furniture_tip", "drag_tip"])
		st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
		if String(c[0]) in ["room_moved", "room_drag"]:  # 燈和壁爐搬過家
			st.data["layout"] = {"in": {"lamp": [0.45, 0.1], "fireplace": [0.2, 0.0]}}
		var m: Node = await _open("res://scenes/main_menu.tscn")
		m._close_dialog()
		var t0 := Time.get_ticks_msec()
		m.show_cabin("in" if String(c[0]).begins_with("room") else "out")
		await get_tree().process_frame
		await get_tree().process_frame
		var ms := Time.get_ticks_msec() - t0
		await get_tree().create_timer(0.8).timeout
		if c[0] == "room_drag":
			m._room.edit_mode = true
			m._room.edit_item = "lamp"
			m._room.queue_redraw()
			await get_tree().create_timer(0.3).timeout
		_sv.get_texture().get_image().save_png("%s/%s.png" % [_arg("out", ""), c[0]])
		print("shot ", c[0], " ", ms, "ms")
	get_tree().quit()
