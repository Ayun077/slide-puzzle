extends "res://scripts/ui/store_scene.gd"
## 物品圖鑑的滿版場景（2026-12-26）：展覽室那個玻璃櫃的近看。上面是層架，下面一格一格的櫃格換分類；
## 架上只放東西，名稱和稀有度在點開的吊牌上，還沒拿到的是影子。

const Collection = preload("res://scripts/core/collection.gd")
const Market = preload("res://scripts/core/market.gd")
const PER_ROW := 8       # 一排幾個櫃格
const DRAWER := 23       # 櫃格的高（格）
const BACK := Color("#86aea6")
const ICON := {"稀有素材與禮物": "resin", "魚餌": "bait_common", "釣到的魚": "trout", "菜圃作物": "crop_carrot", "營火料理": "dish_soup",
	"小木屋家具": "tent", "寵物": "paw", "小屋主題": "leaf", "小屋擴建": "house", "方塊造型": "blocks", "相框": "", "工具盤": "slot",
	"方塊音色": "note", "人物時裝": "person", "唱片": "rec_lullaby"}

const SIZE := {"bag": 148, "fish": 148, "record": 136, "furniture": 124}  # 圖多大（像素）
const DROP := {"bag": 7, "fish": 7, "record": 4, "frame": 3}  # 圖下面有留白：往下挪幾格才站得到層板上

static var _group := 0

var _list := []  # Collection.groups()
var _low := 0    # 櫃格從哪裡開始（格）


func show_case() -> void:
	SaveData.store.note_found()
	_list = Collection.groups()
	m._clear()
	m._back_cb = m.show_gallery
	m._show_tabs("gallery")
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
	_view = root
	W = ceili(m.size.x / U)
	H = ceili((m.size.y - Ui.safe_insets(m).y) / U)
	_oy = int(Ui.safe_insets(m).x / U)
	_low = H - 31 - DRAWER * 2
	var tall := ceili(m.size.y / U)
	var img := Image.create(W, tall, false, Image.FORMAT_RGBA8)
	_paint_case(img)
	var bg := TextureRect.new()
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(W, tall) * U
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(bg)
	_rows(root)
	_top(root)
	_drawers(img)
	bg.texture = ImageTexture.create_from_image(img)
	var ti := Timer.new()
	ti.wait_time = 0.1
	ti.autostart = true
	ti.timeout.connect(func() -> void:
		_t += 0.1
		_pets = _pets.filter(func(c: Variant) -> bool: return is_instance_valid(c))  # 吊牌關掉後大圖就沒了
		for c: Control in _pets:
			c.queue_redraw())
	root.add_child(ti)


func _got(g: Dictionary) -> int:
	return g["ids"].filter(func(id: Variant) -> bool: return Collection.has(SaveData.store, String(g["kind"]), String(id))).size()


func _paint_case(img: Image) -> void:
	var tall := img.get_height()
	_r(img, 0, 0, W, tall, Color("#a8703f"))
	for x in range(0, W, 22):
		_r(img, x, 0, 1, tall, Color("#8f5d33"))
		_r(img, x + 1, 0, 1, tall, Color("#b67c48"))
	var y0 := _oy + 34
	_r(img, 5, y0 - 1, W - 10, _low - y0 - 2, INK)
	_r(img, 6, y0, W - 12, _low - y0 - 4, BACK)
	for x in range(14, W - 8, 14):  # 櫃子的背板
		_r(img, x, y0, 1, _low - y0 - 4, Color("#7ca39b"))
	_r(img, 6, y0, W - 12, 3, Color("#64897f"))
	_r(img, 6, y0, 2, _low - y0 - 4, Color("#64897f"))


## 上面的牌子：分類名、收了幾件；左邊的箭頭回展覽室
func _top(root: Control) -> void:
	var g: Dictionary = _list[_group]
	var img := Image.create(W, 34, false, Image.FORMAT_RGBA8)
	_slab(img, 38, 8, W - 76, 21, false)
	for y in 17:
		var t := 8 - absi(y - 8)
		for x in 9 + t:
			var c := Color("#f0913f") if y > 1 else Color("#ffb871")
			if y == 0 or y == 16 or x == 0 or x >= 7 + t:
				c = INK
			elif y > 13:
				c = Color("#cf6d28")
			_px(img, 26 - x, 10 + y, c)
	var sign := TextureRect.new()
	sign.texture = ImageTexture.create_from_image(img)
	sign.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	sign.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	sign.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(sign, 0, _oy, W, 34)
	var title := _tr(String(g["title"])).strip_edges()  # 有幾個外文是接在句子裡用的小寫
	_text(title.left(1).to_upper() + title.substr(1), 32, 42, _oy + 9, W - 84, "ink")
	_text("%d / %d" % [_got(g), g["ids"].size()], 20, 42, _oy + 20, W - 84, "ink")
	var b := _touch(3, _oy + 4, 32, 29)
	b.set_meta("back", true)
	b.pressed.connect(func() -> void:
		Sfx.play("tap")
		m.show_gallery())


