extends Control
## 小木屋房間（全部程式繪製）：木板牆、木地板，已買的家具畫在固定位置。
## 相框裡顯示最近收集的像素圖。

const Ui = preload("res://scripts/ui/ui.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")

var owned: Array = []
var frame_rows: Array = []   # 相框裡的像素圖
var solo := ""               # 不是空字串時只畫這一件家具（商店的預覽圖）
var _t := 0.0


func _process(delta: float) -> void:
	_t += delta
	if "fireplace" in owned or "cat" in owned or "clock" in owned:
		queue_redraw()


func _draw() -> void:
	if solo != "":
		_draw_solo()
		return
	var w := size.x
	var h := size.y
	var floor_y := h * 0.62
	# 木板牆
	draw_rect(Rect2(0, 0, w, floor_y), Color("#d9b386"))
	for k in 9:
		var x := k * w / 8.0
		draw_line(Vector2(x, 0), Vector2(x, floor_y), Color("#c49a6a"), 3)
	draw_rect(Rect2(0, floor_y - 10, w, 10), Color("#9c7044"))
	# 地板
	draw_rect(Rect2(0, floor_y, w, h - floor_y), Color("#b98a58"))
	for k in 5:
		var y := floor_y + (k + 1) * (h - floor_y) / 5.0
		draw_line(Vector2(0, y), Vector2(w, y), Color("#a87a4a"), 2)
	if "window" in owned:
		_window(Rect2(w * 0.08, h * 0.08, w * 0.26, h * 0.3))
	if "clock" in owned:
		_clock(Vector2(w * 0.88, h * 0.16), h * 0.07)
	if "frame" in owned:
		_frame(Rect2(w * 0.62, h * 0.1, w * 0.16, h * 0.22))
	if "fireplace" in owned:
		_fireplace(Rect2(w * 0.38, floor_y - h * 0.3, w * 0.22, h * 0.3))
	if "bookshelf" in owned:
		_bookshelf(Rect2(w * 0.02, floor_y - h * 0.4, w * 0.16, h * 0.46))
	if "bed" in owned:
		_bed(Rect2(w * 0.68, floor_y - h * 0.06, w * 0.3, h * 0.2))
	if "rug" in owned:
		_rug(Vector2(w * 0.5, floor_y + h * 0.2), Vector2(w * 0.24, h * 0.09))
	if "table" in owned:
		_table(Rect2(w * 0.2, floor_y + h * 0.04, w * 0.2, h * 0.14))
	if "lamp" in owned:
		_lamp(Vector2(w * 0.25, floor_y + h * 0.04), h * 0.1)
	if "chair" in owned:
		_chair(Rect2(w * 0.08, floor_y + h * 0.06, w * 0.1, h * 0.18))
	if "plant" in owned:
		_plant(Vector2(w * 0.92, floor_y + h * 0.3), h * 0.12)
	if "cat" in owned:
		_cat(Vector2(w * 0.52, floor_y + h * 0.18), h * 0.06)
	if owned.is_empty():
		draw_string(Ui.font(), Vector2(0, h * 0.82), TranslationServer.translate("空蕩蕩的小屋，買家具來布置吧！"), HORIZONTAL_ALIGNMENT_CENTER, w, 24, Color("#fff6e6"))


## 商店卡片上的單件家具預覽：上半牆、下半地板，家具放大置中
func _draw_solo() -> void:
	var w := size.x
	var h := size.y
	draw_rect(Rect2(0, 0, w, h * 0.7), Color("#e3c39a"))
	draw_rect(Rect2(0, h * 0.7, w, h * 0.3), Color("#c9996a"))
	match solo:
		"window": _window(Rect2(w * 0.3, h * 0.18, w * 0.4, h * 0.5))
		"clock": _clock(Vector2(w * 0.5, h * 0.3), h * 0.18)
		"frame": _frame(Rect2(w * 0.3, h * 0.14, w * 0.4, h * 0.62))
		"fireplace": _fireplace(Rect2(w * 0.25, h * 0.3, w * 0.5, h * 0.62))
		"bookshelf": _bookshelf(Rect2(w * 0.3, h * 0.06, w * 0.4, h * 0.88))
		"bed": _bed(Rect2(w * 0.12, h * 0.56, w * 0.76, h * 0.3))
		"rug": _rug(Vector2(w * 0.5, h * 0.72), Vector2(w * 0.4, h * 0.2))
		"table": _table(Rect2(w * 0.2, h * 0.4, w * 0.6, h * 0.48))
		"lamp": _lamp(Vector2(w * 0.5, h * 0.9), h * 0.78)
		"chair": _chair(Rect2(w * 0.36, h * 0.12, w * 0.3, h * 0.78))
		"plant": _plant(Vector2(w * 0.5, h * 0.92), h * 0.4)
		"cat": _cat(Vector2(w * 0.42, h * 0.66), h * 0.2)


