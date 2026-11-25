extends RefCounted
## 貼紙簿的像素貼紙（2026-11-25，原本只是一個色圓＋一個字，太樸素）。
## 每張貼紙一幅 16×16 的手點像素畫，外面自動加一圈白色「割線」邊和淡淡的輪廓，畫的時候再加陰影、略為傾斜、亮面反光。
## 還沒拿到的貼紙畫成虛線框的灰色剪影。
## rows：'.' 透明，其他字母查 pal；"badge"：程式畫的獎章（中間寫數字）。

const SPRITES := {
	"first_clear": {"pal": {"F": "#b87c48", "f": "#8b5a34", "S": "#9fd3f0", "Y": "#ffd166", "M": "#5fae6a", "m": "#3f8a4c", "G": "#8dbf5a"}, "rows": [
		"................",
		".FFFFFFFFFFFFFF.",
		".FffffffffffffF.",
		".FfSSSSSSSSSSfF.",
		".FfSSSSSSSYYSfF.",
		".FfSSSSSSSYYSfF.",
		".FfSSSSMSSSSSfF.",
		".FfSSSMMMSSSSfF.",
		".FfSSMMMMMSmSfF.",
		".FfSMMMMMMmmmfF.",
		".FfMMMMMMMMmmfF.",
		".FfGGGGGGGGGGfF.",
		".FffffffffffffF.",
		".FFFFFFFFFFFFFF.",
		"................",
		"................",
	]},
	"clear_10": {"badge": "10", "pal": {"A": "#e8823a", "a": "#c0602a", "L": "#f8b37a", "T": "#e5484d", "t": "#b83a3e"}},
	"clear_20": {"badge": "20", "pal": {"A": "#e8b84a", "a": "#c0922a", "L": "#fbe08a", "T": "#3b7ddd", "t": "#2c5fae"}},
	"clear_all": {"pal": {"Y": "#f5c84c", "y": "#d9a32e", "W": "#fff4c0", "B": "#8b5a34", "b": "#b87c48"}, "rows": [
		"................",
		"...YYYYYYYYYY...",
		".YYYWYYYYYYYyYY.",
		"Y..YWYYYYYYYy..Y",
		"Y..YWYYYYYYYy..Y",
		".Y.YYYYYYYYYy.Y.",
		"..YYYYYYYYYYyY..",
		"....YYYYYYyy....",
		"......YYyy......",
		".......Yy.......",
		".......Yy.......",
		".....YYYYyy.....",
		"....BBBBBBBB....",
		"....BbbbbbbB....",
		"....BBBBBBBB....",
		"................",
	]},
	"stars_10": {"pal": {"S": "#f5c84c", "s": "#d9a32e"}, "rows": [
		"................",
		".......S........",
		"......SSS.......",
		"....SSSSSSS.....",
		".....SSSSs......",
		"......SSs.......",
		".....SS.Ss......",
		".....S...s......",
		"................",
		"...S........S...",
		"..SSS......SSS..",
		".SSSSS....SSSSs.",
		"..SSs......SSs..",
		"..S.s......S.s..",
		"................",
		"................",
	]},
	"daily_1": {"pal": {"O": "#f2994a", "Y": "#ffd166", "K": "#5a3b22", "P": "#f29a9a"}, "rows": [
		"................",
		".......O........",
		"..O....O....O...",
		"...O.......O....",
		"......YYYY......",
		".....YYYYYY.....",
		"....YYKYYKYY....",
		"OO..YYYYYYYY..OO",
		"....YPYYYYPY....",
		"....YYYKKYYY....",
		".....YYYYYY.....",
		"......YYYY......",
		"...O.......O....",
		"..O....O....O...",
		".......O........",
		"................",
	]},
	"streak_7": {"pal": {"R": "#e5484d", "k": "#5a3b22", "W": "#fffaf0", "w": "#e0d4c0", "K": "#3a2414"}, "rows": [
		"................",
		"...k.......k....",
		".RRkRRRRRRRkRR..",
		".RRRRRRRRRRRRR..",
		".WWWWWWWWWWWWW..",
		".WWWKKKKKKWWWW..",
		".WWWWWWWWKWWWW..",
		".WWWWWWWKWWWWW..",
		".WWWWWWKWWWWWW..",
		".WWWWWWKWWWWWW..",
		".WWWWWKWWWWWWW..",
		".WWWWWKWWWWWWW..",
		".wwwwwwwwwwwww..",
		"................",
		"................",
		"................",
	]},
	"series_1": {"pal": {"H": "#e8628a", "h": "#c44a70", "W": "#ffd0de"}, "rows": [
		"................",
		"...HHH...HHH....",
		"..HWHHH.HHHHH...",
		".HWHHHHHHHHHHh..",
		".HHHHHHHHHHHHh..",
		".HHHHHHHHHHHHh..",
		"..HHHHHHHHHHh...",
		"...HHHHHHHHh....",
		"....HHHHHHh.....",
		".....HHHHh......",
		"......HHh.......",
		".......h........",
		"................",
		"................",
		"................",
		"................",
	]},
	"artist": {"pal": {"P": "#e9c48a", "R": "#e5484d", "B": "#3b7ddd", "Y": "#f5c84c", "G": "#3fa34d"}, "rows": [
		"................",
		"....PPPPPPP.....",
		"..PPPPPPPPPPP...",
		".PPRRPPPPBBPPP..",
		".PPRRPPPPBBPPPP.",
		"PPPPPPPPPPPPPPP.",
		"PPYYPPPP..PPPPP.",
		"PPYYPPP....PPPP.",
		"PPPPPPPP..PPPPP.",
		".PPPGGPPPPPPPP..",
		".PPPGGPPPPPPP...",
		"..PPPPPPPPPP....",
		"....PPPPPP......",
		"................",
		"................",
		"................",
	]},
	"push_5": {"pal": {"B": "#8e7cc3", "b": "#6b5aa3", "W": "#ffffff", "L": "#c9b8e8"}, "rows": [
		"................",
		"................",
		"................",
		"......BBBBBBBB..",
		"......BBBBBBBB..",
		"..LL..BBBBWBBB..",
		"......BWWWWWBB..",
		".LLL..BWWWWWWB..",
		"......BWWWWWBB..",
		"..LL..BBBBWBBB..",
		"......BBBBBBBB..",
		"......bbbbbbbb..",
		"................",
		"................",
		"................",
		"................",
	]},
	"cabin_5": {"pal": {"R": "#c8483c", "C": "#8b8b8b", "W": "#e9c48a", "Y": "#ffd166", "D": "#8b5a34", "G": "#8dbf5a"}, "rows": [
		"................",
		".......R........",
		"......RRR..CC...",
		".....RRRRR.CC...",
		"....RRRRRRRCC...",
		"...RRRRRRRRRR...",
		"..RRRRRRRRRRRR..",
		".RRRRRRRRRRRRRR.",
		"..WWWWWWWWWWWW..",
		"..WWYYWWWWDDWW..",
		"..WWYYWWWWDDWW..",
		"..WWWWWWWWDDWW..",
		"..WWWWWWWWDDWW..",
		".GGGGGGGGGGGGGG.",
		"................",
		"................",
	]},
	"score_100k": {"pal": {"Y": "#f5c84c", "y": "#d9a32e", "R": "#e5484d", "G": "#3fa34d", "B": "#3b7ddd"}, "rows": [
		"................",
		"................",
		"..Y....Y....Y...",
		"..YY..YYY..YY...",
		"..YYY.YYY.YYY...",
		"..YYYYYYYYYYY...",
		"..YYYYYYYYYYY...",
		"..YYRYYGYYBYY...",
		"..YYYYYYYYYYY...",
		"..yyyyyyyyyyy...",
		"..yyyyyyyyyyy...",
		"................",
		"................",
		"................",
		"................",
		"................",
	]},
	# ---------- 2026-11-25 擴增到 30 張 ----------
	"clear_50": {"badge": "50", "pal": {"A": "#5baa5a", "a": "#3f8a4c", "L": "#a8dca0", "T": "#e5484d", "t": "#b83a3e"}},
	"stars_30": {"badge": "30", "pal": {"A": "#f5c84c", "a": "#c9a227", "L": "#fff0a8", "T": "#3b7ddd", "t": "#2c5fae"}},
	"perfect_10": {"badge": "10", "pal": {"A": "#f2c037", "a": "#b8892e", "L": "#fff4c0", "T": "#4fa89b", "t": "#357a70"}},
	"hard_10": {"badge": "10", "pal": {"A": "#c8483c", "a": "#8f2c22", "L": "#f29a8a", "T": "#3a2414", "t": "#2a1a10"}},
	"push_20": {"badge": "20", "pal": {"A": "#8e7cc3", "a": "#6b5aa3", "L": "#c9b8e8", "T": "#f5c84c", "t": "#d9a32e"}},
	"daily_30": {"badge": "30", "pal": {"A": "#f2994a", "a": "#c9762f", "L": "#ffd0a0", "T": "#3b7ddd", "t": "#2c5fae"}},
	"cabin_20": {"badge": "20", "pal": {"A": "#a8754a", "a": "#7d5530", "L": "#e9c48a", "T": "#5baa5a", "t": "#3f8a4c"}},
	"perfect_1": {"pal": {"Y": "#f5c84c", "y": "#d9a32e", "W": "#fff4c0"}, "rows": [
		"................",
		".......Y........",
		"......YYY.......",
		"..W...YYY...W...",
		".WWW.YYYYY.WWW..",
		"..WYYYYYYYYYW...",
		"...YYYWYYYYy....",
		"....YYYYYYy.....",
		".....YYYYYy.....",
		"....YYYy.YYy....",
		"...YYy....Yy....",
		"..Yy.......y..W.",
		".............WWW",
		"..............W.",
		"................",
		"................",
	]},
	"boss_1": {"pal": {"S": "#c3cad3", "W": "#ffffff", "G": "#e8b84a", "B": "#8b5a34"}, "rows": [
		"................",
		"............SS..",
		"...........SWS..",
		"..........SWS...",
		".........SWS....",
		"........SWS.....",
		".......SWS......",
		"..G...SWS.......",
		"..GG.SWS........",
		"...GGWS.........",
		"....GGG.........",
		"...BBGGG........",
		"..BB..GG........",
		".BB.............",
		"................",
		"................",
	]},
	"boss_5": {"pal": {"S": "#c3cad3", "B": "#3b7ddd", "Y": "#f5c84c"}, "rows": [
		"................",
		"..SSSSSSSSSSSS..",
		"..SBBBBBBBBBBS..",
		"..SBBBBYBBBBBS..",
		"..SBBBYYYBBBBS..",
		"..SBYYYYYYYBBS..",
		"..SBBYYYYYBBBS..",
		"..SBBYYBYYBBBS..",
		"..SBBBBBBBBBBS..",
		"...SBBBBBBBBS...",
		"....SBBBBBBS....",
		".....SBBBBS.....",
		"......SSSS......",
		"................",
		"................",
		"................",
	]},
	"streak_30": {"pal": {"R": "#d9534f", "K": "#3a2414", "W": "#fffaf0", "w": "#d8c3a0"}, "rows": [
		"................",
		"....K......K....",
		"..RRRRRRRRRRRR..",
		"..RRRRRRRRRRRR..",
		"..RRRRRRRRRRRR..",
		"..WWWWWWWWWWWW..",
		"..WWKKKWKKKWWW..",
		"..WWWWKWKWKWWW..",
		"..WWKKKWKWKWWW..",
		"..WWWWKWKWKWWW..",
		"..WWKKKWKKKWWW..",
		"..WWWWWWWWWWWW..",
		"..wwwwwwwwwwww..",
		"................",
		"................",
		"................",
	]},
	"fish_10": {"pal": {"B": "#4f95c4", "b": "#3a7aa8", "W": "#ffffff", "K": "#1a2a3a"}, "rows": [
		"................",
		"................",
		"................",
		".....BBBB.......",
		"...BBBBBBBB.....",
		"B.BBBBBBBBWKB...",
		"BBBBBBBBBBBBBB..",
		"BBBBBBBBBBBBBBB.",
		"B.BbbbbbbbbbbB..",
		"...bbbbbbbbb....",
		"................",
		"................",
		"................",
		"................",
		"................",
		"................",
	]},
	"legend_1": {"pal": {"B": "#8b5a34", "Y": "#f5c84c", "K": "#3a2414", "W": "#fff4c0"}, "rows": [
		"................",
		"..W..........W..",
		".WWW........WWW.",
		"..W.BBBBBBBB.W..",
		"...BYYYYYYYYB...",
		"..BYWYYYYYYYYB..",
		"..BBBBBBBBBBBB..",
		"..BYYYYKKYYYYB..",
		"..BYYYYKKYYYYB..",
		"..BYYYYYYYYYYB..",
		"..BYYYYYYYYYYB..",
		"..BBBBBBBBBBBB..",
		"................",
		"................",
		"................",
		"................",
	]},
	"summit": {"pal": {"G": "#7aa0b8", "g": "#5a7a90", "W": "#ffffff", "R": "#e5484d", "K": "#3a2414"}, "rows": [
		"................",
		".......R........",
		".......RR.......",
		".......RRR......",
		".......K........",
		"......GGG.......",
		".....GWWWG......",
		"....GWWGGGG.....",
		"...GGGGGGGgG....",
		"..GGGGGGGGggG...",
		".GGGGGGGGGgggG..",
		"GGGGGGGGGGGgggG.",
		"gggggggggggggggg",
		"................",
		"................",
		"................",
	]},
	"pet_1": {"pal": {"P": "#a8754a"}, "rows": [
		"................",
		"....PP....PP....",
		"...PPPP..PPPP...",
		"...PPPP..PPPP...",
		"....PP....PP....",
		".PP..........PP.",
		"PPPP...PP...PPPP",
		"PPPP.PPPPPP.PPPP",
		".PP.PPPPPPPP.PP.",
		"....PPPPPPPP....",
		"...PPPPPPPPPP...",
		"...PPPPPPPPPP...",
		"....PPP..PPP....",
		"................",
		"................",
		"................",
	]},
	"dress_3": {"pal": {"T": "#e8628a", "t": "#c44a70", "W": "#fffaf0", "Y": "#f5c84c"}, "rows": [
		"................",
		"................",
		"....TTT..TTT....",
		"..TTTTTWWTTTTT..",
		".TTTTTTTTTTTTTT.",
		"TTTTTTTTTTTTTTTT",
		"TTT.TTTTTTTT.TTT",
		"....TTTYYTTT....",
		"....TTYYYYTT....",
		"....TTTYYTTT....",
		"....TTTTTTTT....",
		"....tttttttt....",
		"................",
		"................",
		"................",
		"................",
	]},
	"letters_10": {"pal": {"E": "#fffaf0", "e": "#d8c3a0", "R": "#e5484d"}, "rows": [
		"................",
		"................",
		"................",
		".EEEEEEEEEEEEEE.",
		".EeEEEEEEEEEEeE.",
		".EEeEEEEEEEEeEE.",
		".EEEeEEEEEEeEEE.",
		".EEEEeRRRReEEEE.",
		".EEEEERRRREEEEE.",
		".EEEEEERREEEEEE.",
		".EEEEEEEEEEEEEE.",
		".eeeeeeeeeeeeee.",
		"................",
		"................",
		"................",
		"................",
	]},
	"series_3": {"pal": {"B": "#3b7ddd", "b": "#2c5fae", "W": "#fffaf0", "k": "#b0a090"}, "rows": [
		"................",
		"................",
		"..BBBBB..BBBBB..",
		".BWWWWWBBWWWWWB.",
		".BWkkkWBBWkkkWB.",
		".BWWWWWBBWWWWWB.",
		".BWkkkWBBWkkWWB.",
		".BWWWWWBBWWWWWB.",
		".BWkkWWBBWkkkWB.",
		".BWWWWWBBWWWWWB.",
		".BBBBBBBBBBBBBB.",
		"..bbbbbbbbbbbb..",
		"................",
		"................",
		"................",
		"................",
	]},
}

