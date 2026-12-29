extends "res://scripts/ui/outing_scene.gd"
## 大陸地圖的滿版場景（2026-12-29）：整個畫面是一張海圖，上下拖動看大陸，第 1 區在最南邊。
## 原本是米色底中間一塊粗格子地圖。區域開放、進度、獎勵的規則仍在 world_map.gd（非像素風也還是用它畫）。
## 之後在 themes.gd 加新主題，地圖會自己變長；沒有專屬地景的主題先畫成樹林，寫在 _scenery 裡補。

const WorldMap = preload("res://scripts/ui/world_map.gd")
const Themes = preload("res://scripts/core/themes.gd")
const ChapterBoss = preload("res://scripts/core/chapter_boss.gd")

const BAND := 112      # 一區多高（格）
const SOUTH := 154     # 第 1 區中心離地圖最下面多遠（下面放市集小島和木牌）
const PLATE := Vector2(54, 21)
const SEA := Color("#6fb9dc")
const SOIL := {"town": "#a7cc72", "garden": "#8dc466", "harbor": "#ecd79c", "lake": "#a3c6a0", "castle": "#8478ba"}
const MIST := Color("#dde6ee")

static var _maps := {}

var mode := "a"
var rule: Control        # world_map.gd：只拿來問哪一區開了、過了幾關
var _mh := 0


func show_map(a_mode: String, total: int) -> void:
	mode = a_mode
	rule = WorldMap.new()
	rule.mode = mode
	rule.visible = false
	_measure()
	var top := _start("map", _tr("大陸地圖"), m.show_main, func(img: Image) -> void: img.fill(SEA), _help("map"))
	_view.add_child(rule)  # 換頁時跟著消失
	_mh = _top_y() + 56 + 94 + (rule.regions() - 1) * BAND + SOUTH
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	sc.set_meta("map", true)
	_put(sc, 0, 0, W, H)
	_view.move_child(sc, 1)
	var bank := TextureRect.new()  # 標題和難度牌後面的雲：名牌捲上去時不會從木牌的縫裡露出來
	bank.texture = _bank(top + 24)
	bank.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bank.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bank.mouse_filter = Control.MOUSE_FILTER_STOP
	_put(bank, 0, 0, W, top + 30)
	_view.move_child(bank, 2)
	_modes_row(top + 1, total)
	_tally()
	var page_view := _view
	var land := Control.new()
	land.custom_minimum_size = Vector2(W, _mh) * U
	land.mouse_filter = Control.MOUSE_FILTER_PASS
	sc.add_child(land)
	var tr := TextureRect.new()
	tr.texture = _map_tex()
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.size = land.custom_minimum_size
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	land.add_child(tr)
	_view = land
	var cur: int = Themes.of_level(rule.next_level())
	for t: int in rule.regions():
		if rule.region_total(t) > 0:
			_region(t, t == cur)
	var f := _center(rule.regions())
	_plate(f, _tr("新區域製作中"), _tr("敬請期待"), "off", Callable()).mouse_filter = Control.MOUSE_FILTER_IGNORE
	if mode == "a":
		_market_plate()
	_view = page_view
	var to := int((_center(mini(cur, rule.regions() - 1)).y + 10) * U - m.size.y * 0.52)
	sc.sort_children.connect(func() -> void: sc.set_deferred("scroll_vertical", maxi(0, to)), CONNECT_ONE_SHOT)


## 第 t 區名牌上面那一點（建築物的腳邊）；t = 區數是最北邊製作中的小島
func _center(t: int) -> Vector2i:
	var n: int = rule.regions()
	if t >= n:
		return Vector2i(W / 2 + (14 if n % 2 else -14), _mh - SOUTH - (n - 1) * BAND - 94)
	return Vector2i(W / 2 + (-12 if t % 2 == 0 else 12), _mh - SOUTH - t * BAND)


func _market_at() -> Vector2i:
	return Vector2i(W / 2 + 46, _mh - 56)


