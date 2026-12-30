extends "res://scripts/ui/scene_pages.gd"
## 主頁下半部（2026-12-25 開發者選定）：營地一路延伸到導覽列，木牌是主線、地上的東西是其他入口。
## 定案與別再做的寫法見 docs/games/方塊露營.md。

const Roof = preload("res://scripts/ui/roof.gd")
const Road = preload("res://scripts/ui/pixel_road.gd")

const TAB_TOP := 132  # 內容高（格），剛好到導覽列上緣

var _oy := 0
var _dark := false


func build(scene: Control, badges: Dictionary, n: int) -> void:
	var top := scene.offset_bottom
	var box: Control = scene.get_child(0)
	var view: Control = box.get_child(0)
	top -= fmod(top, U)
	view.road = true
	view.queue_redraw()
	var page := Control.new()
	page.clip_contents = true
	page.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.clip_contents = false  # scene 是 PanelContainer，會重排子元件，所以放在 box 裡
	box.add_child(page)
	page.set_anchors_preset(Control.PRESET_TOP_LEFT)
	page.position = Vector2(0, top)
	page.size = Vector2(m.size.x, m.size.y - top)
	W = ceili(m.size.x / U)
	H = ceili(page.size.y / U)
	_view = page
	_oy = maxi(0, (H - 28 - TAB_TOP) / 3)
	_dark = view.late_night()
	var bg := TextureRect.new()
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(W, H) * U
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	page.add_child(bg)
	var items := _items(badges)
	var next := _next(n)
	var paint := func() -> void:
		if not is_instance_valid(view) or view._ptex == null:
			return
		var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
		_paint_camp(img, view, next, items)
		bg.texture = ImageTexture.create_from_image(img)
	(func() -> void:
		await m.get_tree().process_frame
		paint.call()).call()
	_main(next, n)
	_labels(items)


func _next(n: int) -> int:
	for i in range(1, n + 1):
		if not SaveData.is_cleared("a", i):
			return i
	return 0


## 地上的東西：[種類, 名稱, 去哪裡, 紅點]；沒開放的不放，新玩家只看到下一個目標的影子
func _items(badges: Dictionary) -> Array:
	var st = SaveData.store
	var out := []
	var f := Festivals.current(m.adventure.today())
	if not f.is_empty():
		var nm := String(TranslationServer.translate(String(f["name"])))
		if nm.contains("Festival"):  # 英文、西文全名太長，提燈下只寫 Festival，點進去才看全名
			nm = "Festival"
		out.append(["lantern", nm, m.adventure.show_festival, false, "festival"])
	if Unlocks.is_open(st, "daily"):
		out.append(["day", Ui.short("每日挑戰"), m.show_daily, false, "daily"])
	if Unlocks.is_open(st, "endless") or Unlocks.is_open(st, "expedition"):
		out.append(["flag", TranslationServer.translate("冒險"), m.show_challenges, false, "expedition"])
	if Unlocks.is_open(st, "pass"):
		out.append(["ribbon", TranslationServer.translate("通行證"), m.forest.show_pass, bool(badges["pass"]), "pass"])
	if Unlocks.is_open(st, "bag"):
		out.append(["bag", TranslationServer.translate("背包"), m.adventure.show_bag, false, "bag"])
	return out


## 東西放的位置 [x, 腳底, 可以點和寫字的寬]：分站在小路兩旁、前後錯開，不排成一直線、不擋路（2026-12-25 開發者要改的）。
## 祭典提燈另外掛在大木牌左邊的柱子上，下面就不擠
const PLACES := {
	1: [[26, 114, 38]],
	2: [[26, 114, 38], [138, 114, 40]],
	3: [[26, 114, 38], [120, 110, 30], [156, 116, 40]],
	4: [[15, 116, 30], [43, 109, 27], [120, 110, 30], [158, 116, 40]],
}


func _spots(items: Array) -> Array:
	var out := []
	var left := (W - 180) / 2
	var hung := not items.is_empty() and String(items[0][0]) == "lantern"
	if hung:
		out.append([left + 15, 70 + _oy, 29])
	for e: Array in PLACES.get(items.size() - int(hung), []):
		out.append([left + int(e[0]), int(e[1]) + _oy * 2, int(e[2])])
	return out


## 地上還沒有東西（頂多柱子上掛著祭典提燈）：放下一個目標
static func _only_lantern(items: Array) -> bool:
	return items.is_empty() or (items.size() == 1 and String(items[0][0]) == "lantern")


