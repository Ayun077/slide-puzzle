extends "res://scripts/ui/goods_scene.gd"
## 人物的滿版場景（介面統一第二階段，2026-12-29）：小木屋的更衣間。人站在鏡子前面，下面的衣櫃換分類。
## 衣櫃上只有樣子和價錢；沒買的點一下先穿在身上，鏡子旁邊的牌子才是購買。

var f       # ForestPages：試穿、換上、購買的動作都在那裡
var _node: Control


func alive() -> bool:
	return is_instance_valid(_node) and not _node.is_queued_for_deletion()


func show_room() -> void:
	f = m.forest
	var st = SaveData.store
	var gold: Control = Ui.price_tag(st.gold(), 24, PixelUi.CREAM)
	gold.custom_minimum_size = Vector2(126, 0)
	for l: Label in gold.find_children("*", "Label", true, false):
		l.set_meta("gold_badge", true)
	var top := _start("dress", _tr("人物"), m.show_cabin.bind(""), _paint_dress, _help("character"), [gold])
	_node = _view
	var fl := _floor_y()
	# 人（穿著試穿中的）和跟著出門的寵物
	var who := Control.new()
	who.mouse_filter = Control.MOUSE_FILTER_IGNORE
	who.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_put(who, W / 2, fl + 9, 1, 1)
	_pets.append(who)
	who.draw.connect(func() -> void: Critters.person(who, Vector2.ZERO, 62.0, _t, 1.0, false, false, f._char_look()))
	var pets: Array = Products.active_pets(Products.shop(st))
	for i in mini(pets.size(), 2 if f._try.size() < 3 else 1):  # 試穿三件時右邊是購買鈕，只留左邊那隻
		var pc := Control.new()
		pc.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pc.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_put(pc, 38 if i == 0 else W - 38, fl + 14, 1, 1)
		_pets.append(pc)
		pc.draw.connect(_pet_at.bind(pc, String(pets[i]), Vector2.ZERO))
	# 牆上兩片牌子：男生、女生
	var body := String(st.data["avatar"].get("body", ""))
	for i in 2:
		var key: String = ["", "girl"][i]
		var b := Button.new()
		b.text = _tr(["男生", "女生"][i])
		PixelUi.key(b, Ui.ACCENT if key == body else PixelUi.WOOD, "plain" if key == body else "wood")
		b.add_theme_font_size_override("font_size", 24)
		Ui.fit_button(b, 14, true)
		b.set_meta("body", key)
		b.pressed.connect(f._set_body.bind(key))
		_put(b, 7, top + 14 + i * 24, 40, 17)
	_try_tags(top)
	_tabs_row()
	_closet()


## 鏡子旁邊：試穿中的每一件一顆購買鈕，最下面是脫掉
func _try_tags(top: int) -> void:
	if f._try.is_empty():
		return
	var y := top + 6
	for sl: String in Products.WEAR_SLOTS:
		if not f._try.has(sl):
			continue
		var p: Dictionary = Products.find(String(f._try[sl]))
		_text(_tr(String(p["name"])), 22, W - 53, y, 49, "light")
		var b: Button = Ui.price_button(int(p["price_gold"]), Vector2.ZERO)
		b.set_meta("buy", String(p["id"]))
		b.pressed.connect(f._buy_costume.bind(String(p["id"])))
		_put(b, W - 51, y + 8, 46, 14)
		y += 24
	var off := Ui.button(_tr("取消試穿"), Vector2.ZERO)
	off.add_theme_font_size_override("font_size", 20)
	Ui.fit_button(off, 13, true)
	off.set_meta("off", true)
	off.pressed.connect(func() -> void:
		f._try = {}
		f._char_refresh())
	_put(off, W - 51, y + 2, 46, 13)


func _floor_y() -> int:
	return _top_y() + 86


func _closet_y() -> int:
	return _floor_y() + 24


