extends "res://scripts/ui/pixel_outdoor.gd"
## 擴建空間與章節風景的像素背景（2026-11-24，--pixel）：閣樓、樹屋、湖邊船屋、湖邊、山頂、海邊碼頭。
## 沿用屋外的天空、太陽、月亮、星星、雲；會動的東西（星星閃、搖椅、吊床、小鳥、旗子、小船、鴨子、
## 燈塔的光、雲海、水波、海鷗）由 CabinView 每格另外畫，這裡只回傳它們的位置。

const CabinItems = preload("res://scripts/core/cabin_items.gd")
const WOOD_L := Color("#d9a066")
const WOOD := Color("#b87c48")
const WOOD_D := Color("#8b5a34")
const NIGHT_TINT := Color("#1c2340")


## area：attic / tree / boat / lake / peak / pier；opts 跟屋外一樣（pal、theme、look、night、snowy、weather、season、owned）
func paint_area(target: Image, area: String, opts: Dictionary) -> Dictionary:
	img = target
	w = img.get_width()
	h = img.get_height()
	o = opts
	anchors = {}
	_late = bool(o.get("late", false)) and not o.get("mask", false) and not o.get("no_fx", false)
	_inside = area == "attic"
	if _late:  # 真的晚上：天空有星星月亮，調暗改用 _late_pass
		o = o.duplicate()
		o["night"] = true
		o["dark"] = true
	match area:
		"attic":
			_attic()
		"tree":
			_treehouse()
		"boat":
			_boathouse()
		"lake":
			_lake()
		"peak":
			_peak()
		"pier":
			_pier()
	return anchors


# ================= 小工具 =================

var _late := false
var _inside := false  # 閣樓在屋裡，暗度跟小木屋一樣；樹屋、船屋在外面，跟營地一樣
var _air: Image       # 剛畫好的天空：還是天空的格子不調暗
var _far: Image       # 遠山：會暗，但燈照不到
var _lamps := []      # [位置, 半徑]


## 晚上的閣樓、樹屋、船屋（2026-12-31）：背景暗、家具只暗一點，燈照到的地方恢復原色
func _late_pass() -> void:
	var room: Color = load("res://scripts/ui/pixel_indoor.gd").ROOM_NIGHT if _inside else Road.NIGHT
	var mine: Color = load("res://scripts/ui/pixel_indoor.gd").OWN_NIGHT if _inside else OWN_NIGHT
	var sky: Rect2i = anchors.get("sky", Rect2i())
	for L: Array in o.get("lights", []):
		_lamps.append([L[1], int(h * 0.3)])
	if o.get("no_light", false):
		_lamps.clear()
	for y in h:
		for x in w:
			var c := img.get_pixel(x, y)
			if sky.has_point(Vector2i(x, y)) or (_air != null and c == _air.get_pixel(x, y)):
				continue
			if c.r > 0.9 and c.g > 0.7 and c.b < 0.65:
				continue  # 燈泡、亮著的窗戶
			var lit := 0.0
			for L: Array in [] if _far != null and y < hz and c == _far.get_pixel(x, y) else _lamps:
				if L.size() > 2 and not (L[2] as Rect2i).has_point(Vector2i(x, y)):
					continue  # 屋裡的燈照不到牆外面
				var d := Vector2(x - (L[0] as Vector2i).x, y - (L[0] as Vector2i).y).length() / float(L[1])
				if d < 1.0:
					lit += (1.0 - d * d) * (1.0 - d * d) * 1.3
			var a := minf(1.0, lit) * 5.0
			var lv := floorf(a)
			lv = (lv + (1.0 if a - lv > 0.35 + 0.3 * _bay(x, y) else 0.0)) / 5.0
			var k := mine if _own.size() > 0 and _own[y * w + x] == 1 else room
			k = k.lerp(Color(1.04, 1.0, 0.92), lv)
			img.set_pixel(x, y, Color(minf(1.0, c.r * k.r), minf(1.0, c.g * k.g), minf(1.0, c.b * k.b), c.a))

var _mute := false  # 小圖去背：家具之後才畫的背景（樹屋的小屋、平台）先不畫


func _pp(x: int, y: int, c: Color) -> void:
	if not _mute:
		super._pp(x, y, c)


## 從小木屋、營地搬過來的收藏（2026-12-22）：每件的圖
const GUEST_ART := {
	"bottle": "bottle", "fish_trophy": "fish_trophy", "anchor": "anchor", "fest_sakura_lantern": "stone_lantern",
	"fest_sakura_bonsai": "bonsai", "fest_goldfish_lantern": "goldfish_lantern", "fest_summer_fan": "summer_fan",
	"fest_scarecrow": "scarecrow", "fest_harvest_basket": "harvest_basket", "fest_snow_lantern": "snow_lantern",
	"fest_onsen_tub": "onsen_tub", "fest_noren": "noren", "fest_rabbit_lantern": "rabbit_lantern", "fest_tangyuan_cart": "tangyuan_cart",
	"fest_koi_flag": "koi_flag", "fest_paper_pinwheel": "paper_pinwheel",
	"fest_firefly_jar": "firefly_jar", "fest_bamboo_lantern": "bamboo_lantern",
	"fest_paper_umbrella": "paper_umbrella", "fest_stone_frog": "stone_frog",
	"fest_star_lamp": "star_lamp", "fest_moon_chair": "moon_chair",
	"fest_moon_rabbit": "moon_rabbit", "fest_bbq_grill": "bbq_grill",
	"fest_wood_drum": "wood_drum", "fest_wood_torch": "wood_torch",
	"fest_snowglobe": "snowglobe", "exp_mushroom_lamp": "mushroom_lamp", "exp_star_hourglass": "star_hourglass",
	"exp_owl_totem": "owl_totem", "pass_aurora_jar": "aurora_jar", "pass_wishing_well": "wishing_well",
	"pass_moon_chime": "moon_chime", "pass_fox_statue": "fox_statue", "pass_windmill": "windmill",
	"code_motorbike": "motorbike", "code_stone_grandpa": "stone_grandpa", "carpenter_block": "carpenter_block",
	"dev_statue": "dev_statue",
}


func _guests(area: String) -> void:
	var spots: Array = CabinItems.ROOM_SPOTS[area]
	var list := []
	for id: String in o.get("guests", {}):
		if _has(id) and GUEST_ART.has(id) and int(o["guests"][id]) < spots.size():
			list.append([spots[int(o["guests"][id])], String(GUEST_ART[id])])
	list.sort_custom(func(a: Array, b: Array) -> bool: return float(a[0][1]) < float(b[0][1]))
	for g: Array in list:
		var sz := PS.size_of(g[1])
		var y := int(h * float(g[0][1]))
		if g[0].size() > 2:
			y += sz.y >> 1
		else:
			_shade(int(w * float(g[0][0])), y, sz.x >> 1, 1, 0.2)
		PS.put(img, g[1], int(w * float(g[0][0])), y, false, INK)


## 小圖去背：背景畫完、家具還沒畫的時候整張清成透明
func _wipe() -> void:
	_mark(0)  # 從這裡開始畫的是家具
	if o.get("mask", false):
		img.fill(Color(0, 0, 0, 0))


func _at(x: int, y: int) -> Color:
	return img.get_pixel(clampi(x, 0, w - 1), clampi(y, 0, h - 1))


