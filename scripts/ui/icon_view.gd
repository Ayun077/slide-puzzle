extends Control
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 程式繪製的小圖示（手作風）：calendar（日曆紙）、blocks（木塊）、push（推動）、brush（鉛筆）、book（圖鑑本）、heart、star

const Ui = preload("res://scripts/ui/ui.gd")
const ABoardView = preload("res://scripts/ui/a_board_view.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")

var kind := "blocks"
var text := ""   # calendar：日期數字
var sub := ""    # calendar：月份
var color := Color("#fffaf0")


func _ready() -> void:
	resized.connect(queue_redraw)
	if PixelUi.on():
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


func _draw() -> void:
	if PixelUi.on():
		# 像素介面（--pixel）：日曆紙和主頁用到的圖示改畫像素版
		if kind == "calendar":
			PixelUi.draw_calendar(self, Rect2(Vector2.ZERO, size), sub, text)
			return
		# 方塊圖示放很大時改畫真的方塊：16 格的小圖硬放大，外框會粗到 11 像素（2026-12-28）
		if PixelUi.has_icon(kind) and not (kind == "blocks" and minf(size.x, size.y) >= 128.0):
			PixelUi.draw_icon(self, kind, Rect2(Vector2.ZERO, size))
			return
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
			draw_line(a, b, Color("#f5c84c"), u * 0.16, false)
			draw_line(b, b + (b - a).normalized() * u * 0.08, Color("#e89ab8"), u * 0.16, false)
			var tip := a - (b - a).normalized() * u * 0.12
			AADraw.poly(self,PackedVector2Array([tip, a + Vector2(-u * 0.06, -u * 0.06), a + Vector2(u * 0.06, u * 0.06)]), Color("#ecd3a4"))
			for k in 3:
				draw_rect(Rect2(c + Vector2(u * 0.05 + k * u * 0.13, u * 0.2), Vector2(u * 0.11, u * 0.11)), [Color("#e8735a"), Color("#3fa34d"), Color("#6baed6")][k])
		"book":
			var w := u * 0.42
			var h := u * 0.6
			var top := c.y - h * 0.5
			AADraw.poly(self,PackedVector2Array([Vector2(c.x - w, top + 6), Vector2(c.x, top + 12), Vector2(c.x, top + h + 6), Vector2(c.x - w, top + h)]), Color("#fffaf0"))
			AADraw.poly(self,PackedVector2Array([Vector2(c.x + w, top + 6), Vector2(c.x, top + 12), Vector2(c.x, top + h + 6), Vector2(c.x + w, top + h)]), Color("#fff3dc"))
			draw_line(Vector2(c.x, top + 12), Vector2(c.x, top + h + 6), Color(0.4, 0.26, 0.12, 0.5), 3, false)
			var px := u * 0.08
			var cols := [Color("#e8735a"), Color("#e8735a"), Color("#3fa34d"), Color("#e8735a")]
			for k in 4:
				draw_rect(Rect2(Vector2(c.x - w * 0.75 + (k % 2) * px, top + h * 0.35 + (k / 2) * px), Vector2(px, px)), cols[k])
			for k in 3:
				draw_line(Vector2(c.x + w * 0.2, top + h * (0.35 + k * 0.15)), Vector2(c.x + w * 0.8, top + h * (0.35 + k * 0.15)), Color(0.4, 0.26, 0.12, 0.35), 3, false)
		"house":
			var s := u * 0.5
			AADraw.poly(self,PackedVector2Array([c + Vector2(-s, -s * 0.1), c + Vector2(0, -s * 0.9), c + Vector2(s, -s * 0.1)]), Color("#e8735a"))
			draw_rect(Rect2(c + Vector2(-s * 0.75, -s * 0.1), Vector2(s * 1.5, s * 0.95)), Color("#fff3dc"))
			draw_rect(Rect2(c + Vector2(-s * 0.2, s * 0.3), Vector2(s * 0.4, s * 0.55)), Color("#8b5a3c"))
			draw_rect(Rect2(c + Vector2(s * 0.3, s * 0.05), Vector2(s * 0.3, s * 0.3)), Color("#8fd3f4"))
		"trophy":
			var s := u * 0.45
			AADraw.poly(self,PackedVector2Array([c + Vector2(-s * 0.7, -s * 0.9), c + Vector2(s * 0.7, -s * 0.9), c + Vector2(s * 0.45, s * 0.1), c + Vector2(-s * 0.45, s * 0.1)]), Color("#f5c84c"))
			draw_arc(c + Vector2(-s * 0.7, -s * 0.5), s * 0.3, PI * 0.5, PI * 1.5, 10, Color("#f5c84c"), 5, false)
			draw_arc(c + Vector2(s * 0.7, -s * 0.5), s * 0.3, -PI * 0.5, PI * 0.5, 10, Color("#f5c84c"), 5, false)
			draw_rect(Rect2(c + Vector2(-s * 0.12, s * 0.1), Vector2(s * 0.24, s * 0.4)), Color("#c9a227"))
			draw_rect(Rect2(c + Vector2(-s * 0.5, s * 0.5), Vector2(s, s * 0.25)), Color("#8b5a3c"))
		"tower":
			# 山與小旗子
			AADraw.poly(self,PackedVector2Array([c + Vector2(-u * 0.45, u * 0.35), c + Vector2(-u * 0.05, -u * 0.3), c + Vector2(u * 0.45, u * 0.35)]), Color("#8a929e"))
			AADraw.poly(self,PackedVector2Array([c + Vector2(-u * 0.17, -u * 0.12), c + Vector2(-u * 0.05, -u * 0.3), c + Vector2(u * 0.08, -u * 0.12)]), Color("#ffffff"))
			AADraw.poly(self,PackedVector2Array([c + Vector2(-u * 0.5, u * 0.35), c + Vector2(-u * 0.3, u * 0.05), c + Vector2(-u * 0.1, u * 0.35)]), Color("#5f9e48"))
			draw_line(c + Vector2(-u * 0.05, -u * 0.3), c + Vector2(-u * 0.05, -u * 0.52), Color("#5a3b22"), 2, false)
			AADraw.poly(self,PackedVector2Array([c + Vector2(-u * 0.05, -u * 0.52), c + Vector2(u * 0.2, -u * 0.45), c + Vector2(-u * 0.05, -u * 0.38)]), Color("#e5484d"))
		"calendar_s":
			draw_rect(Rect2(c + Vector2(-u * 0.35, -u * 0.3), Vector2(u * 0.7, u * 0.65)), Color("#fffaf0"))
			draw_rect(Rect2(c + Vector2(-u * 0.35, -u * 0.3), Vector2(u * 0.7, u * 0.2)), Color("#e5484d"))
			for k in 3:
				draw_circle(c + Vector2(-u * 0.18 + k * u * 0.18, u * 0.12), u * 0.06, [Color("#f2a7c3"), Color("#e0953a"), Color("#6f9fd0")][k], true, -1.0, false)
		"person":
			load("res://scripts/ui/critters.gd").person(self, c + Vector2(0, u * 0.48), u * 0.21, 0.0, 1.0)
		"coin":
			draw_circle(c, u * 0.45, Color("#c9a227"), true, -1.0, false)
			draw_circle(c, u * 0.36, Color("#f5c84c"), true, -1.0, false)
			draw_rect(Rect2(c + Vector2(-u * 0.06, -u * 0.2), Vector2(u * 0.12, u * 0.4)), Color("#c9a227"))
		"sticker":
			# 波浪邊的圓形貼紙＋中間的字
			var pts := PackedVector2Array()
			for k in 36:
				var a := k * TAU / 36
				var rr := u * (0.44 if k % 2 == 0 else 0.4)
				pts.append(c + Vector2(cos(a), sin(a)) * rr)
			AADraw.poly(self,pts, Color("#fffaf0"))
			draw_circle(c, u * 0.34, color, true, -1.0, false)
			draw_circle(c, u * 0.34, color.darkened(0.25), false, 3.0)
			var fs := int(u * (0.36 if text.length() <= 1 else 0.28))
			draw_string(Ui.font(), Vector2(0, c.y + fs * 0.36), text, HORIZONTAL_ALIGNMENT_CENTER, size.x, fs, Color("#fffaf0"))
		"heart":
			_heart(c, u * 0.45, color)
		"star":
			_star(c, u * 0.45, color)
		"bulb":
			_bulb(c, u)
		"undo":
			_undo(c, u)
		"slot":
			_slot(c, u)
		"noads":
			_noads(c, u)
		"bag":
			_bag(c, u)


