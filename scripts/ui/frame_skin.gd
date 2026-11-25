extends RefCounted
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 相框造型（全部程式繪製）：過關展示的像素圖、圖鑑大圖、小屋牆上的相框共用。
## draw(ci, r, style)：r 是圖的範圍，框畫在 r 外圍約 14px；底色先畫好再畫像素圖。

const Ui = preload("res://scripts/ui/ui.gd")

## 目前使用的相框（進主選單時由存檔設定）
static var current := "frame_wood"


static func _sb(bg: Color, border: Color, w: int, radius: int) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(w)
	sb.set_corner_radius_all(radius)
	return sb


static func _flower(ci: CanvasItem, c: Vector2, r: float, col: Color) -> void:
	for k in 5:
		var a := k * TAU / 5.0
		ci.draw_circle(c + Vector2(cos(a), sin(a)) * r * 0.6, r * 0.5, col, true, -1.0, false)
	ci.draw_circle(c, r * 0.4, Color("#f5c84c"), true, -1.0, false)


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
				ci.draw_circle(p, 9, Color("#e8c65a"), true, -1.0, false)
				ci.draw_circle(p, 5, Color("#b8901f"), true, -1.0, false)
		"frame_flower":
			var cols := [Color("#f48fb1"), Color("#fffaf0"), Color("#9b6bd6"), Color("#f2994a")]
			var pts := _ring_points(edge, 14)
			for k in pts.size():
				_flower(ci, pts[k], 7.0, cols[k % cols.size()])
		"frame_reed":
			for k in 6:
				var x := o.position.x + 8 + k * 7.0
				ci.draw_line(Vector2(x, o.end.y + 4), Vector2(x - 4 + k, o.end.y - 26 - (k % 3) * 8), Color("#6f9e62"), 3, false)
			for k in 3:
				var top := Vector2(o.end.x - 10 - k * 9.0, o.end.y - 30 - k * 6.0)
				ci.draw_line(top + Vector2(0, 34 + k * 6.0), top, Color("#6f9e62"), 3, false)
				ci.draw_rect(Rect2(top - Vector2(3, 0), Vector2(7, 14)), Color("#8b5a3c"))
			for k in 4:
				var d := Vector2(o.position.x + o.size.x * (0.3 + k * 0.14), o.position.y + 2)
				ci.draw_circle(d, 3.5, Color("#8fd3f4"), true, -1.0, false)
		"frame_stone":
			var pts := _ring_points(edge, 18)
			for k in pts.size():
				ci.draw_circle(pts[k], 7.0 + (k % 3), Color("#a0a8b3").lerp(Color("#6f7680"), (k % 4) / 4.0), true, -1.0, false)
			# 角落積雪
			ci.draw_circle(o.position + Vector2(10, 4), 12, Color("#ffffff"), true, -1.0, false)
			ci.draw_circle(o.position + Vector2(26, 2), 8, Color("#ffffff"), true, -1.0, false)
			ci.draw_circle(Vector2(o.end.x - 12, o.position.y + 4), 11, Color("#ffffff"), true, -1.0, false)
		"frame_rope":
			var pts := _ring_points(edge, 28)
			for k in pts.size():
				ci.draw_circle(pts[k], 5.0, Color("#d8b884") if k % 2 == 0 else Color("#b08a52"), true, -1.0, false)
			var a := Vector2(o.get_center().x, o.end.y + 4)
			ci.draw_line(a, a + Vector2(0, 18), Color("#59617a"), 3, false)
			ci.draw_arc(a + Vector2(0, 12), 10, 0.2, PI - 0.2, 10, Color("#59617a"), 3, false)
			ci.draw_line(a + Vector2(-6, 5), a + Vector2(6, 5), Color("#59617a"), 3, false)
		"frame_spring":
			var pts := _ring_points(edge, 12)
			for k in pts.size():
				_flower(ci, pts[k], 6.5, Color("#f7c6d9") if k % 2 == 0 else Color("#fffaf0"))
		"frame_summer":
			var pts := _ring_points(edge, 10)
			for k in pts.size():
				var c: Vector2 = pts[k]
				if k % 2 == 0:
					ci.draw_circle(c, 7, Color("#f7c6a8"), true, -1.0, false)
					for j in 3:
						ci.draw_line(c + Vector2(0, 5), c + Vector2(-5 + j * 5, -6), Color("#e8a07a"), 1.5, false)
				else:
					ci.draw_circle(c, 5, Color("#f5c84c"), true, -1.0, false)
					ci.draw_circle(c, 2, Color("#f2994a"), true, -1.0, false)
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
					ci.draw_line(c - Vector2(cos(a), sin(a)) * 7, c + Vector2(cos(a), sin(a)) * 7, Color("#ffffff"), 2, false)
				ci.draw_circle(c, 2, Color("#9cc3e6"), true, -1.0, false)


