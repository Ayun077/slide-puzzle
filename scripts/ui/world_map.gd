extends Control
## 大陸地圖（2026-12-01 開發者：「地圖改做成如大陸般有不同區域，這樣也更好與主題連結」）
## 一塊往北延伸的像素大陸：第 1 個主題在最南邊，之後每個主題往上加一區、左右交錯（位置由編號算出來，
## 之後新增主題只要在 scripts/core/themes.gd 的 LIST 加一筆，地圖自己變長；最北邊永遠有一座「製作中」的迷霧小島）。
## 還沒走到的區域蓋著迷霧；打倒的頭目會站在自己的區域上；全區過關後名牌標「全區完成」並列出獎勵。
## 市集小鎮在木工小鎮旁邊的海邊（背包與市集分開後的市集入口）。
## 全部用程式畫（沒有外部圖檔）：地形一格一個像素畫進一張小圖、放大顯示，捲動時不用重畫幾萬個方塊。
## 放在 ScrollContainer 裡；高度由主題數決定（custom_minimum_size.y）。

signal region_pressed(t: int)
signal market_pressed

const Ui = preload("res://scripts/ui/ui.gd")
const Unlocks = preload("res://scripts/core/unlocks.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const ChapterBoss = preload("res://scripts/core/chapter_boss.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const PixelPets = preload("res://scripts/ui/pixel_pets.gd")

const CELL := 6.0           # 一格像素 = 6px（2026-12-08 開發者：「地圖粗顆粒配細字」→ 8 改 6，跟介面一格 3px 是整數倍）
const BAND := 380.0         # 每個主題區佔的高度
const PAD := 40.0           # 上下留白
const PLATE := Vector2(210, 78)  # 名牌固定大小（英文、西文長名稱由 fit_clip 縮小或截斷）
const SEA := Color("#7ec3e3")
const SEA_DARK := Color("#5aa6cf")
const SHORE := Color("#a9dbef")
const SAND := Color("#f2dca0")
const FOG := Color("#cfd6de")
const FUTURE := -2          # 最北邊「製作中」小島
const MARKET := 99

var mode := "a"
var _tex: ImageTexture
var _tex_key := Vector2.ZERO
var _plates: Array[Control] = []
var _pets: Array = []       # [種類, 位置]


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	custom_minimum_size.y = map_height()
	resized.connect(_layout)
	_layout()


static func regions() -> int:
	return Themes.count()


func map_height() -> float:
	return PAD * 2.0 + BAND * (regions() + 1)


## 第 t 區的中心（t = regions() 是最北邊的製作中小島）：由下往上、左右交錯
func center(t: int) -> Vector2:
	var x := 0.34 if t % 2 == 0 else 0.66
	return Vector2(size.x * x, map_height() - PAD - (t + 0.5) * BAND)


func market_center() -> Vector2:
	return center(0) + Vector2(size.x * 0.44, BAND * 0.22)


## 捲到目前在打的那一區（給外面的 ScrollContainer 用）
func focus_y() -> float:
	return center(mini(Themes.of_level(next_level()), regions() - 1)).y


## 區域有沒有開放：第一區永遠開；之後的區要嘛已經有過關的關卡，要嘛下一個要打的關已經到這區
func region_open(t: int) -> bool:
	if t == 0:
		return true
	var n := LevelLib.count(mode)
	if Themes.first_level(t) > n:
		return false
	for lv in range(Themes.first_level(t), mini(n, Themes.last_level(t)) + 1):
		if SaveData.is_cleared(mode, lv):
			return true
	return next_level() >= Themes.first_level(t)


func next_level() -> int:
	var n := LevelLib.count(mode)
	for lv in range(1, n + 1):
		if not SaveData.is_cleared(mode, lv):
			return lv
	return n + 1


func region_total(t: int) -> int:
	return maxi(0, mini(LevelLib.count(mode), Themes.last_level(t)) - Themes.first_level(t) + 1)


func region_got(t: int) -> int:
	var got := 0
	for lv in range(Themes.first_level(t), mini(LevelLib.count(mode), Themes.last_level(t)) + 1):
		if SaveData.is_cleared(mode, lv):
			got += 1
	return got


func region_done(t: int) -> bool:
	return region_total(t) > 0 and region_got(t) >= region_total(t)


## 這一區的獎勵：頭目夥伴（打倒後可以在商店領養）＋小木屋風景（湖邊、山頂、碼頭）
static func rewards(t: int) -> Dictionary:
	var pets := []
	for lv in range(Themes.first_level(t), Themes.last_level(t) + 1):
		if ChapterBoss.is_boss("a", lv):
			pets.append(ChapterBoss.of("a", lv))
	var scenes := []
	for area in CabinItems.SCENES:
		var ch := int(CabinItems.SCENES[area])  # 第幾段 10 關
		if (ch - 1) / 2 == t:
			scenes.append(String(area))
	return {"pets": pets, "scenes": scenes}


func _layout() -> void:
	if size.x < 10:
		return
	if _tex_key != size:
		_tex_key = size
		_build_texture()
	for p in _plates:
		p.queue_free()
	_plates.clear()
	_pets.clear()
	var cur := Themes.of_level(next_level())
	for t in regions():
		var total := region_total(t)
		if total <= 0:
			continue
		var info: Dictionary = Themes.info(t)
		var open := region_open(t)
		var done := region_done(t)
		var sub: String
		if not open:
			sub = tr("第 %d 關開放") % Themes.first_level(t)
		elif done:
			sub = tr("全區完成！")  # 不再接「20 / 20」：意思重複，還會把字擠到縮小
		else:
			sub = "%d / %d" % [region_got(t), total]
		var b := _plate(tr(String(info["name"])), sub, Color(String(info["color"])) if open else Ui.BG2, open, t == cur and not done, done)
		b.pressed.connect(func() -> void:
			if open:
				region_pressed.emit(t)
			else:
				Ui.toast(self, tr("打倒前一區的頭目，就能走到「%s」") % tr(String(info["name"])), 2.0))
		_place(b, center(t))
		if done and mode == "a":
			_reward_chip(t, center(t))
		# 打倒的頭目站在自己的區域上
		if open and mode == "a":
			var k := 0
			for lv in range(Themes.first_level(t), Themes.last_level(t) + 1):
				if ChapterBoss.is_boss("a", lv) and SaveData.is_cleared("a", lv):
					var side := -1.0 if k % 2 == 0 else 1.0
					_pets.append([String(ChapterBoss.of("a", lv)["kind"]), center(t) + Vector2(side * (70.0 + 46.0 * (k / 2)), 8.0)])
				k += 1 if ChapterBoss.is_boss("a", lv) else 0
	var fut := _plate(tr("新區域製作中"), tr("敬請期待"), Ui.BG2, false, false, false)
	_place(fut, center(regions()))
	if mode == "a":
		var mopen := Unlocks.is_open(SaveData.store, "market")
		var mb := _plate(tr("市集小鎮"), tr("買賣") if mopen else tr("第 %d 關開放") % Unlocks.need("market"), Color("#e0a63a") if mopen else Ui.BG2, mopen, false, false)
		mb.pressed.connect(func() -> void:
			if mopen:
				market_pressed.emit()
			else:
				Ui.toast(self, tr("通過主線第 %d 關就會解鎖「%s」！") % [Unlocks.need("market"), tr("市集")], 2.0))
		_place(mb, market_center())  # 跟其他區同一個大小：以前縮成 0.8 倍，外文的解鎖說明會被縮到看不清楚
	queue_redraw()


func _place(b: Control, c: Vector2) -> void:
	add_child(b)
	_plates.append(b)
	var bs := PLATE
	b.custom_minimum_size = bs
	b.size = bs
	b.position = Vector2(clampf(c.x - bs.x * 0.5, 4.0, size.x - bs.x - 4.0), c.y + 40.0)


## 全區完成的獎勵條：名牌下面一行「獎勵：頭目夥伴 ×4・小木屋風景：湖邊」
func _reward_chip(t: int, c: Vector2) -> void:
	var rw := rewards(t)
	var head: String = tr("獎勵：") + tr("頭目夥伴 ×%d") % (rw["pets"] as Array).size()
	var parts: Array[String] = []
	for area in rw["scenes"]:
		parts.append(tr("風景：%s") % tr(_scene_name(String(area))))
	# 字級直接寫 24：寫 16 的話 fit_clip 會回到 16+3=19，像素字筆畫會缺。木條跟著文字變寬，放不下就把風景換到第二行
	var max_w := size.x - 16.0
	var text := "・".join([head] + parts)
	var need := _text_w(text) + 32.0
	if need > max_w:
		text = head + "\n" + "・".join(parts)
		need = maxf(_text_w(head), _text_w("・".join(parts))) + 32.0
	var l := Ui.label(text, 24, Color("#5a3a10"))
	var p := PanelContainer.new()
	var sb := Ui.card_style(Color("#fff0b8"), 10)
	sb.border_color = Color("#c9962a")
	sb.set_border_width_all(2)
	sb.content_margin_left = 8
	sb.content_margin_right = 8
	p.add_theme_stylebox_override("panel", sb)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.add_child(l)
	add_child(p)
	_plates.append(p)
	var w := clampf(need, PLATE.x, max_w)
	p.custom_minimum_size.x = w
	p.position = Vector2(clampf(c.x - w * 0.5, 8.0, size.x - w - 8.0), c.y + 40.0 + PLATE.y + 4.0)


static func _text_w(text: String) -> float:
	return Ui.font().get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x


static func _scene_name(area: String) -> String:
	return String({"lake": "湖邊", "peak": "山頂", "pier": "碼頭"}.get(area, area))


## 區域名牌：木牌底、名稱＋進度；目前在打的區亮綠邊、全區完成金邊
func _plate(title: String, sub: String, col: Color, open: bool, current: bool, done: bool) -> Button:
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	var sb := Ui.card_style(col.lightened(0.55) if open else Color("#e4e4e4"), 14)
	sb.border_color = Ui.GOOD if current else (Color("#c9962a") if done else (col.darkened(0.35) if open else Color("#9aa0a6")))
	sb.set_border_width_all(4 if (current or done) else 3)
	for st in ["normal", "hover", "pressed", "disabled"]:
		b.add_theme_stylebox_override(st, sb)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 0)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.offset_left = 10
	v.offset_right = -10
	b.add_child(v)
	var tl := Ui.label(title, 24, Ui.TEXT if open else Ui.DIM)
	var sl := Ui.label(sub, 24, Color("#5a3a10") if done else Ui.DIM)
	for l: Label in [tl, sl]:
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.add_child(l)
		Ui.fit_clip(l, 12)
	Ui._add_press_feel(b)
	return b


