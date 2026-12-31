extends RefCounted
## 像素寵物（2026-11-24，--pixel 時 Critters.draw／draw_extra 改用這個；外觀重新設計，不照原本的向量版）。
## 側面朝右的 Q 版小動物，只點填色，外框在快取時自動描一圈（腳與腳之間、身體底部也有輪廓）。
## rows：站姿；step：走路時換掉最後幾列；marks：花紋疊在上面；pal：代號對應顏色。

const OUTLINE := "#3a2414"
const COMMON := {"E": "#2b1a10", "W": "#fffaf0", "n": "#e3d7c3", "A": "#f2b33d", "T": "#e9c9a0", "D": "#4e301c",
	"w": "#fffaf0", "e": "#2b1a10", "C": "#f59a94"}  # w = 眼睛亮點、e = 眼睛下半、C = 腮紅（2026-12-15 兌換碼寵物重畫）

const CAT := [
	"..........B.......B.",
	"..........BB.....BB.",
	".B........BPBBBBBPB.",
	"BB.......BBBBBBBBBBB",
	"BB.......BBBBBBBBBBB",
	"BB.......BBwEBBBwEBB",
	".BB......BBeeBBBeeBB",
	".BB.BBBBBCBBBLPLBBCB",
	"..BBBBBBBBBBLLLLLBB.",
	"..BBBBBBBBBBBBBBBB..",
	"..BBBBBBBBBBBLLLBb..",
	"..BBBBBBBBBBBLLLBb..",
	"..bBBLLLLLLBBBBBBb..",
	"...BB.BB...BB.BB....",
	"...LL.LL...LL.LL....",
]
const CAT_STEP := [
	"..BB..BB..BB..BB....",
	".LL....LL.LL....LL..",
]
const DOG := [
	"..........B.....B...",
	"..........BB...BB...",
	"..BBB.....BPBBBPB...",
	".BBBBB...BBBBBBBBB..",
	".BBLLB...BBLBBBLBBB.",
	".BBLBB...BBwEBBwEBB.",
	"..BBB....BLeeBBeeLB.",
	"...BBBBBBCLLLDDLLCB.",
	"..BBBBBBBBLLLELLLLB.",
	"..BBBBBBBBBLLLLLLB..",
	"..BBBBBBBBBBLLLLBb..",
	"..BBBBBBBBBBLLLLBb..",
	"..bBBLLLLLLBBLLBBb..",
	"...BB.BB...BB.BB....",
	"...LL.LL...LL.LL....",
]
const FOX := [
	"..........B...B...",
	"..........BP.PB...",
	"BB........BBBBBBB.",
	"BBBB.....BBBBBBBBB",
	"BBBBB....BBEBBBEBB",
	"LBBBBB...BBLLLLLLE",
	"LLBBBBBBBBBBLLLLB.",
	".LLBBBBBBBBBBBLBb.",
	"...BBBBBBBBBBBBBb.",
	"...BBLLLLLLLLBBb..",
	"...DD.DD...DD.DD..",
	"...DD.DD...DD.DD..",
]
const FOX_STEP := [
	"..DD..DD..DD..DD..",
	".DD....DD.DD....DD",
]
const RABBIT := [
	".......BB.BB..",
	".......BP.BP..",
	".......BP.BP..",
	".......BP.BP..",
	"......BBBBBBB.",
	".....BBBEBBBEB",
	".....BLBBBPBLB",
	".LL.BBBLLLLBB.",
	"LLLBBBBBBBBBB.",
	".LBBBBBBBBBBb.",
	"..BBBBLLLLBBb.",
	"..BBB....BBB..",
]
## 長耳兔（兌換碼 Hana，2026-11-25）：焦糖色、耳朵特別長，耳尖往外翻
const LOP := [
	"......BB...BB.",
	".......BB.BB..",
	".......BP.BP..",
	".......BP.BP..",
	".......BP.BP..",
	".......BP.BP..",
	".......BP.BP..",
	"......BBBBBBB.",
	".....BBBEBBBEB",
	".....BLBBBPBLB",
	".LL.BBBLLLLBB.",
	"LLLBBBBBBBBBB.",
	".LBBBBBBBBBBb.",
	"..BBBBLLLLBBb.",
	"..BBB....BBB..",
]
const OWL := [
	".B........B.",
	".BB......BB.",
	".BBBBBBBBBB.",
	"BBWWWBBWWWBB",
	"BWEEWBBWEEWB",
	"BWWWWAAWWWWB",
	"BBBBBAABBBBB",
	"BBYYYYYYYYBB",
	"BBYYyYYyYYBB",
	"BBYyYYyYYyBB",
	".BBYYYYYYBB.",
	"..BBBBBBBB..",
	"...AA..AA...",
]
const HEDGEHOG := [
	"...H.H.H.H......",
	"..HHHHHHHHH.....",
	".HHhHHhHHhHH....",
	"HHHHHHHHHHHHLL..",
	"HhHHhHHhHHLLELL.",
	"HHHHHHHHHHLLLLLP",
	".HHhHHHhHHHLLLL.",
	"..LLLLLLLLLLLL..",
	"..LL..LL...LL...",
]
const HEDGEHOG_STEP := ["...LL..LL..LL..."]
const SQUIRREL := [
	".BBB............",
	"BBBBB.....B.B...",
	"BBLBBB....BBBB..",
	"BBLLBB...BBBBBB.",
	".BBLBB...BBEBBB.",
	"..BBBB...BLLBBP.",
	"...BBBB.BBBLLB..",
	"....BBBBBBLLLB..",
	".....BBBBBLLLBB.",
	".....BBBBBLLLB..",
	"......BB...BB...",
]
## 淺藍綿羊（2026-11-25 第三版，開發者：「狠狠的翻新」「是淺藍色的羊」）：整隻都是淺藍色——
## 一團上下都圓凸的雲朵身體、頭頂一撮蓬毛、淡藍白的大臉、側邊一大圈暗紅捲角、紫色大眼睛（亮點＋下半淺紫）、
## 粉紅腮紅、紅項圈掛金鈴鐺、淺藍灰的短腿；外框用柔和的藍色，不用接近黑的深色
const SHEEP := [
	"..............UVVU....",
	"...UVU.UVU...UVVVVU...",
	".UVVVUVVVUUVUVVUUVVU..",
	"UVVUUUUVUUUHHHHUUUUUU.",
	"VUUUUUUUUUHhUUHFFFFFF.",
	"UUuUUUUUuUHUHhHFFFEWFF",
	"UUUUUuUUUUHUhHFFFFeeFF",
	"UUUUUUUUUUuhHfFFFFeeFF",
	"UuUUUUuUUUUUUUFFFFPFFd",
	"UUUUUUUUUUUuUUUfFFFFf.",
	"uUUUuUUUUUUUUURRRRR...",
	".uUUUUUuUUUUuUu.GG....",
	".uuUuuuUuuUuuu..Gg....",
	"...kk.kk..kk.kk.......",
	"...kk.kk..kk.kk.......",
	"...dd.dd..dd.dd.......",
]
const SHEEP_STEP := [
	"..kk.kk...kk.kk.......",
	".dd...dd.dd...dd......",
]
const GORILLA := [
	"......MMMMMM......",
	".....MMMMMMMM.....",
	"....MMQQQQQQMM....",
	"....MQEQQQQEQM....",
	"....MQQQmmQQQM....",
	"....MMQQQQQQMM....",
	"..MMMMMMMMMMMMMM..",
	".MMMMMQQQQQQMMMMM.",
	"MMM.MQQQQQQQQM.MMM",
	"MMM.MQQQQQQQQM.MMM",
	"MM..MMQQQQQQMM..MM",
	"QQ..MMMMMMMMMM..QQ",
	"....MMMM..MMMM....",
	"....MMM....MMM....",
	"...MMMM....MMMM...",
]
## 跳舞：雙手舉高（換掉 r2～r11）
const GORILLA_UP := [
	"......MMMMMM......",
	".....MMMMMMMM.....",
	"QQ..MMQQQQQQMM..QQ",
	"MM..MQEQQQQEQM..MM",
	"MM..MQQQmmQQQM..MM",
	"MMM.MMQQQQQQMM.MMM",
	".MMMMMMMMMMMMMMMM.",
	"..MMMMQQQQQQMMMM..",
	"....MQQQQQQQQM....",
	"....MQQQQQQQQM....",
	"....MMQQQQQQMM....",
	"....MMMMMMMMMM....",
	"....MMMM..MMMM....",
	"....MMM....MMM....",
	"...MMMM....MMMM...",
]

