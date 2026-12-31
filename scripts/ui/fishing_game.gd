extends Control
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 釣魚小遊戲（全螢幕遮罩）：
## 0. 水裡有三個魚影，點一個把線拋過去（2026-12-22；大小看得出來，不會動的是雜物或寶物）
## 1. 拋竿後等浮標下沉（咬鉤）→ 2. 時機條上的指針來回跑，停在綠色區域時按「收線」→ 3. 看釣到什麼。
## 咬鉤後 1.2 秒內沒按就跑掉；釣到什麼由 Fishing.cast（日期＋第幾竿當種子）決定。

const Ui = preload("res://scripts/ui/ui.gd")
const Fishing = preload("res://scripts/core/fishing.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Look = preload("res://scripts/ui/season_look.gd")

signal finished

var date := ""
var spot := "pond"  # 在哪裡釣：pond / boat / lake
var _slot := -1     # 選了第幾個魚影
var _shadows: Array = []
var _bob_at := Vector2i(-1, -1)  # 浮標落在選到的魚影旁邊
var bait := ""  # 空字串 = 用今天的免費次數
## 森林探險的「溪邊」小遊戲（2026-11-24）：不用今天的次數、不給金幣和魚，改成依釣到的東西給果子（reward）。
## 此時 date 放的是這一趟地圖的種子＋層數
var expedition := false
var reward := 0
const EXP_BERRIES := {"minnow": 2, "boot": 1, "trout": 3, "carp": 4, "goldfish": 6, "rare": 5, "salmon": 5}
var _params := {}
var _state := "wait"    # choose / wait / bite / reel / done
var _t := 0.0
var _bite_t := 0.0
var _marker := 0.0
var _btn: Button
var _msg: Label
var _scene: Control
var _actor: Control  # 主角和釣竿：晚上暗一點
var _hud: Control    # 線、浮標、收線的木牌、釣到的東西：晚上也看得清楚
var _foot: VBoxContainer
var _look := {}  # 玩家外觀（像素版站在碼頭上的人物）


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	if PixelUi.on():
		_build_px()
		_start()
		return
	var dim := ColorRect.new()
	dim.color = Color(0.1, 0.08, 0.05, 0.6)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(dim)
	var vs := get_viewport_rect().size
	var panel := PanelContainer.new()
	var sb := Ui.card_style(Ui.PANEL, 28)
	sb.set_content_margin_all(24)
	panel.add_theme_stylebox_override("panel", sb)
	panel.position = Vector2(40, 220)
	panel.size = Vector2(vs.x - 80, 760)
	add_child(panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	panel.add_child(v)
	v.add_child(Ui.label(_title(), 32))
	_scene = Control.new()
	_scene.custom_minimum_size = Vector2(0, 420)
	_scene.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_scene.clip_contents = true
	_scene.draw.connect(_draw_scene)
	_scene.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST  # 釣到的魚用像素圖
	v.add_child(_scene)
	_msg = Ui.label(tr("等浮標沉下去……"), 28, Ui.DIM)
	_msg.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(_msg)
	_btn = Ui.button(tr("拉竿！"), Vector2(0, 96), Ui.PANEL)
	_btn.pressed.connect(_on_press)
	v.add_child(_btn)
	_start()


func _title() -> String:
	return tr("溪邊釣魚　釣到的東西換果子") if expedition else tr("釣魚　今天還剩 %d 次") % Fishing.left(SaveData.store, date)


## 像素版（2027-01-01）：整個畫面就是水邊，不再裝在紙框裡；上面吊一塊牌子，下面一張紙條和一顆按鍵
func _build_px() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_look = load("res://scripts/ui/forest_pages.gd").my_look()
	for k in 3:
		var c := Control.new()
		c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		c.mouse_filter = Control.MOUSE_FILTER_PASS if k == 0 else Control.MOUSE_FILTER_IGNORE
		c.draw.connect([_draw_scene, _draw_actor_px, _draw_hud_px][k])
		add_child(c)
		if k == 0:
			_scene = c
		elif k == 1:
			_actor = c
		else:
			_hud = c
	var kit = load("res://scripts/ui/end_scene.gd").new(null)
	kit.W = ceili(size.x / PX_U)
	kit.H = ceili(size.y / PX_U)
	kit._oy = ceili(Ui.safe_insets(self).x / PX_U)
	kit._title_board(self, _title())
	if Look.late():
		_actor.modulate = kit.DIM
	var f := foot(self, tr("等浮標沉下去……"), _on_press)
	_foot = f[0]
	_msg = f[1]
	_btn = f[2]
	_key(tr("拉竿！"), false)


## 滿版小遊戲最下面那一塊（採蘑菇也用）：一張紙條、一顆按鍵。回傳 [整塊, 紙條的字, 按鍵]
static func foot(host: Control, text: String, cb: Callable) -> Array:
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 16)
	box.grow_vertical = Control.GROW_DIRECTION_BEGIN
	host.add_child(box)
	box.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	box.offset_left = -270
	box.offset_right = 270
	box.offset_bottom = -40 - Ui.safe_insets(host).y
	box.offset_top = box.offset_bottom
	var note := PanelContainer.new()
	var sb: StyleBox = PixelUi.box(PixelUi.PAPER, "plain")
	sb.set_content_margin_all(16)
	note.add_theme_stylebox_override("panel", sb)
	note.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.add_child(note)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	note.add_child(v)
	var l := Ui.label(text, 28, PixelUi.INK)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(l)
	var b := Ui.button("", Vector2(540, 96), Ui.PANEL)
	b.pressed.connect(cb)
	box.add_child(b)
	return [box, l, b]


## 換按鍵上的字；該按的時候變橘色
func _key(text: String, hot: bool) -> void:
	_btn.text = text
	if _foot == null:
		if hot and _state == "bite":
			_btn.add_theme_color_override("font_color", Ui.DANGER)
		elif _state == "done":
			_btn.remove_theme_color_override("font_color")
		return
	load("res://scripts/ui/sign_board.gd").key(_btn, Ui.ACCENT if hot else Ui.PANEL)


func _start() -> void:
	if expedition:
		_params = Fishing.cast_params(date, 0)
		return
	if PixelUi.on():
		_state = "choose"
		_shadows = Fishing.shadows(date, _cast_no(), Fishing.has_salmon(SaveData.store), bait, spot)
		_msg.text = tr("點一個魚影，把線拋過去")
		_key(tr("不釣了"), false)
		_scene.gui_input.connect(_scene_input)
		return
	_params = Fishing.cast_params(date, _cast_no(), Fishing.has_salmon(SaveData.store), bait, spot)


## 這是今天的第幾竿（抽魚的種子）
func _cast_no() -> int:
	return Fishing.bait_index(SaveData.store, date) if Fishing.BAITS.has(bait) else int(Fishing.state(SaveData.store, date)["count"])


func _scene_input(e: InputEvent) -> void:
	if _state != "choose" or not (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT):
		return
	var best := -1
	var near := 26.0
	for k in _shadows.size():
		var d: float = (_shadow_pos(k) - e.position / PX_U).length()
		if d < near:
			near = d
			best = k
	if best >= 0:
		choose(best)


## 選好魚影：浮標落在牠前面，開始等牠咬
func choose(k: int) -> void:
	_bob_at = Vector2i(_shadow_pos(k)) + Vector2i(-6, -7)
	_slot = k
	_params = Fishing.cast_params(date, _cast_no(), Fishing.has_salmon(SaveData.store), bait, spot, k)
	_state = "wait"
	_t = 0.0
	_msg.text = tr("等浮標沉下去……")
	_key(tr("拉竿！"), false)
	Sfx.play("fish_splash")


## 三個魚影各在水裡的一塊地方來回游（格子座標）；雜物和寶物不會動
func _shadow_pos(k: int) -> Vector2:
	var gw := _scene.size.x / PX_U
	var gh := _scene.size.y / PX_U
	var home: Vector2 = [Vector2(0.56, 0.5), Vector2(0.82, 0.41), Vector2(0.7, 0.7)][k] * Vector2(gw, gh)
	if String(_shadows[k]["id"]) in Fishing.STILL:
		return home
	var ph := _swim * (0.5 + k * 0.13) + k * 2.1
	return home + Vector2(sin(ph) * gw * 0.08, sin(ph * 2.0) * gh * 0.02)


var _swim := 0.0


## 一條魚影：size 0 小、1 中、2 大；still = 不會動的東西（沒有尾巴）
func _shadow_px(c: Control, at: Vector2, size: int, dir: float, still: bool, alpha: float = 1.0) -> void:
	var col := (Color(0.03, 0.05, 0.16, 0.6 * alpha) if Look.late() else Color(0.08, 0.2, 0.32, 0.42 * alpha))
	var half: int = [5, 8, 13][size]
	var tall: int = [1, 2, 3][size]
	for ry in range(-tall, tall + 1):
		var hw := half - (0 if still and absi(ry) < tall else int(half * 0.62 * ry * ry / float(tall * tall)))
		_cell(c, at.x - hw, at.y + ry, hw * 2 + 1, 1, col)
	if not still:
		var wag := int(round(sin(_swim * 7.0)))
		var tx := at.x - dir * (half - 1)
		for k in range(1, tall + 2):
			_cell(c, tx - dir * k, at.y - k + wag, 1, k * 2 + 1, col)


func _process(delta: float) -> void:
	_t += delta
	_swim += delta
	match _state:
		"wait":
			if _t >= float(_params["wait"]):
				_state = "bite"
				_bite_t = 0.0
				_msg.text = tr("好重！是大傢伙！快拉竿！") if bool(_params.get("big", false)) else tr("咬鉤了！快拉竿！")
				_key(tr("拉竿！"), true)
				Sfx.play("fish_bite")
				Ui.vibrate(30)
		"bite":
			_bite_t += delta
			if _bite_t > 1.2:
				_finish(false, tr("魚跑掉了……"))
		"reel":
			_marker = 0.5 + 0.5 * sin(_t * TAU * 0.55 * float(_params["speed"]))
	for c: Control in [_scene, _actor, _hud]:
		if c != null:
			c.queue_redraw()


func _on_press() -> void:
	match _state:
		"choose":  # 還沒拋竿，不算次數
			finished.emit()
			queue_free()
		"wait":
			_finish(false, tr("太早拉竿，魚被嚇跑了"))
		"bite":
			_state = "reel"
			_t = 0.0
			_msg.text = tr("指針停在綠色區域時按「收線」")
			_key(tr("收線！"), true)
			Sfx.play("fish_hook")
		"reel":
			var z := float(_params["zone"])
			var ok := _marker >= z and _marker <= z + float(_params["width"])
			if ok:
				_finish(true, "")
			else:
				_finish(false, tr("線鬆掉了，魚跑掉了"))
		"done":
			finished.emit()
			queue_free()


func _finish(success: bool, why: String) -> void:
	_state = "done"
	_done_at = _t
	if expedition:
		_key(tr("好"), true)
		if not success:
			_msg.text = why
			Sfx.play("fish_miss")
			return
		var c := Fishing.pick(date, 0)
		reward = int(EXP_BERRIES.get(String(c["id"]), clampi(int(c["gold"]) / 30 + 1, 1, 6)))
		_caught = String(c["id"])
		_msg.text = tr("釣到%s！換到 %d 顆果子") % [tr(String(c["name"])), reward]
		Sfx.play("fish_splash")
		Sfx.play("win")
		return
	var r := Fishing.cast(SaveData.store, date, success, bait, spot, _slot)
	SaveData.save_data()
	_key(tr("好"), true)
	if not success:
		_msg.text = why
		Sfx.play("fish_miss")
		return
	Sfx.play("fish_splash")
	Sfx.play("win")
	if String(r.get("item", "")) != "":
		var CabinItems = load("res://scripts/core/cabin_items.gd")
		_msg.text = tr("釣到稀有家具「%s」！已經擺進小木屋") % tr(String(CabinItems.find(String(r["item"]))["name"]))
	elif String(r.get("record", "")) != "":  # 2026-11-24：只能釣到的唱片
		_msg.text = tr("釣到唱片「%s」！可以在小木屋的音樂盒播放") % tr(String(load("res://scripts/core/records.gd").find(String(r["record"]))["name"]))
	else:
		_msg.text = tr("釣到%s！+%d 金幣") % [tr(String(r["name"])), int(r["gold"])]
		if bool(r.get("food", false)):
			_msg.text += "\n" + tr("（也放進背包當食材了）")
	_caught = String(r["id"])
	# 拿到的東西：帶稀有度邊框的圖示（稀有家具、標本、魚）
	var got := []
	if String(r.get("item", "")) != "":
		got.append([String(r["item"]), 1])
	elif String(r.get("record", "")) != "":
		got.append([String(r["record"]), 1])
	else:
		got.append([String(r["id"]), 1])
		if String(r.get("specimen", "")) != "":
			got.append([String(r["specimen"]), 1])
	var gr: Control = load("res://scripts/ui/item_icon.gd").got_row(got)
	_msg.get_parent().add_child(gr)
	_msg.get_parent().move_child(gr, _msg.get_index() + 1)


var _caught := ""


## 浮標的位置（場景座標）：等待時上下浮、咬鉤時往下沉
func _bob_pos(w: float, wy: float) -> Vector2:
	var bob := Vector2(w * 0.6, wy + 40)
	if _state == "wait":
		bob.y += sin(_t * 3.0) * 4.0
	elif _state == "bite":
		bob.y += 18 + sin(_bite_t * 30.0) * 6.0
	return bob


# ================= 像素版（--pixel） =================
## 2026-12-02 開發者：「目前釣魚小遊戲的畫面相當簡陋」→ 重畫成跟營地同一套像素風：
## 天空、遠山、對岸松林（水面有倒影）、睡蓮、蘆葦、木頭碼頭，玩家站在碼頭上拿竿；
## 等待時魚影游向浮標、咬鉤時頭上冒「！」、收線是木牌上的浮標指針、釣到時魚跳出水面噴起水花、閃星星。
## 一格 = PX_U 像素；不會動的背景畫成低解析度貼圖快取，會動的東西一格一格畫

const PX_U := 4
const BOBBER := ["..KKK..", ".KWWWK.", "KWWWWWK", "KRRRRRK", "KRRRRRK", ".KRRRK.", "..KKK.."]
const LILY := ["..GGG.GG..", ".GGGGgGGG.", "GGGGGgGGGG", "GGGGGGGGGG", ".GGGGGGGG.", "..GGGGGG.."]
const BANG := ["KKKKK", "KWWWK", "KWRWK", "KWRWK", "KWRWK", "KWWWK", "KWRWK", "KWWWK", "KKKKK"]
const CHEST := [
	"...KKKKKKKKKKKKKK...",
	".KKDBBBBBBBBBBBBDKK.",
	"KDDLBBBBBBBBBBBBLDDK",
	"KDBLBBBBBBBBBBBBLBDK",
	"KDBLBBBBBBBBBBBBLBDK",
	"KYYYYYYYYYYYYYYYYYYK",
	"KKKKKKKKKYYKKKKKKKKK",
	"KDBLBBBBKYYKBBBBLBDK",
	"KDBLBBBBKKKKBBBBLBDK",
	"KDBLBBBBBBBBBBBBLBDK",
	"KDBLDDDDDDDDDDDDLBDK",
	"KDBLBBBBBBBBBBBBLBDK",
	"KYYYYYYYYYYYYYYYYYYK",
	".KKKKKKKKKKKKKKKKKK."]
const STAR := ["..Y..", "..Y..", "YYWYY", "..Y..", "..Y.."]
static var _bg_tex := {}
var _done_at := 0.0


func _cell(c: Control, x: float, y: float, w: float, h: float, col: Color) -> void:
	c.draw_rect(Rect2(floorf(x) * PX_U, floorf(y) * PX_U, w * PX_U, h * PX_U), col)


func _sprite(c: Control, rows: Array, x: int, y: int, pal: Dictionary) -> void:
	for ry in rows.size():
		var row := String(rows[ry])
		for rx in row.length():
			if pal.has(row[rx]):
				_cell(c, x + rx, y + ry, 1, 1, pal[row[rx]])


## 一格一格的直線（Bresenham），t = 粗細（格）
func _cell_line(c: Control, a: Vector2i, b: Vector2i, t: int, col: Color) -> void:
	var dx := absi(b.x - a.x)
	var dy := -absi(b.y - a.y)
	var sx := 1 if a.x < b.x else -1
	var sy := 1 if a.y < b.y else -1
	var err := dx + dy
	var p := a
	while true:
		_cell(c, p.x, p.y, t, t, col)
		if p == b:
			break
		var e2 := 2 * err
		if e2 >= dy:
			err += dy
			p.x += sx
		if e2 <= dx:
			err += dx
			p.y += sy


## 場景的格子座標（背景和會動的東西共用）
static func _layout(gw: int, gh: int) -> Dictionary:
	var wy := int(gh * 0.30)
	var deck := int(gh * 0.62)
	return {
		"wy": wy,                                   # 水平線
		"deck": deck,                               # 碼頭桌面
		"dock_end": int(gw * 0.42),                 # 碼頭伸到哪裡
		"feet": Vector2i(int(gw * 0.24), deck),     # 玩家腳底
		"tip": Vector2i(int(gw * 0.52), int(gh * 0.15)),  # 竿尖
		"bob": Vector2i(int(gw * 0.68), wy + int(gh * 0.16)),  # 浮標（水面上）
	}


## 三個地點同一片湖水：池塘有睡蓮和蘆葦，船屋對面停一條小船，湖邊看得到高高的雪山
static func _bg_img(w: int, h: int, spot: String = "pond") -> Image:
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	var bayer := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
	var L := _layout(w, h)
	var wy: int = L["wy"]
	var ink := Color("#3a2414")
	var late: bool = Look.late()
	var tint: Color = Look.TINT if late else Color.WHITE
	var season: String = Look.season()
	var put := func(x: int, y: int, col: Color) -> void:
		if x >= 0 and x < w and y >= 0 and y < h:
			img.set_pixel(x, y, col * tint)
	# 天空（抖動漸層）與水面（越深越暗）
	var sky := [Look.day(Color("#7fc4ec")), Look.day(Color("#e6f5fa"))] if not late else Look.NIGHT_SKY
	for y in h:  # 抖動四格一循環：每一列只算四個顏色，再整段填
		var up := y < wy
		var steps := 4 if up else 5
		var f := (float(y) / wy if up else float(y - wy) / (h - wy)) * steps
		for m in 4:
			var th: float = (bayer[m + (y % 4) * 4] + 0.5) / 16.0
			var k := mini(int(f) + (1 if f - int(f) > th else 0), steps)
			var col: Color = (sky[0] as Color).lerp(sky[1], k / 4.0) if up else Color("#86cbe8").lerp(Color("#2e6e9e"), k / 5.0) * tint
			for x in range(m, w, 4):
				img.set_pixel(x, y, col)
	# 太陽與雲；晚上是月亮、星星和水面上的月光
	var sun := Vector2i(int(w * 0.80), int(wy * 0.56))
	if late:
		for k in 46:
			var at := Vector2i((k * 67 + k * k * 13) % w, (k * 29 + k * k * 7) % maxi(1, wy - 22))
			img.set_pixelv(at, Color("#fff6d8") if k % 3 else Color("#b9c4f0"))
		for y in range(wy + 2, mini(h, wy + 44), 3):
			var n := (y - wy) / 3
			var hw: int = [4, 2, 5, 1, 3, 2, 4, 1, 2, 3, 1, 2, 1, 1][n % 14]
			for x in range(sun.x - hw + n * 5 % 4 - 1, sun.x + hw + n * 3 % 3):
				if x < w:
					img.set_pixel(x, y, Color("#a3aee0").lerp(img.get_pixel(x, y), n / 16.0))
	for y in range(-5, 6):
		for x in range(-5, 6):
			var d := Vector2(x, y).length()
			var at := sun + Vector2i(x, y)
			if d > 5.2 or not Rect2i(0, 0, w, h).has_point(at):
				continue
			if not late:
				img.set_pixelv(at, Color("#fff4c2") if d > 3.6 else Color("#fffbe6"))
			elif Vector2(x - 3, y + 2).length() > 4.6:
				img.set_pixelv(at, Color("#fff4c8"))
	for cl: Vector3i in [Vector3i(int(w * 0.18), int(wy * 0.28), 8), Vector3i(int(w * 0.55), int(wy * 0.45), 6), Vector3i(int(w * 0.95), int(wy * 0.62), 5)]:
		for y in range(-3, 3):
			var hw := cl.z - absi(y + 1) * 2
			for x in range(-hw, hw + 1):
				put.call(cl.x + x, cl.y + y, Color.WHITE if y < 1 else Color("#d4ecf7"))
	if spot == "lake":  # 湖邊：後面一座大雪山
		var peak := Vector2i(int(w * 0.44), maxi(4, wy - 46))
		for y in range(peak.y, wy):
			var hw := int((y - peak.y) * 1.15) + (y * 7 % 3)
			for xx in range(peak.x - hw, peak.x + hw + 1):
				var snow := y - peak.y < 13 + (xx * 5 % 7)
				var lit := xx < peak.x + (y * 3 % 5)
				put.call(xx, y, (Color("#f7fbfd") if lit else Color("#cfe0ea")) if snow else (Color("#8fb0c2") if lit else Color("#7897ac")))
	# 遠山兩層
	for layer in 2:
		var col: Color = Color("#a9cfd6") if layer == 0 else Color("#86b8b0")
		if season == "winter":
			col = Color("#dbe7f0") if layer == 0 else Color("#c3d3e0")
		elif season == "autumn" and layer == 1:
			col = Color("#c9a878")
		for x in w:
			var top := wy - (10 - layer * 4) - int(abs(sin(x * (0.045 + layer * 0.03) + layer)) * (8 - layer * 3))
			for y in range(top, wy):
				put.call(x, y, col)
			if layer == 0 and top < wy - 14:
				put.call(x, top, Color("#f1f7f8"))  # 山頂積雪
	var pine: Array = {"winter": ["#eef5f8", "#5f8f78"], "autumn": ["#d08a3c", "#9c5a2a"], "spring": ["#8fc06a", "#5f9446"]}.get(season, ["#5d9a4a", "#3f7038"])
	# 對岸松林：一棵一棵的松樹，左邊亮右邊暗
	var x := -2
	var n := 0
	while x < w + 4:
		var th2 := 6 + (n * 7 % 5) + int(abs(sin(n * 1.7)) * 4)
		for i in th2:
			var half := int(float(i) / th2 * 3.5) + (1 if i > th2 / 2 else 0)
			for dx in range(-half, half + 1):
				put.call(x + dx, wy - th2 + i, Color(pine[0]) if dx < 0 else Color(pine[1]))
		put.call(x, wy - th2 - 1, Color(pine[0]))
		x += 3 + (n * 5 % 3)
		n += 1
	for xx in w:
		put.call(xx, wy - 1, Color("#335c30"))
	# 水面倒影：松林的暗綠色倒影，越往下越淡（抖動）
	for y in range(wy, wy + 7):
		for xx in w:
			var th: float = (bayer[(xx % 4) + (y % 4) * 4] + 0.5) / 16.0
			if th < 1.0 - float(y - wy) / 7.0:
				var deep: Color = Color("#4f8a6a").lerp(Color(pine[1]), 0.0 if season == "summer" else 0.4)
				put.call(xx, y, deep if (xx + y) % 5 else deep.lightened(0.12))
	for xx in w:
		put.call(xx, wy, Color("#cdebf6"))  # 水平線亮線
	# 睡蓮（右邊水面），一朵粉紅花
	var lily_pal := {"G": Color("#5fa046"), "g": Color("#3f7a34")}
	for lp: Vector2i in ([Vector2i(int(w * 0.80), int(h * 0.50)), Vector2i(int(w * 0.90), int(h * 0.62)), Vector2i(int(w * 0.70), int(h * 0.80))] if spot == "pond" else []):
		for ry in LILY.size():
			var row: String = LILY[ry]
			for rx in row.length():
				if lily_pal.has(row[rx]):
					put.call(lp.x + rx - 5, lp.y + ry - 3, lily_pal[row[rx]])
		for rx in range(-4, 5):
			put.call(lp.x + rx, lp.y + 3, Color("#2a5f7d"))  # 葉子下面的影子
	for p: Vector2i in ([Vector2i(0, 0), Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, -1), Vector2i(0, 1)] if spot == "pond" else []):
		put.call(int(w * 0.80) + 1 + p.x, int(h * 0.50) - 1 + p.y, Color("#f6a5c0") if p != Vector2i.ZERO else Color("#ffe27a"))
	# 蘆葦（右下角）：細長的桿子、咖啡色的頂
	for k in (9 if spot == "pond" else 0):
		var rx := w - 3 - k * 2 - (k * 3 % 2)
		var top := h - 22 - (k * 7 % 12)
		for y in range(top, h):
			put.call(rx, y, Color("#6aa04a") if k % 2 else Color("#4f8338"))
		if k % 3 != 1:
			for y in range(top - 4, top):
				put.call(rx, y, Color("#8a5a33"))
				put.call(rx + 1, y, Color("#6e4529"))
	if spot == "boat":  # 船屋：遠一點停著一條小木船
		var bx := int(w * 0.16)
		var by := wy + 15
		for y in 6:
			for xx in range(bx - 13 + y, bx + 14 - y):
				put.call(xx, by + y, ink if y == 5 or xx == bx - 13 + y or xx == bx + 13 - y else (Color("#e0b47a") if y == 0 else Color("#b0713f") if y < 3 else Color("#8a5530")))
		for xx in range(bx - 12, bx + 13):
			put.call(xx, by + 6, Color("#3a7ba3"))
	# 木頭碼頭（左下）：桌面亮邊、正面木板接縫、木樁插進水裡（水下那段比較暗）
	var deck: int = L["deck"]
	var de: int = L["dock_end"]
	for post in [3, int(de * 0.5), de - 4]:
		for y in range(deck + 6, mini(deck + 26, h)):
			var under := y > deck + 12
			for dx in 3:
				put.call(post + dx, y, (Color("#4f3a2a") if under else Color("#7a4f2e")).darkened(0.15 if dx == 2 else 0.0))
		put.call(post - 1, deck + 12, Color("#cdebf6"))
		put.call(post + 3, deck + 12, Color("#cdebf6"))
	for xx in range(0, de + 1):
		put.call(xx, deck - 1, ink)
		put.call(xx, deck, Color("#f4f9fc") if season == "winter" and xx % 11 < 8 else Color("#e0b47a"))
		put.call(xx, deck + 1, Color("#c8935a"))
		for y in range(deck + 2, deck + 6):
			put.call(xx, y, Color("#7a4f2e") if xx % 9 == 0 else Color("#9a6a3e"))
		put.call(xx, deck + 6, ink)
	for y in range(deck - 1, deck + 7):
		put.call(de + 1, y, ink)
	return img


