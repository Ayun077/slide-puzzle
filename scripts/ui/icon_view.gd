extends Control
## 程式繪製的小圖示（手作風）：calendar（日曆紙）、blocks（木塊）、push（推動）、brush（鉛筆）、book（圖鑑本）、heart、star

const Ui = preload("res://scripts/ui/ui.gd")
const ABoardView = preload("res://scripts/ui/a_board_view.gd")

var kind := "blocks"
var text := ""   # calendar：日期數字
var sub := ""    # calendar：月份
var color := Color("#fffaf0")


func _ready() -> void:
	resized.connect(queue_redraw)


func _draw() -> void:
	var c := size * 0.5
	var u := minf(size.x, size.y)
	match kind:
		"calendar":
			_calendar(u)
		"blocks":
			var s := u * 0.42
			ABoardView.draw_block(self, Rect2(c + Vector2(-s * 1.15, -s * 0.2), Vector2(s, s)), Color("#e8735a"), 0)
			ABoardView.draw_block(self, Rect2(c + Vector2(-s * 0.1, -s * 0.55), Vector2(s, s)), Color("#f5c84c"), 1)
			ABoardView.draw_block(self, Rect2(c + Vector2(-s * 0.4, s * 0.05), Vector2(s * 0.9, s * 0.9)), Color("#3fa34d"), 3)
		"push":
			var s := u * 0.4
			ABoardView.draw_block(self, Rect2(c + Vector2(-s * 1.6, -s * 0.5), Vector2(s, s)), Color("#fff9ee"), 1)
			ABoardView.draw_block(self, Rect2(c + Vector2(-s * 0.5, -s * 0.5), Vector2(s, s)), Color("#e8735a"), 1)
			ABoardView.draw_block(self, Rect2(c + Vector2(s * 0.6, -s * 0.5), Vector2(s, s)), Color("#6baed6"), 1)
		"brush":
			# 鉛筆斜放＋畫出來的三個像素
			var a := c + Vector2(-u * 0.32, u * 0.28)
			var b := c + Vector2(u * 0.22, -u * 0.26)
			draw_line(a, b, Color("#f5c84c"), u * 0.16, true)
			draw_line(b, b + (b - a).normalized() * u * 0.08, Color("#e89ab8"), u * 0.16, true)
			var tip := a - (b - a).normalized() * u * 0.12
			draw_colored_polygon(PackedVector2Array([tip, a + Vector2(-u * 0.06, -u * 0.06), a + Vector2(u * 0.06, u * 0.06)]), Color("#ecd3a4"))
			for k in 3:
				draw_rect(Rect2(c + Vector2(u * 0.05 + k * u * 0.13, u * 0.2), Vector2(u * 0.11, u * 0.11)), [Color("#e8735a"), Color("#3fa34d"), Color("#6baed6")][k])
		"book":
			var w := u * 0.42
			var h := u * 0.6
			var top := c.y - h * 0.5
			draw_colored_polygon(PackedVector2Array([Vector2(c.x - w, top + 6), Vector2(c.x, top + 12), Vector2(c.x, top + h + 6), Vector2(c.x - w, top + h)]), Color("#fffaf0"))
			draw_colored_polygon(PackedVector2Array([Vector2(c.x + w, top + 6), Vector2(c.x, top + 12), Vector2(c.x, top + h + 6), Vector2(c.x + w, top + h)]), Color("#fff3dc"))
			draw_line(Vector2(c.x, top + 12), Vector2(c.x, top + h + 6), Color(0.4, 0.26, 0.12, 0.5), 3)
			var px := u * 0.08
			var cols := [Color("#e8735a"), Color("#e8735a"), Color("#3fa34d"), Color("#e8735a")]
			for k in 4:
				draw_rect(Rect2(Vector2(c.x - w * 0.75 + (k % 2) * px, top + h * 0.35 + (k / 2) * px), Vector2(px, px)), cols[k])
			for k in 3:
				draw_line(Vector2(c.x + w * 0.2, top + h * (0.35 + k * 0.15)), Vector2(c.x + w * 0.8, top + h * (0.35 + k * 0.15)), Color(0.4, 0.26, 0.12, 0.35), 3)
		"house":
			var s := u * 0.5
			draw_colored_polygon(PackedVector2Array([c + Vector2(-s, -s * 0.1), c + Vector2(0, -s * 0.9), c + Vector2(s, -s * 0.1)]), Color("#e8735a"))
			draw_rect(Rect2(c + Vector2(-s * 0.75, -s * 0.1), Vector2(s * 1.5, s * 0.95)), Color("#fff3dc"))
			draw_rect(Rect2(c + Vector2(-s * 0.2, s * 0.3), Vector2(s * 0.4, s * 0.55)), Color("#8b5a3c"))
			draw_rect(Rect2(c + Vector2(s * 0.3, s * 0.05), Vector2(s * 0.3, s * 0.3)), Color("#8fd3f4"))
		"trophy":
			var s := u * 0.45
			draw_colored_polygon(PackedVector2Array([c + Vector2(-s * 0.7, -s * 0.9), c + Vector2(s * 0.7, -s * 0.9), c + Vector2(s * 0.45, s * 0.1), c + Vector2(-s * 0.45, s * 0.1)]), Color("#f5c84c"))
			draw_arc(c + Vector2(-s * 0.7, -s * 0.5), s * 0.3, PI * 0.5, PI * 1.5, 10, Color("#f5c84c"), 5)
			draw_arc(c + Vector2(s * 0.7, -s * 0.5), s * 0.3, -PI * 0.5, PI * 0.5, 10, Color("#f5c84c"), 5)
			draw_rect(Rect2(c + Vector2(-s * 0.12, s * 0.1), Vector2(s * 0.24, s * 0.4)), Color("#c9a227"))
			draw_rect(Rect2(c + Vector2(-s * 0.5, s * 0.5), Vector2(s, s * 0.25)), Color("#8b5a3c"))
		"coin":
			draw_circle(c, u * 0.45, Color("#c9a227"))
			draw_circle(c, u * 0.36, Color("#f5c84c"))
			draw_rect(Rect2(c + Vector2(-u * 0.06, -u * 0.2), Vector2(u * 0.12, u * 0.4)), Color("#c9a227"))
		"sticker":
			# 波浪邊的圓形貼紙＋中間的字
			var pts := PackedVector2Array()
			for k in 36:
				var a := k * TAU / 36
				var rr := u * (0.44 if k % 2 == 0 else 0.4)
				pts.append(c + Vector2(cos(a), sin(a)) * rr)
			draw_colored_polygon(pts, Color("#fffaf0"))
			draw_circle(c, u * 0.34, color)
			draw_circle(c, u * 0.34, color.darkened(0.25), false, 3.0)
			var fs := int(u * (0.36 if text.length() <= 1 else 0.28))
			draw_string(Ui.font(), Vector2(0, c.y + fs * 0.36), text, HORIZONTAL_ALIGNMENT_CENTER, size.x, fs, Color("#fffaf0"))
		"heart":
			_heart(c, u * 0.45, color)
		"star":
			_star(c, u * 0.45, color)