func _window(r: Rect2) -> void:
	draw_rect(r.grow(8), Color("#8b5a3c"))
	draw_rect(r, Color("#bfe6f7"))
	draw_circle(r.position + r.size * Vector2(0.75, 0.3), r.size.y * 0.12, Color("#fff3b0"))
	draw_line(r.position + Vector2(r.size.x * 0.5, 0), r.position + Vector2(r.size.x * 0.5, r.size.y), Color("#8b5a3c"), 5)
	draw_line(r.position + Vector2(0, r.size.y * 0.5), r.position + Vector2(r.size.x, r.size.y * 0.5), Color("#8b5a3c"), 5)
	for side in [0.0, 1.0]:
		var cx: float = r.position.x + (r.size.x + 10.0) * float(side) - 14.0
		draw_colored_polygon(PackedVector2Array([Vector2(cx, r.position.y - 12), Vector2(cx + 28, r.position.y - 12), Vector2(cx + 14 + (10 if side < 0.5 else -10), r.end.y + 10), Vector2(cx + (14 if side < 0.5 else 0), r.end.y + 10)]), Color("#e8735a"))


func _clock(c: Vector2, r: float) -> void:
	draw_circle(c, r + 6, Color("#8b5a3c"))
	draw_circle(c, r, Color("#fffaf0"))
	var a := _t * 0.5
	draw_line(c, c + Vector2(cos(a), sin(a)) * r * 0.8, Ui.TEXT, 3)
	draw_line(c, c + Vector2(0, -r * 0.55), Ui.TEXT, 4)
	draw_line(c + Vector2(0, r + 4), c + Vector2(sin(_t * 3.0) * r * 0.5, r * 2.2), Color("#c9a227"), 3)
	draw_circle(c + Vector2(sin(_t * 3.0) * r * 0.5, r * 2.2), 6, Color("#c9a227"))


func _frame(r: Rect2) -> void:
	draw_rect(r.grow(8), Color("#c9a227"))
	draw_rect(r, Color("#fffaf0"))
	if frame_rows.is_empty():
		return
	var rows := frame_rows
	var cols := String(rows[0]).length()
	var px := floorf(minf(r.size.x / cols, r.size.y / rows.size()))
	var off := r.position + (r.size - Vector2(cols, rows.size()) * px) * 0.5
	for y in rows.size():
		var row := String(rows[y])
		for x in row.length():
			if row[x] != ".":
				draw_rect(Rect2(off + Vector2(x, y) * px, Vector2(px, px)), Color(String(APictures.COLORS.get(row[x], "#ff00ff"))))


func _fireplace(r: Rect2) -> void:
	draw_rect(r, Color("#a0a8b3"))
	draw_rect(Rect2(r.position + Vector2(-10, -14), Vector2(r.size.x + 20, 16)), Color("#8b5a3c"))
	var hole := Rect2(r.position + r.size * Vector2(0.2, 0.35), r.size * Vector2(0.6, 0.65))
	draw_rect(hole, Color("#3a2a20"))
	var flick := 0.85 + 0.15 * sin(_t * 9.0)
	var base := hole.position + Vector2(hole.size.x * 0.5, hole.size.y)
	draw_colored_polygon(PackedVector2Array([base + Vector2(-hole.size.x * 0.35, 0), base + Vector2(0, -hole.size.y * 0.8 * flick), base + Vector2(hole.size.x * 0.35, 0)]), Color("#f2994a"))
	draw_colored_polygon(PackedVector2Array([base + Vector2(-hole.size.x * 0.18, 0), base + Vector2(0, -hole.size.y * 0.45 * flick), base + Vector2(hole.size.x * 0.18, 0)]), Color("#f5c84c"))


func _bookshelf(r: Rect2) -> void:
	draw_rect(r, Color("#8b5a3c"))
	var cols := [Color("#e8735a"), Color("#4fa89b"), Color("#f5c84c"), Color("#8e7cc3"), Color("#6baed6")]
	for shelf in 3:
		var y := r.position.y + 10 + shelf * (r.size.y - 20) / 3.0
		var sh := (r.size.y - 20) / 3.0 - 8
		var x := r.position.x + 8
		var k := shelf * 2
		while x < r.end.x - 14:
			var bw := 9.0 + (k % 3) * 3.0
			draw_rect(Rect2(x, y + (k % 2) * 6, bw, sh - (k % 2) * 6), cols[k % cols.size()])
			x += bw + 2
			k += 1
		draw_rect(Rect2(r.position.x, y + sh, r.size.x, 6), Color("#6e4529"))


