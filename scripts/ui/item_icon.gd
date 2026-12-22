extends Control
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 物品小圖示（2026-11-23，程式繪製）：背包素材、標本、手作禮物、魚餌、釣到的魚、音色、唱片（rec_*，2026-11-24）。
## 家具和寵物用 CabinView 的單件預覽；make() 會自動挑對的畫法。locked = true 時畫成灰色剪影（圖鑑裡還沒拿到）。

const Ui = preload("res://scripts/ui/ui.gd")

const FISH_COL := {"minnow": "#a0a8b3", "salmon": "#f08a6a", "trout": "#8dbf5a", "carp": "#c98a45", "goldfish": "#f2b13a",
	"crucian": "#b8b08a", "shrimp": "#f0a080", "can": "#c3ccd4", "crab": "#c9622f", "catfish": "#6f6a5e", "koi": "#f4ece0",
	"sakura_trout": "#f2a7c3", "ayu": "#b8b07a", "bass": "#9aa88a", "smelt": "#cfd8e0",
	"icefish": "#dbe6ec", "pike": "#7d8f4e", "sunfish": "#4f9ab8", "rainbow": "#9fb4a8"}
const DRAWN := ["resin", "spruce", "edelweiss", "star_sand", "specimen_goldfish", "specimen_salmon", "carved_bird",
	"bait_common", "bait_rare", "bait_gold", "minnow", "trout", "carp", "goldfish", "salmon", "boot", "sound",
	"crucian", "shrimp", "can", "crab", "catfish", "koi", "sakura_trout", "ayu", "bass", "smelt", "icefish", "pike", "sunfish", "rainbow",
	"dish_skewer", "dish_smoked", "dish_soup", "dish_pie",
	# 2026-11-25 新素材與料理：只有像素圖（一般介面也畫像素圖，見 _draw 的最後）
	"pinecone", "wild_berry", "wild_mushroom", "feather", "honey", "amber",
	"dish_mushroom_soup", "dish_honey_fish", "dish_berry_tart", "dish_feast",
	"crop_carrot", "crop_tomato", "crop_potato", "crop_strawberry", "crop_corn", "crop_pumpkin", "crop_cabbage", "dish_veg_soup", "dish_tomato_fish",
	"dish_sunflower_fish", "dish_pepper_roast", "dish_melon_ice", "dish_pineapple_cake", "dish_berry_jam", "dish_eggplant_stew", "dish_grape_juice", "dish_star_platter",
	"crop_sunflower", "crop_watermelon", "crop_pineapple", "crop_pepper", "crop_blueberry", "crop_eggplant", "crop_grape", "crop_starfruit", "dish_berry_pancake", "dish_corn_soup", "dish_pumpkin_pie", "dish_cabbage_roll"]

## 稀有度的邊框顏色：一般（木色）、稀有（藍）、珍貴（紫）、傳說（金）
const RARITY_COL := [Color("#c9b593"), Color("#4f8fd6"), Color("#9b6bd6"), Color("#e8a72c")]

var id := ""
var locked := false


## 稀有度邊框的底框樣式（背包、市集、圖鑑、取得物品的畫面共用）
static func rarity_style(r: int, locked: bool = false) -> StyleBoxFlat:
	var fs := StyleBoxFlat.new()
	fs.anti_aliasing = false  # 像素風：不要平滑邊緣
	fs.bg_color = Ui.BG2 if locked else (Color("#fff4d6") if r >= 3 else Color("#f3e6cf"))
	fs.set_corner_radius_all(14)
	fs.set_border_width_all(3 + r)
	fs.border_color = Color(RARITY_COL[r], 0.45) if locked else RARITY_COL[r]
	fs.set_content_margin_all(4 + r)  # 比邊框寬，裡面的預覽圖才不會蓋住邊框
	if r >= 2 and not locked:  # 珍貴、傳說：外面多一圈淡淡的光
		fs.shadow_color = Color(RARITY_COL[r], 0.45)
		fs.shadow_size = 6
	return fs


## 帶稀有度邊框的物品圖示（content 不給就用 make(item_id) 畫）
static func framed(item_id: String, px: float, r: int, content: Control = null) -> PanelContainer:
	var frame := PanelContainer.new()
	frame.add_theme_stylebox_override("panel", rarity_style(r))
	frame.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frame.add_child(content if content else make(item_id, px))
	return frame


