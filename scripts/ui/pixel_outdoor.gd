extends RefCounted
## 屋外的像素背景（2026-11-24，--pixel 時 CabinView 的屋外改用這個）。
## 整幕畫在低解析度 Image 上：天空七階網點漸層、山丘與松樹（沙漠是金字塔、海灘是海）、地面小草、
## 圓木小屋、門前小路、買了的屋外家具。顏色照小屋主題、季節、天氣（CabinView._pal()）。
## 會動的東西（煙、火、天氣、人物、寵物）由 CabinView 每格另外畫，這裡只回傳它們的位置。

const PS = preload("res://scripts/ui/pixel_sprites.gd")
const Road = preload("res://scripts/ui/pixel_road.gd")
const Roof = preload("res://scripts/ui/roof.gd")
const PixelGrowth = preload("res://scripts/ui/pixel_growth.gd")
const BAYER := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const OWN_NIGHT := Color(0.78, 0.75, 0.88)  # 家具晚上的暗度，跟 home_ground 的 _dim 一樣
const INK := Color("#3a2414")
const LOG_L := Color("#d9a066")
const LOG := Color("#b87c48")
const LOG_D := Color("#8b5a34")
const LOG_END := Color("#ecc48e")
const SNOW := Color("#f6f9fc")
const SNOW_D := Color("#d6e2ee")

var img: Image
var w := 0
var h := 0
var hz := 0
var o := {}
var anchors := {}
var _own := PackedByteArray()   # 晚上用：這一格是不是玩家的家具
var _was := PackedByteArray()
var lights := []  # 晚上會亮的光：[位置, 半徑, 顏色, 強度]（2026-12-02 營燈光暈）


## opts：pal（CabinView._pal()）、theme、look、night、snowy、weather、season、owned
func paint(target: Image, opts: Dictionary) -> Dictionary:
	img = target
	w = img.get_width()
	h = img.get_height()
	o = opts
	hz = int(h * 0.52)
	anchors = {}
	lights = []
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
	if theme == "rainy":
		_rainbow(int(w * 0.7), hz, int(h * 0.36))
	if theme == "desert":
		_pyramid(int(w * 0.52), hz, int(h * 0.28), int(h * 0.22), Color("#eab67a"), Color("#d49763"))
		_pyramid(int(w * 0.9), hz, int(h * 0.2), int(h * 0.16), Color("#eab67a"), Color("#d49763"))
		_pyramid(int(w * 0.7), hz + 1, int(h * 0.17), int(h * 0.13), Color("#e3a86a"), Color("#c38552"))
	elif theme == "beach":
		_sea(pal["hill1"])
	else:
		_hills(pal)
	_ground(pal)
	PixelGrowth.paint_landmarks(img, o.get("landmarks", []), hz, bool(o.get("snowy", false)))  # 主題區全過的地標（2026-12-01），站在籬笆後面
	PixelGrowth.paint(img, o.get("growth", []), bool(o.get("snowy", false)))  # 過關長出來的小東西（2026-12-01），在家具底下
	var mask := bool(o.get("mask", false))  # 只畫家具、背景透明（小圖去背用，2026-12-22）
	if mask:
		img.fill(Color(0, 0, 0, 0))
	_own = PackedByteArray()
	_mark(0)
	if _has("fence"):
		_fence(int(w * 0.34), int(w * 0.34) + 38 if mask else w, hz + int(h * 0.06))
	_mark(1)
	match theme:
		"sakura":
			PS.put(img, "tree", int(w * 0.42), hz + int(h * 0.06), false, INK, {"G": Color("#f7c6d9"), "g": Color("#e89ab8"), "H": Color("#fde4ee"), "R": Color("#e89ab8")})
		"picnic":
			PS.put(img, "tree", int(w * 0.42), hz + int(h * 0.06), false, INK)
		"mushroom":
			_glow_mushroom(int(w * 0.42), hz + int(h * 0.06), maxi(8, int(h * 0.2)), Color("#7fd6e8"))
	_mark(0)
	if _has("tree"):
		_tree(int(w * 0.92), hz + int(h * 0.12))
	_mark(1)
	if not mask:
		_house(maxi(3, int(w * 0.03) + 2), int(h * 0.62))
	_mark(0)
	if _has("lanterns"):
		_lanterns(Vector2i(int(w * 0.32), int(h * 0.3)), Vector2i(int(w * 0.32) + 44 if mask else (int(w * 0.84) if _has("tree") else w - 1), int(h * 0.3)), 4 if mask else maxi(3, int(h * 0.07)))
	if _has("flowers"):
		_flowers(int(w * 0.02), hz + int(h * 0.1), int(w * 0.14), maxi(3, int(h * 0.08)))
	_mark(1)
	if _has("pond"):
		_pond(int(w * 0.83), int(h * 0.87), int(w * 0.13), maxi(3, int(h * 0.08)))
	_mark(0)  # 水面映著夜空，維持夜色
	_gear()
	_mark(1)
	if theme == "desert":
		var cs := PS.size_of("cactus")
		PS.blit(img, "cactus", int(w * 0.47) - (cs.x >> 1), int(h * 0.93) - cs.y, false, Color("#2f5a2a"))
		var ps := PS.size_of("palm")
		PS.blit(img, "palm", int(w * 0.9) - (ps.x >> 1), int(h * 0.95) - ps.y, false, Color("#2f4a24"))
	_theme_outside(theme)
	_mark(0)
	_night_lights()
	anchors["hz"] = hz
	return anchors