func _draw_scene_px() -> void:
	var c := _scene
	var gw := int(c.size.x / PX_U)
	var gh := int(c.size.y / PX_U)
	if gw < 8 or gh < 8:
		return
	var key := "%d|%d|%s|%s|%s" % [gw, gh, spot, Look.season(), Look.late()]
	if not _bg_tex.has(key):
		_bg_tex.clear()  # 滿版的圖比較大，只留最近一張
		_bg_tex[key] = ImageTexture.create_from_image(_bg_img(gw, gh, spot))
	c.draw_texture_rect(_bg_tex[key], Rect2(0, 0, gw * PX_U, gh * PX_U), false)
	var L := _layout(gw, gh)
	var wy: int = L["wy"]
	if _bob_at.x >= 0:
		L["bob"] = _bob_at
	# 水面反光：一小段一小段往右飄
	for k in 12:
		var xx := fmod(k * 53.0 + _t * (5.0 + k % 3), float(gw))
		var yy := wy + 9 + (k * 11) % maxi(1, gh - wy - 16)
		if yy < int(L["deck"]) - 1 or xx > float(L["dock_end"]) + 2:
			_cell(c, xx, yy, 3 + k % 3, 1, Color(1, 1, 1, 0.2 if Look.late() else 0.4))
	var bob: Vector2i = L["bob"]
	# 魚影：先讓玩家選；選到的游向浮標、其他兩個散開
	if not _shadows.is_empty() and _state in ["choose", "wait", "bite", "reel"]:
		for k in _shadows.size():
			var id := String(_shadows[k]["id"])
			var still := id in Fishing.STILL
			var at := _shadow_pos(k)
			var fdir := 1.0 if cos(_swim * (0.5 + k * 0.13) + k * 2.1) >= 0.0 else -1.0
			var alpha := 1.0
			if _slot >= 0 and k != _slot:
				alpha = clampf(1.0 - _t / 0.8, 0.0, 1.0) if _state == "wait" else 0.0
				at.x += (1.0 - alpha) * 14.0
			elif _slot >= 0:
				var near := smoothstep(0.0, 1.0, clampf(_t / maxf(0.1, float(_params["wait"])), 0.0, 1.0)) if _state == "wait" else 1.0
				at = at.lerp(Vector2(bob.x + (0 if still else 5), bob.y + 7), near)
				fdir = -1.0
				if _state != "wait":
					at += Vector2(sin(_t * 6.0) * 2.0, cos(_t * 5.0))
			if alpha > 0.0:
				_shadow_px(c, at, Fishing.shadow_size(id), fdir, still, alpha)
			if id == String(Fishing.lure_fish(bait, spot).get("id", "")) and _state == "choose":  # 作物引來的那條：影子上面漂著那個作物
				var ip := Vector2i(int(at.x) - 9, int(at.y) - 20 + int(round(sin(_swim * 3.0))))
				c.draw_texture_rect(PixelItems.texture(bait, false), Rect2(Vector2(ip) * PX_U, Vector2(18, 18) * PX_U), false)
			if id == "rare" and alpha > 0.0 and fmod(_swim, 2.4) < 0.35:  # 寶物偶爾閃一下
				_sprite(c, STAR, int(at.x) + 3, int(at.y) - 5, {"Y": Color("#ffe27a"), "W": Color.WHITE})
	elif _state in ["wait", "bite", "reel"]:
		var p := clampf(_t / maxf(0.1, float(_params.get("wait", 3.0))), 0.0, 1.0) if _state == "wait" else 1.0
		p = p * p * (3.0 - 2.0 * p)
		var start := Vector2(gw * 0.94, gh * 0.86)
		var fs := start.lerp(Vector2(bob.x + 2, bob.y + 7), p)
		if _state != "wait":
			fs += Vector2(sin(_t * 6.0) * 2.0, cos(_t * 5.0))
		var shadow := Color(0.08, 0.2, 0.32, 0.38)
		for ry in range(-1, 2):
			var hw := 4 - absi(ry) * 2
			_cell(c, fs.x - hw, fs.y + ry, hw * 2 + 1, 1, shadow)
		var tail_dir := -1.0 if fs.x > bob.x else 1.0
		_cell(c, fs.x + tail_dir * -6, fs.y - 1, 2, 3, shadow)


