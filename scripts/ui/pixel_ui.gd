extends RefCounted
## 像素風介面（--pixel，2026-11-24）：主頁的面板、按鈕、圖示、標誌改用一格一格的像素畫，
## 取代平滑的圓角卡片與向量圖示，讓介面和像素場景是同一個畫風。
## 面板是九宮格貼圖（StyleBoxTexture，中間與邊用「重複」而不是拉伸，木紋、紙紋才不會被拉長）。

const PixelPerson = preload("res://scripts/ui/pixel_person.gd")
const Ui = preload("res://scripts/ui/ui.gd")

const U := 3                       # 面板上一格像素 = 3px
const INK := Color("#3a2414")
const WOOD := Color("#a8703f")
const WOOD_DARK := Color("#7a4f2e")
const PAPER := Color("#f6e7c8")
const CREAM := Color("#fff4dc")
const ICONS := ["coin", "star", "gear", "blocks", "tower", "book", "house", "trophy", "bag"]
## 2026-11-25：手點的 16×16 圖示（開發者：「有些物品還是沒有像素化」）——道具（提示燈泡、撤銷、暫存 +1）、免廣告、
## 愛心、推動、鉛筆、小日曆、留言板貼紙（花、葉子、腳印、杯子）。字元對應 pal 的顏色，外框在 icon() 自動描
const GRID_ICONS := {
	# 鎖頭（2026-11-26：取代「鎖頭」表情符號，網頁版沒有系統字型可以顯示它）
	"lock": {"pal": {"S": "#8a8a96", "s": "#5f5f6b", "G": "#f2c14e", "g": "#c9971f", "K": "#5a4320"}, "rows": [
		"................",
		"................",
		".....SSSSSS.....",
		"....SS....SS....",
		"....S......s....",
		"....S......s....",
		"....S......s....",
		"...GGGGGGGGGG...",
		"...GGGGGGGGGg...",
		"...GGGGKKGGGg...",
		"...GGGGKKGGGg...",
		"...GGGGGKGGGg...",
		"...GGGGGKGGGg...",
		"...GGGGGGGGGg...",
		"...gggggggggg...",
		"................",
	]},
	"bulb": {"pal": {"L": "#ffe680", "l": "#f2c14e", "W": "#fffbe6", "F": "#e8823a", "S": "#c4c4cc", "s": "#8a8a96"}, "rows": [
		"................",
		"......LLLL......",
		"....LLLLLLLL....",
		"...LWWLLLLLLL...",
		"...LWLLLLLLLl...",
		"...LLLFLLFLLl...",
		"...LLLLFFLLLl...",
		"...LLLLFFLLll...",
		"....LLLFFLLl....",
		".....LLFFLl.....",
		"......SSSS......",
		"......ssss......",
		"......SSSS......",
		".......ss.......",
		"................",
		"................",
	]},
	"undo": {"pal": {"B": "#6baed6", "b": "#4a8bb8", "W": "#bfe0f2"}, "rows": [
		"................",
		"................",
		"....B...........",
		"...BB...........",
		"..BBBWWWWWWB....",
		".BBBBBBBBBBBB...",
		"..BBB......bBB..",
		"...BB.......bBB.",
		"....B.......bBB.",
		"............bBB.",
		"...........bBB..",
		"....BBBBBBBBBB..",
		"....bbbbbbbbb...",
		"................",
		"................",
		"................",
	]},
	"slot": {"pal": {"G": "#5baa5a", "g": "#3f8a42", "W": "#ffffff", "C": "#fff3dc", "c": "#e8d8b8", "R": "#e8735a", "r": "#c0563f"}, "rows": [
		"................",
		"..........GGG...",
		".........GGWGG..",
		"........GGGWGGG.",
		"........GWWWWWG.",
		"........GGGWGGg.",
		".........GGWGg..",
		"..........ggg...",
		"................",
		"................",
		".CCC..CCC..RRR..",
		".CcC..CcC..RrR..",
		".Ccc..Ccc..Rrr..",
		"................",
		"................",
		"................",
	]},
	"heart": {"pal": {"H": "#e5484d", "h": "#b8323a", "W": "#ffc2c2"}, "rows": [
		"....H......H....",
		"..HHHHHHHHHHHH..",
		".HHHHHHHHHHHHHH.",
		".HHHHHHHHHHHHHH.",
		".HHHWWHHHHHHHHH.",
		".HHHWHHHHHHHHHH.",
		".HHHHHHHHHHHHHh.",
		".HHHHHHHHHHHHhh.",
		".HHHHHHHHHHHhhh.",
		"..HHHHHHHHHhhh..",
		"...HHHHHHHhhh...",
		"...HHHHHHhhhh...",
		".....HHHhhh.....",
		"......Hhhh......",
		".......hh.......",
		"................",
	]},
	"noads": {"pal": {"T": "#8b5a3c", "S": "#9fd0f0", "s": "#e6f5fe", "R": "#e5484d"}, "rows": [
		".......RR.......",
		"....RRRRRRRR....",
		"...RRR....RRR...",
		"..RR.T....T.RR..",
		".RR...T..T.R.RR.",
		".RRTTTTTTTRTTRR.",
		".R.TSSSSSRSST.R.",
		"RR.TSssSRSSST.RR",
		"RR.TSSSRSSSST.RR",
		".R.TSSRSSSSST.R.",
		".RRTSRSSSSSSTRR.",
		".RRTRSSSSSSSTRR.",
		"..RRTTTTTTTTRR..",
		"...RRR....RRR...",
		"....RRRRRRRR....",
		".......RR.......",
	]},
	"push": {"pal": {"C": "#fff3dc", "R": "#e8735a", "B": "#6baed6", "c": "#e8d8b8", "r": "#c0563f", "b": "#4a8bb8", "K": "#4a3420"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"................",
		"CCCC.RRRR.BBBB..",
		"CCCc.RRRr.BBBb..",
		"CCCc.RRRr.BBBb..",
		"Cccc.Rrrr.Bbbb..",
		"................",
		"................",
		"..KKKKKKKKKKK...",
		".........KK.....",
		"................",
		"................",
		"................",
	]},
	# 相本：紅色封面貼一張照片，跟營地那本一樣（2026-12-28：說明卡原本借用鉛筆）
	"album": {"pal": {"s": "#8f2f2f", "R": "#b8433f", "L": "#d9635c", "W": "#fffaf0", "P": "#e8d8b8", "B": "#9fd0ea", "G": "#7cb668", "Y": "#ffe066"}, "rows": [
		"................",
		"..ssLLLLLLLLL...",
		"..ssRRRRRRRRRP..",
		"..ssRWWWWWWWRP..",
		"..ssRWBBBYBWRP..",
		"..ssRWBBBBBWRP..",
		"..ssRWBBGBBWRP..",
		"..ssRWBGGGBWRP..",
		"..ssRWGGGGGWRP..",
		"..ssRWWWWWWWRP..",
		"..ssRRRRRRRRRP..",
		"..ssRRRRRRRRRP..",
		"..ssRRRRRRRRRP..",
		"..ssPPPPPPPPPP..",
		"................",
		"................"]},
	"brush": {"pal": {"Y": "#f5c84c", "y": "#d9a33a", "P": "#e89ab8", "T": "#ecd3a4", "K": "#4a3420", "R": "#e8735a", "G": "#3fa34d", "B": "#6baed6"}, "rows": [
		"................",
		"............PP..",
		"...........PPPP.",
		"..........YYPP..",
		".........YYYy...",
		"........YYYy....",
		".......YYYy.....",
		"......YYYy......",
		".....YYYy.......",
		"....TYYy........",
		"...TTTy.........",
		"...KTT..........",
		"................",
		".......RR.GG.BB.",
		".......RR.GG.BB.",
		"................",
	]},
	"calendar_s": {"pal": {"R": "#e5484d", "r": "#b8323a", "W": "#fffaf0", "w": "#e8d8b8", "K": "#4a3420", "D": "#c9b593"}, "rows": [
		"................",
		"....K.....K.....",
		"..RRKRRRRRKRRR..",
		"..RRRRRRRRRRRR..",
		"..rrrrrrrrrrrr..",
		"..WWWWWWWWWWWW..",
		"..WDWDWDWDWDWW..",
		"..WWWWWWWWWWWW..",
		"..WDWDWDWKKWWW..",
		"..WWWWWWWKKWWW..",
		"..WDWDWDWDWDWW..",
		"..WWWWWWWWWWWW..",
		"..wwwwwwwwwwww..",
		"................",
		"................",
		"................",
	]},
	"flower": {"pal": {"P": "#f48fb1", "p": "#d96a92", "Y": "#f5c84c", "y": "#d9a33a"}, "rows": [
		"................",
		"......PPP.......",
		".....PPPPP......",
		"..PP.PPPPP.PP...",
		".PPPP.PPP.PPPP..",
		".PPPPP...PPPPP..",
		"..PPPP.YY.PPP...",
		"......YYYy......",
		"......YYyy......",
		"..PPPP.yy.PPPP..",
		".PPPPP...PPPPP..",
		".PPPp.PPP.pPPp..",
		"..pp.PPPPP.pp...",
		".....PPPPp......",
		"......ppp.......",
		"................",
	]},
	"fish": {"pal": {"D": "#3f78b0", "B": "#5fa3dc", "S": "#3f78b0", "W": "#d6ecfa", "K": "#3a2414"}, "rows": [
		"................",
		"................",
		"......DDDD......",
		"....DDBBBBDD....",
		"DD.DBBBBBBBBDD..",
		"DBDBBBBBBBBBBBD.",
		"DBBBSBBBBSBWKBD.",
		"DBBSBBBBSBBBBBB.",
		"DBBBSBBBBSBBBBD.",
		"DBDBWWWBWWWWWD..",
		"DD.DWWWWWWWWD...",
		"....DDWWWWDD....",
		"......DDDD......",
		"................",
		"................",
		"................",
	]},
	"leaf": {"pal": {"L": "#7bb04a", "l": "#5c8f36", "V": "#4f7f32", "W": "#a8d27a"}, "rows": [
		"................",
		"..........LLLL..",
		"........LLLLLL..",
		"......LLWLLLLL..",
		".....LLWLLLLVL..",
		"....LLWLLLLVLL..",
		"....LLLLLLVLLl..",
		"...LLLLLLVLLLl..",
		"...LLLLLVLLLl...",
		"...LLLLVLLLll...",
		"...LLLVLLLll....",
		"....LVLLlll.....",
		"....VLlll.......",
		"...V............",
		"..V.............",
		"................",
	]},
	"paw": {"pal": {"P": "#a8754a", "p": "#865a36", "W": "#c99b67"}, "rows": [
		"................",
		"................",
		"....PP....PP....",
		"...PPPP..PPPP...",
		"...PPPp..PPPp...",
		".PP.pp....pp.PP.",
		"PPPP........PPPP",
		"PPPp..PPPP..PPPp",
		".pp..PPWPPP..pp.",
		"....PPWPPPPP....",
		"...PPPPPPPPPP...",
		"...PPPPPPPPPp...",
		"....PPPPPPpp....",
		".....pppppp.....",
		"................",
		"................",
	]},
	"cup": {"pal": {"T": "#4fa89b", "t": "#3a8278", "W": "#8fd3c8", "S": "#c9c4bc", "C": "#6e4529"}, "rows": [
		"................",
		"......S...S.....",
		".....S...S......",
		"......S...S.....",
		".....S...S......",
		"................",
		"..TTTTTTTTTT....",
		"..TCCCCCCCCTTT..",
		"..TWTTTTTTTT.TT.",
		"..TWTTTTTTTT.TT.",
		"..TWTTTTTTTTTT..",
		"..TTTTTTTTTTT...",
		"...TTTTTTTTt....",
		"....tttttttt....",
		"................",
		"................",
	]},
	# 每日挑戰的集章卡：紅色圓印＋星星
	"stamp": {"pal": {"R": "#b8363b", "r": "#d9534f", "W": "#fbe3df"}, "rows": [
		"................",
		".....RRRRRR.....",
		"...RRrrrrrrRR...",
		"..RrrrrWWrrrrR..",
		"..RrrrrWWrrrrR..",
		".RrWWWWWWWWWWrR.",
		".RrrWWWWWWWWrrR.",
		".RrrrWWWWWWrrrR.",
		".RrrrWWWWWWrrrR.",
		".RrrWWWrrWWWrrR.",
		"..RrWWrrrrWWrR..",
		"..RrrrrrrrrrrR..",
		"...RRrrrrrrRR...",
		".....RRRRRR.....",
		"................",
		"................",
	]},
	# 採蘑菇小遊戲（memory_game.gd）：紅蘑菇、草叢
	"mushroom": {"pal": {"R": "#e5484d", "r": "#b8363b", "W": "#fffaf0", "w": "#e2d6c0"}, "rows": [
		"................",
		"................",
		"......RRRR......",
		"....RRWWRRRR....",
		"...RRWWWRRRRR...",
		"..RRRRWRRRWWRr..",
		"..RRRRRRRRWWRr..",
		".RWWRRRRRRRRRrr.",
		".RWWRRRRRRRRrrr.",
		".rrrrrrrrrrrrrr.",
		"......WWWW......",
		"......WWWw......",
		"......WWWw......",
		".....WWWWww.....",
		"................",
		"................",
	]},
	"bush": {"pal": {"L": "#8dbf5a", "G": "#5f8f3a", "g": "#456f2a"}, "rows": [
		"................",
		"................",
		"................",
		"................",
		"......GGG.......",
		"....GGLLGGG.....",
		"...GLLGGGGGGG...",
		"..GGLGGGGLGGGG..",
		"..GGGGGGLLGGgG..",
		".GGGLGGGGGGGGgG.",
		".GGGGGGGGGGgggG.",
		".gGGGGGGGgGGggg.",
		"..gggggggggggg..",
		"................",
		"................",
		"................",
	]},
	# 2026-12-08 開發者：圖示重複（人物／音樂盒／祭典共用花、商店／市集共用金幣、營火之夜用燈泡）→ 各畫一個
	"person": {"pal": {"H": "#7a4f2e", "F": "#f6c9a0", "f": "#e0a070", "K": "#3a2414", "S": "#5b8fd6", "s": "#3f6fb0"}, "rows": [
		"................",
		".....HHHHHH.....",
		"....HHHHHHHH....",
		"....HFFFFFFH....",
		"....FFKFFKFF....",
		"....FFFFFFFF....",
		".....FFffFF.....",
		"......FFFF......",
		"....SSSSSSSS....",
		"...SSSSSSSSSS...",
		"...SsSSSSSSsS...",
		"...SsSSSSSSsS...",
		"...FsSSSSSSsF...",
		"....SSSSSSSS....",
		"....ssssssss....",
		"................",
	]},
	"note": {"pal": {"N": "#8e6fc9", "n": "#6a4fa6"}, "rows": [
		"................",
		"......NNNNNNNN..",
		"......NNNNNNNN..",
		"......N......N..",
		"......N......N..",
		"......N......N..",
		"......N......N..",
		"......N......N..",
		"......N......N..",
		"...NNNN...NNNN..",
		"..NNNNN..NNNNN..",
		"..NNNNn..NNNNn..",
		"...nnn....nnn...",
		"................",
		"................",
		"................",
	]},
	"lantern": {"pal": {"K": "#5a4320", "G": "#f2c14e", "R": "#e5484d", "r": "#b8323a", "Y": "#f5c84c"}, "rows": [
		"................",
		"......KKKK......",
		".....GGGGGG.....",
		"....RRRRRRRR....",
		"...RRrRRRRrRR...",
		"..RRRrRRRRrRRR..",
		"..RRRrRRRRrRRR..",
		"..RRRrRRRRrRRR..",
		"..RRRrRRRRrRRR..",
		"..RRRrRRRRrRRR..",
		"...RRrRRRRrRR...",
		"....RRRRRRRR....",
		".....GGGGGG.....",
		".......YY.......",
		".......YY.......",
		"................",
	]},
	"stall": {"pal": {"R": "#e5735a", "W": "#fff4dc", "B": "#7a4f2e", "T": "#c98f52", "t": "#a8703f", "Y": "#f5c84c", "G": "#7bb04a"}, "rows": [
		"................",
		".RRWWRRWWRRWWRR.",
		".RRWWRRWWRRWWRR.",
		".RRWWRRWWRRWWRR.",
		".RRWWRRWWRRWWRR.",
		"..R.WW.RR.WW.R..",
		"..B..........B..",
		"..B..........B..",
		"..B..YY..GG..B..",
		"..B.YYYY.GG..B..",
		".TTTTTTTTTTTTTT.",
		".TttttttttttttT.",
		".TTTTTTTTTTTTTT.",
		"..B..........B..",
		"..B..........B..",
		"................",
	]},
	"fire": {"pal": {"O": "#e8823a", "Y": "#f5c84c", "W": "#fff1a8", "L": "#8a5a34", "l": "#6b4226"}, "rows": [
		"................",
		".......O........",
		"......OO........",
		"......OOO..O....",
		".....OOOO.OO....",
		"....OOYOOOOO....",
		"....OYYYOOOO....",
		"...OOYYYYOOO....",
		"...OYYWWYYOO....",
		"...OYYWWYYOO....",
		"....OYYYYOO.....",
		"..LL.OOOOO.LL...",
		"...LLLLLLLLL....",
		"..LLllLLLllLL...",
		"..ll.......ll...",
		"................",
	]},
	"pot": {"pal": {"S": "#c4c4cc", "K": "#5a4320", "P": "#8a8a96", "p": "#5f5f6b"}, "rows": [
		"................",
		"....S....S......",
		".....S....S.....",
		"....S....S......",
		"................",
		"..KKKKKKKKKKKK..",
		".K.PPPPPPPPPP.K.",
		".KKPPPPPPPPPPKK.",
		"...PPpPPPPPPP...",
		"...PPpPPPPPPP...",
		"...PPpPPPPPPP...",
		"...PPpPPPPPPP...",
		"....PPPPPPPP....",
		".....pppppp.....",
		"................",
		"................",
	]},
	"map": {"pal": {"M": "#f6e7c8", "m": "#d9c49a", "R": "#e5484d", "G": "#7bb04a", "X": "#3a2414"}, "rows": [
		"................",
		"..MMMM....MMMM..",
		"..MMMMMMMMMMMM..",
		"..MMmMMMMMMmMM..",
		"..MMmMMRMMMmMM..",
		"..MMmMMMRMMmMM..",
		"..MMmMMMMRMmMM..",
		"..MMmGGMMRMmMM..",
		"..MMmGGGMMRmMM..",
		"..MMmMGGMMXmMM..",
		"..MMmMMMMMMmMM..",
		"..MMmMMMMMMmMM..",
		"..MMMMMMMMMMMM..",
		"..MMMM....MMMM..",
		"................",
		"................",
	]},
}
const ICON_ALIAS := {"sticker": "heart"}