## 取得物品的提示列：一排帶稀有度邊框的圖示＋名稱、稀有度（ids：[[id, 數量], ...]）
static func got_row(ids: Array) -> Control:
	var Col = load("res://scripts/core/collection.gd")
	var Market = load("res://scripts/core/market.gd")
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 18)
	for e in ids:
		var item_id := String(e[0])
		var kind: String = Col.kind_of(item_id)
		var r: int = Col.rarity(kind, item_id)
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", 2)
		var cc := CenterContainer.new()
		cc.add_child(framed(item_id, 84, r))
		v.add_child(cc)
		var nm := TranslationServer.translate(String(Col.name_of(kind, item_id)))
		if int(e[1]) > 1:
			nm += " ×%d" % int(e[1])
		v.add_child(Ui.label(nm, 20, Ui.TEXT))
		v.add_child(Ui.label(TranslationServer.translate(String(Market.RARITY_NAMES[r])), 16, RARITY_COL[r].darkened(0.15) if r > 0 else Ui.DIM))
		row.add_child(v)
	return row


## 回傳一個畫好這件物品的 Control（px = 邊長）
static func make(item_id: String, px: float, is_locked: bool = false) -> Control:
	var c: Control
	if item_id in DRAWN or item_id.begins_with("rec_"):
		var ic: Control = load("res://scripts/ui/item_icon.gd").new()
		ic.id = item_id
		ic.locked = is_locked
		c = ic
	else:
		var cv: Control = load("res://scripts/ui/cabin_view.gd").new()
		cv.solo = item_id
		cv.solo_icon = true  # 像素模式：只畫家具本身（2026-11-25）
		cv.owned = [item_id]
		cv.clip_contents = true
		if is_locked:
			cv.modulate = Color(0.35, 0.3, 0.25, 0.45)
		c = cv
	c.custom_minimum_size = Vector2(px, px)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c


func _ready() -> void:
	resized.connect(queue_redraw)
	if load("res://scripts/ui/pixel_ui.gd").on():
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


func _col(hex: String) -> Color:
	return Color("#c9b593") if locked else Color(hex)


