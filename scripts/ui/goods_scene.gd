extends "res://scripts/ui/items_scene.gd"
## 市集、背包、今日委託的滿版場景（介面統一第二階段，2026-12-29）：原本是一列一列的卡片。
## 場景裡只放東西、數量和價錢，名稱和按鍵在點開的吊牌上。

const Cooking = preload("res://scripts/core/cooking.gd")
const Visitors = preload("res://scripts/core/visitors.gd")
const Fishing = preload("res://scripts/core/fishing.gd")
const Garden = preload("res://scripts/core/garden.gd")
const SELLER := {"山腳的松鼠": "squirrel", "旅行的狐狸": "fox", "雪山的兔子": "rabbit", "森林的刺蝟": "hedgehog"}

static var _scrolls := {}  # 每一區捲到哪裡（買賣後重畫不會跳回最上面）


## 滿版頁面＋木牌標題；回傳場景可以用的最上面一格
func _start(key: String, title: String, back: Callable, paint: Callable, ask: Callable, extra: Array = []) -> int:
	_oy = ceili(Ui.safe_insets(m).x / U)
	var page_node := _open("%s|%d" % [key, _oy], title, back, paint, extra, ask)
	page_node.set_meta("page", self)
	var ti := Timer.new()
	ti.wait_time = 0.1
	ti.autostart = true
	ti.timeout.connect(func() -> void:
		_t += 0.1
		_pets = _pets.filter(func(c: Variant) -> bool: return is_instance_valid(c))
		for c: Control in _pets:
			c.queue_redraw())
	page_node.add_child(ti)
	return _top_y()


func _top_y() -> int:
	return _oy + 32


func _bottom() -> int:
	return H - ceili(Ui.safe_insets(m).y / U)


## 按 key 記住捲動位置的格子區
func _grid(key: String, x: float, y: float, w: float, h: float, cols: int) -> GridContainer:
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	sc.set_meta("goods", key)
	_put(sc, x, y, w, h)
	var g := GridContainer.new()
	g.columns = cols
	g.add_theme_constant_override("h_separation", 0)
	g.add_theme_constant_override("v_separation", 0)
	sc.add_child(g)
	var at := int(_scrolls.get(key, 0))
	g.resized.connect(func() -> void: sc.set_deferred("scroll_vertical", at), CONNECT_ONE_SHOT)
	sc.get_v_scroll_bar().value_changed.connect(func(v: float) -> void: _scrolls[key] = int(v))
	return g


static func _kind_of(id: String) -> String:
	return "furniture" if Market.is_furniture(id) else "bag"


## 一樣東西（透明按鍵）：圖站在下緣往上 low 格的地方，牌子掛在下面
func _good(id: String, box: Vector2, px: float, low: int, tag: Control, cb: Callable, face := Color("#fff6e0"), wide := 0) -> Button:
	var b := Button.new()
	for s in ["normal", "hover", "pressed", "focus", "disabled"]:
		b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.custom_minimum_size = box * U
	b.size = b.custom_minimum_size
	b.set_meta("good", id)
	b.set_meta("low", low)
	if cb.is_valid():
		b.pressed.connect(cb)
	if id != "":
		var kind := _kind_of(id)
		var pic := _item(kind, id, px)
		pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var need := pic.custom_minimum_size
		var drop := px * 0.19 if kind == "bag" else 0.0  # 小圖下面有留白，往下挪才站得到層板上
		pic.position = (Vector2(b.size.x - need.x, (box.y - low) * U - need.y + drop) * Vector2(0.5, 1.0) / U).floor() * U
		pic.size = need
		b.add_child(pic)
		b.set_meta("pic", pic)
	if tag:
		var w := wide if wide > 0 else int(box.x) - 6
		_tag(b, tag, Vector2(floorf((box.x - w) / 2.0), box.y - 11), w, face)
	return b


## 會換行的一小段字（置中），不縮字
func _para(s: String, fs: int, x: float, y: float, w: float, h: float) -> Label:
	var l := Ui.label(Ui.no_orphan(s), fs, INK)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(l, x, y, w, h)
	return l


## 層板，畫在格子自己身上
func _rail(b: Control, y: int) -> void:
	b.draw.connect(func() -> void:
		b.draw_rect(Rect2(0, y * U, b.size.x, 6 * U), INK)
		b.draw_rect(Rect2(0, (y + 1) * U, b.size.x, 4 * U), Color("#d9a368"))
		b.draw_rect(Rect2(0, (y + 1) * U, b.size.x, U), Color("#f5cf9d")))


