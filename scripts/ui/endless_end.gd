extends "res://scripts/ui/level_bg.gd"
## 無限模式結束的滿版場景（2026-12-30 開發者：「整個遊戲都用這個面板其實很敷衍」）：
## 這一局的積木一排排疊起來，分數越高塔越高，人站在塔頂；沒破紀錄時，塔旁的旗子插在本週最佳的高度。

const WinCard = preload("res://scripts/ui/win_card.gd")
const CX := 58  # 塔的中心（格）

var _base_y := 0
var _up := 0.0  # 疊到第幾排


## info：title、score（這局）、best（本週最佳）、record（有沒有破）、twist；big、small＝按鍵 [字, 動作]
func make(g: Control, info: Dictionary, big: Array, small: Array) -> Control:
	var ins := Ui.safe_insets(g)
	W = ceili(g.size.x / U)
	H = ceili(g.size.y / U)
	_oy = ceili(ins.x / U)
	_base_y = H - ceili(ins.y / U) - 72
	var root := Control.new()
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_STOP
	root.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	g.add_child(root)
	var warm := String(info["twist"]) == "fever"
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_meadow(img, warm)
	_layer(root, img, Vector2.ZERO)
	# 標題寫在兩條繩子吊著的木板上
	var tl := _say(root, String(info["title"]), 44, Rect2(0, (_oy + 13) * U, g.size.x, 72), INK, false)
	var tw := mini(W - 16, ceili(tl.get_theme_font("font").get_string_size(tl.text, HORIZONTAL_ALIGNMENT_LEFT, -1, tl.get_theme_font_size("font_size")).x / U) + 20)
	var bd := Image.create(tw + 4, _oy + 34, false, Image.FORMAT_RGBA8)
	for x: int in [12, tw - 12]:
		_r(bd, x, 0, 2, _oy + 13, Color("#7d5530"))
	_slab(bd, 0, _oy + 11, tw, 21, false)
	root.move_child(_layer(root, bd, Vector2(floorf((W - tw) * 0.5), 0) * U), 1)
	var y := _oy + 36
	if info["record"]:
		var md := WinCard.medal_box()
		md.position = Vector2(0, y * U)
		md.size = Vector2(g.size.x, 78)
		root.add_child(md)
		y += 20
	_say(root, Scoring.comma(int(info["score"])), 96, Rect2(0, y * U, g.size.x, 104), INK)
	# 塔最高只到分數下面，留人站的位置
	var room := maxi(4, (_base_y - y - 26 - 36) / TB)
	var n := mini(_floors(int(info["score"])), room)
	if not info["record"]:
		var bn := mini(_floors(int(info["best"])), room)
		n = clampi(n, 1, maxi(1, bn - 1))
		_mark(root, bn, String(info["best_text"]))
	_pile(root, n)
	var plate := VBoxContainer.new()
	plate.add_theme_constant_override("separation", 16)
	plate.position = Vector2((g.size.x - 540) * 0.5, (_base_y + 14) * U)
	plate.size = Vector2(540, 0)
	root.add_child(plate)
	var b := Ui.button(String(big[0]), Vector2(540, 96), Ui.ACCENT)
	load("res://scripts/ui/sign_board.gd").key(b, Ui.ACCENT)
	b.pressed.connect(big[1])
	plate.add_child(b)
	plate.add_child(WinCard.key_row(small, 540.0))
	root.modulate.a = 0.0
	root.create_tween().tween_property(root, "modulate:a", 1.0, 0.25)
	return root


func _floors(score: int) -> int:
	return 2 + int(sqrt(float(score)) / 7.0)


func _layer(root: Control, img: Image, at: Vector2) -> TextureRect:
	var t := TextureRect.new()
	t.texture = ImageTexture.create_from_image(img)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.position = at
	t.size = Vector2(img.get_size()) * U
	root.add_child(t)
	return t


