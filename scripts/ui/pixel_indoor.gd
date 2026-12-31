extends RefCounted
## 屋內的像素背景（2026-11-24，--pixel 時 CabinView 的屋內改用這個）。
## 牆（照主題換壁紙）、地板、窗、家具、主題小物都畫在低解析度 Image 上；
## 會動的東西（火、鐘擺、熱氣、貓的 z、窗外天氣、主題粒子、人物、寵物）由 CabinView 每格另外畫，這裡只回傳位置。

const PS = preload("res://scripts/ui/pixel_sprites.gd")
const FrameSkin = preload("res://scripts/ui/frame_skin.gd")
const BAYER := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const INK := Color("#3a2414")
const WOOD := Color("#b07a4a")
const WOOD_D := Color("#8b5a3c")
const WOOD_L := Color("#d39a63")
const ROOM_NIGHT := Color(0.66, 0.62, 0.78)  # 晚上的牆和地板
const OWN_NIGHT := Color(0.86, 0.83, 0.92)  # 晚上的家具：只暗一點，認得出是木架上那一件
const NIGHT_TINT := Color("#1a1446")

var img: Image
var w := 0
var h := 0
var fy := 0
var o := {}
var anchors := {}
var theme := ""


## opts：theme、owned、night、season、weather、sky（[上, 下]）、frame_rows、pic_colors、
##       curtain、quilt、rug、cushion（主題家具套組的花色）
func paint(target: Image, opts: Dictionary) -> Dictionary:
	img = target
	w = img.get_width()
	h = img.get_height()
	o = opts
	theme = String(o.get("theme", ""))
	fy = int(h * 0.62)
	anchors = {"fy": fy, "candles": []}
	_wall()
	_floor()
	var late := _late()
	var shell := img.duplicate() as Image if late else null
	var mask := bool(o.get("mask", false))  # 只畫家具、背景透明（小圖去背用，2026-12-22）
	if mask:
		img.fill(Color(0, 0, 0, 0))
	if _has("window"):
		_window(Rect2i(int(w * 0.08), int(h * 0.08), int(w * 0.26), int(h * 0.3)))
	if _has("clock"):
		_clock(int(w * 0.89), int(h * 0.31),  # 在「？」按鈕下面（2026-12-31：原本被蓋住半個）
			 maxi(5, int(h * 0.065)))
	if _has("frame"):
		_frame(Rect2i(int(w * 0.62), int(h * 0.15), int(w * 0.15), int(h * 0.22)))
	# 掛在床上方的牆面（2026-12-22：原本跟時鐘、感謝雕像疊在一起）
	if _has("fest_summer_fan"):
		_center("summer_fan", int(w * 0.755), int(h * 0.43))
	if _has("fest_noren"):  # 壁爐上方的牆
		_center("noren", int(w * 0.49), int(h * 0.13))
	if _has("fish_trophy"):
		_center("fish_trophy", int(w * 0.885), int(h * 0.51))
	if _has("fireplace"):
		_fireplace(Rect2i(int(w * 0.38), fy - int(h * 0.3), int(w * 0.22), int(h * 0.31)))
	if _has("fest_wood_drum"):  # 壁爐左邊，在桌子後面
		PS.put(img, "wood_drum", int(w * 0.34), fy + int(h * 0.04), false, INK)
	# 矮書櫃放在窗台下，不擋窗（原本高書櫃蓋掉半扇窗）
	var shelf := Rect2i(int(w * 0.01), int(h * 0.47), int(w * 0.17), fy + int(h * 0.07) - int(h * 0.47))
	if _has("bookshelf"):
		_bookshelf(shelf)
	if _has("bed"):
		_bed(Rect2i(int(w * 0.68), fy - int(h * 0.04), int(w * 0.3), int(h * 0.2)))
	if _has("rug"):
		_rug(int(w * 0.5), fy + int(h * 0.21), int(w * (0.12 if mask else 0.24)), maxi(3, int(h * 0.09)))
	var table_foot := fy + int(h * 0.19)
	var table_top := table_foot - 16  # 檯燈固定照桌面高度畫，沒有桌子時由 CabinView._perch 移到地上
	if _has("chair"):
		PS.put(img, "chair", int(w * 0.155), fy + int(h * 0.19), false, INK, {"C": o.get("cushion", Color("#e89ab8")), "c": (o.get("cushion", Color("#e89ab8")) as Color).darkened(0.2)})
	if _has("table"):
		_table(int(w * 0.305), table_foot)
	if _has("lamp"):
		_lamp(int(w * 0.255), table_top)
	if _has("cat"):
		_shade_ellipse(int(w * 0.5) + 1, fy + int(h * 0.2) + 4, 9, 1, 0.18)
		PS.put(img, "cat_sleep", int(w * 0.5), fy + int(h * 0.2) + 4, false, INK)
		anchors["cat"] = Vector2i(int(w * 0.5) + 6, fy + int(h * 0.2) - 6)
	# 小擺飾（2026-12-22：原本八件在地毯前面排成一列、像雜物攤）→ 窗台兩件、書櫃頂一件，其他靠牆角和床尾
	var sill := int(h * 0.08) + int(h * 0.3) + 3
	if _has("bottle"):
		PS.put(img, "bottle", int(w * 0.15), sill, false, INK)
	if _has("exp_star_hourglass"):
		PS.put(img, "star_hourglass", int(w * 0.265), sill, false, INK)
	if _has("fest_snowglobe"):
		PS.put(img, "snowglobe", int(w * 0.055), shelf.position.y, false, INK)
	if _has("fest_paper_pinwheel"):
		PS.put(img, "paper_pinwheel", int(w * 0.635), fy + 1, false, INK)
	if _has("fest_harvest_basket"):
		PS.put(img, "harvest_basket", int(w * 0.64), fy + int(h * 0.05), false, INK)
	# 收藏品各有各的位置（2026-12-31：原本八件在最前面排成一直線，像在擺攤）：[id, 圖, x, 腳底離牆角線多遠]，由遠到近
	for g: Array in [
		["exp_mushroom_lamp", "mushroom_lamp", 0.05, 0.15],  # 書櫃腳邊
		["fest_star_lamp", "star_lamp", 0.635, 0.155],  # 床頭
		["fest_firefly_jar", "firefly_jar", 0.775, 0.215],  # 床前（床尾右邊留給主題擺設）
		["fest_sakura_bonsai", "bonsai", 0.15, 0.31],
		["fest_moon_chair", "moon_chair", 0.735, 0.345],  # 地毯角，靠著音樂盒
		["fest_paper_umbrella", "paper_umbrella", 0.055, 0.365],
		["fest_moon_rabbit", "moon_rabbit", 0.265, 0.365],
	]:
		if _has(String(g[0])):
			PS.put(img, String(g[1]), int(w * float(g[2])), fy + int(h * float(g[3])), false, INK)
	if _has("plant"):
		PS.put(img, "plant", int(w * 0.945), fy + int(h * 0.34), false, INK)
	if _has("musicbox"):
		PS.put(img, "musicbox", int(w * 0.84), fy + int(h * 0.33), false, INK)
	if _has("dev_statue"):  # 有壁爐時由 CabinView._perch 移到檯面中間（蠟燭和極光瓶之間）
		PS.put(img, "dev_statue", int(w * 0.7), fy + int(h * 0.36), false, INK)
	if _has("pass_aurora_jar"):  # 壁爐檯面上
		PS.put(img, "aurora_jar", int(w * 0.545), fy - int(h * 0.3), false, INK)
	if _has("pass_moon_chime"):  # 門簾和掛畫中間（右上角會被「？」蓋住）
		PS.blit(img, "moon_chime", int(w * 0.578) - (PS.size_of("moon_chime").x >> 1), int(h * 0.05), false, INK)
	_theme_inside(table_top if bool(o.get("table_on", true)) else table_foot)
	if bool(o.get("night", false)) and not mask:
		_night()
	elif late:
		_evening(shell)
	return anchors


