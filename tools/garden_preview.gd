extends Node
## 菜圃截圖（不寫存檔）：godot --path . res://tools/garden_preview.tscn -- --pixel --garden-trial --out=<資料夾>

const Garden = preload("res://scripts/core/garden.gd")
const SaveStore = preload("res://scripts/core/save_store.gd")


func _ready() -> void:
	SaveData.enabled = false
	Leaderboard.analytics = null
	Leaderboard.service = load("res://scripts/core/mock_leaderboard.gd").new()
	load("res://scripts/ui/ui.gd").install_text_fonts(get_tree())
	var out := "user://"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out = a.substr(6)
	SaveData.start_garden_trial_save()
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--lang="):
			I18n.set_language(a.substr(7), false)
	var sv := SubViewport.new()
	sv.size = Vector2i(720, 1280)
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
	sv.add_child(menu)
	await _wait(10)
	menu._close_dialog()
	menu.show_cabin("garden")
	await _save(sv, out + "/g1.png")
	var pg = menu._garden_page
	pg._tap(0)
	await _wait(14)
	await _save(sv, out + "/g2.png", 1)
	var i := 3
	for s in ["spring", "summer", "autumn", "winter"]:
		Garden.trial_season = s
		var ps: Array = Garden.plots(SaveData.store)
		var ids := Garden.seeds(s).map(func(c): return String(c["id"]))
		ps[0] = {"crop": ids[3], "grow": 5, "shown": 5}
		ps[1] = {"crop": ids[i % 3], "grow": 9, "shown": 9}
		ps[2] = {"crop": ids[3], "grow": [0, 1, 4, 4][i - 3], "shown": 9}
		menu.show_cabin("garden")
		await _save(sv, "%s/g%d.png" % [out, i])
		i += 1
	menu.forest.show_request()
	await _save(sv, out + "/g7.png")
	menu.show_cabin("out")
	await _save(sv, out + "/g8.png")
	menu.queue_free()
	# 照解答真的過一關：菜圃要長一階、結算卡要寫出來
	Garden.plots(SaveData.store)[0] = {"crop": "crop_carrot", "grow": 1, "shown": 1}
	var S = load("res://scripts/core/session.gd")
	S.proto = "a"
	S.level = 11
	var g: Node = load("res://scenes/game_a.tscn").instantiate()
	sv.add_child(g)
	await get_tree().create_timer(1.5).timeout
	if is_instance_valid(g._overlay):  # 頭目、新機制說明卡
		g._overlay.queue_free()
		g._overlay = null
	for id in g.level["solution"]:
		g.board.tap(int(id))
	print("過關：", g.board.state == 1, "　", g.board.state)
	g._check_end()
	await get_tree().create_timer(3.0).timeout
	print("胡蘿蔔長到：", Garden.plots(SaveData.store)[0])
	await _save(sv, out + "/g9.png")
	get_tree().quit()


func _wait(n: int) -> void:
	for k in n:
		await get_tree().process_frame


func _save(sv: SubViewport, path: String, n: int = 20) -> void:
	await _wait(n)
	await RenderingServer.frame_post_draw
	sv.get_texture().get_image().save_png(path)