## 直接寫在風景上的字描奶油色邊；太長就縮小
func _say(root: Control, s: String, fs: int, r: Rect2, c: Color, edge := true) -> Label:
	var l := Ui.label(s, fs, c)
	var f := l.get_theme_font("font")
	while fs > 18 and f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > r.size.x - 32.0:
		fs -= 2
	l.add_theme_font_size_override("font_size", fs)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if edge:
		l.add_theme_color_override("font_outline_color", PixelUi.CREAM)
		l.add_theme_constant_override("outline_size", 12 if fs > 40 else 8)
	root.add_child(l)
	l.position = r.position
	l.size = r.size
	return l


func _meadow(img: Image, warm: bool) -> void:
	var hz := _base_y - 14
	_sky(img, 0, hz, Color("#5a5f9c") if warm else Color("#7fc4ec"), Color("#f6b48a") if warm else Color("#e6f5fa"))
	for q: Array in [[150, 98], [22, 112], [132, 146], [18, 160]]:
		_cloud(img, int(q[0]), _oy + int(q[1]), Color("#ffd9c0") if warm else Color("#ffffff"))
	_hills(img, hz - 16, 9.0, 0.04, 0.6, hz + 4, Color("#a07a6a") if warm else Color("#b4d6a6"))
	_hills(img, hz - 7, 6.0, 0.06, 2.4, hz + 4, Color("#8f7a5a") if warm else Color("#9fc98a"))
	_ground(img, hz, Color("#7f9a5a") if warm else Color("#86b862"), 13)
	for t: Array in [[10, 4], [24, 1], [W - 10, 5], [W - 28, 1], [W - 44, 3]]:
		_pine(img, int(t[0]), hz + int(t[1]), false)
	_r(img, CX - TB * 2 - 5, _base_y - 1, TB * 4 + 12, 4, Color("#6c9a4c") if not warm else Color("#64803f"))


## 積木從地上一排排疊到第 n 排，人跟著往上
func _pile(root: Control, n: int) -> void:
	var img := Image.create(TB * 4 + 5, n * TB + 1, false, Image.FORMAT_RGBA8)
	_stack(img, 2, n * TB, n)
	var tex := ImageTexture.create_from_image(img)
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	c.position = Vector2(CX - TB * 2 - 2, _base_y) * U
	root.add_child(c)
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	c.draw.connect(func() -> void:
		var k := floori(_up)
		if k > 0:
			var h := k * TB + 1
			c.draw_texture_rect_region(tex, Rect2(0, -k * TB * U, img.get_width() * U, h * U), Rect2(0, img.get_height() - h, img.get_width(), h))
		c.draw_set_transform(Vector2((TB * 2 + 2) * U, (-k * TB + 1) * U))
		Critters.person(c, Vector2.ZERO, 30.0, 0.0, 1.0, false, false, who)
		c.draw_set_transform(Vector2.ZERO))
	var t := c.create_tween()
	t.tween_method(func(v: float) -> void:
		_up = v
		c.queue_redraw(), 0.0, float(n), 0.09 * n).set_delay(0.3)
	c.set_meta("rows", n)


## 本週最佳：一支旗子插在那個高度，字寫在旗子下面
func _mark(root: Control, rows: int, text: String) -> void:
	var x := CX + TB * 2 + 14
	var y := _base_y - rows * TB
	var img := Image.create(28, _base_y - y + 4, false, Image.FORMAT_RGBA8)
	_r(img, 0, 0, 4, _base_y - y + 4, INK)
	_r(img, 1, 1, 2, _base_y - y + 2, Color("#c98d55"))
	for k in 6:
		_r(img, 4, 1 + k, 22 - k * 2, 1, Color("#e5484d"))
		_r(img, 4, 12 - k, 22 - k * 2, 1, Color("#c23b35"))
	_layer(root, img, Vector2(x, y) * U).set_meta("flag", rows)
	# 字掛在旗桿旁的紙籤上，後面是樹也看得清楚
	var l := _say(root, text, 26, Rect2((x + 4) * U, (y + 16) * U, (W - x - 6) * U, 44), INK, false)
	l.add_theme_stylebox_override("normal", PixelUi.box(PixelUi.CREAM, "plain", 0))
	l.size.x = minf(l.size.x, l.get_theme_font("font").get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, l.get_theme_font_size("font_size")).x + 28.0)