static var _boxes := {}
static var _icons := {}
static var _cal: ImageTexture


static func on() -> bool:
	return PixelPerson.enabled


## 深色底用奶油色字、淺色底用深咖啡字
static func ink_for(face: Color) -> Color:
	return CREAM if face.get_luminance() < 0.6 else INK


# ================= 面板與按鈕 =================

## 九宮格樣式：kind = "wood"（木板）、"paper"（紙）、"plain"（純色）；depth > 0 是實體按鍵底下的厚邊
## line = 外框色（預設墨色；選中的卡片可以用強調色）
static func box(face: Color, kind: String = "paper", depth: int = 0, pressed: bool = false, line: Color = INK) -> StyleBoxTexture:
	var key := "%s|%s|%d|%s|%s" % [face.to_html(), kind, depth, pressed, line.to_html()]
	if not _boxes.has(key):
		_boxes[key] = ImageTexture.create_from_image(_box_img(face, kind, depth, pressed, line))
	var c := 3
	var sb := StyleBoxTexture.new()
	sb.texture = _boxes[key]
	sb.texture_margin_left = c * U
	sb.texture_margin_right = c * U
	sb.texture_margin_top = (c + (depth if pressed else 0)) * U
	sb.texture_margin_bottom = (c + (0 if pressed else depth)) * U
	sb.axis_stretch_horizontal = StyleBoxTexture.AXIS_STRETCH_MODE_TILE
	sb.axis_stretch_vertical = StyleBoxTexture.AXIS_STRETCH_MODE_TILE
	sb.content_margin_left = 18
	sb.content_margin_right = 18
	sb.content_margin_top = 12 + (depth * U if pressed else 0)
	sb.content_margin_bottom = 12 + (0 if pressed else depth * U)
	return sb


