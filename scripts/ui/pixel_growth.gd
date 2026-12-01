extends RefCounted
## 營地長出來的小東西（scripts/core/camp_growth.gd）的手點像素圖（2026-12-01）。
## 每個字元一顆像素，"." 透明；畫在屋外背景上（在家具底下），外圍自動描一圈深色。

const CampGrowth = preload("res://scripts/core/camp_growth.gd")
const INK := Color("#3a2414")

const PAL := {
	"G": "#5baa5a", "g": "#3f8a44", "H": "#86c96e",   # 葉子
	"T": "#a8763f", "t": "#7d5530", "E": "#ecc48e",   # 木頭
	"W": "#fffaf0", "Y": "#f5c84c", "y": "#e0a03a",   # 白、黃
	"R": "#e5484d", "r": "#b8363b", "P": "#f48fb1", "p": "#d0688e",
	"S": "#a3a9b3", "s": "#7c828c", "M": "#6f9a4a",   # 石頭、苔
	"B": "#6b8fd6", "b": "#4c6cb0", "O": "#f2a65a", "o": "#d27f3a",
	"C": "#9fe8f0", "c": "#5fbfd6", "V": "#b58ce8", "v": "#8a62c4",
	"K": "#2f6a3a", "k": "#24502c", "N": "#e8dcc0",
}

const SPR := {
	"sprout": [
		"G...G",
		"HG.GH",
		".GgG.",
		"..g..",
		"..g..",
	],
	"stump": [
		".EEEE.",
		"TEtEET",
		"TTtTTT",
		"TtTTtT",
		"tTTTTt",
	],
	"dandelion": [
		".W.W.",
		"W.W.W",
		".W.W.",
		"..g..",
		"..g..",
		".Gg..",
		"..g..",
	],
	"woodpile": [
		"..EtE..",
		".EtEtE.",
		"EtEtEtE",
		"TTTTTTT",
	],
	"daisy": [
		".W.",
		"WYW",
		".W.",
		".g.",
		"Gg.",
		".g.",
	],
	"mushroom": [
		".RRR.",
		"RWRRR",
		"RRRWR",
		".NNN.",
		"..N..",
	],
	"tulip": [
		"P.P",
		"PPP",
		"pPp",
		".g.",
		"Gg.",
		".gG",
	],
	"clover": [
		".G.G.",
		"GHGHG",
		".GGG.",
		"..g..",
	],
	"shell": [
		"..O..",
		".OoO.",
		"OoOoO",
		"oOoOo",
	],
	"pebbles": [
		".SS....",
		"SSss.S.",
		"sss.Sss",
	],
	"reed": [
		"o...o",
		"o.o.o",
		"g.o.g",
		"g.g.g",
		"gGgGg",
		".ggg.",
	],
	"starfish": [
		"..O..",
		"OOOOO",
		".OOO.",
		"O...O",
	],
	"fern": [
		"G...G",
		".G.G.",
		"G.g.G",
		".GgG.",
		"..g..",
	],
	"rock": [
		".MMM..",
		"MSSSM.",
		"SSsSSs",
		"sSSsss",
	],
	"bluebell": [
		".B..",
		"BbB.",
		"b..B",
		".gBb",
		".g..",
		"Gg..",
	],
	"pinelet": [
		"..K..",
		".KKk.",
		"..K..",
		".KKK.",
		"KKkKk",
		"..t..",
	],
	"glowshroom": [
		".CCC.",
		"CcWCC",
		"CCCcC",
		".NNN.",
		"..N..",
	],
	"starflower": [
		"..Y..",
		".YyY.",
		"YYWYY",
		".Y.Y.",
		"..g..",
		".Gg..",
	],
	"crystal": [
		".C..",
		"CWc.",
		"Cc.C",
		"cCcc",
	],
	"moonflower": [
		".VV.",
		"VWVv",
		".Vv.",
		"..g.",
		".Gg.",
		"..g.",
	],
	"birch": [
		"...GGG...",
		".GGHGGG..",
		"GGGGHGGG.",
		"GHGGGGGGG",
		".GGGgGGHG",
		"..GgWgGG.",
		"....W....",
		"....W....",
		"....s....",
		"....W....",
		"...WW....",
	],
	"rosebush": [
		"..R.GG.R..",
		".GRGGHGRG.",
		"GGGGRGGGGG",
		"RGHGGGGRGG",
		"GGGRGGHGGR",
		".GgGgGgGg.",
	],
	"driftwood": [
		".......TT..",
		"...TTTTtT..",
		".TTtTTTTTT.",
		"TtTTTtTTTtT",
		".SS..SSs...",
	],
	"spruce": [
		"....K....",
		"...KKk...",
		"..KKKkk..",
		"....K....",
		"..KKKKk..",
		".KKKKKkk.",
		"...KKK...",
		".KKKKKKk.",
		"KKKKKKKkk",
		"....t....",
		"....t....",
	],
	"crystal_big": [
		"...C.....",
		"..CWc..C.",
		"..CWc.CWc",
		".VCcc.Ccc",
		"VWvCc.Cc.",
		"Vvv.Cccc.",
		"SSsSSsSS.",
	],
}


