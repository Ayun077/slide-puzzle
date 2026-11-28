extends RefCounted
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 主線地圖每一關後面的系列背景（2026-11-23 開發者要求：關卡在對應系列的背景上）
## draw(ci, series, r, k)：r 是這一關那一列的範圍，k 是序號（讓花紋錯開）

const BG := {
	"workshop": "#f1e2cc", "town": "#e6efe0",
	"food": "#fde3e8", "animal": "#fdf0d8", "life": "#e8f2fb", "travel": "#e3f0fa",
	"forest": "#e3f1d9", "sea": "#dcf1f7", "lake": "#dbeef6", "mountain": "#ebedf2", "pier": "#f3e6d6",
	"garden": "#eef6dc", "night": "#d9dcf0", "castle": "#efe6f2",
}


static func draw(ci: CanvasItem, series: String, r: Rect2, k: int) -> void:
	if not BG.has(series):
		return
	if load("res://scripts/ui/pixel_ui.gd").on():
		_draw_pixel(ci, series, r, k)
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
				ci.draw_line(Vector2(r.position.x, y), Vector2(r.end.x, y), Color("#e2cba8"), 3, false)
			for j in 3:
				var x := r.position.x + w * (0.2 + j * 0.3) + (k % 2) * 20
				ci.draw_circle(Vector2(x, r.position.y + 10 + (j % 2) * r.size.y * 0.5), 2.5, Color("#c9a36a"), true, -1.0, false)
			_saw(ci, side + Vector2(0, -8), 18)
			_hammer(ci, other + Vector2(0, 10), 16)
			for j in 5:
				var p := r.position + Vector2(fmod(j * 97.0 + k * 41.0, w), r.size.y - 8 - (j % 3) * 4)
				ci.draw_line(p, p + Vector2(6, -2), Color("#d9b886"), 2, false)
		"town":  # 第 2 章 小鎮：遠方的小房子和路燈
			var hx := side + Vector2(-26, 40)
			for j in 2:
				var base := hx + Vector2(j * 34, 0)
				var hh := 34.0 + (j + k) % 2 * 10.0
				ci.draw_rect(Rect2(base + Vector2(0, -hh), Vector2(28, hh)), [Color("#f4d6b0"), Color("#d8e6f0")][j])
				AADraw.poly(ci,PackedVector2Array([base + Vector2(-4, -hh), base + Vector2(14, -hh - 16), base + Vector2(32, -hh)]), [Color("#e8a090"), Color("#a8b8d8")][j])
				ci.draw_rect(Rect2(base + Vector2(9, -hh * 0.55), Vector2(10, 10)), Color("#fff3c4"))
			var lp := other + Vector2(0, 40)
			ci.draw_line(lp, lp + Vector2(0, -56), Color("#a8a29a"), 3, false)
			ci.draw_circle(lp + Vector2(0, -58), 6, Color("#ffe9a8"), true, -1.0, false)
			ci.draw_line(Vector2(r.position.x, r.end.y - 6), Vector2(r.end.x, r.end.y - 6), Color("#d8d0c0"), 4, false)
		"food":  # 水果甜點：草莓、糖果點點
			for j in 6:
				var p := r.position + Vector2(fmod(j * 113.0 + k * 37.0, w), fmod(j * 53.0 + k * 19.0, r.size.y))
				ci.draw_circle(p, 4, [Color("#f48fb1"), Color("#ffd180"), Color("#80cbc4")][j % 3], true, -1.0, false)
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
				ci.draw_line(p, p + Vector2(w * 0.04, 0), Color("#9fc3e0"), 2, false)
		"forest":  # 森林朋友：小松樹、草叢
			for j in 3:
				var p := side + Vector2((j - 1) * 22, 30 - (j % 2) * 14)
				AADraw.poly(ci,PackedVector2Array([p + Vector2(-14, 0), p + Vector2(0, -38), p + Vector2(14, 0)]), Color("#9cc98a"))
				ci.draw_rect(Rect2(p + Vector2(-3, 0), Vector2(6, 8)), Color("#a8754a"))
			for j in 5:
				var p := other + Vector2(-20 + j * 10, 40)
				ci.draw_line(p, p + Vector2(-3, -10), Color("#8dbf5a"), 2, false)
				ci.draw_line(p, p + Vector2(3, -12), Color("#8dbf5a"), 2, false)
		"sea":  # 海邊假期：波浪、貝殼
			for j in 3:
				var y := r.position.y + r.size.y * (0.25 + j * 0.25)
				var pts := PackedVector2Array()
				for i in 13:
					pts.append(Vector2(r.position.x + w * i / 12.0, y + sin(i * 1.2 + k + j) * 5))
				ci.draw_polyline(pts, Color("#a8d8ea"), 3, false)
			_shell(ci, side + Vector2(0, 26), 12)
		"lake":  # 湖邊：蘆葦、漣漪
			for j in 4:
				var p := side + Vector2(-15 + j * 10, 46)
				ci.draw_line(p, p + Vector2(sin(j) * 4, -50 + j * 6), Color("#7fae6a"), 3, false)
				if j % 2 == 0:
					ci.draw_rect(Rect2(p + Vector2(-3 + sin(j) * 4, -50 + j * 6), Vector2(6, 14)), Color("#a8754a"))
			for j in 3:
				ci.draw_arc(other, 12 + j * 10, PI * 1.1, PI * 1.9, 12, Color(0.35, 0.6, 0.8, 0.45 - j * 0.1), 2, false)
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
				ci.draw_line(Vector2(r.position.x, y), Vector2(r.end.x, y), Color("#e8d4b8"), 2, false)
			_anchor(ci, side, 16)
			for j in 3:
				ci.draw_circle(other + Vector2(-12 + j * 12, 30), 3, Color("#c9a36a"), true, -1.0, false)
		"garden":  # 花園：小花
			for j in 3:
				var p := side + Vector2(-16 + j * 16, 30 - (j % 2) * 8)
				ci.draw_circle(p, 6, Color("#f4a0a8") if j != 1 else Color("#f5c84c"), true, -1.0, false)
				ci.draw_circle(p, 2.5, Color("#fff6d0"), true, -1.0, false)
			_cloud(ci, other, 10)
		"night":  # 夜空：星星
			for j in 4:
				ci.draw_circle(side + Vector2(-18 + j * 12, 20 + (j % 2) * 14), 2.5, Color("#f5c84c"), true, -1.0, false)
			ci.draw_circle(other, 12, Color("#fbe9a0"), true, -1.0, false)
		"castle":  # 城堡：旗子
			for j in 2:
				var p := side + Vector2(-12 + j * 24, 40)
				ci.draw_line(p, p + Vector2(0, -34), Color("#8a7a9a"), 2, false)
				AADraw.poly(ci, PackedVector2Array([p + Vector2(0, -34), p + Vector2(14, -29), p + Vector2(0, -24)]), Color("#c0563f") if j == 0 else Color("#6a5ad9"))