func _px_layout(c: Control) -> Dictionary:
	var L := _layout(int(c.size.x / PX_U), int(c.size.y / PX_U))
	if _bob_at.x >= 0:
		L["bob"] = _bob_at
	return L


func _rod_tip(L: Dictionary) -> Vector2i:
	var tip: Vector2i = L["tip"]
	if _state == "reel":
		tip += Vector2i(0, 5 + int(round(sin(_t * 18.0))))
	elif _state == "bite":
		tip += Vector2i(0, 2)
	return tip


func _draw_actor_px() -> void:
	var c := _actor
	var L := _px_layout(c)
	var ink := PixelUi.INK
	# 玩家站在碼頭上（跟營地同一個人物）
	var feet: Vector2i = L["feet"]
	var Critters = load("res://scripts/ui/critters.gd")
	var PixelPerson = load("res://scripts/ui/pixel_person.gd")
	PixelPerson.force_px = PX_U
	Critters.person(c, Vector2(feet.x * PX_U, feet.y * PX_U), 40.0, _t, 1.0, false, false, _look)
	PixelPerson.force_px = 0.0
	# 釣竿：從右手（r=23, x=+7）伸出去；收線時竿尖往下彎
	var hand := Vector2i(feet.x + 7, feet.y - 7)
	var tip := _rod_tip(L)
	_cell_line(c, hand + Vector2i(0, 1), tip + Vector2i(0, 1), 2, ink)
	_cell_line(c, hand, tip, 2, Color("#8b5a3c"))
	_cell_line(c, hand, tip, 1, Color("#c08a55"))
	_cell(c, hand.x - 1, hand.y - 1, 3, 3, Color("#5a3b22"))  # 捲線器