func _touch(x: float, y: float, w: float, h: float) -> Button:
	var b := Button.new()
	for s in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	_put(b, x, y, w, h)
	return b


# ================= 櫃格 =================

func _drawers(img: Image) -> void:
	var rows := ceili(_list.size() / float(PER_ROW))
	for i in _list.size():
		var row := i / PER_ROW
		var n := mini(PER_ROW, _list.size() - row * PER_ROW)
		var w := int((W - 8) / float(n))
		var x := (W - w * n) / 2 + (i % PER_ROW) * w
		var y := _low + row * DRAWER
		var on := i == _group
		var face := Color("#f5c078") if on else Color("#cf9a60")
		_r(img, x, y, w - 1, DRAWER - 1, INK)
		_r(img, x + 1, y + 1, w - 3, DRAWER - 3, face)
		_r(img, x + 1, y + 1, w - 3, 1, face.lightened(0.3))
		_r(img, x + 1, y + DRAWER - 4, w - 3, 2, face.darkened(0.2))
		if on:  # 拉出來的那一格：下面有影子
			_r(img, x, y + DRAWER - 1, w - 1, 2, Color("#5a3b22"))
		_r(img, x + w / 2 - 3, y + DRAWER - 6, 6, 2, INK)  # 把手
		_r(img, x + w / 2 - 2, y + DRAWER - 6, 4, 1, Color("#f5c84c"))
		var g: Dictionary = _list[i]
		var id := String(ICON[g["title"]])
		if id == "":  # 相框：直接畫一個
			var cx := x + w / 2 - 6
			_r(img, cx, y + 3, 12, 13, INK)
			_r(img, cx + 1, y + 4, 10, 11, Color("#a8703f"))
			_r(img, cx + 3, y + 6, 6, 7, Color("#a9d8f2"))
			_r(img, cx + 3, y + 10, 6, 3, Color("#5baa5a"))
		else:
			var ic: Control = PageDeco._icon(id, 52.0)
			ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_put(ic, x + (w - 14) / 2, y + 3, 13, 13)
		if _got(g) >= g["ids"].size():  # 收齊了
			var st: Control = PageDeco._icon("star", 28.0)
			st.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_put(st, x + w - 9, y + 1, 7, 7)
		var b := _touch(x, y, w, DRAWER)
		b.set_meta("drawer", i)
		b.pressed.connect(func() -> void:
			Sfx.play("tap")
			_group = i
			show_case())
	_r(img, 0, _low + rows * DRAWER + 1, W, 1, Color("#7d5233"))


# ================= 層架 =================

func _rows(root: Control) -> void:
	var g: Dictionary = _list[_group]
	var kind := String(g["kind"])
	var cols := 4 if kind in ["bag", "fish", "furniture", "costume", "record"] else 3
	var ids: Array = g["ids"]
	var y0 := _oy + 35
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	sc.set_meta("shelves", true)
	_put(sc, 6, y0, W - 12, _low - y0 - 4)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 0)
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sc.add_child(v)
	var tall := 38 if cols == 4 else 45
	var w := (W - 12) / float(cols)
	var fill := ceili((_low - y0 - 4) / float(tall))  # 東西少的時候，空的層板也畫出來
	for row in maxi(ceili(ids.size() / float(cols)), fill):
		var c := Control.new()
		c.custom_minimum_size = Vector2(0, tall * U)
		c.mouse_filter = Control.MOUSE_FILTER_PASS
		c.clip_contents = true
		v.add_child(c)
		c.draw.connect(func() -> void:
			c.draw_rect(Rect2(0, (tall - 6) * U, c.size.x, 5 * U), INK)
			c.draw_rect(Rect2(0, (tall - 5) * U, c.size.x, 3 * U), Color("#c98f55"))
			c.draw_rect(Rect2(0, (tall - 5) * U, c.size.x, U), Color("#f0c48c"))
			c.draw_rect(Rect2(0, (tall - 1) * U, c.size.x, U), Color("#64897f")))
		for i in range(row * cols, mini(ids.size(), (row + 1) * cols)):
			var b := _piece(kind, String(ids[i]), Vector2(w, tall))
			b.position = Vector2(roundf((i - row * cols) * w), 0) * U
			c.add_child(b)


