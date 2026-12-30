extends "res://scripts/ui/map_scene.gd"
## 森林探險挑遺物的滿版場景（2026-12-29）：寶箱、小販、出發前的森林大餐。原本是米色底加白卡。
## 遺物擺在樹樁或櫃檯上，點一個，下面的木板才寫它的效果，再按確定鍵才會拿（誤觸不會直接拿走）。
## 這裡只負責畫和點選；拿、買、離開都交給 expedition_page.gd。地景跟著爬到的高度換。

const Exp = preload("res://scripts/core/expedition.gd")
const RelicArt = preload("res://scripts/ui/relic_art.gd")

const FACE := Color("#fff6e0")
const PURPLE := Color("#dcc6f0")
const BOARD_H := 46

var kind := "chest"
var _floor := 1
var _z := 0         # 木板的上緣
var _foot := 0      # 遺物站在哪一格高
var _px_size := 168 # 遺物多大（像素；圖是 14 格，要 14 的倍數才不會糊）
var _picked := ""
var _relics := {}    # id -> {"pic", "tag", "face", "y"}
var _name: Label
var _desc: Label
var _ok: Button


## stock = [[id, 價格]…]，id 空的＝賣掉了，位置留著；no 是空的就沒有離開鍵
func show_relics(a_kind: String, run: Dictionary, stock: Array, title: String, ok_text: String, on_ok: Callable, no: Array, fade := true) -> Control:
	kind = a_kind
	_size(run)
	_z = _bottom() - 34 - BOARD_H
	_foot = _z - 24
	_px_size = 112 if kind == "shop" else 168
	var root := _frame()
	_purse(run)
	_folk()
	_name = _text(title, 32, 14, _z + 15, W - 28, "ink")
	_desc = _para("", 26, 14, _z + 16, W - 28, BOARD_H - 20)
	var step := float(W - 10) / maxi(1, stock.size())
	for i in stock.size():
		if String(stock[i][0]) != "":
			_piece_at(5 + step * (i + 0.5), step, String(stock[i][0]), int(stock[i][1]), int(run["berries"]), ok_text)
	var y := _bottom() - 30
	var x := 8
	if not no.is_empty():
		var nb := _sign(8, y, 50, 24, String(no[0]), "", no[1])
		nb.set_meta("no", true)
		x = 62
	_ok = _big(ok_text, x, y, W - x - 8, 24, func() -> void:
		if _picked != "":
			on_ok.call(_picked))
	_ok.disabled = true
	_ok.set_meta("ok", true)
	if fade:
		_fade(root)
	return root


func _fade(root: Control) -> void:
	root.modulate.a = 0.0
	root.create_tween().tween_property(root, "modulate:a", 1.0, 0.16)


func _size(run: Dictionary) -> void:
	_floor = int(run["floor"]) + 1
	_measure()
	_oy = ceili(Ui.safe_insets(m).x / U)
	H = ceili(m.size.y / U)


## 蓋滿整頁的底：背景圖由 _paint 畫
func _frame() -> Control:
	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_STOP
	root.clip_contents = true
	root.set_meta("page", self)
	m.add_child(root)
	_view = root
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	Look.night = Look.late()
	_paint(img)
	Look.night = false
	var bg := TextureRect.new()
	bg.texture = ImageTexture.create_from_image(img)
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(W, H) * U
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(bg)
	return root


## 上面的木牌：剩幾條生命、幾顆果子
func _purse(run: Dictionary) -> void:
	var p := PanelContainer.new()
	var sb := PixelUi.box(PixelUi.WOOD, "wood", 1)
	sb.content_margin_left = 24
	sb.content_margin_right = 24
	sb.content_margin_top = 8
	sb.content_margin_bottom = 12
	p.add_theme_stylebox_override("panel", sb)
	p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.set_anchors_preset(Control.PRESET_CENTER_TOP)
	p.grow_horizontal = Control.GROW_DIRECTION_BOTH
	p.offset_top = 40 + _oy * U
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 4)
	for i in int(run["lives"]):
		h.add_child(PageDeco._icon("heart", 48.0))
	h.add_child(ItemIcon.make("wild_berry", 52))
	h.add_child(PageDeco.wood_text(str(int(run["berries"])), 30))
	p.add_child(h)
	_view.add_child(p)


## 寶箱、大餐旁邊站著自己；攤子後面是松鼠小販
func _folk() -> void:
	if kind != "shop":
		_person(22, _foot - 48)
		if kind == "feast":
			var dish: Control = ItemIcon.make("dish_feast", 256)
			dish.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_put(dish, W / 2 - 32, _foot - 106, 64, 64)
		return
	var whole := _view
	var behind := Control.new()  # 櫃檯擋住腳
	behind.clip_contents = true
	behind.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(behind, 0, 0, W, _foot - 1)
	_view = behind
	_animal("squirrel", W / 2, _foot - 19, 16.0)
	_view = whole


