extends Control
## 像素風場景樣本（2026-11-24，啟動參數 --pixel 才出現在人物頁）：沙漠小木屋。
## 背景在低解析度畫布（Image）上一顆一顆畫：天空用 4×4 規則混色點做漸層、金字塔分亮面暗面、
## 木屋每根圓木三階明暗；放大時用最近點取樣、整數倍，像素邊緣不糊。人物每格動畫另外畫在上面。

const PS = preload("res://scripts/ui/pixel_sprites.gd")
const Critters = preload("res://scripts/ui/critters.gd")
const PX := 4  # 一顆像素 = 4 個設計單位

const SKY := ["#e2683c", "#ea7d44", "#f0944c", "#f4ab57", "#f7c165", "#f9d47a", "#fbe29a"]
const BAYER := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const INK := Color("#3a2414")
const SAND := Color("#f0d39a")
const SAND_D := Color("#e2b878")
const SAND_DD := Color("#c99a5c")
const PATH := Color("#f8e6bf")
const LOG_L := Color("#d9a066")
const LOG := Color("#b87c48")
const LOG_D := Color("#8b5a34")
const LOG_END := Color("#ecc48e")
const ROOF := Color("#c8483c")
const ROOF_L := Color("#e0645a")
const ROOF_D := Color("#9a3430")

var _img: Image
var _tex: ImageTexture
var _w := 0
var _h := 0
var _t := 0.0
var _door := Vector2i.ZERO
var _chim := Vector2i.ZERO


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	resized.connect(_rebuild)
	_rebuild()


func _process(delta: float) -> void:
	_t += delta
	queue_redraw()


func _rebuild() -> void:
	var w := int(ceil(size.x / PX))
	var h := int(ceil(size.y / PX))
	if w < 40 or h < 30 or (w == _w and h == _h):
		return
	_w = w
	_h = h
	_img = Image.create(w, h, false, Image.FORMAT_RGBA8)
	_paint()
	_tex = ImageTexture.create_from_image(_img)
	queue_redraw()


func _draw() -> void:
	if _tex == null:
		return
	draw_texture_rect(_tex, Rect2(Vector2.ZERO, Vector2(_w, _h) * PX), false)
	_draw_smoke()
	# 男生在門前的小路上走來走去：每走 3 顆像素換一次腳
	var lo := _w * 0.42
	var hi := _w * 0.62
	var span := hi - lo
	var d := fmod(_t * 10.0, span * 2.0)
	var x := lo + (d if d < span else span * 2.0 - d)
	var face := 1.0 if d < span else -1.0
	var foot_y := _h - 9
	var fx := floorf(x)
	var look: Dictionary = {}
	var par := get_parent()
	if par != null and par.get("people") is Array:
		var ppl: Array = par.get("people")
		if not ppl.is_empty():
			look = ppl[0]
	Critters.person(self, Vector2(fx * PX, (foot_y + 1) * PX), PX / 0.14, _t, face, true, false, look, fx / 3.0 * PI)


## 煙囪的煙：三團用棋盤格半透明的圓，慢慢往上飄
func _draw_smoke() -> void:
	for k in 3:
		var ph := fmod(_t * 0.25 + k / 3.0, 1.0)
		var c := Vector2(_chim.x + ph * 4.0, _chim.y + 1 - ph * 12.0).floor()
		var r := 1.5 + ph * 2.0
		for yy in range(-3, 4):
			for xx in range(-3, 4):
				if Vector2(xx, yy).length() > r:
					continue
				if (int(c.x) + xx + int(c.y) + yy) % 2 == 1 and ph > 0.7:
					continue  # 快散掉時變成網點
				draw_rect(Rect2((c.x + xx) * PX, (c.y + yy) * PX, PX, PX), Color("#f2e4d4"))


