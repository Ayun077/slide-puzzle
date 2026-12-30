extends "res://tools/help_shot.gd"
## 擺放家具（--tool=edit_shot --pixel --out=<資料夾> [--h=1600]）：示範的手、直接按住就選中、拖動、搬過後手不再出現

func _drag(a: Vector2, b: Vector2, hold := false) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.pressed = true
	e.position = a
	e.global_position = a
	_sv.push_input(e)
	await get_tree().process_frame
	for k in 8:
		var mm := InputEventMouseMotion.new()
		mm.button_mask = MOUSE_BUTTON_MASK_LEFT
		mm.position = a.lerp(b, (k + 1) / 8.0)
		mm.global_position = mm.position
		_sv.push_input(mm)
		await get_tree().process_frame
	if hold:
		return
	var u := InputEventMouseButton.new()
	u.button_index = MOUSE_BUTTON_LEFT
	u.position = b
	u.global_position = b
	_sv.push_input(u)
	await get_tree().process_frame

func _snap(n: String) -> void:
	_sv.get_texture().get_image().save_png("%s/%s.png" % [_arg("out", ""), n])

func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	I18n.set_language(_arg("lang", "zh"), false)
	var st = load("res://scripts/core/save_store.gd").new()
	SaveData.store = st
	for lv in range(1, 12):
		st.mark_cleared("a", lv, 3)
	st.data["nickname"] = "Mori"
	st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask", "help_cabin"])
	st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
	var m: Node = await _open("res://scenes/main_menu.tscn")
	m._close_dialog()
	m.show_cabin("out")
	await get_tree().create_timer(0.4).timeout
	m._start_layout()
	await get_tree().create_timer(0.6).timeout
	var r: Control = m._room
	r._t = 1.45
	await get_tree().process_frame
	await get_tree().process_frame
	_snap("1")
	print("shot 一進來有手 ", "OK" if r.drag_hint and r._hint_item() != "" else "沒過", " ", r._hint_item(), " ", st.data["cabin"])
	var id: String = r._hint_item()
	var c: Vector2 = r.item_rect(id).get_center()
	var t0 := Time.get_ticks_msec()
	await _tap_at(c)
	await get_tree().create_timer(0.5).timeout
	print("shot 點一下就選中 ", "OK" if m._edit_item == id and not r == m._room else "沒過", " ", Time.get_ticks_msec() - t0 - 500, " ms")
	r = m._room
	r._t = 1.45
	await get_tree().process_frame
	await get_tree().process_frame
	_snap("2")
	print("shot 只點沒搬，手還在 ", "OK" if r.drag_hint and r.layout.is_empty() else "沒過")
	await _drag(Vector2(600, 260), Vector2(600, 260))
	# 換一件：直接按住另一件就拖
	var other := "campfire" if id != "campfire" else "tent"
	var o: Vector2 = r.item_rect(other).get_center()
	await _drag(o, o + Vector2(-190, 60), true)
	await get_tree().process_frame
	_snap("3")
	var u := InputEventMouseButton.new()
	u.button_index = MOUSE_BUTTON_LEFT
	u.position = o + Vector2(-190, 60)
	u.global_position = u.position
	_sv.push_input(u)
	await get_tree().create_timer(0.5).timeout
	r = m._room
	_snap("4")
	print("shot 直接拖另一件 ", "OK" if m._edit_item == other and r.layout.has(other) and not r.layout.has(id) else "沒過", " ", r.layout)
	print("shot 搬過後手不再出現 ", "OK" if not r.drag_hint else "沒過")
	await _drag(Vector2(r.item_rect(other).get_center()), Vector2(-300, -300))
	await get_tree().create_timer(0.4).timeout
	r = m._room
	print("shot 拖到畫面外會停在邊上 ", "OK" if Rect2(Vector2.ZERO, r.size).grow(40).encloses(r.item_rect(other)) else "沒過", " ", r.item_rect(other))
	m._cabin_edit = false
	m._edit_item = ""
	m.show_cabin("out")
	await get_tree().create_timer(0.5).timeout
	_snap("5")
	print("shot 完成後人回來 ", "OK" if not m._room.people.is_empty() else "沒過")
	get_tree().quit()