func _paint_items(img: Image, items: Array, shade: Color) -> void:
	var at := _spots(items)
	for i in items.size():
		var p := Vector2i(int(at[i][0]), int(at[i][1]))
		if String(items[i][0]) == "lantern":
			_prop(img, "lantern", p)
			continue
		for dx in range(-13, 15):
			for dy in 3:
				if absi(dx) < 14 - dy * 3:
					_px(img, p.x + dx, p.y - 1 + dy, shade)
		_prop(img, String(items[i][0]), p)


## 地上的東西，34×34、腳底在第 33 列；大小跟帳篷、小人同一個比例
func _prop(img: Image, kind: String, at: Vector2i) -> void:
	var g := Image.create(36, 36, false, Image.FORMAT_RGBA8)
	var R := func(x: int, y: int, w: int, h: int, c: String) -> void: PixelUi._rect(g, x, y, w, h, Color(c))
	match kind:
		"day":  # 木架上的日曆，今天幾號另外疊字；玩過了蓋一個綠勾
			for k in 10:
				R.call(9 - k / 4, 24 + k, 2, 1, "#8a5a34")
				R.call(25 + k / 4, 24 + k, 2, 1, "#6e4529")
			R.call(9, 28, 18, 2, "#a8703f")
			R.call(8, 9, 20, 17, "#fffaf0")
			R.call(8, 24, 20, 2, "#dccdab")
			R.call(8, 9, 20, 5, "#e5484d")
			R.call(8, 9, 20, 1, "#f79a94")
			for x: int in [12, 22]:
				R.call(x, 6, 2, 5, "#aab1bb")
		"flag":  # 石堆裡插一支旗
			R.call(12, 2, 2, 28, "#c08a55")
			R.call(14, 2, 1, 28, "#8a5a34")
			for y in 11:
				var len: int = 17 - (5 - absi(y - 5))
				R.call(15, 4 + y, len, 1, "#e5484d" if y < 8 else "#b8363b")
			R.call(15, 5, 11, 1, "#f79a94")
			for d: Array in [[10, 30.5, 3.7], [18, 30.5, 3.7], [14, 28, 3.7], [14, 31, 3.4]]:
				PixelUi._disc(g, d[0], d[1], d[2], Color("#8b9099"))
				PixelUi._disc(g, float(d[0]) - 0.6, float(d[1]) - 0.8, float(d[2]) - 1.0, Color("#b9bec6"))
			R.call(0, 34, 36, 2, "#00000000")
		"ribbon":  # 小布旗，上面別著獎章
			R.call(6, 2, 2, 32, "#c08a55")
			R.call(8, 2, 1, 32, "#8a5a34")
			R.call(4, 5, 26, 2, "#a8703f")
			for y in 22:
				for x in range(11, 28):
					if y < 17 + absi(x - 19) * 5 / 8:  # 下緣剪一個缺口
						g.set_pixel(x, 7 + y, Color("#3b6fb6") if x > 25 or y < 1 else (Color("#fff1c8") if x == 12 or x == 25 else Color("#5b8fd6")))
			for k in 10:
				var a := TAU * k / 10.0
				PixelUi._disc(g, 19 + cos(a) * 5.0, 16 + sin(a) * 5.0, 2.0, Color("#e5484d"))
			PixelUi._disc(g, 19, 16, 5.0, Color("#fff1a8"))
			PixelUi._disc(g, 19.4, 16.4, 4.2, Color("#f5c84c"))
			for q: Array in [[16, 16], [17, 17], [18, 18], [19, 17], [20, 16], [21, 15]]:
				R.call(int(q[0]), int(q[1]) - 1, 1, 2, "#7d5233")
		"bag":  # 背包靠著一截木頭，上面綁著睡墊
			R.call(4, 26, 26, 8, "#8a5a34")
			R.call(4, 26, 26, 2, "#a8703f")
			R.call(4, 32, 26, 2, "#6e4529")
			PixelUi._disc(g, 30, 30, 4.0, Color("#e8c690"))
			PixelUi._disc(g, 30, 30, 2.0, Color("#c99a5e"))
			for y in 21:
				var cut: int = [2, 1, 0][mini(y, 2)]
				R.call(9 + cut, 13 + y, 15 - cut * 2, 1, "#4f9a5c")
			R.call(10, 15, 2, 17, "#7cc083")
			R.call(21, 15, 3, 19, "#3a7a47")
			R.call(9, 21, 15, 1, "#2f6039")
			R.call(12, 24, 9, 7, "#e0a04c")
			R.call(12, 24, 9, 2, "#f3c070")
			R.call(16, 25, 1, 3, "#7d5233")
			R.call(8, 7, 17, 6, "#e8823a")
			R.call(8, 7, 17, 2, "#f7b070")
			R.call(8, 11, 17, 2, "#c4612a")
			for x: int in [11, 20]:
				R.call(x, 7, 2, 6, "#7d5233")
				R.call(x, 14, 2, 6, "#a8703f")
		"lantern":  # 提燈：掛在大木牌左邊柱子伸出來的掛鉤上
			R.call(17, 11, 18, 2, "#5f6672")
			R.call(17, 11, 18, 1, "#8a919c")
			R.call(18, 13, 1, 3, "#5f6672")
			R.call(15, 16, 7, 2, "#6d7da3")
			R.call(13, 18, 11, 2, "#4d5a78")
			R.call(14, 20, 9, 10, "#ffe08a")
			R.call(16, 21, 5, 9, "#fff6cf")
			R.call(17, 24, 3, 6, "#f39a4c")
			R.call(18, 26, 1, 4, "#ffe066")
			R.call(13, 30, 11, 3, "#4d5a78")
	PixelUi._outline(g)
	if kind == "day" and _daily_done():
		for q: Array in [[21, 20], [22, 21], [23, 22], [24, 21], [25, 20], [26, 19], [27, 18]]:
			PixelUi._rect(g, int(q[0]), int(q[1]), 2, 3, Color("#3f9a4e"))
	img.blend_rect(g, Rect2i(0, 0, 36, 36), Vector2i(at.x - (14 if kind == "flag" else 18), at.y - 33))  # 旗子以石堆為中心


