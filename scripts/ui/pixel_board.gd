extends RefCounted
## 像素模式的關卡盤面（2026-11-25 開發者：「先把棋盤像素化」）：
## 方塊、箭頭、特殊方塊標記、工具盤外框、暫存區格子都改成一格一格的像素畫，和主頁的像素介面同一個畫風。
## 方塊是 16×16 格的小圖（依顏色＋箭頭方向快取成貼圖），畫的時候用整數倍放大、最近鄰取樣，像素才會方正。
## a_board_view.gd 的 draw_block / draw_badge / draw_tray / draw_slot 在像素模式下改呼叫這裡。

const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")

const N := 16                         # 方塊一邊幾格
const INK := Color("#3a2414")

## 箭頭（朝右）8×8；其他方向用旋轉
const ARROW := [
	"....#...",
	"....##..",
	"....###.",
	"########",
	"########",
	"....###.",
	"....##..",
	"....#...",
]

## 特殊方塊標記：字元對應顏色（K 墨色、Y 金、W 白、R 紅、B 炸彈、C 變色龍下一色、S 火花）
const LOCK := [
	"..KKK..",
	".K...K.",
	".K...K.",
	"KKKKKKK",
	"KYYYYYK",
	"KYYKYYK",
	"KYYKYYK",
	"KKKKKKK",
]
const KEY := [
	".KKK....",
	"KYYYKKKK",
	"KY.YYYYK",
	"KYYYKKYK",
	".KKK..K.",
]
const QUESTION := [
	".WWW.",
	"W...W",
	"....W",
	"..WW.",
	"..W..",
	".....",
	"..W..",
]
const ROTATOR := [
	"..KKKKK..",
	".KWWWWWK.",
	"KWWKKKWWK",
	"KWKWWWKWK",
	"KWKWWKKKK",
	"KWKWWWKWK",
	"KWWKWWWWK",
	".KWWWWWK.",
	"..KKKKK..",
]
## 炸彈（2026-12-23 放大：原本數字太小，手機上看不出還剩幾步）：一位數用小的、兩位數用寬的
const BOMB := [
	"......S..",
	".....K...",
	"..KKKKK..",
	".KBBBBBK.",
	"KBBBBBBBK",
	"KBBBBBBBK",
	"KBBBBBBBK",
	"KBBBBBBBK",
	"KBBBBBBBK",
	".KBBBBBK.",
	"..KKKKK..",
]
const BOMB_WIDE := [
	".......S...",
	"......K....",
	"..KKKKKKK..",
	".KBBBBBBBK.",
	"KBBBBBBBBBK",
	"KBBBBBBBBBK",
	"KBBBBBBBBBK",
	"KBBBBBBBBBK",
	"KBBBBBBBBBK",
	".KBBBBBBBK.",
	"..KKKKKKK..",
]
## 炸彈上的數字：3×5 格，跟方塊用同樣大小的像素格
const DIGITS := [
	["###", "#.#", "#.#", "#.#", "###"],
	[".#.", "##.", ".#.", ".#.", "###"],
	["###", "..#", "###", "#..", "###"],
	["###", "..#", "###", "..#", "###"],
	["#.#", "#.#", "###", "..#", "..#"],
	["###", "#..", "###", "..#", "###"],
	["###", "#..", "###", "#.#", "###"],
	["###", "..#", "..#", ".#.", ".#."],
	["###", "#.#", "###", "#.#", "###"],
	["###", "#.#", "###", "..#", "###"],
]
const DROP := [
	"..K..",
	".KCK.",
	"KCCCK",
	"KCCCK",
	".KKK.",
]
const RAINBOW := [Color("#e8735a"), Color("#f5c84c"), Color("#8dbf5a"), Color("#6baed6"), Color("#8e7cc3")]

static var _tex := {}


