extends Node
## 觸控捲動檢查（2026-11-24）：模擬手機上「手指按在按鈕上往上拖」，確認清單會捲動、按鈕不會被誤按；
## 另外確認「點一下」按鈕照樣有反應。
##   godot --path . -- --tool=scroll_check

var _sv: SubViewport
var _ok := true


func _ready() -> void:
	SaveData.enabled = false
	I18n.set_language("zh", false)
	AdManager.instant = true
	Input.emulate_touch_from_mouse = true  # 讓電腦上的滑鼠事件走觸控那條路（手機上本來就是）
	_sv = SubViewport.new()
	_sv.size = Vector2i(720, 1280)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
	_sv.add_child(menu)
	await _frames(5)
	menu.show_store()
	await _frames(10)
	var sc := _find_scroll(menu)
	if sc == null:
		print("✗ 找不到捲動區")
		get_tree().quit(1)
		return
	var btn := _find_button(sc, sc.get_global_rect())
	print("捲動區高度 %d，內容高度 %d" % [int(sc.size.y), int(sc.get_v_scroll_bar().max_value)])
	var hits := [0]
	if btn:
		btn.pressed.connect(func() -> void: hits[0] += 1)
		print("按在按鈕上拖：%s（mouse_filter=%d）" % [btn.get_class(), btn.mouse_filter])
	var start := btn.get_global_rect().get_center() if btn else sc.get_global_rect().get_center()
	# 1) 按住往上拖 300px
	var before := sc.scroll_vertical
	await _press(start, true)
	for k in 15:
		await _move(start + Vector2(0, -20.0 * (k + 1)))
	await _press(start + Vector2(0, -300), false)
	await _frames(10)
	var moved := sc.scroll_vertical - before
	_check(moved > 100, "按在按鈕上往上拖會捲動（捲了 %d px）" % moved)
	_check(hits[0] == 0, "拖動時按鈕沒有被誤按")
	# 2) 點一下按鈕：要有反應
	await _frames(30)
	var btn2 := _find_button(sc, sc.get_global_rect())
	var hits2 := [0]
	if btn2:
		btn2.pressed.connect(func() -> void: hits2[0] += 1)
		var p := btn2.get_global_rect().get_center()
		await _press(p, true)
		await _press(p, false)
		await _frames(3)
	_check(hits2[0] == 1, "點一下按鈕照樣有反應")
	print("觸控捲動檢查：%s" % ("全部通過" if _ok else "有失敗"))
	get_tree().quit(0 if _ok else 1)


func _check(cond: bool, msg: String) -> void:
	print(("✔ " if cond else "✗ ") + msg)
	if not cond:
		_ok = false


func _frames(n: int) -> void:
	for k in n:
		await get_tree().process_frame


func _press(p: Vector2, down: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.pressed = down
	e.position = p
	e.global_position = p
	e.button_mask = MOUSE_BUTTON_MASK_LEFT if down else 0
	_sv.push_input(e)
	await _frames(2)


func _move(p: Vector2) -> void:
	var e := InputEventMouseMotion.new()
	e.position = p
	e.global_position = p
	e.relative = Vector2(0, -20)
	e.button_mask = MOUSE_BUTTON_MASK_LEFT
	_sv.push_input(e)
	await _frames(1)


func _find_scroll(n: Node) -> ScrollContainer:
	if n is ScrollContainer and (n as ScrollContainer).is_visible_in_tree():
		return n
	for c in n.get_children():
		var r := _find_scroll(c)
		if r:
			return r
	return null


## 捲動區裡第一個完整看得到的按鈕
func _find_button(n: Node, area: Rect2) -> BaseButton:
	if n is BaseButton and (n as Control).is_visible_in_tree() and area.encloses((n as Control).get_global_rect()):
		return n
	for c in n.get_children():
		var r := _find_button(c, area)
		if r:
			return r
	return null