func _region(t: int, cur: bool) -> void:
	var info: Dictionary = Themes.info(t)
	var c := _center(t)
	var open: bool = rule.region_open(t)
	var done: bool = rule.region_done(t)
	var sub: String = _tr("第 %d 關開放") % Themes.first_level(t) if not open else _tr("全區完成！") if done else "%d / %d" % [rule.region_got(t), rule.region_total(t)]
	var b := _plate(c, _tr(String(info["name"])), sub, "off" if not open else "now" if cur and not done else "wood", func() -> void:
		if open:
			m._map_region = t
			m.show_map()
		else:
			Ui.toast(m, _tr("打倒前一區的頭目，就能走到「%s」") % _tr(String(info["name"])), 2.0))
	b.set_meta("region", t)
	if done:
		var star: Control = PageDeco._icon("star", 48.0)
		star.position = Vector2(PLATE.x * U - 36, -20)
		b.add_child(star)
	if open and mode == "a":  # 打倒的頭目站在名牌前面
		var beaten := []
		for lv in range(Themes.first_level(t), Themes.last_level(t) + 1):
			if ChapterBoss.is_boss("a", lv) and SaveData.is_cleared("a", lv):
				beaten.append(String(ChapterBoss.of("a", lv)["kind"]))
		for k in beaten.size():
			_animal(beaten[k], c.x + (k - (beaten.size() - 1) * 0.5) * 25, c.y + 46, 4.0, -1.0 if k * 2 >= beaten.size() else 1.0)
	if cur and not done:
		_person(c.x - PLATE.x * 0.5 - 11, c.y + 24)


func _market_plate() -> void:
	var open: bool = Unlocks.is_open(SaveData.store, "market")
	var need: int = Unlocks.need("market")
	var b := _plate(_market_at(), _tr("市集小鎮"), _tr("買賣") if open else _tr("第 %d 關開放") % need, "wood" if open else "off", func() -> void:
		if open:
			m.adventure.show_market()
		else:
			Ui.toast(m, _tr("通過主線第 %d 關就會解鎖「%s」！") % [need, _tr("市集")], 2.0))
	b.set_meta("market", true)


## 立在地上的木牌：wood 走過的區、now 正在打的區（橘色）、off 還沒開放
func _plate(at: Vector2i, title: String, sub: String, kind: String, cb: Callable) -> Button:
	var b := Button.new()
	PixelUi.key(b, {"wood": PixelUi.WOOD, "now": Ui.ACCENT, "off": Color("#8b95a0")}[kind], "wood")
	if cb.is_valid():
		b.pressed.connect(cb)
	b.mouse_filter = Control.MOUSE_FILTER_PASS  # 從名牌上開始拖也能捲動
	_put(b, at.x - PLATE.x * 0.5, at.y + 4, PLATE.x, PLATE.y)
	_two_lines(b, title, sub, true, 24)
	var l: Label = b.get_child(-1).get_child(-1)
	l.add_theme_font_size_override("font_size", 24)
	Ui._add_press_feel(b)
	return b


## 難度：兩塊木牌，選中的是橘色
func _modes_row(y: int, total: int) -> void:
	var w := 60
	for i in m.MODES.size():
		var id: String = m.MODES[i][0]
		var open: bool = SaveData.mode_unlocked(id, total) and LevelLib.count(id) > 0
		var b := Ui.button(_tr(String(m.MODES[i][1])), Vector2.ZERO, Ui.ACCENT if id == mode else PixelUi.WOOD if open else Color("#8b95a0"))
		PixelUi.key(b, Ui.ACCENT if id == mode else PixelUi.WOOD if open else Color("#8b95a0"), "wood")
		b.add_theme_font_size_override("font_size", 24)
		if not open:
			b.icon = PixelUi.icon_scaled("lock", 24)
		b.pressed.connect(m._map_tab.bind(id))
		b.set_meta("tab", id)
		_put(b, W / 2 - w - 3 + i * (w + 6), y, w, 17)
		Ui.fit_button(b, 13, true)


