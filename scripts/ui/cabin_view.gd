extends Control
## 小木屋（全部程式繪製，手作繪本風：每樣東西有深色描邊、亮面、地上陰影）。
## area = "in" 畫屋內房間，"out" 畫屋外營地；已買的家具畫在固定位置。
## solo 不是空字串時只畫那一件（商店卡片的預覽圖）。

const Ui = preload("res://scripts/ui/ui.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")

const INK := Color("#5a3b22")          # 描邊
const WOOD := Color("#b07a4a")
const WOOD_D := Color("#8b5a3c")
const WOOD_L := Color("#d39a63")
const ANIMATED := ["fireplace", "cat", "clock", "campfire", "lanterns", "dog", "pond", "table", "tent"]

var area := "in"
var owned: Array = []
var frame_rows: Array = []   # 相框裡的像素圖
var solo := ""
var cabin_theme := ""            # 小屋主題：xmas / sakura / halloween（商店買的），空字串 = 原本的樣子
var _t := 0.0


func _process(delta: float) -> void:
	_t += delta
	if cabin_theme != "" or (area == "out" and solo == ""):
		queue_redraw()  # 煙囪的煙一直在飄
		return
	for id in ANIMATED:
		if id in owned:
			queue_redraw()
			return


func _draw() -> void:
	if solo != "":
		_draw_solo()
	elif area == "out":
		_draw_outside()
	else:
		_draw_inside()


func _has(id: String) -> bool:
	return id in owned


# ================= 共用小工具 =================

func _box(r: Rect2, col: Color, outline: float = 3.0) -> void:
	draw_rect(r, col)
	draw_rect(Rect2(r.position, Vector2(r.size.x, minf(5.0, r.size.y * 0.25))), col.lightened(0.18))
	if outline > 0.0:
		draw_rect(r, INK, false, outline)


func _ellipse_pts(c: Vector2, rad: Vector2, n: int = 28) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for k in n:
		var a := k * TAU / n
		pts.append(c + Vector2(cos(a) * rad.x, sin(a) * rad.y))
	return pts


func _ellipse(c: Vector2, rad: Vector2, col: Color, outline: float = 0.0) -> void:
	var pts := _ellipse_pts(c, rad)
	draw_colored_polygon(pts, col)
	if outline > 0.0:
		pts.append(pts[0])
		draw_polyline(pts, INK, outline, true)


func _poly(pts: PackedVector2Array, col: Color, outline: float = 3.0) -> void:
	draw_colored_polygon(pts, col)
	if outline > 0.0:
		var p2 := pts.duplicate()
		p2.append(pts[0])
		draw_polyline(p2, INK, outline, true)


func _shadow(c: Vector2, rx: float, ry: float) -> void:
	draw_colored_polygon(_ellipse_pts(c, Vector2(rx, ry)), Color(0.25, 0.14, 0.05, 0.22))


func _glow(c: Vector2, r: float, col: Color) -> void:
	for k in 5:
		var f := 1.0 - k * 0.18
		draw_circle(c, r * f, Color(col.r, col.g, col.b, 0.06 + k * 0.02))


func _count_area(a: String) -> int:
	var n := 0
	for it in CabinItems.in_area(a):
		if _has(String(it["id"])):
			n += 1
	return n


func _hint(text: String) -> void:
	draw_string(Ui.font(), Vector2(0, size.y * 0.84), text, HORIZONTAL_ALIGNMENT_CENTER, size.x, 24, Color("#fff6e6"))


# ================= 屋內 =================

func _draw_inside() -> void:
	var w := size.x
	var h := size.y
	var fy := h * 0.62
	_wall(Rect2(0, 0, w, fy))
	_floor(Rect2(0, fy, w, h - fy))
	_theme_wall(Rect2(0, 0, w, fy))
	if _has("window"):
		var wr := Rect2(w * 0.08, h * 0.08, w * 0.26, h * 0.3)
		# 窗外透進來的光
		draw_colored_polygon(PackedVector2Array([wr.position + Vector2(0, wr.size.y), wr.end, Vector2(wr.end.x + w * 0.14, h), Vector2(wr.position.x + w * 0.1, h)]), Color(1, 0.95, 0.7, 0.14))
		_window(wr)
	if _has("clock"):
		_clock(Vector2(w * 0.89, h * 0.17), h * 0.065)
	if _has("frame"):
		_frame(Rect2(w * 0.62, h * 0.1, w * 0.15, h * 0.22))
	if _has("fireplace"):
		_fireplace(Rect2(w * 0.38, fy - h * 0.3, w * 0.22, h * 0.31))
	if _has("bookshelf"):
		_bookshelf(Rect2(w * 0.02, fy - h * 0.4, w * 0.16, h * 0.47))
	if _has("bed"):
		_bed(Rect2(w * 0.68, fy - h * 0.04, w * 0.3, h * 0.2))
	if _has("rug"):
		_rug(Vector2(w * 0.5, fy + h * 0.21), Vector2(w * 0.24, h * 0.09))
	if _has("table"):
		_table(Rect2(w * 0.2, fy + h * 0.03, w * 0.19, h * 0.15))
	if _has("lamp"):
		_lamp(Vector2(w * 0.255, fy + h * 0.03), h * 0.11)
	if _has("chair"):
		_chair(Rect2(w * 0.07, fy + h * 0.02, w * 0.09, h * 0.22))
	if _has("plant"):
		_plant(Vector2(w * 0.92, fy + h * 0.32), h * 0.12)
	if _has("cat"):
		_cat(Vector2(w * 0.5, fy + h * 0.2), h * 0.065)
	_theme_inside(w, h, fy)
	if _count_area("in") == 0 and cabin_theme == "":
		_hint(TranslationServer.translate("空蕩蕩的小屋，買家具來布置吧！"))


func _wall(r: Rect2) -> void:
	draw_rect(r, Color("#dcb98d"))
	var n := 9
	var pw := r.size.x / n
	for k in n:
		var x := r.position.x + k * pw
		draw_rect(Rect2(x, r.position.y, pw, r.size.y), Color("#dcb98d") if k % 2 == 0 else Color("#d6b285"))
		draw_line(Vector2(x, r.position.y), Vector2(x, r.end.y), Color("#c09468"), 2)
		draw_circle(Vector2(x + 6, r.position.y + 10), 1.8, Color("#a27a52"))
		draw_circle(Vector2(x + 6, r.end.y - 18), 1.8, Color("#a27a52"))
	# 踢腳板
	draw_rect(Rect2(r.position.x, r.end.y - 12, r.size.x, 12), WOOD_D)
	draw_line(Vector2(r.position.x, r.end.y - 12), Vector2(r.end.x, r.end.y - 12), Color("#a8754a"), 2)


func _floor(r: Rect2) -> void:
	draw_rect(r, Color("#bb8b58"))
	var rows := 5
	var rh := r.size.y / rows
	for k in rows:
		var y := r.position.y + k * rh
		draw_rect(Rect2(r.position.x, y, r.size.x, rh), Color("#bb8b58") if k % 2 == 0 else Color("#b48452"))
		draw_line(Vector2(r.position.x, y), Vector2(r.end.x, y), Color("#9c6d40"), 2)
		var off := 0.0 if k % 2 == 0 else r.size.x / 8.0
		for j in 5:
			var x := r.position.x + off + j * r.size.x / 4.0
			draw_line(Vector2(x, y), Vector2(x, y + rh), Color("#9c6d40"), 2)


