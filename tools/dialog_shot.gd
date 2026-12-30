extends Node
## 訊息視窗截圖（2026-12-26）：--tool=dialog_shot --pixel --out=<資料夾> --tag=new [--tap 每顆按鍵都點一次] [--only=help,lang] [--langs=zh] [--h=1280]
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


## 每顆按鍵都用滑鼠點中心一次（先換掉原本的動作）；最後一顆留著原本的動作，看視窗有沒有真的反應
func _tap(box: Control, it: String) -> void:
	var bs: Array = box.find_children("*", "Button", true, false).filter(func(b: Button) -> bool: return b.is_visible_in_tree() and not b.disabled)
	for b: Button in bs:
		var hit := []
		var olds := b.pressed.get_connections().map(func(c: Dictionary) -> Callable: return c["callable"])
		for c: Callable in olds:
			b.pressed.disconnect(c)
		var cb := func() -> void: hit.append(1)
		b.pressed.connect(cb)
		await _click(b)
		b.pressed.disconnect(cb)
		for c: Callable in olds:
			b.pressed.connect(c)
		print("shot tap ", it, " ", "OK" if hit.size() == 1 else "NG", " ", b.text.left(12))
	var keyed := bs.filter(func(b: Button) -> bool: return b.has_meta("sign_key"))
	var last: Button = keyed[0] if not keyed.is_empty() else bs[0]
	var nm := last.text
	await _click(last)
	await get_tree().create_timer(0.7).timeout
	if it == "buy":
		print("shot 買完金幣 ", SaveData.store.gold())
	print("shot tap ", it, " 真的按「", nm, "」 ", "視窗關了" if not is_instance_valid(box) or box.is_queued_for_deletion() or not box.is_visible_in_tree() else "視窗還在")


func _click(b: Button) -> void:
	var at := b.get_global_rect().get_center()
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = at
		e.global_position = at
		_sv.push_input(e)
		await get_tree().process_frame


## 每日（day＝第一次、day3＝連續三天、day2＝練習）、祭典（fest、fest2＝拿過了）、營火之夜（night、night2＝領過了）、探險（tower、towerb＝頭目）
const Fest0 = preload("res://scripts/core/festivals.gd")
const SIDE := ["day", "day3", "day2", "fest", "fest2", "night", "night2", "tower", "towerb", "custom", "dayL", "nightL", "festL", "towerL", "towerLL"]

func _side(it: String, st) -> void:
	Session.daily = {}
	Session.night = {}
	Session.festival = {}
	Session.tower = {}
	Session.custom = {}
	var lv: Dictionary = load("res://scripts/core/level_library.gd").load_level("a", 12)
	var today: String = SaveData.today()
	var Fest = load("res://scripts/core/festivals.gd")
	match it:
		"day", "day2", "day3":
			var d: String = load("res://scripts/core/dates.gd").today_utc()
			st.data["daily"] = load("res://scripts/core/save_store.gd").new().data["daily"]
			if it == "day2":
				SaveData.record_daily(d, 3900, 3, 40000)
			if it == "day3":
				for back in [2, 1]:
					SaveData.record_daily(Time.get_date_string_from_unix_time(Time.get_unix_time_from_datetime_string(d) - 86400 * back), 3900, 3, 40000)
			Session.daily = {"date": d, "level": lv}
		"custom":  # 自製關過關
			Session.custom = {"level": lv, "name": "帆船"}
		"fest", "fest2":
			var f: Dictionary = Fest.current(today)
			if f.is_empty():  # 今天沒有祭典：借下一個祭典的風景，獎勵牌子另外擺上去看
				f = Fest.next_after(today)
				f["key"] = "%s-%s" % [f["id"], today.substr(0, 4)]
				Session.festival = {"key": f["key"], "idx": 0, "level": 12}
				return
			if it == "fest2":
				Fest.clear(st, f, 0)
			Session.festival = {"key": f["key"], "idx": 0, "level": 12}
		"night", "night2":
			if it == "night2":
				load("res://scripts/core/night.gd").finish(st, "k2")
			Session.night = {"key": "k2" if it == "night2" else "k1", "level": 12}
		"tower", "towerb":
			var Exp = load("res://scripts/core/expedition.gd")
			Exp.start(st, today, "w")
			var run: Dictionary = Exp.state(st)["run"]
			run["floor"] = 4 if it == "towerb" else 1
			Session.tower = {"data": lv, "boss": it == "towerb", "boss_name": Exp.boss_name(run, 5) if it == "towerb" else "", "floor": int(run["floor"]) + 1, "mods": {}, "relics": []}


