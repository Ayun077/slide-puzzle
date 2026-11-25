extends Control
const AADraw = preload("res://scripts/ui/aa_draw.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const PixelHomeDeco = preload("res://scripts/ui/pixel_home_deco.gd")
## 主頁的主題裝飾（2026-11-23 開發者要求主題主頁多加背景元素）
## layer = "back"：畫在內容後面的固定景物（上緣的樹枝／彩旗／燈串、下緣的雪堆／草地／浪花、角落的月亮太陽）
## layer = "front"：畫在內容前面、慢慢飄的粒子（櫻花瓣、雪花、落葉、蝙蝠、螢火蟲、雨、氣球、泡泡…），
##   只用半透明、不擋點擊

var kind := ""
var layer := "back"
var _t := 0.0


func set_kind(k: String) -> void:
	kind = k
	if PixelUi.on():
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		if layer == "front":
			modulate.a = 0.8  # 前景粒子半透明，不搶按鈕上的字
	visible = k != ""
	queue_redraw()


func _process(delta: float) -> void:
	if kind == "":
		return
	_t += delta
	queue_redraw()


func _draw() -> void:
	if kind == "":
		return
	if PixelUi.on():
		# 像素介面（--pixel）：主題裝飾改畫像素版
		if layer == "back":
			PixelHomeDeco.draw_back(self, kind, _t)
		else:
			PixelHomeDeco.draw_front(self, kind, _t)
		return
	if layer == "back":
		_draw_back()
	else:
		_draw_front()


# ================= 共用 =================

func _ell(c: Vector2, r: Vector2, rot: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for k in 14:
		var a := k * TAU / 14.0
		pts.append(c + Vector2(cos(a) * r.x, sin(a) * r.y).rotated(rot))
	AADraw.poly(self,pts, col)


## 第 k 顆粒子：dir 1 往下、-1 往上；有左右擺動
func _pos(k: int, speed: float, dir: float, sway: float = 24.0) -> Vector2:
	var w := size.x + 60.0
	var h := size.y + 80.0
	var x := fmod(k * 137.0 + _t * speed * 0.25, w) - 30.0 + sin(_t * 0.8 + k * 1.7) * sway
	var y := fmod(k * 211.0 + _t * speed * (0.6 + (k % 5) * 0.15), h)
	if dir < 0:
		y = h - y
	return Vector2(x, y - 40.0)


func _petal(c: Vector2, s: float, rot: float, col: Color) -> void:
	# 櫻花瓣：尾端有缺口的橢圓
	_ell(c, Vector2(s, s * 0.6), rot, col)
	draw_circle(c + Vector2(s * 0.9, 0).rotated(rot), s * 0.28, Color(1, 1, 1, 0.0), true, -1.0, false)
	_ell(c + Vector2(-s * 0.2, 0).rotated(rot), Vector2(s * 0.35, s * 0.15), rot, Color(1, 1, 1, col.a * 0.45))


func _blossom(c: Vector2, r: float, col: Color) -> void:
	for k in 5:
		var a := k * TAU / 5.0 - PI / 2
		draw_circle(c + Vector2(cos(a), sin(a)) * r * 0.6, r * 0.5, col, true, -1.0, false)
	draw_circle(c, r * 0.3, Color("#f7d77a"), true, -1.0, false)


func _maple(c: Vector2, s: float, rot: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for k in 10:
		var a := rot - PI / 2 + k * TAU / 10.0
		pts.append(c + Vector2(cos(a), sin(a)) * (s if k % 2 == 0 else s * 0.45))
	AADraw.poly(self,pts, col)


func _branch(from: Vector2, dir: Vector2, length: float, col: Color) -> Array:
	# 一根彎彎的樹枝，回傳枝上可以長花的點
	var pts := []
	var p := from
	var d := dir.normalized()
	for k in 8:
		var np := p + d * (length / 8.0)
		draw_line(p, np, col, 7.0 - k * 0.6, false)
		pts.append(np)
		d = d.rotated(0.08 * sin(k * 1.3))
		p = np
	# 兩根小分枝
	for k in [2, 5]:
		var b: Vector2 = pts[k]
		var bd := dir.rotated(0.9 if k == 2 else -0.7)
		draw_line(b, b + bd * length * 0.22, col, 3.5, false)
		pts.append(b + bd * length * 0.22)
	return pts


func _bunting(y: float, cols: Array, sag: float) -> void:
	var w := size.x
	var n := 14
	for k in n:
		var x0 := w * k / n
		var x1 := w * (k + 1) / n
		var y0 := y + sin(PI * k / n) * sag
		var y1 := y + sin(PI * (k + 1) / n) * sag
		draw_line(Vector2(x0, y0), Vector2(x1, y1), Color(0.4, 0.28, 0.16, 0.7), 2.0, false)
		var mid := Vector2((x0 + x1) * 0.5, (y0 + y1) * 0.5)
		var sway := sin(_t * 2.0 + k) * 2.0
		AADraw.poly(self,PackedVector2Array([Vector2(x0 + 4, y0 + 1), Vector2(x1 - 4, y1 + 1), mid + Vector2(sway, 22)]), cols[k % cols.size()])


func _cloud(c: Vector2, s: float, col: Color) -> void:
	draw_circle(c, s, col, true, -1.0, false)
	draw_circle(c + Vector2(s * 0.9, s * 0.15), s * 0.8, col, true, -1.0, false)
	draw_circle(c + Vector2(-s * 0.9, s * 0.2), s * 0.7, col, true, -1.0, false)
	draw_circle(c + Vector2(s * 0.3, -s * 0.5), s * 0.75, col, true, -1.0, false)


func _ground(h: float, col: Color, bumps: float = 10.0) -> void:
	var w := size.x
	var pts := PackedVector2Array([Vector2(0, size.y)])
	for k in 21:
		var x := w * k / 20.0
		pts.append(Vector2(x, size.y - h - sin(k * 0.9) * bumps))
	pts.append(Vector2(w, size.y))
	AADraw.poly(self,pts, col)


# ================= 後面的固定景物 =================

func _draw_back() -> void:
	var w := size.x
	var hgt := size.y
	match kind:
		"petals":  # 櫻花：左右上角伸出開花的樹枝，下緣落花
			for side in [0, 1]:
				var from := Vector2(-10 if side == 0 else w + 10, 10)
				var pts := _branch(from, Vector2(1 if side == 0 else -1, 0.35), w * 0.42, Color("#7a4a3a", 0.85))
				for k in pts.size():
					var c: Vector2 = pts[k]
					_blossom(c + Vector2(0, 6), 11.0 + (k % 3) * 2.0, Color("#f7b6cc") if k % 2 == 0 else Color("#fbd3e0"))
			for k in 24:
				_ell(Vector2(fmod(k * 53.0, w), hgt - 8 - (k % 3) * 5), Vector2(7, 3), k * 0.7, Color("#f7b6cc", 0.8))
		"snow":  # 聖誕：上緣閃爍燈串、下緣雪堆
			var cols := [Color("#e5484d"), Color("#f5c84c"), Color("#3fa34d"), Color("#3b7ddd")]
			var pts := PackedVector2Array()
			for k in 25:
				var x := w * k / 24.0
				pts.append(Vector2(x, 26 + sin(PI * fmod(k / 6.0, 1.0)) * 18))
			draw_polyline(pts, Color("#2c6e49"), 4.0, false)
			for k in range(1, 24):
				var on := fmod(_t * 1.5 + k * 0.37, 1.0) > 0.35
				var c: Color = cols[k % 4]
				if on:
					draw_circle(pts[k] + Vector2(0, 9), 13, Color(c.r, c.g, c.b, 0.25), true, -1.0, false)
				draw_circle(pts[k] + Vector2(0, 9), 6, c if on else c.darkened(0.4), true, -1.0, false)
			_ground(26, Color(1, 1, 1, 0.95), 8)
		"bats":  # 萬聖節：右上滿月、左上蜘蛛網、下緣南瓜
			draw_circle(Vector2(w - 60, 50), 46, Color("#fff4d0", 0.9), true, -1.0, false)
			draw_circle(Vector2(w - 44, 40), 10, Color("#ead9a8", 0.6), true, -1.0, false)
			for k in 7:
				var a := PI * 0.5 * k / 6.0
				draw_line(Vector2.ZERO, Vector2(cos(a), sin(a)) * 120, Color(0.3, 0.25, 0.35, 0.45), 1.5, false)
			for r in [30, 60, 90]:
				var arc := PackedVector2Array()
				for k in 7:
					var a := PI * 0.5 * k / 6.0
					arc.append(Vector2(cos(a), sin(a)) * (r - 4 * sin(k * PI / 6.0 * 6.0)))
				draw_polyline(arc, Color(0.3, 0.25, 0.35, 0.45), 1.5, false)
			draw_line(Vector2(70, 0), Vector2(70, 70 + sin(_t) * 8), Color(0.3, 0.25, 0.35, 0.5), 1.0, false)
			draw_circle(Vector2(70, 74 + sin(_t) * 8), 6, Color("#3b2f52"), true, -1.0, false)
			_ground(18, Color("#3b2f52", 0.35), 6)
			for k in 5:
				var c := Vector2(60 + k * (w - 120) / 4.0, hgt - 22)
				_ell(c, Vector2(20, 15), 0.0, Color("#e8823a"))
				_ell(c, Vector2(8, 15), 0.0, Color("#d96f2a"))
				draw_rect(Rect2(c + Vector2(-2, -21), Vector2(4, 7)), Color("#5a7a3a"))
				if k % 2 == 0:
					AADraw.poly(self,PackedVector2Array([c + Vector2(-9, -4), c + Vector2(-4, -4), c + Vector2(-6.5, -9)]), Color("#ffe08a"))
					AADraw.poly(self,PackedVector2Array([c + Vector2(4, -4), c + Vector2(9, -4), c + Vector2(6.5, -9)]), Color("#ffe08a"))
		"leaves":  # 秋天：上角楓樹枝、下緣落葉堆
			for side in [0, 1]:
				var pts := _branch(Vector2(-10 if side == 0 else w + 10, 6), Vector2(1 if side == 0 else -1, 0.3), w * 0.38, Color("#6e4529", 0.85))
				var cols := [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a")]
				for k in pts.size():
					_maple(pts[k] + Vector2(0, 8), 13.0, k * 0.6, cols[k % 3])
			var cols2 := [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a"), Color("#a3683a")]
			for k in 30:
				_maple(Vector2(fmod(k * 41.0, w), hgt - 6 - (k % 4) * 4), 9.0, k * 1.3, cols2[k % 4])
		"sprinkles":  # 甜點：粉彩彩旗、下緣甜甜圈與糖果
			_bunting(4, [Color("#f48fb1"), Color("#80cbc4"), Color("#ffd180"), Color("#b39ddb")], 26)
			for k in 6:
				var c := Vector2(50 + k * (w - 100) / 5.0, hgt - 22)
				if k % 2 == 0:
					draw_circle(c, 18, Color("#e8b07a"), true, -1.0, false)
					draw_circle(c, 15, Color("#f48fb1"), true, -1.0, false)
					draw_circle(c, 6, Color("#f4ead5"), true, -1.0, false)
				else:
					draw_line(c + Vector2(0, 4), c + Vector2(0, 24), Color("#fffaf0"), 3, false)
					draw_circle(c, 14, Color("#80cbc4"), true, -1.0, false)
					draw_arc(c, 8, 0, TAU * 0.8, 10, Color("#fffaf0"), 3, false)
		"fireflies":  # 夏夜：上方星空、彎月、下緣草叢
			for k in 26:
				var p := Vector2(fmod(k * 97.0, w), fmod(k * 37.0, 70.0) + 6)
				draw_circle(p, 1.6 + 0.8 * sin(_t * 2.0 + k), Color(1, 1, 0.85, 0.85), true, -1.0, false)
			draw_circle(Vector2(w - 70, 44), 26, Color("#fff4d0"), true, -1.0, false)
			draw_circle(Vector2(w - 58, 36), 22, Color("#2c4a8a", 0.0) if false else Color("#e9e3d9"), true, -1.0, false)
			for k in 40:
				var x := fmod(k * 19.0, w)
				draw_line(Vector2(x, hgt), Vector2(x + sin(_t + k) * 4, hgt - 18 - (k % 4) * 6), Color("#3f7a54", 0.7), 3, false)
		"butterflies":  # 野餐：紅白格紋彩旗、下緣草地小花
			_bunting(4, [Color("#e5484d"), Color("#fffaf0")], 22)
			_ground(16, Color("#95d46e", 0.8), 6)
			for k in 12:
				var c := Vector2(30 + k * (w - 60) / 11.0, hgt - 14 - (k % 2) * 6)
				_blossom(c, 7.0, [Color("#fffaf0"), Color("#f5c84c"), Color("#f48fb1")][k % 3])
		"hay":  # 牧場：彩旗、下緣木籬笆
			_bunting(4, [Color("#c9a227"), Color("#b5523b"), Color("#8dbf5a")], 20)
			var y := hgt - 46
			draw_rect(Rect2(0, y + 10, w, 7), Color("#b5895a"))
			draw_rect(Rect2(0, y + 26, w, 7), Color("#b5895a"))
			var x := 6.0
			while x < w:
				AADraw.poly(self,PackedVector2Array([Vector2(x, hgt), Vector2(x, y), Vector2(x + 7, y - 7), Vector2(x + 14, y), Vector2(x + 14, hgt)]), Color("#d9b886"))
				x += 40.0
		"rain":  # 雨天：上方雨雲、下緣水窪漣漪
			for k in 6:
				_cloud(Vector2(fmod(k * 140.0 + _t * 6.0, w + 160) - 60, 28 + (k % 2) * 14), 26, Color("#aab4c0", 0.85))
			for k in 4:
				var c := Vector2(80 + k * (w - 160) / 3.0, hgt - 18)
				_ell(c, Vector2(60, 9), 0.0, Color("#a9bdd1", 0.55))
				var ph := fmod(_t * 0.8 + k * 0.3, 1.0)
				draw_arc(c, 10 + ph * 40, PI * 1.05, PI * 1.95, 12, Color(1, 1, 1, 0.8 * (1.0 - ph)), 2, false)
		"balloons":  # 熱氣球：上方白雲＋兩顆大熱氣球
			for k in 4:
				_cloud(Vector2(fmod(k * 210.0 + _t * 5.0, w + 160) - 60, 36 + (k % 2) * 16), 22, Color(1, 1, 1, 0.9))
			for k in 2:
				var c := Vector2(w * (0.12 if k == 0 else 0.88), 70 + sin(_t * 0.7 + k) * 8)
				var cols := [Color("#e5484d"), Color("#f5c84c"), Color("#3b7ddd")]
				_ell(c, Vector2(26, 30), 0.0, cols[k])
				_ell(c, Vector2(10, 30), 0.0, cols[(k + 1) % 3])
				draw_line(c + Vector2(-14, 24), c + Vector2(-7, 42), Color("#6e4529"), 1.5, false)
				draw_line(c + Vector2(14, 24), c + Vector2(7, 42), Color("#6e4529"), 1.5, false)
				draw_rect(Rect2(c + Vector2(-8, 42), Vector2(16, 11)), Color("#8b5a3c"))
		"glow":  # 蘑菇森林：上緣垂藤、下緣發光蘑菇
			for k in 9:
				var x := 20 + k * (w - 40) / 8.0
				var ln := 40.0 + fmod(k * 23.0, 50.0)
				var pts := PackedVector2Array()
				for j in 8:
					pts.append(Vector2(x + sin(_t * 0.8 + k + j * 0.6) * 4, j * ln / 7.0))
				draw_polyline(pts, Color("#3f7a5a", 0.85), 3.0, false)
				for j in [3, 6]:
					_ell(pts[j] + Vector2(5, 0), Vector2(6, 3), 0.5, Color("#5fa890"))
			for k in 6:
				var c := Vector2(50 + k * (w - 100) / 5.0, hgt - 10)
				var col: Color = [Color("#5fd0e0"), Color("#e5484d"), Color("#9b6bd6")][k % 3]
				var pulse := 0.5 + 0.5 * sin(_t * 2.0 + k)
				draw_circle(c + Vector2(0, -22), 30, Color(col.r, col.g, col.b, 0.12 + 0.1 * pulse), true, -1.0, false)
				draw_rect(Rect2(c + Vector2(-4, -20), Vector2(8, 20)), Color("#f4f1ea"))
				_ell(c + Vector2(0, -22), Vector2(18, 11), 0.0, col)
				draw_circle(c + Vector2(-6, -26), 3, Color(1, 1, 1, 0.8), true, -1.0, false)
		"sand":  # 沙漠：大太陽、遠方金字塔、下緣沙丘
			draw_circle(Vector2(w - 64, 54), 36, Color("#ffd27a"), true, -1.0, false)
			for k in 2:
				var px := 60.0 + k * 90.0
				var ph := 60.0 - k * 18.0
				AADraw.poly(self,PackedVector2Array([Vector2(px - ph, hgt - 18), Vector2(px, hgt - 18 - ph), Vector2(px + ph, hgt - 18)]), Color("#e0b06a", 0.75))
			_ground(18, Color("#ecd08e"), 10)
		"bubbles":  # 海灘：右上太陽、下緣浪花與沙灘
			draw_circle(Vector2(w - 60, 52), 34, Color("#ffe08a"), true, -1.0, false)
			for k in 10:
				var a := k * TAU / 10.0 + _t * 0.3
				draw_line(Vector2(w - 60, 52) + Vector2(cos(a), sin(a)) * 42, Vector2(w - 60, 52) + Vector2(cos(a), sin(a)) * 54, Color("#ffd27a"), 3, false)
			_ground(22, Color("#f2dca8"), 4)
			var pts := PackedVector2Array([Vector2(0, hgt - 30)])
			for k in 41:
				var x := w * k / 40.0
				pts.append(Vector2(x, hgt - 32 - sin(k * 0.8 + _t * 2.0) * 5))
			draw_polyline(pts, Color(1, 1, 1, 0.9), 3.0, false)


# ================= 前面的飄落粒子 =================

func _draw_front() -> void:
	match kind:
		"petals":
			for k in 30:
				var p := _pos(k, 46.0, 1, 40.0)
				var s := 8.0 + (k % 4) * 2.0
				_petal(p, s, _t * (1.2 + (k % 3) * 0.4) + k, Color("#f7a8c4", 0.75) if k % 3 else Color("#fbd3e0", 0.8))
		"snow":
			for k in 34:
				var p := _pos(k, 42.0, 1, 18.0)
				var r := 2.5 + (k % 4)
				draw_circle(p, r, Color(1, 1, 1, 0.85), true, -1.0, false)
				if k % 6 == 0:
					for j in 3:
						var a := j * PI / 3.0 + _t * 0.5
						draw_line(p - Vector2(cos(a), sin(a)) * 8, p + Vector2(cos(a), sin(a)) * 8, Color(1, 1, 1, 0.8), 1.5, false)
		"leaves":
			var cols := [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a")]
			for k in 22:
				var p := _pos(k, 40.0, 1, 46.0)
				var c: Color = cols[k % 3]
				c.a = 0.75
				_maple(p, 9.0 + (k % 3) * 2.0, _t * 1.8 + k, c)
		"sprinkles":
			var cols := [Color("#f48fb1"), Color("#80cbc4"), Color("#ffd180"), Color("#b39ddb")]
			for k in 26:
				var p := _pos(k, 34.0, 1, 10.0)
				var a := k * 0.7 + _t
				draw_line(p, p + Vector2(cos(a), sin(a)) * 11.0, cols[k % 4], 4.0, false)
		"bats":
			for k in 7:
				var p := Vector2(fmod(k * 173.0 + _t * (40.0 + k * 6.0), size.x + 80.0) - 40.0, 110.0 + fmod(k * 131.0, size.y * 0.75) + sin(_t * 3.0 + k) * 14.0)
				var flap := sin(_t * 12.0 + k) * 6.0
				var c := Color(0.2, 0.14, 0.3, 0.6)
				AADraw.poly(self,PackedVector2Array([p, p + Vector2(-18, -6 - flap), p + Vector2(-12, 1), p + Vector2(-6, 4)]), c)
				AADraw.poly(self,PackedVector2Array([p, p + Vector2(18, -6 - flap), p + Vector2(12, 1), p + Vector2(6, 4)]), c)
				draw_circle(p, 5, c, true, -1.0, false)
		"fireflies", "glow":
			var c0 := Color(0.95, 1.0, 0.55) if kind == "fireflies" else Color(0.55, 0.9, 1.0)
			for k in 26:
				var p := _pos(k, 12.0, -1, 30.0)
				var a := 0.25 + 0.4 * (0.5 + 0.5 * sin(_t * 2.5 + k))
				draw_circle(p, 10, Color(c0.r, c0.g, c0.b, a * 0.3), true, -1.0, false)
				draw_circle(p, 3, Color(c0.r, c0.g, c0.b, a + 0.2), true, -1.0, false)
		"rain":
			for k in 46:
				var p := _pos(k, 520.0, 1, 0.0)
				draw_line(p, p + Vector2(-3, 16), Color(0.45, 0.55, 0.7, 0.4), 2.0, false)
		"balloons":
			var cols := [Color("#e5484d"), Color("#f5c84c"), Color("#3b7ddd"), Color("#3fa34d"), Color("#9b6bd6")]
			for k in 10:
				var p := _pos(k, 26.0, -1, 20.0)
				var c: Color = cols[k % 5]
				c.a = 0.6
				_ell(p, Vector2(13, 16), 0.0, c)
				draw_circle(p + Vector2(-4, -6), 3, Color(1, 1, 1, 0.5), true, -1.0, false)
				draw_line(p + Vector2(0, 16), p + Vector2(sin(_t + k) * 5.0, 42), Color(0.4, 0.3, 0.2, 0.45), 1.5, false)
		"bubbles":
			for k in 26:
				var p := _pos(k, 30.0, -1, 16.0)
				var r := 5.0 + k % 4 * 3.0
				draw_arc(p, r, 0, TAU, 18, Color(0.3, 0.6, 0.85, 0.5), 2.0, false)
				draw_circle(p + Vector2(-r * 0.35, -r * 0.35), r * 0.22, Color(1, 1, 1, 0.7), true, -1.0, false)
		"butterflies":
			var cols := [Color("#f2994a"), Color("#f48fb1"), Color("#6baed6"), Color("#f5c84c")]
			for k in 10:
				var p := _pos(k, 20.0, -1, 50.0)
				var f := absf(sin(_t * 9.0 + k))
				var c: Color = cols[k % 4]
				c.a = 0.75
				_ell(p + Vector2(-7 * f - 2, -2), Vector2(7 * f + 1, 8), 0.0, c)
				_ell(p + Vector2(7 * f + 2, -2), Vector2(7 * f + 1, 8), 0.0, c)
				_ell(p + Vector2(-5 * f - 2, 6), Vector2(5 * f + 1, 5), 0.0, c)
				_ell(p + Vector2(5 * f + 2, 6), Vector2(5 * f + 1, 5), 0.0, c)
				draw_line(p + Vector2(0, -6), p + Vector2(0, 8), Color(0.3, 0.2, 0.1, 0.8), 2, false)
		"sand":
			for k in 30:
				var p := _pos(k, 60.0, 1, 0.0)
				var q := Vector2(p.y * 0.8 + k * 23.0, p.x)  # 沙子往右吹
				draw_circle(Vector2(fmod(q.x, size.x), fmod(q.y + k * 37.0, size.y)), 1.8, Color("#d9a85a", 0.55), true, -1.0, false)
		"hay":
			for k in 22:
				var p := _pos(k, 30.0, 1, 30.0)
				var a := _t * 1.2 + k
				draw_line(p, p + Vector2(cos(a), sin(a)) * 15.0, Color(0.85, 0.72, 0.35, 0.65), 2.5, false)
