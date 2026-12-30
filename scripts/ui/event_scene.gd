extends "res://scripts/ui/relic_scene.gd"
## 森林探險事件的滿版場景（2026-12-29）：八個事件各畫各的，下面兩塊木牌二選一。原本是米色底加兩顆黃按鈕。
## 效果用圖示加數字；會影響下一關的才寫字。規則在 core/expedition.gd 的 EVENTS，新增事件要在 _paint 補一段。

const CARD_H := 28

var ev := ""


## next = 每個選項對下一關的影響（沒有就空字串）；on_pick 收到選了第幾個
func show_event(a_ev: String, run: Dictionary, next: Array, on_pick: Callable) -> Control:
	ev = a_ev
	_size(run)
	_z = _bottom() - 2 * (CARD_H + 3) - 5 - BOARD_H
	_foot = _z - 10
	var root := _frame()
	_purse(run)
	_actors()
	var e: Dictionary = Exp.EVENTS[ev]
	_text(_tr(String(e["title"])), 32, 14, _z + 4, W - 28, "ink")
	_para(_tr(String(e["text"])), 24, 14, _z + 15, W - 28, BOARD_H - 19)
	for k in e["opts"].size():
		_option(k, e["opts"][k], String(next[k]), Exp.can_choose(run, ev, k), on_pick)
	_fade(root)
	return root


func _option(k: int, o: Dictionary, next: String, ok: bool, on_pick: Callable) -> void:
	var b := Button.new()
	PixelUi.key(b, PixelUi.WOOD if ok else Color("#9a8f82"), "wood")
	b.set_meta("opt", k)
	_put(b, 6, _z + BOARD_H + 2 + k * (CARD_H + 3), W - 12, CARD_H)
	b.pressed.connect(func() -> void:
		if ok:
			on_pick.call(k)
		else:
			Ui.toast(m, _tr("果子不夠")))
	var v := VBoxContainer.new()
	v.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	v.offset_left = 16
	v.offset_right = -16
	v.offset_top = 4
	v.offset_bottom = -12
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 0)
	b.add_child(v)
	# 「動作（效果）」：後面的效果改用圖示
	var act := _cream(_tr(String(o["label"])).split("（")[0].split("(")[0].strip_edges(), 28)
	Ui.fit_clip(act, 16)
	v.add_child(act)
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_theme_constant_override("separation", 6)
	var eff: Dictionary = o["eff"]
	if eff.has("lives"):
		h.add_child(PageDeco._icon("heart", 36.0))
		h.add_child(_cream("%+d" % int(eff["lives"]), 26))
	if eff.has("berries"):
		h.add_child(ItemIcon.make("wild_berry", 48))
		h.add_child(_cream("%+d" % int(eff["berries"]), 26))
	if eff.has("relic"):
		h.add_child(PageDeco.node_icon("chest", 36))
		h.add_child(_cream(_tr("遺物") + " +1", 24))
	if next != "":
		var l := _cream(_tr("下一關：%s") % next, 22)
		h.add_child(l)
	if h.get_child_count() > 0:
		v.add_child(h)
		if next != "":  # 跟前面的圖示一起置中，外文太長才縮字；字型要進了畫面才量得準
			var l: Label = h.get_child(-1)
			var room := (W - 12) * U - 32.0 - (130.0 if h.get_child_count() > 1 else 0.0)
			l.custom_minimum_size.x = minf(room, l.get_minimum_size().x + 12.0)
			Ui.fit_clip(l, 14)
	else:
		h.free()
	for c: Control in b.find_children("*", "Control", true, false):
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if c.get_parent() == h:
			c.size_flags_vertical = Control.SIZE_SHRINK_CENTER


## 會動的動物和自己
func _actors() -> void:
	match ev:
		"squirrel":
			_animal("squirrel", 78, _foot - 14, 6.0)
			_animal("squirrel", 122, _foot - 2, 6.0, -1.0)
			_animal("squirrel", 146, _foot - 37, 6.0, -1.0)
		"fox":
			_animal("fox", 72, _foot - 4, 9.0, -1.0)
			_text("?", 36, 78, _foot - 56, 14, "ink")
		"owl":
			_animal("owl", 92, _foot - 66, 9.0, -1.0)
	_person(24, _foot - 4)


# ================= 畫 =================

