extends RefCounted
## 物品圖鑑頁（2026-11-23）：所有能拿到的物品分組列出，拿過的彩色、沒拿過的灰色。由圖鑑頁進入：CollectionPage.new(menu).show()

const Ui = preload("res://scripts/ui/ui.gd")
const Collection = preload("res://scripts/core/collection.gd")
const ItemIcon = preload("res://scripts/ui/item_icon.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")

const CELL := 150.0

var m


func _init(menu) -> void:
	m = menu


func show() -> void:
	if load("res://scripts/ui/pixel_ui.gd").on():  # 2026-12-26：滿版的玻璃櫃
		load("res://scripts/ui/items_scene.gd").new(m).show_case()
		return
	var st = SaveData.store
	st.note_found()
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("物品圖鑑"), m.show_gallery)
	var pr := Collection.progress(st)
	m._content.add_child(Ui.label(tr("已收集 %d / %d 件") % [int(pr[0]), int(pr[1])], 24, Ui.DIM))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	m._content.add_child(scroll)
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 12)
	scroll.add_child(list)
	for g in Collection.groups():
		var kind := String(g["kind"])
		var got := 0
		for id in g["ids"]:
			if Collection.has(st, kind, String(id)):
				got += 1
		list.add_child(Ui.label(tr("%s　%d / %d") % [tr(String(g["title"])), got, g["ids"].size()], 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
		var grid := GridContainer.new()
		grid.columns = Ui.grid_cols(4)  # 2026-12-08：長語言 3 欄
		grid.size_flags_horizontal = Control.SIZE_SHRINK_CENTER  # 置中（2026-11-25 開發者：小屋主題以下偏右）
		grid.add_theme_constant_override("h_separation", 12)
		grid.add_theme_constant_override("v_separation", 12)
		for id in g["ids"]:
			grid.add_child(_cell(st, kind, String(id)))
		list.add_child(grid)


func _cell(st, kind: String, id: String) -> Control:
	var have := Collection.has(st, kind, id)
	var hidden := Collection.secret(st, kind, id)
	var v := VBoxContainer.new()
	var cw := Ui.grid_cell_w(CELL, 4)
	v.custom_minimum_size = Vector2(cw, 0)
	v.add_theme_constant_override("separation", 4)
	var r := Collection.rarity(kind, id)
	var frame := PanelContainer.new()
	var fs := ItemIcon.rarity_style(0 if hidden else r, not have)  # 邊框顏色＝稀有度；沒拿到的淡一點
	fs.set_content_margin_all(5 + r)
	frame.add_theme_stylebox_override("panel", fs)
	frame.custom_minimum_size = Vector2(cw, 118)
	if hidden:
		frame.add_child(Ui.label("？", 48, Ui.DIM))
	else:
		var ic := _preview(kind, id)
		if not have:
			ic.modulate = Color(0.45, 0.4, 0.35, 0.45)
		frame.add_child(ic)
	v.add_child(frame)
	var nl := Ui.label(tr("？？？") if hidden else tr(Collection.name_of(kind, id)), 18, Ui.TEXT if have else Ui.DIM)
	nl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	nl.custom_minimum_size.x = cw
	v.add_child(nl)
	if not hidden:
		var rl := Ui.label(tr(String(load("res://scripts/core/market.gd").RARITY_NAMES[r])), 15, ItemIcon.RARITY_COL[r].darkened(0.15) if r > 0 else Ui.DIM)
		if not have:
			rl.modulate.a = 0.6
		v.add_child(rl)
	return v


## 每一種東西的預覽：和商店、背包用同一套畫法
func _preview(kind: String, id: String) -> Control:
	var c: Control
	match kind:
		"bag", "fish", "furniture", "pet", "record":
			return ItemIcon.make(id, 108)
		"sound":
			return ItemIcon.make("sound", 108)
		"theme":
			var cv: Control = CabinView.new()
			cv.area = "out"
			cv.cabin_theme = id
			cv.owned = ["tent", "campfire"]
			cv.show_hint = false
			c = cv
		"expansion":
			var cv: Control = CabinView.new()
			cv.area = String(load("res://scripts/core/products.gd").find(id).get("area", "in"))
			for it in load("res://scripts/core/cabin_items.gd").in_area(cv.area):
				cv.owned.append(it["id"])
			cv.show_hint = false
			c = cv
		"skin":
			var sp: Control = load("res://scripts/ui/skin_preview.gd").new()
			sp.skin = id
			c = sp
		"tray":
			var tp: Control = load("res://scripts/ui/tray_preview.gd").new()
			tp.style = id
			c = tp
		"frame":
			var APictures = load("res://scripts/proto_a/a_pictures.gd")
			var cc := CenterContainer.new()
			var pv: Control = load("res://scripts/ui/picture_view.gd").make(APictures.PICTURES[26]["rows"], 6.0)
			pv.framed = true
			pv.frame_style = id
			cc.add_child(pv)
			c = cc
		"costume":
			var pc := Control.new()
			pc.draw.connect(func():
				var look: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
				load("res://scripts/core/products.gd").apply_costume(look, id)
				load("res://scripts/ui/critters.gd").person(pc, Vector2(pc.size.x * 0.5, pc.size.y * 0.92), 24.0, 0.0, 1.0, false, false, look))
			c = pc
		_:
			c = Control.new()
	# 最小寬度要比格子小很多：框的內距隨稀有度變寬、像素框還會再加邊，預覽太寬會把整排撐開往右偏（2026-11-25）；
	# 實際大小由框撐滿
	c.custom_minimum_size = Vector2(100, 108)
	c.clip_contents = true
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c