## 跳出來的小提示：深色木牌（2027-01-01，原本是平滑圓角、細金線、半透明的框，整個遊戲只有它不是像素）
static func tip_box() -> StyleBoxTexture:
	return box(Color("#5a3d26"), "wood")


## 細長條（滑桿軌道、進度條）：內距縮到和外框一樣，條才不會被撐粗
static func bar_box(face: Color) -> StyleBoxTexture:
	var sb := box(face, "plain", 0)
	sb.set_content_margin_all(3 * U)
	return sb


## 滑桿的把手：8×8 格的奶油色小方鈕，中間兩道止滑線
static var _knob: ImageTexture


static func slider_knob() -> ImageTexture:
	if _knob == null:
		var rows := [".KKKKKK.", "KWWWWWWK", "KWCCCCdK", "KWCKCKdK", "KWCKCKdK", "KWCCCCdK", "KddddddK", ".KKKKKK."]
		var pal := {"K": INK, "W": Color.WHITE, "C": CREAM, "d": Color("#d8c3a0")}
		var img := Image.create(8, 8, false, Image.FORMAT_RGBA8)
		for y in 8:
			var row := String(rows[y])
			for x in 8:
				if pal.has(row[x]):
					img.set_pixel(x, y, pal[row[x]])
		img.resize(8 * U, 8 * U, Image.INTERPOLATE_NEAREST)
		_knob = ImageTexture.create_from_image(img)
	return _knob