func _paint(img: Image) -> void:
	_backdrop(img, _foot - 58, ev != "rockfall")
	match ev:
		"spring": _spring(img)
		"mushroom":
			for q: Array in [[172, -34, 13], [66, -34, 11], [100, -30, 17], [140, -22, 25], [70, -6, 14], [168, 0, 17], [106, 2, 21]]:
				_shroom(img, int(q[0]), _foot + int(q[1]), int(q[2]))
		"squirrel": _moving(img)
		"fox": _fork(img)
		"rockfall": _rockfall(img)
		"owl": _owl_tree(img)
		"altar": _stele(img, 112, _foot - 2)
		"bush": _berry_bush(img)
	_slab(img, 6, _z - 2, W - 12, BOARD_H, false)
	_box(img, 10, _z + 2, W - 20, BOARD_H - 9, Color("#fffaf0"))


## 大石頭：左上亮、右下暗
static func _boulder(img: Image, cx: int, foot: int, rx: int, ry: int, c: Color) -> void:
	for y in ry * 2:
		var t := (y + 0.5) / ry - 1.0
		var hw := int(sqrt(maxf(0.0, 1.0 - pow(absf(t), 2.6))) * rx) if t < 0.55 else int(rx * (0.92 - (t - 0.55) * 0.2))
		var yy := foot - ry * 2 + y
		_r(img, cx - hw - 1, yy, hw * 2 + 2, 1, INK)
		if y == 0 or y == ry * 2 - 1:
			continue
		for x in range(-hw, hw):
			var lit := -x / float(rx) * 0.7 - t
			var n := 0.25 if (x * 3 + y * 5) % 11 == 0 else 0.0
			_px(img, cx + x, yy, c.lightened(0.24) if lit + n > 0.75 else c.darkened(0.2) if lit + n < -0.6 else c)
	for k in 3:  # 裂縫
		_r(img, cx + rx / 4 + k, foot - ry + k * 2, 1, 2, c.darkened(0.35))


func _spring(img: Image) -> void:
	var c := Color("#9aa3ab")
	_boulder(img, 88, _foot - 16, 24, 21, c.darkened(0.06))
	_boulder(img, 146, _foot - 14, 28, 24, c.darkened(0.06))
	_boulder(img, 116, _foot - 18, 24, 30, c)
	for q: Array in [[104, -74], [124, -72], [82, -56], [152, -60]]:  # 青苔
		_r(img, int(q[0]) - 6, _foot + int(q[1]), 13, 2, Color("#6fae5a"))
		_r(img, int(q[0]) - 4, _foot + int(q[1]) + 2, 5, 2, Color("#4e8f4a"))
	_pool(img, 116, _foot - 6, 44, 10, Color("#6fb9dc"))
	_box(img, 110, _foot - 56, 14, 8, Color("#3c4a55"))
	for x in 10:
		for y in range(-50, -6):
			_px(img, 112 + x, _foot + y, Color("#ffffff") if posmod(y * 2 + x * 7, 13) < 2 else Color("#bfe6f5") if x in [2, 3, 7] else Color("#8fd0ea"))
	for q: Array in [[106, -8, 5], [112, -5, 6], [122, -7, 6], [128, -5, 4]]:
		_r(img, int(q[0]), _foot + int(q[1]), int(q[2]), 2, Color("#ffffff"))


## 紫色的毒菇：傘上有淺色斑點
static func _shroom(img: Image, cx: int, foot: int, s: int) -> void:
	var sw := maxi(3, s / 4)
	_box(img, cx - sw, foot - s, sw * 2, s, Color("#efe2f2"))
	_r(img, cx + sw - 3, foot - s + 1, 2, s - 2, Color("#cbb6d6"))
	var h := s
	for y in h:
		var hw := int(sqrt(1.0 - pow(1.0 - (y + 0.5) / h, 2.0)) * s)
		var yy := foot - s - h + 4 + y
		_r(img, cx - hw - 1, yy, hw * 2 + 2, 1, INK)
		if y > 0:
			_r(img, cx - hw, yy, hw * 2, 1, Color("#8d57c2") if y < h * 0.7 else Color("#6f3fa3"))
			_r(img, cx - hw + 1, yy, maxi(1, hw / 3), 1, Color("#aa78da") if y < h * 0.7 else Color("#8d57c2"))
	_r(img, cx - s + 1, foot - s + 4, s * 2 - 2, 1, INK)
	for q: Array in [[-0.45, 0.6, 0.15], [0.1, 0.35, 0.18], [0.55, 0.65, 0.14], [0.05, 0.78, 0.1]]:
		_disc(img, cx + s * float(q[0]), foot - s - h + 4 + h * float(q[1]), maxf(1.2, s * float(q[2])), Color("#f3dcff"))


