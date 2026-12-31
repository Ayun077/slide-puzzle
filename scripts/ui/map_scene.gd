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
const Hut = preload("res://scripts/ui/pixel_outdoor.gd")
const SOIL := {"town": "#a7cc72", "garden": "#8dc466", "harbor": "#ecd79c", "lake": "#a3c6a0", "castle": "#8478ba"}
const MIST := Color("#dde6ee")

static var _maps := {}
static var _glows := {}          # 地圖的鑰匙 → 晚上亮著的燈那一層
static var _lamps: Variant = null  # 正在畫地圖時記下燈在哪裡：[位置, 照多遠]；畫關卡背景時不記

var mode := "a"
var rule: Control        # world_map.gd：只拿來問哪一區開了、過了幾關
var _mh := 0
var _slow := false  # 背景慢慢畫
var _wobs := []   # 兩區交界的波浪，每一欄一個
var _soils := []  # 每一區的地面顏色
var _sc: ScrollContainer


func show_map(a_mode: String, total: int) -> void:
	_ready_rule(a_mode)
	_mh = _map_h()
	var page_view := _sheet(_tr("大陸地圖"), m.show_main, total)
	_tally()
	_view = _land(_map_tex())
	var cur: int = Themes.of_level(rule.next_level())
	for t: int in rule.regions():
		if rule.region_total(t) > 0:
			_region(t, t == cur)
	var f := _center(rule.regions())
	_plate(f, _tr("新區域製作中"), _tr("敬請期待"), "off", Callable()).mouse_filter = Control.MOUSE_FILTER_IGNORE
	if mode == "a":
		_market_plate()
	_view = page_view
	_go(int((_center(mini(cur, rule.regions() - 1)).y + 10) * U - m.size.y * 0.52))


func _map_h() -> int:
	return _top_y() + 56 + 94 + (rule.regions() - 1) * BAND + SOUTH


static var _warming: RefCounted = null  # 正在背景畫地圖的那一個（留著它，畫到一半才不會被收掉）


## 主頁沒事的時候先把大陸地圖畫好，一次畫一小段；玩家先打開地圖的話，那邊會自己畫完，這邊就停手
func warm(a_mode: String) -> void:
	if _warming:
		return
	_ready_rule(a_mode)
	_mh = _map_h()
	var key := _map_key()
	if not _maps.has(key):
		_warming = self
		_slow = true
		var img := Image.create(W, _mh, false, Image.FORMAT_RGBA8)
		_lamps = []
		await _paint_map(img)
		if not _maps.has(key):
			_keep(key, img)
		_lamps = null
		_slow = false
		_warming = null
	rule.free()


## 背景畫的時候，每一段之間讓出兩格；別的畫面這時候也可能在畫，燈的清單先收起來
func _rest() -> void:
	var mine: Variant = _lamps
	_lamps = null
	for i in 2:
		await Engine.get_main_loop().process_frame
	_lamps = mine


func _ready_rule(a_mode: String) -> void:
	mode = a_mode
	rule = WorldMap.new()  # world_map.gd 只拿來問規則，不顯示
	rule.mode = mode
	rule.visible = false
	_measure()


## 固定在上面的標題、難度牌和雲；回傳整頁（下面的地圖用 _land 放）
func _sheet(title: String, back: Callable, total: int) -> Control:
	var top := _start("map", title, back, func(img: Image) -> void: img.fill(Look.n(SEA)), _help("map"))
	_view.add_child(rule)  # 換頁時跟著消失
	_sc = ScrollContainer.new()
	_sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	_sc.set_meta("map", true)
	_put(_sc, 0, 0, W, H)
	_view.move_child(_sc, 1)
	var bank := TextureRect.new()  # 標題和難度牌後面的雲：名牌捲上去時不會從木牌的縫裡露出來
	bank.texture = _bank(top + 24)
	bank.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bank.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bank.modulate = Look.TINT if Look.late() else Color.WHITE
	bank.mouse_filter = Control.MOUSE_FILTER_STOP
	_put(bank, 0, 0, W, top + 30)
	_view.move_child(bank, 2)
	_modes_row(top + 1, total)
	return _view


## 會捲的那張大圖
func _land(tex: ImageTexture) -> Control:
	var land := Control.new()
	land.custom_minimum_size = Vector2(W, _mh) * U
	land.mouse_filter = Control.MOUSE_FILTER_PASS
	_sc.add_child(land)
	var tr := TextureRect.new()
	tr.texture = tex
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.size = land.custom_minimum_size
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	land.add_child(tr)
	if Look.late():  # 晚上：整張調暗，亮著的燈再疊一層（地圖不用重畫）
		tr.modulate = Look.TINT
		var key: Variant = _maps.find_key(tex)
		if not _glows.has(key) or _glows[key] is Array:
			_glows[key] = _glow_tex(tex.get_image(), _glows.get(key, []))
		var lit: TextureRect = tr.duplicate()
		lit.modulate = Color.WHITE
		lit.texture = _glows[key]
		land.add_child(lit)
	return land


func _go(to: int) -> void:
	var sc := _sc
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
	var key := _map_key()
	if not _maps.has(key):
		var img := Image.create(W, _mh, false, Image.FORMAT_RGBA8)
		_lamps = []
		_paint_map(img)
		_keep(key, img)
		_lamps = null
	return _maps[key]