func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):  # 按鍵真的回到主頁時，主頁看到 --tool 會再開一次這個工具
		print("shot 　　回到主頁了")
		queue_free()
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)  # 假成績不要傳到線上
	AdManager.instant = true
	for lang in _arg("langs", "zh").split(","):
		I18n.set_language(lang, false)
		var st = load("res://scripts/core/save_store.gd").new()
		st.data["online_off"] = true
		SaveData.store = st
		st.add_gold(20000)
		for k: String in load("res://scripts/ui/game_a.gd").INTROS:
			st.data["seen_intro"].append(k)
		st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
		for it in _arg("only", "help,helpfull,lang,letter,buy,delete,intro,boss,settings,win,lose").split(","):
			var box: Control
			var wl := int(it.substr(1)) if it.begins_with("w") and it != "win" else 0  # w12＝剛好第一次過第 12 關、w12x＝每一塊都多想一下（拿不到三顆星）
			st.data["cleared"]["a"].clear()
			for lv in range(1, wl if wl > 0 else 31):
				st.mark_cleared("a", lv, 3)
				st.mark_perfect("a", lv)
			if it in SIDE:
				_side(it.trim_suffix("L").trim_suffix("L"), st)  # 尾巴的 L＝失敗；towerLL＝探險按了認輸
				var g: Node = await _open("res://scenes/game_a.tscn", 12)
				if g._overlay:
					g._close_overlay()
				var plan: Array = g.level["solution"]
				if it.ends_with("L"):
					plan = plan.slice(0, plan.size() / 2)
				for b in plan:
					if g.board.state != 0:
						break
					if g.board.is_alive(int(b)):
						g.view.tapped.emit(int(b))
						await get_tree().create_timer(0.45).timeout
				if it.ends_with("L"):
					g.board.state = 2
					g.board.lose_reason = "buffer"
					g._check_end()
					if it == "towerLL":
						await get_tree().create_timer(0.5).timeout
						await _click(g._overlay.find_children("*", "Button", true, false).filter(func(x: Button) -> bool: return x.text.contains("認輸"))[0])
				await get_tree().create_timer(2.5).timeout
				if it == "fest" and g._overlay and Fest0.current(SaveData.today()).is_empty():
					g._close_overlay()
					g._side_win(tr("祭典關卡完成！"), "", "stamp", 3, "", [[tr("繼續"), g._to_menu, Ui.ACCENT]])
					await get_tree().create_timer(1.5).timeout
				box = g._overlay
			elif wl > 0:
				SaveData.check_stickers()  # 之前的貼紙先領完，只看這一關新拿到的
			if it in SIDE:
				pass
			elif wl > 0 or it in ["intro", "boss", "settings", "win", "lose", "loset", "loseb", "losen", "loseh", "losem", "play"]:
				var g: Node = await _open("res://scenes/game_a.tscn", wl if wl > 0 else (3 if it == "win" else (30 if it == "loseb" else 12)))
				if g._overlay:
					g._close_overlay()
				match "win" if wl > 0 else it:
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
								if it.ends_with("x") and g.board.hearts > 2:
									g.board.hearts = 2
								g.view.tapped.emit(int(b))
								await get_tree().create_timer(0.45).timeout
						await get_tree().create_timer(3.0).timeout
					"play":  # 玩到一半的盤面，拿來跟結束畫面比畫風
						for i in 6:
							g.view.tapped.emit(int(g.level["solution"][i]))
							await get_tree().create_timer(0.45).timeout
						await get_tree().create_timer(1.0).timeout
						box = g
					"loset", "loseb", "losen", "loseh", "losem":  # 照解答走一半再判輸：托盤滿（有救援道具）、頭目、沒有圖的關
						var sol: Array = g.level["solution"]
						for i in sol.size() / 2:
							if g.board.state == 0 and g.board.is_alive(int(sol[i])):
								g.view.tapped.emit(int(sol[i]))
								await get_tree().create_timer(0.45).timeout
						if it == "losen":
							g._thumb = null
						g.board.state = 2
						g.board.lose_reason = {"loset": "buffer", "loseb": "boss", "losen": "leftover", "loseh": "hearts", "losem": "bomb"}[it]
						g._check_end()
						await get_tree().create_timer(1.5).timeout
					"lose":  # 一直亂點，撞到沒有愛心
						for round in 60:
							if g.board.state != 0:
								break
							for b in g.level["blocks"].size():
								if g.board.state == 0 and g.board.is_alive(b) and not b == int(g.level["solution"][0]):
									g.view.tapped.emit(b)
									await get_tree().create_timer(0.35).timeout
						await get_tree().create_timer(3.0).timeout
				box = g if it == "play" else g._overlay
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
						m._store_page = sp  # 留著，不然按鍵的動作會跟著它一起消失
				if box == null:
					box = m._dialog
			await get_tree().create_timer(0.7).timeout
			var ok := is_instance_valid(box)
			var note := ""
			if ok:  # 按鍵和字有沒有跑出畫面
				for c: Control in box.find_children("*", "Control", true, false):
					if (c is Button or c is Label) and c.is_visible_in_tree() and not Rect2(Vector2.ZERO, _sv.size).encloses(c.get_global_rect()):
						note += " 超出:" + String(c.text).left(8)
					if c.has_meta("note"):  # 過關場景的紙籤不能壓到按鍵（2026-12-30）
						for b: Button in box.find_children("*", "Button", true, false):
							if b.get_global_rect().intersects(c.get_global_rect()):
								note += " 壓到:" + b.text
			_sv.get_texture().get_image().save_png("%s/%s_%s_%s.png" % [_arg("out", ""), _arg("tag", "new"), lang, it])
			print("shot ", lang, " ", it, " ", "OK" if ok else "沒開", note)
			if ok and "--tap" in OS.get_cmdline_user_args():
				if it == "lose":  # 真的按撤銷：要關掉失敗畫面、接著玩
					var g: Node = box.get_parent()
					for b: Button in box.find_children("*", "Button", true, false):
						if b.text.contains("撤銷"):
							await _click(b)
							break
					await get_tree().create_timer(1.0).timeout
					print("shot 按撤銷 ", "OK 接著玩" if g._overlay == null and g.board.state == 0 else "沒過")
					continue
				await _tap(box, it)
	get_tree().quit()
