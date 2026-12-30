extends RefCounted
## 場景用的手點像素圖（2026-11-24）：每個字元是一顆像素，"." 是透明。
## blit 貼到 Image 上時可以換色（recolor）、自動描外框（outline）。

const PALETTE := {
	"W": "#fffaf0",  # 雲
	"n": "#f6d9bf",
	"L": "#7cbc4e",  # 棕櫚葉
	"l": "#4e8c38",
	"T": "#a8763f",  # 樹幹、木頭
	"t": "#7d5530",
	"N": "#6e4529",  # 椰子
	"C": "#6aa84f",  # 仙人掌
	"c": "#9ad26f",
	"D": "#3f7a3a",
	"G": "#5baa5a",  # 樹葉（跟著主題換色）
	"g": "#3f8a44",
	"H": "#86c96e",
	"R": "#e5484d",  # 蘋果、火焰紅
	"O": "#e8803a",  # 帳篷
	"o": "#c0612a",
	"d": "#5a3b22",
	"P": "#f39a4c",  # 帳篷亮面
	"Q": "#fde2a6",  # 帳篷滾邊、條紋、門簾
	"q": "#e0a36a",
	"K": "#3a2414",  # 帳篷裡面
	"B": "#e8dcc0",  # 營繩
	"X": "#e5484d",  # 信箱
	"x": "#b8363b",
	"Z": "#f5c84c",
	"E": "#ecc48e",  # 木頭切面
	"e": "#c99a5c",
	"S": "#a3a9b3",  # 石頭
	"s": "#7c828c",
	"Y": "#ffe066",  # 火焰
	"F": "#f5a03a",
}

const CLOUD := [
	"......WWWW........",
	"....WWWWWWW.WWW...",
	"..WWWWWWWWWWWWWWW.",
	".WWWWWWWWWWWWWWWWW",
	".nnnnnnnnnnnnnnnn.",
]

const CACTUS := [
	"....c....",
	"...cCD...",
	"...CCD...",
	".c.CCD...",
	".C.CCD.c.",
	".CcCCD.CD",
	".CCCCD.CD",
	"...CCDCCD",
	"...CCDDD.",
	"...CCD...",
	"...CCD...",
	"...CCD...",
	"...CCD...",
	"..CCCDD..",
]

const PALM := [
	".....LLL.LLL.....",
	"...LLLLLLLLLLL...",
	".LLLllLLLLLllLLL.",
	"LLl...lLTLl...lLL",
	"Ll...lLNTNLl...lL",
	"L....L..T..L....L",
	".....l..T..l.....",
	"........Tt.......",
	"........tt.......",
	"........Tt.......",
	"........Tt.......",
	"........tt.......",
	"........Tt.......",
	".......Tt........",
	".......tt........",
	".......Tt........",
	".......Tt........",
	".......tt........",
	".......Tt........",
	".......Tt........",
	".......tt........",
	".......Tt........",
	".......Tt........",
]

const TREE := [
	"......GGGGG.......",
	"....GGHHGGGGG.....",
	"...GHHHGGGGGGG....",
	"..GGHHGGGGRGGGG...",
	"..GGGGGGGGGGGGGg..",
	".GGGRGGGGGGGGGGgg.",
	".GGGGGGGGGGGRGGgg.",
	".gGGGGGGGGGGGGggg.",
	"..gGGGGRGGGGGgggg.",
	"..ggGGGGGGGGgggg..",
	"...gggGGGGggggg...",
	"....ggggTTgggg....",
	"........Tt........",
	"........Tt........",
	".......TTt........",
	".......TTtt.......",
	"......TTTtt.......",
]

## 帳篷（2026-11-24 重畫：左亮右暗兩面、門口捲起的門簾、條紋、營繩和營釘、頂上小旗）
const TENT := [
	"...........tRRR........",
	"...........tRR.........",
	"...........t...........",
	"...........Q...........",
	"..........QOd..........",
	".........QPOod.........",
	"........QPPOood........",
	".......QPPPKoood.......",
	"......QPPPPKQoood......",
	"....BQPPPPKKKQqoodB....",
	"...BQQQQQQKKKQqqqqdB...",
	"..BQPPPPPKKKKKQqooodB..",
	".BQPPPPPPKKKKKQqoooodB.",
	"BQPPPPPPKKKKKKKQqoooodB",
	"T.....................T",
]

const LOGS := [
	"....TTTTTTTTEe..",
	"....ttttttttEe..",
	"TTTTTTEeTTTTTTEe",
	"ttttttEettttttEe",
]

const CAMPFIRE := [
	"...T....T...",
	"....TTTT....",
	".SS.TttT.SS.",
	"SSsSSSSSSsSS",
]

const FLAME := [
	"...Y....",
	"..YFY...",
	"..YFFY..",
	".YFRFY..",
	".YFRRFY.",
	"YFRRRFY.",
]

const SPRITES := {"cloud": CLOUD, "cactus": CACTUS, "palm": PALM, "tree": TREE, "tent": TENT,
	"logs": LOGS, "campfire": CAMPFIRE, "flame": FLAME}


const Deco = preload("res://scripts/ui/pixel_deco.gd")


static func rows(name: String) -> Array:
	if SPRITES.has(name):
		return SPRITES[name]
	return Deco.rows(name)


