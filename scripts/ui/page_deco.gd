extends RefCounted
## 頁面裝飾（2026-11-25，開發者覺得圖鑑、森林探險、排行榜、商店、背包市集的介面太簡陋）：
## - banner：木頭招牌標題（左邊像素圖示＋奶油色字＋右邊小字）
## - paper：紙卡片外框（像素九宮格）
## - awning：市集攤位的紅白條紋遮雨棚
## - podium：排行榜前三名的頒獎台（金銀銅獎牌）
## - medal：名次獎牌（1～3 名金銀銅，其他是木牌數字）
## - node_icon：森林探險每種地點的小圖示（地圖在 trail_map.gd）
## 像素介面（--pixel）時是像素畫；一般介面時退回簡單樣式。

const Ui = preload("res://scripts/ui/ui.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")

const MEDAL := [Color("#f5c84c"), Color("#c9d3db"), Color("#d99a5e")]
const MEDAL_D := [Color("#c9962a"), Color("#8e9aa4"), Color("#a8683a")]

## 木頭招牌標題
static func banner(title: String, icon: String = "", sub: String = "") -> Control:
	var p := PanelContainer.new()
	if PixelUi.on():
		p.add_theme_stylebox_override("panel", PixelUi.box(PixelUi.WOOD, "wood", 1))
		p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	else:
		var sb := Ui.card_style(Color("#a8703f"), 16)
		sb.set_content_margin_all(10)
		p.add_theme_stylebox_override("panel", sb)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	p.add_child(h)
	if icon != "":
		h.add_child(_icon(icon, 44))
	var t := Ui.label(title, 28, PixelUi.CREAM, HORIZONTAL_ALIGNMENT_LEFT)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL if sub == "" else Control.SIZE_FILL
	PixelUi.style_label(t, true)
	h.add_child(t)
	if sub != "":
		# 說明小字可換行、占滿剩下的寬度：英文、日文、西文說明比較長，不換行會把整頁撐寬（2026-11-26）
		var s := Ui.label(sub, 19, PixelUi.CREAM, HORIZONTAL_ALIGNMENT_RIGHT)
		PixelUi.style_label(s, true, true)
		s.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		s.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		h.add_child(s)
	return p


## 圖示：PixelUi 的圖示（coin、star、book、bag、trophy、house、tower…）或物品小圖（item_icon 的 id）
static func _icon(kind: String, px: float) -> Control:
	if PixelUi.has_icon(kind):
		var ic: Control = load("res://scripts/ui/icon_view.gd").new()
		ic.kind = kind
		ic.custom_minimum_size = Vector2(px, px)
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		return ic
	return load("res://scripts/ui/item_icon.gd").make(kind, px)


