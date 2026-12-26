extends "res://scripts/ui/home_ground.gd"
## 商店滿版場景（2026-12-26 開發者：「商店呢」）：木頭貨架擺商品、櫃檯上的東西切換分類、熊木匠看店。
## 架上只有圖和價錢，名稱和按鍵在點開的吊牌上。

const Products = preload("res://scripts/core/products.gd")
const Scoring = preload("res://scripts/core/scoring.gd")
const Release = preload("res://scripts/core/release.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")
const SkinPreview = preload("res://scripts/ui/skin_preview.gd")
const PixelPets = preload("res://scripts/ui/pixel_pets.gd")
const ItemIcon = preload("res://scripts/ui/item_icon.gd")
const Board = preload("res://scripts/ui/sign_board.gd")

const ROW := 52   # 一層貨架的高（格）
const LEDGE := 30 # 櫃檯東西後面留白，貨不要從後面露出來（格）
const TOP := 36   # 貨架從哪裡開始（格）
const BEAR := 71  # 熊木匠的帽子到櫃檯面（格）
const HOW := {"fish": "釣魚", "expedition": "探險第 10 層", "festival": "祭典全部過關", "summit": "探險第 15 層", "stickers": "集滿貼紙"}

static var _at := {}  # 每個分類捲到哪裡

var page  # StorePage：買、換上的動作都在那裡
var _desk := 0  # 櫃檯面的位置（格）
var _t := 0.0
var _pets := []  # 會動的：每 0.1 秒重畫


func open(store) -> void:
	page = store
	m._clear()
	m._store_page = store
	m._back_cb = m.show_main
	m._show_tabs("store")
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
	H = ceili(m.size.y / U)
	_desk = H - 57 - int(Ui.safe_insets(m).y / U)
	_view = root
	var bg := TextureRect.new()
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_paint_wall(img)
	bg.texture = ImageTexture.create_from_image(img)
	bg.size = Vector2(W, H) * U
	root.add_child(bg)
	var rows := _shelves()
	var fits: bool = rows * ROW + TOP < _desk - 90
	if page.tab == "items":
		fits = rows * _tall(rows) + TOP <= _desk - BEAR + 2
	if fits:
		_keeper(root)
	var desk := TextureRect.new()
	desk.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	desk.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	desk.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var di := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_paint_desk(di)
	desk.size = Vector2(W, H) * U
	root.add_child(desk)
	_tabs(di)
	desk.texture = ImageTexture.create_from_image(di)
	_head(root)
	var ti := Timer.new()
	ti.wait_time = 0.1
	ti.autostart = true
	ti.timeout.connect(func() -> void:
		_t += 0.1
		for c: Control in _pets:
			if c.is_visible_in_tree():
				c.queue_redraw())
	root.add_child(ti)


func _tr(s: String) -> String:
	return TranslationServer.translate(s)


# ================= 店面 =================

func _paint_wall(img: Image) -> void:
	_r(img, 0, 0, W, H, Color("#b98652"))
	for x in range(0, W, 18):  # 直的木牆
		_r(img, x, 0, 1, H, Color("#94673c"))
		_r(img, x + 1, 0, 1, H, Color("#c99762"))
	for x: int in [3, W - 9]:  # 貨架兩邊的柱子
		_r(img, x, 20, 6, H - 20, INK)
		_r(img, x + 1, 20, 4, H - 20, Color("#8a5a34"))
		_r(img, x + 1, 20, 1, H - 20, Color("#a8703f"))
	_r(img, 9, 20, W - 18, H - 20, Color("#6d4527"))
	for y in range(28, H, 9):
		_r(img, 9, y, W - 18, 1, Color("#623d22"))
	_r(img, 9, _desk - LEDGE, W - 18, 2, INK)  # 貨架底
	_r(img, 9, _desk - LEDGE + 2, W - 18, 3, Color("#a8703f"))
	_r(img, 9, _desk - LEDGE + 5, W - 18, LEDGE, Color("#573619"))


func _paint_desk(img: Image) -> void:
	_r(img, 0, _desk + 8, W, H - _desk - 8, Color("#a8703f"))
	for x in range(0, W, 30):
		_r(img, x, _desk + 8, 1, H - _desk - 8, Color("#7d5233"))
		_r(img, x + 1, _desk + 8, 1, H - _desk - 8, Color("#bd8450"))
	_r(img, 0, _desk + 8, W, 2, Color("#7d5233"))
	_slab(img, -4, _desk, W + 8, 9, false)