## 剩餘次數的像素圓點（取代「●●○」字元：字元在不同字型裡大小、基線都不一樣，排起來不整齊）
## 每顆 6×6 格（四角切掉），有剩是 col、用掉是淺色空心；回傳固定大小、不吃滑鼠的 Control
static func pips(left: int, total: int, col: Color, u: int = U) -> Control:
	var c := Control.new()
	var cell := 6 * u
	var gap := 2 * u
	c.custom_minimum_size = Vector2(total * cell + maxi(0, total - 1) * gap, cell)
	c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(func():
		var y0 := int((c.size.y - cell) / 2.0)
		for k in total:
			var x0 := k * (cell + gap)
			var fill: Color = col if k < left else Color("#efe3cc")
			for py in 6:
				for px in 6:
					var corner := (px == 0 or px == 5) and (py == 0 or py == 5)
					if corner:
						continue
					var edge := px == 0 or px == 5 or py == 0 or py == 5
					var ccol: Color = INK if edge else fill
					if not edge and k < left and px == 1 and py == 1:
						ccol = fill.lightened(0.45)  # 左上一點亮光
					c.draw_rect(Rect2(x0 + px * u, y0 + py * u, u, u), ccol))
	return c


## 把按鈕換成像素實體按鍵（按下時整塊往下沉、厚邊不見）
static func key(b: Button, face: Color, kind: String = "paper") -> void:
	var d := 2
	b.add_theme_stylebox_override("normal", box(face, kind, d, false))
	b.add_theme_stylebox_override("hover", box(face.lightened(0.06), kind, d, false))
	b.add_theme_stylebox_override("pressed", box(face, kind, d, true))
	b.add_theme_stylebox_override("disabled", box(face.lerp(Color("#cfc3ad"), 0.6), kind, d, false))
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	var ink := ink_for(face)
	for cn in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
		b.add_theme_color_override(cn, ink)
	b.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


