extends "res://scripts/ui/intro_scene.gd"
## 選魚餌（2027-01-01，原本是一塊牌子上排滿長按鍵）：碼頭上打開的釣具箱，要用哪個就點哪個，點了會從箱子裡跳起來。
## 上層三格是三種魚餌（星星越多越容易釣到好東西），下層是作物和牠引來的魚。

const TIN := Color("#4f9a92")
const WELL := Color("#f6e6c0")
const STARS := {"bait_common": 1, "bait_rare": 2, "bait_gold": 3}
const BOX_W := 164
const BAIT_H := 36
const CROP_H := 26

var _busy_pick := false


## o：{spot, baits: {id: 數量}, crops: [[作物, 魚, 數量]], keys: 最下面的按鍵}、pick(id)＝選了哪個
func open_box(menu: Control, o: Dictionary, pick: Callable) -> Control:
	var root := _stage(menu)
	root.z_index = 40
	root.set_meta("scene", self)
	var keys := _keys(o["keys"])
	var kh := -4
	for k: Array in o["keys"]:
		kh += 28 if k.size() > 2 else 23
	var crops: Array = o["crops"]
	var rows := ceili(crops.size() / 4.0)
	var tall := BAIT_H + rows * CROP_H + 16 + (3 if rows > 0 else 0)
	var foot := H - kh - 14 - ceili(Ui.safe_insets(menu).y / U) - 10
	var top := foot - tall
	var dock := mini(int(H * 0.4), top - 8)
	var view := Image.create(W, H, false, Image.FORMAT_RGBA8)
	var water: Image = load("res://scripts/ui/fishing_game.gd")._bg_img(W, int(dock / 0.55), o["spot"])
	view.blit_rect(water, Rect2i(0, 0, W, mini(dock, water.get_height())), Vector2i.ZERO)
	if Look.late():  # 晚上把太陽蓋掉：補旁邊那塊天空
		var sun := Vector2i(int(W * 0.8) - 6, maxi(0, int(int(water.get_height() * 0.3) * 0.32) - 6))
		view.blit_rect(view, Rect2i(sun.x - 16, sun.y, 13, 13), sun)
	_planks(view, dock)
	var back := _layer(root, view, Vector2.ZERO)
	if Look.late():
		back.modulate = Look.TINT
	_title_board(root, root.tr("要用魚餌嗎？"))
	var x0 := (W - BOX_W) / 2
	var me := _alive(root, func(ci: Control) -> void:  # 主角在箱子後面看
		Critters.person(ci, Vector2(W - 44, top - 5) * U, 45.0, _clock, -1.0, false, false, load("res://scripts/ui/forest_pages.gd").my_look()))
	_dim_late(me)
	var bx := Image.create(BOX_W + 4, tall + 26, false, Image.FORMAT_RGBA8)
	_tackle(bx, tall, rows)
	_layer(root, bx, Vector2(x0 - 2, top - 22) * U)
	var i := 0
	for id: String in STARS:
		var w := (BOX_W - 12) / 3
		var n := int(o["baits"].get(id, 0))
		var b := _well(root, Rect2i(x0 + 8 + i * w, top + 4, w - 2, BAIT_H - 4), pick.bind(id), n > 0)
		var ic := _goods_pic(b, id, Vector2((w - 2) / 2 - 8, 1))
		if n > 0:
			_say(b, "×%d" % n, 26, Rect2(0, 14 * U, (w - 2) * U, 9 * U), INK, false)
		else:
			ic.modulate = Color(0.25, 0.18, 0.12, 0.28)
		for k in int(STARS[id]):
			var st := TextureRect.new()
			st.texture = PixelUi.icon_scaled("star", 24)
			st.mouse_filter = Control.MOUSE_FILTER_IGNORE
			st.modulate.a = 1.0 if n > 0 else 0.35
			b.add_child(st)
			st.position = Vector2(((w - 2) * U - int(STARS[id]) * 28 + 4) / 2 + k * 28, 24 * U)
		i += 1
	for k in rows * 4:
		var w := (BOX_W - 12) / 4
		var r := Rect2i(x0 + 7 + k % 4 * w, top + BAIT_H + 3 + k / 4 * CROP_H, w - 2, CROP_H - 2)
		if k >= crops.size():
			continue
		var c: Array = crops[k]
		var b := _well(root, r, pick.bind(String(c[0])), true)
		_goods_pic(b, String(c[0]), Vector2(1, 0))
		_goods_pic(b, String(c[1]), Vector2(w - 19, 0))
		_say(b, "×%d" % int(c[2]), 20, Rect2(0, 15 * U, 18 * U, 8 * U), INK, false)
		var ar := Control.new()  # 往右的小箭頭：作物換來這種魚
		ar.mouse_filter = Control.MOUSE_FILTER_IGNORE
		ar.draw.connect(func() -> void:
			for q: Array in [[0, 2, 4, 1], [4, 0, 1, 5], [5, 1, 1, 3], [6, 2, 1, 1]]:
				ar.draw_rect(Rect2(Vector2(q[0], q[1]) * U, Vector2(q[2], q[3]) * U), Color("#a8703f")))
		b.add_child(ar)
		ar.position = Vector2(21, 17) * U
	keys.position = Vector2((menu.size.x - 540.0) * 0.5, (foot + 10) * U)
	root.add_child(keys)
	return root