func _map_key() -> String:
	var opens := ""
	for t: int in rule.regions():
		opens += str(int(rule.region_open(t)))
	return "%s|%s|%d|%d" % ["a" if mode == "a" else "h", opens, W, _mh]


static func _keep(key: String, img: Image) -> void:
	if _maps.size() > 2:
		_maps.clear()
		_glows.clear()
	_glows[key] = _lamps
	_maps[key] = ImageTexture.create_from_image(img)


## 晚上亮著的燈：窗戶、燈塔本身是白天的顏色，旁邊的東西照亮偏暖，交界用網點
func _glow_tex(day: Image, lamps: Array) -> ImageTexture:
	var img := Image.create(day.get_width(), day.get_height(), false, Image.FORMAT_RGBA8)
	for L: Array in lamps:
		var at: Vector2i = L[0]
		var rad: int = L[1]
		for y in range(maxi(0, at.y - rad), mini(day.get_height(), at.y + rad + 1)):
			for x in range(maxi(0, at.x - rad), mini(day.get_width(), at.x + rad + 1)):
				var d := Vector2(x - at.x, y - at.y).length() / rad
				if d >= 1.0:
					continue
				var c := day.get_pixel(x, y)
				if c.r > 0.98 and c.g > 0.85 and c.b < 0.9:  # 燈、窗戶、星星自己
					img.set_pixel(x, y, c)
					continue
				var t := (1.0 - d) * 4.0
				var a := (floorf(t) + (1.0 if t - floorf(t) > (BAYER[x % 4 + (y % 4) * 4] + 0.5) / 16.0 else 0.0)) / 4.0 * 0.8
				if a > img.get_pixel(x, y).a:
					img.set_pixel(x, y, Color(c.r, c.g * 0.86, c.b * 0.6, a))
	return ImageTexture.create_from_image(img)


static func _lamp(x: int, y: int, r: int) -> void:
	if _lamps != null:
		_lamps.append([Vector2i(x, y), r])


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
	var opened := range(rule.regions()).map(func(t: int) -> bool: return rule.region_open(t))  # 背景畫到一半存檔變了，也照開始時的樣子畫完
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
	if _slow:
		await _rest()
	for i in (south - north) * W / 14:  # 草色深淺的碎點
		if _slow and i % 1500 == 1499:
			await _rest()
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
		if _slow:
			await _rest()
		_scenery(img, String(Themes.info(t)["id"]), _center(t), t, rng)
	if _slow:
		await _rest()
	# 名牌的木樁
	for t in n:
		_posts(img, _center(t))
	# 沒開放的區：罩一層霧，看得到隱約的輪廓
	var mist_to := -1
	for t in n:
		if not opened[t]:
			mist_to = _edge(t - 1)
			break
	if mist_to > 0:
		_lamps = _lamps.filter(func(L: Array) -> bool: return L[0].y > mist_to + 12)  # 霧裡的燈看不到
		var fog := Image.create(W, mist_to, false, Image.FORMAT_RGBA8)
		fog.fill(Color(MIST, 0.68))
		img.blend_rect(fog, Rect2i(0, 0, W, mist_to), Vector2i.ZERO)
		for i in 9:
			_puff(img, i * W / 8, mist_to + [0, 3, -2, 4, 1][i % 5], 13 + i % 3 * 2)
		for t in n:
			if not opened[t]:
				var c := _center(t)
				for q: Array in [[-66, -34, 11], [58, -22, 12], [-52, 34, 10], [66, 40, 11]]:
					_puff(img, c.x + int(q[0]), c.y + int(q[1]), int(q[2]))
	# 最北邊製作中的小島：只看得到雲
	var f := _center(n)
	for q: Array in [[-24, -4, 11], [22, -2, 12], [0, -11, 15], [-9, 0, 12], [12, 1, 11]]:
		_puff(img, f.x + int(q[0]), f.y + int(q[1]), int(q[2]))
	_posts(img, f)
	if _slow:
		await _rest()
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
	var run := x0  # 同色的連成一段一起填
	var was := _soil_of(at - _wob(x0))
	for x in range(x0 + 1, x1 + 1):
		var c := _soil_of(at - _wob(x))
		if c != was:
			_r(img, run, y, x - run, 1, was)
			run = x
			was = c
	_r(img, run, y, x1 - run + 1, 1, was)


func _wob(x: int) -> float:
	while _wobs.size() <= x:
		var i := _wobs.size()
		_wobs.append((sin(i * 0.07) * 4.0 + sin(i * 0.19 + 1.0) * 2.0) / BAND)
	return _wobs[x]


func _soil_of(at: float) -> Color:
	var t := clampi(floori(at), 0, rule.regions() - 1)
	if _soils.size() != rule.regions():
		_soils = range(rule.regions()).map(func(k: int) -> Color: return Color(String(SOIL.get(String(Themes.info(k)["id"]), "#a7cc72"))))
	return _soils[t]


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
			_cottage(img, c.x - 29, c.y - 20, 24, Color("#d1583f"), Color("#f4e6c8"), true)
			_cottage(img, c.x + 19, c.y - 25, 22, Color("#5b8fc0"), Color("#efe3cf"), true)
			_cabin(img, c.x - 4, c.y, 32, true)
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
			_mountain(img, c.x + 24, c.y - 56, c.y - 16, 32, true)
			_mountain(img, c.x - 22, c.y - 48, c.y - 16, 28, true)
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
	_lamp(x, y, 5)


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