## 壁爐檯面這個位置（x）會不會碰到已經擺上去的感謝雕像、極光瓶（萬聖節蠟燭避開用）
func _mantel_taken(x: int) -> bool:
	var half := (PS.size_of("candle").x >> 1) + 1
	for spec in [["dev_statue", "dev_statue", 0.465], ["pass_aurora_jar", "aurora_jar", 0.545]]:
		if String(spec[0]) in o.get("mantel", o.get("owned", [])) and absi(x - int(w * float(spec[2]))) <= half + (PS.size_of(String(spec[1])).x >> 1):
			return true
	return false


func _has(id: String) -> bool:
	var owned: Array = o.get("owned", [])
	return id in owned


func _pp(x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < w and y < h:
		img.set_pixel(x, y, c)


func _px_at(x: int, y: int) -> Color:
	return img.get_pixel(clampi(x, 0, w - 1), clampi(y, 0, h - 1))


func _bayer(x: int, y: int) -> float:
	return (float(BAYER[(absi(x) % 4) + (absi(y) % 4) * 4]) + 0.5) / 16.0


func _rect(x: int, y: int, rw: int, rh: int, c: Color) -> void:
	for yy in range(y, y + rh):
		for xx in range(x, x + rw):
			_pp(xx, yy, c)


## 實心方塊加一圈深色外框
func _box(x: int, y: int, rw: int, rh: int, c: Color, edge: Color = INK) -> void:
	for yy in range(y, y + rh):
		for xx in range(x, x + rw):
			_pp(xx, yy, edge if (xx == x or yy == y or xx == x + rw - 1 or yy == y + rh - 1) else c)


func _ellipse(cx: int, cy: int, rx: int, ry: int, c: Color) -> void:
	for yy in range(-ry, ry + 1):
		for xx in range(-rx, rx + 1):
			if Vector2(float(xx) / maxf(0.5, rx + 0.5), float(yy) / maxf(0.5, ry + 0.5)).length() <= 1.0:
				_pp(cx + xx, cy + yy, c)


## 影子：把底下的顏色調暗
func _shade_ellipse(cx: int, cy: int, rx: int, ry: int, amt: float) -> void:
	if o.get("no_fx", false):
		return  # 去背的家具小圖不要影子
	for yy in range(-ry, ry + 1):
		for xx in range(-rx, rx + 1):
			if Vector2(float(xx) / (rx + 0.5), float(yy) / (ry + 0.5)).length() <= 1.0:
				_pp(cx + xx, cy + yy, _px_at(cx + xx, cy + yy).darkened(amt))


## 光暈：越靠中心越亮，用網點過渡（不畫半透明，維持像素感）
func _glow(cx: int, cy: int, r: int, col: Color, strength: float = 0.45) -> void:
	if o.get("no_fx", false):
		return  # 去背的家具小圖不要光暈
	for yy in range(-r, r + 1):
		for xx in range(-r, r + 1):
			var d := Vector2(xx, yy).length() / float(r)
			if d > 1.0:
				continue
			var a := (1.0 - d) * strength
			var lv := floorf(a * 4.0) / 4.0
			if a * 4.0 - floorf(a * 4.0) > _bayer(cx + xx, cy + yy):
				lv += 0.25
			if lv <= 0.0:
				continue
			_pp(cx + xx, cy + yy, _px_at(cx + xx, cy + yy).lerp(col, minf(lv, 0.8)))


## 以中心點貼精靈
func _center(name: String, cx: int, cy: int, rc: Dictionary = {}) -> void:
	var sz := PS.size_of(name)
	PS.blit(img, name, cx - (sz.x >> 1), cy - (sz.y >> 1), false, INK, rc)


# ================= 牆、地板 =================

func _wall() -> void:
	var wall_h := fy - 3
	var pw := w / 9.0
	var r := RandomNumberGenerator.new()
	r.seed = 515
	match theme:
		"desert":
			for y in wall_h:
				for x in w:
					_pp(x, y, Color("#e8c890"))
			var bh := maxi(3, int(wall_h / 7.0))
			for row in range(0, wall_h, bh):
				var off := 0.0 if int(row / float(bh)) % 2 == 0 else pw * 0.5
				for x in w:
					_pp(x, row, Color("#d4ad6e"))
				var xx := -off
				while xx < w:
					for y in range(row, mini(row + bh, wall_h)):
						_pp(int(xx), y, Color("#d4ad6e"))
					xx += pw
			# 上緣藍底金三角紋飾
			var tw := maxi(4, int(w / 18.0))
			for y in range(2, 8):
				for x in w:
					var i := y - 2
					var m := x % tw
					var c := Color("#3f7fb8")
					if absi(m - (tw >> 1)) <= int((5 - i) * tw / 10.0):
						c = Color("#e8b84a")
					_pp(x, y, c)
		"sakura":
			_fill_wall(Color("#f6d5d5"))
			for _k in int(w * wall_h / 70.0):
				var x := r.randi_range(1, w - 2)
				var y := r.randi_range(3, wall_h - 3)
				for d: Vector2i in [Vector2i(0, -1), Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, 1)]:
					_pp(x + d.x, y + d.y, Color("#fbe9ea"))
				_pp(x, y, Color("#f0a7b5"))
		"halloween":
			for y in wall_h:
				var f := float(y) / maxf(1.0, wall_h - 1) * 5.0
				for x in w:
					var k := mini(int(f) + (1 if f - floorf(f) > _bayer(x, y) else 0), 5)
					var c := Color("#3d2f5a").lerp(Color("#5e4a82"), k / 5.0)
					if int(x / pw * 10.0) % 10 == 5:
						c = c.lightened(0.05)
					_pp(x, y, c)
			for k in 14:
				var x := r.randi_range(3, w - 4)
				var y := r.randi_range(10, wall_h - 6)
				if k % 3 == 0:  # 小月亮
					for d: Vector2i in [Vector2i(0, -1), Vector2i(-1, 0), Vector2i(-1, 1), Vector2i(0, 2), Vector2i(-1, -1)]:
						_pp(x + d.x, y + d.y, Color("#f5d98a"))
				else:
					_pp(x, y, Color("#d9c890"))
			# 左上角蜘蛛網
			var web := Color("#b8b0cc")
			for a: float in [0.12, 0.55, 1.0, 1.42]:
				for t in 22:
					_pp(int(cos(a) * t), int(sin(a) * t), web)
			for rr: int in [6, 11, 16, 21]:
				for k in 24:
					var a := k * PI * 0.5 / 23.0
					_pp(int(cos(a) * rr), int(sin(a) * rr), web)
			for y in range(7, 17):
				_pp(12, y, web)
			for d: Vector2i in [Vector2i(0, 0), Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 1), Vector2i(1, 1), Vector2i(-2, -1), Vector2i(2, -1), Vector2i(-2, 2), Vector2i(2, 2)]:
				_pp(12 + d.x, 17 + d.y, Color("#2a2038"))
		"autumn":
			for y in wall_h:
				for x in w:
					_pp(x, y, Color("#f0d2a2") if int(x / pw * 2.0) % 2 == 0 else Color("#ebc996"))
			for _k in int(w * wall_h / 200.0):
				var x := r.randi_range(1, w - 2)
				var y := r.randi_range(6, wall_h - 3)
				var c := Color("#e0a878")
				for d: Vector2i in [Vector2i(0, -1), Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, 0), Vector2i(0, 1)]:
					_pp(x + d.x, y + d.y, c)
		"sweets":
			for y in wall_h:
				for x in w:
					_pp(x, y, Color("#fbd9e5") if int(x / pw * 2.0) % 2 == 0 else Color("#fdeef3"))
			var dots := [Color("#bfe6d4"), Color("#fff1a8"), Color("#c9b8f0")]
			for k in int(w * wall_h / 120.0):
				var x := r.randi_range(1, w - 2)
				var y := r.randi_range(4, wall_h - 3)
				var c: Color = dots[k % 3]
				_pp(x, y, c)
				_pp(x + 1, y, c)
				_pp(x, y + 1, c)
				_pp(x + 1, y + 1, c)
		"summer":
			for y in wall_h:
				for x in w:
					_pp(x, y, Color("#c8e2dc") if int(x / pw * 2.0 * 4.0) % 8 == 0 else Color("#d6ece6"))
		"picnic":
			_fill_wall(Color("#fbf1dc"))
			for y in range(wall_h - 12, wall_h):
				for x in w:
					if (int(x / 3.0) + int((wall_h - y) / 3.0)) % 2 == 0:
						_pp(x, y, Color("#ecbfa8"))
		"farm":
			_fill_wall(Color("#f7efe0"))
			var half := int(wall_h * 0.55)
			for y in range(half, wall_h):
				for x in w:
					_pp(x, y, Color("#a8473a") if x % int(maxf(4.0, w / 18.0)) == 0 else Color("#c0563f"))
			for x in w:
				_pp(x, half - 2, Color("#fffaf0"))
				_pp(x, half - 1, Color("#d9cfbf"))
		"rainy":
			_fill_wall(Color("#dfe6ec"))
			for _k in int(w * wall_h / 90.0):
				var x := r.randi_range(1, w - 2)
				var y := r.randi_range(3, wall_h - 3)
				_pp(x, y, Color("#b5c3d3"))
				_pp(x, y + 1, Color("#c8d3df"))
		"balloon":
			_fill_wall(Color("#f6ead0"))
			for y in wall_h:
				for x in w:
					if y % int(maxf(4.0, wall_h / 8.0)) == 0 or x % int(maxf(4.0, w / 12.0)) == 0:
						_pp(x, y, Color("#e8d8b6"))
		"mushroom":
			_fill_wall(Color("#a9c99a"))
			for k in 9:
				var x := int(6 + k * w / 9.0)
				var vl := 10 + (k * 7) % 12
				for y in vl:
					_pp(x + int(sin(y * 0.5 + k) * 1.2), y, Color("#4f8a4a"))
					if y % 4 == 2:
						var sx := 1 if int(y / 4.0) % 2 == 0 else -1
						_pp(x + sx, y, Color("#5baa5a"))
						_pp(x + sx * 2, y, Color("#5baa5a"))
						_pp(x + sx, y + 1, Color("#5baa5a"))
		"beach":
			var sh := maxf(3.0, wall_h / 10.0)
			for y in wall_h:
				for x in w:
					_pp(x, y, Color("#e8f4fb") if int(y / sh) % 2 == 0 else Color("#bfe0f2"))
		"xmas":
			for y in wall_h:
				for x in w:
					var m := fmod(x, pw) / pw
					_pp(x, y, Color("#d7a98c") if m > 0.42 and m < 0.58 else Color("#e3d3b0"))
		_:
			for y in wall_h:
				for x in w:
					var k := int(x / pw)
					var c := Color("#dcb98d") if k % 2 == 0 else Color("#d6b285")
					if x == int(k * pw):
						c = Color("#c09468")
					_pp(x, y, c)
			for k in 9:
				var x := int(k * pw) + 2
				_pp(x, 3, Color("#a27a52"))
				_pp(x, wall_h - 4, Color("#a27a52"))
	# 踢腳板
	for x in w:
		_pp(x, fy - 3, Color("#a8754a"))
		_pp(x, fy - 2, WOOD_D)
		_pp(x, fy - 1, WOOD_D.darkened(0.15))