## 最下面的木板：過了幾關、幾顆星、總分
func _tally() -> void:
	var n := LevelLib.count(mode)
	var got := 0
	for lv in range(1, n + 1):
		got += int(SaveData.is_cleared(mode, lv))
	var y := _bottom() - 21
	var wood := Image.create(W, 20, false, Image.FORMAT_RGBA8)
	_slab(wood, 5, 1, W - 10, 18, false)
	var board := TextureRect.new()
	board.texture = ImageTexture.create_from_image(wood)
	board.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	board.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	board.mouse_filter = Control.MOUSE_FILTER_STOP
	_put(board, 0, y, W, 20)
	var w := (W - 16) / 3.0
	_chip(8, y + 4, w, "map", "%d / %d" % [got, n], INK, 36.0)
	_chip(8 + w, y + 4, w, "star", "%d / %d" % [SaveData.total_stars(mode), n * 3], INK, 36.0)
	_text(_tr("%s 分") % Scoring.comma(SaveData.store.total_score()), 24, 8 + w * 2, y + 6, w - 4, "ink")


# ================= 畫地圖 =================

## 一格一個像素的整張地圖；開放的區不同就重畫，最多留兩張（簡單、困難）
func _map_tex() -> ImageTexture:
	var opens := ""
	for t: int in rule.regions():
		opens += str(int(rule.region_open(t)))
	var key := "%s|%s|%d|%d" % ["a" if mode == "a" else "h", opens, W, _mh]
	if not _maps.has(key):
		if _maps.size() > 1:
			_maps.clear()
		var img := Image.create(W, _mh, false, Image.FORMAT_RGBA8)
		_paint_map(img)
		_maps[key] = ImageTexture.create_from_image(img)
	return _maps[key]


## 標題後面的雲
func _bank(h: int) -> ImageTexture:
	var img := Image.create(W, h + 6, false, Image.FORMAT_RGBA8)
	_r(img, 0, 0, W, h - 6, Color("#f4f9fc"))
	for k in 2:  # 先畫陰影那層，再畫白的
		var c: Color = [Color("#b9d5e4"), Color("#f4f9fc")][k]
		for i in 13:
			_disc(img, i * W / 12.0, h - 8 - k * 3 + [0, 4, 1, 5, 2][i % 5], 9.0, c)
	return ImageTexture.create_from_image(img)


## 每一列的陸地左右邊：中心左右擺，兩區之間收窄，頭尾收圓
func _coast(y0: int, y1: int) -> Dictionary:
	var out := {}
	for y in range(y0, y1):
		var t := (float(_mh - SOUTH) - y) / BAND
		var mid := W * 0.5 - cos(t * PI) * 9.0
		var half := W * 0.43 - 9.0 * (0.5 - 0.5 * cos(t * TAU))
		var tip := minf(minf(y - y0, y1 - 1 - y) / 34.0, 1.0)
		half *= sqrt(1.0 - (1.0 - tip) * (1.0 - tip))
		var l := mid - half + sin(y * 0.11) * 3.0 + sin(y * 0.29 + 2.0) * 1.6
		var r := mid + half + sin(y * 0.09 + 1.0) * 3.0 + sin(y * 0.33) * 1.6
		if r - l > 6.0:
			out[y] = Vector2i(roundi(l), roundi(r))
	return out