func _bay(x: int, y: int) -> float:
	return (float(BAYER[(absi(x) % 4) + (absi(y) % 4) * 4]) + 0.5) / 16.0


## c0 → c1 分 steps 階，相鄰兩階用網點混
func _ramp(c0: Color, c1: Color, f: float, x: int, y: int, steps: int = 4) -> Color:
	var v := clampf(f, 0.0, 1.0) * float(steps - 1)
	var b := int(v)
	var k := mini(b + (1 if v - float(b) > _bay(x, y) else 0), steps - 1)
	return c0.lerp(c1, float(k) / float(steps - 1))


func _rect(x: int, y: int, rw: int, rh: int, c: Color) -> void:
	for yy in range(y, y + rh):
		for xx in range(x, x + rw):
			_pp(xx, yy, c)


## 實心方塊：一圈深色外框、最上面一排亮一點
func _box(x: int, y: int, rw: int, rh: int, c: Color) -> void:
	for yy in range(y, y + rh):
		for xx in range(x, x + rw):
			var edge := xx == x or yy == y or xx == x + rw - 1 or yy == y + rh - 1
			_pp(xx, yy, INK if edge else (c.lightened(0.15) if yy == y + 1 else c))


func _line(a: Vector2i, b: Vector2i, c: Color, thick: int = 1) -> void:
	var n := maxi(absi(b.x - a.x), absi(b.y - a.y))
	for i in n + 1:
		var p := Vector2(a).lerp(Vector2(b), float(i) / float(maxi(1, n)))
		for t in thick:
			_pp(roundi(p.x), roundi(p.y) + t, c)


## 影子：把底下調暗
func _shade(cx: int, cy: int, rx: int, ry: int, amt: float) -> void:
	if o.get("no_fx", false):
		return  # 去背的家具小圖不要影子
	for yy in range(-ry, ry + 1):
		for xx in range(-rx, rx + 1):
			if Vector2(float(xx) / (rx + 0.5), float(yy) / (ry + 0.5)).length() <= 1.0:
				_pp(cx + xx, cy + yy, _at(cx + xx, cy + yy).darkened(amt))


## 多邊形填色。col 是 Color，或 func(x, y) -> Color；edge 不透明時描一圈外框（貼到畫面邊緣的那邊不描）
func _fill_poly(pts: PackedVector2Array, col: Variant, edge: Color = Color(0, 0, 0, 0)) -> void:
	var bb := Rect2(pts[0], Vector2.ZERO)
	for p in pts:
		bb = bb.expand(p)
	var x0 := maxi(0, int(bb.position.x) - 1)
	var y0 := maxi(0, int(bb.position.y) - 1)
	var x1 := mini(w, int(bb.end.x) + 2)
	var y1 := mini(h, int(bb.end.y) + 2)
	var bw := x1 - x0
	if bw <= 0 or y1 <= y0:
		return
	var m := PackedByteArray()
	m.resize(bw * (y1 - y0))
	for y in range(y0, y1):
		for x in range(x0, x1):
			if Geometry2D.is_point_in_polygon(Vector2(x + 0.5, y + 0.5), pts):
				m[(y - y0) * bw + x - x0] = 1
	var fn := Callable()
	if col is Callable:
		fn = col
	for y in range(y0, y1):
		for x in range(x0, x1):
			var i := (y - y0) * bw + x - x0
			if m[i] == 0:
				continue
			var bd := false
			if edge.a > 0.0:
				bd = (y > y0 and m[i - bw] == 0) or (y < y1 - 1 and m[i + bw] == 0) or (x > x0 and m[i - 1] == 0) or (x < x1 - 1 and m[i + 1] == 0)
			if bd:
				_pp(x, y, edge)
			elif fn.is_valid():
				_pp(x, y, fn.call(x, y))
			else:
				_pp(x, y, col)


## 天空＋太陽／月亮／雲（跟屋外一樣看主題、天氣）
func _open_sky(horizon: int, sun: Vector2i) -> void:
	hz = horizon
	var pal: Dictionary = o["pal"]
	_sky(pal["top"], pal["bottom"])
	if bool(o.get("night", false)):
		_stars()
		_moon(sun.x, sun.y, maxi(3, int(h * 0.05)), pal["top"])
	elif String(o.get("weather", "")) in ["rain", "snow"] or String(o.get("theme", "")) == "rainy":
		_gray_clouds()
	else:
		_sun(sun.x, sun.y, maxi(3, int(h * 0.06)))
		PS.blit(img, "cloud", int(w * 0.38), int(hz * 0.12))
		PS.blit(img, "cloud", int(w * 0.7), int(hz * 0.04), true)
	if _late:
		_air = img.duplicate() as Image


## 水面：上淺下深的網點漸層＋零星亮線，岸邊一排亮色
func _water(top: int, c0: Color, c1: Color) -> void:
	for y in range(top, h):
		var f := float(y - top) / float(maxi(1, h - top))
		for x in w:
			_pp(x, y, _ramp(c0, c1, f, x, y, 4))
	var r := RandomNumberGenerator.new()
	r.seed = 91
	for k in int(w * (h - top) / 70.0):
		var x := r.randi_range(0, w - 4)
		var y := r.randi_range(top + 2, h - 1)
		for i in r.randi_range(2, 4):
			_pp(x + i, y, _at(x + i, y).lightened(0.22))
		if k % 5 == 0:
			_pp(x + 1, y + 1, _at(x + 1, y + 1).darkened(0.1))
	for x in w:
		_pp(x, top, c0.lightened(0.3))


## 倒影：把水面上方 depth 排上下翻過來，跟水色混，每隔幾格斷開像水波
func _reflect(top: int, depth: int, mix: float) -> void:
	for y in range(top + 1, mini(h, top + 1 + depth)):
		var src := top - (y - top)
		if src < 0:
			break
		var fade := mix + (1.0 - mix) * float(y - top) / float(maxi(1, depth))
		for x in w:
			if (x + (y >> 1) * 3) % 7 == 0:
				continue
			_pp(x, y, _at(x, src).lerp(_at(x, y), clampf(fade, 0.0, 1.0)))


## 夜晚主題：整片調暗偏藍（燈光之後再用網點打亮）
func _night_pass() -> void:
	if _late:
		_late_pass()
		return
	if not bool(o.get("night", false)):
		return
	for y in h:
		for x in w:
			_pp(x, y, img.get_pixel(x, y).lerp(NIGHT_TINT, 0.38))


## 一團樹冠：邊緣有鋸齒，左上亮、右下暗，中間用網點過渡
func _leaf_blob(cx: int, cy: int, rx: int, ry: int, cols: Array) -> void:
	var hi: Color = cols[0]
	var mid: Color = cols[1]
	var dk: Color = cols[2]
	var rim := dk.darkened(0.3)
	for y in range(-ry - 2, ry + 3):
		for x in range(-rx - 2, rx + 3):
			var a := atan2(float(y), float(x))
			var d := Vector2(float(x) / float(rx), float(y) / float(ry)).length()
			var lim := 1.0 + 0.08 * sin(a * 9.0 + float(cx))
			if d > lim:
				continue
			var gx := cx + x
			var gy := cy + y
			if d > lim - 1.3 / float(mini(rx, ry)):
				_pp(gx, gy, rim)
				continue
			var lit := (-float(x) / float(rx) - float(y) / float(ry)) * 0.5 + 0.15
			var j := (_bay(gx, gy) - 0.5) * 0.35
			var c := mid
			if lit > 0.3 + j:
				c = hi
			elif lit < -0.3 + j:
				c = dk
			elif (gx * 3 + gy * 5) % 11 == 0:
				c = dk  # 葉子的小陰影
			_pp(gx, gy, c)


