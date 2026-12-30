extends "res://scripts/ui/level_bg.gd"
## 結束畫面共用的零件（2026-12-30）：蓋滿整個畫面的一層、繩子吊著的標題木板、寫在風景上的字、按鍵。
## 每一種結束各做各的場景：endless_end.gd（無限模式）、win_scene.gd（主線過關）。

const WinCard = preload("res://scripts/ui/win_card.gd")
const CampFire = preload("res://scripts/ui/camp_fire.gd")
const DIM := Color(0.8, 0.82, 0.96)     # 晚上站在前面的人和東西只暗一點，看得清楚
const FRIENDS := ["squirrel", "rabbit"]  # 還沒有寵物時，來的是森林裡的動物

var _clock := 0.0


func _stage(g: Control) -> Control:
	W = ceili(g.size.x / U)
	H = ceili(g.size.y / U)
	_oy = ceili(Ui.safe_insets(g).x / U)
	var root := Control.new()
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_STOP
	root.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	g.add_child(root)
	root.modulate.a = 0.0
	root.create_tween().tween_property(root, "modulate:a", 1.0, 0.25)
	return root


## 標題寫在兩條繩子吊著的木板上
func _title_board(root: Control, title: String) -> void:
	var tl := _say(root, title, 44, Rect2(0, (_oy + 13) * U, W * U, 72), INK, false)
	var tw := mini(W - 8, ceili(tl.get_theme_font("font").get_string_size(title, HORIZONTAL_ALIGNMENT_LEFT, -1, tl.get_theme_font_size("font_size")).x / U) + 20)
	var bd := Image.create(tw + 4, _oy + 34, false, Image.FORMAT_RGBA8)
	for x: int in [12, tw - 12]:
		_r(bd, x, 0, 2, _oy + 13, Color("#7d5530"))
	_slab(bd, 0, _oy + 11, tw, 21, false)
	root.move_child(_layer(root, bd, Vector2(floorf((W - tw) * 0.5), 0) * U), tl.get_index())


## 按鍵清單跟 Ui.overlay 一樣：[字, 動作, 顏色]，放一個陣列就是一排小木片
func _keys(list: Array) -> VBoxContainer:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	v.size = Vector2(540, 0)
	for sp: Array in list:
		if sp[0] is Array:
			v.add_child(WinCard.key_row(sp, 540.0))
			continue
		var face: Color = sp[2] if sp.size() > 2 else Ui.PANEL
		var b := Ui.button(String(sp[0]), Vector2(540, 96 if face == Ui.ACCENT else 76), face)
		load("res://scripts/ui/sign_board.gd").key(b, face)
		b.pressed.connect(sp[1])
		v.add_child(b)
	return v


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


## 一張紙籤寫消息，底邊在 y；回傳上面還能用到哪裡
func _note(root: Control, text: String, y: float) -> float:
	if text == "":
		return y
	var l := Ui.label(Ui.no_orphan(text), 26, INK)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.add_theme_stylebox_override("normal", PixelUi.box(PixelUi.CREAM, "plain", 0))
	l.set_meta("note", true)
	root.add_child(l)
	# 寬度從字寬開始慢慢加，加到不多折行為止；高度照真的排出來的行數（自己先算會跟實際差一點，折行就壓到按鍵）
	var fs := l.get_theme_font_size("font_size")
	var want := text.count("\n") + 1
	var tw := minf(600.0, l.get_theme_font("font").get_multiline_string_size(l.text, HORIZONTAL_ALIGNMENT_CENTER, -1, fs).x + 64.0)
	l.size = Vector2(tw, 40)
	while l.get_line_count() > want and tw < 600.0:
		tw = minf(600.0, tw + 16.0)
		l.size = Vector2(tw, 40)
	tw = minf(600.0, tw + 24.0)
	l.size = Vector2(tw, 40)
	var th := ceilf(maxf(l.get_line_count() * (l.get_line_height() + l.get_theme_constant("line_spacing")) + 22.0, l.get_combined_minimum_size().y))
	l.size = Vector2(tw, th)
	l.set_deferred("size", Vector2(tw, th))
	l.position = Vector2((W * U - tw) * 0.5, y - th)
	return y - th - 16.0


