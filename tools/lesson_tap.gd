extends Node
## 關卡裡的道具教學：真的用滑鼠玩第 2、3、4、6 關（撤銷要撞到扣愛心才教；第 5 關是頭目關，不教）。加 --idle 用停著不動觸發提示（沒加就用連撞兩次）；加 --gif 把撤銷那段逐格拍下來，看教學什麼時候跳、關掉後有沒有繼續、會不會再跳第二次。
##   APPDATA=<暫存資料夾>/lesson_save godot --path . -- --tool=lesson_tap --pixel --out=<資料夾> [--lang=es] [--h=1600]
## 會真的存檔，所以一定要換掉 APPDATA，沒換就不跑。

const Session = preload("res://scripts/core/session.gd")
var _sv: SubViewport
var _bad := 0
var _lang := "zh"
var _h := 1280
var _out := "."

func _ready() -> void:
	if get_tree().root.has_meta("lesson_tap"):
		return
	get_tree().root.set_meta("lesson_tap", true)
	if not OS.get_user_data_dir().contains("lesson_save"):
		print("shot 沒換存檔位置，不跑")
		get_tree().quit()
		return
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			_out = a.substr(6)
		elif a.begins_with("--lang="):
			_lang = a.substr(7)
		elif a.begins_with("--h="):
			_h = int(a.substr(4))
	Leaderboard.set_online(false)
	I18n.set_language(_lang, false)
	var st = load("res://scripts/core/save_store.gd").new()
	st.data["online_off"] = true
	SaveData.store = st
	for k: String in load("res://scripts/ui/game_a.gd").INTROS:
		st.data["seen_intro"].append(k)
	st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask", "tip_combo"])
	for lv in range(1, 4):
		st.mark_cleared("a", lv, 3)
	await _all()
	print("shot ", "全部過" if _bad == 0 else "有 %d 項沒過" % _bad)
	get_tree().quit()

func _all() -> void:
	for e: Array in [[2, "hint"], [3, ""], [4, "undo"], [6, "slot"]]:
		await _play(int(e[0]), String(e[1]))
	await _extra()

