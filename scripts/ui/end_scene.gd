extends "res://scripts/ui/level_bg.gd"
## 結束畫面共用的零件（2026-12-30）：蓋滿整個畫面的一層、繩子吊著的標題木板、寫在風景上的字、按鍵。
## 每一種結束各做各的場景：endless_end.gd（無限模式）、win_scene.gd（主線過關）。

const WinCard = preload("res://scripts/ui/win_card.gd")
const FRIENDS := ["squirrel", "rabbit"]  # 還沒有寵物時，來的是森林裡的動物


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
	var f := l.get_theme_font("font")
	var tw := minf(600.0, f.get_multiline_string_size(l.text, HORIZONTAL_ALIGNMENT_CENTER, -1, 26).x + 96.0)  # 留寬一點，不然會多折一行壓到按鍵
	var th := f.get_multiline_string_size(l.text, HORIZONTAL_ALIGNMENT_CENTER, tw - 88.0, 26).y + 26.0
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.add_theme_stylebox_override("normal", PixelUi.box(PixelUi.CREAM, "plain", 0))
	l.set_meta("note", true)
	root.add_child(l)
	l.size = Vector2(tw, th)
	l.set_deferred("size", Vector2(tw, th))  # 自動換行的字第一次會用寬度 0 算高度，等寬度定了再設一次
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