func _fill_wall(c: Color) -> void:
	for y in fy - 3:
		for x in w:
			_pp(x, y, c)


func _floor() -> void:
	var rows := 5
	var rh := maxf(2.0, (h - fy) / float(rows))
	for y in range(fy, h):
		var k := int((y - fy) / rh)
		var top := int(fy + k * rh)
		var off := 0.0 if k % 2 == 0 else w / 8.0
		for x in w:
			var c := Color("#bb8b58") if k % 2 == 0 else Color("#b48452")
			if y == top:
				c = Color("#9c6d40")
			elif int(fmod(x - off + w, w / 4.0)) == 0:
				c = Color("#9c6d40")
			elif y == top + 1:
				c = c.lightened(0.06)
			_pp(x, y, c)


# ================= 窗 =================

func _window(r: Rect2i) -> void:
	var late := _late()
	var night := bool(o.get("night", false)) or late
	var weather := String(o.get("weather", ""))
	var season := String(o.get("season", ""))
	# 窗外透進來的光（棋盤網點）
	var beam := Color("#c8d4ff") if night else (Color("#e8eef6") if theme == "rainy" else Color("#fff2c0"))
	var x0 := float(r.position.x)
	var x1 := float(r.end.x)
	for y in range(r.end.y, r.end.y if o.get("no_fx", false) else h):
		var f := float(y - r.end.y) / float(maxi(1, h - r.end.y))
		var l := int(lerpf(x0, x0 + w * 0.1, f))
		var rr := int(lerpf(x1, x1 + w * 0.14, f))
		for x in range(l, rr):
			if (x + y) % 2 == 0:
				_pp(x, y, _px_at(x, y).lerp(beam, 0.09 if late else 0.18))
	# 窗框
	_box(r.position.x - 3, r.position.y - 3, r.size.x + 6, r.size.y + 6, WOOD_D)
	_rect(r.position.x - 2, r.position.y - 2, r.size.x + 4, 1, WOOD_L)
	# 天空
	var sky: Array = o.get("sky", [Color("#9fd3f0"), Color("#e6f6fb")])
	if late:  # 跟營地的夜空同一組顏色
		sky = [Color("#1f2a5c"), Color("#46508f")]
	var ta: Color = sky[0]
	var tb: Color = sky[1]
	for y in r.size.y:
		var f := float(y) / float(maxi(1, r.size.y - 1)) * 4.0
		for x in r.size.x:
			var k := mini(int(f) + (1 if f - floorf(f) > _bayer(x, y) else 0), 4)
			_pp(r.position.x + x, r.position.y + y, ta.lerp(tb, k / 4.0))
	var sun := Vector2i(r.position.x + int(r.size.x * 0.74), r.position.y + int(r.size.y * 0.3))
	var rr_sun := maxi(2, int(r.size.y * (0.16 if night else 0.12)))
	if late or not theme in ["rainy", "xmas"] and not weather in ["rain", "snow"]:
		_ellipse(sun.x, sun.y, rr_sun, rr_sun, Color("#fff1c9") if night else Color("#fff1a8"))
		if night:
			_ellipse(sun.x + 1, sun.y - 1, rr_sun - 1, rr_sun - 1, ta)
	if night:
		for k in 7:
			_pp(r.position.x + (k * 37) % r.size.x, r.position.y + (k * 23) % maxi(1, int(r.size.y * 0.6)), Color("#fff6c8"))
	else:
		for cc: Vector2 in [Vector2(0.18, 0.3), Vector2(0.42, 0.66)]:
			var p := r.position + Vector2i(int(r.size.x * cc.x), int(r.size.y * cc.y))
			_rect(p.x, p.y, 6, 2, Color.WHITE)
			_rect(p.x + 1, p.y - 1, 3, 1, Color.WHITE)
			_rect(p.x, p.y + 2, 6, 1, Color("#dfe9f2"))
	# 窗外主題景色
	var ground := 0.0
	if theme == "xmas":
		ground = 0.22
	elif theme == "" and season == "winter":
		ground = 0.2
	if ground > 0.0:
		_rect(r.position.x, r.end.y - int(r.size.y * ground), r.size.x, int(r.size.y * ground) + 1, Color("#7079b0") if late else Color("#f4f8fc"))
	if theme == "beach":
		var sy := r.position.y + int(r.size.y * 0.55)
		for y in range(sy, r.end.y):
			for x in range(r.position.x, r.end.x):
				var foam := (y - sy) % 3 == 1 and (x + y * 3) % 7 < 2
				_pp(x, y, (Color("#8f9cd0") if foam else Color("#2f4f8c")) if late else (Color("#e8f6ff") if foam else Color("#4fa8d8")))
	anchors["window"] = r
	# 窗格＋反光
	var mx := r.position.x + (r.size.x >> 1)
	var my := r.position.y + (r.size.y >> 1)
	for y in range(r.position.y, r.end.y):
		_pp(mx, y, WOOD_D)
		_pp(mx - 1, y, WOOD_D)
	for x in range(r.position.x, r.end.x):
		_pp(x, my, WOOD_D)
		_pp(x, my - 1, WOOD_D)
	for k in 4:
		_pp(r.position.x + 2 + k, r.position.y + 2 + k, Color(1, 1, 1).lerp(_px_at(r.position.x + 2 + k, r.position.y + 2 + k), 0.4))
	# 窗台
	_box(r.position.x - 5, r.end.y + 3, r.size.x + 10, 3, WOOD_L)
	if theme == "xmas":
		_rect(r.position.x - 3, r.end.y + 2, r.size.x + 6, 1, Color("#f7fbff"))
	# 窗簾桿＋窗簾（皺摺、綁帶）
	var rod := r.position.y - 6
	for x in range(r.position.x - 9, r.end.x + 9):
		_pp(x, rod, INK)
	var cur: Color = o.get("curtain", Color("#e8735a"))
	var cw := 8
	var tie := r.position.y + int(r.size.y * 0.55)
	for side in 2:
		for y in range(rod + 1, r.end.y + 5):
			var narrow := 0
			if y > tie - 3 and y < tie + 3:
				narrow = 3 - absi(y - tie)
			var xa := r.position.x - 7 if side == 0 else r.end.x - 1 + narrow
			var xb := r.position.x - 7 + cw - narrow if side == 0 else r.end.x - 1 + cw
			for x in range(xa, xb):
				var c := cur
				if x == xa or x == xb - 1 or y == r.end.y + 4:
					c = INK
				elif (x - xa) % 3 == 1:
					c = cur.darkened(0.15)
				_pp(x, y, c)
			if y == tie:
				for x in range(xa + 1, xb - 1):
					_pp(x, y, Color("#f5c84c"))