## 松鼠搬家：樹洞、疊著的箱子、橡實
func _moving(img: Image) -> void:
	_trunk(img, 160, 26)
	_disc(img, 160, _foot - 58, 9.0, INK)
	_disc(img, 160, _foot - 58, 7.5, Color("#4a2c1a"))
	for q: Array in [[102, -14], [146, -18], [146, -35]]:
		var x := int(q[0])
		var y := _foot + int(q[1])
		_box(img, x - 13, y, 27, 17, Color("#c98d55"))
		_r(img, x - 12, y + 1, 25, 2, Color("#e0ad74"))
		_r(img, x - 2, y + 1, 5, 15, Color("#e9d3a4"))
	for q: Array in [[92, -14], [99, -17], [106, -14], [112, -15], [60, 2], [68, 4]]:
		_acorn(img, int(q[0]), _foot + int(q[1]))


static func _acorn(img: Image, x: int, foot: int) -> void:
	_box(img, x - 3, foot - 7, 7, 7, Color("#c98a3c"))
	_px(img, x - 3, foot - 1, Color(0, 0, 0, 0.0))
	_r(img, x - 2, foot - 6, 2, 4, Color("#e8b468"))
	_box(img, x - 4, foot - 9, 9, 4, Color("#7d5530"))
	_r(img, x, foot - 11, 1, 2, INK)


## 一棵只看得到樹幹的大樹；樹葉伸到畫面上面
func _trunk(img: Image, cx: int, w: int) -> void:
	var top := _foot - 122
	for y in range(top, _foot):
		var flare := maxi(0, (y - _foot + 14) / 3)
		var x0 := cx - w / 2 - flare
		var ww := w + flare * 2
		_r(img, x0 - 1, y, ww + 2, 1, INK)
		_r(img, x0, y, ww, 1, Color("#8b5a34"))
		_r(img, x0, y, ww / 4, 1, Color("#a8703f"))
		_r(img, x0 + ww - ww / 5, y, ww / 5, 1, Color("#6e4529"))
		if y % 11 < 2:
			_r(img, x0 + 5 + y % 7, y, 5, 1, Color("#6e4529"))
	var r := RandomNumberGenerator.new()
	r.seed = 12
	var leaf := [Look.n(Color("#8fb3a4")), Look.n(Color("#b9d0ca")), Look.n(Color("#e8f1f4"))] if _floor > 10 else [Look.c(LEAF[0]), Look.c(LEAF[1]), Look.c(LEAF[2])]
	var spots := []
	for i in 22:
		spots.append(Vector3(cx + r.randf_range(-42, 42), top + r.randf_range(-16, 14), r.randf_range(9, 15)))
	for q: Vector3 in spots:
		_disc(img, q.x, q.y + 1, q.z + 1.5, Look.c(Color("#2f6a3a")))
	for i in spots.size():
		var q: Vector3 = spots[i]
		_disc(img, q.x, q.y, q.z, leaf[i % 2])
		_disc(img, q.x - 3, q.y - 3, q.z * 0.45, leaf[2])


## 迷路的狐狸：兩個方向的路牌
func _fork(img: Image) -> void:
	_box(img, 130, _foot - 64, 6, 62, Color("#a8703f"))
	_r(img, 131, _foot - 63, 1, 60, Color("#c99762"))
	_slab(img, 124, _foot - 60, 40, 13, false)
	_slab(img, 98, _foot - 40, 42, 13, false)
	_bush(img, 146, _foot, Color("#7fae55"), _floor > 10)
	_r(img, 78, _foot - 60, 15, 17, INK)  # 頭上的問號
	_r(img, 79, _foot - 59, 13, 15, FACE)
	_r(img, 80, _foot - 43, 4, 3, INK)


func _rockfall(img: Image) -> void:
	_mountain(img, W - 8, _foot - 136, _foot - 40, 62)
	var c := Color("#98989f")
	for q: Array in [[166, -26, 20, 19], [132, -22, 17, 14], [94, -10, 15, 12], [152, 0, 24, 20], [112, 2, 19, 15], [78, 2, 8, 6]]:
		_boulder(img, int(q[0]), _foot + int(q[1]), int(q[2]), int(q[3]), c if int(q[0]) % 4 else c.darkened(0.08))
	for q: Array in [[104, -62, 6, 5], [130, -78, 8, 7], [86, -44, 4, 3]]:  # 還在往下滾的
		_boulder(img, int(q[0]), _foot + int(q[1]), int(q[2]), int(q[3]), c)
		for k in 3:
			_r(img, int(q[0]) + int(q[2]) + 3 + k * 4, _foot + int(q[1]) - int(q[3]) * 2 - 2 - k * 3, 3, 1, Color("#ffffff"))