func _window(r: Rect2) -> void:
	_box(r.grow(9), WOOD_D)
	# 天空漸層＋雲＋太陽
	var bands := 6
	for k in bands:
		var c := Color("#9fd3f0").lerp(Color("#e6f6fb"), float(k) / (bands - 1))
		draw_rect(Rect2(r.position.x, r.position.y + k * r.size.y / bands, r.size.x, r.size.y / bands + 1), c)
	draw_circle(r.position + r.size * Vector2(0.74, 0.3), r.size.y * 0.13, Color("#fff1a8"))
	for cc in [Vector2(0.18, 0.3), Vector2(0.4, 0.66)]:
		var p: Vector2 = r.position + r.size * cc
		draw_circle(p, r.size.y * 0.07, Color.WHITE)
		draw_circle(p + Vector2(r.size.y * 0.08, 2), r.size.y * 0.09, Color.WHITE)
		draw_circle(p + Vector2(r.size.y * 0.17, 4), r.size.y * 0.06, Color.WHITE)
	# 窗格＋反光
	draw_line(r.position + Vector2(r.size.x * 0.5, 0), r.position + Vector2(r.size.x * 0.5, r.size.y), WOOD_D, 6)
	draw_line(r.position + Vector2(0, r.size.y * 0.5), r.position + Vector2(r.size.x, r.size.y * 0.5), WOOD_D, 6)
	draw_line(r.position + Vector2(8, 8), r.position + Vector2(22, 22), Color(1, 1, 1, 0.6), 3)
	# 窗台
	_box(Rect2(r.position.x - 16, r.end.y + 8, r.size.x + 32, 10), WOOD_L, 2)
	# 窗簾桿＋窗簾（有皺摺）＋綁帶
	draw_line(Vector2(r.position.x - 30, r.position.y - 18), Vector2(r.end.x + 30, r.position.y - 18), INK, 5)
	for side in [0, 1]:
		var cw := 30.0
		var x0: float = r.position.x - 22.0 if side == 0 else r.end.x - 8.0
		var pts := PackedVector2Array([Vector2(x0, r.position.y - 16), Vector2(x0 + cw, r.position.y - 16)])
		if side == 0:
			pts.append_array([Vector2(x0 + cw * 0.55, r.position.y + r.size.y * 0.55), Vector2(x0 + cw * 0.9, r.end.y + 14), Vector2(x0, r.end.y + 14)])
		else:
			pts.append_array([Vector2(x0 + cw, r.end.y + 14), Vector2(x0 + cw * 0.1, r.end.y + 14), Vector2(x0 + cw * 0.45, r.position.y + r.size.y * 0.55)])
		_poly(pts, Color("#e8735a"), 2.5)
		for f in [0.33, 0.66]:
			draw_line(Vector2(x0 + cw * f, r.position.y - 14), Vector2(x0 + cw * f, r.position.y + r.size.y * 0.42), Color("#c95a44"), 2)
		draw_rect(Rect2(x0 + cw * 0.22, r.position.y + r.size.y * 0.52, cw * 0.55, 7), Color("#f5c84c"))


func _clock(c: Vector2, r: float) -> void:
	# 咕咕鐘：木屋形外殼＋鐘面＋擺錘＋兩個松果錘
	var body := Rect2(c - Vector2(r * 1.25, r * 1.2), Vector2(r * 2.5, r * 2.6))
	_poly(PackedVector2Array([body.position + Vector2(-8, 4), Vector2(c.x, body.position.y - r * 1.0), Vector2(body.end.x + 8, body.position.y + 4)]), Color("#6e4529"))
	_box(body, WOOD)
	draw_circle(Vector2(c.x, body.position.y - r * 0.2), r * 0.22, Color("#3a2a20"))  # 小鳥門
	var cc := c + Vector2(0, r * 0.2)
	draw_circle(cc, r * 0.9, INK)
	draw_circle(cc, r * 0.82, Color("#fffaf0"))
	for k in 12:
		var a := k * TAU / 12
		draw_circle(cc + Vector2(cos(a), sin(a)) * r * 0.66, 1.6, INK)
	var a1 := _t * 0.5
	draw_line(cc, cc + Vector2(cos(a1), sin(a1)) * r * 0.62, INK, 2.5)
	draw_line(cc, cc + Vector2(0, -r * 0.45), INK, 3.5)
	var sw := sin(_t * 3.0) * r * 0.45
	draw_line(Vector2(c.x, body.end.y), Vector2(c.x + sw, body.end.y + r * 1.4), Color("#c9a227"), 2.5)
	draw_circle(Vector2(c.x + sw, body.end.y + r * 1.4), r * 0.22, Color("#c9a227"))
	for dx in [-r * 0.6, r * 0.6]:
		draw_line(Vector2(c.x + dx, body.end.y), Vector2(c.x + dx, body.end.y + r * 0.9), INK, 1.5)
		_ellipse(Vector2(c.x + dx, body.end.y + r * 1.05), Vector2(r * 0.14, r * 0.24), WOOD_D, 1.5)


func _frame(r: Rect2) -> void:
	draw_rect(r.grow(10), INK)
	draw_rect(r.grow(8), Color("#c9a227"))
	draw_rect(r.grow(4), Color("#e2c25a"))
	draw_rect(r, Color("#fffaf0"))
	if frame_rows.is_empty():
		return
	var rows := frame_rows
	var cols := String(rows[0]).length()
	var px := floorf(minf((r.size.x - 8) / cols, (r.size.y - 8) / rows.size()))
	var off := r.position + (r.size - Vector2(cols, rows.size()) * px) * 0.5
	for y in rows.size():
		var row := String(rows[y])
		for x in row.length():
			if row[x] != ".":
				draw_rect(Rect2(off + Vector2(x, y) * px, Vector2(px, px)), Color(String(APictures.COLORS.get(row[x], "#ff00ff"))))


func _fireplace(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.6, 10)
	# 石頭
	draw_rect(r, Color("#a6adb6"))
	var bh := r.size.y / 6.0
	var bw := r.size.x / 4.0
	for row in 6:
		var y := r.position.y + row * bh
		var x := r.position.x - (0.0 if row % 2 == 0 else bw * 0.5)
		var k := row
		while x < r.end.x:
			var x0 := maxf(x, r.position.x)
			var x1 := minf(x + bw, r.end.x)
			var tone: Color = [Color("#b8bfc8"), Color("#9aa2ac"), Color("#aab1ba")][k % 3]
			draw_rect(Rect2(x0 + 1, y + 1, x1 - x0 - 2, bh - 2), tone)
			x += bw
			k += 1
	draw_rect(r, INK, false, 3)
	# 爐口（圓拱）
	var hole := Rect2(r.position + r.size * Vector2(0.18, 0.36), r.size * Vector2(0.64, 0.64))
	var arch := PackedVector2Array([hole.position + Vector2(0, hole.size.y)])
	for k in 13:
		var a := PI + k * PI / 12
		arch.append(Vector2(hole.get_center().x, hole.position.y + hole.size.y * 0.32) + Vector2(cos(a) * hole.size.x * 0.5, sin(a) * hole.size.y * 0.32))
	arch.append(hole.end)
	_poly(arch, Color("#2e2018"), 3)
	# 木柴＋火焰＋光暈
	var base := Vector2(hole.get_center().x, hole.end.y - 6)
	draw_line(base + Vector2(-hole.size.x * 0.32, 0), base + Vector2(hole.size.x * 0.3, -6), Color("#6e4529"), 9)
	draw_line(base + Vector2(-hole.size.x * 0.28, -6), base + Vector2(hole.size.x * 0.32, 0), WOOD_D, 9)
	_flame(base + Vector2(0, -6), hole.size.x * 0.34, hole.size.y * 0.7)
	_glow(base + Vector2(0, -hole.size.y * 0.25), hole.size.x * 0.9, Color("#ffb347"))
	# 壁爐台＋蠟燭
	_box(Rect2(r.position + Vector2(-12, -14), Vector2(r.size.x + 24, 16)), WOOD_D)
	_box(Rect2(r.position.x + 6, r.position.y - 32, 9, 18), Color("#fffaf0"), 1.5)
	draw_circle(Vector2(r.position.x + 10.5, r.position.y - 37), 4.0 + sin(_t * 8.0), Color("#f5c84c"))


func _flame(base: Vector2, hw: float, hh: float) -> void:
	var f1 := 0.85 + 0.15 * sin(_t * 9.0)
	var f2 := 0.85 + 0.15 * sin(_t * 11.0 + 1.3)
	var sway := sin(_t * 5.0) * hw * 0.15
	draw_colored_polygon(PackedVector2Array([base + Vector2(-hw, 0), base + Vector2(-hw * 0.6, -hh * 0.5 * f2), base + Vector2(sway, -hh * f1), base + Vector2(hw * 0.6, -hh * 0.55 * f2), base + Vector2(hw, 0)]), Color("#ef7f3a"))
	draw_colored_polygon(PackedVector2Array([base + Vector2(-hw * 0.6, 0), base + Vector2(sway * 0.6, -hh * 0.65 * f2), base + Vector2(hw * 0.6, 0)]), Color("#f6b73c"))
	draw_colored_polygon(PackedVector2Array([base + Vector2(-hw * 0.28, 0), base + Vector2(sway * 0.3, -hh * 0.32 * f1), base + Vector2(hw * 0.28, 0)]), Color("#fff0a0"))


