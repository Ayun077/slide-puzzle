extends RefCounted
## 過關畫面的小零件（2026-12-26 開發者：「過關畫面，東西太多太擠」）

const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const U := 6
## 完美過關：掛在圖的右上角的金牌，取代原本那一行字
const MEDAL := [
	"kRRRkLRRRRk",
	"kRRRkLRRRRk",
	".kRRRkLRRk.",
	"..kRRRkLk..",
	"...kkkkk...",
	"..kkGGGkk..",
	".kGGLLLGGk.",
	".kGLLWLLGk.",
	"kGLWWWWWLGk",
	"kGLLWWWLLGk",
	"kGLWWLWWLDk",
	".kGLLLLLDk.",
	".kGGLLLDDk.",
	"..kkDDDkk..",
	"....kkk....",
]
const PAL := {"R": "#d9483b", "W": "#fff8e0", "G": "#e0a52e", "L": "#f5c84c", "D": "#b87d1e", "k": "#3a2414"}


## 把金牌掛上去，晚一點才掉下來晃一下
static func hang_medal(pic: Control, delay: float = 1.6) -> void:
	var m := Control.new()
	m.custom_minimum_size = Vector2(11, 15) * U
	m.size = m.custom_minimum_size
	m.mouse_filter = Control.MOUSE_FILTER_IGNORE
	m.draw.connect(func() -> void:
		for y in MEDAL.size():
			for x in String(MEDAL[y]).length():
				var ch := String(MEDAL[y])[x]
				if ch != ".":
					m.draw_rect(Rect2(x * U, y * U, U, U), Color(String(PAL[ch]))))
	pic.add_child(m)
	m.position = Vector2(pic.custom_minimum_size.x - 2 * U, -2 * U)
	m.pivot_offset = Vector2(5.5 * U, 0)
	m.scale = Vector2.ZERO
	var tw := m.create_tween()
	tw.tween_property(m, "scale", Vector2.ONE, 0.3).set_delay(delay).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	for a: float in [0.22, -0.14, 0.0]:
		tw.tween_property(m, "rotation", a, 0.12)


## 次要的事排成一排小木片。字太長（外文）就縮小，最小 18
static func key_row(specs: Array, width: float) -> HBoxContainer:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	row.set_meta("sign_key", true)
	var w := (width - 12.0 * (specs.size() - 1)) / specs.size()
	for sp: Array in specs:
		var b: Button = load("res://scripts/ui/ui.gd").button(String(sp[0]), Vector2(w, 72))
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if PixelUi.on():
			PixelUi.key(b, Color("#f3d9ae"), "plain")
		var fs := 26
		while fs > 18 and b.get_theme_font("font").get_string_size(b.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > w - 24.0:
			fs -= 2
		b.add_theme_font_size_override("font_size", fs)
		b.pressed.connect(sp[1])
		b.set_meta("sign_key", true)
		row.add_child(b)
	return row


## 沒有圖可以掛的時候：金牌自己一格，放在分數上面（無限模式破紀錄，2026-12-27）
static func medal_box() -> Control:
	var c := CenterContainer.new()
	var hook := Control.new()
	hook.custom_minimum_size = Vector2(11, 13) * U
	c.add_child(hook)
	hang_medal(hook, 0.5)
	(hook.get_child(0) as Control).position.x = 0
	return c


## 拿到多少：圖示＋大數字（coin 金幣、stamp 祭典章）
static func reward(icon: String, text: String) -> HBoxContainer:
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 10)
	var ic := TextureRect.new()
	ic.texture = PixelUi.icon_scaled(icon, 40)
	ic.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	ic.stretch_mode = TextureRect.STRETCH_KEEP_CENTERED
	row.add_child(ic)
	row.add_child(load("res://scripts/ui/ui.gd").label(text, 38, Color("#b8860b")))
	return row