## 雨棚、金幣、「？」
func _head(root: Control) -> void:
	var top: float = floorf(Ui.safe_insets(m).x / U) * U
	var cloth := ColorRect.new()
	cloth.color = Color("#d9534f")
	cloth.size = Vector2(m.size.x, top)
	cloth.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(cloth)
	var aw: Control = PageDeco.awning(112)
	aw.position = Vector2(0, top)
	aw.size = Vector2(m.size.x, 112)
	root.add_child(aw)
	var tag := PanelContainer.new()
	tag.add_theme_stylebox_override("panel", _tag_box(Color("#fff6e0")))
	tag.position = Vector2(28, 24 + top)
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var pt: Control = Ui.price_tag(SaveData.store.gold(), 28, INK)
	pt.set_anchors_preset(Control.PRESET_TOP_LEFT)
	for l: Label in pt.find_children("*", "Label", true, false):
		l.set_meta("gold_badge", true)
	tag.add_child(pt)
	root.add_child(tag)
	var ask := Ui.button("？", Vector2(76, 76))
	ask.position = Vector2(m.size.x - 104, 16 + top)
	ask.pressed.connect(page._store_rules)
	root.add_child(ask)


func _tag_box(face: Color) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = face
	s.border_color = INK
	s.set_border_width_all(4)
	s.anti_aliasing = false
	s.set_content_margin_all(5)
	s.content_margin_left = 12
	s.content_margin_right = 12
	return s


## 熊木匠站在櫃檯後面（貨少的分類才看得到）
func _keeper(root: Control) -> void:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	root.add_child(c)
	_pets.append(c)
	c.draw.connect(func() -> void: PixelPets.draw(c, "bear", Vector2(floorf(W / 2.0) * U, (_desk - 16) * U), 8.0, _t, 1.0))


# ================= 櫃檯上的分類 =================

func _tabs(img: Image) -> void:
	var list: Array = page.TABS.filter(func(t: Array) -> bool: return Release.IAP or t[0] != "featured")
	var step := float(W) / list.size()
	for i in list.size():
		var id := String(list[i][0])
		var on: bool = page.tab == id
		var cx := int(step * (i + 0.5))
		_ornament(img, id, cx, _desk + 3 - (3 if on else 0))
		var plate := Panel.new()
		var ps := _tag_box(Color("#ffb871") if on else Color("#fff6e0"))
		plate.add_theme_stylebox_override("panel", ps)
		plate.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_put(plate, step * i + 2, _desk + 13, step - 4, 13)
		var l := _text(_tr(String(list[i][1])), 24, step * i + 4, _desk + 15, step - 8, "ink")
		l.z_index = 1
		var b := Button.new()
		b.flat = true
		b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
		b.set_meta("tab", id)
		b.pressed.connect(func() -> void:
			Sfx.play("tap")
			page._switch_tab(id))
		_put(b, step * i, _desk - 25, step, 53)


