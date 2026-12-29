extends "res://tools/map_tap.gd"
## 選關路線的點擊檢查（2026-12-29）：五區、困難模式、新玩家。--tool=route_tap --pixel，其他同 map_tap


func _route(n: int, t: int, mode := "a") -> Node:
	var menu := await _map(n)
	menu._map_region = t
	var t0 := Time.get_ticks_usec()
	menu.show_map(mode)
	print("打開第 %d 區：%d ms" % [t + 1, (Time.get_ticks_usec() - t0) / 1000])
	await _wait()
	return menu


func _market() -> void:
	var menu := await _route(0, 0)
	await _shot("r_new")
	_check("新玩家：看得到第 1 關", _sv.get_visible_rect().encloses(_by(menu, "level", 1).get_global_rect()))
	await _hit(_by(menu, "tab", "h"), "還沒開的困難")
	_check("還沒開的困難不會切過去", menu._map_mode == "a" and menu._map_region == 0)
	menu = await _route(14, 0)
	await _shot("r_mid")
	_check("停在第 15 關", _sv.get_visible_rect().encloses(_by(menu, "level", 15).get_global_rect()))
	await _see(menu, _by(menu, "level", 9))
	await _hit(_by(menu, "level", 9), "過了的關")
	_check("過了的關跳出關卡卡片", is_instance_valid(menu._dialog))
	for t in 5:
		menu = await _route(100 if t != 1 else 27, t)
		_check("第 %d 區 20 關都在" % (t + 1), _by(menu, "level", t * 20 + 1) != null and _by(menu, "level", t * 20 + 20) != null)
		for i in 3:
			_scroll(menu).scroll_vertical = [99999, 1300, 0][i]
			await _wait()
			await _shot("r%d_%d" % [t + 1, i])
	await _hit(_by(menu, "tab", "h"), "困難")
	_check("切到困難還在同一區", menu._map_mode == "h" and menu._map_region == 4 and _by(menu, "level", 81) != null)
	await _shot("r_hard")
	menu._back_cb.call()
	await _wait()
	_check("返回回到大陸地圖", menu._map_region == -1 and _by(menu, "region", 0) != null)