## 方塊在 r 裡實際佔的範圍：一格像素 = 整數 px，置中、對齊整數座標
static func snap(r: Rect2) -> Array:
	var px := maxf(1.0, floorf(minf(r.size.x, r.size.y) / N))
	var sz := Vector2(N, N) * px
	var pos := (r.position + (r.size - sz) * 0.5).floor()
	return [Rect2(pos, sz), px]


static func _filter(ci: CanvasItem) -> void:
	if ci.texture_filter != CanvasItem.TEXTURE_FILTER_NEAREST:
		ci.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


# ================= 方塊 =================

static func draw_block(ci: CanvasItem, r: Rect2, col: Color, d: int, highlight: bool = false, style: String = "wood") -> void:
	_filter(ci)
	var sn := snap(r)
	var q: Rect2 = sn[0]
	var px: float = sn[1]
	var tex := block_tex(col, d, style)
	# 硬邊陰影（往下兩格）；造型方塊外形不是方的，陰影直接用貼圖剪影
	if style == "wood":
		ci.draw_rect(Rect2(q.position + Vector2(px, px * 2), q.size - Vector2(px * 2, px)), Color(0.24, 0.13, 0.04, 0.28))
	else:
		ci.draw_texture_rect(tex, Rect2(q.position + Vector2(0, px * 2), q.size), false, Color(0.24, 0.13, 0.04, 0.3))
	ci.draw_texture_rect(tex, q, false)
	if style == "gem" and (Time.get_ticks_msec() / 320 + int(q.position.x / px)) % 5 == 0:
		var sp := q.position + Vector2(12, 3) * px
		for o in [Vector2(-1, 0), Vector2(1, 0), Vector2(0, -1), Vector2(0, 1)]:
			ci.draw_rect(Rect2(sp + o * px, Vector2(px, px)), Color(1, 1, 1, 0.9))
	if highlight:
		_ring(ci, q, px, Color("#fff3c8"))


## 選中／提示：方塊外圍一圈亮色像素框（四角缺一格）
static func _ring(ci: CanvasItem, q: Rect2, px: float, c: Color) -> void:
	var t := px * 2.0
	var o := q.grow(t)
	ci.draw_rect(Rect2(o.position + Vector2(t, 0), Vector2(o.size.x - t * 2, t)), c)
	ci.draw_rect(Rect2(Vector2(o.position.x + t, o.end.y - t), Vector2(o.size.x - t * 2, t)), c)
	ci.draw_rect(Rect2(o.position + Vector2(0, t), Vector2(t, o.size.y - t * 2)), c)
	ci.draw_rect(Rect2(Vector2(o.end.x - t, o.position.y + t), Vector2(t, o.size.y - t * 2)), c)


static func block_tex(col: Color, d: int, style: String = "wood") -> ImageTexture:
	var key := "%s|%d|%s" % [col.to_html(), d, style]
	if _tex.has(key):
		return _tex[key]
	var img := Image.create(N, N, false, Image.FORMAT_RGBA8)
	match style:
		"candy":
			_candy(img, col)
		"yarn":
			_yarn(img, col)
		"cookie":
			_cookie(img, col)
		"jelly":
			_jelly(img, col)
		"ice":
			_ice(img, col)
		"gem":
			_gem(img, col)
		_:
			_wood(img, col)
	if d >= 0:
		var ink := Color("#4a3420") if col.get_luminance() > 0.6 else Color("#fffaf0")
		var shade := col.darkened(0.3)
		var cells := _arrow_cells(d)
		for p in cells:   # 箭頭下方一格陰影
			var s: Vector2i = p + Vector2i(0, 1)
			if not s in cells:
				img.set_pixelv(s, shade)
		for p in cells:
			img.set_pixelv(p, ink)
	var tex := ImageTexture.create_from_image(img)
	_tex[key] = tex
	return tex


