extends "res://scripts/ui/home_ground.gd"
## 營地、小木屋滿版場景（2026-12-26 開發者：「主頁改了，但營地跟小木屋呢？」）。2026-12-26 定案，像素風一律用這版。
## 上面是場景、下面是同一片地面（地板）：一排道具是動作，木架上是還沒買的家具。

const CabinView = preload("res://scripts/ui/cabin_view.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const Garden = preload("res://scripts/core/garden.gd")
const CampGrowth = preload("res://scripts/core/camp_growth.gd")
const Scoring = preload("res://scripts/core/scoring.gd")

const SCENE_H := 704.0
const VIEW_H := 912.0  # 湖邊、山頂、碼頭沒有家具可買，不放木架，場景多留一點
const RACK := 102   # 木架層板（格）
const FLOOR_ROW := 14  # 地板一排的高（格）

var _area := "out"
var _room: Control
var _edit := false
var _top_h := SCENE_H
var _gap := 0   # 長螢幕多出來的高度（格）：木架往下移這麼多，道具移一半不到
var _pgap := 0
static var _ground_cache := {}  # 地面畫一次就留著，選家具、買東西重畫時不會閃
static var _rack_at := {}       # 木架捲到哪裡
static var _picking := false    # 擺放時按了「換主題」：木架上改放主題的小風景畫
var _bg: TextureRect


static func on() -> bool:
	return PixelUi.on()


func open(area: String, room: Control) -> void:
	_edit = m._cabin_edit
	_picking = _picking and _edit
	if area == "out" and not _edit:
		room.ready.connect(_night_sign.bind(room), CONNECT_ONE_SHOT)
	room.road = area == "out"
	room.show_hint = false
	if _picking:
		_stage(area, room, [])
		_theme_rack()
		return
	if _edit:
		room.edit_mode = true
		room.edit_item = m._edit_item
		room.layout_edited.connect(func() -> void: SaveData.save_data())
		room.people = []  # 人和寵物走來走去會擋住家具
		room.pets = []
		room.drag_hint = not "drag_tip" in SaveData.store.data["seen_intro"]
		room.item_picked.connect(func(id: String, moved: bool) -> void:
			if moved and room.drag_hint:
				SaveData.store.data["seen_intro"].append("drag_tip")
				SaveData.save_data()
			_pick.call_deferred(id))
	var props := [] if _edit else _props(area)
	var root := _stage(area, room, props)
	if _edit:
		_edit_keys()
	if not area in CabinItems.SCENES:
		_stock()
	_top(root)


## 菜圃：同一個場景，木架上放種子
func open_garden(view: Control, seeds: Control, props: Array) -> void:
	var root := _stage("garden", view, [_post("garden")] + props)
	_put(seeds, 11, 58 + _gap, W - 22, 47)
	_top(root)


func _stage(area: String, room: Control, props: Array) -> Control:
	_area = area
	_room = room
	# 1280 高是基準；更長的手機，場景先多吃 80，剩下的讓道具和木架往下散開
	var extra := maxf(0.0, m.size.y - 1280.0)
	if area in CabinItems.SCENES:
		_top_h = VIEW_H + floorf(extra / U) * U
	else:
		_top_h = SCENE_H + floorf(minf(extra, 80.0) / U) * U
		_gap = int((extra - minf(extra, 80.0)) / U)
		_pgap = int(_gap * 0.45)
	var root := Control.new()
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	m.add_child(root)
	m.move_child(root, m._margin.get_index())
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	m._home_scene = root
	if area in ["in", "attic"]:
		root.set_meta("indoor", true)  # 屋裡的視窗沒有屋頂
	root.set_meta("page", self)  # 畫面還在，這個物件就不能被回收（不然地面畫到一半就停）
	for c: Control in [m._margin, m._content]:
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	room.custom_minimum_size = Vector2.ZERO
	room.position = Vector2.ZERO
	room.size = Vector2(m.size.x, _top_h)
	room.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	root.add_child(room)
	W = ceili(m.size.x / U)
	H = ceili((m.size.y - _top_h) / U)
	_dark = area == "out" and room.late_night()
	var late_in: bool = area in ["in", "attic", "tree", "boat"] and room.late_in()
	_view = Control.new()
	_view.position = Vector2(0, _top_h)
	_view.size = Vector2(W, H) * U
	_view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(_view)
	var bg := TextureRect.new()
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(W, H) * U
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_view.add_child(bg)
	_bg = bg
	_lay_ground(props, late_in)
	_hang_labels(props)
	return root


## 下面那片地面（換主題時重畫這一塊就好）
func _lay_ground(props: Array, late_in: bool) -> void:
	var area := _area
	var room := _room
	var key := "%s|%d|%d|%s|%s|%s" % [area, W, H, _dark or late_in, props.map(func(p: Array) -> String: return p[0]), [room.cabin_theme, room.season, room._weather()] if area != "garden" else room.season]
	if _ground_cache.has(key):
		_bg.texture = _ground_cache[key]
	else:
		var look := String(room.cabin_theme) if "cabin_theme" in room else ""  # 畫之前又換了主題就不用畫
		(func() -> void:
			await m.get_tree().process_frame
			if not is_instance_valid(room) or String(room.cabin_theme if "cabin_theme" in room else "") != look or not is_instance_valid(_bg):
				return
			var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
			match area:
				"out":
					_paint_ground(img, room)
				"in", "attic":
					_paint_floor(img)
					if area == "in" and room.cabin_theme in room.NIGHT_THEMES:  # 夜晚主題的房間偏紫，地板也要
						var tint: Color = load("res://scripts/ui/pixel_indoor.gd").NIGHT_TINT
						for y in H:
							for x in W:
								img.set_pixel(x, y, img.get_pixel(x, y).lerp(tint, 0.26))
				"garden":
					_paint_field(img, room)
				_:
					_paint_deck(img)
			if late_in:  # 跟上面的地板一樣暗
				var k: Color = load("res://scripts/ui/pixel_indoor.gd").ROOM_NIGHT if area in ["in", "attic"] else Road.NIGHT
				for y in H:
					for x in W:
						var c := img.get_pixel(x, y)
						img.set_pixel(x, y, Color(c.r * k.r, c.g * k.g, c.b * k.b))
			_paint_props(img, props)
			if not area in CabinItems.SCENES:
				_paint_rack(img)
			_bg.texture = ImageTexture.create_from_image(img)
			if _ground_cache.size() > 12:
				_ground_cache.clear()
			_ground_cache[key] = _bg.texture).call()


## 晚上：營火上面掛一塊「營火之夜」的木牌，點牌子或營火都能開始
func _night_sign(room: Control) -> void:
	var nl: String = m.forest.night_label()
	if nl == "":
		return
	var at: Vector2 = room.fire_at()
	if at.x < 0.0:
		return
	var b := Ui.button(nl, Vector2(150, 48))
	PixelUi.key(b, PixelUi.WOOD, "wood")
	b.add_theme_font_size_override("font_size", 22)
	b.position = Vector2(clampf(at.x - 75.0, 8.0, room.size.x - 158.0), at.y - 118.0)
	b.pressed.connect(m.forest.start_night)
	room.add_child(b)


# ================= 上面：金幣、地標、說明 =================

func _top(root: Control) -> void:
	var light := _dark or _light()
	var ink := Color("#fff8e8") if light else INK
	var edge := Color("#3a2414") if light else Color("#fff8e8")
	var top: float = Ui.safe_insets(m).x  # 瀏海
	var y := 44.0 + top
	var x: float = 40.0 if _area != "in" else m.size.x - 270.0  # 小木屋左上是窗戶，金幣放到「？」旁邊
	var rows := [["coin", Scoring.comma(SaveData.store.gold())]]
	if _area == "out":
		var nx := CampGrowth.next_landmark(SaveData.store.data["cleared"]["a"])
		if not nx.is_empty():
			rows.append(["flag", "%s  %d / %d" % [TranslationServer.translate(String(nx["name"])), int(nx["have"]), int(nx["total"])]])
	for r: Array in rows:
		var ic: Control = PageDeco._icon(String(r[0]), 32.0)
		ic.position = Vector2(x, y)
		ic.size = Vector2(32, 32)
		root.add_child(ic)
		var l := Ui.label(String(r[1]), 26, ink, HORIZONTAL_ALIGNMENT_LEFT)
		l.add_theme_color_override("font_outline_color", edge)
		l.add_theme_constant_override("outline_size", 8)
		l.position = Vector2(x + 40.0, y - 2)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if String(r[0]) == "coin":
			l.set_meta("gold_badge", true)
		root.add_child(l)
		y += 42.0
	if _edit:
		return
	var ask := Ui.button("？", Vector2(76, 76))
	ask.position = Vector2(m.size.x - 116, 36 + top)
	ask.pressed.connect(m._garden_page._rules if _area == "garden" else m._camp_rules)
	root.add_child(ask)


# ================= 道具 =================

## 深色背景（木牆、木地板）用亮字
func _light() -> bool:
	return not _area in ["out", "garden"]


func _post(area: String) -> Array:
	return ["post", TranslationServer.translate("去別處"), _places, area != "garden" and Garden.is_open(SaveData.store) and Garden.ripe_count(SaveData.store) > 0]


func _props(area: String) -> Array:
	var st = SaveData.store
	var out := [_post(area)]
	if area == "out":
		var v: Dictionary = m.Visitors.state(st, SaveData.today())
		var hot: bool = int(st.data["visitors"]["unread"]) > 0 or m.Visitors.can_deliver(st, SaveData.today()) or (bool(v["done"]) and not bool(v["claimed"]))
		out.append(["board", Ui.short("今日委託"), m.forest.show_request, hot])
	out.append(["camera", TranslationServer.translate("拍照"), func() -> void: m.forest.take_photo(m._room), false])
	out.append(["album", TranslationServer.translate("相簿"), m.forest.show_album, false])
	if area == "in" and st.owns("frame"):
		out.append(["picture", TranslationServer.translate("牆上掛圖"), m._pick_frame_picture, false])
	if area == "in" and Unlocks.is_open(st, "character"):
		out.append(["hat", Ui.short("人物"), func() -> void:
			m._mark_guide_seen("character")
			m.forest.show_character(), not ("unlock_character" in st.data["seen_intro"])])
	if area in ["boat", "lake"]:  # 營地直接點池塘
		var left: int = load("res://scripts/core/fishing.gd").left(st, SaveData.today())
		out.append(["rod", TranslationServer.translate("釣魚 %d") % left, m.forest.start_fishing.bind(area), false])
	if m._count_area_items(area) > 0:
		out.append(["mallet", TranslationServer.translate("擺放"), m._start_layout, false])
	return out


## 道具放哪裡 [x, 腳底, 可以點的寬]：前後錯開，不排成一直線（主頁那排被說過像圖示）
const SPOTS := {
	3: [[30, 44, 40], [92, 36, 40], [150, 45, 40]],
	4: [[21, 44, 36], [66, 35, 34], [112, 45, 36], [158, 37, 36]],
	5: [[19, 45, 34], [54, 35, 33], [90, 44, 33], [126, 35, 33], [161, 45, 34]],
	6: [[16, 45, 30], [45, 35, 29], [75, 44, 29], [105, 35, 29], [135, 44, 29], [164, 36, 30]],
}
## 營地中間有小路，讓開
const SPOTS_OUT := {
	4: [[18, 44, 34], [54, 36, 34], [128, 36, 34], [161, 45, 34]],
	5: [[17, 44, 33], [49, 35, 31], [118, 36, 26], [143, 45, 24], [167, 36, 23]],
}
## 長螢幕：小路右邊放不下三樣一排，拍照站後面、相簿和木頭工具站前面（2026-12-30）
const SPOTS_TALL := [[20, 80, 36], [50, 40, 32], [143, 40, 34], [122, 80, 30], [164, 80, 30]]

func _spot(i: int, n: int) -> Array:
	if _area == "out" and n == 5 and _gap >= 40:
		var t: Array = SPOTS_TALL[i]
		return [(W - 180) / 2 + int(t[0]), int(t[1]) + int((_gap - 60) * (0.6 if int(t[1]) > 60 else 0.2)), int(t[2])]
	var e: Array = SPOTS_OUT[n][i] if _area == "out" and SPOTS_OUT.has(n) else SPOTS[clampi(n, 3, 6)][i]
	var x := int(e[0])
	return [(W - 180) / 2 + x, int(e[1]) + _pgap, int(e[2])]


func _paint_props(img: Image, props: Array) -> void:
	var shade := img.get_pixel(2, 3).darkened(0.16)
	for i in props.size():
		var at := _spot(i, props.size())
		var x: int = at[0]
		var foot: int = at[1]
		for dx in range(-12, 13):
			for dy in 3:
				if absi(dx) < 13 - dy * 3:
					_px(img, x + dx, foot - 1 + dy, shade)
		_tool(img, String(props[i][0]), Vector2i(x, foot))


func _hang_labels(props: Array) -> void:
	for i in props.size():
		var at := _spot(i, props.size())
		var x: float = at[0] - at[2] * 0.5
		var h := _hot(x, at[1] - 30, at[2], 39, props[i][2])
		if bool(props[i][3]):
			m._add_badge(h)
		_text(String(props[i][1]), 24, x, at[1] + 2, at[2], "light" if _dark or _light() else "dark")


## 30×32 的道具，腳底在最下面一列
func _tool(img: Image, kind: String, at: Vector2i) -> void:
	var g := Image.create(32, 34, false, Image.FORMAT_RGBA8)
	var R := func(x: int, y: int, w: int, h: int, c: String) -> void: PixelUi._rect(g, x, y, w, h, Color(c))
	match kind:
		"post":  # 指路牌：一左一右兩片箭頭
			R.call(15, 3, 3, 30, "#a8703f")
			R.call(17, 3, 1, 30, "#7d5233")
			for k in 8:
				var tip := 4 - absi(k * 2 - 7) / 2
				R.call(6, 6 + k, 20 + tip, 1, "#e3b077" if k > 0 else "#f5cf9d")
				R.call(7 - tip, 17 + k, 19 + tip, 1, "#e3b077" if k > 0 else "#f5cf9d")
			R.call(10, 9, 12, 2, "#8a5a34")
			R.call(10, 20, 12, 2, "#8a5a34")
		"board":  # 釘著紙條的木板
			R.call(6, 10, 3, 23, "#8a5a34")
			R.call(24, 10, 3, 23, "#8a5a34")
			R.call(3, 6, 27, 19, "#c08a55")
			R.call(3, 6, 27, 2, "#e0ad74")
			R.call(7, 10, 9, 11, "#fffaf0")
			R.call(18, 11, 8, 8, "#fff1a8")
			for y: int in [13, 15, 17]:
				R.call(9, y, 5, 1, "#a99a86")
			R.call(11, 9, 2, 2, "#e5484d")
			R.call(21, 10, 2, 2, "#5b8fd6")
		"camera":  # 三腳架上的相機
			for k in 14:
				R.call(14 - k / 2, 19 + k, 2, 1, "#8a5a34")
				R.call(17 + k / 2, 19 + k, 2, 1, "#6e4529")
			R.call(5, 6, 23, 14, "#4d5a78")
			R.call(5, 6, 23, 3, "#7f8fb5")
			R.call(9, 3, 7, 3, "#4d5a78")
			PixelUi._disc(g, 16, 13.5, 5.5, Color("#cfd6e4"))
			PixelUi._disc(g, 16, 13.5, 3.8, Color("#2f3a55"))
			R.call(14, 11, 2, 2, "#8fc3e8")
			R.call(24, 10, 2, 2, "#e5484d")
		"album":  # 立著的相本，封面貼一張照片
			R.call(6, 9, 21, 24, "#b8433f")
			R.call(6, 9, 4, 24, "#8f2f2f")
			R.call(10, 9, 17, 2, "#d9635c")
			R.call(24, 11, 3, 20, "#fff6e0")
			R.call(12, 14, 10, 10, "#fffaf0")
			R.call(13, 15, 8, 7, "#9fd0ea")
			R.call(13, 20, 8, 2, "#7cb668")
			R.call(17, 16, 2, 2, "#ffe066")
		"picture":
			R.call(4, 8, 25, 22, "#a8703f")
			R.call(4, 8, 25, 2, "#d9a368")
			R.call(7, 12, 19, 15, "#fff6e0")
			for q: Array in [[12, 14, "#e5484d"], [16, 14, "#e5484d"], [10, 18, "#f5c84c"], [14, 18, "#f5c84c"], [18, 18, "#f5c84c"], [12, 22, "#5b8fd6"], [16, 22, "#5b8fd6"]]:
				R.call(q[0], q[1], 4, 4, q[2])
			R.call(8, 30, 3, 3, "#7d5233")
			R.call(22, 30, 3, 3, "#7d5233")
		"hat":  # 衣帽架掛著帽子
			R.call(15, 6, 3, 25, "#a8703f")
			R.call(9, 30, 15, 3, "#7d5233")
			R.call(8, 7, 17, 7, "#5f9a4a")
			R.call(10, 4, 13, 4, "#79b35f")
			R.call(4, 14, 25, 3, "#4b7d3a")
			R.call(8, 12, 17, 2, "#e0a04c")
		"rod":  # 釣竿插在水桶旁
			for k in 27:
				R.call(12 + k * 13 / 27, 31 - k, 2, 1, "#d9a368" if k > 8 else "#8a5a34")
			R.call(25, 4, 1, 15, "#e8edf4")
			R.call(24, 19, 3, 3, "#e5484d")
			R.call(24, 22, 3, 2, "#fffaf0")
			R.call(3, 22, 13, 11, "#5b8fd6")
			R.call(3, 22, 13, 2, "#8fb8ea")
			R.call(5, 24, 9, 2, "#2f6a9c")
			R.call(3, 28, 13, 1, "#3f6fae")
		"go":  # 插在石頭上的旗子
			R.call(10, 3, 2, 26, "#a8703f")
			for k in 13:
				R.call(12, 4 + k, 15 - absi(k - 6) * 2, 1, "#e5484d" if k < 7 else "#c03a40")
			R.call(5, 27, 14, 6, "#a9afb8")
			R.call(5, 27, 14, 2, "#c9ced6")
		"mallet":  # 立在木頭上的木頭工具（直的，才不會太寬被切到）
			R.call(8, 26, 17, 7, "#a8703f")
			R.call(8, 26, 17, 2, "#c99a5e")
			R.call(15, 12, 3, 15, "#d9a368")
			R.call(17, 12, 1, 15, "#a8703f")
			R.call(7, 3, 19, 10, "#8a5a34")
			R.call(7, 3, 19, 2, "#b07a4a")
			R.call(9, 3, 2, 10, "#c9ced6")
			R.call(22, 3, 2, 10, "#c9ced6")
	PixelUi._outline(g)
	img.blend_rect(g, Rect2i(0, 0, 32, 34), Vector2i(at.x - 16, at.y - 33))


## 指路牌：其他可以去的地方，一片箭頭一個；還沒開的只露出下一個。點旁邊關掉
func _places() -> void:
	var list := []
	var locked := 0
	for a: Array in m._cabin_areas():
		if a[0] == _area:
			continue
		var is_open: bool = m._area_open(a[0])
		locked += int(not is_open)
		if is_open or locked == 1:
			list.append([Ui.short(a[1]), a[0], is_open])
	var root := ColorRect.new()
	root.color = Color(0.25, 0.16, 0.06, 0.45)
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.gui_input.connect(func(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.pressed:
			root.queue_free())
	m.add_child(root)
	dlg[0] = root
	var step := 25
	var gh := list.size() * step + 40
	var img := Image.create(130, gh, false, Image.FORMAT_RGBA8)
	_r(img, 61, 3, 9, gh - 6, INK)
	_r(img, 62, 4, 7, gh - 8, Color("#a8703f"))
	_r(img, 66, 4, 2, gh - 8, Color("#7d5233"))
	_r(img, 63, 4, 1, gh - 8, Color("#c99a5e"))
	var at := Vector2(floorf((m.size.x - 520.0) / 2.0 / U) * U, floorf((m.size.y - gh * U) / 2.0 / U) * U)
	var board := TextureRect.new()
	board.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	board.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	board.mouse_filter = Control.MOUSE_FILTER_IGNORE
	board.position = at
	board.size = Vector2(130, gh) * U
	root.add_child(board)
	for i in list.size():
		var left := i % 2 == 1
		var x0 := 6 if left else 14
		_arrow(img, x0, 10 + i * step, 110, 19, left, bool(list[i][2]))
		var b := Button.new()
		b.text = String(list[i][0])
		for sn in ["normal", "hover", "pressed", "focus"]:
			b.add_theme_stylebox_override(sn, StyleBoxEmpty.new())
		var ink := INK if bool(list[i][2]) else Color("#6a5a48")
		for cn in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
			b.add_theme_color_override(cn, ink)
		b.add_theme_font_size_override("font_size", 30)
		b.position = at + Vector2(x0, 10 + i * step) * U
		b.size = Vector2(110, 19) * U
		b.pressed.connect(func() -> void:
			root.queue_free()
			m._cabin_tab(list[i][1]))
		root.add_child(b)
	board.texture = ImageTexture.create_from_image(img)


## 一片箭頭木板；left＝尖端朝左
func _arrow(img: Image, x0: int, y0: int, w: int, h: int, left: bool, lit: bool) -> void:
	var face := Color("#e3b077") if lit else Color("#b9a488")
	for y in range(-1, h + 1):
		var tip := maxi(0, 9 - absi(y * 2 - h + 1) * 9 / h)
		for x in range(-1, w - 9 + tip + 1):
			var edge := y < 0 or y >= h or x < 0 or x >= w - 9 + tip
			var c := INK if edge else face
			if not edge and y < 2:
				c = face.lightened(0.3)
			elif not edge and y >= h - 2:
				c = face.darkened(0.18)
			elif not edge and y in [7, 13] and (x * 7 + y * 5) % 40 < 16:
				c = face.darkened(0.07)
			_px(img, x0 + (w - 1 - x if left else x), y0 + y, c)


var dlg := [null]


# ================= 地板、木架 =================

func _paint_floor(img: Image) -> void:
	for y in H:
		var k := y / FLOOR_ROW
		for x in W:
			var c := Color("#b48452") if k % 2 == 0 else Color("#bb8b58")
			if y % FLOOR_ROW == 0 or (x + (22 if k % 2 == 0 else 0)) % 45 == 0:
				c = Color("#9c6d40")
			elif y % FLOOR_ROW == 1:
				c = c.lightened(0.06)
			img.set_pixel(x, y, c)


## 樹屋、船屋、湖邊、山頂、碼頭：站在木棧台上看風景
func _paint_deck(img: Image) -> void:
	for y in H:
		for x in W:
			var c := Color("#c08a55") if (x / 15) % 2 == 0 else Color("#b98350")
			if x % 15 == 0:
				c = Color("#8f6038")
			elif x % 15 == 1:
				c = c.lightened(0.1)
			if y < 6:
				c = [INK, Color("#f0c890"), Color("#dba86c"), Color("#dba86c"), Color("#a8703f"), INK][y]
			img.set_pixel(x, y, c)
	for x in range(7, W, 15):
		for y in range(12, H, 26):
			_px(img, x, y, Color("#7d5233"))


## 菜圃：接著田地的草地
func _paint_field(img: Image, view: Control) -> void:
	var pal: Dictionary = view.PALS[view.season]
	img.fill(Color(String(pal["grass"])))
	var rng := RandomNumberGenerator.new()
	rng.seed = 77
	for k in int(W * H / 110.0):
		var x := rng.randi_range(0, W - 3)
		var y := rng.randi_range(1, H - 2)
		for d: Array in [[0, 0], [2, 0], [1, 1]]:
			_px(img, x + int(d[0]), y + int(d[1]), Color(String(pal["tuft"])))


func _paint_rack(img: Image) -> void:
	for x: int in [4, W - 9]:
		_r(img, x, 57 + _gap, 5, RACK - 48, INK)
		_r(img, x + 1, 58 + _gap, 3, RACK - 50, Color("#a8703f"))
		_r(img, x + 3, 58 + _gap, 1, RACK - 50, Color("#7d5233"))
	_r(img, 8, 60 + _gap, W - 16, RACK - 60, Color("#8a5a34"))
	for y: int in [70, 81, 92]:
		_r(img, 8, y + _gap, W - 16, 1, Color("#7a4d2b"))
	_slab(img, 2, RACK - 10 + _gap, W - 4, 9, false)
	_slab(img, 2, 56 + _gap, W - 4, 6, false)


const HOW := {"fish": "釣魚", "fest": "祭典", "exp": "探險", "pass": "通行證", "story": "主線"}
const HOW_LONG := {"fish": "釣魚才拿得到", "fest": "祭典限定", "exp": "森林探險登頂獎勵", "pass": "通行證獎勵", "story": "主線走完才拿得到"}

## 木架：平常放還沒有的家具（便宜的在前面，不能買的寫從哪裡來）；擺放時放已經有的
func _stock() -> void:
	var st = SaveData.store
	var list := []
	if _edit:
		list = (CabinItems.in_area(_area) + m._visit_items(_area)).filter(func(it: Dictionary) -> bool: return st.owns(String(it["id"])))
	else:
		list = CabinItems.in_area(_area).filter(func(it: Dictionary) -> bool: return not CabinItems.source(it) in ["code", "iap"] and not st.owns(String(it["id"])))
		list.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return _rank(a) < _rank(b))
	var sc := ScrollContainer.new()
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	_put(sc, 9, 62 + _gap, W - 18, RACK - 56)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	sc.add_child(row)
	for it: Dictionary in list:
		row.add_child(_ware(it))
	var key := "%s|%s" % [_area, _edit]
	var at := int(_rack_at.get(key, 0))
	row.resized.connect(func() -> void: sc.set_deferred("scroll_horizontal", at), CONNECT_ONE_SHOT)
	sc.get_h_scroll_bar().value_changed.connect(func(v: float) -> void: _rack_at[key] = int(v))


func _rank(it: Dictionary) -> int:
	return int(it["price"]) if CabinItems.source(it) == "" else 1000000


func _ware(it: Dictionary) -> Button:
	var id := String(it["id"])
	var b := Button.new()
	b.custom_minimum_size = Vector2(148, 180)
	for s in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.set_meta("ware", id)
	var pv := _pic(id)
	pv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pv.position = Vector2(4, 0)
	pv.size = Vector2(140, 122)
	b.add_child(pv)
	var picked: bool = _edit and id == m._edit_item
	var tag := PanelContainer.new()  # 掛在層板上的牌子
	var ts := StyleBoxFlat.new()
	ts.bg_color = Color("#ffb871") if picked else Color("#fff6e0")
	ts.border_color = INK
	ts.set_border_width_all(4)
	ts.anti_aliasing = false
	ts.set_content_margin_all(4)
	ts.content_margin_left = 10
	ts.content_margin_right = 10
	tag.add_theme_stylebox_override("panel", ts)
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tag.custom_minimum_size = Vector2(116, 44)
	tag.position = Vector2(16, 128)
	var src := CabinItems.source(it)
	if _edit or src != "":
		tag.custom_minimum_size.x = 140
		tag.position.x = 4
		var l := Ui.label(TranslationServer.translate(String(it["name"]) if _edit else String(HOW.get(src, ""))), 20, INK)
		var wide := _name_w(l.text, 112.0)
		l.custom_minimum_size.x = wide
		tag.custom_minimum_size.x = wide + 28.0
		b.custom_minimum_size.x = wide + 36.0
		pv.size.x = wide + 28.0
		Ui.fit_clip(l, 14)
		tag.add_child(l)
	else:
		var pt: Control = Ui.price_tag(int(it["price"]), 24, INK if SaveData.store.gold() >= int(it["price"]) else Ui.DIM)
		pt.set_anchors_preset(Control.PRESET_TOP_LEFT)
		tag.add_child(pt)
	b.add_child(tag)
	if _edit and not id in _room.owned:
		b.modulate = Color(1, 1, 1, 0.45)  # 收起來的
	b.pressed.connect(_pick.bind(id) if _edit else _ask_buy.bind(it))
	return b


## 架上名牌的寬：外文名字長的加寬，不折成兩行
func _name_w(s: String, least: float) -> float:
	return ceilf(maxf(least, Ui.font_at(m, 16).get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x + 8.0))


## 吊床、旗子在場景裡會動，小圖原本連後面的樹葉一起裁下來 → 這裡直接畫一張乾淨的
func _still(id: String) -> Control:
	var g := Image.create(34, 28, false, Image.FORMAT_RGBA8)
	if id == "flag":
		PixelUi._rect(g, 8, 2, 2, 25, Color("#a8703f"))
		for k in 13:
			PixelUi._rect(g, 10, 3 + k, 17 - absi(k - 6), 1, Color("#e5484d") if k < 7 else Color("#c03a40"))
		PixelUi._disc(g, 17, 9, 2.6, Color("#ffe066"))
	else:
		for x in range(1, 33):
			var u := (x - 16.5) / 15.5
			var y := int(18.0 - 12.0 * u * u)
			if absf(u) > 0.72:
				PixelUi._rect(g, x, y, 1, 1, Color("#a8703f"))
			else:
				PixelUi._rect(g, x, y - 1, 1, 7, Color("#e8735a") if (x / 3) % 2 == 0 else Color("#f5e6c8"))
				PixelUi._rect(g, x, y - 1, 1, 1, Color("#f5c84c"))
	PixelUi._outline(g)
	var t := TextureRect.new()
	t.texture = ImageTexture.create_from_image(g)
	t.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	return t


func _pic(id: String) -> Control:
	if id in ["hammock", "flag"]:
		return _still(id)
	var pv: Control = CabinView.new()
	pv.solo = id
	pv.solo_icon = true
	pv.owned = [id]
	pv.frame_rows = APictures.PICTURES[0]["rows"]
	pv.clip_contents = true
	return pv


# ================= 擺放 =================

func _redo() -> void:
	SaveData.save_data()
	m.show_cabin(_area)


func _pick(id: String) -> void:
	if id in _room.owned and not _room.can_move(id):
		Ui.toast(m, TranslationServer.translate("這件家具不能移動"))
	m._edit_item = id
	m.show_cabin(_area)


## 擺放時：上面一句提示、一排小木鍵，最下面「完成」
func _edit_keys() -> void:
	var st = SaveData.store
	var id: String = m._edit_item
	var lay: Dictionary = _room.layout
	var hidden: bool = id != "" and not id in _room.owned
	var guest: bool = id != "" and CabinItems.can_visit(id, _area)
	var keys := []
	if id != "":
		keys.append([TranslationServer.translate("擺出來" if hidden else ("搬回去" if guest else "收起來")), func() -> void:
			if guest and hidden:
				if not CabinItems.move_to(st, id, _area):
					Ui.toast(m, TranslationServer.translate("這裡放滿了"))
					return
			else:
				CabinItems.move_home(st, id)
				if not guest:
					st.data["stow"][id] = not hidden
			_redo()])
		if lay.has(id):
			keys.append([TranslationServer.translate("放回原位"), func() -> void:
				lay.erase(id)
				_redo()])
	if not lay.is_empty():
		keys.append([TranslationServer.translate("全部放回"), func() -> void:
			lay.clear()
			_redo()])
	if _area in ["in", "out"] and not (load("res://scripts/core/products.gd").shop(st)["themes"] as Array).is_empty():
		keys.append([TranslationServer.translate("換主題"), _themes])
	_text("" if hidden else TranslationServer.translate("用手指拖到想放的地方"), 24, 5, 14 + _pgap, W - 10, "light" if _dark or _light() else "dark")
	var WinCard = load("res://scripts/ui/win_card.gd")
	if not keys.is_empty():
		var wide := minf(W * U - 48.0, 180.0 * keys.size())
		_put(WinCard.key_row(keys, wide), (W - wide / U) / 2.0, 30 + _pgap, wide / U, 18)
	var done := Ui.button(TranslationServer.translate("完成"), Vector2(0, 88), Ui.ACCENT)
	load("res://scripts/ui/sign_board.gd").key(done, Ui.ACCENT)
	done.pressed.connect(func() -> void:
		m._cabin_edit = false
		m._edit_item = ""
		_redo())
	_put(done, W / 2.0 - 45, RACK + 11 + _gap, 90, 22)


## 換主題（2027-01-01，原本是一塊牌子列出名字，不知道換了長怎樣）：木架上放每個主題的小風景畫，點一張整個畫面就換給你看，按「換上」才算。
func _themes() -> void:
	_picking = true
	m._cabin_edit = true
	m._edit_item = ""
	m.show_cabin(_area)


func _theme_rack() -> void:
	var Products = load("res://scripts/core/products.gd")
	var st = SaveData.store
	var sh: Dictionary = Products.shop(st)
	var cur := String(sh["theme"])
	var leave := func() -> void:
		_picking = false
		_redo()
	m._back_cb = leave
	var suit := []  # 套組那一句和按鈕：看別的主題時先收起來
	if cur != "" and Products.has_set(cur) and not Products.owns(st, Products.set_id(cur)):  # 目前這個主題的家具套組
		suit.append(_text(TranslationServer.translate("床單、地毯、椅墊、窗簾換成這個花色"), 24, 5, 14 + _pgap, W - 10, "light" if _dark or _light() else "dark"))
		var buy := [["%s　%s" % [TranslationServer.translate("家具套組"), Scoring.comma(Products.SET_PRICE)], func() -> void:
			_picking = false
			m._buy_set(Products.set_id(cur))]]
		suit.append(load("res://scripts/ui/win_card.gd").key_row(buy, 360.0))
		_put(suit[1], W / 2.0 - 45, 30 + _pgap, 90, 18)
	var no := Ui.button(TranslationServer.translate("取消"), Vector2(0, 88))
	load("res://scripts/ui/sign_board.gd").key(no, Ui.PANEL)
	no.pressed.connect(leave)
	_put(no, W / 2.0 - 73, RACK + 11 + _gap, 54, 22)
	var yes := Ui.button(TranslationServer.translate("換上"), Vector2(0, 88), Ui.ACCENT)
	load("res://scripts/ui/sign_board.gd").key(yes, Ui.ACCENT)
	yes.disabled = true
	yes.pressed.connect(func() -> void:
		_picking = false
		Sfx.play("win")
		m._set_cabin_theme(String(_room.cabin_theme)))
	_put(yes, W / 2.0 - 13, RACK + 11 + _gap, 86, 22)
	var sc := ScrollContainer.new()
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	_put(sc, 9, 62 + _gap, W - 18, RACK - 56)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	sc.add_child(row)
	for tid: String in [""] + (sh["themes"] as Array):
		var b := _postcard(tid, tid == cur)
		b.pressed.connect(func() -> void:
			_room.cabin_theme = tid
			_room.queue_redraw()
			_lay_ground([], _area in ["in", "attic", "tree", "boat"] and _room.late_in())
			yes.disabled = tid == cur
			for c: Control in suit:
				c.visible = tid == cur
			for o: Node in row.get_children():
				_lit(o, o == b))
		row.add_child(b)
		_lit(b, tid == cur)
		if tid == cur:  # 目前用的那張捲進來看得到
			row.resized.connect(func() -> void: sc.ensure_control_visible.call_deferred(b), CONNECT_ONE_SHOT)


## 一張主題的小風景畫，下面掛名字；正在用的名字前面打勾
func _postcard(tid: String, used: bool) -> Button:
	var nm := ("✓ " if used else "") + TranslationServer.translate("原本" if tid == "" else String(load("res://scripts/core/products.gd").find(tid)["name"]))
	var wide := _name_w(nm, 124.0) + 28.0
	var b := Button.new()
	b.custom_minimum_size = Vector2(wide + 8.0, 180)
	for s in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.set_meta("theme", tid)
	var fr := Panel.new()
	fr.add_theme_stylebox_override("panel", _edge_box(Color("#c98f58")))
	fr.position = Vector2(4, 4)
	fr.size = Vector2(wide, 120)
	fr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(fr)
	_paint_card.call_deferred(b, tid)
	var tag := PanelContainer.new()
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tag.position = Vector2(4, 128)
	tag.custom_minimum_size = Vector2(wide, 44)
	tag.name = "tag"
	var l := Ui.label(nm, 20, INK)
	l.custom_minimum_size.x = wide - 28.0
	Ui.fit_clip(l, 14)
	tag.add_child(l)
	b.add_child(tag)
	return b


## 風景畫一格畫面只畫一張，一次全畫會頓將近兩秒
func _paint_card(b: Button, tid: String) -> void:
	for i in 2 + b.get_index():
		await m.get_tree().process_frame
		if not is_instance_valid(b) or not is_instance_valid(_room) or b.is_queued_for_deletion():
			return
	var v: Control = CabinView.new()
	v.area = _area
	v.cabin_theme = tid
	v.owned = ["tent", "campfire"] if _area == "out" else ["bed", "rug", "window"]
	v.season = _room.season
	v.show_hint = false
	v.anim_fps = 1.0
	v.clip_contents = true
	v.position = Vector2(12, 12)
	v.size = Vector2(b.custom_minimum_size.x - 24.0, 104)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(v)


func _edge_box(c: Color) -> StyleBoxFlat:
	var ts := StyleBoxFlat.new()
	ts.bg_color = c
	ts.border_color = INK
	ts.set_border_width_all(4)
	ts.anti_aliasing = false
	ts.set_content_margin_all(4)
	ts.content_margin_left = 10
	ts.content_margin_right = 10
	return ts


func _lit(b: Node, on_now: bool) -> void:
	(b.get_node("tag") as Control).add_theme_stylebox_override("panel", _edge_box(Color("#ffb871") if on_now else Color("#fff6e0")))


# ================= 購買 =================

## 點架上的家具：先擺進場景給你看，前面垂一張吊牌（名稱、買或不買）；不買就收回去
func _ask_buy(it: Dictionary) -> void:
	var id := String(it["id"])
	var price := int(it["price"])
	var src := CabinItems.source(it)
	var short: int = price - SaveData.store.gold() if src == "" else 0
	_room.owned = _room.owned + [id]
	_room.queue_redraw()
	var close := func() -> void:
		dlg[0].queue_free()
		if is_instance_valid(_room):
			_room.owned = _room.owned.filter(func(o: Variant) -> bool: return String(o) != id)  # 前一件可能還在飛，不能整份蓋回去
			_room.queue_redraw()
	var note := ""
	if src != "":
		note = TranslationServer.translate(String(HOW_LONG.get(src, "")))
	elif short > 0:
		note = TranslationServer.translate("金幣不夠，還差 %s") % Scoring.comma(short)
	else:
		var perk: String = load("res://scripts/core/cabin_perks.gd").desc_of(id)
		note = TranslationServer.translate(perk) if perk != "" else ""
	var btns := []
	if src == "" and short <= 0:
		btns.append(["%s　%s" % [TranslationServer.translate("購買"), Scoring.comma(price)], func() -> void:
			dlg[0].queue_free()
			_room.owned = _room.owned.filter(func(o: Variant) -> bool: return String(o) != id)  # 前一件可能還在飛，不能整份蓋回去
			m._buy(it), Ui.ACCENT])
	btns.append([TranslationServer.translate("取消" if not btns.is_empty() else "關閉"), close])
	var Board = load("res://scripts/ui/sign_board.gd")
	Board.use("tag")
	var root: Control = Ui.overlay(m, TranslationServer.translate(String(it["name"])), note, Ui.TEXT, btns)
	dlg[0] = root
	(root as ColorRect).color = Color(0, 0, 0, 0)  # 不蓋暗，才看得到擺起來的樣子
	root.gui_input.connect(func(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.pressed:
			close.call())
	var cc := root.get_child(0) as Control
	cc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cc.offset_top = _top_h + 40.0
	cc.offset_bottom = -110.0