## 小房子：斜屋頂、門、亮著燈的窗
static func _cottage(img: Image, cx: int, foot: int, w: int, roof: Color, wall: Color, still := false) -> void:  # still 同 _cabin
	var snowy := not still and Look.snowy()
	var x0 := cx - w / 2
	var hh := 11
	var rh := 9
	var shade := Color("#6c9a4c")
	_r(img, x0 - 2, foot, w + 5, 2, shade if still else Look.c(shade))
	_box(img, x0, foot - hh, w, hh, wall)
	for y in range(foot - hh + 1, foot - 1):  # 牆：屋簷的影子、有深有淺的灰泥、右邊背光、石頭牆腳
		for x in range(x0 + 1, x0 + w - 1):
			var c := wall
			if y >= foot - 3:
				var k := x - x0 + (2 if y == foot - 2 else 0)
				c = Color("#8d8a86") if k % 5 == 0 else Color("#b9b4ac") if k % 5 < 3 else Color("#a5a099")
			elif y == foot - hh + 1:
				c = wall.darkened(0.24)
			elif x > x0 + w - 5:
				c = wall.darkened(0.12)
			elif Road._h(x * 3, y * 5) > 0.84:
				c = wall.darkened(0.08)
			_px(img, x, y, c)
	for x: int in [x0 + 1, x0 + w - 2]:  # 木頭角柱
		_r(img, x, foot - hh + 1, 1, hh - 2, Color("#9a6238"))
	for y in rh:  # 屋頂：上窄下寬，一片一片錯開的瓦
		var ex := 3 - (rh - 1 - y) * 6 / rh
		var a := x0 - ex
		var ww := w + ex * 2
		var yy := foot - hh - rh + y + 1
		_r(img, a, yy, ww, 1, INK)
		if y == 0 or y == rh - 1:
			continue
		for x in range(a + 1, a + ww - 1):
			var row := (y - 1) / 3
			var sub := (y - 1) % 3
			var u := posmod(x - x0 + row * 2, 4)
			var c := roof.darkened(0.1 * float(Road._h(x - u, row) > 0.6))
			if sub == 2:
				c = roof.darkened(0.3) if u != 1 else roof.darkened(0.12)
			elif u == 0:
				c = roof.darkened(0.2)
			elif sub == 0 and u < 3:
				c = roof.lightened(0.22)
			if snowy and (y < 3 or (y == 3 and Road._h(x, 7) > 0.45)):
				c = Hut.SNOW if y < 3 else Hut.SNOW_D
			_px(img, x, yy, c)
	_box(img, cx - 3, foot - 9, 7, 9, Color("#8a5a34"))
	_r(img, cx, foot - 8, 1, 7, Color("#63401f"))
	_r(img, cx - 2, foot - 8, 5, 1, Color("#63401f"))
	_px(img, cx + 1, foot - 5, Color("#f5c84c"))
	for wx: int in ([x0 + 3, x0 + w - 8] if w > 23 else [x0 + 1]):
		_box(img, wx, foot - 9, 5, 5, Color("#ffe48a"))
		_px(img, wx + 1, foot - 8, Color("#fff6cf"))
		_px(img, wx + 3, foot - 6, Color("#eebf5e"))
		_lamp(wx + 2, foot - 7, 9)


## 石磚牆：外框描線，磚一塊一塊錯開，右邊背光
static func _stones(img: Image, x0: int, y0: int, w: int, h: int, stone: Color) -> void:
	_box(img, x0, y0, w, h, stone)
	for y in range(1, h - 1):
		for x in range(1, w - 1):
			var row := (y - 1) / 3
			var u := x + (row % 2) * 3
			var c := stone
			if (y - 1) % 3 == 2 or u % 6 == 0:
				c = stone.darkened(0.13)
			elif (y - 1) % 3 == 0 and u % 6 < 4:
				c = stone.lightened(0.28)
			elif Road._h(u / 6 + x0, row) > 0.7:
				c = stone.darkened(0.06)
			if x > w - 5:
				c = c.darkened(0.12)
			_px(img, x0 + x, y0 + y, c)


## 一座石塔，尖屋頂是一圈一圈的瓦
static func _tower(img: Image, x: int, foot: int) -> void:
	_stones(img, x - 6, foot - 24, 13, 24, Color("#cfc6e6"))
	_box(img, x - 2, foot - 18, 5, 7, Color("#ffe48a"))
	_r(img, x, foot - 17, 1, 5, Color("#b98a4a"))
	_r(img, x - 1, foot - 15, 3, 1, Color("#b98a4a"))
	_lamp(x, foot - 15, 9)
	for y in 12:
		var hw := 8 * y / 11
		_r(img, x - hw, foot - 35 + y, hw * 2 + 1, 1, INK)
		if y < 11:
			for k in range(-hw + 1, hw):
				_px(img, x + k, foot - 35 + y, _spire(k + hw, k, y, hw))


## 紫色尖屋頂：左邊受光、右邊背光，每三排一道瓦的影子
static func _spire(u: int, k: int, y: int, hw: int) -> Color:
	var c := Color("#6a4fa0")
	if y % 3 == 2:
		c = Color("#543c86")
	elif (k + y / 3 * 2 + 40) % 4 == 0:
		c = Color("#5d4493")
	if u == 1 or (k < -hw / 3 and y % 3 == 0):
		c = Color("#9a80cc")
	elif k > hw / 2:
		c = c.darkened(0.16)
	return c


