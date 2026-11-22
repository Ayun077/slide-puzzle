extends RefCounted
## 共用 UI：主題、配色、安全區域、常用元件（全部程式繪製，不使用外部素材）

const PALETTE: Array[Color] = [
	Color("#ef6f5e"),  # 珊瑚紅
	Color("#3fb6a8"),  # 青綠
	Color("#f4c542"),  # 金黃
	Color("#7d6bd6"),  # 紫
	Color("#5aa9e6"),  # 天藍
	Color("#8cc152"),  # 草綠
	Color("#f08ac0"),  # 粉
	Color("#b0784a"),  # 棕
]
const BG := Color("#1c2130")
const BG2 := Color("#262d40")
const PANEL := Color("#323a52")
const TEXT := Color("#f3f4f8")
const DIM := Color("#9aa3bd")
const ACCENT := Color("#ffb347")
const DANGER := Color("#ff5d6c")
const GOOD := Color("#62d39a")

static var _theme: Theme
static var _font: Font


static func font() -> Font:
	if _font == null:
		var f := SystemFont.new()
		f.font_names = PackedStringArray([
			"Noto Sans TC", "Noto Sans CJK TC", "Microsoft JhengHei", "PingFang TC",
			"Heiti TC", "Source Han Sans TC", "Droid Sans Fallback", "sans-serif",
		])
		f.font_weight = 600
		_font = f
	return _font


static func theme() -> Theme:
	if _theme:
		return _theme
	var t := Theme.new()
	t.default_font = font()
	t.default_font_size = 30
	t.set_stylebox("normal", "Button", _box(PANEL))
	t.set_stylebox("hover", "Button", _box(PANEL.lightened(0.12)))
	t.set_stylebox("pressed", "Button", _box(PANEL.darkened(0.2)))
	t.set_stylebox("disabled", "Button", _box(PANEL.darkened(0.35)))
	t.set_stylebox("focus", "Button", StyleBoxEmpty.new())
	for c in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
		t.set_color(c, "Button", TEXT)
	t.set_color("font_disabled_color", "Button", DIM)
	t.set_color("font_color", "Label", TEXT)
	_theme = t
	return t


static func _box(c: Color, radius: int = 18) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = c
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = 18
	sb.content_margin_right = 18
	sb.content_margin_top = 12
	sb.content_margin_bottom = 12
	return sb


static func button(text: String, min_size: Vector2 = Vector2(0, 84), color: Color = PANEL) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = min_size
	if color != PANEL:
		b.add_theme_stylebox_override("normal", _box(color))
		b.add_theme_stylebox_override("hover", _box(color.lightened(0.1)))
		b.add_theme_stylebox_override("pressed", _box(color.darkened(0.2)))
		b.add_theme_color_override("font_color", BG)
		b.add_theme_color_override("font_hover_color", BG)
		b.add_theme_color_override("font_pressed_color", BG)
	return b


static func label(text: String, size: int = 30, color: Color = TEXT, align: int = HORIZONTAL_ALIGNMENT_CENTER) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.horizontal_alignment = align
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	return l


## 安全區域（瀏海、底部手勢列），回傳 Vector2(上, 下) 以畫面座標計
static func safe_insets(ctrl: Control) -> Vector2:
	if not OS.has_feature("mobile"):
		return Vector2.ZERO
	var safe := DisplayServer.get_display_safe_area()
	var win := DisplayServer.window_get_size()
	if win.y <= 0 or safe.size.y <= 0:
		return Vector2.ZERO
	var scale := ctrl.get_viewport_rect().size.y / float(win.y)
	return Vector2(maxf(0.0, safe.position.y * scale), maxf(0.0, (win.y - safe.end.y) * scale))


static func background(parent: Control) -> ColorRect:
	var bg := ColorRect.new()
	bg.color = BG
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(bg)
	return bg


## 勝利 / 失敗彈窗。buttons: [[文字, Callable, 顏色], ...]
static func overlay(parent: Control, title: String, body: String, title_color: Color, buttons: Array, extra: Control = null) -> Control:
	var root := ColorRect.new()
	root.color = Color(0, 0, 0, 0.62)
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_STOP
	parent.add_child(root)
	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.add_child(center)
	var panel := PanelContainer.new()
	var pb := _box(BG2, 28)
	pb.content_margin_left = 36
	pb.content_margin_right = 36
	pb.content_margin_top = 36
	pb.content_margin_bottom = 36
	panel.add_theme_stylebox_override("panel", pb)
	panel.custom_minimum_size = Vector2(560, 0)
	center.add_child(panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 22)
	panel.add_child(v)
	v.add_child(label(title, 56, title_color))
	if extra:
		var cc := CenterContainer.new()
		cc.add_child(extra)
		v.add_child(cc)
	if body != "":
		var b := label(body, 28, DIM)
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(b)
	for spec in buttons:
		var btn := button(String(spec[0]), Vector2(0, 88), spec[2] if spec.size() > 2 else PANEL)
		btn.pressed.connect(spec[1])
		v.add_child(btn)
	root.modulate.a = 0.0
	var tw := root.create_tween()
	tw.tween_property(root, "modulate:a", 1.0, 0.2)
	return root


## 畫面中央偏上短暫顯示一行提示文字
static func toast(parent: Control, text: String, seconds: float = 2.0) -> void:
	var panel := PanelContainer.new()
	var sb := _box(Color(0.08, 0.09, 0.13, 0.92), 20)
	panel.add_theme_stylebox_override("panel", sb)
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var l := label(text, 26, TEXT)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size = Vector2(minf(560.0, parent.size.x - 80), 0)
	panel.add_child(l)
	parent.add_child(panel)
	panel.reset_size()
	panel.position = Vector2((parent.size.x - panel.size.x) * 0.5, parent.size.y * 0.32)
	var tw := panel.create_tween()
	tw.tween_interval(seconds)
	tw.tween_property(panel, "modulate:a", 0.0, 0.3)
	tw.tween_callback(panel.queue_free)


static func vibrate(ms: int) -> void:
	if OS.has_feature("mobile"):
		Input.vibrate_handheld(ms)