static func _wood(img: Image, col: Color) -> void:
	var line := col.darkened(0.55).lerp(INK, 0.35)
	var light := col.lightened(0.38)
	var light2 := col.lightened(0.16)
	var dark := col.darkened(0.14)
	var side := col.darkened(0.32)
	for y in N:
		for x in N:
			if not _in(x, y):
				continue
			var c := col
			if not _in(x - 1, y) or not _in(x + 1, y) or not _in(x, y - 1) or not _in(x, y + 1):
				c = line
			elif y >= N - 3:
				c = side                       # 底部兩格厚邊（立體感）
			elif y == 1:
				c = light
			elif x == 1:
				c = light2
			elif x == N - 2 or y == N - 4:
				c = dark
			img.set_pixel(x, y, c)
	# 左上角亮點
	for p in [Vector2i(2, 2), Vector2i(3, 2), Vector2i(2, 3)]:
		img.set_pixelv(p, col.lerp(Color.WHITE, 0.7))


## 四個角各切掉一格
static func _in(x: int, y: int) -> bool:
	return _cut(x, y, 1)


## 四角切掉 r 階（r 越大越圓）
static func _cut(x: int, y: int, r: int) -> bool:
	if x < 0 or y < 0 or x >= N or y >= N:
		return false
	return mini(x, N - 1 - x) + mini(y, N - 1 - y) >= r


static func _edge(x: int, y: int, r: int) -> bool:
	return not _cut(x - 1, y, r) or not _cut(x + 1, y, r) or not _cut(x, y - 1, r) or not _cut(x, y + 1, r)


## 糖果：圓角、斜條紋、左上大片反光
static func _candy(img: Image, col: Color) -> void:
	var base := col.lightened(0.05)
	var line := col.darkened(0.5).lerp(INK, 0.3)
	var stripe := col.lightened(0.32)
	var side := col.darkened(0.28)
	for y in N:
		for x in N:
			if not _cut(x, y, 3):
				continue
			var c := base
			if _edge(x, y, 3):
				c = line
			elif y >= N - 3:
				c = side
			elif (x + y) % 6 < 2:
				c = stripe
			img.set_pixel(x, y, c)
	for p in [Vector2i(3, 3), Vector2i(4, 3), Vector2i(3, 4), Vector2i(4, 2), Vector2i(2, 4)]:
		img.set_pixelv(p, col.lerp(Color.WHITE, 0.8))
	img.set_pixelv(Vector2i(6, 2), col.lerp(Color.WHITE, 0.6))


## 毛線：一排排 V 字針目，外框夾雜淺色線頭（毛邊）
static func _yarn(img: Image, col: Color) -> void:
	var line := col.darkened(0.45).lerp(INK, 0.25)
	var dark := col.darkened(0.22)
	var lite := col.lightened(0.18)
	var gap := col.darkened(0.08)
	var side := col.darkened(0.3)
	for y in N:
		for x in N:
			if not _cut(x, y, 2):
				continue
			var c := col
			if _edge(x, y, 2):
				c = line if (x + y) % 3 != 0 else lite
			elif y >= N - 3:
				c = side if x % 2 == 0 else side.lightened(0.08)
			else:
				var u := (x - 1) % 4
				match (y - 1) % 3:
					0:
						c = dark if u == 0 else (lite if u == 3 else col)
					1:
						c = dark if u == 1 else (lite if u == 2 else col)
					_:
						c = gap
			img.set_pixel(x, y, c)