func _draw_hud_px() -> void:
	var c := _hud
	var gw := int(c.size.x / PX_U)
	var gh := int(c.size.y / PX_U)
	var L := _px_layout(c)
	var ink := PixelUi.INK
	var feet: Vector2i = L["feet"]
	var tip := _rod_tip(L)
	var bob: Vector2i = L["bob"]
	var bite_dip := 0
	if _state == "wait":
		bite_dip = int(round(sin(_t * 3.0)))
	elif _state == "bite":
		bite_dip = 2 + int(round(sin(_bite_t * 30.0)))
	elif _state == "reel":
		bite_dip = 3
	var hooked := _state == "done" and _caught != ""
	if hooked:
		_draw_catch_px(c, gw, gh, L, tip)
	elif _state != "choose":
		var bc := Vector2i(bob.x, bob.y + bite_dip)
		_cell_line(c, tip, Vector2i(bc.x, bc.y - 3), 1, Color(1, 1, 1, 0.85))
		var pal := {"K": ink, "W": Color("#fffaf0"), "R": Color("#e5484d")}
		var rows := BOBBER.slice(0, 7 - clampi(bite_dip - 1, 0, 3)) if bite_dip > 1 else BOBBER
		_sprite(c, rows, bc.x - 3, bc.y - 3, pal)
		# 浮標周圍的波紋（一直有一圈淡的；咬鉤時一圈圈擴散）
		var rings := [] as Array
		rings.append(4.0 + fmod(_t * 2.0, 3.0))
		if _state in ["bite", "reel"]:
			for k in 3:
				rings.append(5.0 + k * 3.0 + fmod(_bite_t * 10.0 + _t * 6.0, 3.0))
		for r: float in rings:
			for i in 16:
				var a := TAU * i / 16.0
				_cell(c, roundi(bob.x + cos(a) * r), roundi(bob.y + 4 + sin(a) * r * 0.35), 1, 1, Color(1, 1, 1, 0.55))
	# 咬鉤：玩家頭上冒「！」
	if _state == "bite":
		var bp := {"K": ink, "W": Color("#fffaf0"), "R": Color("#e5484d")}
		var jump := int(round(abs(sin(_bite_t * 14.0)) * 2.0))
		_sprite(c, BANG, feet.x - 3, feet.y - 38 - jump, bp)
	if _state == "reel":
		_draw_reel_px(c, gw, gh)