func _paint_map(img: Image) -> void:
	img.fill(SEA)
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261229
	for i in _mh * W / 210:  # 海面的小波紋
		var x := rng.randi_range(0, W - 8)
		var y := rng.randi_range(0, _mh - 4)
		var c := SEA.lightened(0.28) if i % 3 == 0 else SEA.darkened(0.09)
		_r(img, x, y, 4, 1, c)
		_r(img, x + 3, y + 1, 3, 1, c)
	var n: int = rule.regions()
	var north := _center(n - 1).y - 62
	var south := _center(0).y + 54
	var coast := _coast(north, south)
	# 淺水、浪花、沙灘
	for y: int in coast:
		var s: Vector2i = coast[y]
		_r(img, s.x - 9, y + 3, s.y - s.x + 19, 1, SEA.lightened(0.16))
	for y: int in coast:
		var s: Vector2i = coast[y]
		_r(img, s.x - 4, y + 6, s.y - s.x + 9, 1, Color("#d9f1f8"))
	for y: int in coast:
		var s: Vector2i = coast[y]
		_r(img, s.x - 2, y + 4, s.y - s.x + 5, 1, Color("#b98f5a"))
	for y: int in coast:
		var s: Vector2i = coast[y]
		_r(img, s.x - 2, y, s.y - s.x + 5, 1, Color("#f3dfa6"))
	for y: int in coast:
		var s: Vector2i = coast[y]
		if coast.has(y + 3) and coast.has(y - 2):
			_soil(img, s.x + 2, s.y - 2, y)
	for i in (south - north) * W / 14:  # 草色深淺的碎點
		var y := rng.randi_range(north + 3, south - 4)
		if coast.has(y):
			var s: Vector2i = coast[y]
			var x := rng.randi_range(s.x + 4, maxi(s.x + 5, s.y - 5))
			var c := img.get_pixel(x, y)
			_px(img, x, y, c.lightened(0.16) if i % 3 == 0 else c.darkened(0.07))
	# 路：沿著各區名牌往北走
	var pts := [Vector2(W * 0.5 + 40, south - 10)]
	for t in n:
		var c := _center(t)
		var side := 1 if t % 2 == 0 else -1
		pts.append(Vector2(c.x, c.y + 15))
		if t < n - 1:
			pts.append(Vector2(c.x + side * 50, c.y - 14))
			pts.append(Vector2(W * 0.5 + side * 24, c.y - BAND * 0.5))
	_long_road(img, pts, 5.0, 5.0, Color("#e6c993"))
	for t in range(n - 1, -1, -1):
		_scenery(img, String(Themes.info(t)["id"]), _center(t), t, rng)
	# 名牌的木樁
	for t in n:
		_posts(img, _center(t))
	# 沒開放的區：罩一層霧，看得到隱約的輪廓
	var mist_to := -1
	for t in n:
		if not rule.region_open(t):
			mist_to = _edge(t - 1)
			break
	if mist_to > 0:
		var fog := Image.create(W, mist_to, false, Image.FORMAT_RGBA8)
		fog.fill(Color(MIST, 0.68))
		img.blend_rect(fog, Rect2i(0, 0, W, mist_to), Vector2i.ZERO)
		for i in 9:
			_puff(img, i * W / 8, mist_to + [0, 3, -2, 4, 1][i % 5], 13 + i % 3 * 2)
		for t in n:
			if not rule.region_open(t):
				var c := _center(t)
				for q: Array in [[-66, -34, 11], [58, -22, 12], [-52, 34, 10], [66, 40, 11]]:
					_puff(img, c.x + int(q[0]), c.y + int(q[1]), int(q[2]))
	# 最北邊製作中的小島：只看得到雲
	var f := _center(n)
	for q: Array in [[-24, -4, 11], [22, -2, 12], [0, -11, 15], [-9, 0, 12], [12, 1, 11]]:
		_puff(img, f.x + int(q[0]), f.y + int(q[1]), int(q[2]))
	_posts(img, f)
	_sea_things(img, south)
	if mode == "a":
		_market_isle(img)
	else:
		PS.put(img, "fishing_boat", W / 2 + 44, south + 50, false, INK)


## 第 t 區北邊的分界（t = -1 是最南端）
func _edge(t: int) -> int:
	return _center(maxi(t, 0)).y - BAND / 2 - 4 if t >= 0 else _mh