func _leaf_cols() -> Array:
	var theme := String(o.get("theme", ""))
	var look := String(o.get("look", ""))
	var cols := [Color("#86c96e"), Color("#5f9e48"), Color("#3f7a3a")]
	if look in ["autumn", "autumn_s"]:
		cols = [Color("#f2b45a"), Color("#e0863a"), Color("#b8632a")]
	elif theme == "sakura":
		cols = [Color("#fde4ee"), Color("#f7c6d9"), Color("#e89ab8")]
	elif theme == "halloween":
		cols = [Color("#66855a"), Color("#4f6e48"), Color("#3a5236")]
	elif theme in ["summer", "mushroom"]:
		cols = [Color("#56a06a"), Color("#3f8a52"), Color("#2c6a3e")]
	if bool(o.get("snowy", false)):
		cols[0] = SNOW
	return cols


## 木板地：一排排錯開的木板
func _planks(top: int) -> void:
	var rows := 4
	var rh := maxf(2.0, float(h - top) / float(rows))
	for y in range(top, h):
		var k := int(float(y - top) / rh)
		var t0 := int(top + k * rh)
		var off := 0.0 if k % 2 == 0 else w / 8.0
		for x in w:
			var c := Color("#bb8b58") if k % 2 == 0 else Color("#b48452")
			if y == t0:
				c = Color("#9c6d40")
			elif int(fmod(x - off + w, w / 4.0)) == 0:
				c = Color("#9c6d40")
			elif y == t0 + 1:
				c = c.lightened(0.06)
			_pp(x, y, c)


## 木樁：插進水裡，越往下越跟水混
func _piling(x: int, top: int, bottom: int, water: int) -> void:
	for y in range(top, bottom):
		var cols := [INK, WOOD_D, WOOD, INK]
		for i in 4:
			var c: Color = cols[i]
			if y > water:
				c = c.lerp(_at(x + i, y), clampf(float(y - water) / float(maxi(1, bottom - water)), 0.0, 0.85))
			_pp(x + i, y, c)


## 腳下的草岸（2026-12-31，原本人直接走在水上）：水花、濕沙、乾沙，再來是跟營地同一套的草地或雪地
func _bank(top: int) -> void:
	var pal: Dictionary = o["pal"]
	var snowy := bool(o.get("snowy", false))
	var g1: Color = SNOW if snowy else pal["grass"]
	var g2: Color = SNOW_D if snowy else pal["grass2"]
	var tuft: Color = Color("#c3d3e2") if snowy else pal["tuft"]
	for x in w:
		var t := top + roundi(sin(x * 0.07) * 2.0 + sin(x * 0.19 + 1.0) * 1.2)
		for y in range(t - 1, h):
			var d := y - t
			var c := _ramp(g1, g2, float(d) / float(maxi(1, h - t)), x, y, 3)
			if d < 0:
				c = Color("#eaf6fb") if (x * 5) % 11 < 8 else _at(x, y)
			elif d < 2:
				c = Color("#b8935f")
			elif d < 5 + (x * 7) % 3:
				c = Color("#e6cf9a") if (x * 3 + y * 7) % 13 != 0 else Color("#cdb27a")
			_pp(x, y, c)
	var r := RandomNumberGenerator.new()
	r.seed = 58
	for k in int(w * (h - top) / 90.0):
		var tx := r.randi_range(1, w - 3)
		var ty := r.randi_range(top + 13, maxi(top + 14, h - 2))
		for i: Vector2i in [Vector2i(0, 0), Vector2i(1, -1), Vector2i(2, 0)]:
			_pp(tx + i.x, ty + i.y, tuft)
	for k in 4:  # 岸邊幾顆石頭
		_stone(int(w * [0.3, 0.36, 0.72, 0.93][k]), top + [7, 9, 8, 7][k], [5, 3, 6, 4][k], snowy)


## 一顆圓石頭：左上亮、右下暗、有描邊；下雪時頂上積雪
func _stone(cx: int, base: int, r: int, snowy: bool) -> void:
	var rh := maxi(4, r)
	for y in range(-rh, 1):
		var half := roundi(r * sqrt(1.0 - pow(float(y + 1) / float(rh + 1), 2.0)))
		var up := roundi(r * sqrt(maxf(0.0, 1.0 - pow(float(y) / float(rh + 1), 2.0)))) if y > -rh else 0
		for x in range(-half, half + 1):
			var c := Color("#8d95a2")
			if absi(x) == half or y == -rh or y == 0 or absi(x) >= up:
				c = INK
			elif snowy and y < -rh + 1 + maxi(1, rh / 3):
				c = SNOW
			elif x < -half / 3 and y < -1:
				c = Color("#aab2bd")
			elif x > half / 2 or y == -1:
				c = Color("#6f7784")
			_pp(cx + x, base + y, c)


## 腳下的棧板（海邊碼頭）：橫排木板，最前緣一條亮邊，兩根繫船柱
func _dock(top: int) -> void:
	_rect(0, top - 1, w, 1, INK)
	_rect(0, top, w, 2, Color("#e6b57c"))
	_rect(0, top + 2, w, 1, WOOD_D)
	var y := top + 3
	var k := 0
	while y < h:
		for x in w:
			var c := WOOD_L if (x + k * 23) % 61 > 1 else WOOD_D
			if (x * 11 + k * 37) % 53 < 7 and y % 3 == 0:
				c = Color("#c88f58")
			_pp(x, y, c)
			if (y - top - 3) % 9 == 8:
				_pp(x, y, WOOD_D)
			elif (y - top - 3) % 9 == 0:
				_pp(x, y, Color("#e2ae74"))
		y += 1
		if (y - top - 3) % 9 == 0:
			k += 1
	for f: float in [0.2, 0.9]:
		var bx := int(w * f)
		_box(bx - 3, top - 7, 7, 10, WOOD_D)
		_box(bx - 4, top - 9, 9, 4, WOOD)
		_rect(bx - 2, top - 3, 5, 2, Color("#f1e0b8"))


# ================= 閣樓 =================

