extends RefCounted
## 背包、市集、圖鑑的物品小圖：像素版（2026-11-25，--pixel 時 item_icon.gd 改畫這個；原本是向量圖，和像素畫面不搭）。
## 每件一幅 16×16 手點像素畫，快取時自動描一圈深色外框；locked = 灰色剪影（圖鑑還沒拿到）。
## 唱片（rec_*）用程式畫：黑膠＋溝紋＋中間的彩色標籤。
## 圖的資料由 scratchpad 的 gen_items.py 產生後貼上（每列 16 格，已檢查）。

const OUTLINE := Color("#3a2414")
const GHOST := Color("#c9b593")

const SPRITES := {
	"resin": {"pal": {"A": "#e09a2c", "a": "#b8741c", "W": "#ffe2a0"}, "rows": [
		"................",
		"................",
		".......A........",
		"......AA........",
		"......AAA.......",
		".....AAAAA......",
		"....AAWAAAA.....",
		"....AWAAAAA.....",
		"...AAWAAAAAa....",
		"...AAAAAAAAa....",
		"...AAAAAAAAa....",
		"....AAAAAAa.....",
		".....aaaaa......",
		"................",
		"................",
		"................",
	]},
	"spruce": {"pal": {"B": "#a06a3c", "b": "#7e5230", "E": "#c99b67", "R": "#e6c48e", "r": "#b9864f", "c": "#8b5a34"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"................",
		".BBBBBBBBBEEEE..",
		"BBBBBBBBBERRRRE.",
		"BbBBBBbBBERrrRE.",
		"BBBBbBBBBERrcRE.",
		"bbbbbbbbbERRRRE.",
		".bbbbbbbbbEEEE..",
		"................",
		"................",
		"................",
		"................",
		"................",
	]},
	"edelweiss": {"pal": {"W": "#fbfaf2", "Y": "#f2c94c", "G": "#6f9a4a"}, "rows": [
		"................",
		".......W........",
		"......WWW.......",
		"..WW..WWW..WW...",
		"..WWWW.W.WWWW...",
		"...WWWYYYWWW....",
		".....WYYYW......",
		"...WWWYYYWWW....",
		"..WWWW.W.WWWW...",
		"..WW..WWW..WW...",
		"......WWW.......",
		".......G........",
		".......G..GG....",
		".......GGGG.....",
		".......G........",
		"................",
	]},
	"star_sand": {"pal": {"C": "#a06a3c", "G": "#9cc8e4", "L": "#e8f5fc", "S": "#f4d48a", "s": "#fffbe8", "Y": "#f5c84c"}, "rows": [
		"................",
		"......CCCC..Y...",
		"......CCCC.YYY..",
		".......GG...Y...",
		".......GG.......",
		".....GGGGGG.....",
		"....GLLLLLLG....",
		"....GLLLLLLG....",
		"....GLLLLLLG....",
		"....GSSSSSSG....",
		"....GSsSSsSG....",
		"....GSSSsSSG....",
		"....GSSSSSSG....",
		".....GGGGGG.....",
		"................",
		"................",
	]},
	"minnow": {"pal": {"B": "#a0a8b3", "b": "#787e86", "T": "#888e98", "g": "#686d74", "K": "#2b1a10"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"......BBBB......",
		"....BBBBBBBB....",
		"T..BBBBBBgBBB...",
		"TTBBBBBBBgBKBB..",
		"TTBBbBBBBgBBBBB.",
		"T..BBBBBBBBBB...",
		"....bbbbbbbb....",
		"......bbbb......",
		"................",
		"................",
		"................",
		"................",
	]},
	"salmon": {"pal": {"B": "#f08a6a", "b": "#b4674f", "T": "#cc755a", "g": "#9c5944", "K": "#2b1a10"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"......BBBB......",
		"....BBBBBBBB....",
		"T..BBBBBBgBBB...",
		"TTBBBBBBBgBKBB..",
		"TTBBbBBBBgBBBBB.",
		"T..BBBBBBBBBB...",
		"....bbbbbbbb....",
		"......bbbb......",
		"................",
		"................",
		"................",
		"................",
	]},
	"trout": {"pal": {"B": "#8dbf5a", "b": "#698f43", "T": "#77a24c", "g": "#5b7c3a", "K": "#2b1a10"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"......BBBB......",
		"....BBBBBBBB....",
		"T..BBBBBBgBBB...",
		"TTBBBBBBBgBKBB..",
		"TTBBbBBBBgBBBBB.",
		"T..BBBBBBBBBB...",
		"....bbbbbbbb....",
		"......bbbb......",
		"................",
		"................",
		"................",
		"................",
	]},
	"carp": {"pal": {"B": "#c98a45", "b": "#966733", "T": "#aa753a", "g": "#82592c", "K": "#2b1a10"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"......BBBB......",
		"....BBBBBBBB....",
		"T..BBBBBBgBBB...",
		"TTBBBBBBBgBKBB..",
		"TTBBbBBBBgBBBBB.",
		"T..BBBBBBBBBB...",
		"....bbbbbbbb....",
		"......bbbb......",
		"................",
		"................",
		"................",
		"................",
	]},
	"goldfish": {"pal": {"B": "#f2b13a", "b": "#b5842b", "T": "#cd9631", "g": "#9d7325", "K": "#2b1a10"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"......BBBB......",
		"....BBBBBBBB....",
		"T..BBBBBBgBBB...",
		"TTBBBBBBBgBKBB..",
		"TTBBbBBBBgBBBBB.",
		"T..BBBBBBBBBB...",
		"....bbbbbbbb....",
		"......bbbb......",
		"................",
		"................",
		"................",
		"................",
	]},
	"specimen_goldfish": {"pal": {"P": "#8b5a34", "p": "#c99b67", "F": "#f2b13a", "f": "#b5842b", "T": "#cd9631", "K": "#2b1a10", "N": "#6b6b6b"}, "rows": [
		"................",
		".......N........",
		".PPPPPPPPPPPPPP.",
		"PPppppppppppppPP",
		"PPppppppppppppPP",
		"PPppppFFFFppppPP",
		"PPpTpFFFFFFFppPP",
		"PPpTTFFFFFKFFpPP",
		"PPpTpFFFFFFFppPP",
		"PPppppffffppppPP",
		"PPppppppppppppPP",
		"PPppppppppppppPP",
		".PPPPPPPPPPPPPP.",
		"................",
		"................",
		"................",
	]},
	"specimen_salmon": {"pal": {"P": "#8b5a34", "p": "#c99b67", "F": "#f08a6a", "f": "#b4674f", "T": "#cc755a", "K": "#2b1a10", "N": "#6b6b6b"}, "rows": [
		"................",
		".......N........",
		".PPPPPPPPPPPPPP.",
		"PPppppppppppppPP",
		"PPppppppppppppPP",
		"PPppppFFFFppppPP",
		"PPpTpFFFFFFFppPP",
		"PPpTTFFFFFKFFpPP",
		"PPpTpFFFFFFFppPP",
		"PPppppffffppppPP",
		"PPppppppppppppPP",
		"PPppppppppppppPP",
		".PPPPPPPPPPPPPP.",
		"................",
		"................",
		"................",
	]},
	"carved_bird": {"pal": {"h": "#d9a56b", "w": "#c48d55", "K": "#3a2414", "O": "#e8823a", "d": "#8b5a3c", "B": "#8b5a3c", "b": "#6e4529"}, "rows": [
		"................",
		"................",
		"................",
		"..........hh....",
		".........hhhh...",
		".........hKhhO..",
		"..ww....hhhhh...",
		".wwwwhhhhhhhh...",
		"..wwhhhhhhhhh...",
		"....hhhhhhhh....",
		".....hhhhhh.....",
		"......d..d......",
		"...BBBBBBBBBB...",
		"...bbbbbbbbbb...",
		"................",
		"................",
	]},
	"bait_common": {"pal": {"P": "#d97a8a", "K": "#3a2414"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"................",
		"............PP..",
		"..PP.......PPKP.",
		".PPPP.....PP....",
		"PP..PP...PP.....",
		"P....PP.PP......",
		".......PP.......",
		"................",
		"................",
		"................",
		"................",
		"................",
	]},
	"bait_rare": {"pal": {"F": "#5b8fd6", "f": "#446ba0", "T": "#4d79b5", "K": "#3a2414", "Y": "#fff3b0", "H": "#c3ccd4"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"....FFFF........",
		".T.FFFFFFF......",
		".TTFFFFFKFFHH...",
		".T.FFFFFFF...H..",
		"....ffff.....H..",
		"...........H.H..",
		"............H...",
		"................",
		"................",
		"................",
		"................",
		"................",
	]},
	"bait_gold": {"pal": {"F": "#f2b13a", "f": "#b5842b", "T": "#cd9631", "K": "#3a2414", "Y": "#fff3b0", "H": "#c3ccd4"}, "rows": [
		"................",
		"................",
		"..Y.............",
		".............Y..",
		"....FFFF........",
		".T.FFFFFFF......",
		".TTFFFFFKFFHH...",
		".T.FFFFFFF...H..",
		"....ffff.....H..",
		"...........H.H..",
		"............H...",
		"................",
		"................",
		"................",
		"................",
		"................",
	]},
	"boot": {"pal": {"B": "#6e4529", "b": "#8f6240", "h": "#4a2e1a", "S": "#3a2414"}, "rows": [
		"................",
		"................",
		"................",
		"....BBBBB.......",
		"....bbbbb.......",
		"....BBBBB.......",
		"....BBhBB.......",
		"....BBBBB.......",
		"....BBBBB.......",
		"....BBBBBB......",
		"....BBBBBBBB....",
		"....BBBBBBBBBB..",
		"....BBBBBBBBBBB.",
		"....SSSSSSSSSSS.",
		"................",
		"................",
	]},
	"sound": {"pal": {"N": "#e07ba0"}, "rows": [
		"................",
		"................",
		".......NNNNNNNN.",
		".......NNNNNNNN.",
		".......N......N.",
		".......N......N.",
		".......N......N.",
		".......N......N.",
		".......N......N.",
		"....NNNN...NNNN.",
		"...NNNNN..NNNNN.",
		"...NNNN...NNNN..",
		"....NN.....NN...",
		"................",
		"................",
		"................",
	]},
}

