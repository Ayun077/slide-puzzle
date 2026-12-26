extends RefCounted
## 訊息視窗的木牌（2026-12-26 開發者：「接著改其他訊息視窗」）：木片屋簷、木板，內容寫在釘上去的紙上。
## Ui.overlay 開的視窗全部走這裡。2026-12-26 開發者：「不要全部都用同一個視窗」「房內的視窗怎麼會有屋頂」→ 照用途分：
## roof 有屋簷的木牌（戶外、過關失敗）／hang 繩子掛的木板（屋裡、設定、確認）／note 筆記紙（說明、信）／tag 吊牌（買東西）

const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Ground = preload("res://scripts/ui/home_ground.gd")
const U := 4
const INK := Color("#3a2414")
const TOP := {"roof": 68, "hang": 44, "note": 72, "tag": 84}
static var _roof := {}
static var _next := ""


## 下一個視窗用哪一種；沒指定就看場景
static func use(kind: String) -> void:
	_next = kind


static func take(parent: Node) -> String:
	var k := _next
	_next = ""
	if k != "":
		return k
	if not "_home_scene" in parent:  # 關卡裡
		return "roof"
	var sc: Variant = parent.get("_home_scene")
	return "roof" if is_instance_valid(sc) and not (sc as Node).has_meta("indoor") else "hang"


## 在內容後面畫木板；標題直接寫在木板上，按鍵以外的內容墊一張紙
static func dress(panel: PanelContainer, v: VBoxContainer, kind: String = "roof") -> void:
	panel.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	panel.draw.connect(_draw_kind.bind(panel, v, kind))
	v.sort_children.connect(panel.queue_redraw)


static func _draw_kind(panel: PanelContainer, v: VBoxContainer, kind: String) -> void:
	if kind == "note":
		_paint_note(panel)
	elif kind == "tag":
		_paint_tag(panel)
	else:
		_paint(panel, v, kind == "roof")


static func key(b: Button, face: Color) -> void:
	var plain := face.get_luminance() > 0.85
	PixelUi.key(b, Color("#f3d9ae") if plain else face, "plain")
	if not plain:
		b.add_theme_color_override("font_outline_color", INK)
		b.add_theme_constant_override("outline_size", 8)
		for cn in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
			b.add_theme_color_override(cn, Color("#fff8e8"))


## 四角切掉一點的方塊
static func _slab(ci: CanvasItem, r: Rect2, c: Color) -> void:
	ci.draw_rect(Rect2(r.position + Vector2(2 * U, 0), r.size - Vector2(4 * U, 0)), c)
	ci.draw_rect(Rect2(r.position + Vector2(U, U), r.size - Vector2(2 * U, 2 * U)), c)
	ci.draw_rect(Rect2(r.position + Vector2(0, 2 * U), r.size - Vector2(0, 4 * U)), c)


static func _slab_pin(ci: CanvasItem, at: Vector2) -> void:
	for e: Array in [[1, 0, 2, 4, "#c23b35"], [0, 1, 4, 2, "#c23b35"], [1, 1, 1, 1, "#f79a94"], [1, 3, 2, 1, "#8f2a2a"]]:
		ci.draw_rect(Rect2(at + Vector2(int(e[0]), int(e[1])) * U, Vector2(int(e[2]), int(e[3])) * U), Color(String(e[4])))


static func _snap(r: Rect2) -> Rect2:
	var a := (r.position / U).floor() * U
	return Rect2(a, ((r.end - a) / U).ceil() * U)


## 線圈筆記本的一頁
static func _paint_note(p: PanelContainer) -> void:
	var w := ceilf(p.size.x / U) * U
	var h := ceilf(p.size.y / U) * U
	p.draw_rect(Rect2(2 * U, 4 * U, w, h - 2 * U), Color(0.2, 0.12, 0.05, 0.35))
	p.draw_rect(Rect2(-U, 2 * U, w + 2 * U, h - U), INK)
	p.draw_rect(Rect2(0, 3 * U, w, h - 3 * U), Color("#fffaf0"))
	var y := 27.0 * U
	while y < h - 6 * U:
		p.draw_rect(Rect2(0, y, w, U), Color("#e3ecf2"))
		y += 9 * U
	p.draw_rect(Rect2(5 * U, 3 * U, U, h - 3 * U), Color("#f2b8b0"))
	for i in 5:  # 右下角摺起來
		p.draw_rect(Rect2(w - (6 - i) * U, h - (i + 1) * U, (6 - i) * U + U, U), Color("#e6d8b8") if i > 0 else INK)
	var x := 5.0 * U
	while x < w - 5 * U:  # 線圈
		p.draw_rect(Rect2(x - U, 6 * U, 4 * U, 3 * U), Color("#5a4632"))
		p.draw_rect(Rect2(x, -2 * U, 2 * U, 10 * U), INK)
		p.draw_rect(Rect2(x, -U, U, 8 * U), Color("#c9ced6"))
		x += 9 * U


