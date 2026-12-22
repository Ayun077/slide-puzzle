extends RefCounted
## 森林木匠的木頭東西（2026-12-22 開發者：「木牌或相關物件好像都沒像素化」）：
## 木牌、樹樁、木頭、刻了圖的方塊，全部一格一格畫進 Image，跟帳篷、小木屋同樣細。
## 圖案一個字 = 一格；"." 是透明。

const PS = preload("res://scripts/ui/pixel_sprites.gd")

const INK := Color("#3a2414")
const FACE := Color("#e0ad74")
const FACE_L := Color("#f2cb95")
const FACE_M := Color("#d49c62")
const FACE_D := Color("#b87c48")
const BARK := Color("#8b5a34")
const BARK_L := Color("#b07a48")
const BARK_D := Color("#6e4529")
const CUT := Color("#ecc48e")
const CUT_D := Color("#c99a5c")

const COLS := {"N": "#7d5233", "n": "#56361f", "G": "#5baa5a", "g": "#3f8a44", "R": "#e5484d", "r": "#b8363b", "w": "#f79a94",
	"E": "#edbf92", "e": "#c08a5c", "K": "#3a2414", "P": "#e88a78", "Y": "#f5d67a", "y": "#c99a45", "S": "#a3a9b3", "s": "#6f7682",
	"L": "#d3dae2", "T": "#a8763f", "t": "#7d5530", "O": "#f39a4c", "o": "#c0612a", "W": "#fffaf0", "B": "#5b9ad0", "C": "#4fa89b",
	"M": "#b87c48", "m": "#8b5a34", "c": "#ecc48e", "d": "#c99a5c"}

