extends "res://scripts/ui/goods_scene.gd"
## 相簿的滿版場景（介面統一第二階段，2026-12-29）：桌上攤開的相本，一頁貼六張，按箭頭或左右滑翻頁。

const Photos = preload("res://scripts/core/photos.gd")
const PER := 6

static var _leaf := 0

var _from_at := Vector2.ZERO
var _slid := false


func show_book() -> void:
	var list: Array = Photos.list()
	var pages := maxi(1, ceili(list.size() / float(PER)))
	_leaf = clampi(_leaf, 0, pages - 1)
	var top := _start("album", _tr("相簿"), m.show_cabin, _paint_book, _help("album"))
	_view.gui_input.connect(_swipe)
	var z := _page_end()
	if list.is_empty():
		var l := _para(_tr("還沒有照片。在營地或小木屋按「拍照」，人物、寵物都會入鏡！"), 28, 34, top + 86, W - 62, 60)
		l.set_meta("empty", true)
		var cam := TextureRect.new()
		cam.texture = PixelUi.icon_scaled("album", 128)
		cam.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		cam.stretch_mode = TextureRect.STRETCH_KEEP_CENTERED
		cam.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_put(cam, 34, top + 50, W - 62, 34)
		return
	var gap := (z - top - 26) / 3
	for i in PER:
		var k := _leaf * PER + i
		if k >= list.size():
			break
		_photo(String(list[k]), Vector2(27 + (i % 2) * 71 + [0, 1, 1, 0, 1, 0][i], top + 11 + i / 2 * gap + [0, 2, 1, 0, 0, 1][i]), mini(gap - 6, 62), i)
	_text("%d / %d" % [_leaf + 1, pages], 26, W / 2 - 24, z - 12, 56, "ink")
	if pages > 1:
		for s: int in [-1, 1]:
			var b := _touch(24 if s < 0 else W - 44, z - 18, 32, 20)
			b.set_meta("turn", s)
			b.pressed.connect(_turn.bind(s))
			b.draw.connect(_arrow.bind(b, s))


func _turn(step: int) -> void:
	var pages := maxi(1, ceili(Photos.list().size() / float(PER)))
	_leaf = posmod(_leaf + step, pages)
	Sfx.play("tap")
	show_book.call_deferred()


func _swipe(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
		if ev.pressed:
			_from_at = ev.global_position
			_slid = false
		elif not _slid and absf(ev.global_position.x - _from_at.x) > 90.0 and absf(ev.global_position.x - _from_at.x) > absf(ev.global_position.y - _from_at.y) * 1.5:
			_slid = true
			if Photos.list().size() > PER:
				_turn(1 if ev.global_position.x < _from_at.x else -1)


func _arrow(b: Button, s: int) -> void:
	for y in 13:
		var t := 6 - absi(y - 6)
		for x in 8 + t:
			var c := Color("#f0913f") if y > 1 else Color("#ffb871")
			if y == 0 or y == 12 or x == 0 or x >= 6 + t:
				c = INK
			elif y > 9:
				c = Color("#cf6d28")
			b.draw_rect(Rect2((16 + s * (x - 7) - (1 if s < 0 else 0)) * U, (3 + y) * U, U, U), c)


## 一張照片：白邊、上面一段紙膠帶；點一下放大
func _photo(path: String, at: Vector2, h: int, i: int) -> void:
	var b := _touch(at.x, at.y, 64, h)
	b.set_meta("photo", path)
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.pressed.connect(func() -> void:
		if not _slid:
			m.forest._show_photo(path))
	b.draw.connect(func() -> void:
		b.draw_rect(Rect2(U, 2 * U, b.size.x, b.size.y), Color(0.3, 0.18, 0.08, 0.3))
		b.draw_rect(Rect2(Vector2.ZERO, b.size), INK)
		b.draw_rect(Rect2(U, U, b.size.x - 2 * U, b.size.y - 2 * U), Color("#ffffff")))
	var im := Image.load_from_file(path)
	if im:
		var t := TextureRect.new()
		t.texture = ImageTexture.create_from_image(im)
		t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		t.clip_contents = true
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		t.position = Vector2(4, 4) * U
		t.size = Vector2(56, h - 10) * U
		b.add_child(t)
	var tape := ColorRect.new()
	tape.color = [Color("#f5c84ccc"), Color("#8fc7e8cc"), Color("#f2a7b8cc"), Color("#a9d98fcc")][i % 4]
	tape.position = Vector2(22, -3) * U
	tape.size = Vector2(20, 6) * U
	tape.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(tape)


func _page_end() -> int:
	return _bottom() - 14


func _paint_book(img: Image) -> void:
	var top := _top_y()
	var z := _page_end()
	for x in W:  # 木桌
		var c := Color("#b98652") if (x / 30) % 2 == 0 else Color("#b27f4b")
		if x % 30 == 0:
			c = Color("#8a5a34")
		_r(img, x, 0, 1, H, c)
	var r := RandomNumberGenerator.new()
	r.seed = 5
	for i in 70:
		_r(img, r.randi_range(0, W), r.randi_range(0, H), 1, r.randi_range(6, 20), Color("#a5743f"))
	_round(img, 8, top + 5, W - 12, z - top + 5, 6, Color("#7d5530"), false)
	_round(img, 5, top + 1, W - 12, z - top + 5, 6, Color("#b8363b"))  # 紅色封面
	_r(img, 8, top + 3, 1, z - top, Color("#e5686b"))
	for k in 3:  # 一疊紙
		_r(img, 17, top + 5, W - 28 - k, z - top - 1 - k, INK if k == 0 else Color("#e6d8b8") if k == 1 else Color("#fbf3e0"))
	for y in range(top + 14, z - 6, 10):  # 紙上的淡點
		for x in range(28, W - 16, 10):
			_px(img, x, y, Color("#ecdfc4"))
	_r(img, 17, top + 5, 5, z - top - 3, Color("#e6d8b8"))
	var y := top + 14
	while y < z - 12:  # 裝訂的線圈
		_r(img, 9, y, 14, 5, INK)
		_r(img, 10, y + 1, 12, 3, Color("#c9ced6"))
		_r(img, 10, y + 1, 12, 1, Color("#ffffff"))
		_disc(img, 22, y + 2.5, 2.0, INK)
		y += 24