## 木牌按鍵（標題列的「‹」「？」），所有頁面共用（2026-12-28 統一）
static func wood_key(text: String, cb: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(96, 76)
	b.add_theme_font_size_override("font_size", 32)
	PixelUi.key(b, PixelUi.WOOD, "wood")
	Ui._add_press_feel(b)
	b.pressed.connect(cb)
	return b


## 木牌上的字：奶油色加硬邊陰影
static func wood_text(s: String, fs: int = 32) -> Label:
	var l := Ui.label(s, fs, PixelUi.CREAM)
	PixelUi.style_label(l, true)
	return l


## 標題列：木牌「‹」＋一塊木板（板上放什麼由各頁決定）＋可有可無的木牌「？」。
## 回傳 [整列, 木板裡的橫排]
static func head_row(back: Callable, ask: Callable = Callable()) -> Array:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	row.add_child(wood_key("‹", back))
	var board := PanelContainer.new()
	board.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var sb := PixelUi.box(PixelUi.WOOD, "wood", 1)
	sb.content_margin_left = 10
	sb.content_margin_right = 10
	sb.content_margin_top = 8
	sb.content_margin_bottom = 12
	board.add_theme_stylebox_override("panel", sb)
	board.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	board.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(board)
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_theme_constant_override("separation", 8)
	board.add_child(h)
	if ask.is_valid():
		row.add_child(wood_key("？", ask))
	return [row, h]


## 木板上的頁名：放不下先縮字，不會把整列撐寬（外文頁名很長）
static func head_title(title: String) -> Label:
	var t := wood_text(title)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	Ui.fit_clip(t, 18)
	return t


## 選關頁的區域名稱：兩根木樁拉著一面布條。
## 2026-12-28：原本是一塊有厚邊的橘色長條，跟主按鈕長得一樣，會以為可以按
static func region_flag(text: String, color: Color, sz: Vector2) -> Control:
	const U := 4.0
	var c := Control.new()
	c.size = sz
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(func() -> void:
		var w := floorf(sz.x / U)
		var h := floorf(sz.y / U)
		var r := func(x: float, y: float, rw: float, rh: float, col: Color) -> void:
			c.draw_rect(Rect2(Vector2(x, y) * U, Vector2(rw, rh) * U), col)
		for x: float in [0.0, w - 5.0]:  # 木樁
			r.call(x, 0, 5, h, PixelUi.INK)
			r.call(x + 1, 1, 3, h - 2, PixelUi.WOOD)
			r.call(x + 1, 1, 1, h - 2, PixelUi.WOOD.lightened(0.2))
			r.call(x + 3, 1, 1, h - 2, PixelUi.WOOD_DARK)
		for x: float in [5.0, w - 8.0]:  # 綁布的繩子
			r.call(x, 4, 3, 1, PixelUi.WOOD_DARK)
			r.call(x, 13, 3, 1, PixelUi.WOOD_DARK)
		# 布：下緣一格一格的三角形，一看就是布不是按鍵
		var x0 := 8.0
		var cw := w - 16.0
		var body := h - 7.0
		for i in int(cw):
			var k := i % 12
			var drop := float(mini(k, 11 - k))
			var edge := i == 0 or i == int(cw) - 1
			r.call(x0 + i, 2, 1, body + drop - 1, PixelUi.INK)
			if not edge:
				r.call(x0 + i, 3, 1, body + drop - 3, color)
				r.call(x0 + i, body - 3, 1, 1, color.lightened(0.45))  # 縫線
				r.call(x0 + i, 3, 1, 1, color.lightened(0.2)))
	var l := Ui.label(text, 30, Ui.ink_for(color))
	l.position = Vector2(10, 3) * U
	l.size = Vector2(sz.x - 20 * U, (floorf(sz.y / U) - 13.0) * U)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.add_child(l)
	Ui.fit_clip(l, 18)
	l.ready.connect(func() -> void: Ui.fit_label.call_deferred(l, 18))  # 大小是固定的，不會觸發 resized，要自己縮一次
	return c


## 紙卡片：把 content 包起來
static func paper(content: Control, face: Color = PixelUi.PAPER) -> PanelContainer:
	var p := PanelContainer.new()
	if PixelUi.on():
		p.add_theme_stylebox_override("panel", PixelUi.box(face, "paper"))
		p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	else:
		var sb := Ui.card_style(face, 18)
		sb.set_content_margin_all(12)
		p.add_theme_stylebox_override("panel", sb)
	p.add_child(content)
	return p


## 市集攤位的遮雨棚：紅白直條紋＋下緣半圓花邊＋兩根木柱的頂端
static func awning(height: float = 64.0) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(0, height)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.clip_contents = true  # 最後一條條紋是整條畫，寬度不剛好時會凸出右邊（2026-11-25 全盤檢查）
	c.draw.connect(func():
		var u := 4.0
		var w := c.size.x
		var stripe := 12.0 * u
		var red := Color("#d9534f")
		var cream := Color("#fff4dc")
		var body := height - 4.0 * u
		c.draw_rect(Rect2(0, 0, w, u * 2), Color("#7a4f2e"))  # 上面的橫木
		var n := int(ceil(w / stripe))
		for k in n:
			var x := k * stripe
			var col := red if k % 2 == 0 else cream
			c.draw_rect(Rect2(x, u * 2, stripe, body - u * 2), col)
			# 下緣花邊：每條一個半圓（用一格一格的方塊排）
			for j in 4:
				var inset: float = float([1, 0, 0, 1][j]) * u * 2.0
				c.draw_rect(Rect2(x + inset, body + j * u - u, stripe - inset * 2, u), col)
			c.draw_rect(Rect2(x, u * 2, u, body - u * 2), col.darkened(0.12))
		c.draw_rect(Rect2(0, body - u * 1.5, w, u * 0.5), Color(0, 0, 0, 0.12))
		c.draw_rect(Rect2(0, 0, w, u * 2), PixelUi.INK, false, 2.0))
	return c


## 名次獎牌：1～3 名金銀銅圓牌＋緞帶，其他是木頭小牌
static func medal(rank: int, px: float = 48.0) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(px, px)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(func():
		var u := floorf(px / 12.0)
		var o := ((c.size - Vector2(12, 12) * u) * 0.5).floor()
		if rank >= 1 and rank <= 3:
			var col: Color = MEDAL[rank - 1]
			var dk: Color = MEDAL_D[rank - 1]
			# 緞帶
			c.draw_rect(Rect2(o + Vector2(3, 0) * u, Vector2(2, 4) * u), Color("#d9534f"))
			c.draw_rect(Rect2(o + Vector2(7, 0) * u, Vector2(2, 4) * u), Color("#3b7ddd"))
			# 圓牌（一格一格）
			for y in 8:
				for x in 8:
					var d := Vector2(x + 0.5, y + 0.5).distance_to(Vector2(4, 4))
					if d <= 4.0:
						var cc := dk if d > 3.1 else col
						if d <= 3.1 and x + y < 5:
							cc = col.lightened(0.35)
						c.draw_rect(Rect2(o + Vector2(2 + x, 4 + y) * u, Vector2(u, u)), cc)
			var fs := int(u * 5)
			c.draw_string(Ui.font(), o + Vector2(2, 4) * u + Vector2(0, u * 4 + fs * 0.36), str(rank), HORIZONTAL_ALIGNMENT_CENTER, u * 8, fs, dk.darkened(0.35))
		else:
			var r := Rect2(o + Vector2(0, 2) * u, Vector2(12, 8) * u)
			c.draw_rect(r, Color("#e9c48a"))
			c.draw_rect(r, PixelUi.INK, false, 2.0)
			var fs := int(u * 5.5)
			c.draw_string(Ui.font(), Vector2(r.position.x, r.get_center().y + fs * 0.36), str(rank), HORIZONTAL_ALIGNMENT_CENTER, r.size.x, fs, PixelUi.INK))
	return c


## 頒獎台：entries 是排行榜前三筆 {rank, name, score}，score_text 把分數轉成字
static func podium(entries: Array, score_text: Callable) -> Control:
	var box := HBoxContainer.new()
	box.alignment = BoxContainer.ALIGNMENT_CENTER
	box.add_theme_constant_override("separation", 8)
	var order := [1, 0, 2]  # 第二名在左、第一名在中間、第三名在右
	var heights := [150.0, 110.0, 84.0]
	for k in order:
		if k >= entries.size():
			continue
		var e: Dictionary = entries[k]
		var col := VBoxContainer.new()
		col.alignment = BoxContainer.ALIGNMENT_END
		col.add_theme_constant_override("separation", 4)
		col.custom_minimum_size = Vector2(200, 0)
		var mc := CenterContainer.new()
		mc.add_child(medal(int(e["rank"]), 60))
		col.add_child(mc)
		var nm := Ui.label(String(e["name"]), 20, Ui.TEXT)
		Ui.fit_clip(nm, 14)
		col.add_child(nm)
		var step := Control.new()
		step.custom_minimum_size = Vector2(0, heights[k])
		var face: Color = MEDAL[k]
		var sc := score_text.call(int(e["score"])) as String
		var me := bool(e.get("me", false))
		step.draw.connect(func():
			var r := Rect2(Vector2.ZERO, step.size)
			step.draw_rect(r, face.darkened(0.1))
			step.draw_rect(Rect2(0, 0, r.size.x, 8), face.lightened(0.25))
			step.draw_rect(Rect2(r.size.x - 8, 8, 8, r.size.y - 8), face.darkened(0.25))
			if me:
				step.draw_rect(r.grow(-3), Color("#e8823a"), false, 4.0)
			step.draw_rect(r, PixelUi.INK, false, 3.0)
			var fs := 24
			step.draw_string(Ui.font(), Vector2(0, 30 + fs * 0.4), sc, HORIZONTAL_ALIGNMENT_CENTER, r.size.x, fs, PixelUi.INK))
		col.add_child(step)
		box.add_child(col)
	return box


## 森林探險岔路的小圖示（10 格寬的像素畫）
const NODE_ICONS := {
	"level": {"pal": {"W": "#c98a45", "K": "#6e4529", "G": "#6fae5a"}, "rows": [
		"....KK....", ".WWWWWWW..", ".WWWWWWWW.", ".WWWWWWW..", "....KK....",
		"..WWWWWWW.", ".WWWWWWWW.", "..WWWWWWW.", "....KK....", "..GGKKGG..",
	]},
	"boss": {"pal": {"W": "#f4ede0", "K": "#3a2414", "R": "#d9534f"}, "rows": [
		"R........R", "RR.WWWW.RR", ".WWWWWWWW.", "WWKKWWKKWW", "WWKKWWKKWW",
		"WWWWKKWWWW", ".WWWWWWWW.", "..WKWKWK..", "..WWWWWW..", "..........",
	]},
	"camp": {"pal": {"R": "#e5484d", "Y": "#f5c84c", "B": "#8b5a3c"}, "rows": [
		"....R.....", "...RR.R...", "..RYYRR...", "..RYYYRR..", "..RYYYYR..",
		"...RYYR...", ".BB....BB.", "..BBBBBB..", ".BB....BB.", "..........",
	]},
	"shop": {"pal": {"Y": "#e8b84a", "K": "#8b5a1a"}, "rows": [
		"...KKKK...", "....KK....", "..YYYYYY..", ".YYYYYYYY.", ".YYYKKYYY.",
		".YYKYYYYY.", ".YYYKKYYY.", ".YYYYYKYY.", ".YYYKKYYY.", "..YYYYYY..",
	]},
	"event": {"pal": {"P": "#8f6ad6"}, "rows": [
		"..PPPPPP..", ".PP....PP.", ".......PP.", "......PP..", ".....PP...",
		"....PP....", "....PP....", "..........", "....PP....", "....PP....",
	]},
	"chest": {"pal": {"B": "#c98a45", "K": "#6e4529", "Y": "#f5c84c"}, "rows": [
		"..........", ".KKKKKKKK.", "KBBBBBBBBK", "KBBBBBBBBK", "KKKKYYKKKK",
		"KBBBYYBBBK", "KBBBBBBBBK", "KBBBBBBBBK", ".KKKKKKKK.", "..........",
	]},
	"memory": {"pal": {"R": "#e5484d", "r": "#b8363b", "W": "#fffaf0", "w": "#d9c9ac"}, "rows": [  # 小遊戲：採蘑菇
		"...RRRR...", "..RWWRRR..", ".RRWWRRRr.", ".RRRRRWWr.", "RWWRRRWWRr",
		"RWWRRRRRRr", "rrrrrrrrrr", "...WWWw...", "...WWWw...", "..WWWWww..",
	]},
	"game": {"pal": {"B": "#5b8fd6", "T": "#3b6fb6", "K": "#1a1a1a"}, "rows": [
		"..........", "..........", "...BBBB...", "T.BBBBBBB.", "TTBBBBBKBB",
		"TTBBBBBBBB", "T.BBBBBBB.", "...BBBB...", "..........", "..........",
	]},
}


## 畫一個岔路小圖示
static func node_icon(kind: String, px: float = 56.0) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(px, px)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var spec: Dictionary = NODE_ICONS.get(kind, NODE_ICONS["event"])
	c.draw.connect(func():
		var u := floorf(c.size.x / 12.0)
		var o := ((c.size - Vector2(10, 10) * u) * 0.5).floor()
		var rows: Array = spec["rows"]
		for y in rows.size():
			var line := String(rows[y])
			for x in line.length():
				var ch := line[x]
				if ch == ".":
					continue
				c.draw_rect(Rect2(o + Vector2(x, y) * u, Vector2(u, u)), Color(String(spec["pal"][ch]))))
	return c


## 一行小標籤（圖示＋文字），用在狀態列
static func chip(icon: String, text: String, face: Color = PixelUi.PAPER, icon_px: float = 34.0) -> Control:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 6)
	if icon != "":
		h.add_child(_icon(icon, icon_px))
	var l := Ui.label(text, 24, PixelUi.INK, HORIZONTAL_ALIGNMENT_LEFT)
	h.add_child(l)
	var p := paper(h, face)
	return p
