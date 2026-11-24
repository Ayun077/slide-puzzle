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

const TENT := [
	"..........T.........",
	".........OOo........",
	"........OOOoo.......",
	".......OOOOdoo......",
	"......OOOOddooo.....",
	".....OOOOddddooo....",
	"....OOOOOddddoooo...",
	"...OOOOOOdddddooooo.",
	"..OOOOOOOdddddoooooo",
	".OOOOOOOOddddddooooo",
	"T..................T",
]

const MAILBOX := [
	".XXXX..",
	"XXXXXX.",
	"XxxxXXZ",
	"XXXXXXZ",
	"XXXXXXZ",
	"xxxxxx.",
	"..TT...",
	"..TT...",
	"..Tt...",
	"..Tt...",
	".TTtt..",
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
	"mailbox": MAILBOX, "logs": LOGS, "campfire": CAMPFIRE, "flame": FLAME}


static func rows(name: String) -> Array:
	return SPRITES[name]


static func size_of(name: String) -> Vector2i:
	var rs := rows(name)
	return Vector2i(String(rs[0]).length(), rs.size())


## 貼到 Image 上（左上角 x, y）；outline 不透明時圖案外圍自動描一圈；recolor 可以把某個代號換成別的顏色
static func blit(img: Image, name: String, x: int, y: int, flip: bool = false, outline: Color = Color(0, 0, 0, 0), recolor: Dictionary = {}) -> void:
	var rs := rows(name)
	var h := rs.size()
	var w := String(rs[0]).length()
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
				var col: Color = recolor[ch] if recolor.has(ch) else Color(String(PALETTE[ch]))
				img.set_pixel(px, py, col)
			elif outline.a > 0.0 and (solid.call(cx - 1, cy) or solid.call(cx + 1, cy) or solid.call(cx, cy - 1) or solid.call(cx, cy + 1)):
				img.set_pixel(px, py, outline)


## 直接畫在畫布上（會動的東西，例如火焰）：左上角 pos、一顆像素 px
static func draw(ci: CanvasItem, name: String, pos: Vector2, px: float, flip: bool = false) -> void:
	var rs := rows(name)
	var w := String(rs[0]).length()
	for y in rs.size():
		var row := String(rs[y])
		for x in w:
			var ch := row[w - 1 - x if flip else x]
			if ch == ".":
				continue
			ci.draw_rect(Rect2(pos.x + x * px, pos.y + y * px, px, px), Color(String(PALETTE[ch])))
