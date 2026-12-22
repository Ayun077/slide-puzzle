extends RefCounted
## 小菜圃的手點像素圖：每個字 = 一格，"." 透明；作物名稱後面的 2 = 半大、3 = 成熟。
## 顏色先看 SPECIAL（這張圖自己的），再看 PAL。

const INK := Color("#3a2414")
const PAL := {"D": "#5e3d27", "d": "#7a5236", "G": "#5baa5a", "g": "#3f8a44", "H": "#8fd072", "T": "#a8763f", "O": "#f08c34", "o": "#c8641e", "P": "#ffb866", "R": "#e5484d", "r": "#b8363b", "W": "#fffaf0", "Y": "#f5c84c", "y": "#d99a2e", "B": "#d3a468", "b": "#a87a45", "L": "#f0dcae", "S": "#a3a9b3", "s": "#6f7682", "t": "#7d5530"}
const SPECIAL := {"crop_tomato_3": {"P": "#f79a94"}, "crop_strawberry_3": {"P": "#f79a94"}, "crop_corn_3": {"L": "#fff0a8"}, "crop_cabbage_2": {"L": "#d8f0b0"}, "crop_cabbage_3": {"L": "#d8f0b0", "H": "#a8dc84"}, "trowel": {"L": "#d3dae2"}}
const ART := {
	"seed": [
		".....H.....",
		"..dDDDDDd..",
		".DDdDDdDDD.",
	],
	"sprout": [
		".GG...GG.",
		"GHGG.GGHG",
		".gGGgGGg.",
		"...ggg...",
		"....g....",
		"....g....",
		"...DDD...",
	],
	"crop_carrot_2": [
		"....G...G....",
		".H..GG.GG..H.",
		".GG..GGG..GG.",
		"..GGgGgGgGG..",
		"...GGgggGG...",
		"....GggG.....",
		".....gg......",
		"....DDDDD....",
	],
	"crop_carrot_3": [
		".....H..G....",
		".G..GG..GG.H.",
		".GG..GGGG.GG.",
		"..GGGgGgGGG..",
		"H..GGgggGG..G",
		"GGGgGgggGgGGG",
		".ggGGgggGGgg.",
		"....gggg.....",
		"...OPOOOo....",
		"...OPOOoo....",
		"...oOOOoo....",
		"..DDooooDDD..",
	],
	"crop_tomato_2": [
		"......T......",
		"....GGTGG....",
		"...GHGTGGH...",
		"..gGGGTGGg...",
		"....gGTGG....",
		"...GGGTGGGH..",
		"..GHgGTgGGGg.",
		"..gG..T..Gg..",
		"......T......",
		"......T......",
		".....DDDD....",
	],
	"crop_tomato_3": [
		"......T......",
		"....GGTGG....",
		"..HGGGTGGGG..",
		".GGRRGTGGPRG.",
		".gGRrGTGGRrg.",
		"..gGGGTGGGg..",
		".GGGPRTGGGGH.",
		"GHGGRrTGPRGG.",
		"gGPRGGTGRrGg.",
		".gRrGGTGGGg..",
		"...ggGTGgg...",
		"......T......",
		"......T......",
		".....DDDD....",
	],
	"crop_potato_2": [
		".....G.G.....",
		"...GGHGHGG...",
		"..GHGGgGGHG..",
		".GGGgGGGgGGG.",
		".gGGGGgGGGGg.",
		"..ggGgggGgg..",
		"....ggggg....",
		"...DDDDDDD...",
	],
	"crop_potato_3": [
		"....W....W...",
		"...WYW..WYW..",
		"..GGWGGGGWGG.",
		".GHGGGgGGGHG.",
		"GGGGgGGGGgGGG",
		"gGGGGGgGGGGGg",
		".ggGgGGGgGgg.",
		"...ggggggg...",
		".BB..BBBB.BB.",
		"BLBbBLBBBbLBb",
		"BBbbBBBBbbBBb",
		".bb.DbbbbDbb.",
	],
	"crop_strawberry_2": [
		"...GG...GG...",
		"..GHGG.GGHG..",
		".GGGgGGGgGGG.",
		".gGGGGgGGGGg.",
		"..ggGG.GGgg..",
		"....g...g....",
		"...DDDDDDD...",
	],
	"crop_strawberry_3": [
		"....GG..GG...",
		"..GGHGGGGHGG.",
		".GGGGgWgGGGGG",
		".gGGGWYWGGGg.",
		"GRRGGGWGGRRG.",
		"RPRRGgggRPRRg",
		"RRYRg.RRRYRR.",
		".RRr.RPRRRr..",
		"..r..RRYRr...",
		"......RRr....",
		"...DDDDrDDD..",
	],
	"crop_corn_2": [
		"......H......",
		".....GGG.....",
		".H...GgG...H.",
		".GG..GgG..GG.",
		"..GGGGgGGGG..",
		"....GGgGG....",
		".H...GgG...H.",
		".GGG.GgG.GGG.",
		"...GGGgGGG...",
		".....GgG.....",
		".....GgG.....",
		"....DDDDD....",
	],
	"crop_corn_3": [
		".....y.y.....",
		"....y.y.y....",
		".....yyy.....",
		".H....G....H.",
		".GG..GgG..GG.",
		"..GGGGgGYYG..",
		"....GGgYLYy..",
		".H...GgYYYy..",
		".GYY.GgYLYyG.",
		".YLYyGgGYyGG.",
		".YYYyGgGGGG..",
		".YLYyGgG.....",
		".GYyGGgG.....",
		"..GGGGgG.....",
		".....GgG.....",
		"....DDDDD....",
	],
	"crop_pumpkin_2": [
		"....G...G....",
		"..GHGG.GHGG..",
		".GGGGGGGGGGG.",
		".gGGgGgGgGGg.",
		"..gg.YYY.gg..",
		"...g.YOY.g...",
		"...DDDDDDD...",
	],
	"crop_pumpkin_3": [
		".....TT..GG..",
		".GG...TGGHGG.",
		"GHGG..TTGGGg.",
		"gGOOOPOOPOOo.",
		".OPOOPOOOPOOo",
		".OPOPOOOOOPOo",
		".OPOPOOOOOPOo",
		".OPOPOOOOOPOo",
		".OOPOPOOOPOoo",
		"..OOOOPOOOoo.",
		"..DooooooooD.",
	],
	"crop_cabbage_2": [
		"....GGGGG....",
		"..GGHGGGHGG..",
		".GHGGHHHGGHG.",
		".gGGHHLHHGGg.",
		"..gGGHHHGGg..",
		"...ggGGGgg...",
		"...DDDDDDD...",
	],
	"crop_cabbage_3": [
		"....GGGGG....",
		"..GGHHLHHGG..",
		".GGHLLLLLHGG.",
		"GHGHLHLLLHGHG",
		"GGHLLLHLHLHGG",
		"GGHLHLLLLLHGG",
		"gGGHLLHLLHGGg",
		".gGGHHHHHGGg.",
		"..ggGGGGGgg..",
		"...DDDDDDD...",
	],
	"trowel": [
		"...RR...",
		"..RRRr..",
		"..RRRr..",
		"...Tt...",
		"...Ss...",
		"..SSSs..",
		".SLSSSs.",
		".SLSSSs.",
		"..SSSs..",
		"...Ss...",
	],
}
const CAN := [
	"....sss......",
	"...s...s....S",
	"...s...s...Ss",
	".SSSSSSSs.Ss.",
	".SLSSSSSsSs..",
	".SLSSSSSss...",
	".SLSSSSSs....",
	".ssssssss....",
]
const BARREL := [
	"..MMMMMMM..",
	".MBBBBBBBM.",
	".MMBWBBBMM.",
	".MTMMMMMMt.",
	".sssssssss.",
	".MTMMTMMmt.",
	".MTMMTMMmt.",
	".MTMMTMMmt.",
	".sssssssss.",
	".MTMMTMMmt.",
	"..mmmmmmm..",
]

static var _cache := {}


## 某種作物、某個階段（0 剛種、1 發芽、2 半大、3 成熟）
static func plant(crop: String, stage: int) -> ImageTexture:
	return texture("seed" if stage == 0 else ("sprout" if stage == 1 else "%s_%d" % [crop, stage]))


## 描一圈深色外框的貼圖（四周多留一格）
static func texture(key: String) -> ImageTexture:
	if _cache.has(key):
		return _cache[key]
	var rows: Array = ART[key]
	var w := String(rows[0]).length()
	var h := rows.size()
	var sp: Dictionary = SPECIAL.get(key, {})
	var img := Image.create(w + 2, h + 2, false, Image.FORMAT_RGBA8)
	for y in h:
		for x in w:
			var ch: String = rows[y][x]
			if ch == "." or ch in ["D", "d"]:
				continue
			for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				img.set_pixel(x + 1 + d.x, y + 1 + d.y, INK)
	for y in h:
		for x in w:
			var ch: String = rows[y][x]
			if ch != ".":
				img.set_pixel(x + 1, y + 1, Color(String(sp.get(ch, PAL[ch]))))
	_cache[key] = ImageTexture.create_from_image(img)
	return _cache[key]
