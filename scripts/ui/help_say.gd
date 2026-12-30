extends Control
## 第一次打開某一頁：松鼠跳上牌子講一句話（2026-12-30，原本每一頁都跳同一張筆記紙，把整頁遮住）。
## 不用主角講：話是對玩家說的，而且有些頁面主角本來就站在上面。
## 不擋住頁面：點哪裡都會收掉，那一下照樣點得到下面的按鈕；想看完整說明按「？」。

const Ui = preload("res://scripts/ui/ui.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Critters = preload("res://scripts/ui/critters.gd")
const LOW := 148.0  # 牌子下緣離畫面底部多遠（讓開最下面那排分頁）
const LIFT := {"cabin": 356.0, "garden": 356.0, "store": 196.0}  # 下面的架子、分頁正好是這句話在講的東西，往上讓開

var _done: Callable
var _hold := false  # true：先看完才開始（釣魚、營火之夜），那一下不往下傳
var _more: Button
var _man: Control
var _age := 0.0


func open(menu: Control, key: String, text: String, done: Callable, more: Callable, hold: bool) -> Control:
	_done = done
	_hold = hold
	set_anchors_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	menu.add_child(self)
	var wide := minf(menu.size.x - 48.0, 660.0)
	var body := Control.new()
	body.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(body)
	var man := Control.new()
	_man = man
	man.mouse_filter = MOUSE_FILTER_IGNORE
	man.texture_filter = TEXTURE_FILTER_NEAREST
	man.draw.connect(func() -> void: Critters.draw_extra(man, "squirrel", Vector2.ZERO, 40.0, _age, 1.0, false))
	var card := Panel.new()
	card.add_theme_stylebox_override("panel", PixelUi.box(PixelUi.CREAM, "plain", 4))
	card.mouse_filter = MOUSE_FILTER_IGNORE
	body.add_child(card)
	var l := Ui.label(text, 30, PixelUi.INK)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.mouse_filter = MOUSE_FILTER_IGNORE
	card.add_child(l)
	body.add_child(man)
	l.position = Vector2(28, 16)
	l.size = Vector2(wide - 28.0 - 104.0, 10)
	var high := maxf(100.0, l.get_line_count() * l.get_line_height() + 40.0)
	l.size.y = high - 36.0
	card.size = Vector2(wide, high)
	_more = Button.new()
	_more.text = "？"
	_more.add_theme_font_size_override("font_size", 30)
	PixelUi.key(_more, Color("#f3dcb2"))
	card.add_child(_more)
	_more.size = Vector2(68, 64)
	_more.position = Vector2(wide - 88.0, (high - 68.0) * 0.5)
	_more.pressed.connect(more)
	var y := menu.size.y - Ui.safe_insets(menu).y - float(LIFT.get(key, LOW)) - high
	body.position = Vector2((menu.size.x - wide) * 0.5, y)
	# 先出牌子，松鼠再跳上來
	man.position = Vector2(-90, -40)
	card.scale = Vector2(1.0, 0.2)
	card.pivot_offset = Vector2(0, high)
	var t := create_tween()
	t.tween_property(card, "scale", Vector2.ONE, 0.12)
	t.tween_property(man, "position", Vector2(76, 4), 0.2).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	return self


func _process(d: float) -> void:
	_age += d
	_man.queue_redraw()


func _input(e: InputEvent) -> void:
	if not (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or is_queued_for_deletion():
		return
	if _more.get_global_rect().has_point(e.position):
		return
	if _hold:
		get_viewport().set_input_as_handled()
	if _age > 0.4:  # 剛跳出來的連點不算
		_done.call()