func _attic() -> void:
	var fy := int(h * 0.7)
	var eave := int(h * 0.35)
	var cx := w >> 1
	var bw := w / 8.0
	_rect(0, 0, w, h, Color("#4a2f1b"))
	# 斜屋頂下的牆：一片片直木板往屋脊收
	var board := func(x: int, y: int) -> Color:
		var s := lerpf(0.15, 1.0, float(y) / float(fy))
		var u0 := floorf((cx + (x - cx) / s) / bw)
		var u1 := floorf((cx + (x + 1 - cx) / s) / bw)
		if u0 != u1:
			return Color("#b08660")
		return Color("#d6b285") if int(u0) % 2 == 0 else Color("#cfa97b")
	_fill_poly(PackedVector2Array([Vector2(0, fy), Vector2(0, eave), Vector2(cx, 0), Vector2(w, eave), Vector2(w, fy)]), board)
	# 屋頂斜樑
	for t in 3:
		var c := INK if t == 2 else (WOOD if t == 0 else WOOD_D)
		_line(Vector2i(0, eave + t - 1), Vector2i(cx, t - 1), c)
		_line(Vector2i(w - 1, eave + t - 1), Vector2i(cx, t - 1), c)
	# 天窗：白天跟小木屋窗外同一個天色，晚上深藍夜空＋星星（閃爍的星星、飄的雲由 CabinView 畫）
	var night := bool(o.get("night", false))
	var glass: Array = [Color("#1f2a55"), Color("#34487e")] if night else o.get("glass", [Color("#9fd3f0"), Color("#e6f6fb")])
	var sk := Rect2i(int(w * 0.4), int(h * 0.1), int(w * 0.2), int(h * 0.2))
	for y in range(sk.position.y, sk.end.y):
		for x in range(sk.position.x, sk.end.x):
			_pp(x, y, _ramp(glass[0], glass[1], float(y - sk.position.y) / float(sk.size.y), x, y, 3))
	var stars := []
	var r := RandomNumberGenerator.new()
	r.seed = 23
	for k in 9 if night else 0:
		var s := Vector2i(r.randi_range(sk.position.x + 1, sk.end.x - 2), r.randi_range(sk.position.y + 1, sk.end.y - 2))
		stars.append(s)
		_pp(s.x, s.y, Color("#8e9ac8"))
	anchors["stars"] = stars
	anchors["sky"] = sk
	var sunny := not night and not String(o.get("weather", "")) in ["rain", "snow"] and not String(o.get("theme", "")) in ["rainy", "xmas"]  # 有雲、陽光是暖的
	if sunny:
		anchors["puffs"] = sk
	# 天窗灑下來的光（網點）
	var beam := PackedVector2Array([Vector2(sk.position.x, sk.end.y), Vector2(sk.end.x, sk.end.y), Vector2(sk.end.x + w * 0.08, fy + h * 0.12), Vector2(sk.position.x - w * 0.08, fy + h * 0.12)])
	_planks(fy)
	var bb := Rect2(beam[0], Vector2.ZERO)
	for p in beam:
		bb = bb.expand(p)
	for y in range(int(bb.position.y), mini(h, int(bb.end.y))):
		for x in range(maxi(0, int(bb.position.x)), mini(w, int(bb.end.x) + 1)):
			if _bay(x, y) < 0.3 and Geometry2D.is_point_in_polygon(Vector2(x + 0.5, y + 0.5), beam):
				_pp(x, y, _at(x, y).lerp(Color("#fff8dc") if sunny else Color("#e6ecff"), 0.45 if sunny else 0.28))
	# 窗框＋中間的直條
	for y in range(sk.position.y - 2, sk.end.y + 2):
		for x in range(sk.position.x - 2, sk.end.x + 2):
			if sk.has_point(Vector2i(x, y)):
				continue
			var outer := x == sk.position.x - 2 or y == sk.position.y - 2 or x == sk.end.x + 1 or y == sk.end.y + 1
			_pp(x, y, INK if outer else WOOD_D)
	for y in range(sk.position.y, sk.end.y):
		_pp(sk.position.x + (sk.size.x >> 1), y, WOOD_D)
	# 踢腳板
	for x in w:
		_pp(x, fy - 1, Color("#6e4529"))
		_pp(x, fy - 2, WOOD_D)
	_attic_clutter(fy, eave)
	# 吊燈泡：電線＋網點光暈
	var lx := int(w * 0.25)
	var ly := int(h * 0.36)
	if _late:
		_lamps.append([Vector2i(lx, ly + 1), int(h * 0.38)])
	else:
		_glow(lx, ly + 1, maxi(6, int(h * 0.14)), Color("#ffe08a"), 0.45)
	for y in range(int(eave * 0.5) + 1, ly - 1):
		_pp(lx, y, INK)
	_rect(lx - 1, ly - 1, 3, 1, Color("#9aa2ac"))
	_rect(lx - 1, ly, 3, 3, Color("#ffe08a"))
	_pp(lx - 1, ly, Color("#fff6c8"))
	_pp(lx, ly + 3, Color("#f5c84c"))
	_wipe()
	if _has("trunk"):
		_shade(int(w * 0.17), int(fy + h * 0.12), 17, 1, 0.2)
		PS.put(img, "attic_trunk", int(w * 0.17), int(fy + h * 0.12), false, INK)
	if _has("telescope"):
		_shade(cx, int(fy + h * 0.06), 11, 1, 0.2)
		PS.put(img, "attic_scope", cx, int(fy + h * 0.06), false, INK)
	if _has("rocking"):
		_shade(int(w * 0.78), int(fy + h * 0.12), 12, 1, 0.2)
		anchors["rock"] = Vector2i(int(w * 0.78), int(fy + h * 0.12))
		if o.get("mask", false):
			PS.put(img, "attic_rocker", int(w * 0.78), int(fy + h * 0.12), false, INK)
	_guests("attic")
	if _late:
		_mark(1)
		_night_pass()


## 閣樓本來就堆著的舊東西（2026-12-31，原本三件家具買齊了還是一大片空牆空地）。都用舊舊的顏色，不搶玩家買的家具
func _attic_clutter(fy: int, eave: int) -> void:
	# 地上舊地毯：先畫，家具站在上面
	var cy := int(fy + h * 0.19)
	var rx := int(w * 0.34)
	var ry := maxi(6, int(h * 0.065))
	var bands := [Color("#8a4f42"), Color("#c08a62"), Color("#6f8a7c"), Color("#cdb288"), Color("#a9685a"), Color("#c9a47c")]
	for y in range(-ry, ry + 1):
		for x in range(-rx, rx + 1):
			var d := Vector2(float(x) / rx, float(y) / ry).length()
			if d > 1.0:
				continue
			var rim := Vector2(float(absi(x) + 1) / rx, float(y) / ry).length() > 1.0 or Vector2(float(x) / rx, float(absi(y) + 1) / ry).length() > 1.0
			var k := 0 if rim else 1 + int((1.0 - d) / 0.21)
			var c: Color = bands[mini(k, 5)]
			if (x * 7 + y * 13) % 29 == 0:
				c = c.lightened(0.12)  # 磨舊的地方
			_pp((w >> 1) + x, cy + y, c)
	for y in range(-ry + 2, ry - 1, 2):  # 兩頭的流蘇
		var ex := int(rx * sqrt(maxf(0.0, 1.0 - pow(float(y) / ry, 2.0))))
		if absi(y) < ry * 0.6:
			for k in 3:
				_pp((w >> 1) - ex - 1 - k, cy + y, Color("#d8c39a"))
				_pp((w >> 1) + ex + 1 + k, cy + y, Color("#d8c39a"))
	# 左邊牆角：木箱疊兩層，上面一疊舊書
	var foot := fy + 2
	_shade(int(w * 0.13), foot, 24, 1, 0.2)
	PS.put(img, "old_crate", int(w * 0.075), foot, false, INK)
	PS.put(img, "old_crate_s", int(w * 0.2), foot, false, INK)
	PS.put(img, "old_crate_s", int(w * 0.085), foot - 18, false, INK)
	PS.put(img, "old_books", int(w * 0.205), foot - 14, false, INK)
	# 右邊：蓋著布的舊沙發、靠牆的地毯捲
	_shade(int(w * 0.665), foot, 18, 1, 0.2)
	PS.put(img, "draped_sofa", int(w * 0.665), foot, false, INK)
	_shade(int(w * 0.915), foot, 15, 1, 0.2)
	PS.put(img, "carpet_rolls", int(w * 0.915), foot, false, INK)
	# 右上角的蜘蛛網：貼著斜樑
	var o0 := Vector2i(w - 1, eave + 3)
	var silk := Color("#fff8ea")
	for k in 4:
		var a := lerpf(PI * 0.55, PI * 1.12, k / 3.0)
		for i in range(1, 22):
			var p := o0 + Vector2i(roundi(cos(a) * i), roundi(sin(a) * i))
			if p.y > eave * (1.0 - absf(p.x - (w >> 1)) / (w * 0.5)) * -1.0 + eave + 2 and p.x < w:
				_pp(p.x, p.y, _at(p.x, p.y).lerp(silk, 0.6))
	for ring: int in [7, 13, 19]:
		for i in 40:
			var a := lerpf(PI * 0.55, PI * 1.12, i / 39.0)
			var rr := ring - absf(sin((i / 39.0) * PI * 3.0)) * 2.0
			var p := o0 + Vector2i(roundi(cos(a) * rr), roundi(sin(a) * rr))
			if p.y > eave * (1.0 - absf(p.x - (w >> 1)) / (w * 0.5)) * -1.0 + eave + 2 and p.x < w:
				_pp(p.x, p.y, _at(p.x, p.y).lerp(silk, 0.45))