## 收線：木牌上一條水道，綠色是可以收的範圍，浮標形狀的指針左右跑
func _draw_reel_px(c: Control, gw: int, gh: int) -> void:
	var bw := int(gw * 0.84)
	var bx := int((gw - bw) / 2.0)
	var by := int(_foot.position.y / PX_U) - 20
	var plank := Rect2(bx * PX_U, by * PX_U, bw * PX_U, 16 * PX_U)
	c.draw_style_box(PixelUi.box(Color("#c8935a"), "plain", 0), plank)
	var ix := bx + 3
	var iw := bw - 6
	var iy := by + 5
	_cell(c, ix - 1, iy - 1, iw + 2, 8, PixelUi.INK)
	_cell(c, ix, iy, iw, 6, Color("#3d86b8"))
	_cell(c, ix, iy, iw, 1, Color("#6fb6dd"))
	var z := float(_params["zone"])
	var zx := ix + int(iw * z)
	var zw := maxi(2, int(iw * float(_params["width"])))
	_cell(c, zx, iy, zw, 6, Color("#6cc35a"))
	_cell(c, zx, iy, zw, 1, Color("#a6e38f"))
	_cell(c, zx, iy + 5, zw, 1, Color("#4a9a3e"))
	var mx := ix + int(iw * _marker)
	var inside := _marker >= z and _marker <= z + float(_params["width"])
	_sprite(c, BOBBER, mx - 3, iy - 6, {"K": PixelUi.INK, "W": Color("#fffaf0"), "R": Color("#e5484d") if not inside else Color("#ffcf3a")})
	_cell(c, mx - 1, iy + 1, 2, 6, PixelUi.INK)
	# 木牌上的小釘子
	for px in [bx + 1, bx + bw - 3]:
		_cell(c, px, by + 2, 2, 2, Color("#6e4529"))


