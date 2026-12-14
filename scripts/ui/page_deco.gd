extends RefCounted
## 頁面裝飾（2026-11-25，開發者覺得圖鑑、森林探險、排行榜、商店、背包市集的介面太簡陋）：
## - banner：木頭招牌標題（左邊像素圖示＋奶油色字＋右邊小字）
## - paper：紙卡片外框（像素九宮格）
## - awning：市集攤位的紅白條紋遮雨棚
## - podium：排行榜前三名的頒獎台（金銀銅獎牌）
## - medal：名次獎牌（1～3 名金銀銅，其他是木牌數字）
## - mountain：森林探險的山（15 層的之字形步道、頭目旗子、目前位置的小人）
## 像素介面（--pixel）時是像素畫；一般介面時退回簡單樣式。

const Ui = preload("res://scripts/ui/ui.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")

const MEDAL := [Color("#f5c84c"), Color("#c9d3db"), Color("#d99a5e")]
const MEDAL_D := [Color("#c9962a"), Color("#8e9aa4"), Color("#a8683a")]

static var _mtn := {}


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


## 森林探險的山：floor_done = 已經爬完幾層；total = 總層數（頭目在每 5 層）
static func mountain(floor_done: int, total: int, look: Dictionary) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(0, 300)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	c.draw.connect(func():
		var u := 4
		var gw := int(c.size.x / u)
		var gh := int(c.size.y / u)
		if gw < 8 or gh < 8:
			return
		var key := "%d|%d" % [gw, gh]
		if not _mtn.has(key):
			_mtn[key] = ImageTexture.create_from_image(_mountain_img(gw, gh))
		c.draw_texture_rect(_mtn[key], Rect2(0, 0, gw * u, gh * u), false)
		var pts := _trail_points(gw, gh, total)
		# 步道：點與點之間的小石子
		for k in range(1, pts.size()):
			var a: Vector2 = pts[k - 1]
			var b: Vector2 = pts[k]
			for s in 4:
				var p := a.lerp(b, (s + 0.5) / 4.0)
				c.draw_rect(Rect2((p * u).floor() - Vector2(u, u) * 0.5, Vector2(u, u)), Color("#f6e7c8") if k <= floor_done else Color("#d8c3a0"))
		for k in pts.size():
			var p: Vector2 = pts[k] * u
			var boss := (k + 1) % 5 == 0
			var sz := 5.0 * u if boss else 3.0 * u
			var col := Color("#5baa5a") if k < floor_done else (Color("#e8823a") if k == floor_done else Color("#fff4dc"))
			c.draw_rect(Rect2(p - Vector2(sz, sz) * 0.5 - Vector2(u, u) * 0.5, Vector2(sz, sz) + Vector2(u, u)), PixelUi.INK)
			c.draw_rect(Rect2(p - Vector2(sz, sz) * 0.5, Vector2(sz, sz)), col)
			if boss:  # 頭目旗子
				var top := p + Vector2(0, -sz * 0.5 - u * 7)
				c.draw_rect(Rect2(top, Vector2(u, u * 7)), PixelUi.INK)
				c.draw_rect(Rect2(top + Vector2(u, 0), Vector2(u * 4, u * 3)), Color("#d9534f") if k < total - 1 else Color("#f5c84c"))
		if floor_done < pts.size():
			var me: Vector2 = pts[floor_done] * u
			load("res://scripts/ui/critters.gd").person(c, me + Vector2(0, -u * 3), 11.0, 0.0, 1.0, false, false, look))
	return c


## 步道上每一層的位置（格子座標）：從左下角之字形往上到山頂
static func _trail_points(gw: int, gh: int, total: int) -> Array:
	var out := []
	var peak := Vector2(gw * 0.5, gh * 0.2)
	# 2026-11-25：改成三段之字形山路（每段 5 層、段尾是頭目），原本的正弦線點太擠、看不出路
	var legs := 3
	var per := ceili(total / float(legs))
	for k in total:
		if k == total - 1:
			out.append(Vector2(peak.x, peak.y + 3).round())
			continue
		var leg := floori(k / float(per))
		var i := k - leg * per
		var tl := float(i) / float(maxi(1, per - 1))
		var ty := (leg + tl * 0.8) / float(legs)
		var y := lerpf(gh * 0.9, peak.y + 3, ty)
		var half := lerpf(gw * 0.36, 4.0, ty)  # 越往上山越窄
		var side := 1.0 if leg % 2 == 0 else -1.0
		out.append(Vector2(peak.x + side * lerpf(-half, half, tl), y).round())
	return out


