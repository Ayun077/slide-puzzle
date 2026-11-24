extends RefCounted
## 手點的像素人物（2026-11-24 像素風樣本）：每個字元是一顆像素，"." 是透明。
## draw(ci, name, foot, px, face)：foot = 腳底中心，px = 一顆像素的大小，face = 1 朝右 / -1 朝左（左右翻轉）

const PALETTE := {
	"K": "#3a2414",  # 外框
	"W": "#fffaf0",  # 毛球、眼睛亮點
	"w": "#fffaf0",
	"R": "#e5484d",  # 毛線帽
	"r": "#b8363b",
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
}

const BOY := [
	"........KKKK........",
	".......KWWWWK.......",
	".......KWWWWK.......",
	".....KKKRRRRKKK.....",
	"....KRRRRRRRRRRK....",
	"...KRRRRRRRRRRRRK...",
	"..KRRRRRRRRRRRRRRK..",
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
	".KYyKYBBBBBBBBYKyYK.",
	".KYyKYBBUBBUBBYKyYK.",
	".KSSKBBBBBBBBBBKSSK.",
	"..KKKBBBbBBbBBBKKK..",
	"....KBBBBBBBBBBK....",
	"....KBBBBKKBBBbK....",
	"....KBBBBKKBBBbK....",
	"...KOOOOOKKOOOOOK...",
	"...KKKKKK..KKKKKK...",
]

const SPRITES := {"boy": BOY}


static func draw(ci: CanvasItem, name: String, foot: Vector2, px: float, face: float = 1.0) -> void:
	var rows: Array = SPRITES[name]
	var h := rows.size()
	var w := String(rows[0]).length()
	var x0 := foot.x - w * px * 0.5
	var y0 := foot.y - h * px
	for y in h:
		var row := String(rows[y])
		for x in w:
			var ch := row[x if face > 0 else w - 1 - x]
			if ch == ".":
				continue
			ci.draw_rect(Rect2(x0 + x * px, y0 + y * px, px, px), Color(String(PALETTE[ch])))
