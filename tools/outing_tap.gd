extends "res://tools/goods_tap.gd"
## 第三階段五頁的點擊檢查（2026-12-29）：每日挑戰、無限模式、通行證、祭典還沒到的那頁、音樂盒，用滑鼠點一遍，順便截圖。
## --tool=outing_tap --pixel [--out=<資料夾>] [--lang=es] [--h=1600] [--iap]；用法和注意事項同 goods_tap

const Dates = preload("res://scripts/core/dates.gd")


func _go(prep: Callable, show: Callable) -> Node:
	var menu := await _open("settings", 100)
	_sv.size = Vector2i(720, _h)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	if prep.is_valid():
		prep.call(SaveData.store)
	for i in 3:
		await get_tree().process_frame
	var t0 := Time.get_ticks_usec()
	show.call(menu)
	await get_tree().process_frame
	print("打開：%d ms" % [(Time.get_ticks_usec() - t0) / 1000])
	await _wait()
	return menu


func _market() -> void:  # 每日挑戰
	if "--iap" in OS.get_cmdline_user_args():
		load("res://scripts/core/release.gd").IAP = true
	var show := func(m: Node) -> void: m.show_daily()
	var menu := await _go(func(_st) -> void: pass, func(m: Node) -> void:
		m.forest.OutingScene.new(m).show_daily(true)  # 直接開等待畫面（關卡已經在背景算好時，遊戲會跳過它）
		_check("每日：先顯示準備中", _by(m, "go") == null and _by(m, "prize", 5) != null))
	await _shot("daily_wait")
	menu.show_daily()
	if _by(menu, "go") == null:
		for i in 3000:
			await get_tree().process_frame
			if _by(menu, "go") != null:
				break
		await _wait()
	_check("每日：可以開始", _by(menu, "go") != null and not _by(menu, "go").disabled)
	await _shot("daily_new")
	await _hit(_by(menu, "prize", 10), "獎品")
	await _hit(_by(menu, "streak"), "連續天數")
	await _hit(_by(menu, "records"), "我的紀錄")
	_check("每日：到我的紀錄", _by(menu, "go") == null)
	var fill := func(st, n: int) -> void:
		var today := Dates.today_utc()
		for k in n:
			var d := today.substr(0, 8) + "%02d" % (int(today.substr(8)) - k)
			if int(today.substr(8)) - k > 0:
				st.data["daily"]["records"][d] = {"score": [3950, 3820, 3600, 3000][k % 4], "ms": 60000}
	menu = await _go(fill.bind(12), show)
	await _shot("daily_some")
	menu = await _go(func(st) -> void:
		fill.call(st, 31)
		for k in 3:
			st.use_daily_try(Dates.today_utc()), show)
	_check("每日：次數用完不能按", _by(menu, "go").disabled)
	await _shot("daily_full")


func _bag() -> void:  # 無限模式
	var show := func(m: Node) -> void: m.adventure.show_endless()
	var menu := await _go(Callable(), show)
	await _shot("endless_new")
	await _hit(_by(menu, "scores"), "分數")
	_check("無限：只有開始", _by(menu, "go", "new") != null and _by(menu, "go", "resume") == null)
	var EB = load("res://scripts/proto_a/a_endless_board.gd")
	var wk: String = menu.adventure.endless_week()
	menu = await _go(func(st) -> void:
		st.data["endless"].merge({"week": wk, "week_best": 5230, "best": 12840, "games": 31, "run": {"week": wk, "score": 1840, "rows": 22, "blocks": [1]}}, true), show)
	_check("無限：有上一局", _by(menu, "go", "resume") != null)
	await _shot("endless_run")
	if _out != "":  # 四種玩法的天色都看一次
		var S = load("res://scripts/ui/outing_scene.gd")
		for tw: Dictionary in EB.TWISTS:
			var s = S.new(menu)
			s.W = 180
			s.H = _h / 4
			var img := Image.create(180, _h / 4, false, Image.FORMAT_RGBA8)
			s._paint_tower(img, String(tw["id"]), 9)
			img.resize(720, _h, Image.INTERPOLATE_NEAREST)
			img.save_png("%s/%s_endless_%s.png" % [_out, _lang, tw["id"]])


