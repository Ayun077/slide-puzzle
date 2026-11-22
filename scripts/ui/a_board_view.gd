extends Control
## 原型 A 盤面繪製與點擊輸入（只讀取 ABoard 狀態，不改規則）
##
## 防誤觸：
## - 按下時方塊浮起並顯示滑行路線，「在同一顆方塊上放開」才發射；手指滑開就取消
## - 點在兩格交界附近（每格外圈 EDGE 比例）不算點到方塊
## - input_enabled = false（動畫播放中）時完全不接受輸入

const Ui = preload("res://scripts/ui/ui.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")

const EDGE := 0.1  # 每格外圈多少比例算交界死區

signal tapped(block: int)

var board: ABoard
var palette: Array[Color] = []
var cell := 80.0
var hidden_block := -1               # 播放滑出動畫時隱藏的方塊
var bump_block := -1
var bump_offset := Vector2.ZERO
var hint_block := -1
var pressed_block := -1              # 按住中的方塊（顯示路線）
var offsets := {}                    # 推動動畫：方塊 → 位移（像素）
var input_enabled := true


func setup(b: ABoard, max_size: Vector2, pal: Array[Color]) -> void:
	board = b
	palette = pal
	cell = floorf(minf(max_size.x / b.width, max_size.y / b.height))
	cell = minf(cell, 96.0)
	custom_minimum_size = Vector2(b.width, b.height) * cell
	size = custom_minimum_size
	pressed_block = -1
	queue_redraw()


func cell_rect(c: Vector2i) -> Rect2:
	return Rect2(Vector2(c) * cell, Vector2(cell, cell))


func color_of(i: int) -> Color:
	return palette[board.color[i] % palette.size()]


func _draw() -> void:
	if board == null:
		return
	draw_tray(self, Rect2(Vector2.ZERO, size))
	for y in board.height:
		for x in board.width:
			draw_circle(cell_rect(Vector2i(x, y)).get_center(), cell * 0.07, Ui.WOOD.darkened(0.12))
	if pressed_block >= 0 and board.is_alive(pressed_block):
		_draw_path(pressed_block)
	for i in board.block_count():
		if not board.is_alive(i) or i == hidden_block:
			continue
		var r := cell_rect(board.pos[i]).grow(-cell * 0.06)
		if i == bump_block:
			r.position += bump_offset
		if offsets.has(i):
			r.position += offsets[i]
		if i == pressed_block:
			r = r.grow(cell * 0.05)
			r.position.y -= cell * 0.06
		draw_block(self, r, color_of(i), board.dir[i], i == hint_block or i == pressed_block)


## 按住時的滑行路線：從方塊中心沿箭頭畫到盤面邊緣（不透露會不會被擋）
func _draw_path(i: int) -> void:
	var v := Vector2(ABoard.DIRS[board.dir[i]])
	var from := cell_rect(board.pos[i]).get_center()
	var to := from
	while Rect2(Vector2.ZERO, size).has_point(to + v * cell):
		to += v * cell
	to += v * cell * 0.5
	var col := Color(1, 0.97, 0.9, 0.7)
	var dist := from.distance_to(to)
	var s := cell * 0.5
	while s < dist:
		draw_circle(from + v * s, cell * 0.07, col)
		s += cell * 0.33


## 木頭托盤：深色外框＋淺色內盤＋柔和陰影
static func draw_tray(ci: CanvasItem, inner: Rect2) -> void:
	var outer := StyleBoxFlat.new()
	outer.bg_color = Ui.WOOD
	outer.set_corner_radius_all(26)
	outer.border_color = Ui.WOOD_DARK
	outer.set_border_width_all(4)
	outer.border_width_bottom = 9
	outer.shadow_color = Color(0.3, 0.18, 0.06, 0.22)
	outer.shadow_size = 12
	outer.shadow_offset = Vector2(0, 6)
	ci.draw_style_box(outer, inner.grow(18))
	var bed := StyleBoxFlat.new()
	bed.bg_color = Ui.WOOD_LIGHT
	bed.set_corner_radius_all(16)
	bed.border_color = Ui.WOOD.darkened(0.05)
	bed.set_border_width_all(2)
	ci.draw_style_box(bed, inner.grow(6))


