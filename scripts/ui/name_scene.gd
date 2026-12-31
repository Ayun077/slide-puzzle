extends "res://scripts/ui/intro_scene.gd"
## 幫自己取名字、改名（2026-12-31，原本是一張有輸入框的說明視窗）：營地裡吊著的木牌，名字直接寫在牌子上，打一個字主角和小動物就輪流跳一下。
## 牌子和按鍵都在畫面上半部，手機鍵盤跳出來才不會擋住；不收的原因寫在名字下面，不用彈出訊息。

const SIGN_Y := 196.0  # 牌子上緣（點）

var edit: LineEdit
var _hint: Label
var _root2: Control
var _hit := -9.0   # 上一次打字的時間
var _turn := 0
var _pal := ""
var _joy := -1.0
var _me := Vector2.ZERO
var _busy := false


## ok(名字)、no()＝第二顆按鍵（第一次是「用自動名字」）；改名時 o 換標題、按鍵的字，now＝現在的名字
func make(menu: Control, max_len: int, ok: Callable, no: Callable, o: Dictionary = {}) -> Control:
	var root := _stage(menu)
	_root2 = root
	root.z_index = 40
	root.set_meta("scene", self)
	var full := Vector2i(W, H)
	W = ceili(W / ZOOM)
	H = ceili(H / ZOOM)
	var foot := int(H * 0.79)
	var hz := foot - 30
	_me = Vector2(W - 26, foot)
	_pal = _friend("")
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_outside(func() -> void:
		_paint_view(img, "workshop", hz - 47)
		_far_hills(img, hz))
	var world := Control.new()
	world.mouse_filter = Control.MOUSE_FILTER_IGNORE
	world.scale = Vector2(ZOOM, ZOOM)
	root.add_child(world)
	_layer(world, img, Vector2.ZERO)
	W = full.x
	H = full.y
	var top := SIGN_Y + Ui.safe_insets(menu).x
	var tw := mini(148, _title_board(root, o.get("title", root.tr("幫自己取個名字"))))
	var rope := Image.create(W, 92, false, Image.FORMAT_RGBA8)  # 一塊吊著一塊：標題 → 名字 → 兩顆按鍵
	for x: int in [(W - tw) / 2 + 12, (W - tw) / 2 + tw - 12]:
		_r(rope, x, 0, 2, 92, Color("#7d5530"))
	root.move_child(_layer(root, rope, Vector2(0, top - 20 * U)), world.get_index() + 1)
	var bd := Image.create(150, 43, false, Image.FORMAT_RGBA8)
	_slab(bd, 0, 0, 148, 42, false)
	_box(bd, 8, 6, 132, 19, Color("#fff1d6"))  # 寫名字的那塊
	_layer(root, bd, Vector2((W - 148) / 2 * U, top))
	edit = LineEdit.new()
	edit.placeholder_text = root.tr("輸入名字")
	edit.max_length = max_len
	edit.text = o.get("now", "")
	edit.caret_column = edit.text.length()
	edit.alignment = HORIZONTAL_ALIGNMENT_CENTER
	edit.add_theme_font_size_override("font_size", 44)
	edit.add_theme_color_override("font_color", INK)
	edit.add_theme_color_override("font_uneditable_color", INK)
	for q in ["normal", "focus", "read_only"]:
		edit.add_theme_stylebox_override(q, StyleBoxEmpty.new())
	root.add_child(edit)
	edit.position = Vector2((menu.size.x - 520.0) * 0.5, top + 6 * U)
	edit.size = Vector2(520, 19 * U)
	edit.text_changed.connect(func(_t: String) -> void:
		_hit = _now
		_turn += 1
		Sfx.play("button", randf_range(0.9, 1.15))
		say(""))
	edit.text_submitted.connect(func(_t: String) -> void: ok.call(edit.text))
	_hint = _say(root, "", 24, Rect2((menu.size.x - 540.0) * 0.5, top + 26 * U, 540, 13 * U), INK, false)
	say("")
	var keys := _keys([[root.tr("好"), func() -> void: ok.call(edit.text), Ui.ACCENT], [o.get("no", root.tr("用自動名字")), no]])
	keys.position = Vector2((menu.size.x - 540.0) * 0.5, top + 46 * U)
	root.add_child(keys)
	var fx := Control.new()  # 主角和小動物
	fx.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fx.scale = Vector2(ZOOM, ZOOM)
	root.add_child(fx)
	_dim_late(fx)
	_alive(fx, _paint, 0.05)
	if not DisplayServer.is_touchscreen_available():
		edit.grab_focus.call_deferred()  # 手機先讓他看到畫面，點牌子才跳鍵盤
	return root


## 名字下面那行：平常說用在哪，不收時換成原因
func say(why: String) -> void:
	var s := why if why != "" else _root2.tr("排行榜上會用這個名字")
	var fs := 24
	var f := _hint.get_theme_font("font")
	while fs > 18 and f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > 520.0:
		fs -= 2
	_hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_hint.add_theme_font_size_override("font_size", fs)
	_hint.add_theme_color_override("font_color", Color("#a3261f") if why != "" else INK)
	_hint.add_theme_constant_override("line_spacing", -12)  # 折成兩行也留在牌子裡
	_hint.text = s
	if why != "":
		Sfx.play("bump")


## 名字收下了：跳兩下，再往下走
func cheer(name: String, then: Callable) -> void:
	if _busy:
		return
	_busy = true
	edit.text = name
	edit.editable = false
	edit.release_focus()
	_joy = _now
	say("")
	Sfx.play("star")
	for b: Button in _root2.find_children("*", "Button", true, false):
		b.disabled = true
	_root2.create_tween().tween_callback(then).set_delay(1.3)


func _paint(ci: Control) -> void:
	var ms := Time.get_ticks_msec()
	if _last > 0:
		_now += minf((ms - _last) / 1000.0, 0.25)
	_last = ms
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	var hop := 0
	if _joy >= 0.0:
		var j := fmod(_now - _joy, 0.55) / 0.42
		hop = roundi(18.0 * j * (1.0 - j)) if j < 1.0 else 0
		Critters.person(ci, _me * U, 30.0, _now, -1.0, false, false, who, -1.0, "joy", {"arms": 3, "frame": 1 if hop > 0 else 0, "hop": hop})
		Critters.draw_extra(ci, _pal, (_me - Vector2(26, 0)) * U, 40.0, _now, 1.0, false, hop)
		return
	var j := (_now - _hit) / 0.28  # 打一個字，主角和松鼠輪流跳一下
	if j < 1.0:
		hop = roundi(16.0 * j * (1.0 - j))
	var mine := _turn % 2 == 0
	Critters.person(ci, _me * U, 30.0, _now, -1.0, false, false, who, -1.0, "", {"arms": 0, "frame": 1 if mine and hop > 0 else 0, "hop": hop if mine else 0})
	Critters.draw_extra(ci, _pal, (_me - Vector2(26, 0)) * U, 40.0, _now, 1.0, false, 0 if mine else hop)