func _bookshelf(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.6, 8)
	_box(r, WOOD_D)
	var inner := r.grow(-6)
	draw_rect(inner, Color("#5e3a22"))
	var cols := [Color("#e8735a"), Color("#4fa89b"), Color("#f5c84c"), Color("#8e7cc3"), Color("#6baed6"), Color("#e89ab8")]
	var shelves := 3
	var sh := inner.size.y / shelves
	for shelf in shelves:
		var y := inner.position.y + shelf * sh
		var floor_y := y + sh - 6
		var x := inner.position.x + 3
		var k := shelf * 2
		while x < inner.end.x - 12:
			var bw := 8.0 + (k % 3) * 3.0
			var bh := sh - 14 - (k % 2) * 7
			if k % 5 == 4 and x < inner.end.x - 28:
				# 斜靠的書
				var lean := bh * 0.35
				_poly(PackedVector2Array([Vector2(x, floor_y), Vector2(x + bw, floor_y), Vector2(x + bw + lean, floor_y - bh * 0.94), Vector2(x + lean, floor_y - bh * 0.94)]), cols[k % cols.size()], 1.5)
				x += bw + lean + 3
			else:
				var br := Rect2(x, floor_y - bh, bw, bh)
				draw_rect(br, cols[k % cols.size()])
				draw_rect(br, INK, false, 1.5)
				draw_line(Vector2(x + 1, br.position.y + bh * 0.2), Vector2(x + bw - 1, br.position.y + bh * 0.2), Color(1, 1, 1, 0.5), 2)
				x += bw + 1.5
			k += 1
		draw_rect(Rect2(r.position.x + 3, floor_y, r.size.x - 6, 6), WOOD)
	# 頂上的小盆栽
	var top := Vector2(r.get_center().x + r.size.x * 0.18, r.position.y)
	for a in [-0.9, -0.3, 0.3, 0.9]:
		_ellipse(top + Vector2(sin(a) * 10, -22 - cos(a) * 6), Vector2(5, 8), Color("#5baa5a"), 1)
	_poly(PackedVector2Array([top + Vector2(-9, -14), top + Vector2(9, -14), top + Vector2(6, 0), top + Vector2(-6, 0)]), Color("#e8735a"), 1.5)


func _bed(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.55, 10)
	# 床頭板（圓頂）
	var hb := Rect2(r.position + Vector2(0, -r.size.y * 0.65), Vector2(18, r.size.y * 1.65))
	draw_circle(Vector2(hb.get_center().x, hb.position.y), 12, INK)
	draw_circle(Vector2(hb.get_center().x, hb.position.y), 10, WOOD_D)
	_box(hb, WOOD_D)
	# 床架＋床墊
	_box(Rect2(r.position.x, r.position.y + r.size.y * 0.45, r.size.x, r.size.y * 0.55), WOOD)
	_box(Rect2(r.position + Vector2(14, -6), Vector2(r.size.x - 18, r.size.y * 0.55)), Color("#fffaf0"))
	# 拼布被
	var q := Rect2(r.position + Vector2(r.size.x * 0.34, -10), Vector2(r.size.x * 0.66 - 4, r.size.y * 0.62))
	var qc := [Color("#6baed6"), Color("#8fc4e4"), Color("#f5c84c"), Color("#e89ab8")]
	var n := 4
	for i in n:
		for j in 2:
			draw_rect(Rect2(q.position + Vector2(i * q.size.x / n, j * q.size.y / 2), Vector2(q.size.x / n, q.size.y / 2)), qc[(i + j * 2) % qc.size()])
	draw_rect(q, INK, false, 2.5)
	# 枕頭
	var pl := Rect2(r.position + Vector2(22, -20), Vector2(r.size.x * 0.25, 20))
	_ellipse(pl.get_center(), pl.size * 0.5, Color.WHITE, 2)
	# 床尾板
	_box(Rect2(r.end.x - 12, r.position.y - r.size.y * 0.15, 14, r.size.y * 1.15), WOOD_D)


func _rug(c: Vector2, rad: Vector2) -> void:
	# 兩端流蘇
	for k in 12:
		var y := c.y - rad.y * 0.5 + k * rad.y / 12.0
		draw_line(Vector2(c.x - rad.x * 0.97, y), Vector2(c.x - rad.x * 0.97 - 9, y), Color("#f5e6c8"), 2)
		draw_line(Vector2(c.x + rad.x * 0.97, y), Vector2(c.x + rad.x * 0.97 + 9, y), Color("#f5e6c8"), 2)
	_ellipse(c, rad, Color("#e8735a"), 2.5)
	_ellipse(c, rad * 0.8, Color("#f5c84c"))
	_ellipse(c, rad * 0.6, Color("#4fa89b"))
	_ellipse(c, rad * 0.4, Color("#f5e6c8"))
	# 鋸齒花紋
	var pts := PackedVector2Array()
	for k in 41:
		var a := k * TAU / 40
		var rr := 0.71 if k % 2 == 0 else 0.67
		pts.append(c + Vector2(cos(a) * rad.x * rr, sin(a) * rad.y * rr))
	draw_polyline(pts, Color("#fffaf0"), 2)


func _table(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.55, 7)
	_box(Rect2(r.position + Vector2(6, 14), Vector2(8, r.size.y - 14)), Color("#6e4529"), 2)
	_box(Rect2(r.position + Vector2(r.size.x - 14, 14), Vector2(8, r.size.y - 14)), Color("#6e4529"), 2)
	_box(Rect2(r.position + Vector2(-4, 0), Vector2(r.size.x + 8, 14)), WOOD)
	# 冒煙的馬克杯
	var m := Vector2(r.position.x + r.size.x * 0.72, r.position.y)
	_box(Rect2(m + Vector2(-8, -18), Vector2(16, 18)), Color("#4fa89b"), 2)
	draw_arc(m + Vector2(9, -10), 5, -PI * 0.5, PI * 0.5, 8, INK, 2)
	for k in 2:
		var sx := m.x - 3 + k * 6
		draw_line(Vector2(sx, m.y - 22), Vector2(sx + sin(_t * 2.0 + k) * 3, m.y - 32), Color(1, 1, 1, 0.6), 2)


func _lamp(base: Vector2, hgt: float) -> void:
	_glow(base + Vector2(0, -hgt * 0.7), hgt * 0.9, Color("#ffe28a"))
	_ellipse(base, Vector2(hgt * 0.2, hgt * 0.06), Color("#6e4529"), 2)
	draw_line(base, base + Vector2(0, -hgt * 0.6), INK, 4)
	_poly(PackedVector2Array([base + Vector2(-hgt * 0.32, -hgt * 0.58), base + Vector2(hgt * 0.32, -hgt * 0.58), base + Vector2(hgt * 0.18, -hgt), base + Vector2(-hgt * 0.18, -hgt)]), Color("#f5c84c"), 2.5)
	draw_line(base + Vector2(-hgt * 0.25, -hgt * 0.7), base + Vector2(hgt * 0.25, -hgt * 0.7), Color("#e8735a"), 3)


func _chair(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.7, 6)
	var seat_y := r.position.y + r.size.y * 0.52
	# 椅背（兩根柱＋三條橫木）
	_box(Rect2(r.position.x, r.position.y, 9, r.size.y), WOOD_D, 2)
	_box(Rect2(r.position.x + r.size.x * 0.55, r.position.y + r.size.y * 0.06, 7, seat_y - r.position.y - r.size.y * 0.06), WOOD_D, 2)
	for k in 3:
		_box(Rect2(r.position.x, r.position.y + 8 + k * (seat_y - r.position.y - 16) / 3.0, r.size.x * 0.55 + 7, 6), WOOD, 1.5)
	# 椅面＋前腳＋小坐墊
	_box(Rect2(r.end.x - 9, seat_y + 12, 8, r.end.y - seat_y - 12), Color("#6e4529"), 2)
	_box(Rect2(r.position.x + 1, seat_y + 12, 8, r.end.y - seat_y - 12), Color("#6e4529"), 2)
	_box(Rect2(r.position.x - 2, seat_y, r.size.x + 4, 12), WOOD_L)
	_ellipse(Vector2(r.get_center().x + 4, seat_y - 2), Vector2(r.size.x * 0.4, 6), Color("#e89ab8"), 1.5)