const INK := Color("#5a3b22")


## 提示：發光的燈泡
func _bulb(c: Vector2, u: float) -> void:
	var g := c + Vector2(0, -u * 0.08)
	for k in 4:
		draw_circle(g, u * (0.46 - k * 0.04), Color(1, 0.9, 0.4, 0.08 + k * 0.03), true, -1.0, false)
	for k in 7:
		var a := -PI + k * PI / 6
		draw_line(g + Vector2(cos(a), sin(a)) * u * 0.36, g + Vector2(cos(a), sin(a)) * u * 0.46, Color("#f5c84c"), maxf(2.0, u * 0.04), false)
	draw_circle(g, u * 0.27, INK, true, -1.0, false)
	draw_circle(g, u * 0.235, Color("#ffe36e"), true, -1.0, false)
	draw_circle(g + Vector2(-u * 0.08, -u * 0.08), u * 0.07, Color(1, 1, 1, 0.8), true, -1.0, false)
	# 燈絲
	draw_polyline(PackedVector2Array([g + Vector2(-u * 0.07, u * 0.08), g + Vector2(-u * 0.03, -u * 0.02), g + Vector2(0, u * 0.06), g + Vector2(u * 0.03, -u * 0.02), g + Vector2(u * 0.07, u * 0.08)]), Color("#e8823a"), maxf(1.5, u * 0.03), false)
	# 燈座
	var base := Rect2(g + Vector2(-u * 0.13, u * 0.2), Vector2(u * 0.26, u * 0.2))
	draw_rect(base, Color("#a6adb6"))
	for k in 3:
		draw_line(Vector2(base.position.x, base.position.y + (k + 1) * base.size.y / 4), Vector2(base.end.x, base.position.y + (k + 1) * base.size.y / 4), Color("#7d848d"), maxf(1.5, u * 0.025), false)
	draw_rect(base, INK, false, maxf(1.5, u * 0.03))


