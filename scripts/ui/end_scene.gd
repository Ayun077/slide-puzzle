extends "res://scripts/ui/level_bg.gd"
## 結束畫面共用的零件（2026-12-30）：蓋滿整個畫面的一層、繩子吊著的標題木板、寫在風景上的字、按鍵。
## 每一種結束各做各的場景：endless_end.gd（無限模式）、win_scene.gd（主線過關）。

const WinCard = preload("res://scripts/ui/win_card.gd")
const CampFire = preload("res://scripts/ui/camp_fire.gd")
const DIM := Color(0.8, 0.82, 0.96)     # 晚上站在前面的人和東西只暗一點，看得清楚
const FRIENDS := ["squirrel", "rabbit"]  # 還沒有寵物時，來的是森林裡的動物

var _clock := 0.0
var _stacked := false  # 長螢幕的排法（_plan 決定）
var _pitch := 0.0
var _pic_at := Vector2.ZERO
var _horizon := 0


## 從主頁、地圖打開的場景：晚上跟營地一樣是夜景（關卡和過關畫面維持白天）。只包住畫風景那幾行，木板和方塊不調暗
func _outside(paint: Callable) -> void:
	Look.night = Look.late()
	paint.call()
	Look.night = false


## 晚上站在前面的人和動物只暗一點
func _dim_late(c: CanvasItem) -> void:
	if Look.late():
		c.modulate = DIM


func _stage(g: Control, fade := true) -> Control:
	W = ceili(g.size.x / U)
	H = ceili(g.size.y / U)
	_oy = ceili(Ui.safe_insets(g).x / U)
	var root := Control.new()
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_STOP
	root.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	g.add_child(root)
	if not fade:  # 接在同一片風景後面，不要閃一下
		return root
	root.modulate.a = 0.0
	root.create_tween().tween_property(root, "modulate:a", 1.0, 0.25)
	return root