func _plant(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.45, 6)
	var leaves := [[-1.3, Color("#3f8f48")], [-0.7, Color("#5baa5a")], [-0.1, Color("#3f8f48")], [0.5, Color("#5baa5a")], [1.1, Color("#3f8f48")], [-0.4, Color("#8dbf5a")], [0.2, Color("#8dbf5a")]]
	var root := base + Vector2(0, -s * 0.6)
	for lf in leaves:
		var a: float = -PI * 0.5 + float(lf[0]) * 0.6
		var dir := Vector2(cos(a), sin(a))
		var tip := root + dir * s * 1.15
		var nrm := Vector2(-dir.y, dir.x) * s * 0.16
		_poly(PackedVector2Array([root, root.lerp(tip, 0.5) + nrm, tip, root.lerp(tip, 0.5) - nrm]), lf[1], 1.5)
		draw_line(root, tip, Color(1, 1, 1, 0.3), 1.5)
	_poly(PackedVector2Array([base + Vector2(-s * 0.36, -s * 0.6), base + Vector2(s * 0.36, -s * 0.6), base + Vector2(s * 0.27, 0), base + Vector2(-s * 0.27, 0)]), Color("#e0704f"), 2.5)
	_box(Rect2(base + Vector2(-s * 0.42, -s * 0.68), Vector2(s * 0.84, s * 0.14)), Color("#e8835f"), 2)


func _cat(c: Vector2, s: float) -> void:
	# 縮成一團睡覺的橘貓（尾巴慢慢擺、頭上飄 z）
	_shadow(c + Vector2(s * 0.2, s * 0.85), s * 1.5, s * 0.25)
	var col := Color("#f2994a")
	var tail := c + Vector2(-s * 1.1, s * 0.5)
	var tip := tail + Vector2(-s * 0.7, -s * 0.5 + sin(_t * 1.6) * s * 0.4)
	draw_line(tail, tip, INK, s * 0.42)
	draw_line(tail, tip, col, s * 0.3)
	_ellipse(c, Vector2(s * 1.3, s * 0.9), col, 2.5)
	for k in 3:
		draw_arc(c + Vector2(-s * 0.3 + k * s * 0.35, -s * 0.1), s * 0.5, PI * 1.2, PI * 1.6, 6, Color("#d9772f"), 3)
	var hd := c + Vector2(s * 1.05, -s * 0.35)
	_poly(PackedVector2Array([hd + Vector2(-s * 0.5, -s * 0.25), hd + Vector2(-s * 0.4, -s * 0.85), hd + Vector2(-s * 0.05, -s * 0.45)]), col, 2)
	_poly(PackedVector2Array([hd + Vector2(s * 0.1, -s * 0.45), hd + Vector2(s * 0.45, -s * 0.85), hd + Vector2(s * 0.55, -s * 0.2)]), col, 2)
	_ellipse(hd, Vector2(s * 0.62, s * 0.5), col, 2.5)
	draw_arc(hd + Vector2(-s * 0.22, 0), s * 0.12, 0.2, PI - 0.2, 6, INK, 2)
	draw_arc(hd + Vector2(s * 0.2, 0), s * 0.12, 0.2, PI - 0.2, 6, INK, 2)
	draw_circle(hd + Vector2(0, s * 0.16), 2.5, Color("#e8735a"))
	var zy := sin(_t * 1.2) * 4.0
	draw_string(Ui.font(), hd + Vector2(s * 0.5, -s * 0.9 + zy), "z", HORIZONTAL_ALIGNMENT_LEFT, -1, maxi(10, int(s * 0.6)), Color(1, 1, 1, 0.85))


# ================= 屋外營地 =================

func _draw_outside() -> void:
	var w := size.x
	var h := size.y
	var gy := h * 0.52
	_sky(Rect2(0, 0, w, gy + 4), _has("lanterns") or cabin_theme == "halloween")
	_hills(w, gy)
	_grass(Rect2(0, gy, w, h - gy))
	if cabin_theme == "xmas":
		_snow_ground(Rect2(0, gy, w, h - gy))
	# 小路
	draw_colored_polygon(PackedVector2Array([Vector2(w * 0.17, gy + h * 0.1), Vector2(w * 0.23, gy + h * 0.1), Vector2(w * 0.42, h), Vector2(w * 0.18, h)]), Color("#e2c28e"))
	if _has("fence"):
		_fence(w * 0.34, w, gy + h * 0.06, h * 0.11)
	if cabin_theme == "sakura":
		_sakura_tree(Vector2(w * 0.42, gy + h * 0.04), h * 0.42)
	_cabin_ext(Rect2(w * 0.03, h * 0.2, w * 0.3, h * 0.42))
	if cabin_theme == "xmas":
		_roof_snow(Rect2(w * 0.03, h * 0.2, w * 0.3, h * 0.42))
	if _has("tree"):
		_tree(Vector2(w * 0.87, gy + h * 0.1), h * 0.48)
	if _has("lanterns"):
		_lanterns(Vector2(w * 0.32, h * 0.3), Vector2(w * 0.84 if _has("tree") else w * 0.99, h * 0.3))
	if _has("tent"):
		_tent(Vector2(w * 0.56, gy + h * 0.14), w * 0.13, h * 0.27)
	if _has("flowers"):
		_flowers(Rect2(w * 0.02, gy + h * 0.1, w * 0.14, h * 0.08))
	if _has("mailbox"):
		_mailbox(Vector2(w * 0.3, gy + h * 0.2), h * 0.17)
	if _has("pond"):
		_pond(Vector2(w * 0.83, h * 0.87), Vector2(w * 0.13, h * 0.08))
	if _has("dog"):
		_dog(Vector2(w * 0.72, gy + h * 0.23), h * 0.06)
	if _has("logs"):
		_logs(Vector2(w * 0.36, h * 0.9), w * 0.12)
	if _has("campfire"):
		_campfire(Vector2(w * 0.56, h * 0.88), h * 0.07)
	_theme_outside(w, h, gy)
	if _count_area("out") == 0 and cabin_theme == "":
		_hint(TranslationServer.translate("屋外空地，買點東西來露營吧！"))


func _sky(r: Rect2, evening: bool) -> void:
	var top := Color("#6b6fb3") if evening else Color("#7fb5e0")
	var bottom := Color("#f6b48a") if evening else Color("#fde4b8")
	var n := 10
	for k in n:
		draw_rect(Rect2(r.position.x, r.position.y + k * r.size.y / n, r.size.x, r.size.y / n + 1), top.lerp(bottom, float(k) / (n - 1)))
	if evening:
		# 傍晚：星星閃爍＋彎月
		for k in 14:
			var p := Vector2(fmod(k * 97.0, r.size.x), fmod(k * 41.0, r.size.y * 0.5))
			draw_circle(p, 1.5 + 0.8 * sin(_t * 2.0 + k), Color(1, 1, 0.9, 0.8))
		var mc := Vector2(r.size.x * 0.62, r.size.y * 0.25)
		draw_circle(mc, 16, Color("#fff4d0"))
		draw_circle(mc + Vector2(6, -4), 14, top.lerp(bottom, 0.25))
	else:
		draw_circle(Vector2(r.size.x * 0.62, r.size.y * 0.28), 22, Color("#fff1a8"))
		for cx in [0.42, 0.75]:
			var p := Vector2(r.size.x * cx, r.size.y * (0.2 if cx < 0.6 else 0.12))
			draw_circle(p, 12, Color.WHITE)
			draw_circle(p + Vector2(14, 3), 15, Color.WHITE)
			draw_circle(p + Vector2(30, 5), 10, Color.WHITE)


func _hills(w: float, gy: float) -> void:
	var p1 := PackedVector2Array([Vector2(0, gy)])
	var p2 := PackedVector2Array([Vector2(0, gy)])
	for k in 21:
		var x := k * w / 20.0
		p1.append(Vector2(x, gy - 40 - 26 * sin(k * 0.55 + 0.6)))
		p2.append(Vector2(x, gy - 14 - 12 * sin(k * 0.8 + 2.0)))
	p1.append(Vector2(w, gy))
	p2.append(Vector2(w, gy))
	draw_colored_polygon(p1, Color("#a8c98a"))
	for k in 9:
		var x := 30.0 + k * w / 9.0 + fmod(k * 37.0, 30.0)
		var hh := 30.0 + fmod(k * 13.0, 18.0)
		var y := gy - 10 - 12 * sin(k * 0.8 + 2.0)
		draw_colored_polygon(PackedVector2Array([Vector2(x - hh * 0.35, y), Vector2(x, y - hh), Vector2(x + hh * 0.35, y)]), Color("#6f9e62"))
	draw_colored_polygon(p2, Color("#8dbb72"))


