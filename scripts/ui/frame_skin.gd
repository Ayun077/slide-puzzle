extends RefCounted
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 相框造型（全部程式繪製）：過關展示的像素圖、圖鑑大圖、小屋牆上的相框共用。
## draw(ci, r, style)：r 是圖的範圍，框畫在 r 外圍約 14px；底色先畫好再畫像素圖。

const Ui = preload("res://scripts/ui/ui.gd")

## 目前使用的相框（進主選單時由存檔設定）
static var current := "frame_wood"


static func _sb(bg: Color, border: Color, w: int, radius: int) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(w)
	sb.set_corner_radius_all(radius)
	return sb


static func _flower(ci: CanvasItem, c: Vector2, r: float, col: Color) -> void:
	for k in 5:
		var a := k * TAU / 5.0
		ci.draw_circle(c + Vector2(cos(a), sin(a)) * r * 0.6, r * 0.5, col, true, -1.0, true)
	ci.draw_circle(c, r * 0.4, Color("#f5c84c"), true, -1.0, true)


## 沿外框均勻取點（裝飾用）
static func _ring_points(r: Rect2, n: int) -> Array:
	var out := []
	var per := 2.0 * (r.size.x + r.size.y)
	for k in n:
		var d := per * k / n
		if d < r.size.x:
			out.append(r.position + Vector2(d, 0))
		elif d < r.size.x + r.size.y:
			out.append(r.position + Vector2(r.size.x, d - r.size.x))
		elif d < 2.0 * r.size.x + r.size.y:
			out.append(r.end - Vector2(d - r.size.x - r.size.y, 0))
		else:
			out.append(r.position + Vector2(0, r.size.y - (d - 2.0 * r.size.x - r.size.y)))
	return out


## 底：框＋內襯（像素圖之前畫）
static func draw_back(ci: CanvasItem, r: Rect2, style: String = "") -> void:
	if style == "":
		style = current
	var o := r.grow(14)
	match style:
		"frame_gold":
			ci.draw_style_box(_sb(Color("#fffaf0"), Color("#b8901f"), 8, 6), o)
			ci.draw_style_box(_sb(Color(0, 0, 0, 0), Color("#e8c65a"), 3, 4), o.grow(-5))
		"frame_flower":
			ci.draw_style_box(_sb(Color("#fff6f8"), Color("#8dbf5a"), 6, 18), o)
		"frame_reed":
			ci.draw_style_box(_sb(Color("#eef7fb"), Color("#6f9e62"), 6, 14), o)
		"frame_stone":
			ci.draw_style_box(_sb(Color("#f4f3ef"), Color("#8a8e99"), 9, 8), o)
		"frame_rope":
			ci.draw_style_box(_sb(Color("#f7efe0"), Color("#c9a36a"), 8, 20), o)
		"frame_spring":
			ci.draw_style_box(_sb(Color("#fff3f7"), Color("#f2a7c3"), 7, 16), o)
		"frame_summer":
			ci.draw_style_box(_sb(Color("#f2fbff"), Color("#7cc4e4"), 7, 16), o)
		"frame_autumn":
			ci.draw_style_box(_sb(Color("#fff6e8"), Color("#c9622f"), 7, 12), o)
		"frame_winter":
			ci.draw_style_box(_sb(Color("#f5faff"), Color("#9cc3e6"), 7, 16), o)
		_:
			ci.draw_style_box(_sb(Ui.WOOD_LIGHT, Ui.WOOD_DARK, 4, 14), o)


