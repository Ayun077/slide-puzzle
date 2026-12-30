extends "res://scripts/ui/outing_scene.gd"
## 設定、更多設定、遊戲說明、致謝（2026-12-31：這四頁還是米色底加方框，跟其他頁不同套）。
## 設定＝小木屋的原木牆：開關在兩條繩子掛著的木板上，桌上的東西各通往一頁；說明、致謝＝攤開的筆記本。
## 內容（開關、授權文字）仍由 main_menu.gd 放進這裡回傳的直排。

const BOARD := Color("#e8bd84")
const DESK := 34  # 桌面到畫面底的高度（格）


# ================= 木牆 =================

## 回傳掛在牆上的直排；desk = false 就只有牆和木板
func wall(title: String, back: Callable, desk: bool) -> VBoxContainer:
	var top := _start("setwall" + str(desk), title, back, _paint_logs.bind(desk), Callable())
	var z := _bottom() - DESK - 34 if desk else _bottom() - 6
	return _scroller("setwall" + str(desk), 8, top, W - 16, z - top, 0)


func _scroller(key: String, x: float, y: float, w: float, h: float, gap: int) -> VBoxContainer:
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	sc.set_meta("page_scroll", key)
	_put(sc, x, y, w, h)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", gap)
	sc.add_child(v)
	return v


## 一塊用兩條繩子掛著的木板；上面有空位時繩子會變長，木板就掛在中間
static func hang(content: Control, box: VBoxContainer) -> void:
	var rope := Control.new()
	rope.custom_minimum_size = Vector2(0, 5 * U)
	rope.size_flags_vertical = Control.SIZE_EXPAND_FILL
	rope.size_flags_stretch_ratio = 0.5
	rope.mouse_filter = Control.MOUSE_FILTER_IGNORE
	rope.draw.connect(func() -> void:
		for x: float in [18.0 * U, rope.size.x - 20.0 * U]:
			var n := ceili(rope.size.y / U)
			for y in n:
				var a := y % 3 != 0
				rope.draw_rect(Rect2(x, y * U, U, U), Color("#f0d9a8") if a else Color("#a8763f"))
				rope.draw_rect(Rect2(x + U, y * U, U, U), Color("#a8763f") if a else Color("#f0d9a8")))
	box.add_child(rope)
	var p := PanelContainer.new()
	var sb := PixelUi.box(BOARD, "paper", 1)
	sb.content_margin_left = 24
	sb.content_margin_right = 20
	sb.content_margin_top = 20
	sb.content_margin_bottom = 24
	p.add_theme_stylebox_override("panel", sb)
	p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	p.add_child(content)
	p.draw.connect(func() -> void:  # 穿繩子的兩個洞
		for x: float in [17.0 * U, p.size.x - 21.0 * U]:
			p.draw_rect(Rect2(x, 2 * U, 4 * U, 3 * U), INK))
	box.add_child(p)


## 最後補一段彈性空白，木板才不會貼到桌子
static func rest(box: VBoxContainer) -> void:
	var c := Control.new()
	c.size_flags_vertical = Control.SIZE_EXPAND_FILL
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.add_child(c)


## 桌上的東西：[圖, 名稱, 做什麼, 紅點]
func desk(items: Array) -> void:
	var z := _bottom() - DESK
	var cw := float(W - 6) / items.size()
	for i in items.size():
		var it: Array = items[i]
		var x := 3 + i * cw
		var b := _touch(x, z - 34, cw, 56)
		b.set_meta("desk", it[0])
		b.pressed.connect(it[2])
		Ui._add_press_feel(b)
		var tex := _desk_pic(String(it[0]))
		var pic := TextureRect.new()
		pic.texture = tex
		pic.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		pic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pic.size = Vector2(tex.get_size()) * U
		pic.position = Vector2(floorf((cw - tex.get_width()) / 2.0), 32 - tex.get_height()) * U
		b.add_child(pic)
		var l := _cream(String(it[1]), 24)
		l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		l.position = Vector2(0, 38) * U
		l.size = Vector2(cw * U - 4, 14 * U)
		Ui.fit_clip(l, 15)
		l.ready.connect(func() -> void: Ui.fit_label.call_deferred(l, 15))
		b.add_child(l)
		if it[3]:
			_red(b, Vector2(cw / 2.0 + 10, 6))


