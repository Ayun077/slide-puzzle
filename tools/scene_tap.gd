extends Node
## 四頁場景版點擊檢查：每個按鍵中心真的點得到（沒被別的東西蓋住）、按了不出錯。--tool=scene_tap --pixel
func _ready() -> void:
	SaveData.enabled = false
	var AP = load("res://scripts/proto_a/a_pictures.gd")
	var AC = load("res://scripts/proto_a/a_custom.gd")
	var bad := 0
	for pg in ["main", "festival", "modes", "records", "custom"]:
		for h in [1280, 1600]:
			var st = load("res://scripts/core/save_store.gd").new()
			for lv in range(1, 31):
				st.mark_cleared("a", lv, 3)
			st.data["custom"].append({"name": "西瓜", "code": AC.encode(AP.PICTURES[5]["rows"], "西瓜", "normal")})
			st.data["seen_intro"].append("ftue_welcome")
			SaveData.store = st
			var sv := SubViewport.new()
			sv.size = Vector2i(720, h)
			add_child(sv)
			var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
			sv.add_child(menu)
			for i in 4:
				await get_tree().process_frame
			menu.adventure.date_override = "2026-12-22"
			match pg:
				"main": menu.show_main()  # 加 --home=scene 測滿版場景（按鍵之外另外點小屋）
				"festival": menu.adventure.show_festival()
				"modes": menu.show_challenges()
				"records": menu._show_records()
				"custom": menu.show_custom()
			for i in 6:
				await get_tree().process_frame
			var list := []
			_buttons(menu, list)
			var hits := {}
			for b: Button in list:
				for c in b.pressed.get_connections():
					b.pressed.disconnect(c["callable"])
				b.pressed.connect(func() -> void: hits[b] = true)
			for b: Button in list:
				for down in [true, false]:
					var ev := InputEventMouseButton.new()
					ev.button_index = MOUSE_BUTTON_LEFT
					ev.pressed = down
					ev.position = b.get_global_rect().get_center()
					ev.global_position = ev.position
					sv.push_input(ev, true)
					await get_tree().process_frame
				if not hits.has(b):
					bad += 1
					print("點不到 ", pg, h, " ", b.get_global_rect(), " ", b.text)
			if pg == "main" and menu.home_scene():  # 場景在內容層後面，確認點得到小屋
				var view := _find_view(menu._home_scene)
				var got := []
				for c in view.camp_tapped.get_connections():
					view.camp_tapped.disconnect(c["callable"])
				view.camp_tapped.connect(func(w: String) -> void: got.append(w))
				for down in [true, false]:
					var ev := InputEventMouseButton.new()
					ev.button_index = MOUSE_BUTTON_LEFT
					ev.pressed = down
					ev.position = view.size * Vector2(0.18, 0.55)
					ev.global_position = ev.position
					sv.push_input(ev, true)
					await get_tree().process_frame
				print("點小屋：", got)
				if got != ["house"]:
					bad += 1
			print("%s %d：%d 個按鍵" % [pg, h, list.size()])
			sv.queue_free()
			await get_tree().process_frame
	print("點擊檢查完成：問題 %d 個" % bad)
	get_tree().quit()


func _buttons(n: Node, out: Array) -> void:
	if n is Button and n.is_visible_in_tree() and not n.disabled:
		out.append(n)
	for c in n.get_children():
		_buttons(c, out)


func _find_view(n: Node) -> Control:
	if n.has_signal("camp_tapped"):
		return n
	for c in n.get_children():
		var r := _find_view(c)
		if r:
			return r
	return null
