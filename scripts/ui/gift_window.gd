extends "res://scripts/ui/scene_pages.gd"
## 新手見面禮（2026-12-26 開發者：「這種訊息畫面是不是也該優化」）：營地的小木架，三天的禮物盒排在架上。
## 今天的那個打開、看得到裡面；第三天的禮物盒有小兔子探頭；領過的蓋綠勾。內容用圖示加數字，不寫說明句。

const Ground = preload("res://scripts/ui/home_ground.gd")
const Products = preload("res://scripts/core/products.gd")
const GW := 160  # 整個架子的寬、高（格）
const GH := 162
const FLOOR := 82  # 禮物盒腳底
const COLS := [32, 80, 128]  # 三個禮物盒的中心
const ICON := {"gold": "coin", "hint": "bulb", "undo": "undo", "slot": "slot"}
const BOX := [["#e5484d", "#b8363b", "#f79a94", "#fff1c8"], ["#5b8fd6", "#3b6fb6", "#9cc0ee", "#fff1c8"], ["#4f9a5c", "#3a7a47", "#7cc083", "#ffd9e2"]]


## days：每天的內容；next：今天領第幾份（0 起算）
func open(title: String, days: Array, next: int, claim: Callable) -> Control:
	var root := ColorRect.new()
	root.color = Color(0.14, 0.09, 0.05, 0.6)
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_STOP
	m.add_child(root)
	var box := Control.new()
	box.size = Vector2(GW, GH) * U
	box.position = ((m.size - box.size) * 0.5 / U).floor() * U
	root.add_child(box)
	_view = box
	var img := Image.create(GW, GH, false, Image.FORMAT_RGBA8)
	_paint(img, days, next)
	var bg := TextureRect.new()
	bg.texture = ImageTexture.create_from_image(img)
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = box.size
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.add_child(bg)
	_word(title, 46, 14, 14, GW - 28, 19, false)
	for i in days.size():
		_slip(days[i], i, next)
	_press(int(COLS[next]) - 22, 38, 44, 92, claim)
	_word(TranslationServer.translate("領取"), 42, 24, 139, 112, 18, true)
	_press(17, 137, 126, 22, claim)
	root.modulate.a = 0.0
	box.pivot_offset = box.size * 0.5
	box.scale = Vector2(0.9, 0.9)
	var tw := root.create_tween().set_parallel(true)
	tw.tween_property(root, "modulate:a", 1.0, 0.18)
	tw.tween_property(box, "scale", Vector2.ONE, 0.28).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	return root


func _word(s: String, fs: int, x: float, y: float, w: float, h: float, light: bool) -> void:
	var l := Ui.label(s, fs, Color("#fff8e8") if light else INK)
	if light:
		l.add_theme_color_override("font_outline_color", INK)
		l.add_theme_constant_override("outline_size", 8)
	Ui.fit_clip(l, 16)
	l.position = Vector2(x, y) * U
	l.size = Vector2(w, h) * U
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_view.add_child(l)


func _press(x: int, y: int, w: int, h: int, cb: Callable) -> void:
	var b := Button.new()
	b.flat = true
	b.focus_mode = Control.FOCUS_NONE
	for st in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.position = Vector2(x, y) * U
	b.size = Vector2(w, h) * U
	b.pressed.connect(cb)
	_view.add_child(b)


## 架子前面的紙條：第幾天＋圖示和數字
func _slip(day: Dictionary, i: int, next: int) -> void:
	var x := int(COLS[i]) - 21
	_word(TranslationServer.translate("第 %d 天") % (i + 1), 24, x, 88, 42, 9, false)
	var v := VBoxContainer.new()
	v.position = Vector2(x, 97) * U
	v.size = Vector2(42, 29) * U
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 0)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.modulate.a = 0.45 if i < next else 1.0
	_view.add_child(v)
	for k in day:
		if k == "pet":
			var nm := Ui.label(TranslationServer.translate(String(Products.find(String(day[k])).get("name", ""))), 26, INK)
			nm.custom_minimum_size.x = 42 * U
			Ui.fit_clip(nm, 16)
			v.add_child(nm)
		if not ICON.has(k):
			continue
		var row := HBoxContainer.new()
		row.alignment = BoxContainer.ALIGNMENT_CENTER
		row.add_theme_constant_override("separation", 8)
		row.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var ic := TextureRect.new()
		ic.texture = PixelUi.icon(String(ICON[k]))
		ic.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		ic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ic.custom_minimum_size = Vector2(32, 32)
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		row.add_child(ic)
		row.add_child(Ui.label(str(int(day[k])) if k == "gold" else "×%d" % int(day[k]), 26, INK, HORIZONTAL_ALIGNMENT_LEFT))
		v.add_child(row)


