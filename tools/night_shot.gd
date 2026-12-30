extends "res://tools/help_shot.gd"
## 晚上的營地、擺滿的小木屋（--tool=night_shot --pixel --out=<資料夾> [--h=1600] [--themes=halloween,beach 只拍擺滿的小木屋換主題] [--hour=22 那幾張拍晚上]、[--only=evening 晚上的小木屋]、[--only=seat 桌上檯面上的擺飾]、[--only=areas 閣樓、樹屋、船屋]）：家具擺滿、只有幾件、白天對照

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
	if _arg("only", "") == "seat":  # 放在別件上面的擺飾：沒有底下那件、有、底下那件搬走
		var tops := ["lamp", "fest_snowglobe", "pass_aurora_jar", "dev_statue", "bottle", "exp_star_hourglass"]
		var under := ["table", "bookshelf", "fireplace"]
		themes = [["room_bare", 12, tops], ["room_seated", 12, tops + under], ["room_seatmove", 12, tops + under], ["room_bare22", 22, tops, "picnic"], ["room_dragtable", 22, tops + under], ["room_off", 22, tops + under]]
	if _arg("only", "") == "areas":  # 閣樓、樹屋、船屋：晚上空的、晚上擺滿、白天
		themes = []
		for a: String in ["attic", "tree", "boat"]:
			var its: Array = Items.in_area(a).map(func(i: Dictionary) -> String: return String(i["id"]))
			themes.append_array([[a + "_new", 22, []], [a + "_full", 22, its], [a + "_day", 12, its]])
		themes.append(["boat_moved", 22, ["boatlamp", "rodrack"]])
	if _arg("only", "") == "sky":  # 閣樓天窗：晴、雨、雪、看流星、晚上、夜晚主題、下雨主題
		themes = [["attic_sun", 12, ["telescope"]], ["attic_rain", 12, []], ["attic_snow", 12, []], ["attic_star", 12, ["telescope"]], ["attic_night", 22, []], ["attic_summer", 12, [], "summer"], ["attic_rainy", 12, [], "rainy"], ["attic_xmas", 12, [], "xmas"]]
	if _arg("only", "") == "attic":  # 閣樓：坐搖椅、收藏品搬滿九格
		var got := ["telescope", "trunk", "rocking"]
		var legends: Array = Items.ITEMS.map(func(i: Dictionary) -> String: return String(i["id"])).filter(func(i: String) -> bool: return Items.can_visit(i, "attic"))
		themes = [["attic_sit", 12, got], ["attic_guests", 12, got + legends], ["attic_guests22", 22, got + legends]]
	if _arg("only", "") == "boat":  # 船屋：空的、買齊、收藏品搬滿
		var gear := ["rowboat", "rodrack", "boatlamp"]
		var legends2: Array = Items.ITEMS.map(func(i: Dictionary) -> String: return String(i["id"])).filter(func(i: String) -> bool: return Items.can_visit(i, "boat"))
		themes = [["boat_new", 12, []], ["boat_new22", 22, []], ["boat_day", 12, gear], ["boat_full", 22, gear], ["boat_guests", 12, gear + legends2]]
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
		if _arg("only", "") in ["areas", "sky", "attic", "boat"]:
			for x: String in ["exp_attic", "exp_tree", "exp_boat"]:
				load("res://scripts/core/products.gd").buy_with_gold(st, x)
			st.data["gold"] = 90000
		for id: String in c[2]:
			st.buy(id, 1)
		st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask", "help_cabin", "tap_items_tip", "first_furniture_tip", "drag_tip"])
		st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
		if String(c[0]) in ["room_moved", "room_drag"]:  # 燈和壁爐搬過家
			st.data["layout"] = {"in": {"lamp": [0.45, 0.1], "fireplace": [0.2, 0.0]}}
		if c[0] == "boat_moved":
			st.data["layout"] = {"boat": {"boatlamp": [-0.25, 0.0]}}
		if c[0] in ["room_seatmove", "room_dragtable"]:
			st.data["layout"] = {"in": {"table": [0.4, 0.08], "bookshelf": [0.12, 0.05], "fireplace": [0.2, 0.0]}}
		if String(c[0]).contains("_guests"):
			var to := String(c[0]).get_slice("_", 0)
			for id: String in c[2]:
				if Items.can_visit(id, to):
					Items.move_to(st, id, to)
		var m: Node = await _open("res://scenes/main_menu.tscn")
		m._close_dialog()
		var t0 := Time.get_ticks_msec()
		m.show_cabin(String(c[0]).get_slice("_", 0) if String(c[0]).get_slice("_", 0) in ["attic", "tree", "boat"] else "in" if String(c[0]).begins_with("room") else "out")
		await get_tree().process_frame
		await get_tree().process_frame
		var ms := Time.get_ticks_msec() - t0
		await get_tree().create_timer(0.8).timeout
		if String(c[0]) in ["attic_sun", "attic_rain", "attic_snow", "attic_star"]:
			m._room.weather = String(c[0]).trim_prefix("attic_").replace("star", "sun")
			if c[0] == "attic_star":
				m._room.react("telescope") if m._room.has_method("react") else m._room._react.set("telescope", m._room._t)
			await get_tree().create_timer(0.3).timeout
		if c[0] == "attic_sit":  # 坐搖椅
			m._room._use.start(m._room, "rocking")
			await get_tree().create_timer(4.0).timeout
		if c[0] == "room_off":
			m._room.lights_off = {"lamp": true}
			m._room.queue_redraw()
			await get_tree().create_timer(0.3).timeout
		if c[0] in ["room_drag", "room_dragtable"]:
			m._room.edit_mode = true
			m._room.edit_item = "lamp" if c[0] == "room_drag" else "table"
			m._room.queue_redraw()
			await get_tree().create_timer(0.3).timeout
		if String(c[0]).begins_with("room") and int(c[1]) == 12:  # 點擊框的腳底要跟畫出來的對上
			for id: String in m._room.owned:
				var pic: Dictionary = m._room.picture(id) if m._room.here(id) and not id in m._room.GLOWS and id != "window" else {}  # 窗戶的圖連地上的光一起
				if not pic.is_empty():
					var gap: float = m._room.item_rect(id).end.y - (pic["rect"] as Rect2).end.y
					if absf(gap) > 14.0:
						print("shot ", c[0], " 沒對上 ", id, " ", roundi(gap))
		_sv.get_texture().get_image().save_png("%s/%s.png" % [_arg("out", ""), c[0]])
		print("shot ", c[0], " ", ms, "ms")
	get_tree().quit()
