extends RefCounted
## 屋外的像素背景（2026-11-24，--pixel 時 CabinView 的屋外改用這個）。
## 整幕畫在低解析度 Image 上：天空七階網點漸層、山丘與松樹（沙漠是金字塔、海灘是海）、地面小草、
## 圓木小屋、門前小路、買了的屋外家具。顏色照小屋主題、季節、天氣（CabinView._pal()）。
## 會動的東西（煙、火、天氣、人物、寵物）由 CabinView 每格另外畫，這裡只回傳它們的位置。

const PS = preload("res://scripts/ui/pixel_sprites.gd")
const BAYER := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const INK := Color("#3a2414")
const LOG_L := Color("#d9a066")
const LOG := Color("#b87c48")
const LOG_D := Color("#8b5a34")
const LOG_END := Color("#ecc48e")
const ROOF := Color("#c8483c")
const ROOF_L := Color("#e0645a")
const ROOF_D := Color("#9a3430")
const SNOW := Color("#f6f9fc")
const SNOW_D := Color("#d6e2ee")

var img: Image
var w := 0
var h := 0
var hz := 0
var o := {}
var anchors := {}


## opts：pal（CabinView._pal()）、theme、look、night、snowy、weather、season、owned
func paint(target: Image, opts: Dictionary) -> Dictionary:
	img = target
	w = img.get_width()
	h = img.get_height()
	o = opts
	hz = int(h * 0.52)
	anchors = {}
	var pal: Dictionary = o["pal"]
	var theme := String(o.get("theme", ""))
	var weather := String(o.get("weather", ""))
	_sky(pal["top"], pal["bottom"])
	if bool(o.get("night", false)):
		_stars()
		_moon(int(w * 0.62), int(hz * 0.38), maxi(4, int(h * 0.06)), pal["top"])
	elif weather in ["rain", "snow"] or theme == "rainy":
		_gray_clouds()
	else:
		_sun(int(w * 0.62), int(hz * 0.42), maxi(4, int(h * 0.075)))
		PS.blit(img, "cloud", int(w * 0.3), int(hz * 0.16))
		PS.blit(img, "cloud", int(w * 0.76), int(hz * 0.06), true)
	if theme == "desert":
		_pyramid(int(w * 0.52), hz, int(h * 0.28), int(h * 0.22), Color("#eab67a"), Color("#d49763"))
		_pyramid(int(w * 0.9), hz, int(h * 0.2), int(h * 0.16), Color("#eab67a"), Color("#d49763"))
		_pyramid(int(w * 0.7), hz + 1, int(h * 0.17), int(h * 0.13), Color("#e3a86a"), Color("#c38552"))
	elif theme == "beach":
		_sea(pal["hill1"])
	else:
		_hills(pal)
	_ground(pal)
	if _has("fence"):
		_fence(int(w * 0.34), w, hz + int(h * 0.06))
	if _has("tree"):
		_tree(int(w * 0.87), hz + int(h * 0.12))
	_house(maxi(3, int(w * 0.03) + 2), int(h * 0.62))
	if _has("lanterns"):
		_lanterns(Vector2i(int(w * 0.32), int(h * 0.3)), Vector2i(int(w * 0.84) if _has("tree") else w - 1, int(h * 0.3)), maxi(3, int(h * 0.07)))
	if _has("tent"):
		var sz := PS.size_of("tent")
		PS.blit(img, "tent", int(w * 0.56) - (sz.x >> 1), hz + int(h * 0.14) - sz.y, false, INK)
	if _has("flowers"):
		_flowers(int(w * 0.02), hz + int(h * 0.1), int(w * 0.14), maxi(3, int(h * 0.08)))
	if _has("mailbox"):
		var sz := PS.size_of("mailbox")
		PS.blit(img, "mailbox", int(w * 0.3) - (sz.x >> 1), hz + int(h * 0.2) - sz.y, false, INK)
	if _has("pond"):
		_pond(int(w * 0.83), int(h * 0.87), int(w * 0.13), maxi(3, int(h * 0.08)))
	if _has("logs"):
		var sz := PS.size_of("logs")
		PS.blit(img, "logs", int(w * 0.36) - (sz.x >> 1), int(h * 0.9) - sz.y, false, INK)
	if _has("campfire"):
		var sz := PS.size_of("campfire")
		var cx := int(w * 0.56)
		var fy := int(h * 0.88)
		PS.blit(img, "campfire", cx - (sz.x >> 1), fy - sz.y, false, INK)
		anchors["fire"] = Vector2i(cx, fy - 2)
	if theme == "desert":
		var cs := PS.size_of("cactus")
		PS.blit(img, "cactus", int(w * 0.47) - (cs.x >> 1), int(h * 0.93) - cs.y, false, Color("#2f5a2a"))
		var ps := PS.size_of("palm")
		PS.blit(img, "palm", int(w * 0.9) - (ps.x >> 1), int(h * 0.95) - ps.y, false, Color("#2f4a24"))
	anchors["hz"] = hz
	return anchors


