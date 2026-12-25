extends RefCounted
## 從小屋門口彎下來的泥土小路（2026-12-25）。主頁上半（營地）和下半（木牌那塊）各畫一段，
## 全部用「離門口幾格」算，兩張圖接起來沒有縫。

const NIGHT := Color(0.46, 0.5, 0.74)  # 跟 pixel_outdoor 的 _night_lights 同一個調暗


## 平滑的雜訊（0～1），只看座標，兩張圖算出來一樣
static func _h(x: int, y: int) -> float:
	var n := (x * 374761393 + y * 668265263) & 0x7fffffff
	n = ((n ^ (n >> 13)) * 1274126177) & 0x7fffffff
	return float((n ^ (n >> 16)) & 1023) / 1023.0


static func noise(x: float, y: float) -> float:
	var ix := floori(x)
	var iy := floori(y)
	var fx := smoothstep(0.0, 1.0, x - ix)
	var fy := smoothstep(0.0, 1.0, y - iy)
	return lerpf(lerpf(_h(ix, iy), _h(ix + 1, iy), fx), lerpf(_h(ix, iy + 1), _h(ix + 1, iy + 1), fx), fy)


## 路中間在門口右邊幾格（t = 離門口幾格）
static func mid(t: float) -> float:
	return 26.0 * smoothstep(4.0, 62.0, t) + 30.0 * smoothstep(58.0, 125.0, t) - 22.0 * smoothstep(118.0, 200.0, t)


static func half(t: float) -> float:
	return 4.0 + 9.0 * smoothstep(0.0, 55.0, t) + 10.0 * smoothstep(50.0, 200.0, t)


## door：門口中間（這張圖的座標，下半那張的 y 是負的）
static func paint(img: Image, door: Vector2i, ground: Color, snowy: bool, theme: String) -> void:
	var dirt := Color("#d9b98a")
	if snowy:
		dirt = Color("#cdb594")
	elif theme == "desert" or theme == "beach":
		dirt = Color("#f8e6bf")
	var lit := dirt.lightened(0.13)
	var low := dirt.darkened(0.07)
	var rim := dirt.darkened(0.24)
	var W := img.get_width()
	for y in range(maxi(0, door.y), img.get_height()):
		var t := float(y - door.y)
		var c := door.x + mid(t)
		var hw := half(t)
		for x in range(maxi(0, int(c - hw - 5)), mini(W, int(c + hw + 6))):
			# 邊緣一塊一塊地凹凸，不是直線
			var side := 7.0 if x < c else 31.0
			var e := hw + (noise(side, t * 0.16) - 0.5) * 5.0 * minf(1.0, t / 14.0) + (noise(side + 9.0, t * 0.5) - 0.5) * 2.0
			var d := absf(x + 0.5 - c)
			if d > e:
				if snowy and d < e + 1.6 and x > c:  # 路邊堆起來的雪，背光那側有影子
					img.set_pixel(x, y, Color("#c3d2e2"))
				continue
			# 中間常走，踩得又平又淺；兩旁深一點，散著土粒
			var worn := d < e * (0.42 + 0.22 * noise(side + 60.0, t * 0.12))
			var col := lit if worn else dirt
			var g := _h(x, int(t) + 500)
			if e - d < 1.1:
				col = rim if x < c else low
			elif e - d < 2.4 and x < c:
				col = low.darkened(0.06)
			elif g > 0.965:
				col = low.darkened(0.1)
			elif g < 0.03:
				col = dirt.lightened(0.24)
			if snowy and e - d >= 1.1 and d > e * 0.6 and noise(x * 0.3 + 90.0, t * 0.3 + 5.0) > 0.7:
				col = ground.lerp(dirt, 0.25)  # 只有路邊還留著一點雪
			img.set_pixel(x, y, col)
	# 腳印：左右腳交替，越近越大
	var s := 7
	var k := 0
	while s < 205:
		var big := s > 45
		var p := Vector2i(int(door.x + mid(s) + (-1 if k % 2 else 1) * half(s) * 0.26), door.y + s)
		for q: Array in ([[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [0, 4], [1, 4]] if big else [[0, 0], [0, 1]]):
			_p(img, p.x + int(q[0]), p.y + int(q[1]), rim)
		s += 9 if big else 6
		k += 1
	# 路邊的石頭和草
	for i in 17:
		var st := 9.0 + i * 11.5 + _h(i, 3) * 6.0
		var left := i % 2 == 0
		var px := int(door.x + mid(st) + (-1.0 if left else 1.0) * (half(st) + 1.5))
		var py := door.y + int(st)
		if _h(i, 8) < 0.55:
			_stone(img, px, py, 2 if st > 40.0 and _h(i, 5) > 0.4 else 1, snowy)
		else:
			var g := Color("#8fa06a") if snowy else ground.darkened(0.32)
			for b: Array in [[-2, 0], [-2, -1], [0, 0], [0, -1], [0, -2], [2, 0], [2, -1], [1, 0], [-1, 0]]:
				_p(img, px + int(b[0]), py + int(b[1]), g if int(b[1]) > -2 else g.lightened(0.25))


static func _p(img: Image, x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < img.get_width() and y < img.get_height():
		img.set_pixel(x, y, c)


static func _stone(img: Image, x: int, y: int, s: int, snowy: bool) -> void:
	var rows: Array = ["..KKK..", ".KLLSK.", "KLSSSsK", "KSSsssK", ".KKKKK."] if s == 2 else [".KK.", "KLSK", "KSsK", ".KK."]
	var pal := {"K": Color("#4a4038"), "L": Color("#f6f9fc") if snowy else Color("#d3d6da"), "S": Color("#a3a9b3"), "s": Color("#7c828c")}
	for r in rows.size():
		for i in String(rows[r]).length():
			if String(rows[r])[i] != ".":
				_p(img, x - 3 + i, y - rows.size() + 1 + r, pal[String(rows[r])[i]])