## 釣到了：魚從浮標的位置跳出水面（拋物線），噴起水花，之後停在半空中閃星星
func _draw_catch_px(c: Control, gw: int, gh: int, L: Dictionary, tip: Vector2i) -> void:
	var bob: Vector2i = L["bob"]
	var since := _t - _done_at
	var p := clampf(since / 0.7, 0.0, 1.0)
	var water := Vector2(bob.x * PX_U, bob.y * PX_U)
	var rest := Vector2(int(gw * 0.64), int(gh * 0.45) + roundi(sin(_t * 4.0))) * PX_U
	var fc := water.lerp(rest, p) + Vector2(0, -sin(p * PI) * 60.0)
	var hp := _hook_point(fc)
	_cell_line(c, tip, Vector2i(int(hp.x / PX_U), int(hp.y / PX_U)), 1, Color(1, 1, 1, 0.85))
	# 水花：剛跳出來時往外噴
	if since < 1.0:
		var a := 1.0 - since
		for k in 10:
			var ang := PI * (1.05 + 0.9 * k / 9.0)
			var d := 2.0 + since * (8.0 + k % 3 * 3.0)
			_cell(c, bob.x + cos(ang) * d, bob.y + 3 + sin(ang) * d - since * 4.0 + since * since * 14.0, 1, 1, Color(1, 1, 1, a))
		for i in 18:
			var ang2 := TAU * i / 18.0
			var r := 3.0 + since * 10.0
			_cell(c, bob.x + cos(ang2) * r, bob.y + 4 + sin(ang2) * r * 0.35, 1, 1, Color(1, 1, 1, a * 0.7))
	var cpx := _catch_px(_caught)
	if p > 0.35:
		var alpha := clampf((p - 0.35) / 0.65, 0.0, 1.0)
		var rad := cpx * 2.6
		var mid := (fc / PX_U).round()
		for e: Array in [[rad, 0.24], [rad * 0.72, 0.4]]:  # 一格一格的光暈和轉動的光芒
			for y in range(-int(e[0]), int(e[0]) + 1):
				var hw := roundf(sqrt(maxf(0.0, float(e[0]) * float(e[0]) - y * y)))
				_cell(c, mid.x - hw, mid.y + y, hw * 2 + 1, 1, Color(1.0, 0.94, 0.66, float(e[1]) * alpha))
		for k in 8:
			var d := Vector2.from_angle(_t * 0.45 + k * TAU / 8.0)
			_cell_line(c, Vector2i(mid + d * (rad + 3)), Vector2i(mid + d * (rad + 7)), 2, Color(1.0, 0.94, 0.65, 0.6 * alpha))
	_draw_catch(c, 0, 0, fc)
	# 星星：停下來之後在魚旁邊一閃一閃
	if p >= 1.0:
		var sp := {"Y": Color("#ffd84a"), "W": Color.WHITE}
		for k in 4:
			var ph := fmod(_t * 1.6 + k * 0.25, 1.0)
			if ph < 0.6:
				var ang3 := k * TAU / 4.0 + 0.6
				var pos := fc / PX_U + Vector2(cos(ang3) * (cpx * 2.8), sin(ang3) * (cpx * 1.9))
				_sprite(c, STAR, int(pos.x) - 2, int(pos.y) - 2, sp)