## 木匠的小屋：跟營地那間同一套圓木牆、木片屋頂、石頭煙囪（pixel_outdoor.gd _house），只是小一號
static func _cabin(img: Image, cx: int, foot: int, w: int, still := false) -> void:  # still = 不跟著換季（大陸地圖）
	var snowy := not still and Look.snowy()
	var shade := Color("#6c9a4c")
	var x0 := cx - w / 2
	var hh := 14
	var rh := 11
	var top := foot - hh
	_r(img, x0 - 2, foot, w + 5, 2, shade if still else Look.c(shade))
	_box(img, x0 + w - 10, top - rh - 4, 5, 9, Color("#8d929c"))  # 煙囪和煙
	_r(img, x0 + w - 9, top - rh - 1, 3, 1, Color("#6f747e"))
	if snowy:
		_r(img, x0 + w - 10, top - rh - 5, 5, 1, Hut.SNOW)
	for q: Array in [[0, 7, 2], [1, 11, 2]]:
		_disc(img, x0 + w - 7 + int(q[0]), top - rh - int(q[1]) + 1, int(q[2]), Color("#ffffff"))
	for y in hh:  # 一根圓木三排：亮、中、暗，兩頭露出切面
		var band := y % 3
		_r(img, x0 - (2 if band == 1 else 1), top + y, w + (4 if band == 1 else 2), 1, INK)
		if band == 1:
			_r(img, x0 - 1, top + y, w + 2, 1, Hut.LOG_END)
		_r(img, x0, top + y, w, 1, [Hut.LOG_L, Hut.LOG, Hut.LOG_D][band])
	_r(img, x0 - 1, foot - 1, w + 2, 1, INK)
	var wide := w >= 26
	var wx := x0 + (4 if wide else 1)
	var ww := 9 if wide else 5
	_box(img, wx, top + 3, ww, 7, Color("#ffe48a"))  # 窗
	_lamp(wx + ww / 2, top + 6, 12)
	_r(img, wx + ww / 2, top + 4, 1, 5, Hut.LOG_D)
	_r(img, wx + 1, top + 6, ww - 2, 1, Hut.LOG_D)
	_box(img, x0 + w - 12, foot - 11, 8, 11, Color("#7a4a2a"))  # 門
	_r(img, x0 + w - 9, foot - 10, 1, 9, Color("#5e3820"))
	_px(img, x0 + w - 6, foot - 5, Color("#f5c84c"))
	for y in rh:
		var half := w / 2 + 3 - (rh - 1 - y) * 8 / (rh - 1)
		for x in range(cx - half, cx + half + 1):
			var c := Roof.shingle(x - x0 + 8, y, 4)
			if snowy and (y < 3 or (y == 3 and (x * 7) % 5 < 2)):
				c = Hut.SNOW if y < 2 else Hut.SNOW_D
			_px(img, x, top - rh + y + 1, INK if y in [0, rh - 1] or absi(x - cx) == half else c)


static func _lighthouse(img: Image, cx: int, foot: int) -> void:
	for y in 34:  # 塔身：紅白條，下寬上窄
		var hw := 4 + y / 11
		var c := Color("#e5484d") if (y / 7) % 2 else Color("#fffaf0")
		_r(img, cx - hw - 1, foot - 34 + y, hw * 2 + 3, 1, INK)
		for x in range(-hw, hw + 1):  # 磚縫、左邊受光、右邊背光
			var b := c
			if (y % 4 == 3 and (x + 40) % 5 != 0) or (y % 4 != 3 and (x + 40 + y / 4 * 2) % 5 == 0):
				b = c.darkened(0.09)
			if x == -hw + 1:
				b = c.lightened(0.3)
			elif x > hw - 2:
				b = c.darkened(0.2)
			_px(img, cx + x, foot - 34 + y, b)
	_r(img, cx - 7, foot - 1, 15, 1, INK)
	_box(img, cx - 7, foot - 36, 15, 3, Color("#8a929e"))
	_box(img, cx - 4, foot - 43, 9, 8, Color("#ffe48a"))
	_lamp(cx, foot - 39, 24)
	_r(img, cx - 1, foot - 42, 3, 6, Color("#fff8d8"))
	for y in 5:
		_r(img, cx - 1 - y, foot - 48 + y, 3 + y * 2, 1, INK)
		if y > 0 and y < 4:
			_r(img, cx - y, foot - 48 + y, 1 + y * 2, 1, Color("#c8553d"))
	_box(img, cx - 2, foot - 9, 5, 9, Color("#8a5a34"))
	_r(img, cx, foot - 8, 1, 7, Color("#63401f"))


