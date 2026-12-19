extends Node
## 森林木匠場景截圖（走主選單真正的流程，不寫存檔）：
##   godot --path . res://tools/carpenter_preview.tscn -- --pixel --out=<資料夾> [--langs=zh,en]

const Themes = preload("res://scripts/core/themes.gd")
const WorldMap = preload("res://scripts/ui/world_map.gd")
const SaveStore = preload("res://scripts/core/save_store.gd")


func _ready() -> void:
	SaveData.enabled = false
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
		for t in Themes.count():
			menu._carpenter_sign(t, WorldMap.rewards(t))
			await _save(sv, "%s/%s_sign_%d.png" % [out, lang, t + 1])
			if t < Themes.count() - 1:
				menu._close_dialog()
				await _wait(2)
		menu._dialog.done.emit()  # 最後一區的木牌 → 結局
		for i in 3:
			menu._dialog.set_page(i)
			await _save(sv, "%s/%s_ending_%d.png" % [out, lang, i + 1])
		menu._dialog.done.emit()  # 擺到營地
		print("拿到方塊：", SaveData.store.owns("carpenter_block"), "　看過結局：", "carpenter_end" in SaveData.store.data["seen_intro"])
		await _save(sv, "%s/%s_camp.png" % [out, lang])
		menu.queue_free()
		SaveData.store = SaveStore.new()
		await _wait(3)
	get_tree().quit()


func _wait(n: int) -> void:
	for k in n:
		await get_tree().process_frame


func _save(sv: SubViewport, path: String) -> void:
	await _wait(14)
	await RenderingServer.frame_post_draw
	sv.get_texture().get_image().save_png(path)
	print("ok ", path)
