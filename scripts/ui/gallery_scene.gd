extends "res://scripts/ui/home_ground.gd"
## 收藏頁的滿版場景（2026-12-26）：一間小展覽室。牆上一次掛一個系列的畫，按箭頭或左右滑換系列；
## 地上是貼紙簿、這個系列的獎品、物品圖鑑的櫃子。

const Achievements = preload("res://scripts/core/achievements.gd")
const Collection = preload("res://scripts/core/collection.gd")
const Board = preload("res://scripts/ui/sign_board.gd")
const FLOOR := 128  # 地板高（格，含導覽列）
const PIC_TOP := 46

static var _room := -1  # 現在在哪個系列；-1＝還沒決定
static var _rooms := []  # [[系列, [[關卡, 關卡資料]…]]…]，關卡不會變，算一次就留著

var _from := Vector2.ZERO
var _slid := false  # 這一下是滑動：放開時不要又打開那張畫


func open() -> void:
	m._clear()
	m._back_cb = m.show_main
	m._show_tabs("gallery")
	if _rooms.is_empty():
		_rooms = _sort()
	if _room < 0:
		_room = _first()
	var root := Control.new()
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	m.add_child(root)
	m.move_child(root, m._margin.get_index())
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.set_meta("page", self)
	root.set_meta("indoor", true)
	m._home_scene = root
	for c: Control in [m._margin, m._content]:
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	W = ceili(m.size.x / U)
	H = ceili((m.size.y - Ui.safe_insets(m).y) / U)
	_oy = int(Ui.safe_insets(m).x / U)
	_view = root
	var tall := ceili(m.size.y / U)
	var img := Image.create(W, tall, false, Image.FORMAT_RGBA8)
	_paint_room(img)
	var bg := TextureRect.new()
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(W, tall) * U
	bg.mouse_filter = Control.MOUSE_FILTER_STOP
	bg.gui_input.connect(_swipe)
	root.add_child(bg)
	_hang(bg, img)
	_head(root)
	_floor_things(root, img)
	bg.texture = ImageTexture.create_from_image(img)


func _tr(s: String) -> String:
	return TranslationServer.translate(s)


# ================= 系列 =================

static func _sort() -> Array:
	var of := {}
	for p: Dictionary in APictures.PICTURES:
		of[String(p["id"])] = String(p.get("series", ""))
	var by := {}
	for i in range(1, LevelLib.count("a") + 1):
		var d := LevelLib.load_level("a", i)
		if d.has("picture"):
			var sid := String(of.get(String(d["picture"]["id"]), ""))
			if not by.has(sid):
				by[sid] = []
			by[sid].append([i, d])
	var out := []
	for se: Dictionary in APictures.SERIES:
		if by.has(se["id"]):
			out.append([se, by[se["id"]]])
	return out


## 這個系列拿到 3 星的有幾張
func _three(k: int) -> int:
	return _rooms[k][1].filter(func(e: Array) -> bool: return SaveData.stars("a", int(e[0])) >= 3).size()


func _ready_gift(k: int) -> bool:
	return _three(k) >= _rooms[k][1].size() and not SaveData.store.series_claimed(String(_rooms[k][0]["id"]) + "_3star")


## 第一次進來：有獎品可以領的系列，不然就是最後過的那一關的系列
func _first() -> int:
	for k in _rooms.size():
		if _ready_gift(k):
			return k
	var best := 0
	var top := 0
	for k in _rooms.size():
		for e: Array in _rooms[k][1]:
			if int(e[0]) > top and SaveData.is_cleared("a", int(e[0])):
				top = int(e[0])
				best = k
	return best


func _go(step: int) -> void:
	_room = posmod(_room + step, _rooms.size())
	Sfx.play("tap")
	open()