## 糖霜餅乾：烤餅乾當底，中間一塊彩色糖霜（顏色辨識靠糖霜），往下滴兩滴，撒上糖珠
static func _cookie(img: Image, col: Color) -> void:
	var dough := Color("#d9a066")
	var line := Color("#7a4a22")
	var side := Color("#a8703a")
	for y in N:
		for x in N:
			if not _cut(x, y, 2):
				continue
			var c := dough
			if _edge(x, y, 2):
				c = line
			elif y >= N - 3:
				c = side
			img.set_pixel(x, y, c)
	for p in [Vector2i(1, 6), Vector2i(14, 9), Vector2i(6, 1), Vector2i(12, 12)]:
		img.set_pixelv(p, Color("#b98048"))
	var w := 12
	var h := 10
	for y in h:
		for x in w:
			if mini(x, w - 1 - x) + mini(y, h - 1 - y) < 2:
				continue
			var c := col
			if y == 0:
				c = col.lightened(0.3)
			elif y == h - 1 or x == w - 1:
				c = col.darkened(0.15)
			img.set_pixel(2 + x, 2 + y, c)
	for p in [Vector2i(4, 12), Vector2i(10, 12), Vector2i(10, 13)]:
		img.set_pixelv(p, col.darkened(0.15))
	var sprinkles := [
		[Vector2i(2, 7), Vector2i(2, 8), Color("#6baed6")],
		[Vector2i(12, 4), Vector2i(12, 5), Color("#f5c84c")],
		[Vector2i(5, 11), Vector2i(6, 11), Color("#e89ab8")],
		[Vector2i(13, 9), Vector2i(13, 10), Color("#fffaf0")],
	]
	for s in sprinkles:
		img.set_pixelv(s[0], s[2])
		img.set_pixelv(s[1], s[2])


## 果凍：半透明、下半顏色較深、上方一道反光和幾顆小氣泡
static func _jelly(img: Image, col: Color) -> void:
	var line := col.darkened(0.3)
	line.a = 0.95
	var body := col
	body.a = 0.74
	var low := col.darkened(0.18)
	low.a = 0.86
	var side := col.darkened(0.32)
	side.a = 0.92
	for y in N:
		for x in N:
			if not _cut(x, y, 3):
				continue
			var c := body
			if _edge(x, y, 3):
				c = line
			elif y >= N - 3:
				c = side
			elif y >= 9:
				c = low
			img.set_pixel(x, y, c)
	var gloss := col.lerp(Color.WHITE, 0.65)
	gloss.a = 0.9
	for p in [Vector2i(3, 2), Vector2i(4, 2), Vector2i(5, 2), Vector2i(6, 2), Vector2i(2, 3), Vector2i(3, 3), Vector2i(2, 4)]:
		img.set_pixelv(p, gloss)
	var bubble := col.lerp(Color.WHITE, 0.75)
	for p in [Vector2i(12, 3), Vector2i(13, 5), Vector2i(3, 11), Vector2i(12, 10)]:
		img.set_pixelv(p, bubble)


## 冰塊：淡色外殼凍著原本顏色的方塊，左上亮面、右側裂紋、下緣霜花
static func _ice(img: Image, col: Color) -> void:
	var shell := col.lerp(Color("#eaf6ff"), 0.55)
	var line := Color("#5f93bd")
	var side := Color("#9cc8e8")
	for y in N:
		for x in N:
			if not _cut(x, y, 1):
				continue
			var c := shell
			if _edge(x, y, 1):
				c = line
			elif y >= N - 3:
				c = side
			else:
				var cx := x - 3
				var cy := y - 3
				if cx >= 0 and cx <= 9 and cy >= 0 and cy <= 8 and mini(cx, 9 - cx) + mini(cy, 8 - cy) >= 1:
					c = col.darkened(0.12) if cx == 9 or cy == 8 else col
				if x + y <= 8:
					c = c.lerp(Color.WHITE, 0.3)
			img.set_pixel(x, y, c)
	for p in [Vector2i(13, 3), Vector2i(12, 4), Vector2i(13, 5), Vector2i(12, 6)]:
		img.set_pixelv(p, Color(1, 1, 1, 0.9))
	for x in range(2, N - 2):
		if x % 3 == 1:
			img.set_pixel(x, 12, Color.WHITE)
		elif x % 3 == 2:
			img.set_pixel(x, 13, Color("#eaf6ff"))


