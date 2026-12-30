extends "res://scripts/ui/relic_scene.gd"
## 森林探險地圖下面那一段（2026-12-29）：路邊的草地上立著木牌，原本是米色面板。
## 路上 = 地點木牌＋箭頭「前進」；出發前 = 木桌上擺四道料理，點一道拿起來帶走。草地跟著高度換成岩石、雪地。
## 這裡只負責畫和點選，規則和換頁都在 expedition_page.gd。

const LIP := 6         # 草地邊緣往上蓋住地圖幾格
const WAY_H := 86
const SIGN_H := 46
const DISH_PX := 168
const TABLE := 36      # 桌面在第幾格高

var _spot: HBoxContainer
var _ahead: Button
var _far: Label
var _ahead_cb := Callable()
var _dishes := {}      # id -> {"pic", "at", "tag"}


## 這一段的底：高 h 格的空位放進 parent，草地往上多蓋 LIP 格
func _base(parent: Control, run: Dictionary, h: int, paint: Callable) -> void:
	_floor = int(run.get("floor", 0)) + 1
	W = ceili(m.size.x / U)
	var low := ceili(Ui.safe_insets(m).y / U)
	var box := Control.new()
	box.custom_minimum_size = Vector2(0, (h + low - LIP) * U)
	box.set_meta("page", self)
	parent.add_child(box)
	_view = Control.new()
	_view.position = Vector2(0, -LIP * U)
	_view.size = Vector2(W, h + low) * U
	_view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.add_child(_view)
	var img := Image.create(W, h + low, false, Image.FORMAT_RGBA8)
	Look.night = Look.late()
	_paint_bank(img)
	Look.night = false
	paint.call(img)
	_picture(img, _view)


func _picture(img: Image, parent: Control) -> TextureRect:
	var t := TextureRect.new()
	t.texture = ImageTexture.create_from_image(img)
	t.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.size = Vector2(img.get_size()) * U
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(t)
	return t


func _paint_bank(img: Image) -> void:
	var c := Color("#d2dfe8") if _floor > 10 else Color("#8f9c88") if _floor > 5 else Color("#6da04b")
	c = Look.day(c)
	_ground(img, LIP, c, 23)
	c = Look.n(c)
	for x in W:
		var top := LIP - 2 - int(roundf(1.4 * sin(x * 0.07) + 0.8 * sin(x * 0.19)))
		if _floor <= 10:  # 一撮一撮的草尖
			top -= [0, 1, 2, 0, 0, 1, 0, 0, 0, 1, 1][x % 11]
		_r(img, x, top, 1, LIP + 1 - top, c)
		_r(img, x, top, 1, 1, c.lightened(0.3))


## 橘色箭頭木板，本身就是按鍵
func _arrow_key(x: float, y: float, w: int, h: int, cb: Callable) -> Button:
	var b := _hot(x, y, w, h, cb)
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	_slab(img, 1, 1, w - 2, h - 2, true)
	_picture(img, b)
	return b


func _on_key(b: Button, s: String, fs: int, y: float, h: float, w: float) -> Label:
	var l := _cream(s, fs)
	l.position = Vector2(8, y) * U
	l.size = Vector2(w - 24, h) * U
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(l)
	Ui.fit_label(l, 14)
	return l


# ================= 路上 =================

func way(parent: Control, run: Dictionary, on_quit: Callable) -> void:
	_base(parent, run, WAY_H, func(img: Image) -> void:
		for x: int in [30, W - 36]:
			_box(img, x, 6, 7, WAY_H - 10, Color("#a8703f"))
			_r(img, x + 1, 7, 1, WAY_H - 12, Color("#c99762"))
			_r(img, x - 2, WAY_H - 5, 11, 2, Color(0.2, 0.25, 0.12, 1))
		_face(img, 9, SIGN_H))
	_spot = HBoxContainer.new()
	_spot.add_theme_constant_override("separation", 20)
	_spot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(_spot, 16, 13, W - 32, SIGN_H - 9)
	var y := 9 + SIGN_H + 2
	var quit := _sign(8, y, 56, 24, "", "", on_quit)
	quit.set_meta("quit", true)
	var ql := _cream(_tr("結束這一趟"), 22)  # 外文比較長，讓它折成兩行，不要縮到看不清楚
	if " " in ql.text:
		ql.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	else:
		ql.clip_text = true  # 不剪的話標籤會自己變寬，就不會縮字
	ql.position = Vector2(2, 1) * U
	ql.size = Vector2(52, 20) * U
	ql.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ql.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	ql.mouse_filter = Control.MOUSE_FILTER_IGNORE
	quit.add_child(ql)
	if not " " in ql.text:
		Ui.fit_label(ql, 14)
	_ahead = _arrow_key(66, y - 1, W - 72, 26, func() -> void:
		if _ahead_cb.is_valid():
			_ahead_cb.call())
	_ahead.set_meta("go", true)
	_on_key(_ahead, _tr("前進"), 38, 0, 24, W - 72)
	_far = _cream("", 28)
	_far.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_far.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_put(_far, 66, y, W - 76, 22)


func _face(img: Image, y: int, h: int) -> void:
	_slab(img, 6, y, W - 12, h, false)
	_box(img, 10, y + 4, W - 20, h - 9, Color("#fffaf0"))