## 撤銷：往回彎的箭頭
func _undo(c: Vector2, u: float) -> void:
	var r := u * 0.26
	var cc := c + Vector2(u * 0.04, u * 0.04)
	var w := maxf(4.0, u * 0.13)
	draw_arc(cc, r, -PI * 0.95, PI * 0.55, 24, INK, w + maxf(3.0, u * 0.05), false)
	draw_arc(cc, r, -PI * 0.95, PI * 0.55, 24, Color("#6baed6"), w, false)
	# 箭頭頭（在弧的起點，朝左下）
	var p := cc + Vector2(cos(-PI * 0.95), sin(-PI * 0.95)) * r
	var tri := PackedVector2Array([p + Vector2(-u * 0.2, -u * 0.02), p + Vector2(u * 0.1, -u * 0.16), p + Vector2(u * 0.06, u * 0.18)])
	var o := tri.duplicate()
	o.append(tri[0])
	AADraw.poly(self,tri, Color("#6baed6"))
	draw_polyline(o, INK, maxf(2.0, u * 0.04), false)


## 暫存區 +1：一排格子＋綠色 +1 徽章
func _slot(c: Vector2, u: float) -> void:
	var cw := u * 0.2
	var y := c.y - u * 0.02
	for k in 3:
		var r := Rect2(Vector2(c.x - u * 0.38 + k * (cw + u * 0.04), y), Vector2(cw, cw))
		draw_rect(r, Color("#f3e6cf") if k < 2 else Color("#e8735a"))
		draw_rect(r, INK, false, maxf(1.5, u * 0.03))
	var b := c + Vector2(u * 0.22, -u * 0.2)
	draw_circle(b, u * 0.2, INK, true, -1.0, false)
	draw_circle(b, u * 0.17, Color("#5baa5a"), true, -1.0, false)
	draw_line(b + Vector2(-u * 0.09, 0), b + Vector2(u * 0.09, 0), Color.WHITE, maxf(2.0, u * 0.05), false)
	draw_line(b + Vector2(0, -u * 0.09), b + Vector2(0, u * 0.09), Color.WHITE, maxf(2.0, u * 0.05), false)