static func _strawberry(ci: CanvasItem, c: Vector2, s: float) -> void:
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s, -s * 0.3), c + Vector2(s, -s * 0.3), c + Vector2(0, s * 1.1)]), Color("#f4a0a8"))
	ci.draw_circle(c + Vector2(0, -s * 0.3), s, Color("#f4a0a8"), true, -1.0, false)
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s * 0.6, -s * 1.0), c + Vector2(0, -s * 1.5), c + Vector2(s * 0.6, -s * 1.0)]), Color("#a8d48a"))


static func _cupcake(ci: CanvasItem, c: Vector2, s: float) -> void:
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s, 0), c + Vector2(s, 0), c + Vector2(s * 0.7, s), c + Vector2(-s * 0.7, s)]), Color("#e8c9a0"))
	ci.draw_circle(c + Vector2(0, -s * 0.2), s * 0.9, Color("#fbd3e0"), true, -1.0, false)
	ci.draw_circle(c + Vector2(0, -s * 1.0), s * 0.25, Color("#f4a0a8"), true, -1.0, false)


static func _paw(ci: CanvasItem, c: Vector2, s: float, col: Color) -> void:
	ci.draw_circle(c, s, col, true, -1.0, false)
	for j in 3:
		ci.draw_circle(c + Vector2((j - 1) * s * 0.9, -s * 1.2), s * 0.42, col, true, -1.0, false)