## 一格：點下去，裡面的東西先跳起來再拋竿
func _well(root: Control, r: Rect2i, cb: Callable, on: bool) -> Button:
	var b := Button.new()
	for s in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	b.disabled = not on
	root.add_child(b)
	b.position = Vector2(r.position) * U
	b.size = Vector2(r.size) * U
	b.pressed.connect(func() -> void:
		if _busy_pick:
			return
		_busy_pick = true
		Sfx.play("button", 1.1)
		var ic: Control = b.get_child(0)
		var y := ic.position.y
		b.z_index = 1
		var tw := root.create_tween()
		tw.tween_method(func(t: float) -> void: ic.position.y = y - roundf(sin(t * PI) * 12.0) * U, 0.0, 1.0, 0.32)
		tw.tween_callback(cb))
	return b


func _goods_pic(b: Control, id: String, at: Vector2) -> Control:
	var ic: Control = load("res://scripts/ui/item_icon.gd").make(id, 16.0 * U)
	b.add_child(ic)
	ic.size = Vector2(16, 16) * U
	ic.position = at * U
	return ic


## 碼頭的木板：一條一條橫的，釘子、木紋
func _planks(img: Image, y0: int) -> void:
	_r(img, 0, y0 - 1, W, 1, INK)
	var y := y0
	var k := 0
	while y < H:
		var h := 9 + k * 2
		var c := Color("#c08a55") if k % 2 else Color("#b98350")
		_r(img, 0, y, W, h, c)
		_r(img, 0, y, W, 1, c.lightened(0.22))
		_r(img, 0, y + h - 1, W, 1, Color("#7a4f2e"))
		for i in 7:
			_r(img, (i * 41 + k * 23) % W, y + 2 + (i * 5 + k) % maxi(1, h - 4), 9 + i % 3 * 4, 1, c.darkened(0.1))
		for x: int in [6, W - 8]:
			_r(img, x, y + h / 2, 2, 2, Color("#6e4529"))
		y += h
		k += 1


## 打開的釣具箱：蓋子往後開，上層魚餌、下層作物，前面一塊扣環
func _tackle(img: Image, tall: int, rows: int) -> void:
	var w := BOX_W
	var y0 := 22
	_r(img, 4, y0 + tall, w - 4, 3, Color(0.2, 0.12, 0.05, 0.25))
	# 蓋子的內側
	for y in 23:
		var inset := 12 - y / 2
		_r(img, 2 + inset, y, w - inset * 2, 1, INK if y == 0 else TIN.darkened(0.3))
		_r(img, 2 + inset, y, 2, 1, INK)
		_r(img, w - inset, y, 2, 1, INK)
	_r(img, 17, 2, w - 30, 1, TIN.darkened(0.1))
	for k in 5:  # 別在蓋子上的魚鉤和浮標
		var hx := (w - 57) / 2 + k * 14
		if k % 2:
			_r(img, hx, 7, 5, 4, Color("#e5484d"))
			_r(img, hx, 11, 5, 3, Color("#fffaf0"))
			_r(img, hx + 2, 5, 1, 2, INK)
		else:
			_r(img, hx + 3, 6, 1, 8, Color("#dfe6ea"))
			_r(img, hx, 14, 4, 1, Color("#dfe6ea"))
			_r(img, hx, 12, 1, 2, Color("#dfe6ea"))
	# 箱身
	_box(img, 2, y0, w, tall, TIN)
	_r(img, 3, y0 + 1, w - 2, 1, TIN.lightened(0.4))
	_r(img, 3, y0 + tall - 3, w - 2, 2, TIN.darkened(0.25))
	for q: Array in [[3, y0 + 4, BAIT_H - 4, 1]] if rows == 0 else [[3, y0 + 4, BAIT_H - 4, 1], [4, y0 + BAIT_H + 3, CROP_H - 2, rows]]:
		var n := int(q[0])
		var cw := (w - 12) / n
		for k in n * int(q[3]):
			var x := (10 if n == 3 else 9) + k % n * cw
			var y := int(q[1]) + k / n * CROP_H
			_box(img, x, y, cw - 2, int(q[2]), WELL)
			_r(img, x + 1, y + 1, cw - 4, 2, WELL.darkened(0.16))
			_r(img, x + 1, y + 3, 1, int(q[2]) - 4, WELL.darkened(0.08))
	if rows > 0:
		_r(img, 3, y0 + BAIT_H + 1, w - 2, 1, TIN.darkened(0.3))
	var ly := y0 + tall - 12
	_r(img, 3, ly, w - 2, 1, TIN.darkened(0.3))
	_box(img, w / 2 - 8, ly - 1, 20, 9, Color("#e0b24a"))
	_r(img, w / 2 - 7, ly, 18, 1, Color("#f7dc8c"))
	_r(img, w / 2 - 1, ly + 3, 6, 2, INK)