## 一列地面：整段同一區就一次畫完，只有兩區交界那幾列才一格一格算
func _soil(img: Image, x0: int, x1: int, y: int) -> void:
	var at := (_center(0).y + BAND * 0.5 - 4.0 - y) / BAND
	var a := _soil_of(at + 6.0 / BAND)
	if a == _soil_of(at - 6.0 / BAND):
		_r(img, x0, y, x1 - x0 + 1, 1, a)
		return
	for x in range(x0, x1 + 1):
		_px(img, x, y, _soil_of(at - (sin(x * 0.07) * 4.0 + sin(x * 0.19 + 1.0) * 2.0) / BAND))


func _soil_of(at: float) -> Color:
	var t := clampi(floori(at), 0, rule.regions() - 1)
	return Color(String(SOIL.get(String(Themes.info(t)["id"]), "#a7cc72")))


static func _posts(img: Image, at: Vector2i) -> void:
	for dx: int in [-17, 13]:
		_box(img, at.x + dx, at.y + 22, 5, 9, Color("#8a5c38"))


## 一團雲：先畫下緣的陰影
static func _puff(img: Image, x: int, y: int, r: int) -> void:
	for k in 2:
		var c: Color = [Color("#c3d3df"), Color("#ffffff")][k]
		for q: Array in [[0.0, 0.0, 0.72], [-0.75, 0.22, 0.5], [0.78, 0.2, 0.52], [-0.35, -0.22, 0.5]]:
			_disc(img, x + r * float(q[0]), y + r * float(q[1]) + 2 - k * 2, r * float(q[2]), c)


## 每一區的地景。c = 名牌上緣中間；東西畫在 c 的上方，兩旁放樹
func _scenery(img: Image, id: String, c: Vector2i, t: int, rng: RandomNumberGenerator) -> void:
	match id:
		"town":
			_tree(img, "green", c.x - 4, c.y - 34)
			_cottage(img, c.x - 29, c.y - 20, 24, Color("#d1583f"), Color("#f4e6c8"))
			_cottage(img, c.x + 19, c.y - 25, 22, Color("#5b8fc0"), Color("#efe3cf"))
			_cottage(img, c.x - 4, c.y, 32, Color("#c8553d"), Color("#dca76b"), true)
			PS.put(img, "log_bench", c.x + 30, c.y + 1, false, INK)
			_tree(img, "green", c.x - 46, c.y + 1)
			for q: Array in [[-58, 24], [64, 30], [-44, 42]]:
				_bush(img, c.x + int(q[0]), c.y + int(q[1]), Color("#7fae55"), false)
		"garden":
			_tree(img, "green", c.x + 40, c.y - 26)
			_tree(img, "sakura", c.x - 40, c.y - 22)
			PS.put(img, "windmill", c.x + 4, c.y - 9, false, INK)
			for row in 3:
				for k in 6:
					_flower(img, c.x - 32 + k * 6 + row % 2 * 3, c.y - 9 + row * 5, Color(["#f48fb1", "#ffd257", "#ffffff"][row]))
			PS.put(img, "harvest_basket", c.x + 28, c.y + 1, false, INK)
			PS.put(img, "mushroom_small", c.x - 58, c.y + 12, false, INK)
			_tree(img, "green", c.x - 58, c.y + 38)
			for q: Array in [[52, 22], [44, 40]]:
				_bush(img, c.x + int(q[0]), c.y + int(q[1]), Color("#6da64c"), false)
		"harbor":
			_bay(img, c.x + 6, c.y - 18, 17)
			_lighthouse(img, c.x + 30, c.y - 4)
			_r(img, c.x - 22, c.y - 20, 34, 8, INK)  # 碼頭木板
			for k in 10:
				_r(img, c.x - 21 + k * 3 + k / 4, c.y - 19, 2, 6, Color("#c98d55") if k % 2 else Color("#b87c48"))
			PS.put(img, "fishing_boat", c.x - 38, c.y - 9, false, INK)
			PS.put(img, "crab", c.x + 14, c.y - 1, false, INK)
			_tree(img, "palm", c.x - 58, c.y + 28)
			_tree(img, "palm", c.x + 62, c.y + 34)
			PS.put(img, "starfish", c.x + 44, c.y + 20, false, INK)
		"lake":
			_mountain(img, c.x + 24, c.y - 56, c.y - 16, 32)
			_mountain(img, c.x - 22, c.y - 48, c.y - 16, 28)
			_pool(img, c.x, c.y - 9, 40, 10, Color("#5fa9d2"))
			PS.put(img, "rowboat", c.x + 6, c.y - 3, false, INK)
			for q: Array in [[-52, -8], [-60, 6], [54, -6], [62, 8], [-56, 40], [50, 42]]:
				_tree(img, "pine", c.x + int(q[0]), c.y + int(q[1]))
		"castle":
			_castle(img, c.x, c.y)
			for q: Array in [[-54, -4], [56, -2], [-60, 38], [52, 40]]:
				_pine(img, c.x + int(q[0]), c.y + int(q[1]), false)
			for q: Array in [[-50, -40], [44, -46], [-34, -54], [60, -30], [-62, 14], [64, 18]]:
				_spark(img, c.x + int(q[0]), c.y + int(q[1]))
		_:
			for q: Array in [[-34, -20], [30, -24], [-4, -30], [-18, -2], [18, 0], [-52, 10], [52, 14]]:
				_tree(img, "green", c.x + int(q[0]), c.y + int(q[1]))