## 上次記到現在，畫布上變了的格子記成家具（1）或不是（0）。只有真的晚上才需要
func _mark(own: int) -> void:
	if not (bool(o.get("night", false)) and bool(o.get("dark", false))) or o.get("no_fx", false):
		return
	var now := img.get_data()
	if _own.is_empty():
		_own.resize(w * h)
	elif now != _was:
		var n := now.size() / (w * h)
		for i in w * h:
			for k in 3:
				if now[i * n + k] != _was[i * n + k]:
					_own[i] = own
					break
	_was = now


## 帳篷腳踩的那條線
func _tent_y() -> int:
	return hz + int(h * 0.19)


## 站在草地上的家具：[id, 圖, 腳底 x, 腳底 y, 左右翻]。2026-12-22 開發者：「擺滿是否過於擁擠或雜亂」
## → 帳篷和營火當主角、前面留空；高的收藏靠後排、矮的靠邊。不管清單順序，一律照腳底由遠到近畫，前後才不會顛倒
func _gear() -> void:
	var tx := int(w * 0.56)
	var ty := _tent_y()
	var fire := int(h * 0.88)
	var list := [
		["fest_scarecrow", "scarecrow", int(w * 0.355), hz + int(h * 0.1), false],
		["exp_owl_totem", "owl_totem", int(w * 0.44), hz + int(h * 0.1), false],
		["fest_goldfish_lantern", "goldfish_lantern", int(w * 0.68), hz + int(h * 0.09), false],
		["tent", "tent_big", tx, ty, false],
		["mailbox", "mailbox", int(w * 0.3), hz + int(h * 0.2), false],
		["tarp", "tarp_big", tx + 40, ty + 1, false],
		["camp_table", "camp_table", tx + 40, ty + 3, false],
		["backpack", "backpack", tx + 22, ty + 5, false],
		["camp_lantern", "camp_lantern", tx + 10, ty + 6, false],
		["sleeping_bag", "sleeping_bag", tx - 12, ty + 7, false],
		["camp_sign", "camp_sign", int(w * 0.37), hz + int(h * 0.25), false],
		["logs", "log_bench", int(w * 0.455), int(h * 0.895), false],
		["campfire", "firepit", tx, fire, false],
		["camp_chair", "camp_chair", int(w * 0.685), int(h * 0.9), true],
		["cooler", "cooler", int(w * 0.6), int(h * 0.99), false],
		["code_motorbike", "motorbike", int(w * 0.17), int(h * 0.8), false],
		["pass_windmill", "windmill", int(w * 0.925), int(h * 0.76), false],
		["pass_fox_statue", "fox_statue", int(w * 0.065), int(h * 0.785), false],
		["fest_sakura_lantern", "stone_lantern", int(w * 0.935), int(h * 0.98), false],
		["pass_wishing_well", "wishing_well", int(w * 0.08), int(h * 0.985), false],
		["anchor", "anchor", int(w * 0.8), int(h * 0.985), false],
		["code_stone_grandpa", "stone_grandpa", int(w * 0.38), int(h * 0.995), false],
		["fest_snow_lantern", "snow_lantern", int(w * 0.5), int(h * 0.995), false],
		["fest_koi_flag", "koi_flag", int(w * 0.5), hz + int(h * 0.09), false],
		["fest_bamboo_lantern", "bamboo_lantern", int(w * 0.335), int(h * 0.87), false],
		["fest_stone_frog", "stone_frog", int(w * 0.87), int(h * 0.84), false],
		["fest_bbq_grill", "bbq_grill", int(w * 0.165), hz + int(h * 0.12), false],
		["fest_wood_torch", "wood_torch", int(w * 0.44), int(h * 0.8), false],
		["fest_onsen_tub", "onsen_tub", int(w * 0.275), int(h * 0.985), false],
		["fest_rabbit_lantern", "rabbit_lantern", int(w * 0.455), int(h * 0.998), false],
		["fest_tangyuan_cart", "tangyuan_cart", int(w * 0.4), hz + int(h * 0.095), false],
		["carpenter_block", "carpenter_block", int(w * 0.165), int(h * 0.97), false],
	]
	var show := []
	for i in list.size():
		if _has(String(list[i][0])):
			show.append(list[i] + [i])
	show.sort_custom(func(a: Array, b: Array) -> bool: return a[3] < b[3] or (a[3] == b[3] and a[5] < b[5]))
	for g: Array in show:
		var top: int = g[3] - PS.size_of(g[1]).y
		PS.put(img, g[1], g[2], g[3], g[4], INK)
		match String(g[0]):
			"tent":
				lights.append([Vector2i(tx, ty - 5), maxi(16, int(h * 0.2)), Color("#ffc46b"), 0.65])
			"camp_lantern":
				lights.append([Vector2i(g[2], top + 7), maxi(10, int(h * 0.13)), Color("#ffe27a"), 0.6])
			"campfire":
				anchors["fire"] = Vector2i(tx, fire - 3)
				lights.append([Vector2i(tx, fire - 5), maxi(14, int(h * 0.2)), Color("#ffa64d"), 0.6])
				if bool(o.get("mask", false)):
					PS.put(img, "fire", tx, fire - 3, false, INK)
			"fest_sakura_lantern", "fest_snow_lantern", "fest_rabbit_lantern", "fest_bamboo_lantern", "fest_wood_torch":
				lights.append([Vector2i(g[2], top + 6), 9, Color("#ffe9a8"), 0.5])
	if _has("smores"):  # 插在營火旁、棉花糖伸到火上
		PS.blit(img, "smores", tx, fire - 18, false, INK)
	if int(o.get("carvings", 0)) > 0:
		load("res://scripts/ui/carved_block.gd").paint(img, int(o["carvings"]), int(w * 0.165), int(h * 0.985))


