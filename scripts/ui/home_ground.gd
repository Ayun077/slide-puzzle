extends "res://scripts/ui/scene_pages.gd"
## 主頁下半部的場景版提案（2026-12-25）：look = ""（現在的卡片）、"a"（營地延伸到底）、"b"（露營木桌上攤著地圖）。
## 比較用：--lower=a 或 --lower=b 打開，預設不變。功能與入口跟卡片版一樣，只是換成場景裡的東西。

const Road = preload("res://scripts/ui/pixel_road.gd")

static var look := ""

const TAB_TOP := 132  # 內容高（格），剛好到導覽列上緣

var _oy := 0
var _dark := false


func build(col: Control, scene: Control, badges: Dictionary, n: int) -> void:
	for c in col.get_children():
		if c.get_index() > 0:  # 第 0 個是營地的空位
			c.visible = false
	var top := scene.offset_bottom
	var box: Control = scene.get_child(0)
	var view: Control = box.get_child(0)
	if look == "a":
		for c in box.get_children():
			if c is ColorRect:
				c.visible = false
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
		if look == "a":
			_paint_camp(img, view, next, items)
		else:
			_paint_table(img, next, n, items)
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


## 地上（桌上）的東西：[種類, 名稱, 去哪裡, 紅點]；沒開放的不放，新玩家只看到下一個目標的影子
func _items(badges: Dictionary) -> Array:
	var st = SaveData.store
	var out := []
	var f := Festivals.current(m.adventure.today())
	if not f.is_empty():
		out.append(["lantern", TranslationServer.translate(String(f["name"])), m.adventure.show_festival, false, "festival"])
	if Unlocks.is_open(st, "daily"):
		var done: bool = not st.daily_record(load("res://scripts/core/dates.gd").today_utc()).is_empty()
		out.append(["day", TranslationServer.translate("每日挑戰　✓" if done else "每日挑戰"), m.show_daily, false, "daily"])
	if Unlocks.is_open(st, "endless") or Unlocks.is_open(st, "expedition"):
		out.append(["flag" if look == "a" else "compass", TranslationServer.translate("冒險"), m.show_challenges, false, "expedition"])
	if Unlocks.is_open(st, "pass"):
		out.append(["ribbon", TranslationServer.translate("通行證"), m.forest.show_pass, bool(badges["pass"]), "pass"])
	if Unlocks.is_open(st, "bag"):
		out.append(["bag", TranslationServer.translate("背包"), m.adventure.show_bag, false, "bag"])
	return out


func _spots(k: int) -> Array:
	var out := []
	for i in k:
		out.append(int(W * (i + 0.5) / k) if k > 3 else int(W * 0.5 + (i - (k - 1) * 0.5) * 50))
	return out


func _paint_items(img: Image, items: Array, foot: int, shade: Color) -> void:
	var xs := _spots(items.size())
	for i in items.size():
		var y: int = foot + (0 if look == "b" else [0, 3, 1, 3, 0][i % 5])
		for dx in range(-15, 16):
			for dy in 3:
				if absi(dx) < 15 - dy * 2:
					_px(img, int(xs[i]) + dx, y - 1 + dy, shade)
		_big(img, String(items[i][0]), int(xs[i]), y)
	if items.is_empty():
		var nx := Unlocks.next_locked(SaveData.store)
		if not nx.is_empty():
			var spec: Array = load("res://scripts/core/onboarding.gd").UNLOCK_GUIDE.get(String(nx[0]), ["star", ""])
			var ic := PixelUi.icon(String(spec[0])).get_image()
			ic.convert(Image.FORMAT_RGBA8)
			ic.resize(ic.get_width() * 2, ic.get_height() * 2, Image.INTERPOLATE_NEAREST)
			for y in ic.get_height():
				for x in ic.get_width():
					if ic.get_pixel(x, y).a > 0.5:
						_px(img, 34 - ic.get_width() / 2 + x, foot - 4 - ic.get_height() + y, Color(0.23, 0.14, 0.08, 0.42))