## 櫃檯上的東西，站在 y 這條線上
func _ornament(img: Image, id: String, cx: int, y: int) -> void:
	var g := Image.create(34, 32, false, Image.FORMAT_RGBA8)
	match id:
		"items":  # 工具箱
			_r(g, 11, 8, 12, 2, Color("#8f949e"))
			_r(g, 11, 8, 2, 6, Color("#8f949e"))
			_r(g, 21, 8, 2, 6, Color("#8f949e"))
			_r(g, 5, 13, 24, 16, Color("#d9534f"))
			_r(g, 5, 13, 24, 2, Color("#f08a80"))
			_r(g, 5, 19, 24, 2, Color("#a83a38"))
			_r(g, 15, 18, 4, 5, Color("#f5c84c"))
		"pets":  # 寵物碗
			_r(g, 6, 19, 22, 10, Color("#5b8fd6"))
			_r(g, 4, 25, 26, 4, Color("#4677bb"))
			_r(g, 6, 19, 22, 2, Color("#8fb8ee"))
			for k in 6:
				PixelUi._disc(g, 9.0 + k * 3.2, 17.0 - (k % 2) * 2.0, 2.4, Color("#a86c3e") if k % 2 == 0 else Color("#c98f55"))
			for q: Array in [[15, 24, 4, 3], [13, 22, 2, 2], [16, 21, 2, 2], [19, 22, 2, 2]]:
				_r(g, q[0], q[1], q[2], q[3], Color("#fff8e8"))
		"cabin":  # 小木屋模型
			for k in 10:
				_r(g, 7 + (9 - k), 5 + k, 2 + k * 2, 1, Color("#8a5a34") if k % 3 else Color("#7a4d2b"))
			for k in 8:
				_r(g, 6 - (k if k < 2 else 2), 13 + k / 4, 22 + (k if k < 2 else 2) * 2, 1, Color("#7a4d2b"))
			_r(g, 7, 15, 20, 14, Color("#d9a368"))
			for k in [18, 22, 26]:
				_r(g, 7, k, 20, 1, Color("#bd8450"))
			_r(g, 10, 20, 6, 9, Color("#7a4d2b"))
			_r(g, 19, 19, 5, 5, Color("#ffe066"))
		"looks":  # 三塊積木
			PixelUi._block(g, 3, 17, 12, Color("#e5484d"))
			PixelUi._block(g, 17, 17, 12, Color("#5b8fd6"))
			PixelUi._block(g, 10, 5, 12, Color("#f5c84c"))
		"music":  # 留聲機
			_r(g, 5, 21, 22, 8, Color("#a8703f"))
			_r(g, 5, 21, 22, 2, Color("#c99a5e"))
			_r(g, 7, 18, 16, 3, Color("#3a3a44"))
			_r(g, 14, 18, 3, 2, Color("#e5484d"))
			_r(g, 22, 10, 2, 10, Color("#d9a33a"))
			for k in 9:
				_r(g, 14 + k, 3 + k / 2, 1, 14 - k, Color("#f5c84c") if k > 1 else Color("#c98a2a"))
		_:  # 禮物
			_r(g, 6, 12, 22, 17, Color("#5baa5a"))
			_r(g, 15, 12, 4, 17, Color("#f5c84c"))
			_r(g, 5, 10, 24, 4, Color("#7cc47a"))
			PixelUi._disc(g, 13, 8, 3, Color("#f5c84c"))
			PixelUi._disc(g, 21, 8, 3, Color("#f5c84c"))
	PixelUi._outline(g)
	img.blend_rect(g, Rect2i(0, 0, 34, 32), Vector2i(cx - 17, y - 30))


# ================= 貨架 =================

## 分類的貨：[[小標, [[商品, 種類]…]]…]
func _wares() -> Array:
	var st = SaveData.store
	var pick := func(list: Array, kind: String) -> Array:
		var out := []
		for p: Dictionary in list:
			var id := String(p["id"])
			var owned := Products.owns(st, id)
			if not owned and (bool(p.get("code", false)) or ((p.has("pass") or p.has("iap")) and not Release.IAP)):
				continue  # 拿不到的不擺
			if p.has("boss") and not Products.boss_pet_open(st, id):
				continue
			out.append([p, kind])
		return out
	match page.tab:
		"items":
			return [["", pick.call(Products.GOLD_ITEMS, "item") + ([[Products.find("items_pack"), "iap"]] if Release.IAP else [])]]
		"pets":
			var all: Array = pick.call(Products.PETS, "pet")
			return [["", all.filter(func(e: Array) -> bool: return not e[0].has("boss"))], ["頭目夥伴", all.filter(func(e: Array) -> bool: return e[0].has("boss"))]]
		"cabin":
			return [["小屋擴建", pick.call(Products.EXPANSIONS, "expansion")], ["小屋主題", pick.call(Products.THEMES, "theme")]]
		"looks":
			return [["方塊造型", pick.call(Products.SKINS, "skin")], ["相框造型", pick.call(Products.FRAMES, "frame")], ["工具盤造型", pick.call(Products.TRAYS, "tray")]]
	return [["唱片", pick.call(Products.RECORDS, "record")], ["方塊音色", pick.call(Products.SOUNDS, "sound")]]


## 回傳擺了幾層
func _shelves() -> int:
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	_put(sc, 0, 28, W, _desk - 28 - LEDGE)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 0)
	sc.add_child(v)
	_pad(v, TOP - 28)
	var n := 0
	for sec: Array in _wares():
		var list: Array = sec[1]
		if list.is_empty():
			continue
		if String(sec[0]) != "":
			_section(v, _tr(String(sec[0])))
		if page.tab == "items":  # 只有三樣：一樣一層，一包幾個就擺幾個
			for e: Array in list:
				_pack(v, e[0], String(e[1]), _tall(list.size()))
				n += 1
			continue
		for i in range(0, list.size(), 3):
			_shelf(v, list.slice(i, i + 3))
			n += 1
	_pad(v, 4)
	var key: String = page.tab
	var at := int(_at.get(key, 0))
	v.resized.connect(func() -> void: sc.set_deferred("scroll_vertical", at), CONNECT_ONE_SHOT)
	sc.get_v_scroll_bar().value_changed.connect(func(x: float) -> void: _at[key] = int(x))
	return n