## 木牌換成這個地點。far 有字 = 更上面的層，只能看不能走
func spot(kind_id: String, title: String, desc: String, next: String, far: String, on_go: Callable) -> void:
	for c in _spot.get_children():
		_spot.remove_child(c)
		c.queue_free()
	var icon := PageDeco.node_icon(kind_id, 108.0)
	icon.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_spot.add_child(icon)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 2)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_spot.add_child(v)
	var rows := [[title, 32, INK], [desc, 22, Color("#7a5a3a")]]
	if next != "":
		rows.append([_tr("下一關：%s") % next, 22, Ui.DANGER.darkened(0.1)])
	for i in rows.size():
		var l := Ui.label(String(rows[i][0]), int(rows[i][1]), rows[i][2], HORIZONTAL_ALIGNMENT_LEFT)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.add_child(l)
		if i == 1 and next == "":
			l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		else:
			Ui.fit_clip(l, 14)
	_ahead_cb = on_go
	_ahead.visible = far == ""
	_far.text = far


# ================= 出發前 =================

## can = 今天還能出發；ad 有字 = 可以看廣告多出發一次；on_pick 收到料理（空的 = 不帶）
func start(parent: Control, run: Dictionary, can: bool, left: int, lines: Array, ad: String, on_ad: Callable, picked: String, on_pick: Callable, on_go: Callable) -> void:
	var top := TABLE + 24 if can else 10
	var h := top + 38 + (30 if can else 0) + (20 if ad != "" else 0) + 4
	_base(parent, run if can else {}, h, func(img: Image) -> void:
		if can:
			_paint_table(img)
		_face(img, top, 36))
	_z = top
	_name = _text(String(lines[0]), 28, 14, top + 5, W - 28, "ink")
	_desc = _para(String(lines[1]) if lines.size() > 1 else "", 22, 14, top + 14, W - 28, 18)
	if lines.size() == 1:
		_name.position.y = (top + 12) * U
	elif not can:  # 這兩句都固定一行
		_desc.autowrap_mode = TextServer.AUTOWRAP_OFF
		Ui.fit_label(_desc, 14)
	var y := top + 38
	if can:
		var step := (W - 16) / 4.0
		var i := 0
		for id: String in Exp.DISHES:
			_dish(8 + step * (i + 0.5), int(step), id, on_pick)
			i += 1
		_pick_dish(picked)
		var b := _arrow_key(6, y, W - 12, 28, on_go)
		b.set_meta("go", true)
		_on_key(b, _tr("出發！"), 36, 2, 14, W - 12)
		_on_key(b, _tr("今天還能出發 %d 次") % left, 20, 15, 9, W - 12)
		y += 30
	if ad != "":
		_sign(8, y, W - 16, 18, ad, "", on_ad).set_meta("ad", true)


func _paint_table(img: Image) -> void:
	for x: int in [14, W - 22]:
		_box(img, x, TABLE + 4, 8, 24, Color("#8b5a34"))
	_box(img, 3, TABLE - 5, W - 6, 11, Color("#e0ad74"))
	_r(img, 4, TABLE - 4, W - 8, 1, Color("#f2cb95"))
	_r(img, 4, TABLE, W - 8, 1, Color("#cf9a62"))
	_box(img, 5, TABLE + 5, W - 10, 15, Color("#b87c48"))
	_r(img, 6, TABLE + 6, W - 12, 1, Color("#9a6338"))


func _dish(cx: float, step: int, id: String, on_pick: Callable) -> void:
	var n: int = Cooking.count(SaveData.store, id)
	var w := step - 2
	var b := _touch(roundf(cx - w / 2.0), LIP + 1, w, TABLE + 13)
	b.set_meta("dish", id)
	var pic: Control = ItemIcon.make(id, DISH_PX)
	pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pic.size = Vector2(DISH_PX, DISH_PX)
	var at := Vector2(roundf(w / 2.0 - DISH_PX / 8.0) * U, (TABLE - LIP + 5) * U - DISH_PX)
	pic.position = at
	if n <= 0:
		pic.modulate = Color(1, 1, 1, 0.4)
	b.add_child(pic)
	if n > 0:
		var c := Ui.label("×%d" % n, 22, INK)  # 寫在桌面上
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		c.position = Vector2(w - 11, 24.5) * U
		b.add_child(c)
	var l := _num(_tr(String(Exp.DISHES[id]["tag"])), 22)
	Ui.fit_clip(l, 14)
	_tag(b, l, Vector2(1, TABLE), w - 2, FACE)
	_dishes[id] = {"pic": pic, "at": at, "tag": b.get_child(-1)}
	b.pressed.connect(func() -> void: on_pick.call(id))


func _pick_dish(id: String) -> void:
	for k: String in _dishes:
		var g: Dictionary = _dishes[k]
		g["pic"].position = g["at"] - Vector2(0, 3 * U if k == id else 0)
		g["tag"].add_theme_stylebox_override("panel", _tag_box(Ui.ACCENT if k == id else FACE))
	_name.text = _tr("帶一道料理") if id == "" else _tr(Cooking.name_of(id))
	_desc.text = _tr("不帶也能出發") if id == "" else Ui.no_orphan(_tr(String(Exp.DISHES[id]["desc"])))
	Ui.fit_label(_name, 14)
