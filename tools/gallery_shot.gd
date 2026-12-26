extends Node
## 收藏頁截圖與點擊：--tool=gallery_shot --pixel --out=<資料夾> [--lang=es] [--h=1600] [--lv=40]
var _sv: SubViewport
var _bad := 0

func _arg(k: String, d: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.substr(k.length() + 3)
	return d

func _ok(n: String, v: bool, more = "") -> void:
	_bad += int(not v)
	print("shot ", "過 " if v else "沒過 ", n, " ", more)

func _wait(t: float) -> void:
	await get_tree().create_timer(t).timeout

func _mouse(at: Vector2, down: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.pressed = down
	e.position = at
	e.global_position = at
	_sv.push_input(e)
	await get_tree().process_frame

func _tap(m: Control, meta: String, v) -> void:
	for b: Button in m._home_scene.find_children("*", "Button", true, false):
		if b.has_meta(meta) and b.get_meta(meta) == v:
			await _mouse(b.get_global_rect().get_center(), true)
			await _mouse(b.get_global_rect().get_center(), false)
			await _wait(0.6)
			return
	_ok("找得到 %s" % [v], false)

func _save(n: String) -> void:
	_sv.get_texture().get_image().save_png("%s/%s_%s.png" % [_arg("out", "."), _arg("lang", "zh_TW"), n])

func _open(m: Control) -> bool:
	return is_instance_valid(m._dialog) and not m._dialog.is_queued_for_deletion()

func _ready() -> void:
	if get_tree().root.has_meta("gallery_shot"):
		return
	get_tree().root.set_meta("gallery_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	TranslationServer.set_locale(_arg("lang", "zh_TW"))
	var st = load("res://scripts/core/save_store.gd").new()
	st.data["online_off"] = true
	SaveData.store = st
	for lv in range(1, int(_arg("lv", "40")) + 1):
		st.mark_cleared("a", lv, 3 if lv % 7 else 2)
	st.data["seen_intro"].append_array(["ftue_welcome", "help_gallery", "name_ask"])
	SaveData.check_stickers()
	_sv = SubViewport.new()
	_sv.size = Vector2i(720, int(_arg("h", "1280")))
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	var m: Control = load("res://scenes/main_menu.tscn").instantiate()
	_sv.add_child(m)
	await _wait(0.4)
	var G = load("res://scripts/ui/gallery_scene.gd")
	var t0 := Time.get_ticks_msec()
	m.show_gallery()
	var t1 := Time.get_ticks_msec()
	m.show_gallery()
	print("shot 開頁毫秒：第一次 ", t1 - t0, "、第二次 ", Time.get_ticks_msec() - t1)
	await _wait(0.6)
	_save("1room")
	var k: int = G._room
	await _tap(m, "go", 1)
	_ok("右箭頭換下一個系列", G._room == posmod(k + 1, G._rooms.size()))
	await _tap(m, "go", -1)
	_ok("左箭頭換回來", G._room == k)
	for x: Array in [["空白牆", 560.0, 160.0, 0.0], ["畫上", 560.0, 160.0, 1.0], ["同一張畫裡", 300.0, 180.0, 1.0]]:
		var was: int = G._room
		var y := 0.0
		for b: Button in m._home_scene.find_children("*", "Button", true, false):
			if b.has_meta("pic"):
				y = maxf(y, b.get_global_rect().end.y if x[3] == 0.0 else 0.0)
				if x[3] == 1.0 and (y == 0.0 or b.get_global_rect().get_center().y < y):
					y = b.get_global_rect().get_center().y
		y += 4.0 if x[3] == 0.0 else 0.0
		await _mouse(Vector2(x[1], y), true)
		await _mouse(Vector2(x[2], y), false)
		await _wait(0.5)
		_ok("往左滑（%s）" % x[0], G._room == posmod(was + 1, G._rooms.size()) and not _open(m))
	await _tap(m, "pic", int(G._rooms[G._room][1][0][0]))
	_ok("點畫會放大", _open(m))
	_save("2look")
	await _mouse(Vector2(20, 20), true)
	await _mouse(Vector2(20, 20), false)
	await _wait(0.4)
	_ok("點旁邊關掉", not _open(m))
	await _tap(m, "thing", "stickers")
	_ok("貼紙簿打得開", _open(m))
	_save("3stickers")
	for b: Button in m._dialog.find_children("*", "Button", true, false).slice(0, 1):
		var at := b.get_global_rect().get_center()
		await _mouse(at, true)
		await _mouse(at, false)
	await _wait(0.4)
	_ok("點貼紙不會關掉簿子", _open(m))
	_save("3tip")
	m._close_dialog()
	await _wait(0.3)
	for i in G._rooms.size():  # 畫最多、還沒集滿的系列
		if G._rooms[i][1].size() > G._rooms[G._room][1].size():
			G._room = i
	for e: Array in G._rooms[G._room][1].slice(0, 7):
		st.mark_cleared("a", int(e[0]), 3)
	m.show_gallery()
	await _wait(0.5)
	_save("6most")
	await _tap(m, "thing", "gift")
	_ok("還沒集滿：看得到獎品、沒領走", _open(m) and st.data.get("series_claimed", []).is_empty())
	_save("4gift")
	m._close_dialog()
	await _wait(0.3)
	for e: Array in G._rooms[0][1]:
		st.mark_cleared("a", int(e[0]), 3)
	G._room = -1
	m.show_gallery()
	await _wait(0.5)
	_ok("進來先到有獎品可以領的系列", G._room == 0)
	_save("5ready")
	await _tap(m, "thing", "gift")
	_ok("領獎品", st.series_claimed("food_3star") and load("res://scripts/core/products.gd").owns(st, "cookie"))
	await _wait(1.8)
	_save("7claimed")
	await _tap(m, "thing", "items")
	_ok("物品圖鑑打得開", not is_instance_valid(m._home_scene) or m._home_scene.is_queued_for_deletion())
	print("shot ", "全部過" if _bad == 0 else "有 %d 項沒過" % _bad)
	get_tree().quit()
