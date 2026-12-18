extends Control
## 原型 A 盤面繪製與點擊輸入（只讀取 ABoard 狀態，不改規則）
##
## 防誤觸：
## - 按下時方塊浮起並顯示滑行路線，「在同一顆方塊上放開」才發射；手指滑開就取消
## - 點在兩格交界附近（每格外圈 EDGE 比例）不算點到方塊
## - input_enabled = false（動畫播放中）時完全不接受輸入

const Ui = preload("res://scripts/ui/ui.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const PixelBoard = preload("res://scripts/ui/pixel_board.gd")

const EDGE := 0.1  # 每格外圈多少比例算交界死區

## 目前使用的方塊造型（商店買的，進遊戲時由存檔設定）：wood / candy / yarn / cookie / gem
static var skin := "wood"
## 工具盤造型（關卡木盤＋暫存區格子）：tray_wood / tray_felt / tray_candy / tray_marble / tray_lake / tray_snow / tray_deck
static var tray := "tray_wood"
## 色弱友善標記（設定頁開關）
static var colorblind := false

signal tapped(block: int)

var board: ABoard
var palette: Array[Color] = []
var cell := 80.0
var hidden_block := -1               # 播放滑出動畫時隱藏的方塊
var keep := {}                       # 已經離開盤面、但還沒播到動畫的方塊（連鎖自動滑出用，2026-12-09）
var bump_block := -1
var bump_offset := Vector2.ZERO
var hint_block := -1
var hint_pulse := false              # 新手引導：提示方塊外圍加一圈會閃動的粗框（2026-11-26：細框太容易錯過）
var nudge_block := -1                # 思考微提示：柔和閃動
var pressed_block := -1              # 按住中的方塊（顯示路線）
var offsets := {}                    # 推動動畫：方塊 → 位移（像素）
var input_enabled := true
var queue_ok := false  # 2026-11-30 手感：動畫中也收點擊（交給遊戲畫面排隊，動畫一播完就執行）
var night := false                   # 營火夜晚關卡：盤面變暗，只看得到亮光範圍內方塊的顏色
var lights: Array = []               # 提燈位置（格座標）
var _t := 0.0


func _process(delta: float) -> void:
	if night or (hint_pulse and hint_block >= 0) or nudge_block >= 0:
		_t += delta
		queue_redraw()  # 火光閃爍／新手引導的提示框閃動／思考微提示


## 這一格有沒有被照亮：營火在盤面最下方中間、提燈跟著最後點的方塊
func is_lit(c: Vector2) -> bool:
	if not night:
		return true
	var Night = load("res://scripts/core/night.gd")
	var fire := Vector2((board.width - 1) * 0.5, board.height - 0.2)
	if c.distance_to(fire) <= Night.FIRE:
		return true
	for l in lights:
		if c.distance_to(l) <= Night.LIGHT:
			return true
	return false


func _draw_night_light() -> void:
	var Night = load("res://scripts/core/night.gd")
	draw_rect(Rect2(Vector2.ZERO, size).grow(20), Color(0.05, 0.06, 0.16, 0.72))
	var flick := 1.0 + 0.04 * sin(_t * 9.0) + 0.03 * sin(_t * 23.0)
	var fire := (Vector2((board.width - 1) * 0.5, board.height - 0.2) + Vector2(0.5, 0.5)) * cell
	for k in 6:
		draw_circle(fire, cell * Night.FIRE * flick * (1.0 - k * 0.14), Color(1.0, 0.62, 0.25, 0.07))
	for l in lights:
		var c: Vector2 = (l + Vector2(0.5, 0.5)) * cell
		for k in 5:
			draw_circle(c, cell * Night.LIGHT * (1.0 - k * 0.16), Color(1.0, 0.85, 0.45, 0.06))
	# 營火本體
	var b := fire + Vector2(0, cell * 0.55)
	draw_line(b + Vector2(-cell * 0.3, 0), b + Vector2(cell * 0.3, -cell * 0.1), Color("#6e4529"), cell * 0.12)
	draw_line(b + Vector2(-cell * 0.3, -cell * 0.1), b + Vector2(cell * 0.3, 0), Color("#8b5a3c"), cell * 0.12)
	var fh := cell * (0.45 + 0.06 * sin(_t * 11.0))
	draw_colored_polygon(PackedVector2Array([b + Vector2(-cell * 0.2, -cell * 0.05), b + Vector2(0, -cell * 0.05 - fh), b + Vector2(cell * 0.2, -cell * 0.05)]), Color("#ff9a3c"))
	draw_colored_polygon(PackedVector2Array([b + Vector2(-cell * 0.1, -cell * 0.05), b + Vector2(0, -cell * 0.05 - fh * 0.6), b + Vector2(cell * 0.1, -cell * 0.05)]), Color("#ffe08a"))


func setup(b: ABoard, max_size: Vector2, pal: Array[Color]) -> void:
	board = b
	palette = pal
	cell = floorf(minf(max_size.x / b.width, max_size.y / b.height))
	cell = minf(cell, 96.0)
	custom_minimum_size = Vector2(b.width, b.height) * cell
	size = custom_minimum_size
	pressed_block = -1
	nudge_block = -1
	queue_redraw()


func cell_rect(c: Vector2i) -> Rect2:
	return Rect2(Vector2(c) * cell, Vector2(cell, cell))


func color_of(i: int) -> Color:
	if board.is_hidden(i):
		return HIDDEN
	return palette[board.current_color(i) % palette.size()]


const HIDDEN := Color("#b9a88a")  # 問號方塊還沒翻開時的顏色


func _draw() -> void:
	if board == null:
		return
	draw_tray(self, Rect2(Vector2.ZERO, size))
	for y in board.height:
		for x in board.width:
			if PixelUi.on():
				PixelBoard.draw_dot(self, cell_rect(Vector2i(x, y)).get_center(), tray_dot())
			else:
				draw_circle(cell_rect(Vector2i(x, y)).get_center(), cell * 0.07, tray_dot())
	if night:
		_draw_night_light()
	if String(board.goal.get("type", "")) == "path":
		_draw_goal_path(int(board.goal["x"]))
	if pressed_block >= 0 and board.is_alive(pressed_block) and not board.is_hidden(pressed_block):
		_draw_path(pressed_block)  # 還沒翻開的問號不顯示路線
	var train := _train_shown()
	for i in board.block_count():
		if (not board.is_alive(i) and not keep.has(i)) or i == hidden_block:
			continue
		var r := cell_rect(board.pos[i]).grow(-cell * 0.06)
		if i == bump_block:
			r.position += bump_offset
		if offsets.has(i):
			r.position += offsets[i]
		if i == pressed_block:
			r = r.grow(cell * 0.05)
			r.position.y -= cell * (0.14 if cell < 84.0 else 0.06)
		elif i == nudge_block and hint_block < 0:
			var nk := 0.5 + 0.5 * sin(_t * 4.5)
			r = r.grow(cell * 0.03 * nk)
		var lantern := board.is_goal_block(i)
		if night and not is_lit(Vector2(board.pos[i])) and not lantern:  # 燈籠方塊自己會發光
			draw_block(self, r, Color("#3a3f5c"), -1 if board.is_hidden(i) else board.current_dir(i), i == hint_block or i == pressed_block, "wood")  # 暗處只看得到形狀和箭頭
			continue
		var dir := -1 if board.is_hidden(i) else board.current_dir(i)  # 問號還沒翻開：箭頭也藏起來
		draw_block(self, r, color_of(i), dir, i == hint_block or i == pressed_block)
		if hint_pulse and i == hint_block:
			var k := 0.5 + 0.5 * sin(_t * 6.0)
			var ring := r.grow(cell * (0.06 + 0.06 * k))
			draw_rect(ring, Color(1.0, 0.85, 0.25, 0.55 + 0.45 * k), false, maxf(4.0, cell * 0.09))
		elif i in train:
			draw_rect(r.grow(cell * 0.04), Color(1.0, 0.85, 0.25, 0.9), false, maxf(3.0, cell * 0.06))
		elif i == nudge_block and hint_block < 0:
			var nk := 0.5 + 0.5 * sin(_t * 4.5)
			draw_rect(r.grow(cell * 0.04), Color(1.0, 0.94, 0.72, 0.35 + 0.35 * nk), false, maxf(3.0, cell * 0.06))
		if not board.is_hidden(i) and board.kind[i] != ABoard.Kind.RAINBOW:
			draw_cb_mark(self, r, color_of(i), board.current_color(i))
		draw_badge(self, r, board, i, palette)
		if lantern:
			var ls := floorf(r.size.x * 0.46)
			draw_lantern(self, Rect2(r.end.x - ls * 0.8, r.position.y - ls * 0.25, ls, ls), night)
	_draw_ties()
	if board.gravity:
		_draw_gravity_marks()
	# 密集盤面大拇指防遮擋：按住時在方塊上方（拇指外）浮出迷你方向預覽
	if pressed_block >= 0 and cell < 84.0 and board.is_alive(pressed_block) and not board.is_hidden(pressed_block):
		var br := cell_rect(board.pos[pressed_block])
		var sz := 46.0
		var py := maxf(24.0, br.position.y - sz - 8.0)
		var px := clampf(br.get_center().x - sz * 0.5, 4.0, size.x - sz - 4.0)
		var pr := Rect2(px, py, sz, sz)
		draw_rect(pr.grow(3.0), Color(0.92, 0.35, 0.28, 0.9) if board.tap_blocker(pressed_block) >= 0 else Color(0.23, 0.14, 0.08, 0.75))
		draw_block(self, pr, color_of(pressed_block), board.current_dir(pressed_block), false)
		if board.kind[pressed_block] != ABoard.Kind.RAINBOW:
			draw_cb_mark(self, pr, color_of(pressed_block), board.current_color(pressed_block))


## 會跟著一起滑出的整串方塊（按住、或新手引導指著的那一塊），畫金框讓人看得出會一起走（2026-12-18）
func _train_shown() -> Array:
	var i := pressed_block if pressed_block >= 0 else (hint_block if hint_pulse else -1)
	if i < 0 or not board.train_exit or not board.is_alive(i) or board.is_hidden(i) or not board.tap_ok(i):
		return []
	var t := board.train_of(i)
	return t.filter(func(k: int) -> bool: return not board.is_hidden(k)) if t.size() > 1 else []


## 森林探險的山路（2026-11-25）：那一行鋪上淡淡的土色＋兩側虛線，上下各一個小旗子
func _draw_goal_path(x: int) -> void:
	var top := cell_rect(Vector2i(x, 0))
	var col := Rect2(top.position + Vector2(cell * 0.04, 0), Vector2(cell * 0.92, cell * board.height))
	draw_rect(col, Color(1.0, 0.93, 0.7, 0.42))
	var dash := maxf(4.0, floorf(cell * 0.16))
	var y := 0.0
	while y < col.size.y:
		for ex in [col.position.x, col.end.x - 3.0]:
			draw_rect(Rect2(ex, col.position.y + y, 3.0, minf(dash, col.size.y - y)), Color("#c98a45"))
		y += dash * 2.0
	for fy in [col.position.y - cell * 0.32, col.end.y + cell * 0.02]:
		draw_path_icon(self, Rect2(col.get_center().x - cell * 0.15, fy, cell * 0.3, cell * 0.3))


## 小旗子（山路的標記、目標小卡的圖示）
static func draw_path_icon(ci: CanvasItem, r: Rect2) -> void:
	var u := r.size.x
	ci.draw_rect(Rect2(r.position + Vector2(u * 0.22, u * 0.05), Vector2(maxf(2.0, u * 0.1), u * 0.9)), Color("#6e4529"))
	ci.draw_colored_polygon(PackedVector2Array([r.position + Vector2(u * 0.32, u * 0.05), r.position + Vector2(u * 0.95, u * 0.25), r.position + Vector2(u * 0.32, u * 0.45)]), Color("#e8735a"))
	ci.draw_rect(Rect2(r.position + Vector2(u * 0.05, u * 0.88), Vector2(u * 0.6, u * 0.1)), Color("#8b5a3c"))


## 燈籠（營火之夜的目標方塊、目標小卡的圖示）：glow = 周圍一圈暖光
static func draw_lantern(ci: CanvasItem, r: Rect2, glow: bool) -> void:
	var u := r.size.x
	var c := r.get_center()
	if glow:
		for k in 3:
			ci.draw_circle(c, u * (0.75 - k * 0.17), Color(1.0, 0.85, 0.4, 0.14))
	ci.draw_rect(Rect2(c + Vector2(-u * 0.08, -u * 0.46), Vector2(u * 0.16, u * 0.1)).abs(), Color("#3a2414"))
	ci.draw_rect(Rect2(c + Vector2(-u * 0.3, -u * 0.36), Vector2(u * 0.6, u * 0.66)), Color("#3a2414"))
	ci.draw_rect(Rect2(c + Vector2(-u * 0.22, -u * 0.28), Vector2(u * 0.44, u * 0.5)), Color("#ffc94a"))
	ci.draw_rect(Rect2(c + Vector2(-u * 0.08, -u * 0.2), Vector2(u * 0.16, u * 0.34)), Color("#fff4c2"))
	ci.draw_rect(Rect2(c + Vector2(-u * 0.36, u * 0.3), Vector2(u * 0.72, u * 0.1)), Color("#6e4529"))


## 方塊畫面上的位置（含動畫位移）
func _block_rect(i: int) -> Rect2:
	var r := cell_rect(board.pos[i]).grow(-cell * 0.06)
	if i == bump_block:
		r.position += bump_offset
	if offsets.has(i):
		r.position += offsets[i]
	return r


## 綁定方塊：兩塊之間畫一段麻繩和繩結（2026-11-24）
func _draw_ties() -> void:
	for i in board.block_count():
		var j: int = board.partner[i]
		if j < i or not board.is_alive(i) or not board.is_alive(j) or i == hidden_block or j == hidden_block:
			continue
		var ca := _block_rect(i).get_center()
		var cb := _block_rect(j).get_center()
		var v := (cb - ca).normalized()
		var p := Vector2(-v.y, v.x)
		# 繩子只畫在兩塊之間的縫（不蓋到箭頭），兩條並排、中間打結
		var a := ca + v * cell * 0.3
		var b := cb - v * cell * 0.3
		var rope := Color("#c9a26a")
		var dark := Color("#6e4529")
		var aa := not PixelUi.on()  # 像素模式：繩子不要反鋸齒
		for side in [-1.0, 1.0]:
			var o: Vector2 = (p * cell * 0.17 * side).round()
			draw_line((a + o).round(), (b + o).round(), dark, roundf(cell * 0.11), false)
			draw_line((a + o).round(), (b + o).round(), rope, roundf(cell * 0.06), false)
		var m := ca.lerp(cb, 0.5)
		draw_rect(Rect2(m - Vector2(cell, cell) * 0.07, Vector2(cell, cell) * 0.14), dark)
		draw_rect(Rect2(m - Vector2(cell, cell) * 0.045, Vector2(cell, cell) * 0.09), rope)


## 重力關：盤面底下畫一排往下的小箭頭
func _draw_gravity_marks() -> void:
	var col := tray_dot()
	col.a = 0.9
	for x in board.width:
		var c := Vector2((x + 0.5) * cell, size.y + 10)
		if PixelUi.on():  # 一階一階的小三角形
			for k in 4:
				draw_rect(Rect2((c + Vector2(-(4 - k) * 2, -4 + k * 2)).floor(), Vector2((4 - k) * 4, 2)), col)
			continue
		draw_colored_polygon(PackedVector2Array([c + Vector2(-7, -4), c + Vector2(7, -4), c + Vector2(0, 4)]), col)


## 按住時的滑行路線：暢通為暖白點；若會撞牆則在撞擊前改為警示橘紅點＋小叉叉（推動模式不視為撞牆）
func _draw_path(i: int) -> void:
	if board.is_locked(i):
		return
	var is_push_board := board.get("taps") != null
	var blk := -1 if is_push_board else board.tap_blocker(i)
	var v := Vector2(ABoard.DIRS[board.current_dir(i)])
	var from := cell_rect(board.pos[i]).get_center()
	var to := from
	if blk >= 0:
		var hit_c: Vector2i = board.pos[blk] - board.pos[i]
		var steps := maxi(0, absi(hit_c.x) + absi(hit_c.y) - 1)
		to = from + v * cell * (float(steps) + 0.35)
	else:
		while Rect2(Vector2.ZERO, size).has_point(to + v * cell):
			to += v * cell
		to += v * cell * 0.5
	var col := Color("#e85a4a", 0.88) if blk >= 0 else Color(1, 0.97, 0.9, 0.7)
	var dist := from.distance_to(to)
	var s := cell * 0.5
	var pxu := PixelUi.on()
	while s < dist:
		if pxu:
			var u := float(PixelUi.U)
			draw_rect(Rect2((from + v * s - Vector2(u, u)).floor(), Vector2(u, u) * 2.0), col)
		else:
			draw_circle(from + v * s, cell * 0.07, col)
		s += cell * 0.33
	if blk >= 0:
		var m := to
		var sz := cell * 0.12
		draw_line(m + Vector2(-sz, -sz), m + Vector2(sz, sz), col, maxf(3.0, cell * 0.05), false)
		draw_line(m + Vector2(sz, -sz), m + Vector2(-sz, sz), col, maxf(3.0, cell * 0.05), false)


static func draw_cb_mark(ci: CanvasItem, r: Rect2, col: Color, color_idx: int) -> void:
	if not colorblind or color_idx < 0:
		return
	if PixelUi.on():
		PixelBoard.draw_cb_mark(ci, r, col, color_idx)
		return
	var s := r.size.x
	var c := r.position + Vector2(s * 0.22, s * 0.78)
	var ink := Color("#4a3420") if col.get_luminance() > 0.6 else Color("#fffaf0")
	var rad := s * 0.08
	match posmod(color_idx, 4):
		0:
			ci.draw_circle(c, rad, ink)
		1:
			ci.draw_line(c + Vector2(-rad, 0), c + Vector2(rad, 0), ink, maxf(2.0, s * 0.04))
			ci.draw_line(c + Vector2(0, -rad), c + Vector2(0, rad), ink, maxf(2.0, s * 0.04))
		2:
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(0, -rad), c + Vector2(rad, 0), c + Vector2(0, rad), c + Vector2(-rad, 0)]), ink)
		_:
			ci.draw_rect(Rect2(c - Vector2(rad, rad) * 0.85, Vector2(rad, rad) * 1.7), ink, false, maxf(2.0, s * 0.04))