## 寶石：八角形，四面切面上亮下暗、中間桌面，右上一顆閃光（另外會閃）
static func _gem(img: Image, col: Color) -> void:
	var line := col.darkened(0.5).lerp(INK, 0.25)
	for y in N:
		for x in N:
			if not _cut(x, y, 4):
				continue
			var c: Color
			var tx := x - 4
			var ty := y - 4
			if _edge(x, y, 4):
				c = line
			elif tx >= 0 and tx <= 7 and ty >= 0 and ty <= 7 and mini(tx, 7 - tx) + mini(ty, 7 - ty) >= 2:
				c = col.lightened(0.16)
			elif x == y or x + y == N - 1:
				c = col.darkened(0.38)   # 四角的切面稜線
			else:
				var m := mini(mini(x, N - 1 - x), mini(y, N - 1 - y))
				if y == m:
					c = col.lightened(0.45)
				elif x == m:
					c = col.lightened(0.2)
				elif N - 1 - x == m:
					c = col.darkened(0.15)
				else:
					c = col.darkened(0.32)
			img.set_pixel(x, y, c)
	img.set_pixelv(Vector2i(12, 3), Color.WHITE)


## 箭頭的格子（方塊座標）：朝右的圖旋轉到 d（0 上、1 右、2 下、3 左），放在方塊本體正中（底部厚邊不算）
static func _arrow_cells(d: int) -> Array:
	var out := []
	for y in 8:
		for x in 8:
			if String(ARROW[y])[x] != "#":
				continue
			var p := Vector2i(x, y)
			match d:
				0:
					p = Vector2i(y, 7 - x)
				2:
					p = Vector2i(7 - y, x)
				3:
					p = Vector2i(7 - x, y)
			out.append(p + Vector2i(4, 3))
	return out


# ================= 特殊方塊標記 =================

static func _grid(ci: CanvasItem, rows: Array, origin: Vector2, px: float, pal: Dictionary) -> void:
	for y in rows.size():
		var row := String(rows[y])
		for x in row.length():
			var ch := row[x]
			if pal.has(ch):
				ci.draw_rect(Rect2(origin + Vector2(x, y) * px, Vector2(px, px)), pal[ch])


static func draw_badge(ci: CanvasItem, r: Rect2, b: ABoard, i: int, pal: Array[Color]) -> void:
	var k := b.kind[i]
	var sn := snap(r)
	var q: Rect2 = sn[0]
	var px: float = sn[1]
	var o := q.position
	var gold := Color("#f5c84c")
	match k:
		ABoard.Kind.LOCK:
			if b.is_locked(i):
				# 鎖住：整塊蓋一層暗色（同樣切角）
				var dim := Color(0.2, 0.13, 0.05, 0.42)
				ci.draw_rect(Rect2(o + Vector2(px, 0), Vector2(q.size.x - px * 2, q.size.y)), dim)
				ci.draw_rect(Rect2(o + Vector2(0, px), Vector2(px, q.size.y - px * 2)), dim)
				ci.draw_rect(Rect2(o + Vector2(q.size.x - px, px), Vector2(px, q.size.y - px * 2)), dim)
			_grid(ci, LOCK, o + Vector2(9, -2) * px, px, {"K": INK, "Y": gold})
		ABoard.Kind.KEY:
			_grid(ci, KEY, o + Vector2(8, -1) * px, px, {"K": INK, "Y": gold})
		ABoard.Kind.QUESTION:
			if b.is_hidden(i):
				_grid(ci, QUESTION, o + Vector2(6, 4) * px + Vector2(0, px), px, {"W": Color(0.35, 0.25, 0.15, 0.5)})
				_grid(ci, QUESTION, o + Vector2(6, 4) * px, px, {"W": Color(1, 1, 1, 0.92)})
		ABoard.Kind.ROTATOR:
			_grid(ci, ROTATOR, o + Vector2(8, -2) * px, px, {"K": INK, "W": Color("#fffaf0")})
		ABoard.Kind.RAINBOW:
			draw_rainbow(ci, r)
		ABoard.Kind.BOMB:
			var left := b.fuse_left(i)
			var body := Color("#c8402e") if left <= 2 else Color("#2e2620")
			var txt := str(clampi(left, 0, 99))
			var wide := txt.length() > 1
			var bo := o + Vector2(-4 if wide else -3, -5) * px
			_grid(ci, BOMB_WIDE if wide else BOMB, bo, px, {"K": INK, "B": body, "S": Color("#ffcf4a")})
			for n in txt.length():
				_grid(ci, DIGITS[int(txt[n])], bo + Vector2((2 if wide else 3) + n * 4, 4) * px, px, {"#": Color.WHITE})
		ABoard.Kind.CHAMELEON:
			var nxt := (b.current_color(i) + 1) % b.num_colors
			var col2: Color = pal[nxt % pal.size()] if not pal.is_empty() else Color.WHITE
			_grid(ci, DROP, o + Vector2(10, -1) * px, px, {"K": INK, "C": col2})