# ================= 樹屋 =================

func _treehouse() -> void:
	_open_sky(h, Vector2i(int(w * 0.66), int(h * 0.3)))
	var py := int(h * 0.62)
	# 樹下的草地＋兩叢矮樹
	var gy := int(h * 0.9)
	var pal: Dictionary = o["pal"]
	var g1: Color = pal["grass"]
	var g2: Color = pal["grass2"]
	var tuft: Color = pal["tuft"]
	for y in range(gy, h):
		for x in w:
			var c := g1 if (x * 3 + y * 5) % 7 != 0 else g2
			if y == gy:
				c = g1.lightened(0.12)
			_pp(x, y, c)
	for k in int(w / 5.0):
		var tx := k * 5 + (k * 7) % 3
		_pp(tx, gy - 1, tuft)
		_pp(tx + 1, gy, tuft)
	var bush := [g1.lightened(0.15), g1.darkened(0.1), g1.darkened(0.3)]
	_leaf_blob(int(w * 0.06), gy, maxi(4, int(w * 0.07)), maxi(3, int(h * 0.06)), bush)
	_leaf_blob(int(w * 0.95), gy + 1, maxi(4, int(w * 0.08)), maxi(3, int(h * 0.07)), bush)
	# 大樹幹（樹皮直紋）
	var bark := func(x: int, y: int) -> Color:
		if (x * 3 + (y >> 2)) % 7 == 0:
			return Color("#6e4529")
		if (x + (y >> 1)) % 11 == 0:
			return Color("#a8703f")
		return WOOD_D
	_fill_poly(PackedVector2Array([Vector2(w * 0.42, h), Vector2(w * 0.46, h * 0.2), Vector2(w * 0.56, h * 0.2), Vector2(w * 0.6, h)]), bark, INK)
	_line(Vector2i(int(w * 0.47), int(h * 0.4)), Vector2i(int(w * 0.24), int(h * 0.3)), WOOD_D, 2)
	_line(Vector2i(int(w * 0.55), int(h * 0.36)), Vector2i(int(w * 0.8), int(h * 0.26)), WOOD_D, 2)
	# 樹冠
	var cols := _leaf_cols()
	var rx := maxi(6, int(w * 0.2))
	var ry := maxi(4, int(h * 0.17))
	for c: Vector2 in [Vector2(0.5, 0.1), Vector2(0.2, 0.2), Vector2(0.82, 0.22), Vector2(0.1, 0.45), Vector2(0.9, 0.5)]:
		_leaf_blob(int(w * c.x), int(h * c.y), rx, ry, cols)
	# 樹枝伸到右邊（掛鳥屋）
	var bh := Vector2i(int(w * 0.86), int(h * 0.42))
	_wipe()
	if _has("birdhouse"):
		if not o.get("mask", false):  # 小圖只要鳥屋，不要整條樹枝
			_line(Vector2i(int(w * 0.57), bh.y), Vector2i(w - 1, bh.y - 2), WOOD_D, 2)
			_line(Vector2i(int(w * 0.57), bh.y + 2), Vector2i(w - 1, bh.y), INK)
		PS.put(img, "birdhouse", bh.x, bh.y, false, INK)
		anchors["bird"] = Vector2i(bh.x - 9, bh.y)
	_mark(1)
	_mute = bool(o.get("mask", false))
	# 平台下的斜撐
	_line(Vector2i(int(w * 0.2), py + 3), Vector2i(int(w * 0.44), py + int(h * 0.16)), WOOD_D, 2)
	_line(Vector2i(int(w * 0.8), py + 3), Vector2i(int(w * 0.58), py + int(h * 0.16)), WOOD_D, 2)
	# 小屋
	var hx := int(w * 0.32)
	var hw := int(w * 0.36)
	var ht := py - int(h * 0.3)
	for y in range(ht, py):
		for x in range(hx, hx + hw):
			var c := LOG_L
			if (y - ht) % 4 == 3:
				c = WOOD
			elif (y - ht) % 4 == 0:
				c = LOG_L.lightened(0.1)
			if x == hx or x == hx + hw - 1:
				c = INK
			_pp(x, y, c)
	# 屋頂（茅草：一排排深淺）
	var roof_c := Color("#5f9e48") if String(o.get("theme", "")) != "halloween" else Color("#6b4a7a")
	var thatch := func(x: int, y: int) -> Color:
		if (y % 3 == 0) and ((x + y) % 4 != 0):
			return roof_c.darkened(0.2)
		return roof_c
	_fill_poly(PackedVector2Array([Vector2(hx - 4, ht + 1), Vector2(hx + (hw >> 1), ht - int(h * 0.14)), Vector2(hx + hw + 4, ht + 1)]), thatch, INK)
	if bool(o.get("snowy", false)):
		for x in range(hx - 3, hx + hw + 4):
			var top := ht - int(h * 0.14) + int(absf(x - (hx + (hw >> 1))) * float(int(h * 0.14)) / float((hw >> 1) + 4))
			_pp(x, top + 1, SNOW)
			_pp(x, top + 2, SNOW_D)
	# 門＋窗
	var dw := maxi(5, int(w * 0.045))
	var dh := maxi(6, int(h * 0.18))
	var dx := hx + (hw >> 1) - (dw >> 1)
	_box(dx, py - dh, dw, dh, Color("#6e4529"))
	_pp(dx + dw - 2, py - (dh >> 1), Color("#f5c84c"))
	var win := Rect2i(hx + 3, ht + 3, maxi(5, int(w * 0.04)), maxi(4, int(h * 0.06)))
	_box(win.position.x, win.position.y, win.size.x, win.size.y, Color("#bfe3f5"))
	_pp(win.position.x + (win.size.x >> 1), win.position.y + (win.size.y >> 1), INK)
	# 平台
	var x0 := int(w * 0.12)
	var x1 := int(w * 0.88)
	for x in range(x0, x1):
		var seam := (x - x0) % 6 == 5
		_pp(x, py, INK)
		_pp(x, py + 1, WOOD_L if not seam else WOOD_D)
		_pp(x, py + 2, WOOD if not seam else WOOD_D)
		_pp(x, py + 3, INK)
	# 欄杆
	for k in 10:
		var x := x0 + 1 + int(k * w * 0.083)
		if x >= x1:
			break
		for y in range(py - 5, py):
			_pp(x, y, WOOD_D)
	for x in range(x0, x1):
		_pp(x, py - 5, WOOD_D)
		_pp(x, py - 6, INK)
	# 繩梯
	var lx0 := int(w * 0.7)
	var lx1 := int(w * 0.78)
	for y in range(py + 4, h):
		_pp(lx0, y, Color("#d8b884") if y % 2 == 0 else Color("#b89464"))
		_pp(lx1, y, Color("#d8b884") if y % 2 == 0 else Color("#b89464"))
	for k in 6:
		var y := py + 6 + int(k * (h - py) / 6.0)
		for x in range(lx0 + 1, lx1):
			_pp(x, y, WOOD_L)
			_pp(x, y + 1, INK)
	# 旗桿（旗子由 CabinView 畫）
	_mute = false
	_mark(0)
	if _late:
		_lamps.append([win.position + win.size / 2, int(h * 0.2)])
	if _has("flag"):
		var fx := hx + hw - 5
		var rh := int(h * 0.14)
		var base := ht - rh + int(float(fx - hx - (hw >> 1)) * float(rh + 1) / float((hw >> 1) + 4))
		var top := base - int(h * 0.16)
		for y in range(top, base + 1):
			_pp(fx, y, INK)
		_pp(fx, top - 1, Color("#f5c84c"))
		anchors["flag"] = Vector2i(fx + 1, top)
	_mark(1)
	_night_pass()
	if _late and not o.get("no_light", false):
		_rect(win.position.x + 1, win.position.y + 1, win.size.x - 2, win.size.y - 2, Color("#ffe08a"))
	elif bool(o.get("night", false)) and not _late:
		_glow(win.position.x + (win.size.x >> 1), win.position.y + (win.size.y >> 1), maxi(5, int(h * 0.1)), Color("#ffd27a"), 0.4)
		_rect(win.position.x + 1, win.position.y + 1, win.size.x - 2, win.size.y - 2, Color("#ffe08a"))
	if _has("hammock"):
		anchors["ham_a"] = Vector2i(int(w * 0.06), py - int(h * 0.2))
		anchors["ham_b"] = Vector2i(int(w * 0.3), py - int(h * 0.22))