func _draw_scene() -> void:
	if PixelUi.on():
		_draw_scene_px()
		return
	var c := _scene
	var w := c.size.x
	var h := c.size.y
	var wy := h * 0.35
	c.draw_rect(Rect2(0, 0, w, wy), Color("#bfe3f5"))
	c.draw_rect(Rect2(0, wy, w, h - wy), Color("#4f9fcf"))
	for k in 10:
		var x := fmod(k * 97.0 + _t * 12.0, w)
		c.draw_line(Vector2(x, wy + 30 + (k % 4) * 50), Vector2(x + 24, wy + 30 + (k % 4) * 50), Color(1, 1, 1, 0.3), 2, false)
	# 釣竿與線
	var tip := Vector2(w * 0.25, h * 0.08)
	c.draw_line(Vector2(0, h * 0.45), tip, Color("#6e4529"), 8, false)
	var bob := Vector2(w * 0.6, wy + 40)
	if _state == "wait":
		bob.y += sin(_t * 3.0) * 4.0
	elif _state == "bite":
		bob.y += 18 + sin(_bite_t * 30.0) * 6.0
	var hooked := _state == "done" and _caught != ""
	if hooked:
		bob = _hook_point(Vector2(w * 0.5, h * 0.55 + sin(_t * 4.0) * 4.0))  # 釣到了：線接在魚嘴（靴子、寶箱接在上緣）
	c.draw_line(tip, bob, Color(1, 1, 1, 0.8), 2, false)
	if not hooked:
		c.draw_circle(bob, 13, Color("#e5484d"), true, -1.0, false)
		c.draw_circle(bob + Vector2(0, -6), 7, Color("#fffaf0"), true, -1.0, false)
	if _state == "bite":
		for k in 3:
			c.draw_arc(bob + Vector2(0, 10), 20 + k * 12 + fmod(_bite_t * 40.0, 12.0), PI * 1.1, PI * 1.9, 10, Color(1, 1, 1, 0.6), 2, false)
	# 時機條
	if _state == "reel":
		var bar := Rect2(w * 0.08, h - 70, w * 0.84, 34)
		c.draw_rect(bar, Ui.BG2)
		var z := float(_params["zone"])
		c.draw_rect(Rect2(bar.position.x + bar.size.x * z, bar.position.y, bar.size.x * float(_params["width"]), bar.size.y), Ui.GOOD)
		c.draw_rect(bar, Ui.TEXT, false, 3)
		var mx := bar.position.x + bar.size.x * _marker
		c.draw_line(Vector2(mx, bar.position.y - 10), Vector2(mx, bar.end.y + 10), Ui.DANGER, 6, false)
	# 釣到的東西
	if _state == "done" and _caught != "":
		_draw_catch(c, w, h)