const DIGITS := {
	"0": ["XXX", "X.X", "X.X", "X.X", "XXX"],
	"1": [".X.", "XX.", ".X.", ".X.", "XXX"],
	"2": ["XXX", "..X", "XXX", "X..", "XXX"],
	"3": ["XXX", "..X", "XXX", "..X", "XXX"],
	"4": ["X.X", "X.X", "XXX", "..X", "..X"],
	"5": ["XXX", "X..", "XXX", "..X", "XXX"],
	"6": ["XXX", "X..", "XXX", "X.X", "XXX"],
	"7": ["XXX", "..X", ".X.", ".X.", ".X."],
	"8": ["XXX", "X.X", "XXX", "X.X", "XXX"],
	"9": ["XXX", "X.X", "XXX", "..X", "XXX"],
}
const PAD := 3            # 白邊留的空間
const WHITE := Color("#fffaf0")
const EDGE := Color("#d8c3a0")
const GHOST := Color("#d9c7a6")

static var _cache := {}


static func has(id: String) -> bool:
	return SPRITES.has(id)


## 16×16 的原圖（還沒加白邊）
static func _art(id: String) -> Image:
	var img := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	var sp: Dictionary = SPRITES[id]
	var pal: Dictionary = sp["pal"]
	if sp.has("badge"):
		_badge(img, pal, String(sp["badge"]))
		return img
	var rows: Array = sp["rows"]
	for y in rows.size():
		var row := String(rows[y])
		for x in row.length():
			var ch := row[x]
			if ch != "." and pal.has(ch):
				img.set_pixel(x, y, Color(String(pal[ch])))
	return img


