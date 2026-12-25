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
## 整理過的小路：邊線平順、路面乾淨，鋪一排踏腳石（第一次重畫把邊緣弄得坑坑疤疤，被說「太破爛」）
static func paint(img: Image, door: Vector2i, ground: Color, snowy: bool, theme: String) -> void:
	var dirt := Color("#ecd6ab")
	if snowy:
		dirt = Color("#e6d5b8")
	elif theme == "desert" or theme == "beach":
		dirt = Color("#fbeccb")
	var rim := dirt.darkened(0.2)
	var W := img.get_width()
	for y in range(maxi(0, door.y), img.get_height()):
		var t := float(y - door.y)
		var c := door.x + mid(t)
		var hw := half(t)
		for x in range(maxi(0, int(c - hw - 3)), mini(W, int(c + hw + 4))):
			var d := absf(x + 0.5 - c)
			if d <= hw - 1.0:
				img.set_pixel(x, y, dirt)
			elif d <= hw:
				img.set_pixel(x, y, rim)
			elif d <= hw + 1.0:  # 路邊一道亮邊
				img.set_pixel(x, y, Color("#d3dfea") if snowy else ground.lightened(0.18))
	# 踏腳石：左右交替，越近越大
	var s := 7.0
	var k := 0
	while door.y + s < img.get_height() + 12:
		var hw := half(s)
		var rx := hw * 0.46
		var ry := maxf(1.5, rx * 0.5)
		_slate(img, door.x + mid(s) + (-0.36 if k % 2 else 0.36) * hw, door.y + s, rx, ry)
		s += ry * 1.75 + 2.0
		k += 1


static func _slate(img: Image, cx: float, cy: float, rx: float, ry: float) -> void:
	for y in range(floori(cy - ry) - 1, ceili(cy + ry) + 2):
		for x in range(floori(cx - rx) - 1, ceili(cx + rx) + 1):
			# 比橢圓方一點，像切好的石板
			var dx := absf(x + 0.5 - cx) / rx
			var d := pow(dx, 3.0) + pow(absf(y + 0.5 - cy) / ry, 3.0)
			var under := pow(dx, 3.0) + pow(absf(y - 0.5 - cy) / ry, 3.0)
			if d <= 1.0:
				var top := pow(dx, 3.0) + pow(absf(y - 0.5 - cy) / ry, 3.0) > 1.0 and y < cy
				_p(img, x, y, Color("#dfe1e0") if top else Color("#c6c9ca"))
			elif under <= 1.0 and y > cy:
				_p(img, x, y, Color("#94938f"))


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