## 特殊方塊的標記：鎖（鎖住時整塊變暗）、鑰匙、問號、轉向、彩虹條紋、炸彈引信、變色龍下一個顏色
static func draw_badge(ci: CanvasItem, r: Rect2, b: ABoard, i: int, pal: Array[Color] = []) -> void:
	var k := b.kind[i]
	if k == ABoard.Kind.NORMAL:
		return
	if PixelUi.on():
		PixelBoard.draw_badge(ci, r, b, i, pal)
		return
	var s := r.size.x
	var corner := r.position + Vector2(s * 0.78, s * 0.2)
	var ink := Color("#4a3420")
	match k:
		ABoard.Kind.LOCK:
			if b.is_locked(i):
				var dim := StyleBoxFlat.new()
				dim.anti_aliasing = false  # 像素風：不要平滑邊緣
				dim.bg_color = Color(0.2, 0.13, 0.05, 0.38)
				dim.set_corner_radius_all(int(s * 0.2))
				ci.draw_style_box(dim, r)
			# 小鎖頭：圓弧＋鎖身
			ci.draw_arc(corner + Vector2(0, -s * 0.02), s * 0.09, PI, TAU, 10, ink, s * 0.045, false)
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
			ci.draw_arc(corner, s * 0.1, -PI * 0.2, PI * 1.4, 14, ink, s * 0.04, false)
			var tip := corner + Vector2(cos(-PI * 0.2), sin(-PI * 0.2)) * s * 0.1
			ci.draw_colored_polygon(PackedVector2Array([tip + Vector2(-s * 0.07, -s * 0.03), tip + Vector2(s * 0.03, -s * 0.06), tip + Vector2(s * 0.02, s * 0.05)]), ink)
		ABoard.Kind.RAINBOW:
			var cols := [Color("#e8735a"), Color("#f5c84c"), Color("#8dbf5a"), Color("#6baed6"), Color("#8e7cc3")]
			var band := s * 0.08
			for c in cols.size():
				var y := r.position.y + s * 0.62 + c * band * 0.75
				ci.draw_rect(Rect2(Vector2(r.position.x + s * 0.14, y), Vector2(s * 0.72, band * 0.7)), cols[c])
		ABoard.Kind.BOMB:
			# 左上角黑色小炸彈＋引信火花，裡面寫還剩幾步（剩 2 步以內變紅）
			var left := b.fuse_left(i)
			var bc := r.position + Vector2(s * 0.24, s * 0.26)
			var rad := s * 0.2
			ci.draw_line(bc + Vector2(rad * 0.5, -rad * 0.7), bc + Vector2(rad * 0.95, -rad * 1.2), ink, s * 0.04, false)
			ci.draw_circle(bc + Vector2(rad * 1.0, -rad * 1.25), s * 0.05, Color("#ffcf4a"))
			ci.draw_circle(bc, rad, Color("#c8402e") if left <= 2 else Color("#2e2620"))
			ci.draw_circle(bc + Vector2(-rad * 0.35, -rad * 0.35), rad * 0.22, Color(1, 1, 1, 0.35))
			var f: Font = load("res://scripts/ui/ui.gd").font()
			var txt := str(maxi(0, left))
			ci.draw_string(f, bc + Vector2(-rad, rad * 0.45), txt, HORIZONTAL_ALIGNMENT_CENTER, rad * 2.0, int(s * (0.26 if txt.length() < 2 else 0.19)), Color(1, 1, 1))
		ABoard.Kind.CHAMELEON:
			# 右上角小水滴：下一個顏色（每滑出一塊換一次）
			var nxt := (b.current_color(i) + 1) % b.num_colors
			var dc := corner + Vector2(0, s * 0.02)
			var col2: Color = pal[nxt % pal.size()] if not pal.is_empty() else Color.WHITE
			ci.draw_colored_polygon(PackedVector2Array([dc + Vector2(0, -s * 0.15), dc + Vector2(s * 0.09, -s * 0.01), dc + Vector2(-s * 0.09, -s * 0.01)]), ink)
			ci.draw_circle(dc + Vector2(0, s * 0.02), s * 0.1, ink)
			ci.draw_colored_polygon(PackedVector2Array([dc + Vector2(0, -s * 0.11), dc + Vector2(s * 0.065, -s * 0.01), dc + Vector2(-s * 0.065, -s * 0.01)]), col2)
			ci.draw_circle(dc + Vector2(0, s * 0.02), s * 0.075, col2)