static var _cache := {}


static func has(id: String) -> bool:
	return SPRITES.has(id) or id.begins_with("rec_")


static func _art(id: String) -> Image:
	var img := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	if id.begins_with("rec_"):
		var p: Dictionary = load("res://scripts/core/products.gd").find(id)
		var label := Color(String(p.get("col", "#e07ba0")))
		var c := Vector2(7.5, 7.5)
		for y in 16:
			for x in 16:
				var d := Vector2(x, y).distance_to(c)
				if d > 7.2:
					continue
				var col := Color("#2e2a2b")
				if d < 1.0:
					continue  # 中間的洞
				elif d < 3.3:
					col = label
				elif int(d * 1.6) % 2 == 0:
					col = Color("#3b3638")  # 溝紋
				if x + y < 9 and d > 4.5 and d < 6.2:
					col = Color("#6d6668")  # 反光
				img.set_pixel(x, y, col)
		return img
	var sp: Dictionary = SPRITES[id]
	var pal: Dictionary = sp["pal"]
	var rows: Array = sp["rows"]
	for y in rows.size():
		var row := String(rows[y])
		for x in row.length():
			var ch := row[x]
			if ch != ".":
				img.set_pixel(x, y, Color(String(pal[ch])))
	return img


## 加上 1 格深色外框（外面多留 1 格），locked = 灰色剪影
static func texture(id: String, locked: bool) -> ImageTexture:
	var key := "%s|%s" % [id, locked]
	if _cache.has(key):
		return _cache[key]
	var art := _art(id)
	var img := Image.create(18, 18, false, Image.FORMAT_RGBA8)
	for y in 18:
		for x in 18:
			var ax := x - 1
			var ay := y - 1
			if ax >= 0 and ay >= 0 and ax < 16 and ay < 16 and art.get_pixel(ax, ay).a > 0.5:
				img.set_pixel(x, y, GHOST if locked else art.get_pixel(ax, ay))
				continue
			for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var bx := ax + d.x
				var by := ay + d.y
				if bx >= 0 and by >= 0 and bx < 16 and by < 16 and art.get_pixel(bx, by).a > 0.5:
					img.set_pixel(x, y, Color(OUTLINE, 0.35) if locked else OUTLINE)
					break
	var tex := ImageTexture.create_from_image(img)
	_cache[key] = tex
	return tex


## 置中畫在 rect 裡，整數倍放大
static func draw(ci: CanvasItem, id: String, rect: Rect2, locked: bool) -> void:
	var tex := texture(id, locked)
	var px := maxf(1.0, floorf(minf(rect.size.x, rect.size.y) * 0.9 / 18.0))
	var s := Vector2(18, 18) * px
	ci.draw_texture_rect(tex, Rect2((rect.get_center() - s * 0.5).round(), s), false)