func _daily_done() -> bool:
	return not SaveData.store.daily_record(load("res://scripts/core/dates.gd").today_utc()).is_empty()


# ================= 地面、道路、木牌 =================

func _paint_ground(img: Image, view: Control) -> void:
	# 地面跟上半部用同一套顏色和同一條路
	var opts: Dictionary = view._out_opts([])
	var snowy := bool(opts["snowy"])
	var ground: Color = Color("#f6f9fc") if snowy else opts["pal"]["grass"]
	var tuft: Color = Color("#bccbdb") if snowy else opts["pal"]["tuft"]
	img.fill(ground)
	var rng := RandomNumberGenerator.new()
	rng.seed = 77
	for k in int(W * H / 110.0):
		var x := rng.randi_range(0, W - 3)
		var y := rng.randi_range(1, H - 2)
		for d: Array in [[0, 0], [2, 0], [1, 1]]:
			_px(img, x + int(d[0]), y + int(d[1]), tuft)
	var door: Vector2i = view._panch.get("door", Vector2i(39, 99))
	Road.paint(img, Vector2i(door.x, door.y - roundi(_view.position.y / U)), ground, snowy, String(opts["theme"]))
	if _dark:
		for y in H:
			for x in W:
				var c := img.get_pixel(x, y)
				img.set_pixel(x, y, Color(c.r * Road.NIGHT.r, c.g * Road.NIGHT.g, c.b * Road.NIGHT.b))


func _paint_camp(img: Image, view: Control, next: int, items: Array) -> void:
	_paint_ground(img, view)
	var snowy := bool(view._out_opts([])["snowy"])
	var here := img.get_pixel(2, 2)
	var bare := img.duplicate() as Image
	_paint_sign(img, next, snowy, here.darkened(0.16))
	if _only_lantern(items):
		_paint_goal(img, 116 + _oy * 2, here.darkened(0.16))
	_paint_items(img, items, here.darkened(0.16))
	if _dark:
		_dim(img, bare)


## 木牌：一整片帶樹皮的原木板，上面是剛過那一關的彩色圖；下面用繩子吊一塊橘色的箭頭木片（＝繼續）
const SIGN_X := 19
const SIGN_W := 142
const ARROW_X := 60
const ARROW_W := 94


