extends RefCounted
## 森林探險的遺物小圖（2026-12-16 山路地圖）：12×12 的像素畫，外圍自動描深色邊。
## 用法：RelicArt.view(id, 像素邊長) → Control

const INK := Color("#3a2414")
const ART := {
	"stick": {"pal": {"W": "#c98a45", "K": "#6e4529", "R": "#e5484d"}, "rows": [
		".........KK.", "........KWWK", ".......KWWK.", ".......RRK..", "......RRK...", ".....KWK....",
		"....KWK.....", "...KWK......", "..KWK.......", ".KWK........", "KWK.........", ".K..........",
	]},
	"compass": {"pal": {"Y": "#c9962a", "W": "#fffaf0", "R": "#e5484d", "B": "#5b7fb0"}, "rows": [
		"....YYYY....", "..YYWWWWYY..", ".YWWWWWWWWY.", ".YWWWWWRRWY.", "YWWWWWRRWWWY", "YWWWWRRWWWWY",
		"YWWWWBBWWWWY", "YWWWBBWWWWWY", ".YWBBWWWWWY.", ".YWWWWWWWWY.", "..YYWWWWYY..", "....YYYY....",
	]},
	"clover": {"pal": {"G": "#4f9e48", "L": "#8fd06a", "D": "#2f6f38"}, "rows": [
		"..GGG..GGG..", ".GLLGGGGLLG.", ".GLLGGGGLLG.", ".GGGGGGGGGG.", "..GGGDDGGG..", "...GDDDDG...",
		"..GGGDDGGG..", ".GGGGGGGGGG.", ".GLLGDDGLLG.", ".GLLGDDGLLG.", "..GGG.DDGG..", "......DD....",
	]},
	"thermos": {"pal": {"S": "#a0a8b3", "B": "#3b7fc4", "L": "#7fb6e6", "K": "#3a2414"}, "rows": [
		"....SSSS....", "...SSSSSS...", "...SSSSSS...", "...KKKKKK...", "..BLLBBBBB..", "..BLLBBBBBK.",
		"..BLLBBBB.K.", "..BLLBBBB.K.", "..BLLBBBBBK.", "..BLLBBBBB..", "..BBBBBBBB..", "..KKKKKKKK..",
	]},
	"pouch": {"pal": {"O": "#b5733a", "L": "#d99a5e", "Y": "#f5c84c", "K": "#6e4529"}, "rows": [
		"...KK..KK...", "...KOKKOK...", "....KOOK....", "...YYYYYY...", "....KOOK....", "...OLLOOO...",
		"..OLLOOOOO..", ".OLLOOOOOOO.", ".OLLOOKKOOO.", ".OOOOOKKOOO.", ".OOOOOOOOOO.", "..KKKKKKKK..",
	]},
	"rope": {"pal": {"W": "#e0b878", "K": "#a8763f", "S": "#a0a8b3"}, "rows": [
		"...WWWWWW...", "..WKWKWKWW..", ".WWW....WKW.", ".WKW....WWW.", ".WWWWWWWWKW.", ".WKWKWKWKWW.",
		".WWWWWWWWKW.", "..WKWKWKWW..", "...WWWWWW...", "......WK....", ".....SSS....", "......SS....",
	]},
	"map": {"pal": {"W": "#f3e3c3", "D": "#d8c29a", "R": "#e5484d", "G": "#5baa5a", "B": "#6baed6"}, "rows": [
		"............", "WWW..DDD..WW", "WWWWDDDDWWWW", "WGGWDDDDWWRR", "WGGWDRDDWWRR", "WWWWRDDRWRWW",
		"WWRRDDDDRWWW", "WRWWDDDDWWWW", "WWWWDBBDWWWW", "WWWWDDBBBWWW", "..WWWDDDWWW.", "....W...W...",
	]},
	"prism": {"pal": {"W": "#f4f8fc", "L": "#bfe3f5", "R": "#e5484d", "Y": "#f5c84c", "B": "#3b7fc4"}, "rows": [
		".....WW.....", ".....WW.....", "....WLLW....", "....WLLW....", "...WLLLLW...", "...WLLLLWRR.",
		"..WLLLLLLWRR", "..WLLLLLLWYY", ".WLLLLLLLLWY", ".WLLLLLLLLWB", "WWWWWWWWWWWB", "............",
	]},
	"hourglass": {"pal": {"K": "#8b5a3c", "W": "#dff1f8", "Y": "#f5c84c"}, "rows": [
		".KKKKKKKKKK.", ".KKKKKKKKKK.", "..WWWWWWWW..", "..WYYYYYYW..", "...WYYYYW...", "....WYYW....",
		"....WWYW....", "...WWYWWW...", "..WWWYWWWW..", "..WYYYYYYW..", ".KKKKKKKKKK.", ".KKKKKKKKKK.",
	]},
	"scope": {"pal": {"B": "#8b5a3c", "Y": "#f5c84c", "L": "#8fd3f4", "D": "#6e4529"}, "rows": [
		".........YY.", "........YLLY", "......BBYLLY", ".....BBBBYY.", "...YBBBBBB..", "..YYYBBBB...",
		".BBYYYBB....", "DBBBYYY.....", "DDBBBY......", ".DDBB.......", "..DD........", "............",
	]},
	"jar": {"pal": {"K": "#8b5a3c", "Y": "#f5b02e", "L": "#ffe28a", "W": "#fffaf0"}, "rows": [
		"...KKKKKK...", "...KKKKKK...", "....YYYY....", "..YLLYYYYY..", ".YLLYYYYYYY.", ".YLYYYYYYYY.",
		".YWWWWWWWWY.", ".YWWKYYKWWY.", ".YWWWYYWWWY.", ".YWWWWWWWWY.", ".YYYYYYYYYY.", "..YYYYYYYY..",
	]},
	"slingshot": {"pal": {"W": "#c98a45", "K": "#8b5a3c", "R": "#e5484d", "S": "#a0a8b3"}, "rows": [
		".WW......WW.", ".WWR....RWW.", ".WK.RSSR.KW.", ".WWK.SS.KWW.", "..WWK..KWW..", "...WWKKWW...",
		"....WWWW....", ".....WW.....", ".....WK.....", ".....WK.....", ".....WK.....", ".....WK.....",
	]},
	"lantern": {"pal": {"K": "#5a3b6e", "P": "#9b6bd6", "L": "#d9c2ff", "W": "#f4f1ea"}, "rows": [
		".....KK.....", "....K..K....", "...KKKKKK...", "..KPPPPPPK..", "..KPPLLPPK..", "..KPLWWLPK..",
		"..KPLWWLPK..", "..KPLWWLPK..", "..KPPLLPPK..", "..KPPPPPPK..", "...KKKKKK...", ".....PP.....",
	]},
	"mask": {"pal": {"W": "#fffaf0", "R": "#d9343e", "K": "#3a2414", "P": "#f4a7b5"}, "rows": [
		"WW........WW", "WRW......WRW", "WRRW....WRRW", "WWWWWRRWWWWW", "WWWWWRRWWWWW", "WKKWWWWWWKKW",
		"WWKKWWWWKKWW", ".WWWWWWWWWW.", ".RRWWWWWWRR.", "..WWWKKWWW..", "...WWWWWW...", "....WWWW....",
	]},
	"mirror": {"pal": {"K": "#7a5a9a", "L": "#bfe3f5", "W": "#f4f8fc", "D": "#4a5a78"}, "rows": [
		"...KKKKKK...", "..KLLLDLLK..", ".KWWLLDLLLK.", ".KWLLDLLLLK.", ".KLLDDDLLLK.", ".KLDLLLDDLK.",
		".KDLLLLLLDK.", "..KLLLLLLK..", "...KKKKKK...", ".....KK.....", ".....KK.....", ".....KK.....",
	]},
}


static func view(id: String, px: float) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(px, px)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	c.draw.connect(func() -> void: paint(c, id, c.size * 0.5, floorf(minf(c.size.x, c.size.y) / 14.0)))
	return c


## 以 center 為中心畫，一格 u 像素（含描邊共 14 格）
static func paint(ci: CanvasItem, id: String, center: Vector2, u: float) -> void:
	if not ART.has(id):
		return
	var rows: Array = ART[id]["rows"]
	var pal: Dictionary = ART[id]["pal"]
	var o := (center - Vector2(6, 6) * u).round()
	for ink in [true, false]:
		for y in rows.size():
			var row := String(rows[y])
			for x in row.length():
				if row[x] == ".":
					continue
				if ink:
					ci.draw_rect(Rect2(o + Vector2(x - 1, y) * u, Vector2(u * 3, u)), INK)
					ci.draw_rect(Rect2(o + Vector2(x, y - 1) * u, Vector2(u, u * 3)), INK)
				else:
					ci.draw_rect(Rect2(o + Vector2(x, y) * u, Vector2(u, u)), Color(String(pal[row[x]])))
