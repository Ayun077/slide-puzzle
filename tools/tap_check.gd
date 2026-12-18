extends Node
## 關卡連點與提示欄檢查（2026-12-17）：照內建解法每隔幾毫秒點一塊（真的送觸控事件），確認一下都沒漏，並截圖。
##   godot --path . -- --tool=tap_check --pixel --out=<資料夾> [--lang=en] [--gap=80]

const Session = preload("res://scripts/core/session.gd")

var _sv: SubViewport
var _out := ""
var _bad := 0


func _ready() -> void:
	SaveData.enabled = false
	AdManager.instant = true
	var lang := "zh"
	var gap := 80
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			_out = a.substr(6).trim_suffix("/") + "/"
		elif a.begins_with("--lang="):
			lang = a.substr(7)
		elif a.begins_with("--gap="):
			gap = int(a.substr(6))
	I18n.set_language(lang, false)
	# 第 1 關：新手引導的提示欄
	SaveData.store = load("res://scripts/core/save_store.gd").new()
	SaveData.store.data["seen_intro"].append("opening_l1")
	var g: Node = await _open("a", 1)
	await _shot(lang + "_l1")
	await _tap(g, int(g._ftue_order[0]), 0)
	await _wait(0.6)
	await _tap(g, int(g._ftue_order[1]), 0)
	await _wait(0.6)
	await _shot(lang + "_l1_pair")
	# 2026-12-18 連擊教學：第三下消除後，指著一串三塊的最後面；點下去整串滑出、連擊 ×2
	await _tap(g, int(g._ftue_order[2]), 0)
	await _wait(0.8)
	await _shot(lang + "_l1_lesson")
	var tail: int = g.view.hint_block
	if tail < 0 or g.board.train_of(tail).size() != 3:
		_bad += 1
		print("✗ 第 1 關：消除後沒有出現連擊教學")
	else:
		await _tap(g, tail, 0)
		await _wait(0.9)
		await _shot(lang + "_l1_combo")
		var taught: bool = g.board.streak == 2 and g.board.buffer.is_empty() and g._ftue_step < 0 and g.view.input_enabled
		if not taught:
			_bad += 1
		print("%s 第 1 關連擊教學：連擊 %d、托盤 %s" % ["✓" if taught else "✗", g.board.streak, g.board.buffer])
	for lv: int in [2, 5, 9, 12, 20, 35, 60]:
		SaveData.store = load("res://scripts/core/save_store.gd").new()
		if lv != 2:  # 教學卡看過了，只測點擊
			for k: String in load("res://scripts/ui/game_a.gd").INTROS:
				SaveData.store.data["seen_intro"].append(k)
		g = await _open("a", lv)
		await _shot("%s_l%d" % [lang, lv])
		if g._overlay:
			g._close_overlay()
		var sol: Array = g.level["solution"]
		var want := 0
		# 兩指交錯：單數下用第二根手指點
		for k in sol.size():
			if g.board.state != 0:
				break
			if not g.board.is_alive(int(sol[k])) or int(sol[k]) in g._queue:
				continue
			want += 1
			await _tap(g, int(sol[k]), k % 2 if g.view.input_enabled else 0)
			await _wait(gap / 1000.0)
			if k == 4:
				await _shot("%s_l%d_mid" % [lang, lv])
		await _wait(3.0)
		var ok: bool = g.board.state == 1 and g._overlay != null and g._flights == 0 and g._queue.is_empty()
		if not ok:
			_bad += 1
		print("%s 第 %d 關：點 %d 下、盤面剩 %d 塊、撞牆 %d、state=%d、結算=%s、畫面托盤=%s" % ["✓" if ok else "✗", lv, want, g.board.remaining(), g.board.bumps, g.board.state, g._overlay != null, g._shown_buffer])
		await _shot("%s_l%d_end" % [lang, lv])
	print("連點檢查完成：問題 %d 個" % _bad)
	get_tree().quit(1 if _bad > 0 else 0)


func _open(proto: String, lv: int) -> Node:
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	Session.proto = proto
	Session.level = lv
	_sv = SubViewport.new()
	_sv.size = Vector2i(720, 1280)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	var g: Node = load("res://scenes/game_a.tscn").instantiate()
	_sv.add_child(g)
	await _wait(0.9)
	return g


func _tap(g: Node, b: int, finger: int) -> void:
	var at: Vector2 = g.view.position + g.view.cell_rect(g.board.pos[b]).get_center()
	for down in [true, false]:
		var e: InputEvent
		if finger == 0:
			e = InputEventMouseButton.new()
			e.button_index = MOUSE_BUTTON_LEFT
		else:
			e = InputEventScreenTouch.new()
			e.index = finger
		e.pressed = down
		e.position = at
		_sv.push_input(e, true)
		await get_tree().process_frame


func _wait(s: float) -> void:
	await get_tree().create_timer(s).timeout


func _shot(name: String) -> void:
	if _out == "":
		return
	await RenderingServer.frame_post_draw
	_sv.get_texture().get_image().save_png(_out + name + ".png")