# ---------- 畫大陸（一格一像素的小圖） ----------

## 這一格屬於哪一區：-1 海、0～ 主題區、FUTURE 製作中小島、MARKET 市集半島
func _land_at(p: Vector2) -> int:
	var best := -1
	var bd := 1.0
	var tb := int((map_height() - PAD - p.y) / BAND)
	for t in range(maxi(0, tb - 1), mini(regions(), tb + 1) + 1):
		var c := center(t)
		var dx := (p.x - c.x) / (size.x * 0.40)
		var dy := (p.y - c.y) / (BAND * 0.66)
		var d := sqrt(dx * dx + dy * dy) + 0.07 * sin(p.x * 0.045 + t * 1.7) + 0.06 * cos(p.y * 0.05 + t)
		if t == regions():
			d *= 1.35  # 製作中的小島小一點
		if d < bd:
			bd = d
			best = FUTURE if t == regions() else t
	if best < 0 and p.distance_to(market_center()) < size.x * 0.13:
		return MARKET
	return best


func _build_texture() -> void:
	var cols := int(ceil(size.x / CELL))
	var rows := int(ceil(map_height() / CELL))
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261201
	var opens := []
	for t in regions():
		opens.append(region_open(t))
	var grid := []
	for y in rows:
		var line := PackedInt32Array()
		line.resize(cols)
		for x in cols:
			line[x] = _land_at(Vector2((x + 0.5) * CELL, (y + 0.5) * CELL))
		grid.append(line)
	var img := Image.create(cols, rows, false, Image.FORMAT_RGBA8)
	for y in rows:
		for x in cols:
			var t: int = grid[y][x]
			var sea_n := 0
			var other := false
			for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var yy: int = y + d.y
				var xx: int = x + d.x
				var nt: int = -1 if (yy < 0 or yy >= rows or xx < 0 or xx >= cols) else int(grid[yy][xx])
				if nt == -1:
					sea_n += 1
				elif nt != t:
					other = true
			var col: Color
			if t == -1:
				if sea_n < 4:
					col = SHORE
				else:
					col = SEA_DARK if ((x + y * 3) % 11 == 0 and rng.randf() < 0.5) else SEA
			elif t == MARKET:
				col = Color("#e9cf8e")
			elif t == FUTURE or not bool(opens[t]):
				col = FOG if (x + y) % 2 == 0 else FOG.darkened(0.06)
			else:
				col = Color(String(Themes.info(t)["color"])).lerp(Color("#9fd67a"), 0.55)
				if other and (x + y) % 2 == 0:
					col = col.darkened(0.10)
				elif rng.randf() < 0.05:
					col = col.lightened(0.12)
			if t != -1 and sea_n > 0 and t != FUTURE and (t == MARKET or bool(opens[t])):
				col = SAND
			img.set_pixel(x, y, col)
	for t in regions():
		if bool(opens[t]):
			_landmark(img, String(Themes.info(t)["id"]), center(t) + Vector2(0, -30), rng)
	_landmark(img, "market", market_center() + Vector2(0, -22), rng)
	_tex = ImageTexture.create_from_image(img)


