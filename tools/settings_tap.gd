extends "res://tools/dialog_shot.gd"
## 設定四頁用滑鼠點一遍：--tool=settings_tap --pixel [--h=1280] [--langs=ja]。會存設定，請換掉 APPDATA。

var _bad := 0


func _say(ok: bool, what: String) -> void:
	_bad += int(not ok)
	print("shot ", "過 " if ok else "NG ", what)


func _find(m: Node, key: String, v: Variant) -> Button:
	for b: Button in m.find_children("*", "Button", true, false):
		if not b.is_queued_for_deletion() and b.is_visible_in_tree() and b.has_meta(key) and (v == null or b.get_meta(key) == v):
			return b
	return null


func _titled(m: Node, s: String) -> bool:
	for l: Label in m.find_children("*", "Label", true, false):
		if l.text == s and l.is_visible_in_tree() and not l.is_queued_for_deletion() and l.get_global_rect().position.y < 140:
			return true
	return false


func _back(m: Node) -> void:
	for b: Button in m.find_children("*", "Button", true, false):
		if b.text == "‹" and b.is_visible_in_tree() and not b.is_queued_for_deletion():
			await _click(b)
			break
	await get_tree().create_timer(0.4).timeout


func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	I18n.set_language(_arg("langs", "zh"), false)
	var st = load("res://scripts/core/save_store.gd").new()
	SaveData.store = st
	for lv in range(1, 30):
		st.mark_cleared("a", lv, 3)
	st.data["guide_last"] = 29
	st.data["nickname"] = "Mori"
	st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
	var m: Node = await _open("res://scenes/main_menu.tscn")
	m._close_dialog()
	m.show_settings()
	await get_tree().create_timer(0.4).timeout
	var panel: Node = null
	for c in m.find_children("*", "VBoxContainer", true, false):
		if c.has_signal("changed") and "mode" in c:
			panel = c
	for i in 6:
		var row: Node = panel.get_child(i)
		var before: Dictionary = st.data["settings"].duplicate()
		await _click(row.get_child(-1))
		await get_tree().process_frame
		_say(before.hash() != st.data["settings"].hash(), "第 %d 個開關有反應" % (i + 1))
	await _click(_find(m, "desk", "lang"))
	await get_tree().create_timer(0.4).timeout
	_say(is_instance_valid(m._dialog), "地球儀打開語言")
	m._close_dialog()
	await get_tree().create_timer(0.4).timeout
	for q: Array in [["mail", m.tr("寫信給木匠")], ["more", m.tr("更多設定")], ["thanks", Ui.short("致謝與授權")], ["help", m.tr("遊戲說明")]]:
		await _click(_find(m, "desk", q[0]))
		await get_tree().create_timer(0.5).timeout
		_say(_titled(m, q[1]), "點「%s」到那一頁" % q[1])
		if _arg("out", "") != "":
			_sv.get_texture().get_image().save_png("%s/tap_%s.png" % [_arg("out", ""), q[0]])
		if q[0] == "thanks":
			for b: Button in m.find_children("*", "Button", true, false):
				if b.text.begins_with("MIT"):
					await _click(b)
					break
			await get_tree().create_timer(0.8).timeout
			_say(_titled(m, "Godot Engine"), "授權名稱點得開全文")
			await _back(m)
			_say(_titled(m, q[1]), "全文返回致謝")
		if q[0] == "help":
			var n := 0
			for b: Button in m.find_children("*", "Button", true, false):
				if b.has_meta("topic") and Rect2(Vector2.ZERO, _sv.size).encloses(b.get_global_rect()):
					await _click(b)
					await get_tree().process_frame
					n += int(is_instance_valid(m._dialog) and not m._dialog.is_queued_for_deletion())
					m._close_dialog()
					await get_tree().process_frame
			_say(n == 22, "說明 22 項都在畫面裡、點得開（%d）" % n)
		await _back(m)
		_say(_find(m, "desk", "lang") != null, "返回設定")
	await _back(m)
	_say(_find(m, "desk", "lang") == null, "設定返回主頁")
	print("shot ", "全部過" if _bad == 0 else "有 %d 項沒過" % _bad)
	get_tree().quit()
