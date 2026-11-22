extends Control
## 原型 A 盤面繪製與點擊輸入（只讀取 ABoard 狀態，不改規則）

const Ui = preload("res://scripts/ui/ui.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")

signal tapped(block: int)

var board: ABoard
var cell := 80.0
var hidden_block := -1               # 播放滑出動畫時隱藏的方塊
var bump_block := -1
var bump_offset := Vector2.ZERO
var hint_block := -1


func setup(b: ABoard, max_size: Vector2) -> void:
	board = b
	cell = floorf(minf(max_size.x / b.width, max_size.y / b.height))
	cell = minf(cell, 96.0)
	custom_minimum_size = Vector2(b.width, b.height) * cell
	size = custom_minimum_size
	queue_redraw()


func cell_rect(c: Vector2i) -> Rect2:
	return Rect2(Vector2(c) * cell, Vector2(cell, cell))


func _draw() -> void:
	if board == null:
		return
	draw_rect(Rect2(Vector2(-12, -12), size + Vector2(24, 24)), Ui.BG2)
	for y in board.height:
		for x in board.width:
			draw_circle(cell_rect(Vector2i(x, y)).get_center(), cell * 0.06, Ui.PANEL)
	for i in board.block_count():
		if not board.is_alive(i) or i == hidden_block:
			continue
		var r := cell_rect(board.pos[i]).grow(-cell * 0.06)
		if i == bump_block:
			r.position += bump_offset
		draw_block(self, r, board.color[i], board.dir[i], i == hint_block)


static func draw_block(ci: CanvasItem, r: Rect2, color_idx: int, d: int, highlight: bool = false) -> void:
	var col: Color = Ui.PALETTE[color_idx % Ui.PALETTE.size()]
	var sb := StyleBoxFlat.new()
	sb.bg_color = col
	sb.set_corner_radius_all(int(r.size.x * 0.2))
	sb.shadow_color = col.darkened(0.45)
	sb.shadow_offset = Vector2(0, r.size.y * 0.06)
	if highlight:
		sb.border_color = Color.WHITE
		sb.set_border_width_all(4)
	ci.draw_style_box(sb, r)
	# 箭頭
	var c := r.get_center()
	var v := Vector2(ABoard.DIRS[d])
	var p := Vector2(-v.y, v.x)
	var s := r.size.x
	var tip := c + v * s * 0.3
	var base := c + v * s * 0.02
	var tail := c - v * s * 0.28
	var ink := Color(1, 1, 1, 0.95)
	ci.draw_line(tail, base, ink, s * 0.12, true)
	ci.draw_colored_polygon(PackedVector2Array([tip, base + p * s * 0.22, base - p * s * 0.22]), ink)


func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		var c := Vector2i(floori(e.position.x / cell), floori(e.position.y / cell))
		var i := board.block_at(c)
		if i >= 0:
			tapped.emit(i)
		accept_event()