## 補空的層板：最後一排補滿，東西少的時候往下多畫幾層
func _fill(g: GridContainer, n: int, box: Vector2, y: int) -> void:
	var rows := maxi(ceili(n / float(g.columns)), ceili((g.get_parent() as Control).size.y / U / box.y))
	for i in rows * g.columns - n:
		var c := Control.new()
		c.custom_minimum_size = box * U
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_rail(c, y)
		g.add_child(c)


func _num(s: String, fs := 22) -> Label:
	var l := Ui.label(s, fs, INK)
	Ui.fit_clip(l, 13)
	return l


## 吊牌：名稱、稀有度、大圖＋按鍵，點旁邊關掉
func _tag_card(id: String, note: String, btns: Array, more: Control = null) -> void:
	m._close_dialog()
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	var cc := CenterContainer.new()
	cc.add_child(_item(_kind_of(id), id, 200.0))
	v.add_child(cc)
	if more:
		v.add_child(more)
	btns.append([_tr("關閉"), m._close_dialog])
	Board.use("tag")
	m._dialog = Ui.overlay(m, _tr(Market.name_of(id)), note, Ui.TEXT, btns, v)
	_tap_out()


func _tap_out() -> void:
	m._dialog.gui_input.connect(func(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.pressed:
			m._close_dialog())
	(m._dialog.get_child(0) as Control).mouse_filter = Control.MOUSE_FILTER_IGNORE


func _rare(id: String) -> String:
	return _tr(String(Market.RARITY_NAMES[Market.rarity(id)]))


func _help(key: String) -> Callable:
	return func() -> void: m._show_help_card(key, m._close_dialog, true)


## 會眨眼的動物，腳站在 (x, y) 格
func _animal(kind: String, x: float, y: float, px: float, face := 1.0) -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_put(c, x, y, 1, 1)
	_pets.append(c)
	c.draw.connect(func() -> void: PixelPets.draw(c, kind, Vector2.ZERO, px, _t, face))
	return c


## 手上可以賣的稀有物品：[[id, 數量]…]
func _rares() -> Array:
	var st = SaveData.store
	var out := []
	for id: Variant in st.data["bag"]:
		if Market.ITEMS.has(String(id)):
			out.append([String(id), int(st.data["bag"][id])])
	for id: Variant in st.data["cabin"]:
		if Market.is_furniture(String(id)):
			out.append([String(id), 1])
	return out


# ================= 市集 =================

const STALL_ROW := 50   # 攤位一層的高（格）

func show_market() -> void:
	var a = m.adventure
	var gold: Control = Ui.price_tag(SaveData.store.gold(), 24, PixelUi.CREAM)
	gold.custom_minimum_size = Vector2(126, 0)
	for l: Label in gold.find_children("*", "Label", true, false):
		l.set_meta("gold_badge", true)
	var top := _start("market", _tr("市集"), m.show_main, _paint_market, _help("market"), [gold])
	var d: String = a.today()
	var sold: Array = Market.state(SaveData.store, d)["sold_out"]
	var list: Array = Market.listings(d)
	var w := (W - 24) / 3
	var x0 := (W - w * 3) / 2
	for i in list.size():
		var it: Dictionary = list[i]
		var gone: bool = int(it["k"]) in sold
		var id := String(it["id"])
		var price := int(it["price"])
		var tag: Control = _num(_tr("已售出"), 20) if gone else Ui.price_tag(price, 22, INK if SaveData.store.gold() >= price else Ui.DIM)
		var b := _good("" if gone else id, Vector2(w, STALL_ROW), 148.0, 9, tag, Callable() if gone else _ask_buy.bind(it), Color("#d8c4a0") if gone else Color("#fff6e0"), 40)
		b.set_meta("listing", int(it["k"]))
		b.disabled = gone
		_view.add_child(b)
		b.position = Vector2(x0 + (i % 3) * w, top + 16 + i / 3 * STALL_ROW) * U
	# 今天來擺攤的動物，站在攤位旁邊
	var who := []
	for it: Dictionary in list:
		var k := String(SELLER.get(String(it["seller"]), ""))
		if k != "" and not k in who:
			who.append(k)
	if who.is_empty():
		who.append("squirrel")
	var gy := _blanket_y()
	_animal(who[0], W - 31, gy - 1, 7.0, -1.0)
	_text(_tr("賣出稀有物品"), 24, 13, gy - 12, 96, "ink")
	var mine := _rares()
	var bh := _bottom() - 8 - (gy + 7)
	var g := _grid("mine", 14, gy + 7, W - 28, bh, 4)
	for e: Array in mine:
		var id := String(e[0])
		var b := _good(id, Vector2((W - 28) / 4, 41), 140.0, 11, Ui.price_tag(Market.sell_price(id), 22, INK), _ask_sell.bind(id), Color("#f5d76a"), 32)
		b.set_meta("mine", id)
		if int(e[1]) > 1:
			_count(b, int(e[1]))
		g.add_child(b)
	for id: String in _missing_rares(mine):  # 還沒有的：影子＋收購價，看得出值多少
		g.add_child(_ghost(id, Vector2((W - 28) / 4, 41), 140.0, 11, Color("#c4958a"), Color("#8f554c"), Ui.price_tag(Market.sell_price(id), 22, Ui.DIM), Color("#f3e3c6"), 32))


## 手上沒有的東西畫成影子，點了只說去哪裡拿（跟物品圖鑑同一個做法）
func _ghost(id: String, box: Vector2, px: float, low: int, shade: Color, fish: Color, tag: Control = null, face := Color("#fff6e0"), wide := 0) -> Button:
	var b := _good(id, box, px, low, tag, _about_missing.bind(id), face, wide)
	b.set_meta("ghost", id)
	(b.get_meta("pic") as Control).material = _plaque(shade, fish) if id.begins_with("specimen_") else _flat(shade)
	return b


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


func _about_missing(id: String) -> void:
	var kind := "fish" if Cooking.is_fish(id) else _kind_of(id)
	var note := _rare(id)
	var lock := _locked(id)
	if lock > 0:
		note += "\n" + _tr("第 %d 關開放") % lock
	_tag_card(id, note, [], _from(kind, id))


## 拿得到它的玩法還沒開放 → 過第幾關才開；已經開了是 0
func _locked(id: String) -> int:
	if not Market.ITEMS.has(id) or id.begins_with("specimen_"):
		return 0
	var f := "daily" if id == "carved_bird" else "expedition"
	return 0 if Unlocks.is_open(SaveData.store, f) else Unlocks.need(f)


## 手上沒有的稀有物品，現在就拿得到的排前面
func _missing_rares(have: Array) -> Array:
	var own := have.map(func(e: Array) -> String: return e[0])
	var now := []
	var later := []
	for id: String in Market.ITEMS:
		if not id in own:
			(later if _locked(id) > 0 else now).append(id)
	return now + later


## 手上沒有的食材：今天池塘釣得到的魚和種得出來的菜交錯排，最多 n 種
func _missing_food(have: Array, n: int) -> Array:
	var own := have.map(func(e: Array) -> String: return e[0])
	var fish := []
	for f: Dictionary in Fishing._pool(m.adventure.today(), false, "pond"):
		if Cooking.is_fish(String(f["id"])) and not String(f["id"]) in own:
			fish.append(String(f["id"]))
	var crops := []
	for c: Dictionary in Garden.CROPS:
		if Garden.unlocked(SaveData.store, c) and not String(c["id"]) in own:
			crops.append(String(c["id"]))
	var out := []
	for i in maxi(fish.size(), crops.size()):
		for l: Array in [fish, crops]:
			if i < l.size() and out.size() < n:
				out.append(l[i])
	return out


func _count(b: Button, n: int) -> void:
	var l := Ui.label("×%d" % n, 22, INK, HORIZONTAL_ALIGNMENT_RIGHT)
	l.add_theme_color_override("font_outline_color", Color("#fff8e8"))
	l.add_theme_constant_override("outline_size", 8)
	var low := int(b.get_meta("low"))
	l.position = Vector2(b.size.x - 60, b.size.y - low * U - 30)
	l.size = Vector2(56, 30)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(l)


func _blanket_y() -> int:
	return _top_y() + 16 + STALL_ROW * 2 + 34


func _ask_buy(it: Dictionary) -> void:
	var id := String(it["id"])
	var price := int(it["price"])
	var note := _rare(id) + "・" + _tr(String(it["seller"]))
	var btns := []
	if Market.is_furniture(id) and SaveData.store.owns(id):
		note += "\n" + _tr("已經有這件家具了")
	elif SaveData.store.gold() < price:
		note += "\n" + _tr("金幣不夠，還差 %s") % Scoring.comma(price - SaveData.store.gold())
	else:
		btns.append(["%s　%s" % [_tr("購買"), Scoring.comma(price)], func() -> void:
			m._close_dialog()
			m.adventure._buy(int(it["k"])), Ui.ACCENT])
	_tag_card(id, note, btns)


## 常常一次賣好幾個：賣完吊牌留著，賣光才收
func _ask_sell(id: String) -> void:
	var n := 0
	for e: Array in _rares():
		if e[0] == id:
			n = int(e[1])
	if n <= 0:
		m._close_dialog()
		return
	_tag_card(id, "%s　×%d" % [_rare(id), n], [[_tr("賣出 %d") % Market.sell_price(id), func() -> void:
		m._close_dialog()
		m.adventure._sell(id)
		m.adventure.scene._ask_sell(id), Ui.PALETTE[2]]])


func _paint_market(img: Image) -> void:
	var top := _top_y()
	var hz := top + 62
	_sky(img, 0, hz, Color("#7fc4ec"), Color("#e6f5fa"))
	_hills(img, hz - 14, 8.0, 0.045, 0.6, hz + 4, Color("#9fc98a"))
	_ground(img, hz, Color("#86b862"), 11)
	for q: Array in [[3, 6], [W - 3, 4]]:
		_pine(img, int(q[0]), hz + int(q[1]), false)
	var x0 := 7
	var w := W - 14
	var y1 := top + 16 + STALL_ROW * 2 + 6
	_r(img, x0 + 3, top + 8, w - 6, y1 - top - 8, INK)  # 攤位的背板
	_r(img, x0 + 4, top + 8, w - 8, y1 - top - 9, Color("#7a4d2b"))
	for y in range(top + 20, y1, 9):
		_r(img, x0 + 4, y, w - 8, 1, Color("#6d4527"))
	_r(img, x0 + 3, y1, w - 6, 12, INK)  # 攤位的底座
	for x in range(x0 + 4, x0 + w - 4):
		_r(img, x, y1, 1, 11, Color("#8a5a34") if (x - x0) % 16 == 0 else Color("#b98652"))
	_r(img, x0 + 4, y1, w - 8, 1, Color("#d9a368"))
	for x: int in [x0, x0 + w - 6]:  # 柱子
		_r(img, x, top + 6, 6, y1 - top + 8, INK)
		_r(img, x + 1, top + 6, 4, y1 - top + 7, Color("#a8703f"))
		_r(img, x + 1, top + 6, 1, y1 - top + 7, Color("#c99762"))
	for k in 2:  # 層板
		var y := top + 16 + STALL_ROW * (k + 1) - 9
		_slab(img, x0 - 2, y, w + 4, 8, false)
		_r(img, x0 + 6, y + 9, w - 12, 2, Color(0.25, 0.14, 0.07, 1))
	for x in range(x0 - 4, x0 + w + 4):  # 遮雨棚
		var k := (x - x0 + 4) / 12
		var c := Color("#e0584f") if k % 2 == 0 else Color("#fff6e0")
		var u := (x - x0 + 4) % 12
		var hang := 14 + (0 if u in [0, 11] else 1 if u in [1, 10] else 2)
		_r(img, x, top + 1, 1, hang, c)
		_r(img, x, top + 1, 1, 2, c.lightened(0.35))
		_r(img, x, top + 11, 1, 1, c.darkened(0.15))
		_px(img, x, top + 1 + hang, INK)
		_px(img, x, top, INK)
	for x: int in [x0 - 5, x0 + w + 4]:
		_r(img, x, top + 1, 1, 14, INK)
	# 前面的野餐布：我要賣的東西
	var gy := _blanket_y()
	var by := _bottom() - 5
	var cloth := [Color("#fbf1dc"), Color("#f1b9a6"), Color("#e58a7a")]
	_r(img, 7, gy + 4, W - 13, by - gy - 1, Color("#6c9a4c"))
	for y in range(gy, by):
		var cut := 1 if y == gy or y == by - 1 else 0
		for x in range(7 + cut, W - 7 - cut):
			var n := int((x / 9) % 2 == 0) + int(((y - gy) / 9) % 2 == 0)
			img.set_pixel(x, y, cloth[n].lerp(cloth[0], 0.45))
	for r: Array in [[7, gy - 1, W - 14, 1], [7, by, W - 14, 1], [6, gy, 1, by - gy], [W - 7, gy, 1, by - gy]]:
		_r(img, int(r[0]), int(r[1]), int(r[2]), int(r[3]), INK)
	_slab(img, 9, gy - 15, 104, 14, false)  # 「賣出」的木牌
	for x: int in [20, 98]:
		_r(img, x, gy - 1, 4, 5, INK)
		_r(img, x + 1, gy - 1, 2, 4, Color("#a8703f"))


# ================= 背包 =================

func show_bag() -> void:
	var st = SaveData.store
	_start("bag", _tr("背包"), m.show_main, _paint_bag, _help("bag"))
	var p := _bag_rows()
	var baits := []
	var food := []
	for id: Variant in st.data["bag"]:
		var sid := String(id)
		var e := [sid, int(st.data["bag"][id])]
		if sid.begins_with("bait_"):
			baits.append(e)
		elif not Market.ITEMS.has(sid):
			food.append(e)
	var rares := _rares()
	_pocket("rare", rares, _missing_rares(rares), 20, p[0], W - 40, p[1] - p[0])
	for i in 3:  # 三種魚餌各有一個固定的小口袋
		var id: String = ["bait_common", "bait_rare", "bait_gold"][i]
		var n := int(st.data["bag"].get(id, 0))
		var w := (W - 44) / 3
		var b := _good(id, Vector2(w - 4, 26), 100.0, 2, null, _about_good.bind(id, n))
		b.position = Vector2(24 + w * i, p[1] + 3) * U
		if n > 0:
			_count(b, n)
		else:
			(b.get_meta("pic") as Control).material = _flat(Color("#7aa866"))
			b.disabled = true
		_view.add_child(b)
	var room := int((p[3] - p[2]) / 37.0) * 4
	_pocket("food", food, _missing_food(food, maxi(0, room - food.size())), 20, p[2], W - 40, p[3] - p[2])
	var y := _bottom() - 23
	var both: bool = Unlocks.is_open(st, "market")
	if both:
		_sign(8, y, W / 2 - 11, 18, _tr("到市集買賣"), "", m.adventure.show_market)
	_sign(W / 2 + 3 if both else W / 2 - 40, y, W / 2 - 11 if both else 80, 18, _tr("今日委託"), "", func() -> void:
		m.camp_from_home = true
		m.forest.show_request())


## 背包各層的位置：大袋上緣、大袋下緣、前袋上緣、前袋下緣
func _bag_rows() -> Array:
	var a := _top_y() + 28
	var z := _bottom() - 34
	var mid := a + int((z - a) * 0.5)
	return [a, mid, mid + 36, z]


func _pocket(key: String, list: Array, missing: Array, x: int, y: int, w: int, h: int) -> void:
	var g := _grid(key, x, y, w, h, 4)
	for e: Array in list:
		var b := _good(String(e[0]), Vector2(w / 4, 37), 148.0, 2, null, _about_good.bind(String(e[0]), int(e[1])))
		if int(e[1]) > 1:
			_count(b, int(e[1]))
		g.add_child(b)
	for id: String in missing:
		g.add_child(_ghost(id, Vector2(w / 4, 37), 148.0, 2, Color("#94704a"), Color("#d2ab78")))


func _about_good(id: String, n: int) -> void:
	var kind := _kind_of(id)
	if Cooking.is_fish(id):
		kind = "fish"
	var src: Control = null if id.begins_with("bait_") else _from(kind, id)
	_tag_card(id, "%s　×%d" % [_rare(id), n], [], src)


func _paint_bag(img: Image) -> void:
	var p := _bag_rows()
	for y in H:  # 木棧台
		var k := y % 20
		_r(img, 0, y, W, 1, Color("#b98652") if k > 1 else Color("#cf9f68") if k == 1 else Color("#8a5a34"))
	for y in range(0, H, 20):
		_r(img, (y * 7) % W, y, 1, 20, Color("#8a5a34"))
	var green := Color("#5f8f4e")
	var dark := Color("#4a7540")
	var lite := Color("#7cad66")
	var z: int = p[3] + 5
	_round(img, 12, p[0] + 8, W - 20, z - p[0] - 4, 12, Color("#7d5530"), false)  # 影子
	for s: int in [0, 1]:  # 兩邊的側袋
		var x := 3 if s == 0 else W - 23
		_round(img, x, p[2] - 18, 20, z - p[2] + 8, 7, dark)
		_r(img, x + 3, p[2] - 10, 14, 3, Color("#a8703f"))
	_round(img, 14, p[0] - 27, W - 28, 44, 12, lite)  # 打開的上蓋
	_round(img, 20, p[0] - 22, W - 40, 36, 9, Color("#d9b77c"), false)
	for x in range(24, W - 24, 6):  # 縫線
		_r(img, x, p[0] - 19, 3, 1, Color("#b98f52"))
	_round(img, 9, p[0] - 8, W - 18, z - p[0] + 8, 14, green)
	_r(img, 13, p[0] - 2, 1, z - p[0] - 12, lite)
	_round(img, 16, p[0] - 4, W - 32, p[1] - p[0] + 5, 8, Color("#5a3b22"))  # 大袋裡面
	_round(img, 18, p[0] - 2, W - 36, 8, 4, Color("#432a17"), false)
	for i in 3:  # 魚餌的小口袋
		var w := (W - 44) / 3
		_round(img, 22 + w * i, p[1] + 5, w - 1, 24, 5, dark)
		for x in range(26 + w * i, 18 + w * (i + 1), 5):
			_r(img, x, p[1] + 8, 2, 1, lite)
	_round(img, 14, p[2] - 5, W - 28, p[3] - p[2] + 7, 8, lite)  # 前袋
	_round(img, 17, p[2] - 2, W - 34, p[3] - p[2] + 1, 6, Color("#6b4527"), false)
	for x: int in [34, W - 40]:  # 皮帶和扣環
		_r(img, x - 1, p[0] - 27, 8, 20, INK)
		_r(img, x, p[0] - 26, 6, 18, Color("#a8703f"))
		_r(img, x, p[0] - 26, 1, 18, Color("#c99762"))
		_box(img, x - 1, p[0] - 11, 8, 6, Color("#f5c84c"))
		_r(img, x + 1, p[0] - 9, 4, 2, INK)


## 圓角色塊（可描邊）
func _round(img: Image, x: int, y: int, w: int, h: int, r: int, c: Color, line := true) -> void:
	for k in h:
		var v := mini(k, h - 1 - k)
		var cut := 0
		if v < r:
			cut = r - int(sqrt(float(r * r - (r - v) * (r - v))))
		if line:
			_r(img, x + cut - 1, y + k, w - cut * 2 + 2, 1, INK)
		_r(img, x + cut, y + k, w - cut * 2, 1, c if not line or (k > 0 and k < h - 1) else INK)


# ================= 今日委託 =================

func show_request() -> void:
	var f = m.forest
	var st = SaveData.store
	var t: Dictionary = Visitors.today(st, f.today())
	var vs: Dictionary = Visitors.state(st, f.today())
	var lit := Cooking.can_use(st)
	var top := _start("request|%s" % vs["claimed"], _tr("今日委託"), m.back_from_camp, _paint_kitchen.bind(not bool(vs["claimed"])), f._request_rules)
	var gy := top + 88
	var kind := String(t["visitor"])
	_animal(kind, 34, gy, 6.0 if kind == "bear" else 9.0)
	var nm := _text(_tr(String(t["name"])), 24, 4, gy + 3, 62, "light")
	nm.set_meta("visitor", true)
	# 對話框：要什麼、手上有幾個
	var x := 78
	var w := W - x - 12
	var claimed := bool(vs["claimed"])
	var arg := String(t["arg"])
	var need := int(t["need"])
	var have: int = mini(f._task_have(t), need)
	var act := _action(t, vs)
	if claimed:
		_para(_tr("今天的委託完成了，明天會有新的訪客"), 26, x, top + 8, w, 47)
	else:
		var icon := _item("bag", "crucian" if arg == "any_fish" else arg, 116.0)
		icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_put(icon, x + 2, top + 9, 29, 29)
		_text("%d / %d" % [have, need], 36, x + 32, top + 18, w - 34, "ink")
		var what: String = _tr("%d 條魚") % need if arg == "any_fish" else _tr(Market.name_of(arg))
		_text(what, 24, x, top + 39, w, "ink")
		var tags := HBoxContainer.new()  # 謝禮
		tags.alignment = BoxContainer.ALIGNMENT_CENTER
		tags.add_theme_constant_override("separation", 12)
		var gifts := [["coin", str(Visitors.reward_gold(t))], ["stamp", _tr("信")]]
		if Unlocks.is_open(st, "pass"):
			gifts.append(["star", "+%d" % load("res://scripts/core/season_pass.gd").XP_VISITOR])
		for e: Array in gifts:
			var c := HBoxContainer.new()
			c.add_theme_constant_override("separation", 3)
			c.add_child(PageDeco._icon(String(e[0]), 30.0))
			c.add_child(Ui.label(String(e[1]), 20, INK))
			tags.add_child(c)
		for c: Control in tags.find_children("*", "Control", true, false):
			c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tags.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_put(tags, x - 6, top + 63, w + 12, 10)
	if not act.is_empty():
		var b := Ui.button(String(act[0]), Vector2.ZERO, Ui.ACCENT)
		b.add_theme_font_size_override("font_size", 28)
		Ui.fit_button(b, 16)
		b.pressed.connect(act[1])
		b.set_meta("act", true)
		_put(b, x - 6, top + 77, w + 12, 18)
	# 信箱、營火鍋、背包
	var py := gy + 52
	var letters: Array = st.data["visitors"]["letters"]
	_hot(4, py - 38, 52, 48, _letters)
	_text("%s %d" % [_tr("收到的信"), letters.size()] if not letters.is_empty() else _tr("收到的信"), 22, 2, py + 2, 58, "light")
	var fire := Control.new()
	fire.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(fire, floorf(W / 2.0), py - 7, 1, 1)
	_pets.append(fire)
	if lit:
		fire.draw.connect(func() -> void:
			load("res://scripts/ui/camp_fire.gd").draw_flame(fire, Vector2i.ZERO, U, _t, 8, 10))
		var pot := TextureRect.new()
		pot.texture = _pot_tex()
		pot.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		pot.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		pot.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_put(pot, W / 2 - 17, py - 41, 34, 32)
	_hot(W - 56, py - 38, 52, 48, m.adventure.show_bag)
	_text(_tr("背包"), 22, W - 60, py + 2, 56, "light")
	# 料理架：煮得出來的在前面、亮著；還缺材料的是半透明
	var y0 := _table_y()
	var list: Array = Cooking.RECIPES.duplicate()
	var can := func(r: Dictionary) -> bool: return lit and Cooking.missing(st, String(r["id"])) == ""
	var ready: Array = list.filter(can)
	var rest: Array = list.filter(func(r: Dictionary) -> bool: return not can.call(r))
	var g := _grid("dishes", 10, y0, W - 20, _bottom() - y0, 4)
	for r: Dictionary in ready + rest:
		var id := String(r["id"])
		var ok: bool = r in ready
		var tag: Control = _num(_tr("煮"), 22) if ok else null
		var b := _good(id, Vector2((W - 20) / 4, 40), 132.0, 10, tag, _ask_cook.bind(id), Color("#ffb871"), 32)
		b.set_meta("dish", id)
		if not ok:
			(b.get_meta("pic") as Control).modulate = Color(1, 1, 1, 0.42)
		if Cooking.count(st, id) > 0:
			_count(b, Cooking.count(st, id))
		_rail(b, 30)
		g.add_child(b)
	_fill(g, list.size(), Vector2((W - 20) / 4, 40), 30)


## 訪客那顆主按鍵：[字, 功能]；沒事可按就是空的
func _action(t: Dictionary, vs: Dictionary) -> Array:
	var f = m.forest
	var st = SaveData.store
	if bool(vs["claimed"]):
		return []
	if bool(vs["done"]):
		return [_tr("收下謝禮"), f._claim_visitor]
	if Visitors.can_deliver(st, f.today()):
		return [_tr("交給牠"), f._deliver_visitor]
	var task := String(t["task"])
	var miss := Cooking.missing(st, String(t["arg"])) if task == "dish" else ""
	if task == "dish" and Cooking.can_use(st) and miss == "" and int(t["need"]) - f._task_have(t) == 1:
		return [_tr("煮好交給牠"), f._cook_and_deliver]
	if st.owns("pond") and (task in ["fish", "any_fish"] or (Cooking.can_use(st) and miss == "fish")):
		return [_tr("去釣魚"), f.start_fishing]
	if task == "crop":
		return [_tr("去菜圃"), m.show_cabin.bind("garden")]
	return []


func _ask_cook(id: String) -> void:
	var st = SaveData.store
	var r: Dictionary = Cooking.find(id)
	var row := CenterContainer.new()
	var needs: Control = m.adventure._need_row(r)
	for l: Label in needs.find_children("*", "Label", true, false):  # 吊牌上綠色看不清楚：夠了深色、不夠紅色
		var nums := l.text.split("/")
		l.add_theme_color_override("font_color", INK if nums[0] == nums[1] else Color("#a8322c"))
		l.add_theme_font_size_override("font_size", 28)
	row.add_child(needs)
	var n := Cooking.count(st, id)
	var note := _rare(id) + ("　×%d" % n if n > 0 else "")
	var btns := []
	if not Cooking.can_use(st):
		note += "\n" + _tr("小木屋外面擺了營火，才能煮料理")
	elif Cooking.missing(st, id) == "":
		btns.append([_tr("煮"), func() -> void:
			m._close_dialog()
			m.adventure._cook_page = true
			m.adventure._cook(id), Ui.ACCENT])
	_tag_card(id, note, btns, row)


func _letters() -> void:
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	var n: int = (SaveData.store.data["visitors"]["letters"] as Array).size()
	sc.custom_minimum_size = Vector2(500, clampi(n * 122, 90, 600))
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 12)
	sc.add_child(v)
	m.forest._letter_rows(v, false)
	m._close_dialog()
	Board.use("note")
	m._dialog = Ui.overlay(m, _tr("收到的信"), "", Ui.TEXT, [[_tr("關閉"), m._close_dialog]], sc)