# ================= 牆上的東西 =================

## 咕咕鐘：小木屋形外殼、圓鐘面；擺錘由 CabinView 畫
func _clock(cx: int, cy: int, r: int) -> void:
	var bw := int(r * 2.5)
	var bh := int(r * 2.6)
	var bx := cx - (bw >> 1)
	var by := cy - int(r * 1.2)
	# 屋頂
	for i in r + 1:
		var y := by - r + i
		var hw := int(float(i) / r * (bw / 2.0 + 2))
		for x in range(cx - hw, cx + hw + 1):
			_pp(x, y, INK if (x == cx - hw or x == cx + hw or i == r) else Color("#6e4529"))
	_box(bx, by, bw, bh, WOOD)
	_ellipse(cx, by + 2, 1, 1, Color("#3a2a20"))
	var fc := Vector2i(cx, cy + int(r * 0.25))
	var fr := int(r * 0.85)
	_ellipse(fc.x, fc.y, fr, fr, INK)
	_ellipse(fc.x, fc.y, fr - 1, fr - 1, Color("#fffaf0"))
	for d: Vector2i in [Vector2i(0, -1), Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 0)]:
		_pp(fc.x + d.x * (fr - 2), fc.y + d.y * (fr - 2), INK)
	for k in range(1, fr - 1):
		_pp(fc.x, fc.y - k, INK)
	for k in range(1, maxi(2, fr - 2)):
		_pp(fc.x + k, fc.y + (k >> 1), INK)
	# 金鍊子＋一長一短的松果錘（2026-12-22：原本等長又全黑，看起來像兩隻腳）
	for k in 2:
		var dx := int(r * 0.7) * (1 if k == 1 else -1)
		var ln := r - 1 if k == 0 else int(r * 0.4)
		for y in range(by + bh, by + bh + ln):
			_pp(cx + dx, y, Color("#d9a92e"))
		_box(cx + dx - 1, by + bh + ln, 3, 5, WOOD_L)
		_pp(cx + dx, by + bh + ln + 2, WOOD_D)
	if o.get("mask", false):  # 小圖：鐘擺也畫出來
		for y in range(by + bh, by + bh + r + 1):
			_pp(cx, y, Color("#d9a92e"))
		_ellipse(cx, by + bh + r + 2, 1, 1, Color("#f5c84c"))
	anchors["pend"] = Vector2i(cx, by + bh)
	anchors["pend_len"] = int(r * 1.3)