func _draw() -> void:
	# 像素介面（--pixel，2026-11-25）：改畫手點的像素小圖
	var PixelItems = load("res://scripts/ui/pixel_items.gd")
	if load("res://scripts/ui/pixel_ui.gd").on() and PixelItems.has(id):
		PixelItems.draw(self, id, Rect2(Vector2.ZERO, size), locked)
		return
	var c := size * 0.5
	var u := minf(size.x, size.y)
	var line := Color(0.29, 0.2, 0.13, 0.35 if locked else 0.85)
	if id.begins_with("rec_"):
		_record(c, u, line)
		return
	match id:
		"resin":  # 琥珀色的松脂滴
			# 下半圓＋往上收尖的水滴
			var ctr := c + Vector2(0, u * 0.1)
			var r := u * 0.25
			var pts := PackedVector2Array([c + Vector2(0, -u * 0.36)])
			for k in 15:
				var a := -0.35 + (PI + 0.7) * k / 14.0
				pts.append(ctr + Vector2(cos(a), sin(a)) * r)
			AADraw.poly(self,pts, _col("#e09a2c"))
			pts.append(pts[0])
			draw_polyline(pts, line, 2.0, false)
			draw_circle(c + Vector2(-u * 0.09, 0), u * 0.06, Color(1, 1, 1, 0.5), true, -1.0, false)
		"spruce":  # 橫放的木頭，切面有年輪
			draw_rect(Rect2(c + Vector2(-u * 0.36, -u * 0.17), Vector2(u * 0.56, u * 0.34)), _col("#a06a3c"))
			draw_rect(Rect2(c + Vector2(-u * 0.36, -u * 0.17), Vector2(u * 0.56, u * 0.34)), line, false, 2.0)
			draw_circle(c + Vector2(u * 0.2, 0), u * 0.19, _col("#e6c48e"), true, -1.0, false)
			draw_arc(c + Vector2(u * 0.2, 0), u * 0.19, 0, TAU, 24, line, 2.0, false)
			draw_arc(c + Vector2(u * 0.2, 0), u * 0.11, 0, TAU, 18, _col("#b9864f"), 2.0, false)
			draw_circle(c + Vector2(u * 0.2, 0), u * 0.03, _col("#b9864f"), true, -1.0, false)
		"edelweiss":  # 白色星形小花＋黃色花心
			draw_line(c + Vector2(0, u * 0.1), c + Vector2(0, u * 0.42), _col("#6f9a4a"), u * 0.05, false)
			for k in 6:
				var a := TAU * k / 6.0 - PI / 2
				var tip := c + Vector2(cos(a), sin(a)) * u * 0.32
				var l := c + Vector2(cos(a - 0.5), sin(a - 0.5)) * u * 0.12
				var r := c + Vector2(cos(a + 0.5), sin(a + 0.5)) * u * 0.12
				AADraw.poly(self,PackedVector2Array([l, tip, r, c]), _col("#fbfaf2"))
				draw_polyline(PackedVector2Array([l, tip, r]), line, 1.5, false)
			draw_circle(c, u * 0.09, _col("#f2c94c"), true, -1.0, false)
		"star_sand":  # 小玻璃瓶裝星砂
			var body := Rect2(c + Vector2(-u * 0.2, -u * 0.12), Vector2(u * 0.4, u * 0.46))
			draw_rect(body, _col("#dff0fb"))
			draw_rect(Rect2(body.position + Vector2(0, body.size.y * 0.45), Vector2(body.size.x, body.size.y * 0.55)), _col("#f4d48a"))
			draw_rect(body, line, false, 2.0)
			draw_rect(Rect2(c + Vector2(-u * 0.1, -u * 0.3), Vector2(u * 0.2, u * 0.18)), _col("#dff0fb"))
			draw_rect(Rect2(c + Vector2(-u * 0.12, -u * 0.38), Vector2(u * 0.24, u * 0.09)), _col("#a06a3c"))
			for p in [Vector2(-0.08, 0.2), Vector2(0.07, 0.26), Vector2(0.02, 0.12)]:
				_star4(c + p * u, u * 0.05, _col("#fffbe8"))
			_star4(c + Vector2(u * 0.3, -u * 0.28), u * 0.07, _col("#f5c84c"))
		"specimen_goldfish", "specimen_salmon":  # 木牌上的魚標本
			var plaque := Rect2(c + Vector2(-u * 0.4, -u * 0.28), Vector2(u * 0.8, u * 0.56))
			draw_rect(plaque, _col("#b07a45"))
			draw_rect(plaque.grow(-u * 0.04), _col("#c99b67"))
			draw_rect(plaque, line, false, 2.0)
			_fish(c, u * 0.62, FISH_COL["goldfish" if id == "specimen_goldfish" else "salmon"], line)
		"carved_bird":  # 木雕小鳥
			draw_rect(Rect2(c + Vector2(-u * 0.3, u * 0.22), Vector2(u * 0.6, u * 0.1)), _col("#8b5a3c"))
			draw_circle(c + Vector2(-u * 0.02, u * 0.04), u * 0.2, _col("#d9a56b"), true, -1.0, false)
			draw_circle(c + Vector2(u * 0.16, -u * 0.14), u * 0.12, _col("#d9a56b"), true, -1.0, false)
			AADraw.poly(self,PackedVector2Array([c + Vector2(-u * 0.18, -u * 0.02), c + Vector2(-u * 0.4, -u * 0.16), c + Vector2(-u * 0.22, u * 0.12)]), _col("#c48d55"))
			AADraw.poly(self,PackedVector2Array([c + Vector2(u * 0.26, -u * 0.17), c + Vector2(u * 0.38, -u * 0.12), c + Vector2(u * 0.26, -u * 0.08)]), _col("#e8823a"))
			draw_arc(c + Vector2(-u * 0.02, u * 0.04), u * 0.11, 0.3, 2.6, 10, _col("#a06a3c"), 2.0, false)
			draw_circle(c + Vector2(u * 0.19, -u * 0.16), u * 0.025, line, true, -1.0, false)
		"bait_common":  # 粉紅色蚯蚓
			var pts := PackedVector2Array()
			for k in 13:
				var t := k / 12.0
				pts.append(c + Vector2((t - 0.5) * u * 0.7, sin(t * TAU * 1.2) * u * 0.12))
			draw_polyline(pts, _col("#d97a8a"), u * 0.13, false)
			draw_circle(pts[12], u * 0.065, _col("#d97a8a"), true, -1.0, false)
			draw_circle(pts[12] + Vector2(u * 0.015, -u * 0.02), u * 0.018, line, true, -1.0, false)
		"bait_rare", "bait_gold":  # 擬餌：魚形＋魚鉤
			var col := "#5b8fd6" if id == "bait_rare" else "#f2b13a"
			draw_arc(c + Vector2(u * 0.24, u * 0.12), u * 0.1, 0, PI, 12, line, 2.5, false)
			draw_line(c + Vector2(u * 0.14, u * 0.12), c + Vector2(u * 0.14, -u * 0.02), line, 2.5, false)
			_fish(c + Vector2(-u * 0.06, -u * 0.04), u * 0.52, col, line)
			if id == "bait_gold":
				_star4(c + Vector2(-u * 0.3, -u * 0.28), u * 0.08, _col("#fff3b0"))
				_star4(c + Vector2(u * 0.3, -u * 0.26), u * 0.06, _col("#fff3b0"))
		"minnow", "trout", "carp", "goldfish", "salmon", "crucian", "shrimp", "can", "crab", "catfish", "koi", "sakura_trout", "ayu", "bass", "smelt":
			_fish(c, u * (0.6 if id == "minnow" else 0.82), FISH_COL[id], line)
		"boot":  # 舊長靴
			var pts := PackedVector2Array([c + Vector2(-u * 0.14, -u * 0.36), c + Vector2(u * 0.1, -u * 0.36), c + Vector2(u * 0.1, u * 0.1),
				c + Vector2(u * 0.34, u * 0.16), c + Vector2(u * 0.34, u * 0.32), c + Vector2(-u * 0.14, u * 0.32)])
			AADraw.poly(self,pts, _col("#6e4529"))
			pts.append(pts[0])
			draw_polyline(pts, line, 2.0, false)
			draw_line(c + Vector2(-u * 0.14, -u * 0.26), c + Vector2(u * 0.1, -u * 0.26), _col("#8f6240"), u * 0.05, false)
		"dish_skewer":  # 烤魚串：竹籤串兩條魚
			draw_line(c + Vector2(0, -u * 0.42), c + Vector2(0, u * 0.42), _col("#c9a46b"), u * 0.05, false)
			_fish(c + Vector2(0, -u * 0.16), u * 0.5, "#d9a05a", line)
			_fish(c + Vector2(u * 0.04, u * 0.16), u * 0.5, "#d9a05a", line)
		"dish_smoked":  # 松脂燻魚：木板上的琥珀色魚＋一縷煙
			draw_rect(Rect2(c + Vector2(-u * 0.42, u * 0.12), Vector2(u * 0.84, u * 0.16)), _col("#b07a45"))
			_fish(c + Vector2(0, -u * 0.02), u * 0.62, "#d98a2c", line)
			draw_arc(c + Vector2(u * 0.12, -u * 0.3), u * 0.08, PI * 0.5, PI * 1.5, 8, Color(0.85, 0.83, 0.8, 0.9), 2.0, false)
		"dish_soup":  # 雪絨花魚湯：碗＋湯＋小白花
			var bowl := PackedVector2Array()
			for k in 13:
				var a := PI * k / 12.0
				bowl.append(c + Vector2(cos(a) * u * 0.38, sin(a) * u * 0.32))
			AADraw.poly(self, bowl, _col("#e9dcc4"))
			draw_line(c + Vector2(-u * 0.36, 0), c + Vector2(u * 0.36, 0), _col("#f2c46a"), u * 0.06, false)
			for k in 6:
				var a := TAU * k / 6.0
				draw_circle(c + Vector2(cos(a), sin(a)) * u * 0.08 + Vector2(0, -u * 0.12), u * 0.05, _col("#fbfaf2"), true, -1.0, false)
			draw_circle(c + Vector2(0, -u * 0.12), u * 0.04, _col("#f2c94c"), true, -1.0, false)
		"dish_pie":  # 柴烤魚派：格子派皮
			draw_circle(c + Vector2(0, u * 0.05), u * 0.38, _col("#b8782e"), true, -1.0, false)
			draw_circle(c + Vector2(0, u * 0.05), u * 0.3, _col("#f2c46a"), true, -1.0, false)
			for k in range(-2, 3):
				draw_line(c + Vector2(k * u * 0.1, -u * 0.2), c + Vector2(k * u * 0.1, u * 0.3), _col("#d99a3c"), 2.0, false)
				draw_line(c + Vector2(-u * 0.25, u * 0.05 + k * u * 0.1), c + Vector2(u * 0.25, u * 0.05 + k * u * 0.1), _col("#d99a3c"), 2.0, false)
		"sound":  # 音符
			var col := _col("#e07ba0")
			draw_line(c + Vector2(-u * 0.08, u * 0.2), c + Vector2(-u * 0.08, -u * 0.3), col, u * 0.06, false)
			draw_line(c + Vector2(u * 0.22, u * 0.12), c + Vector2(u * 0.22, -u * 0.36), col, u * 0.06, false)
			draw_line(c + Vector2(-u * 0.08, -u * 0.3), c + Vector2(u * 0.22, -u * 0.36), col, u * 0.1, false)
			draw_circle(c + Vector2(-u * 0.16, u * 0.22), u * 0.1, col, true, -1.0, false)
			draw_circle(c + Vector2(u * 0.14, u * 0.14), u * 0.1, col, true, -1.0, false)
		_:
			if PixelItems.has(id):
				PixelItems.draw(self, id, Rect2(Vector2.ZERO, size), locked)


