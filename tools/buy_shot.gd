extends "res://tools/help_shot.gd"
## 買家具的那一刻（--tool=buy_shot --pixel --out=<資料夾> [--h=1600] [--ids=tarp,fence] [--wait=1 等提示出來才買]）：從木架跳出來、落地、主角走過去

func _press(m: Node, text: String) -> bool:
	for b: Button in m.find_children("*", "Button", true, false):
		if b.is_visible_in_tree() and not b.is_queued_for_deletion() and b.text.begins_with(text):
			b.pressed.emit()
			return true
	return false

func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	I18n.set_language("zh", false)
	var Items = load("res://scripts/core/cabin_items.gd")
	for id: String in _arg("ids", "mailbox,flowerbed,chair").split(","):
		var st = load("res://scripts/core/save_store.gd").new()
		SaveData.store = st
		for lv in range(1, 12):
			st.mark_cleared("a", lv, 3)
		st.data["nickname"] = "Mori"
		st.data["gold"] = 5000
		st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask", "help_cabin", "first_furniture_tip"])  # 不先標「點點看家具」：第一次買時它不能蓋住落地
		st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
		var it: Dictionary = Items.find(id)
		if it.get("area", "") in ["attic", "tree", "boat"]:  # 擴建空間要先解鎖
			st.data["gold"] = 90000
			load("res://scripts/core/products.gd").buy_with_gold(st, "exp_" + String(it["area"]))
			st.data["gold"] = 5000
		var m: Node = await _open("res://scenes/main_menu.tscn")
		m._close_dialog()
		m.show_cabin(String(it.get("area", "in")))
		await get_tree().create_timer(0.1).timeout
		var hit: Button = null
		for w: Button in m.find_children("*", "Button", true, false):
			if String(w.get_meta("ware", "")) == id and not w.is_queued_for_deletion():
				hit = w
		if _arg("wait", "") != "":
			await get_tree().create_timer(1.0).timeout
		hit.pressed.emit()
		await get_tree().create_timer(0.7).timeout
		if _arg("wait", "") != "":  # 等提示已經在畫面上才買
			for k in 40:
				if m.get_children().any(func(c: Node) -> bool: return c.has_meta("tip")):
					break
				await get_tree().create_timer(0.1).timeout
		var had: bool = m.get_children().any(func(c: Node) -> bool: return c.has_meta("tip"))
		_press(m, "購買")
		var r: Control = m._room
		var shown_early: bool = id in r.owned
		var shots := []
		for at: float in [0.15, 0.4, 0.72, 2.6]:
			while r._t < at:
				await get_tree().process_frame
			shots.append(_sv.get_texture().get_image())
		for k in shots.size():
			shots[k].save_png("%s/%s_%d.png" % [_arg("out", ""), id, k])
		var held: bool = _arg("wait", "") == "" or had
		var tips: Array = m.get_children().filter(func(c: Node) -> bool: return c.has_meta("tip"))
		print("shot ", id, " ", "OK" if st.owns(id) and id in r.owned and not shown_early and r._use.id == id and r._use.phase != "" and tips.is_empty() and held else "沒過 %s" % [[st.owns(id), id in r.owned, shown_early, r._use.id, r._use.phase, tips.size()]])
		await get_tree().create_timer(1.2).timeout
		print("shot ", id, " 看完才說別的 ", "OK" if m.get_children().any(func(c: Node) -> bool: return c.has_meta("tip")) else "沒過")
	# 還在飛就點下一件再取消：兩件都要對；還在飛就離開：不能出錯，回來要看得到
	var st2 = load("res://scripts/core/save_store.gd").new()
	SaveData.store = st2
	for lv in range(1, 12):
		st2.mark_cleared("a", lv, 3)
	st2.data["gold"] = 5000
	st2.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask", "help_cabin", "tap_items_tip", "first_furniture_tip"])
	var m2: Node = await _open("res://scenes/main_menu.tscn")
	m2._close_dialog()
	m2.show_cabin("in")
	await get_tree().create_timer(0.4).timeout
	m2._buy(Items.find("plant"))
	await get_tree().create_timer(0.15).timeout
	for w: Button in m2.find_children("*", "Button", true, false):
		if String(w.get_meta("ware", "")) == "chair" and not w.is_queued_for_deletion():
			w.pressed.emit()
			break
	await get_tree().create_timer(1.0).timeout
	_press(m2, "取消")
	await get_tree().create_timer(0.2).timeout
	print("shot 飛到一半點下一件再取消 ", "OK" if "plant" in m2._room.owned and not "chair" in m2._room.owned else "沒過 %s" % [m2._room.owned])
	m2._buy(Items.find("chair"))
	await get_tree().create_timer(0.15).timeout
	m2.show_main()
	await get_tree().create_timer(2.0).timeout
	m2.show_cabin("in")
	await get_tree().create_timer(0.4).timeout
	print("shot 飛到一半離開 ", "OK" if "chair" in m2._room.owned and st2.gold() == 5000 - 80 - 90 else "沒過")
	get_tree().quit()
