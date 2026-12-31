extends "res://scripts/ui/intro_scene.gd"
## 完美通關排行（2026-12-31，原本是一張說明視窗）：營地裡的公告木板，十格名次釘在上面，前三名是獎牌，自己那列換亮色木片。
## 算法收進「？」；主角站在板子前面，旁邊的名牌就是排行榜上的名字。讀到之前先看到空板子。

const Times = preload("res://scripts/core/leaderboard_service.gd")
const TOP_Y := 176.0
const ROW_H := 15       # 一列高（格）
const METAL := ["#f2c230", "#c3ccd8", "#d08a4e"]

var board: Control
var _ranks: Control
var _line: Label
var _who: Label
var _memo: Control
var _by := 0.0
var _me := Vector2.ZERO
var _joy := false
var _pal := ""


func make(menu: Control, level: int, rename: Callable, back: Callable) -> Control:
	var root := _stage(menu)
	board = root
	root.z_index = 40
	root.set_meta("scene", self)
	_pal = _friend("")
	_by = TOP_Y + Ui.safe_insets(menu).x + maxi(0, int((H - 340) * 0.3)) * U  # 長螢幕往下放一點
	var t := int(_by / U)
	var tall := ROW_H * 11 + 16
	var low := menu.size.y - Ui.safe_insets(menu).y - 112.0
	var foot := int(low / U) - 8
	_me = Vector2(W - 28, foot)
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_outside(func() -> void:
		_paint_view(img, "workshop", foot - 78)
		_far_hills(img, foot - 26))
	for x: int in [22, W - 30]:  # 兩根柱子插在地上
		_box(img, x, t - 6, 8, foot - 10 - t + 6, Color("#a8703f"))
		_r(img, x + 1, t - 5, 2, foot - 12 - t + 6, Color("#c98d55"))
		_outside(func() -> void: _r(img, x - 3, foot - 12, 14, 3, Look.c(Color("#6c9a4c"))))
	_slab(img, 8, t, W - 16, tall, false)
	_box(img, 14, t + 6, W - 28, ROW_H * 11 + 2, Color("#a8703f"))
	for k in 10:  # 十格空位，讀到名次再釘上去
		_r(img, 16, t + 8 + k * ROW_H, W - 32, ROW_H - 2, Color("#c98d55"))
		_r(img, 16, t + 8 + k * ROW_H, W - 32, 1, Color("#d9a068"))
	_layer(root, img, Vector2.ZERO)
	_title_board(root, root.tr("第 %d 關") % level)
	_ranks = Control.new()
	_ranks.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(_ranks)
	_line = _say(root, "", 22, Rect2(17 * U, _by + (8 + 10 * ROW_H) * U, (W - 34) * U, (ROW_H - 2) * U), PixelUi.CREAM, false)
	# 名牌：立在主角旁邊
	var tg := Image.create(76, 26, false, Image.FORMAT_RGBA8)
	_box(tg, 34, 14, 5, 11, Color("#a8703f"))
	_slab(tg, 1, 0, 72, 16, false)
	_layer(root, tg, Vector2(38, foot - 25) * U)
	_who = _say(root, "", 26, Rect2(39 * U, (foot - 25) * U, 72 * U, 15 * U), INK, false)
	var fx := Control.new()
	fx.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(fx)
	_dim_late(fx)
	_alive(fx, _paint, 0.05)
	var keys := _keys([[[root.tr("返回"), back], [root.tr("改名"), rename]]] if rename.is_valid() else [[root.tr("返回"), back]])
	keys.position = Vector2((menu.size.x - 540.0) * 0.5, low)
	root.add_child(keys)
	var q := Ui.button("？", Vector2(76, 76), Ui.PANEL)
	q.position = Vector2(menu.size.x - 100.0, 40.0 + Ui.safe_insets(menu).x)
	q.pressed.connect(_toggle_help)
	root.add_child(q)
	return root


func _toggle_help() -> void:
	if is_instance_valid(_memo):
		_memo.queue_free()
		_memo = null
		return
	paper(board.tr("成績＝第一次完美通關用時減掉連消加分（每 1 分算 1 秒），只列前 10 名和你"))


