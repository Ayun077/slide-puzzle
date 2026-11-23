extends Control
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 留言板的小貼紙（程式繪製）：heart / star / flower / leaf / paw / cup

const MapBg = preload("res://scripts/ui/map_backdrop.gd")

var kind := "heart"


func _draw() -> void:
	var c := size * 0.5
	var s := minf(size.x, size.y) * 0.36
	draw_circle(c, s * 1.3, Color("#fffaf0"), true, -1.0, true)
	draw_arc(c, s * 1.3, 0, TAU, 24, Color("#e8cfa0"), 2.0, true)
	match kind:
		"heart":
			MapBg._heart(self, c + Vector2(0, -s * 0.1), s * 0.8, Color("#e5484d"))
		"star":
			MapBg._star(self, c, s * 0.9, Color("#f5c84c"))
		"flower":
			for k in 5:
				var a := k * TAU / 5.0 - PI / 2
				draw_circle(c + Vector2(cos(a), sin(a)) * s * 0.45, s * 0.38, Color("#f48fb1"), true, -1.0, true)
			draw_circle(c, s * 0.28, Color("#f5c84c"), true, -1.0, true)
		"leaf":
			var pts := PackedVector2Array()
			for k in 16:
				var a := k * TAU / 16.0
				pts.append(c + Vector2(cos(a) * s * 0.85, sin(a) * s * 0.45).rotated(-0.6))
			AADraw.poly(self,pts, Color("#7bb04a"))
			draw_line(c + Vector2(-s * 0.7, s * 0.45), c + Vector2(s * 0.6, -s * 0.4), Color("#4f7f32"), 2, true)
		"paw":
			MapBg._paw(self, c + Vector2(0, s * 0.25), s * 0.45, Color("#a8754a"))
		"cup":
			draw_rect(Rect2(c + Vector2(-s * 0.5, -s * 0.3), Vector2(s * 0.8, s * 0.8)), Color("#4fa89b"))
			draw_arc(c + Vector2(s * 0.35, s * 0.1), s * 0.22, -PI * 0.5, PI * 0.5, 8, Color("#4fa89b"), 4, true)
			for k in 2:
				draw_line(c + Vector2(-s * 0.25 + k * s * 0.3, -s * 0.45), c + Vector2(-s * 0.15 + k * s * 0.3, -s * 0.8), Color(0.6, 0.6, 0.6, 0.6), 2, true)