const APPLE := [
	"........NN....",
	".......NN.GG..",
	".......NGGGg..",
	"...RRR.NGgRr..",
	"..RRRRRNRRRRr.",
	".RwwRRRRRRRRRr",
	".RwRRRRRRRRRRr",
	".RwRRRRRRRRRRr",
	".RRRRRRRRRRRrr",
	"..RRRRRRRRRRr.",
	"..RRRRRRRRRrr.",
	"...RRRRRRRrr..",
	"....RRRrrrr...",
	".....rr.rr....",
]
## 三次都刻不像：鼻子太長、像栗子、正面炸毛
const HOGS := [
	[
		"......N..N........",
		"...N.NNNNNN.N.....",
		"....NNnNNnNNN.....",
		"..NNNNNNNNNNNN....",
		"...NnNNnNNnNNEE...",
		".NNNNNNNNNNNEEEE..",
		"..NNnNNnNNnNEKEEE.",
		".NNNNNNNNNNNEEEEEK",
		"..NnNNnNNnNNEEEEE.",
		"..NNNNNNNNNNEEEE..",
		"...nnnnnnnneeee...",
		"....ee.....ee.....",
	], [
		".......NN.........",
		"......NNNN........",
		"....NNNNnNNN......",
		"...NNnNNNNNnNN....",
		"..NNNNNNnNNNNNN...",
		"..NNnNNNNNNNNEEE..",
		".NNNNNNnNNnNEEKEE.",
		".NNnNNNNNNNNEEEEE.",
		".NNNNNnNNNNNNEEEK.",
		"..NNNNNNNnNNNEEE..",
		"...nnnnnnnnneee...",
		".....e......e.....",
	], [
		"..N...N...N...N...",
		"..NN.NNN.NNN.NN...",
		".NNNNNNNNNNNNNNNN.",
		"..NNnNNNnNNNnNNN..",
		".NNNNNNNNNNNNNNNN.",
		".NNNEEEEEEEEENNN..",
		"..NEEKEEEEEKEENN..",
		".NNEEEEEKEEEEENN..",
		"..NEPEEKEKEEPEN...",
		"..NNEEEEEEEEENN...",
		"...nnnnnnnnnnn....",
		"....ee.....ee.....",
	],
]
const HAT := [
	".......YYYYYYYY.......",
	"......YYyYYyYYYY......",
	"......YyYYyYYyYy......",
	"......RRRRRRRRRR......",
	"......rRRRRRRRRr......",
	"..YYYYYYyYYYyYYYYYYY..",
	"YYyYYYyYYYyYYYyYYYyYYY",
	"..yyyyyyyyyyyyyyyyyy..",
]
const STONE := ["..SLLS..", ".SLLSSSs", "SSLSSSss", "sSSSssss"]
const PAW := [
	"...PP.PP...",
	"...PP.PP...",
	"PP.PP.PP.PP",
	"PP.......PP",
	"PP..PPP..PP",
	"...PPPPP...",
	"..PPPPPPP..",
	"..PPPPPPP..",
	"...PP.PP...",
]
const FIREWOOD := [
	"..mmmm..",
	".mccccm.",
	"mcddddcm",
	"mcdccdcm",
	"mcdccdcm",
	"mcddddcm",
	".mccccm.",
	"..mmmm..",
]
const KETTLE := [
	"....sssss....",
	"...s.....s...",
	"..s..sSs..s..",
	"...SSSSSSS...",
	"..SLLSSSSSs..",
	".SLLSSSSSSsS.",
	".SLSSSSSSSssS",
	".SLSSSSSSSss.",
	".SSSSSSSSsss.",
	"..sssssssss..",
]
## 木匠來訪送的六塊（順序同 visitors.gd 的信）：蘋果、刺蝟、小船、帳篷、草帽、你
const GIFTS := [
	APPLE,
	[
		"......N.N.N.....",
		"....NNNNNNNN....",
		"...NnNNnNNnNN...",
		"..NNNNNNNNNNNN..",
		".NNnNNnNNnNEEE..",
		".NNNNNNNNNEEEEE.",
		"NNnNNnNNnNEKEEEE",
		"NNNNNNNNNNEEEEEK",
		".NnNNnNNnNEPEEE.",
		".nnnnnnnnneeee..",
		"...ee.....ee....",
	], [
		".......T........",
		".......TW.......",
		"......LTWW......",
		".....LLTWWW.....",
		"....LLLTWWWW....",
		"...LLLLTWWWWW...",
		"..LLLLLTWWWWWW..",
		".......T........",
		".MMMMMMMMMMMMMM.",
		"..MMmMMMMmMMMM..",
		"...mmmmmmmmmm...",
		"BB..BBB..BBB..BB",
		"..BB...BB...BB..",
	], [
		".......tRRR.....",
		".......tRR......",
		".......t........",
		"......OOo.......",
		".....OOOoo......",
		"....OOOKooo.....",
		"...OOOKKKooo....",
		"..OOOOKKKoooo...",
		".OOOOKKKKKoooo..",
		"OOOOOKYYYKooooo.",
		"GGGGGGGGGGGGGGGG",
		".gGGgGGGgGGgGGg.",
	], [
		".....YYYYYY.....",
		"....YYyYYyYY....",
		"....YyYYyYYy....",
		"....RRRRRRRR....",
		"....rRRRRRRr....",
		".YYYYYyYYyYYYYY.",
		"YYyYYYYyYYYyYYYY",
		".yyyyyyyyyyyyyy.",
	], [
		"....GGGGGGGG....",
		"...GGgGGGGgGG...",
		"..gggggggggggg..",
		"...NEEEEEEEEN...",
		"...NEKEEEEKEN...",
		"...EEKEEEEKEE...",
		"....EEPPPPEE....",
		"....EEPPPPEE....",
		"....EEEeeEEE....",
		".....EEEEEE.....",
		"....CCCCCCCC....",
		"...YBBYYYYBBY...",
	],
]