## 牆上的相框：照玩家選的相框造型畫（frame_skin 的像素版），框寬 4 格
func _frame(r: Rect2i) -> void:
	var st := String(o.get("frame_style", ""))
	FrameSkin.paint_back_px(img, r, st, 4)
	_frame_pic(r)
	FrameSkin.paint_front_px(img, r, st, 4)


func _frame_pic(r: Rect2i) -> void:
	var rows: Array = o.get("frame_rows", [])
	if rows.is_empty():
		return
	var pc: Dictionary = o.get("pic_colors", {})
	var cols := String(rows[0]).length()
	var s := maxi(1, mini(int((r.size.x - 2) / float(cols)), int((r.size.y - 2) / float(rows.size()))))
	var ox := r.position.x + ((r.size.x - cols * s) >> 1)
	var oy := r.position.y + ((r.size.y - rows.size() * s) >> 1)
	for y in rows.size():
		var row := String(rows[y])
		for x in row.length():
			if row[x] == ".":
				continue
			var c := Color(String(pc.get(row[x], "#ff00ff")))
			_rect(ox + x * s, oy + y * s, s, s, c)


# ================= 家具 =================

func _fireplace(r: Rect2i) -> void:
	_shade_ellipse(r.position.x + (r.size.x >> 1), r.end.y, int(r.size.x * 0.6), 1, 0.2)
	var bh := maxi(3, int(r.size.y / 6.0))
	var bw := maxi(4, int(r.size.x / 4.0))
	var tones := [Color("#b8bfc8"), Color("#9aa2ac"), Color("#aab1ba")]
	for y in range(r.position.y, r.end.y):
		var row := int((y - r.position.y) / float(bh))
		var off := 0 if row % 2 == 0 else bw >> 1
		for x in range(r.position.x, r.end.x):
			var col := int((x - r.position.x + off) / float(bw))
			var c: Color = tones[(row + col) % 3]
			if (y - r.position.y) % bh == 0 or (x - r.position.x + off) % bw == 0:
				c = Color("#868d97")
			_pp(x, y, c)
	for x in range(r.position.x, r.end.x):
		_pp(x, r.position.y, INK)
		_pp(x, r.end.y - 1, INK)
	for y in range(r.position.y, r.end.y):
		_pp(r.position.x, y, INK)
		_pp(r.end.x - 1, y, INK)
	# 爐口（上緣圓拱）
	var hx := r.position.x + int(r.size.x * 0.18)
	var hy := r.position.y + int(r.size.y * 0.36)
	var hw := int(r.size.x * 0.64)
	var hh := r.end.y - 1 - hy
	var arch := maxi(2, int(hh * 0.4))
	for y in range(hy, hy + hh):
		for x in range(hx, hx + hw):
			var dy := y - hy
			if dy < arch:
				var nx := (x - hx - hw / 2.0 + 0.5) / (hw / 2.0)
				var ny := 1.0 - float(dy) / arch
				if nx * nx + ny * ny > 1.0:
					continue
			_pp(x, y, Color("#2e2018"))
	# 木柴
	var base := Vector2i(hx + (hw >> 1), hy + hh - 1)
	for x in range(base.x - int(hw * 0.35), base.x + int(hw * 0.35)):
		_pp(x, base.y, Color("#6e4529"))
		_pp(x, base.y - 1, WOOD_D if x % 5 != 0 else Color("#ecc48e"))
	anchors["fire"] = Vector2i(base.x, base.y - 1)
	if o.get("mask", false):
		PS.put(img, "fire", base.x, base.y)
	_glow(base.x, base.y - (hh >> 1), int(hw * 0.9), Color("#ffb347"), 0.35)
	# 壁爐台＋蠟燭
	_box(r.position.x - 3, r.position.y - 3, r.size.x + 6, 4, WOOD_D)
	PS.put(img, "candle", r.position.x + 3, r.position.y - 3, false, INK)
	var cl: Array = anchors["candles"]
	cl.append(Vector2i(r.position.x + 3, r.position.y - 11))
	anchors["mantel"] = Vector2i(r.position.x, r.position.y - 3)


