extends RefCounted
## 森林動物（全部程式繪製）：寵物在小屋走動、訪客頭像共用。
## draw(ci, kind, c, s, t, face, moving)：c = 腳底中心，s = 身高約 s*2，face = 1 朝右 / -1 朝左

const INK := Color("#5a3b22")


static func _ell(ci: CanvasItem, c: Vector2, r: Vector2, col: Color, outline: bool = true) -> void:
	var pts := PackedVector2Array()
	for k in 24:
		var a := k * TAU / 24.0
		pts.append(c + Vector2(cos(a) * r.x, sin(a) * r.y))
	ci.draw_colored_polygon(pts, col)
	if outline:
		pts.append(pts[0])
		ci.draw_polyline(pts, INK, maxf(1.5, r.x * 0.08), true)


static func _tri(ci: CanvasItem, a: Vector2, b: Vector2, c: Vector2, col: Color) -> void:
	ci.draw_colored_polygon(PackedVector2Array([a, b, c]), col)
	ci.draw_polyline(PackedVector2Array([a, b, c, a]), INK, 2.0, true)


static func _eye(ci: CanvasItem, c: Vector2, r: float, t: float, glow: bool = false) -> void:
	var blink := fmod(t, 3.7) < 0.12
	if blink:
		ci.draw_line(c - Vector2(r, 0), c + Vector2(r, 0), INK, maxf(1.5, r * 0.5))
		return
	ci.draw_circle(c, r, Color("#ffe066") if glow else INK)
	if not glow:
		ci.draw_circle(c + Vector2(-r * 0.3, -r * 0.35), r * 0.35, Color.WHITE)


static func _shadow(ci: CanvasItem, c: Vector2, rx: float) -> void:
	var pts := PackedVector2Array()
	for k in 20:
		var a := k * TAU / 20.0
		pts.append(c + Vector2(cos(a) * rx, sin(a) * rx * 0.22))
	ci.draw_colored_polygon(pts, Color(0.2, 0.12, 0.05, 0.2))


static func draw(ci: CanvasItem, kind: String, c: Vector2, s: float, t: float, face: float = 1.0, moving: bool = false, glow: bool = false) -> void:
	var hop := absf(sin(t * 7.0)) * s * 0.25 if moving else 0.0
	_shadow(ci, c, s * 0.7)
	match kind:
		"fox":
			_fox(ci, c - Vector2(0, hop * 0.4), s, t, face, moving)
		"rabbit":
			_rabbit(ci, c - Vector2(0, hop), s, t, face)
		"owl":
			_owl(ci, c - Vector2(0, hop * 0.3), s, t, glow)
		"hedgehog":
			_hedgehog(ci, c, s, t, face, moving)
		"squirrel":
			_squirrel(ci, c - Vector2(0, hop * 0.6), s, t, face)


static func _fox(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool) -> void:
	var o := Color("#e8823a")
	var w := Color("#fff6e6")
	# 尾巴
	var wag := sin(t * 3.0) * 0.25
	var tb := c + Vector2(-f * s * 0.55, -s * 0.45)
	# 蓬鬆的尾巴：幾顆圓疊起來（避免自我交叉的多邊形）
	for k in 4:
		var f2 := k / 3.0
		_ell(ci, tb + Vector2(-f * s * 0.75 * f2, -s * (0.05 + (0.45 + wag) * f2)), Vector2(s * (0.2 + 0.06 * sin(f2 * PI)), s * 0.16), o, k == 3)
	ci.draw_circle(tb + Vector2(-f * s * 0.78, -s * (0.52 + wag)), s * 0.12, w)
	# 身體＋腳
	var step := sin(t * 10.0) * s * 0.08 if moving else 0.0
	for k in 2:
		var lx := c.x + (k * 0.4 - 0.2) * s * f + (step if k == 0 else -step)
		ci.draw_line(Vector2(lx, c.y - s * 0.3), Vector2(lx, c.y), Color("#6e4529"), s * 0.12)
	_ell(ci, c + Vector2(0, -s * 0.5), Vector2(s * 0.55, s * 0.3), o)
	_ell(ci, c + Vector2(f * s * 0.1, -s * 0.42), Vector2(s * 0.3, s * 0.16), w, false)
	# 頭
	var h := c + Vector2(f * s * 0.55, -s * 0.9)
	_tri(ci, h + Vector2(-s * 0.3, -s * 0.1), h + Vector2(-s * 0.2, -s * 0.55), h + Vector2(0, -s * 0.18), o)
	_tri(ci, h + Vector2(s * 0.3, -s * 0.1), h + Vector2(s * 0.2, -s * 0.55), h + Vector2(0, -s * 0.18), o)
	_ell(ci, h, Vector2(s * 0.34, s * 0.28), o)
	_tri(ci, h + Vector2(-s * 0.22 * f, s * 0.05), h + Vector2(s * 0.48 * f, s * 0.1), h + Vector2(-s * 0.1 * f, s * 0.26), w)
	ci.draw_circle(h + Vector2(s * 0.46 * f, s * 0.1), s * 0.06, INK)
	_eye(ci, h + Vector2(s * 0.12 * f, -s * 0.06), s * 0.06, t)