## 工具盤配色：[外框, 外框邊, 內盤, 內盤邊, 格點]
static func tray_colors(style: String = "") -> Array:
	if style == "":
		style = tray
	match style:
		"tray_felt":
			return [Color("#6e4529"), Color("#4f311c"), Color("#3f8a5c"), Color("#2f6e48"), Color("#2f6e48")]
		"tray_candy":
			return [Color("#f4a7c3"), Color("#d9789c"), Color("#d8f3e6"), Color("#a8dcc4"), Color("#f4a7c3")]
		"tray_marble":
			return [Color("#b9bcc4"), Color("#8a8e99"), Color("#f2f1ee"), Color("#d4d2cc"), Color("#c9c6bf")]
		"tray_lake":
			return [Color("#5a8a6a"), Color("#3f6a4f"), Color("#8fc9e8"), Color("#5fa8d0"), Color("#5fa8d0")]
		"tray_snow":
			return [Color("#8a929e"), Color("#5f6672"), Color("#f4f7fb"), Color("#c9d6e4"), Color("#b4c4d6")]
		"tray_deck":
			return [Color("#5f4a3a"), Color("#3f3026"), Color("#b98c5e"), Color("#8b6640"), Color("#c9a227")]
	return [Ui.WOOD, Ui.WOOD_DARK, Ui.WOOD_LIGHT, Ui.WOOD.darkened(0.05), Ui.WOOD.darkened(0.12)]