## 山的背景：天空網點漸層、遠山、主峰（雪頂、左亮右暗）、松樹、草地
static func _mountain_img(w: int, h: int) -> Image:
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	var bayer := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
	var top := Color("#9fd3f0")
	var bot := Color("#e6f6fb")
	for y in h:
		for x in w:
			var f := float(y) / h * 5.0
			var b := int(f)
			var k := mini(b + (1 if f - b > (bayer[(x % 4) + (y % 4) * 4] + 0.5) / 16.0 else 0), 5)
			img.set_pixel(x, y, top.lerp(bot, k / 5.0))
	var peak := Vector2(w * 0.5, h * 0.12)
	for x in w:
		# 遠山
		var fy := int(h * 0.45 + sin(x * 0.09) * h * 0.06)
		for y in range(fy, h):
			img.set_pixel(x, y, Color("#a9c7d8"))
	for y in range(int(peak.y), h):
		var half := (y - peak.y) * 1.15
		for x in range(int(peak.x - half), int(peak.x + half) + 1):
			if x < 0 or x >= w:
				continue
			var col := Color("#8a9aa6") if x < peak.x else Color("#6d7c88")
			if y < peak.y + h * 0.16 + sin(x * 0.7) * 1.5:
				col = Color("#ffffff") if x < peak.x else Color("#dbe6ee")  # 雪頂
			elif y > h * 0.62:
				col = Color("#7fb25a") if x < peak.x else Color("#6a9a4a")  # 山腳的草
			img.set_pixel(x, y, col)
	# 松樹（山腳兩側）
	var r := RandomNumberGenerator.new()
	r.seed = 15
	for k in 18:
		var tx := r.randi_range(1, w - 2)
		var ty := r.randi_range(int(h * 0.7), h - 1)
		for i in 6:
			var hw := (i + 1) >> 1
			for dx in range(-hw, hw + 1):
				var px := tx + dx
				var py := ty - 6 + i
				if px >= 0 and px < w and py >= 0 and py < h:
					img.set_pixel(px, py, Color("#3f7a4a") if dx <= 0 else Color("#2f5f3a"))
	return img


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


## 岔路卡片：左邊圖示框、右邊標題＋說明（說明會換行），整張可以按
static func node_card(kind: String, title: String, desc: String, color: Color, on_press: Callable) -> Button:
	var b := Ui.button("", Vector2(0, 124), color)
	b.pressed.connect(on_press)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 14)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	h.offset_left = 14
	h.offset_right = -14
	h.offset_top = 8
	h.offset_bottom = -12
	b.add_child(h)
	var frame := PanelContainer.new()
	var fs := StyleBoxFlat.new()
	fs.anti_aliasing = false  # 像素風：不要平滑邊緣
	fs.bg_color = Color(1, 1, 1, 0.55)
	fs.set_corner_radius_all(4)
	fs.set_border_width_all(3)
	fs.border_color = Color(0, 0, 0, 0.25)
	frame.add_theme_stylebox_override("panel", fs)
	frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frame.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	frame.add_child(node_icon(kind, 60))
	h.add_child(frame)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_theme_constant_override("separation", 2)
	h.add_child(v)
	var ink := Ui.ink_for(color)
	var t := Ui.label(title, 26, ink, HORIZONTAL_ALIGNMENT_LEFT)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.clip_text = true  # 英文標題長：先縮字、還是放不下才加「…」
	t.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	t.resized.connect(func(): Ui.fit_label(t, 18))
	v.add_child(t)
	if desc != "":
		var d := Ui.label(desc, 19, ink.lerp(color, 0.25), HORIZONTAL_ALIGNMENT_LEFT)
		d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		d.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.add_child(d)
	return b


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