func _request() -> void:  # 通行證
	var show := func(m: Node) -> void: m.forest.show_pass()
	var set_xp := func(st, xp: int, got: Array) -> void:
		load("res://scripts/core/season_pass.gd").ensure(st, SaveData.today())
		st.data["pass"]["xp"] = xp
		st.data["pass"]["free"] = got.duplicate()
	var menu := await _go(set_xp.bind(0, []), show)
	await _shot("pass_new")
	_check("通行證：0 級沒有能領的", _by(menu, "can", true) == null)
	menu = await _go(set_xp.bind(640, [0, 1, 2]), show)
	await _shot("pass_mid")
	var gold: int = SaveData.store.gold()
	await _hit(_by(menu, "loot", "free4"), "領第 5 級")
	_check("通行證：領到金幣", SaveData.store.gold() == gold + 200 and 4 in SaveData.store.data["pass"]["free"])
	await _hit(_by(menu, "loot", "free4"), "再點一次")
	_check("通行證：不能重複領", SaveData.store.gold() == gold + 200)
	await _hit(_by(menu, "plank"), "經驗條")
	if load("res://scripts/core/release.gd").IAP:
		await _hit(_by(menu, "buy"), "開通付費線")
		_check("通行證：購買先確認", is_instance_valid(menu.forest._dlg))
		await _shot("pass_buy")
	menu = await _go(func(st) -> void:
		set_xp.call(st, 1500, range(15))
		st.data["pass"]["premium"] = true, show)
	await _shot("pass_full")
	if _out != "":
		var S = load("res://scripts/ui/outing_scene.gd")
		for se in S.LAND:
			var s = S.new(menu)
			s._measure()
			var img := Image.create(180, s._trail_h(), false, Image.FORMAT_RGBA8)
			s._paint_trail(img, se)
			img.resize(360, s._trail_h() * 2, Image.INTERPOLATE_NEAREST)
			img.save_png("%s/%s_trail_%s.png" % [_out, _lang, se])


func _dress() -> void:  # 季節祭典（還沒到）
	for d: String in (["2026-12-29", "2026-02-10", "2026-03-10", "2026-05-10", "2026-07-10", "2026-10-01", "2026-12-10"] if _out != "" else ["2026-12-29"]):
		var menu := await _go(Callable(), func(m: Node) -> void:
			m.adventure.date_override = d
			m.adventure.show_festival())
		await _shot("fest_" + d.substr(5))
		if d == "2026-12-29":
			await _hit(_by(menu, "lamp", 8), "九月的燈籠")
			_check("祭典：燈籠打開說明", is_instance_valid(menu._dialog))
			await _shot("fest_lamp")
			await _hit(_key(menu, 0), "知道了")
			await _hit(_by(menu, "preview"), "攤位")
			_check("祭典：攤位打開說明", is_instance_valid(menu._dialog))


func _album() -> void:  # 音樂盒
	var Rec = load("res://scripts/core/records.gd")
	var show := func(m: Node) -> void: m.forest.show_music()
	var menu := await _go(Callable(), show)
	await _shot("music_new")
	menu = await _go(func(st) -> void:
		for id in ["rec_campfire", "rec_dawn", "rec_starry", "rec_festival"]:
			Rec.give(st, id), show)
	await _shot("music_some")
	await _hit(_by(menu, "disc", "rec_campfire"), "放唱片")
	_check("音樂盒：換唱片", Rec.current(SaveData.store) == "rec_campfire")
	var was: bool = _by(menu, "in_game").get_meta("in_game")
	await _hit(_by(menu, "in_game"), "關卡中也播")
	_check("音樂盒：開關有變", bool(_by(menu, "in_game").get_meta("in_game")) != was)
	await _shot("music_play")
	await _hit(_by(menu, "disc", "rec_raindrop"), "點影子")
	_check("音樂盒：沒有的只能試聽", _by(menu, "hear") != null and Rec.current(SaveData.store) == "rec_campfire")
	await _shot("music_missing")
	await _hit(_by(menu, "hear"), "試聽")
	_check("音樂盒：開始試聽", Sfx.preview_rec == "rec_raindrop")
	await _hit(_key(menu, 1), "關閉")
	_check("音樂盒：關掉就停", Sfx.preview_rec == "")
	await _hit(_by(menu, "disc", ""), "原本的音樂")
	_check("音樂盒：換回原本", Rec.current(SaveData.store) == "")
	await _hit(_find(menu, "‹"), "返回")
	_check("音樂盒：離開", _by(menu, "in_game") == null)
	menu.show_main()
	await _wait()
	load("res://scripts/ui/record_box.gd").new(menu).open()
	await _wait()
	_check("音樂盒：從主頁也打得開", _by(menu, "in_game") != null)
