extends Node
## 釣魚截圖（不寫存檔）：godot --path . res://tools/fish_preview.tscn -- --pixel --out=<資料夾>

func _ready() -> void:
	SaveData.enabled = false
	load("res://scripts/ui/ui.gd").install_text_fonts(get_tree())
	var out := "user://"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out = a.substr(6)
	var FI = load("res://scripts/core/fishing.gd")
	var i := 1
	for spot in ["pond", "boat", "lake"]:
		var sv := SubViewport.new()
		sv.size = Vector2i(720, 1280)
		sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		add_child(sv)
		var root := Control.new()
		root.theme = load("res://scripts/ui/ui.gd").theme()
		root.set_anchors_preset(Control.PRESET_FULL_RECT)
		sv.add_child(root)
		SaveData.store.data["fishing"]["count"] = 0
		var d := ""
		var slot := 0
		for k in 300:  # 找一天三個影子裡有這個地點的大魚（池塘找寶物）
			d = "2026-%02d-%02d" % [k / 28 + 1, k % 28 + 1]
			var ids: Array = FI.shadows(d, 0, false, "", spot).map(func(c): return String(c["id"]))
			slot = ids.find({"pond": "rare", "boat": "pike", "lake": "rainbow"}[spot])
			if slot >= 0:
				break
		var g: Control = load("res://scripts/ui/fishing_game.gd").new()
		g.date = d
		g.spot = spot
		root.add_child(g)
		await _save(sv, "%s/f%d.png" % [out, i], 1.0)
		g.choose(slot)
		await _save(sv, "%s/f%d.png" % [out, i + 1], 0.9)
		g._finish(true, "")
		await _save(sv, "%s/f%d.png" % [out, i + 2], 1.2)
		i += 3
		sv.queue_free()
	get_tree().quit()


func _save(sv: SubViewport, path: String, sec: float) -> void:
	await get_tree().create_timer(sec).timeout
	await RenderingServer.frame_post_draw
	sv.get_texture().get_image().save_png(path)