func _pad(v: VBoxContainer, h: int) -> void:
	var c := Control.new()
	c.custom_minimum_size = Vector2(0, h * U)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(c)


## 兩條繩子掛著的小木牌
func _section(v: VBoxContainer, s: String) -> void:
	var c := Control.new()
	c.custom_minimum_size = Vector2(0, 17 * U)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(c)
	var img := Image.create(W, 17, false, Image.FORMAT_RGBA8)
	for x: int in [W / 2 - 26, W / 2 + 25]:
		_r(img, x, 0, 1, 3, Color("#e8d3a0"))
	_slab(img, W / 2 - 34, 2, 68, 12, false)
	var t := TextureRect.new()
	t.texture = ImageTexture.create_from_image(img)
	t.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.size = Vector2(W, 17) * U
	c.add_child(t)
	var l := Ui.label(s, 24, INK)
	Ui.fit_clip(l, 14)
	l.position = Vector2(W / 2 - 31, 3) * U
	l.size = Vector2(62, 9) * U
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.add_child(l)


func _shelf(v: VBoxContainer, list: Array) -> void:
	var c := Control.new()
	c.custom_minimum_size = Vector2(0, ROW * U)
	c.mouse_filter = Control.MOUSE_FILTER_PASS
	v.add_child(c)
	c.draw.connect(_board.bind(c, 38))
	var step := (W - 20) / 3.0
	for i in list.size():
		var b := _ware(list[i][0], String(list[i][1]))
		b.position = Vector2(floorf(10 + step * i), 0) * U
		b.size = Vector2(floorf(step), ROW - 1) * U
		c.add_child(b)


## 層板，y 是板子上緣（格）
func _board(c: Control, y: int) -> void:
	var w := W * U
	c.draw_rect(Rect2(8 * U, y * U, w - 16 * U, 8 * U), INK)
	c.draw_rect(Rect2(8 * U, (y + 1) * U, w - 16 * U, 4 * U), Color("#e3b077"))
	c.draw_rect(Rect2(8 * U, (y + 1) * U, w - 16 * U, U), Color("#f5cf9d"))
	c.draw_rect(Rect2(8 * U, (y + 5) * U, w - 16 * U, 2 * U), Color("#bd8450"))
	c.draw_rect(Rect2(9 * U, (y + 8) * U, w - 18 * U, 2 * U), Color(0, 0, 0, 0.18))


## 道具一層多高：分滿雨棚到熊木匠帽子之間
func _tall(n: int) -> int:
	return clampi((_desk - BEAR - TOP) / maxi(n, 1), 44, 80)


## 一整層只放一種道具；右邊的小牌是手上有幾個
func _pack(v: VBoxContainer, p: Dictionary, kind: String, tall: int) -> void:
	var c := Control.new()
	c.custom_minimum_size = Vector2(0, tall * U)
	c.mouse_filter = Control.MOUSE_FILTER_PASS
	v.add_child(c)
	var y := tall - 14
	c.draw.connect(_board.bind(c, y))
	var b := Button.new()
	for s in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.set_meta("ware", String(p["id"]))
	b.position = Vector2(10, 0) * U
	b.size = Vector2(W - 20, tall - 1) * U
	b.pressed.connect(_ask.bind(p, kind))
	c.add_child(b)
	var n := int(p.get("count", 1))
	var side := 42 if tall >= 60 else 28
	var step := side + 6
	var x0 := (W - 20 - step * n + 6) / 2
	for i in n:
		var pic := _pic(p, kind)
		pic.custom_minimum_size = Vector2(side, side) * U
		pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pic.size = pic.custom_minimum_size
		pic.position = Vector2(x0 + step * i, y + 1 - side) * U
		b.add_child(pic)
	var gold := SaveData.store.gold()
	var what: Control
	if kind == "iap":
		what = Ui.label(Iap.price_label(String(p["id"])), 22, INK)
	else:
		what = Ui.price_tag(int(p["price_gold"]), 24, INK if gold >= int(p["price_gold"]) else Ui.DIM)
	_tag(b, what, Vector2((W - 20) / 2 - 21, y), 42)
	if kind == "item":
		var row := HBoxContainer.new()
		row.alignment = BoxContainer.ALIGNMENT_CENTER
		row.add_theme_constant_override("separation", 6)
		var bag: Control = load("res://scripts/ui/icon_view.gd").new()
		bag.kind = "bag"
		bag.custom_minimum_size = Vector2(40, 32)
		row.add_child(bag)
		var l := Ui.label(str(SaveData.item_count(String(p["item"]))), 24, INK)
		l.set_meta("have", String(p["item"]))
		row.add_child(l)
		_tag(b, row, Vector2(W - 20 - 32, y), 28, Color("#e2c48f"))


