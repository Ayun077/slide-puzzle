extends RefCounted
## 訊息視窗的木牌（2026-12-26 開發者：「接著改其他訊息視窗」）：木片屋簷、木板，內容寫在釘上去的紙上。
## 跟主頁木牌、見面禮的木架同一套。Ui.overlay 開的視窗全部走這裡。

const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Ground = preload("res://scripts/ui/home_ground.gd")
const U := 4
const INK := Color("#3a2414")
static var _roof := {}


## 在內容後面畫木板；標題直接寫在木板上，按鍵以外的內容墊一張紙
static func dress(panel: PanelContainer, v: VBoxContainer) -> void:
	panel.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	panel.draw.connect(func() -> void: _paint(panel, v))
	v.sort_children.connect(panel.queue_redraw)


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


static func _paint(p: PanelContainer, v: VBoxContainer) -> void:
	var w := ceilf(p.size.x / U) * U
	var h := ceilf(p.size.y / U) * U
	var board := Rect2(0, 7 * U, w, h - 7 * U)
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
	var cells := int(w / U) + 10
	if not _roof.has(cells):
		var img := Image.create(cells + 2, 14, false, Image.FORMAT_RGBA8)
		Ground._eave(img, 1, 1, cells, false)
		_roof[cells] = ImageTexture.create_from_image(img)
	p.draw_texture_rect(_roof[cells], Rect2(-6 * U, -2 * U, (cells + 2) * U, 14 * U), false)