func _table_y() -> int:
	return _top_y() + 88 + 52 + 21


static var _pot: ImageTexture


func _pot_tex() -> ImageTexture:
	if _pot:
		return _pot
	var g := Image.create(34, 32, false, Image.FORMAT_RGBA8)
	for y in 30:  # 三根木棍的腳架
		for s: int in [-1, 1]:
			_r(g, 16 + s * (1 + y * 14 / 30), 1 + y, 2, 1, Color("#a8703f"))
	_r(g, 16, 2, 1, 8, Color("#c9ced6"))
	for y in 13:
		var hw := 9 if y < 9 else 9 - (y - 8)
		_r(g, 17 - hw, 11 + y, hw * 2, 1, Color("#5c6470"))
		_r(g, 17 - hw, 11 + y, 3, 1, Color("#8f98a6"))
	_r(g, 7, 11, 20, 2, Color("#aab2bf"))
	_r(g, 10, 10, 14, 1, Color("#f0b860"))
	PixelUi._outline(g)
	_pot = ImageTexture.create_from_image(g)
	return _pot


func _paint_kitchen(img: Image, gifts: bool) -> void:
	var top := _top_y()
	var gy := top + 88
	var hz := top + 58
	_sky(img, 0, hz, Color("#7fc4ec"), Color("#e6f5fa"))
	_cloud(img, 34, top + 18)
	_hills(img, hz - 14, 8.0, 0.045, 1.6, hz + 4, Color("#9fc98a"))
	_ground(img, hz, Color("#86b862"), 21)
	for q: Array in [[4, 5, 1], [18, 2, 1], [W - 4, 3, 1], [W - 18, 6, 1]]:
		_pine(img, int(q[0]), hz + int(q[1]), false)
	# 對話框
	var x := 72
	var w := W - x - 6
	_round(img, x, top + 5, w, 53, 6, Color("#fffaf0"))
	for k in 9:  # 指向訪客的尖角
		_r(img, x - 1 - k, top + 34 + k, 1, 11 - k, INK)
		_r(img, x - 1 - k, top + 35 + k, 1, 9 - k, Color("#fffaf0"))
	_r(img, x - 1, top + 35, 2, 9, Color("#fffaf0"))
	if gifts:
		_slab(img, x, top + 60, w, 15, false)  # 謝禮的木牌
	var py := gy + 52
	# 信箱、營火、背包
	var mb := Image.create(34, 34, false, Image.FORMAT_RGBA8)
	_r(mb, 14, 20, 5, 13, Color("#a8703f"))
	_r(mb, 14, 20, 1, 13, Color("#c99762"))
	for y in 17:  # 圓頂的紅信箱
		var cut: int = [5, 3, 2, 1, 1][y] if y < 5 else 0
		_r(mb, 3 + cut, 4 + y, 26 - cut * 2, 1, Color("#e5484d") if y < 13 else Color("#b8363b"))
	_r(mb, 8, 5, 12, 1, Color("#f79a94"))
	_r(mb, 5, 10, 12, 9, Color("#8f2a2a"))
	_r(mb, 6, 9, 12, 8, Color("#fffaf0"))  # 露出來的信
	for k in 5:
		_px(mb, 6 + k, 10 + k, Color("#c9b593"))
		_px(mb, 17 - k, 10 + k, Color("#c9b593"))
	_r(mb, 26, 1, 2, 10, Color("#c9962a"))
	_r(mb, 28, 1, 5, 5, Color("#f5c84c"))
	PixelUi._outline(mb)
	img.blend_rect(mb, Rect2i(0, 0, 34, 34), Vector2i(13, py - 33))
	var fp := Image.create(40, 14, false, Image.FORMAT_RGBA8)  # 石頭圍的營火
	for k in 3:
		_r(fp, 8 + k * 2, 4 + k * 2, 24 - k * 4, 3, Color("#8a5a34") if k % 2 else Color("#a8703f"))
	for k in 6:
		PixelUi._disc(fp, 5.0 + k * 6.0, 9.5, 3.4, Color("#9aa0a8") if k % 2 else Color("#b4bac2"))
	PixelUi._outline(fp)
	img.blend_rect(fp, Rect2i(0, 0, 40, 14), Vector2i(W / 2 - 20, py - 12))
	var g := Image.create(34, 34, false, Image.FORMAT_RGBA8)
	_r(g, 11, 1, 12, 5, Color("#a8703f"))
	_r(g, 5, 5, 24, 27, Color("#5f8f4e"))
	_r(g, 5, 5, 24, 11, Color("#7cad66"))
	_r(g, 2, 17, 4, 13, Color("#4a7540"))
	_r(g, 28, 17, 4, 13, Color("#4a7540"))
	_r(g, 9, 19, 16, 10, Color("#7cad66"))
	for bx: int in [10, 21]:
		_r(g, bx, 5, 3, 15, Color("#a8703f"))
		_r(g, bx, 15, 3, 3, Color("#f5c84c"))
	PixelUi._outline(g)
	img.blend_rect(g, Rect2i(0, 0, 34, 34), Vector2i(W - 47, py - 33))
	# 料理架的木櫃
	var y0 := _table_y()
	_r(img, 4, y0 - 6, W - 8, H - y0 + 6, INK)
	_r(img, 5, y0 - 5, W - 10, H - y0 + 5, Color("#8a5a34"))
	_r(img, 9, y0 - 1, W - 18, H - y0 + 1, Color("#6d4527"))
	for y in range(y0 + 8, H, 9):
		_r(img, 9, y, W - 18, 1, Color("#623d22"))
	_slab(img, 0, y0 - 9, W, 9, false)
