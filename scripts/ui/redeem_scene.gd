extends "res://scripts/ui/end_scene.gd"
## 兌換成功（2027-01-01，原本是一塊寫著名字和說明的牌子，看不到拿到什麼）：禮物盒從天上掉下來、抖兩下、蓋子飛開，東西真的跑出來。
## 寵物跳出來站在旁邊，時裝直接穿在主角身上，其他的浮在箱子上面。場景放大 2 倍，所有東西同一種像素大小。

const BIG := 2.0
const FALL := 0.4        # 禮物盒落地
const OPEN := 1.15       # 蓋子飛開
const OUT := 0.5         # 東西跑出來要多久
const BW := 28           # 禮物盒的寬、高（格）
const BH := 23
const TOOL := {"gold": "coin", "hint": "bulb", "undo": "undo", "slot": "slot"}
const BITS := ["#f5c84c", "#e5484d", "#5b8fd6", "#7ed069", "#fffaf0"]

var _floor_y := 0
var _mid := 0
var _pet := ""
var _wear := ""
var _was := {}
var _float: Control
var _float_h := 0.0
var _rang := 0


## gift：redeem.gd 的 reward；what：拿到什麼；where：放在哪（一行一件）
func make(menu: Control, gift: Dictionary, what: String, where: String, close: Callable) -> Control:
	var root := _stage(menu)
	root.z_index = 40
	var keys := _keys([[root.tr("好"), close, Ui.ACCENT]])
	root.add_child(keys)
	var y := menu.size.y - Ui.safe_insets(menu).y - 44.0 - 96.0
	keys.position = Vector2((menu.size.x - 540.0) * 0.5, y)
	y = _note(root, where, y - 20.0)
	var name_y := y - 76.0
	var words: Array = root.get_children().filter(func(c: Node) -> bool: return c.has_meta("note"))
	words.append(_say(root, what, 44, Rect2(0, name_y, W * U, 72), INK))
	_title_board(root, root.tr("兌換成功"))
	_pet = String(CabinView.PET_KIND.get(String(gift.get("pet", "")), ""))
	_wear = String(gift.get("costume", ""))
	var full := Vector2i(W, H)
	W = ceili(W / BIG)
	H = ceili(H / BIG)
	_mid = W / 2
	_floor_y = int(name_y / (U * BIG)) - 3
	var world := Control.new()
	world.mouse_filter = Control.MOUSE_FILTER_IGNORE
	world.scale = Vector2(BIG, BIG)
	root.add_child(world)
	root.move_child(world, 0)
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_outside(func() -> void: _paint_view(img, "forest", _floor_y - 72))
	_layer(world, img, Vector2.ZERO)
	_was = load("res://scripts/ui/forest_pages.gd").my_look()
	var back := _alive(world, _paint_box.bind(false), 0.05)
	_float = _things(gift)
	if _float:
		world.add_child(_float)
	var front := Control.new()
	front.mouse_filter = Control.MOUSE_FILTER_IGNORE
	front.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	world.add_child(front)
	front.draw.connect(func() -> void: _paint_box(front, true))
	back.draw.connect(func() -> void:
		front.queue_redraw()
		for c: Control in words:  # 東西跑出來才寫是什麼
			c.modulate.a = clampf((_clock - OPEN - 0.3) / 0.15, 0.0, 1.0))
	for c: Control in words:
		c.modulate.a = 0.0
	_dim_late(back)
	_dim_late(front)
	W = full.x
	H = full.y
	return root