## 主題區全過的地標（CampGrowth.LANDMARKS），站在營地遠方的籬笆後面
const LM := {
	"lm_workbench": [
		".....ss.......",
		".....sS...R...",
		"EEEEEEEEEEEEEE",
		"TTTTTTTTTTTTTT",
		".Tt.......tT..",
		".Tt..EEE..tT..",
		".Tt..TTT..tT..",
		".Tt.......tT..",
	],
	"lm_flower_arch": [
		"...PGPGPGP...",
		"..GP.....PG..",
		".PG.......GP.",
		".G.........G.",
		"PG.........GP",
		"T...........T",
		"TP..........T",
		"G...........G",
		"T...........T",
		"T..........PT",
		"TG.........GT",
		"T...........T",
	],
	"lm_lighthouse": [
		"...YYY...",
		"..RRRRR..",
		"..sCCCs..",
		"..sCYCs..",
		"..RRRRR..",
		".RRRRRRR.",
		"..WWWWW..",
		"..WWWWW..",
		"..RRRRR..",
		"..RRRRR..",
		"..WWWWW..",
		"..WWsWW..",
		"..RRRRR..",
		"..RRRRR..",
		".WWWWWWW.",
		".WWWWWWW.",
		".RRRRRRR.",
		".RRRRRRR.",
		"WWWWtWWWW",
		"WWWWtWWWW",
		"SSSSSSSSS",
	],
	"lm_hot_spring": [
		"...W....W.......",
		"....W....W..W...",
		"...W....W....W..",
		"..SSSsSSSSsSS...",
		".SCCCCCCCCCCCSs.",
		"SsCcCCCCCcCCCCS.",
		".SSCCCCCCCCCSSs.",
		"..sSSSsSSSSSs...",
	],
	"lm_star_tower": [
		".....Y.....",
		"....YYY....",
		".....Y.....",
		".....t.....",
		"...TTTTT...",
		"..TEEEEET..",
		"..T.sss.T..",
		"..TTTTTTT..",
		"...T...T...",
		"...TT.TT...",
		"...T.T.T...",
		"...TT.TT...",
		"...T...T...",
		"..T.T.T.T..",
		"..TT...TT..",
		"..T.T.T.T..",
		"..T.....T..",
		".TT.....TT.",
		".T.......T.",
		"TTTTTTTTTTT",
	],
}


## 蓋好的地標（主題編號清單）：腳底在地平線下一點
static func paint_landmarks(img: Image, themes: Array, hz: int, snowy: bool = false) -> void:
	var w := img.get_width()
	var h := img.get_height()
	for t in themes:
		var spec: Dictionary = CampGrowth.LANDMARKS[int(t)]
		put(img, String(spec["id"]), int(float(spec["x"]) * w), hz + maxi(3, int(h * 0.05)), snowy)


static func rows_of(kind: String) -> Array:
	if LM.has(kind):
		return LM[kind]
	return SPR.get(kind, SPR["sprout"])


static func size_of(kind: String) -> Vector2i:
	var rs: Array = rows_of(kind)
	return Vector2i(String(rs[0]).length(), rs.size())


## 貼到 Image 上（腳底中間在 fx, fy）
static func put(img: Image, kind: String, fx: int, fy: int, snowy: bool = false) -> void:
	var rs: Array = rows_of(kind)
	var h := rs.size()
	var w := String(rs[0]).length()
	var x0 := fx - (w >> 1)
	var y0 := fy - h
	var solid := func(cx: int, cy: int) -> bool:
		return cx >= 0 and cy >= 0 and cx < w and cy < h and String(rs[cy])[cx] != "."
	for cy in range(-1, h + 1):
		for cx in range(-1, w + 1):
			var px := x0 + cx
			var py := y0 + cy
			if px < 0 or py < 0 or px >= img.get_width() or py >= img.get_height():
				continue
			if solid.call(cx, cy):
				var ch := String(rs[cy])[cx]
				var col := Color(String(PAL.get(ch, "#ff00ff")))
				if snowy and cy == 0:
					col = col.lerp(Color.WHITE, 0.6)  # 下雪時頂端蓋一點白
				img.set_pixel(px, py, col)
			elif solid.call(cx - 1, cy) or solid.call(cx + 1, cy) or solid.call(cx, cy - 1) or solid.call(cx, cy + 1):
				img.set_pixel(px, py, INK)


## 把整串長出來的東西畫上去（CampGrowth.list 的結果）
static func paint(img: Image, items: Array, snowy: bool = false) -> void:
	var w := img.get_width()
	var h := img.get_height()
	for it: Dictionary in items:
		var f := foot(it, w, h)
		put(img, String(it["kind"]), f.x, f.y, snowy)


## 剛長出來的東西：腳底的位置（畫面像素格子），給 CabinView 畫閃光
static func foot(it: Dictionary, gw: int, gh: int) -> Vector2i:
	if int(it.get("slot", -1)) >= 0:
		return CampGrowth.path_foot(int(it["slot"]), gw, gh)
	var p: Vector2 = it["pos"]
	return Vector2i(int(p.x * gw), int(p.y * gh))
