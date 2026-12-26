extends Node
## 物品圖鑑截圖與點擊：--tool=items_shot --pixel --out=<資料夾> [--lang=es] [--h=1600] [--lv=40]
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
	if get_tree().root.has_meta("items_shot"):
		return
	get_tree().root.set_meta("items_shot", true)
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
	for id in ["resin", "honey", "amber", "pinecone", "bait_common", "bait_rare", "bait_gold", "crop_carrot", "crop_corn", "crop_pumpkin", "dish_soup", "dish_feast"]:
		st.data["found"].append(id)
	for id in ["trout", "minnow", "goldfish", "crab"]:
		st.data["fishing"]["caught"][id] = 2
	m.show_gallery()
	await _wait(0.5)
	await _tap(m, "thing", "items")
	var I = load("res://scripts/ui/items_scene.gd")
	var n: int = load("res://scripts/core/collection.gd").groups().size()
	var slow := 0
	for i in (n if _arg("part", "") == "" else 0):
		await _tap(m, "drawer", i)
		var t0 := Time.get_ticks_msec()
		m._home_scene.get_meta("page").show_case()
		var t1 := Time.get_ticks_msec()
		await get_tree().process_frame
		await get_tree().process_frame
		print("shot 抽屜 ", i, " 建立 ", t1 - t0, " 畫出 ", Time.get_ticks_msec() - t1)
		slow = maxi(slow, Time.get_ticks_msec() - t0)
		if I._group != i:
			_ok("抽屜 %d" % i, false)
		_save("%02d" % i)
	print("shot 換抽屜最慢 ", slow, " 毫秒")
	await _tap(m, "drawer", 0)
	await _tap(m, "piece", "resin")
	_ok("點東西看得到吊牌", _open(m))
	_save("90have")
	await _mouse(Vector2(20, 20), true)
	await _mouse(Vector2(20, 20), false)
	await _wait(0.4)
	_ok("點旁邊關掉", not _open(m))
	await _tap(m, "drawer", 5)
	var sc: ScrollContainer = m._home_scene.find_children("*", "ScrollContainer", true, false)[0]
	for k in 5:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_WHEEL_DOWN
		e.pressed = true
		e.position = sc.get_global_rect().get_center()
		e.global_position = e.position
		_sv.push_input(e)
		var up: InputEventMouseButton = e.duplicate()
		up.pressed = false
		_sv.push_input(up)
	await _wait(0.4)
	_ok("家具捲得動", sc.scroll_vertical > 0)
	_save("91scroll")
	for e: Array in [["furniture", "hammock"], ["bag", "honey"], ["bag", "crop_grape"], ["fish", "rainbow"], ["fish", "salmon"], ["pet", "pet_boss_dragon"], ["pet", "pet_fox"], ["frame", "frame_spring"], ["costume", "cos_witch"], ["bag", "dish_pie"]]:
		var id := String(e[1])
		m._home_scene.get_meta("page")._about(String(e[0]), id)
		await _wait(0.3)
		_save("92" + id)
		print("shot 來源 ", id, "：", m._dialog.find_children("*", "HBoxContainer", true, false).filter(func(c: Node) -> bool: return c.has_meta("source")).map(func(c: Node) -> String: return c.get_meta("source")))
		m._close_dialog()
		await _wait(0.3)
	await _tap(m, "back", true)
	_ok("箭頭回展覽室", "gallery_scene" in String(m._home_scene.get_meta("page").get_script().resource_path))
	print("shot ", "全部過" if _bad == 0 else "有 %d 項沒過" % _bad)
	get_tree().quit()