func _tabs_row() -> void:
	var list := [["outfit", "服裝"], ["head", "頭飾"], ["face", "臉飾"], ["pets", "寵物"]]
	if Products.owns(SaveData.store, "cos_lightstick") or Products.owns(SaveData.store, "cos_redscarf"):
		list.insert(3, ["hand", "配件"])  # 兌換碼限定：拿到之後才出現
	var step := (W - 12) / float(list.size())
	for i in list.size():
		var key: String = list[i][0]
		var on: bool = key == f._ctab
		var b := Button.new()
		b.text = _tr(String(list[i][1]))
		PixelUi.key(b, Ui.ACCENT if on else Color("#fff6e0"), "plain")
		b.add_theme_font_size_override("font_size", 24)
		Ui.fit_button(b, 14, true)
		b.set_meta("tab", key)
		b.pressed.connect(func() -> void:
			Sfx.play("tap")
			f._ctab = key
			f._char_refresh())
		_put(b, 6 + step * i + 1, _closet_y() + 4, step - 2, 16)


# ================= 衣櫃 =================

func _closet() -> void:
	var y0 := _closet_y() + 24
	var st = SaveData.store
	var tab := String(f._ctab)
	if tab == "pets":
		var own: Array = Products.shop(st).get("pets", [])
		if own.is_empty():
			_fill(_grid("closet_none", 9, y0, W - 18, _bottom() - y0, 3), 0, Vector2((W - 18) / 3, 46), 38)
			var l := _para(_tr("還沒有寵物，商店和兌換碼可以拿到"), 26, 20, y0 + 4, W - 40, 32)
			l.add_theme_color_override("font_color", PixelUi.CREAM)
			return
		var pg := _grid("closet_pets", 9, y0, W - 18, _bottom() - y0, 3)
		for id: Variant in own:
			var on: bool = Products.pet_on(st, String(id))
			var tag: Control = _num(_tr("帶出門" if on else "在家休息"), 20)
			var b := _good("", Vector2((W - 18) / 3, 46), 0.0, 8, tag, func() -> void:
				Products.toggle_pet(st, String(id))
				SaveData.save_data()
				f._char_refresh(), Color("#ffb871") if on else Color("#e2d2b4"), 42)
			b.set_meta("pet", String(id))
			_rail(b, 38)
			var pic := Control.new()
			pic.size = b.size
			pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
			pic.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			pic.modulate.a = 1.0 if on else 0.55
			pic.draw.connect(_pet_at.bind(pic, String(id), Vector2(b.size.x / 2.0, 38 * U)))
			b.add_child(pic)
			b.move_child(pic, 0)
			_pets.append(pic)
			pg.add_child(b)
		_fill(pg, own.size(), Vector2((W - 18) / 3, 46), 38)
		return
	var shown: String = f._char_shown(tab)
	var g := _grid("closet_" + tab, 10, y0, W - 20, _bottom() - y0, 4)
	g.add_child(_cloth("", shown == "", tab))
	for p: Dictionary in Products.COSTUMES:
		var id := String(p["id"])
		if String(p["slot"]) != tab or (bool(p.get("code", false)) and not Products.owns(st, id)):
			continue
		g.add_child(_cloth(id, shown == id, tab))
	_fill(g, g.get_child_count(), Vector2((W - 20) / 4, 48), 40)


func _cloth(id: String, on: bool, tab: String) -> Button:
	var st = SaveData.store
	var own: bool = id == "" or Products.owns(st, id)
	var tag: Control = null
	var face := Color("#fff6e0")
	if not own:
		var price := int(Products.find(id)["price_gold"])
		tag = Ui.price_tag(price, 20, INK if on or st.gold() >= price else Ui.DIM)
		if on:
			face = Color("#ffb871")
	elif on:
		tag = _num(_tr("穿著中"), 20)
		face = Color("#a9d98f")
	var box := Vector2((W - 20) / 4, 48)
	var b := _good("", box, 0.0, 8, tag, f._pick_costume.bind(id), face, int(box.x) - 2)
	b.set_meta("cloth", id)
	_rail(b, 40)
	var pic := Control.new()  # 服裝看全身，頭飾、臉飾、配件看近一點
	pic.size = Vector2(box.x, 40) * U
	pic.clip_contents = true
	pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pic.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	pic.draw.connect(func() -> void:
		var look: Dictionary = st.data.get("avatar", {}).duplicate()
		if id != "":
			Products.apply_costume(look, id)
		var foot := Vector2(pic.size.x / 2.0, pic.size.y - U)
		var s := 28.0
		if tab == "hand":
			s = 40.0
			foot = Vector2(pic.size.x / 2.0 - 14.0, pic.size.y * 0.55 + s * 2.1)
		elif tab != "outfit":
			s = 40.0
			foot.y = pic.size.y * (0.66 if tab == "head" else 0.56) + s * 3.05
		Critters.person(pic, foot, s, 0.0, 1.0, false, false, look))
	b.add_child(pic)
	b.move_child(pic, 0)
	return b


