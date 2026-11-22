extends Control
## 原型 A 遊玩畫面：只負責顯示、動畫與轉送輸入，規則在 ABoard

const Ui = preload("res://scripts/ui/ui.gd")
const Session = preload("res://scripts/core/session.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")
const ABoardView = preload("res://scripts/ui/a_board_view.gd")
const PictureView = preload("res://scripts/ui/picture_view.gd")

const SLOT := 112.0
const SLOT_GAP := 14.0
const TOOLS_H := 84.0

var board := ABoard.new()
var level := {}
var level_no := 1
var view: ABoardView
var busy := false
var palette: Array[Color] = []

var _title: Label
var _hearts: Label
var _info: Label
var _thumb: Control
var _undo_btn: Button
var _buffer_ctrl: Control
var _fly_ctrl: Control
var _shown_buffer: Array = []
var _flash_slots: Array = []
var _fly := {}  # 飛行中的方塊 {rect, color, dir}
var _overlay: Control
var _vp := Vector2(720, 1280)
var _top := 0.0


func _ready() -> void:
	theme = Ui.theme()
	level_no = Session.level
	level = LevelLib.load_level("a", level_no)
	_vp = get_viewport_rect().size
	palette = _palette_of(level)
	_build()
	request_start()


static func _palette_of(d: Dictionary) -> Array[Color]:
	var out: Array[Color] = []
	if d.has("palette"):
		for h in d["palette"]:
			out.append(Color(String(h)))
	else:
		out.assign(Ui.PALETTE)
	return out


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
	retry.pressed.connect(request_start)
	bar.add_child(retry)

	_hearts = Ui.label("", 40, Ui.DANGER)
	_hearts.position = Vector2(0, _top + 96)
	_hearts.size = Vector2(_vp.x, 56)
	add_child(_hearts)
	_info = Ui.label("", 24, Ui.DIM)
	_info.position = Vector2(0, _top + 148)
	_info.size = Vector2(_vp.x, 36)
	add_child(_info)

	# 左上角縮圖：提示正在拆哪張圖
	if level.has("picture"):
		var rows: Array = level["picture"]["rows"]
		var px := floorf(84.0 / maxf(rows.size(), String(rows[0]).length()))
		_thumb = PictureView.make(rows, px)
		_thumb.position = Vector2(30, _top + 100)
		add_child(_thumb)

	view = ABoardView.new()
	add_child(view)
	view.tapped.connect(_on_tap)

	_undo_btn = Ui.button("", Vector2(260, 72))
	_undo_btn.add_theme_font_size_override("font_size", 28)
	_undo_btn.pressed.connect(_on_undo_pressed)
	add_child(_undo_btn)

	_buffer_ctrl = Control.new()
	_buffer_ctrl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_buffer_ctrl.draw.connect(_draw_buffer)
	add_child(_buffer_ctrl)
	_fly_ctrl = Control.new()
	_fly_ctrl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_fly_ctrl.set_anchors_preset(Control.PRESET_FULL_RECT)
	_fly_ctrl.draw.connect(_draw_fly)
	add_child(_fly_ctrl)


## 開始一次挑戰：同一關每天只能挑戰 3 次（進入關卡或重來都算一次），用完可以看廣告多一次
func request_start() -> void:
	if level.is_empty():
		start()
		return
	if SaveData.use_attempt("a", level_no):
		start()
	else:
		_show_no_attempts()


func _show_no_attempts() -> void:
	if _overlay:
		_overlay.queue_free()
	_overlay = Ui.overlay(self, "今天的挑戰次數用完了",
		"每一關每天可以挑戰 %d 次，明天會恢復。\n也可以看廣告，多挑戰一次。" % SaveData.DAILY_ATTEMPTS,
		Ui.ACCENT, [["看廣告，再挑戰一次", _on_attempt_ad, Ui.ACCENT], ["選關", _to_menu]])


func _on_attempt_ad() -> void:
	if AdManager.is_busy():
		return
	AdManager.show_rewarded("attempt", _on_attempt_reward)


func _on_attempt_reward() -> void:
	SaveData.add_attempt("a", level_no)
	request_start()


