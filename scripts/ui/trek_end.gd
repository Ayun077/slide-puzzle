extends "res://scripts/ui/end_scene.gd"
## 探險結束（2027-01-01，原本是一塊問要不要結束的牌子，結束後只剩地圖上一張小紙條）。
## ask：主角坐在營火邊，天上寫現在結束拿得到多少金幣。over：背包打開，這一趟拿到的東西一件一件跳到野餐布上。

const OPEN_AT := 0.5   # 背包打開
const EACH := 0.13     # 東西一件接一件
const HOP := 0.4       # 一件跳多久
const PER := 5         # 野餐布一排幾件

var _stand := 0    # 主角站的地方（格）
var _out := false
var _n := 0
var _rung := 0


func ask(menu: Control, run: Dictionary, quit: Callable, back: Callable) -> Control:
	return _build(menu, run, menu.tr("結束這一趟？"), int(run["floor"]) * 15, "", [[[menu.tr("結束"), quit, Ui.DANGER]], [menu.tr("繼續"), back, Ui.ACCENT]])


func over(menu: Control, run: Dictionary, close: Callable) -> Control:
	_out = true
	var won := bool(run.get("won", false))
	var gift := String(run.get("furniture", ""))
	var note := ""
	if gift != "":
		note = menu.tr("登頂獎勵：傳說家具「%s」擺進小木屋了！") % menu.tr(String(load("res://scripts/core/cabin_items.gd").find(gift)["name"]))
	return _build(menu, run, menu.tr("登頂成功！") if won else menu.tr("爬到第 %d 層") % int(run["floor"]), int(run.get("gold", 0)), note, [[menu.tr("好"), close, Ui.ACCENT]])


func _build(menu: Control, run: Dictionary, title: String, gold: int, note: String, btns: Array) -> Control:
	var root := _stage(menu, not _out)
	var keys := _keys(btns)
	root.add_child(keys)
	var y := menu.size.y - Ui.safe_insets(menu).y - 44.0 - keys.get_combined_minimum_size().y
	keys.position = Vector2((menu.size.x - 540.0) * 0.5, y)
	y = _note(root, note, y - 20.0)
	var got := []
	if _out:
		if String(run.get("furniture", "")) != "":
			got.append([String(run["furniture"]), 1])
		for id: String in run.get("got", {}):
			got.append([id, int(run["got"][id])])
	_n = got.size()
	var rows := ceili(_n / float(PER))
	var cloth_h := rows * 27 + 7
	var hz := int(H * 0.37)
	_stand = hz + 62
	if rows > 0:
		_stand = clampi(int(y / U) - cloth_h - 12, hz + 24, hz + 62)
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_outside(func() -> void: _paint_view(img, "mountain" if int(run["floor"]) >= 10 else "forest", hz - 47))
	_glow(img, W / 2 + 4, _stand - 6, 22, Color("#ffb35a"))
	var cloth := Rect2i(W / 2 - 78, _stand + 9, 156, cloth_h)
	if rows > 0:
		_box(img, cloth.position.x, cloth.position.y, cloth.size.x, cloth.size.y, Color("#fff6e0"))
		for x in range(0, cloth.size.x, 8):  # 紅白格子邊
			for side: int in [0, cloth.size.y - 3]:
				_r(img, cloth.position.x + x, cloth.position.y + side, 4, 3, Color("#e5484d"))
	root.move_child(_layer(root, img, Vector2.ZERO), 0)
	_title_board(root, title)
	# 金幣：大大一個寫在天上
	var l := _say(root, "+%s" % Scoring.comma(gold), 64, Rect2(0, (_oy + 40) * U, W * U, 80), INK)
	var tw := l.get_theme_font("font").get_string_size(l.text, HORIZONTAL_ALIGNMENT_LEFT, -1, l.get_theme_font_size("font_size")).x
	var coin := TextureRect.new()
	coin.texture = PixelUi.icon_scaled("coin", 64)
	coin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(coin)
	coin.size = Vector2(64, 64)
	coin.position = (Vector2((W * U - tw - 76.0) * 0.5, l.position.y + 8.0) / U).floor() * U
	l.position.x = coin.position.x + 76.0 - (W * U - tw) * 0.5
	var fire: Control = CampFire.new()
	fire.size = Vector2(80, 84)
	fire.position = Vector2(W / 2 - 6, _stand - 20) * U
	fire._lv = 2.2
	fire._goal = 2.2
	root.add_child(fire)
	_dim_late(_alive(root, _folk.bind(load("res://scripts/ui/forest_pages.gd").my_look(), bool(run.get("won", false))), 0.05))
	for i in _n:
		_lay_out(root, got[i], i, cloth)
	return root