## 唱片：黑膠＋溝紋＋中間的彩色標籤（顏色在 products.gd 的 RECORDS）、反光
func _record(c: Vector2, u: float, line: Color) -> void:
	var p: Dictionary = load("res://scripts/core/products.gd").find(id)
	var r := u * 0.42
	draw_circle(c, r, Color("#b9ad9a") if locked else Color("#2e2a2b"), true, -1.0, false)
	for k in 3:
		draw_arc(c, r * (0.55 + k * 0.13), 0, TAU, 32, Color(1, 1, 1, 0.08 if locked else 0.13), 1.5, false)
	draw_arc(c, r * 0.9, -2.4, -1.5, 12, Color(1, 1, 1, 0.25 if locked else 0.4), u * 0.035, false)  # 反光
	draw_arc(c, r * 0.9, 0.7, 1.6, 12, Color(1, 1, 1, 0.12 if locked else 0.22), u * 0.03, false)
	draw_circle(c, r * 0.4, _col(String(p.get("col", "#e07ba0"))), true, -1.0, false)
	draw_arc(c, r * 0.4, 0, TAU, 24, Color(0, 0, 0, 0.25), 1.5, false)
	draw_circle(c, r * 0.08, Ui.BG2 if locked else Color("#f3e6cf"), true, -1.0, false)
	draw_arc(c, r, 0, TAU, 40, line, 2.0, false)
	if not locked and int(p.get("rarity", 0)) >= 2:  # 珍貴、傳說：標籤上的小星星
		_star4(c + Vector2(r * 0.72, -r * 0.72), u * 0.08, Color("#fff3b0"))


