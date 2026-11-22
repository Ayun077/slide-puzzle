extends Control
## 原型 B 遊玩畫面：拖曳放疊、播放自動分類/傾斜事件動畫

const Ui = preload("res://scripts/ui/ui.gd")
const Session = preload("res://scripts/core/session.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const BBoard = preload("res://scripts/proto_b/b_board.gd")
const BBoardView = preload("res://scripts/ui/b_board_view.gd")

var board := BBoard.new()
var level := {}
var level_no := 1
var view: BBoardView
var busy := false
var shown_score := 0

var _title: Label
var _score: Label
var _tilt: Label
var _bar: Control
var _overlay: Control
var _vp := Vector2(720, 1280)
var _top := 0.0


func _ready() -> void:
	theme = Ui.theme()
	level_no = Session.level
	level = LevelLib.load_level("b", level_no)
	_vp = get_viewport_rect().size
	_build()
	start()


func _build() -> void:
	Ui.background(self)
	var ins := Ui.safe_insets(self)
	_top = 24.0 + ins.x
	var bar := HBoxContainer.new()
	bar.position = Vector2(24, _top)
	bar.size = Vector2(_vp.x - 48, 84)
	bar.add_theme_constant_override("separation", 16)
	add_child(bar)
	var back := Ui.button("‹ 選關", Vector2(150, 80))
	back.pressed.connect(_to_menu)
	bar.add_child(back)
	_title = Ui.label("", 36)
	_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bar.add_child(_title)
	var retry := Ui.button("重來", Vector2(130, 80))
	retry.pressed.connect(start)
	bar.add_child(retry)

	_score = Ui.label("", 34)
	_score.position = Vector2(0, _top + 96)
	_score.size = Vector2(_vp.x, 48)
	add_child(_score)
	_bar = Control.new()
	_bar.position = Vector2(80, _top + 150)
	_bar.size = Vector2(_vp.x - 160, 16)
	_bar.draw.connect(_draw_bar)
	add_child(_bar)
	_tilt = Ui.label("", 26, Ui.ACCENT)
	_tilt.position = Vector2(0, _top + 176)
	_tilt.size = Vector2(_vp.x, 40)
	add_child(_tilt)

	view = BBoardView.new()
	view.position = Vector2.ZERO
	view.size = _vp
	view.draw.connect(_draw_tilt_arrow)
	add_child(view)
	view.dropped.connect(_on_drop)


func start() -> void:
	if _overlay:
		_overlay.queue_free()
		_overlay = null
	busy = false
	if level.is_empty():
		_title.text = "找不到關卡"
		return
	board.record = true
	board.load_level(level)
	var ins := Ui.safe_insets(self)
	var board_top := _top + 230
	var offers_h := 250.0
	var board_rect := Rect2(Vector2(20, board_top), Vector2(_vp.x - 40, _vp.y - board_top - offers_h - ins.y))
	view.setup(board, board_rect, _vp.y - offers_h * 0.5 - ins.y)
	view.locked = false
	view.hidden_top = {}
	view.ghosts = []
	view.flashes = {}
	shown_score = 0
	_title.text = "第 %d 關" % level_no
	_refresh()


func _refresh() -> void:
	_score.text = "分數 %d / %d" % [shown_score, board.target]
	var n := board.moves_until_tilt()
	_tilt.text = "再 %d 手，盤面往「%s」傾斜" % [n, BBoard.DIR_NAMES[board.next_tilt]]
	_bar.queue_redraw()
	view.queue_redraw()


func _draw_bar() -> void:
	var r := Rect2(Vector2.ZERO, _bar.size)
	_bar.draw_rect(r, Ui.BG2)
	var f := clampf(float(shown_score) / maxf(1.0, board.target), 0.0, 1.0)
	_bar.draw_rect(Rect2(Vector2.ZERO, Vector2(r.size.x * f, r.size.y)), Ui.GOOD)


func _draw_tilt_arrow() -> void:
	if board == null or board.cells.is_empty():
		return
	# 盤面右上角的方向指示
	var c := Vector2(_vp.x - 70, _top + 280)
	var v := BBoard.dir_vector(board.next_tilt)
	var p := Vector2(-v.y, v.x)
	var urgent := board.moves_until_tilt() == 1
	var col := Ui.DANGER if urgent else Ui.ACCENT
	view.draw_colored_polygon(BBoardView.hex_points(c, 42), Ui.BG2)
	view.draw_line(c - v * 22, c + v * 8, col, 8, true)
	view.draw_colored_polygon(PackedVector2Array([c + v * 28, c + v * 6 + p * 15, c + v * 6 - p * 15]), col)


func _on_drop(offer: int, cell: int) -> void:
	if busy or board.state != BBoard.State.PLAYING:
		return
	if not board.place(offer, cell):
		return
	busy = true
	view.locked = true
	await _play_events(board.events)
	view.display = board.stacks.duplicate()
	view.hidden_top = {}
	view.ghosts = []
	shown_score = board.score
	busy = false
	view.locked = false
	_refresh()
	_check_end()


func _play_events(evs: Array) -> void:
	for ev in evs:
		var after: Array = ev["after"]
		match String(ev["type"]):
			"place":
				view.display = after
				view.queue_redraw()
				await get_tree().create_timer(0.05).timeout
			"move":
				var from := int(ev["from"])
				var to := int(ev["to"])
				var cnt := int(ev["count"])
				var colors := PackedByteArray()
				for k in cnt:
					colors.append(int(ev["color"]))
				view.display = after
				view.hidden_top = {to: cnt}
				var a := view.cell_center(from) + view.stack_top_offset(after[from].size())
				var b := view.cell_center(to) + view.stack_top_offset(after[to].size() - cnt)
				view.ghosts = [{"colors": colors, "a": a, "b": b}]
				await _tween_ghosts(0.2)
				view.hidden_top = {}
				view.ghosts = []
				view.queue_redraw()
			"clear":
				view.display = after
				shown_score = int(ev["score"])
				Ui.vibrate(40)
				_refresh()
				await _flash(int(ev["cell"]))
			"tilt":
				var moves: Array = ev["moves"]
				view.display = after
				var hid := {}
				var gs := []
				for m in moves:
					var f := int(m[0])
					var t := int(m[1])
					hid[t] = after[t].size()
					gs.append({"colors": after[t], "a": view.cell_center(f), "b": view.cell_center(t)})
				view.hidden_top = hid
				view.ghosts = gs
				_tilt.text = "盤面往「%s」傾斜！" % BBoard.DIR_NAMES[int(ev["dir"])]
				Ui.vibrate(80)
				await _tween_ghosts(0.36 if not moves.is_empty() else 0.15)
				view.hidden_top = {}
				view.ghosts = []
				view.queue_redraw()


func _tween_ghosts(t: float) -> void:
	view.ghost_t = 0.0
	var tw := create_tween()
	tw.tween_method(_set_ghost_t, 0.0, 1.0, t).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN_OUT)
	await tw.finished