## 字：深色底加一道硬邊陰影（像素遊戲常見的字），淺色底用深咖啡字
static func style_label(l: Label, on_dark: bool, sub: bool = false) -> void:
	if on_dark:
		l.add_theme_color_override("font_color", Color(CREAM, 0.85) if sub else CREAM)
		l.add_theme_color_override("font_shadow_color", INK)
		l.add_theme_constant_override("shadow_offset_x", 0)
		l.add_theme_constant_override("shadow_offset_y", 2 if sub else 3)
		l.add_theme_constant_override("shadow_outline_size", 0)
	else:
		l.add_theme_color_override("font_color", Color("#7a5a3a") if sub else INK)


static func _inside(x: int, y: int, w: int, h: int) -> bool:
	if x < 0 or y < 0 or x >= w or y >= h:
		return false
	return mini(x, w - 1 - x) + mini(y, h - 1 - y) >= 2   # 四個角切掉三格，變成階梯狀的圓角


static func _box_img(face: Color, kind: String, depth: int, pressed: bool, line: Color = INK) -> Image:
	var c := 3
	var t := 8
	var w := 2 * c + t
	var h := 2 * c + t + depth
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	var top := depth if pressed else 0
	var sh := h - top
	var light := face.lightened(0.18)
	var dark := face.darkened(0.16)
	var side := face.darkened(0.38)
	var dark_row := sh - 2 - (0 if pressed else depth)
	for y in sh:
		for x in w:
			if not _inside(x, y, w, sh):
				continue
			var col := face
			var edge := not _inside(x - 1, y, w, sh) or not _inside(x + 1, y, w, sh) or not _inside(x, y - 1, w, sh) or not _inside(x, y + 1, w, sh)
			if edge:
				col = line
			elif not pressed and y > dark_row:
				col = side
			elif y == 1 or x == 1:
				col = light
			elif x == w - 2 or y == dark_row:
				col = dark
			else:
				col = _grain(kind, face, x, y + top)
			img.set_pixel(x, y + top, col)
	img.resize(w * U, h * U, Image.INTERPOLATE_NEAREST)
	return img


## 紋理：以 8 格為週期，九宮格重複貼的時候接得起來
static func _grain(kind: String, face: Color, x: int, y: int) -> Color:
	var gy := posmod(y, 8)
	match kind:
		"wood":
			if gy == 0:
				return face.darkened(0.14)    # 木板之間的縫
			if (gy == 3 or gy == 6) and posmod(x + gy * 3, 8) < 3:
				return face.darkened(0.07)    # 木紋
			if gy == 1:
				return face.lightened(0.05)
		"paper":
			pass  # 2026-12-08 開發者：「每張卡都有點狀紋理」→ 卡片和按鈕改成乾淨的平面，點點只留在頁面底色
	return face