## 側面的魚（w = 全長）
func _fish(c: Vector2, w: float, hex: String, line: Color) -> void:
	var col := _col(hex)
	var body := PackedVector2Array()
	for k in 21:
		var a := TAU * k / 20.0
		body.append(c + Vector2(cos(a) * w * 0.36, sin(a) * w * 0.2) + Vector2(w * 0.06, 0))
	AADraw.poly(self,body, col)
	var tail := PackedVector2Array([c + Vector2(-w * 0.26, 0), c + Vector2(-w * 0.48, -w * 0.18), c + Vector2(-w * 0.48, w * 0.18)])
	AADraw.poly(self,tail, col.darkened(0.15))
	body.append(body[0])
	draw_polyline(body, line, 2.0, false)
	draw_circle(c + Vector2(w * 0.27, -w * 0.04), w * 0.035, line, true, -1.0, false)
	draw_arc(c + Vector2(w * 0.12, 0), w * 0.12, -1.0, 1.0, 8, col.darkened(0.25), 2.0, false)


func _star4(p: Vector2, r: float, col: Color) -> void:
	AADraw.poly(self,PackedVector2Array([p + Vector2(0, -r), p + Vector2(r * 0.3, -r * 0.3), p + Vector2(r, 0), p + Vector2(r * 0.3, r * 0.3),
		p + Vector2(0, r), p + Vector2(-r * 0.3, r * 0.3), p + Vector2(-r, 0), p + Vector2(-r * 0.3, -r * 0.3)]), col)