static func tray_dot() -> Color:
	return tray_colors()[4]


## 工具盤：深色外框＋淺色內盤＋柔和陰影（顏色與花紋依工具盤造型）
static func draw_tray(ci: CanvasItem, inner: Rect2, style: String = "") -> void:
	if style == "":
		style = tray
	var tc := tray_colors(style)
	if PixelUi.on():
		PixelBoard.draw_tray(ci, inner, tc, style)
		return
	var outer := StyleBoxFlat.new()
	outer.anti_aliasing = false  # 像素風：不要平滑邊緣
	outer.bg_color = tc[0]
	outer.set_corner_radius_all(26)
	outer.border_color = tc[1]
	outer.set_border_width_all(4)
	outer.border_width_bottom = 9
	outer.shadow_color = Color(0.3, 0.18, 0.06, 0.22)
	outer.shadow_size = 12
	outer.shadow_offset = Vector2(0, 6)
	ci.draw_style_box(outer, inner.grow(18))
	var bed := StyleBoxFlat.new()
	bed.anti_aliasing = false  # 像素風：不要平滑邊緣
	bed.bg_color = tc[2]
	bed.set_corner_radius_all(16)
	bed.border_color = tc[3]
	bed.set_border_width_all(2)
	ci.draw_style_box(bed, inner.grow(6))
	_tray_pattern(ci, inner.grow(6), style)