func _piece(kind: String, id: String, box: Vector2) -> Button:
	var have := Collection.has(SaveData.store, kind, id)
	var hidden := Collection.secret(SaveData.store, kind, id)
	var b := Button.new()
	for s in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.size = (box * U).floor()
	b.set_meta("piece", id)
	b.pressed.connect(_about.bind(kind, id))
	var pic: Control
	if hidden:
		pic = Ui.label("？", 56, Color("#4f746c"))
		pic.custom_minimum_size = Vector2(108, 108)
	else:
		pic = _item(kind, id, float(SIZE.get(kind, 116)))
	pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for c: Control in pic.find_children("*", "Control", true, false):
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if not have and not hidden:
		if kind == "pet":  # 皇冠疊在身上，用半透明會變成一塊黑：整隻塗成同一個顏色
			pic.material = _flat(Color("#56766f"))
		elif id.begins_with("specimen_"):
			pic.material = _plaque(Color("#5f827a"), Color("#304a44"))
		else:
			pic.modulate = Color(0.45, 0.55, 0.52, 0.7) if kind in ["theme", "expansion"] else Color(0.14, 0.24, 0.22, 0.5)
	var need := pic.custom_minimum_size
	pic.position = (Vector2(b.size.x - need.x, (box.y - 6 + int(DROP.get(kind, 0))) * U - need.y) * Vector2(0.5, 1.0) / U).floor() * U
	pic.size = need
	b.add_child(pic)
	var r := Collection.rarity(kind, id)
	if have and r > 0:  # 層板上的小牌子：顏色是稀有度
		var tag := Panel.new()
		var ts := StyleBoxFlat.new()
		ts.bg_color = ItemIcon.RARITY_COL[r]
		ts.border_color = INK
		ts.set_border_width_all(4)
		ts.anti_aliasing = false
		tag.add_theme_stylebox_override("panel", ts)
		tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tag.position = Vector2(floorf(box.x / 2.0) - 7, box.y - 6) * U
		tag.size = Vector2(14, 5) * U
		b.add_child(tag)
	return b


static var _flat_sh: Shader  # 只編譯一次：每張影子各編一份，十幾張就要將近一秒


static func _flat(c: Color) -> ShaderMaterial:
	if _flat_sh == null:
		_flat_sh = Shader.new()
		_flat_sh.code = "shader_type canvas_item; uniform vec4 ink : source_color; void fragment() { COLOR = vec4(ink.rgb, step(0.6, COLOR.a)); }"
	var mat := ShaderMaterial.new()
	mat.shader = _flat_sh
	mat.set_shader_parameter("ink", c)
	return mat


## 標本的影子：整塊塗成單色只剩一個方塊，所以木牌和魚分兩個顏色
static func _plaque(wood: Color, fish: Color) -> ShaderMaterial:
	var sh := Shader.new()
	sh.code = """shader_type canvas_item;
uniform vec4 wood : source_color;
uniform vec4 fish : source_color;
void fragment() {
	vec3 c = COLOR.rgb;
	float d = min(min(distance(c, vec3(0.545, 0.353, 0.204)), distance(c, vec3(0.788, 0.608, 0.404))), distance(c, vec3(0.42)));
	bool is_fish = d > 0.12 && max(c.r, max(c.g, c.b)) > 0.4;
	COLOR = vec4(is_fish ? fish.rgb : wood.rgb, step(0.6, COLOR.a));
}"""
	var mat := ShaderMaterial.new()
	mat.shader = sh
	mat.set_shader_parameter("wood", wood)
	mat.set_shader_parameter("fish", fish)
	return mat


## 從哪裡拿：一個圖示加一兩個詞
func _from(kind: String, id: String) -> Control:
	var src: Array = Collection.source(SaveData.store, kind, id)
	var s := _tr(String(src[1]))
	if String(src[2]) != "":
		s += "・" + _tr(String(src[2]))
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 10)
	var ic: Control = PageDeco._icon(String(src[0]), 44.0)
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(ic)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 0)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_child(Ui.label(s, 28, INK, HORIZONTAL_ALIGNMENT_LEFT))
	if int(src[3]) > 0:  # 還要先打倒某一關的頭目
		v.add_child(Ui.label(_tr("打倒第 %d 關頭目") % int(src[3]), 22, INK, HORIZONTAL_ALIGNMENT_LEFT))
	row.add_child(v)
	row.set_meta("source", s)
	return row