# ================= 像素版（--pixel，2026-11-24）：在 Image 上一格一格畫框 =================
## r = 圖的範圍（格）、bw = 框寬（格，含外圈描邊和內側陰影）。
## paint_back_px 畫框身和襯底（圖之前），paint_front_px 畫四周的小裝飾（圖之後）。

const PX_INK := Color("#3a2414")
## 樣式：[框色, 襯底色, 圓角階數]（顏色沿用 draw_back）
const PX_LOOK := {
	"frame_wood": ["#b07a4a", "#d9b386", 2],
	"frame_gold": ["#e8c65a", "#fffaf0", 1],
	"frame_flower": ["#8dbf5a", "#fff6f8", 3],
	"frame_reed": ["#6f9e62", "#eef7fb", 2],
	"frame_stone": ["#9aa2ac", "#f4f3ef", 1],
	"frame_rope": ["#c9a36a", "#f7efe0", 3],
	"frame_spring": ["#f2a7c3", "#fff3f7", 2],
	"frame_summer": ["#7cc4e4", "#f2fbff", 2],
	"frame_autumn": ["#c9622f", "#fff6e8", 2],
	"frame_winter": ["#9cc3e6", "#f5faff", 2],
}

## 小裝飾圖樣（大：框寬 5 格以上；_s：框寬比較窄時）
const STAMPS := {
	"rosette": ["..K..", ".KYK.", "KYyYK", ".KYK.", "..K.."],
	"rosette_s": [".Y.", "YyY", ".Y."],
	"flower": [".P.P.", "PPPPP", ".PYP.", "PPPPP", ".P.P."],
	"flower_s": [".P.", "PYP", ".P."],
	"sakura": ["..P..", "PPPPP", ".PCP.", ".P.P."],
	"sakura_s": [".P.", "PCP", "P.P"],
	"shell": [".SSS.", "SsSsS", "SsSsS", ".sSs.", "..S.."],
	"shell_s": ["SSS", "sSs", ".S."],
	"sun": ["..Y..", ".YOY.", "YOOOY", ".YOY.", "..Y.."],
	"sun_s": [".Y.", "YOY", ".Y."],
	"leaf": ["..L..", "LLLLL", ".LLL.", "LLLLL", "..l.."],
	"leaf_s": [".L.", "LLL", ".l."],
	"flake": ["W.W.W", ".WWW.", "WWBWW", ".WWW.", "W.W.W"],
	"flake_s": [".W.", "WBW", ".W."],
	"anchor": ["..K..", ".K.K.", "..K..", "KKKKK", "..K..", "K.K.K", ".KKK."],
}


static func _px_style(style: String) -> String:
	if style == "":
		style = current
	return style if PX_LOOK.has(style) else "frame_wood"


static func _hash(a: int, b: int) -> int:
	return absi((a * 73856093) ^ (b * 19349663)) % 997