static func _spark(img: Image, x: int, y: int) -> void:
	_r(img, x - 2, y, 5, 1, Color("#ffe9a0"))
	_r(img, x, y - 2, 1, 5, Color("#ffe9a0"))
	_px(img, x, y, Color("#ffffff"))


static func _flower(img: Image, x: int, y: int, c: Color) -> void:
	_r(img, x, y + 2, 1, 2, Color("#4f8f3f"))
	_r(img, x - 1, y, 3, 1, c)
	_r(img, x, y - 1, 1, 3, c)
	_px(img, x, y, Color("#f5b63c"))


## 海灣：從左邊的海岸凹進來，跟外面的海連在一起
static func _bay(img: Image, right: int, cy: int, ry: int) -> void:
	for k in 3:
		for y in range(-ry - 6 + k * 3, ry + 7 - k * 3):
			var hw := int(sqrt(maxf(0.0, 1.0 - pow(y / (ry + 6.0 - k * 3), 2.0))) * 40.0) - k * 3
			if hw > 0:
				var c: Color = [Color("#f3dfa6").darkened(0.12), Color("#d9f1f8"), SEA][k]
				var x1 := right - 40 + hw
				for x in range(0, x1 + 1):
					if k == 0:
						if x > x1 - 8:
							_px(img, x, cy + y, c)
					else:
						_px(img, x, cy + y, c if k == 2 or x > x1 - 8 else SEA)
	for q: Array in [[-50, -6], [-30, 8], [-62, 4], [-14, -9]]:
		_r(img, maxi(1, right + int(q[0])), cy + int(q[1]), 6, 1, SEA.lightened(0.3))


## 水池：深色邊、亮波紋
static func _pool(img: Image, cx: int, cy: int, rx: int, ry: int, c: Color) -> void:
	for k in 2:
		for y in range(-ry - 2 + k * 2, ry + 3 - k * 2):
			var hw := int(sqrt(maxf(0.0, 1.0 - pow(y / (ry + 2.0 - k * 2), 2.0))) * (rx + 2 - k * 2))
			_r(img, cx - hw, cy + y, hw * 2 + 1, 1, c if k == 1 else Color("#c3a06a"))
	for q: Array in [[-0.5, -0.3], [0.35, -0.5], [0.5, 0.35], [-0.2, 0.6]]:
		_r(img, cx + int(rx * float(q[0])), cy + int(ry * float(q[1])), 6, 1, c.lightened(0.4))