func _bookshelf(r: Rect2i) -> void:
	_shade_ellipse(r.position.x + (r.size.x >> 1), r.end.y, int(r.size.x * 0.6), 1, 0.2)
	_box(r.position.x, r.position.y, r.size.x, r.size.y, WOOD_D)
	_rect(r.position.x + 2, r.position.y + 2, r.size.x - 4, r.size.y - 4, Color("#5e3a22"))
	var cols := [Color("#e8735a"), Color("#4fa89b"), Color("#f5c84c"), Color("#8e7cc3"), Color("#6baed6"), Color("#e89ab8")]
	var shelves := 2
	var sh := (r.size.y - 4) / float(shelves)
	for s in shelves:
		var floor_y := r.position.y + 2 + int((s + 1) * sh) - 2
		var x := r.position.x + 3
		var k := s * 2
		while x < r.end.x - 4:
			var bw := 2 + (1 if k % 3 == 0 else 0)
			var bh := maxi(2, int(sh) - 3 - (k % 2))
			var c: Color = cols[k % cols.size()]
			for yy in range(floor_y - bh, floor_y):
				for xx in range(x, mini(x + bw, r.end.x - 3)):
					var cc := c
					if yy == floor_y - bh + 1:
						cc = c.lightened(0.3)
					elif xx == x + bw - 1 and bw > 2:
						cc = c.darkened(0.2)
					_pp(xx, yy, cc)
			x += bw + (1 if k % 4 == 3 else 0)
			k += 1
		for xx in range(r.position.x + 1, r.end.x - 1):
			_pp(xx, floor_y, WOOD)
			_pp(xx, floor_y + 1, WOOD_D)
	# 頂上小盆栽
	var tx := r.position.x + int(r.size.x * 0.68)
	_box(tx - 2, r.position.y - 3, 5, 3, Color("#e8735a"))
	for d: Vector2i in [Vector2i(-1, -4), Vector2i(0, -5), Vector2i(1, -4), Vector2i(0, -4), Vector2i(-2, -5), Vector2i(2, -5), Vector2i(0, -6)]:
		_pp(tx + d.x, r.position.y + d.y + 1, Color("#5baa5a") if d.y != -5 else Color("#3f8f48"))


func _bed(r: Rect2i) -> void:
	var x0 := r.position.x
	var x1 := r.end.x
	_shade_ellipse(x0 + (r.size.x >> 1), r.end.y, int(r.size.x * 0.55), 1, 0.2)
	var hb_h := int(r.size.y * 1.65)
	var hb_y := r.end.y - hb_h
	var fr_y := r.position.y + int(r.size.y * 0.45)
	# 床頭板：兩根柱子，中間拱形的木板
	_box(x0, hb_y + 3, 5, hb_h - 3, WOOD_D)
	for y in range(hb_y + 4, r.end.y - 1):
		_pp(x0 + 1, y, WOOD_D.lightened(0.22))
		_pp(x0 + 3, y, WOOD_D.darkened(0.18))
	_ellipse(x0 + 2, hb_y + 2, 3, 3, INK)
	_ellipse(x0 + 2, hb_y + 2, 2, 2, WOOD)
	_pp(x0 + 1, hb_y + 1, WOOD.lightened(0.35))
	# 床架：長條木紋、兩個節眼，上緣受光、下緣暗
	_box(x0, fr_y, r.size.x, r.end.y - fr_y - 2, WOOD)
	for y in range(fr_y + 1, r.end.y - 3):
		for x in range(x0 + 1, x1 - 1):
			var g := (x + y * 11) % 19
			var c := WOOD
			if (y - fr_y) % 4 == 3 and g < 13:
				c = WOOD.darkened(0.13)
			elif (y - fr_y) % 4 == 1 and g > 12:
				c = WOOD.lightened(0.1)
			if y >= r.end.y - 4:
				c = WOOD.darkened(0.2)
			_pp(x, y, c)
	for x: int in [x0 + int(r.size.x * 0.24), x0 + int(r.size.x * 0.7)]:
		_pp(x, r.end.y - 6, WOOD_D)
		_pp(x + 1, r.end.y - 6, WOOD_D)
	for x: int in [x0, x1 - 5]:  # 床腳
		_box(x, r.end.y - 4, 5, 4, WOOD_D)
	# 床墊：側面有一道縫線
	var mt := r.position.y - 2
	var mh := int(r.size.y * 0.5) + 2
	_box(x0 + 4, mt, r.size.x - 6, mh, Color("#fffaf0"))
	for x in range(x0 + 5, x1 - 3):
		_pp(x, mt + mh - 2, Color("#d9cbb2"))
		if x % 3 == 0:
			_pp(x, mt + mh - 4, Color("#e6dac4"))
	# 枕頭：鼓鼓的，下面和右邊有影子
	var pw := maxi(9, int(r.size.x * 0.23))
	var px := x0 + 6
	var py := mt - 4
	for y in 8:
		for x in pw:
			if (x in [0, pw - 1]) and (y in [0, 7]):
				continue
			var edge: bool = x in [0, pw - 1] or y in [0, 7]
			var c := INK if edge else Color.WHITE
			if not edge and (y == 6 or x == pw - 2 or (y == 5 and x % 2 == 0)):
				c = Color("#d8dfe8")
			_pp(px + x, py + y, c)
	_pp(px + 3, py + 3, Color("#d8dfe8"))
	_pp(px + 4, py + 4, Color("#d8dfe8"))
	# 拼布被：每塊布一種花樣，縫線、上緣翻摺，下緣垂過床架
	var qc: Array = o.get("quilt", [Color("#6baed6"), Color("#8fc4e4"), Color("#f5c84c"), Color("#e89ab8")])
	var qx := x0 + int(r.size.x * 0.34)
	var qy := r.position.y - 3
	var qw := x1 - 1 - qx
	var qh := int(r.size.y * 0.62) + 2
	for y in qh:
		for x in qw:
			var last := qh - 1 - (1 if x % 8 in [0, 7] else 0)  # 下緣一波一波
			if y > last or (x in [0, qw - 1] and y == 0):
				continue
			if x == 0 or y == 0 or x == qw - 1 or y == last:
				_pp(qx + x, qy + y, INK)
				continue
			var i := int(x * 4 / float(qw))
			var j := int(y * 2 / float(qh))
			var c: Color = qc[(i + j * 2) % qc.size()]
			var u := x - int(ceilf(i * qw / 4.0))
			var v := y - int(ceilf(j * qh / 2.0))
			match (i + j) % 3:
				0:  # 小點點
					if u % 4 == 2 and v % 4 == 2:
						c = c.lightened(0.5)
				1:  # 格子
					if u % 4 == 1 or v % 4 == 1:
						c = c.darkened(0.1)
				2:  # 斜紋
					if (u + v) % 4 == 0:
						c = c.lightened(0.22)
			if (u == 0 and i > 0 and y % 2 == 0) or (v == 0 and j > 0 and x % 2 == 0):  # 縫線
				c = Color("#fffaf0")
			if x < 5:  # 翻出來的被裡
				c = Color("#fffaf0") if x < 4 else (qc[0] as Color).darkened(0.3)
				if x == 3:
					c = Color("#e6dac4")
			elif y == 1:
				c = c.lightened(0.28)
			elif y >= last - 1 or x >= qw - 2:
				c = c.darkened(0.18)
			elif (x - y / 2) % 17 == 9 and y > 3:  # 布的摺痕
				c = c.darkened(0.12)
			_pp(qx + x, qy + y, c)
	# 床尾板
	var ft := r.position.y - int(r.size.y * 0.15)
	_box(x1 - 4, ft, 5, r.end.y - ft, WOOD_D)
	for y in range(ft + 1, r.end.y - 1):
		_pp(x1 - 3, y, WOOD_D.lightened(0.22))
		_pp(x1 - 1, y, WOOD_D.darkened(0.18))