static func _pp(img: Image, x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < img.get_width() and y < img.get_height():
		img.set_pixel(x, y, c if c.a >= 1.0 else img.get_pixel(x, y).lerp(Color(c, 1.0), c.a))


static func _rng(s: int) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = s
	return r


## 手點圖貼上去；tilt = 每幾列往右歪一格（0 = 不歪）
static func sprite(img: Image, rows: Array, x0: int, y0: int, ink := false, tilt := 0) -> void:
	var cells := {}
	for y in rows.size():
		var row := String(rows[y])
		for x in row.length():
			if row[x] != ".":
				cells[Vector2i(x0 + x + (y / tilt if tilt > 0 else 0), y0 + y)] = Color(String(COLS[row[x]]))
	_flush(img, cells, ink)


static func _flush(img: Image, cells: Dictionary, ink: bool) -> void:
	if ink:
		for p: Vector2i in cells:
			for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				if not cells.has(p + d):
					_pp(img, p.x + d.x, p.y + d.y, INK)
	for p: Vector2i in cells:
		_pp(img, p.x, p.y, cells[p])


## 一片木板：兩端鋸得不齊、上緣亮下緣暗、彎彎的木紋、一個樹節、一道裂縫
static func plank(img: Image, x0: int, y0: int, w: int, h: int, s: int) -> void:
	var r := _rng(s)
	var cells := {}
	var left := []
	var right := []
	var l := 1
	var q := 1
	for y in h:
		if y % 2 == 0:
			l = clampi(l + r.randi_range(-1, 1), 0, 3)
			q = clampi(q + r.randi_range(-1, 1), 0, 3)
		var corner := 1 if y == 0 or y == h - 1 else 0
		left.append(l + corner)
		right.append(w - q - corner)
	for y in h:
		for x in range(int(left[y]), int(right[y])):
			var c := FACE
			if y == 0:
				c = FACE_L
			elif y == 1 and (x * 7 + s) % 5 < 2:
				c = FACE_L
			elif y >= h - 2:
				c = FACE_D
			elif y == h - 3:
				c = FACE_M
			elif y == h - 4 and (x + y) % 2 == 0:
				c = FACE_M
			if y > 0 and y < h - 2 and (x == int(left[y]) or x == int(right[y]) - 1):
				c = CUT if x == int(left[y]) else FACE_M
			cells[Vector2i(x0 + x, y0 + y)] = c
	for k in 5:  # 木紋：長長的、微微起伏、中間斷開
		var gy := 3 + k * (h - 7) / 4
		var ph := r.randf() * TAU
		var x := r.randi_range(4, 14)
		while x < w - 8:
			var n := r.randi_range(9, 24)
			for i in n:
				var p := Vector2i(x0 + x + i, y0 + gy + roundi(sin((x + i) * 0.09 + ph) * 0.9))
				if x + i < w - 5 and cells.has(p):
					cells[p] = FACE_M
			x += n + r.randi_range(4, 16)
	var kx := x0 + (r.randi_range(11, 12) if s % 2 == 0 else w - r.randi_range(13, 14))
	var ky := y0 + (h - 5 if s % 2 == 0 else r.randi_range(6, 8))  # 左邊的靠下緣，才不會壓到比較長的外文
	for d: Array in [[-2, 0, 0], [-1, -1, 0], [0, -1, 0], [1, -1, 0], [2, 0, 0], [-1, 1, 0], [0, 1, 0], [1, 1, 0], [-1, 0, 1], [0, 0, 2], [1, 0, 1]]:
		cells[Vector2i(kx + int(d[0]), ky + int(d[1]))] = [FACE_D, BARK_L, BARK_D][int(d[2])]
	var cx := x0 if s % 2 == 1 else x0 + w - 1  # 從板子一端裂進來
	var cy := y0 + h - 6
	for i in r.randi_range(7, 11):
		var p := Vector2i(cx + (i if s % 2 == 1 else -i), cy - i / 4)
		if cells.has(p):
			cells[p] = BARK_D if i < 5 else FACE_D
	for k in 3:  # 上下緣的小缺口
		cells.erase(Vector2i(x0 + r.randi_range(12, w - 12), y0 + (0 if k < 2 else h - 1)))
	_flush(img, cells, true)
	for nx: int in [x0 + 5, x0 + w - 8]:  # 釘子
		_pp(img, nx, y0 + 8, Color("#c9d0d8"))
		_pp(img, nx + 1, y0 + 8, Color("#8a919c"))
		_pp(img, nx, y0 + 9, Color("#8a919c"))
		_pp(img, nx + 1, y0 + 9, Color("#4f555f"))
		_pp(img, nx, y0 + 10, FACE_D)
		_pp(img, nx + 1, y0 + 10, FACE_D)


## 直的木柱：左亮右暗、直木紋、頂端看得到鋸面；腳邊長草（tuft 透明 = 不長）
static func post(img: Image, x0: int, y0: int, h: int, s: int, tuft: Color) -> void:
	var r := _rng(s)
	var cells := {}
	for y in h:
		for x in 7:
			if y == 0 and (x == 0 or x == 6):
				continue
			var c: Color = [BARK_L, FACE_D, BARK_L, BARK, BARK, BARK, BARK_D][x]
			if y < 2:
				c = CUT if x < 5 else CUT_D
			cells[Vector2i(x0 + x, y0 + y)] = c
	var y := 4
	while y < h - 4:
		var gx := r.randi_range(1, 5)
		for i in r.randi_range(3, 8):
			if y + i < h:
				cells[Vector2i(x0 + gx, y0 + y + i)] = BARK_D if gx > 1 else BARK
		y += r.randi_range(3, 6)
	_flush(img, cells, true)
	if tuft.a > 0.0:
		grass(img, x0 - 3, y0 + h + 1, 13, tuft, s)


static func grass(img: Image, x0: int, base: int, w: int, c: Color, s: int) -> void:
	var r := _rng(s + 99)
	for x in w:
		var n := r.randi_range(1, 4)
		for i in n:
			_pp(img, x0 + x, base - i, c if i < n - 1 else c.lightened(0.25))


## 樹樁：橢圓鋸面有年輪、樹皮一條條、底下張開的樹根
static func stump(img: Image, cx: int, top: int, w: int, h: int, tuft: Color) -> void:
	var r := _rng(w * 7 + h)
	var cells := {}
	var rx := w * 0.5
	var ry := 3.5
	for y in range(3, h):
		var grow := maxi(0, y - (h - 4))  # 樹根
		for x in range(-int(rx) - grow, int(rx) + grow):
			var f := (x + rx) / w
			var c := BARK_L if f < 0.16 else (BARK if f < 0.7 else BARK_D)
			cells[Vector2i(cx + x, top + y)] = c
	var x := -int(rx) + 2
	while x < int(rx) - 1:
		var y0 := r.randi_range(5, 8)
		for i in r.randi_range(3, h - 5):
			if y0 + i < h:
				cells[Vector2i(cx + x + (1 if i > 3 else 0), top + y0 + i)] = BARK_D if x < rx * 0.4 else INK.lightened(0.1)
		x += r.randi_range(3, 5)
	for gx in range(-int(rx) + 4, int(rx) - 4):  # 樹根之間的空隙
		if (gx + 60) % 11 < 3:
			cells.erase(Vector2i(cx + gx, top + h - 1))
	for y in range(0, 8):
		for xx in range(-int(rx), int(rx)):
			var d := Vector2((xx + 0.5) / rx, (y + 0.5 - 4.0) / (ry + 0.5)).length()
			if d <= 1.0:
				var ring := int(d * 4.6)
				cells[Vector2i(cx + xx, top + y)] = BARK_L if d > 0.88 else (CUT_D if ring % 2 == 1 else CUT)
	_flush(img, cells, true)
	if tuft.a > 0.0:
		grass(img, cx - int(rx) - 4, top + h + 1, 6, tuft, w)
		grass(img, cx + int(rx) - 1, top + h + 1, 6, tuft, w + 1)


## 橫躺的木頭：左邊圓圓的鋸面、樹皮、一塊青苔和一小截斷枝
static func log_h(img: Image, x0: int, y0: int, w: int, h: int, moss := true) -> void:
	var r := _rng(w * 13 + h)
	var cells := {}
	for y in h:
		var cut := 2 if y == 0 or y == h - 1 else (1 if y == 1 or y == h - 2 else 0)
		for x in range(cut, w - cut):
			var f := float(y) / h
			cells[Vector2i(x0 + x, y0 + y)] = BARK_L if f < 0.25 else (BARK if f < 0.65 else BARK_D)
	for k in w / 4:  # 樹皮
		var bx := r.randi_range(9, w - 7)
		var by := r.randi_range(1, h - 2)
		for i in r.randi_range(2, 5):
			var p := Vector2i(x0 + bx + i, y0 + by)
			if cells.has(p):
				cells[p] = BARK_D if by < h * 0.6 else INK.lightened(0.1)
	if moss:
		for i in 9:
			var mx := x0 + int(w * 0.62) + i
			for j in 1 + (i * 5) % 3:
				cells[Vector2i(mx, y0 + j)] = Color("#7fb85a") if j == 0 else Color("#5b9448")
	var tx := x0 + int(w * 0.42)
	for p: Vector2i in [Vector2i(0, -1), Vector2i(1, -1), Vector2i(2, -1), Vector2i(1, -2), Vector2i(2, -2)]:
		cells[Vector2i(tx, y0) + p] = BARK_L if p.y == -1 else CUT
	for y in h:
		for x in 7:
			var d := Vector2((x - 3.0) / 3.6, (y - (h - 1) * 0.5) / (h * 0.5)).length()
			if d <= 1.0:
				cells[Vector2i(x0 + x, y0 + y)] = BARK_L if d > 0.84 else (CUT_D if int(d * 5.0) % 2 == 1 else CUT)
	_flush(img, cells, true)


## 木方塊：削過的角、亮邊暗邊、淡淡的木紋
static func block(img: Image, x0: int, y0: int, w: int, h: int, s: int) -> void:
	var r := _rng(s)
	var cells := {}
	var face := Color("#f0d3a2")
	for y in range(1, h - 1):
		for x in range(1, w - 1):
			if (x == 1 or x == w - 2) and (y == 1 or y == h - 2):
				continue
			var c := face
			if y == 1 or x == 1:
				c = Color("#fce9c4")
			elif y >= h - 3:
				c = FACE_D if y == h - 2 else FACE_M
			elif x == w - 2:
				c = FACE_M
			cells[Vector2i(x0 + x, y0 + y)] = c
	for k in h / 3:
		var gx := r.randi_range(3, w - 7)
		var gy := r.randi_range(3, h - 5)
		for i in r.randi_range(3, 7):
			if gx + i < w - 3:
				cells[Vector2i(x0 + gx + i, y0 + gy)] = Color("#e4c08a")
	_flush(img, cells, true)


## 方塊上刻一張圖（置中）
static func carved(img: Image, rows: Array, x0: int, y0: int, w: int, h: int, s: int, tilt := 0) -> void:
	block(img, x0, y0, w, h, s)
	var rw := String(rows[0]).length() + (rows.size() / tilt if tilt > 0 else 0)
	sprite(img, rows, x0 + ((w - rw) >> 1), y0 + ((h - 1 - rows.size()) >> 1), false, tilt)


## 吃完的冰棒棍：圓頭、上面沾著一點顏色
static func ice_stick(img: Image, x0: int, y0: int, h: int, stain: Color) -> void:
	var cells := {}
	for y in h:
		for x in 5:
			if y == 0 and (x == 0 or x == 4):
				continue
			var c: Color = [Color("#fce9c4"), Color("#f0d3a2"), Color("#f0d3a2"), Color("#e4c08a"), FACE_M][x]
			if y < 5 + [1, 0, 2, 0, 1][x]:
				c = stain.lightened(0.3) if x == 0 else (stain.darkened(0.15) if x == 4 else stain)
			elif x == 2 and y % 6 < 3:
				c = Color("#e4c08a")
			cells[Vector2i(x0 + x, y0 + y)] = c
	_flush(img, cells, true)


static func paw(img: Image, x0: int, y0: int, c: Color) -> void:
	for y in PAW.size():
		for x in String(PAW[y]).length():
			if PAW[y][x] != ".":
				_pp(img, x0 + x, y0 + y, c)
				if y + 1 < PAW.size() and PAW[y + 1][x] == "." or y + 1 == PAW.size():
					_pp(img, x0 + x, y0 + y, c.darkened(0.18))
