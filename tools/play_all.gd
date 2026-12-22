extends Node
## 主線每關用真的遊戲畫面打完（2026-12-23）：找卡死、沒跳結算、卡片跑出畫面。加速播放，不讀寫存檔。
##   godot --headless --path . -- --tool=play_all --pixel [--from=1] [--to=100] [--proto=a] [--speed=6] [--ways=solution,hint,items,random]
const Session = preload("res://scripts/core/session.gd")
var _sv: SubViewport
var _bad := 0


func _arg(key: String, def: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + key + "="):
			return a.substr(key.length() + 3)
	return def


func _ready() -> void:
	SaveData.enabled = false
	I18n.set_language("zh", false)
	Engine.time_scale = float(_arg("speed", "6"))
	Engine.max_fps = 0
	var proto := _arg("proto", "a")
	for lv in range(int(_arg("from", "1")), int(_arg("to", "100")) + 1):
		for way in _arg("ways", "solution,hint,items,random").split(","):
			await _play(proto, lv, way)
	print("跑關完成：問題 %d 個" % _bad)
	get_tree().quit(1 if _bad > 0 else 0)


func _play(proto: String, lv: int, way: String) -> void:
	print("… %s%d %s" % [proto, lv, way])
	var st = load("res://scripts/core/save_store.gd").new()
	for k: String in load("res://scripts/ui/game_a.gd").INTROS:
		st.data["seen_intro"].append(k)
	st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
	for k in range(1, lv):
		st.mark_cleared(proto, k, 2)
	SaveData.store = st
	Session.proto = proto
	Session.level = lv
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	_sv = SubViewport.new()
	_sv.size = Vector2i(720, 1280)
	add_child(_sv)
	var g: Node = load("res://scenes/game_a.tscn").instantiate()
	_sv.add_child(g)
	await _wait(1.0)
	if g._overlay:
		g._close_overlay()
	var rng := RandomNumberGenerator.new()
	rng.seed = lv * 7
	var sol: Array = (g.level.get("solution", []) as Array).duplicate()
	var steps := 0
	while g.board.state == 0 and steps < 200:
		steps += 1
		var pick := -1
		if way == "random" or (way == "hint" and steps <= 3):
			var ok := []
			for i in g.board.block_count():
				if g.board.tap_ok(i):
					ok.append(i)
			if not ok.is_empty():
				pick = ok[rng.randi() % ok.size()]
		elif way == "hint":
			g.view.hint_block = -1
			st.add_item("hint", 1)
			g._do_hint()
			pick = g.view.hint_block
			if pick < 0:
				if not g.board.can_undo():
					break
				st.add_item("undo", 1)
				g._do_undo()
				await _wait(0.2)
				continue
		else:
			while not sol.is_empty() and pick < 0:
				if g.board.is_alive(int(sol[0])):
					pick = int(sol[0])
				sol.pop_front()
		if pick < 0:
			break
		if _arg("trace", "") != "":
			print("  步%d 點%d 剩%d 托盤%s 提示字「%s」" % [steps, pick, g.board.remaining(), str(g.board.buffer), str(g._tip_text()) if g.has_method("_tip_text") else ""])
		g.view.tapped.emit(pick)
		await _wait(0.5)
		if way == "items" and steps == 2:  # 退回一步、加一格，再照解法走
			st.add_item("undo", 1)
			st.add_item("slot", 1)
			var before: int = g.board.remaining()
			g._do_undo()
			await _wait(0.2)
			if g.board.remaining() > before:
				sol.push_front(pick)
			g._do_slot()
			await _wait(0.2)
	await _wait(4.0)
	var why := ""
	if g.board.state == 0:
		why = "還沒結束（剩 %d 塊、第 %d 步）" % [g.board.remaining(), steps]
	elif g._overlay == null:
		why = "結束了但沒有跳結算"
	elif way != "random" and not (way == "hint" and steps <= 3) and g.board.state != 1:  # 提示那種開頭三步是亂點的，還沒用到提示就輸不算
		why = "沒過關（%s）" % g.board.lose_reason
	else:
		var low := 0.0
		var top := 9999.0
		for c in g._overlay.find_children("*", "PanelContainer", true, false):
			var r: Rect2 = c.get_global_rect()
			low = maxf(low, r.end.y)
			top = minf(top, r.position.y)
		if low > 1281.0 or top < -1.0:
			why = "結算卡超出畫面（%d～%d）" % [top, low]
	if g._flights != 0 or not g._queue.is_empty():
		why += "；飛行中 %d、排隊 %d" % [g._flights, g._queue.size()]
	if why != "":
		_bad += 1
		print("✗ %s%d %s：%s" % [proto, lv, way, why])


func _wait(s: float) -> void:
	await get_tree().create_timer(s).timeout