func _tag(b: Control, what: Control, at: Vector2, wide: int, face := Color("#fff6e0")) -> void:
	var tag := PanelContainer.new()
	tag.add_theme_stylebox_override("panel", _tag_box(face))
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	what.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for c: Control in what.find_children("*", "Control", true, false):
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tag.add_child(what)
	tag.position = at * U
	tag.size = Vector2(wide, 11) * U
	b.add_child(tag)


func _ware(p: Dictionary, kind: String) -> Button:
	var id := String(p["id"])
	var b := Button.new()
	for s in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.set_meta("ware", id)
	var pic := _pic(p, kind)
	pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for c: Control in pic.find_children("*", "Control", true, false):
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var box := pic.custom_minimum_size
	pic.position = ((Vector2(53 * U, 39 * U) - box) * Vector2(0.5, 1.0) / U).floor() * U
	pic.size = box
	b.add_child(pic)
	var st = SaveData.store
	var owned := Products.owns(st, id)
	var face := Color("#fff6e0")
	var what: Control
	if kind == "iap":
		what = Ui.label(Iap.price_label(id), 20, INK)
	elif owned and _using(p, kind):
		face = Color("#a9d98f")
		what = Ui.label(_tr("播放中" if kind == "record" else "使用中"), 20, INK)
	elif owned:
		what = Ui.label(_tr("已擁有"), 20, INK)
	elif Products.reward_only(id):
		what = CenterContainer.new()
		var lk: Control = PageDeco._icon("lock", 28.0)
		lk.custom_minimum_size = Vector2(28, 28)
		what.add_child(lk)
	else:
		what = Ui.price_tag(int(p["price_gold"]), 22, INK if st.gold() >= int(p["price_gold"]) else Ui.DIM)
	var tag := PanelContainer.new()
	tag.add_theme_stylebox_override("panel", _tag_box(face))
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	what.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if what is Label:
		what.custom_minimum_size.x = 112
		Ui.fit_clip(what, 13)
	tag.add_child(what)
	tag.position = Vector2(8 * U, 38 * U)
	tag.size = Vector2(37 * U, 11 * U)
	b.add_child(tag)
	b.pressed.connect(_ask.bind(p, kind))
	return b


func _using(p: Dictionary, kind: String) -> bool:
	var st = SaveData.store
	if Products.EQUIP_KEY.has(kind):
		return Products.shop(st)[Products.EQUIP_KEY[kind]] == p["id"]
	if kind == "sound":
		return String(st.data["settings"].get("slide_sound", "")) == String(p["style"])
	return kind == "record" and load("res://scripts/core/records.gd").current(st) == p["id"]


## 架上的樣子：站在層板上，不加底框
func _pic(p: Dictionary, kind: String) -> Control:
	var id := String(p["id"])
	var c: Control
	match kind:
		"item", "iap":
			c = load("res://scripts/ui/icon_view.gd").new()
			c.kind = {"hint": "bulb", "undo": "undo", "slot": "slot"}.get(String(p.get("item", "")), "bag")
			c.custom_minimum_size = Vector2(112, 112)
		"pet":
			c = Control.new()
			c.custom_minimum_size = Vector2(200, 140)
			c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			c.draw.connect(_draw_pet.bind(c, id))
			_pets.append(c)
		"theme", "expansion":  # 一張風景畫
			var v: Control = CabinView.new()
			v.area = "out" if kind == "theme" else String(p["area"])
			if kind == "theme":
				v.cabin_theme = id
				v.owned = ["tent", "campfire", "fence"]
			else:
				v.owned = load("res://scripts/core/cabin_items.gd").in_area(v.area).map(func(i: Dictionary) -> String: return i["id"])
			v.anim_fps = 4.0
			v.clip_contents = true
			v.custom_minimum_size = Vector2(184, 124)
			c = PanelContainer.new()
			var f := _tag_box(Color("#a8703f"))
			f.set_content_margin_all(8)
			c.add_theme_stylebox_override("panel", f)
			c.add_child(v)
			c.custom_minimum_size = Vector2(200, 140)
		"frame":
			c = PictureView.make(APictures.PICTURES[26]["rows"], 9.0)
			c.framed = true
			c.frame_style = id
			var cc := CenterContainer.new()
			cc.add_child(c)
			cc.custom_minimum_size = Vector2(200, 148)
			c = cc
		"tray":
			c = load("res://scripts/ui/tray_preview.gd").new()
			c.style = id
			c.custom_minimum_size = Vector2(200, 104)
		"record":
			c = ItemIcon.make(id, 124)
			c.custom_minimum_size = Vector2(124, 124)
		"sound":
			c = load("res://scripts/ui/icon_view.gd").new()
			c.kind = "note"
			c.custom_minimum_size = Vector2(104, 104)
		_:
			c = SkinPreview.new()
			c.skin = id
			c.custom_minimum_size = Vector2(200, 96)
	return c


