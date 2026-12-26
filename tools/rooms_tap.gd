extends Node
## 滿版營地／小木屋：真的用滑鼠點每樣道具、架上的家具（--tool=rooms_tap --rooms --pixel --out=<資料夾>）
var sv: SubViewport

func _click(at: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = at
		e.global_position = at
		sv.push_input(e)
		await get_tree().process_frame

func _shot(n: String) -> void:
	var out := "."
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out = a.substr(6)
	sv.get_texture().get_image().save_png("%s/%s.png" % [out, n])

func _ready() -> void:
	SaveData.enabled = false
	AdManager.instant = true
	Leaderboard.set_online(false)
	load("res://scripts/ui/cabin_view.gd").clock_hour = 12
	var st = load("res://scripts/core/save_store.gd").new()
	st.data["online_off"] = true
	SaveData.store = st
	st.add_gold(500)
	for lv in range(1, 21):
		st.mark_cleared("a", lv, 3)
	st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
	st.data["seen_intro"].append_array(["ftue_welcome", "help_cabin", "tap_items_tip", "name_ask", "first_furniture_tip"])
	sv = SubViewport.new()
	sv.size = Vector2i(720, 1280)
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	var m: Control = load("res://scenes/main_menu.tscn").instantiate()
	sv.add_child(m)
	await get_tree().create_timer(0.6).timeout
	for area: String in ["out", "in"]:
		m.show_cabin(area)
		await get_tree().create_timer(0.5).timeout
		var n := 0
		for b: Button in m._home_scene.find_children("*", "Button", true, false):
			if not b.is_visible_in_tree():
				continue
			var hit := [false]
			var olds := b.pressed.get_connections().map(func(c: Dictionary) -> Callable: return c["callable"])
			for c: Callable in olds:
				b.pressed.disconnect(c)
			var f := func() -> void: hit[0] = true
			b.pressed.connect(f)
			var r := b.get_global_rect()
			if r.get_center().x < 700:
				await _click(r.get_center())
				n += 1
				if not hit[0]:
					print("shot 點不到 ", area, " ", r)
			b.pressed.disconnect(f)
			for c: Callable in olds:
				b.pressed.connect(c)
		print("shot ", area, " 點了 ", n, " 個")
	m.show_cabin("out")
	await get_tree().create_timer(0.5).timeout
	await _click(Vector2(68, 800))
	await get_tree().create_timer(0.5).timeout
	_shot("tap_places")
	for b: Button in m.find_children("*", "Button", true, false):  # 真的按「小木屋」過去
		if b.text == tr("小木屋") and b.has_meta("sign_key"):
			await _click(b.get_global_rect().get_center())
			break
	await get_tree().create_timer(0.5).timeout
	var g0: int = st.gold()
	await _click(Vector2(110, 1010))
	await get_tree().create_timer(0.5).timeout
	_shot("tap_buy")
	for b: Button in m.find_children("*", "Button", true, false):
		if b.text.begins_with(tr("購買")):
			await _click(b.get_global_rect().get_center())
			break
	await get_tree().create_timer(0.6).timeout
	print("shot 買了 ", st.data["cabin"], " 金幣 ", g0, " → ", st.gold())
	_shot("tap_bought")
	get_tree().quit()