func _has(id: String) -> bool:
	var owned: Array = o.get("owned", [])
	return id in owned


func _pp(x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < w and y < h:
		img.set_pixel(x, y, c)


func _bayer(x: int, y: int) -> float:
	return (float(BAYER[(x % 4) + (y % 4) * 4]) + 0.5) / 16.0


## 天空：上下兩色之間分七階，相鄰兩階用規則網點混色
func _sky(top: Color, bottom: Color) -> void:
	var n := 7
	for y in hz + 2:
		var f := float(y) / float(maxi(1, hz)) * (n - 1)
		var b := int(f)
		var fr := f - b
		for x in w:
			var k := mini(b + (1 if fr > _bayer(x, y) else 0), n - 1)
			_pp(x, y, top.lerp(bottom, float(k) / float(n - 1)))


func _sun(cx: int, cy: int, r: int) -> void:
	for y in range(-r - 3, r + 4):
		for x in range(-r - 3, r + 4):
			var d := Vector2(x, y).length()
			if d <= r - 1.2:
				_pp(cx + x, cy + y, Color("#fff4b8") if (x < -1 and y < -1 and d < r - 3) else Color("#ffe98a"))
			elif d <= r:
				_pp(cx + x, cy + y, Color("#ffd166"))
			elif d <= r + 2.5 and (cx + x + cy + y) % 2 == 0 and cx + x >= 0 and cy + y >= 0 and cx + x < w and cy + y < h:
				_pp(cx + x, cy + y, img.get_pixel(cx + x, cy + y).lightened(0.22))


func _moon(cx: int, cy: int, r: int, sky: Color) -> void:
	for y in range(-r, r + 1):
		for x in range(-r, r + 1):
			var d := Vector2(x, y).length()
			if d > r:
				continue
			if Vector2(x - 2, y + 1).length() < r - 0.5:
				continue  # 被遮住的那一塊 → 彎月
			_pp(cx + x, cy + y, Color("#fff4d0") if d < r - 1 else Color("#f2deb0"))


func _stars() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 77
	for k in int(w * hz / 90.0):
		var x := r.randi_range(0, w - 1)
		var y := r.randi_range(0, int(hz * 0.7))
		var c := Color("#fff6c8") if r.randf() < 0.7 else Color("#c9d8ff")
		_pp(x, y, c)
		if k % 7 == 0:  # 大一點的十字星
			for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				_pp(x + d.x, y + d.y, c.darkened(0.25))


func _gray_clouds() -> void:
	var tint := {"W": Color("#b9c2cd"), "n": Color("#99a3b0")}
	for k in 4:
		PS.blit(img, "cloud", int(w * (0.05 + k * 0.26)), int(hz * (0.1 + 0.12 * (k % 2))), k % 2 == 1, Color(0, 0, 0, 0), tint)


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
				c = lit.lightened(0.15)
			_pp(x, y, c)


## 海灘：地平線上的一片海，一排排浪花亮點
func _sea(col: Color) -> void:
	var top := hz - int(h * 0.12)
	for y in range(top, hz + 1):
		for x in w:
			var c := col if y > top else col.lightened(0.25)
			if (y - top) % 3 == 1 and (x + y * 3) % 9 < 2:
				c = Color("#e8f6ff")
			_pp(x, y, c)


## 兩層山丘：遠的一層插著小松樹，近的一層蓋住樹腳；春天山坡上有粉紅花點
func _hills(pal: Dictionary) -> void:
	var c1: Color = pal["hill1"]
	var c2: Color = pal["hill2"]
	var pine: Color = pal["pine"]
	var look := String(o.get("look", ""))
	var snowy := bool(o.get("snowy", false))
	var far := PackedInt32Array()
	var near := PackedInt32Array()
	for x in w:
		far.append(hz - int(h * 0.13 + h * 0.05 * sin(x * 0.07 + 0.6)))
		near.append(hz - int(h * 0.045 + h * 0.025 * sin(x * 0.12 + 2.0)))
	for x in w:
		for y in range(far[x], hz + 1):
			_pp(x, y, c1.lightened(0.12) if y == far[x] else c1)
	var r := RandomNumberGenerator.new()
	r.seed = 9
	var autumn := ["#c9622f", "#e0953a", "#a3683a"]
	var x := 3
	while x < w - 3:
		var ph := 5 + r.randi_range(0, 3)
		var pc := pine
		if look in ["autumn", "autumn_s"]:
			pc = Color(String(autumn[r.randi_range(0, 2)]))
		var by := near[x] + 1
		for i in ph:
			var hw := (i + 1) >> 1
			for dx in range(-hw, hw + 1):
				var c := pc if dx <= 0 else pc.darkened(0.2)
				if snowy and i == 0:
					c = SNOW
				_pp(x + dx, by - ph + i, c)
		x += 6 + r.randi_range(0, 8)
	for xx in w:
		for y in range(near[xx], hz + 1):
			_pp(xx, y, c2.lightened(0.1) if y == near[xx] else c2)
	if look == "" and String(o.get("season", "")) == "spring":
		for k in int(w / 5.0):
			var bx := r.randi_range(0, w - 2)
			var byy := r.randi_range(far[bx] + 1, hz - 1)
			_pp(bx, byy, Color("#f7c6d9"))
			_pp(bx + 1, byy, Color("#fbe0ea"))


func _ground(pal: Dictionary) -> void:
	var g1: Color = pal["grass"]
	var g2: Color = pal["grass2"]
	var tuft: Color = pal["tuft"]
	if bool(o.get("snowy", false)):
		g1 = SNOW
		g2 = SNOW_D
		tuft = Color("#bccbdb")
	for y in range(hz, h):
		for x in w:
			var c := g1
			if y < hz + 2:
				c = g2
			elif y < hz + 6 and _bayer(x, y) > float(y - hz - 2) / 4.0:
				c = g2
			_pp(x, y, c)
	var r := RandomNumberGenerator.new()
	r.seed = 2411
	for _k in int(w * (h - hz) / 110.0):
		var x := r.randi_range(0, w - 3)
		var y := r.randi_range(hz + 3, h - 2)
		if r.randf() < 0.65:
			_pp(x, y, tuft)
			_pp(x + 2, y, tuft)
			_pp(x + 1, y + 1, tuft)
		else:
			_pp(x, y, g2)
			_pp(x + 1, y, g1.lightened(0.15))
	# 門前小路（從門口往下越來越寬）
	var path := Color("#e9d3a6")
	if String(o.get("theme", "")) == "desert":
		path = Color("#f8e6bf")
	elif bool(o.get("snowy", false)):
		path = Color("#e2e8ee")
	anchors["path"] = path


## 小木屋：圓木牆（每根三階明暗、兩端露出年輪）、紅瓦屋頂、亮燈的窗、木門、石頭煙囪；下雪時屋頂積雪
func _house(x0: int, base: int) -> void:
	var hw := 44
	var wh := 20
	var top := base - wh
	var rh := 13
	var path: Color = anchors.get("path", Color("#e9d3a6"))
	var door := Vector2i(x0 + hw - 16, base - 14)
	# 門前小路
	for y in range(base, h):
		var t := float(y - base)
		var l := int(door.x + 4 - 4 - t * 0.35)
		var rr := int(door.x + 4 + 4 + t * 0.9)
		for x in range(l, rr + 1):
			_pp(x, y, path.darkened(0.08) if (x == l or x == rr) else path)
	# 地上的影子
	for x in range(x0 - 2, x0 + hw + 5):
		_pp(x, base, Color(0, 0, 0, 1).lerp(path, 0.75))
	# 煙囪（先畫，屋頂蓋住下半）
	var chx := x0 + hw - 13
	anchors["chim"] = Vector2i(chx + 3, top - rh - 7)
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
	# 牆：一根圓木 4 排（亮、中、中、暗）
	for y in range(top, base):
		var band := (y - top) % 4
		var c: Color = [LOG_L, LOG, LOG, LOG_D][band]
		for x in range(x0, x0 + hw):
			_pp(x, y, c)
		_pp(x0 - 1, y, INK)
		_pp(x0 + hw, y, INK)
		if band == 1 or band == 2:
			for ex: int in [x0 - 2, x0 + hw + 1]:
				_pp(ex, y, LOG_END)
			_pp(x0 - 3, y, INK)
			_pp(x0 + hw + 2, y, INK)
		else:
			_pp(x0 - 2, y, INK)
			_pp(x0 + hw + 1, y, INK)
	for x in range(x0 - 1, x0 + hw + 1):
		_pp(x, base - 1, INK)
	# 窗：木框＋暖色燈光＋十字窗格
	var wx := x0 + 5
	var wy := top + 4
	for y in range(wy - 1, wy + 9):
		for x in range(wx - 1, wx + 12):
			_pp(x, y, INK)
	for y in range(wy, wy + 8):
		for x in range(wx, wx + 11):
			var c := Color("#ffe48a") if y < wy + 5 else Color("#f7c95c")
			if x == wx + 5 or y == wy + 3:
				c = LOG_D
			_pp(x, y, c)
	for d: Vector2i in [Vector2i(1, 1), Vector2i(2, 1), Vector2i(1, 2)]:
		_pp(wx + d.x, wy + d.y, Color("#fff8d8"))
	for x in range(wx - 2, wx + 13):
		_pp(x, wy + 9, SNOW if bool(o.get("snowy", false)) else LOG_L)
		_pp(x, wy + 10, INK)
	# 門
	for y in range(door.y - 1, base):
		for x in range(door.x - 1, door.x + 10):
			var c := INK
			if y >= door.y and x >= door.x and x < door.x + 9:
				c = Color("#7a4a2a")
				if (x - door.x) % 3 == 2:
					c = Color("#5e3820")
				if y == door.y:
					c = Color("#94603a")
			_pp(x, y, c)
	_pp(door.x + 7, door.y + 7, Color("#f5c84c"))
	_pp(door.x + 7, door.y + 8, Color("#c99a2e"))
	# 屋頂：梯形，瓦片錯開，最上面一排亮、屋簷一排深色
	var ax := x0 + (hw >> 1)
	var snowy := bool(o.get("snowy", false))
	for i in rh:
		var y := top - rh + i
		var half := int(lerpf(hw / 2.0 - 9.0, hw / 2.0 + 4.0, float(i) / float(rh - 1)))
		for x in range(ax - half, ax + half + 1):
			var c := ROOF
			if i % 2 == 1:
				c = ROOF_D if ((x + (i >> 1) * 2) % 5 == 0) else ROOF
			if i % 2 == 0 and i > 0:
				c = ROOF_L if (x - ax + 40) % 7 < 2 else ROOF
			if i == 0:
				c = ROOF_L
			if snowy and (i < 3 or (i == 3 and (x * 7) % 5 < 2)):
				c = SNOW if i < 2 else SNOW_D
			if x == ax - half or x == ax + half or i == rh - 1:
				c = INK
			_pp(x, y, c)
	var top_half := int(hw / 2.0 - 9.0)
	for x in range(ax - top_half, ax + top_half + 1):
		_pp(x, top - rh - 1, INK)


func _fence(x0: int, x1: int, y: int) -> void:
	var wood := Color("#e8cfa0")
	var dark := Color("#c4a571")
	for x in range(x0, x1):
		for ry: int in [y - 5, y - 2]:
			_pp(x, ry, wood)
			_pp(x, ry + 1, dark)
	var x := x0
	while x < x1:
		for yy in range(y - 8, y + 1):
			_pp(x, yy, INK)
			_pp(x + 1, yy, wood if yy > y - 8 else INK)
			_pp(x + 2, yy, dark if yy > y - 8 else INK)
			_pp(x + 3, yy, INK)
		_pp(x + 1, y - 9, INK)
		_pp(x + 2, y - 9, INK)
		x += 9


func _tree(fx: int, fy: int) -> void:
	var theme := String(o.get("theme", ""))
	var look := String(o.get("look", ""))
	var rc := {}
	if look in ["autumn", "autumn_s"]:
		rc = {"G": Color("#e0863a"), "g": Color("#b8632a"), "H": Color("#f2b45a")}
	elif theme == "halloween":
		rc = {"G": Color("#4f6e48"), "g": Color("#3a5236"), "H": Color("#66855a")}
	elif theme in ["summer", "mushroom"]:
		rc = {"G": Color("#3f8a52"), "g": Color("#2c6a3e"), "H": Color("#56a06a")}
	if bool(o.get("snowy", false)):
		rc["H"] = SNOW
	var sz := PS.size_of("tree")
	PS.blit(img, "tree", fx - (sz.x >> 1), fy - sz.y, false, INK, rc)


func _lanterns(a: Vector2i, b: Vector2i, sag: int) -> void:
	var cols := [Color("#f5c84c"), Color("#e8735a"), Color("#6baed6"), Color("#8dbf5a"), Color("#e89ab8")]
	var n := maxi(1, b.x - a.x)
	for i in n + 1:
		var f := float(i) / float(n)
		var y := int(lerpf(a.y, b.y, f) + sin(f * PI) * sag)
		_pp(a.x + i, y, INK)
		if i % 7 == 3:
			var c: Color = cols[int(i / 7.0) % cols.size()]
			for dy in range(1, 3):
				_pp(a.x + i, y + dy, c)
				_pp(a.x + i + 1, y + dy, c.darkened(0.15))
			_pp(a.x + i, y + 1, c.lightened(0.4))


func _flowers(x0: int, y0: int, fw: int, fh: int) -> void:
	var soil := Color("#8b5a34")
	for y in range(y0 + fh - 2, y0 + fh):
		for x in range(x0, x0 + fw):
			_pp(x, y, soil if y == y0 + fh - 2 else soil.darkened(0.2))
	var cols := [Color("#f48fb1"), Color("#f5c84c"), Color("#fffaf0"), Color("#9b6bd6"), Color("#e8735a")]
	var r := RandomNumberGenerator.new()
	r.seed = 31
	var x := x0 + 1
	while x < x0 + fw - 1:
		var fy := y0 + fh - 3 - r.randi_range(0, maxi(0, fh - 4))
		for yy in range(fy + 1, y0 + fh - 2):
			_pp(x, yy, Color("#5f9e48"))
		var c: Color = cols[r.randi_range(0, cols.size() - 1)]
		_pp(x, fy, c)
		_pp(x - 1, fy, c.darkened(0.12))
		_pp(x + 1, fy, c.darkened(0.12))
		_pp(x, fy - 1, c.lightened(0.2))
		x += 3


func _pond(cx: int, cy: int, rx: int, ry: int) -> void:
	for y in range(-ry - 1, ry + 2):
		for x in range(-rx - 1, rx + 2):
			var d := Vector2(float(x) / (rx + 1), float(y) / (ry + 1)).length()
			if d > 1.0:
				continue
			var c := Color("#9aa2ac")  # 石頭邊
			var dd := Vector2(float(x) / maxf(1.0, rx - 1), float(y) / maxf(1.0, ry - 1)).length()
			if dd <= 1.0:
				c = Color("#6baed6") if y < 0 else Color("#4f95c4")
				if y == -ry + 2 and absi(x) < rx - 3 and x % 4 != 0:
					c = Color("#bfe3f5")
			elif (x + y) % 3 == 0:
				c = Color("#7c828c")
			_pp(cx + x, cy + y, c)
	# 荷葉＋小花
	for d: Vector2i in [Vector2i(0, 0), Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(1, 1)]:
		_pp(cx - int(rx / 3.0) + d.x, cy + d.y, Color("#5f9e48"))
	_pp(cx - int(rx / 3.0), cy - 1, Color("#f48fb1"))
	anchors["pond"] = Vector2i(cx, cy)