## 小房子：斜屋頂、門、亮著燈的窗；shop = 木工房（煙囪冒煙、門口掛鋸子招牌）
static func _cottage(img: Image, cx: int, foot: int, w: int, roof: Color, wall: Color, shop := false) -> void:
	var x0 := cx - w / 2
	var hh := 13 if shop else 11
	var rh := 12 if shop else 9
	_r(img, x0 - 2, foot, w + 5, 2, Color(0.2, 0.15, 0.05, 1).lerp(Color("#8fae60"), 0.7))
	if shop:
		_box(img, x0 + w - 9, foot - hh - rh - 4, 5, 9, Color("#a7a29a"))
		for q: Array in [[0, 6, 2], [1, 10, 2]]:
			_disc(img, x0 + w - 6 + int(q[0]), foot - hh - rh - int(q[1]) + 1, int(q[2]), Color("#ffffff"))
	_box(img, x0, foot - hh, w, hh, wall)
	_r(img, x0 + w - 4, foot - hh + 1, 3, hh - 2, wall.darkened(0.12))
	if shop:
		for y in range(foot - hh + 3, foot - 1, 3):
			_r(img, x0 + 1, y, w - 2, 1, wall.darkened(0.2))
	for y in rh:  # 屋頂：上窄下寬，一排瓦一條暗線
		var ex := 3 - (rh - 1 - y) * 6 / rh
		var a := x0 - ex
		var ww := w + ex * 2
		_r(img, a, foot - hh - rh + y + 1, ww, 1, INK)
		if y > 0 and y < rh - 1:
			_r(img, a + 1, foot - hh - rh + y + 1, ww - 2, 1, roof.lightened(0.18) if y < 3 else roof.darkened(0.16) if y % 3 == 0 else roof)
	_box(img, cx - 3, foot - 9, 7, 9, Color("#7a4b2a"))
	_px(img, cx + 1, foot - 5, Color("#f5c84c"))
	for wx: int in ([x0 + 3, x0 + w - 8] if w > 23 else [x0 + 2]):
		_box(img, wx, foot - 9, 5, 5, Color("#ffe48a"))


static func _lighthouse(img: Image, cx: int, foot: int) -> void:
	for y in 34:  # 塔身：紅白條，下寬上窄
		var hw := 4 + y / 11
		var c := Color("#e5484d") if (y / 7) % 2 else Color("#fffaf0")
		_r(img, cx - hw - 1, foot - 34 + y, hw * 2 + 3, 1, INK)
		_r(img, cx - hw, foot - 34 + y, hw * 2 + 1, 1, c)
		_r(img, cx + hw - 1, foot - 34 + y, 2, 1, c.darkened(0.14))
	_r(img, cx - 7, foot - 1, 15, 1, INK)
	_box(img, cx - 7, foot - 36, 15, 3, Color("#8a929e"))
	_box(img, cx - 4, foot - 43, 9, 8, Color("#ffe48a"))
	_r(img, cx - 1, foot - 42, 3, 6, Color("#fff8d8"))
	for y in 5:
		_r(img, cx - 1 - y, foot - 48 + y, 3 + y * 2, 1, INK)
		if y > 0 and y < 4:
			_r(img, cx - y, foot - 48 + y, 1 + y * 2, 1, Color("#c8553d"))
	_box(img, cx - 2, foot - 9, 5, 9, Color("#7a4b2a"))