## 地標：用格子拼出來的小圖（房子、樹、船、山、城堡、攤位）；沒有對應圖案的新主題畫一棵大樹
func _landmark(img: Image, id: String, c: Vector2, rng: RandomNumberGenerator) -> void:
	var pats := {
		"town": [["..RR....RR..", ".RRRR..RRRR.", "RRRRRRRRRRRR", ".WWDW..WWDW.", ".WWDW..WWDW."], {"R": "#c8553d", "W": "#f4e6c8", "D": "#7a4b2a"}],
		"garden": [["..GG...PP..", ".GGGG.PYPP.", "GGGGGG.PP..", ".GGGG..G...", "..NN..GGG.."], {"G": "#3f8f3a", "N": "#7a4b2a", "P": "#f48fb1", "Y": "#f5c84c"}],
		"harbor": [["....W.....", "...WW.....", "..WWW.....", "....N.....", "NNNNNNNNN.", ".NNNNNNN.."], {"W": "#ffffff", "N": "#8b5a3c"}],
		"lake": [["....W.....", "...WSS....", "..SSSSS...", ".SSSSSSS..", "SSSSSSSSS."], {"W": "#ffffff", "S": "#8a929e"}],
		"castle": [["Y.......Y.", "V.V.VV.V.V", "VVVVVVVVVV", "VVVKVVKVVV", "VVVVKKVVVV"], {"V": "#8a6ab8", "K": "#3b2f52", "Y": "#f5e27a"}],
		"market": [["ROROROROR", "OROROROR.", ".N.....N.", ".NEEEEEN.", ".NEEEEEN."], {"R": "#e5484d", "O": "#f7f1e4", "N": "#7a4b2a", "E": "#e0a63a"}],
		"tree": [["..GGG..", ".GGGGG.", "GGGGGGG", ".GGGGG.", "...N...", "...N..."], {"G": "#3f8f3a", "N": "#7a4b2a"}],
	}
	var spec: Array = pats.get(id, pats["tree"])
	var pat: Array = spec[0]
	var pal: Dictionary = spec[1]
	var gx := int(c.x / CELL) - String(pat[0]).length() / 2
	var gy := int(c.y / CELL) - pat.size()
	for y in pat.size():
		for x in String(pat[y]).length():
			var ch := String(pat[y])[x]
			if pal.has(ch):
				_px(img, gx + x, gy + y, Color(String(pal[ch])))
	# 周圍散幾棵小樹（固定種子，每次一樣）
	if id != "market":
		for k in 3:
			var tx := int(c.x / CELL) + rng.randi_range(-12, 12)
			var ty := int(c.y / CELL) + rng.randi_range(2, 5)
			_px(img, tx, ty, Color("#2f7a34"))
			for dx in [-1, 0, 1]:
				_px(img, tx + dx, ty + 1, Color("#3f8f3a"))
			_px(img, tx, ty + 2, Color("#7a4b2a"))


static func _px(img: Image, x: int, y: int, col: Color) -> void:
	if x >= 0 and y >= 0 and x < img.get_width() and y < img.get_height():
		img.set_pixel(x, y, col)


func _draw() -> void:
	if _tex:
		draw_texture_rect(_tex, Rect2(Vector2.ZERO, Vector2(_tex.get_width(), _tex.get_height()) * CELL), false)
	for p in _pets:
		PixelPets.draw(self, String(p[0]), p[1], 3.0, 0.0)
