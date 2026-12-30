extends "res://tools/dialog_shot.gd"
## 健檢：每一頁開一次，拍圖並量開頁時間、最長一格、字數、最小字、太小的按鈕。
##   --tool=tour_shot --pixel --out=<資料夾> [--h=1600] [--only=main,daily] [--langs=zh] [--hour=12] [--season=spring]
const ALL := "main,out,in,garden,attic,tree,boat,lake,peak,pier,store,gallery,items,character,daily,modes,endless,festival,expedition,map,region,bag,market,cooking,request,mailbox,pass,music,album,records,custom,editor,settings,more,credits,help,feedback"


func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	load("res://scripts/ui/cabin_view.gd").clock_hour = int(_arg("hour", "12"))
	I18n.set_language(_arg("langs", "zh"), false)
	load("res://scripts/ui/season_look.gd").force = _arg("season", "")
	load("res://scripts/ui/cabin_view.gd").clock_hour = int(_arg("hour", "12"))
	for pg: String in _arg("only", ALL).split(","):
		var st = load("res://scripts/core/save_store.gd").new()
		SaveData.store = st
		for lv in range(1, 82):
			st.mark_cleared("a", lv, 3 if lv % 3 else 2)
		st.data["guide_last"] = 81
		st.data["nickname"] = "Mori"
		st.data["gold"] = 90000
		st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask", "help_cabin", "tap_items_tip", "first_furniture_tip", "drag_tip", "unlock_character"])
		st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
		for x: String in ["exp_attic", "exp_tree", "exp_boat"]:
			load("res://scripts/core/products.gd").buy_with_gold(st, x)
		for id in ["pond", "mailbox", "bed", "fireplace", "lamp", "table", "campfire", "telescope", "rowboat", "hammock"]:
			st.buy(id, 1)
		st.data["gold"] = 1500
		var m: Node = await _open("res://scenes/main_menu.tscn")
		m._close_dialog()
		await get_tree().create_timer(0.3).timeout
		var t0 := Time.get_ticks_usec()
		match pg:
			"main": m.show_main()
			"out", "in", "garden", "attic", "tree", "boat", "lake", "peak", "pier": m.show_cabin(pg)
			"modes": m.show_challenges()
			"endless": m.adventure.show_endless()
			"festival": m.adventure.show_festival()
			"expedition": m.adventure.show_expedition()
			"bag": m.adventure.show_bag()
			"market": m.adventure.show_market()
			"cooking": m.adventure.show_cooking()
			"map": m.show_map("a")
			"region": m.show_select("a")
			"request": m.forest.show_request()
			"mailbox": m.forest.show_mailbox()
			"pass": m.forest.show_pass()
			"music": m.forest.show_music()
			"album": m.forest.show_album()
			"character": m.forest.show_character()
			"records": m.show_leaderboard("daily")
			"more": m.show_settings_more()
			"editor": m._open_editor() if m.has_method("_open_editor") else m.show_custom()
			"items": m._show_items() if m.has_method("_show_items") else m.show_gallery()
			"feedback": load("res://scripts/ui/feedback_page.gd").open(m)
			_: m.call("show_" + pg)
		if _arg("season", "") != "":
			for v in m.find_children("*", "Control", true, false):
				if "season" in v and "area" in v:
					v.season = _arg("season", "")
					v.queue_redraw()
		await get_tree().process_frame
		await get_tree().process_frame
		var ms := (Time.get_ticks_usec() - t0) / 1000
		var worst := 0.0
		var slow := 0
		var n := 0
		var last := Time.get_ticks_usec()
		while n < 60:
			await get_tree().process_frame
			var now := Time.get_ticks_usec()
			var d := (now - last) / 1000.0
			last = now
			n += 1
			worst = maxf(worst, d)
			slow += int(d > 25.0)
		var chars := 0
		var small := 999
		var tiny := []
		var out := []
		for c: Control in m.find_children("*", "Control", true, false):
			if not c.is_visible_in_tree() or c.modulate.a < 0.05:
				continue
			var r := c.get_global_rect()
			if not Rect2(Vector2.ZERO, _sv.size).intersects(r):
				continue
			if (c is Label or c is Button) and String(c.text).strip_edges() != "":
				chars += String(c.text).replace(" ", "").replace("\n", "").length()
				var fs := roundi(c.get_theme_font_size("font_size") * c.get_global_transform().get_scale().x)
				if fs < 21:
					small = mini(small, fs)
				if r.position.x < -1 or r.end.x > _sv.size.x + 1:
					out.append(String(c.text).left(8))
			if c is BaseButton and (r.size.x < 69 or r.size.y < 69):
				tiny.append("%s%dx%d" % [String(c.get("text")).left(5), r.size.x, r.size.y])
		_sv.get_texture().get_image().save_png("%s/%s.png" % [_arg("out", ""), pg])
		print("shot %s 開頁%dms 最長%.0f 慢%d 字%d %s%s%s" % [pg, ms, worst, slow, chars, "" if small == 999 else "最小字%d " % small, "" if tiny.is_empty() else "小鈕" + ",".join(tiny.slice(0, 5)) + " ", "" if out.is_empty() else "超出" + ",".join(out)])
	get_tree().quit()