static func _desk_pic(kind: String) -> ImageTexture:
	var img := Image.create(30, 30, false, Image.FORMAT_RGBA8)
	match kind:
		"lang":  # 地球儀
			PixelUi._disc(img, 15, 12, 9.5, Color("#4fa8d8"))
			for q: Array in [[8, 7, 6, 3], [7, 10, 5, 4], [10, 13, 4, 4], [16, 5, 6, 2], [17, 9, 6, 5], [19, 14, 3, 3]]:
				PixelUi._rect(img, q[0], q[1], q[2], q[3], Color("#5faa5a"))
			PixelUi._rect(img, 10, 5, 3, 1, Color("#bfe6f8"))
			PixelUi._rect(img, 13, 22, 4, 3, Color("#a8763f"))
			PixelUi._rect(img, 9, 25, 12, 3, Color("#c98d55"))
		"mail":
			PS.blit(img, "mailbox", 6, 8)
		"help":  # 攤開的書
			PixelUi._rect(img, 3, 13, 24, 14, Color("#5f8fc8"))
			for s: int in [4, 15]:
				PixelUi._rect(img, s, 11, 11, 14, Color("#fbf3e0"))
				for k in 4:
					PixelUi._rect(img, s + 2, 14 + k * 3, 7 - k % 2 * 2, 1, Color("#b9a98a"))
			PixelUi._rect(img, 14, 12, 2, 14, Color("#d8c3a0"))
		"more":  # 工具箱
			PixelUi._rect(img, 9, 9, 12, 2, Color("#8f949e"))
			PixelUi._rect(img, 9, 9, 2, 5, Color("#8f949e"))
			PixelUi._rect(img, 19, 9, 2, 5, Color("#8f949e"))
			PixelUi._rect(img, 3, 13, 24, 15, Color("#d9534f"))
			PixelUi._rect(img, 3, 13, 24, 2, Color("#f08a80"))
			PixelUi._rect(img, 3, 19, 24, 2, Color("#a83a38"))
			PixelUi._rect(img, 13, 18, 4, 5, Color("#f5c84c"))
		"thanks":  # 木框的獎狀
			PixelUi._rect(img, 4, 7, 22, 21, Color("#a8703f"))
			PixelUi._rect(img, 4, 7, 22, 1, Color("#d9a368"))
			PixelUi._rect(img, 6, 9, 18, 17, Color("#fbf3e0"))
			PixelUi._rect(img, 9, 12, 12, 1, Color("#b9a98a"))
			PixelUi._rect(img, 11, 14, 8, 1, Color("#b9a98a"))
			PixelUi._disc(img, 15, 20, 3.0, Color("#e5484d"))
			PixelUi._rect(img, 14, 19, 2, 2, Color("#f5c84c"))
			PixelUi._rect(img, 12, 23, 2, 2, Color("#b8323a"))
			PixelUi._rect(img, 16, 23, 2, 2, Color("#b8323a"))
	PixelUi._outline(img)
	return ImageTexture.create_from_image(img)


