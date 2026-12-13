extends RefCounted
## 主頁主題裝飾的像素版（--pixel，2026-11-24）：home_deco.gd 在像素模式下改呼叫這裡。
## 不動的景物（樹枝、月亮、蜘蛛網、地面、南瓜、籬笆…）畫在低解析度 Image 上快取；
## 會動的（燈泡閃、彩旗飄、雲飄、蜘蛛、蘑菇發光、浪花）和前景粒子每格用一格一格的方塊畫。

const PS = preload("res://scripts/ui/pixel_sprites.gd")
const U := 4                       # 一格像素 = 4px
const INK := Color("#3a2414")
const BAYER := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

static var _cache := {}


# ================= 共用 =================

static func _cell(ci: CanvasItem, x: int, y: int, c: Color, w: int = 1, h: int = 1) -> void:
	ci.draw_rect(Rect2(x * U, y * U, w * U, h * U), c)


static func _bay(x: int, y: int) -> float:
	return (float(BAYER[posmod(x, 4) + posmod(y, 4) * 4]) + 0.5) / 16.0


static func _pp(img: Image, x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < img.get_width() and y < img.get_height():
		img.set_pixel(x, y, c)


static func _rect(img: Image, x: int, y: int, w: int, h: int, c: Color) -> void:
	for yy in range(y, y + h):
		for xx in range(x, x + w):
			_pp(img, xx, yy, c)


static func _disc(img: Image, cx: int, cy: int, r: float, c: Color) -> void:
	var ri := ceili(r)
	for yy in range(-ri, ri + 1):
		for xx in range(-ri, ri + 1):
			if Vector2(xx, yy).length() <= r:
				_pp(img, cx + xx, cy + yy, c)


static func _line(img: Image, a: Vector2i, b: Vector2i, c: Color) -> void:
	var n := maxi(absi(b.x - a.x), absi(b.y - a.y))
	for i in n + 1:
		var f := float(i) / float(maxi(1, n))
		_pp(img, roundi(lerpf(a.x, b.x, f)), roundi(lerpf(a.y, b.y, f)), c)


## 地面：上緣起伏、最上一排亮色、上方一排網點過渡
static func _ground(img: Image, rows: int, col: Color, top: Color, amp: float) -> void:
	var gw := img.get_width()
	var gh := img.get_height()
	for x in gw:
		var y0 := gh - rows - roundi(sin(x * 0.11) * amp + sin(x * 0.037 + 1.0) * amp * 0.6)
		for y in range(y0, gh):
			_pp(img, x, y, top if y == y0 else col)
		if _bay(x, y0 - 1) < 0.5:
			_pp(img, x, y0 - 1, Color(top, top.a * 0.6))


## 一根從畫面上角伸出來的樹枝（side 0 左、1 右）；回傳可以長花／葉子的點
static func _branch(img: Image, side: int, length: int, bark: Color) -> Array[Vector2i]:
	var gw := img.get_width()
	var out: Array[Vector2i] = []
	var dark := bark.darkened(0.3)
	for i in length:
		var x := i if side == 0 else gw - 1 - i
		var y := 2 + roundi(i * 0.3 + sin(i * 0.13) * 2.0)
		var th := 3 if i < length * 0.35 else (2 if i < length * 0.75 else 1)
		for k in th:
			_pp(img, x, y + k, bark if k < th - 1 or th == 1 else dark)
		if i % 7 == 4:
			out.append(Vector2i(x, y + th))
	# 兩根小分枝
	for f: float in [0.3, 0.6]:
		var i := int(length * f)
		var x := i if side == 0 else gw - 1 - i
		var y := 2 + roundi(i * 0.3 + sin(i * 0.13) * 2.0)
		var dir := 1 if side == 0 else -1
		var up := f < 0.5
		for j in 10:
			var p := Vector2i(x + dir * j, y + (-(j >> 1) if up else (j >> 1) + 2))
			_pp(img, p.x, p.y, bark)
			if j == 9:
				out.append(p + Vector2i(0, 1))
	return out


## 五瓣小花（中心黃色）
static func _blossom(img: Image, c: Vector2i, petal: Color, big: bool) -> void:
	var dark := petal.darkened(0.18)
	var offs := [Vector2i(0, -1), Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, 1)]
	if big:
		offs += [Vector2i(-1, -1), Vector2i(1, -1), Vector2i(-2, 0), Vector2i(2, 0), Vector2i(-1, 1), Vector2i(1, 1), Vector2i(0, -2), Vector2i(0, 2)]
	for o: Vector2i in offs:
		_pp(img, c.x + o.x, c.y + o.y, dark if o.y > 0 and o.x >= 0 else petal)
	_pp(img, c.x, c.y, Color("#f7d77a"))


