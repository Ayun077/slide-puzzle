extends "res://tools/goods_tap.gd"
## 森林探險挑遺物、小販的點擊檢查（2026-12-29），順便截圖。用法和注意事項同 goods_tap
## --tool=exped_tap --pixel [--out=<資料夾>] [--lang=es] [--h=1600]

const Exp = preload("res://scripts/core/expedition.gd")

var _ex


func _trip(berries: int, lives: int, fl: int, relics: Array, offer: Array, show: String) -> Node:
	var menu := await _open("settings", 100)
	_sv.size = Vector2i(720, _h)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var st = SaveData.store
	st.data["seen_intro"].append_array(["help_expedition", "expedition"])
	var today: String = menu.adventure.today()
	Exp.start(st, today, Exp.week_of(today), "")
	var run: Dictionary = Exp.state(st)["run"]
	run.merge({"berries": berries, "lives": lives, "floor": fl, "relics": relics.duplicate()}, true)
	menu.adventure.show_expedition()
	await _wait()
	_ex = menu.adventure.expedition
	if show != "":
		_ex.call(show, offer)
	await _wait()
	return menu


func _market() -> void:  # 寶箱
	await _trip(5, 3, 3, ["stick"], ["clover", "thermos", "mask"], "_chest_drawer")
	await _shot("chest")
	_check("寶箱：還沒選不能拿", _by(_ex._dlg, "ok").disabled)
	await _hit(_by(_ex._dlg, "relic", "mask"), "點詛咒遺物")
	await _shot("chest_curse")
	_check("寶箱：只點還不會拿走", _run()["relics"] == ["stick"])
	await _hit(_by(_ex._dlg, "relic", "clover"), "改點幸運草")
	await _shot("chest_pick")
	await _hit(_by(_ex._dlg, "ok"), "就這個")
	_check("寶箱：拿到的是後來點的那個、往上一層", _run()["relics"] == ["stick", "clover"] and int(_run()["floor"]) == 4)
	_check("寶箱：場景收掉", not is_instance_valid(_ex._dlg))
	await _trip(5, 3, 11, ["stick"], ["clover", "thermos", "mirror"], "_chest_drawer")
	await _hit(_by(_ex._dlg, "relic", "mirror"), "點碎鏡子")
	await _shot("chest_snow")
	await _hit(_by(_ex._dlg, "no"), "不拿")
	_check("寶箱：不拿也往上一層", _run()["relics"] == ["stick"] and int(_run()["floor"]) == 12)


func _run() -> Dictionary:
	return Exp.state(SaveData.store)["run"]


func _bag() -> void:  # 小販
	await _trip(13, 3, 3, ["stick"], ["rope", "scope", "jar"], "_shop_drawer")
	await _shot("shop")
	await _hit(_by(_ex._dlg, "relic", "life"), "點愛心")
	_check("小販：只點不會扣果子", int(_run()["berries"]) == 13)
	await _shot("shop_life")
	await _hit(_by(_ex._dlg, "ok"), "買愛心")
	_check("小販：買到生命", int(_run()["lives"]) == 4 and int(_run()["berries"]) == 9)
	await _hit(_by(_ex._dlg, "relic", "scope"), "點望遠鏡")
	await _hit(_by(_ex._dlg, "ok"), "買望遠鏡")
	_check("小販：買到遺物、櫃檯上沒了", "scope" in _run()["relics"] and int(_run()["berries"]) == 3 and _by(_ex._dlg, "relic", "scope") == null)
	await _hit(_by(_ex._dlg, "relic", "jar"), "果子不夠時點蜂蜜罐")
	_check("小販：不夠不能買", _by(_ex._dlg, "ok").disabled)
	await _shot("shop_poor")
	await _hit(_by(_ex._dlg, "no"), "離開")
	_check("小販：離開往上一層", int(_run()["floor"]) == 4 and not is_instance_valid(_ex._dlg))
	await _trip(30, 5, 7, ["stick"], ["rope", "scope", "jar"], "_shop_drawer")
	_check("小販：生命滿了不賣愛心", _by(_ex._dlg, "relic", "life") == null)
	await _shot("shop_full")


func _request() -> void:  # 森林大餐
	await _trip(0, 3, 0, [], [], "")
	_run()["offer"] = ["rope", "scope", "jar"]
	_ex.show()
	await _wait()
	await _shot("feast")
	_check("大餐：沒有離開鍵", _by(_ex._dlg, "no") == null)
	await _hit(_by(_ex._dlg, "relic", "rope"), "點登山繩")
	await _hit(_by(_ex._dlg, "ok"), "就這個")
	_check("大餐：拿到、還在第 1 層前面", _run()["relics"] == ["rope"] and int(_run()["floor"]) == 0 and not is_instance_valid(_ex._dlg))


func _dress() -> void:
	pass


func _album() -> void:
	pass