## 晚上：整片調暗成夜色（真的晚上才調，傍晚不調），再把燈、營火、窗戶的光暈疊上去；大顆的星星交給 CabinView 閃
func _night_lights() -> void:
	if not bool(o.get("night", false)) or o.get("no_fx", false):
		return
	if bool(o.get("dark", false)):
		var tint := Color(0.46, 0.5, 0.74)
		for y in h:
			for x in w:
				var c := img.get_pixel(x, y)
				if c.a <= 0.0 or (y < int(hz * 0.64) and c.get_luminance() > 0.7):
					continue  # 星星、月亮不調暗（遠山最高到 hz × 0.65，整座都要調）
				if c.r > 0.9 and c.g > 0.7 and c.b < 0.65:
					continue  # 窗戶、燈、火這種暖色亮光本身不調暗
				# 家具只暗一點，看得出是木架上那一件（2026-12-31：紅信箱晚上變暗紫色）；跟主頁的木牌道具同一個暗度
				var k := OWN_NIGHT if _own.size() > 0 and _own[y * w + x] == 1 else tint
				img.set_pixel(x, y, Color(c.r * k.r, c.g * k.g, c.b * k.b, c.a))
	_light_up(bool(o.get("dark", false)))


## 燈光（2026-12-16 開發者：「這個光暈很怪」）：原本把黃色網點直接蓋上去，連輪廓線都染黃，幾盞燈疊在一起糊成一團。
## 改成「照亮」：離燈越近，東西越恢復白天的顏色再偏暖一點，深色的輪廓線還是深色；
## 幾盞燈先加總再套一次（最亮到 1），不會疊到太亮。光圈壓扁成橢圓貼在地上，分五階，只有交界處用網點。
func _light_up(dark: bool) -> void:
	var amt := PackedFloat32Array()
	amt.resize(w * h)
	var tone := PackedColorArray()
	tone.resize(w * h)
	for L: Array in lights:
		var p: Vector2i = L[0]
		var r := int(L[1])
		var ry := maxi(1, int(r * 0.72))
		for y in range(maxi(0, p.y - ry), mini(h, p.y + ry + 1)):
			for x in range(maxi(0, p.x - r), mini(w, p.x + r + 1)):
				var d := Vector2(float(x - p.x) / r, float(y - p.y) / ry).length()
				if d >= 1.0:
					continue
				var a := (1.0 - d * d) * (1.0 - d * d) * minf(1.0, float(L[3]) * 1.5)
				var i := y * w + x
				amt[i] += a
				tone[i] += (L[2] as Color) * a
	for y in h:
		for x in w:
			var i := y * w + x
			if amt[i] <= 0.02:
				continue
			var a := minf(1.0, amt[i]) * 5.0
			var lv := floorf(a)
			var f := a - lv
			lv = (lv + (1.0 if f > 0.35 + 0.3 * _bayer(x, y) else 0.0)) / 5.0
			if lv <= 0.0:
				continue
			var t := (tone[i] / amt[i]).lerp(Color.WHITE, 0.5)
			var c := img.get_pixel(x, y)
			if c.r > 0.9 and c.g > 0.7:
				continue  # 窗戶、火焰本身已經是亮的
			var k := Vector3(1.95, 1.75, 1.2) if dark else Vector3(1.22, 1.16, 1.1)
			if dark and _own.size() > 0 and _own[i] == 1:
				k = Vector3(1.3, 1.3, 1.1)  # 本來就沒暗多少，照到燈恢復白天的顏色就好
			_pp(x, y, Color(minf(1.0, c.r * lerpf(1.0, k.x * t.r, lv)), minf(1.0, c.g * lerpf(1.0, k.y * t.g, lv)), minf(1.0, c.b * lerpf(1.0, k.z * t.b, lv)), c.a))