## 彩虹方塊：箭頭下方一排五色（每色兩格寬、兩格高）
static func draw_rainbow(ci: CanvasItem, r: Rect2) -> void:
	var sn := snap(r)
	var q: Rect2 = sn[0]
	var px: float = sn[1]
	for c in RAINBOW.size():
		ci.draw_rect(Rect2(q.position + Vector2(3 + c * 2, 11) * px, Vector2(2, 2) * px), RAINBOW[c])


## 色弱友善標記：8 種 5×5 極簡像素符號（畫在方塊左下角，避開箭頭與右上角徽章）
const CB_MARKS := [
	[".###.", "#####", "#####", "#####", ".###."],  # 0 實心圓點
	["..#..", "..#..", "#####", "..#..", "..#.."],  # 1 十字
	["..#..", ".###.", "#####", ".###.", "..#.."],  # 2 菱形
	["..#..", ".###.", ".###.", "#####", "....."],  # 3 三角
	[".....", "#####", ".....", "#####", "....."],  # 4 雙橫條
	["#...#", "#...#", ".....", "#...#", "#...#"],  # 5 四角點
	["#####", "#...#", "#...#", "#...#", "#####"],  # 6 空心框
	["....#", "...#.", "..#..", ".#...", "#...."],  # 7 斜線
]


static func draw_cb_mark(ci: CanvasItem, r: Rect2, col: Color, color_idx: int) -> void:
	if color_idx < 0:
		return
	var sn := snap(r)
	var q: Rect2 = sn[0]
	var px: float = sn[1]
	var pat: Array = CB_MARKS[posmod(color_idx, CB_MARKS.size())]
	var ink := Color("#4a3420") if col.get_luminance() > 0.6 else Color("#fffaf0")
	var shade := col.darkened(0.35)
	var origin := q.position + Vector2(2, 10) * px
	_grid(ci, pat, origin + Vector2(0, px), px, {"#": shade})
	_grid(ci, pat, origin, px, {"#": ink})


# ================= 工具盤與暫存區 =================

## 工具盤：像素木框（九宮格貼圖，和主頁按鈕同一套）＋內盤（依造型花紋）
static func draw_tray(ci: CanvasItem, inner: Rect2, tc: Array, style: String) -> void:
	_filter(ci)
	var U := PixelUi.U
	var outer := inner.grow(18)
	ci.draw_rect(Rect2(outer.position + Vector2(U * 2, U * 3), outer.size - Vector2(U * 4, U * 2)), Color(0.3, 0.18, 0.06, 0.22))
	ci.draw_style_box(PixelUi.box(tc[0], "wood" if style in ["tray_wood", "tray_deck", "tray_felt", ""] else "plain", 2), outer)
	var bed_kind := "plain"
	match style:
		"tray_wood", "tray_deck":
			bed_kind = "wood"
		"tray_felt", "tray_marble":
			bed_kind = "paper"
	var bed := inner.grow(6)
	ci.draw_style_box(PixelUi.box(tc[2], bed_kind, 0), bed)
	_pattern(ci, bed.grow(-U * 2), style, U)