## 移除廣告：小電視＋紅色禁止符號
func _noads(c: Vector2, u: float) -> void:
	var tv := Rect2(c + Vector2(-u * 0.3, -u * 0.2), Vector2(u * 0.6, u * 0.44))
	draw_line(c + Vector2(-u * 0.12, -u * 0.36), c + Vector2(0, -u * 0.2), INK, maxf(2.0, u * 0.03), false)
	draw_line(c + Vector2(u * 0.12, -u * 0.36), c + Vector2(0, -u * 0.2), INK, maxf(2.0, u * 0.03), false)
	draw_rect(tv, Color("#8e7cc3"))
	draw_rect(tv.grow(-u * 0.06), Color("#cfe6f5"))
	draw_rect(tv, INK, false, maxf(2.0, u * 0.035))
	draw_string(Ui.font(), Vector2(tv.position.x, tv.get_center().y + u * 0.07), "AD", HORIZONTAL_ALIGNMENT_CENTER, tv.size.x, int(u * 0.2), INK)
	draw_arc(c, u * 0.42, 0, TAU, 32, Color("#d9534f"), maxf(3.0, u * 0.08), false)
	draw_line(c + Vector2(-u * 0.3, -u * 0.3), c + Vector2(u * 0.3, u * 0.3), Color("#d9534f"), maxf(3.0, u * 0.08), false)


## 道具包：綁著蝴蝶結的小禮物袋
func _bag(c: Vector2, u: float) -> void:
	var body := PackedVector2Array([c + Vector2(-u * 0.32, -u * 0.12), c + Vector2(u * 0.32, -u * 0.12), c + Vector2(u * 0.38, u * 0.4), c + Vector2(-u * 0.38, u * 0.4)])
	AADraw.poly(self,body, Color("#5baa5a"))
	var o := body.duplicate()
	o.append(body[0])
	draw_polyline(o, INK, maxf(2.0, u * 0.035), false)
	draw_arc(c + Vector2(0, -u * 0.12), u * 0.16, PI, TAU, 12, INK, maxf(3.0, u * 0.05), false)
	draw_rect(Rect2(c + Vector2(-u * 0.36, u * 0.04), Vector2(u * 0.72, u * 0.1)), Color("#f5c84c"))
	draw_circle(c + Vector2(-u * 0.08, u * 0.09), u * 0.07, Color("#e8735a"), true, -1.0, false)
	draw_circle(c + Vector2(u * 0.08, u * 0.09), u * 0.07, Color("#e8735a"), true, -1.0, false)
	draw_circle(c + Vector2(0, u * 0.09), u * 0.045, Color("#c95a44"), true, -1.0, false)


func _calendar(u: float) -> void:
	var r := Rect2((size - Vector2(u * 0.9, u)) * 0.5, Vector2(u * 0.9, u))
	var paper := StyleBoxFlat.new()
	paper.anti_aliasing = false  # 像素風：不要平滑邊緣
	paper.bg_color = Color("#fffdf7")
	paper.set_corner_radius_all(18)
	paper.border_color = Ui.LINE
	paper.set_border_width_all(3)
	paper.shadow_color = Color(0.3, 0.18, 0.06, 0.18)
	paper.shadow_size = 6
	paper.shadow_offset = Vector2(0, 4)
	draw_style_box(paper, r)
	var band := StyleBoxFlat.new()
	band.anti_aliasing = false  # 像素風：不要平滑邊緣
	band.bg_color = Ui.DANGER
	band.corner_radius_top_left = 18
	band.corner_radius_top_right = 18
	draw_style_box(band, Rect2(r.position, Vector2(r.size.x, r.size.y * 0.28)))
	var f := Ui.font()
	draw_string(f, Vector2(r.position.x, r.position.y + r.size.y * 0.21), sub, HORIZONTAL_ALIGNMENT_CENTER, r.size.x, int(u * 0.15), Color("#fffaf0"))
	draw_string(f, Vector2(r.position.x, r.position.y + r.size.y * 0.82), text, HORIZONTAL_ALIGNMENT_CENTER, r.size.x, int(u * 0.42), Ui.TEXT)
	# 兩個掛環
	for k in [0.3, 0.7]:
		draw_circle(Vector2(r.position.x + r.size.x * k, r.position.y + 4), u * 0.035, Ui.WOOD_DARK, true, -1.0, false)


func _heart(c: Vector2, r: float, col: Color) -> void:
	draw_circle(c + Vector2(-r * 0.5, -r * 0.2), r * 0.55, col, true, -1.0, false)
	draw_circle(c + Vector2(r * 0.5, -r * 0.2), r * 0.55, col, true, -1.0, false)
	AADraw.poly(self,PackedVector2Array([c + Vector2(-r * 1.02, 0), c + Vector2(r * 1.02, 0), c + Vector2(0, r * 1.05)]), col)


func _star(c: Vector2, r: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for k in 10:
		var a := -PI / 2 + k * PI / 5
		pts.append(c + Vector2(cos(a), sin(a)) * (r if k % 2 == 0 else r * 0.45))
	AADraw.poly(self,pts, col)
