extends Node
## 過關後真的按「下一關」「重來」「回營地」，看有沒有換到對的地方（2026-12-26）：--tool=next_tap --pixel
## 跟 dialog_shot 不同，這裡把關卡當成真的主場景開。用假的存檔，不動真正的存檔。
const Session = preload("res://scripts/core/session.gd")


func _ready() -> void:
	if get_tree().root.has_meta("next_tap"):  # 回主頁時，主頁看到 --tool 會再開一次這個工具：代表真的到主頁了
		get_tree().root.set_meta("next_tap", get_tree().root.get_meta("next_tap") + 1)
		queue_free()
		return
	get_tree().root.set_meta("next_tap", 0)
	SaveData.enabled = false
	Leaderboard.set_online(false)  # 假成績不要傳到線上
	AdManager.instant = true
	I18n.set_language("zh", false)
	_run.call_deferred()


func _run() -> void:
	var tree := get_tree()
	reparent(tree.root)  # 換場景時才不會被收掉
	for want: String in ["回營地"] if "--short" in OS.get_cmdline_user_args() else ["下一關", "重來", "回營地"]:
		var st = load("res://scripts/core/save_store.gd").new()
		for lv in range(1, 12):
			st.mark_cleared("a", lv, 3)
		for k: String in load("res://scripts/ui/game_a.gd").INTROS:
			st.data["seen_intro"].append(k)
		st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
		st.data["online_off"] = true
		SaveData.store = st
		Session.proto = "a"
		Session.level = 12
		tree.change_scene_to_file("res://scenes/game_a.tscn")
		await tree.create_timer(1.5).timeout
		var g: Node = tree.current_scene
		if g._overlay:
			g._close_overlay()
		for b in g.level["solution"]:
			if g.board.state != 0:
				break
			if g.board.is_alive(int(b)):
				g.view.tapped.emit(int(b))
				await tree.create_timer(0.45).timeout
		await tree.create_timer(3.0).timeout
		var hit: Array = g._overlay.find_children("*", "Button", true, false).filter(func(x: Button) -> bool: return x.text == want)
		var at: Vector2 = (hit[0] as Button).get_global_transform_with_canvas() * ((hit[0] as Button).size * 0.5)
		for down in [true, false]:
			var e := InputEventMouseButton.new()
			e.button_index = MOUSE_BUTTON_LEFT
			e.pressed = down
			e.position = at
			e.global_position = at
			tree.root.push_input(e, true)
			await tree.process_frame
		var seen: Array[String] = []  # 經過哪些場景
		for i in 20:
			await tree.create_timer(0.1).timeout
			var p: String = tree.current_scene.scene_file_path.get_file() if tree.current_scene else "-"
			if seen.is_empty() or seen[-1] != p:
				seen.append(p)
		var now: Node = tree.current_scene
		print("shot 按「", want, "」→ ", now.scene_file_path.get_file() if now else "沒有場景", " 第 ", Session.level, " 關 經過 ", seen, " 重新開始=", is_instance_valid(g) and g.board.state == 0 and g._overlay == null, " 營地頁=", int(tree.root.get_meta("next_tap")) > 0, " 要開的頁=", Session.open_select)
	tree.quit()