## 38×38 的物件
func _big(img: Image, kind: String, cx: int, foot: int) -> void:
	var g := Image.create(38, 38, false, Image.FORMAT_RGBA8)
	var R := func(x: int, y: int, w: int, h: int, c: String) -> void: PixelUi._rect(g, x, y, w, h, Color(c))
	match kind:
		"day":  # 木架上的日曆，今天幾號寫在上面（文字另外疊）
			R.call(6, 34, 4, 3, "#7d5233")
			R.call(28, 34, 4, 3, "#7d5233")
			R.call(5, 7, 28, 28, "#fffaf0")
			R.call(5, 7, 28, 8, "#e5484d")
			R.call(5, 7, 28, 1, "#f79a94")
			R.call(5, 33, 28, 2, "#d9c9a6")
			R.call(29, 29, 4, 4, "#e6d8b8")
			for x: int in [11, 24]:
				R.call(x, 3, 3, 8, "#8a919c")
				R.call(x, 3, 1, 8, "#d3dae2")
		"lantern":  # 提燈：金屬架、暖光玻璃
			PixelUi._disc(g, 19, 9, 8.0, Color("#5f6672"))
			for y in range(1, 17):
				for x in 38:
					if Vector2(x + 0.5 - 19, y + 0.5 - 9).length() <= 6.0:
						g.set_pixel(x, y, Color(0, 0, 0, 0))
			R.call(12, 9, 14, 4, "#4d5a78")
			R.call(14, 7, 10, 2, "#6d7da3")
			R.call(10, 13, 18, 18, "#ffe08a")
			R.call(14, 16, 10, 13, "#fff6cf")
			R.call(17, 19, 4, 9, "#f39a4c")
			R.call(18, 22, 2, 6, "#ffe066")
			for x: int in [10, 27]:
				R.call(x, 13, 1, 18, "#4d5a78")
			R.call(8, 31, 22, 5, "#4d5a78")
			R.call(9, 31, 20, 1, "#8b9cc4")
		"compass":
			PixelUi._disc(g, 19, 21, 15.5, Color("#c9962a"))
			PixelUi._disc(g, 18, 20, 14.0, Color("#f5c84c"))
			PixelUi._disc(g, 19, 21, 11.5, Color("#fffaf0"))
			R.call(16, 2, 6, 5, "#c9962a")
			for p: Array in [[18, 11], [18, 29], [9, 20], [27, 20]]:
				R.call(int(p[0]), int(p[1]), 2, 2, "#8a5a34")
			PixelUi._poly(g, PackedVector2Array([Vector2(26, 13), Vector2(21, 23), Vector2(17, 19)]), Color("#e5484d"))
			PixelUi._poly(g, PackedVector2Array([Vector2(12, 29), Vector2(17, 19), Vector2(21, 23)]), Color("#5b7fae"))
		"bag":
			R.call(14, 1, 10, 3, "#6e4529")
			R.call(14, 3, 2, 4, "#6e4529")
			R.call(22, 3, 2, 4, "#6e4529")
			PixelUi._disc(g, 19, 14, 11.5, Color("#4f9a5c"))
			R.call(8, 13, 23, 22, "#4f9a5c")
			R.call(10, 7, 3, 24, "#7cc083")
			R.call(27, 12, 4, 23, "#3a7a47")
			R.call(8, 16, 23, 2, "#2f6039")
			R.call(3, 20, 5, 13, "#3a7a47")
			R.call(31, 20, 4, 13, "#2f6039")
			R.call(12, 22, 15, 11, "#e0a04c")
			R.call(12, 22, 15, 3, "#f3c070")
			R.call(18, 24, 3, 4, "#7d5233")
			for x: int in [13, 24]:
				R.call(x, 12, 3, 9, "#a8703f")
				R.call(x, 17, 3, 2, "#f5c84c")
		_:
			_thing(g, kind, 19, 37)
	if kind != "flag" and kind != "ribbon":
		PixelUi._outline(g)
	img.blend_rect(g, Rect2i(0, 0, 38, 38), Vector2i(cx - 19, foot - 37))


# ================= A：營地延伸到底 =================