func _pp(x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < _w and y < _h:
		_img.set_pixel(x, y, c)


func _bayer(x: int, y: int) -> float:
	return (float(BAYER[(x % 4) + (y % 4) * 4]) + 0.5) / 16.0


func _paint() -> void:
	var hz := int(_h * 0.5)
	_sky(hz)
	_sun(int(_w * 0.66), int(hz * 0.42), 7)
	PS.blit(_img, "cloud", int(_w * 0.28), int(hz * 0.14))
	PS.blit(_img, "cloud", int(_w * 0.74), int(hz * 0.06), true)
	_pyramid(int(_w * 0.58), hz, 25, 20, Color("#eab67a"), Color("#d49763"))
	_pyramid(int(_w * 0.98), hz, 18, 15, Color("#eab67a"), Color("#d49763"))
	_pyramid(int(_w * 0.76), hz + 1, 16, 12, Color("#e3a86a"), Color("#c38552"))
	_ground(hz)
	var hx := 5
	var base := hz + 10
	_house(hx, base)
	_path(_door.x + 4, base)
	PS.blit(_img, "cactus", int(_w * 0.33), _h - 22, false, Color("#2f5a2a"))
	PS.blit(_img, "palm", int(_w * 0.84), _h - 32, false, Color("#2f4a24"))


## 天空：七階顏色，相鄰兩階之間用規則網點混色
func _sky(hz: int) -> void:
	var n := SKY.size()
	for y in hz:
		var f := float(y) / float(maxi(1, hz - 1)) * (n - 1)
		var b := int(f)
		var fr := f - b
		for x in _w:
			var k := mini(b + (1 if fr > _bayer(x, y) else 0), n - 1)
			_pp(x, y, Color(String(SKY[k])))


func _sun(cx: int, cy: int, r: int) -> void:
	for y in range(-r - 3, r + 4):
		for x in range(-r - 3, r + 4):
			var d := Vector2(x, y).length()
			if d <= r - 1.2:
				_pp(cx + x, cy + y, Color("#fff4b8") if (x < -1 and y < -1 and d < r - 3) else Color("#ffe98a"))
			elif d <= r:
				_pp(cx + x, cy + y, Color("#ffd166"))
			elif d <= r + 2.5 and (cx + x + cy + y) % 2 == 0:
				_pp(cx + x, cy + y, _img.get_pixel(cx + x, cy + y).lightened(0.22))  # 光暈網點


## 金字塔：左邊受光、右邊背光，每三排一條石塊縫
func _pyramid(ax: int, base: int, half: int, height: int, lit: Color, shade: Color) -> void:
	for i in height:
		var y := base - height + i
		var hw := int(round(float(half) * float(i + 1) / float(height)))
		for x in range(ax - hw, ax + hw + 1):
			var c := lit if x < ax else shade
			if i % 3 == 2:
				c = c.darkened(0.1)
			if x == ax - hw and i > 0:
				c = lit.lightened(0.15)  # 受光的稜線
			_pp(x, y, c)


func _ground(hz: int) -> void:
	for y in range(hz, _h):
		for x in _w:
			var c := SAND
			if y < hz + 2:
				c = SAND_D
			elif y < hz + 6 and _bayer(x, y) > float(y - hz - 2) / 4.0:
				c = SAND_D
			_pp(x, y, c)
	# 沙地上的小草與小石子（固定種子，每次都一樣）
	var r := RandomNumberGenerator.new()
	r.seed = 2411
	for _k in int(_w * _h / 220.0):
		var x := r.randi_range(0, _w - 3)
		var y := r.randi_range(hz + 3, _h - 2)
		if r.randf() < 0.6:
			_pp(x, y, SAND_DD)
			_pp(x + 2, y, SAND_DD)
			_pp(x + 1, y + 1, SAND_DD)
		else:
			_pp(x, y, SAND_D)
			_pp(x + 1, y, Color("#fbe7c0"))


## 門前小路：往下越來越寬，兩邊一排淡淡的邊
func _path(cx: int, top: int) -> void:
	for y in range(top, _h):
		var t := float(y - top)
		var l := int(cx - 4 - t * 0.35)
		var rr := int(cx + 4 + t * 0.9)
		for x in range(l, rr + 1):
			_pp(x, y, SAND_D if (x == l or x == rr) else PATH)


## 小木屋：圓木牆（每根三階明暗、兩端露出年輪）、紅瓦屋頂、亮燈的窗、木門、石頭煙囪
func _house(x0: int, base: int) -> void:
	var w := 44
	var wh := 20
	var top := base - wh
	var rh := 13
	# 地上的影子
	for x in range(x0 - 2, x0 + w + 5):
		_pp(x, base, SAND_DD)
		if x % 2 == 0:
			_pp(x + 1, base + 1, SAND_D)
	# 煙囪（先畫，屋頂蓋住下半）
	var chx := x0 + w - 13
	_chim = Vector2i(chx + 3, top - rh - 7)
	for y in range(top - rh - 5, top - 4):
		for x in range(chx, chx + 6):
			var c := Color("#8d929c")
			if (y + (2 if (x - chx) >= 3 else 0)) % 4 == 0:
				c = Color("#6f747e")
			if x == chx or x == chx + 5:
				c = INK
			_pp(x, y, c)
	for x in range(chx - 1, chx + 7):
		_pp(x, top - rh - 6, INK)
		_pp(x, top - rh - 5, Color("#5f646d") if x != chx - 1 and x != chx + 6 else INK)
	_door = Vector2i(x0 + w - 16, base - 14)
	# 牆：一根圓木 4 排（亮、中、中、暗）
	for y in range(top, base):
		var band := (y - top) % 4
		var c: Color = [LOG_L, LOG, LOG, LOG_D][band]
		for x in range(x0, x0 + w):
			_pp(x, y, c)
		_pp(x0 - 1, y, INK)
		_pp(x0 + w, y, INK)
		if band == 1 or band == 2:  # 圓木兩端突出來的年輪
			for ex in [x0 - 2, x0 + w + 1]:
				_pp(ex, y, LOG_END)
			_pp(x0 - 3, y, INK)
			_pp(x0 + w + 2, y, INK)
		elif band == 0 or band == 3:
			_pp(x0 - 2, y, INK)
			_pp(x0 + w + 1, y, INK)
	for x in range(x0 - 1, x0 + w + 1):
		_pp(x, base - 1, INK)
	# 窗：木框＋暖色燈光＋十字窗格，左上角一點反光
	var wx := x0 + 5
	var wy := top + 4
	for y in range(wy - 1, wy + 9):
		for x in range(wx - 1, wx + 12):
			_pp(x, y, INK)
	for y in range(wy, wy + 8):
		for x in range(wx, wx + 11):
			var c := Color("#ffe48a")
			if y >= wy + 5:
				c = Color("#f7c95c")
			if x == wx + 5 or y == wy + 3:
				c = LOG_D
			_pp(x, y, c)
	_pp(wx + 1, wy + 1, Color("#fff8d8"))
	_pp(wx + 2, wy + 1, Color("#fff8d8"))
	_pp(wx + 1, wy + 2, Color("#fff8d8"))
	for x in range(wx - 2, wx + 13):  # 窗台
		_pp(x, wy + 9, LOG_L)
		_pp(x, wy + 10, INK)
	# 門：直條木板、門把
	var dx := _door.x
	var dy := _door.y
	for y in range(dy - 1, base):
		for x in range(dx - 1, dx + 10):
			var c := INK
			if y >= dy and x >= dx and x < dx + 9:
				c = Color("#7a4a2a")
				if (x - dx) % 3 == 2:
					c = Color("#5e3820")
				if y == dy:
					c = Color("#94603a")
			_pp(x, y, c)
	_pp(dx + 7, dy + 7, Color("#f5c84c"))
	_pp(dx + 7, dy + 8, Color("#c99a2e"))
	# 屋頂：梯形，每兩排一層瓦片、錯開的瓦縫，最上面一排亮、屋簷下一排深色
	var ax := x0 + (w >> 1)
	for i in rh:
		var y := top - rh + i
		var hw := int(lerpf(w / 2.0 - 9.0, w / 2.0 + 4.0, float(i) / float(rh - 1)))
		for x in range(ax - hw, ax + hw + 1):
			var c := ROOF
			if i % 2 == 1:
				c = ROOF_D if ((x + (i >> 1) * 2) % 5 == 0) else ROOF
			if i % 2 == 0 and i > 0:
				c = ROOF_L if (x - ax + 40) % 7 < 2 else ROOF
			if i == 0:
				c = ROOF_L
			if x == ax - hw or x == ax + hw or i == rh - 1:
				c = INK
			_pp(x, y, c)
	for x in range(ax - int(w / 2.0 - 9.0), ax + int(w / 2.0 - 9.0) + 1):
		_pp(x, top - rh - 1, INK)