func _paint_sign(img: Image, next: int, snowy: bool, shade: Color) -> void:
	var y0 := 4 + _oy
	var x0 := (W - 180) / 2
	for px: int in [x0 + 31, x0 + 142]:
		for dx in range(-6, 13):
			_px(img, px + dx, y0 + 70, shade)
			_px(img, px + dx, y0 + 71, shade)
		Wood.post(img, px, y0 + 4, 66, px, Color(0, 0, 0, 0))
	_slab(img, x0 + SIGN_X, y0 + 8, SIGN_W, 35, false)
	for rx: int in [x0 + ARROW_X + 10, x0 + ARROW_X + ARROW_W - 22]:  # 繩子
		for y in range(y0 + 43, y0 + 51):
			_px(img, rx - 1, y, INK)
			_px(img, rx, y, Color("#f0dcae"))
			_px(img, rx + 1, y, Color("#c9a86c"))
			_px(img, rx + 2, y, INK)
	_slab(img, x0 + ARROW_X, y0 + 49, ARROW_W, 20, true)
	if next != 1:  # 一關都還沒過就不放圖
		_last_pic(img, next - 1 if next > 0 else LevelLib.count("a"), x0 + SIGN_X + 23, y0 + 12, 27)
	_eave(img, x0 + SIGN_X - 5, y0 - 3, SIGN_W + 10, snowy)


## 平整的木板：四角圓、邊線直，只有幾道淡淡的木紋。arrow：右端是箭頭、橘色
static func _slab(img: Image, x0: int, y0: int, w: int, h: int, arrow: bool) -> void:
	var face := Color("#f0913f") if arrow else Color("#e3b077")
	var hi := Color("#ffb871") if arrow else Color("#f5cf9d")
	var low := Color("#cf6d28") if arrow else Color("#bd8450")
	var line := Color("#e68335") if arrow else Color("#d9a368")
	var cells := {}
	for y in h:
		var v := mini(y, h - 1 - y)
		var cut: int = [3, 1, 1][v] if v < 3 else 0
		var right := w - 1 - cut
		if arrow:
			right = w - 1 - (h / 2 - 1 - v)
		for x in range(cut, right + 1):
			var c := face
			if y < 2:
				c = hi
			elif y >= h - 3:
				c = low
			elif y % 7 == 4 and Road._h(x / 13, y + w) > 0.45:
				c = line
			cells[Vector2i(x0 + x, y0 + y)] = c
	Wood._flush(img, cells, true)


## 木牌上的小屋簷，跟小屋同一種木片；下雪天蓋一層雪
static func _eave(img: Image, x0: int, y0: int, w: int, snowy: bool) -> void:
	var cells := {}
	for y in 12:
		var cut := maxi(0, 9 - y)
		for x in range(cut, w - cut):
			var c := Roof.shingle(x, y, 5)
			if y >= 10:
				c = Color("#8a5a34")
			if snowy:
				var edge := 5.0 + 1.5 * sin(x * 0.24)
				if y < edge:
					c = Color("#ffffff")
				elif y < edge + 1.0:
					c = Color("#cfdde8")
			cells[Vector2i(x0 + x, y0 + y)] = c
	Wood._flush(img, cells, true)


## 剛過那一關的彩色圖，描一圈深色邊（還沒過的關不放，免得先看到答案；單色的刻痕也認不出是什麼）
func _last_pic(img: Image, lv: int, x: int, y: int, s: int) -> void:
	var d: Dictionary = LevelLib.load_level("a", lv)
	if not d.has("picture"):
		return
	var rows: Array = d["picture"]["rows"]
	var cols := String(rows[0]).length()
	var big := maxi(cols, rows.size())
	var cells := {}
	for b in rows.size() * s / big:
		for a in cols * s / big:
			var ch := String(rows[b * big / s])[a * big / s]
			if APictures.COLORS.has(ch):
				cells[Vector2i(x + (s - cols * s / big) / 2 + a, y + (s - rows.size() * s / big) / 2 + b)] = Color(APictures.COLORS[ch])
	Wood._flush(img, cells, true)


## 剛開始玩：還沒有日曆那些東西，放樹樁（上面是下一個目標）、柴堆、水壺，下面不會空一塊
func _paint_goal(img: Image, foot: int, shade: Color) -> void:
	var cx := W / 2
	for e: Array in [[cx, 22], [cx - 56, 17], [cx + 56, 9]]:
		for dx in range(-int(e[1]), int(e[1]) + 1):
			_px(img, int(e[0]) + dx, foot, shade)
			_px(img, int(e[0]) + dx, foot + 1, shade)
	Wood.stump(img, cx, foot - 15, 34, 15, Color(0, 0, 0, 0))
	for p: Array in [[-70, 8], [-61, 8], [-52, 8], [-66, 15], [-57, 15], [-61, 22]]:
		Wood.sprite(img, Wood.FIREWOOD, cx + int(p[0]), foot - int(p[1]), true)
	Wood.sprite(img, Wood.KETTLE, cx + 50, foot - 9, true)
	var nx := Unlocks.next_locked(SaveData.store)
	if nx.is_empty():
		return
	var spec: Array = load("res://scripts/core/onboarding.gd").UNLOCK_GUIDE.get(String(nx[0]), ["star", ""])
	var ic := PixelUi.icon(String(spec[0])).get_image()
	ic.convert(Image.FORMAT_RGBA8)
	img.blend_rect(ic, Rect2i(Vector2i.ZERO, ic.get_size()), Vector2i(cx - ic.get_width() / 2, foot - 10 - ic.get_height()))