## 工具盤花紋
static func _tray_pattern(ci: CanvasItem, r: Rect2, style: String) -> void:
	match style:
		"tray_marble":
			for k in 5:
				var y := r.position.y + r.size.y * (0.15 + k * 0.18)
				var pts := PackedVector2Array()
				for j in 9:
					pts.append(Vector2(r.position.x + r.size.x * j / 8.0, y + sin(j * 1.3 + k) * r.size.y * 0.04))
				ci.draw_polyline(pts, Color(0.55, 0.56, 0.6, 0.25), 2.0, false)
		"tray_lake":
			for k in 7:
				var c := r.position + Vector2(fmod(k * 137.0, r.size.x), fmod(k * 89.0, r.size.y))
				ci.draw_arc(c, 14, PI * 1.1, PI * 1.9, 8, Color(1, 1, 1, 0.35), 2)
				ci.draw_arc(c + Vector2(0, 6), 22, PI * 1.15, PI * 1.85, 8, Color(1, 1, 1, 0.2), 2)
		"tray_snow":
			for k in 14:
				var c := r.position + Vector2(fmod(k * 113.0, r.size.x), fmod(k * 71.0, r.size.y))
				ci.draw_circle(c, 2.5, Color(1, 1, 1, 0.9))
			ci.draw_rect(Rect2(r.position + Vector2(-12, -14), Vector2(r.size.x + 24, 10)), Color("#ffffff"))
		"tray_deck":
			var n := 6
			for k in range(1, n):
				var y := r.position.y + r.size.y * k / n
				ci.draw_line(Vector2(r.position.x, y), Vector2(r.end.x, y), Color("#7a5634"), 2)
				ci.draw_circle(Vector2(r.position.x + 10, y - r.size.y / n * 0.5), 2.5, Color("#c9a227"))
				ci.draw_circle(Vector2(r.end.x - 10, y - r.size.y / n * 0.5), 2.5, Color("#c9a227"))
		"tray_candy":
			for k in 10:
				var x := r.position.x + r.size.x * k / 10.0
				ci.draw_line(Vector2(x, r.position.y), Vector2(x + r.size.y * 0.3, r.end.y), Color(1, 1, 1, 0.25), 6)


## 暫存區的一格（跟著工具盤造型）
static func draw_slot(ci: CanvasItem, r: Rect2, border: Color) -> void:
	var tc := tray_colors()
	if PixelUi.on():
		PixelBoard.draw_slot(ci, r, tc[2] if tray != "tray_wood" else Ui.BG2, border, border != Ui.PANEL)
		return
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = tc[2] if tray != "tray_wood" else Ui.BG2
	sb.set_corner_radius_all(20)
	sb.border_color = border if border != Ui.PANEL else tc[3]
	sb.set_border_width_all(3)
	ci.draw_style_box(sb, r)