func _set_ghost_t(v: float) -> void:
	view.ghost_t = v
	view.queue_redraw()


func _flash(cell: int) -> void:
	var tw := create_tween()
	tw.tween_method(_set_flash.bind(cell), 1.0, 0.0, 0.3)
	await tw.finished
	view.flashes.erase(cell)


func _set_flash(v: float, cell: int) -> void:
	view.flashes[cell] = v
	view.queue_redraw()


func _check_end() -> void:
	if board.state == BBoard.State.PLAYING or _overlay:
		return
	var total := LevelLib.count("b")
	if board.state == BBoard.State.WON:
		SaveData.mark_cleared("b", level_no, board.score)
		var btns := []
		if level_no < total:
			btns.append(["下一關", _next, Ui.ACCENT])
		btns.append(["重來", start])
		btns.append(["選關", _to_menu])
		_overlay = Ui.overlay(self, "過關！", "分數 %d · 放了 %d 疊" % [board.score, board.placed], Ui.GOOD, btns)
	else:
		_overlay = Ui.overlay(self, "失敗", "盤面放滿了（分數 %d / %d）" % [board.score, board.target], Ui.DANGER, [["重來", start, Ui.ACCENT], ["選關", _to_menu]])


func _next() -> void:
	Session.level = level_no + 1
	get_tree().reload_current_scene()


func _to_menu() -> void:
	Session.open_select = "b"
	get_tree().change_scene_to_file("res://scenes/main_menu.tscn")