## 裝飾：畫在像素圖之上（只壓在框上）
static func draw_front(ci: CanvasItem, r: Rect2, style: String = "") -> void:
	if style == "":
		style = current
	var o := r.grow(14)
	var edge := o.grow(-4)
	match style:
		"frame_gold":
			for p in [o.position, Vector2(o.end.x, o.position.y), o.end, Vector2(o.position.x, o.end.y)]:
				ci.draw_circle(p, 9, Color("#e8c65a"), true, -1.0, true)
				ci.draw_circle(p, 5, Color("#b8901f"), true, -1.0, true)
		"frame_flower":
			var cols := [Color("#f48fb1"), Color("#fffaf0"), Color("#9b6bd6"), Color("#f2994a")]
			var pts := _ring_points(edge, 14)
			for k in pts.size():
				_flower(ci, pts[k], 7.0, cols[k % cols.size()])
		"frame_reed":
			for k in 6:
				var x := o.position.x + 8 + k * 7.0
				ci.draw_line(Vector2(x, o.end.y + 4), Vector2(x - 4 + k, o.end.y - 26 - (k % 3) * 8), Color("#6f9e62"), 3, true)
			for k in 3:
				var top := Vector2(o.end.x - 10 - k * 9.0, o.end.y - 30 - k * 6.0)
				ci.draw_line(top + Vector2(0, 34 + k * 6.0), top, Color("#6f9e62"), 3, true)
				ci.draw_rect(Rect2(top - Vector2(3, 0), Vector2(7, 14)), Color("#8b5a3c"))
			for k in 4:
				var d := Vector2(o.position.x + o.size.x * (0.3 + k * 0.14), o.position.y + 2)
				ci.draw_circle(d, 3.5, Color("#8fd3f4"), true, -1.0, true)
		"frame_stone":
			var pts := _ring_points(edge, 18)
			for k in pts.size():
				ci.draw_circle(pts[k], 7.0 + (k % 3), Color("#a0a8b3").lerp(Color("#6f7680"), (k % 4) / 4.0), true, -1.0, true)
			# 角落積雪
			ci.draw_circle(o.position + Vector2(10, 4), 12, Color("#ffffff"), true, -1.0, true)
			ci.draw_circle(o.position + Vector2(26, 2), 8, Color("#ffffff"), true, -1.0, true)
			ci.draw_circle(Vector2(o.end.x - 12, o.position.y + 4), 11, Color("#ffffff"), true, -1.0, true)
		"frame_rope":
			var pts := _ring_points(edge, 28)
			for k in pts.size():
				ci.draw_circle(pts[k], 5.0, Color("#d8b884") if k % 2 == 0 else Color("#b08a52"), true, -1.0, true)
			var a := Vector2(o.get_center().x, o.end.y + 4)
			ci.draw_line(a, a + Vector2(0, 18), Color("#59617a"), 3, true)
			ci.draw_arc(a + Vector2(0, 12), 10, 0.2, PI - 0.2, 10, Color("#59617a"), 3, true)
			ci.draw_line(a + Vector2(-6, 5), a + Vector2(6, 5), Color("#59617a"), 3, true)
		"frame_spring":
			var pts := _ring_points(edge, 12)
			for k in pts.size():
				_flower(ci, pts[k], 6.5, Color("#f7c6d9") if k % 2 == 0 else Color("#fffaf0"))
		"frame_summer":
			var pts := _ring_points(edge, 10)
			for k in pts.size():
				var c: Vector2 = pts[k]
				if k % 2 == 0:
					ci.draw_circle(c, 7, Color("#f7c6a8"), true, -1.0, true)
					for j in 3:
						ci.draw_line(c + Vector2(0, 5), c + Vector2(-5 + j * 5, -6), Color("#e8a07a"), 1.5, true)
				else:
					ci.draw_circle(c, 5, Color("#f5c84c"), true, -1.0, true)
					ci.draw_circle(c, 2, Color("#f2994a"), true, -1.0, true)
		"frame_autumn":
			var pts := _ring_points(edge, 12)
			var cols := [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a")]
			for k in pts.size():
				var c: Vector2 = pts[k]
				var pp := PackedVector2Array()
				for j in 10:
					var a := j * TAU / 10.0 + k
					pp.append(c + Vector2(cos(a), sin(a)) * (8.0 if j % 2 == 0 else 4.0))
				AADraw.poly(ci,pp, cols[k % 3])
		"frame_winter":
			var pts := _ring_points(edge, 12)
			for k in pts.size():
				var c: Vector2 = pts[k]
				for j in 3:
					var a := j * PI / 3.0
					ci.draw_line(c - Vector2(cos(a), sin(a)) * 7, c + Vector2(cos(a), sin(a)) * 7, Color("#ffffff"), 2, true)
				ci.draw_circle(c, 2, Color("#9cc3e6"), true, -1.0, true)