## 2026-11-29 第 8～10 章頭目（開發者：「請生成新動物」）：青蛙、小豬、蝙蝠、小鹿、企鵝、小龍
const FROG := [
	"..BBB....BBB..",
	".BWEWB..BWEWB.",
	".BBBBBBBBBBBB.",
	"BBBBBBBBBBBBBB",
	"BBPBBBBBBBBPBB",
	"BBbbbbbbbbbbBB",
	".BLLLLLLLLLLB.",
	"BBLLLLLLLLLLBB",
	"BB.BB....BB.BB",
]
const PIG := [
	"..........BB....",
	".........BBBB...",
	"..BBBBBBBBBBBBB.",
	".BBBBBBBBBBBEBPP",
	"BBBBBBBBBBBBBBPD",
	"bBBBBBBBBBBBBBB.",
	".BBBBBBBBBBBBBB.",
	".BBLLLLLLLLLLBB.",
	"..BBBBBBBBBBBB..",
	"..BB.BB..BB.BB..",
	"..DD.DD..DD.DD..",
]
const PIG_STEP := [
	".BB..BB.BB..BB..",
	".DD..DD.DD..DD..",
]
const BAT := [
	"....B......B....",
	"....BB....BB....",
	"B...BBBBBBBB...B",
	"BB..BEBBBBEB..BB",
	"BBB.BBBPPBBB.BBB",
	"BBBBBBWBBWBBBBBB",
	".BBBBBBBBBBBBBB.",
	"..B.BBbbbbBB.B..",
	"......B..B......",
]
const BAT_UP := [
	"B...B......B...B",
	"BB..BB....BB..BB",
	"BBB.BBBBBBBB.BBB",
	".BBBBEBBBBEBBBB.",
	"..BBBBBPPBBBBB..",
	"....BBWBBWBB....",
	"....BBBBBBBB....",
	"....BBbbbbBB....",
	"......B..B......",
]
const DEER := [
	"..........N..N..",
	"..........NN.N..",
	"...........NNN..",
	"..........BBBB..",
	".........BBEBBB.",
	".........BBBBBD.",
	"..........BBB...",
	"..BBBBBBBBBBB...",
	".LBBWBBBWBBBB...",
	"..BBBBWBBBBB....",
	"..BBLLLLLLBB....",
	"..B.B....B.B....",
	"..B.B....B.B....",
	"..D.D....D.D....",
]
const DEER_STEP := [
	".B..B...B..B....",
	".B...B...B..B...",
	".D...D...D..D...",
]
const PENGUIN := [
	"...BBBBBB...",
	"..BBBBBBBB..",
	".BBWWBBWWBB.",
	".BBWEBBWEBB.",
	".BBWWAAWWBB.",
	".BBWWWWWWBB.",
	"BBWWWWWWWWBB",
	"BBWWWWWWWWBB",
	"BBWWWWWWWWBB",
	".BWWWWWWWWB.",
	".BBWWWWWWBB.",
	"..BBBBBBBB..",
	"..AAA..AAA..",
]
const DRAGON := [
	"..........b.b.....",
	"..........BBBB....",
	".........BBBEBB...",
	"..bb.....BBBBBBBB.",
	".bbbb...BBBBBB....",
	"bbbbbb..BBBBB.....",
	".bbbbbBBBBBBB.....",
	"....BBBBBBBBBB....",
	"...BBBLLLLLBBBB...",
	".BBBBBLLLLLBBBB...",
	"BB..BBBLLLBBBB....",
	"B....BBBBBBBB.....",
	".....BB...BB......",
]

