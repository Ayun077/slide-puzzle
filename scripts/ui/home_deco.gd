extends Control
## 主頁背景的主題裝飾：雪花、花瓣、落葉、蝙蝠、螢火蟲、雨滴、氣球、泡泡…（在內容後面慢慢飄）

var kind := ""
var _t := 0.0
const N := 22


func set_kind(k: String) -> void:
	kind = k
	visible = k != ""
	queue_redraw()


func _process(delta: float) -> void:
	if kind == "":
		return
	_t += delta
	queue_redraw()


## 第 k 顆粒子的位置：dir = 1 往下飄、-1 往上飄
func _pos(k: int, speed: float, dir: float) -> Vector2:
	var w := size.x
	var h := size.y + 80.0
	var x := fmod(k * 137.0, w) + sin(_t * 0.7 + k) * 24.0
	var y := fmod(k * 211.0 + _t * speed * (0.6 + (k % 5) * 0.15), h)
	if dir < 0:
		y = h - y
	return Vector2(x, y - 40.0)


func _draw() -> void:
	match kind:
		"snow":
			for k in N:
				var p := _pos(k, 40.0, 1)
				draw_circle(p, 3.0 + k % 3, Color(1, 1, 1, 0.85))
		"petals":
			for k in N:
				var p := _pos(k, 34.0, 1)
				_ellipse(p, Vector2(7, 4), _t * 1.5 + k, Color("#f7b6cc", 0.75))
		"leaves":
			var cols := [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a")]
			for k in N:
				var p := _pos(k, 36.0, 1)
				var c: Color = cols[k % 3]
				c.a = 0.7
				_ellipse(p, Vector2(8, 4), _t * 2.0 + k, c)
		"sprinkles":
			var cols := [Color("#f48fb1"), Color("#80cbc4"), Color("#ffd180"), Color("#b39ddb")]
			for k in N:
				var p := _pos(k, 30.0, 1)
				var a := k * 0.7 + _t
				draw_line(p, p + Vector2(cos(a), sin(a)) * 10.0, cols[k % 4], 4.0)
		"bats":
			for k in 8:
				var p := Vector2(fmod(k * 173.0 + _t * (30.0 + k * 4.0), size.x + 80.0) - 40.0, 60.0 + fmod(k * 97.0, size.y * 0.5) + sin(_t * 3.0 + k) * 12.0)
				var flap := sin(_t * 12.0 + k) * 5.0
				var c := Color(0.22, 0.16, 0.32, 0.55)
				draw_colored_polygon(PackedVector2Array([p, p + Vector2(-16, -6 - flap), p + Vector2(-8, 2)]), c)
				draw_colored_polygon(PackedVector2Array([p, p + Vector2(16, -6 - flap), p + Vector2(8, 2)]), c)
				draw_circle(p, 4.5, c)
		"fireflies", "glow":
			var c0 := Color(0.95, 1.0, 0.55) if kind == "fireflies" else Color(0.55, 0.9, 1.0)
			for k in N:
				var p := _pos(k, 10.0, -1)
				var a := 0.25 + 0.35 * (0.5 + 0.5 * sin(_t * 2.5 + k))
				draw_circle(p, 9, Color(c0.r, c0.g, c0.b, a * 0.35))
				draw_circle(p, 3, Color(c0.r, c0.g, c0.b, a + 0.2))
		"rain":
			for k in N + 10:
				var p := _pos(k, 420.0, 1)
				draw_line(p, p + Vector2(-3, 14), Color(0.45, 0.55, 0.7, 0.45), 2.0)
		"balloons":
			var cols := [Color("#e5484d"), Color("#f5c84c"), Color("#3b7ddd"), Color("#3fa34d"), Color("#9b6bd6")]
			for k in 9:
				var p := _pos(k, 22.0, -1)
				var c: Color = cols[k % 5]
				c.a = 0.55
				_ellipse(p, Vector2(12, 15), 0.0, c)
				draw_line(p + Vector2(0, 15), p + Vector2(sin(_t + k) * 4.0, 38), Color(0.4, 0.3, 0.2, 0.4), 1.5)
		"bubbles":
			for k in N:
				var p := _pos(k, 26.0, -1)
				var r := 5.0 + k % 4 * 3.0
				draw_arc(p, r, 0, TAU, 18, Color(0.3, 0.6, 0.85, 0.45), 2.0)
				draw_circle(p + Vector2(-r * 0.35, -r * 0.35), r * 0.22, Color(1, 1, 1, 0.6))
		"butterflies":
			var cols := [Color("#f2994a"), Color("#f48fb1"), Color("#6baed6")]
			for k in 8:
				var p := _pos(k, 18.0, -1) + Vector2(sin(_t * 1.3 + k) * 30.0, 0)
				var f := absf(sin(_t * 9.0 + k))
				var c: Color = cols[k % 3]
				c.a = 0.65
				_ellipse(p + Vector2(-6 * f - 2, 0), Vector2(6 * f + 1, 7), 0.0, c)
				_ellipse(p + Vector2(6 * f + 2, 0), Vector2(6 * f + 1, 7), 0.0, c)
		"hay":
			for k in N:
				var p := _pos(k, 28.0, 1)
				var a := _t * 1.2 + k
				draw_line(p, p + Vector2(cos(a), sin(a)) * 14.0, Color(0.85, 0.72, 0.35, 0.6), 2.5)


func _ellipse(c: Vector2, r: Vector2, rot: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for k in 14:
		var a := k * TAU / 14.0
		pts.append(c + Vector2(cos(a) * r.x, sin(a) * r.y).rotated(rot))
	draw_colored_polygon(pts, col)