static func _pset(img: Image, x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < img.get_width() and y < img.get_height():
		img.set_pixel(x, y, c)


## 框身：外圈描邊、斜面（左上亮、右下暗）、內側一格陰影、圓角切成階梯
static func paint_back_px(img: Image, r: Rect2i, style: String, bw: int) -> void:
	style = _px_style(style)
	var look: Array = PX_LOOK[style]
	var base := Color(String(look[0]))
	var bg := Color(String(look[1]))
	var cr: int = look[2]
	if bw < 5:
		cr = mini(cr, 1)
	var o := r.grow(bw)
	for y in range(o.position.y, o.end.y):
		for x in range(o.position.x, o.end.x):
			if r.has_point(Vector2i(x, y)):
				_pset(img, x, y, bg)
				continue
			var dl := x - o.position.x
			var dr := o.end.x - 1 - x
			var dt := y - o.position.y
			var db := o.end.y - 1 - y
			var cx := mini(dl, dr)
			var cy := mini(dt, db)
			if cx + cy < cr:
				continue  # 圓角外面
			var d := mini(cx, cy)
			var c: Color
			if d == 0 or cx + cy == cr:
				c = PX_INK
			elif d == bw - 1:
				c = base.darkened(0.4)
			else:
				# 這一格屬於哪一邊：上下邊沿 x 走、左右邊沿 y 走
				var horiz := cy <= cx
				var k := x if horiz else y
				var lit := (horiz and dt <= db) or (not horiz and dl <= dr)
				c = _px_tex(style, base, k, d, bw, x, y, cx == cy)
				if d == 1:
					c = c.lightened(0.18) if lit else c.darkened(0.18)
			_pset(img, x, y, c)


## 框身紋理：k = 沿著邊走的座標、d = 離外緣幾格
static func _px_tex(style: String, base: Color, k: int, d: int, bw: int, x: int, y: int, miter: bool) -> Color:
	var mid := bw >> 1
	match style:
		"frame_wood", "frame_autumn":
			if miter:
				return base.darkened(0.25)
			if _hash(d, k >> 2) % 4 == 0:
				return base.darkened(0.14)
			return base
		"frame_gold":
			if d == mid and posmod(k, 3) == 0:
				return Color("#fff1a8")
			if d == bw - 2 and bw > 3:
				return Color("#c9a227")
			return base
		"frame_flower":
			# 綠藤：中間那條深色的線上下彎
			var wave := mid + (1 if posmod(k, 8) < 4 else 0) - 1
			if bw >= 5 and d == wave:
				return Color("#5f8f3a")
			if posmod(k, 8) == 2 and d == mid:
				return Color("#b7e08a")
			return base
		"frame_reed":
			if posmod(k, 7) == 0:
				return Color("#4f7a45")
			return base.lightened(0.1) if d == mid and posmod(k, 7) < 3 else base
		"frame_stone":
			var sk := k + (d % 2) * 2
			if posmod(sk, 4) == 0:
				return Color("#6f7680")
			var tones := [Color("#a0a8b3"), Color("#8a8e99"), Color("#b3b9c2")]
			return tones[_hash(sk >> 2, d >> 1) % 3]
		"frame_rope":
			return Color("#d8b884") if posmod((k + d) >> 1, 2) == 0 else Color("#b08a52")
		"frame_spring":
			return Color("#f7c6d9") if posmod(k + d * 2, 4) == 0 else base
		"frame_summer":
			var wk := posmod(k, 6)
			if (d == mid and wk < 2) or (d == mid - 1 and wk >= 2 and wk < 4):
				return Color("#e8f6fc")
			return base
		"frame_winter":
			if _hash(x, y) % 9 == 0:
				return Color("#ffffff")
			return base
	return base


## 蓋一個小圖樣（中心在 cx, cy），先描一圈邊再填色
static func _stamp(img: Image, name: String, cx: int, cy: int, pal: Dictionary, edge: Color) -> void:
	var rows: Array = STAMPS[name]
	var sh := rows.size()
	var sw := String(rows[0]).length()
	var x0 := cx - (sw >> 1)
	var y0 := cy - (sh >> 1)
	if edge.a > 0.0:
		for yy in sh:
			var row := String(rows[yy])
			for xx in sw:
				if row[xx] == ".":
					continue
				for dd: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
					var nx := xx + dd.x
					var ny := yy + dd.y
					var inside := nx >= 0 and ny >= 0 and nx < sw and ny < sh and String(rows[ny])[nx] != "."
					if not inside:
						_pset(img, x0 + nx, y0 + ny, edge)
	for yy in sh:
		var row := String(rows[yy])
		for xx in sw:
			var ch := row[xx]
			if ch != "." and pal.has(ch):
				_pset(img, x0 + xx, y0 + yy, pal[ch])


## 沿著框身中線均勻取點
static func _ring_px(r: Rect2i, n: int) -> Array:
	var out := []
	for p: Vector2 in _ring_points(Rect2(Vector2(r.position), Vector2(r.size - Vector2i.ONE)), n):
		out.append(Vector2i(roundi(p.x), roundi(p.y)))
	return out


## 裝飾：畫在圖之後（只壓在框上）
static func paint_front_px(img: Image, r: Rect2i, style: String, bw: int) -> void:
	style = _px_style(style)
	var o := r.grow(bw)
	var line := r.grow(maxi(1, bw >> 1))
	var big := bw >= 5
	var sfx := "" if big else "_s"
	var corners: Array = [line.position, Vector2i(line.end.x - 1, line.position.y), line.end - Vector2i.ONE, Vector2i(line.position.x, line.end.y - 1)]
	match style:
		"frame_wood":
			for p: Vector2i in corners:
				_pset(img, p.x, p.y, Color("#f5d08a"))
		"frame_gold":
			for p: Vector2i in corners:
				_stamp(img, "rosette" + sfx, p.x, p.y, {"K": Color("#b8901f"), "Y": Color("#f5d86a"), "y": Color("#fff6c8")}, PX_INK)
		"frame_flower":
			var cols := [Color("#f48fb1"), Color("#fffaf0"), Color("#9b6bd6"), Color("#f2994a")]
			var pts := _ring_px(line, 14 if big else 10)
			for k in pts.size():
				var p: Vector2i = pts[k]
				_stamp(img, "flower" + sfx, p.x, p.y, {"P": cols[k % cols.size()], "Y": Color("#f5c84c")}, PX_INK)
		"frame_spring":
			var pts := _ring_px(line, 12 if big else 8)
			for k in pts.size():
				var p: Vector2i = pts[k]
				_stamp(img, "sakura" + sfx, p.x, p.y, {"P": Color("#f7c6d9") if k % 2 == 0 else Color("#fffaf0"), "C": Color("#e86a92")}, Color("#c9708f"))
		"frame_summer":
			var pts := _ring_px(line, 10 if big else 8)
			for k in pts.size():
				var p: Vector2i = pts[k]
				if k % 2 == 0:
					_stamp(img, "shell" + sfx, p.x, p.y, {"S": Color("#f7c6a8"), "s": Color("#e8a07a")}, PX_INK)
				else:
					_stamp(img, "sun" + sfx, p.x, p.y, {"Y": Color("#f5c84c"), "O": Color("#f2994a")}, PX_INK)
		"frame_autumn":
			var cols := [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a")]
			var pts := _ring_px(line, 12 if big else 8)
			for k in pts.size():
				var p: Vector2i = pts[k]
				var c: Color = cols[k % 3]
				_stamp(img, "leaf" + sfx, p.x, p.y, {"L": c, "l": c.darkened(0.3)}, PX_INK)
		"frame_winter":
			var pts := _ring_px(line, 12 if big else 8)
			for p: Vector2i in pts:
				_stamp(img, "flake" + sfx, p.x, p.y, {"W": Color("#ffffff"), "B": Color("#9cc3e6")}, Color("#5f8fbf"))
		"frame_stone":
			# 上緣兩角的積雪
			var drift: Array = [2, 3, 4, 4, 5, 4, 4, 3, 3, 2, 2] if big else [2, 3, 3, 2]
			for side in 2:
				for i in drift.size():
					var x := o.position.x + i if side == 0 else o.end.x - 1 - i
					var hh: int = drift[i]
					# 積雪由框上緣往上堆，頂端描邊、底下一格陰影
					for j in hh:
						_pset(img, x, o.position.y + 1 - j, Color("#ffffff"))
					_pset(img, x, o.position.y + 1 - hh, PX_INK)
					_pset(img, x, o.position.y + 2, Color("#c8d4e0"))
		"frame_reed":
			# 左下一叢蘆葦、右下香蒲、上緣水滴
			var reed := Color("#4f7a45")
			for k in (4 if big else 3):
				var x := o.position.x + 1 + k * 2
				var top := o.end.y - (6 if big else 4) - (k % 2) * 3
				for y in range(top, o.end.y + 1):
					_pset(img, x, y, reed)
			for k in (3 if big else 2):
				var x := o.end.x - 2 - k * 3
				var top := o.end.y - (8 if big else 5) - (k % 2) * 2
				for y in range(top, o.end.y + 1):
					_pset(img, x, y, reed)
				for y in range(top, top + (3 if big else 2)):
					_pset(img, x, y, Color("#8b5a3c"))
					_pset(img, x - 1, y, PX_INK)
					_pset(img, x + 1, y, PX_INK)
			for k in 4:
				var x := o.position.x + int(o.size.x * (0.3 + k * 0.14))
				_pset(img, x, o.position.y, Color("#8fd3f4"))
				_pset(img, x, o.position.y + 1, Color("#cdeefb"))
		"frame_rope":
			var cx := o.position.x + (o.size.x >> 1)
			var rows: Array = STAMPS["anchor"]
			for yy in rows.size():
				var row := String(rows[yy])
				for xx in row.length():
					if row[xx] == "K":
						_pset(img, cx - 2 + xx, o.end.y - 1 + yy, Color("#59617a"))
