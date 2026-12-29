extends "res://tools/goods_tap.gd"
## 大陸地圖的點擊檢查（2026-12-29）：新玩家、玩到一半、全部過關、困難模式，順便截圖。
## --tool=map_tap --pixel [--out=<資料夾>] [--lang=es] [--h=1600]；用法和注意事項同 goods_tap


func _map(n: int, mode := "a") -> Node:
	var menu := await _open("settings", 100)
	_sv.size = Vector2i(720, _h)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var st = load("res://scripts/core/save_store.gd").new()
	for k in load("res://scripts/core/onboarding.gd").HELP:
		load("res://scripts/core/onboarding.gd").take_help(st, String(k))
	st.data["seen_intro"].append("ftue_welcome")
	for lv in range(1, n + 1):
		st.mark_cleared("a", lv, 3)
	SaveData.store = st
	for i in 3:
		await get_tree().process_frame
	menu._map_region = -1
	var t0 := Time.get_ticks_usec()
	menu.show_map(mode)
	await get_tree().process_frame
	print("打開地圖（過 %d 關）：%d ms" % [n, (Time.get_ticks_usec() - t0) / 1000])
	await _wait()
	return menu


func _scroll(menu: Node) -> ScrollContainer:
	for s: ScrollContainer in menu.find_children("*", "ScrollContainer", true, false):
		if s.has_meta("map") and not s.is_queued_for_deletion():
			return s
	return null


func _see(menu: Node, b: Control) -> void:  # 捲到看得見才點
	var s := _scroll(menu)
	s.scroll_vertical = int(s.scroll_vertical + b.get_global_rect().get_center().y - _h * 0.5)
	await _wait()


func _market() -> void:
	var menu := await _map(0)
	await _shot("map_new")
	_check("新玩家：停在第 1 區", _sv.get_visible_rect().encloses(_by(menu, "region", 0).get_global_rect()))
	await _hit(_by(menu, "market"), "還沒開的市集")
	_check("還沒開的市集不會進去", _scroll(menu) != null)
	await _see(menu, _by(menu, "region", 1))
	await _hit(_by(menu, "region", 1), "還沒開的區")
	_check("還沒開的區不會進去", menu._map_region == -1)
	await _hit(_by(menu, "tab", "h"), "還沒開的困難")
	_check("還沒開的困難不會切過去", menu._map_mode == "a")
	menu = await _map(30)
	await _shot("map_mid")
	_scroll(menu).scroll_vertical = 0
	await _wait()
	await _shot("map_north")
	_scroll(menu).scroll_vertical = 99999
	await _wait()
	await _shot("map_south")
	await _hit(_by(menu, "region", 0), "第 1 區")
	_check("點第 1 區進路線", menu._map_region == 0 and _scroll(menu) == null)
	menu = await _map(30)
	await _see(menu, _by(menu, "market"))
	await _hit(_by(menu, "market"), "市集")
	_check("點市集進市集", _scroll(menu) == null)
	menu = await _map(100)
	for i in 5:
		if _scroll(menu) == null:
			break
		_scroll(menu).scroll_vertical = maxi(0, 99999 if i == 0 else _scroll(menu).scroll_vertical - 440)
		await _wait()
		await _shot("map_full%d" % i)
	await _hit(_by(menu, "region", 4), "第 5 區")
	_check("點第 5 區進路線", menu._map_region == 4)
	menu._map_region = -1
	menu.show_map("a")
	await _wait()
	await _hit(_by(menu, "tab", "h"), "困難")
	_check("全過後切得到困難", menu._map_mode == "h" and _scroll(menu) != null)
	await _shot("map_hard")
	var was: bool = SaveData.enabled  # 剛打完一整區回到地圖：木匠要出來講話（存檔寫在工具自己的資料夾）
	menu = await _map(20)
	SaveData.enabled = true
	menu.show_map("a")
	SaveData.save_data()
	for i in 3:
		await get_tree().process_frame
	SaveData.enabled = was
	await _wait()
	await _shot("map_carpenter")
	_check("全區完成時木匠會出來", "region_town" in SaveData.store.data["seen_intro"])


func _bag() -> void:
	pass


func _request() -> void:
	pass


func _dress() -> void:
	pass


func _album() -> void:
	pass