func start() -> void:
	if _overlay:
		_overlay.queue_free()
		_overlay = null
	_set_busy(false)
	_fly = {}
	if level.is_empty():
		_title.text = "找不到關卡"
		return
	board.load_level(level)
	var ins := Ui.safe_insets(self)
	var board_top := _top + 200
	var buf_h := SLOT + 90
	var avail := Vector2(_vp.x - 60, _vp.y - board_top - buf_h - TOOLS_H - 40 - ins.y)
	view.setup(board, avail, palette)
	view.hidden_block = -1
	view.position = Vector2((_vp.x - view.size.x) * 0.5, board_top + (avail.y - view.size.y) * 0.5)
	var buf_w := SLOT * ABoard.BUFFER_SIZE + SLOT_GAP * (ABoard.BUFFER_SIZE - 1)
	_buffer_ctrl.position = Vector2((_vp.x - buf_w) * 0.5, _vp.y - buf_h - 20 - ins.y)
	_buffer_ctrl.size = Vector2(buf_w, buf_h)
	_undo_btn.position = Vector2(_buffer_ctrl.position.x + buf_w - _undo_btn.size.x, _buffer_ctrl.position.y - TOOLS_H + 4)
	_shown_buffer = []
	_flash_slots = []
	var pic_name := ""
	if level.has("picture"):
		pic_name = "　" + String(level["picture"]["name"])
	_title.text = "第 %d 關%s" % [level_no, pic_name]
	_refresh()


func _set_busy(v: bool) -> void:
	busy = v
	if view:
		view.input_enabled = not v


func _refresh() -> void:
	_hearts.text = "♥ ".repeat(board.hearts).strip_edges() + ("  " if board.hearts < ABoard.MAX_HEARTS else "") + "♡ ".repeat(ABoard.MAX_HEARTS - board.hearts).strip_edges()
	_info.text = "剩餘方塊 %d　·　暫存區 %d / %d　·　今日剩 %d 次" % [board.remaining(), _shown_buffer.size(), ABoard.BUFFER_SIZE, maxi(0, SaveData.attempts_left("a", level_no))]
	var n := SaveData.item_count("undo")
	_undo_btn.text = ("↶ 撤銷 ×%d" % n) if n > 0 else "↶ 撤銷（看廣告）"
	_undo_btn.disabled = not board.can_undo() or board.state == ABoard.State.WON
	view.queue_redraw()
	_buffer_ctrl.queue_redraw()


func _on_tap(i: int) -> void:
	if busy or board.state != ABoard.State.PLAYING:
		return
	var res := board.tap(i)
	match res["type"]:
		"bump":
			await _anim_bump(i, int(res["blocker"]))
		"exit":
			await _anim_exit(res)
	_refresh()
	_check_end()


# ---------- 撤銷（道具：沒有就看廣告換一個） ----------

func _on_undo_pressed() -> void:
	if busy or not board.can_undo():
		return
	if SaveData.item_count("undo") > 0:
		_do_undo()
	else:
		_set_busy(true)
		AdManager.show_rewarded("item", _on_undo_ad_reward)


func _on_undo_ad_reward() -> void:
	SaveData.add_item("undo")
	_set_busy(false)
	_do_undo()


func _do_undo() -> void:
	if not board.can_undo() or not SaveData.use_item("undo"):
		_refresh()
		return
	board.undo()
	if _overlay:
		_overlay.queue_free()
		_overlay = null
	_shown_buffer = board.buffer.duplicate()
	_flash_slots = []
	_fly = {}
	view.hidden_block = -1
	_set_busy(false)
	_refresh()


# ---------- 動畫 ----------

