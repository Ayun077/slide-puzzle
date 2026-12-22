extends Node
## 過關卡截圖（2026-12-23）：照內建解法真的打完前幾關，存檔接續，看過關卡和回主頁的樣子。不讀寫真的存檔。
##   godot --path . -- --tool=result_shot --pixel --out=<資料夾> [--lang=en] [--levels=1,2,3]

const Session = preload("res://scripts/core/session.gd")

var _sv: SubViewport
var _out := ""


func _ready() -> void:
	SaveData.enabled = false
	AdManager.instant = true
	var lang := "zh"
	var lvs: Array = [1, 2, 3, 4, 5, 6]
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			_out = a.substr(6).trim_suffix("/") + "/"
		elif a.begins_with("--lang="):
			lang = a.substr(7)
		elif a.begins_with("--levels="):
			lvs = Array(a.substr(9).split(",")).map(func(x: String) -> int: return int(x))
	I18n.set_language(lang, false)
	SaveData.store = load("res://scripts/core/save_store.gd").new()
	for k: String in load("res://scripts/ui/game_a.gd").INTROS:
		SaveData.store.data["seen_intro"].append(k)
	SaveData.store.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
	if "--items" in OS.get_cmdline_user_args():  # 道具教學三句（2026-12-23）
		for it: Array in [[2, "hint"], [3, "undo"], [4, "slot"]]:
			var gi: Node = await _open("res://scenes/game_a.tscn", int(it[0]))
			if gi._overlay:
				gi._close_overlay()
			if it[1] != "hint":
				for b in (gi.level["solution"] as Array).slice(0, 1 if it[1] == "undo" else 2):
					gi.view.tapped.emit(int(b))
					await _wait(0.7)
			gi._teach_item(String(it[1]))
			await _wait(0.42)
			await _shot("%s_item_%s" % [lang, it[1]])
		get_tree().quit()
		return
	for lv: int in lvs:
		var g: Node = await _open("res://scenes/game_a.tscn", lv)
		if g._overlay:
			g._close_overlay()
		for b in g.level["solution"]:
			if g.board.state != 0:
				break
			if g.board.is_alive(int(b)):
				g.view.tapped.emit(int(b))
				await _wait(0.45)
		await _wait(3.2)
		print("第 %d 關 state=%d 結算=%s 收著的貼紙=%s" % [lv, g.board.state, g._overlay != null, Session.held_stickers])
		await _shot("%s_r%d" % [lang, lv])
	var m: Node = await _open("res://scenes/main_menu.tscn", 1)
	await _wait(0.2)
	await _shot(lang + "_home")
	print("回主頁後收著的貼紙=%s 主頁=%s" % [Session.held_stickers, m != null])
	get_tree().quit()


func _open(path: String, lv: int) -> Node:
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	Session.proto = "a"
	Session.level = lv
	_sv = SubViewport.new()
	_sv.size = Vector2i(720, 1280)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	var g: Node = load(path).instantiate()
	_sv.add_child(g)
	await _wait(0.9)
	return g


func _wait(s: float) -> void:
	await get_tree().create_timer(s).timeout


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	_sv.get_texture().get_image().save_png(_out + name + ".png")