## 標題寫在兩條繩子吊著的木板上
func _title_board(root: Control, title: String) -> int:
	var tl := _say(root, title, 44, Rect2(5 * U, (_oy + 13) * U, (W - 10) * U, 72), INK, false)
	var fs := tl.get_theme_font_size("font_size")
	while fs > 18 and tl.get_theme_font("font").get_string_size(title, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > (W - 28) * U:  # 進了畫面才量得準（像素字型）
		fs -= 2
		tl.add_theme_font_size_override("font_size", fs)
	tl.size = Vector2((W - 10) * U, 72)  # 字縮小了，框也要跟著縮回來才會置中
	var tw := mini(W - 8, ceili(tl.get_theme_font("font").get_string_size(title, HORIZONTAL_ALIGNMENT_LEFT, -1, tl.get_theme_font_size("font_size")).x / U) + 20)
	var bd := Image.create(tw + 4, _oy + 34, false, Image.FORMAT_RGBA8)
	for x: int in [12, tw - 12]:
		_r(bd, x, 0, 2, _oy + 13, Color("#7d5530"))
	_slab(bd, 0, _oy + 11, tw, 21, false)
	root.move_child(_layer(root, bd, Vector2(floorf((W - tw) * 0.5), 0) * U), tl.get_index())
	return tw  # 牌子多寬（格）


## 按鍵清單跟 Ui.overlay 一樣：[字, 動作, 顏色]，放一個陣列就是一排小木片
func _keys(list: Array) -> VBoxContainer:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	v.size = Vector2(540, 0)
	for sp: Array in list:
		if sp[0] is Array:
			v.add_child(WinCard.key_row(sp, 540.0))
			continue
		var face: Color = sp[2] if sp.size() > 2 else Ui.PANEL
		var b := Ui.button(String(sp[0]), Vector2(540, 96 if face == Ui.ACCENT else 76), face)
		load("res://scripts/ui/sign_board.gd").key(b, face)
		b.pressed.connect(sp[1])
		v.add_child(b)
	return v


func _layer(root: Control, img: Image, at: Vector2) -> TextureRect:
	var t := TextureRect.new()
	t.texture = ImageTexture.create_from_image(img)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.position = at
	t.size = Vector2(img.get_size()) * U
	root.add_child(t)
	return t


## 直接寫在風景上的字描奶油色邊；太長就縮小
func _say(root: Control, s: String, fs: int, r: Rect2, c: Color, edge := true) -> Label:
	var l := Ui.label(s, fs, c)
	var f := l.get_theme_font("font")
	while fs > 18 and f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > r.size.x - 32.0:
		fs -= 2
	l.add_theme_font_size_override("font_size", fs)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if edge:
		l.add_theme_color_override("font_outline_color", PixelUi.CREAM)
		l.add_theme_constant_override("outline_size", 12 if fs > 40 else 8)
	root.add_child(l)
	l.position = r.position
	l.size = r.size
	return l


## 一張紙籤寫消息，底邊在 y；回傳上面還能用到哪裡
func _note(root: Control, text: String, y: float) -> float:
	if text == "":
		return y
	var l := Ui.label(Ui.no_orphan(text), 26, INK)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.add_theme_stylebox_override("normal", PixelUi.box(PixelUi.CREAM, "plain", 0))
	l.set_meta("note", true)
	root.add_child(l)
	# 寬度從字寬開始慢慢加，加到不多折行為止；高度照真的排出來的行數（自己先算會跟實際差一點，折行就壓到按鍵）
	var fs := l.get_theme_font_size("font_size")
	var want := text.count("\n") + 1
	var tw := minf(600.0, l.get_theme_font("font").get_multiline_string_size(l.text, HORIZONTAL_ALIGNMENT_CENTER, -1, fs).x + 64.0)
	l.size = Vector2(tw, 40)
	while l.get_line_count() > want and tw < 600.0:
		tw = minf(600.0, tw + 16.0)
		l.size = Vector2(tw, 40)
	tw = minf(600.0, tw + 24.0)
	l.size = Vector2(tw, 40)
	var th := ceilf(maxf(l.get_line_count() * (l.get_line_height() + l.get_theme_constant("line_spacing")) + 22.0, l.get_combined_minimum_size().y))
	l.size = Vector2(tw, th)
	l.set_deferred("size", Vector2(tw, th))
	l.position = Vector2((W * U - tw) * 0.5, y - th)
	return y - th - 16.0


## 掛在畫下面的小牌子
func _hang_tag(root: Control, inside: Control) -> Control:
	var tag := PanelContainer.new()
	var sb: StyleBox = PixelUi.box(PixelUi.CREAM, "plain", 0)
	sb.content_margin_left = 20
	sb.content_margin_right = 24
	sb.content_margin_top = 4
	sb.content_margin_bottom = 8
	tag.add_theme_stylebox_override("panel", sb)
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tag.add_child(inside)
	root.add_child(tag)
	tag.size = tag.get_combined_minimum_size()
	return tag


## 在場的動物：頭目關是頭目，其他是帶出門的寵物，不夠就請森林裡的動物
func _guests(boss: String) -> Array:
	if boss != "":
		return [boss]
	var kinds := []
	for id: String in Products.active_pets(Products.shop(SaveData.store)):
		if kinds.size() < 2 and CabinView.PET_KIND.has(id):
			kinds.append(CabinView.PET_KIND[id])
	for k: String in FRIENDS:
		if kinds.size() < 2 and not k in kinds:
			kinds.append(k)
	return kinds


## 大畫放哪裡：短螢幕靠左立在地上、道具在右邊；長螢幕放大到整個寬度、用木樁撐在上面，道具在下面。
## head＝標題和天空的字用到第幾格、prop＝長螢幕時下面道具要留多高（px）。要先算好才畫背景（_horizon 是地平線）
func _plan(rows: Array, foot: float, head: int, prop: float) -> void:
	_stacked = false
	_horizon = int((foot - 120.0) / U)
	if rows.is_empty():
		return
	var cols := String(rows[0]).length()
	var n := rows.size()
	var top := (_oy + head) * U
	_pitch = floorf(minf((foot - 24.0 - (_oy + 58) * U) / n, 400.0 / cols))
	_pic_at = Vector2(36, foot - 24.0 - n * _pitch)
	var big := floorf(minf((foot - prop - top) / n, 540.0 / cols))
	if big > _pitch + 2.0:
		_stacked = true
		_pitch = big
		_pic_at = Vector2((W * U - cols * big) * 0.5, top + (foot - prop - top - n * big) * 0.5)
		_horizon = int((_pic_at.y + n * big + 8.0) / U)
	_pic_at = (_pic_at / U).floor() * U


## 兩根木樁撐著畫：x0、x1、top 是畫的左右和上緣（px），fy 是地上的位置（格）
func _stakes(img: Image, x0: float, x1: float, top: float, fy: int) -> void:
	for x: float in [lerpf(x0, x1, 0.24), lerpf(x0, x1, 0.76)]:
		var cx := int(x / U)
		var y := int(top / U) - 8
		_r(img, cx - 5, fy, 12, 2, Color(0.2, 0.12, 0.05, 1.0).lerp(img.get_pixel(clampi(cx, 0, W - 1), clampi(fy, 0, H - 1)), 0.7))
		_box(img, cx - 2, y, 5, fy - y + 1, Color("#a8703f"))


func _side_pic(root: Control, rows: Array, img: Image = null) -> Control:
	var pic: Control = PictureView.make(rows, _pitch)
	pic.as_board = true
	pic.position = _pic_at
	root.add_child(pic)
	if img and _stacked:
		_stakes(img, _pic_at.x, _pic_at.x + pic.size.x, _pic_at.y, int((_pic_at.y + pic.size.y) / U) + 20)
	return pic


## 小牌子：短螢幕掛在大畫上緣，長螢幕掛在畫的下面（at＝左右位置，0.5 是中間）
func _over_pic(pic: Control, tag: Control, at: float = 0.5) -> void:
	tag.position = Vector2(pic.position.x + pic.size.x * (at if _stacked else 0.5) - tag.size.x * 0.5, pic.position.y + pic.size.y + 28.0 if _stacked else pic.position.y - tag.size.y - 28.0)


## 過關歡呼（2026-12-31）。每一跳：[起跳時間, 跳多久, 多高（格）, 舉哪隻手]。
## 星星亮一顆小跳一下（star_row.gd：0.7 秒起、每顆隔 0.28 秒），最後一聲再大跳；三顆星跳兩次，沒有星星的關卡（stars 傳 0）大跳一次
static func jumps(stars: int) -> Array:
	var out := []
	for k in stars:
		out.append([0.7 + k * 0.28, 0.24, 3, [1, 2, 3][k % 3]])
	var t := 0.8 + stars * 0.28
	if stars != 1:
		out.append([t, 0.5, 9, 3])
	if stars >= 3:
		out.append([t + 0.6, 0.5, 9, 3])
	return out


## 主角跳完還舉著手笑一下，之後站著，每隔幾秒揮揮手
func _cheer(ci: Control, at: Vector2, who: Dictionary, stars: int) -> void:
	var list := jumps(stars)
	var last: Array = list[-1]
	var over := float(last[0]) + float(last[1])
	var act := {"arms": 0, "frame": 0, "hop": 0}
	var joy: bool = _clock >= float(list[0][0]) and _clock < over + 1.6
	for i in list.size():
		var j: Array = list[i]
		var p := (_clock - float(j[0])) / float(j[1])
		if p < 0.0:
			break
		act["arms"] = j[3]
		if p < 1.0:
			act["hop"] = roundi(4.0 * p * (1.0 - p) * float(j[2]))
			act["frame"] = 1 + i % 2
		else:
			act["hop"] = 0
			act["frame"] = 0
			if int(j[2]) > 5:
				_dust(ci, at, _clock - float(j[0]) - float(j[1]))
	if _clock > over + 0.7:
		act["arms"] = 0
		var w := fmod(_clock - over - 0.7, 5.0) - 3.0  # 揮手：舉、放、舉、放
		if w > 0.0 and w < 1.2:
			joy = true
			act["arms"] = 2 if int(w / 0.3) % 2 == 0 else 0
	Critters.person(ci, at, 30.0, _clock, 1.0, false, false, who, -1.0, "joy" if joy else "", act)


## 落地時腳邊揚起兩小撮塵土
func _dust(ci: Control, at: Vector2, age: float) -> void:
	if age > 0.25:
		return
	var n := int(age / 0.08)
	for s: int in [-1, 1]:
		var p := (at / U).floor() + Vector2(s * (9 + n * 2) - 1, -2 - n)
		ci.draw_rect(Rect2(p * U, Vector2(3 - mini(n, 2), 2 if n == 0 else 1) * U), Color("#fffaf0"))


## 動物跟著主角的大跳一起蹦，晚一點點；認輸的頭目只小小跳一下
func _hop_along(ci: Control, kind: String, at: Vector2, s: float, i: int, stars: int, boss: bool) -> void:
	var lift := 0
	for j: Array in jumps(stars):
		var p := (_clock - float(j[0]) - 0.1 * (i + 1)) / 0.4
		if p > 0.0 and p < 1.0 and (int(j[2]) > 5 or stars == 1):
			lift = roundi(4.0 * p * (1.0 - p) * (2.0 if boss else 5.0))
	Critters.draw_extra(ci, kind, at, s, _clock, -1.0, false, lift)


## 會動的一層，一秒重畫 1 / step 次
func _alive(root: Control, paint: Callable, step := 0.1) -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	root.add_child(c)
	c.draw.connect(paint.bind(c))
	var ti := Timer.new()
	ti.wait_time = step
	ti.autostart = true
	ti.timeout.connect(func() -> void:
		_clock += step
		c.queue_redraw())
	c.add_child(ti)
	return c


## 失敗時主角在做什麼（2026-12-31）：火熄的那一下嚇一跳，低著頭坐著；小動物走過來（here＝走到的時間）碰碰他，他笑一下；
## 之後一起看著營火，每 7 秒吹一次氣，小火苗亮一下又熄
const OUT_AT := 0.7     # 火熄掉的時間
const COME_AT := 1.7    # 小動物開始走過來
const BLOW_EVERY := 7.0
static func mope(t: float, here: float) -> Dictionary:
	var m := {"pose": "sit", "hop": 0, "fire": 0.0, "puff": -1.0}
	if t < OUT_AT:
		m["fire"] = 1.6
	elif t < here + 0.5:
		m["hop"] = 2 if t < OUT_AT + 0.15 else 0
		m["pose"] = "sit" if t < OUT_AT + 0.3 else "sit_sad"
	elif t < here + 2.4:
		m["pose"] = "sit_soft"
	else:
		var c := fmod(t - here - 2.4, BLOW_EVERY)
		if c >= 0.8 and c < 2.2:
			m["pose"] = "sit_blow"
			m["puff"] = c - 0.8
		elif c >= 2.2 and c < 3.4:
			m["pose"] = "sit_soft"
		m["fire"] = 0.9 if c >= 1.4 and c < 3.4 else 0.0
	return m


## 營火之夜過關：火一下子變大，主角坐著舉手歡呼，然後烤棉花糖、吃掉、笑一下，一直輪
const ROAST_AT := 3.0
static func feast(t: float) -> Dictionary:
	var m := {"pose": "sit", "arms": 0, "hop": 0, "roast": -1.0}
	if t < 0.7:
		return m
	if t < ROAST_AT:
		m["pose"] = "sit_joy"
		for j: Array in jumps(2):
			var p := (t - float(j[0])) / float(j[1])
			if p >= 0.0:
				m["arms"] = j[3] if t < 2.5 else 0
				m["hop"] = roundi(4.0 * p * (1.0 - p) * minf(j[2], 4.0)) if p < 1.0 else 0
		return m
	m["roast"] = fmod(t - ROAST_AT, 13.0) / 11.0  # 0.8 收回來吃、0.93 吃完
	if m["roast"] > 0.93:
		m["pose"] = "sit_soft"
	return m


## 誰來陪主角：帶出門的寵物或森林裡的動物，不能跟頭目同一種
func _friend(boss: String) -> String:
	for k: String in _guests("") + FRIENDS:
		if k != boss:
			return k
	return FRIENDS[0]


const HEART := [".X.X.", "XXXXX", ".XXX.", "..X.."]


## 小動物走到主角腳邊，碰他兩下、冒一顆愛心，然後坐著陪他
func _comfort(ci: Control, kind: String, from: Vector2, to: Vector2, here: float) -> void:
	var p := clampf((_clock - COME_AT) / (here - COME_AT), 0.0, 1.0)
	var at := Vector2(lerpf(from.x, to.x, p), lerpf(from.y, to.y, p) + minf(1.0, minf(p, 1.0 - p) * 5.0) * 20.0)  # 從營火前面繞過去，不要踩到火
	var age := _clock - here
	if age > 0.0 and age < 1.0 and fmod(age, 0.5) < 0.2:
		at.x -= U
	Critters.draw_extra(ci, kind, at, 40.0, _clock, -1.0, p > 0.0 and p < 1.0)
	if age > 0.4 and age < 2.0:
		var o := ((to + Vector2(4.0, -84.0 - (age - 0.4) * 22.0)) / U).floor()
		for y in HEART.size():
			for x in 5:
				if HEART[y][x] == "X":
					ci.draw_rect(Rect2((o + Vector2(x, y)) * U, Vector2.ONE * U), Color("#ff9db0") if x == 1 and y == 1 else Color("#f0566e"))


## 主角坐在木頭上，營火（burning：火很大，不然只剩一縷煙），旁邊陪著一隻動物。
## 失敗時營火放遠一點，中間留給走過來的小動物；boss＝打贏的頭目，坐在另一邊不過來
func _camp(root: Control, fx: float, foot: float, burning: bool, boss: String = "") -> void:
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	var pal := _friend(boss)
	var me := Vector2(fx - 92.0, foot - 32.0)
	if not burning:
		fx += 28.0
	var from := Vector2(W * U + 40.0 if boss != "" else fx + 68.0, foot - 24.0)
	var to := Vector2(me.x + 12.0 + load("res://scripts/ui/pixel_pets.gd")._frame(pal, false, false)[0] * U * 0.5, foot - 4.0)
	var here := COME_AT + clampf((from.x - to.x) / 110.0, 1.0, 2.6)
	var use: RefCounted = load("res://scripts/ui/furniture_use.gd").new() if burning else null  # 借營地烤棉花糖的畫法
	var c := _alive(root, func(ci: Control) -> void:
		PS.draw_at(ci, "logs", me + Vector2(0, 8.0), U, false, {}, INK)
		var m := feast(_clock) if burning else mope(_clock, here)
		Critters.person(ci, me, 30.0, _clock, 1.0, false, false, who, -1.0, m["pose"], {"arms": m.get("arms", 0), "frame": 0, "hop": m["hop"]})
		if burning:
			var at := Vector2(fx + 84.0, foot - 24.0)
			if _clock < ROAST_AT:
				_hop_along(ci, pal, at, 40.0, 0, 2, false)
				return
			var u: float = m["roast"]
			if u < 0.93:
				use._stick(ci, me, u, _clock, U)
			var beg := fmod((u - 0.72) * 11.0, 0.5) / 0.4  # 快烤好時，小動物跳兩下討吃
			Critters.draw_extra(ci, pal, at, 40.0, _clock, -1.0, false, roundi(12.0 * beg * (1.0 - beg)) if u > 0.72 and u < 0.81 and beg < 1.0 else 0)
			return
		if boss != "":
			Critters.draw_extra(ci, boss, Vector2(fx + 72.0, foot - 32.0), 40.0, _clock, -1.0, false)
		if float(m["puff"]) >= 0.0:  # 吹出來的氣：三小團白白的，往營火飄
			for k in 3:
				var q := float(m["puff"]) * 1.6 - k * 0.35
				if q > 0.0 and q < 1.0:
					var n := 1 + int(q * 2.0)
					ci.draw_rect(Rect2((Vector2(lerpf(me.x + 32.0, fx - 12.0, q), foot - 80.0 + q * 32.0) / U).floor() * U, Vector2(n + 1, n) * U), Color(0.95, 0.97, 1.0, 0.85 * (1.0 - q * 0.6)))
		if _clock < OUT_AT + 0.2:
			return
		for k in 9:  # 一縷煙，越高越散越淡
			var ph := fmod(_clock * 0.16 + k / 9.0, 1.0)
			var at := Vector2(floorf(fx / U) + roundi(sin(ph * 7.0 + _clock * 0.6) * (1.0 + ph * 4.0)), floorf(foot / U) - 7 - int(ph * 52.0))
			var n := 2 + int(ph * 4.0)
			ci.draw_rect(Rect2(at * U, Vector2(n, maxi(2, n - 1)) * U), Color(0.86, 0.88, 0.96, 0.75 * (1.0 - ph))))
	c.modulate = Color(1.0, 0.95, 0.86) if burning else DIM
	var fire: Control = CampFire.new()
	fire.size = Vector2(80, 84)
	fire.position = (Vector2(fx - 40.0, foot - 80.0) / U).floor() * U
	fire._lv = 1.6
	fire._goal = fire._lv
	root.add_child(fire)
	if burning:
		var tw := fire.create_tween()
		tw.tween_interval(0.7)
		tw.tween_callback(func() -> void:
			fire._goal = 5.0
			fire._burst = 1.0)
		return
	var front := Control.new()  # 小動物走在營火前面
	front.mouse_filter = Control.MOUSE_FILTER_IGNORE
	front.modulate = DIM
	root.add_child(front)
	front.draw.connect(func() -> void: _comfort(front, pal, from, to, here))
	c.draw.connect(func() -> void:
		fire._goal = mope(_clock, here)["fire"]
		front.queue_redraw())
