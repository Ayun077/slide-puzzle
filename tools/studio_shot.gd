extends Node
## 工坊官網用的關卡截圖（2026-12-26）：--tool=studio_shot --pixel --out=<資料夾> [--levels=12,33,40]
## 用假的存檔，不動真正的存檔。

const Session = preload("res://scripts/core/session.gd")


func _arg(key: String, def: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + key + "="):
			return a.substr(key.length() + 3)
	return def


func _ready() -> void:
	SaveData.enabled = false
	I18n.set_language("zh", false)
	AdManager.instant = true
	var st = load("res://scripts/core/save_store.gd").new()
	st.data["seen_intro"].append_array(["ftue_welcome", "ftue_l1", "boss"] + load("res://scripts/ui/game_a.gd").INTROS.keys())
	for i in range(1, 60):
		st.mark_cleared("a", i, 3)
	st.data["gold"] = 1860
	SaveData.store = st
	for lv: String in _arg("levels", "12,33,40").split(","):
		Session.proto = "a"
		Session.level = int(lv)
		var sv := SubViewport.new()
		sv.size = Vector2i(720, 1280)
		sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		add_child(sv)
		var g = load("res://scenes/game_a.tscn").instantiate()
		sv.add_child(g)
		for i in 6:
			await get_tree().process_frame
		if g._overlay:
			g._close_overlay()
		g._end_observe(false)
		var sol: Array = g.level["solution"]
		for k in int(sol.size() * float(_arg("part", "0.3"))):
			g._on_tap(int(sol[k]))
			for i in 90:  # 等動畫；有上限，不會卡住
				await get_tree().process_frame
				if not g._moving:
					break
		print("tapped ", lv, " moving=", g._moving)
		for i in 150:  # 等碎片和提示字都消失
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		sv.get_texture().get_image().save_png(_arg("out", "") + "/camp_%s.png" % lv)
		print("shot ", lv)
		sv.queue_free()
	get_tree().quit()