static func _castle(img: Image, cx: int, foot: int) -> void:
	var stone := Color("#cfc6e6")
	for q: Array in [[-25, 34, 12], [14, 34, 12], [-10, 46, 21]]:  # 左塔、右塔、中間主樓：x、高、寬
		var x := cx + int(q[0])
		var h := int(q[1])
		var w := int(q[2])
		_stones(img, x, foot - h + 12, w, h - 12, stone)
		var rh := 15 if w > 12 else 12
		for y in rh:
			var hw := (w / 2 + 2) * y / (rh - 1)
			_r(img, x + w / 2 - hw, foot - h + 13 - rh + y, hw * 2 + 1, 1, INK)
			if y < rh - 1:
				for k in range(-hw + 1, hw):
					_px(img, x + w / 2 + k, foot - h + 13 - rh + y, _spire(k + hw, k, y, hw))
		_r(img, x + w / 2, foot - h + 13 - rh - 6, 1, 7, INK)
		_r(img, x + w / 2 + 1, foot - h + 13 - rh - 6, 5, 3, Color("#f5c84c"))
		_box(img, x + w / 2 - 2, foot - h + 17, 5, 7, Color("#ffe48a"))
		_lamp(x + w / 2, foot - h + 20, 9)
	_stones(img, cx - 25, foot - 13, 51, 13, stone.darkened(0.05))  # 城牆
	for k in 9:
		_box(img, cx - 25 + k * 6, foot - 16, 4, 5, stone.darkened(0.05))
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
	var rng := RandomNumberGenerator.new()
	rng.seed = 31
	for i in 70:  # 小島上的草也要有深淺碎點
		var q := Vector2(rng.randf_range(-1.0, 1.0), rng.randf_range(-1.0, 1.0))
		if q.length() < 0.93:
			_px(img, c.x + int(q.x * 34), c.y + 6 + int(q.y * 19), Color("#a4c065") if i % 3 else Color("#cce294"))
	_market_stall(img, c.x - 1, c.y + 2)
	_lamp(c.x - 1, c.y - 14, 22)
	PS.put(img, "apple_basket", c.x + 27, c.y + 3, false, INK)
	_posts(img, c)



const STALL_GOODS := [  # 架上和檯面的小東西：每個字一種顏色（見 _market_stall）
	"..g.....k......yy...",
	".rrr...kwk....yyyy..",
	"rwrrr..bbb...oyyyyo.",
	"rrrrr..bwb...oooooo.",
	".rrr...bbb....oooo..",
]
const COUNTER_GOODS := [
	"...g...g........gg........",
	"..rrr.ooo......gGGg...sss.",
	".rwrrrowoo..p.gGgGGg.swssS",
	".rrrrrooooopp.GGgGGG.sssSS",
	"nNnNnNnNnNnNn.nNnNnN.nNnNn",
]


## 市集的攤位：遮雨棚有斜面和波浪邊，架上、檯面擺著貨。cx 是中間、foot 是地面
func _market_stall(img: Image, cx: int, foot: int) -> void:
	const HW := 21
	var y0 := foot - 37
	var pal := {"r": "#d9483f", "w": "#fff4e0", "g": "#5f9a45", "G": "#8cc063", "k": "#5a3a24", "b": "#5b8fc4", "y": "#f3cb62", "o": "#e08a3c", "p": "#8d6bb5", "s": "#8fb6c9", "S": "#5f8aa3", "n": "#a8703f", "N": "#d19a60"}
	var goods := func(rows: Array, gx: int, gy: int) -> void:
		for j in rows.size():
			for i in String(rows[j]).length():
				var ch := String(rows[j])[i]
				if ch != ".":
					_px(img, gx + i, gy + j, Color(String(pal[ch])))
	_r(img, cx - HW - 2, foot, HW * 2 + 6, 2, Color("#92ab55"))  # 影子
	# 裡面：木板牆、一層架子
	_r(img, cx - HW + 3, y0 + 10, HW * 2 - 5, 18, Color("#6d4527"))
	for x in range(cx - HW + 7, cx + HW - 3, 6):
		_r(img, x, y0 + 10, 1, 18, Color("#5a3820"))
	_r(img, cx - HW + 3, y0 + 14, HW * 2 - 5, 2, Color("#4d2f1b"))  # 棚子的影子
	goods.call(STALL_GOODS, cx - 10, y0 + 15)
	_r(img, cx - HW + 4, y0 + 20, HW * 2 - 7, 1, Color("#c98d55"))
	_r(img, cx - HW + 4, y0 + 21, HW * 2 - 7, 1, INK)
	for s: int in [-1, 1]:  # 柱子
		var px := cx + s * (HW - 3) - 1
		_r(img, px - 1, y0 + 10, 5, 27, INK)
		_r(img, px, y0 + 10, 3, 26, Color("#a8703f"))
		_r(img, px, y0 + 10, 1, 26, Color("#d19a60"))
		_px(img, px + 1, y0 + 26, Color("#7f5230"))
	# 遮雨棚：上窄下寬，每條布一道亮邊、一道暗邊，下緣一片一片的圓邊
	for y in 13:
		var half := HW - 4 + mini(y, 8) * 6 / 8
		_r(img, cx - half - 1, y0 + y, half * 2 + 3, 1, INK)
		if y == 0:
			continue
		for x in range(-half, half + 1):
			var u := (x + half) * 7.0 / (half * 2 + 1)
			var k := int(u)
			var f := u - k
			if y > 9 and (f < 0.14 * (y - 9) or f > 1.0 - 0.14 * (y - 9)):
				_px(img, cx + x, y0 + y, INK)
				continue
			var c := Color("#e0524a") if k % 2 == 0 else Color("#fff1d8")
			if y == 1:
				c = c.lightened(0.3)
			elif f < 0.17:
				c = c.lightened(0.16)
			elif f > 0.8 or y == 8 or (y == 7 and (x + y) % 2 == 0):
				c = c.darkened(0.14)
			_px(img, cx + x, y0 + y, c)
	for x in range(cx - HW - 1, cx + HW + 2):  # 圓邊下面的描線
		var u := (x - cx + HW + 2) * 7.0 / (HW * 2 + 5)
		if absf(u - int(u) - 0.5) < 0.22:
			_px(img, x, y0 + 13, INK)
	# 檯子：厚木板檯面，前面直板有木紋和節眼
	goods.call(COUNTER_GOODS, cx - 13, y0 + 21)
	_r(img, cx - HW - 1, y0 + 26, HW * 2 + 3, 4, INK)
	_r(img, cx - HW, y0 + 27, HW * 2 + 1, 1, Color("#f2cb95"))
	_r(img, cx - HW, y0 + 28, HW * 2 + 1, 1, Color("#d19a60"))
	_r(img, cx - HW + 1, y0 + 30, HW * 2 - 1, 8, INK)
	for x in range(cx - HW + 2, cx + HW - 1):
		var k := (x - cx + HW - 2) % 6
		for y in range(y0 + 30, y0 + 37):
			var c := Color("#8b5a34") if k == 5 else Color("#c98d55") if k == 0 else Color("#b87c48")
			if y == y0 + 30:
				c = c.darkened(0.22)
			elif k in [2, 3] and (y * 3 + x) % 7 == 0:
				c = Color("#a36b3c")
			_px(img, x, y, c)
	# 正面掛一塊金幣牌
	_r(img, cx - 4, y0 + 30, 9, 7, INK)
	_r(img, cx - 3, y0 + 31, 7, 5, Color("#fff1d8"))
	_r(img, cx - 1, y0 + 31, 3, 5, Color("#e0a63a"))
	_r(img, cx - 2, y0 + 32, 5, 3, Color("#f5c84c"))
	_px(img, cx - 1, y0 + 32, Color("#fff4c8"))


