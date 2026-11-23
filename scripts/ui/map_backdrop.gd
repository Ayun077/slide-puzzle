extends RefCounted
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 主線地圖每一關後面的系列背景（2026-11-23 開發者要求：關卡在對應系列的背景上）
## draw(ci, series, r, k)：r 是這一關那一列的範圍，k 是序號（讓花紋錯開）

const BG := {
	"workshop": "#f1e2cc", "town": "#e6efe0",
	"food": "#fde3e8", "animal": "#fdf0d8", "life": "#e8f2fb", "travel": "#e3f0fa",
	"forest": "#e3f1d9", "sea": "#dcf1f7", "lake": "#dbeef6", "mountain": "#ebedf2", "pier": "#f3e6d6",
}


static func draw(ci: CanvasItem, series: String, r: Rect2, k: int) -> void:
	if not BG.has(series):
		return
	var w := r.size.x
	ci.draw_rect(r, Color(BG[series]))
	var c := r.get_center()
	var left := r.position + Vector2(w * 0.08, r.size.y * 0.5)
	var right := r.position + Vector2(w * 0.92, r.size.y * 0.5)
	var side := left if k % 2 == 0 else right   # 花紋放在節點沒有擋住的那一側
	var other := right if k % 2 == 0 else left
	match series:
		"workshop":  # 第 1 章 木工房：木板牆、鋸子、鎚子、木屑
			for j in 4:
				var y := r.position.y + r.size.y * j / 4.0
				ci.draw_line(Vector2(r.position.x, y), Vector2(r.end.x, y), Color("#e2cba8"), 3, true)
			for j in 3:
				var x := r.position.x + w * (0.2 + j * 0.3) + (k % 2) * 20
				ci.draw_circle(Vector2(x, r.position.y + 10 + (j % 2) * r.size.y * 0.5), 2.5, Color("#c9a36a"), true, -1.0, true)
			_saw(ci, side + Vector2(0, -8), 18)
			_hammer(ci, other + Vector2(0, 10), 16)
			for j in 5:
				var p := r.position + Vector2(fmod(j * 97.0 + k * 41.0, w), r.size.y - 8 - (j % 3) * 4)
				ci.draw_line(p, p + Vector2(6, -2), Color("#d9b886"), 2, true)
		"town":  # 第 2 章 小鎮：遠方的小房子和路燈
			var hx := side + Vector2(-26, 40)
			for j in 2:
				var base := hx + Vector2(j * 34, 0)
				var hh := 34.0 + (j + k) % 2 * 10.0
				ci.draw_rect(Rect2(base + Vector2(0, -hh), Vector2(28, hh)), [Color("#f4d6b0"), Color("#d8e6f0")][j])
				AADraw.poly(ci,PackedVector2Array([base + Vector2(-4, -hh), base + Vector2(14, -hh - 16), base + Vector2(32, -hh)]), [Color("#e8a090"), Color("#a8b8d8")][j])
				ci.draw_rect(Rect2(base + Vector2(9, -hh * 0.55), Vector2(10, 10)), Color("#fff3c4"))
			var lp := other + Vector2(0, 40)
			ci.draw_line(lp, lp + Vector2(0, -56), Color("#a8a29a"), 3, true)
			ci.draw_circle(lp + Vector2(0, -58), 6, Color("#ffe9a8"), true, -1.0, true)
			ci.draw_line(Vector2(r.position.x, r.end.y - 6), Vector2(r.end.x, r.end.y - 6), Color("#d8d0c0"), 4, true)
		"food":  # 水果甜點：草莓、糖果點點
			for j in 6:
				var p := r.position + Vector2(fmod(j * 113.0 + k * 37.0, w), fmod(j * 53.0 + k * 19.0, r.size.y))
				ci.draw_circle(p, 4, [Color("#f48fb1"), Color("#ffd180"), Color("#80cbc4")][j % 3], true, -1.0, true)
			_strawberry(ci, side, 16)
			_cupcake(ci, other, 14)
		"animal":  # 可愛動物：腳印
			for j in 4:
				var p := side + Vector2(0, -36 + j * 24) + Vector2((j % 2) * 14, 0)
				_paw(ci, p, 7, Color("#d9b886"))
			for j in 3:
				_paw(ci, other + Vector2((j % 2) * 12, -24 + j * 24), 6, Color("#e8cfa0"))
		"life":  # 生活小物：愛心、星星
			_heart(ci, side, 14, Color("#f7b6cc"))
			_star(ci, other + Vector2(0, -20), 10, Color("#ffd27a"))
			_star(ci, other + Vector2(-10, 26), 7, Color("#bcd9f0"))
		"travel":  # 出發旅行：雲、紙飛機虛線
			_cloud(ci, side, 14)
			_cloud(ci, other + Vector2(0, -26), 10)
			for j in 8:
				var p := c + Vector2(-w * 0.35 + j * w * 0.1, sin(j * 0.8 + k) * 12)
				ci.draw_line(p, p + Vector2(w * 0.04, 0), Color("#9fc3e0"), 2, true)
		"forest":  # 森林朋友：小松樹、草叢
			for j in 3:
				var p := side + Vector2((j - 1) * 22, 30 - (j % 2) * 14)
				AADraw.poly(ci,PackedVector2Array([p + Vector2(-14, 0), p + Vector2(0, -38), p + Vector2(14, 0)]), Color("#9cc98a"))
				ci.draw_rect(Rect2(p + Vector2(-3, 0), Vector2(6, 8)), Color("#a8754a"))
			for j in 5:
				var p := other + Vector2(-20 + j * 10, 40)
				ci.draw_line(p, p + Vector2(-3, -10), Color("#8dbf5a"), 2, true)
				ci.draw_line(p, p + Vector2(3, -12), Color("#8dbf5a"), 2, true)
		"sea":  # 海邊假期：波浪、貝殼
			for j in 3:
				var y := r.position.y + r.size.y * (0.25 + j * 0.25)
				var pts := PackedVector2Array()
				for i in 13:
					pts.append(Vector2(r.position.x + w * i / 12.0, y + sin(i * 1.2 + k + j) * 5))
				ci.draw_polyline(pts, Color("#a8d8ea"), 3, true)
			_shell(ci, side + Vector2(0, 26), 12)
		"lake":  # 湖邊：蘆葦、漣漪
			for j in 4:
				var p := side + Vector2(-15 + j * 10, 46)
				ci.draw_line(p, p + Vector2(sin(j) * 4, -50 + j * 6), Color("#7fae6a"), 3, true)
				if j % 2 == 0:
					ci.draw_rect(Rect2(p + Vector2(-3 + sin(j) * 4, -50 + j * 6), Vector2(6, 14)), Color("#a8754a"))
			for j in 3:
				ci.draw_arc(other, 12 + j * 10, PI * 1.1, PI * 1.9, 12, Color(0.35, 0.6, 0.8, 0.45 - j * 0.1), 2, true)
		"mountain":  # 山頂：雪山
			for j in 2:
				var p := side + Vector2((j * 2 - 1) * 18, 46)
				var hgt := 56.0 - j * 14.0
				AADraw.poly(ci,PackedVector2Array([p + Vector2(-30, 0), p + Vector2(0, -hgt), p + Vector2(30, 0)]), Color("#b9c0cc"))
				AADraw.poly(ci,PackedVector2Array([p + Vector2(-10, -hgt + 20), p + Vector2(0, -hgt), p + Vector2(10, -hgt + 20)]), Color("#ffffff"))
			_cloud(ci, other, 10)
		"pier":  # 海邊碼頭：木板、船錨
			for j in 4:
				var y := r.position.y + r.size.y * j / 4.0
				ci.draw_line(Vector2(r.position.x, y), Vector2(r.end.x, y), Color("#e8d4b8"), 2, true)
			_anchor(ci, side, 16)
			for j in 3:
				ci.draw_circle(other + Vector2(-12 + j * 12, 30), 3, Color("#c9a36a"), true, -1.0, true)