# ================= 湖邊船屋 =================

func _boathouse() -> void:
	var wy := int(h * 0.62)
	_open_sky(wy, Vector2i(int(w * 0.22), int(h * 0.16)))
	var top := wy - int(h * 0.25)
	var hill := func(x: int, y: int) -> Color:
		return _ramp(Color("#a3d184"), Color("#6f9f5a"), float(y - top) / float(maxi(1, wy - top)), x, y, 3)
	_fill_poly(PackedVector2Array([Vector2(0, wy), Vector2(w * 0.2, wy - h * 0.2), Vector2(w * 0.38, wy - h * 0.08), Vector2(w * 0.6, top), Vector2(w, wy - h * 0.05), Vector2(w, wy)]), hill)
	if _late:
		_far = img.duplicate() as Image
	_water(wy, Color("#6fb6de"), Color("#3a7fb0"))
	# 船屋：牆（橫木板）＋藍屋頂＋大門
	var bx := int(w * 0.5)
	var by := int(h * 0.18)
	var bw := int(w * 0.46)
	var bhh := wy - by
	for y in range(by, wy):
		for x in range(bx, bx + bw):
			var c := Color("#c98a55")
			var k := int(float(y - by) / float(bhh) * 5.0)
			if y == by + int(k * bhh / 5.0) and k > 0:
				c = WOOD
			elif (x - bx + k * 3) % 9 == 0:
				c = Color("#b87a48")
			if x == bx or x == bx + bw - 1 or y == wy - 1:
				c = INK
			_pp(x, y, c)
	var roof := Color("#4f7a9a")
	var shingle := func(x: int, y: int) -> Color:
		if y % 2 == 0 and (x + (y >> 1) * 2) % 4 == 0:
			return roof.darkened(0.25)
		if y % 2 == 1:
			return roof.lightened(0.06)
		return roof
	_fill_poly(PackedVector2Array([Vector2(bx - 4, by + 1), Vector2(bx + (bw >> 1), by - int(h * 0.15)), Vector2(bx + bw + 4, by + 1)]), shingle, INK)
	var gx := bx + (bw >> 1)
	_box(gx - 2, by - int(h * 0.07), 5, 4, Color("#ffe9b0"))
	var dr := Rect2i(bx + int(bw * 0.2), by + int(bhh * 0.3), int(bw * 0.6), bhh - int(bhh * 0.3))
	for y in range(dr.position.y, dr.end.y):
		for x in range(dr.position.x, dr.end.x):
			_pp(x, y, INK)
	var hang := _boat_inside(dr.grow_individual(-1, -1, -1, 0), wy)
	_reflect(wy, int(h * 0.16), 0.55)
	# 木樁
	for k in 4:
		_piling(int(bx + 2 + k * (bw - 8) / 3.0), wy, wy + int(h * 0.12), wy + 1)
	# 棧板
	var dx0 := int(w * 0.04)
	var dx1 := int(w * 0.54)
	for k in 3:
		_piling(int(dx0 + 4 + k * (dx1 - dx0 - 10) / 2.0), wy, wy + int(h * 0.07), wy + 1)
	for x in range(dx0, dx1):
		var seam := (x - dx0) % 5 == 4
		_pp(x, wy - 3, INK)
		_pp(x, wy - 2, WOOD_L if not seam else WOOD)
		_pp(x, wy - 1, WOOD if not seam else WOOD_D)
		_pp(x, wy, INK)
	_wipe()
	_guests("boat")
	if _has("rodrack"):
		PS.put(img, "rodrack", int(w * 0.15), wy - 3, false, INK)
	var lamp := Vector2i(-1, -1)
	if _has("boatlamp"):
		var lx := int(w * 0.52)
		# 木燈柱（2026-12-22 加粗、有木色和底座，原本只是一條黑線）
		PS.put(img, "boat_post", lx + 3, wy - 3, false, INK)
		lamp = Vector2i(lx + 9, wy - 3 - PS.size_of("boat_post").y + 12)
		anchors["boatlamp"] = lamp
		if _late:
			_lamps.append([lamp, int(h * 0.3)])
	_mark(1)
	if _late:
		_lamps.append([hang, int(h * 0.3), Rect2i(dr.position, dr.size + Vector2i(0, int(h * 0.12)))])
	_night_pass()
	if not _late:
		_glow(hang.x, hang.y, maxi(6, int(h * 0.1)), Color("#ffd27a"), 0.5 if bool(o.get("night", false)) else 0.3)
	if lamp.x >= 0:
		if not _late:
			_glow(lamp.x, lamp.y, maxi(6, int(h * 0.12)), Color("#ffd27a"), 0.55 if bool(o.get("night", false)) else 0.35)
		PS.put(img, "boat_lantern", lamp.x, lamp.y + 5, false, INK)
	if _has("rowboat"):
		anchors["rowboat"] = Vector2i(int(w * 0.25), wy + int(h * 0.2))
		if o.get("mask", false):
			PS.put(img, "rowboat", int(w * 0.25), wy + int(h * 0.2), false, INK)
	anchors["water"] = Vector2i(wy, h)