# ================= 一個區的選關路線 =================
# 跟大陸地圖同一個方向：這一區的第 1 關在最下面，沿著路往北走。每 10 關換一種地景，段名是兩根木樁拉的布條

const STEP_Y := 38     # 兩關隔多遠（格）
const FLAG_H := 34
const LOOK := {  # 地面、路的顏色；water = 哪一側是水；things = 路邊輪流放的東西
	"workshop": {"soil": "#bccb80", "road": "#e6c993", "big": "shop", "things": ["green", "log_bench", "birdhouse", "green", "rocking_chair", "bush"]},
	"town": {"soil": "#a7cc72", "road": "#dccfb4", "big": "wishing_well", "things": ["red", "green", "blue", "mailbox", "green", "bush"]},
	"forest": {"soil": "#7fb463", "road": "#d9bd86", "things": ["oak", "pine", "mushroom_small", "green", "owl_totem", "pine", "rock"]},
	"garden": {"soil": "#a4d27c", "road": "#e6c993", "big": "windmill", "things": ["beds", "sakura", "scarecrow", "beds", "harvest_basket", "bush"]},
	"sea": {"soil": "#ecd79c", "road": "#fbeec6", "water": -1, "things": ["palm", "umbrella", "sandcastle", "palm", "crab", "watermelon", "starfish"], "float": ["fishing_boat", "seagull0", "seagull0"]},
	"pier": {"soil": "#dcc08a", "road": "#c99a62", "water": -1, "big": "light", "things": ["anchor", "palm", "life_ring", "red", "crab", "rock"], "float": ["fishing_boat", "rowboat"]},
	"lake": {"soil": "#a3c6a0", "road": "#e0cb9c", "water": 1, "big": "tent_big", "things": ["pine", "rodrack", "green", "pine", "rock", "bush"], "float": ["rowboat", "duck"]},
	"mountain": {"soil": "#e6eef3", "road": "#bcc8d2", "big": "peak", "things": ["snow", "rock", "snow", "snowman", "snow", "telescope"]},
	"night": {"soil": "#5d5a9a", "road": "#a9a2d2", "things": ["pine", "star_lamp", "pine", "telescope", "moon_chair", "rock", "firefly_jar"]},
	"castle": {"soil": "#8478ba", "road": "#d8cfe8", "big": "castle", "things": ["pine", "tower", "star_lamp", "pine", "rock"]},
}

var _t0 := 0  # 正在看第幾區


func show_region(t: int, a_mode: String, total: int) -> void:
	_t0 = t
	_ready_rule(a_mode)
	var n := _levels()
	var halves := ceili(n / 10.0)
	_mh = _top_y() + 62 + n * STEP_Y + halves * FLAG_H + 12
	var page_view := _sheet(_tr(String(Themes.info(t)["name"])), func() -> void:
		m._map_region = -1
		m.show_map(), total)
	_view = _land(_route_tex())
	var first := Themes.first_level(t)
	var next: int = rule.next_level()
	for h in halves:
		var got := 0
		var size := mini(10, n - h * 10)
		for lv in range(first + h * 10, first + h * 10 + size):
			got += int(SaveData.is_cleared(mode, lv))
		var flag: Control = PageDeco.region_flag("%s　%d / %d" % [_tr(String(Themes.info(t)["halves"][h])), got, size], Color(String(Themes.info(t)["color"])), Vector2(128, 26) * U)
		flag.position = Vector2(W / 2 - 64, _flag_y(h)) * U
		_view.add_child(flag)
	for k in range(n - 1, -1, -1):  # 由遠到近，下面的星星蓋得住上面的牌子
		var at := _stop_at(k)
		var b: Control = m._map_node(first + k, first + k == next)
		b.position = Vector2(at) * U - Vector2.ONE * m.NODE * 0.5
		b.mouse_filter = Control.MOUSE_FILTER_PASS
		b.set_meta("level", first + k)
		_view.add_child(b)
	var see := clampi(next - first, 0, n - 1) if next < first + n else 0  # 整區過完就從第 1 關看起
	if next >= first and next < first + n:
		var at := _stop_at(next - first)
		var side := -1.0 if at.x > W / 2 else 1.0
		_person(at.x + side * 28, at.y + 13, -side)
	_view = page_view
	_go(int(_stop_at(see).y * U - m.size.y * 0.58))


