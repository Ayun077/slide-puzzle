extends "res://tools/dialog_shot.gd"
## 量「打開頁面頓多久」：--tool=open_time --pixel [--h=1600] [--hour=12] [--only=daily,expedition]
## 每頁開兩次：第一次（冷）、第二次（暖）。印出：呼叫本身幾毫秒、之後 40 格裡最長的一格、超過 50 毫秒的格子加總。

func _go(m: Node, pg: String) -> void:
	match pg:
		"out", "in", "garden", "attic": m.show_cabin(pg)
		"modes": m.show_challenges()
		"endless", "festival", "expedition", "bag", "market", "cooking": m.adventure.call("show_" + pg)
		"map": m.show_map("a")
		"pass", "character", "request", "album": m.forest.call("show_" + pg)
		"music": m.show_music_wall()
		_: m.call("show_" + pg)


func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	load("res://scripts/ui/cabin_view.gd").clock_hour = int(_arg("hour", "12"))
	I18n.set_language("zh", false)
	var st = load("res://scripts/core/save_store.gd").new()
	SaveData.store = st
	for lv in range(1, 82):
		st.mark_cleared("a", lv, 3)
	st.data["guide_last"] = 81
	st.data["nickname"] = "Mori"
	st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask", "help_cabin"])
	st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
	st.data["gold"] = 90000
	for id in ["pond", "mailbox", "bed", "fireplace", "lamp", "table", "campfire", "telescope", "hammock"]:
		st.buy(id, 1)
	var m: Node = await _open("res://scenes/main_menu.tscn")
	m._close_dialog()
	await get_tree().create_timer(1.0).timeout
	for pg: String in _arg("only", "daily,expedition,out,in,garden,gallery,settings,map,bag,music,pass,modes,store,character,main").split(","):
		var line := "shot %-11s" % pg
		for round in 2:
			var t0 := Time.get_ticks_usec()
			_go(m, pg)
			var call_ms := (Time.get_ticks_usec() - t0) / 1000.0
			var worst := 0.0
			var sum := 0.0
			var last := Time.get_ticks_usec()
			for k in 40:
				await get_tree().process_frame
				var now := Time.get_ticks_usec()
				var d := (now - last) / 1000.0
				last = now
				worst = maxf(worst, d)
				sum += d if d > 50.0 else 0.0
			line += "  %s 呼叫 %4d 最長格 %4d 共頓 %4d" % ["冷" if round == 0 else "暖", call_ms, worst, call_ms + sum]
			m.show_challenges() if pg != "modes" else m.show_main()
			for k in 20:
				await get_tree().process_frame
		print(line)
	get_tree().quit()
