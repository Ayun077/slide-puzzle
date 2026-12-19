extends Node
## 森林木匠場景截圖（走主選單真正的流程，不寫存檔）：
##   godot --path . res://tools/carpenter_preview.tscn -- --pixel --out=<資料夾> [--langs=zh,en]

const Themes = preload("res://scripts/core/themes.gd")
const WorldMap = preload("res://scripts/ui/world_map.gd")
const Session = preload("res://scripts/core/session.gd")
const MockLeaderboard = preload("res://scripts/core/mock_leaderboard.gd")
const SaveStore = preload("res://scripts/core/save_store.gd")


func _ready() -> void:
	SaveData.enabled = false
	Leaderboard.analytics = null
	Leaderboard.service = MockLeaderboard.new()
	SaveData.store = SaveStore.new()
	load("res://scripts/ui/ui.gd").install_text_fonts(get_tree())
	var out := "user://"
	var langs := ["zh"]
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out = a.substr(6)
		elif a.begins_with("--langs="):
			langs = Array(a.substr(8).split(","))
	var sv := SubViewport.new()
	sv.size = Vector2i(720, 1280)
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	for lang in langs:
		I18n.set_language(lang, false)
		var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
		sv.add_child(menu)
		await _wait(10)
		menu._close_dialog()
		for t in (0 if "--batch2" in OS.get_cmdline_user_args() else Themes.count()):
			menu._carpenter_sign(t, WorldMap.rewards(t))
			await _save(sv, "%s/%s_sign_%d.png" % [out, lang, t + 1])
			if t < Themes.count() - 1:
				menu._close_dialog()
				await _wait(2)
		if "--batch2" in OS.get_cmdline_user_args():
			menu._carpenter_ending()
		else:
			menu._dialog.done.emit()  # 最後一區的木牌 → 結局
		for i in 3:
			menu._dialog.set_page(i)
			await _save(sv, "%s/%s_ending_%d.png" % [out, lang, i + 1])
		menu._dialog.done.emit()  # 擺到營地
		print("拿到方塊：", SaveData.store.owns("carpenter_block"), "　看過結局：", "carpenter_end" in SaveData.store.data["seen_intro"])
		await _save(sv, "%s/%s_camp.png" % [out, lang])
		await _batch2(sv, menu, "%s/%s" % [out, lang])
		menu.queue_free()
		SaveData.store = SaveStore.new()
		await _wait(3)
	get_tree().quit()


## 第二批：木匠來訪、信、營地的小方塊、瓶中信、山頂木牌、頭目認輸
func _batch2(sv: SubViewport, menu: Node, pre: String) -> void:
	var st = SaveData.store
	var V = load("res://scripts/core/visitors.gd")
	for i in range(1, 101):
		st.mark_cleared("a", i, 3)
	st.data["visitors"]["date"] = ""
	for k in 5:
		st.data["visitors"]["letters"].append({"v": "bear", "k": k, "date": "2026-01-%02d" % (k + 1)})
	st.data["visitors"]["letters"].append({"v": "hedgehog", "k": 3, "date": "2026-02-01"})
	menu.show_main()
	await _save(sv, pre + "_b1_home.png")
	menu.forest.show_request()
	await _save(sv, pre + "_b2_request.png")
	st.data["bag"][String(V.today(st, SaveData.today())["arg"])] = 9
	menu.forest._deliver_visitor()
	await _wait(20)
	await _save(sv, pre + "_b3_letter.png")
	menu.forest._close()
	menu.show_cabin("out")
	await _wait(260)  # 等「長出新東西」的提示消失
	await _save(sv, pre + "_b4_camp.png")
	st.data["cabin"].append("bottle")
	menu.forest._bottle_note()
	await _wait(20)
	await _save(sv, pre + "_b5_bottle.png")
	menu.forest._close()
	var sc: Control = load("res://scripts/ui/carpenter_scene.gd").new()
	sc.theme_id = "summit"
	sc.title = tr("登頂成功！")
	sc.next_text = tr("下山")
	menu.add_child(sc)
	await _save(sv, pre + "_b6_summit.png")
	sc.queue_free()
	# 頭目認輸：把第 5、100 關照解答拆完（排行榜換成假的、不送統計）
	for lv: int in [5, 100]:
		SaveData.store = SaveStore.new()
		for i in range(1, lv):
			SaveData.store.mark_cleared("a", i, 3)
		SaveData.store.data["seen_intro"].append("boss")
		SaveData.check_stickers()  # 先領掉，不然一次補 99 關的貼紙會把過關卡撐爆
		load("res://scripts/core/star_rewards.gd").grant(SaveData.store)
		Session.proto = "a"
		Session.level = lv
		var g: Node = load("res://scenes/game_a.tscn").instantiate()
		sv.add_child(g)
		await _wait(6)
		g._end_observe(false)

		await _wait(30)
		if is_instance_valid(g._overlay):  # 新方塊說明卡
			g._overlay.queue_free()
			g._overlay = null
		for id in g.level["solution"]:
			await g._on_tap(int(id))
		for k in 400:
			if g._overlay != null:
				break
			await _wait(1)
		await _wait(150)
		await _save(sv, "%s_b7_boss%d.png" % [pre, lv])
		g.queue_free()
		await _wait(3)


func _wait(n: int) -> void:
	for k in n:
		await get_tree().process_frame


func _save(sv: SubViewport, path: String) -> void:
	await _wait(14)
	await RenderingServer.frame_post_draw
	sv.get_texture().get_image().save_png(path)
	print("ok ", path)