static func _heart(ci: CanvasItem, c: Vector2, s: float, col: Color) -> void:
	ci.draw_circle(c + Vector2(-s * 0.5, -s * 0.2), s * 0.55, col, true, -1.0, false)
	ci.draw_circle(c + Vector2(s * 0.5, -s * 0.2), s * 0.55, col, true, -1.0, false)
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s * 1.0, 0), c + Vector2(s * 1.0, 0), c + Vector2(0, s * 1.0)]), col)


static func _star(ci: CanvasItem, c: Vector2, s: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for j in 10:
		var a := -PI / 2 + j * TAU / 10.0
		pts.append(c + Vector2(cos(a), sin(a)) * (s if j % 2 == 0 else s * 0.45))
	AADraw.poly(ci,pts, col)


static func _cloud(ci: CanvasItem, c: Vector2, s: float) -> void:
	var col := Color(1, 1, 1, 0.9)
	ci.draw_circle(c, s, col, true, -1.0, false)
	ci.draw_circle(c + Vector2(s * 0.9, s * 0.2), s * 0.75, col, true, -1.0, false)
	ci.draw_circle(c + Vector2(-s * 0.9, s * 0.25), s * 0.65, col, true, -1.0, false)


static func _shell(ci: CanvasItem, c: Vector2, s: float) -> void:
	AADraw.poly(ci,PackedVector2Array([c + Vector2(-s, 0), c + Vector2(-s * 0.7, -s * 0.9), c + Vector2(0, -s * 1.2), c + Vector2(s * 0.7, -s * 0.9), c + Vector2(s, 0), c + Vector2(0, s * 0.3)]), Color("#f7c6b0"))
	for j in 3:
		ci.draw_line(c + Vector2(0, s * 0.2), c + Vector2((j - 1) * s * 0.6, -s * 0.9), Color("#e8a88a"), 1.5, false)


static func _anchor(ci: CanvasItem, c: Vector2, s: float) -> void:
	var col := Color("#b9b2a6")
	ci.draw_line(c + Vector2(0, -s), c + Vector2(0, s), col, 4, false)
	ci.draw_line(c + Vector2(-s * 0.5, -s * 0.6), c + Vector2(s * 0.5, -s * 0.6), col, 4, false)
	ci.draw_arc(c + Vector2(0, s * 0.2), s * 0.8, 0.2, PI - 0.2, 12, col, 4, false)
	ci.draw_arc(c + Vector2(0, -s * 1.2), s * 0.25, 0, TAU, 10, col, 3, false)


static func _saw(ci: CanvasItem, c: Vector2, s: float) -> void:
	var blade := PackedVector2Array([c + Vector2(-s * 1.4, -s * 0.3), c + Vector2(s * 0.6, -s * 0.5), c + Vector2(s * 0.6, s * 0.2), c + Vector2(-s * 1.4, s * 0.05)])
	AADraw.poly(ci,blade, Color("#c9ccd2"))
	for j in 7:
		var x := c.x - s * 1.3 + j * s * 0.28
		AADraw.poly(ci,PackedVector2Array([Vector2(x, c.y + s * 0.05), Vector2(x + s * 0.14, c.y + s * 0.2), Vector2(x + s * 0.28, c.y + s * 0.05)]), Color("#c9ccd2"))
	ci.draw_rect(Rect2(c + Vector2(s * 0.55, -s * 0.55), Vector2(s * 0.6, s * 0.8)), Color("#c98a55"))


static func _hammer(ci: CanvasItem, c: Vector2, s: float) -> void:
	ci.draw_line(c + Vector2(0, -s * 0.6), c + Vector2(0, s), Color("#c98a55"), s * 0.25, false)
	ci.draw_rect(Rect2(c + Vector2(-s * 0.6, -s * 0.9), Vector2(s * 1.2, s * 0.45)), Color("#9aa0a8"))


# ================= 像素模式（2026-11-25 開發者：「選關頁」也要像素化） =================
# 同樣的花紋改成一格一格的小圖（一格 = U 像素），淡淡的、沒有外框，當背景不搶關卡節點的戲

const U := 3
const SPR := {
	"saw": {"g": "#c9ccd2", "d": "#b0b4bc", "h": "#c98a55", "rows": [
		"ggggggggggghhhh.",
		"gggggggggggh..h.",
		"gggggggggggh..h.",
		"ggggggggggghhhh.",
		"d.d.d.d.d.d.....",
	]},
	"hammer": {"m": "#9aa0a8", "h": "#c98a55", "rows": [
		"mmmmmmmm",
		"mmmmmmmm",
		"mmmmmmmm",
		"...hh...",
		"...hh...",
		"...hh...",
		"...hh...",
		"...hh...",
		"...hh...",
		"...hh...",
	]},
	"house": {"R": "#e8a090", "W": "#f4d6b0", "Y": "#fff3c4", "rows": [
		".....RR.....",
		"....RRRR....",
		"...RRRRRR...",
		"..RRRRRRRR..",
		".RRRRRRRRRR.",
		"RRRRRRRRRRRR",
		".WWWWWWWWWW.",
		".WWWWWWWWWW.",
		".WWWYYYWWWW.",
		".WWWYYYWWWW.",
		".WWWYYYWWWW.",
		".WWWWWWWWWW.",
		".WWWWWWWWWW.",
	]},
	"house2": {"R": "#a8b8d8", "W": "#d8e6f0", "Y": "#fff3c4", "rows": [
		"....RR....",
		"...RRRR...",
		"..RRRRRR..",
		".RRRRRRRR.",
		"RRRRRRRRRR",
		".WWWWWWWW.",
		".WWYYWWWW.",
		".WWYYWWWW.",
		".WWWWWWWW.",
		".WWWWWWWW.",
		".WWWWWWWW.",
		".WWWWWWWW.",
		".WWWWWWWW.",
		".WWWWWWWW.",
		".WWWWWWWW.",
	]},
	"lamp": {"L": "#ffe9a8", "p": "#a8a29a", "rows": [
		".LLL.", "LLLLL", ".LLL.", "..p..", "..p..", "..p..", "..p..", "..p..", "..p..", "..p..",
		"..p..", "..p..", "..p..", "..p..", "..p..", "..p..", ".ppp.",
	]},
	"strawberry": {"G": "#a8d48a", "R": "#f4a0a8", "s": "#fde3e8", "rows": [
		"...GGG...",
		"..GGGGG..",
		".RRRRRRR.",
		"RRsRRRsRR",
		"RRRRRRRRR",
		"RRRsRRRRR",
		".RRRRRsR.",
		"..RRRRR..",
		"...RRR...",
		"....R....",
	]},
	"cupcake": {"c": "#f4a0a8", "F": "#fbd3e0", "B": "#e8c9a0", "b": "#d9b486", "rows": [
		"....cc....",
		"....cc....",
		"..FFFFFF..",
		".FFFFFFFF.",
		"FFFFFFFFFF",
		".BBBBBBBB.",
		".BbBbBbBB.",
		"..BBBBBB..",
		"..BbBbBB..",
		"...BBBB...",
	]},
	"paw": {"P": "#d9b886", "rows": [
		".P.P.P.",
		".P.P.P.",
		".......",
		"..PPP..",
		".PPPPP.",
		".PPPPP.",
		"..PPP..",
	]},
	"heart": {"H": "#f7b6cc", "rows": [
		".HH...HH.",
		"HHHH.HHHH",
		"HHHHHHHHH",
		"HHHHHHHHH",
		".HHHHHHH.",
		"..HHHHH..",
		"...HHH...",
		"....H....",
	]},
	"star": {"S": "#ffd27a", "rows": [
		"....S....",
		"....S....",
		"...SSS...",
		"SSSSSSSSS",
		".SSSSSSS.",
		"..SSSSS..",
		"..SS.SS..",
		".SS...SS.",
		".S.....S.",
	]},
	"cloud": {"C": "#ffffff", "rows": [
		"....CCCC......",
		"..CCCCCCCC....",
		".CCCCCCCCCCCC.",
		"CCCCCCCCCCCCCC",
		"CCCCCCCCCCCCCC",
		".CCCCCCCCCCCC.",
	]},
	"shell": {"S": "#f7c6b0", "l": "#e8a88a", "rows": [
		"...SSSS...",
		"..SlSSlS..",
		".SSlSSlSS.",
		"SlSSlSSlSS",
		"SSlSlSlSlS",
		"SSSSlSlSSS",
		".SSSSSSSS.",
		"...SSSS...",
	]},
	"anchor": {"A": "#b9b2a6", "rows": [
		"....AAA....",
		"....A.A....",
		"....AAA....",
		"..AAAAAAA..",
		".....A.....",
		".....A.....",
		".....A.....",
		".....A.....",
		"A....A....A",
		"AA...A...AA",
		".AA..A..AA.",
		"..AAAAAAA..",
		"....AAA....",
	]},
	"pine": {"T": "#9cc98a", "t": "#a8754a", "rows": [
		"....T....",
		"...TTT...",
		"..TTTTT..",
		"...TTT...",
		"..TTTTT..",
		".TTTTTTT.",
		"..TTTTT..",
		".TTTTTTT.",
		"TTTTTTTTT",
		"....t....",
		"....t....",
	]},
	"grass": {"g": "#8dbf5a", "rows": [
		"g..g..g",
		".g.g.g.",
		".g.g.g.",
		"..ggg..",
	]},
	"reed": {"B": "#a8754a", "r": "#7fae6a", "rows": [
		".B.", "BBB", "BBB", "BBB", ".r.", ".r.", ".r.", ".r.", ".r.", ".r.", ".r.", ".r.", ".r.", ".r.",
	]},
	"mountain": {"M": "#b9c0cc", "W": "#ffffff", "rows": [
		"..........W..........",
		".........WWW.........",
		"........WWWWW........",
		".......WWMWWMW.......",
		"......MMMMMMMMM......",
		".....MMMMMMMMMMM.....",
		"....MMMMMMMMMMMMM....",
		"...MMMMMMMMMMMMMMM...",
		"..MMMMMMMMMMMMMMMMM..",
		".MMMMMMMMMMMMMMMMMMM.",
		"MMMMMMMMMMMMMMMMMMMMM",
	]},
}


## 小圖畫在 c（中心），一格 u 像素；對齊 u 的格線
static func _spr(ci: CanvasItem, name: String, c: Vector2, u: int = U) -> void:
	var spec: Dictionary = SPR[name]
	var rows: Array = spec["rows"]
	var w := String(rows[0]).length()
	var h := rows.size()
	var o := ((c - Vector2(w, h) * u * 0.5) / u).floor() * u
	for y in h:
		var row := String(rows[y])
		for x in row.length():
			var ch := row[x]
			if ch != ".":
				ci.draw_rect(Rect2(o + Vector2(x, y) * u, Vector2(u, u)), Color(String(spec[ch])))


## 對齊格線的小方塊
static func _dot(ci: CanvasItem, p: Vector2, w: float, h: float, col: Color) -> void:
	ci.draw_rect(Rect2((p / U).floor() * U, Vector2(w, h)), col)


static func _draw_pixel(ci: CanvasItem, series: String, r: Rect2, k: int) -> void:
	var w := r.size.x
	ci.draw_rect(r, Color(BG[series]))
	var c := r.get_center()
	var left := r.position + Vector2(w * 0.08, r.size.y * 0.5)
	var right := r.position + Vector2(w * 0.92, r.size.y * 0.5)
	var side := left if k % 2 == 0 else right
	var other := right if k % 2 == 0 else left
	match series:
		"workshop":
			for j in 4:
				_dot(ci, Vector2(r.position.x, r.position.y + r.size.y * j / 4.0), w, U, Color("#e2cba8"))
			for j in 3:
				var x := r.position.x + w * (0.2 + j * 0.3) + (k % 2) * 20
				_dot(ci, Vector2(x, r.position.y + 9 + (j % 2) * r.size.y * 0.5), U * 2, U * 2, Color("#c9a36a"))
			_spr(ci, "saw", side + Vector2(0, -8))
			_spr(ci, "hammer", other + Vector2(0, 10))
			for j in 5:
				var p := r.position + Vector2(fmod(j * 97.0 + k * 41.0, w - 12), r.size.y - 9 - (j % 3) * 3)
				_dot(ci, p, U * 2, U, Color("#d9b886"))
		"town":
			var hx := side + Vector2(-26, 40)
			_spr(ci, "house", hx + Vector2(0, -20 - (k % 2) * 6))
			_spr(ci, "house2", hx + Vector2(36, -23 - ((k + 1) % 2) * 6))
			_spr(ci, "lamp", other + Vector2(0, 14))
			_dot(ci, Vector2(r.position.x, r.end.y - 6), w, U, Color("#d8d0c0"))
		"food":
			for j in 6:
				var p := r.position + Vector2(fmod(j * 113.0 + k * 37.0, w - 6), fmod(j * 53.0 + k * 19.0, r.size.y - 6))
				_dot(ci, p, U * 2, U * 2, [Color("#f48fb1"), Color("#ffd180"), Color("#80cbc4")][j % 3])
			_spr(ci, "strawberry", side)
			_spr(ci, "cupcake", other)
		"animal":
			for j in 4:
				_spr(ci, "paw", side + Vector2(0, -36 + j * 24) + Vector2((j % 2) * 14, 0))
			for j in 3:
				_spr(ci, "paw", other + Vector2((j % 2) * 12, -24 + j * 24), 2)
		"life":
			_spr(ci, "heart", side)
			_spr(ci, "star", other + Vector2(0, -20))
			_spr(ci, "star", other + Vector2(-10, 26), 2)
		"travel":
			_spr(ci, "cloud", side)
			_spr(ci, "cloud", other + Vector2(0, -26), 2)
			for j in 8:
				var p := c + Vector2(-w * 0.35 + j * w * 0.1, sin(j * 0.8 + k) * 12)
				_dot(ci, p, U * 5, U, Color("#9fc3e0"))
		"forest":
			for j in 3:
				_spr(ci, "pine", side + Vector2((j - 1) * 22, 14 - (j % 2) * 14))
			for j in 2:
				_spr(ci, "grass", other + Vector2(-14 + j * 24, 36))
		"sea":
			for j in 3:
				var y := r.position.y + r.size.y * (0.25 + j * 0.25)
				var x := r.position.x
				while x < r.end.x:
					_dot(ci, Vector2(x, y + sin(x / w * 12.0 + k + j) * 5.0), U * 3, U, Color("#a8d8ea"))
					x += U * 3
			_spr(ci, "shell", side + Vector2(0, 26))
		"lake":
			for j in 4:
				_spr(ci, "reed", side + Vector2(-15 + j * 10, 24 + j * 3))
			for j in 3:
				var ww := 24.0 + j * 18.0
				_dot(ci, other + Vector2(-ww * 0.5, -6 + j * 9), ww, U, Color(0.35, 0.6, 0.8, 0.45 - j * 0.1))
		"mountain":
			_spr(ci, "mountain", side + Vector2(-18, 30))
			_spr(ci, "mountain", side + Vector2(18, 38), 2)
			_spr(ci, "cloud", other, 2)
		"pier":
			for j in 4:
				_dot(ci, Vector2(r.position.x, r.position.y + r.size.y * j / 4.0), w, U, Color("#e8d4b8"))
			_spr(ci, "anchor", side)
			for j in 3:
				_dot(ci, other + Vector2(-15 + j * 12, 27), U * 2, U * 2, Color("#c9a36a"))
		"garden":
			for j in 4:
				_spr(ci, "grass", side + Vector2(-15 + j * 10, 26 + (j % 2) * 4))
			_spr(ci, "strawberry", other + Vector2(0, 20))
		"night":
			_spr(ci, "star", side + Vector2(0, 18))
			_spr(ci, "star", other + Vector2(0, 30), 2)
			for j in 4:
				_dot(ci, r.position + Vector2(w * (0.2 + j * 0.2), 10 + (j % 2) * r.size.y * 0.6), U, U, Color("#f5c84c"))
		"castle":
			for j in 4:
				_dot(ci, Vector2(r.position.x, r.position.y + r.size.y * j / 4.0), w, U, Color("#e0d2e6"))
			_spr(ci, "heart", side)
			_spr(ci, "star", other + Vector2(0, 24), 2)