func _piece_at(cx: float, step: float, id: String, price: int, berries: int, ok_text: String) -> void:
	var life := id == "life"
	var curse := not life and Exp.is_curse(id)
	var w := int(step) - 3
	var b := _touch(roundf(cx - w / 2.0), _foot - 48, w, 71)
	b.set_meta("relic", id)
	var pic: Control
	if life:
		pic = PageDeco._icon("heart", float(_px_size))
	else:
		pic = RelicArt.view(id, _px_size)
	pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pic.size = Vector2(_px_size, _px_size)
	var at := Vector2(roundf(w / 2.0 - _px_size / 8.0) * U, 49 * U - _px_size)
	pic.position = at
	b.add_child(pic)
	var tag: Control
	if price > 0:
		var h := HBoxContainer.new()
		h.alignment = BoxContainer.ALIGNMENT_CENTER
		h.add_theme_constant_override("separation", 2)
		h.add_child(ItemIcon.make("wild_berry", 56))
		var l := Ui.label(str(price), 28, INK)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		h.add_child(l)
		for c: Control in h.get_children():
			c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
			c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tag = Control.new()  # 果子圖比價牌高：置中放，不要把牌子撐大
		tag.add_child(h)
		h.set_anchors_preset(Control.PRESET_CENTER)
		h.grow_horizontal = Control.GROW_DIRECTION_BOTH
		h.grow_vertical = Control.GROW_DIRECTION_BOTH
	else:
		var l := _num(_tr(String(Exp.RELICS[id]["name"])), 22)
		Ui.fit_clip(l, 14)
		tag = l
	var face := PURPLE if curse else FACE
	_tag(b, tag, Vector2(1, 55), w - 2, face)
	_relics[id] = {"pic": pic, "at": at, "tag": b.get_child(-1), "face": face}
	b.pressed.connect(func() -> void:
		Sfx.play("slot")
		_pick(id, curse, berries >= price, ok_text))


func _pick(id: String, curse: bool, enough: bool, ok_text: String) -> void:
	_picked = id if enough else ""
	for k: String in _relics:
		var g: Dictionary = _relics[k]
		g["pic"].position = g["at"] - Vector2(0, 3 * U if k == id else 0)  # 選中的拿起來一點
		g["tag"].add_theme_stylebox_override("panel", _tag_box(Ui.ACCENT if k == id else g["face"]))
	var life := id == "life"
	_name.text = _tr("生命 +1") if life else _tr(String(Exp.RELICS[id]["name"])) + (" " + _tr("【詛咒】").strip_edges() if curse else "")
	_name.add_theme_color_override("font_color", Color("#7a3fa0") if curse else INK)
	Ui.fit_label(_name, 13)
	_name.position.y = (_z + (15 if life else 5)) * U
	_desc.text = "" if life else Ui.no_orphan(_tr(String(Exp.RELICS[id]["desc"])))
	_ok.text = ok_text if enough else _tr("果子不夠")
	_ok.disabled = not enough


# ================= 畫 =================

func _paint(img: Image) -> void:
	_backdrop(img, _foot - 82, kind != "shop")  # 攤子會擋住山，只剩山尖露出來
	if kind == "shop":
		_booth(img)
	else:
		if kind == "chest":
			_chest(img, W / 2, _foot - 46)
		else:
			_cloth(img, W / 2, _foot - 50)
		for i in 3:
			_stump_at(img, 5 + int((W - 10) * (i + 0.5) / 3.0))
	# 寫效果的木板
	_slab(img, 6, _z - 2, W - 12, BOARD_H, false)
	_box(img, 10, _z + 2, W - 20, BOARD_H - 9, Color("#fffaf0"))


## 天空、遠山、地面、樹：跟著爬到的高度換；hz = 地平線
func _backdrop(img: Image, hz: int, peaks: bool) -> void:
	var snow := _floor > 10
	var rock := _floor > 5
	var soil := Color("#e3ecf1") if snow else Color("#a5b39a") if rock else Look.day(Color("#86b862"))
	_sky(img, 0, hz, Color("#7fc4ec"), Color("#e6f5fa"))
	_cloud(img, 30, _oy + 48)
	_cloud(img, W - 26, _oy + 60)
	if rock and peaks:
		_mountain(img, 40, hz - 62, hz + 2, 52)
		_mountain(img, W - 34, hz - 48, hz + 2, 46)
	_hills(img, hz - 8, 7.0, 0.045, 0.6, hz + 4, soil.lerp(Color("#e6f5fa"), 0.35))
	_ground(img, hz, soil, 17)
	for q: Array in [[8, 2], [26, -2], [W - 24, -1], [W - 6, 3]]:
		_pine(img, int(q[0]), hz + int(q[1]), snow or Look.snowy(), 2)


func _stump_at(img: Image, cx: int) -> void:
	Wood.stump(img, cx, _foot - 4, 40, 18, Look.c(Color("#5f9446")) if _floor <= 10 else Look.n(Color("#c4d3dc")))