## 紙吊牌：上面兩角斜切、一個洞、一條繩子
static func _paint_tag(p: PanelContainer) -> void:
	var w := int(ceilf(p.size.x / U))
	var h := int(ceilf(p.size.y / U))
	var cut := 14
	for grow: int in [1, 0]:
		var c := INK if grow == 1 else Color("#dcb47c")
		for i in cut:
			p.draw_rect(Rect2((cut - i - grow) * U, (i - grow) * U, (w - (cut - i) * 2 + grow * 2) * U, U * (1 + grow)), c)
		p.draw_rect(Rect2(-grow * U, cut * U, (w + grow * 2) * U, (h - cut + grow) * U), c)
	p.draw_rect(Rect2(0, (h - 2) * U, w * U, 2 * U), Color("#b98a50"))
	for q: Array in [[4, cut + 2, w - 8, 1], [4, h - 6, w - 8, 1], [4, cut + 2, 1, h - cut - 8], [w - 5, cut + 2, 1, h - cut - 7]]:  # 壓線
		p.draw_rect(Rect2(int(q[0]) * U, int(q[1]) * U, int(q[2]) * U, int(q[3]) * U), Color("#c79a5e"))
	var cx := w / 2
	for d: Array in [[6, "#f3e3c0"], [4, "#3a2414"]]:  # 洞和補強圈
		var r := int(d[0])
		for y in range(-r, r + 1):
			var half := int(sqrt(float(r * r - y * y)))
			p.draw_rect(Rect2((cx - half) * U, (8 + y) * U, (half * 2 + 1) * U, U), Color(String(d[1])))
	for i in 24:  # 繩子
		var sx := cx + int(round(sin(i * 0.35) * 1.5))
		p.draw_rect(Rect2((sx - 1) * U, (8 - i) * U, 3 * U, U), INK)
		p.draw_rect(Rect2(sx * U, (8 - i) * U, U, U), Color("#f0e2c0"))


## 牆上的釘子垂下兩條繩子
static func _rope(p: PanelContainer, w: float) -> void:
	var cx := floorf(w / 2.0 / U)
	var span := cx - 14.0
	for i in 22:
		var dx := floorf(span * float(i) / 22.0)
		var wide := ceilf(span / 22.0) + 1.0
		for s: float in [-1.0, 1.0]:
			var x := cx + (dx if s > 0 else -dx - wide)
			p.draw_rect(Rect2(x * U, (i - 21) * U, wide * U, 3 * U), INK)
			p.draw_rect(Rect2(x * U, (i - 20) * U, wide * U, U), Color("#e8d3a0"))
	p.draw_rect(Rect2((cx - 2) * U, -23 * U, 5 * U, 5 * U), INK)
	p.draw_rect(Rect2((cx - 1) * U, -22 * U, 3 * U, 3 * U), Color("#c9ced6"))


static func _paint(p: PanelContainer, v: VBoxContainer, roof: bool = true) -> void:
	var w := ceilf(p.size.x / U) * U
	var h := ceilf(p.size.y / U) * U
	var top := 7 * U if roof else 0
	var board := Rect2(0, top, w, h - top)
	if not roof:
		_rope(p, w)
	_slab(p, board.grow(U), INK)
	_slab(p, board, Color("#e3b077"))
	p.draw_rect(Rect2(2 * U, h - 3 * U, w - 4 * U, 2 * U), Color("#bd8450"))
	p.draw_rect(Rect2(2 * U, h - U, w - 4 * U, U), Color("#bd8450"))
	var y := board.position.y + 11 * U
	var k := 0
	while y < h - 5 * U:  # 淡淡的木紋
		for i in 4:
			var f := fposmod(sin(float(k * 7 + i * 13)) * 91.7, 1.0)
			if f > 0.35:
				p.draw_rect(Rect2(floorf((i + f * 0.5) * w / 4.0 / U) * U, y, minf(floorf(f * 26.0) * U, w - 2 * U - floorf((i + f * 0.5) * w / 4.0 / U) * U), U), Color("#d9a368"))
		y += 9 * U
		k += 1
	var paper := Rect2()
	for i in range(1, v.get_child_count()):
		var c := v.get_child(i) as Control
		if c == null or not c.visible or c.has_meta("sign_key"):
			continue
		var r := Rect2(v.position + c.position, c.size)
		paper = r if paper.size == Vector2.ZERO else paper.merge(r)
	if paper.size != Vector2.ZERO:
		paper = _snap(Rect2(5 * U, paper.position.y - 3 * U, w - 10 * U, paper.size.y + 6 * U))
		p.draw_rect(Rect2(paper.position + Vector2(0, U), paper.size + Vector2(U, U)), Color("#bd8450"))
		p.draw_rect(paper, Color("#fffaf0"))
		p.draw_rect(Rect2(paper.position.x, paper.end.y - U, paper.size.x, U), Color("#e6d8b8"))
		for x: float in [paper.position.x + 2 * U, paper.end.x - 4 * U]:  # 圖釘
			_slab_pin(p, Vector2(x - U, paper.position.y - U))
	if not roof:  # 深色木框
		for q: Rect2 in [Rect2(2 * U, U, w - 4 * U, 2 * U), Rect2(U, 2 * U, 2 * U, h - 4 * U), Rect2(w - 3 * U, 2 * U, 2 * U, h - 4 * U), Rect2(2 * U, h - 3 * U, w - 4 * U, 2 * U)]:
			p.draw_rect(q, Color("#a8703f"))
		for x: float in [4 * U, w - 6 * U]:  # 穿繩的洞
			p.draw_rect(Rect2(x + 6 * U * (1 if x < w / 2 else -1), 0, 2 * U, 3 * U), INK)
		return
	var cells := int(w / U) + 10
	if not _roof.has(cells):
		var img := Image.create(cells + 2, 14, false, Image.FORMAT_RGBA8)
		Ground._eave(img, 1, 1, cells, false)
		_roof[cells] = ImageTexture.create_from_image(img)
	p.draw_texture_rect(_roof[cells], Rect2(-6 * U, -2 * U, (cells + 2) * U, 14 * U), false)