func _levels() -> int:
	return clampi(LevelLib.count(mode) - Themes.first_level(_t0) + 1, 0, Themes.SIZE)


## 第 h 段布條的上緣（在那一段第 1 關的下面）
func _flag_y(h: int) -> int:
	return _mh - 12 - h * (10 * STEP_Y + FLAG_H) - 28


func _stop_at(k: int) -> Vector2i:
	var lv := Themes.first_level(_t0) + k
	return Vector2i(W / 2 + roundi(sin(lv * 1.15) * 47.0), _mh - 12 - (k / 10 + 1) * FLAG_H - k * STEP_Y - 17)


## 第 h 段的地景（跟那 10 關的圖同一個系列）
func _look(h: int) -> Dictionary:
	var ch := _t0 * 2 + h
	var id := "town"
	if ch < 2:
		id = ["workshop", "town"][ch]
	elif ch * 10 < APictures.PICTURES.size():
		id = String(APictures.PICTURES[ch * 10]["series"])
	return LOOK.get(id, LOOK["town"])


func _route_tex() -> ImageTexture:
	var key := "r%d|%d|%d|%d|%s" % [_t0, _levels(), W, _mh, Look.season()]
	if not _maps.has(key):
		if _maps.size() > 2:
			_maps.clear()
			_glows.clear()
		var img := Image.create(W, _mh, false, Image.FORMAT_RGBA8)
		_lamps = []
		_paint_route(img)
		_glows[key] = _lamps
		_lamps = null
		_maps[key] = ImageTexture.create_from_image(img)
	return _maps[key]


func _paint_route(img: Image) -> void:
	var n := _levels()
	var halves := ceili(n / 10.0)
	var rng := RandomNumberGenerator.new()
	rng.seed = 77 + _t0
	var ends := []  # 每一段的 [上緣, 下緣]
	for h in halves:
		ends.append([_flag_y(h + 1) + 13 if h < halves - 1 else 0, _flag_y(h) + 13 if h > 0 else _mh])
	for h in range(halves - 1, -1, -1):  # 地面：由遠到近，交界高高低低
		var soil := Look.c(Color(String(_look(h)["soil"])))
		for x in W:
			var wob := roundi(sin(x * 0.07) * 4.0 + sin(x * 0.19 + 1.0) * 2.0)
			var y0: int = ends[h][0] + (wob if h < halves - 1 else 0)
			_r(img, x, y0, 1, int(ends[h][1]) + 8 - y0, soil)
		for i in (int(ends[h][1]) - int(ends[h][0])) * W / 170:  # 草叢
			var x := rng.randi_range(2, W - 5)
			var y := rng.randi_range(int(ends[h][0]) + 8, int(ends[h][1]) - 6)
			var c := soil.lightened(0.22) if i % 3 == 0 else soil.darkened(0.1)
			_px(img, x, y, c)
			_px(img, x + 1, y - 1, c)
			_px(img, x + 2, y, c)
	var pts := [Vector2(W * 0.5, _mh + 6)]
	for k in n:
		pts.append(Vector2(_stop_at(k)))
	pts.append(Vector2(W * 0.5, -6))
	var dry := Image.create(1, _mh, false, Image.FORMAT_RGBA8)  # 先量路在哪裡，水才知道要讓開多少
	var span := _long_road(dry, pts, 7.0, 7.0, INK)
	var shore := {}
	for h in halves:
		var side := int(_look(h).get("water", 0))
		if side != 0:
			_water(img, span, side, ends[h][0], ends[h][1], shore)
	for h in halves:  # 路：每段自己的顏色
		var c := Color(String(_look(h)["road"]))
		for y in range(int(ends[h][0]), int(ends[h][1])):
			if span.has(y):
				var x0 := roundi(span[y].x)
				var x1 := roundi(span[y].y)
				_r(img, x0 - 1, y, x1 - x0 + 3, 1, c.darkened(0.2))
				_r(img, x0, y, x1 - x0 + 1, 1, c)
				if y % 5 == 0:
					_r(img, x0 + 2 + (y * 7) % maxi(1, x1 - x0 - 5), y, 2, 1, c.darkened(0.1))
	var used := {-1: [], 1: []}  # 兩側各自已經放了什麼 [上緣, 下緣, 名稱]
	for h in halves:  # 大景：每段一座，放在第一個放得下的地方
		var big: Array = [_look(h)["big"]] if _look(h).has("big") else []
		for k in range(h * 10 + 2, mini(n, h * 10 + 10)):
			if _roadside(img, k, span, shore, used, big):
				break
	for k in range(n - 1, -1, -1):
		_roadside(img, k, span, shore, used)
	for k in n:  # 關卡牌子的影子
		var at := _stop_at(k)
		for y in 5:
			var hw := 13 - absi(y - 1) * 2
			for x in range(-hw, hw + 1):
				if at.x + x >= 0 and at.x + x < W:
					_px(img, at.x + x, at.y + 13 + y, img.get_pixel(at.x + x, at.y + 13 + y).darkened(0.18))