## 船屋門裡面（2026-12-31，原本是一整片黑）：木板牆、划船的木板、救生圈、漁網、木桶、繩子，掛一盞小燈。回傳燈的位置
func _boat_inside(r: Rect2i, wy: int) -> Vector2i:
	for y in range(r.position.y, r.end.y):
		for x in range(r.position.x, r.end.x):
			var c := Color("#7a5638") if ((x - r.position.x) / 6) % 2 == 0 else Color("#735034")
			if (x - r.position.x) % 6 == 0:
				c = Color("#583b25")
			var f := float(y - r.position.y) / float(r.size.y)  # 上面和兩邊比較暗，看得出是在屋裡
			var edge := minf(x - r.position.x, r.end.x - 1 - x)
			_pp(x, y, c.darkened(clampf(0.34 - f * 0.5, 0.0, 0.34) + (0.16 if edge < 3 else 0.0)))
	var mid := r.position.x + (r.size.x >> 1)
	var foot := wy - 3
	for x in range(r.position.x, r.end.x):  # 橫樑
		var by := r.position.y + int(r.size.y * 0.16)
		_pp(x, by, Color("#8b5a34"))
		_pp(x, by + 1, Color("#6e4529"))
		_pp(x, by + 2, Color("#4a2f1b"))
	# 漁網：從左上角垂下來，掛著兩顆浮球
	for x in 19:
		var deep := int(r.size.y * 0.5 * (1.0 - x / 19.0)) + 5
		for y in deep:
			if (x + y) % 4 == 0 or (x - y + 400) % 4 == 0:
				_pp(r.position.x + x, r.position.y + 4 + y, Color("#c9b98f"))
	for b: Vector2i in [Vector2i(5, int(r.size.y * 0.42)), Vector2i(13, int(r.size.y * 0.25))]:
		_box(r.position.x + b.x - 1, r.position.y + b.y, 4, 4, Color("#e8a03c"))
	# 兩支划船的木板靠在右邊牆上、救生圈掛中間
	PS.put(img, "oar", r.end.x - 5, foot, false, INK)
	PS.put(img, "oar", r.end.x - 13, foot, false, INK)
	PS.put(img, "boat_ring", mid - 2, r.position.y + int(r.size.y * 0.2) + 25, false, INK)
	PS.put(img, "old_barrel", r.position.x + 9, foot, false, INK)
	PS.put(img, "rope_coil", mid + 1, foot, false, INK)
	_box(r.position.x, wy - 3, r.size.x, 4, WOOD)  # 門口的木板：東西和收藏品都站在上面
	var lx := mid + 14
	var ly := r.position.y + int(r.size.y * 0.16) + 6
	for y in range(r.position.y, ly - 4):
		_pp(lx, y, INK)
	PS.put(img, "boat_lantern", lx, ly + 5, false, INK)
	return Vector2i(lx, ly)


# ================= 湖邊 =================

func _lake() -> void:
	var wy := int(h * 0.5)
	_open_sky(wy, Vector2i(int(w * 0.78), int(h * 0.16)))
	var top := wy - int(h * 0.3)
	var snow_y := wy - int(h * 0.21)
	var mtn := func(x: int, y: int) -> Color:
		if y < snow_y + (x * 5) % 3:
			return SNOW if (x + y) % 5 != 0 else SNOW_D
		return _ramp(Color("#93b0c4"), Color("#6a8aa3"), float(y - top) / float(maxi(1, wy - top)), x, y, 3)
	_fill_poly(PackedVector2Array([Vector2(0, wy), Vector2(w * 0.15, wy - h * 0.22), Vector2(w * 0.32, wy - h * 0.1), Vector2(w * 0.55, top), Vector2(w * 0.8, wy - h * 0.12), Vector2(w, wy - h * 0.2), Vector2(w, wy)]), mtn)
	# 對岸的一排小松樹
	var r := RandomNumberGenerator.new()
	r.seed = 52
	var tx := 0
	while tx < w:
		var th := r.randi_range(2, 5)
		for i in th:
			for j in range(-(i >> 1), (i >> 1) + 1):
				_pp(tx + j, wy - th + i, Color("#4f7a48") if j <= 0 else Color("#3f6a3a"))
		tx += r.randi_range(2, 5)
	_water(wy, Color("#7cc0e0"), Color("#3f88b8"))
	_reflect(wy, int(h * 0.2), 0.5)
	# 小碼頭
	var dy := int(h * 0.72)
	for k in 3:
		_piling(int(w * (0.66 + k * 0.11)), dy + 2, int(h * 0.82), dy + 3)
	for xx in range(int(w * 0.62), w):
		var seam := (xx - int(w * 0.62)) % 5 == 4
		_pp(xx, dy - 1, INK)
		_pp(xx, dy, WOOD_L if not seam else WOOD)
		_pp(xx, dy + 1, WOOD if not seam else WOOD_D)
		_pp(xx, dy + 2, INK)
	# 睡蓮
	for k in 3:
		var lp := Vector2i(int(w * (0.3 + k * 0.1)), int(h * (0.77 + 0.04 * (k % 2))))
		for xx in range(-2, 3):
			_pp(lp.x + xx, lp.y, Color("#5f9e48"))
		_pp(lp.x - 1, lp.y - 1, Color("#7fbf5a"))
		_pp(lp.x, lp.y - 1, Color("#7fbf5a"))
		_pp(lp.x + 2, lp.y, _at(lp.x + 2, lp.y + 1))
		if k == 1:
			_pp(lp.x, lp.y - 2, Color("#f48fb1"))
	var bank := int(h * 0.85)
	_bank(bank)
	# 蘆葦（左下角，長在岸邊）
	for k in 9:
		var rx := int(w * 0.02) + k * 2
		var rt := int(h * 0.72) - (k % 3) * 3
		for y in range(rt, bank + 5 + k % 3):
			_pp(rx, y, Color("#5f8f48") if (y + k) % 4 != 0 else Color("#4a7a3a"))
		_pp(rx + 1, rt + 5 + (k % 2), Color("#5f8f48"))
		if k % 3 == 0:
			_rect(rx - 1, rt - 1, 2, 4, Color("#8b5a3c"))
			_pp(rx - 1, rt - 1, Color("#a8703f"))
	_night_pass()
	anchors["water"] = Vector2i(wy, bank - 4)


# ================= 山頂 =================

