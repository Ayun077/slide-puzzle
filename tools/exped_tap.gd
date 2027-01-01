extends "res://tools/goods_tap.gd"
## 森林探險挑遺物、小販、事件、地圖下面木牌的點擊檢查（2026-12-29），順便截圖。用法和注意事項同 goods_tap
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


func _back() -> void:  # 手機的返回鍵
	_ex.m.notification(Node.NOTIFICATION_WM_GO_BACK_REQUEST)
	await _wait()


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


func _dress() -> void:  # 八個事件：每個選項都點一次，結果跟規則對
	for ev: String in Exp.EVENTS:
		for k in 2:
			await _trip(5, 3, [3, 7, 11][(Exp.EVENTS.keys().find(ev)) % 3] if k else 3, ["stick"], [], "")
			_ex._event_dialog(ev)
			await _wait()
			await _shot("ev_%s_%d" % [ev, k])
			var eff: Dictionary = Exp.EVENTS[ev]["opts"][k]["eff"]
			var fl := int(_run()["floor"])
			await _hit(_by(_ex._dlg, "opt", k), "%s 選第 %d 個" % [ev, k + 1])
			var r := _run()
			_check("事件 %s-%d：生命、果子、遺物、層數" % [ev, k], int(r["lives"]) == 3 + int(eff.get("lives", 0)) and int(r["berries"]) == 5 + int(eff.get("berries", 0))
				and (r["relics"] as Array).size() == 1 + int(eff.get("relic", 0)) and int(r["floor"]) == fl + 1 and r.get("mods", {}).is_empty() != eff.has("mod"))
			_check("事件 %s-%d：場景收掉" % [ev, k], not is_instance_valid(_ex._dlg))
	await _trip(1, 3, 3, ["stick"], [], "")
	_ex._event_dialog("fox")
	await _wait()
	await _shot("ev_poor")
	await _hit(_by(_ex._dlg, "opt", 0), "果子不夠還按")
	_check("事件：果子不夠不能選", int(_run()["berries"]) == 1 and int(_run()["floor"]) == 3 and is_instance_valid(_ex._dlg))


func _album() -> void:  # 地圖下面的木牌：出發前、路上
	await _trip(5, 3, 3, ["stick", "clover"], [], "")
	await _shot("way")
	_ex._show_info(5, 0)
	await _wait()
	_check("木牌：更上面的層沒有前進", _by(_ex._page, "go") == null)
	await _shot("way_boss")
	_ex._show_info(4, 1)
	_run()["mods"] = {"buffer": -1, "feats": {"bombs": 1}, "double": true}
	_ex.show()
	await _wait()
	await _shot("way_mods")
	await _hit(_by(_ex._page, "quit"), "結束這一趟")
	_check("木牌：結束會先問", is_instance_valid(_ex._dlg) and Exp.active(SaveData.store))
	await _shot("way_quit")
	await _back()
	_check("返回鍵：先收掉，還在路上", not is_instance_valid(_ex._dlg) and is_instance_valid(_ex._page) and Exp.active(SaveData.store))
	_ex._chest_drawer(["stick", "clover"])
	await _back()
	_check("返回鍵：挑遺物不替玩家決定", is_instance_valid(_ex._dlg))
	_ex._close()
	_ex._ask_giveup()
	_run()["got"] = {"wild_berry": 12, "pinecone": 1}
	var gold: int = SaveData.store.gold()
	_ex._giveup()
	await _wait()
	_check("結束：東西攤在野餐布上、金幣有加", is_instance_valid(_ex._dlg) and SaveData.store.gold() > gold and _ex._dlg.find_children("*", "", true, false).filter(func(x): return x.has_meta("got")).size() == 2)
	await _shot("trek_over")
	await _back()
	_check("返回鍵：收掉結束畫面", not is_instance_valid(_ex._dlg) and is_instance_valid(_ex._page))
	_ex.show()
	await _wait()
	_check("結束畫面只出現一次", not is_instance_valid(_ex._dlg))
	await _back()
	_check("返回鍵：退回冒險頁", not is_instance_valid(_ex._page))
	for f in [7, 11]:
		await _trip(12, 5, f, ["stick"], [], "")
		await _shot("way_%d" % f)
	for l in range(1, Exp.MAX_LIVES + 1):  # 上面木牌的愛心：3 條以內一顆一顆畫，再多用數字；果子和層數都是兩位數也要排得下
		await _trip(88, l, 13, ["stick"], [], "")
		var shown: Array = _ex._page.find_children("*", "Label", true, false).filter(func(x): return x.is_visible_in_tree() and x.text == str(l))
		_check("上面木牌：%d 條生命%s數字" % [l, "有" if l > 3 else "沒有"], shown.size() == (1 if l > 3 else 0))
		await _shot("lives_%d" % l)
	var ids: Array = Exp.DISHES.keys()
	await _trip(5, 3, 7, ["stick"], [], "")
	_ex._giveup()
	for k in 2:
		SaveData.store.data["bag"][ids[k]] = k + 1
	_ex.show()
	await _wait()
	await _shot("start_again")
	await _hit(_by(_ex._page, "dish", ids[1]), "選料理")
	_check("木桌：選了", _ex.dish == ids[1])
	await _shot("start_pick")
	await _hit(_by(_ex._page, "dish", ids[1]), "再點一次")
	_check("木桌：再點取消", _ex.dish == "")
	await _hit(_by(_ex._page, "dish", ids[3]), "點沒有的料理")
	_check("木桌：沒有的不能選", _ex.dish == "")
	await _hit(_by(_ex._page, "dish", ids[0]), "選第一道")
	if Exp.can_start(SaveData.store, _ex._today()):
		await _hit(_by(_ex._page, "go"), "出發")
		_check("木桌：帶著料理出發", Exp.active(SaveData.store) and String(_run().get("dish", "")) == ids[0])
	else:
		_check("木桌：可以再出發", false)
	while Exp.active(SaveData.store) or Exp.can_start(SaveData.store, _ex._today()):
		if not Exp.active(SaveData.store):
			Exp.start(SaveData.store, _ex._today(), Exp.week_of(_ex._today()), "")
		_ex._giveup()
	await _wait()
	await _shot("start_none")
	_check("木桌：次數用完沒有出發鍵", _by(_ex._page, "go") == null)
	# 上一趟拿到很多東西＋登頂；看廣告多一次的按鍵（電腦上沒有廣告，直接叫木牌畫出來）
	_run().merge({"won": true, "gold": 1250, "got": {"wild_berry": 12, "pinecone": 8, "honey": 2}, "furniture": String(load("res://scripts/core/cabin_items.gd").ITEMS[0]["id"])}, true)
	_ex.show()
	var old: Node = _ex._page.get_child(-1)
	_ex._page.remove_child(old)
	old.queue_free()
	_ex._sign = _ex._new_sign()
	_ex._sign.start(_ex._page, {}, false, 0, [tr("今天的出發次數用完了，明天再來"), tr("完成今天的每日挑戰，可以多出發 1 次")], "▶ " + tr("看廣告，今天多出發一次"), _ex._ad_run, "", _ex._pick_dish, _ex._start_run)
	await _wait()
	await _shot("start_ad")