## 沿著路的一側是水：路往另一邊彎的地方，水面就寬
func _water(img: Image, span: Dictionary, side: int, y0: int, y1: int, shore: Dictionary) -> void:
	for y in range(y0, y1):
		if not span.has(y):
			continue
		var free: float = span[y].x if side < 0 else W - span[y].y
		var ease_in := clampf(minf(y - y0 - 8, y1 - 12 - y) / 30.0, 0.0, 1.0)
		var w := roundi((minf(free - 19.0, 62.0) + sin(y * 0.21) * 1.5) * sqrt(ease_in))
		if w < 2:
			continue
		shore[y] = w
		for q: Array in [[4, Color("#f3dfa6")], [2, Color("#d9f1f8")], [0, SEA]]:
			var ww: int = w + int(q[0])
			_r(img, 0 if side < 0 else W - ww, y, ww, 1, q[1])
		if y % 9 == 0 and w > 14:
			_r(img, (y * 7) % (w - 8) + (1 if side < 0 else W - w + 1), y, 6, 1, SEA.lightened(0.28))


## 第 k 關兩旁的空地：量過路和牌子讓開多少，放得下才放
func _roadside(img: Image, k: int, span: Dictionary, shore: Dictionary, used: Dictionary, big: Array = []) -> bool:
	var at := _stop_at(k)
	var look := _look(k / 10)
	var wet := int(look.get("water", 0))
	for side: int in [-1, 1]:
		var foot := at.y + 14
		if side == wet and not big.is_empty():
			continue
		var list: Array = big if not big.is_empty() else look["float"] if side == wet else look["things"]
		var turn := k + (3 if side > 0 else 0)
		for i in list.size():
			var id: String = list[(turn + i) % list.size()]
			var sz := _thing_size(id)
			if not used[side].is_empty() and used[side][-1][2] == id:  # 同一側不連著放一樣的
				continue
			if used[side].any(func(u: Array) -> bool: return foot > int(u[0]) - 3 and foot - sz.y < int(u[1]) + 3):
				continue
			var room := W
			for y in range(foot - sz.y - 1, foot + 3):
				var free := W
				if side == wet:
					free = int(shore.get(y, 0)) - 1
				elif span.has(y):
					free = int(span[y].x if side < 0 else W - span[y].y) - 3
				for q in [k - 1, k, k + 1]:
					if q >= 0 and q < _levels() and side != wet:
						var c := _stop_at(q)
						if y > c.y - 23 and y < c.y + 19:
							free = mini(free, (c.x if side < 0 else W - c.x) - 19)
				room = mini(room, free)
			if room < sz.x + 2:
				continue
			var x := maxi(sz.x / 2 + 1, mini(room / 2, 30))
			_put_thing(img, id, x if side < 0 else W - x, foot)
			used[side].append([foot - sz.y, foot, id])
			if not big.is_empty():
				return true
			break
	return false


func _thing_size(id: String) -> Vector2i:
	match id:
		"shop": return Vector2i(38, 38)
		"red", "blue": return Vector2i(30, 22)
		"green", "sakura": return Vector2i(18, 20)
		"pine", "snow": return Vector2i(18, 20)
		"palm": return PS.size_of("palm")
		"bush", "rock": return Vector2i(16, 10)
		"beds": return Vector2i(30, 16)
		"light": return Vector2i(16, 48)
		"peak": return Vector2i(46, 34)
		"castle": return Vector2i(56, 62)
		"tower": return Vector2i(18, 36)
	return PS.size_of(id)


func _put_thing(img: Image, id: String, x: int, foot: int) -> void:
	if id in ["star_lamp", "firefly_jar", "tent_big"]:
		_lamp(x, foot - PS.size_of(id).y / 2, 14)
	match id:
		"shop": _cabin(img, x, foot, 32)
		"red": _cottage(img, x, foot, 24, Color("#d1583f"), Color("#f4e6c8"))
		"blue": _cottage(img, x, foot, 24, Color("#5b8fc0"), Color("#efe3cf"))
		"green", "sakura", "pine", "snow", "palm": _tree(img, Look.tree(id), x, foot)
		"bush": _bush(img, x, foot, Look.c(Color("#7fae55")), Look.snowy())
		"rock": _rock(img, x, foot, Color("#a7adb5"), Look.snowy())
		"beds":
			for row in 3:
				for k in 5:
					_flower(img, x - 12 + k * 6 + row % 2 * 3, foot - 12 + row * 5, Color(["#f48fb1", "#ffd257", "#ffffff"][row]))
		"light": _lighthouse(img, x, foot)
		"peak": _mountain(img, x, foot - 34, foot, 20)
		"castle": _castle(img, x, foot)
		"tower": _tower(img, x, foot)
		_: PS.put(img, id, x, foot, false, INK)