static func _rabbit(ci: CanvasItem, c: Vector2, s: float, t: float, f: float) -> void:
	var w := Color("#f4f1ea")
	var p := Color("#f48fb1")
	_ell(ci, c + Vector2(-f * s * 0.5, -s * 0.4), Vector2(s * 0.14, s * 0.14), w)
	_ell(ci, c + Vector2(0, -s * 0.38), Vector2(s * 0.5, s * 0.36), w)
	var h := c + Vector2(f * s * 0.35, -s * 0.85)
	var ear := sin(t * 2.0) * 0.12
	for k in 2:
		var base := h + Vector2((k * 0.18 - 0.12) * s * f, -s * 0.2)
		var tip := base + Vector2((0.1 + ear * k) * s * f, -s * 0.6)
		_ell(ci, base.lerp(tip, 0.5), Vector2(s * 0.1, s * 0.32), w)
		_ell(ci, base.lerp(tip, 0.5), Vector2(s * 0.04, s * 0.22), p, false)
	_ell(ci, h, Vector2(s * 0.3, s * 0.27), w)
	_eye(ci, h + Vector2(s * 0.12 * f, -s * 0.04), s * 0.055, t)
	ci.draw_circle(h + Vector2(s * 0.27 * f, s * 0.06), s * 0.04, p)
	ci.draw_circle(h + Vector2(s * 0.05 * f, s * 0.1), s * 0.06, Color(1.0, 0.6, 0.7, 0.5))


static func _owl(ci: CanvasItem, c: Vector2, s: float, t: float, glow: bool) -> void:
	var b := Color("#8b6a4a")
	var l := Color("#e8d4b0")
	_ell(ci, c + Vector2(0, -s * 0.6), Vector2(s * 0.48, s * 0.6), b)
	_ell(ci, c + Vector2(0, -s * 0.45), Vector2(s * 0.3, s * 0.38), l, false)
	for k in 3:
		ci.draw_arc(c + Vector2((k - 1) * s * 0.14, -s * (0.5 - (k % 2) * 0.12)), s * 0.06, 0.2, PI - 0.2, 6, b, 2)
	# 翅膀（偶爾拍一下）
	var flap := maxf(0.0, sin(t * 1.3)) * 0.0 + (0.5 if fmod(t, 6.0) < 0.5 else 0.0)
	for k in [-1, 1]:
		_ell(ci, c + Vector2(k * s * (0.45 + flap * 0.2), -s * (0.6 + flap * 0.15)), Vector2(s * 0.16, s * 0.36), b.darkened(0.12))
	_tri(ci, c + Vector2(-s * 0.4, -s * 1.0), c + Vector2(-s * 0.3, -s * 1.32), c + Vector2(-s * 0.16, -s * 1.08), b)
	_tri(ci, c + Vector2(s * 0.4, -s * 1.0), c + Vector2(s * 0.3, -s * 1.32), c + Vector2(s * 0.16, -s * 1.08), b)
	for k in [-1, 1]:
		var e := c + Vector2(k * s * 0.18, -s * 0.92)
		ci.draw_circle(e, s * 0.15, Color("#fffaf0"))
		ci.draw_arc(e, s * 0.15, 0, TAU, 16, INK, 2)
		_eye(ci, e, s * 0.07, t, glow)
	_tri(ci, c + Vector2(-s * 0.06, -s * 0.82), c + Vector2(s * 0.06, -s * 0.82), c + Vector2(0, -s * 0.7), Color("#f2994a"))
	for k in [-1, 1]:
		ci.draw_line(c + Vector2(k * s * 0.12, -s * 0.04), c + Vector2(k * s * 0.12, 0), Color("#f2994a"), 3)


