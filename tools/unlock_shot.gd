extends "res://tools/help_shot.gd"
## 解鎖新功能的指引：--tool=unlock_shot --pixel --out=<資料夾> [--langs=zh] [--h=1600]（要換掉 APPDATA）
## 檢查：指著對的分頁、字沒超出；點牌子會進去、點分頁會進去、點別處只收掉；進去之後才講那一句話。

func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	for lang in _arg("langs", "zh").split(","):
		I18n.set_language(lang, false)
		for c: Array in [["cabin", 1, "card"], ["store", 3, "card"], ["cabin", 1, "tab"], ["store", 3, "away"]]:
			var st = load("res://scripts/core/save_store.gd").new()
			SaveData.store = st
			for lv in range(1, int(c[1]) + 1):
				st.mark_cleared("a", lv, 3)
			st.data["nickname"] = "Mori"
			st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
			if c[0] == "store":
				st.data["seen_intro"].append("unlock_cabin")
			var m: Node = await _open("res://scenes/main_menu.tscn")
			m._close_dialog()
			SaveData.enabled = true
			m._guide = {"popup": c[0], "dots": []}
			m._show_unlock_guide()
			SaveData.enabled = false
			await get_tree().create_timer(1.45).timeout
			var d: Control = m._dialog
			var ok: bool = is_instance_valid(d) and "_card" in d and is_instance_valid(d._card)
			var note := ""
			if ok:
				var r: Rect2 = d._card.get_global_rect()
				if not Rect2(Vector2.ZERO, _sv.size).encloses(r):
					note += " 超出"
				if String(d._tab.get_meta("tab")) != {"cabin": "camp", "store": "store"}[c[0]]:
					note += " 指錯分頁"
				_sv.get_texture().get_image().save_png("%s/%s_%s_%s.png" % [_arg("out", ""), lang, c[0], c[2]])
				SaveData.enabled = true
				await _tap_at({"card": r.get_center(), "tab": d._tab.get_global_rect().get_center(), "away": Vector2(360, 160)}[c[2]])
				await get_tree().create_timer(1.0).timeout
				SaveData.enabled = false
				var said: bool = is_instance_valid(m._dialog) and "_more" in m._dialog and m._dialog._more != null
				note += (" 進去了，也講了那句話" if said else " 沒過：沒進去") if c[2] != "away" else (" 只收掉" if not is_instance_valid(m._dialog) and m.get_tree().get_nodes_in_group("next_unlock").all(func(n: Node) -> bool: return n.visible) else " 沒過：沒收掉")
			print("shot ", lang, " ", c[0], " ", c[2], " ", "OK" if ok else "沒開", note)
	# 先自己走進營地，回主頁不能再說「新功能：營地」；兩條提示不能疊在一起
	var st2 = load("res://scripts/core/save_store.gd").new()
	SaveData.store = st2
	st2.mark_cleared("a", 1, 3)
	st2.data["nickname"] = "Mori"
	st2.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
	var m2: Node = await _open("res://scenes/main_menu.tscn")
	m2._close_dialog()
	SaveData.enabled = true
	m2.show_cabin("out")
	await get_tree().create_timer(0.3).timeout
	m2._close_dialog()
	m2.show_main()
	await get_tree().create_timer(0.5).timeout
	SaveData.enabled = false
	print("shot 先去過營地 ", "OK 不再指" if not (is_instance_valid(m2._dialog) and "_tab" in m2._dialog and m2._dialog._tab != null) else "沒過：還在指")
	# 營地第一次進去最多同時跳三條（金幣夠了、長出東西、點點看家具）：一條排一條
	await get_tree().create_timer(2.6).timeout
	m2._close_dialog()
	st2.data["gold"] = 777
	st2.data["growth_seen"] = []
	SaveData.enabled = true
	m2.show_cabin("out")
	SaveData.enabled = false
	await get_tree().create_timer(0.6).timeout
	m2._close_dialog()
	await get_tree().process_frame
	await get_tree().process_frame
	var ts: Array = m2.get_children().filter(func(c: Node) -> bool: return c.has_meta("toast") and not c.is_queued_for_deletion())
	var over := false
	for a in ts.size():
		for b in a:
			over = over or ts[a].get_rect().intersects(ts[b].get_rect())
	print("shot 三條提示 ", "OK 沒疊" if ts.size() == 3 and not over else "沒過 %d" % ts.size())
	_sv.get_texture().get_image().save_png("%s/toast.png" % _arg("out", ""))
	get_tree().quit()
