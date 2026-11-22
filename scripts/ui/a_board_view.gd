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
	if board.is_hidden(i):
		return HIDDEN
	return palette[board.color[i] % palette.size()]


const HIDDEN := Color("#b9a88a")  # 問號方塊還沒翻開時的顏色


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
		draw_block(self, r, color_of(i), board.current_dir(i), i == hint_block or i == pressed_block)
		draw_badge(self, r, board, i)


## 按住時的滑行路線：從方塊中心沿箭頭畫到盤面邊緣（不透露會不會被擋）
func _draw_path(i: int) -> void:
	var v := Vector2(ABoard.DIRS[board.current_dir(i)])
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


## 特殊方塊的標記：鎖（鎖住時整塊變暗）、鑰匙、問號、轉向、彩虹條紋
static func draw_badge(ci: CanvasItem, r: Rect2, b: ABoard, i: int) -> void:
	var k := b.kind[i]
	if k == ABoard.Kind.NORMAL:
		return
	var s := r.size.x
	var corner := r.position + Vector2(s * 0.78, s * 0.2)
	var ink := Color("#4a3420")
	match k:
		ABoard.Kind.LOCK:
			if b.is_locked(i):
				var dim := StyleBoxFlat.new()
				dim.bg_color = Color(0.2, 0.13, 0.05, 0.38)
				dim.set_corner_radius_all(int(s * 0.2))
				ci.draw_style_box(dim, r)
			# 小鎖頭：圓弧＋鎖身
			ci.draw_arc(corner + Vector2(0, -s * 0.02), s * 0.09, PI, TAU, 10, ink, s * 0.045, true)
			ci.draw_rect(Rect2(corner + Vector2(-s * 0.13, -s * 0.02), Vector2(s * 0.26, s * 0.2)), Color("#f5c84c"))
			ci.draw_rect(Rect2(corner + Vector2(-s * 0.13, -s * 0.02), Vector2(s * 0.26, s * 0.2)), ink, false, s * 0.03)
		ABoard.Kind.KEY:
			ci.draw_circle(corner + Vector2(-s * 0.06, 0), s * 0.08, Color("#f5c84c"))
			ci.draw_circle(corner + Vector2(-s * 0.06, 0), s * 0.08, ink, false, s * 0.03)
			ci.draw_line(corner + Vector2(s * 0.02, 0), corner + Vector2(s * 0.16, 0), ink, s * 0.045)
			ci.draw_line(corner + Vector2(s * 0.12, 0), corner + Vector2(s * 0.12, s * 0.07), ink, s * 0.04)
		ABoard.Kind.QUESTION:
			if b.is_hidden(i):
				ci.draw_string(load("res://scripts/ui/ui.gd").font(), r.position + Vector2(0, s * 0.42), "?", HORIZONTAL_ALIGNMENT_CENTER, s, int(s * 0.36), Color(1, 1, 1, 0.9))
		ABoard.Kind.ROTATOR:
			ci.draw_arc(corner, s * 0.1, -PI * 0.2, PI * 1.4, 14, ink, s * 0.04, true)
			var tip := corner + Vector2(cos(-PI * 0.2), sin(-PI * 0.2)) * s * 0.1
			ci.draw_colored_polygon(PackedVector2Array([tip + Vector2(-s * 0.07, -s * 0.03), tip + Vector2(s * 0.03, -s * 0.06), tip + Vector2(s * 0.02, s * 0.05)]), ink)
		ABoard.Kind.RAINBOW:
			var cols := [Color("#e8735a"), Color("#f5c84c"), Color("#8dbf5a"), Color("#6baed6"), Color("#8e7cc3")]
			var band := s * 0.08
			for c in cols.size():
				var y := r.position.y + s * 0.62 + c * band * 0.75
				ci.draw_rect(Rect2(Vector2(r.position.x + s * 0.14, y), Vector2(s * 0.72, band * 0.7)), cols[c])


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
