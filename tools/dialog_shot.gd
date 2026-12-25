extends Node
## 訊息視窗截圖（2026-12-26）：--tool=dialog_shot --pixel --out=<資料夾> --tag=new [--old] [--only=help,lang] [--langs=zh] [--h=1280]
## 用假的存檔，不動真正的存檔。
const Ui = preload("res://scripts/ui/ui.gd")
const Session = preload("res://scripts/core/session.gd")
var _sv: SubViewport


func _arg(key: String, def: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + key + "="):
			return a.substr(key.length() + 3)
	return def


func _open(path: String, lv: int = 1) -> Node:
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	Session.proto = "a"
	Session.level = lv
	_sv = SubViewport.new()
	_sv.size = Vector2i(720, int(_arg("h", "1280")))
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	var g: Node = load(path).instantiate()
	_sv.add_child(g)
	await get_tree().create_timer(0.6).timeout
	return g


func _ready() -> void:
	SaveData.enabled = false
	AdManager.instant = true
	Ui.board_look = not "--old" in OS.get_cmdline_user_args()
	for lang in _arg("langs", "zh").split(","):
		I18n.set_language(lang, false)
		var st = load("res://scripts/core/save_store.gd").new()
		SaveData.store = st
		for lv in range(1, 31):
			st.mark_cleared("a", lv, 3)
		st.add_gold(20000)
		for k: String in load("res://scripts/ui/game_a.gd").INTROS:
			st.data["seen_intro"].append(k)
		st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
		for it in _arg("only", "help,helpfull,lang,letter,buy,delete,intro,boss,settings,win,lose").split(","):
			var box: Control
			if it in ["intro", "boss", "settings", "win", "lose"]:
				var g: Node = await _open("res://scenes/game_a.tscn", 3 if it == "win" else 12)
				if g._overlay:
					g._close_overlay()
				match it:
					"intro": g._intro_card("lock", false)
					"boss":
						st.data["seen_intro"].erase("boss")
						g._show_boss_card()
					"settings": g._open_settings()
					"win":
						for b in g.level["solution"]:
							if g.board.state != 0:
								break
							if g.board.is_alive(int(b)):
								g.view.tapped.emit(int(b))
								await get_tree().create_timer(0.45).timeout
						await get_tree().create_timer(3.0).timeout
					"lose":  # 一直亂點，撞到沒有愛心
						for round in 60:
							if g.board.state != 0:
								break
							for b in g.level["blocks"].size():
								if g.board.state == 0 and g.board.is_alive(b) and not b == int(g.level["solution"][0]):
									g.view.tapped.emit(b)
									await get_tree().create_timer(0.35).timeout
						await get_tree().create_timer(3.0).timeout
				box = g._overlay
			else:
				var m: Node = await _open("res://scenes/main_menu.tscn")
				match it:
					"help": m._show_help_card("map", m._close_dialog)
					"helpfull": m._show_help_card("expedition", m._close_dialog, true)
					"lang": m._pick_lang()
					"delete": m._confirm_delete_online()
					"letter":
						m.forest._show_letter({"v": "rabbit", "k": 0, "date": "2026-12-26", "g": 80}, false, true)
						box = m.forest._dlg
					"buy":
						m.show_store()
						var sp = load("res://scripts/ui/store_page.gd").new(m)
						sp._confirm_gold("pet_rabbit")
						box = sp._dlg
				if box == null:
					box = m._dialog
			await get_tree().create_timer(0.7).timeout
			var ok := is_instance_valid(box)
			var note := ""
			if ok:  # 按鍵和字有沒有跑出畫面
				for c: Control in box.find_children("*", "Control", true, false):
					if (c is Button or c is Label) and c.is_visible_in_tree() and not Rect2(Vector2.ZERO, _sv.size).encloses(c.get_global_rect()):
						note += " 超出:" + String(c.text).left(8)
			_sv.get_texture().get_image().save_png("%s/%s_%s_%s.png" % [_arg("out", ""), _arg("tag", "new"), lang, it])
			print("shot ", lang, " ", it, " ", "OK" if ok else "沒開", note)
	get_tree().quit()