func _item(kind: String, id: String, px: float) -> Control:
	if kind == "furniture":
		var bk: Dictionary = load("res://scripts/ui/solo_icons.gd").baked(id)
		if not bk.is_empty():  # 去背的小圖：剛好站在層板上
			var at := AtlasTexture.new()
			at.atlas = bk["tex"]
			at.region = bk["rect"]
			var t := TextureRect.new()
			t.texture = at
			t.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			var sz := Vector2(bk["size"])
			t.custom_minimum_size = sz * clampf(floorf(minf(px * 1.2 / sz.x, px / sz.y)), 1.0, 4.0 if px < 150.0 else 6.0)
			return t
		return _by_hand(id, 4.0 if px < 150.0 else 6.0)
	if kind in ["bag", "fish", "record"]:
		return ItemIcon.make(id, px)
	if kind == "costume":
		return load("res://scripts/ui/collection_page.gd").new(m)._preview(kind, id)
	return _pic(Products.find(id), kind)


## 圖集裡沒有的三件（會動的吊床、旗子，和掛玩家自己那張圖的相框）：現場畫整個空間要兩秒，這裡直接畫小圖
func _by_hand(id: String, k: float) -> Control:
	var g := Image.create(34, 28, false, Image.FORMAT_RGBA8)
	match id:
		"hammock":
			for x: int in [3, 28]:
				_r(g, x, 4, 3, 23, Color("#8a5a34"))
				_r(g, x, 4, 1, 23, Color("#b07a4a"))
			for x in range(6, 28):
				var y := 9 + int(9.0 * (1.0 - pow((x - 16.5) / 11.0, 2.0)))
				_r(g, x, y, 1, 4 if x > 8 and x < 25 else 1, Color("#e5686b") if (x / 3) % 2 == 0 else Color("#fff4dc"))
		"flag":
			_r(g, 9, 3, 2, 24, Color("#b07a4a"))
			_r(g, 7, 25, 6, 2, Color("#8a5a34"))
			for x in 14:
				_r(g, 11 + x, 4 + (1 if x % 8 > 3 else 0), 1, 10, Color("#e5484d"))
				_r(g, 11 + x, 12 + (1 if x % 8 > 3 else 0), 1, 2, Color("#b8363b"))
		_:
			_r(g, 5, 3, 24, 23, Color("#a8703f"))
			_r(g, 5, 3, 24, 1, Color("#c99a5e"))
			_r(g, 8, 6, 18, 17, Color("#a9d8f2"))
			_r(g, 8, 17, 18, 6, Color("#5baa5a"))
			PixelUi._disc(g, 21, 10, 2.4, Color("#f5c84c"))
	PixelUi._outline(g)
	var used := g.get_used_rect()
	var t := TextureRect.new()
	t.texture = ImageTexture.create_from_image(g.get_region(used))
	t.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.custom_minimum_size = Vector2(used.size) * k
	return t


## 點一件：吊牌上看名稱和稀有度
func _about(kind: String, id: String) -> void:
	var have := Collection.has(SaveData.store, kind, id)
	var hidden := Collection.secret(SaveData.store, kind, id)
	var note := _tr("還沒拿到") if hidden else _tr(String(Market.RARITY_NAMES[Collection.rarity(kind, id)]))
	var big: Control = null
	if not hidden:
		var cc := CenterContainer.new()
		var pic := _item(kind, id, 200.0)
		cc.add_child(pic)
		if not have and kind == "pet":
			pic.material = _flat(Color("#8a6845"))
		elif not have and id.begins_with("specimen_"):
			pic.material = _plaque(Color("#a07c52"), Color("#5e4227"))
		elif not have:
			cc.modulate = Color(0.25, 0.17, 0.1, 0.5)
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", 12)
		v.add_child(cc)
		v.add_child(_from(kind, id))
		big = v
	Board.use("tag")
	m._dialog = Ui.overlay(m, "？" if hidden else _tr(Collection.name_of(kind, id)), note, Ui.TEXT, [[_tr("關閉"), m._close_dialog]], big)
	m._dialog.gui_input.connect(func(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.pressed:
			m._close_dialog())
	(m._dialog.get_child(0) as Control).mouse_filter = Control.MOUSE_FILTER_IGNORE