func _grass(r: Rect2) -> void:
	draw_rect(r, Color("#8cc46a"))
	for k in 4:
		draw_rect(Rect2(r.position.x, r.position.y + k * r.size.y / 4.0, r.size.x, 3), Color("#82ba60"))
	for k in 40:
		var p := r.position + Vector2(fmod(k * 73.0, r.size.x), 10 + fmod(k * 29.0, maxf(1.0, r.size.y - 14)))
		draw_line(p, p + Vector2(-3, -7), Color("#5f9e48"), 2)
		draw_line(p, p + Vector2(3, -8), Color("#5f9e48"), 2)


func _cabin_ext(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x + 10, r.end.y), r.size.x * 0.6, 10)
	var wall := Rect2(r.position.x, r.position.y + r.size.y * 0.35, r.size.x, r.size.y * 0.65)
	var logs := 6
	var lh := wall.size.y / logs
	for k in logs:
		var y := wall.position.y + k * lh
		draw_rect(Rect2(wall.position.x, y, wall.size.x, lh), WOOD if k % 2 == 0 else Color("#a6703f"))
		draw_line(Vector2(wall.position.x, y), Vector2(wall.end.x, y), WOOD_D, 2)
		draw_circle(Vector2(wall.position.x + 4, y + lh * 0.5), lh * 0.42, WOOD_L)
		draw_circle(Vector2(wall.end.x - 4, y + lh * 0.5), lh * 0.42, WOOD_L)
	draw_rect(wall, INK, false, 3)
	# 煙囪＋飄的煙
	var ch := Rect2(r.position.x + r.size.x * 0.68, r.position.y + r.size.y * 0.05, r.size.x * 0.12, r.size.y * 0.25)
	_box(ch, Color("#9aa2ac"), 2.5)
	for k in 3:
		var ph := fmod(_t * 0.5 + k / 3.0, 1.0)
		draw_circle(Vector2(ch.get_center().x + sin(_t + k) * 5 + ph * 12, ch.position.y - 8 - ph * 50), 5 + ph * 7, Color(1, 1, 1, 0.5 * (1.0 - ph)))
	# 屋頂
	var l := Vector2(r.position.x - 14, wall.position.y + 4)
	var apex := Vector2(r.get_center().x, r.position.y + r.size.y * 0.02)
	var rr := Vector2(r.end.x + 14, wall.position.y + 4)
	_poly(PackedVector2Array([l, apex, rr]), Color("#c0563f"), 3)
	for k in 3:
		var f := 0.3 + k * 0.22
		draw_line(l.lerp(apex, f), rr.lerp(apex, f), Color("#a8473a"), 2)
	# 門＋亮燈的窗
	var door := Rect2(r.position.x + r.size.x * 0.5, wall.position.y + wall.size.y * 0.35, r.size.x * 0.2, wall.size.y * 0.65)
	_box(door, Color("#6e4529"))
	draw_circle(door.position + Vector2(door.size.x * 0.8, door.size.y * 0.55), 3, Color("#f5c84c"))
	var win := Rect2(r.position.x + r.size.x * 0.12, wall.position.y + wall.size.y * 0.25, r.size.x * 0.24, wall.size.y * 0.32)
	_box(win.grow(4), WOOD_D, 2)
	draw_rect(win, Color("#ffe08a"))
	draw_line(win.position + Vector2(win.size.x * 0.5, 0), win.position + Vector2(win.size.x * 0.5, win.size.y), WOOD_D, 3)
	draw_line(win.position + Vector2(0, win.size.y * 0.5), win.position + Vector2(win.size.x, win.size.y * 0.5), WOOD_D, 3)


func _fence(x0: float, x1: float, y: float, hh: float) -> void:
	_box(Rect2(x0, y - hh * 0.75, x1 - x0, 7), WOOD_L, 2)
	_box(Rect2(x0, y - hh * 0.35, x1 - x0, 7), WOOD_L, 2)
	var x := x0
	while x < x1 - 10:
		_poly(PackedVector2Array([Vector2(x, y), Vector2(x, y - hh), Vector2(x + 7, y - hh - 8), Vector2(x + 14, y - hh), Vector2(x + 14, y)]), Color("#e8cfa0"), 2)
		x += 34.0


func _tree(base: Vector2, hh: float) -> void:
	_shadow(base, hh * 0.35, hh * 0.06)
	_poly(PackedVector2Array([base + Vector2(-hh * 0.07, 0), base + Vector2(-hh * 0.05, -hh * 0.55), base + Vector2(hh * 0.05, -hh * 0.55), base + Vector2(hh * 0.08, 0)]), WOOD_D, 2.5)
	var c := base + Vector2(0, -hh * 0.7)
	var blobs := [Vector2(-0.18, 0.05), Vector2(0.18, 0.05), Vector2(0, -0.12), Vector2(-0.1, 0.14), Vector2(0.1, 0.14)]
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.19, INK)
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.175, Color("#5baa5a"))
	for b in [Vector2(-0.12, -0.05), Vector2(0.05, -0.14)]:
		draw_circle(c + b * hh, hh * 0.08, Color("#7fc46e"))
	for b in [Vector2(-0.2, 0.1), Vector2(0.15, 0.0), Vector2(0.02, 0.18)]:
		draw_circle(c + b * hh, maxf(3.0, hh * 0.025), Color("#e8735a"))


func _lanterns(a: Vector2, b: Vector2) -> void:
	var sag := 26.0
	var pts := PackedVector2Array()
	var n := 24
	for k in n + 1:
		var f := float(k) / n
		pts.append(a.lerp(b, f) + Vector2(0, sin(f * PI) * sag))
	draw_polyline(pts, INK, 2, true)
	var cols := [Color("#f5c84c"), Color("#e8735a"), Color("#6baed6"), Color("#8dbf5a"), Color("#e89ab8")]
	for k in 9:
		var f := (k + 0.5) / 9.0
		var p := a.lerp(b, f) + Vector2(0, sin(f * PI) * sag + 8)
		var col: Color = cols[k % cols.size()]
		var tw := 0.75 + 0.25 * sin(_t * 3.0 + k * 1.7)
		draw_circle(p, 13, Color(col.r, col.g, col.b, 0.2 * tw))
		_ellipse(p, Vector2(5, 7), col.lightened(0.2 * tw), 1.5)


func _tent(base: Vector2, hw: float, hh: float) -> void:
	_shadow(base + Vector2(0, 2), hw * 1.2, 10)
	var apex := base + Vector2(0, -hh)
	draw_line(apex, base + Vector2(-hw * 1.35, 0), INK, 1.5)
	draw_line(apex, base + Vector2(hw * 1.35, 0), INK, 1.5)
	_poly(PackedVector2Array([base + Vector2(-hw, 0), apex, base + Vector2(hw, 0)]), Color("#e8a23a"), 3)
	draw_colored_polygon(PackedVector2Array([base + Vector2(-hw + 3, -2), apex + Vector2(0, 5), base + Vector2(-hw * 0.55, -2)]), Color("#d48a2a"))
	# 門簾（一邊捲起來）
	_poly(PackedVector2Array([base + Vector2(-hw * 0.35, 0), apex + Vector2(0, hh * 0.3), base + Vector2(hw * 0.35, 0)]), Color("#5e3a22"), 2)
	_poly(PackedVector2Array([base + Vector2(hw * 0.05, 0), apex + Vector2(0, hh * 0.3), base + Vector2(hw * 0.4, 0)]), Color("#f2c46a"), 2)
	# 三角旗
	draw_line(apex, apex + Vector2(0, -18), INK, 2)
	_poly(PackedVector2Array([apex + Vector2(0, -18), apex + Vector2(16, -13 + sin(_t * 4.0) * 2), apex + Vector2(0, -8)]), Color("#e8735a"), 1.5)


func _flowers(r: Rect2) -> void:
	var cols := [Color("#e8735a"), Color("#f5c84c"), Color("#e89ab8"), Color("#8e7cc3"), Color("#fffaf0")]
	for k in 7:
		var x := r.position.x + 8 + k * (r.size.x - 16) / 6.0
		var y := r.end.y - 16 - (k % 2) * 10
		draw_line(Vector2(x, r.end.y - 10), Vector2(x, y), Color("#3f8f48"), 2.5)
		_ellipse(Vector2(x + 4, y + 8), Vector2(4, 2), Color("#5baa5a"))
		var col: Color = cols[k % cols.size()]
		for p in 5:
			var a := p * TAU / 5
			draw_circle(Vector2(x, y) + Vector2(cos(a), sin(a)) * 5, 4, col)
		draw_circle(Vector2(x, y), 3, Color("#f5a623"))
	_box(Rect2(r.position.x, r.end.y - 12, r.size.x, 12), WOOD_D, 2)