## 晚上：木牌和地上的東西跟著變暗，提燈的光不變
func _dim(img: Image, bare: Image) -> void:
	for y in img.get_height():
		for x in img.get_width():
			var c := img.get_pixel(x, y)
			if c != bare.get_pixel(x, y) and not (c.r > 0.98 and c.b < 0.85):
				img.set_pixel(x, y, Color(c.r * 0.78, c.g * 0.75, c.b * 0.88))


# ================= 文字和按鍵 =================

func _text(s: String, fs: int, x: float, y: float, w: float, mode: String, left: bool = false) -> Label:
	var l := Ui.label(s, fs, INK, HORIZONTAL_ALIGNMENT_LEFT if left else HORIZONTAL_ALIGNMENT_CENTER)
	if mode != "ink":
		var light := mode == "light"
		l.add_theme_color_override("font_color", Color("#fff8e8") if light else INK)
		l.add_theme_color_override("font_outline_color", Color("#3a2414") if light else Color("#fff8e8"))
		l.add_theme_constant_override("outline_size", 8)
	Ui.fit_clip(l, 13)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(l, x, y, w, fs * 1.3 / U)
	return l


func _main(next: int, n: int) -> void:
	var cleared := Unlocks.cleared_count(SaveData.store)
	var to_map := func() -> void:
		m._map_mode = "a"
		m._map_region = -1
		m.show_map("a")
	var title: String = TranslationServer.translate("第 %d 關") % next if next > 0 else Ui.short("全部過關！")
	var word: String = TranslationServer.translate("開始" if cleared == 0 else "繼續") if next > 0 else Ui.short("地圖")
	var go: Callable = m._start.bind("a", next) if next > 0 else to_map
	var x0 := (W - 180) / 2
	var y0 := 4 + _oy
	_hot(x0 + SIGN_X, y0 + 2, SIGN_W, 41, to_map)
	if next == 1:
		_text(title, 48, x0 + SIGN_X, y0 + 12, SIGN_W, "ink")
		_text("%d / %d" % [cleared, n], 24, x0 + SIGN_X, y0 + 29, SIGN_W, "ink")
	else:
		_text(title, 48, x0 + 82, y0 + 12, 60, "ink", true)
		_text("%d / %d" % [cleared, n], 24, x0 + 83, y0 + 29, 50, "ink", true)
	_hot(x0 + ARROW_X, y0 + 47, ARROW_W, 24, go)
	var w := _text(word, 40, x0 + ARROW_X + 10, y0 + 52, ARROW_W - 30, "light")
	w.vertical_alignment = VERTICAL_ALIGNMENT_CENTER


func _labels(items: Array) -> void:
	var mode := "light" if _dark else "dark"
	var foot := 116 + _oy * 2
	var at := _spots(items)
	for i in items.size():
		var it: Array = items[i]
		var p := Vector2i(int(at[i][0]), int(at[i][1]))
		var w: int = at[i][2]
		var x := maxf(0.5, p.x - w * 0.5)
		var h := _hot(x, p.y - 28, w, 39, it[2])
		# 「冒險」是無限模式和森林探險合起來的入口，兩個的新功能提示都亮在這裡
		if not (String(it[4]) == "expedition" and m._guide_dot(h, "endless")) and not m._guide_dot(h, String(it[4])) and bool(it[3]):
			m._add_badge(h)
		if String(it[0]) == "day":
			var d := _text(str(int(load("res://scripts/core/dates.gd").today_utc().substr(8))), 36, p.x - 12, p.y - 18.5, 24, "ink")
			d.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		_text(String(it[1]), 24, x, p.y + 3, w, mode)
	if _only_lantern(items):
		var nx := Unlocks.next_locked(SaveData.store)
		if not nx.is_empty():
			var l := _text(TranslationServer.translate("再過 %d 關解鎖「%s」") % [int(nx[1]) - Unlocks.cleared_count(SaveData.store), TranslationServer.translate(String(Unlocks.NAMES.get(String(nx[0]), nx[0])))], 24, 6, foot + 3, W - 12, mode)
			l.add_to_group("next_unlock")  # 指新分頁時先藏起來（help_say.gd）
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
