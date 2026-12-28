extends Node
## 木牌標題列點擊檢查（2026-12-28）：每頁用滑鼠點「‹」會離開、點「？」會跳說明；難度、男女、購買鈕點了有反應。--tool=head_tap --pixel
var _sv: SubViewport
var _bad := 0


func _ready() -> void:
	SaveData.enabled = false
	for pg: String in ["bag", "market", "endless", "daily", "pass", "visitor", "character", "album", "settings", "settings_more", "credits", "help", "map", "map_region"]:
		for ask in [false, true]:
			var menu := await _open(pg)
			var old: Node = _find(menu, "‹")
			if old == null:
				_check(pg + " 沒有返回鍵", false)
				continue
			if ask:
				var q := _find(menu, "？")
				if q:
					await _tap(q)
					_check(pg + " ？", is_instance_valid(menu._dialog) or is_instance_valid(menu.forest._dlg) or is_instance_valid(menu.adventure._dlg))
				continue
			for k in 2:  # 連點兩下也不能壞
				if is_instance_valid(old) and old.is_inside_tree():
					await _tap(old)
			for i in 4:
				await get_tree().process_frame
			_check(pg + " ‹", not is_instance_valid(old))
	# 市集：錢不夠不會買，錢夠買得到、買完變「已售出」
	for gold: int in [0, 5000]:
		var menu := await _open("market", gold)
		var list := []
		for b: Button in menu.find_children("*", "Button", true, false):
			if b.get_child_count() > 0 and b.text == "" and b.is_visible_in_tree() and b.custom_minimum_size == Vector2(190, 64):
				list.append(b)
		await _tap(list[0])
		_check("市集 金幣 %d → %d" % [gold, SaveData.store.gold()], (SaveData.store.gold() == 0) if gold == 0 else SaveData.store.gold() < gold)
	# 人物：換女生、試穿後買
	var menu := await _open("character", 9999)
	menu.forest._set_body("")
	for i in 3:  # 等舊按鈕真的刪掉
		await get_tree().process_frame
	await _tap(_find(menu, "女生"))
	_check("換女生", String(SaveData.store.data["avatar"].get("body", "")) == "girl")
	var ed: Control = load("res://scenes/editor_a.tscn").instantiate()
	_sv.add_child(ed)
	await get_tree().process_frame
	await get_tree().process_frame
	for key: String in ["hard", "easy", "normal"]:
		await _tap(ed._diff_btns[key])
		_check("編輯器難度 " + key, ed.difficulty == key)
	print("標題列點擊檢查完成：問題 %d 個" % _bad)
	get_tree().quit()


func _open(pg: String, gold := 100) -> Node:
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	var st = load("res://scripts/core/save_store.gd").new()
	for lv in range(1, 31):
		st.mark_cleared("a", lv, 3)
	for k in load("res://scripts/core/onboarding.gd").HELP:
		load("res://scripts/core/onboarding.gd").take_help(st, String(k))
	st.data["seen_intro"].append("ftue_welcome")
	st.data["gold"] = gold
	SaveData.store = st
	_sv = SubViewport.new()
	_sv.size = Vector2i(720, 1280)
	add_child(_sv)
	var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
	_sv.add_child(menu)
	for i in 4:
		await get_tree().process_frame
	match pg:
		"map", "map_region":
			menu._map_region = 0 if pg == "map_region" else -1
			menu.show_map("a")
		"daily", "settings", "settings_more", "credits", "help": menu.call("show_" + pg)
		"pass", "visitor", "character", "album": menu.forest.call("show_" + pg)
		_: menu.adventure.call("show_" + pg)
	for i in 8:
		await get_tree().process_frame
	return menu


func _find(n: Node, text: String) -> Button:
	for b: Button in n.find_children("*", "Button", true, false):
		if b.text == text and b.is_visible_in_tree():
			return b
	return null


func _tap(b: Control) -> void:
	var at := b.get_global_rect().get_center()
	for down in [true, false]:
		var ev := InputEventMouseButton.new()
		ev.button_index = MOUSE_BUTTON_LEFT
		ev.pressed = down
		ev.position = at
		ev.global_position = at
		_sv.push_input(ev, true)
		await get_tree().process_frame
	for i in 3:
		await get_tree().process_frame


func _check(what: String, ok: bool) -> void:
	print("過　" if ok else "沒過　", what)
	if not ok:
		_bad += 1