func _bed(r: Rect2) -> void:
	draw_rect(Rect2(r.position + Vector2(0, -r.size.y * 0.5), Vector2(14, r.size.y * 1.5)), Color("#8b5a3c"))
	draw_rect(r, Color("#8b5a3c"))
	draw_rect(Rect2(r.position + Vector2(10, -10), Vector2(r.size.x - 10, r.size.y * 0.6)), Color("#fffaf0"))
	draw_rect(Rect2(r.position + Vector2(r.size.x * 0.35, -6), Vector2(r.size.x * 0.65, r.size.y * 0.7)), Color("#6baed6"))
	draw_rect(Rect2(r.position + Vector2(16, -16), Vector2(r.size.x * 0.25, 18)), Color("#ffffff"))


func _rug(c: Vector2, rad: Vector2) -> void:
	var pts := PackedVector2Array()
	for k in 32:
		var a := k * TAU / 32
		pts.append(c + Vector2(cos(a) * rad.x, sin(a) * rad.y))
	draw_colored_polygon(pts, Color("#e8735a"))
	var pts2 := PackedVector2Array()
	for k in 32:
		var a := k * TAU / 32
		pts2.append(c + Vector2(cos(a) * rad.x * 0.7, sin(a) * rad.y * 0.7))
	draw_colored_polygon(pts2, Color("#f5c84c"))


func _table(r: Rect2) -> void:
	draw_rect(Rect2(r.position, Vector2(r.size.x, 12)), Color("#8b5a3c"))
	draw_rect(Rect2(r.position + Vector2(6, 12), Vector2(8, r.size.y - 12)), Color("#6e4529"))
	draw_rect(Rect2(r.position + Vector2(r.size.x - 14, 12), Vector2(8, r.size.y - 12)), Color("#6e4529"))


func _lamp(base: Vector2, hgt: float) -> void:
	draw_line(base, base + Vector2(0, -hgt * 0.6), Ui.TEXT, 3)
	draw_colored_polygon(PackedVector2Array([base + Vector2(-hgt * 0.3, -hgt * 0.6), base + Vector2(hgt * 0.3, -hgt * 0.6), base + Vector2(hgt * 0.18, -hgt), base + Vector2(-hgt * 0.18, -hgt)]), Color("#f5c84c"))
	draw_circle(base + Vector2(0, -hgt * 0.5), hgt * 0.5, Color(1, 0.9, 0.5, 0.15))


func _chair(r: Rect2) -> void:
	draw_rect(Rect2(r.position, Vector2(10, r.size.y)), Color("#8b5a3c"))
	draw_rect(Rect2(r.position + Vector2(0, r.size.y * 0.5), Vector2(r.size.x, 10)), Color("#8b5a3c"))
	draw_rect(Rect2(r.position + Vector2(r.size.x - 8, r.size.y * 0.5), Vector2(8, r.size.y * 0.5)), Color("#6e4529"))


func _plant(base: Vector2, s: float) -> void:
	draw_colored_polygon(PackedVector2Array([base + Vector2(-s * 0.4, -s * 0.6), base + Vector2(s * 0.4, -s * 0.6), base + Vector2(s * 0.3, 0), base + Vector2(-s * 0.3, 0)]), Color("#e8735a"))
	for k in 5:
		var a := -PI * 0.5 + (k - 2) * 0.45
		var tip := base + Vector2(0, -s * 0.6) + Vector2(cos(a), sin(a)) * s * 1.1
		draw_line(base + Vector2(0, -s * 0.6), tip, Color("#3fa34d"), 8)
		draw_circle(tip, 9, Color("#8dbf5a"))


func _cat(c: Vector2, s: float) -> void:
	var col := Color("#f2994a")
	draw_circle(c, s, col)
	draw_circle(c + Vector2(s * 1.1, -s * 0.6), s * 0.65, col)
	draw_colored_polygon(PackedVector2Array([c + Vector2(s * 0.7, -s * 1.0), c + Vector2(s * 0.9, -s * 1.6), c + Vector2(s * 1.1, -s * 1.1)]), col)
	draw_colored_polygon(PackedVector2Array([c + Vector2(s * 1.2, -s * 1.1), c + Vector2(s * 1.45, -s * 1.6), c + Vector2(s * 1.6, -s * 0.9)]), col)
	draw_line(c + Vector2(-s, 0), c + Vector2(-s * 1.8, -s * 0.6 + sin(_t * 2.0) * s * 0.3), col, s * 0.35)
	draw_circle(c + Vector2(s * 1.0, -s * 0.7), 2.5, Ui.TEXT)
	draw_circle(c + Vector2(s * 1.35, -s * 0.7), 2.5, Ui.TEXT)