func _has(id: String) -> bool:
	var owned: Array = o.get("owned", [])
	return id in owned


func _pp(x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < w and y < h:
		img.set_pixel(x, y, c)


## 整排填滿（從第 y 列起 n 列）
func _fill(y: int, n: int, c: Color) -> void:
	img.fill_rect(Rect2i(0, y, w, n), c)


func _bayer(x: int, y: int) -> float:
	return (float(BAYER[(x % 4) + (y % 4) * 4]) + 0.5) / 16.0


## 天空：上下兩色之間分七階，相鄰兩階用規則網點混色
func _sky(top: Color, bottom: Color) -> void:
	var n := 7
	for y in hz + 2:
		var f := float(y) / float(maxi(1, hz)) * (n - 1)
		var b := int(f)
		var fr := f - b
		# 先整列填底色，再點上網點（一格一格算顏色，網頁版光天空就要 60 毫秒）
		_fill(y, 1, top.lerp(bottom, float(mini(b, n - 1)) / float(n - 1)))
		var dot := top.lerp(bottom, float(mini(b + 1, n - 1)) / float(n - 1))
		for k in 4:
			if fr > _bayer(k, y):
				for x in range(k, w, 4):
					_pp(x, y, dot)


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
		if k % 7 == 0:  # 大一點的十字星（位置交給 CabinView 閃）
			if not anchors.has("stars"):
				anchors["stars"] = []
			anchors["stars"].append(Vector2i(x, y))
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
	_fill(hz, h - hz, g1)
	_fill(hz, 2, g2)
	for y in range(hz + 2, hz + 6):
		for x in w:
			if _bayer(x, y) > float(y - hz - 2) / 4.0:
				_pp(x, y, g2)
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


## 小木屋：圓木牆（每根三階明暗、兩端露出年輪）、木片屋頂、亮燈的窗、木門、石頭煙囪；下雪時屋頂積雪
func _house(x0: int, base: int) -> void:
	var hw := 44
	var wh := 20
	var top := base - wh
	var rh := 13
	var path: Color = anchors.get("path", Color("#e9d3a6"))
	var door := Vector2i(x0 + hw - 16, base - 14)
	# 門前小路
	anchors["door"] = Vector2i(door.x + 4, base)
	if bool(o.get("road", false)):  # 主頁場景版：彎彎的泥土路，一直接到下半部
		Road.paint(img, anchors["door"], SNOW if bool(o.get("snowy", false)) else o["pal"]["grass"], bool(o.get("snowy", false)), String(o.get("theme", "")))
	for y in range(base, base if bool(o.get("road", false)) else h):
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
	lights.append([Vector2i(wx + 5, wy + 4), 13, Color("#ffd27a"), 0.4])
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
	# 屋頂：梯形，木片錯開，屋簷一排深色
	var ax := x0 + (hw >> 1)
	var snowy := bool(o.get("snowy", false))
	for i in rh:
		var y := top - rh + i
		var half := int(lerpf(hw / 2.0 - 9.0, hw / 2.0 + 4.0, float(i) / float(rh - 1)))
		for x in range(ax - half, ax + half + 1):
			var c := Roof.shingle(x - x0 + 8, i, 4)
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
	var sz := PS.size_of("oak")
	PS.blit(img, "oak", fx - (sz.x >> 1), fy - sz.y, false, INK, rc)


func _lanterns(a: Vector2i, b: Vector2i, sag: int) -> void:
	var cols := [Color("#f5c84c"), Color("#e8735a"), Color("#6baed6"), Color("#8dbf5a"), Color("#e89ab8")]
	var n := maxi(1, b.x - a.x)
	for i in n + 1:
		var f := float(i) / float(n)
		var y := int(lerpf(a.y, b.y, f) + sin(f * PI) * sag)
		_pp(a.x + i, y, INK)
		_pp(a.x + i, y - 1, Color("#7d5530"))
		if i % 9 == 4:  # 3 格寬的燈泡，描邊才看得出形狀
			var c: Color = cols[int(i / 9.0) % cols.size()]
			var x0 := a.x + i - 1
			var bulb := [".KKK.", "KHCCK", "KCCCK", "KCCcK", ".KKK."]
			for by in 5:
				for bx in 5:
					if bulb[by][bx] != ".":
						_pp(x0 - 1 + bx, y + 1 + by, {"K": INK, "H": c.lightened(0.6), "C": c, "c": c.darkened(0.18)}[bulb[by][bx]])
			lights.append([Vector2i(x0 + 1, y + 3), 6, c.lightened(0.3), 0.5])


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


func _glow(cx: int, cy: int, r: int, col: Color, strength: float = 0.4) -> void:
	if o.get("no_fx", false):
		return  # 去背的家具小圖不要光暈
	for yy in range(-r, r + 1):
		for xx in range(-r, r + 1):
			var d := Vector2(xx, yy).length() / float(r)
			if d > 1.0 or cx + xx < 0 or cy + yy < 0 or cx + xx >= w or cy + yy >= h:
				continue
			var a := (1.0 - d) * strength
			var lv := floorf(a * 4.0) / 4.0
			if a * 4.0 - floorf(a * 4.0) > _bayer(cx + xx + 64, cy + yy + 64):
				lv += 0.25
			if lv > 0.0:
				_pp(cx + xx, cy + yy, img.get_pixel(cx + xx, cy + yy).lerp(col, minf(lv, 0.8)))


## 發光蘑菇：半圓菇傘、白點、白菇柄、網點光暈
func _glow_mushroom(bx: int, by: int, s: int, col: Color) -> void:
	var cap := maxi(3, int(s * 0.6))
	var stem_h := maxi(2, int(s * 0.45))
	_glow(bx, by - stem_h - (cap >> 1), cap + 4, col, 0.35)
	var sw := maxi(3, (cap >> 1) | 1)
	for y in range(by - stem_h, by):
		for x in range(bx - (sw >> 1), bx + (sw >> 1) + 1):
			_pp(x, y, INK if (x == bx - (sw >> 1) or x == bx + (sw >> 1)) else Color("#f4efe2"))
	for y in range(-(cap >> 1) - 2, 1):
		for x in range(-cap - 1, cap + 2):
			var d := Vector2(float(x) / (cap + 0.5), float(y) / ((cap >> 1) + 1.5)).length()
			if d > 1.15:
				continue
			var c := col
			if d > 1.0:
				c = INK
			elif y == 0:
				c = col.darkened(0.25)
			elif (x + 40) % 4 == 0 and (y + 40) % 2 == 1:
				c = Color("#fffaf0")
			_pp(bx + x, by - stem_h + y, c)


## 彩虹：地平線上的七色半圓（跟天空混一點，不要太搶）
func _rainbow(cx: int, base: int, r: int) -> void:
	var cols := ["#e5484d", "#f2994a", "#f5c84c", "#8dbf5a", "#6baed6", "#5a6fc8", "#9b6bd6"]
	for y in range(maxi(0, base - r - 1), base):
		for x in range(maxi(0, cx - r - 1), mini(w, cx + r + 2)):
			var d := Vector2(x - cx, y - base).length()
			var i := int(r - d)
			if i < 0 or i >= cols.size():
				continue
			_pp(x, y, img.get_pixel(x, y).lerp(Color(String(cols[i])), 0.55))


func _theme_outside(theme: String) -> void:
	match theme:
		"picnic":
			# 紅白格子野餐墊（斜一點的平行四邊形）
			var cx := int(w * 0.46)
			var cy := int(h * 0.8)
			var bw := maxi(10, int(h * 0.16))
			var bh := maxi(4, int(h * 0.05))
			for y in range(-bh, bh + 1):
				var sx := cx - bw + int((y + bh) * 0.6)
				for x in range(sx, sx + bw * 2):
					var c := Color("#e5484d") if (int((x - sx) / 3.0) + int((y + bh) / 2.0)) % 2 == 0 else Color("#fffaf0")
					if y == -bh or y == bh or x == sx or x == sx + bw * 2 - 1:
						c = INK
					_pp(x, y + cy, c)
		"farm":
			PS.put(img, "hay", int(w * 0.46), int(h * 0.75), false, INK)
			PS.put(img, "sheep", int(w * 0.12), int(h * 0.88), false, INK)
			PS.put(img, "sheep", int(w * 0.25), int(h * 0.96), true, INK)
		"rainy":
			for k in 3:
				var pc := Vector2i(int(w * (0.1 + k * 0.3)), int(h * (0.8 + 0.06 * (k % 2))))
				for y in range(-2, 3):
					for x in range(-12, 13):
						if Vector2(x / 12.5, y / 2.5).length() <= 1.0:
							_pp(pc.x + x, pc.y + y, img.get_pixel(clampi(pc.x + x, 0, w - 1), clampi(pc.y + y, 0, h - 1)).lerp(Color("#8fb0d0"), 0.65))
				_pp(pc.x - 5, pc.y - 1, Color("#e8f2fb"))
				_pp(pc.x - 4, pc.y - 1, Color("#e8f2fb"))
			PS.put(img, "umbrella", int(w * 0.12), int(h * 0.92), false, INK)
		"balloon":
			PS.put(img, "signpost", int(w * 0.45), int(h * 0.8), false, INK)
		"mushroom":
			_glow_mushroom(int(w * 0.1), int(h * 0.95), maxi(6, int(h * 0.1)), Color("#c9a0f0"))
			_glow_mushroom(int(w * 0.47), int(h * 0.79), maxi(5, int(h * 0.06)), Color("#f0a0c0"))
		"beach":
			PS.put(img, "sandcastle", int(w * 0.1), int(h * 0.94), false, INK)
			_beach_umbrella(int(w * 0.46), int(h * 0.82), maxi(10, int(h * 0.18)))
			var ss := PS.size_of("starfish")
			PS.blit(img, "starfish", int(w * 0.4) - (ss.x >> 1), int(h * 0.95) - (ss.y >> 1), false, INK)
		"xmas":
			PS.put(img, "snowman", int(w * 0.1), int(h * 0.95), false, INK)
		"halloween":
			for k in 16:
				_pp(int(w * 0.02) + k, int(h * 0.93) - int(sin(k * 0.9) * 2.0), Color("#3f6a32"))
			PS.put(img, "pumpkin", int(w * 0.06), int(h * 0.96), false, INK)
			PS.put(img, "pumpkin_lit", int(w * 0.14), int(h * 0.94), false, INK)
			PS.put(img, "pumpkin_lit", int(w * 0.47), int(h * 0.78), false, INK)
			PS.put(img, "boo_sign", int(w * (0.4 if bool(o.get("road", false)) else 0.27)), hz + int(h * 0.26), false, INK)
		"autumn":
			var lc := [Color("#e0863a"), Color("#c9522f"), Color("#f2b45a")]
			for k in 6:
				var p := Vector2i(int(w * (0.08 + k * 0.16)), int(h * (0.88 + 0.05 * (k % 2))))
				for j in 7:
					var dx := (j - 3) * 2
					var dy := -3 + int(absi(j - 3) / 2.0) - (1 if j % 2 == 0 else 0)
					PS.blit(img, "maple", p.x + dx - 1, p.y + dy, false, Color(0, 0, 0, 0), {"L": lc[(k + j) % 3]})
			PS.put(img, "hay", int(w * 0.46), int(h * 0.75), false, INK)
			for k in 3:
				PS.put(img, "mushroom_small", int(w * (0.1 + k * 0.05)), int(h * (0.82 + 0.02 * k)), false, INK)
		"sweets":
			var lp := [Color("#f2a7c3"), Color("#c9b8f0"), Color("#bfe6d4")]
			for k in 3:
				PS.put(img, "lollipop", int(w * (0.06 + k * 0.06)), int(h * 0.98) - (k % 2) * 2, false, INK, {"P": lp[k]})
			PS.put(img, "balloons", int(w * 0.45), int(h * 0.74), false, INK)
			for k in 2:
				PS.put(img, "candy_cane", int(w * (0.42 + k * 0.05)), int(h * 0.98), k == 1, INK)
		"summer":
			for k in 6:
				var x := int(w * (0.02 + k * 0.025))
				var top := int(h * 0.74) + (k % 3) * 2
				for y in range(top, h):
					_pp(x, y, Color("#2c5a3c"))
				for y in range(top - 4, top):
					_pp(x, y, Color("#8b5a3c"))
					_pp(x + 1, y, Color("#6e4529"))
				_pp(x, top - 5, Color("#2c5a3c"))
			PS.put(img, "watermelon", int(w * 0.46), int(h * 0.77), false, INK)
			var wc := PS.size_of("wind_chime")
			PS.blit(img, "wind_chime", int(w * 0.29) - (wc.x >> 1), int(h * 0.3), false, INK)


## 海灘陽傘：紅白相間的半圓傘面，插在沙裡
func _beach_umbrella(bx: int, by: int, hh: int) -> void:
	var r := maxi(6, int(hh * 0.55))
	var top := by - hh
	for y in range(top + r + 1, by):
		_pp(bx, y, Color("#8b5a34"))
	for y in range(-r - 1, 1):
		for x in range(-r - 1, r + 2):
			var d := Vector2(x, y * 1.6).length()
			if d > r + 1:
				continue
			var c := INK
			if d <= r:
				var a := atan2(float(-y), float(x))
				c = Color("#e5484d") if int(a / PI * 6.0) % 2 == 0 else Color("#fffaf0")
				if y == 0:
					c = c.darkened(0.2)
			_pp(bx + x, top + r + y, c)