## 小木塊：底部厚邊（立體感）、上緣一道亮光、柔和陰影。d < 0 時不畫箭頭（暫存區用）
static func draw_block(ci: CanvasItem, r: Rect2, col: Color, d: int, highlight: bool = false, style: String = "") -> void:
	var s := r.size.x
	if style == "":
		style = skin
	if PixelUi.on():
		PixelBoard.draw_block(ci, r, col, d, highlight, "wood" if style == "pixel" else style)
		return
	if style != "wood":
		_draw_skin(ci, r, col, style)
		_draw_highlight_and_arrow(ci, r, col, d, highlight)
		return
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = col
	sb.set_corner_radius_all(int(s * 0.2))
	sb.border_color = col.darkened(0.28)
	sb.set_border_width_all(maxi(1, int(s * 0.02)))
	sb.border_width_bottom = maxi(3, int(s * 0.09))
	sb.shadow_color = Color(0.28, 0.16, 0.05, 0.3)
	sb.shadow_size = maxi(2, int(s * 0.04))
	sb.shadow_offset = Vector2(0, s * 0.05)
	sb.anti_aliasing = false
	ci.draw_style_box(sb, r)
	# 上緣亮光
	var hi := StyleBoxFlat.new()
	hi.anti_aliasing = false  # 像素風：不要平滑邊緣
	hi.bg_color = Color(1, 1, 1, 0.28)
	hi.set_corner_radius_all(int(s * 0.08))
	ci.draw_style_box(hi, Rect2(r.position + Vector2(s * 0.14, s * 0.08), Vector2(s * 0.72, s * 0.1)))
	_draw_highlight_and_arrow(ci, r, col, d, highlight)


static func _draw_highlight_and_arrow(ci: CanvasItem, r: Rect2, col: Color, d: int, highlight: bool) -> void:
	var s := r.size.x
	if highlight:
		var hl := StyleBoxFlat.new()
		hl.anti_aliasing = false  # 像素風：不要平滑邊緣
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
	ci.draw_line(tail, base, ink, s * 0.12, false)
	ci.draw_colored_polygon(PackedVector2Array([tip, base + p * s * 0.22, base - p * s * 0.22]), ink)