# ================= 畫架子和禮物盒 =================

func _paint(img: Image, days: Array, next: int) -> void:
	for px: int in [6, GW - 16]:
		Wood.post(img, px, 12, GH - 14, px, Color(0, 0, 0, 0))
	PixelUi._rect(img, 9, 32, GW - 18, 54, INK)  # 背板
	for x in range(10, GW - 10):
		for y in range(33, 85):
			var c := Color("#8f6240")
			if x % 20 == 9:
				c = Color("#6e4529")
			elif x % 20 == 10:
				c = Color("#a37450")
			elif y < 38:
				c = Color("#6e4a30")  # 屋簷的影子
			img.set_pixel(x, y, c)
	for i in days.size():
		_parcel(img, i, next, days[i])
	Ground._slab(img, 3, FLOOR, GW - 6, 51, false)
	for i in days.size():
		var x := int(COLS[i]) - 22
		PixelUi._rect(img, x - 1, 86, 46, 44, INK)
		PixelUi._rect(img, x, 87, 44, 42, Color("#ffe9b8") if i == next else (Color("#d8c8a8") if i < next else Color("#fffaf0")))
		PixelUi._rect(img, x, 127, 44, 2, Color("#dccdab"))
	for rx: int in [44, 112]:  # 繩子
		for y in range(133, 139):
			PixelUi._rect(img, rx - 1, y, 4, 1, INK)
			PixelUi._rect(img, rx, y, 2, 1, Color("#e6cf9c"))
	_key(img, 17, 138, 126, 21)
	Ground._slab(img, 13, 11, GW - 26, 23, false)
	Ground._eave(img, 7, 1, GW - 14, false)


func _parcel(img: Image, i: int, next: int, day: Dictionary) -> void:
	var cx := int(COLS[i])
	var col: Array = BOX[i]
	var x := cx - 17
	var y := FLOOR - 25
	var opened := i <= next
	if opened:  # 打開的四片紙蓋和裡面的暗處
		for s: int in [-1, 1]:
			for k in 7:
				var a := cx + s * (17 + k) - (0 if s > 0 else 1)
				PixelUi._rect(img, a, y - k / 2 - 1, 1, 5, Color(String(col[2])))
				img.set_pixel(a, y - k / 2 - 2, INK)
				img.set_pixel(a, y - k / 2 + 4, INK)
			PixelUi._rect(img, cx + s * 24 - (0 if s > 0 else 1), y - 5, 1, 5, INK)
		PixelUi._rect(img, x - 1, y - 3, 36, 4, INK)
	if day.has("pet") and i >= next:
		_rabbit(img, cx - (6 if opened else 0), y)
		if opened:
			_big(img, "coin", cx + 2, y - 11)
	elif i == next:
		var ks := day.keys()
		var at: Array = [[-15, -13], [0, -14]] if ks.size() < 3 else [[-17, -11], [-7, -17], [3, -11]]
		for n in ks.size():
			_big(img, String(ICON[ks[n]]), cx + int(at[n][0]), y + int(at[n][1]))
	PixelUi._rect(img, x - 1, y - 1, 36, 26, INK)
	PixelUi._rect(img, x, y, 34, 25, Color(String(col[0])))
	PixelUi._rect(img, x, y, 34, 1, Color(String(col[2])))
	PixelUi._rect(img, x + 31, y, 3, 25, Color(String(col[1])))
	PixelUi._rect(img, cx - 3, y, 6, 25, Color(String(col[3])))
	PixelUi._rect(img, cx + 2, y, 1, 25, Color("#d9bd84"))
	if day.has("pet") and i >= next:
		_paws(img, cx - (6 if opened else 0), y)
	if not opened and not day.has("pet"):  # 還沒到的：蓋子和蝴蝶結
		PixelUi._rect(img, x - 3, y - 3, 40, 9, INK)
		PixelUi._rect(img, x - 2, y - 2, 38, 7, Color(String(col[0])))
		PixelUi._rect(img, x - 2, y - 2, 38, 1, Color(String(col[2])))
		PixelUi._rect(img, x - 2, y + 4, 38, 1, Color(String(col[1])))
		PixelUi._rect(img, cx - 3, y - 2, 6, 7, Color(String(col[3])))
		var bow := {}
		for s: int in [-1, 1]:
			for a in 9:
				var half: int = [1, 2, 3, 4, 4, 4, 3, 2, 1][a]
				for b in range(-half, half):
					if a in [4, 5] and absi(b) < 2:
						bow[Vector2i(cx + s * (a + 2) - (0 if s > 0 else 1), y - 7 + b)] = Color("#d9bd84")
					else:
						bow[Vector2i(cx + s * (a + 2) - (0 if s > 0 else 1), y - 7 + b)] = Color(String(col[3]))
		for a in range(-2, 2):
			for b in 5:
				bow[Vector2i(cx + a, y - 9 + b)] = Color("#f0d79c")
		Wood._flush(img, bow, true)
	if i < next:  # 領過了
		var tick := {}
		for q: Array in [[-7, 0], [-6, 1], [-5, 2], [-4, 3], [-3, 4], [-2, 3], [-1, 2], [0, 1], [1, 0], [2, -1], [3, -2], [4, -3], [5, -4], [6, -5]]:
			for b in 4:
				tick[Vector2i(cx + int(q[0]), y + 11 + int(q[1]) + b)] = Color("#7ed069") if b < 1 else Color("#4fae4a")
		Wood._flush(img, tick, true)