## 2026-12-19 森林木匠：戴草帽、穿綠圍裙的熊（坐姿，正面）
const BEAR := [
	"..........YYYYYY..........",
	"...BBB...YYYYYYYY...BBB...",
	"..BBPPB..YYYYYYYY..BPPBB..",
	"..BBPPB.RRRRRRRRRR.BPPBB..",
	"..BBBYYYRRRRRRRRRRYYYBBB..",
	".YYYYYYYYYYYYYYYYYYYYYYYY.",
	"...yyyyyyyyyyyyyyyyyyyy...",
	"...BBBBBBBBBBBBBBBBBBBB...",
	"...BBBBwEBBBBBBBBwEBBBB...",
	"...BBBBeeBBBBBBBBeeBBBB...",
	"...BBCCBBLLLLLLLLBBCCBB...",
	"...BBBBBLLLDDDDLLLBBBBB...",
	"....BBBBLLLLDDLLLLBBBB....",
	".....BBBBLLDLLDLLBBBB.....",
	"......BBBBLLDDLLBBBB......",
	"....bBBBGGBBBBBBGGBBBb....",
	"...BBBBBGGGGGGGGGGBBBBB...",
	"..BBBBBBGGGGGGGGGGBBBBBB..",
	"..BBBbBBGGGGGGGGGGBBbBBB..",
	"..BBBbBBGGGGGGGGGGBBbBBB..",
	"..BBBBBBGGGGGGGGGGBBBBBB..",
	"..bBBBBBGGGGGGGGGGBBBBBb..",
	".BBBBBBBggggggggggBBBBBBB.",
	"BLLLBBBBBBbbbbbbBBBBBBLLLB",
	"BLLLBBBBB........BBBBBLLLB",
	".BBBBBB............BBBBBB.",
]
const KINDS := {
	"fox": {"rows": FOX, "step": FOX_STEP, "pal": {"B": "#ec8a3f", "b": "#c66a2c", "L": "#fff6ea", "P": "#f29a9a"}},
	"rabbit": {"rows": RABBIT, "pal": {"B": "#f3ece0", "b": "#d9cfc0", "L": "#ffffff", "P": "#f4a6b8"}, "hop": true},
	"lop": {"rows": LOP, "pal": {"B": "#c9a27a", "b": "#a47e58", "L": "#f7ead6", "P": "#f4a6b8"}, "hop": true},
	"owl": {"rows": OWL, "pal": {"B": "#a5774a", "Y": "#ecd3a4", "y": "#c9a774"}},
	"hedgehog": {"rows": HEDGEHOG, "step": HEDGEHOG_STEP, "pal": {"H": "#7a5a3e", "h": "#5a4030", "L": "#e9c9a0", "P": "#4e301c"}},
	"squirrel": {"rows": SQUIRREL, "pal": {"B": "#c0773e", "b": "#9a5a2c", "L": "#f6dcb5", "P": "#4e301c"}, "hop": true},
	"cat_orange": {"rows": CAT, "step": CAT_STEP, "pal": {"B": "#f2a35a", "b": "#d9823a", "L": "#fff3e0", "P": "#f29a9a"},
		"marks": [2, ["..............b.....", ".b..........b.b.b...", "", "b...................", "", ".....b.b............", ".....b.b............", ".....b.b............", ".....b.b............"]]},
	"calico": {"rows": CAT, "step": CAT_STEP, "pal": {"B": "#fbf6ee", "b": "#e0d9cc", "L": "#ffffff", "P": "#f29a9a", "Z": "#f0a050", "X": "#3b3b3b"},
		"marks": [0, ["..........X.......Z.", "..........XX.....ZZ.", ".Z........X.X...Z.Z.", "ZZ.......XXX....ZZZZ", "ZZ.......XX......ZZZ", "", "", ".....ZZZ............", "....ZZZZ............", ".....ZZ..XXX........", ".........XXX........", "..........X........."]]},
	"shiba": {"rows": DOG, "step": CAT_STEP, "pal": {"B": "#e39b4f", "b": "#c27a35", "L": "#fff6ea", "P": "#f7c9a0", "R": "#d9434e"},
		"marks": [10, ["..........RRRRRRR...", ".............A......"]]},  # 紅項圈掛小鈴鐺
	"dog": {"rows": DOG, "step": CAT_STEP, "pal": {"B": "#a0703f", "b": "#7d5530", "L": "#f3e3c8", "P": "#d9a98a"}},
	"tiger": {"rows": CAT, "step": CAT_STEP, "pal": {"B": "#f2a03a", "b": "#d07e25", "L": "#fff6ea", "P": "#f29a9a", "M": "#3a2414"},
		"marks": [0, ["..........BB.....BB.", "", ".M............M.....", "............M.M.M...", "MM............M.....", "", ".MM.................", ".....M..M...........", "....M..M............", "....M..M..M.........", ".....M..M..........."]]},
	"bluesheep": {"rows": SHEEP, "step": SHEEP_STEP, "pal": {"U": "#bfe2fa", "u": "#8fc6ee", "V": "#e6f5fe", "F": "#e4f3fd", "f": "#bcdcf2",
		"E": "#3c2a5a", "e": "#9c6ae0", "W": "#ffffff", "P": "#f5a9b8", "d": "#4f6f96", "k": "#86a9d0",
		"H": "#9a2c34", "h": "#661a22", "G": "#f2c14e", "g": "#c8902a", "R": "#d9434e", "K": "#3f6690"}},
	"gorilla": {"rows": GORILLA, "pal": {"M": "#4a4a52", "m": "#2e2e34", "Q": "#b5a493"}},
	# 2026-11-26 限定套組的寵物
	"snowfox": {"rows": FOX, "step": FOX_STEP, "pal": {"B": "#f4f7fb", "b": "#cbd9e8", "L": "#ffffff", "P": "#9cc9ee", "D": "#8fa6c0"},
		"marks": [5, ["P.................", "PP................", ".PP..............."]]},  # 尾巴尖冰藍色
	"sakurabunny": {"rows": RABBIT, "pal": {"B": "#f9cddb", "b": "#eaa6bf", "L": "#fff4f8", "P": "#f27a9e", "F": "#ffffff", "Y": "#f5c84c"}, "hop": true,
		"marks": [3, ["..........F...", ".........FYF.."]]},  # 頭頂別一朵小花
	# 2026-11-29 第 8～10 章頭目（新動物）
	"frog": {"rows": FROG, "pal": {"B": "#6cbf4a", "b": "#3f8a2e", "L": "#e6f2a8", "P": "#f29a9a"}, "hop": true},
	"pig": {"rows": PIG, "step": PIG_STEP, "pal": {"B": "#f7b8c4", "b": "#e58fa2", "L": "#fde0e6", "P": "#e58fa2", "D": "#a8566a"}},
	"bat": {"rows": BAT, "pal": {"B": "#6a5a8a", "b": "#4a3e66", "P": "#f29ab0", "E": "#ffd84a", "W": "#ffffff"}},
	"deer": {"rows": DEER, "step": DEER_STEP, "pal": {"B": "#c08a56", "L": "#f6e2c4", "N": "#e8d4a0", "W": "#fff6d0"}},
	"penguin": {"rows": PENGUIN, "pal": {"B": "#3f4660", "b": "#2a2f44", "W": "#fbfaf6"}},
	"bear": {"rows": BEAR, "pal": {"B": "#a86c3e", "b": "#7d4c29", "L": "#f0cfa0", "P": "#e0a080", "Y": "#f5d67a", "y": "#c99a45", "R": "#c8483c", "G": "#5b9a62", "g": "#437a4c"}},
	"dragon": {"rows": DRAGON, "pal": {"B": "#4fb06a", "b": "#9b6bd6", "L": "#f5d98a", "P": "#f29a9a"}},
}

