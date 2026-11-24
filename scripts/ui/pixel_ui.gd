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
const LOGO_COLS := ["#e8735a", "#f5c84c", "#4fa89b", "#8e7cc3", "#6baed6", "#e8735a", "#8dbf5a"]
const LOGO_JIT := [0, -1, 1, 0]
const ICONS := ["coin", "star", "gear", "blocks", "tower", "book", "house", "trophy", "bag"]
## 2026-11-25：手點的 16×16 圖示（開發者：「有些物品還是沒有像素化」）——道具（提示燈泡、撤銷、暫存 +1）、免廣告、
## 愛心、推動、鉛筆、小日曆、留言板貼紙（花、葉子、腳印、杯子）。字元對應 pal 的顏色，外框在 icon() 自動描
const GRID_ICONS := {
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
static func box(face: Color, kind: String = "paper", depth: int = 0, pressed: bool = false) -> StyleBoxTexture:
	var key := "%s|%s|%d|%s" % [face.to_html(), kind, depth, pressed]
	if not _boxes.has(key):
		_boxes[key] = ImageTexture.create_from_image(_box_img(face, kind, depth, pressed))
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


static func _box_img(face: Color, kind: String, depth: int, pressed: bool) -> Image:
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
				col = INK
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
			if posmod(x * 3 + y * 5, 8) == 0 and posmod(x, 2) == 0:
				return face.darkened(0.05)    # 紙的纖維點
	return face


# ================= 圖示（16×16 格） =================

static func has_icon(kind: String) -> bool:
	return kind in ICONS or GRID_ICONS.has(kind) or ICON_ALIAS.has(kind)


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
		"book":
			_poly(img, PackedVector2Array([Vector2(0.5, 3.5), Vector2(8, 5), Vector2(8, 14.5), Vector2(0.5, 13)]), Color("#fffaf0"))
			_poly(img, PackedVector2Array([Vector2(8, 5), Vector2(15.5, 3.5), Vector2(15.5, 13), Vector2(8, 14.5)]), Color("#f3e6cf"))
			for y in range(5, 15):
				img.set_pixel(8, y, Color("#d8c29a"))
			img.set_pixel(3, 7, Color("#e8735a"))
			img.set_pixel(4, 7, Color("#f5c84c"))
			img.set_pixel(3, 8, Color("#3fa34d"))
			img.set_pixel(4, 8, Color("#6baed6"))
			img.set_pixel(5, 9, Color("#e8735a"))
			for ry: int in [7, 9, 11]:
				_rect(img, 10, ry, 4, 1, Color("#c9b593"))
		"house":
			_rect(img, 11, 1, 2, 3, Color("#8b5a3c"))
			for y in range(1, 8):
				var hw := y + 1
				_rect(img, 8 - hw, y, hw * 2, 1, Color("#c0563f") if y == 7 else Color("#e8735a"))
			_rect(img, 2, 8, 12, 7, Color("#fff3dc"))
			_rect(img, 13, 8, 1, 7, Color("#e8d8b8"))
			_rect(img, 4, 10, 3, 5, Color("#8b5a3c"))
			img.set_pixel(6, 12, gold)
			_rect(img, 9, 9, 3, 3, Color("#8fd3f4"))
			img.set_pixel(9, 9, Color.WHITE)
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


# ================= 標誌：每個字一顆像素方塊 =================

## 中文、日文才用方塊標誌（每個字一顆）；英文字太多放不下，回傳 null 用原本的標誌
static func logo(text: String) -> Control:
	var chars: Array[String] = []
	for ch in text:
		if ch == " ":
			continue
		if ch.unicode_at(0) < 0x2E80:
			return null
		chars.append(ch)
	var c := Control.new()
	c.custom_minimum_size = Vector2(0, 104)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(func() -> void: _draw_logo(c, chars))
	c.resized.connect(c.queue_redraw)
	return c


static func _draw_logo(c: Control, chars: Array[String]) -> void:
	var n := chars.size()
	if n == 0:
		return
	var cells := 18
	var s := clampi(int(floorf(c.size.x / float(n * (cells + 1)))), 2, 4)
	var bw := float(cells * s)
	var gap := float(s)
	var total := n * bw + (n - 1) * gap
	var x0 := floorf((c.size.x - total) * 0.5 / s) * s
	var y0 := floorf((c.size.y - bw) * 0.5 / s) * s
	var f := Ui.font()
	var fs := maxi(12, int(bw * 0.56 / 12.0) * 12)  # 像素字型 12 的倍數最清楚
	for i in n:
		var col := Color(String(LOGO_COLS[i % LOGO_COLS.size()]))
		var p := Vector2(x0 + i * (bw + gap), y0 + int(LOGO_JIT[i % LOGO_JIT.size()]) * s)
		_draw_block(c, p, cells, s, col)
		var face_h := float((cells - 3) * s)
		var base := Vector2(p.x, p.y + face_h * 0.5 + fs * 0.36)
		c.draw_string_outline(f, base, chars[i], HORIZONTAL_ALIGNMENT_CENTER, bw, fs, s * 2, INK)
		c.draw_string(f, base, chars[i], HORIZONTAL_ALIGNMENT_CENTER, bw, fs, CREAM)


static func _draw_block(ci: CanvasItem, p: Vector2, cells: int, s: int, col: Color) -> void:
	var depth := 3
	var light := col.lightened(0.25)
	var dark := col.darkened(0.15)
	var side := col.darkened(0.38)
	for y in cells:
		for x in cells:
			if not _inside(x, y, cells, cells):
				continue
			var cc := col
			var edge := not _inside(x - 1, y, cells, cells) or not _inside(x + 1, y, cells, cells) or not _inside(x, y - 1, cells, cells) or not _inside(x, y + 1, cells, cells)
			if edge:
				cc = INK
			elif y >= cells - 1 - depth:
				cc = side
			elif (x == 2 and y <= 4 and y >= 2) or (y == 2 and x <= 4 and x >= 2):
				cc = Color("#fffaf0")
			elif y == 1 or x == 1:
				cc = light
			elif x == cells - 2 or y == cells - 2 - depth:
				cc = dark
			ci.draw_rect(Rect2(p.x + x * s, p.y + y * s, s, s), cc)