func _draw_catch(c: Control, w: float, h: float, at: Vector2 = Vector2.INF) -> void:
		var fc := Vector2(w * 0.5, h * 0.55 + sin(_t * 4.0) * 4.0) if at == Vector2.INF else at
		if PixelItems.has(_caught) and _caught != "rare":
			# 2026-11-25：釣到的魚改成像素圖（和背包的小圖同一張），魚頭朝左、咬著釣線
			var cpx := _catch_px(_caught)
			var flip := not _caught in ["boot", "can", "crab", "shrimp"]
			c.draw_set_transform(fc, 0.0, Vector2(-1, 1) if flip else Vector2.ONE)
			c.draw_texture_rect(PixelItems.texture(_caught, false), Rect2(-Vector2(18, 18) * cpx * 0.5, Vector2(18, 18) * cpx), false)
			c.draw_set_transform(Vector2.ZERO)
			return
		var col: Color = {"minnow": Color("#a0a8b3"), "salmon": Color("#f08a6a"), "trout": Color("#8dbf5a"), "carp": Color("#c98a45"), "goldfish": Color("#f2b13a"), "boot": Color("#6e4529"), "rare": Color("#9b6bd6")}.get(_caught, Color("#a0a8b3"))
		if _caught == "rare" and PixelUi.on():
			_sprite(c, CHEST, roundi(fc.x / PX_U) - 10, roundi(fc.y / PX_U) - 7, {"K": PixelUi.INK, "B": Color("#a8703f"), "D": Color("#7d4f2c"), "L": Color("#c9925a"), "Y": Color("#f2c14e")})
			return
		if _caught == "boot":
			c.draw_rect(Rect2(fc + Vector2(-20, -50), Vector2(40, 60)), col)
			c.draw_rect(Rect2(fc + Vector2(-20, 0), Vector2(70, 26)), col)
		elif _caught == "rare":
			c.draw_rect(Rect2(fc + Vector2(-50, -36), Vector2(100, 72)), Color("#8b5a3c"))
			c.draw_rect(Rect2(fc + Vector2(-50, -36), Vector2(100, 20)), Color("#a8754a"))
			c.draw_rect(Rect2(fc + Vector2(-8, -20), Vector2(16, 20)), Color("#f5c84c"))
			for k in 6:
				var a := _t * 2.0 + k
				c.draw_circle(fc + Vector2(cos(a), sin(a)) * 80, 4, Color("#fff1a8"), true, -1.0, false)
		else:
			var pts := PackedVector2Array()
			for k in 24:
				var a := k * TAU / 24.0
				pts.append(fc + Vector2(cos(a) * 70, sin(a) * 34))
			AADraw.poly(c,pts, col)
			AADraw.poly(c,PackedVector2Array([fc + Vector2(60, 0), fc + Vector2(100, -32), fc + Vector2(100, 32)]), col)
			c.draw_circle(fc + Vector2(-42, -8), 7, Color("#3a2a1a"), true, -1.0, false)


const PixelItems = preload("res://scripts/ui/pixel_items.gd")
const CATCH_PX := 8.0  # 預設戰利品放大倍數（實務依魚種大小分級，見 _catch_px）


static func _catch_px(id: String) -> float:
	if id in ["minnow", "shrimp", "can", "smelt", "icefish"]:
		return 6.0
	if id in ["catfish", "carp", "salmon", "sakura_trout", "bass", "pike", "rainbow"]:
		return 10.0
	if id in ["koi", "rare"]:
		return 12.0
	return 8.0


## 釣線要接的位置：魚 = 嘴巴（像素圖最右邊那一格，畫的時候左右翻轉所以在左邊）；靴子、寶箱 = 上緣中間
func _hook_point(fc: Vector2) -> Vector2:
	if not PixelItems.has(_caught):
		return fc + Vector2(0, -28)
	var cpx := _catch_px(_caught)
	var img: Image = PixelItems.texture(_caught, false).get_image()
	var half := 18.0 * cpx * 0.5
	if _caught in ["boot", "can", "crab", "shrimp"]:
		for y in 18:
			for x in 18:
				if img.get_pixel(x, y).a > 0.5:
					return fc + Vector2(-half + (x + 0.5) * cpx, -half + y * cpx)
		return fc
	for x in range(17, -1, -1):
		var ys := []
		for y in 18:
			if img.get_pixel(x, y).a > 0.5:
				ys.append(y)
		if not ys.is_empty():
			var my := float(ys[floori(ys.size() / 2.0)]) + 0.5
			return fc + Vector2(half - (x + 1) * cpx, -half + my * cpx)
	return fc