## 獎章：鋸齒邊的圓牌＋兩條緞帶＋中間的數字
static func _badge(img: Image, pal: Dictionary, digits: String) -> void:
	var c := Vector2(7.5, 6.5)
	for y in 16:
		for x in 16:
			var p := Vector2(x, y)
			if y >= 10 and y <= 15:  # 緞帶（兩條往外斜）
				var lx := 5 - ((y - 10) >> 1)
				var rx := 10 + ((y - 10) >> 1)
				if (x >= lx - 1 and x <= lx + 1) or (x >= rx - 1 and x <= rx + 1):
					img.set_pixel(x, y, Color(String(pal["T"])) if y < 15 else Color(String(pal["t"])))
			var d := p.distance_to(c)
			var ang := atan2(p.y - c.y, p.x - c.x)
			var edge := 6.0 + 0.6 * cos(ang * 10.0)
			if d <= edge:
				var col := Color(String(pal["A"]))
				if d > edge - 1.2:
					col = Color(String(pal["a"]))
				elif d < 4.2:
					col = Color(String(pal["L"]))
				img.set_pixel(x, y, col)
	var w := digits.length() * 4 - 1
	var x0 := 8 - ((w + 1) >> 1)
	for k in digits.length():
		var g: Array = DIGITS.get(digits[k], DIGITS["0"])
		for gy in 5:
			for gx in 3:
				if String(g[gy])[gx] == "X":
					img.set_pixel(x0 + k * 4 + gx, 4 + gy, Color(String(pal["a"])).darkened(0.35))