func _paint_camp(img: Image, view: Control, next: int, items: Array) -> void:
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
	var here := img.get_pixel(2, 2)
	var bare := img.duplicate() as Image
	_paint_sign(img, next, snowy, ground.darkened(0.16))
	if items.is_empty():
		_paint_goal(img, 116 + _oy * 2, here.darkened(0.16))
	else:
		_paint_items(img, items, 116 + _oy * 2, here.darkened(0.16))
	if _dark:
		_dim(img, bare)


## 木牌：一整片帶樹皮的原木板，圖直接刻在上面；下面用繩子吊一塊漆成橘色的箭頭木片（＝繼續）
const SIGN_X := 19
const SIGN_W := 142
const ARROW_X := 60
const ARROW_W := 94


func _paint_sign(img: Image, next: int, snowy: bool, shade: Color) -> void:
	var y0 := 4 + _oy
	var x0 := (W - 180) / 2
	for px: int in [x0 + 31, x0 + 142]:
		for dx in range(-7, 9):
			_px(img, px + 3 + dx, y0 + 69, shade)
			_px(img, px + 3 + dx, y0 + 70, shade)
		Wood.post(img, px, y0 - 3, 72, px, Color(0, 0, 0, 0))
		for k in 3:  # 柱腳壓著石頭
			Road._stone(img, px - 2 + k * 5, y0 + 70 + k % 2, 2 if k == 1 else 1, snowy)
	_slab(img, x0 + SIGN_X, y0 + 3, SIGN_W, 39, 4, false)
	# 繩子
	for rx: int in [x0 + ARROW_X + 10, x0 + ARROW_X + ARROW_W - 20]:
		for y in range(y0 + 38, y0 + 50):
			_px(img, rx - 1, y, INK)
			_px(img, rx, y, Color("#e8d3a0") if y % 3 else Color("#b8935a"))
			_px(img, rx + 1, y, Color("#c9a86c") if y % 3 != 1 else Color("#8f6c3c"))
			_px(img, rx + 2, y, INK)
		_disc(img, rx + 0.5, y0 + 38.0, 2.6, INK)
		_disc(img, rx + 0.5, y0 + 38.0, 1.6, Color("#e8d3a0"))
	_slab(img, x0 + ARROW_X, y0 + 47, ARROW_W, 21, 9, true)
	for px: int in [x0 + 34, x0 + 145]:  # 釘子
		for ny: int in [y0 + 10, y0 + 33]:
			_r(img, px - 1, ny - 1, 4, 4, Color("#8a5a34"))
			_r(img, px, ny, 2, 2, Color("#c9d0d8"))
			_px(img, px + 1, ny + 1, Color("#5f6672"))
	_carve(img, next, x0 + SIGN_X + 25, y0 + 8, 28)
	if snowy:
		_snow_cap(img, x0 + SIGN_X, SIGN_W, y0)
		_snow_cap(img, x0 + ARROW_X, ARROW_W - 9, y0 + 44)