## 打開的寶箱
static func _chest(img: Image, cx: int, foot: int) -> void:
	var x := cx - 34
	_r(img, x - 2, foot, 72, 2, Color(0.2, 0.25, 0.12, 1))
	# 往後打開的蓋子（看到裡面）
	for y in 24:
		var cut := 5 if y == 0 else 3 if y == 1 else 2 if y == 2 else 1 if y < 5 else 0
		_r(img, x + cut, foot - 58 + y, 68 - cut * 2, 1, INK)
		if y > 0:
			_r(img, x + cut + 1, foot - 58 + y, 66 - cut * 2, 1, Color("#a8703f"))
		if y > 3:
			_r(img, x + 6, foot - 58 + y, 56, 1, Color("#5a3620") if y > 5 else Color("#472a18"))
	for bx: int in [x + 12, x + 50]:
		_r(img, bx, foot - 57, 6, 23, Color("#e8b84a"))
		_r(img, bx, foot - 57, 1, 23, Color("#f7d97e"))
		_r(img, bx + 5, foot - 57, 1, 23, Color("#b98428"))
	# 箱口：裡面剩幾枚金幣
	_box(img, x, foot - 35, 68, 9, Color("#3b2214"))
	for i in 9:
		var gx := x + 6 + i * 6 + (i * 5) % 3
		_disc(img, gx + 2, foot - 27, 3.6, Color("#b98428"))
		_disc(img, gx + 2, foot - 28, 3.0, Color("#f5c84c") if i % 2 else Color("#ffdf7a"))
	# 箱身
	_box(img, x, foot - 27, 68, 27, Color("#b87c48"))
	_r(img, x + 1, foot - 26, 66, 2, Color("#d9a368"))
	for y: int in [foot - 18, foot - 9]:
		_r(img, x + 1, y, 66, 1, Color("#8b5a34"))
	_r(img, x + 1, foot - 2, 66, 1, Color("#8b5a34"))
	for bx: int in [x + 11, x + 49]:
		_r(img, bx, foot - 26, 8, 25, INK)
		_r(img, bx + 1, foot - 26, 6, 25, Color("#e8b84a"))
		_r(img, bx + 1, foot - 26, 1, 25, Color("#f7d97e"))
		_r(img, bx + 6, foot - 26, 1, 25, Color("#b98428"))
	_box(img, cx - 6, foot - 28, 12, 13, Color("#e8b84a"))
	_r(img, cx - 5, foot - 27, 10, 1, Color("#f7d97e"))
	_r(img, cx - 1, foot - 23, 2, 5, INK)


## 森林大餐：野餐布
static func _cloth(img: Image, cx: int, foot: int) -> void:
	var tone := [Color("#fbf1dc"), Color("#f1b9a6"), Color("#e58a7a")]
	for y in 26:
		var hw := 34 + y / 2
		_r(img, cx - hw - 1, foot - 26 + y, hw * 2 + 2, 1, INK)
		if y in [0, 25]:
			continue
		for x in range(-hw, hw):
			var u := int(floorf(x * 40.0 / hw / 8.0))
			_px(img, cx + x, foot - 26 + y, tone[posmod(u, 2) + (y / 6) % 2])


## 小販的攤子：遮雨棚、櫃檯
func _booth(img: Image) -> void:
	var top := maxi(_top_y() + 4, _foot - 138)
	var x0 := 5
	var w := W - 10
	_r(img, x0 + 3, top + 6, w - 6, _foot - top, INK)
	_r(img, x0 + 4, top + 6, w - 8, _foot - top, Color("#7a4d2b"))
	for y in range(top + 22, _foot, 9):
		_r(img, x0 + 4, y, w - 8, 1, Color("#6d4527"))
	_box(img, W / 2 - 38, _foot - 20, 76, 20, Color("#a8703f"))  # 小販站的木箱
	_r(img, W / 2 - 37, _foot - 19, 74, 2, Color("#d9a368"))
	for y: int in [_foot - 13, _foot - 7]:
		_r(img, W / 2 - 37, y, 74, 1, Color("#7a4f2e"))
	for x: int in [x0, x0 + w - 6]:
		_box(img, x, top + 4, 6, _foot + 18 - top, Color("#a8703f"))
		_r(img, x + 1, top + 5, 1, _foot + 16 - top, Color("#c99762"))
	for x in range(x0 - 3, x0 + w + 3):
		var u := (x - x0 + 3) % 12
		var c := Color("#4e9a8f") if (x - x0 + 3) / 12 % 2 == 0 else Color("#fff6e0")
		var hang := 15 + (0 if u in [0, 11] else 1 if u in [1, 10] else 2)
		_r(img, x, top, 1, hang, c)
		_r(img, x, top, 1, 2, c.lightened(0.35))
		_r(img, x, top + 12, 1, 1, c.darkened(0.15))
		_px(img, x, top - 1, INK)
		_px(img, x, top + hang, INK)
	_box(img, x0 - 3, _foot - 2, w + 6, 6, Color("#e0ad74"))
	_r(img, x0 - 2, _foot - 1, w + 4, 1, Color("#f2cb95"))
	_box(img, x0, _foot + 3, w, 17, Color("#b87c48"))
	for x in range(x0 + 12, x0 + w - 4, 14):
		_r(img, x, _foot + 4, 1, 15, Color("#8b5a34"))