## 圓形像素按鍵（選關地圖的關卡節點，2026-11-25）：直徑 n 格的圓、外框 line、左上亮邊、右下暗邊、底部 depth 格厚邊。
## 回傳 StyleBoxTexture（整張貼圖拉到按鈕大小；按鈕邊長 = n × U 時像素剛好方正）
static func disc_box(face: Color, line: Color, n: int, depth: int = 2, pressed: bool = false) -> StyleBoxTexture:
	var key := "disc|%s|%s|%d|%d|%s" % [face.to_html(), line.to_html(), n, depth, pressed]
	if not _boxes.has(key):
		var h := n + depth
		var img := Image.create(n, h, false, Image.FORMAT_RGBA8)
		var top := depth if pressed else 0
		var r := n * 0.5
		var inside := func(x: int, y: int) -> bool:
			return Vector2(x + 0.5 - r, y + 0.5 - r).length() <= r - 0.15
		# 厚邊：同一個圓往下疊 depth 格（按下時沒有厚邊）
		if not pressed:
			for d in range(depth, 0, -1):
				for y in n:
					for x in n:
						if inside.call(x, y):
							img.set_pixel(x, y + d, line if d == depth else face.darkened(0.38))
		for y in n:
			for x in n:
				if not inside.call(x, y):
					continue
				var col := face
				var edge: bool = not inside.call(x - 1, y) or not inside.call(x + 1, y) or not inside.call(x, y - 1) or not inside.call(x, y + 1)
				var v := Vector2(x + 0.5 - r, y + 0.5 - r)
				if edge:
					col = line
				elif v.length() > r - 2.2 and v.x + v.y < -r * 0.5:
					col = face.lightened(0.22)
				elif v.length() > r - 2.2 and v.x + v.y > r * 0.5:
					col = face.darkened(0.14)
				img.set_pixel(x, y + top, col)
		img.resize(n * U, h * U, Image.INTERPOLATE_NEAREST)
		_boxes[key] = ImageTexture.create_from_image(img)
	var sb := StyleBoxTexture.new()
	sb.texture = _boxes[key]
	sb.content_margin_top = (depth * U) if pressed else 0.0
	sb.content_margin_bottom = 0.0 if pressed else float(depth * U)
	return sb


## 圖示換色：外框（墨色）→ line、其他 → fill（例如還沒拿到的空星星）
static func icon_tinted(kind: String, fill: Color, line: Color) -> ImageTexture:
	var key := "%s|%s|%s" % [kind, fill.to_html(), line.to_html()]
	if _icons.has(key):
		return _icons[key]
	var img := icon(kind).get_image()
	img.decompress()
	for y in img.get_height():
		for x in img.get_width():
			var c := img.get_pixel(x, y)
			if c.a < 0.5:
				continue
			img.set_pixel(x, y, line if c.v < 0.3 else fill)
	var tex := ImageTexture.create_from_image(img)
	_icons[key] = tex
	return tex


# ================= 圖示（16×16 格） =================

static func has_icon(kind: String) -> bool:
	return kind in ICONS or GRID_ICONS.has(kind) or ICON_ALIAS.has(kind)


## 放大成 px×px 的圖示（最近鄰放大，維持像素感），按鈕的 icon 用
static func icon_scaled(kind: String, px: int) -> ImageTexture:
	var key := "%s@%d" % [kind, px]
	if _icons.has(key):
		return _icons[key]
	var img := icon(kind).get_image()
	img.resize(px, px, Image.INTERPOLATE_NEAREST)
	var tex := ImageTexture.create_from_image(img)
	_icons[key] = tex
	return tex


static func draw_icon(ci: CanvasItem, kind: String, r: Rect2) -> void:
	var s := maxf(1.0, floorf(minf(r.size.x, r.size.y) / 16.0))
	var sz := Vector2(16, 16) * s
	ci.draw_texture_rect(icon(kind), Rect2((r.position + (r.size - sz) * 0.5).floor(), sz), false)


