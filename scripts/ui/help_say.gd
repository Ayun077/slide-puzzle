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
var _tab: Button  # 新功能：指著的那個分頁
var _card: Control
var _go: Callable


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
	t.tween_property(man, "position", Vector2(200 if key == "cabin" else 76, 4), 0.2).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	return self


## 解鎖新功能：牌子尖角指著最下面那排新長出來的分頁，松鼠站在牌子上。點牌子或分頁就進去，點別處收掉
func point(menu: Control, tab: Button, text: String, go: Callable, done: Callable) -> Control:
	_done = done
	_go = go
	_tab = tab
	set_anchors_preset(PRESET_FULL_RECT)
	mouse_filter = MOUSE_FILTER_IGNORE
	menu.add_child(self)
	visible = false
	_place.call_deferred(text)
	return self


func _place(text: String) -> void:
	await get_tree().process_frame  # 分頁排好才知道在哪裡
	if not is_instance_valid(_tab) or is_queued_for_deletion():
		return
	visible = true
	_age = 0.0
	get_tree().set_group("next_unlock", "visible", false)  # 「再過幾關解鎖」跟牌子疊在一起，收掉再出現
	var at := _tab.get_global_rect()
	var l := Ui.label(text, 34, PixelUi.INK)
	l.mouse_filter = MOUSE_FILTER_IGNORE
	var wide := l.get_theme_font("font").get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, l.get_theme_font_size("font_size")).x + 64.0
	var tip := at.get_center().x
	var c := Control.new()
	c.mouse_filter = MOUSE_FILTER_IGNORE
	add_child(c)
	c.position = Vector2(roundf(clampf(tip - wide * 0.5, 16.0, size.x - wide - 16.0) / 4.0) * 4.0, roundf((at.position.y - 128.0) / 4.0) * 4.0)
	var card := Panel.new()
	card.add_theme_stylebox_override("panel", PixelUi.box(PixelUi.CREAM, "plain", 0))
	card.mouse_filter = MOUSE_FILTER_IGNORE
	card.size = Vector2(wide, 80)
	c.add_child(card)
	_card = card
	card.add_child(l)
	l.size = card.size
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var x := roundf((tip - c.position.x) / 4.0) * 4.0
	var beak := Control.new()
	beak.mouse_filter = MOUSE_FILTER_IGNORE
	beak.draw.connect(func() -> void:
		for k in 6:  # 尖角：一排排往下收窄
			beak.draw_rect(Rect2(x - (6 - k) * 4.0, 76.0 + k * 4.0, (6 - k) * 8.0, 4.0), PixelUi.INK)
			if k < 5:
				beak.draw_rect(Rect2(x - (5 - k) * 4.0, 76.0 + k * 4.0, (5 - k) * 8.0, 4.0), PixelUi.CREAM))
	c.add_child(beak)
	_man = Control.new()
	_man.mouse_filter = MOUSE_FILTER_IGNORE
	_man.texture_filter = TEXTURE_FILTER_NEAREST
	_man.draw.connect(func() -> void: Critters.draw_extra(_man, "squirrel", Vector2.ZERO, 40.0, _age, 1.0, false))
	c.add_child(_man)
	_man.position = Vector2(-c.position.x - 60.0, -60)
	create_tween().tween_property(_man, "position", Vector2(60, 4), 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	# 牌子和分頁一起輕輕跳，一格四點，才不會糊
	var y0 := c.position.y
	var t0 := _tab.position.y
	var hop := create_tween().set_loops()
	hop.tween_method(func(v: float) -> void:
		var k := roundf(absf(sin(v)) * 2.0) * 4.0
		c.position.y = y0 - k
		if is_instance_valid(_tab):
			_tab.position.y = t0 - k, 0.0, PI, 0.5)
	hop.tween_interval(0.7)
	tree_exiting.connect(func() -> void:
		get_tree().set_group("next_unlock", "visible", true)
		if is_instance_valid(_tab):
			_tab.position.y = t0)


func _process(d: float) -> void:
	_age += d
	if _man:
		_man.queue_redraw()


func _input(e: InputEvent) -> void:
	if not (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or is_queued_for_deletion():
		return
	if _tab:
		if visible and _age > 0.4:
			var hit := is_instance_valid(_card) and _card.get_global_rect().has_point(e.position)
			if hit:
				get_viewport().set_input_as_handled()
			_done.call()
			if hit:
				_go.call()
		return
	if _more.get_global_rect().has_point(e.position):
		return
	if _hold:
		get_viewport().set_input_as_handled()
	if _age > 0.4:  # 剛跳出來的連點不算
		_done.call()