## 一片原木板。木紋是一條條長線，遇到樹節會繞過去；上下緣留著樹皮。arrow：右端削成箭頭、漆橘色
static func _slab(img: Image, x0: int, y0: int, w: int, h: int, s: int, arrow: bool) -> void:
	var face := Color("#dba56a")
	var line := Color("#c18a50")
	var deep := Color("#a87240")
	var hi := Color("#eec48e")
	if arrow:
		face = Color("#e8823a")
		line = Color("#d26d2b")
		deep = Color("#b85a22")
		hi = Color("#f7a862")
	var cells := {}
	var knots := [[w * 0.93, h * 0.62], [w * 0.52, h * 0.86]] if not arrow else [[w * 0.09, h * 0.5]]
	for x in w:
		var top := roundi((Road.noise(x * 0.07, s) - 0.3) * 4.0)
		var bot := h - 1 - roundi((Road.noise(x * 0.06, s + 20.0) - 0.3) * 4.0)
		if arrow:
			top = roundi(Road.noise(x * 0.12, s) * 1.6)
			bot = h - 1 - roundi(Road.noise(x * 0.1, s + 20.0) * 1.6)
			var tip := x - (w - h / 2 - 2)
			if tip > 0:
				top += tip
				bot -= tip
		for y in range(maxi(0, top), bot + 1):
			# 兩端鋸得不平
			var edge := minf(x, w - 1 - x if not arrow else 99) - Road.noise(y * 0.35, s + (3.0 if x < w / 2 else 13.0)) * 3.0
			if edge < 0.0:
				continue
			var g := float(y)
			var near := 99.0
			for k: Array in knots:
				var dx := (x - float(k[0])) / 9.0
				var dy := y - float(k[1])
				g += signf(dy) * 3.4 * exp(-dx * dx) * exp(-absf(dy) / 9.0)
				near = minf(near, Vector2((x - float(k[0])) * 0.62, dy).length())
			g += (Road.noise(x * 0.035, s + y * 0.02) - 0.5) * 5.0
			var f := fposmod(g, 4.0)
			var c := face
			if f < 1.0 and Road.noise(x * 0.09 + s, floorf(g / 4.0) * 3.7) > 0.34:
				c = line
			elif f >= 2.0 and f < 3.0 and Road.noise(x * 0.07 + s + 50.0, floorf(g / 4.0) * 5.1) > 0.68:
				c = hi
			if near < 1.3:
				c = Color("#6e4529") if not arrow else deep.darkened(0.3)
			elif near < 2.5:
				c = deep
			if y - top < 1:
				c = hi if arrow else Color("#a8764a")
			elif y - top < 2:
				c = hi
			elif bot - y < (2 if arrow else 3):
				c = deep if arrow or bot - y == 2 else Color("#7d5233")
			elif edge < 1.0:
				c = hi if x < w / 2 else deep
			cells[Vector2i(x0 + x, y0 + y)] = c
	# 板子在地上／柱子上的影子邊
	for p: Vector2i in cells:
		if not cells.has(p + Vector2i(0, 1)):
			_px(img, p.x, p.y + 2, Color(0.23, 0.14, 0.08, 0.28))
	Wood._flush(img, cells, true)


## 上緣積雪：厚薄不一，往下垂幾格
static func _snow_cap(img: Image, x0: int, w: int, y0: int) -> void:
	for x in range(2, w - 2):
		var n := Road.noise(x * 0.11 + x0, 3.0)
		if n < 0.24:
			continue
		var y := y0
		while y < y0 + 12 and img.get_pixel(clampi(x0 + x, 0, img.get_width() - 1), y) != INK:
			y += 1
		var deep := 1 + roundi(n * 3.0)
		_px(img, x0 + x, y - 1, Color("#ffffff"))
		for k in deep:
			_px(img, x0 + x, y + k, Color("#ffffff") if k < deep - 1 else Color("#cfdde8"))


## 這一關的圖：直接刻進木板（凹下去，上緣暗、下緣亮），沒有框
func _carve(img: Image, next: int, x: int, y: int, s: int) -> void:
	var lv: Dictionary = LevelLib.load_level("a", next if next > 0 else 1)
	if not lv.has("picture"):
		return
	var rows: Array = lv["picture"]["rows"]
	var cols := String(rows[0]).length()
	var u: int = maxi(1, s / maxi(cols, rows.size()))
	var ox := x + (s - cols * u) / 2
	var oy := y + (s - rows.size() * u) / 2
	var on := func(a: int, b: int) -> bool:
		return b >= 0 and b < rows.size() * u and a >= 0 and a < cols * u and not (String(rows[b / u])[a / u] in [".", " "])
	for b in range(0, rows.size() * u + 1):
		for a in range(-1, cols * u + 1):
			if on.call(a, b):
				var c := Color("#8f5c34")
				if not on.call(a, b - 1) or not on.call(a - 1, b):
					c = Color("#5e3820")
				elif (a / u + b / u) % 2 == 0:
					c = Color("#99653a")
				_px(img, ox + a, oy + b, c)
			elif on.call(a, b - 1) or on.call(a - 1, b):
				_px(img, ox + a, oy + b, Color("#f6d3a0"))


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


# ================= B：露營木桌 =================