func _mailbox(base: Vector2, hh: float) -> void:
	_shadow(base, 14, 4)
	_box(Rect2(base.x - 4, base.y - hh * 0.6, 8, hh * 0.6), WOOD_D, 2)
	var bx := Rect2(base.x - hh * 0.28, base.y - hh, hh * 0.56, hh * 0.4)
	draw_circle(Vector2(bx.get_center().x, bx.position.y), bx.size.x * 0.5 + 1.5, INK)
	draw_circle(Vector2(bx.get_center().x, bx.position.y), bx.size.x * 0.5 - 1.5, Color("#d9534f"))
	_box(bx, Color("#d9534f"))
	# 信從縫裡露出來
	draw_rect(Rect2(bx.position.x + 3, bx.position.y + 3, bx.size.x * 0.5, 4), Color("#fffaf0"))
	# 小旗子
	draw_line(Vector2(bx.end.x, bx.position.y + 6), Vector2(bx.end.x + 4, bx.position.y - 14), INK, 2)
	draw_rect(Rect2(bx.end.x + 2, bx.position.y - 16, 10, 7), Color("#f5c84c"))


func _pond(c: Vector2, rad: Vector2) -> void:
	_ellipse(c, rad + Vector2(6, 4), Color("#b8a88a"), 2)
	for k in 7:
		var a := k * TAU / 7
		_ellipse(c + Vector2(cos(a) * (rad.x + 3), sin(a) * (rad.y + 2)), Vector2(7, 5), Color("#a6adb6"), 1.5)
	_ellipse(c, rad, Color("#6baed6"))
	_ellipse(c + Vector2(-rad.x * 0.2, -rad.y * 0.2), rad * 0.55, Color("#8fc4e4"))
	var rp := fmod(_t * 0.6, 1.0)
	draw_arc(c + Vector2(rad.x * 0.3, 0), rad.y * (0.2 + rp * 0.5), 0, TAU, 20, Color(1, 1, 1, 0.6 * (1.0 - rp)), 1.5)
	# 荷葉＋小花
	_ellipse(c + Vector2(-rad.x * 0.45, rad.y * 0.2), Vector2(10, 6), Color("#5baa5a"), 1.5)
	draw_circle(c + Vector2(-rad.x * 0.4, rad.y * 0.12), 3, Color("#e89ab8"))


func _dog(c: Vector2, s: float) -> void:
	# 坐著的柴犬：捲尾巴搖來搖去
	_shadow(c + Vector2(0, s * 1.0), s * 1.3, s * 0.25)
	var col := Color("#e0a050")
	var cream := Color("#fbecd0")
	var wag := sin(_t * 8.0) * 0.25
	var tc := c + Vector2(-s * 0.9, -s * 0.1)
	draw_arc(tc, s * 0.35, PI * 0.5 + wag, PI * 2.0 + wag, 10, INK, s * 0.3)
	draw_arc(tc, s * 0.35, PI * 0.5 + wag, PI * 2.0 + wag, 10, col, s * 0.2)
	_ellipse(c, Vector2(s * 0.95, s * 1.0), col, 2.5)
	_ellipse(c + Vector2(s * 0.25, s * 0.25), Vector2(s * 0.45, s * 0.6), cream)
	var hd := c + Vector2(s * 0.35, -s * 1.15)
	_poly(PackedVector2Array([hd + Vector2(-s * 0.6, -s * 0.2), hd + Vector2(-s * 0.45, -s * 0.95), hd + Vector2(-s * 0.1, -s * 0.5)]), col, 2)
	_poly(PackedVector2Array([hd + Vector2(s * 0.15, -s * 0.5), hd + Vector2(s * 0.5, -s * 0.95), hd + Vector2(s * 0.62, -s * 0.15)]), col, 2)
	_ellipse(hd, Vector2(s * 0.7, s * 0.6), col, 2.5)
	_ellipse(hd + Vector2(0, s * 0.22), Vector2(s * 0.45, s * 0.3), cream)
	draw_circle(hd + Vector2(-s * 0.25, -s * 0.08), maxf(2.0, s * 0.09), INK)
	draw_circle(hd + Vector2(s * 0.25, -s * 0.08), maxf(2.0, s * 0.09), INK)
	draw_circle(hd + Vector2(0, s * 0.1), maxf(2.4, s * 0.1), INK)
	draw_circle(hd + Vector2(-s * 0.42, s * 0.12), maxf(2.0, s * 0.09), Color(0.95, 0.5, 0.5, 0.5))
	draw_circle(hd + Vector2(s * 0.42, s * 0.12), maxf(2.0, s * 0.09), Color(0.95, 0.5, 0.5, 0.5))
	draw_line(hd + Vector2(-s * 0.4, s * 0.55), hd + Vector2(s * 0.4, s * 0.55), Color("#d9534f"), maxf(3.0, s * 0.14))


func _logs(c: Vector2, hw: float) -> void:
	_shadow(c + Vector2(0, 10), hw * 1.1, 6)
	for dx in [-hw * 0.65, hw * 0.65]:
		_box(Rect2(c.x + dx - 7, c.y, 14, 12), WOOD_D, 2)
	_box(Rect2(c.x - hw, c.y - 16, hw * 2, 16), WOOD)
	_ellipse(Vector2(c.x - hw, c.y - 8), Vector2(6, 8), WOOD_L, 2)
	_ellipse(Vector2(c.x + hw, c.y - 8), Vector2(6, 8), WOOD_L, 2)
	draw_line(Vector2(c.x - hw * 0.6, c.y - 9), Vector2(c.x + hw * 0.4, c.y - 9), WOOD_D, 1.5)


func _campfire(c: Vector2, s: float) -> void:
	_glow(c + Vector2(0, -s * 0.8), s * 3.2, Color("#ffb347"))
	for k in 7:
		var a := PI + k * PI / 6
		_ellipse(c + Vector2(cos(a) * s * 1.2, sin(a) * s * 0.35 + s * 0.15), Vector2(s * 0.28, s * 0.2), Color("#a6adb6"), 1.5)
	for pair in [[Vector2(-0.9, 0.1), Vector2(0.8, -0.2), WOOD_D], [Vector2(-0.8, -0.2), Vector2(0.9, 0.1), Color("#6e4529")]]:
		draw_line(c + pair[0] * s, c + pair[1] * s, INK, s * 0.36)
		draw_line(c + pair[0] * s, c + pair[1] * s, pair[2], s * 0.26)
	_flame(c + Vector2(0, -s * 0.15), s * 0.6, s * 1.6)
	# 火星
	for k in 4:
		var ph := fmod(_t * 0.8 + k * 0.25, 1.0)
		draw_circle(c + Vector2(sin(k * 2.1 + _t) * s * 0.5, -s * 1.2 - ph * s * 2.0), 2.0 * (1.0 - ph) + 0.5, Color("#ffd27a"))
	# 烤棉花糖的樹枝
	draw_line(c + Vector2(s * 2.2, s * 0.6), c + Vector2(s * 0.5, -s * 1.0), Color("#6e4529"), 3)
	_ellipse(c + Vector2(s * 0.45, -s * 1.05), Vector2(5, 4), Color("#fffaf0"), 1.5)


# ================= 主題 =================

func _theme_wall(r: Rect2) -> void:
	var inner := Rect2(r.position, Vector2(r.size.x, r.size.y - 12))
	var pw := r.size.x / 9
	match cabin_theme:
		"sakura":
			# 粉色壁紙＋小花點點
			draw_rect(inner, Color("#f6d5d5"))
			for k in 60:
				var p := r.position + Vector2(fmod(k * 53.0, r.size.x), 14 + fmod(k * 37.0, r.size.y - 40))
				for q in 5:
					var a := q * TAU / 5
					draw_circle(p + Vector2(cos(a), sin(a)) * 3.5, 2.6, Color("#fbe9ea"))
				draw_circle(p, 1.8, Color("#f0a7b5"))
		"halloween":
			draw_rect(inner, Color("#5b4a7a"))
			for k in 9:
				draw_line(Vector2(r.position.x + k * pw, 0), Vector2(r.position.x + k * pw, inner.end.y), Color("#4c3d68"), 3)
			# 左上角蜘蛛網
			for k in 4:
				draw_arc(Vector2.ZERO, 22.0 + k * 18.0, 0, PI * 0.5, 8, Color(1, 1, 1, 0.45), 1.5)
			for a in [0.2, 0.6, 1.0, 1.35]:
				draw_line(Vector2.ZERO, Vector2(cos(a), sin(a)) * 80.0, Color(1, 1, 1, 0.45), 1.5)
		"xmas":
			draw_rect(inner, Color("#e3d3b0"))
			for k in 9:
				draw_rect(Rect2(r.position.x + k * pw + pw * 0.42, 0, pw * 0.16, inner.size.y), Color(0.75, 0.25, 0.22, 0.2))


