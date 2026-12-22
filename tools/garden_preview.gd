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
	for t in [1, 2, 3, 4]:  # 每一區的三種：先半大，再全熟
		Garden.trial_season = ["spring", "summer", "autumn", "winter"][t - 1]
		var ps: Array = Garden.plots(SaveData.store)
		for k in 3 if t < 4 else 2:
			Garden.trial_next(SaveData.store)
		for k in 3:
			var c: Dictionary = Garden.region(t)[k]
			ps[k] = {"crop": c["id"], "grow": int(c["need"]) - 1, "shown": 9}
			SaveData.store.data["bag"][c["id"]] = 3 + k
		menu.show_cabin("garden")
		await _save(sv, "%s/h%d.png" % [out, i])
		for k in 3:
			ps[k]["grow"] = 9
		menu.show_cabin("garden")
		await _save(sv, "%s/g%d.png" % [out, i])
		i += 1
	menu.forest.show_request()
	await _save(sv, out + "/g7.png")
	menu.show_cabin("out")
	await _wait(5)
	menu.forest.start_fishing("lake")
	await _save(sv, out + "/g10.png")
	menu.forest._cast_with("crop_blueberry")
	await _save(sv, out + "/g11.png")
	menu.show_cabin("out")
	await _save(sv, out + "/g8.png")
	menu.queue_free()
	# 照解答真的過一關：菜圃要長一階、結算卡要寫出來
	Garden.plots(SaveData.store)[0] = {"crop": "crop_carrot", "grow": 1, "shown": 1}
	var S = load("res://scripts/core/session.gd")
	S.proto = "a"
	S.level = 25
	SaveData.store.data["cleared"]["a"] = range(1, 25)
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