func _anim_bump(i: int, blocker: int) -> void:
	_set_busy(true)
	Ui.vibrate(60)
	var d := Vector2(ABoard.DIRS[board.dir[i]])
	var dist := (Vector2(board.pos[blocker] - board.pos[i]).length() - 1.0) * view.cell + view.cell * 0.18
	view.bump_block = i
	var tw := create_tween()
	tw.tween_method(_set_bump.bind(d), 0.0, dist, 0.08 + dist / 2400.0)
	tw.tween_method(_set_bump.bind(d), dist, 0.0, 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	_refresh()
	await tw.finished
	view.bump_block = -1
	view.bump_offset = Vector2.ZERO
	_set_busy(false)


func _set_bump(v: float, d: Vector2) -> void:
	view.bump_offset = d * v
	view.queue_redraw()


func _anim_exit(res: Dictionary) -> void:
	_set_busy(true)
	var i := int(res["block"])
	view.hidden_block = i
	var start_r := view.cell_rect(board.pos[i]).grow(-view.cell * 0.06)
	start_r.position += view.position
	var d := Vector2(ABoard.DIRS[board.dir[i]])
	# 滑到盤面外
	var out_r := start_r
	var board_rect := Rect2(view.position, view.size)
	while board_rect.grow(view.cell * 0.2).intersects(out_r):
		out_r.position += d * view.cell * 0.5
	var slot := int(res["slot"])
	var end_r := Rect2(_buffer_ctrl.position + Vector2(slot * (SLOT + SLOT_GAP), 30) + Vector2(8, 8), Vector2(SLOT - 16, SLOT - 16))
	_fly = {"rect": start_r, "color": int(res["color"]), "dir": board.dir[i]}
	var slide_t := 0.06 + start_r.position.distance_to(out_r.position) / 3200.0
	var tw := create_tween()
	tw.tween_method(func(v: float): _set_fly(start_r, out_r, v), 0.0, 1.0, slide_t)
	tw.tween_method(func(v: float): _set_fly(out_r, end_r, v), 0.0, 1.0, 0.2).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	view.queue_redraw()
	await tw.finished
	_fly = {}
	_fly_ctrl.queue_redraw()
	view.hidden_block = -1
	_shown_buffer = res["buffer_before"]
	_refresh()
	if res["cleared"]:
		_flash_slots = res["cleared_slots"].duplicate()
		Ui.vibrate(30)
		_buffer_ctrl.queue_redraw()
		await get_tree().create_timer(0.18).timeout
		_flash_slots = []
		_shown_buffer = board.buffer.duplicate()
	_set_busy(false)


func _set_fly(a: Rect2, b: Rect2, v: float) -> void:
	_fly["rect"] = Rect2(a.position.lerp(b.position, v), a.size.lerp(b.size, v))
	_fly_ctrl.queue_redraw()


func _col(idx: int) -> Color:
	return palette[idx % palette.size()]


func _draw_fly() -> void:
	if _fly.is_empty():
		return
	ABoardView.draw_block(_fly_ctrl, _fly["rect"], _col(int(_fly["color"])), int(_fly["dir"]))


func _draw_buffer() -> void:
	var ci := _buffer_ctrl
	var hint := "暫存區　·　由左往右排，連續 3 個同色才消" if board.buffer_rule == "line" else "暫存區"
	ci.draw_string(Ui.font(), Vector2(0, 22), hint, HORIZONTAL_ALIGNMENT_LEFT, -1, 22, Ui.DIM)
	for k in ABoard.BUFFER_SIZE:
		var r := Rect2(Vector2(k * (SLOT + SLOT_GAP), 30), Vector2(SLOT, SLOT))
		var sb := StyleBoxFlat.new()
		sb.bg_color = Ui.BG2
		sb.set_corner_radius_all(20)
		sb.border_color = Ui.DANGER if (_shown_buffer.size() >= ABoard.BUFFER_SIZE - 1 and k == ABoard.BUFFER_SIZE - 1) else Ui.PANEL
		sb.set_border_width_all(3)
		ci.draw_style_box(sb, r)
		if k < _shown_buffer.size():
			var pr := r.grow(-8)
			if k in _flash_slots:
				pr = r.grow(2)
			var tile := StyleBoxFlat.new()
			tile.bg_color = Color.WHITE if k in _flash_slots else _col(int(_shown_buffer[k]))
			tile.set_corner_radius_all(16)
			ci.draw_style_box(tile, pr)


# ---------- 結束 ----------

func _check_end() -> void:
	if board.state == ABoard.State.PLAYING or _overlay:
		return
	var total := LevelLib.count("a")
	if board.state == ABoard.State.WON:
		SaveData.mark_cleared("a", level_no, ABoard.MAX_HEARTS - board.bumps)
		var btns := []
		if level_no < total:
			btns.append(["下一關", _next, Ui.ACCENT])
		btns.append(["重來", request_start])
		btns.append(["選關", _to_menu])
		var pic: Control = null
		var title := "過關！"
		if level.has("picture"):
			var rows: Array = level["picture"]["rows"]
			var px := floorf(300.0 / maxf(rows.size(), String(rows[0]).length()))
			pic = PictureView.make(rows, px)
			pic.reveal = 0.0
			var tw := pic.create_tween()
			tw.tween_method(pic.set_reveal, 0.0, 1.0, 0.6).set_delay(0.15)
			title = "完成「%s」" % level["picture"]["name"]
		_overlay = Ui.overlay(self, title, "收進圖鑑　·　撞牆 %d 次 · %d 步" % [board.bumps, board.moves], Ui.GOOD, btns, pic)
	else:
		var why := "愛心用完了"
		if board.lose_reason == "buffer":
			why = "暫存區滿了，湊不出連續 3 個同色" if board.buffer_rule == "line" else "暫存區滿了，湊不出 3 個同色"
		var btns := []
		if board.can_undo():
			var n := SaveData.item_count("undo")
			btns.append([("↶ 撤銷一步（剩 %d）" % n) if n > 0 else "↶ 看廣告撤銷一步", _on_undo_pressed, Ui.ACCENT])
		var left := SaveData.attempts_left("a", level_no)
		btns.append([("重來（今日剩 %d 次）" % left) if left > 0 else "重來（看廣告）", request_start, Ui.PANEL if board.can_undo() else Ui.ACCENT])
		btns.append(["選關", _to_menu])
		_overlay = Ui.overlay(self, "失敗", why, Ui.DANGER, btns)


func _next() -> void:
	Session.level = level_no + 1
	get_tree().reload_current_scene()


func _to_menu() -> void:
	Session.open_select = "a"
	get_tree().change_scene_to_file("res://scenes/main_menu.tscn")
