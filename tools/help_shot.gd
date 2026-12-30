extends "res://tools/dialog_shot.gd"
## 第一次打開每一頁時松鼠講的那句話：--tool=help_shot --pixel --out=<資料夾> [--only=cabin,daily] [--langs=zh] [--h=1600]
## 檢查字有沒有超出、點別的地方會收掉、「？」打得開、釣魚要先看完才開始。

func _tap_at(at: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = at
		e.global_position = at
		_sv.push_input(e)
		await get_tree().process_frame


func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	var only := Array(_arg("only", "cabin,store,gallery,daily,map,pass,bag,mailbox,character,music,album,garden,market,expedition,records,fishing").split(","))
	for lang in _arg("langs", "zh").split(","):
		I18n.set_language(lang, false)
		for it: String in only:
			var st = load("res://scripts/core/save_store.gd").new()
			SaveData.store = st
			for lv in range(1, 61):
				st.mark_cleared("a", lv, 3)
			st.data["guide_last"] = 60
			st.data["nickname"] = "Mori"
			st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
			st.data["gold"] = 777
			var m: Node = await _open("res://scenes/main_menu.tscn")
			m._close_dialog()
			SaveData.enabled = true  # 只有這時才會跳說明；馬上關回去，不會寫到真的存檔（APPDATA 要換掉）
			match it:
				"records": m.ScenePages.new(m).show_records()
				"garden": m.show_cabin("garden")
				"bag": m.adventure.show_bag()
				"market": m.adventure.show_market()
				"expedition": m.adventure.show_expedition()
				"mailbox": m.forest.show_request()
				"pass": m.forest.show_pass()
				"character": m.forest.show_character()
				"music": m.forest.show_music()
				"album": m.forest.show_album()
				"fishing": m.help_gate("fishing", func() -> void: m.set_meta("began", 1))
				_: m.call("show_" + it)
			await get_tree().create_timer(1.0).timeout
			SaveData.enabled = false
			var d: Control = m._dialog
			var say: bool = is_instance_valid(d) and "_more" in d
			var note := ""
			if say:
				for c: Control in d.find_children("*", "Control", true, false):
					if (c is Button or c is Label) and not Rect2(Vector2.ZERO, _sv.size).encloses(c.get_global_rect()):
						note += " 超出"
					if c is Label and c.get_line_count() * c.get_line_height() > c.size.y + 4.0:
						note += " 字太長"
			_sv.get_texture().get_image().save_png("%s/%s_%s.png" % [_arg("out", ""), lang, it])
			if say:
				var q: Button = d._more
				await _tap_at(q.get_global_rect().get_center())
				await get_tree().create_timer(0.3).timeout
				if not is_instance_valid(m._dialog) or m._dialog == d:
					note += " 「？」打不開"
				elif it != "cabin":
					m._dialog.find_children("*", "Button", true, false)[0].pressed.emit()
				if it == "fishing" and not m.has_meta("began"):
					note += " 看完沒有開始"
				if it != "fishing":
					m._close_dialog()
					await get_tree().process_frame
					st.data["seen_intro"].erase("help_" + it)
					SaveData.enabled = true
					m.help_once(it)
					SaveData.enabled = false
					await get_tree().create_timer(0.6).timeout
					if it == "daily":  # 泡泡開著時按「我的紀錄」：那一下就要按得到
						await _tap_at(Vector2(163, _sv.size.y - 68))
						await get_tree().create_timer(0.6).timeout
						var went: bool = m.find_children("*", "Label", true, false).any(func(l: Label) -> bool: return l.text == tr("主線關卡") and l.is_visible_in_tree())
						note += " 按到我的紀錄" if went else " 下面的按鈕按不到"
					else:
						await _tap_at(Vector2(360, 200))
					if is_instance_valid(m._dialog) and "_more" in m._dialog:
						note += " 點別處沒收掉"
			print("shot ", lang, " ", it, " ", "OK" if say else "沒開", note)
	get_tree().quit()