static func icon(kind: String) -> ImageTexture:
	if _icons.has(kind):
		return _icons[kind]
	var img := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	var gold := Color("#f5c84c")
	var gold_d := Color("#c9a227")
	var gold_l := Color("#fff1a8")
	var gk := String(ICON_ALIAS.get(kind, kind))
	if GRID_ICONS.has(gk):
		var spec: Dictionary = GRID_ICONS[gk]
		var pal: Dictionary = spec["pal"]
		var rows: Array = spec["rows"]
		for y in rows.size():
			var row := String(rows[y])
			for x in row.length():
				if row[x] != ".":
					img.set_pixel(x, y, Color(String(pal[row[x]])))
	match kind:
		"coin":
			_disc(img, 8, 8, 6.6, gold_d)
			_disc(img, 8, 8, 5.4, gold)
			for y in 16:
				for x in 16:
					var v := Vector2(x + 0.5 - 8.0, y + 0.5 - 8.0)
					if v.length() <= 5.4 and v.length() > 3.4 and v.x + v.y < -2.5:
						img.set_pixel(x, y, gold_l)
			_rect(img, 7, 5, 2, 6, gold_d)
		"star":
			var pts := PackedVector2Array()
			for k in 10:
				var a := -PI / 2.0 + k * PI / 5.0
				var rr := 7.8 if k % 2 == 0 else 3.4
				pts.append(Vector2(8.0 + cos(a) * rr, 8.8 + sin(a) * rr))
			_poly(img, pts, gold)
			_recolor(img, func(x: int, y: int) -> bool: return x + y >= 19, Color("#e0a82e"))
			_recolor(img, func(x: int, y: int) -> bool: return x + y <= 11, gold_l)
		"gear":
			var g := Color("#b9b2dc")
			for k in 8:
				var a := k * PI / 4.0
				_disc(img, 8.0 + cos(a) * 6.0, 8.0 + sin(a) * 6.0, 1.7, g)
			_disc(img, 8, 8, 5.2, g)
			_recolor(img, func(x: int, y: int) -> bool: return x + y >= 19, Color("#8f86b8"))
			_recolor(img, func(x: int, y: int) -> bool: return x + y <= 10, Color("#d8d2f0"))
			_disc(img, 8, 8, 2.2, Color(0, 0, 0, 0))
		"blocks":
			_block(img, 1, 6, 7, Color("#e8735a"))
			for p: Vector2i in [Vector2i(3, 8), Vector2i(2, 9), Vector2i(3, 9), Vector2i(4, 9), Vector2i(3, 10), Vector2i(3, 11)]:
				img.set_pixel(p.x, p.y, CREAM)
			_block(img, 8, 2, 7, Color("#f5c84c"))
			for p: Vector2i in [Vector2i(10, 5), Vector2i(11, 5), Vector2i(12, 5), Vector2i(11, 4), Vector2i(11, 6)]:
				img.set_pixel(p.x, p.y, Color("#a8841f"))
			_block(img, 5, 8, 7, Color("#3fa34d"))
			for p: Vector2i in [Vector2i(7, 11), Vector2i(8, 11), Vector2i(9, 11), Vector2i(8, 10), Vector2i(8, 12)]:
				img.set_pixel(p.x, p.y, CREAM)
		"tower":
			_poly(img, PackedVector2Array([Vector2(0.5, 15.5), Vector2(8.5, 2.5), Vector2(16, 15.5)]), Color("#9aa2ac"))
			_recolor(img, func(x: int, y: int) -> bool: return float(x) > 8.0 + (y - 3) * 0.35, Color("#7d848e"))
			_recolor(img, func(x: int, y: int) -> bool: return y <= 6 + (x % 2), Color("#f4f8fc"))
			_disc(img, 3, 16.5, 6.2, Color("#5f9e48"))
			for y in range(10, 13):
				for x in range(0, 7):
					if img.get_pixel(x, y) == Color("#5f9e48") and Vector2(x + 0.5 - 3.0, y + 0.5 - 16.5).length() > 5.0:
						img.set_pixel(x, y, Color("#7fbf5a"))
			for y in 3:
				img.set_pixel(8, y, INK)
			_rect(img, 9, 0, 3, 1, Color("#e5484d"))
			_rect(img, 9, 1, 2, 1, Color("#e5484d"))
		"book":  # 收藏：牆上掛的木框畫（2026-12-30，原本米白的書放在米白按鍵上看不出來）
			_rect(img, 7, 1, 2, 2, Color("#8b5a3c"))
			_rect(img, 1, 3, 14, 12, Color("#c98d55"))
			_rect(img, 1, 3, 14, 1, Color("#e2ad74"))
			_rect(img, 1, 14, 14, 1, Color("#9c6a3c"))
			_rect(img, 3, 5, 10, 8, Color("#8fd3f4"))
			_rect(img, 3, 11, 10, 2, Color("#5baa5a"))
			_rect(img, 5, 7, 6, 4, Color("#e5484d"))
			_rect(img, 6, 11, 4, 1, Color("#e5484d"))
			_rect(img, 6, 7, 1, 2, Color("#ff9a8a"))
			_rect(img, 8, 5, 1, 2, Color("#6b4226"))
			_rect(img, 9, 5, 2, 1, Color("#3f8a42"))
		"house":  # 小木屋：木瓦屋頂、原木牆，跟營地那間一樣（2026-12-30，原本是紅瓦白牆）
			_rect(img, 11, 1, 2, 4, Color("#9aa2ac"))
			for y in range(1, 8):
				var hw := y + 1
				_rect(img, 8 - hw, y, hw * 2, 1, Color("#6b4a30") if y % 2 == 1 else Color("#86603f"))
			_rect(img, 2, 8, 12, 7, Color("#d29a5f"))
			for y: int in [9, 11, 13]:
				_rect(img, 2, y, 12, 1, Color("#b07a45"))
			_rect(img, 4, 10, 3, 5, Color("#6b4226"))
			img.set_pixel(6, 12, gold)
			_rect(img, 9, 9, 4, 4, Color("#6b4226"))
			_rect(img, 10, 10, 2, 2, Color("#ffe07a"))
		"trophy":
			_rect(img, 3, 1, 10, 5, gold)
			_rect(img, 4, 6, 8, 1, gold)
			_rect(img, 5, 7, 6, 1, gold)
			for p: Vector2i in [Vector2i(1, 2), Vector2i(1, 3), Vector2i(1, 4), Vector2i(2, 5), Vector2i(14, 2), Vector2i(14, 3), Vector2i(14, 4), Vector2i(13, 5)]:
				img.set_pixel(p.x, p.y, gold)
			_rect(img, 4, 1, 1, 5, gold_l)
			_rect(img, 11, 1, 1, 6, Color("#d9a33a"))
			_rect(img, 7, 8, 2, 3, gold_d)
			_rect(img, 4, 11, 8, 4, Color("#8b5a3c"))
			_rect(img, 4, 11, 8, 1, Color("#a8763f"))
			_rect(img, 6, 12, 4, 2, gold)
		"bag":
			for p: Vector2i in [Vector2i(5, 5), Vector2i(5, 4), Vector2i(6, 3), Vector2i(7, 3), Vector2i(8, 3), Vector2i(9, 3), Vector2i(10, 4), Vector2i(10, 5)]:
				img.set_pixel(p.x, p.y, Color("#8b5a3c"))
			_poly(img, PackedVector2Array([Vector2(2.5, 6), Vector2(13.5, 6), Vector2(14.5, 15.5), Vector2(1.5, 15.5)]), Color("#5baa5a"))
			_recolor(img, func(x: int, y: int) -> bool: return y >= 14 and y < 16 and x > 0, Color("#3f8a42"))
			_recolor(img, func(x: int, y: int) -> bool: return y == 9 or y == 10, gold)
			_rect(img, 6, 8, 4, 4, Color("#e8735a"))
			_rect(img, 7, 9, 2, 2, Color("#c95a44"))
	_outline(img)
	var tex := ImageTexture.create_from_image(img)
	_icons[kind] = tex
	return tex