## 方塊造型的本體（箭頭與高亮另外畫在上面）
static func _draw_skin(ci: CanvasItem, r: Rect2, col: Color, style: String) -> void:
	var s := r.size.x
	var c := r.get_center()
	match style:
		"candy":
			# 圓潤的糖果：飽和色＋斜條紋＋大片反光
			var sb := StyleBoxFlat.new()
			sb.anti_aliasing = false  # 像素風：不要平滑邊緣
			sb.bg_color = col.lightened(0.05)
			sb.set_corner_radius_all(int(s * 0.34))
			sb.border_color = col.darkened(0.25)
			sb.set_border_width_all(maxi(1, int(s * 0.03)))
			sb.border_width_bottom = maxi(3, int(s * 0.08))
			sb.shadow_color = Color(0.28, 0.16, 0.05, 0.25)
			sb.shadow_size = maxi(2, int(s * 0.04))
			sb.shadow_offset = Vector2(0, s * 0.05)
			sb.anti_aliasing = false
			ci.draw_style_box(sb, r)
			var stripe := col.lightened(0.32)
			stripe.a = 0.8
			for k in 3:
				var o := (k - 1) * s * 0.3
				ci.draw_line(c + Vector2(o - s * 0.2, s * 0.2), c + Vector2(o + s * 0.2, -s * 0.2), stripe, s * 0.09, false)
			ci.draw_circle(r.position + Vector2(s * 0.3, s * 0.27), s * 0.11, Color(1, 1, 1, 0.75))
			ci.draw_circle(r.position + Vector2(s * 0.46, s * 0.2), s * 0.05, Color(1, 1, 1, 0.6))
		"yarn":
			# 毛線：圓角底＋一排排 V 字針目＋毛邊
			var sb := StyleBoxFlat.new()
			sb.anti_aliasing = false  # 像素風：不要平滑邊緣
			sb.bg_color = col
			sb.set_corner_radius_all(int(s * 0.22))
			sb.shadow_color = Color(0.28, 0.16, 0.05, 0.25)
			sb.shadow_size = maxi(2, int(s * 0.04))
			sb.shadow_offset = Vector2(0, s * 0.04)
			sb.anti_aliasing = false
			ci.draw_style_box(sb, r)
			var dark := col.darkened(0.22)
			var lite := col.lightened(0.15)
			var rows := 4
			for row in rows:
				var y := r.position.y + s * 0.16 + row * s * 0.19
				for k in 4:
					var x := r.position.x + s * 0.14 + k * s * 0.19
					ci.draw_line(Vector2(x, y), Vector2(x + s * 0.09, y + s * 0.12), dark, maxf(1.5, s * 0.035), false)
					ci.draw_line(Vector2(x + s * 0.18, y), Vector2(x + s * 0.09, y + s * 0.12), lite, maxf(1.5, s * 0.035), false)
			for k in 10:
				var a := k * TAU / 10
				ci.draw_circle(c + Vector2(cos(a), sin(a)) * s * 0.47, s * 0.03, lite)
		"cookie":
			# 烤餅乾當底，中間是彩色糖霜（顏色辨識靠糖霜），撒上糖珠
			var base := StyleBoxFlat.new()
			base.anti_aliasing = false  # 像素風：不要平滑邊緣
			base.bg_color = Color("#d9a066")
			base.set_corner_radius_all(int(s * 0.26))
			base.border_color = Color("#a8703a")
			base.set_border_width_all(maxi(1, int(s * 0.03)))
			base.border_width_bottom = maxi(3, int(s * 0.07))
			base.shadow_color = Color(0.28, 0.16, 0.05, 0.25)
			base.shadow_size = maxi(2, int(s * 0.04))
			base.shadow_offset = Vector2(0, s * 0.05)
			base.anti_aliasing = false
			ci.draw_style_box(base, r)
			var icing := StyleBoxFlat.new()
			icing.anti_aliasing = false  # 像素風：不要平滑邊緣
			icing.bg_color = col
			icing.set_corner_radius_all(int(s * 0.2))
			icing.anti_aliasing = false
			ci.draw_style_box(icing, r.grow(-s * 0.1))
			ci.draw_line(r.position + Vector2(s * 0.2, s * 0.18), r.position + Vector2(s * 0.5, s * 0.18), Color(1, 1, 1, 0.45), s * 0.05, false)
			var sprinkles := [Color("#fffaf0"), Color("#f5c84c"), Color("#e89ab8"), Color("#6baed6")]
			var spots := [Vector2(0.25, 0.7), Vector2(0.72, 0.3), Vector2(0.78, 0.72), Vector2(0.3, 0.38), Vector2(0.6, 0.8)]
			for k in spots.size():
				var p: Vector2 = r.position + spots[k] * s
				ci.draw_line(p, p + Vector2(s * 0.06, s * 0.03 * (1 if k % 2 == 0 else -1)), sprinkles[k % sprinkles.size()], s * 0.04, false)
		"jelly":
			# 果凍：半透明、底部顏色較深、上半有大片反光和小氣泡
			var sb := StyleBoxFlat.new()
			sb.anti_aliasing = false  # 像素風：不要平滑邊緣
			sb.bg_color = Color(col.r, col.g, col.b, 0.72)
			sb.set_corner_radius_all(int(s * 0.3))
			sb.border_color = col.darkened(0.15)
			sb.set_border_width_all(maxi(1, int(s * 0.03)))
			sb.shadow_color = Color(col.r * 0.6, col.g * 0.6, col.b * 0.6, 0.35)
			sb.shadow_size = maxi(2, int(s * 0.06))
			sb.shadow_offset = Vector2(0, s * 0.06)
			sb.anti_aliasing = false
			ci.draw_style_box(sb, r)
			var low := StyleBoxFlat.new()
			low.anti_aliasing = false  # 像素風：不要平滑邊緣
			low.bg_color = Color(col.darkened(0.2).r, col.darkened(0.2).g, col.darkened(0.2).b, 0.5)
			low.set_corner_radius_all(int(s * 0.26))
			ci.draw_style_box(low, Rect2(r.position + Vector2(s * 0.08, s * 0.55), Vector2(s * 0.84, s * 0.38)))
			var gloss := StyleBoxFlat.new()
			gloss.anti_aliasing = false  # 像素風：不要平滑邊緣
			gloss.bg_color = Color(1, 1, 1, 0.45)
			gloss.set_corner_radius_all(int(s * 0.2))
			ci.draw_style_box(gloss, Rect2(r.position + Vector2(s * 0.14, s * 0.1), Vector2(s * 0.5, s * 0.2)))
			for b in [Vector2(0.75, 0.3), Vector2(0.8, 0.45), Vector2(0.25, 0.72)]:
				ci.draw_circle(r.position + b * s, s * 0.04, Color(1, 1, 1, 0.65))
		"pixel":
			# 像素：方塊切成 8×8 格，左上亮邊、右下暗邊、四角缺一格
			var n := 8
			var px := s / n
			for y in n:
				for x in n:
					if (x == 0 or x == n - 1) and (y == 0 or y == n - 1):
						continue
					var c2 := col
					if x == 0 or y == 0 or (x == 1 and y == 1):
						c2 = col.lightened(0.3)
					elif x == n - 1 or y == n - 1:
						c2 = col.darkened(0.3)
					ci.draw_rect(Rect2(r.position + Vector2(x, y) * px, Vector2(px + 0.5, px + 0.5)), c2)
			ci.draw_rect(Rect2(r.position + Vector2(2, 2) * px, Vector2(px, px)), Color(1, 1, 1, 0.6))
		"ice":
			# 冰塊：淡色外殼裡凍著原本顏色的方塊，加上霜邊、裂紋和閃光
			var shell := StyleBoxFlat.new()
			shell.anti_aliasing = false  # 像素風：不要平滑邊緣
			shell.bg_color = col.lerp(Color("#eaf6ff"), 0.55)
			shell.set_corner_radius_all(int(s * 0.14))
			shell.border_color = Color("#9cc8e8")
			shell.set_border_width_all(maxi(1, int(s * 0.03)))
			shell.border_width_bottom = maxi(3, int(s * 0.07))
			shell.shadow_color = Color(0.2, 0.35, 0.5, 0.25)
			shell.shadow_size = maxi(2, int(s * 0.04))
			shell.shadow_offset = Vector2(0, s * 0.05)
			shell.anti_aliasing = false
			ci.draw_style_box(shell, r)
			var core := StyleBoxFlat.new()
			core.anti_aliasing = false  # 像素風：不要平滑邊緣
			core.bg_color = col
			core.set_corner_radius_all(int(s * 0.1))
			core.anti_aliasing = false
			ci.draw_style_box(core, r.grow(-s * 0.16))
			ci.draw_colored_polygon(PackedVector2Array([r.position + Vector2(s * 0.08, s * 0.08), r.position + Vector2(s * 0.5, s * 0.08), r.position + Vector2(s * 0.08, s * 0.5)]), Color(1, 1, 1, 0.3))
			ci.draw_polyline(PackedVector2Array([r.position + Vector2(s * 0.62, s * 0.18), r.position + Vector2(s * 0.7, s * 0.34), r.position + Vector2(s * 0.62, s * 0.44), r.position + Vector2(s * 0.74, s * 0.58)]), Color(1, 1, 1, 0.75), maxf(1.0, s * 0.02), false)
			for k in 6:
				ci.draw_circle(r.position + Vector2(s * (0.12 + k * 0.15), s * 0.94), s * 0.035, Color(1, 1, 1, 0.8))
		"gem":
			# 八角切面寶石：外圈深、內桌面亮，四條切面線，右上角一顆閃光
			var o := s * 0.5
			var cut := s * 0.16
			var outer := PackedVector2Array([c + Vector2(-o + cut, -o), c + Vector2(o - cut, -o), c + Vector2(o, -o + cut), c + Vector2(o, o - cut), c + Vector2(o - cut, o), c + Vector2(-o + cut, o), c + Vector2(-o, o - cut), c + Vector2(-o, -o + cut)])
			ci.draw_colored_polygon(PackedVector2Array(Array(outer).map(func(v): return v + Vector2(0, s * 0.05))), Color(0.28, 0.16, 0.05, 0.25))
			ci.draw_colored_polygon(outer, col.darkened(0.25))
			var i2 := s * 0.27
			var icut := s * 0.09
			var inner := PackedVector2Array([c + Vector2(-i2 + icut, -i2), c + Vector2(i2 - icut, -i2), c + Vector2(i2, -i2 + icut), c + Vector2(i2, i2 - icut), c + Vector2(i2 - icut, i2), c + Vector2(-i2 + icut, i2), c + Vector2(-i2, i2 - icut), c + Vector2(-i2, -i2 + icut)])
			# 上半切面亮、下半切面暗
			for k in 8:
				var tone := col.lightened(0.2) if k < 2 or k == 7 else (col if k < 4 else col.darkened(0.12))
				ci.draw_colored_polygon(PackedVector2Array([outer[k], outer[(k + 1) % 8], inner[(k + 1) % 8], inner[k]]), tone)
			ci.draw_colored_polygon(inner, col.lightened(0.12))
			var edge := col.darkened(0.4)
			var ring := outer.duplicate()
			ring.append(outer[0])
			ci.draw_polyline(ring, edge, maxf(1.0, s * 0.025), false)
			var tw := 0.6 + 0.4 * sin(Time.get_ticks_msec() * 0.004 + c.x * 0.05)
			var sp := r.position + Vector2(s * 0.76, s * 0.22)
			ci.draw_line(sp - Vector2(s * 0.08, 0) * tw, sp + Vector2(s * 0.08, 0) * tw, Color(1, 1, 1, 0.9), maxf(1.5, s * 0.025))
			ci.draw_line(sp - Vector2(0, s * 0.08) * tw, sp + Vector2(0, s * 0.08) * tw, Color(1, 1, 1, 0.9), maxf(1.5, s * 0.025))