## 加上白色割線邊（2 格）＋外圈淡輪廓；locked = 灰色剪影
static func texture(id: String, locked: bool) -> ImageTexture:
	var key := "%s|%s" % [id, locked]
	if _cache.has(key):
		return _cache[key]
	var art := _art(id)
	var n := 16 + PAD * 2
	var img := Image.create(n, n, false, Image.FORMAT_RGBA8)
	var solid := func(x: int, y: int) -> bool:
		var ax := x - PAD
		var ay := y - PAD
		return ax >= 0 and ay >= 0 and ax < 16 and ay < 16 and art.get_pixel(ax, ay).a > 0.5
	for y in n:
		for x in n:
			if solid.call(x, y):
				img.set_pixel(x, y, GHOST if locked else art.get_pixel(x - PAD, y - PAD))
				continue
			var near := false
			for dy in range(-2, 3):
				for dx in range(-2, 3):
					if absi(dx) + absi(dy) <= 3 and solid.call(x + dx, y + dy):
						near = true
			if near:
				img.set_pixel(x, y, Color(0, 0, 0, 0) if locked else WHITE)
	# 外圈輪廓（鎖住時畫成虛線）
	var out := img.duplicate() as Image
	for y in n:
		for x in n:
			if img.get_pixel(x, y).a > 0.5 or (locked and solid.call(x, y)):
				continue
			var touch := false
			for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var xx := x + d.x
				var yy := y + d.y
				if xx >= 0 and yy >= 0 and xx < n and yy < n and img.get_pixel(xx, yy).a > 0.5:
					touch = true
			if touch and (not locked or (x + y) % 2 == 0):
				out.set_pixel(x, y, EDGE)
	var tex := ImageTexture.create_from_image(out)
	_cache[key] = tex
	return tex


## 畫在 rect 裡：陰影＋傾斜的貼紙＋左上反光。tilt 用度數
static func draw(ci: CanvasItem, id: String, rect: Rect2, locked: bool, tilt: float = 0.0) -> void:
	if not has(id):
		return
	var tex := texture(id, locked)
	var n := float(tex.get_width())
	var px := maxf(1.0, floorf(minf(rect.size.x, rect.size.y) / n))
	var s := Vector2(n, n) * px
	var c := rect.get_center()
	var rot := deg_to_rad(tilt)
	if not locked:  # 陰影
		ci.draw_set_transform(c + Vector2(px * 1.5, px * 2.0), rot, Vector2.ONE)
		ci.draw_texture_rect(tex, Rect2(-s * 0.5, s), false, Color(0.25, 0.15, 0.05, 0.22))
	ci.draw_set_transform(c, rot, Vector2.ONE)
	ci.draw_texture_rect(tex, Rect2(-s * 0.5, s), false)
	if not locked:  # 亮面反光：左上一道斜斜的白光
		var a := -s * 0.5 + Vector2(px * 5, px * 4)
		ci.draw_line(a, a + Vector2(px * 4, -px * 2), Color(1, 1, 1, 0.45), px)
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
