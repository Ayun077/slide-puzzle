extends RefCounted
## 季節祭典、冒險、我的紀錄、我的關卡的場景版畫面（2026-12-24）：原本是米色方框排成一排，跟森林探險的地圖差太多。
## 背景畫在低解析度的圖上再放大（一顆像素 = U），按鍵和文字疊在上面。look 決定每頁用哪一版（空字串 = 舊畫面）。

const Ui = preload("res://scripts/ui/ui.gd")
const Look = preload("res://scripts/ui/season_look.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const PS = preload("res://scripts/ui/pixel_sprites.gd")
const Wood = preload("res://scripts/ui/pixel_woodcraft.gd")
const PageDeco = preload("res://scripts/ui/page_deco.gd")
const PictureView = preload("res://scripts/ui/picture_view.gd")
const Critters = preload("res://scripts/ui/critters.gd")
const Festivals = preload("res://scripts/core/festivals.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const ACustom = preload("res://scripts/proto_a/a_custom.gd")
const Unlocks = preload("res://scripts/core/unlocks.gd")

const U := 4
const BAYER := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const INK := Color("#3a2414")
const BLOCKS := ["#e5484d", "#f5c84c", "#3fa34d", "#5b8fd6", "#f39a4c"]
## 每個祭典的天色、遠山、地面、小路
const FEST := {
	"onsen": {"sky": ["#5a5f9c", "#f6c3a4"], "hill": "#8d86ab", "ground": "#a9b8a4", "path": "#e2dccd", "tree": "snow"},
	"lantern": {"sky": ["#17183f", "#6a3f78"], "hill": "#2f2b5e", "ground": "#5d5688", "path": "#d9a673", "tree": "plum"},
	"sakura": {"sky": ["#a9d8f2", "#fde6ee"], "hill": "#b9d69a", "ground": "#9cc96c", "path": "#ead9b0", "tree": "sakura"},
	"breeze": {"sky": ["#6fbdea", "#e4f5f8"], "hill": "#8fca86", "ground": "#93c968", "path": "#ecdcb2", "tree": "green"},
	"firefly": {"sky": ["#12283c", "#2f6a62"], "hill": "#1f4a48", "ground": "#35604c", "path": "#8a9670", "tree": "bamboo"},
	"rain": {"sky": ["#7d93b4", "#ccd9e2"], "hill": "#7fa09a", "ground": "#79a884", "path": "#c4c0b2", "tree": "hydrangea"},
	"summer": {"sky": ["#28366e", "#e08a72"], "hill": "#34507c", "ground": "#e3c78c", "path": "#c79f6c", "tree": "palm"},
	"star": {"sky": ["#0f1438", "#3a4a8c"], "hill": "#28356a", "ground": "#3f5578", "path": "#8f93ac", "tree": "pine"},
	"moon": {"sky": ["#232a5c", "#c07a5c"], "hill": "#5a4a6a", "ground": "#8f8450", "path": "#d9bd84", "tree": "pampas"},
	"harvest": {"sky": ["#f3b978", "#fbe9c8"], "hill": "#d08e45", "ground": "#c9a24e", "path": "#94703f", "tree": "maple"},
	"bonfire": {"sky": ["#2f2350", "#d0603c"], "hill": "#5a3448", "ground": "#75604a", "path": "#b08c62", "tree": "maple"},
	"snow": {"sky": ["#1c2856", "#6d86b6"], "hill": "#a9bcd6", "ground": "#e9f1f6", "path": "#b4c6d6", "tree": "snow"},
}

static var _cache := {}

var m
var W := 180
var H := 320
var _view: Control


func _init(menu) -> void:
	m = menu


# ================= 頁面骨架 =================

## 滿版畫面＋上面的木牌；key 相同（同一版、同樣大小）的背景只畫一次。回傳放按鍵用的層
func _open(key: String, title: String, back: Callable, paint: Callable, extra: Array = [], ask: Callable = Callable()) -> Control:
	m._clear()
	m._back_cb = back
	var page := Control.new()
	page.set_anchors_preset(Control.PRESET_FULL_RECT)
	page.mouse_filter = Control.MOUSE_FILTER_STOP
	page.clip_contents = true
	m.add_child(page)
	m.move_child(page, m._content.get_parent().get_index() + 1)
	# 換到別頁（_clear）時跟著這個空節點一起消失
	var pid := page.get_instance_id()
	var anchor := Control.new()
	m._content.add_child(anchor)
	anchor.tree_exiting.connect(func() -> void:
		var p := instance_from_id(pid) as Node
		if p:
			p.queue_free())
	W = ceili(m.size.x / U)
	H = ceili(m.size.y / U)
	var late: bool = Look.late() and not key.begins_with("fest|")  # 祭典有自己的天色
	var ck := "%s|%d|%d|%s|%s" % [key, W, H, Look.season(), late]
	if not _cache.has(ck):
		if _cache.size() > 5:
			_cache.clear()
		var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
		Look.night = late
		paint.call(img)
		Look.night = false
		_cache[ck] = ImageTexture.create_from_image(img)
	var bg := TextureRect.new()
	bg.texture = _cache[ck]
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(W, H) * U
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	page.add_child(bg)
	_view = page
	page.add_child(_hud(title, back, extra, ask))
	return page


func _hud(title: String, back: Callable, extra: Array, ask: Callable) -> Control:
	var head: Array = PageDeco.head_row(back, ask)
	var row: HBoxContainer = head[0]
	row.set_anchors_preset(Control.PRESET_TOP_WIDE)
	row.offset_left = 24
	row.offset_right = -24
	row.offset_top = 40 + Ui.safe_insets(m).x
	head[1].add_child(PageDeco.head_title(title))
	for e in extra:
		head[1].add_child(e)
	return row


func _cream(s: String, fs: int) -> Label:
	return PageDeco.wood_text(s, fs)


func _put(c: Control, x: float, y: float, w: float, h: float) -> Control:
	c.position = Vector2(x, y) * U
	c.size = Vector2(w, h) * U
	c.custom_minimum_size = Vector2.ZERO
	_view.add_child(c)
	return c


## 場景裡的東西本身就是按鍵：透明的，按下去只變暗一點
func _hot(x: float, y: float, w: float, h: float, cb: Callable) -> Button:
	var b := Button.new()
	for st in ["normal", "hover", "disabled", "focus"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	var dn := StyleBoxFlat.new()
	dn.anti_aliasing = false
	dn.bg_color = Color(1, 1, 1, 0.18)
	b.add_theme_stylebox_override("pressed", dn)
	b.pressed.connect(cb)
	_put(b, x, y, w, h)
	return b


## 掛在東西旁邊的木牌按鍵：名稱＋一個關鍵數字
func _sign(x: float, y: float, w: float, h: float, title: String, sub: String, cb: Callable) -> Button:
	var b := Button.new()
	PixelUi.key(b, PixelUi.WOOD, "wood")
	b.pressed.connect(cb)
	_put(b, x, y, w, h)
	_two_lines(b, title, sub, true)
	return b


func _two_lines(parent: Control, title: String, sub: String, dark: bool, fs: int = 26) -> void:
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.offset_left = 12
	v.offset_right = -12
	v.offset_bottom = -6
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", -2)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for s: Array in [[title, fs], [sub, 20]]:
		if String(s[0]) == "":
			continue
		var l := Ui.label(String(s[0]), int(s[1]), PixelUi.CREAM if dark else INK)
		PixelUi.style_label(l, dark)
		Ui.fit_clip(l, 13)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.add_child(l)
	parent.add_child(v)


func _person(x: float, y: float, face: float = 1.0) -> void:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	c.draw.connect(func() -> void: Critters.person(c, Vector2.ZERO, 30.0, 0.0, face, false, false, who))
	_put(c, x, y, 1, 1)


# ================= 低解析度畫筆 =================

static func _px(img: Image, x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < img.get_width() and y < img.get_height():
		img.set_pixel(x, y, c if c.a >= 1.0 else img.get_pixel(x, y).lerp(Color(c, 1.0), c.a))


static func _r(img: Image, x: int, y: int, w: int, h: int, c: Color) -> void:
	img.fill_rect(Rect2i(x, y, w, h), c)


static func _box(img: Image, x: int, y: int, w: int, h: int, c: Color) -> void:
	_r(img, x, y, w, h, INK)
	_r(img, x + 1, y + 1, w - 2, h - 2, c)


static func _disc(img: Image, cx: float, cy: float, r: float, c: Color) -> void:
	if c.a < 1.0:
		for y in range(floori(cy - r), ceili(cy + r) + 1):
			for x in range(floori(cx - r), ceili(cx + r) + 1):
				if Vector2(x + 0.5 - cx, y + 0.5 - cy).length() <= r:
					_px(img, x, y, c)
		return
	for y in range(floori(cy - r), ceili(cy + r) + 1):  # 一列一列填，比一點一點快很多
		var dy := y + 0.5 - cy
		var hw := r * r - dy * dy
		if hw >= 0.0:
			hw = sqrt(hw)
			var x0 := ceili(cx - 0.5 - hw)
			_r(img, x0, y, floori(cx - 0.5 + hw) - x0 + 1, 1, c)


## 光暈：網點由密到散，不用半透明漸層
static func _glow(img: Image, cx: int, cy: int, r: int, c: Color) -> void:
	for y in range(cy - r, cy + r + 1):
		for x in range(cx - r, cx + r + 1):
			var d := Vector2(x - cx, y - cy).length() / r
			if d < 1.0 and (1.0 - d) * 0.9 > (BAYER[posmod(x, 4) + posmod(y, 4) * 4] + 0.5) / 16.0:
				_px(img, x, y, Color(c, 0.55))


## 夜裡火旁邊的地面：越近越亮越暖，交界用網點、壓扁貼在地上（不要直接蓋黃點）
static func _firelit(img: Image, cx: int, cy: int, r: int) -> void:
	if not Look.night:
		return
	for y in range(maxi(0, cy - r / 2), mini(img.get_height(), cy + r / 2 + 1)):
		for x in range(maxi(0, cx - r), mini(img.get_width(), cx + r + 1)):
			var d := Vector2(x - cx, (y - cy) * 2.0).length() / r
			if d < 1.0:
				var t := (1.0 - d) * 4.0
				var k := (floorf(t) + (1.0 if t - floorf(t) > (BAYER[x % 4 + (y % 4) * 4] + 0.5) / 16.0 else 0.0)) / 4.0 * 0.85
				var c := img.get_pixel(x, y)
				img.set_pixel(x, y, c.lerp(Color(minf(1.0, c.r / Look.TINT.r * 1.05), minf(1.0, c.g / Look.TINT.g * 0.78), minf(1.0, c.b / Look.TINT.b * 0.5)), k))


## 天空：六個色階，交界用網點混
static func _sky(img: Image, y0: int, y1: int, top: Color, bottom: Color) -> void:
	top = Look.NIGHT_SKY[0] if Look.night else Look.c(top)
	bottom = Look.NIGHT_SKY[1] if Look.night else Look.c(bottom)
	for y in range(y0, y1):
		var t := float(y - y0) / maxf(1.0, y1 - y0) * 6.0
		for x in img.get_width():
			var k := floorf(t) + (1.0 if t - floorf(t) > (BAYER[x % 4 + (y % 4) * 4] + 0.5) / 16.0 else 0.0)
			img.set_pixel(x, y, top.lerp(bottom, minf(k / 6.0, 1.0)))
	if Look.night:
		_stars(img, y1 - 12, 9)


static func _stars(img: Image, y1: int, s: int) -> void:
	var r := RandomNumberGenerator.new()
	r.seed = s
	for i in 46:
		_px(img, r.randi_range(2, img.get_width() - 3), r.randi_range(2, y1), Color("#fff6d0") if i % 3 else Color("#b9c8ec"))


static func _hills(img: Image, base: int, amp: float, wave: float, phase: float, to: int, c: Color) -> void:
	c = Look.c(c)
	for x in img.get_width():
		var y := base - roundi((sin(x * wave + phase) * 0.6 + sin(x * wave * 2.3 + phase * 1.7) * 0.4) * amp)
		_r(img, x, y, 1, to - y, c)
		_px(img, x, y, c.lightened(0.22))


## 地面：底色＋零星草叢（雪地是淺影）
static func _ground(img: Image, y0: int, c: Color, s: int) -> void:
	c = Look.c(c)
	_r(img, 0, y0, img.get_width(), img.get_height() - y0, c)
	_r(img, 0, y0, img.get_width(), 1, c.lightened(0.3))
	var r := RandomNumberGenerator.new()
	r.seed = s
	for i in int((img.get_height() - y0) * 0.8):
		var x := r.randi_range(1, img.get_width() - 5)
		var y := r.randi_range(y0 + 3, img.get_height() - 3)
		var d := c.darkened(0.14) if i % 3 else c.lightened(0.28)
		_px(img, x, y, d)
		_px(img, x + 2, y, d)
		_px(img, x + 1, y + 1, d)


## 小路：沿著平滑的彎線蓋圓。roads 每項 [點, 起點半寬, 終點半寬]；先畫完所有邊緣再填色，岔路口才不會有接縫
static func _paths(img: Image, roads: Array, c: Color) -> void:
	c = Look.n(c)
	for pas in 2:
		for road: Array in roads:
			var pts: Array = road[0]
			var total := pts.size() - 1
			for i in total:
				var a: Vector2 = pts[i]
				var b: Vector2 = pts[i + 1]
				var pre: Vector2 = pts[maxi(0, i - 1)]
				var post: Vector2 = pts[mini(total, i + 2)]
				var n := maxi(1, int(a.distance_to(b) / 1.5))
				for k in n + 1:
					var t := float(k) / n
					var p := a.cubic_interpolate(b, pre, post, t)
					var rr := lerpf(float(road[1]), float(road[2]), (i + t) / total)
					_disc(img, p.x, p.y, rr + (1.0 if pas == 0 else 0.0), c.darkened(0.16) if pas == 0 else c)


static func _pine(img: Image, fx: int, fy: int, snow: bool, s: int = 1) -> void:
	_r(img, fx, fy - 3, 2, 3, Look.n(Color("#6e4529")))
	var rows := 16 if s == 1 else 26
	for y in rows:
		var hw := 1 + y % 5 + floori(y / 5.0) * 2
		for x in range(-hw, hw + 1):
			var c := Color("#3f7a4a") if x <= 0 else Color("#2f5f3a")
			if absi(x) == hw:
				c = Color("#254c30")
			if snow and (y % 5 < 2 or y == rows - 1):
				c = Color("#ffffff") if x <= 0 else Color("#cfdde8")
			_px(img, fx + x, fy - 3 - rows + y, Look.n(c))


static func _tree(img: Image, kind: String, fx: int, fy: int) -> void:
	match kind:
		"snow": _pine(img, fx, fy, true)
		"pine": _pine(img, fx, fy, false)
		"palm": PS.put(img, "palm", fx, fy, fx > 90, INK)
		"sakura": PS.put(img, "tree", fx, fy, false, INK, {"G": Color("#f3a9c4"), "g": Color("#d97fa4"), "H": Color("#fcd3e1"), "R": Color("#fff3f7")})
		"green": PS.put(img, "tree", fx, fy, false, INK)
		"bamboo", "hydrangea", "pampas": _plant(img, kind, fx, fy)
		"plum": PS.put(img, "tree", fx, fy, false, INK, {"G": Color("#c9506e"), "g": Color("#97365a"), "H": Color("#ef86a0"), "R": Color("#ffe9a8")})
		"maple": PS.put(img, "tree", fx, fy, false, INK, {"G": Color("#e08a3c"), "g": Color("#b8602a"), "H": Color("#f3b45a"), "R": Color("#d9483b")})


## 竹子、藍紫花叢、芒草
static func _plant(img: Image, kind: String, fx: int, fy: int) -> void:
	match kind:
		"bamboo":
			for s: Array in [[-6, 24], [0, 30], [5, 21]]:
				var x := fx + int(s[0])
				var n := int(s[1])
				_box(img, x - 1, fy - n, 5, n, Color("#6fae5a"))
				_r(img, x, fy - n + 1, 1, n - 2, Color("#a5d47c"))
				for y in range(fy - n + 6, fy - 2, 7):
					_r(img, x, y, 3, 1, Color("#3a6b2c"))
				for l: Array in [[-5, 2], [4, 5], [-4, 9]]:
					_r(img, x + int(l[0]), fy - n + int(l[1]), 5, 2, Color("#4e9a4a"))
		"hydrangea":
			_disc(img, fx, fy - 7, 10.0, INK)
			_disc(img, fx, fy - 7, 9.0, Color("#3f8a52"))
			for k in 6:
				var c := Color(["#7f8fe0", "#b48ae0", "#8fb8f0", "#e09ad0", "#7f8fe0", "#b48ae0"][k])
				var p := Vector2(fx - 5 + k % 3 * 5, fy - 11 + k / 3 * 6 + k % 2)
				_disc(img, p.x, p.y, 3.0, c)
				_r(img, int(p.x) - 1, int(p.y) - 2, 2, 1, c.lightened(0.4))
		"pampas":
			for k in 6:
				var x := fx - 8 + k * 3
				var n := 15 + (k * 7) % 9
				for y in n:
					var sx := x + roundi(pow(float(y) / n, 2.0) * (k - 2.5) * 1.6)
					_r(img, sx, fy - y, 1, 1, Color("#6b7a38"))
					if y > n - 9:
						var wide := 1 if y > n - 3 else 2
						_r(img, sx - 1, fy - y, wide + 1, 1, Color("#f3e2b8"))
						_px(img, sx - 1 + wide, fy - y, Color("#cdb27a"))


## 山：左亮右暗，雪和草往下、往上伸出長短不一的尖角
static func _mountain(img: Image, ax: int, top: int, base: int, half: int, still := false) -> void:  # still = 山腳的草不跟著換季（大陸地圖）
	var r := RandomNumberGenerator.new()
	r.seed = half
	var snow := {}
	var grass := {}
	var x0 := -half - 3
	while x0 <= half + 3:  # 一根一根的尖角
		var wide := r.randi_range(5, 9)
		var ls := r.randf_range(0.05, 0.15)
		var lg := r.randf_range(0.05, 0.13)
		for k in wide:
			var tip := 1.0 - absf(k - (wide - 1) * 0.5) / (wide * 0.5)
			snow[x0 + k] = 0.27 + ls * tip
			grass[x0 + k] = 0.84 - lg * tip
		x0 += wide
	for y in range(top, base):
		var t := float(y - top) / (base - top)
		var hw: int = int(half * t) + int([0, 1, 1, 0, 2][y % 5])
		for x in range(-hw, hw + 1):
			var lit := x < sin(y * 0.35) * 2.0 + sin(y * 0.11) * 4.0
			var c := Color("#93a3ae") if lit else Color("#6f8190")
			if t < float(snow.get(x, 0.3)):
				c = Color("#ffffff") if lit else Color("#d3e0ea")
			elif t > float(grass.get(x, 0.8)):
				c = Color("#6fa05c") if lit else Color("#55864a")
				if not still:
					c = Look.day(c)
			elif (x * 5 + y * 3) % 23 == 0 or (x * 5 + y * 3) % 23 == 5:
				c = c.darkened(0.12)
			c = Look.n(c)
			_px(img, ax + x, y, c.darkened(0.35) if absi(x) == hw else c)


static func _cloud(img: Image, cx: int, cy: int, c: Color = Color("#ffffff")) -> void:
	c = Look.n(c)
	for p: Array in [[-22, 0, 44, 7], [-16, -5, 32, 5], [-10, -9, 16, 4], [-19, 7, 38, 2]]:
		_r(img, cx + int(p[0]), cy + int(p[1]), int(p[2]), int(p[3]), c if int(p[1]) < 7 else c.darkened(0.12))


static func _block(img: Image, x: int, y: int, s: int, c: Color) -> void:
	_box(img, x, y, s, s, c)
	_r(img, x + 1, y + 1, s - 2, 1, c.lightened(0.3))
	_r(img, x + 1, y + 1, 1, s - 2, c.lightened(0.3))
	_r(img, x + 1, y + s - 2, s - 2, 1, c.darkened(0.25))
	_r(img, x + s - 2, y + 2, 1, s - 3, c.darkened(0.25))


## 大一點的物件：先畫在自己的小圖上、描外框，再貼到場景
static func _thing(img: Image, kind: String, cx: int, foot: int, off: bool = false) -> void:
	var g := Image.create(38, 38, false, Image.FORMAT_RGBA8)
	var gold := Color("#f5c84c")
	var gd := Color("#c9962a")
	var gl := Color("#fff1a8")
	match kind:
		"cup":
			PixelUi._rect(g, 9, 33, 20, 4, Color("#8b5a34"))
			PixelUi._rect(g, 13, 30, 12, 3, Color("#a8703f"))
			PixelUi._rect(g, 17, 23, 4, 7, gd)
			for hx: float in [8.0, 30.0]:
				PixelUi._disc(g, hx, 11, 6.0, gd)
				for y in range(6, 17):
					for x in 38:
						if Vector2(x + 0.5 - hx, y + 0.5 - 11).length() <= 3.4:
							g.set_pixel(x, y, Color(0, 0, 0, 0))
			for y in 21:
				var hw := 11 if y < 9 else 11 - (y - 8) * (y - 8) / 14
				PixelUi._rect(g, 19 - hw, 3 + y, hw * 2, 1, gold)
				PixelUi._rect(g, 19 + hw - 4, 3 + y, 4, 1, gd)
				if y < 14:
					PixelUi._rect(g, 19 - hw + 2, 3 + y, 2, 1, gl)
			PixelUi._rect(g, 7, 2, 24, 2, gl)
		"star":
			PixelUi._rect(g, 11, 33, 16, 4, Color("#8b5a34"))
			PixelUi._rect(g, 17, 27, 4, 6, gd)
			var pts := PackedVector2Array()
			for k in 10:
				var a := -PI / 2.0 + k * PI / 5.0
				var rr := 16.0 if k % 2 == 0 else 7.0
				pts.append(Vector2(19 + cos(a) * rr, 17 + sin(a) * rr))
			PixelUi._poly(g, pts, gold)
			PixelUi._recolor(g, func(x: int, y: int) -> bool: return y < 28 and x > 21 and x + y > 38, gd)
			PixelUi._recolor(g, func(x: int, y: int) -> bool: return y < 28 and x + y < 28, gl)
		"flag":
			PixelUi._disc(g, 19, 45, 16.0, Color("#6fae5a"))
			PixelUi._recolor(g, func(x: int, y: int) -> bool: return x > 23, Color("#55934a"))
			PixelUi._rect(g, 11, 2, 3, 31, Color("#a8703f"))
			PixelUi._rect(g, 13, 2, 1, 31, Color("#7d5233"))
			for y in 15:
				PixelUi._rect(g, 14, 4 + y, 19 - absi(y - 7) / 2, 1, Color("#e5484d") if y < 10 else Color("#b8363b"))
			PixelUi._rect(g, 15, 6, 12, 1, Color("#f79a94"))
		"ribbon":
			PixelUi._poly(g, PackedVector2Array([Vector2(11, 20), Vector2(18, 20), Vector2(15, 37), Vector2(11, 33), Vector2(6, 35)]), Color("#3b6fb6"))
			PixelUi._poly(g, PackedVector2Array([Vector2(20, 20), Vector2(27, 20), Vector2(32, 35), Vector2(27, 33), Vector2(23, 37)]), Color("#5b8fd6"))
			for k in 12:
				var a := k * TAU / 12.0
				PixelUi._disc(g, 19 + cos(a) * 11.0, 14 + sin(a) * 11.0, 3.2, Color("#e5484d") if k % 2 else Color("#f79a94"))
			PixelUi._disc(g, 19, 14, 10.5, Color("#fffaf0"))
			PixelUi._disc(g, 19, 14, 8.0, gold)
			for p: Array in [[14, 14], [15, 15], [16, 16], [17, 17], [18, 16], [19, 15], [20, 14], [21, 13], [22, 12], [23, 11]]:
				PixelUi._rect(g, int(p[0]), int(p[1]), 2, 3, Color("#7d5233"))
		"calendar":
			PixelUi._rect(g, 4, 6, 30, 30, Color("#fffaf0"))
			PixelUi._rect(g, 4, 6, 30, 8, Color("#e5484d"))
			PixelUi._rect(g, 4, 34, 30, 2, Color("#dccfb2"))
			for x: int in [10, 25]:
				PixelUi._rect(g, x, 2, 3, 8, Color("#8a919c"))
			for k in 12:
				PixelUi._rect(g, 8 + k % 4 * 6, 18 + k / 4 * 5, 4, 3, Color("#f5c84c") if k < 7 else Color("#e6dcc4"))
		"blocks":
			for p: Array in [[4, 25, 0], [15, 25, 2], [26, 25, 3], [9, 14, 1], [20, 14, 4], [15, 3, 0]]:
				PixelUi._block(g, int(p[0]) - 1, int(p[1]), 12, Color(BLOCKS[int(p[2])]))
	if off:  # 還沒有成績：只剩木頭色的輪廓
		for y in 38:
			for x in 38:
				var c := g.get_pixel(x, y)
				if c.a > 0.5:
					g.set_pixel(x, y, Color("#8a5f3c").lerp(Color("#b98a5c"), c.get_luminance()))
	else:
		PixelUi._outline(g)
	img.blend_rect(g, Rect2i(0, 0, 38, 38), Vector2i(cx - 19, foot - 37))


# ================= 季節祭典 =================

func show_festival() -> void:
	m.help_once.call_deferred("festival")
	var ad = m.adventure
	var f := Festivals.current(ad.today())
	var st := Festivals.state(SaveData.store, f)
	SaveData.save_data()
	var done: Array = st["cleared"]
	var lvs := Festivals.levels(f, APictures.PICTURES, LevelLib.count("a"))
	var next := 0
	while next < lvs.size() and (next in done or float(next) in done):
		next += 1
	var isdone := func(k: int) -> bool: return k in done or float(k) in done
	W = ceili(m.size.x / U)
	H = ceili(m.size.y / U)
	var spots := []  # 燈籠的中心（格）
	for k in lvs.size():
		var ys := H - 44.0 - k * (H - 44.0 - 150.0) / 4.0
		spots.append(Vector2i([50, 130, 52, 128, 64][k] * W / 180, int(ys)))
	var paint := func(img: Image) -> void:
		_paint_fest_path(img, f, spots, isdone)
	var tail := [_cream("～" + String(f["end_date"]).substr(5).replace("-", "/"), 24), PageDeco._icon("stamp", 40.0), _cream(str(int(st["tokens"])), 30)]
	_open("fest|%s|%s" % [f["key"], str(done)], tr(String(f["name"])), m.show_main, paint, tail, func() -> void: m._show_help_card("festival", m._close_dialog))
	for k in lvs.size():
		var c: Vector2i = spots[k]
		var rows: Array = LevelLib.load_level("a", int(lvs[k])).get("picture", {}).get("rows", [])
		var cell := floorf(76.0 / maxf(rows.size(), String(rows[0]).length()))
		var pic := PictureView.make(rows, cell, not isdone.call(k))
		pic.position = Vector2(c) * U - pic.size * 0.5
		_view.add_child(pic)
		_hot(c.x - 16, c.y - 18, 32, 36, ad._play_festival.bind(f["key"], k, int(lvs[k])))
	if next < lvs.size():
		var at: Vector2i = spots[next]
		_person(at.x + (28 if at.x < W / 2 else -28), at.y + 20, 1.0 if at.x > W / 2 else -1.0)
	_goods(f, 0.5 * W, 46)


## 攤位上的兩件限定家具：東西放在檯面上，價錢掛在前面
func _goods(f: Dictionary, cx: float, y: float) -> void:
	var items: Array = f["items"]
	for i in items.size():
		var id := String(items[i]["id"])
		var x := cx + (-34 if i == 0 else 34)
		var prev: Control = load("res://scripts/ui/cabin_view.gd").new()
		prev.solo = id
		prev.solo_icon = true
		prev.owned = [id]
		prev.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_put(prev, x - 22, y + 5, 44, 34)
		var has: bool = SaveData.store.owns(id)
		var b := Button.new()
		PixelUi.key(b, Ui.GOOD if has else Color("#fffaf0"))
		b.disabled = has
		b.pressed.connect(func() -> void:
			if Festivals.redeem_item(SaveData.store, f, id):
				SaveData.save_data()
				Sfx.play("win")
				show_festival()
			else:
				Ui.toast(m, tr("祭典章不夠")))
		_put(b, x - 20, y + 35, 40, 16)
		var h := HBoxContainer.new()
		h.set_anchors_preset(Control.PRESET_FULL_RECT)
		h.offset_bottom = -6
		h.alignment = BoxContainer.ALIGNMENT_CENTER
		h.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if has:
			var l := Ui.label(tr("已擁有"), 22, INK)
			l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			Ui.fit_clip(l, 13)
			h.add_child(l)
		else:
			h.add_child(PageDeco._icon("stamp", 36.0))
			h.add_child(Ui.label(str(int(items[i]["cost"])), 28, INK))
		b.add_child(h)


static func _stall(img: Image, x0: int, y0: int, w: int, h: int, col: Color) -> void:
	_r(img, x0 + 4, y0 + 8, w - 8, h - 8, Color("#8a5c38"))      # 攤位裡面（點著燈）
	for x in range(x0 + 14, x0 + w - 8, 11):
		_r(img, x, y0 + 13, 1, h - 34, Color("#7a4f2e"))
	for sx: int in [x0 + w / 4, x0 + w * 3 / 4]:
		_glow(img, sx, y0 + 26, 20, Color("#ffd98a"))
	for x: int in [x0 + 3, x0 + w - 8]:
		_box(img, x, y0 + 4, 5, h - 4, Color("#a8703f"))
		_r(img, x + 1, y0 + 5, 1, h - 6, Color("#c98d55"))
	var n := w / 12
	for k in n:  # 遮雨棚：祭典色和奶油色
		var c := col if k % 2 == 0 else Color("#fff4dc")
		var sx := x0 + k * w / n
		var sw := x0 + (k + 1) * w / n - sx
		_r(img, sx, y0, sw, 12, c)
		_r(img, sx + 1, y0 + 12, sw - 2, 1, c)
		_r(img, sx + 3, y0 + 13, sw - 6, 1, c)
		_r(img, sx, y0 + 10, sw, 1, c.darkened(0.12))
		_r(img, sx, y0, 1, 12, c.darkened(0.18))
	_r(img, x0 - 1, y0 - 2, w + 2, 3, INK)
	_r(img, x0, y0 - 1, w, 1, Color("#a8703f"))
	_box(img, x0 - 2, y0 + h - 22, w + 4, 5, Color("#e0ad74"))      # 檯面
	_r(img, x0 - 1, y0 + h - 21, w + 2, 1, Color("#f2cb95"))
	_box(img, x0, y0 + h - 18, w, 18, Color("#b87c48"))
	for x in range(x0 + 10, x0 + w - 4, 13):
		_r(img, x, y0 + h - 17, 1, 16, Color("#8b5a34"))


## 燈籠：亮的（過關）是奶油黃，還沒點的是灰紙
static func _lantern(img: Image, c: Vector2i, hw: int, hh: int, col: Color, lit: bool) -> void:
	if lit:
		_glow(img, c.x, c.y, hw * 2, Color("#ffd98a"))
	var paper := Color("#ffe9a8") if lit else Color("#e9dfc9")
	for y in range(-hh, hh + 1):
		var t := absf(float(y)) / hh
		var w := hw - (0 if t < 0.55 else roundi((t - 0.55) * (t - 0.55) * 4.9 * hw * 0.5))
		_r(img, c.x - w - 1, c.y + y, w * 2 + 2, 1, INK)
		_r(img, c.x - w, c.y + y, w * 2, 1, paper if posmod(y, 6) != 0 else paper.darkened(0.08))
		_r(img, c.x + w - 3, c.y + y, 3, 1, paper.darkened(0.12))
	for s: int in [-1, 1]:
		var cy := c.y + s * hh + (-3 if s < 0 else 0)
		_box(img, c.x - hw / 2 - 1, cy, hw + 2, 5, col if lit else col.lerp(Color("#8a8378"), 0.45))
	_r(img, c.x - 1, c.y + hh + 5, 2, 5, col)
	if lit:
		_disc(img, c.x + hw - 1, c.y - hh + 3, 5.0, INK)
		_disc(img, c.x + hw - 1, c.y - hh + 3, 4.0, Color("#5baa5a"))
		for p: Array in [[-2, 0], [-1, 1], [0, 0], [1, -1]]:
			_r(img, c.x + hw - 1 + int(p[0]), c.y - hh + 2 + int(p[1]), 1, 2, Color("#fffaf0"))


static func _paint_fest_base(img: Image, f: Dictionary, horizon: int) -> void:
	var p: Dictionary = FEST[f["id"]]
	_sky(img, 0, horizon, Color(String(p["sky"][0])), Color(String(p["sky"][1])))
	if f["id"] in ["snow", "summer", "lantern", "firefly", "star", "moon", "bonfire"]:
		_stars(img, horizon - 30, 7)
	if f["id"] in ["breeze", "rain"]:
		_cloud(img, 26, 62, Color("#ffffff") if f["id"] == "breeze" else Color("#a9b6c8"))
		_cloud(img, img.get_width() - 14, 70, Color("#ffffff") if f["id"] == "breeze" else Color("#97a6bb"))
	if f["id"] == "star":  # 銀河和流星
		var r := RandomNumberGenerator.new()
		r.seed = 9
		for k in 420:
			var x := r.randi_range(0, img.get_width() - 1)
			_px(img, x, 78 - int(x * 0.36) + int(r.randfn(0.0, 6.0)), Color(["#8f9be0", "#cdd6ff", "#6f7cc8"][k % 3]))
		for k in 13:
			if k > 5 or k % 2:  # 尾巴越後面越淡
				_px(img, 2 + k, 50 + k / 2, Color("#fff6d0") if k > 5 else Color("#aab6ea"))
		_r(img, 15, 56, 2, 2, Color("#ffffff"))
	if f["id"] in ["lantern", "moon"]:  # 滿月，露在攤位右邊
		var mx := img.get_width() - 13
		_glow(img, mx, 52, 20, Color("#ffe9a8"))
		_disc(img, mx, 52, 10.0, Color("#fff3c4"))
		_disc(img, mx + 3, 49, 2.0, Color("#efdca0"))
		_disc(img, mx - 4, 55, 1.6, Color("#efdca0"))
	_hills(img, horizon - 8, 9.0, 0.045, 1.0, horizon + 4, Color(String(p["hill"])))
	_ground(img, horizon, Color(String(p["ground"])), 5)


static func _petals(img: Image, id: String) -> void:
	var c: Color = {"snow": Color("#ffffff"), "sakura": Color("#fbc6d8"), "harvest": Color("#e07b35"), "summer": Color("#ffe066"), "onsen": Color("#ffffff"), "lantern": Color("#ffd98a"),
		"breeze": Color("#ffffff"), "firefly": Color("#e6ff8a"), "rain": Color("#dcebf5"), "star": Color("#ffe89a"), "moon": Color("#ffe89a"), "bonfire": Color("#ffa64d")}[id]
	var r := RandomNumberGenerator.new()
	r.seed = 21
	for i in 60 if id in ["snow", "rain"] else 26:
		var x := r.randi_range(0, img.get_width() - 2)
		var y := r.randi_range(30, img.get_height() - 4)
		if id == "rain":  # 雨絲
			_r(img, x, y, 1, 4, c)
			continue
		_px(img, x, y, c)
		if i % 3 == 0:
			_px(img, x + 1, y, c)


## 小路旁的布置：腳底在 y + 14
static func _side_prop(img: Image, id: String, k: int, x: int, y: int) -> void:
	var foot := y + 14
	var odd := k % 2 == 1
	match id:
		"onsen": _hot_pool(img, x, y)
		"lantern": _riddle_rack(img, x, foot)
		"breeze": PS.put(img, "koi_flag" if k in [0, 3] else "paper_pinwheel", x, foot, false, INK)
		"firefly":
			for i in 9:  # 草叢裡的螢火蟲
				var h := 6 + (i * 5) % 8
				_r(img, x - 14 + i * 3, foot - h, 2, h, Color("#5a9a5c") if i % 2 else Color("#23483a"))
			for p: Array in [[-9, -4], [3, -12], [11, 0], [-2, 4]]:
				_glow(img, x + int(p[0]), y + int(p[1]), 6, Color("#e6ff8a"))
				_r(img, x + int(p[0]) - 1, y + int(p[1]) - 1, 2, 2, Color("#fbffd0"))
		"rain":
			_disc(img, x, foot - 1, 3.0, Color("#9cc3dc"))
			for i in range(-3, 4):  # 水窪
				var hw := int(sqrt(1.0 - pow(i / 3.6, 2.0)) * 15.0)
				_r(img, x - hw, foot + i, hw * 2, 1, Color("#9cc3dc") if i > -2 else Color("#6f9cbc"))
			PS.put(img, "stone_frog" if odd else "paper_umbrella", x, foot, false, INK)
		"star": PS.put(img, "tent" if odd else "telescope", x, foot, false, INK)
		"moon":  # 小桌上的白丸子
			_box(img, x - 14, foot - 10, 29, 4, Color("#e0ad74"))
			for s: int in [-11, 9]:
				_box(img, x + s, foot - 7, 4, 8, Color("#a8703f"))
			for p: Array in [[-7, 0], [0, 0], [7, 0], [-4, -5], [3, -5], [0, -10]]:
				_disc(img, x + int(p[0]) + 0.5, foot - 13 + int(p[1]) + 0.5, 4.0, INK)
				_disc(img, x + int(p[0]) + 0.5, foot - 13 + int(p[1]) + 0.5, 3.0, Color("#fffaf0"))
		"bonfire":
			_glow(img, x, y + 4, 20, Color("#ffa64d"))
			PS.put(img, "firepit", x, foot, false, INK)
			PS.put(img, "fire", x, foot - 3, false, INK)


## 溫泉祭：石頭圍起來的熱水池，上面飄熱氣
static func _hot_pool(img: Image, cx: int, cy: int) -> void:
	for y in range(-6, 7):
		var hw := int(sqrt(1.0 - pow(y / 6.5, 2.0)) * 13.0)
		_r(img, cx - hw, cy + y, hw * 2, 1, Color("#7fced6") if y > -3 else Color("#5aaebf"))
	for k in 5:
		_r(img, cx - 8 + k * 3, cy - 1 + (k * 3) % 5, 3, 1, Color("#d8f6f4"))
	for k in 14:
		var a := k * TAU / 14.0
		var p := Vector2(cx + cos(a) * 13.5, cy + sin(a) * 6.5)
		var rr := 2.6 if k % 3 else 3.4
		_disc(img, p.x, p.y, rr + 1.0, INK)
		_disc(img, p.x, p.y, rr, Color("#8c8f99") if k % 2 else Color("#a3a6ae"))
		_disc(img, p.x - 0.6, p.y - 1.2, rr - 1.6, Color("#c9ccd2"))
	for s: Array in [[-7, -14], [1, -18], [8, -13]]:  # 熱氣
		for y in 11:
			_r(img, cx + int(s[0]) + roundi(sin(y * 0.8) * 1.4), cy + int(s[1]) + y, 2, 1, Color("#ffffff"))


## 花燈祭：掛燈謎紙條的木架
static func _riddle_rack(img: Image, cx: int, foot: int) -> void:
	for s: int in [-1, 1]:
		_box(img, cx + s * 14 - 1, foot - 24, 4, 24, Color("#a8703f"))
	_box(img, cx - 18, foot - 26, 38, 4, Color("#c98d55"))
	for k in 5:
		var x := cx - 10 + k * 5
		var c := Color(["#e5484d", "#ffd98a", "#f5a3b8", "#fffaf0", "#e5484d"][k])
		var n := 11 + (k * 5) % 4
		_r(img, x, foot - 22, 3, n, c)
		_r(img, x + 1, foot - 19, 1, n - 5, c.darkened(0.45))


func _paint_fest_path(img: Image, f: Dictionary, spots: Array, isdone: Callable) -> void:
	var p: Dictionary = FEST[f["id"]]
	var col := Color(String(f["color"]))
	_paint_fest_base(img, f, 92)
	var pts := [Vector2(W * 0.5, H + 6)]
	for s: Vector2i in spots:
		pts.append(Vector2(lerpf(s.x, W * 0.5, 0.45), s.y + 18))
	pts.append(Vector2(W * 0.5, 98))
	_paths(img, [[pts, 12.0, 8.0]], Color(String(p["path"])))
	var kept := []  # 已經放了東西的地方，樹要避開
	for k in 4:  # 小路另一側的空地放跟祭典有關的東西
		var at := Vector2i(W - 20 if spots[k].x < W / 2 else 20, spots[k].y + 6)
		_side_prop(img, String(f["id"]), k, at.x, at.y)
		if not f["id"] in ["sakura", "summer", "harvest", "snow"]:
			kept.append(at)
	for t: Array in [[10, 112], [170, 116], [6, 170], [174, 196], [8, 226], [172, 262], [12, 292]]:
		var foot := int(int(t[1]) * H / 320.0)
		if kept.any(func(a: Vector2i) -> bool: return (a.x < W / 2) == (int(t[0]) < 90) and foot > a.y - 20 and foot - 19 < a.y + 14):
			continue
		_tree(img, String(p["tree"]), int(t[0]) * W / 180, int(int(t[1]) * H / 320.0))
	_stall(img, W / 2 - 66, 42, 132, 60, col)
	for k in spots.size():
		var s: Vector2i = spots[k]
		_r(img, s.x - 1, s.y - 24, 3, 50, Color("#6e4529"))  # 燈柱
		_r(img, s.x + 1, s.y - 24, 1, 50, Color("#4a2e1a"))
		_box(img, s.x - 8, s.y - 25, 17, 4, Color("#a8703f"))
		_lantern(img, s, 13, 15, col, isdone.call(k))
	_petals(img, String(f["id"]))


# ================= 冒險 =================

func show_modes() -> void:
	var st = SaveData.store
	var best := int((st.data.get("expedition", {}) as Dictionary).get("best", 0))
	_open("modes", tr("冒險"), m.show_main, _paint_fork)
	var exp_sub: String = (tr("最高第 %d 層") % best if best > 0 else tr("爬塔")) if Unlocks.is_open(st, "expedition") else tr("第 %d 關解鎖") % Unlocks.need("expedition")
	var wk: int = m.adventure._endless_week_best()
	var end_sub: String = (tr("%s 分") % m._comma(wk) if wk > 0 else "") if Unlocks.is_open(st, "endless") else tr("第 %d 關解鎖") % Unlocks.need("endless")
	var go_rec: Callable = m.show_leaderboard.bind(m.LB.ENDLESS)
	var rec: String = tr("排行榜") if m.Release.ONLINE else tr("我的紀錄")
	var list := []  # [木牌, 功能]
	list.append([_hot(4, 40, W * 0.58, H * 0.5 - 40, m.adventure.show_expedition), "expedition"])
	list.append([_hot(W * 0.63, 40, W * 0.35, H * 0.55 - 40, m.adventure.show_endless), "endless"])
	_hot(6, H - 84, 60, 62, go_rec)
	list.append([_sign(8, H * 0.5 - 4, 74, 23, tr("森林探險"), exp_sub, m.adventure.show_expedition), "expedition"])
	list.append([_sign(W - 76, H * 0.55 + 12, 70, 23, tr("無限模式"), end_sub, m.adventure.show_endless), "endless"])
	_sign(6, H - 30, 62, 17, rec, "", go_rec)
	_hot(W - 66, H - 88, 60, 58, m.show_custom)
	_sign(W - 68, H - 30, 62, 17, tr("我的關卡"), "", m.show_custom)
	_person(W * 0.56, H - 34)
	for e: Array in list:
		if String(e[1]) != "":
			m._lock_card(e[0], String(e[1]))
			m._guide_dot(e[0], String(e[1]))
			if not Unlocks.is_open(st, String(e[1])):  # 木牌不要透出後面的山
				e[0].modulate = Color(0.68, 0.68, 0.7) if e[0].get_child_count() > 0 else Color.WHITE


## 冒險頁右下角的小畫架（我的關卡的入口）：畫紙上是一朵小花
static func _small_easel(img: Image, cx: int, foot: int) -> void:
	for s: int in [-1, 1]:
		for y in 56:
			var x := cx + s * (3 + y * 17 / 56)
			_r(img, x - 2, foot - 56 + y, 5, 1, INK)
			_r(img, x - 1, foot - 56 + y, 3, 1, Color("#b87c48"))
	_box(img, cx - 18, foot - 50, 36, 34, Color("#fffdf6"))
	var rows := ["..RR..", ".RYYR.", ".RYYR.", "..RR..", "..G...", "..GG.."]
	var ink := {"R": Color(BLOCKS[0]), "Y": Color(BLOCKS[1]), "G": Color(BLOCKS[2])}
	for y in rows.size():
		for x in 6:
			if ink.has(rows[y][x]):
				_r(img, cx - 12 + x * 4, foot - 45 + y * 4, 4, 4, ink[rows[y][x]])
	_box(img, cx - 21, foot - 17, 42, 5, Color("#e0ad74"))


## 岔路口，左邊上山、右邊是疊進雲裡的方塊塔、前面樹樁上放獎座
func _paint_fork(img: Image) -> void:
	var hz := int(H * 0.55)
	_sky(img, 0, hz, Color("#7fc4ec"), Color("#e6f5fa"))
	_cloud(img, 30, 48)
	_hills(img, hz - 16, 9.0, 0.04, 0.6, hz + 4, Color("#9fc98a"))
	_mountain(img, 56 * W / 180, 58, hz, 64)
	var ax := 56 * W / 180
	_r(img, ax, 42, 2, 18, INK)
	_r(img, ax + 2, 43, 13, 8, INK)
	_r(img, ax + 2, 44, 12, 6, Color("#e5484d"))
	_ground(img, hz, Color("#86b862"), 3)
	var pc := Color("#e6d1a0")
	var fork := Vector2(W * 0.5, H * 0.76)
	_paths(img, [[[Vector2(W * 0.5, H + 8), Vector2(W * 0.55, H - 34), fork], 16.0, 10.0],
		[[fork, Vector2(W * 0.41, H * 0.67), Vector2(W * 0.33, hz + 2)], 10.0, 4.0],
		[[fork, Vector2(W * 0.68, H * 0.69), Vector2(W * 0.78, hz + 14)], 10.0, 6.0]], pc)
	var r := RandomNumberGenerator.new()
	r.seed = 4
	var tx := int(W * 0.79) - 17
	var y := hz + 4
	while y > 46:
		for k in 3:
			_block(img, tx + k * 11 + (1 if (y / 11) % 3 == 0 else 0), y, 12, Color(BLOCKS[r.randi_range(0, 4)]))
		y -= 11
	_cloud(img, tx + 8, 48)
	_cloud(img, tx + 28, 56)
	_cloud(img, tx + 14, 44)
	for t: Array in [[6, 6], [22, 12], [106, 2], [96, 8], [174, 12]]:
		_pine(img, int(t[0]) * W / 180, hz + int(t[1]), Look.snowy())
	for t: Array in [[4, 0.8], [176, 0.7]]:
		_pine(img, int(t[0]) * W / 180, int(H * float(t[1])), Look.snowy(), 2)
	Wood.stump(img, 36, H - 52, 40, 22, Look.c(Color("#5f9446")))
	_thing(img, "cup", 36, H - 49)
	_small_easel(img, W - 37, H - 31)


# ================= 我的紀錄 =================

func show_records() -> void:
	m.help_once.call_deferred("records")
	var st = SaveData.store
	var today: String = m.Dates.today_utc()
	var dr: Dictionary = st.daily_record(today)
	var dd: Dictionary = st.data["daily"]
	var e: Dictionary = st.data["endless"]
	var n_a := LevelLib.count("a")
	var cleared: int = Unlocks.cleared_count(st)
	var perfect: int = st.perfect_count("a")
	var today_txt: String = tr("%s 分") % m._comma(int(dr.get("score", 0))) if not dr.is_empty() else tr("還沒完成")
	# [圖, 名稱, 大字, 點開才看的說明, 有沒有成績]
	var items := [
		["flag", tr("主線關卡"), "%d / %d" % [cleared, n_a], tr("完美通關 %d 關") % perfect, cleared > 0],
		["star", tr("星星"), "%d / %d" % [st.total_stars("a"), n_a * 3], tr("完美通關 %d 關") % perfect, st.total_stars("a") > 0],
		["calendar", tr("每日挑戰"), tr("%d 天") % int(dd.get("best_streak", 0)), tr("今天：%s") % today_txt + "\n" + tr("連續 %d 天・最長 %d 天") % [int(dd.get("streak", 0)), int(dd.get("best_streak", 0))], int(dd.get("best_streak", 0)) > 0],
		["ribbon", tr("完美通關"), str(perfect), tr("完美通關 %d 關") % perfect, perfect > 0],
		["cup", tr("總分"), m._comma(st.total_score()), tr("全部時間・每關最佳分數加總"), st.total_score() > 0],
		["blocks", tr("無限模式"), m._comma(int(e.get("best", 0))), tr("本週最佳 %s 分") % m._comma(m.adventure._endless_week_best()) + "\n" + tr("歷史最佳 %s 分・玩了 %d 局") % [m._comma(int(e.get("best", 0))), int(e.get("games", 0))], int(e.get("best", 0)) > 0],
	]
	var paint := func(img: Image) -> void:
		_paint_shelf(img, items)
	var on := ""
	for it: Array in items:
		on += "1" if it[4] else "0"
	_open("rec|" + on, tr("我的紀錄"), m.show_main, paint, [], func() -> void: m._show_help_card("records", m._close_dialog, true))
	for i in 6:
		var it: Array = items[i]
		var r := _rec_rect(i)
		var b := _hot(r.position.x, r.position.y, r.size.x, r.size.y, func() -> void:
			m._close_dialog()
			load("res://scripts/ui/sign_board.gd").use("note")
			m._dialog = Ui.overlay(m, String(it[1]), String(it[3]), Ui.ACCENT, [[tr("知道了"), m._close_dialog, Ui.ACCENT]]))
		var t := Control.new()
		t.position = Vector2(0, (r.size.y - 22) * U)
		t.size = Vector2(r.size.x, 21) * U
		t.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(t)
		_two_lines(t, String(it[2]), String(it[1]), false, 32)
	_person(W * 0.5, H - 12)


func _rec_rect(i: int) -> Rect2i:
	var top := 34
	var gap := (H - 34 - 48) / 3
	var w := W / 2 - 14
	return Rect2i(11 + (i % 2) * (w + 6), top + i / 2 * gap, w, mini(gap - 2, 76))


## 小木屋牆上的獎座架
func _paint_shelf(img: Image, items: Array) -> void:
	for y in H:  # 原木牆
		var k := y % 15
		var c := Color("#c08a56") if k > 2 else Color("#d8a670")
		if k >= 12:
			c = Color("#9a683c")
		if k == 14:
			c = Color("#6e4529")
		_r(img, 0, y, W, 1, c)
	var r := RandomNumberGenerator.new()
	r.seed = 12
	for i in 60:
		_r(img, r.randi_range(0, W - 8), r.randi_range(0, H / 15) * 15 + r.randi_range(4, 10), r.randi_range(5, 16), 1, Color("#ab7746"))
	_r(img, 0, H - 24, W, 24, Color("#8b5a34"))  # 地板
	_r(img, 0, H - 24, W, 2, Color("#5a3822"))
	for x in range(0, W, 22):
		_r(img, x, H - 22, 1, 22, Color("#6e4529"))
	for i in range(0, 6, 2):
		var a := _rec_rect(i)
		var y := a.end.y - 24
		for x: int in [24, W - 30]:  # 托架
			_box(img, x, y + 20, 6, 9, Color("#8b5a34"))
		_r(img, 10, y + 24, W - 20, 3, Color("#7d5233"))
		Wood.plank(img, 8, y, W - 16, 24, 2 + i)
		_r(img, W / 2, y + 3, 1, 18, Color("#b87c48"))
	for i in 6:
		var a := _rec_rect(i)
		_thing(img, String(items[i][0]), a.position.x + a.size.x / 2, a.end.y - 23, not bool(items[i][4]))


# ================= 我的關卡 =================

func show_custom() -> void:
	var list: Array = SaveData.store.data["custom"]
	_open("cus" + "|".join(_half_done()), tr("我的關卡"), m.show_challenges, _paint_easel, [], func() -> void:
		m.rule_sheet(tr("怎麼玩"), [["brush", tr("畫一張像素圖，就會自動變成保證有解的關卡！")], ["blocks", tr("每種顏色的格數要是 3 的倍數。")]]))
	var cw := 74
	var cx := int(W * 0.42) - cw / 2
	var b := _hot(cx, 48, cw, 74, m._open_editor.bind(-1))
	var t := Control.new()
	t.position = Vector2(0, 48) * U
	t.size = Vector2(cw, 20) * U
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(t)
	_two_lines(t, tr("畫新關卡" if _half_done().is_empty() else "繼續畫"), "", false, 28)
	_hot(W - 48, 74, 44, 62, _import_dialog)
	_sign(W - 48, 131, 44, 17, tr("匯入"), "", _import_dialog)
	var scroll := ScrollContainer.new()
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	_put(scroll, 6, 168, W - 12, H - 170)
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 0)
	grid.add_theme_constant_override("v_separation", 8)
	scroll.add_child(grid)
	var cell := Vector2(floorf((W - 12) * U / 3.0), 228)
	for i in maxi(3, ceili(list.size() / 3.0) * 3):
		grid.add_child(_work(i, list, cell))


## 一張作品：夾在曬衣繩上；點了才出現玩、編輯、分享、刪除
func _work(i: int, list: Array, cell: Vector2) -> Control:
	var b := Button.new()
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.custom_minimum_size = cell
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var has := i < list.size()
	b.disabled = not has
	b.draw.connect(func() -> void:
		var r := Rect2(16, 28, cell.x - 32, cell.y - 36)
		b.draw_rect(Rect2(0, 20, cell.x, 4), INK)
		b.draw_rect(Rect2(0, 24, cell.x, 4), Color("#b07a48"))
		if has:
			b.draw_rect(Rect2(r.position + Vector2(4, 8), r.size), Color(0.23, 0.14, 0.08, 0.28))
			b.draw_rect(r, INK)
			b.draw_rect(r.grow(-4), Color("#fffaf0"))
		else:
			for k in int(r.size.x / 16.0):
				for y: float in [r.position.y, r.end.y - 4]:
					b.draw_rect(Rect2(r.position.x + k * 16, y, 8, 4), Color(0.23, 0.14, 0.08, 0.4))
			for k in int(r.size.y / 16.0):
				for x: float in [r.position.x, r.end.x - 4]:
					b.draw_rect(Rect2(x, r.position.y + k * 16, 4, 8), Color(0.23, 0.14, 0.08, 0.4))
		for x: float in ([r.position.x + 24, r.end.x - 36] if has else []):
			b.draw_rect(Rect2(x, 12, 12, 32), INK)
			b.draw_rect(Rect2(x + 4, 16, 4, 24), Color("#ecc48e")))
	if has:
		var d := ACustom.decode(String(list[i]["code"]))
		if not d.is_empty():
			var rows: Array = d["rows"]
			var pic := PictureView.make(rows, floorf(116.0 / maxf(rows.size(), String(rows[0]).length())))
			pic.position = (Vector2(cell.x * 0.5, 106) - pic.size * 0.5).round()
			b.add_child(pic)
		var l := Ui.label(String(list[i]["name"]), 22, INK)
		l.position = Vector2(26, cell.y - 48)
		l.size = Vector2(cell.x - 52, 30)
		Ui.fit_clip(l, 13)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(l)
		b.pressed.connect(_work_dialog.bind(i))
	return b


func _work_dialog(i: int) -> void:
	var e: Dictionary = SaveData.store.data["custom"][i]
	var d := ACustom.decode(String(e["code"]))
	var pic: Control = null
	if not d.is_empty():
		var rows: Array = d["rows"]
		pic = PictureView.make(rows, floorf(260.0 / maxf(rows.size(), String(rows[0]).length())))
	m._close_dialog()
	var act := func(cb: Callable) -> void:
		m._close_dialog()
		cb.call(i)
	m._dialog = Ui.overlay(m, String(e["name"]), "", Ui.ACCENT, [
		[tr("玩"), act.bind(m._play_custom), Ui.ACCENT], [tr("繼續畫" if not ACustom.draft(e.get("draft")).is_empty() else "編輯"), act.bind(m._open_editor)],
		[tr("分享"), act.bind(m._share_custom)], [tr("刪除"), act.bind(m._ask_delete_custom)], [tr("返回"), m._close_dialog]], pic)


func _import_dialog() -> void:
	m._close_dialog()
	var ed := LineEdit.new()
	ed.placeholder_text = tr("貼上朋友的分享代碼")
	ed.custom_minimum_size = Vector2(480, 76)
	ed.add_theme_font_size_override("font_size", 24)
	m._import_edit = ed
	m._dialog = Ui.overlay(m, tr("匯入"), "", Ui.ACCENT, [[tr("匯入"), func() -> void:
		var n: int = (SaveData.store.data["custom"] as Array).size()
		m._import_code()
		if (SaveData.store.data["custom"] as Array).size() > n:
			m._close_dialog(), Ui.ACCENT], [tr("取消"), m._close_dialog]], ed)


## 畫到一半的新圖（沒有就是空的）
func _half_done() -> Array:
	return ACustom.crop(ACustom.draft(SaveData.store.data["draft"]).get("r", []))


## 畫紙：淡藍方格＋一個大加號；有畫到一半的圖就畫那張圖
static func _canvas(img: Image, x: int, y: int, s: int, rows: Array = []) -> void:
	_box(img, x, y, s, s, Color("#fffdf6"))
	for k in range(6, s - 2, 6):
		_r(img, x + k, y + 1, 1, s - 2, Color("#dbe8ee"))
		_r(img, x + 1, y + k, s - 2, 1, Color("#dbe8ee"))
	var c := Vector2i(x + s / 2, y + 27)
	if not rows.is_empty():
		var o := c - Vector2i(String(rows[0]).length(), rows.size()) * 2
		for edge: bool in [true, false]:  # 先描邊再上色
			for j in rows.size():
				for i in String(rows[j]).length():
					var ch := String(rows[j])[i]
					if ch == ".":
						continue
					if edge:
						_r(img, o.x + i * 4 - 1, o.y + j * 4 - 1, 6, 6, INK)
					else:
						_block_dot(img, o + Vector2i(i, j) * 4, Color(String(ACustom.APictures.COLORS[ch])))
		return
	_r(img, c.x - 5, c.y - 14, 10, 28, INK)
	_r(img, c.x - 14, c.y - 5, 28, 10, INK)
	_r(img, c.x - 4, c.y - 13, 8, 26, Color("#e8823a"))
	_r(img, c.x - 13, c.y - 4, 26, 8, Color("#e8823a"))
	_r(img, c.x - 4, c.y - 13, 2, 26, Color("#f7a663"))


static func _block_dot(img: Image, at: Vector2i, c: Color) -> void:
	_r(img, at.x, at.y, 4, 4, c)
	_r(img, at.x, at.y, 4, 1, c.lightened(0.35))


## 草地上的畫架，信箱收朋友的關卡，作品夾在曬衣繩上
func _paint_easel(img: Image) -> void:
	_sky(img, 0, 118, Color("#7fc4ec"), Color("#e6f5fa"))
	_cloud(img, 26, 52)
	_cloud(img, 158, 58)
	_hills(img, 112, 8.0, 0.045, 1.2, 122, Color("#9fc98a"))
	_ground(img, 118, Color("#86b862"), 8)
	_pine(img, 8, 126, Look.snowy())
	_pine(img, 22, 122, Look.snowy())
	_pine(img, W - 4, 122, Look.snowy())
	var cx := int(W * 0.42)
	for s: int in [-1, 1]:  # 畫架的腳
		for y in range(40, 158):
			_r(img, cx + s * (4 + (y - 40) * 40 / 118) - 2, y, 5, 1, INK)
			_r(img, cx + s * (4 + (y - 40) * 40 / 118) - 1, y, 3, 1, Color("#b87c48"))
	_canvas(img, cx - 37, 48, 74, _half_done())
	_box(img, cx - 42, 121, 84, 6, Color("#e0ad74"))
	for k in 5:  # 顏料
		_block(img, cx - 34 + k * 14, 112, 10, Color(BLOCKS[k]))
	PS.put(img, "mailbox", W - 26, 130, false, INK)
	for x: int in [1, W - 8]:
		Wood.post(img, x, 164, H - 170, x + 3, Look.c(Color("#5f9446")))