## 小屋畫面設定的像素大小（跟背景同一個格子）；0 = 用呼叫時給的大小
static var force_px := 0.0
static var _cache := {}


## 梅傑德不在這裡：一律用最原始的畫法（critters.gd 的 _medjed；2026-11-24、12-15 開發者兩次確認），不要再做像素版
static func has(kind: String) -> bool:
	return KINDS.has(kind)


## 疊出一格動畫並描外框，轉成同色連續段：[x, y, 長度, 代號]；回傳 [寬, 高, 連續段]
static func _frame(kind: String, step: bool, alt: bool) -> Array:
	var key := "%s|%s|%s" % [kind, step, alt]
	if _cache.has(key):
		return _cache[key]
	var spec: Dictionary = KINDS[kind]
	var src: Array = spec["rows"]
	if kind == "gorilla" and alt:
		src = GORILLA_UP
	elif kind == "bat" and alt:
		src = BAT_UP  # 拍翅膀
	var rows: Array = src.duplicate()
	if step and spec.has("step"):
		var st: Array = spec["step"]
		for i in st.size():
			rows[rows.size() - st.size() + i] = st[i]
	var w := String(rows[0]).length()
	var h := rows.size()
	var gw := w + 2
	var gh := h + 2
	var buf := PackedByteArray()
	buf.resize(gw * gh)
	buf.fill(46)
	for y in h:
		var row := String(rows[y])
		for x in w:
			buf[(y + 1) * gw + x + 1] = row.unicode_at(x)
	if spec.has("marks"):
		var mk: Array = spec["marks"]
		var r0: int = mk[0]
		var mrows: Array = mk[1]
		for i in mrows.size():
			var row := String(mrows[i])
			for x in mini(w, row.length()):
				var ch := row.unicode_at(x)
				var at := (r0 + i + 1) * gw + x + 1
				if ch != 46 and buf[at] != 46:
					buf[at] = ch
				elif ch != 46 and buf[at] == 46 and r0 + i < 2:
					buf[at] = ch  # 改耳朵形狀（例如老虎的圓耳朵）
	var out := buf.duplicate()
	for y in gh:
		for x in gw:
			if buf[y * gw + x] != 46:
				continue
			for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var nx := x + d.x
				var ny := y + d.y
				if nx >= 0 and ny >= 0 and nx < gw and ny < gh and buf[ny * gw + nx] != 46:
					out[y * gw + x] = 75  # "K"
					break
	var runs := []
	for y in gh:
		var x := 0
		while x < gw:
			var ch := out[y * gw + x]
			if ch == 46:
				x += 1
				continue
			var n := 1
			while x + n < gw and out[y * gw + x + n] == ch:
				n += 1
			runs.append([x, y, n, String.chr(ch)])
			x += n
	var res := [gw, gh, runs]
	_cache[key] = res
	return res