## 小木塊：底部厚邊（立體感）、上緣一道亮光、柔和陰影。d < 0 時不畫箭頭（暫存區用）
static func draw_block(ci: CanvasItem, r: Rect2, col: Color, d: int, highlight: bool = false) -> void:
	var s := r.size.x
	var sb := StyleBoxFlat.new()
	sb.bg_color = col
	sb.set_corner_radius_all(int(s * 0.2))
	sb.border_color = col.darkened(0.28)
	sb.set_border_width_all(maxi(1, int(s * 0.02)))
	sb.border_width_bottom = maxi(3, int(s * 0.09))
	sb.shadow_color = Color(0.28, 0.16, 0.05, 0.3)
	sb.shadow_size = maxi(2, int(s * 0.04))
	sb.shadow_offset = Vector2(0, s * 0.05)
	sb.anti_aliasing = true
	ci.draw_style_box(sb, r)
	# 上緣亮光
	var hi := StyleBoxFlat.new()
	hi.bg_color = Color(1, 1, 1, 0.28)
	hi.set_corner_radius_all(int(s * 0.08))
	ci.draw_style_box(hi, Rect2(r.position + Vector2(s * 0.14, s * 0.08), Vector2(s * 0.72, s * 0.1)))
	if highlight:
		var hl := StyleBoxFlat.new()
		hl.bg_color = Color(0, 0, 0, 0)
		hl.border_color = Color("#fff3c8")
		hl.set_border_width_all(maxi(3, int(s * 0.06)))
		hl.set_corner_radius_all(int(s * 0.22))
		ci.draw_style_box(hl, r.grow(s * 0.03))
	if d < 0:
		return
	# 箭頭：淺色方塊用深咖啡箭頭，深色方塊用白色箭頭
	var c := r.get_center() - Vector2(0, s * 0.02)
	var v := Vector2(ABoard.DIRS[d])
	var p := Vector2(-v.y, v.x)
	var tip := c + v * s * 0.3
	var base := c + v * s * 0.02
	var tail := c - v * s * 0.28
	var ink := Color(0.3, 0.19, 0.08, 0.8) if col.get_luminance() > 0.6 else Color(1, 0.99, 0.96, 0.96)
	ci.draw_line(tail, base, ink, s * 0.12, true)
	ci.draw_colored_polygon(PackedVector2Array([tip, base + p * s * 0.22, base - p * s * 0.22]), ink)


## 座標 → 方塊；落在格子交界死區或空格回傳 -1
func block_at_point(pt: Vector2, strict: bool) -> int:
	var c := Vector2i(floori(pt.x / cell), floori(pt.y / cell))
	if strict:
		var local := pt / cell - Vector2(c)
		if local.x < EDGE or local.y < EDGE or local.x > 1.0 - EDGE or local.y > 1.0 - EDGE:
			return -1
	return board.block_at(c)


func _gui_input(e: InputEvent) -> void:
	if board == null:
		return
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		accept_event()
		if e.pressed:
			pressed_block = block_at_point(e.position, true) if input_enabled else -1
			if pressed_block >= 0:
				Ui.vibrate(10)
				Sfx.play("tap")
		else:
			var i := pressed_block
			pressed_block = -1
			# 放開時仍在同一顆方塊上（放開位置不套死區，避免手指微動就失效）
			if i >= 0 and input_enabled and block_at_point(e.position, false) == i:
				tapped.emit(i)
		queue_redraw()
	elif e is InputEventMouseMotion and pressed_block >= 0:
		if block_at_point(e.position, false) != pressed_block:
			pressed_block = -1  # 手指滑開 → 取消
			queue_redraw()