func _rug(cx: int, cy: int, rx: int, ry: int) -> void:
	var rc: Array = o.get("rug", [Color("#e8735a"), Color("#f5c84c"), Color("#4fa89b"), Color("#f5e6c8")])
	# 流蘇
	for y in range(cy - (ry >> 1), cy + (ry >> 1) + 1):
		if y % 2 == 0:
			for k in 3:
				_pp(cx - rx - 1 - k, y, Color("#f5e6c8"))
				_pp(cx + rx + 1 + k, y, Color("#f5e6c8"))
	_ellipse(cx, cy, rx + 1, ry + 1, INK)
	for i in 4:
		var f := 1.0 - i * 0.2
		_ellipse(cx, cy, int(rx * f), maxi(0, int(ry * f)), rc[i])
	# 鋸齒花紋
	for k in 48:
		var a := k * TAU / 48.0
		var rr := 0.71 if k % 2 == 0 else 0.66
		_pp(cx + int(cos(a) * rx * rr), cy + int(sin(a) * ry * rr), Color("#fffaf0"))


## 桌腳站在 (cx, foot)；桌上的東西放在 foot - 16（桌面中間）
func _table(cx: int, foot: int) -> void:
	_shade_ellipse(cx, foot, 18, 1, 0.2)
	PS.put(img, "small_table", cx, foot, false, INK)
	PS.put(img, "mug", cx + 8, foot - 16, false, INK)
	anchors["steam"] = Vector2i(cx + 7, foot - 22)


func _lamp(bx: int, by: int) -> void:
	if not o.get("no_light", false):  # 單獨畫成圖層時只要燈，光暈會連牆腳線一起被搬走
		_glow(bx, by - 11, 16, Color("#ffe28a"), 0.3)
	PS.put(img, "table_lamp", bx, by, false, INK)
	anchors["lamp"] = Vector2i(bx, by - 11)


# ================= 主題小物 =================

func _bunting(x0: int, x1: int, y0: int, sag: int, cols: Array) -> void:
	var n := maxi(1, x1 - x0)
	var k := 0
	for i in n + 1:
		var f := float(i) / float(n)
		var y := y0 + int(sin(f * PI) * sag)
		_pp(x0 + i, y, INK)
		if i % 7 == 2 and i + 5 <= n:
			var c: Color = cols[k % cols.size()]
			for row in 4:
				for dx in range(row, 5 - row):
					_pp(x0 + i + dx, y + 1 + row, c)
			k += 1


func _garland(col: Color, thick: int) -> Array:
	var pts := []
	for x in w:
		var y := 2 + int(absf(sin(x * PI / (w / 8.0))) * maxf(3.0, h * 0.05))
		for t in thick:
			_pp(x, y + t, col if t == 0 else col.darkened(0.15))
		pts.append(Vector2i(x, y))
	return pts


## 發光蘑菇：半圓菇傘、亮點、白色菇柄，外面一圈網點光暈
func _glow_mushroom(bx: int, by: int, s: int, col: Color) -> void:
	var cap := maxi(3, int(s * 0.6))
	var stem_h := maxi(2, int(s * 0.45))
	_glow(bx, by - stem_h - (cap >> 1), cap + 4, col, 0.35)
	_box(bx - maxi(1, cap >> 2), by - stem_h, maxi(3, (cap >> 1) | 1), stem_h, Color("#f4efe2"))
	for y in range(-(cap >> 1) - 1, 1):
		for x in range(-cap, cap + 1):
			if Vector2(float(x) / (cap + 0.5), float(y) / ((cap >> 1) + 1.5)).length() > 1.0:
				continue
			var c := col
			if y == 0:
				c = col.darkened(0.25)
			elif (x + 9) % 4 == 0 and y % 2 == -1:
				c = Color("#fffaf0")
			_pp(bx + x, by - stem_h + y, c)