static func size_of(name: String) -> Vector2i:
	var rs := rows(name)
	return Vector2i(String(rs[0]).length(), rs.size())


## 代號 → 顏色：先看換色、再看這張圖自己的調色盤、最後用共用的 PALETTE
static func color_of(name: String, ch: String, recolor: Dictionary = {}) -> Color:
	if recolor.has(ch):
		return recolor[ch]
	var dp := Deco.pal(name)
	if dp.has(ch):
		return Color(String(dp[ch]))
	return Color(String(PALETTE.get(ch, "#ff00ff")))


## 貼到 Image 上（左上角 x, y）；outline 不透明時圖案外圍自動描一圈；recolor 可以把某個代號換成別的顏色
static var _stamps := {}


static func blit(img: Image, name: String, x: int, y: int, flip: bool = false, outline: Color = Color(0, 0, 0, 0), recolor: Dictionary = {}) -> void:
	if img.get_format() == Image.FORMAT_RGBA8:
		var key := "%s|%s|%s|%s" % [name, flip, outline.to_rgba32(), recolor]
		if not _stamps.has(key):  # 同一張圖只逐點畫一次，之後整塊貼上
			var sz := size_of(name) + Vector2i(2, 2)
			var st := Image.create(sz.x, sz.y, false, Image.FORMAT_RGBA8)
			_blit_slow(st, name, 1, 1, flip, outline, recolor)
			var data := st.get_data()
			for i in range(3, data.size(), 4):
				if data[i] != 0 and data[i] != 255:  # 有半透明的照舊逐點畫
					st = null
					break
			_stamps[key] = st
		var stamp: Image = _stamps[key]
		if stamp:
			img.blend_rect(stamp, Rect2i(Vector2i.ZERO, stamp.get_size()), Vector2i(x - 1, y - 1))
			return
	_blit_slow(img, name, x, y, flip, outline, recolor)


static func _blit_slow(img: Image, name: String, x: int, y: int, flip: bool, outline: Color, recolor: Dictionary) -> void:
	var rs := rows(name)
	var h := rs.size()
	var w := String(rs[0]).length()
	var cols := {}
	var solid := func(cx: int, cy: int) -> bool:
		if cx < 0 or cy < 0 or cx >= w or cy >= h:
			return false
		return String(rs[cy])[w - 1 - cx if flip else cx] != "."
	for cy in range(-1, h + 1):
		for cx in range(-1, w + 1):
			var px := x + cx
			var py := y + cy
			if px < 0 or py < 0 or px >= img.get_width() or py >= img.get_height():
				continue
			if solid.call(cx, cy):
				var ch := String(rs[cy])[w - 1 - cx if flip else cx]
				if not cols.has(ch):
					cols[ch] = color_of(name, ch, recolor)
				var col: Color = cols[ch]
				if col.a < 1.0:
					col = img.get_pixel(px, py).lerp(Color(col, 1.0), col.a)
				img.set_pixel(px, py, col)
			elif outline.a > 0.0 and (solid.call(cx - 1, cy) or solid.call(cx + 1, cy) or solid.call(cx, cy - 1) or solid.call(cx, cy + 1)):
				img.set_pixel(px, py, outline)


## 以「腳底中間」(fx, fy) 貼上去（fy 是圖最下面一排的下一格）
static func put(img: Image, name: String, fx: int, fy: int, flip: bool = false, outline: Color = Color(0, 0, 0, 0), recolor: Dictionary = {}) -> void:
	var sz := size_of(name)
	blit(img, name, fx - (sz.x >> 1), fy - sz.y, flip, outline, recolor)


## 直接畫在畫布上（會動的東西）：左上角 pos、一顆像素 px；outline 不透明時描外框
static func draw(ci: CanvasItem, name: String, pos: Vector2, px: float, flip: bool = false, recolor: Dictionary = {}, outline: Color = Color(0, 0, 0, 0)) -> void:
	var rs := rows(name)
	var w := String(rs[0]).length()
	var h := rs.size()
	var cols := {}
	if outline.a > 0.0:
		for y in h:
			var row := String(rs[y])
			for x in w:
				if row[w - 1 - x if flip else x] == ".":
					continue
				for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
					var nx := x + d.x
					var ny := y + d.y
					if nx < 0 or ny < 0 or nx >= w or ny >= h or String(rs[ny])[w - 1 - nx if flip else nx] == ".":
						ci.draw_rect(Rect2(pos.x + nx * px, pos.y + ny * px, px, px), outline)
	for y in h:
		var row := String(rs[y])
		for x in w:
			var ch := row[w - 1 - x if flip else x]
			if ch == ".":
				continue
			if not cols.has(ch):
				cols[ch] = color_of(name, ch, recolor)
			ci.draw_rect(Rect2(pos.x + x * px, pos.y + y * px, px, px), cols[ch])


## 以「腳底中間」畫在畫布上（世界座標 foot），會對齊像素格子
static func draw_at(ci: CanvasItem, name: String, foot: Vector2, px: float, flip: bool = false, recolor: Dictionary = {}, outline: Color = Color(0, 0, 0, 0)) -> void:
	var sz := size_of(name)
	var gx := roundi(foot.x / px) - (sz.x >> 1)
	var gy := roundi(foot.y / px) - sz.y
	draw(ci, name, Vector2(gx * px, gy * px), px, flip, recolor, outline)