## 掛在畫下面的小牌子
func _hang_tag(root: Control, inside: Control) -> Control:
	var tag := PanelContainer.new()
	var sb: StyleBox = PixelUi.box(PixelUi.CREAM, "plain", 0)
	sb.content_margin_left = 20
	sb.content_margin_right = 24
	sb.content_margin_top = 4
	sb.content_margin_bottom = 8
	tag.add_theme_stylebox_override("panel", sb)
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tag.add_child(inside)
	root.add_child(tag)
	tag.size = tag.get_combined_minimum_size()
	return tag


## 在場的動物：頭目關是頭目，其他是帶出門的寵物，不夠就請森林裡的動物
func _guests(boss: String) -> Array:
	if boss != "":
		return [boss]
	var kinds := []
	for id: String in Products.active_pets(Products.shop(SaveData.store)):
		if kinds.size() < 2 and CabinView.PET_KIND.has(id):
			kinds.append(CabinView.PET_KIND[id])
	for k: String in FRIENDS:
		if kinds.size() < 2 and not k in kinds:
			kinds.append(k)
	return kinds


## 靠左立在地上的大畫，右邊留給場景的主角道具
func _side_pic(root: Control, rows: Array, foot: float) -> Control:
	var cols := String(rows[0]).length()
	var high := (_oy + 58) * U
	var px := floorf(minf((foot - 24.0 - high) / rows.size(), 400.0 / cols))
	var pic: Control = PictureView.make(rows, px)
	pic.as_board = true
	pic.position = (Vector2(36, foot - 24.0 - rows.size() * px) / U).floor() * U
	root.add_child(pic)
	return pic


## 小牌子掛在大畫上緣
func _over_pic(pic: Control, tag: Control) -> void:
	tag.position = Vector2(pic.position.x + (pic.size.x - tag.size.x) * 0.5, pic.position.y - tag.size.y - 28.0)


## 會動的一層，一秒重畫十次
func _alive(root: Control, paint: Callable) -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	root.add_child(c)
	c.draw.connect(paint.bind(c))
	var ti := Timer.new()
	ti.wait_time = 0.1
	ti.autostart = true
	ti.timeout.connect(func() -> void:
		_clock += 0.1
		c.queue_redraw())
	c.add_child(ti)
	return c


## 主角坐在木頭上，營火（burning：火很大，不然只剩一縷煙），旁邊陪著一隻動物
func _camp(root: Control, fx: float, foot: float, kinds: Array, burning: bool) -> void:
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	var c := _alive(root, func(ci: Control) -> void:
		PS.draw_at(ci, "logs", Vector2(fx - 92.0, foot - 24.0), U, false, {}, INK)
		Critters.person(ci, Vector2(fx - 92.0, foot - 32.0), 30.0, _clock, 1.0, false, false, who, -1.0, "sit")
		Critters.draw_extra(ci, String(kinds[0]), Vector2(fx + 84.0, foot - 24.0), 40.0, _clock, -1.0, false)
		if burning:
			return
		for k in 9:  # 一縷煙，越高越散越淡
			var ph := fmod(_clock * 0.16 + k / 9.0, 1.0)
			var at := Vector2(floorf(fx / U) + roundi(sin(ph * 7.0 + _clock * 0.6) * (1.0 + ph * 4.0)), floorf(foot / U) - 7 - int(ph * 52.0))
			var n := 2 + int(ph * 4.0)
			ci.draw_rect(Rect2(at * U, Vector2(n, maxi(2, n - 1)) * U), Color(0.86, 0.88, 0.96, 0.75 * (1.0 - ph))))
	c.modulate = Color(1.0, 0.95, 0.86) if burning else DIM
	var fire: Control = CampFire.new()
	fire.size = Vector2(80, 84)
	fire.position = (Vector2(fx - 40.0, foot - 80.0) / U).floor() * U
	fire._lv = 5.0 if burning else 0.0
	fire._goal = fire._lv
	root.add_child(fire)