## 主角、陪著的動物、背包
func _folk(ci: Control, who: Dictionary, won: bool) -> void:
	var me := Vector2(W / 2 - 26, _stand + 1) * U
	if _out:
		_cheer(ci, me, who, 3 if won else 0)
	else:
		PS.draw_at(ci, "logs", me + Vector2(0, 8.0), U, false, {}, INK)
		Critters.person(ci, me - Vector2(0, 8.0), 30.0, _clock, 1.0, false, false, who, -1.0, "sit")
	Critters.draw_extra(ci, _friend(""), Vector2(W / 2 - 58, _stand + 1) * U, 40.0, _clock, 1.0, false)
	_rucksack(ci, W / 2 + 40, _stand, _out and _clock >= OPEN_AT)
	if _out and _rung < _n + 1 and _clock >= OPEN_AT + _rung * EACH:
		Sfx.play("bump" if _rung == 0 else "slot")
		_rung += 1


func _cell(ci: Control, x: int, y: int, w: int, h: int, c: String) -> void:
	ci.draw_rect(Rect2(x * U, y * U, w * U, h * U), Color(c))


## 綠色登山背包，上面綁著睡墊（跟主頁那個同一個）；open：蓋子往後翻
func _rucksack(ci: Control, cx: int, foot: int, open: bool) -> void:
	var x := cx - 10
	var y := foot - 22
	if open:  # 翻到後面的蓋子
		_cell(ci, x + 1, y - 6, 18, 8, "#3a2414")
		_cell(ci, x + 2, y - 5, 16, 7, "#3f8a4f")
		_cell(ci, x + 2, y - 5, 16, 1, "#7cc47f")
	else:  # 睡墊
		_cell(ci, x + 1, y - 6, 18, 7, "#3a2414")
		_cell(ci, x + 2, y - 5, 16, 5, "#e8833a")
		_cell(ci, x + 2, y - 5, 16, 1, "#ffb871")
		_cell(ci, x + 5, y - 5, 1, 5, "#8a5a34")
		_cell(ci, x + 14, y - 5, 1, 5, "#8a5a34")
	_cell(ci, x - 3, y + 9, 26, 11, "#3a2414")  # 兩側口袋
	_cell(ci, x - 2, y + 10, 24, 9, "#3f8a4f")
	_cell(ci, x, y, 20, 23, "#3a2414")
	_cell(ci, x + 1, y + 1, 18, 21, "#4fa862")
	_cell(ci, x + 17, y + 1, 2, 21, "#3f8a4f")
	if open:
		_cell(ci, x + 1, y + 1, 18, 3, "#2c4a34")
	else:
		_cell(ci, x + 1, y + 1, 18, 7, "#5fbb70")
		_cell(ci, x + 1, y + 8, 18, 1, "#3a2414")
		_cell(ci, x + 8, y + 7, 4, 4, "#f5c84c")
	_cell(ci, x + 4, y + 12, 12, 8, "#3a2414")
	_cell(ci, x + 5, y + 13, 10, 6, "#5fbb70")
	_cell(ci, x + 5, y + 14, 10, 1, "#3f8a4f")


## 一件東西從背包跳到野餐布上，右下角寫幾個
func _lay_out(root: Control, e: Array, i: int, cloth: Rect2i) -> void:
	var row := i / PER
	var many := mini(PER, _n - row * PER)
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.size = Vector2(96, 96)
	root.add_child(c)
	var ic := ItemIcon.make(String(e[0]), 96.0)
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.add_child(ic)
	ic.size = Vector2(96, 96)
	c.set_meta("got", e[0])
	if int(e[1]) > 1:
		var l := _say(c, "×%d" % int(e[1]), 28, Rect2(44, 64, 64, 36), INK)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	var to := Vector2(W / 2 * U + (i % PER - (many - 1) * 0.5) * 120.0 - 48.0, (cloth.position.y + 4 + row * 27) * U).floor()
	var from := Vector2(W / 2 + 40, _stand - 24) * U - Vector2(48, 48)
	c.position = from
	c.modulate.a = 0.0
	var tw := c.create_tween()
	tw.tween_interval(OPEN_AT + i * EACH)
	tw.tween_callback(func() -> void: c.modulate.a = 1.0)
	tw.tween_method(func(q: float) -> void:
		c.position = ((from.lerp(to, q) - Vector2(0, sin(q * PI) * 110.0)) / U).floor() * U, 0.0, 1.0, HOP)
	tw.tween_callback(func() -> void: c.position = to)
