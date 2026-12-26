extends "res://scripts/ui/home_ground.gd"
## 營地、小木屋滿版場景（2026-12-26 開發者：「主頁改了，但營地跟小木屋呢？」）。比較用，還沒定案：--rooms 才會開。
## 上面是場景、下面是同一片地面（地板）：一排道具是動作，木架上是還沒買的家具。

const CabinView = preload("res://scripts/ui/cabin_view.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const Garden = preload("res://scripts/core/garden.gd")
const CampGrowth = preload("res://scripts/core/camp_growth.gd")
const Scoring = preload("res://scripts/core/scoring.gd")

const SCENE_H := 704.0
const RACK := 102   # 木架層板（格）
const FLOOR_ROW := 14  # 地板一排的高（格）

var _area := "out"


static func on() -> bool:
	return "--rooms" in OS.get_cmdline_user_args() and PixelUi.on()


func open(area: String, room: Control) -> void:
	_area = area
	var root := Control.new()
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	m.add_child(root)
	m.move_child(root, m._margin.get_index())
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	m._home_scene = root
	for c: Control in [m._margin, m._content]:
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(room)
	room.custom_minimum_size = Vector2.ZERO
	room.position = Vector2.ZERO
	room.size = Vector2(m.size.x, SCENE_H)
	room.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	room.road = area == "out"
	room.show_hint = false
	W = ceili(m.size.x / U)
	H = ceili((m.size.y - SCENE_H) / U)
	_dark = area == "out" and room.late_night()
	_view = Control.new()
	_view.position = Vector2(0, SCENE_H)
	_view.size = Vector2(W, H) * U
	_view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(_view)
	var bg := TextureRect.new()
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(W, H) * U
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_view.add_child(bg)
	var props := _props()
	(func() -> void:
		await m.get_tree().process_frame
		if not is_instance_valid(room) or not is_instance_valid(bg):
			return
		var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
		if _area == "out":
			_paint_ground(img, room)
		else:
			_paint_floor(img)
		_paint_props(img, props)
		_paint_rack(img)
		bg.texture = ImageTexture.create_from_image(img)).call()
	_hang_labels(props)
	_stock()
	_top(root)


# ================= 上面：金幣、地標、說明 =================

func _top(root: Control) -> void:
	var light := _dark or _area == "in"
	var ink := Color("#fff8e8") if light else INK
	var edge := Color("#3a2414") if light else Color("#fff8e8")
	var y := 44.0
	var rows := [["coin", Scoring.comma(SaveData.store.gold())]]
	if _area == "out":
		var nx := CampGrowth.next_landmark(SaveData.store.data["cleared"]["a"])
		if not nx.is_empty():
			rows.append(["flag", "%s  %d / %d" % [TranslationServer.translate(String(nx["name"])), int(nx["have"]), int(nx["total"])]])
	for r: Array in rows:
		var ic: Control = PageDeco._icon(String(r[0]), 32.0)
		ic.position = Vector2(40, y)
		ic.size = Vector2(32, 32)
		root.add_child(ic)
		var l := Ui.label(String(r[1]), 26, ink, HORIZONTAL_ALIGNMENT_LEFT)
		l.add_theme_color_override("font_outline_color", edge)
		l.add_theme_constant_override("outline_size", 8)
		l.position = Vector2(80, y - 2)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if String(r[0]) == "coin":
			l.set_meta("gold_badge", true)
		root.add_child(l)
		y += 42.0
	var ask := Ui.button("？", Vector2(76, 76))
	ask.position = Vector2(m.size.x - 116, 36)
	ask.pressed.connect(m._camp_rules)
	root.add_child(ask)


# ================= 道具 =================

func _props() -> Array:
	var st = SaveData.store
	var out := [["post", TranslationServer.translate("去別處"), _places, Garden.is_open(st) and Garden.ripe_count(st) > 0]]
	if _area == "out":
		var v: Dictionary = m.Visitors.state(st, SaveData.today())
		var hot: bool = int(st.data["visitors"]["unread"]) > 0 or m.Visitors.can_deliver(st, SaveData.today()) or (bool(v["done"]) and not bool(v["claimed"]))
		out.append(["board", Ui.short("今日委託"), m.forest.show_request, hot])
	out.append(["camera", TranslationServer.translate("拍照"), func() -> void: m.forest.take_photo(m._room), false])
	out.append(["album", TranslationServer.translate("相簿"), m.forest.show_album, false])
	if _area == "in" and st.owns("frame"):
		out.append(["picture", TranslationServer.translate("牆上掛圖"), m._pick_frame_picture, false])
	if _area == "in" and Unlocks.is_open(st, "character"):
		out.append(["hat", Ui.short("人物"), func() -> void:
			m._mark_guide_seen("character")
			m.forest.show_character(), not ("unlock_character" in st.data["seen_intro"])])
	if m._count_area_items(_area) > 0:
		out.append(["mallet", TranslationServer.translate("擺放"), m._start_layout, false])
	return out


## 道具放哪裡 [x, 腳底, 可以點的寬]：前後錯開，不排成一直線（主頁那排被嫌過像圖示）
const SPOTS := {
	3: [[30, 44, 40], [92, 36, 40], [150, 45, 40]],
	4: [[21, 44, 36], [66, 35, 34], [112, 45, 36], [158, 37, 36]],
	5: [[19, 45, 34], [54, 35, 33], [90, 44, 33], [126, 35, 33], [161, 45, 34]],
	6: [[16, 45, 30], [45, 35, 29], [75, 44, 29], [105, 35, 29], [135, 44, 29], [164, 36, 30]],
}
## 營地中間有小路，讓開
const SPOTS_OUT := {
	4: [[18, 44, 34], [54, 36, 34], [128, 36, 34], [161, 45, 34]],
	5: [[17, 44, 33], [50, 35, 31], [114, 36, 28], [140, 45, 28], [166, 36, 26]],
}

func _spot(i: int, n: int) -> Array:
	var e: Array = SPOTS_OUT[n][i] if _area == "out" and SPOTS_OUT.has(n) else SPOTS[clampi(n, 3, 6)][i]
	return [(W - 180) / 2 + int(e[0]), int(e[1]), int(e[2])]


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
		_text(String(props[i][1]), 24, x, at[1] + 2, at[2], "light" if _dark or _area == "in" else "dark")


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
		"mallet":  # 木槌靠著一截木頭
			R.call(4, 26, 24, 7, "#a8703f")
			R.call(4, 26, 24, 2, "#c99a5e")
			for k in 19:
				R.call(9 + k / 2, 27 - k, 3, 1, "#d9a368")
			R.call(11, 3, 17, 9, "#8a5a34")
			R.call(11, 3, 17, 2, "#b07a4a")
			R.call(13, 3, 2, 9, "#c9ced6")
			R.call(24, 3, 2, 9, "#c9ced6")
	PixelUi._outline(g)
	img.blend_rect(g, Rect2i(0, 0, 32, 34), Vector2i(at.x - 16, at.y - 33))


## 指路牌：其他可以去的地方；還沒開的只露出下一個
func _places() -> void:
	var list := []
	var locked := 0
	for a: Array in m._cabin_areas():
		if a[0] == _area:
			continue
		var is_open: bool = m._area_open(a[0])
		locked += int(not is_open)
		if is_open or locked == 1:
			list.append([Ui.short(a[1]), func() -> void:
				dlg[0].queue_free()
				m._cabin_tab(a[0])] + ([] if is_open else [Ui.BG2]))
	list.append([TranslationServer.translate("取消"), func() -> void: dlg[0].queue_free()])
	var rows := []
	for i in range(0, list.size(), 2):
		rows.append(list.slice(i, i + 2))
	dlg[0] = Ui.overlay(m, TranslationServer.translate("去別處"), "", Ui.TEXT, rows)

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


func _paint_rack(img: Image) -> void:
	for x: int in [4, W - 9]:
		_r(img, x, 57, 5, RACK - 48, INK)
		_r(img, x + 1, 58, 3, RACK - 50, Color("#a8703f"))
		_r(img, x + 3, 58, 1, RACK - 50, Color("#7d5233"))
	_r(img, 8, 60, W - 16, RACK - 60, Color("#8a5a34"))
	for y: int in [70, 81, 92]:
		_r(img, 8, y, W - 16, 1, Color("#7a4d2b"))
	_slab(img, 2, RACK - 10, W - 4, 9, false)
	_slab(img, 2, 56, W - 4, 6, false)


## 木架上的家具：還沒買、可以用金幣買的，便宜的在前面；點一下看名稱和價格
func _stock() -> void:
	var list := CabinItems.in_area(_area).filter(func(it: Dictionary) -> bool: return CabinItems.source(it) == "" and not SaveData.store.owns(String(it["id"])))
	list.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return int(a["price"]) < int(b["price"]))
	var sc := ScrollContainer.new()
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	_put(sc, 9, 62, W - 18, RACK - 56)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	sc.add_child(row)
	for it: Dictionary in list:
		var b := Button.new()
		b.custom_minimum_size = Vector2(148, 180)
		for s in ["normal", "hover", "pressed", "focus"]:
			b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
		b.mouse_filter = Control.MOUSE_FILTER_PASS
		var pv: Control = CabinView.new()
		pv.solo = String(it["id"])
		pv.solo_icon = true
		pv.owned = [pv.solo]
		pv.frame_rows = APictures.PICTURES[0]["rows"]
		pv.clip_contents = true
		pv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pv.position = Vector2(4, 0)
		pv.size = Vector2(140, 122)
		b.add_child(pv)
		var tag := PanelContainer.new()  # 掛在層板上的價錢牌
		var ts := StyleBoxFlat.new()
		ts.bg_color = Color("#fff6e0")
		ts.border_color = INK
		ts.set_border_width_all(4)
		ts.anti_aliasing = false
		ts.set_content_margin_all(4)
		ts.content_margin_left = 10
		ts.content_margin_right = 10
		tag.add_theme_stylebox_override("panel", ts)
		tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var pt: Control = Ui.price_tag(int(it["price"]), 24, INK if SaveData.store.gold() >= int(it["price"]) else Ui.DIM)
		pt.set_anchors_preset(Control.PRESET_TOP_LEFT)
		tag.custom_minimum_size = Vector2(116, 44)
		tag.add_child(pt)
		tag.position = Vector2(16, 128)
		b.add_child(tag)
		b.pressed.connect(_ask_buy.bind(it))
		row.add_child(b)


func _ask_buy(it: Dictionary) -> void:
	var price := int(it["price"])
	if SaveData.store.gold() < price:
		Ui.toast(m, TranslationServer.translate("金幣不夠，還差 %s") % Scoring.comma(price - SaveData.store.gold()))
		return
	var pv: Control = CabinView.new()
	pv.solo = String(it["id"])
	pv.solo_icon = true
	pv.owned = [pv.solo]
	pv.frame_rows = APictures.PICTURES[0]["rows"]
	pv.custom_minimum_size = Vector2(300, 220)
	pv.clip_contents = true
	var perk: String = load("res://scripts/core/cabin_perks.gd").desc_of(String(it["id"]))
	dlg[0] = Ui.overlay(m, TranslationServer.translate(String(it["name"])), TranslationServer.translate(perk) if perk != "" else "", Ui.TEXT, [
		["%s　%s" % [TranslationServer.translate("購買"), Scoring.comma(price)], func() -> void:
			dlg[0].queue_free()
			m._buy(it), Ui.ACCENT],
		[TranslationServer.translate("取消"), func() -> void: dlg[0].queue_free()]], pv)