## c = 腳底中心、px = 一顆像素多大、face = 1 朝右 / -1 朝左；glow = 晚上眼睛發亮
static func draw(ci: CanvasItem, kind: String, c: Vector2, px: float, t: float, face: float = 1.0, moving: bool = false, glow: bool = false, lift: int = 0) -> void:
	if not KINDS.has(kind):
		return
	if force_px > 0.0:
		px = force_px
	c = (c / px).round() * px  # 對齊像素格子
	var spec: Dictionary = KINDS[kind]
	var step := moving and fmod(t * 8.0, TAU) < PI
	var alt := false
	var bob := 0
	match kind:
		"gorilla":
			alt = int(t * 2.6) % 2 == 1
			face = 1.0 if sin(t * 1.3) >= 0.0 else -1.0
			bob = 1 if alt else 0
		"bat":
			alt = int(t * 6.0) % 2 == 1
			bob = 2 + int(roundf(sin(t * 3.0) * 2.0))  # 飛在半空
		"rabbit", "squirrel", "lop", "frog":
			if moving:
				bob = 2 if absf(sin(t * 7.0)) > 0.5 else 0
			elif fmod(t + 1.7, 5.3) < 0.28:
				bob = 1  # 站著時偶爾輕輕跳一下（2026-12-02 開發者：「小松鼠定格在那很怪」）
	bob += lift
	var fr := _frame(kind, step, alt)
	var gw: int = fr[0]
	var gh: int = fr[1]
	var pal := {"K": Color(OUTLINE)}
	for k in COMMON:
		pal[k] = Color(String(COMMON[k]))
	var sp: Dictionary = spec["pal"]
	for k in sp:
		pal[k] = Color(String(sp[k]))
	# 一般動物也會眨眼（眼睛換成身體的顏色一下下）
	if not (kind in ["owl", "bluesheep"]) and pal.has("B") and fmod(t + 0.6, 3.9) < 0.13:
		pal["E"] = pal["B"]
		pal["w"] = pal["B"]  # 兩格高的眼睛：上半換成毛色，下半留著就是閉眼的一條線
	if kind == "owl":
		if glow:
			pal["E"] = Color("#ffe066")
		elif fmod(t, 3.7) < 0.12:
			pal["E"] = pal["B"]  # 眨眼
	elif kind == "bluesheep":
		if fmod(t + 1.3, 4.1) < 0.14:
			for k in ["E", "W", "e"]:
				pal[k] = pal["F"]  # 眨眼
			pal["e"] = pal["f"]  # 閉起來的眼睛：一條淡淡的線
		elif glow:
			pal["e"] = Color("#d9b8ff")  # 晚上眼睛發亮
	var x0 := roundf(c.x) - roundf(gw * 0.5) * px
	var y0 := roundf(c.y) - gh * px - bob * px
	var sc := Color(0.2, 0.12, 0.05, 0.22)
	ci.draw_rect(Rect2(x0 + 2 * px, roundf(c.y) - px, (gw - 4) * px, px), sc)
	ci.draw_rect(Rect2(x0 + 3 * px, roundf(c.y), (gw - 6) * px, px), sc)
	for r in fr[2]:
		var rx: int = r[0]
		var ry: int = r[1]
		var n: int = r[2]
		var col: Color = pal.get(r[3], Color.MAGENTA)
		var fx := rx if face > 0 else gw - rx - n
		ci.draw_rect(Rect2(x0 + fx * px, y0 + ry * px, n * px, px), col)
	if crown:
		_draw_crown(ci, fr[2], gw, face, x0, y0, px, 0.45 if kind == "squirrel" else 0.0)