func _swipe(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
		if ev.pressed:
			_from = ev.global_position
			_slid = false
		elif absf(ev.global_position.x - _from.x) > 90.0 and absf(ev.global_position.x - _from.x) > absf(ev.global_position.y - _from.y) * 1.5:
			_slid = true
			_go(1 if ev.global_position.x < _from.x else -1)


# ================= 房間 =================

func _paint_room(img: Image) -> void:
	var fl := H - FLOOR
	_r(img, 0, 0, W, fl, Color("#7fa39a"))
	for x in range(0, W, 12):  # 壁紙：直條和小花
		_r(img, x, 0, 6, fl, Color("#86aaa1"))
	for y in range(8, fl - 14, 18):
		for x in range(9, W, 24):
			var ox := x + (12 if (y / 18) % 2 == 1 else 0)
			for q: Array in [[0, -1], [-1, 0], [1, 0], [0, 1]]:
				_px(img, ox + int(q[0]), y + int(q[1]), Color("#9dbdb2"))
	_r(img, 0, _oy + 34, W, 1, INK)  # 掛畫的木條
	_r(img, 0, _oy + 35, W, 3, Color("#a8703f"))
	_r(img, 0, _oy + 35, W, 1, Color("#c99a5e"))
	_r(img, 0, _oy + 38, W, 1, INK)
	_r(img, 0, fl - 9, W, 9, Color("#8a5a34"))  # 踢腳板
	_r(img, 0, fl - 10, W, 1, INK)
	_r(img, 0, fl - 9, W, 2, Color("#b07a4a"))
	_r(img, 0, fl - 1, W, 1, INK)
	for y in range(fl, img.get_height()):
		var k := (y - fl) / 14
		for x in W:
			var c := Color("#c4935f") if k % 2 == 0 else Color("#cb9b67")
			if (y - fl) % 14 == 13 or (x + (22 if k % 2 == 0 else 0)) % 45 == 0:
				c = Color("#a87848")
			img.set_pixel(x, y, c)
	var cy := H - 74  # 地毯
	for y in range(-17, 18):
		var half := int(82.0 * sqrt(maxf(0.0, 1.0 - y * y / 306.0)))
		var edge := absi(y) > 14
		_r(img, W / 2 - half, cy + y, half * 2, 1, Color("#8f3f3c") if edge else Color("#b9534c"))
		if not edge:
			_r(img, W / 2 - half, cy + y, 3, 1, Color("#8f3f3c"))
			_r(img, W / 2 + half - 3, cy + y, 3, 1, Color("#8f3f3c"))
			if absi(y) < 12 and half > 12:
				_r(img, W / 2 - half + 6, cy + y, 1, 1, Color("#f0c987"))
				_r(img, W / 2 + half - 7, cy + y, 1, 1, Color("#f0c987"))


## 系列的牌子和左右箭頭
func _head(root: Control) -> void:
	var se: Dictionary = _rooms[_room][0]
	var list: Array = _rooms[_room][1]
	var got := list.filter(func(e: Array) -> bool: return SaveData.is_cleared("a", int(e[0]))).size()
	var img := Image.create(W, 34, false, Image.FORMAT_RGBA8)
	_slab(img, 38, 8, W - 76, 21, false)
	for left: bool in [true, false]:  # 箭頭
		for y in 17:
			var t := 8 - absi(y - 8)
			for x in 9 + t:
				var c := Color("#f0913f") if y > 1 else Color("#ffb871")
				if y == 0 or y == 16 or x == 0 or x >= 7 + t:
					c = INK
				elif y > 13:
					c = Color("#cf6d28")
				var gx := 26 - x if left else W - 27 + x
				_px(img, gx, 10 + y, c)
	var sign := TextureRect.new()
	sign.texture = ImageTexture.create_from_image(img)
	sign.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	sign.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	sign.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(sign, 0, _oy, W, 34)
	_text(_tr(String(se["name"])), 32, 42, _oy + 9, W - 84, "ink")
	_text("%d / %d" % [got, list.size()], 20, 42, _oy + 20, W - 84, "ink")
	for step: int in [-1, 1]:
		var b := _hit(3 if step < 0 else W - 35, _oy + 4, 32, 29, _go.bind(step))
		b.set_meta("go", step)
	for k in _rooms.size():  # 別的系列有獎品可以領：箭頭上亮紅點
		if k != _room and _ready_gift(k):
			var dot := Panel.new()
			var ds := StyleBoxFlat.new()
			ds.bg_color = Color("#e5484d")
			ds.border_color = INK
			ds.set_border_width_all(4)
			ds.anti_aliasing = false
			dot.add_theme_stylebox_override("panel", ds)
			dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_put(dot, W - 14, _oy + 7, 5, 5)
			break


func _hit(x: float, y: float, w: float, h: float, cb: Callable) -> Button:
	var b := Button.new()
	for s in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	b.pressed.connect(cb)
	_put(b, x, y, w, h)
	return b


# ================= 牆上的畫 =================

func _hang(wall: Control, img: Image) -> void:
	var list: Array = _rooms[_room][1]
	var cols := 3 if list.size() <= 6 else (4 if list.size() <= 12 else 5)
	var rows := ceili(list.size() / float(cols))
	var top := PIC_TOP + _oy
	var space := H - FLOOR - 12 - top
	var step := mini(space / rows, 62)
	var cw := (W - 8) / float(cols)
	top += (space - step * rows) / 2
	var room := minf(cw * U - 44.0, step * U - 52.0)  # 畫的大小（像素），留給相框和釘子
	for i in list.size():
		var row := i / cols
		var n := mini(cols, list.size() - row * cols)  # 最後一排置中
		var cx := W / 2.0 + (i % cols - (n - 1) / 2.0) * cw
		var y := top + row * step
		var lv := int(list[i][0])
		var pic: Array = list[i][1]["picture"]["rows"]
		var done := SaveData.is_cleared("a", lv)
		var cell := floorf(room / maxf(pic.size(), String(pic[0]).length()))
		var pv: Control = PictureView.make(pic, cell, not done)
		pv.framed = done
		var box := pv.custom_minimum_size
		var at := Vector2(floorf(cx * U - box.x / 2.0), y * U + 34.0 + floorf((room - box.y) / 2.0))
		var nx := int(cx)
		if done:  # 釘子和兩條線
			var h := maxi(2, int(at.y / U) - 3 - y)
			for k in h + 1:
				for s: int in [-1, 1]:
					_px(img, nx + s * int(k * 7.0 / h), y + k, Color("#f0e2c0"))
			_r(img, nx - 1, y - 1, 3, 3, INK)
			_px(img, nx, y, Color("#f5c84c"))
			var ow := int(box.x / U) + 8
			_r(img, int(at.x / U) - 3, int((at.y + box.y) / U) + 4, ow, 2, Color(0.2, 0.3, 0.28, 1.0).lerp(Color("#7fa39a"), 0.55))
		else:  # 還沒拆的：一張釘著的紙
			var pr := Rect2i(int(at.x / U) - 3, int(at.y / U) - 3, int(box.x / U) + 7, int(box.y / U) + 7)
			_r(img, pr.position.x, pr.position.y + 1, pr.size.x + 1, pr.size.y, Color("#64877f"))
			_r(img, pr.position.x, pr.position.y, pr.size.x, pr.size.y, Color("#efe4cb"))
			_r(img, pr.position.x, pr.end.y - 1, pr.size.x, 1, Color("#d8c8a4"))
			_r(img, nx - 1, pr.position.y - 1, 2, 2, Color("#c23b35"))
		var b := Button.new()
		for s in ["normal", "hover", "pressed", "focus"]:
			b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
		b.gui_input.connect(_swipe)  # 從畫上開始滑也算
		b.position = Vector2(cx - cw / 2.0, y) * U
		b.size = Vector2(cw, step) * U
		b.set_meta("pic", lv)
		b.pressed.connect(_look.bind(list[i]))
		wall.add_child(b)
		pv.position = at - b.position
		b.add_child(pv)
		if SaveData.stars("a", lv) >= 3:  # 三星的角落貼一顆星
			var st: Control = PageDeco._icon("star", 32.0)
			st.mouse_filter = Control.MOUSE_FILTER_IGNORE
			st.position = pv.position + box + Vector2(-14, -16)
			st.size = Vector2(32, 32)
			b.add_child(st)


## 點一張畫：放大看
func _look(e: Array) -> void:
	if _slid:
		return
	var lv := int(e[0])
	var pic: Dictionary = e[1]["picture"]
	var done := SaveData.is_cleared("a", lv)
	var rows: Array = pic["rows"]
	var pv: Control = PictureView.make(rows, floorf(320.0 / maxf(rows.size(), String(rows[0]).length())), not done)
	pv.framed = done
	var pad := MarginContainer.new()
	for s in ["left", "right", "top", "bottom"]:
		pad.add_theme_constant_override("margin_" + s, 24)
	pad.add_child(pv)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	v.add_child(pad)
	if done:
		v.add_child(load("res://scripts/ui/star_row.gd").make(SaveData.stars("a", lv), 44.0))
	Board.use("hang")
	m._dialog = Ui.overlay(m, _tr(String(pic["name"])) if done else "？", _tr("第 %d 關") % lv, Ui.TEXT, [[_tr("關閉"), m._close_dialog]], v)
	_tap_out(m._dialog)


func _tap_out(d: Control) -> void:
	d.gui_input.connect(func(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.pressed:
			m._close_dialog())
	if d.get_child_count() > 0:
		(d.get_child(0) as Control).mouse_filter = Control.MOUSE_FILTER_IGNORE


# ================= 地上的東西 =================

func _floor_things(root: Control, img: Image) -> void:
	var y := H - 60
	_album(img, 32, y)
	_stand(img, W / 2, y)
	_cabinet(img, W - 32, y)
	var have: Array = SaveData.store.data["stickers"]
	_label(32, y, _tr("貼紙簿"), "%d / %d" % [have.size(), Achievements.LIST.size()])
	var pr: Array = Collection.progress(SaveData.store)
	_label(W - 32, y, _tr("物品圖鑑"), "%d / %d" % [int(pr[0]), int(pr[1])])
	_hit(4, y - 46, 56, 70, _stickers).set_meta("thing", "stickers")
	_hit(W - 60, y - 46, 56, 70, func() -> void: load("res://scripts/ui/collection_page.gd").new(m).show()).set_meta("thing", "items")
	_gift(root, y)


func _label(cx: float, y: int, s: String, n: String) -> void:
	_text(s, 24, cx - 29, y + 3, 58, "light")
	_text(n, 20, cx - 29, y + 12, 58, "light")


## 斜斜的木架上攤開一本貼紙簿
func _album(img: Image, cx: int, y: int) -> void:
	var g := Image.create(50, 50, false, Image.FORMAT_RGBA8)
	_r(g, 23, 24, 4, 22, Color("#8a5a34"))
	_r(g, 14, 45, 22, 3, Color("#a8703f"))
	_r(g, 5, 28, 40, 3, Color("#a8703f"))
	_r(g, 4, 6, 42, 23, Color("#c0463f"))
	_r(g, 6, 4, 18, 23, Color("#fffaf0"))
	_r(g, 26, 4, 18, 23, Color("#fffaf0"))
	_r(g, 23, 5, 4, 22, Color("#e6d8b8"))
	for q: Array in [[10, 8, "#f5c84c"], [18, 9, "#e5484d"], [11, 18, "#5b8fd6"], [19, 19, "#3fa34d"], [31, 9, "#f39a4c"], [39, 8, "#5b8fd6"], [32, 19, "#e5484d"]]:
		PixelUi._disc(g, float(q[0]), float(q[1]), 2.6, Color(String(q[2])))
	PixelUi._outline(g)
	img.blend_rect(g, Rect2i(0, 0, 50, 50), Vector2i(cx - 25, y - 48))


## 放獎品的小台子
func _stand(img: Image, cx: int, y: int) -> void:
	var g := Image.create(40, 24, false, Image.FORMAT_RGBA8)
	_r(g, 4, 2, 32, 4, Color("#f5cf9d"))
	_r(g, 4, 5, 32, 2, Color("#bd8450"))
	_r(g, 8, 7, 24, 12, Color("#c98f55"))
	_r(g, 8, 7, 3, 12, Color("#d9a368"))
	_r(g, 5, 19, 30, 3, Color("#a8703f"))
	PixelUi._outline(g)
	img.blend_rect(g, Rect2i(0, 0, 40, 24), Vector2i(cx - 20, y - 22))


## 玻璃門的櫃子，裡面一格一格
func _cabinet(img: Image, cx: int, y: int) -> void:
	var g := Image.create(46, 52, false, Image.FORMAT_RGBA8)
	_r(g, 3, 3, 40, 44, Color("#a8703f"))
	_r(g, 2, 2, 42, 4, Color("#c99a5e"))
	for x: int in [6, 24]:
		_r(g, x, 9, 16, 34, Color("#5a3b22"))
		for yy: int in [19, 30]:
			_r(g, x, yy, 16, 2, Color("#c99a5e"))
	for q: Array in [[10, 15, "#f5c84c"], [17, 15, "#e5484d"], [10, 26, "#5b8fd6"], [18, 26, "#c98f55"], [12, 38, "#3fa34d"], [28, 15, "#8fd0e8"], [35, 15, "#3fa34d"], [29, 26, "#f39a4c"], [36, 26, "#f7b7c8"], [32, 38, "#f5c84c"]]:
		PixelUi._disc(g, float(q[0]), float(q[1]) + 0.5, 2.8, Color(String(q[2])))
	for x: int in [8, 26]:
		for k in 5:
			_px(g, x + k, 14 - k, Color("#ffffff", 0.35))
	_r(g, 21, 25, 1, 3, Color("#f5c84c"))
	_r(g, 24, 25, 1, 3, Color("#f5c84c"))
	_r(g, 6, 47, 4, 3, Color("#7d5233"))
	_r(g, 36, 47, 4, 3, Color("#7d5233"))
	PixelUi._outline(g)
	img.blend_rect(g, Rect2i(0, 0, 46, 52), Vector2i(cx - 23, y - 50))


## 這個系列全部三星的獎品：還沒領是禮物盒，領了就擺出來
func _gift(root: Control, y: int) -> void:
	var se: Dictionary = _rooms[_room][0]
	var total: int = _rooms[_room][1].size()
	var key := String(se["id"]) + "_3star"
	var claimed: bool = SaveData.store.series_claimed(key)
	var can := _ready_gift(_room)
	var g := Image.create(30, 28, false, Image.FORMAT_RGBA8)
	_r(g, 5, 12, 20, 14, Color("#5b8fd6"))
	_r(g, 5, 24, 20, 2, Color("#4677bb"))
	_r(g, 13, 12, 4, 14, Color("#f5c84c"))
	if claimed:  # 蓋子打開靠在旁邊
		_r(g, 6, 12, 18, 3, Color("#2f4f80"))
		for k in 12:  # 蓋子斜靠在右邊
			_r(g, 24 + k / 4, 14 + k, 3, 1, Color("#7aa8e6") if k != 5 and k != 6 else Color("#ffe066"))
	else:
		_r(g, 4, 9, 22, 4, Color("#7aa8e6"))
		_r(g, 13, 9, 4, 4, Color("#ffe066"))
		PixelUi._disc(g, 11, 6, 2.8, Color("#f5c84c"))
		PixelUi._disc(g, 19, 6, 2.8, Color("#f5c84c"))
	PixelUi._outline(g)
	var t := TextureRect.new()
	t.texture = ImageTexture.create_from_image(g)
	t.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(t, W / 2 - 15, y - 47, 30, 28)
	if can:  # 可以領：一直跳
		var tw := t.create_tween().set_loops()
		tw.tween_property(t, "position:y", t.position.y - 3 * U, 0.18)
		tw.tween_property(t, "position:y", t.position.y, 0.18)
		tw.tween_interval(0.7)
	if claimed or can:
		_text(_tr("已領取" if claimed else "領取"), 24, W / 2 - 29, y + 3, 58, "light")
	else:
		var ic: Control = PageDeco._icon("star", 32.0)
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_put(ic, W / 2 - 18, y + 3, 8, 8)
		_text("%d / %d" % [_three(_room), total], 24, W / 2 - 9, y + 3, 32, "light", true)
	_hit(W / 2 - 24, y - 48, 48, 66, func() -> void:
		if can:
			m._claim_reward(key, se["reward3"])
		else:
			_prize(se, claimed)).set_meta("thing", "gift")


## 還不能領（或領過了）：吊牌上看獎品長什麼樣子
func _prize(se: Dictionary, claimed: bool) -> void:
	var kind := ""
	for k: String in m.REWARD_KIND:
		if se["reward3"].has(k):
			kind = k
	var p: Dictionary = m.Products.find(String(se["reward3"][kind]))
	var pv: Control = load("res://scripts/ui/store_page.gd").new(m)._preview(p, kind)
	Board.use("tag")
	m._dialog = Ui.overlay(m, _tr(String(p["name"])), _tr("已領取") if claimed else _tr("「%s」全 3 星") % _tr(String(se["name"])), Ui.TEXT, [[_tr("關閉"), m._close_dialog]], pv)
	_tap_out(m._dialog)


## 貼紙簿：一本翻開的筆記本
func _stickers() -> void:
	var root := ColorRect.new()
	root.color = Color(0.25, 0.16, 0.06, 0.45)
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	m.add_child(root)
	m._dialog = root
	var p := PanelContainer.new()
	var pad := StyleBoxEmpty.new()
	pad.content_margin_left = 18
	pad.content_margin_right = 18
	pad.content_margin_top = 56
	pad.content_margin_bottom = 24
	p.add_theme_stylebox_override("panel", pad)
	p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	p.draw.connect(func() -> void: Board._paint_note(p))
	p.position = Vector2(floorf((m.size.x - 668.0) / 2.0 / U) * U, 48 + _oy * U)
	p.size = Vector2(668, (H - _oy) * U - 176)
	root.add_child(p)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 14)
	p.add_child(v)
	var have: Array = SaveData.store.data["stickers"]
	v.add_child(Ui.label("%s　%d / %d" % [_tr("貼紙簿"), have.size(), Achievements.LIST.size()], 34, INK))
	var sc := ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	v.add_child(sc)
	var grid: GridContainer = m._sticker_grid()
	grid.size_flags_horizontal = Control.SIZE_EXPAND | Control.SIZE_SHRINK_CENTER
	for b: Button in grid.get_children():
		b.mouse_filter = Control.MOUSE_FILTER_PASS
	sc.add_child(grid)
	var b := Ui.button(_tr("關閉"), Vector2(0, 80))
	Board.key(b, Ui.PANEL)
	b.pressed.connect(m._close_dialog)
	v.add_child(b)
	_tap_out(root)
	p.mouse_filter = Control.MOUSE_FILTER_STOP  # 點貼紙看條件，不要連簿子一起關