static func _rect(img: Image, x: int, y: int, w: int, h: int, c: Color) -> void:
	for yy in range(maxi(0, y), mini(img.get_height(), y + h)):
		for xx in range(maxi(0, x), mini(img.get_width(), x + w)):
			img.set_pixel(xx, yy, c)


static func _disc(img: Image, cx: float, cy: float, r: float, c: Color) -> void:
	for y in img.get_height():
		for x in img.get_width():
			if Vector2(x + 0.5 - cx, y + 0.5 - cy).length() <= r:
				img.set_pixel(x, y, c)


static func _poly(img: Image, pts: PackedVector2Array, c: Color) -> void:
	for y in img.get_height():
		for x in img.get_width():
			if Geometry2D.is_point_in_polygon(Vector2(x + 0.5, y + 0.5), pts):
				img.set_pixel(x, y, c)


## 已經畫上去的格子裡，符合條件的換顏色（陰影、亮面）
static func _recolor(img: Image, cond: Callable, c: Color) -> void:
	for y in img.get_height():
		for x in img.get_width():
			if img.get_pixel(x, y).a > 0.5 and bool(cond.call(x, y)):
				img.set_pixel(x, y, c)


## 一顆方塊：深色外框、左上亮、右下暗
static func _block(img: Image, x: int, y: int, s: int, c: Color) -> void:
	_rect(img, x, y, s, s, INK)
	_rect(img, x + 1, y + 1, s - 2, s - 2, c)
	_rect(img, x + 1, y + 1, s - 2, 1, c.lightened(0.25))
	_rect(img, x + 1, y + 1, 1, s - 2, c.lightened(0.25))
	_rect(img, x + 1, y + s - 2, s - 2, 1, c.darkened(0.25))
	_rect(img, x + s - 2, y + 2, 1, s - 3, c.darkened(0.25))


## 外圍描一圈深色邊
static func _outline(img: Image) -> void:
	var src := img.duplicate() as Image
	var w := img.get_width()
	var h := img.get_height()
	for y in h:
		for x in w:
			if src.get_pixel(x, y).a > 0.5:
				continue
			for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var nx := x + d.x
				var ny := y + d.y
				if nx >= 0 and ny >= 0 and nx < w and ny < h and src.get_pixel(nx, ny).a > 0.5:
					img.set_pixel(x, y, INK)
					break


# ================= 日曆紙 =================

static func draw_calendar(ci: CanvasItem, r: Rect2, month: String, day: String) -> void:
	if _cal == null:
		var img := Image.create(26, 28, false, Image.FORMAT_RGBA8)
		for y in range(2, 27):
			for x in 26:
				if not _inside(x, y - 2, 26, 25):
					continue
				var edge := not _inside(x - 1, y - 2, 26, 25) or not _inside(x + 1, y - 2, 26, 25) or not _inside(x, y - 3, 26, 25) or not _inside(x, y - 1, 26, 25)
				var col := Color("#fffdf7")
				if edge:
					col = INK
				elif y <= 8:
					col = Color("#f07a7e") if y == 3 else (Color("#b8363b") if y == 8 else Color("#e5484d"))
				elif y == 25:
					col = Color("#e8dcc4")
				elif posmod(x * 3 + y * 5, 8) == 0 and posmod(x, 2) == 0:
					col = Color("#f3ead8")
				img.set_pixel(x, y, col)
		for x in range(2, 26):
			img.set_pixel(x, 27, Color(0.3, 0.18, 0.06, 0.25))
		for rx: int in [7, 17]:
			_rect(img, rx, 0, 2, 4, Color("#9c7044"))
			_rect(img, rx, 0, 2, 1, INK)
		_cal = ImageTexture.create_from_image(img)
	var s := maxf(1.0, floorf(minf(r.size.x / 26.0, r.size.y / 28.0)))
	var sz := Vector2(26, 28) * s
	var p := (r.position + (r.size - sz) * 0.5).floor()
	ci.draw_texture_rect(_cal, Rect2(p, sz), false)
	var f := Ui.font()
	ci.draw_string(f, Vector2(p.x, p.y + 7.4 * s), month, HORIZONTAL_ALIGNMENT_CENTER, sz.x, int(s * 4.6), CREAM)
	ci.draw_string(f, Vector2(p.x, p.y + 22.5 * s), day, HORIZONTAL_ALIGNMENT_CENTER, sz.x, maxi(12, roundi(s * 11.0 / 12.0) * 12), INK)