static func _pattern(ci: CanvasItem, r: Rect2, style: String, u: int) -> void:
	match style:
		"tray_lake":   # 小水波
			for k in 7:
				var c := (r.position + Vector2(fmod(k * 137.0, r.size.x - 30), fmod(k * 89.0, r.size.y - 10))).snapped(Vector2(u, u))
				ci.draw_rect(Rect2(c, Vector2(u * 2, u)), Color(1, 1, 1, 0.4))
				ci.draw_rect(Rect2(c + Vector2(u * 2, -u), Vector2(u * 3, u)), Color(1, 1, 1, 0.4))
				ci.draw_rect(Rect2(c + Vector2(u * 5, 0), Vector2(u * 2, u)), Color(1, 1, 1, 0.4))
		"tray_snow":   # 雪點＋上緣積雪
			for k in 14:
				var c := (r.position + Vector2(fmod(k * 113.0, r.size.x - 6), fmod(k * 71.0, r.size.y - 6))).snapped(Vector2(u, u))
				ci.draw_rect(Rect2(c, Vector2(u * 2, u * 2)), Color(1, 1, 1, 0.95))
			ci.draw_rect(Rect2(r.position + Vector2(-u * 4, -u * 6), Vector2(r.size.x + u * 8, u * 3)), Color("#ffffff"))
		"tray_candy":  # 斜條紋（一階一階）
			for k in 10:
				var x0 := r.position.x + r.size.x * k / 10.0
				var steps := int(r.size.y / (u * 2))
				for s in steps:
					var p := Vector2(x0 + s * u, r.position.y + s * u * 2).snapped(Vector2(u, u))
					if p.x + u * 2 <= r.end.x:
						ci.draw_rect(Rect2(p, Vector2(u * 2, u * 2)), Color(1, 1, 1, 0.22))
		"tray_deck":   # 甲板的釘子
			var n := 6
			for k in n:
				var y := r.position.y + r.size.y * (k + 0.5) / n
				for x in [r.position.x + u * 2, r.end.x - u * 4]:
					ci.draw_rect(Rect2(Vector2(x, y).snapped(Vector2(u, u)), Vector2(u * 2, u * 2)), Color("#c9a227"))


## 托盤上閃一下的小帳篷（2026-12-06 露營感：湊滿 3 個同色時變成帳篷，呼應「它們一起去露營」）
const TENT := [
	"....A....",
	"...AAA...",
	"..AAAAA..",
	".AAABAAA.",
	"AAABBBAAA",
	"AAABBBAAA",
]


static func draw_tent(ci: CanvasItem, r: Rect2, body: Color, door: Color) -> void:
	_filter(ci)
	var px := maxf(2.0, floorf(minf(r.size.x / 15.0, r.size.y / 11.0)))
	var sz := Vector2(9, 6) * px
	var origin := (r.position + (r.size - sz) / 2.0 + Vector2(0, px)).floor()
	ci.draw_rect(Rect2(origin + Vector2(-px, 6 * px), Vector2(11 * px, px)), Color(body, body.a * 0.5))  # 地面
	_grid(ci, TENT, origin, px, {"A": body, "B": door})


## 盤面格點：小方點
static func draw_dot(ci: CanvasItem, c: Vector2, col: Color) -> void:
	var u := PixelUi.U
	ci.draw_rect(Rect2((c - Vector2(u, u)).floor(), Vector2(u * 2, u * 2)), col)


## 暫存區的一格：像素凹槽；警告（快滿）或加購的格子整格染色
static func draw_slot(ci: CanvasItem, r: Rect2, fill: Color, border: Color, tint: bool) -> void:
	_filter(ci)
	var face := fill.lerp(border, 0.4) if tint else fill
	ci.draw_style_box(PixelUi.box(face, "plain", 0, true), r)
	# 凹槽：上緣一道陰影
	var U := PixelUi.U
	ci.draw_rect(Rect2(r.position + Vector2(U * 2, U), Vector2(r.size.x - U * 4, U)), face.darkened(0.18))