func _calendar(u: float) -> void:
	var r := Rect2((size - Vector2(u * 0.9, u)) * 0.5, Vector2(u * 0.9, u))
	var paper := StyleBoxFlat.new()
	paper.bg_color = Color("#fffdf7")
	paper.set_corner_radius_all(18)
	paper.border_color = Ui.LINE
	paper.set_border_width_all(3)
	paper.shadow_color = Color(0.3, 0.18, 0.06, 0.18)
	paper.shadow_size = 6
	paper.shadow_offset = Vector2(0, 4)
	draw_style_box(paper, r)
	var band := StyleBoxFlat.new()
	band.bg_color = Ui.DANGER
	band.corner_radius_top_left = 18
	band.corner_radius_top_right = 18
	draw_style_box(band, Rect2(r.position, Vector2(r.size.x, r.size.y * 0.28)))
	var f := Ui.font()
	draw_string(f, Vector2(r.position.x, r.position.y + r.size.y * 0.21), sub, HORIZONTAL_ALIGNMENT_CENTER, r.size.x, int(u * 0.15), Color("#fffaf0"))
	draw_string(f, Vector2(r.position.x, r.position.y + r.size.y * 0.82), text, HORIZONTAL_ALIGNMENT_CENTER, r.size.x, int(u * 0.42), Ui.TEXT)
	# 兩個掛環
	for k in [0.3, 0.7]:
		draw_circle(Vector2(r.position.x + r.size.x * k, r.position.y + 4), u * 0.035, Ui.WOOD_DARK)


func _heart(c: Vector2, r: float, col: Color) -> void:
	draw_circle(c + Vector2(-r * 0.5, -r * 0.2), r * 0.55, col)
	draw_circle(c + Vector2(r * 0.5, -r * 0.2), r * 0.55, col)
	draw_colored_polygon(PackedVector2Array([c + Vector2(-r * 1.02, 0), c + Vector2(r * 1.02, 0), c + Vector2(0, r * 1.05)]), col)


func _star(c: Vector2, r: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for k in 10:
		var a := -PI / 2 + k * PI / 5
		pts.append(c + Vector2(cos(a), sin(a)) * (r if k % 2 == 0 else r * 0.45))
	draw_colored_polygon(pts, col)