func _paint_logs(img: Image, with_desk: bool) -> void:
	for y in H:
		var k := y % 15
		var c := Color("#c08a56") if k > 2 else Color("#d8a670")
		if k >= 12:
			c = Color("#9a683c") if k < 14 else Color("#6e4529")
		_r(img, 0, y, W, 1, c)
	var r := RandomNumberGenerator.new()
	r.seed = 12
	for i in H / 5:  # 木紋
		var y := r.randi_range(0, H / 15) * 15 + r.randi_range(4, 10)
		_r(img, r.randi_range(0, W), y, r.randi_range(6, 18), 1, Color("#b07c4a"))
	if not with_desk:
		return
	var z := _bottom() - DESK
	_r(img, 0, z - 6, W, 1, INK)
	_r(img, 0, z - 5, W, 8, Color("#e0ad74"))
	_r(img, 0, z - 5, W, 1, Color("#f5cf9d"))
	_r(img, 0, z + 3, W, 1, INK)
	_r(img, 0, z + 4, W, H - z, Color("#8a5a34"))
	for x in range(0, W, 26):
		_r(img, x, z + 4, 1, H - z, Color("#6e4529"))


# ================= 筆記本 =================

## 攤開的筆記本；回傳紙上的直排（可以捲）
func book(title: String, back: Callable, key: String) -> VBoxContainer:
	var top := _start("setbook", title, back, _paint_note, Callable())
	return _scroller(key, 27, top + 9, W - 42, _bottom() - top - 22, 14)


## 目錄一格多高：八排剛好排滿一頁，太矮就捲動
func topic_h(rows: int) -> float:
	return clampf(float(_bottom() - _top_y() - 22) / rows, 33.0, 42.0) * U


## 說明的目錄：一格一個圖示加名稱，直接印在紙上
static func topic(icon: String, text: String, cb: Callable, tall: float) -> Button:
	var b := Button.new()
	for st in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.custom_minimum_size = Vector2(0, tall)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.set_meta("topic", text)
	b.pressed.connect(cb)
	Ui._add_press_feel(b)
	var pic := TextureRect.new()
	pic.texture = PixelUi.icon_scaled(icon, 64) if PixelUi.has_icon(icon) else null
	pic.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	pic.stretch_mode = TextureRect.STRETCH_KEEP_CENTERED
	pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pic.set_anchors_preset(Control.PRESET_TOP_WIDE)
	pic.offset_bottom = 72
	b.add_child(pic)
	var l := Ui.label(text, 20 if text.length() > 6 and not " " in text else 24, INK)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.set_anchors_preset(Control.PRESET_FULL_RECT)
	l.offset_left = 4
	l.offset_right = -4
	l.offset_top = 74
	l.offset_bottom = -2
	l.vertical_alignment = VERTICAL_ALIGNMENT_TOP
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART  # 外文名稱長，折成兩行，不縮字
	l.add_theme_constant_override("line_spacing", -4)
	b.add_child(l)
	return b


func _paint_note(img: Image) -> void:
	_paint_binder(img, Color("#3f7f78"), Color("#73b3a8"))


func _paint_binder(img: Image, cover: Color, edge: Color) -> void:
	var top := _top_y()
	var z := _bottom() - 12
	for x in W:  # 木桌
		var c := Color("#b98652") if (x / 30) % 2 == 0 else Color("#b27f4b")
		if x % 30 == 0:
			c = Color("#8a5a34")
		_r(img, x, 0, 1, H, c)
	_round(img, 8, top + 5, W - 12, z - top + 5, 6, Color("#7d5530"), false)
	_round(img, 5, top + 1, W - 12, z - top + 5, 6, cover)
	_r(img, 8, top + 3, 1, z - top, edge)
	for k in 3:
		_r(img, 17, top + 5, W - 28 - k, z - top - 1 - k, INK if k == 0 else Color("#e6d8b8") if k == 1 else Color("#fbf3e0"))
	_r(img, 17, top + 5, 5, z - top - 3, Color("#e6d8b8"))
	var y := top + 14
	while y < z - 12:  # 線圈
		_r(img, 9, y, 14, 5, INK)
		_r(img, 10, y + 1, 12, 3, Color("#c9ced6"))
		_r(img, 10, y + 1, 12, 1, Color("#ffffff"))
		_disc(img, 22, y + 2.5, 2.0, INK)
		y += 24