func _theme_inside(w: float, h: float, fy: float) -> void:
	match cabin_theme:
		"xmas":
			# 牆上的綠色彩帶＋彩球
			var pts := PackedVector2Array()
			for k in 41:
				pts.append(Vector2(k * w / 40.0, 14 + absf(sin(k * PI / 5.0)) * 22))
			draw_polyline(pts, Color("#3f8f48"), 8, true)
			var balls := [Color("#d9534f"), Color("#f5c84c"), Color("#6baed6")]
			for k in 8:
				var i := 2 + k * 5
				draw_circle(pts[i] + Vector2(0, 8), 6, balls[k % 3])
			_xmas_tree(Vector2(w * 0.31, fy + h * 0.02), h * 0.36)
			if _has("fireplace"):
				var socks := [Color("#d9534f"), Color("#3f8f48"), Color("#d9534f")]
				for k in 3:
					_stocking(Vector2(w * 0.4 + k * w * 0.07, fy - h * 0.3 + 2), h * 0.07, socks[k])
		"sakura":
			_vase_branch(Vector2(w * 0.31, fy + h * 0.02), h * 0.3)
			_petals(w, h, 14)
		"halloween":
			_pumpkin(Vector2(w * 0.31, fy + h * 0.01), h * 0.06, true)
			_pumpkin(Vector2(w * 0.95, fy + h * 0.14), h * 0.045, false)
			_bats(w, h * 0.45, 3)


func _theme_outside(w: float, h: float, gy: float) -> void:
	match cabin_theme:
		"xmas":
			_snowman(Vector2(w * 0.1, h * 0.92), h * 0.075)
			for k in 40:
				var x := fmod(k * 83.0 + sin(_t + k) * 12.0 + w, w)
				var y := fmod(k * 47.0 + _t * (30.0 + (k % 5) * 8.0), h)
				draw_circle(Vector2(x, y), 2.0 + k % 3, Color(1, 1, 1, 0.9))
		"sakura":
			_petals(w, h, 24)
		"halloween":
			_pumpkin(Vector2(w * 0.12, h * 0.9), h * 0.06, true)
			_pumpkin(Vector2(w * 0.44, h * 0.74), h * 0.04, false)
			_bats(w, h * 0.3, 4)
			_ghost(Vector2(w * 0.68 + sin(_t * 0.7) * 30, h * 0.2 + sin(_t * 2.0) * 8), h * 0.06)


func _snow_ground(r: Rect2) -> void:
	draw_rect(r, Color("#eef4fa"))
	for k in 5:
		_ellipse(r.position + Vector2(fmod(k * 191.0, r.size.x), r.size.y * (0.3 + 0.13 * k)), Vector2(70, 8), Color("#dbe7f3"))


func _roof_snow(r: Rect2) -> void:
	var wall_y := r.position.y + r.size.y * 0.35
	var apex := Vector2(r.get_center().x, r.position.y + r.size.y * 0.02)
	var l := Vector2(r.position.x - 14, wall_y + 4)
	var rr := Vector2(r.end.x + 14, wall_y + 4)
	# 內緣點沿屋頂斜線往下 9px，保證多邊形不自我交叉
	draw_colored_polygon(PackedVector2Array([l, apex, rr, rr.lerp(apex, 0.08) + Vector2(0, 9), apex + Vector2(0, 12), l.lerp(apex, 0.08) + Vector2(0, 9)]), Color("#f7fbff"))


func _xmas_tree(base: Vector2, hh: float) -> void:
	_shadow(base, hh * 0.3, 6)
	_box(Rect2(base.x - hh * 0.05, base.y - hh * 0.12, hh * 0.1, hh * 0.12), WOOD_D, 2)
	for k in 3:
		var y := base.y - hh * 0.1 - k * hh * 0.26
		var ww := hh * (0.36 - k * 0.08)
		_poly(PackedVector2Array([Vector2(base.x - ww, y), Vector2(base.x, y - hh * 0.4), Vector2(base.x + ww, y)]), Color("#3f8f48"), 2.5)
	var cols := [Color("#d9534f"), Color("#f5c84c"), Color("#6baed6"), Color("#e89ab8")]
	for k in 9:
		var row := k / 3
		var f := float(k % 3) / 2.0
		var y := base.y - hh * 0.16 - row * hh * 0.26
		var ww := hh * (0.26 - row * 0.08)
		var tw := 0.7 + 0.3 * sin(_t * 3.0 + k)
		draw_circle(Vector2(base.x - ww + f * ww * 2.0, y), 4.5, cols[k % cols.size()].lightened(0.3 * tw))
	_star_shape(Vector2(base.x, base.y - hh * 0.1 - 2 * hh * 0.26 - hh * 0.4), hh * 0.07, Color("#f5c84c"))
	# 樹下的禮物
	var gifts := [[-0.3, Color("#d9534f")], [0.2, Color("#6baed6")], [-0.05, Color("#8e7cc3")]]
	for g in gifts:
		var gr := Rect2(base.x + hh * float(g[0]) - hh * 0.07, base.y - hh * 0.13, hh * 0.14, hh * 0.13)
		_box(gr, g[1], 2)
		draw_line(Vector2(gr.get_center().x, gr.position.y), Vector2(gr.get_center().x, gr.end.y), Color("#f5c84c"), 3)
		draw_line(Vector2(gr.position.x, gr.get_center().y), Vector2(gr.end.x, gr.get_center().y), Color("#f5c84c"), 3)


func _star_shape(c: Vector2, r: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for k in 10:
		var a := -PI / 2 + k * PI / 5
		pts.append(c + Vector2(cos(a), sin(a)) * (r if k % 2 == 0 else r * 0.45))
	_poly(pts, col, 1.5)


func _stocking(top: Vector2, s: float, col: Color) -> void:
	_poly(PackedVector2Array([top, top + Vector2(s * 0.5, 0), top + Vector2(s * 0.5, s * 0.8), top + Vector2(s * 0.75, s * 1.0), top + Vector2(s * 0.6, s * 1.25), top + Vector2(0, s * 1.05)]), col, 2)
	_box(Rect2(top + Vector2(-2, 0), Vector2(s * 0.5 + 4, s * 0.22)), Color("#fffaf0"), 1.5)


func _snowman(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.1, s * 0.2)
	_ellipse(base + Vector2(0, -s * 0.8), Vector2(s, s * 0.85), Color("#fbfdff"), 2.5)
	var hd := base + Vector2(0, -s * 2.1)
	_ellipse(hd, Vector2(s * 0.68, s * 0.62), Color("#fbfdff"), 2.5)
	draw_circle(hd + Vector2(-s * 0.22, -s * 0.1), 2.5, INK)
	draw_circle(hd + Vector2(s * 0.22, -s * 0.1), 2.5, INK)
	draw_colored_polygon(PackedVector2Array([hd + Vector2(0, s * 0.02), hd + Vector2(s * 0.45, s * 0.12), hd + Vector2(0, s * 0.18)]), Color("#f2994a"))
	draw_line(hd + Vector2(-s * 0.55, s * 0.5), hd + Vector2(s * 0.55, s * 0.5), Color("#d9534f"), s * 0.18)
	draw_rect(Rect2(hd + Vector2(-s * 0.4, -s * 0.72), Vector2(s * 0.8, s * 0.12)), Color("#3a2a20"))
	draw_rect(Rect2(hd + Vector2(-s * 0.26, -s * 1.1), Vector2(s * 0.52, s * 0.4)), Color("#3a2a20"))
	draw_line(base + Vector2(-s * 0.9, -s * 1.1), base + Vector2(-s * 1.6, -s * 1.6), WOOD_D, 3)
	draw_line(base + Vector2(s * 0.9, -s * 1.1), base + Vector2(s * 1.6, -s * 1.5), WOOD_D, 3)


func _sakura_tree(base: Vector2, hh: float) -> void:
	_shadow(base, hh * 0.35, hh * 0.05)
	_poly(PackedVector2Array([base + Vector2(-hh * 0.06, 0), base + Vector2(-hh * 0.03, -hh * 0.5), base + Vector2(hh * 0.04, -hh * 0.5), base + Vector2(hh * 0.07, 0)]), Color("#6e4529"), 2.5)
	var c := base + Vector2(0, -hh * 0.68)
	var blobs := [Vector2(-0.22, 0.06), Vector2(0.22, 0.04), Vector2(0, -0.1), Vector2(-0.1, 0.15), Vector2(0.12, 0.15), Vector2(-0.3, -0.06), Vector2(0.3, -0.08)]
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.17, INK)
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.158, Color("#f4b6c2"))
	for b in [Vector2(-0.12, -0.05), Vector2(0.1, -0.12), Vector2(0.22, 0.08)]:
		draw_circle(c + b * hh, hh * 0.07, Color("#fbd9df"))