## 座標 → 方塊；落在格子交界死區或空格回傳 -1
func block_at_point(pt: Vector2, strict: bool) -> int:
	if not offsets.is_empty():  # 掉落動畫中：照畫面上看到的位置找，不是掉完之後的位置（2026-12-15）
		for i in board.block_count():
			if not board.is_alive(i) or i == hidden_block:
				continue
			var at: Vector2 = (pt - Vector2(board.pos[i]) * cell - offsets.get(i, Vector2.ZERO)) / cell
			var edge := EDGE if strict else 0.0
			if at.x >= edge and at.y >= edge and at.x <= 1.0 - edge and at.y <= 1.0 - edge:
				return i
		return -1
	var c := Vector2i(floori(pt.x / cell), floori(pt.y / cell))
	if strict:
		var local := pt / cell - Vector2(c)
		if local.x < EDGE or local.y < EDGE or local.x > 1.0 - EDGE or local.y > 1.0 - EDGE:
			return -1
	return board.block_at(c)


var _press_pt := Vector2.ZERO
var _press_falling := false  # 按下時方塊正在掉：方塊會從手指下移開，改看手指有沒有移動


## 手指還算按在同一塊上嗎
func _still_on(pt: Vector2) -> bool:
	if block_at_point(pt, false) == pressed_block:
		return true
	return (_press_falling or not offsets.is_empty()) and pt.distance_to(_press_pt) < cell * 0.4


var _fingers := {}  # 第二根以後的手指按著哪一塊：編號 -> 方塊


## 兩隻拇指輪流點（2026-12-17）：第一根手指還沒放開時，第二根不會變成滑鼠點擊，要自己接，不然會漏掉
func _extra_finger(t: InputEventScreenTouch) -> void:
	accept_event()
	if t.pressed:
		_fingers[t.index] = block_at_point(t.position, true) if input_enabled or queue_ok else -1
		return
	var i := int(_fingers.get(t.index, -1))
	_fingers.erase(t.index)
	if i >= 0 and block_at_point(t.position, false) == i and (input_enabled or queue_ok):
		tapped.emit(i)


func _gui_input(e: InputEvent) -> void:
	if board == null:
		return
	if e is InputEventScreenTouch and e.index > 0:
		_extra_finger(e)
		return
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		accept_event()
		if e.pressed:
			pressed_block = block_at_point(e.position, true) if input_enabled or queue_ok else -1
			_press_pt = e.position
			_press_falling = not offsets.is_empty()
			if pressed_block >= 0:
				Ui.vibrate(10)  # 2026-11-23：按下時的電子「嗶」拿掉，只留滑出的音階
		else:
			var i := pressed_block
			var same := i >= 0 and _still_on(e.position)
			pressed_block = -1
			# 放開時仍在同一顆方塊上（放開位置不套死區，避免手指微動就失效）
			if same and (input_enabled or queue_ok):
				tapped.emit(i)
		queue_redraw()
	elif e is InputEventMouseMotion and pressed_block >= 0:
		if not _still_on(e.position):
			pressed_block = -1  # 手指滑開 → 取消
			queue_redraw()