## 頭目夥伴的小皇冠（2026-11-27）：戴在最上面一排像素（耳朵或頭頂）的正中間
static var crown := false
const CROWN := ["Y.Y.Y", "YYYYY", "YrYrY"]


## front：只看朝向那一側的這個比例以後（松鼠尾巴比頭高，皇冠不要戴到尾巴上）
static func _draw_crown(ci: CanvasItem, runs: Array, gw: int, face: float, x0: float, y0: float, px: float, front: float = 0.0) -> void:
	var top := 9999
	for r in runs:
		if int(r[0]) + int(r[2]) > int(gw * front):
			top = mini(top, int(r[1]))
	var lo := 9999
	var hi := -1
	for r in runs:
		if int(r[1]) != top or int(r[0]) + int(r[2]) <= int(gw * front):
			continue
		var fx: int = int(r[0]) if face > 0 else gw - int(r[0]) - int(r[2])
		lo = mini(lo, fx)
		hi = maxi(hi, fx + int(r[2]))
	var cx := (lo + hi) / 2 - 2
	var cy := top - 1
	var cols := {"Y": Color("#f2c14e"), "r": Color("#d9434e")}
	for pass_i in 2:  # 先畫一圈深色外框，再畫金色
		for y in CROWN.size():
			var row: String = CROWN[y]
			for x in row.length():
				if row[x] == ".":
					continue
				if pass_i == 0:
					ci.draw_rect(Rect2(x0 + (cx + x - 1) * px, y0 + (cy + y - 1) * px, 3 * px, 3 * px), Color(OUTLINE))
				else:
					ci.draw_rect(Rect2(x0 + (cx + x) * px, y0 + (cy + y) * px, px, px), cols[row[x]])
