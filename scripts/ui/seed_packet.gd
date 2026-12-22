extends Button
## 一包種子（像素畫的紙袋，1 格 = 4px）：上緣折起來，中間印作物，下面是名稱和要過幾關。

const Ui = preload("res://scripts/ui/ui.gd")
const PixelItems = preload("res://scripts/ui/pixel_items.gd")
const U := 4.0
const INK := Color("#3a2414")

var crop := {}
var title := ""
var band := Color("#5b9ad0")  # 袋口的顏色＝哪一區的種子
var have := 0                 # 手上有幾個，寫在右上角
var locked := false           # 還沒拿到：只看得到影子，名稱換成第幾關


func _init() -> void:
	custom_minimum_size = Vector2(0, 188)
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		add_theme_stylebox_override(st, StyleBoxEmpty.new())


func _ready() -> void:
	var l := Ui.label(title, 22, INK)
	l.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	l.offset_top = -66
	l.offset_bottom = -36
	Ui.fit_clip(l, 14)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(l)
	if have > 0:
		var n := Ui.label("×%d" % have, 20, INK, HORIZONTAL_ALIGNMENT_RIGHT)
		n.set_anchors_preset(Control.PRESET_TOP_WIDE)
		n.offset_top = 32
		n.offset_right = -12
		n.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(n)
	button_down.connect(queue_redraw)
	button_up.connect(queue_redraw)
	modulate = Color(1, 1, 1, 0.5) if disabled and not locked else Color.WHITE


func _r(x: float, y: float, w: float, h: float, c: Color) -> void:
	draw_rect(Rect2(x * U, y * U, w * U, h * U), c)


func _draw() -> void:
	var w := floorf(size.x / U)
	var h := floorf(size.y / U)
	var dy := 1.0 if button_pressed or is_pressed() else 0.0
	var top := band.lerp(Color("#b8ab94"), 0.65) if locked else band
	_r(0, 1 + dy, w, h - 2, INK)
	_r(1, dy, w - 2, h, INK)
	_r(1, 1 + dy, w - 2, h - 2, Color("#fbf0d8"))
	_r(1, 1 + dy, w - 2, 6, top)          # 折起來的袋口
	_r(1, 1 + dy, w - 2, 1, top.lightened(0.3))
	_r(1, 7 + dy, w - 2, 1, top.darkened(0.3))
	var x := 3.0
	while x < w - 3:                        # 縫線
		_r(x, 4 + dy, 2, 1, Color("#fffaf0"))
		x += 4
	_r(w - 2, 8 + dy, 1, h - 9, Color("#e2d0a8"))
	_r(1, h - 2 + dy, w - 2, 1, Color("#e2d0a8"))
	var tex := PixelItems.texture(String(crop["id"]), false)
	draw_texture_rect(tex, Rect2(floorf((w - 18) / 2.0) * U, (10 + dy) * U, 18 * U, 18 * U), false, Color(0.25, 0.18, 0.12, 0.45) if locked else Color.WHITE)
	if locked:
		return
	var need := int(crop["need"])           # 幾格 = 要過幾關
	var x0 := floorf((w - (need * 5 - 1)) / 2.0)
	for k in need:
		_r(x0 + k * 5, h - 8 + dy, 4, 3, INK)
		_r(x0 + k * 5 + 1, h - 7 + dy, 2, 1, Color("#8fd072"))