func _draw_pet(c: Control, id: String) -> void:
	PixelPets.force_px = 6.0
	PixelPets.crown = id.begins_with("pet_boss_")
	var kind := String(CabinView.PET_KIND[id])
	var t := _t + float(id.hash() % 50) * 0.1
	if PixelPets.has(kind):
		PixelPets.draw(c, kind, Vector2(102, 138), 6.0, t, 1.0)
	else:  # 兌換碼夥伴有自己的畫法
		Critters.draw_extra(c, kind, Vector2(102, 138), 60.0, t, 1.0, false)
	PixelPets.crown = false
	PixelPets.force_px = 0.0


# ================= 點商品 =================

func _ask(p: Dictionary, kind: String) -> void:
	var id := String(p["id"])
	if kind == "iap":
		page._confirm_money(id)
		return
	var st = SaveData.store
	var owned := Products.owns(st, id)
	var price := int(p.get("price_gold", 0))
	var note := ""
	var btns := []
	page._close_dialog()
	if owned:
		if kind == "theme" and _using(p, kind):
			btns.append([_tr("換回原本的樣子"), _then.bind(page._equip, ""), Ui.PANEL])
		elif not kind in ["pet", "expansion"] and not _using(p, kind):
			btns.append([_tr("放這張" if kind == "record" else "換上"), _then.bind(page._equip, id), Ui.ACCENT])
	elif Products.reward_only(id):
		note = _tr("通行證第 14 級")
		if p.has("iap"):
			note = _tr(String(Products.find(String(p["iap"]))["name"]))
		elif kind == "record":
			note = _tr(String(HOW.get(String(p.get("src", "")), "")))
	else:
		if kind == "item":
			note = _tr("目前 %d 個") % SaveData.item_count(String(p["item"]))
		for se: Dictionary in APictures.SERIES:
			if se["id"] == p.get("series", ""):
				note = _tr("「%s」全 3 星" if int(p.get("tier", 1)) == 2 else "集滿「%s」") % _tr(String(se["name"]))
		if st.gold() >= price:
			btns.append(["%s　%s" % [_tr("購買"), Scoring.comma(price)], _buy_item.bind(p) if kind == "item" else _then.bind(page._do_gold, id), Ui.ACCENT])
		else:
			note += ("\n" if note != "" else "") + _tr("金幣不夠，還差 %s") % Scoring.comma(price - st.gold())
		if p.has("price_twd") and Release.IAP and Products.money_on_sale(id):
			btns.append([Iap.price_label(id), page._confirm_money.bind(id), Ui.ACCENT])
	btns.append([_tr("關閉" if btns.is_empty() or owned else "取消"), page._close_dialog])
	Board.use("tag")
	var big: Control
	if kind == "item":
		big = load("res://scripts/ui/item_demo.gd").new()
		big.item = String(p["item"])
	else:
		big = page._preview(p, kind)
	page._dlg = Ui.overlay(m, _tr(String(p["name"])), note, Ui.TEXT, btns, big)
	page._dlg.gui_input.connect(func(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.pressed:
			page._close_dialog())
	(page._dlg.get_child(0) as Control).mouse_filter = Control.MOUSE_FILTER_IGNORE


func _then(cb: Callable, id: String) -> void:
	page._close_dialog()
	cb.call(id)


## 道具常常一次買好幾個：買完吊牌留著，數量跟著變
func _buy_item(p: Dictionary) -> void:
	page._close_dialog()
	page._buy_gold_item(String(p["id"]))
	m._home_scene.get_meta("page")._ask(p, "item")