## 第 k 顆粒子的位置（畫面座標），dir 1 往下、-1 往上；左右擺動
static func _pos(size: Vector2, t: float, k: int, speed: float, dir: float, sway: float = 24.0) -> Vector2i:
	var w := size.x + 60.0
	var h := size.y + 80.0
	var x := fmod(k * 137.0 + t * speed * 0.25, w) - 30.0 + sin(t * 0.8 + k * 1.7) * sway
	var y := fmod(k * 211.0 + t * speed * (0.6 + (k % 5) * 0.15), h)
	if dir < 0:
		y = h - y
	return Vector2i(floori(x / U), floori((y - 40.0) / U))


## 三角彩旗：一條繩子垂下來，每面旗子尖端隨風擺
static func _bunting(ci: CanvasItem, gw: int, t: float, cols: Array, sag: float) -> void:
	var rope := Color(0.4, 0.28, 0.16, 0.8)
	var ry := func(x: int) -> int: return 1 + roundi(sin(PI * float(x) / float(gw)) * sag)
	for x in gw:
		_cell(ci, x, int(ry.call(x)), rope)
	var n := 14
	var fw := 9
	for k in n:
		var x0 := int(float(gw) * (k + 0.5) / n) - (fw >> 1)
		var col: Color = cols[k % cols.size()]
		var sway := roundi(sin(t * 2.0 + k) * 1.0)
		var top := int(ry.call(x0 + (fw >> 1))) + 1
		for r in 7:
			var half := roundi((1.0 - r / 7.0) * (fw >> 1))
			var cx := x0 + (fw >> 1) + (sway if r >= 4 else 0)
			for x in range(cx - half, cx + half + 1):
				_cell(ci, x, top + r, col.lightened(0.2) if r == 0 else (col.darkened(0.15) if x == cx + half else col))


## 飄動的雲（一團一團的像素）
static func _cloud(ci: CanvasItem, cx: int, cy: int, col: Color) -> void:
	var shade := col.darkened(0.12)
	for blob: Vector3i in [Vector3i(0, 0, 5), Vector3i(5, 1, 4), Vector3i(-5, 1, 4), Vector3i(2, -3, 4)]:
		var r := blob.z
		for yy in range(-r, r + 1):
			for xx in range(-r - 1, r + 2):
				if Vector2(xx * 0.8, yy).length() <= r and cy + blob.y + yy <= cy + 4:
					_cell(ci, cx + blob.x + xx, cy + blob.y + yy, shade if cy + blob.y + yy >= cy + 3 else col)


# ================= 後面的景物 =================

static func draw_back(ci: Control, kind: String, t: float) -> void:
	var gw := ceili(ci.size.x / U)
	var gh := ceili(ci.size.y / U)
	if gw <= 0 or gh <= 0:
		return
	var key := "%s|%d|%d" % [kind, gw, gh]
	if not _cache.has(key):
		var img := Image.create(gw, gh, false, Image.FORMAT_RGBA8)
		_paint_static(img, kind)
		_cache[key] = ImageTexture.create_from_image(img)
	ci.draw_texture_rect(_cache[key], Rect2(0, 0, gw * U, gh * U), false)
	_draw_dynamic(ci, kind, t, gw, gh)