func _owl_tree(img: Image) -> void:
	_trunk(img, 148, 24)
	for x in range(70, 138):  # 橫的樹枝
		var y := _foot - 66 + int((138 - x) * 0.02)
		_r(img, x, y, 1, 7, INK)
		_r(img, x, y + 1, 1, 5, Color("#8b5a34"))
		_r(img, x, y + 1, 1, 1, Color("#b07a48"))
	_r(img, 69, _foot - 64, 1, 5, INK)
	for q: Array in [[70, -70, 6], [76, -58, 5]]:
		_disc(img, int(q[0]), _foot + int(q[1]), float(q[2]) + 1.0, Look.c(Color("#2f6a3a")))
		_disc(img, int(q[0]), _foot + int(q[1]), float(q[2]), Look.c(LEAF[1]))


## 古老石碑：刻著看不懂的字
static func _stele(img: Image, cx: int, foot: int) -> void:
	var c := Color("#9ea6a8")
	for k in 2:  # 台階
		_box(img, cx - 40 + k * 7, foot - 8 - k * 7, 80 - k * 14, 9, c.darkened(0.08))
		_r(img, cx - 39 + k * 7, foot - 7 - k * 7, 78 - k * 14, 2, c.lightened(0.25))
	var h := 72
	for y in h:
		var cut: int = [9, 6, 4, 3, 2, 1, 1][y] if y < 7 else 0
		var yy := foot - 15 - h + y
		_r(img, cx - 23 + cut, yy, 46 - cut * 2, 1, INK)
		if y > 0:
			_r(img, cx - 22 + cut, yy, 44 - cut * 2, 1, c)
			_r(img, cx - 22 + cut, yy, 4, 1, c.lightened(0.28))
			_r(img, cx + 17 - cut, yy, 5, 1, c.darkened(0.2))
	var rune := [["#.#", "###", ".#.", "#.#"], ["##.", ".##", "#.#", "##."], [".#.", "###", "#.#", ".##"]]
	for i in 6:  # 兩排字
		var g: Array = rune[(i * 2 + i / 3) % 3]
		for y in 4:
			for x in 3:
				if String(g[y])[x] == "#":
					_r(img, cx - 14 + i % 2 * 16 + x * 4, foot - 78 + i / 2 * 20 + y * 4, 4, 4, c.darkened(0.45))
	for q: Array in [[-22, -30, 12], [-22, -27, 7], [6, -87, 9], [13, -84, 7], [-30, -9, 14], [20, -2, 12]]:  # 青苔
		_r(img, cx + int(q[0]), foot + int(q[1]), int(q[2]), 3, Color("#6fae5a"))
		_r(img, cx + int(q[0]) + 1, foot + int(q[1]) + 3, int(q[2]) / 2, 2, Color("#4e8f4a"))


## 果子樹叢：紅果子和刺
func _berry_bush(img: Image) -> void:
	var lumps := [[74, 14, 15], [100, 24, 22], [130, 28, 25], [158, 18, 19], [88, 11, 13], [116, 13, 15], [144, 12, 14], [170, 9, 11]]
	for q: Array in lumps:  # 刺
		for k in 7:
			var a := PI + PI * k / 6.0
			var o := Vector2(int(q[0]), _foot - int(q[1])) + Vector2(cos(a), sin(a)) * (int(q[2]) + 1)
			for n in 4:
				var p := o + Vector2(cos(a), sin(a)) * n
				_r(img, int(p.x), int(p.y), 2 if n < 2 else 1, 1, INK)
	for q: Array in lumps:
		_disc(img, int(q[0]), _foot - int(q[1]), int(q[2]) + 1.5, INK)
	for i in lumps.size():
		var q: Array = lumps[i]
		_disc(img, int(q[0]), _foot - int(q[1]), int(q[2]), Look.c(LEAF[0] if i < 4 else LEAF[1]))
		_disc(img, int(q[0]) - int(q[2]) * 0.25, _foot - int(q[1]) - int(q[2]) * 0.35, int(q[2]) * 0.45, Look.c(LEAF[1] if i < 4 else LEAF[2]))
	_r(img, 62, _foot + 1, 116, 1, INK)
	var r := RandomNumberGenerator.new()
	r.seed = 4
	for i in 26:
		var q: Array = lumps[i % lumps.size()]
		var p := Vector2(int(q[0]), _foot - int(q[1])) + Vector2.from_angle(r.randf() * TAU) * r.randf() * int(q[2]) * 0.8
		_berry_at(img, int(p.x), mini(int(p.y), _foot - 3))
	for q: Array in [[52, -3], [58, 1], [45, 0]]:  # 掉在地上的
		_berry_at(img, int(q[0]), _foot + int(q[1]))


static func _berry_at(img: Image, x: int, y: int) -> void:
	_disc(img, x, y, 3.2, INK)
	_disc(img, x, y, 2.3, Color("#e5484d"))
	_px(img, x - 1, y - 1, Color("#ffd0d0"))
