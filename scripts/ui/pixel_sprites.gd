extends RefCounted
## 手點的像素圖（2026-11-24 像素風樣本）：每個字元是一顆像素，"." 是透明。

const PALETTE := {
	"K": "#3a2414",  # 人物外框
	"W": "#fffaf0",  # 毛球、眼睛亮點、雲
	"w": "#fffaf0",
	"n": "#f6d9bf",  # 雲的暗面
	"R": "#e5484d",  # 毛線帽
	"r": "#b8363b",
	"Q": "#f58a83",
	"H": "#6b4428",  # 頭髮
	"S": "#f6d3b3",  # 皮膚
	"s": "#e2b48f",
	"P": "#f2a0a0",  # 腮紅
	"E": "#2b1a10",  # 眼睛
	"Y": "#f5c84c",  # 上衣
	"y": "#d9a92f",
	"B": "#3b6aa0",  # 吊帶褲
	"b": "#2c5080",
	"U": "#ffe27a",  # 釦子
	"G": "#4fa89b",  # 圍巾
	"g": "#3a8277",
	"O": "#6b4428",  # 鞋子
	"L": "#7cbc4e",  # 棕櫚葉
	"l": "#4e8c38",
	"T": "#a8763f",  # 樹幹
	"t": "#7d5530",
	"N": "#6e4529",  # 椰子
	"C": "#6aa84f",  # 仙人掌
	"c": "#9ad26f",
	"D": "#3f7a3a",
}

## 男生：站姿（走路時和 BOY_STEP 交替）
const BOY := [
	"........KKKK........",
	".......KWWWWK.......",
	".......KWWWWK.......",
	".....KKKRRRRKKK.....",
	"....KRQQRRRRRRrK....",
	"...KRQRRRRRRRRRrK...",
	"..KRQRRRRRRRRRRRrK..",
	"..KrRrRrRrRrRrRrrK..",
	"..KrrrrrrrrrrrrrrK..",
	"..KHHHHSHSSSSSSHHK..",
	".KHHSSSSSSSSSSSSHHK.",
	".KHSSKKSSSSSSKKSSHK.",
	".KSSSEwSSSSSSEwSSsK.",
	".KSSSEESSSSSSEESSsK.",
	".KSSPPSSSSSSSSPPSsK.",
	".KSSSSSSSKKSSSSSSsK.",
	"..KSSSSSSSSSSSSSsK..",
	"...KKSSSSSSSSSSKK...",
	"...KGGGGGGGGGGGgK...",
	"..KYYGGGGGGGGGGYYK..",
	".KYyKYBYYYYYYBYKyYK.",
	".KYyKYBBBBBBBbYKyYK.",
	".KYyKYBBUBBUBbYKyYK.",
	".KSSKBBBBBBBBBbKSSK.",
	"..KKKBBBbBBbBBBKKK..",
	"....KBBBBBBBBBbK....",
	"....KBBBBKKBBBbK....",
	"....KBBBBKKBBBbK....",
	"...KOOOOOKKOOOOOK...",
	"...KKKKKK..KKKKKK...",
]

const BOY_STEP_LEGS := [
	"....KBBBBKKBBBbK....",
	"...KBBBBK..KBBBbK...",
	"..KOOOOOK..KOOOOOK..",
	"..KKKKKKK..KKKKKKK..",
]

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

const SPRITES := {"boy": BOY, "cloud": CLOUD, "cactus": CACTUS, "palm": PALM}


static func rows(name: String, step: bool = false) -> Array:
	var r: Array = SPRITES[name]
	if name == "boy" and step:
		r = r.slice(0, r.size() - BOY_STEP_LEGS.size()) + BOY_STEP_LEGS
	return r


## 畫在畫布上：foot = 腳底中心，px = 一顆像素的大小，face = 1 朝右 / -1 朝左（左右翻轉）
static func draw(ci: CanvasItem, name: String, foot: Vector2, px: float, face: float = 1.0, step: bool = false) -> void:
	var rs := rows(name, step)
	var h := rs.size()
	var w := String(rs[0]).length()
	var x0 := foot.x - w * px * 0.5
	var y0 := foot.y - h * px
	for y in h:
		var row := String(rs[y])
		for x in w:
			var ch := row[x if face > 0 else w - 1 - x]
			if ch == ".":
				continue
			ci.draw_rect(Rect2(x0 + x * px, y0 + y * px, px, px), Color(String(PALETTE[ch])))


## 貼到 Image 上（左上角 x, y）；outline 不透明時，圖案外圍自動描一圈
static func blit(img: Image, name: String, x: int, y: int, flip: bool = false, outline: Color = Color(0, 0, 0, 0)) -> void:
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
				img.set_pixel(px, py, Color(String(PALETTE[ch])))
			elif outline.a > 0.0 and (solid.call(cx - 1, cy) or solid.call(cx + 1, cy) or solid.call(cx, cy - 1) or solid.call(cx, cy + 1)):
				img.set_pixel(px, py, outline)