func _peak() -> void:
	hz = int(h * 0.62)
	if _late:
		_open_sky(hz, Vector2i(int(w * 0.78), int(h * 0.3)))
	else:
		_sky(Color("#6b7fc3"), Color("#f6b48a"))
	_rect(0, hz, w, h - hz, Color("#fde4b8"))
	var r := RandomNumberGenerator.new()
	r.seed = 61
	for k in 14:
		_pp(r.randi_range(0, w - 1), r.randi_range(0, int(h * 0.15)), Color("#e8ecff"))
	# 大太陽（被山擋一半）
	var sr := maxi(5, int(h * 0.1))
	var sc := Vector2i(int(w * 0.78), int(h * 0.42))
	for y in range(-sr, sr + 1):
		if _late:
			break
		for x in range(-sr, sr + 1):
			var d := Vector2(x, y).length()
			if d <= sr - 1:
				_pp(sc.x + x, sc.y + y, Color("#fff1c9"))
			elif d <= sr:
				_pp(sc.x + x, sc.y + y, Color("#ffe0a0"))
	# 遠方雪峰：左亮右暗、山頂積雪
	for k in 4:
		var bx := int(w * (0.1 + k * 0.28))
		var pk := int(h * (0.26 + (k % 2) * 0.08))
		var cap := int(h * (0.4 + (k % 2) * 0.06))
		var rock := func(x: int, y: int) -> Color:
			var left := x < bx
			if y < cap - ((x * 7) % 3) - (2 if absi(x - bx) < 2 else 0):
				return SNOW if left else Color("#dfe6f0")
			return Color("#9aa2ae") if left else Color("#7a828e")
		_fill_poly(PackedVector2Array([Vector2(bx - w * 0.18, h * 0.62), Vector2(bx, pk), Vector2(bx + w * 0.18, h * 0.62)]), rock, Color("#626a78"))
	# 雲海：三層圓圓的雲，越近越白（2026-12-31，原本是一片斜線）
	for k in 3:
		var base := int(h * (0.62 + k * 0.05))
		var body: Color = [Color("#e3d3e4"), Color("#f1e4ec"), Color("#fff9f4")][k]
		var under: Color = [Color("#d3c0d8"), Color("#e2d0e0"), Color("#efe0e8")][k]
		for x in w:
			var up := 0.0
			for j in 9:
				var hx := fmod(j * 27.0 + k * 13.0, w + 20.0) - 10.0
				var rr := 9.0 + (j * 5 + k * 3) % 8
				var dx := absf(x - hx)
				if dx < rr:
					up = maxf(up, sqrt(rr * rr - dx * dx) * 0.7)
			var ct := base - int(up)
			for y in range(ct, h):
				_pp(x, y, Color("#ffffff") if y < ct + 2 else _ramp(body, under, float(y - ct) / (h * 0.09), x, y, 3))
	anchors["clouds"] = int(h * 0.6)
	# 腳下的山頭：一片雪坡
	var ridge := PackedVector2Array([Vector2(0, h * 0.8), Vector2(w * 0.3, h * 0.71), Vector2(w * 0.55, h * 0.74), Vector2(w * 0.8, h * 0.81), Vector2(w, h * 0.78)])
	for x in w:
		var j := 0
		while j < 3 and x > ridge[j + 1].x:
			j += 1
		var t := int(lerpf(ridge[j].y, ridge[j + 1].y, (x - ridge[j].x) / (ridge[j + 1].x - ridge[j].x)) + sin(x * 0.4))
		_pp(x, t - 1, INK)
		for y in range(t, h):
			var d := y - t
			# 雪地有起伏：每道雪坡上緣亮、下面漸暗
			var wave := posmod(d + roundi(sin(x * 0.045) * 6.0 + sin(x * 0.11 + 2.0) * 2.0), 24)
			_pp(x, y, Color("#ffffff") if d < 2 else _ramp(SNOW, SNOW_D, float(wave) / 24.0, x, y, 4))
	# 雪裡露出來的石頭
	for q: Array in [[0.12, 0.88, 8], [0.5, 0.8, 6], [0.72, 0.87, 10], [0.9, 0.95, 7], [0.4, 0.96, 6]]:
		_stone(int(w * q[0]), int(h * q[1]), q[2], true)
	# 旗桿（旗子由 CabinView 畫）＋石堆
	var fp := Vector2i(int(w * 0.32), int(h * 0.72))
	var ftop := fp.y - int(h * 0.28)
	for y in range(ftop, fp.y):
		_pp(fp.x, y, INK)
	_pp(fp.x, ftop - 1, Color("#f5c84c"))
	for d: Vector2i in [Vector2i(-2, 0), Vector2i(-1, 0), Vector2i(1, 0), Vector2i(2, 0), Vector2i(-1, -1), Vector2i(1, -1)]:
		_pp(fp.x + d.x, fp.y + d.y, Color("#9aa2ac"))
	if _late:
		_night_pass()
	anchors["flag"] = Vector2i(fp.x + 1, ftop)


# ================= 海邊碼頭 =================

func _pier() -> void:
	var wy := int(h * 0.48)
	_open_sky(wy, Vector2i(int(w * 0.24), int(h * 0.18)))
	_water(wy, Color("#5fa8d8"), Color("#2f78b0"))
	# 遠方燈塔：紅白相間、上面金色燈室
	var lx := int(w * 0.82)
	var lh := int(h * 0.26)
	var lt := wy - lh
	for y in range(lt, wy):
		var f := float(y - lt) / float(lh)
		var half := int(lerpf(3.0, 5.0, f))
		var band := int(f * 7.0)
		for x in range(-half, half + 1):
			var c := Color("#fffaf0") if band % 2 == 0 else Color("#e5484d")
			if x > (half >> 1):
				c = c.darkened(0.12)
			if absi(x) == half:
				c = INK
			_pp(lx + x, y, c)
	_box(lx - 3, lt - 5, 7, 5, Color("#f5c84c"))
	_pp(lx, lt - 3, Color("#fff6c8"))
	for i in 3:
		for x in range(-3 + i, 4 - i):
			_pp(lx + x, lt - 6 - i, INK if absi(x) == 3 - i else Color("#e5484d"))
	for x in range(-7, 8):
		_pp(lx + x, wy, Color("#9aa2ac") if (x & 1) == 0 else Color("#7c828c"))
		if absi(x) < 5:
			_pp(lx + x, wy - 1, Color("#9aa2ac"))
	anchors["beam"] = Vector2i(lx, lt - 3)
	_reflect(wy, int(h * 0.12), 0.6)
	# 木樁＋木棧道
	for k in 5:
		var px0 := int(w * (0.05 + k * 0.13))
		var pt := int(h * (0.7 - k * 0.012))
		_piling(px0, pt, mini(h, pt + int(h * 0.2)), pt + 2)
	var deck := func(x: int, _y: int) -> Color:
		return WOOD if x % 5 == 0 else WOOD_L
	_fill_poly(PackedVector2Array([Vector2(0, h * 0.68), Vector2(w * 0.6, h * 0.62), Vector2(w * 0.62, h * 0.67), Vector2(0, h * 0.76)]), deck, INK)
	_fill_poly(PackedVector2Array([Vector2(0, h * 0.76), Vector2(w * 0.62, h * 0.67), Vector2(w * 0.62, h * 0.67 + 3), Vector2(0, h * 0.76 + 3)]), WOOD_D, INK)
	var dock := int(h * 0.85)
	_dock(dock)
	if _late:
		_lamps.append([Vector2i(lx, lt - 3), int(h * 0.12)])
	_night_pass()
	_glow(lx, lt - 3, maxi(5, int(h * 0.1)), Color("#fff1a8"), 0.5 if bool(o.get("night", false)) else 0.25)
	anchors["fboat"] = Vector2i(int(w * 0.8), int(h * 0.72))
	anchors["water"] = Vector2i(wy, dock - 2)