func _pet_at(c: Control, id: String, foot: Vector2) -> void:
	PixelPets.force_px = 6.0
	PixelPets.crown = id.begins_with("pet_boss_")
	var kind := String(CabinView.PET_KIND.get(id, ""))
	if PixelPets.has(kind):
		PixelPets.draw(c, kind, foot, 6.0, _t, 1.0)
	elif kind != "":
		Critters.draw_extra(c, kind, foot, 60.0, _t, 1.0, false)
	PixelPets.crown = false
	PixelPets.force_px = 0.0


# ================= 房間 =================

func _paint_dress(img: Image) -> void:
	var top := _top_y()
	var fl := _floor_y()
	for y in fl:  # 圓木牆
		var k := y % 15
		var c := Color("#c08a56") if k > 2 else Color("#d8a670")
		if k >= 12:
			c = Color("#9a683c")
		if k == 14:
			c = Color("#6e4529")
		_r(img, 0, y, W, 1, c)
	var r := RandomNumberGenerator.new()
	r.seed = 31
	for i in 40:
		_r(img, r.randi_range(0, W - 8), r.randi_range(0, fl / 15) * 15 + r.randi_range(4, 10), r.randi_range(5, 16), 1, Color("#ab7746"))
	_r(img, 0, fl - 1, W, 1, INK)
	for y in range(fl, H):
		_r(img, 0, y, W, 1, Color("#8f5d33") if (y - fl) % 9 == 8 else Color("#a8703f"))
	# 圓地毯
	var cy := fl + 9
	for y in range(-11, 12):
		var half := int(66.0 * sqrt(maxf(0.0, 1.0 - y * y / 132.0)))
		_r(img, W / 2 - half, cy + y, half * 2, 1, Color("#8f3f3c") if absi(y) > 8 else Color("#b9534c"))
		_r(img, W / 2 - half, cy + y, 3, 1, Color("#8f3f3c"))
		_r(img, W / 2 + half - 3, cy + y, 3, 1, Color("#8f3f3c"))
	# 立鏡
	var mw := 66
	var x0 := W / 2 - mw / 2
	for s: int in [-1, 1]:
		_r(img, W / 2 + s * (mw / 2 + 1) - 2, top + 30, 5, fl - top - 27, INK)
		_r(img, W / 2 + s * (mw / 2 + 1) - 1, top + 31, 3, fl - top - 29, Color("#a8703f"))
	_round(img, x0, top + 2, mw, fl - top - 1, 22, Color("#8a5a34"))
	_round(img, x0 + 2, top + 4, mw - 4, fl - top - 5, 20, Color("#c99762"), false)
	_round(img, x0 + 5, top + 7, mw - 10, fl - top - 11, 18, Color("#bfe0e6"))
	for y in range(top + 12, fl - 8):  # 鏡面反光
		for q: Array in [[8, 7], [19, 3]]:
			var x := x0 + mw - int(q[0]) - (y - top) / 2 + 10
			for k in int(q[1]):
				if x + k > x0 + 7 and x + k < x0 + mw - 8 and y > top + 20:
					img.set_pixel(x + k, y, Color("#d6eef1"))
	# 衣櫃
	var y0 := _closet_y()
	_r(img, 2, y0, W - 4, H - y0, INK)
	_r(img, 3, y0 + 1, W - 6, H - y0, Color("#8a5a34"))
	_r(img, 9, y0 + 23, W - 18, H - y0, INK)
	_r(img, 10, y0 + 24, W - 20, H - y0, Color("#6d4527"))
	for x in range(18, W - 10, 14):
		_r(img, x, y0 + 24, 1, H - y0, Color("#623d22"))
	_slab(img, -2, y0 - 5, W + 4, 8, false)