func _paint_table(img: Image, next: int, n: int, items: Array) -> void:
	var base := Color("#9a6238") if not _dark else Color("#6f4730")
	var rng := RandomNumberGenerator.new()
	rng.seed = 12
	var y := 0
	while y < H:  # 橫的桌板：每塊顏色差一點，有木紋、節、釘子
		var c := base.lightened(rng.randf_range(0.0, 0.07)) if rng.randf() < 0.5 else base.darkened(rng.randf_range(0.0, 0.06))
		_r(img, 0, y, W, 24, c)
		_r(img, 0, y, W, 1, c.lightened(0.16))
		_r(img, 0, y + 22, W, 1, c.darkened(0.2))
		_r(img, 0, y + 23, W, 1, c.darkened(0.45))
		for k in 13:
			_r(img, rng.randi_range(0, W - 10), y + rng.randi_range(3, 20), rng.randi_range(8, 30), 1, c.darkened(0.1))
		var kx := rng.randi_range(20, W - 20)
		_r(img, kx - 3, y + 11, 7, 3, c.darkened(0.24))
		_r(img, kx - 1, y + 12, 3, 1, c.darkened(0.4))
		for nx: int in [4, W - 6]:
			_r(img, nx, y + 11, 2, 2, c.darkened(0.5))
		y += 24
	_r(img, 0, 0, W, 3, base.darkened(0.4))
	_map(img, 7, 5 + _oy, W - 14, 64, next, n)
	_paint_items(img, items, 117 + _oy * 2, base.darkened(0.32))


## 攤開的地圖：草地、湖、樹、走過的腳印路，紅旗插在現在這一關
func _map(img: Image, x0: int, y0: int, w: int, h: int, next: int, n: int) -> void:
	_r(img, x0 + 2, y0 + 4, w, h, Color(0.2, 0.1, 0.04).lerp(Color("#9a6238"), 0.35))
	var land := Color("#a9cf7c")
	for x in w:
		var fold := x * 4 / w
		var wob: int = [0, 1, 0, 1][fold]
		_r(img, x0 + x, y0 + wob - 1, 1, h + 2, INK)
		var c := land if fold % 2 == 0 else land.darkened(0.07)
		_r(img, x0 + x, y0 + wob, 1, h, Color("#fbeecb"))
		if x > 2 and x < w - 3:
			_r(img, x0 + x, y0 + wob + 3, 1, h - 6, c)
		if x > 0 and x % (w / 4) == 0:
			_r(img, x0 + x, y0 + wob, 1, h, c.darkened(0.2))
	_r(img, x0 - 1, y0, 1, h, INK)
	_r(img, x0 + w, y0 + 1, 1, h, INK)
	# 湖和小山
	for d: Array in [[128, 20, 15.0], [142, 17, 12.0], [114, 23, 8.0]]:
		_disc(img, x0 + int(d[0]), y0 + int(d[1]) , float(d[2]) * 0.8 + 1.0, Color("#fbeecb"))
	for d: Array in [[128, 20, 15.0], [142, 17, 12.0], [114, 23, 8.0]]:
		_disc(img, x0 + int(d[0]), y0 + int(d[1]), float(d[2]) * 0.8, Color("#6bb3dc"))
	for p: Array in [[118, 20], [130, 15], [138, 22], [126, 26]]:
		_r(img, x0 + int(p[0]), y0 + int(p[1]), 5, 1, Color("#b9e0f3"))
	for p: Array in [[100, 13], [92, 17], [96, 34], [14, 34], [22, 37]]:
		_pine_s(img, x0 + int(p[0]), y0 + int(p[1]))
	# 路：最近三關走過（金點），現在這關插紅旗，後面三關是空圈
	var pts := [Vector2(11, 47), Vector2(28, 54), Vector2(46, 48), Vector2(64, 52), Vector2(82, 54), Vector2(97, 46)]
	for i in pts.size() - 1:
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[i + 1]
		for k in range(1, 6):
			var p := a.lerp(b, k / 6.0)
			_r(img, x0 + int(p.x), y0 + int(p.y), 2, 2, Color("#8a5a34") if i < 3 else Color("#f6ecc6"))
	for i in pts.size():
		var p := Vector2(x0, y0) + pts[i] as Vector2
		var lv := next - 3 + i
		if lv < 1 or lv > n or i == 3:
			continue
		_disc(img, p.x, p.y, 4.6, INK)
		_disc(img, p.x, p.y, 3.4, Color("#f5c84c") if i < 3 else Color("#fbeecb"))
	var f: Vector2 = Vector2(x0, y0) + pts[3]
	_disc(img, f.x, f.y, 6.0, INK)
	_disc(img, f.x, f.y, 4.8, Color("#e8823a"))
	_r(img, int(f.x) - 1, int(f.y) - 20, 3, 21, INK)
	_r(img, int(f.x), int(f.y) - 19, 1, 19, Color("#d9a066"))
	_r(img, int(f.x) + 1, int(f.y) - 20, 14, 11, INK)
	_r(img, int(f.x) + 2, int(f.y) - 19, 12, 9, Color("#e5484d"))
	_r(img, int(f.x) + 2, int(f.y) - 19, 12, 2, Color("#f79a94"))