static func _strawberry(ci: CanvasItem, c: Vector2, s: float) -> void:
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s, -s * 0.3), c + Vector2(s, -s * 0.3), c + Vector2(0, s * 1.1)]), Color("#f4a0a8"))
	ci.draw_circle(c + Vector2(0, -s * 0.3), s, Color("#f4a0a8"), true, -1.0, true)
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s * 0.6, -s * 1.0), c + Vector2(0, -s * 1.5), c + Vector2(s * 0.6, -s * 1.0)]), Color("#a8d48a"))


static func _cupcake(ci: CanvasItem, c: Vector2, s: float) -> void:
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s, 0), c + Vector2(s, 0), c + Vector2(s * 0.7, s), c + Vector2(-s * 0.7, s)]), Color("#e8c9a0"))
	ci.draw_circle(c + Vector2(0, -s * 0.2), s * 0.9, Color("#fbd3e0"), true, -1.0, true)
	ci.draw_circle(c + Vector2(0, -s * 1.0), s * 0.25, Color("#f4a0a8"), true, -1.0, true)


static func _paw(ci: CanvasItem, c: Vector2, s: float, col: Color) -> void:
	ci.draw_circle(c, s, col, true, -1.0, true)
	for j in 3:
		ci.draw_circle(c + Vector2((j - 1) * s * 0.9, -s * 1.2), s * 0.42, col, true, -1.0, true)