## 浮在箱子上面的東西，排成一排；寵物和時裝另外畫
func _things(gift: Dictionary) -> Control:
	var list: Array[Control] = []
	for k: String in gift:
		match k:
			"pet", "costume":
				pass
			"gold":
				list.append(_icon_of("coin"))
			"items":
				for it: String in gift[k]:
					list.append(_icon_of(String(TOOL.get(it, "bag"))))
			"furniture":
				var bk: Dictionary = load("res://scripts/ui/solo_icons.gd").baked(String(gift[k]))
				if not bk.is_empty():
					var at := AtlasTexture.new()
					at.atlas = bk["tex"]
					at.region = bk["rect"]
					list.append(_picture(at, Vector2(bk["size"])))
			"theme":
				var v: Control = CabinView.new()
				v.area = "out"
				v.cabin_theme = String(gift[k])
				v.owned = ["tent", "campfire"]
				v.show_hint = false
				v.anim_fps = 4.0
				v.clip_contents = true
				v.size = Vector2(52, 36) * U
				v.position = Vector2(3, 3) * U
				var fr := Control.new()  # 木框
				fr.size = Vector2(58, 42) * U
				fr.draw.connect(func() -> void:
					for q: Array in [[0, INK], [1, Color("#a8703f")], [2, INK]]:
						fr.draw_rect(Rect2(Vector2.ZERO, fr.size).grow(-float(q[0]) * U), q[1]))
				fr.add_child(v)
				list.append(fr)
			"frame":
				var p: Control = PictureView.make(APictures.PICTURES[26]["rows"], 8.0)
				p.framed = true
				p.frame_style = String(gift[k])
				list.append(p)
			"unlock":
				var f: Control = load("res://scripts/ui/item_icon.gd").make("salmon", 32.0 * U)
				f.size = f.custom_minimum_size
				list.append(f)
	if list.is_empty():
		return null
	var row := Control.new()
	row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var x := 0.0
	for c in list:
		_float_h = maxf(_float_h, c.size.y)
	for c in list:
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		c.position = (Vector2(x, _float_h - c.size.y) / U).floor() * U
		x += c.size.x + 3.0 * U
		row.add_child(c)
	row.size = Vector2(x - 3.0 * U, _float_h)
	row.pivot_offset = Vector2(row.size.x * 0.5, _float_h)
	row.visible = false
	return row


func _icon_of(kind: String) -> Control:
	return _picture(PixelUi.icon(kind), Vector2(16, 16))


func _picture(t: Texture2D, cells: Vector2) -> Control:
	var r := TextureRect.new()
	r.texture = t
	r.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.size = cells * U
	return r


func _cell(ci: Control, x: float, y: float, w: float, h: float, c: Color) -> void:
	ci.draw_rect(Rect2(roundf(x) * U, roundf(y) * U, w * U, h * U), c)