func _play(lv: int, key: String) -> void:
	var g: Node = await _open(lv)
	var n := 0
	if key == "hint":
		_ok("第 2 關開場不跳教學", g._lesson == "" and g._overlay == null)
		if "--idle" in OS.get_cmdline_user_args():  # 一塊都沒點就停著，也要教
			await _wait(7.5)
			_ok("  停 8 秒還不跳", g._lesson == "")
			await _wait(3.5)
		else:
			await _click(g.view.get_global_transform() * g.view._block_rect(int(g.level["solution"][0])).get_center())
			await _wait(1.0)
			_ok("  滑出一塊也不跳", g._lesson == "")
			await _bump(g)
			_ok("  撞一次還不跳", g._lesson == "")
			await _bump(g)
		_ok("第 2 關卡住就教提示", g._lesson == "hint")
	elif key == "" or key == "undo":
		var full: int = g.board.hearts
		await _bump(g)
		if key == "":  # 新手關撞到不扣愛心，不教
			_ok("第 3 關撞到不扣愛心，也不跳教學", g._lesson == "" and g.board.hearts == full)
			await _click(g.view.get_global_transform() * g.view._block_rect(int(g.level["solution"][0])).get_center())
			await _wait(1.0)
			_ok("  滑出一塊也不跳", g._lesson == "")
			return
		_ok("第 4 關撞到扣一顆愛心", g.board.hearts == full - 1)
	var order: Array = range(g.board.block_count()) if key == "slot" else g.level["solution"]
	while g._lesson == "" and n < 12:
		var went := false
		for b in order:
			if not g.board.is_alive(int(b)) or not g.board.tap_ok(int(b)):
				continue
			if key == "slot" and g.board.current_color(int(b)) in g.board.buffer:
				continue  # 盡量放不同色，讓托盤快滿
			await _click(g.view.get_global_transform() * g.view._block_rect(int(b)).get_center())
			went = true
			break
		n += 1
		await _wait(0.9)
		if not went:
			break
	_ok("第 %d 關跳出 %s 教學（點了 %d 塊）" % [lv, key, n], g._lesson == key)
	if g._lesson != key:
		return
	await _wait(0.8)
	await _shot("lesson_%s" % key)
	if key == "undo" and "--gif" in OS.get_cmdline_user_args():
		var d: Control = g._overlay.find_children("*", "Control", true, false).filter(func(c: Node) -> bool: return "_start" in c and "item" in c)[0]
		for k in 44:
			d.at = k / 10.0
			await get_tree().process_frame
			await _shot("gif_%02d" % k)
		d.at = -1.0
	var left: int = g.board.remaining()
	await _click(Vector2(360, 60))
	_ok("  看的時候盤面不會動", g.board.remaining() == left)
	var spent: int = Time.get_ticks_msec() - g._start_ms
	var btn: Button = null
	for b: Button in g._overlay.find_children("*", "Button", true, false):
		btn = b
	await _click(btn.get_global_rect().get_center())
	await _wait(0.2)
	_ok("  按知道了就關掉", g._overlay == null and g._lesson == "")
	_ok("  看示範的時間沒算進去", Time.get_ticks_msec() - g._start_ms < spent, [spent, Time.get_ticks_msec() - g._start_ms])
	var tool: Button = {"hint": g._hint_btn, "undo": g._undo_btn, "slot": g._slot_btn}[key]
	await _wait(0.25)
	_ok("  該按的那顆在閃", tool.scale.x > 1.01, tool.scale.x)
	await _shot("after_%s" % key)
	var had: int = SaveData.item_count(key)
	await _click(tool.get_global_rect().get_center())
	await _wait(1.2)
	_ok("  照著按，道具真的用掉", SaveData.item_count(key) == had - 1 and {"hint": g.view.hint_block >= 0, "undo": g.board.hearts == 3 and g.board.remaining() == left, "slot": g.board.slot_expanded}[key], [had, SaveData.item_count(key)])
	g = await _open(lv)
	for b in g.level["solution"].slice(0, 2):
		await _click(g.view.get_global_transform() * g.view._block_rect(int(b)).get_center())
		await _wait(0.9)
	if key == "undo":
		await _bump(g)
	_ok("  重玩不會再跳", g._lesson == "")

## 彈弓在的時候連撞第二次：先擋下扣愛心，再教提示；自己按過燈泡的人不再教
func _extra() -> void:
	var seen: Array = SaveData.store.data["seen_intro"]
	seen.erase("tip_item_hint")
	var g: Node = await _open(4)
	var full: int = g.board.hearts
	g._slingshot = true
	g._misses = 1
	await _bump(g)
	_ok("彈弓還在時第二次撞到：愛心沒少、彈弓用掉、教提示", g.board.hearts == full and not g._slingshot and g._lesson == "hint", [g.board.hearts, g._slingshot, g._lesson])
	seen.erase("tip_item_hint")
	g = await _open(4)
	await _click(g._hint_btn.get_global_rect().get_center())
	await _wait(1.0)
	await _bump(g)
	await _bump(g)
	_ok("自己按過燈泡就不再教", "tip_item_hint" in seen and g._lesson == "", g._lesson)

func _bump(g: Node) -> void:
	for b in g.board.block_count():
		if g.board.is_alive(b) and not g.board.is_locked(b) and not g.board.tap_ok(b):
			await _click(g.view.get_global_transform() * g.view._block_rect(b).get_center())
			await _wait(1.0)
			return

func _ok(what: String, good: bool, more = "") -> void:
	print("shot ", "過 " if good else "沒過 ", what, " ", more)
	if not good:
		_bad += 1

func _open(lv: int) -> Node:
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	Session.proto = "a"
	Session.level = lv
	_sv = SubViewport.new()
	_sv.size = Vector2i(720, _h)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	var g: Node = load("res://scenes/game_a.tscn").instantiate()
	_sv.add_child(g)
	await _wait(1.2)
	return g

func _click(p: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = p
		e.global_position = p
		_sv.push_input(e)
		await get_tree().process_frame

func _wait(s: float) -> void:
	await get_tree().create_timer(s).timeout

func _shot(n: String) -> void:
	await RenderingServer.frame_post_draw
	_sv.get_texture().get_image().save_png("%s/%s_%s.png" % [_out, _lang, n])
