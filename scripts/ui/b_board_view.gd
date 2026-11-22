extends Control
## 原型 B 盤面繪製 + 拖曳輸入（只讀取 BBoard 狀態與事件快照）

const Ui = preload("res://scripts/ui/ui.gd")
const BBoard = preload("res://scripts/proto_b/b_board.gd")

signal dropped(offer: int, cell: int)

const PIECE_H := 5.0
const MAX_DRAW := 16

var board: BBoard
var hex := 60.0
var center := Vector2.ZERO
var offer_y := 0.0
var display: Array = []      # 目前畫出來的各格疊（動畫中會落後於真正狀態）
var hidden_top := {}         # 格子 -> 暫時不畫的頂端片數（正在飛過去）
var ghosts: Array = []       # 飛行中的片 {colors, a, b}
var ghost_t := 0.0
var flashes := {}            # 格子 -> 強度 0..1
var drag_idx := -1
var drag_pos := Vector2.ZERO
var locked := false


func setup(b: BBoard, board_rect: Rect2, offers_y: float) -> void:
	board = b
	var r := float(b.radius)
	hex = floorf(minf(board_rect.size.x / (3.0 * r + 2.0), board_rect.size.y / (BBoard.SQRT3 * (2.0 * r + 1.0) + 0.6)))
	hex = minf(hex, 66.0)
	center = board_rect.get_center() + Vector2(0, hex * 0.3)
	offer_y = offers_y
	display = b.stacks.duplicate()
	queue_redraw()


func cell_center(i: int) -> Vector2:
	return center + BBoard.cell_pixel(board.cells[i]) * hex


func offer_center(k: int) -> Vector2:
	return Vector2(size.x * (0.25 + 0.25 * k), offer_y)


func stack_top_offset(n: int) -> Vector2:
	return Vector2(0, -mini(n, MAX_DRAW) * PIECE_H)


static func hex_points(c: Vector2, rad: float, squash: float = 1.0) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for k in 6:
		var a := deg_to_rad(60.0 * k)
		pts.append(c + Vector2(cos(a) * rad, sin(a) * rad * squash))
	return pts


func _draw() -> void:
	if board == null:
		return
	var hover := _drop_target() if drag_idx >= 0 else -1
	for i in board.cells.size():
		var p := cell_center(i)
		var col := Ui.BG2
		if i == hover:
			col = Ui.PANEL.lightened(0.25)
		draw_colored_polygon(hex_points(p, hex * 0.94), col)
		var fl: float = flashes.get(i, 0.0)
		if fl > 0.0:
			draw_colored_polygon(hex_points(p, hex * (0.94 + 0.25 * (1.0 - fl))), Color(1, 1, 1, 0.55 * fl))
	for i in board.cells.size():
		var s: PackedByteArray = display[i] if i < display.size() else PackedByteArray()
		var hide := int(hidden_top.get(i, 0))
		if s.size() - hide > 0:
			draw_stack(self, cell_center(i), s.slice(0, s.size() - hide), hex * 0.8, s.size() - hide == s.size())
	for g in ghosts:
		var t := ghost_t
		var pos: Vector2 = Vector2(g["a"]).lerp(Vector2(g["b"]), t) + Vector2(0, -sin(PI * t) * hex * 0.9)
		draw_stack(self, pos, g["colors"], hex * 0.8, false)
	# 下方提供區
	draw_rect(Rect2(Vector2(20, offer_y - hex * 1.5), Vector2(size.x - 40, hex * 2.9)), Color(Ui.BG2, 0.6))
	for k in board.offers.size():
		var o := board.offers[k]
		if o.is_empty():
			continue
		var p := drag_pos if k == drag_idx else offer_center(k) + Vector2(0, o.size() * PIECE_H * 0.5)
		draw_stack(self, p, o, hex * (0.8 if k == drag_idx else 0.7), true)


static func draw_stack(ci: CanvasItem, base: Vector2, s: PackedByteArray, rad: float, show_count: bool) -> void:
	var n := s.size()
	var first := maxi(0, n - MAX_DRAW)
	for k in range(first, n):
		var col: Color = Ui.PALETTE[int(s[k]) % Ui.PALETTE.size()]
		var p := base + Vector2(0, -(k - first) * PIECE_H)
		ci.draw_colored_polygon(hex_points(p + Vector2(0, 3), rad, 0.86), col.darkened(0.4))
		ci.draw_colored_polygon(hex_points(p, rad, 0.86), col)
	if show_count and n > 0:
		var run := BBoard.top_run(s)
		var top := base + Vector2(0, -(n - 1 - first) * PIECE_H)
		var f := Ui.font()
		var txt := str(run)
		var fs := int(rad * 0.62)
		var w := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_CENTER, -1, fs).x
		ci.draw_string(f, top + Vector2(-w * 0.5, fs * 0.36), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(1, 1, 1, 0.92))


func _drop_target() -> int:
	var best := -1
	var best_d := hex * 0.95
	for i in board.cells.size():
		if not board.stacks[i].is_empty():
			continue
		var d := cell_center(i).distance_to(drag_pos)
		if d < best_d:
			best_d = d
			best = i
	return best


func _gui_input(e: InputEvent) -> void:
	if board == null:
		return
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		if e.pressed:
			if locked or board.state != BBoard.State.PLAYING:
				return
			for k in board.offers.size():
				if board.offers[k].is_empty():
					continue
				if e.position.distance_to(offer_center(k)) < hex * 1.3:
					drag_idx = k
					drag_pos = e.position + Vector2(0, -hex * 0.6)
					queue_redraw()
					break
		elif drag_idx >= 0:
			var target := _drop_target()
			var k := drag_idx
			drag_idx = -1
			queue_redraw()
			if target >= 0:
				dropped.emit(k, target)
		accept_event()
	elif e is InputEventMouseMotion and drag_idx >= 0:
		drag_pos = e.position + Vector2(0, -hex * 0.6)
		queue_redraw()
		accept_event()