func _big(img: Image, kind: String, x: int, y: int) -> void:
	var ic := PixelUi.icon(kind).get_image()
	ic.convert(Image.FORMAT_RGBA8)
	img.blend_rect(ic, Rect2i(0, 0, 16, 16), Vector2i(x, y))


## 橘色木板按鍵，剛好蓋住主頁後面那支箭頭
func _key(img: Image, x0: int, y0: int, w: int, h: int) -> void:
	var cells := {}
	for y in h:
		var v := mini(y, h - 1 - y)
		var cut: int = [3, 1, 1][v] if v < 3 else 0
		for x in range(cut, w - cut):
			cells[Vector2i(x0 + x, y0 + y)] = Color("#ffb871" if y < 2 else ("#cf6d28" if y >= h - 3 else "#f0913f"))
	Wood._flush(img, cells, true)


## 小兔子從禮物盒裡探出頭，兩隻手搭在盒子邊
const BUNNY := [
	"...BB......BB...",
	"..BPPB....BPPB..",
	"..BPPB....BPPB..",
	"..BPPB....BPPB..",
	"..BPPB....BPPB..",
	"..BPPB....BPPB..",
	"..BBBB....BBBB..",
	"..BBBBBBBBBBBB..",
	".BBBBBBBBBBBBBB.",
	"BBBBBBBBBBBBBBBB",
	"BBBKKBBBBBBKKBBB",
	"BBBKKBBBBBBKKBBB",
	"BPPBBBBPPBBBBPPB",
	"BPPBBBBKKBBBBPPB",
	"bBBBBBBBBBBBBBBb",
	".bBBBBBBBBBBBBb.",
]


func _rabbit(img: Image, cx: int, base: int) -> void:
	var pal := {"B": Color("#fbf6ec"), "b": Color("#d9cfc0"), "P": Color("#f4a6b8"), "K": INK}
	var cells := {}
	for y in BUNNY.size():
		for x in 16:
			if BUNNY[y][x] != ".":
				cells[Vector2i(cx - 8 + x, base - 16 + y)] = pal[BUNNY[y][x]]
	Wood._flush(img, cells, true)


func _paws(img: Image, cx: int, base: int) -> void:
	var cells := {}
	for s: int in [-9, 5]:
		for x in 4:
			for y in 3:
				cells[Vector2i(cx + s + x, base - 1 + y)] = Color("#fbf6ec")
	Wood._flush(img, cells, true)