func _vase_branch(base: Vector2, hh: float) -> void:
	_shadow(base, hh * 0.15, 5)
	var root := base + Vector2(0, -hh * 0.3)
	for st in [Vector2(-0.25, -1.0), Vector2(0.05, -1.1), Vector2(0.3, -0.85)]:
		var tip: Vector2 = root + st * hh * 0.7
		draw_line(root, tip, Color("#6e4529"), 3)
		for k in 4:
			var p: Vector2 = root.lerp(tip, 0.4 + k * 0.2) + Vector2(5.0 * (1 if k % 2 == 0 else -1), 0)
			draw_circle(p, 6, Color("#f4b6c2"))
			draw_circle(p, 2, Color("#e57a92"))
	_poly(PackedVector2Array([base + Vector2(-hh * 0.1, -hh * 0.32), base + Vector2(hh * 0.1, -hh * 0.32), base + Vector2(hh * 0.13, -hh * 0.1), base + Vector2(hh * 0.08, 0), base + Vector2(-hh * 0.08, 0), base + Vector2(-hh * 0.13, -hh * 0.1)]), Color("#6baed6"), 2)


func _petals(w: float, h: float, n: int) -> void:
	for k in n:
		var x := fmod(k * 97.0 + _t * (18.0 + (k % 4) * 6.0) + sin(_t * 1.5 + k) * 20.0 + w, w)
		var y := fmod(k * 59.0 + _t * (26.0 + (k % 3) * 9.0), h)
		var a := _t * 2.0 + k
		var d := Vector2(cos(a), sin(a)) * 4.0
		var n2 := Vector2(-d.y, d.x) * 0.6
		var p := Vector2(x, y)
		draw_colored_polygon(PackedVector2Array([p - d, p + n2, p + d, p - n2]), Color("#f7c1cc"))


func _pumpkin(base: Vector2, s: float, lit: bool) -> void:
	_shadow(base, s * 1.2, s * 0.2)
	var c := base + Vector2(0, -s * 0.8)
	if lit:
		_glow(c, s * 2.2, Color("#ffb347"))
	_ellipse(c + Vector2(-s * 0.45, 0), Vector2(s * 0.6, s * 0.8), Color("#e8823a"), 2)
	_ellipse(c + Vector2(s * 0.45, 0), Vector2(s * 0.6, s * 0.8), Color("#e8823a"), 2)
	_ellipse(c, Vector2(s * 0.6, s * 0.85), Color("#f2994a"), 2)
	draw_line(c + Vector2(0, -s * 0.8), c + Vector2(s * 0.15, -s * 1.15), Color("#3f8f48"), 4)
	if lit:
		var glow := Color("#ffe08a") if sin(_t * 7.0) > -0.6 else Color("#f6b73c")
		draw_colored_polygon(PackedVector2Array([c + Vector2(-s * 0.5, -s * 0.2), c + Vector2(-s * 0.3, -s * 0.45), c + Vector2(-s * 0.12, -s * 0.2)]), glow)
		draw_colored_polygon(PackedVector2Array([c + Vector2(s * 0.12, -s * 0.2), c + Vector2(s * 0.3, -s * 0.45), c + Vector2(s * 0.5, -s * 0.2)]), glow)
		draw_colored_polygon(PackedVector2Array([c + Vector2(-s * 0.55, s * 0.12), c + Vector2(-s * 0.25, s * 0.24), c + Vector2(0, s * 0.12), c + Vector2(s * 0.25, s * 0.24), c + Vector2(s * 0.55, s * 0.12), c + Vector2(s * 0.3, s * 0.5), c + Vector2(-s * 0.3, s * 0.5)]), glow)


func _bats(w: float, top_h: float, n: int) -> void:
	var col := Color("#2e2340")
	for k in n:
		var x := fmod(k * 211.0 + _t * (40.0 + k * 12.0), w + 60.0) - 30.0
		var y := 30.0 + fmod(k * 67.0, top_h) + sin(_t * 3.0 + k) * 10.0
		var flap := sin(_t * 12.0 + k) * 6.0
		var c := Vector2(x, y)
		for sx in [-1.0, 1.0]:
			draw_colored_polygon(PackedVector2Array([c, c + Vector2(16 * sx, -6 - flap), c + Vector2(10 * sx, 2)]), col)
			draw_colored_polygon(PackedVector2Array([c + Vector2(6 * sx, 0), c + Vector2(21 * sx, 2 - flap * 0.5), c + Vector2(8 * sx, 5)]), col)
		draw_circle(c + Vector2(0, 1), 5, col)


func _ghost(c: Vector2, s: float) -> void:
	var pts := PackedVector2Array()
	for k in 13:
		var a := PI + k * PI / 12
		pts.append(c + Vector2(cos(a) * s, sin(a) * s))
	for k in 5:
		pts.append(Vector2(c.x + s - k * s * 0.5, c.y + s * 1.2 + (6.0 if k % 2 == 0 else 0.0) + sin(_t * 4.0 + k) * 2))
	_poly(pts, Color(1, 1, 1, 0.92), 2)
	draw_circle(c + Vector2(-s * 0.3, 0), 3, INK)
	draw_circle(c + Vector2(s * 0.3, 0), 3, INK)
	_ellipse(c + Vector2(0, s * 0.35), Vector2(4, 5), INK)


# ================= 商店預覽 =================

func _draw_solo() -> void:
	var w := size.x
	var h := size.y
	if String(CabinItems.find(solo).get("area", "in")) == "out":
		_sky(Rect2(0, 0, w, h * 0.62), solo == "lanterns")
		_grass(Rect2(0, h * 0.62, w, h * 0.38))
	else:
		_wall(Rect2(0, 0, w, h * 0.7))
		_floor(Rect2(0, h * 0.7, w, h * 0.3))
	match solo:
		"window": _window(Rect2(w * 0.32, h * 0.22, w * 0.36, h * 0.38))
		"clock": _clock(Vector2(w * 0.5, h * 0.3), h * 0.12)
		"frame": _frame(Rect2(w * 0.32, h * 0.14, w * 0.36, h * 0.52))
		"fireplace": _fireplace(Rect2(w * 0.28, h * 0.34, w * 0.44, h * 0.54))
		"bookshelf": _bookshelf(Rect2(w * 0.32, h * 0.16, w * 0.36, h * 0.76))
		"bed": _bed(Rect2(w * 0.12, h * 0.56, w * 0.76, h * 0.26))
		"rug": _rug(Vector2(w * 0.5, h * 0.72), Vector2(w * 0.34, h * 0.18))
		"table": _table(Rect2(w * 0.24, h * 0.5, w * 0.52, h * 0.38))
		"lamp": _lamp(Vector2(w * 0.5, h * 0.88), h * 0.7)
		"chair": _chair(Rect2(w * 0.38, h * 0.14, w * 0.26, h * 0.76))
		"plant": _plant(Vector2(w * 0.5, h * 0.92), h * 0.4)
		"cat": _cat(Vector2(w * 0.42, h * 0.66), h * 0.17)
		"flowers": _flowers(Rect2(w * 0.12, h * 0.62, w * 0.76, h * 0.22))
		"fence": _fence(w * 0.05, w * 0.95, h * 0.84, h * 0.42)
		"mailbox": _mailbox(Vector2(w * 0.5, h * 0.9), h * 0.7)
		"logs": _logs(Vector2(w * 0.5, h * 0.78), w * 0.3)
		"tree": _tree(Vector2(w * 0.5, h * 0.95), h * 0.9)
		"lanterns": _lanterns(Vector2(w * 0.02, h * 0.16), Vector2(w * 0.98, h * 0.16))
		"campfire": _campfire(Vector2(w * 0.5, h * 0.8), h * 0.15)
		"pond": _pond(Vector2(w * 0.5, h * 0.76), Vector2(w * 0.34, h * 0.15))
		"tent": _tent(Vector2(w * 0.5, h * 0.88), w * 0.28, h * 0.56)
		"dog": _dog(Vector2(w * 0.5, h * 0.7), h * 0.16)