## front：箱子前面那一片、蓋子、主角和寵物；不是 front 就只畫箱子裡面，東西才會從箱子裡出來
func _paint_box(ci: Control, front: bool) -> void:
	var t := _clock
	var p := minf(t / FALL, 1.0)
	var x := _mid - BW / 2
	if t > 0.55 and t < OPEN - 0.1 and fmod(t, 0.3) < 0.2:  # 裡面有東西在動
		x += 1 if fmod(t, 0.1) < 0.05 else -1
	var y := float(_floor_y - BH) - roundf((1.0 - p * p) * _floor_y)
	if not front:
		if t >= OPEN:
			_cell(ci, x - 1, y - 4, BW + 2, 6, INK)
			_cell(ci, x, y - 3, BW, 5, Color("#7a2a2e"))
		_rise()
		return
	_cell(ci, x - 1, y - 1, BW + 2, BH + 2, INK)
	_cell(ci, x, y, BW, BH, Color("#e5484d"))
	_cell(ci, x, y, BW, 1, Color("#f79a94"))
	_cell(ci, x + BW - 3, y, 3, BH, Color("#b8363b"))
	_cell(ci, _mid - 3 + x - (_mid - BW / 2), y, 6, BH, Color("#fff1c8"))
	_cell(ci, _mid + 2 + x - (_mid - BW / 2), y, 1, BH, Color("#d9bd84"))
	var fly := t - OPEN
	if fly < 1.2:  # 蓋子：打開後往右上飛走
		var lx := x - 2.0 + (fly * 60.0 if fly > 0.0 else 0.0)
		var ly := y - 4.0 - (fly * 110.0 - fly * fly * 60.0 if fly > 0.0 else 0.0)
		_cell(ci, lx - 1, ly - 1, BW + 6, 9, INK)
		_cell(ci, lx, ly, BW + 4, 7, Color("#e5484d"))
		_cell(ci, lx, ly, BW + 4, 1, Color("#f79a94"))
		_cell(ci, lx, ly + 6, BW + 4, 1, Color("#b8363b"))
		_cell(ci, lx + BW / 2 - 1, ly, 6, 7, Color("#fff1c8"))
		for s: int in [-1, 1]:  # 蝴蝶結
			_cell(ci, lx + BW / 2 + 2 + (s * 5 - 4), ly - 7, 8, 7, INK)
			_cell(ci, lx + BW / 2 + 2 + (s * 5 - 3), ly - 6, 6, 5, Color("#fff1c8"))
			_cell(ci, lx + BW / 2 + 2 + (s * 5 - 1), ly - 4, 2, 1, Color("#d9bd84"))
	_sounds()
	if fly > 0.0 and fly < 1.5:  # 彩紙
		for k in 22:
			var a := -PI * (0.12 + 0.76 * (k * 7 % 22) / 21.0)
			var v := 46.0 + (k * 13 % 5) * 9.0
			var at := Vector2(_mid, y - 2) + Vector2(cos(a), sin(a)) * v * fly + Vector2(0, 42.0 * fly * fly)
			if at.y < _floor_y + 2:
				_cell(ci, at.x, at.y, 2, 1 if int(t / 0.1 + k) % 2 == 0 else 2, Color(BITS[k % BITS.size()]))
	var glad := fly > 0.2
	var hop := 0
	for st: float in [0.25, 0.75]:
		var q := (fly - st) / 0.4
		if q > 0.0 and q < 1.0:
			hop = roundi(4.0 * q * (1.0 - q) * 5.0)
	var who := _was
	if _wear != "" and fly > OUT:  # 一閃，穿上了
		who = _was.duplicate()
		Products.apply_costume(who, _wear)
	var me := Vector2(_mid - 30, _floor_y + 3) * U
	Critters.person(ci, me, 30.0, t, 1.0, false, false, who, -1.0, "joy" if glad else "", {"arms": 3 if fly > 0.2 and fly < 1.8 else 0, "frame": 0, "hop": hop})
	if _wear != "" and fly > 0.0 and fly < OUT + 0.35:  # 星星從箱子飛到主角身上
		for k in 6:
			var q := clampf(fly / OUT - k * 0.05, 0.0, 1.0)
			var at := Vector2(_mid, y).lerp(Vector2(_mid - 30, _floor_y - 10), q) + Vector2((k % 3 - 1) * 4, -sin(q * PI) * 18.0 + (k / 3) * 7)
			_cell(ci, at.x - 1, at.y, 3, 1, Color("#fff6c8"))
			_cell(ci, at.x, at.y - 1, 1, 3, Color("#fff6c8"))
	if _pet != "" and fly > 0.0:  # 從箱子裡跳出來，落在右邊
		var q := minf(fly / OUT, 1.0)
		var up := sin(q * PI) * 14.0 + (1.0 - q) * BH
		if fly > OUT + 0.25 and fly < OUT + 0.6:
			up = sin((fly - OUT - 0.25) / 0.35 * PI) * 5.0
		Critters.draw_extra(ci, _pet, Vector2(lerpf(_mid, _mid + 30, q), _floor_y + 3) * U, 40.0, t, -1.0, false, roundi(up))


## 東西從箱子裡升上來，停在上面輕輕浮著
func _rise() -> void:
	if _float == null:
		return
	var q := clampf((_clock - OPEN) / OUT, 0.0, 1.0)
	_float.visible = q > 0.0
	var e := 1.0 - (1.0 - q) * (1.0 - q)
	var bob := roundf(sin((_clock - OPEN - OUT) * 2.2)) if q >= 1.0 else 0.0
	var top := _floor_y - BH - 7.0 + bob
	_float.position = (Vector2(_mid * U - _float.size.x * 0.5, lerpf((_floor_y - 2.0) * U, top * U, e) - _float_h) / U).round() * U


func _sounds() -> void:
	if _rang == 0 and _clock >= FALL:
		_rang = 1
		Sfx.play("bump", 0.8)
	elif _rang == 1 and _clock >= OPEN:
		_rang = 2
		Sfx.play("win")
		Ui.vibrate(40)