static func _hedgehog(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool) -> void:
	var curl := not moving and fmod(t, 9.0) > 6.5  # 停下來偶爾縮成一顆球
	var sp := Color("#7a5a3c")
	var face := Color("#e8c9a0")
	if curl:
		var cc := c + Vector2(0, -s * 0.42)
		for k in 14:
			var a := k * TAU / 14.0
			_tri(ci, cc + Vector2(cos(a - 0.25), sin(a - 0.25)) * s * 0.36, cc + Vector2(cos(a), sin(a)) * s * 0.56, cc + Vector2(cos(a + 0.25), sin(a + 0.25)) * s * 0.36, sp)
		_ell(ci, cc, Vector2(s * 0.4, s * 0.4), sp.lightened(0.1))
		return
	var body := c + Vector2(-f * s * 0.05, -s * 0.36)
	for k in 9:
		var a := PI + k * PI / 8.0
		var d := Vector2(cos(a), sin(a) * 0.9)
		_tri(ci, body + d.rotated(-0.18) * s * 0.36, body + d * s * 0.62, body + d.rotated(0.18) * s * 0.36, sp)
	_ell(ci, body, Vector2(s * 0.52, s * 0.36), sp.lightened(0.08))
	var h := c + Vector2(f * s * 0.45, -s * 0.3)
	_ell(ci, h, Vector2(s * 0.26, s * 0.2), face)
	ci.draw_circle(h + Vector2(f * s * 0.26, s * 0.02), s * 0.06, INK)
	_eye(ci, h + Vector2(f * s * 0.06, -s * 0.06), s * 0.05, t)
	var step := sin(t * 12.0) * s * 0.06 if moving else 0.0
	for k in 2:
		ci.draw_circle(c + Vector2((k * 0.4 - 0.2) * s + (step if k == 0 else -step), -s * 0.04), s * 0.07, face.darkened(0.2))


static func _squirrel(ci: CanvasItem, c: Vector2, s: float, t: float, f: float) -> void:
	var o := Color("#b0764a")
	var l := Color("#f0d9b5")
	var wag := sin(t * 4.0) * 0.12
	var tb := c + Vector2(-f * s * 0.35, -s * 0.35)
	_ell(ci, tb + Vector2(-f * s * 0.3, -s * (0.55 + wag)), Vector2(s * 0.3, s * 0.55), o)
	_ell(ci, c + Vector2(0, -s * 0.45), Vector2(s * 0.36, s * 0.42), o)
	_ell(ci, c + Vector2(f * s * 0.08, -s * 0.4), Vector2(s * 0.18, s * 0.28), l, false)
	var h := c + Vector2(f * s * 0.18, -s * 0.98)
	_tri(ci, h + Vector2(-s * 0.18, -s * 0.12), h + Vector2(-s * 0.1, -s * 0.42), h + Vector2(0, -s * 0.16), o)
	_tri(ci, h + Vector2(s * 0.18, -s * 0.12), h + Vector2(s * 0.1, -s * 0.42), h + Vector2(0, -s * 0.16), o)
	_ell(ci, h, Vector2(s * 0.28, s * 0.25), o)
	_eye(ci, h + Vector2(s * 0.1 * f, -s * 0.04), s * 0.055, t)
	ci.draw_circle(h + Vector2(s * 0.25 * f, s * 0.06), s * 0.04, INK)
	# 抱著橡實
	var a := c + Vector2(f * s * 0.2, -s * 0.5)
	ci.draw_circle(a, s * 0.1, Color("#c98a45"))
	ci.draw_rect(Rect2(a + Vector2(-s * 0.1, -s * 0.14), Vector2(s * 0.2, s * 0.07)), Color("#6e4529"))