static func _pine_s(img: Image, x: int, y: int) -> void:
	for k in 8:
		var hw := k % 4 + k / 4
		_r(img, x - hw, y - 9 + k, hw * 2 + 1, 1, Color("#4e9a4a") if k % 4 else Color("#7cc36a"))
	_r(img, x, y - 1, 1, 2, Color("#6e4529"))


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
	var y0 := 8 + _oy
	if look == "a":
		var x0 := (W - 180) / 2
		y0 = 4 + _oy
		_hot(x0 + SIGN_X, y0 + 2, SIGN_W, 42, to_map)
		_text(title, 48, x0 + 82, y0 + 7, 60, "ink", true)
		_text("%d / %d" % [cleared, n], 24, x0 + 83, y0 + 25, 50, "ink", true)
		_hot(x0 + ARROW_X, y0 + 46, ARROW_W, 24, go)
		var w := _text(word, 40, x0 + ARROW_X + 12, y0 + 51, ARROW_W - 30, "light")
		w.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	else:
		_hot(7, y0 - 3, W - 14, 64, to_map)
		_text(title, 48, 13, y0, 76, "dark", true)
		_text("%d / %d" % [cleared, n], 22, 14, y0 + 16, 50, "dark", true)
		_go(W - 64, y0 + 32, 52, 25, word, go)


## 主要按鍵：一塊橘色的大方塊，跟關卡裡的方塊同一種
func _go(x: float, y: float, w: float, h: float, word: String, cb: Callable) -> void:
	var b := Button.new()
	b.text = word
	b.add_theme_font_size_override("font_size", 38)
	PixelUi.key(b, Color("#e8823a"))
	for s in ["font_color", "font_hover_color", "font_pressed_color"]:
		b.add_theme_color_override(s, Color.WHITE)
	b.pressed.connect(cb)
	Ui._add_press_feel(b)
	_put(b, x, y, w, h)
	Ui.fit_button(b, 20)


func _labels(items: Array) -> void:
	var mode := "light" if look == "b" or _dark else "dark"
	var foot := (117 if look == "b" else 116) + _oy * 2
	var xs := _spots(items.size())
	var cw := minf(48.0, float(W) / maxi(1, items.size()))
	for i in items.size():
		var it: Array = items[i]
		var y: int = foot + (0 if look == "b" else [0, 3, 1, 3, 0][i % 5])
		var h := _hot(xs[i] - cw * 0.5, y - 38, cw, 50, it[2])
		if not m._guide_dot(h, String(it[4])) and bool(it[3]):
			m._add_badge(h)
		if String(it[0]) == "day":
			var d := _text(str(int(load("res://scripts/core/dates.gd").today_utc().substr(8))), 44, xs[i] - 14, y - 23, 28, "ink")
			d.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		_text(String(it[1]), 24, xs[i] - cw * 0.5 + 0.5, foot + 4, cw - 1, mode)
	if items.is_empty():
		var nx := Unlocks.next_locked(SaveData.store)
		if not nx.is_empty():
			var l := _text(TranslationServer.translate("再過 %d 關解鎖「%s」") % [int(nx[1]) - Unlocks.cleared_count(SaveData.store), TranslationServer.translate(String(Unlocks.NAMES.get(String(nx[0]), nx[0])))], 24, 6, foot + 3, W - 12, mode)
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