## 一棵像素松樹（三層）：腳底 (x, y)、高 hh
static func _pine(img: Image, x: int, y: int, hh: int, col: Color) -> void:
	_rect(img, x - 1, y - 3, 2, 3, Color("#7d5530"))
	for i in hh - 3:
		var hw := 1 + (i % maxi(3, (hh - 3) / 3)) + i / 5
		for dx in range(-hw, hw + 1):
			_pp(img, x + dx, y - hh + i, col.lightened(0.1) if dx < 0 else col.darkened(0.12))


static func _paint_static(img: Image, kind: String) -> void:
	var gw := img.get_width()
	var gh := img.get_height()
	match kind:
		"camp":  # 底下一排松林、草地，角落一頂小帳篷
			for k in 13:
				_pine(img, 4 + k * 15 + (k * 7) % 5, gh - 4, 20 + (k * 11) % 9, Color("#bcd0a4"))
			_ground(img, 5, Color("#b9cf94"), Color("#cfe0ae"), 1.2)
			PS.put(img, "tent", gw - 22, gh - 2, false, INK)
		"petals":  # 櫻花：上角開花的樹枝、下緣落花
			for side in 2:
				var pts := _branch(img, side, int(gw * 0.42), Color("#7a4a3a"))
				for k in pts.size():
					_blossom(img, pts[k] + Vector2i(0, 1), Color("#f7b6cc") if k % 2 == 0 else Color("#fbd3e0"), k % 3 != 2)
			for k in 70:
				var x := posmod(k * 53, gw)
				var y := gh - 2 - (k % 3)
				_rect(img, x, y, 2, 1, Color("#f7b6cc") if k % 2 == 0 else Color("#fbd3e0"))
		"snow":  # 聖誕：下緣雪堆（燈串在動態那邊畫）
			_ground(img, 6, Color("#fbfdff"), Color("#dbe8f4"), 1.5)
			for k in 20:
				_pp(img, posmod(k * 37, gw), gh - 2 - (k % 4), Color("#cfe0ee"))
		"bats":  # 萬聖節：右上滿月、左上蜘蛛網、下緣南瓜
			var mc := Vector2i(gw - 16, 13)
			_disc(img, mc.x, mc.y, 11.5, Color("#fff4d0"))
			for yy in range(-12, 13):
				for xx in range(-12, 13):
					var d := Vector2(xx, yy).length()
					if d <= 11.5 and d > 9.5 and xx + yy > 4 and _bay(xx, yy) < 0.6:
						_pp(img, mc.x + xx, mc.y + yy, Color("#ead9a8"))
			for cr: Vector3i in [Vector3i(4, -3, 2), Vector3i(-3, 3, 3), Vector3i(3, 5, 1)]:
				_disc(img, mc.x + cr.x, mc.y + cr.y, cr.z, Color("#ead9a8"))
			var web := Color(0.3, 0.25, 0.35, 0.55)
			var ends: Array[Vector2i] = []
			for k in 7:
				var a := PI * 0.5 * k / 6.0
				var e := Vector2i(roundi(cos(a) * 30.0), roundi(sin(a) * 30.0))
				_line(img, Vector2i.ZERO, e, web)
				ends.append(e)
			for r: float in [8.0, 16.0, 24.0]:
				for k in 6:
					var a0 := PI * 0.5 * k / 6.0
					var a1 := PI * 0.5 * (k + 1) / 6.0
					var am := (a0 + a1) * 0.5
					var p0 := Vector2i(roundi(cos(a0) * r), roundi(sin(a0) * r))
					var p1 := Vector2i(roundi(cos(a1) * r), roundi(sin(a1) * r))
					var pm := Vector2i(roundi(cos(am) * (r - 1.5)), roundi(sin(am) * (r - 1.5)))
					_line(img, p0, pm, web)
					_line(img, pm, p1, web)
			_ground(img, 4, Color("#3b2f52", 0.35), Color("#3b2f52", 0.5), 1.0)
			for k in 5:
				var x := 15 + int(k * (gw - 30) / 4.0)
				PS.put(img, "pumpkin_lit" if k % 2 == 0 else "pumpkin", x, gh - 1, false, INK)
		"leaves":  # 秋天：上角楓樹枝、下緣落葉堆
			var lc := [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a"), Color("#a3683a")]
			for side in 2:
				var pts := _branch(img, side, int(gw * 0.38), Color("#6e4529"))
				for k in pts.size():
					var p: Vector2i = pts[k]
					PS.put(img, "maple", p.x, p.y + 5, k % 2 == 1, Color(0, 0, 0, 0), {"L": lc[k % 3]})
			for k in 46:
				PS.put(img, "maple", posmod(k * 41, gw), gh + 1 - (k % 4), k % 2 == 0, Color(0, 0, 0, 0), {"L": lc[k % 4]})
		"sprinkles":  # 甜點：下緣甜甜圈和棒棒糖（彩旗在動態那邊畫）
			for k in 6:
				var x := 13 + int(k * (gw - 26) / 5.0)
				if k % 2 == 0:
					var c := Vector2i(x, gh - 7)
					_disc(img, c.x, c.y, 5.6, Color("#c98a50"))
					_disc(img, c.x, c.y, 5.0, Color("#e8b07a"))
					for yy in range(-5, 2):
						for xx in range(-5, 6):
							if Vector2(xx, yy).length() <= 4.6 and yy < (0 if absi(xx) % 3 == 0 else 1):
								_pp(img, c.x + xx, c.y + yy, Color("#f48fb1"))
					for sp: Vector2i in [Vector2i(-3, -2), Vector2i(2, -3), Vector2i(3, -1), Vector2i(-2, -4), Vector2i(0, -4)]:
						_pp(img, c.x + sp.x, c.y + sp.y, [Color("#80cbc4"), Color("#fffaf0"), Color("#ffd180")][posmod(sp.x, 3)])
					_disc(img, c.x, c.y, 1.6, Color(0, 0, 0, 0))
				else:
					PS.put(img, "lollipop" if k != 3 else "candy_cane", x, gh - 1, false, INK)
		"fireflies":  # 夏夜：彎月、下緣草叢（星星在動態那邊閃）
			var mc := Vector2i(gw - 18, 11)
			_disc(img, mc.x, mc.y, 7.0, Color("#fff4d0"))
			_disc(img, mc.x + 3, mc.y - 2, 6.0, Color(0, 0, 0, 0))
			for x in gw:
				var hgt := 2 + posmod(x * 7, 5) + (2 if posmod(x, 9) == 0 else 0)
				for y in range(gh - hgt, gh):
					_pp(img, x, y, Color("#2f5f44") if posmod(x, 2) == 0 else Color("#3f7a54"))
		"butterflies":  # 野餐：下緣草地小花（彩旗在動態那邊畫）
			_ground(img, 4, Color("#95d46e", 0.85), Color("#b5e48c"), 1.0)
			for k in 14:
				var c := Vector2i(6 + int(k * (gw - 12) / 13.0), gh - 4 - (k % 2) * 2)
				_blossom(img, c, [Color("#fffaf0"), Color("#f5c84c"), Color("#f48fb1")][k % 3], false)
		"hay":  # 牧場：下緣木籬笆
			var y := gh - 12
			var rail := Color("#b5895a")
			_rect(img, 0, y + 3, gw, 2, rail)
			_rect(img, 0, y + 8, gw, 2, rail)
			_rect(img, 0, y + 5, gw, 1, rail.darkened(0.2))
			_rect(img, 0, y + 10, gw, 1, rail.darkened(0.2))
			var x := 1
			while x < gw:
				for yy in range(y - 2, gh):
					for xx in 4:
						if yy == y - 2 and (xx == 0 or xx == 3):
							continue
						_pp(img, x + xx, yy, Color("#b08a5c") if xx == 3 else (Color("#e8c99a") if xx == 0 else Color("#d9b886")))
				x += 10
		"rain":  # 雨天：下緣水窪（雲和漣漪在動態那邊畫）
			for k in 4:
				var c := Vector2i(20 + int(k * (gw - 40) / 3.0), gh - 5)
				for yy in range(-2, 3):
					for xx in range(-15, 16):
						if Vector2(xx / 15.0, yy / 2.4).length() <= 1.0:
							_pp(img, c.x + xx, c.y + yy, Color("#c3d3e2", 0.8) if yy < 0 else Color("#a9bdd1", 0.7))
		"glow":  # 蘑菇森林：下緣發光蘑菇（光暈和垂藤在動態那邊畫）
			for k in 6:
				var c := Vector2i(13 + int(k * (gw - 26) / 5.0), gh - 1)
				var col: Color = [Color("#5fd0e0"), Color("#e5484d"), Color("#9b6bd6")][k % 3]
				_rect(img, c.x - 1, c.y - 5, 3, 5, Color("#f4f1ea"))
				_rect(img, c.x + 1, c.y - 5, 1, 5, Color("#d8d2c4"))
				for yy in range(-4, 1):
					for xx in range(-5, 6):
						if Vector2(xx / 5.5, yy / 4.5).length() <= 1.0:
							_pp(img, c.x + xx, c.y - 6 + yy, col.darkened(0.2) if yy == 0 else col)
				_pp(img, c.x - 2, c.y - 8, Color.WHITE)
				_pp(img, c.x + 2, c.y - 7, Color.WHITE)
		"sand":  # 沙漠：大太陽、遠方金字塔、下緣沙丘
			var sc := Vector2i(gw - 16, 14)
			_disc(img, sc.x, sc.y, 9.5, Color("#ffc95a"))
			_disc(img, sc.x, sc.y, 7.5, Color("#ffd27a"))
			_disc(img, sc.x - 2, sc.y - 2, 3.0, Color("#ffe3a0"))
			for k in 2:
				var px := 15 + k * 22
				var ph := 15 - k * 5
				var base := gh - 4
				for r in ph:
					var y := base - r
					var half := ph - r
					for x in range(px - half, px + half + 1):
						var c := Color("#e8c07a") if x <= px else Color("#c9985a")
						if posmod(r, 3) == 0:
							c = c.darkened(0.08)
						_pp(img, x, y, Color(c, 0.85))
			_ground(img, 4, Color("#ecd08e"), Color("#f5e0a8"), 2.0)
			for k in 12:
				_rect(img, posmod(k * 29, gw), gh - 2 - (k % 2), 3, 1, Color("#d9b870"))
		"bubbles":  # 海灘：右上太陽、下緣沙灘（光芒、浪花在動態那邊畫）
			var sc := Vector2i(gw - 15, 13)
			_disc(img, sc.x, sc.y, 8.0, Color("#ffd27a"))
			_disc(img, sc.x, sc.y, 6.5, Color("#ffe08a"))
			_ground(img, 6, Color("#f2dca8"), Color("#f7e8c4"), 0.6)
			for k in 18:
				_pp(img, posmod(k * 31, gw), gh - 1 - (k % 4), Color("#e0c48e"))
			PS.put(img, "starfish", gw - 24, gh - 1, false, INK)


static func _draw_dynamic(ci: Control, kind: String, t: float, gw: int, gh: int) -> void:
	match kind:
		"camp":  # 營地燈串：三段垂下來的電線，暖黃燈泡慢慢一亮一暗（2026-12-13 開發者：「露營元素偏少」）
			var seg := gw / 3.0
			for x in gw:
				_cell(ci, x, 1 + roundi(sin(PI * fmod(x / seg, 1.0)) * 5.0), Color("#8b6a4a"))
			var k := 0
			var bx := 6
			while bx < gw - 4:
				var y := 2 + roundi(sin(PI * fmod(bx / seg, 1.0)) * 5.0)
				var glow := 0.55 + 0.45 * sin(t * 1.3 + k * 1.9)
				_cell(ci, bx - 1, y, Color("#6e4529"), 3, 1)
				_cell(ci, bx - 2, y + 1, Color(1.0, 0.83, 0.35, 0.18 + 0.2 * glow), 5, 4)
				_cell(ci, bx - 1, y + 1, Color("#f5b941").lerp(Color("#ffe27a"), glow), 3, 3)
				_cell(ci, bx - 1, y + 1, Color("#fff6c8"))
				bx += 13
				k += 1
		"snow":  # 燈串：四段垂下來的電線，燈泡輪流閃
			var cols := [Color("#e5484d"), Color("#f5c84c"), Color("#3fa34d"), Color("#3b7ddd")]
			var seg := gw / 4.0
			var wire := func(x: int) -> int: return 5 + roundi(sin(PI * fmod(x / seg, 1.0)) * 4.0)
			var prev := int(wire.call(0))
			for x in gw:
				var y := int(wire.call(x))
				for yy in range(mini(prev, y), maxi(prev, y) + 1):
					_cell(ci, x, yy, Color("#2c6e49"))
				prev = y
			var k := 0
			var x := 3
			while x < gw - 1:
				var y := int(wire.call(x)) + 1
				var on := fmod(t * 1.5 + k * 0.37, 1.0) > 0.35
				var c: Color = cols[k % 4]
				if on:
					for o: Vector2i in [Vector2i(-1, 1), Vector2i(2, 1), Vector2i(-1, 2), Vector2i(2, 2), Vector2i(0, 4), Vector2i(1, 4)]:
						_cell(ci, x + o.x, y + o.y, Color(c, 0.3))
				_cell(ci, x, y, Color("#1f4f35"), 2, 1)
				_cell(ci, x, y + 1, c if on else c.darkened(0.45), 2, 3)
				if on:
					_cell(ci, x, y + 1, c.lightened(0.5))
				x += 7
				k += 1
		"bats":  # 蜘蛛垂下來晃
			var sy := 17 + roundi(sin(t) * 2.0)
			for y in sy:
				_cell(ci, 17, y, Color(0.3, 0.25, 0.35, 0.6))
			_cell(ci, 16, sy, Color("#3b2f52"), 3, 2)
			for o: Vector2i in [Vector2i(-1, 0), Vector2i(3, 0), Vector2i(-1, 2), Vector2i(3, 2), Vector2i(-2, 1), Vector2i(4, 1)]:
				_cell(ci, 16 + o.x, sy + o.y, Color("#3b2f52"))
			_cell(ci, 16, sy, Color("#e5484d"))
		"sprinkles":
			_bunting(ci, gw, t, [Color("#f48fb1"), Color("#80cbc4"), Color("#ffd180"), Color("#b39ddb")], 6.0)
		"butterflies":
			_bunting(ci, gw, t, [Color("#e5484d"), Color("#fffaf0")], 5.0)
		"hay":
			_bunting(ci, gw, t, [Color("#c9a227"), Color("#b5523b"), Color("#8dbf5a")], 5.0)
		"fireflies":  # 星星閃
			for k in 26:
				var p := Vector2i(floori(posmod(k * 97, maxi(1, gw * U)) / float(U)), floori((posmod(k * 37, 70) + 6) / float(U)))
				var b := 0.5 + 0.5 * sin(t * 2.0 + k)
				_cell(ci, p.x, p.y, Color(1, 1, 0.85, 0.4 + 0.5 * b))
				if b > 0.85 and k % 3 == 0:
					for o: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
						_cell(ci, p.x + o.x, p.y + o.y, Color(1, 1, 0.85, 0.45))
		"rain":  # 雨雲飄、水窪漣漪
			for k in 6:
				var cx := roundi(fmod(k * 35.0 + t * 1.5, gw + 40.0)) - 15
				_cloud(ci, cx, 7 + (k % 2) * 4, Color("#aab4c0", 0.9))
			for k in 4:
				var c := Vector2i(20 + int(k * (gw - 40) / 3.0), gh - 5)
				var ph := fmod(t * 0.8 + k * 0.3, 1.0)
				var r := 2.0 + ph * 10.0
				for xx in range(-ceili(r), ceili(r) + 1):
					var yy := -roundi(sqrt(maxf(0.0, 1.0 - pow(xx / r, 2.0))) * r * 0.25)
					_cell(ci, c.x + xx, c.y + yy, Color(1, 1, 1, 0.8 * (1.0 - ph)))
		"balloons":  # 白雲飄、兩顆大熱氣球上下浮
			for k in 4:
				var cx := roundi(fmod(k * 52.0 + t * 1.25, gw + 40.0)) - 15
				_cloud(ci, cx, 9 + (k % 2) * 4, Color(1, 1, 1, 0.92))
			var bc := [[Color("#e5484d"), Color("#f5c84c")], [Color("#3b7ddd"), Color("#fffaf0")]]
			for k in 2:
				var foot := Vector2(10.0 if k == 0 else ci.size.x - 10.0, 104.0 + sin(t * 0.7 + k) * 8.0)  # 貼著左右邊，不擋金幣和設定
				var pc: Array = bc[k]
				var ca: Color = pc[0]
				PS.draw_at(ci, "air_balloon", foot, U, false, {"A": ca, "a": ca.lightened(0.3), "B": pc[1]}, INK)
		"glow":  # 垂藤搖、蘑菇發光
			for k in 9:
				var x := 5 + int(k * (gw - 10) / 8.0)
				var ln := 10 + posmod(k * 23, 13)
				for j in ln:
					var sx := x + roundi(sin(t * 0.8 + k + j * 0.15) * float(j) / float(ln) * 1.5)
					_cell(ci, sx, j, Color("#3f7a5a"))
					if j % 3 == 2:
						_cell(ci, sx + (1 if j % 6 == 2 else -2), j, Color("#5fa890"), 2, 1)
			for k in 6:
				var c := Vector2i(13 + int(k * (gw - 26) / 5.0), gh - 7)
				var col: Color = [Color("#5fd0e0"), Color("#e5484d"), Color("#9b6bd6")][k % 3]
				var pulse := 0.5 + 0.5 * sin(t * 2.0 + k)
				for yy in range(-8, 9):
					for xx in range(-9, 10):
						var d := Vector2(xx / 9.0, yy / 8.0).length()
						if d <= 1.0 and d > 0.55 and _bay(c.x + xx, c.y + yy) < 0.35 + 0.3 * pulse:
							_cell(ci, c.x + xx, c.y + yy, Color(col, 0.35))
		"bubbles":  # 太陽光芒轉、浪花
			var sc := Vector2i(gw - 15, 13)
			for k in 10:
				var a := k * TAU / 10.0 + t * 0.3
				for rr in range(10, 13):
					_cell(ci, sc.x + roundi(cos(a) * rr), sc.y + roundi(sin(a) * rr), Color("#ffd27a"))
			for x in gw:
				var y := gh - 9 - roundi(sin(x * 0.2 + t * 2.0) * 1.2)
				_cell(ci, x, y, Color(1, 1, 1, 0.9))
				if posmod(x + int(t * 4.0), 6) == 0:
					_cell(ci, x, y - 1, Color(1, 1, 1, 0.7))


# ================= 前面的飄落粒子 =================

static func draw_front(ci: Control, kind: String, t: float) -> void:
	var sz := ci.size
	match kind:
		"petals":
			for k in 30:
				var p := _pos(sz, t, k, 46.0, 1, 40.0)
				var c := Color("#f7a8c4") if k % 3 else Color("#fbd3e0")
				if sin(t * 2.0 + k) > 0.0:
					_cell(ci, p.x, p.y, c, 2, 1)
					_cell(ci, p.x, p.y, c.lightened(0.3))
				else:
					_cell(ci, p.x, p.y, c, 1, 2)
		"snow":
			for k in 34:
				var p := _pos(sz, t, k, 42.0, 1, 18.0)
				if k % 6 == 0:
					for o: Vector2i in [Vector2i(0, 0), Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
						_cell(ci, p.x + o.x, p.y + o.y, Color.WHITE)
				else:
					_cell(ci, p.x, p.y, Color.WHITE, 1 + k % 2, 1 + k % 2)
		"leaves":
			var cols := [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a")]
			for k in 22:
				var p := _pos(sz, t, k, 40.0, 1, 46.0)
				PS.draw(ci, "maple", Vector2(p.x * U, p.y * U), U, sin(t * 1.8 + k) > 0.0, {"L": cols[k % 3]})
		"sprinkles":
			var cols := [Color("#f48fb1"), Color("#80cbc4"), Color("#ffd180"), Color("#b39ddb")]
			for k in 26:
				var p := _pos(sz, t, k, 34.0, 1, 10.0)
				if posmod(k + int(t * 2.0), 2) == 0:
					_cell(ci, p.x, p.y, cols[k % 4], 2, 1)
				else:
					_cell(ci, p.x, p.y, cols[k % 4], 1, 2)
		"bats":
			for k in 7:
				var x := fmod(k * 173.0 + t * (40.0 + k * 6.0), sz.x + 80.0) - 40.0
				var y := 110.0 + fmod(k * 131.0, sz.y * 0.75) + sin(t * 3.0 + k) * 14.0
				PS.draw(ci, "bat%d" % (int(t * 8.0 + k) % 2), Vector2(floorf(x / U) * U, floorf(y / U) * U), U)
		"fireflies", "glow":
			var c0 := Color(0.95, 1.0, 0.55) if kind == "fireflies" else Color(0.55, 0.9, 1.0)
			for k in 26:
				var p := _pos(sz, t, k, 12.0, -1, 30.0)
				var b := 0.5 + 0.5 * sin(t * 2.5 + k)
				if b < 0.15:
					continue
				_cell(ci, p.x, p.y, Color(c0, 0.5 + 0.5 * b))
				if b > 0.6:
					for o: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
						_cell(ci, p.x + o.x, p.y + o.y, Color(c0, 0.3))
		"rain":
			for k in 46:
				var p := _pos(sz, t, k, 520.0, 1, 0.0)
				_cell(ci, p.x, p.y, Color(0.45, 0.55, 0.7, 0.45), 1, 4)
		"balloons":
			var cols := [Color("#e5484d"), Color("#f5c84c"), Color("#3b7ddd"), Color("#3fa34d"), Color("#9b6bd6")]
			for k in 10:
				var p := _pos(sz, t, k, 26.0, -1, 20.0)
				var c: Color = cols[k % 5]
				_cell(ci, p.x - 1, p.y - 2, c, 3, 4)
				_cell(ci, p.x - 2, p.y - 1, c, 5, 2)
				_cell(ci, p.x - 1, p.y - 1, c.lightened(0.5))
				_cell(ci, p.x - 1, p.y + 2, c.darkened(0.2), 3, 1)
				for j in 5:
					_cell(ci, p.x + (1 if posmod(j + int(t * 2.0 + k), 4) < 2 else 0), p.y + 3 + j, Color(0.4, 0.3, 0.2, 0.6))
		"bubbles":
			for k in 26:
				var p := _pos(sz, t, k, 30.0, -1, 16.0)
				var r := 1.5 + (k % 3)
				var ri := ceili(r)
				for yy in range(-ri, ri + 1):
					for xx in range(-ri, ri + 1):
						if absf(Vector2(xx, yy).length() - r) < 0.5:
							_cell(ci, p.x + xx, p.y + yy, Color(0.3, 0.6, 0.85, 0.6))
				_cell(ci, p.x - ri + 1, p.y - ri + 1, Color(1, 1, 1, 0.8))
		"butterflies":
			var cols := [Color("#f2994a"), Color("#f48fb1"), Color("#6baed6"), Color("#f5c84c")]
			for k in 10:
				var p := _pos(sz, t, k, 20.0, -1, 50.0)
				PS.draw(ci, "butterfly%d" % (int(t * 6.0 + k) % 2), Vector2(p.x * U, p.y * U), U, false, {"P": cols[k % 4]})
		"sand":
			for k in 30:
				var x := posmod(int(fmod(t * 60.0 + k * 97.0, sz.x)) , maxi(1, int(sz.x)))
				var y := posmod(k * 211 + int(sin(t + k) * 20.0), maxi(1, int(sz.y)))
				_cell(ci, floori(x / float(U)), floori(y / float(U)), Color("#d9a85a", 0.6))
		"hay":
			for k in 22:
				var p := _pos(sz, t, k, 30.0, 1, 30.0)
				var dir := posmod(int(t * 1.2 + k), 3)
				for j in 3:
					var o := [Vector2i(j, 0), Vector2i(j, j), Vector2i(0, j)][dir] as Vector2i
					_cell(ci, p.x + o.x, p.y + o.y, Color(0.85, 0.72, 0.35, 0.75))