static func _castle(img: Image, cx: int, foot: int) -> void:
	var stone := Color("#cfc6e6")
	for q: Array in [[-25, 34, 12], [14, 34, 12], [-10, 46, 21]]:  # 左塔、右塔、中間主樓：x、高、寬
		var x := cx + int(q[0])
		var h := int(q[1])
		var w := int(q[2])
		_box(img, x, foot - h + 12, w, h - 12, stone)
		_r(img, x + w - 4, foot - h + 13, 3, h - 14, stone.darkened(0.13))
		var rh := 15 if w > 12 else 12
		for y in rh:
			var hw := (w / 2 + 2) * y / (rh - 1)
			_r(img, x + w / 2 - hw, foot - h + 13 - rh + y, hw * 2 + 1, 1, INK)
			if hw > 1:
				_r(img, x + w / 2 - hw + 1, foot - h + 13 - rh + y, hw * 2 - 1, 1, Color("#6a4fa0") if y % 4 else Color("#543c86"))
				_r(img, x + w / 2 - hw + 1, foot - h + 13 - rh + y, 1, 1, Color("#9a80cc"))
		_r(img, x + w / 2, foot - h + 13 - rh - 6, 1, 7, INK)
		_r(img, x + w / 2 + 1, foot - h + 13 - rh - 6, 5, 3, Color("#f5c84c"))
		_box(img, x + w / 2 - 2, foot - h + 17, 5, 7, Color("#ffe48a"))
	_box(img, cx - 25, foot - 13, 51, 13, stone.darkened(0.05))  # 城牆
	for k in 9:
		_box(img, cx - 25 + k * 6, foot - 16, 4, 5, stone.darkened(0.05))
	for q: Array in [[-20, -8], [-14, -4], [12, -8], [18, -4]]:
		_r(img, cx + int(q[0]), foot + int(q[1]), 4, 1, stone.darkened(0.2))
	_box(img, cx - 5, foot - 11, 11, 11, Color("#7a4b2a"))
	_r(img, cx, foot - 10, 1, 9, INK)


## 海上的東西：帆船、指南針、海鷗
func _sea_things(img: Image, south: int) -> void:
	var x := W / 2 - 50
	var y := south + 44
	for q: Array in [[0, 15, Color("#e9f6fb")], [0, 13, SEA.lightened(0.12)]]:  # 指南針
		_disc(img, x, y, float(q[1]), q[2])
	for k in 11:
		var hw := (11 - k) / 4
		_r(img, x - hw, y - k, hw * 2 + 1, 1, Color("#e5484d"))
		_r(img, x - hw, y + k, hw * 2 + 1, 1, Color("#fffaf0"))
		_r(img, x - k, y - hw, 1, hw * 2 + 1, Color("#fffaf0"))
		_r(img, x + k, y - hw, 1, hw * 2 + 1, Color("#fffaf0"))
	_disc(img, x, y, 2.0, Color("#f5c84c"))
	PS.put(img, "seagull0", x + 34, y - 20, false, INK)


## 市集小鎮：海邊的小島，一座木橋接到大陸
func _market_isle(img: Image) -> void:
	var c := _market_at()
	for q: Array in [[0, 7, 50, 32, SEA.lightened(0.16)], [0, 6, 44, 28, Color("#d9f1f8")], [0, 4, 41, 25, Color("#b98f5a")], [0, 0, 41, 25, Color("#f3dfa6")], [0, 0, 36, 21, Color("#b9d27c")]]:
		for y in range(-int(q[3]), int(q[3]) + 1):
			var hw := int(sqrt(1.0 - pow(float(y) / int(q[3]), 2.0)) * int(q[2]) + sin(y * 0.5) * 1.5)
			_r(img, c.x - hw, c.y + 6 + int(q[1]) + y, maxi(0, hw * 2 + 1), 1, q[4])
	var top := _center(0).y + 44  # 木橋
	for y in range(top, c.y - 16):
		var k := (y - top) % 4
		_r(img, c.x - 12, y, 13, 1, INK if k == 0 else Color("#c98d55") if k < 3 else Color("#a8703f"))
		_px(img, c.x - 13, y, INK)
		_px(img, c.x + 1, y, INK)
	_stall(img, c.x - 20, c.y - 32, 38, 34, Color("#e5484d"))
	PS.put(img, "apple_basket", c.x + 27, c.y + 3, false, INK)
	_posts(img, c)