func _theme_inside(table_top: int) -> void:
	var tx := int(w * 0.31)
	var side := int(w * 0.235) if _has("fest_wood_drum") else tx  # 壁爐左邊有太鼓時，高的擺設往左站
	match theme:
		"desert":
			PS.put(img, "pot", int(w * 0.62), fy + int(h * 0.3), false, INK)
			PS.put(img, "pot", int(w * 0.7), fy + int(h * 0.3), false, INK, {"P": Color("#3f7fb8"), "p": Color("#2c5a8a")})
			PS.put(img, "cactus_pot", int(w * 0.94), fy + int(h * 0.1), false, INK)
		"picnic":
			_bunting(int(w * 0.2), int(w * 0.98), 2, maxi(3, int(h * 0.05)), [Color("#d9534f"), Color("#fffaf0"), Color("#8dbf5a")])
			PS.put(img, "picnic_basket", tx, table_top, false, INK)
		"farm":
			_center("horseshoe", int(w * 0.3), int(h * 0.48))
			PS.put(img, "egg_basket", tx, table_top, false, INK)
			PS.put(img, "chick", int(w * 0.37), table_top, false, INK)
		"rainy":
			PS.put(img, "tea_set", tx, table_top, false, INK)
			PS.put(img, "rain_boots", int(w * 0.95), fy + int(h * 0.16), false, INK)
		"balloon":
			var pcs := [Color("#6baed6"), Color("#f5c84c"), Color("#8dbf5a"), Color("#e89ab8")]
			for k in 4:
				_center("postcard", int(w * (0.26 + k * 0.08)), int(h * (0.07 + 0.027 * (k % 2))), {"A": pcs[k]})
			PS.put(img, "suitcase", tx, table_top, false, INK)
			PS.put(img, "globe", int(w * 0.95), fy + int(h * 0.16), false, INK)
		"mushroom":
			_glow_mushroom(tx, table_top, maxi(5, int(h * 0.1)), Color("#7fd6e8"))
			_glow_mushroom(int(w * 0.95), fy + int(h * 0.17), maxi(4, int(h * 0.06)), Color("#c9a0f0"))
		"beach":
			_center("life_ring", int(w * 0.3), int(h * 0.48))  # 窗下的牆（右邊有鐘擺和金魚擺飾）
			PS.put(img, "shell_jar", tx, table_top, false, INK)
			_center("starfish", int(w * 0.95), fy + int(h * 0.17))
		"xmas":
			var pts := _garland(Color("#3f8f48"), 2)
			var balls := [Color("#d9534f"), Color("#f5c84c"), Color("#6baed6")]
			for k in 8:
				var p: Vector2i = pts[int((k + 0.5) * w / 8.0)]
				_ellipse(p.x, p.y + 3, 1, 1, balls[k % 3])
			PS.put(img, "xmas_tree", side, fy + int(h * 0.02), false, INK)
			if _has("fireplace"):
				var m: Vector2i = anchors.get("mantel", Vector2i(int(w * 0.38), fy - int(h * 0.3)))
				var socks := [Color("#d9534f"), Color("#3f8f48"), Color("#d9534f")]
				for k in 3:
					PS.blit(img, "stocking", m.x + 4 + k * int(w * 0.065), m.y + 4, false, INK, {"S": socks[k]})
		"sakura":
			PS.put(img, "vase_branch", side, fy + int(h * 0.02), false, INK)
		"halloween":
			_bunting(int(w * 0.2), int(w * 0.98), 2, maxi(3, int(h * 0.08)), [Color("#f2994a"), Color("#8e6cc8"), Color("#2a2038")])
			if _has("cat"):
				PS.put(img, "witch_hat", int(w * 0.5) + 6, fy + int(h * 0.2) - 4, false, INK)
			PS.put(img, "broom", side if _has("fest_wood_drum") else int(w * 0.37), fy + int(h * 0.02), false, INK)
			PS.put(img, "cauldron", int(w * 0.3), table_top, false, INK)
			PS.put(img, "pumpkin_lit", int(w * 0.95), fy + int(h * 0.16), false, INK)
			PS.put(img, "pumpkin", int(w * 0.86), fy + int(h * 0.18), false, INK)
			if _has("fireplace"):
				var m: Vector2i = anchors.get("mantel", Vector2i(int(w * 0.38), fy - int(h * 0.3)))
				var cl: Array = anchors["candles"]
				for k in 3:
					var cx := int(w * 0.45 + k * w * 0.05)
					if _mantel_taken(cx):
						continue  # 檯面上已經擺了感謝雕像或極光瓶：那根蠟燭不放
					PS.put(img, "candle", cx, m.y, false, INK)
					cl.append(Vector2i(cx, m.y - 8))
		"autumn":
			var pts := _garland(Color("#8b5a3c"), 1)
			var lc := [Color("#e0863a"), Color("#c9522f"), Color("#f2b45a")]
			for k in 8:
				var p: Vector2i = pts[int((k + 0.5) * w / 8.0)]
				PS.blit(img, "maple", p.x - 1, p.y + 1, false, Color(0, 0, 0, 0), {"L": lc[k % 3]})
			PS.put(img, "apple_basket", tx, table_top, false, INK)
		"sweets":
			_bunting(int(w * 0.2), int(w * 0.98), 2, maxi(3, int(h * 0.07)), [Color("#f2a7c3"), Color("#bfe6d4"), Color("#fff1a8"), Color("#c9b8f0")])
			PS.put(img, "balloons", int(w * 0.62), fy - int(h * 0.02), false, INK)
			PS.put(img, "cake", tx, table_top, false, INK)
		"summer":
			PS.blit(img, "wind_chime", int(w * 0.5) - 3, 0, false, INK)
			PS.put(img, "watermelon_plate", tx, table_top, false, INK)


## 真的晚上（19:00～6:00）。去背的家具小圖永遠照白天畫
func _late() -> bool:
	return bool(o.get("late", false)) and not o.get("mask", false) and not o.get("no_fx", false)


## 晚上的小木屋（2026-12-31：營地是晚上，走進屋裡窗外卻是白天）：牆和地板暗、家具只暗一點；
## 檯燈、壁爐照到的地方恢復原本的顏色再偏暖一點，不蓋黃霧。窗外的天空不動
func _evening(shell: Image) -> void:
	var win: Rect2i = anchors.get("window", Rect2i())
	var lamps := []
	var on: Array = o.get("lights", []).duplicate()
	for k: String in ["lamp", "fire"]:
		if anchors.has(k):
			on.append([k, anchors[k]])
	for L: Array in on if not o.get("no_light", false) else []:
		lamps.append([L[1], int(h * 0.27)] if L[0] == "lamp" else [(L[1] as Vector2i) - Vector2i(0, 4), int(h * 0.34)])
	for y in h:
		for x in w:
			var c := img.get_pixel(x, y)
			if win.has_point(Vector2i(x, y)):
				continue
			var lit := 0.0
			for L: Array in lamps:
				var d := Vector2(x - (L[0] as Vector2i).x, y - (L[0] as Vector2i).y).length() / float(L[1])
				if d < 1.0:
					lit += (1.0 - d * d) * (1.0 - d * d) * 1.3
			var a := minf(1.0, lit) * 5.0
			var lv := floorf(a)
			lv = (lv + (1.0 if a - lv > 0.35 + 0.3 * _bayer(x, y) else 0.0)) / 5.0
			var k := ROOM_NIGHT if c == shell.get_pixel(x, y) else OWN_NIGHT
			k = k.lerp(Color(1.04, 1.0, 0.92), lv)
			if c.r > 0.9 and c.g > 0.7 and c.b < 0.65:
				continue  # 火、燈罩這種亮光本身不調暗
			img.set_pixel(x, y, Color(minf(1.0, c.r * k.r), minf(1.0, c.g * k.g), minf(1.0, c.b * k.b), c.a))


## 夜晚主題：整片調暗偏紫，燈和壁爐附近再亮回來
func _night() -> void:
	for y in h:
		for x in w:
			img.set_pixel(x, y, img.get_pixel(x, y).lerp(NIGHT_TINT, 0.26))
	if anchors.has("lamp"):
		var l: Vector2i = anchors["lamp"]
		_glow(l.x, l.y, int(h * 0.16), Color("#ffd27a"), 0.4)
	if anchors.has("fire"):
		var f: Vector2i = anchors["fire"]
		_glow(f.x, f.y - 4, int(h * 0.2), Color("#ffb347"), 0.4)
	var cl: Array = anchors["candles"]
	for c: Vector2i in cl:
		_glow(c.x, c.y, 5, Color("#ffd27a"), 0.35)