static func _heart(ci: CanvasItem, c: Vector2, s: float, col: Color) -> void:
	ci.draw_circle(c + Vector2(-s * 0.5, -s * 0.2), s * 0.55, col, true, -1.0, true)
	ci.draw_circle(c + Vector2(s * 0.5, -s * 0.2), s * 0.55, col, true, -1.0, true)
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s * 1.0, 0), c + Vector2(s * 1.0, 0), c + Vector2(0, s * 1.0)]), col)


static func _star(ci: CanvasItem, c: Vector2, s: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for j in 10:
		var a := -PI / 2 + j * TAU / 10.0
		pts.append(c + Vector2(cos(a), sin(a)) * (s if j % 2 == 0 else s * 0.45))
	AADraw.poly(ci,pts, col)


static func _cloud(ci: CanvasItem, c: Vector2, s: float) -> void:
	var col := Color(1, 1, 1, 0.9)
	ci.draw_circle(c, s, col, true, -1.0, true)
	ci.draw_circle(c + Vector2(s * 0.9, s * 0.2), s * 0.75, col, true, -1.0, true)
	ci.draw_circle(c + Vector2(-s * 0.9, s * 0.25), s * 0.65, col, true, -1.0, true)


static func _shell(ci: CanvasItem, c: Vector2, s: float) -> void:
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s, 0), c + Vector2(-s * 0.7, -s * 0.9), c + Vector2(0, -s * 1.2), c + Vector2(s * 0.7, -s * 0.9), c + Vector2(s, 0), c + Vector2(0, s * 0.3)]), Color("#f7c6b0"))
	for j in 3:
		ci.draw_line(c + Vector2(0, s * 0.2), c + Vector2((j - 1) * s * 0.6, -s * 0.9), Color("#e8a88a"), 1.5, true)


static func _anchor(ci: CanvasItem, c: Vector2, s: float) -> void:
	var col := Color("#b9b2a6")
	ci.draw_line(c + Vector2(0, -s), c + Vector2(0, s), col, 4, true)
	ci.draw_line(c + Vector2(-s * 0.5, -s * 0.6), c + Vector2(s * 0.5, -s * 0.6), col, 4, true)
	ci.draw_arc(c + Vector2(0, s * 0.2), s * 0.8, 0.2, PI - 0.2, 12, col, 4, true)
	ci.draw_arc(c + Vector2(0, -s * 1.2), s * 0.25, 0, TAU, 10, col, 3, true)


static func _saw(ci: CanvasItem, c: Vector2, s: float) -> void:
	var blade := PackedVector2Array([c + Vector2(-s * 1.4, -s * 0.3), c + Vector2(s * 0.6, -s * 0.5), c + Vector2(s * 0.6, s * 0.2), c + Vector2(-s * 1.4, s * 0.05)])
	AADraw.poly(ci,blade, Color("#c9ccd2"))
	for j in 7:
		var x := c.x - s * 1.3 + j * s * 0.28
		AADraw.poly(ci,PackedVector2Array([Vector2(x, c.y + s * 0.05), Vector2(x + s * 0.14, c.y + s * 0.2), Vector2(x + s * 0.28, c.y + s * 0.05)]), Color("#c9ccd2"))
	ci.draw_rect(Rect2(c + Vector2(s * 0.55, -s * 0.55), Vector2(s * 0.6, s * 0.8)), Color("#c98a55"))


static func _hammer(ci: CanvasItem, c: Vector2, s: float) -> void:
	ci.draw_line(c + Vector2(0, -s * 0.6), c + Vector2(0, s), Color("#c98a55"), s * 0.25, true)
	ci.draw_rect(Rect2(c + Vector2(-s * 0.6, -s * 0.9), Vector2(s * 1.2, s * 0.45)), Color("#9aa0a8"))