## 釘一張紙在板子中間，點一下收掉
func paper(text: String) -> void:
	if is_instance_valid(_memo):
		_memo.queue_free()
	_memo = Button.new()
	_memo.flat = true
	for s in ["normal", "hover", "pressed", "focus"]:
		_memo.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	_memo.size = Vector2(124 * U, 60 * U)
	_memo.position = Vector2((W - 124) / 2 * U, _by + 34 * U)
	var g := Image.create(124, 60, false, Image.FORMAT_RGBA8)
	_box(g, 0, 2, 124, 57, Color("#fffaf0"))
	_box(g, 60, 0, 5, 5, Color("#d8453a"))
	_layer(_memo, g, Vector2.ZERO)
	var l := _say(_memo, "", 24, Rect2(7 * U, 6 * U, 110 * U, 50 * U), INK, false)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.text = Ui.no_orphan(text)
	board.add_child(_memo)
	_memo.pressed.connect(_toggle_help)


func name_tag(s: String) -> void:
	_fit(_who, s, 28, 64.0 * U)


func state(s: String, bad := false) -> void:
	_line.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_line.add_theme_constant_override("line_spacing", -12)  # 外文折成兩行也留在格子裡
	_fit(_line, s, 22, (W - 38) * U)
	_line.add_theme_color_override("font_color", Color("#ffd9a8") if bad else PixelUi.CREAM)


func _fit(l: Label, s: String, fs: int, w: float) -> void:
	while fs > 18 and l.get_theme_font("font").get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > w:
		fs -= 2
	l.add_theme_font_size_override("font_size", fs)
	l.text = s


## list：[名次文字, 名字, 毫秒（已扣連消）, 是不是自己]；最多 10 列，第 11 列放自己（前十以外）
func fill(list: Array) -> void:
	for c in _ranks.get_children():
		c.queue_free()
	if list.size() > 10:
		_line.text = ""  # 最後一格要放自己
	var w := W - 32
	for i in mini(list.size(), 11):
		var e: Array = list[i]
		var me: bool = e[3]
		_joy = _joy or me
		var g := Image.create(w, ROW_H - 2, false, Image.FORMAT_RGBA8)
		_box(g, 0, 0, w, ROW_H - 2, Color("#ffd873") if me else Color("#fff1d6"))
		_r(g, 1, 1, w - 2, 1, Color("#ffeeb0") if me else Color("#fffaf0"))
		var n := int(e[0]) if String(e[0]).is_valid_int() else 0
		if n >= 1 and n <= 3:  # 獎牌：緞帶＋圓牌
			_r(g, 5, 1, 3, 4, Color("#d8453a"))
			_r(g, 12, 1, 3, 4, Color("#d8453a"))
			PixelUi._disc(g, 9.5, 6.5, 5.5, INK)
			PixelUi._disc(g, 9.5, 6.5, 4.5, Color(METAL[n - 1]))
		var y := _by + (8 + i * ROW_H) * U
		var row := _layer(_ranks, g, Vector2(16 * U, y))
		var h := (ROW_H - 2) * U
		_say(_ranks, String(e[0]), 24, Rect2(17 * U, y, 18 * U, h), INK, false)
		var nl := _say(_ranks, String(e[1]), 28, Rect2(38 * U, y, (w - 58) * U, h), INK, false)
		nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
		nl.clip_text = true
		nl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		var tl := _say(_ranks, Times.time_text(int(e[2])), 28, Rect2((w - 22) * U, y, 34 * U, h), INK, false)
		tl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		for c: CanvasItem in [row, nl, tl]:
			c.modulate.a = 0.0
			c.create_tween().tween_property(c, "modulate:a", 1.0, 0.01).set_delay(0.05 * i)


func _paint(ci: Control) -> void:
	var ms := Time.get_ticks_msec()
	if _last > 0:
		_now += minf((ms - _last) / 1000.0, 0.25)
	_last = ms
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	Critters.person(ci, _me * U, 30.0, _now, -1.0, false, false, who, -1.0, "joy" if _joy else "", {"arms": 1 + int(_now / 0.45) % 2 if _joy else 0, "frame": 0, "hop": 0})
	Critters.draw_extra(ci, _pal, (_me - Vector2(28, 0)) * U, 32.0, _now, 1.0, false, 0)
