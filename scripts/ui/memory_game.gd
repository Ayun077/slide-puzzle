extends Control
## 森林探險小遊戲「採蘑菇」（2026-11-24，全螢幕遮罩）：
## 4×3 的草地上先亮出幾朵蘑菇（1.6 秒），蓋起來之後把它們一一點出來。點錯就結束。
## 每採到一朵 +1 果子，全部採到再 +2。蘑菇位置由 seed_text 決定（同一趟同一層相同）。

const Ui = preload("res://scripts/ui/ui.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Look = preload("res://scripts/ui/season_look.gd")

signal finished

const COLS := 4
const ROWS := 3
const SHOW_SEC := 1.6

var seed_text := ""
var count := 4
var reward := 0

var _spots: Array[int] = []
var _found: Array[int] = []
var _wrong := -1
var _state := "show"   # show / pick / done
var _t := 0.0
var _field: Control
var _msg: Label
var _btn: Button


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	_spots = spots_for(seed_text, count)
	if PixelUi.on():
		_build_px()
		return
	var dim := ColorRect.new()
	dim.color = Color(0.1, 0.08, 0.05, 0.6)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(dim)
	var panel := PanelContainer.new()
	var sb := Ui.card_style(Ui.PANEL, 28)
	sb.set_content_margin_all(24)
	panel.add_theme_stylebox_override("panel", sb)
	panel.position = Vector2(40, 220)
	panel.size = Vector2(get_viewport_rect().size.x - 80, 760)
	add_child(panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	panel.add_child(v)
	v.add_child(Ui.label(tr("採蘑菇　記住蘑菇在哪裡"), 32))
	_field = Control.new()
	_field.custom_minimum_size = Vector2(0, 420)
	_field.draw.connect(_draw_field)
	_field.gui_input.connect(_on_field_input)
	v.add_child(_field)
	_msg = Ui.label(tr("看清楚……"), 28, Ui.DIM)
	_msg.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(_msg)
	_btn = Ui.button(tr("不採了"), Vector2(0, 96), Ui.PANEL)
	_btn.pressed.connect(_on_btn)
	v.add_child(_btn)


## 哪幾格有蘑菇、幾顆果子：邏輯放在 expedition.gd（測試不用載入畫面）
static func spots_for(text: String, n: int) -> Array[int]:
	return load("res://scripts/core/expedition.gd").memory_spots(text, n, COLS * ROWS)


static func berries_for(found: int, n: int) -> int:
	return load("res://scripts/core/expedition.gd").memory_berries(found, n)


func _process(delta: float) -> void:
	_t += delta
	if _state == "show" and _t >= SHOW_SEC:
		_state = "pick"
		_pick_at = _t
		if PixelUi.on():
			Sfx.play("button", 0.8)
		_msg.text = tr("把 %d 朵蘑菇找出來！") % count
	_field.queue_redraw()


func _cell_rect(k: int) -> Rect2:
	if PixelUi.on():
		var at := _spot_px(k)
		return Rect2(Vector2(at.x - 21, at.y - 27) * U, Vector2(42, 34) * U)
	var cw := _field.size.x / COLS
	var ch := _field.size.y / ROWS
	return Rect2(Vector2((k % COLS) * cw, floorf(k / float(COLS)) * ch), Vector2(cw, ch)).grow(-8)


func _on_field_input(e: InputEvent) -> void:
	if _state != "pick" or not (e is InputEventMouseButton) or not e.pressed or e.button_index != MOUSE_BUTTON_LEFT:
		return
	for k in COLS * ROWS:
		if not _cell_rect(k).has_point(e.position) or k in _found:
			continue
		if k in _spots:
			_found.append(k)
			_open_at[k] = _t
			Sfx.play("clear", 1.0 + _found.size() * 0.1)
			if _found.size() >= count:
				_end(tr("全部採到了！"))
		else:
			_wrong = k
			_open_at[k] = _t
			Sfx.play("bump")
			_end(tr("那裡是空的……"))
		return


func _end(text: String) -> void:
	_state = "done"
	_done_at = _t
	reward = berries_for(_found.size(), count)
	_msg.text = text + "\n" + tr("採到 %d 朵，換到 %d 顆果子") % [_found.size(), reward]
	_btn.text = tr("好")
	if PixelUi.on():
		load("res://scripts/ui/sign_board.gd").key(_btn, Ui.ACCENT)
	if reward > 0:
		Sfx.play("win")


func _on_btn() -> void:
	if _state != "done":
		_end(tr("先採到這裡就好"))
		return
	finished.emit()
	queue_free()


# ================= 像素版（2027-01-01）：整個畫面就是森林裡的空地 =================

const U := 4
const SHROOM := [
	".....KKKKKK.....",
	"...KKRRRRRRKK...",
	"..KRRWWRRRRRRK..",
	".KRRWWWRRRRRRRK.",
	".KRRRWRRRRWWRRK.",
	"KRRRRRRRRRWWRRrK",
	"KRWWRRRRRRRRRrrK",
	"KRWWRRRWRRRRrrrK",
	"KrrrrrrrrrrrrrrK",
	".KKKKWWWWWwKKKK.",
	"....KWWWWWwK....",
	"....KWWWWWwK....",
	"...KWWWWWWwwK...",
	"....KKKKKKKK...."]
var _pick_at := 0.0
var _done_at := 0.0
var _open_at := {}  # 點開的草叢：什麼時候點的
var _w := 0
var _h := 0
var _tex := {}


func _build_px() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_w = ceili(size.x / U)
	_h = ceili(size.y / U)
	var kit = load("res://scripts/ui/end_scene.gd").new(null)
	kit.W = _w
	kit.H = _h
	kit._oy = ceili(Ui.safe_insets(self).x / U)
	var img := Image.create(_w, _h, false, Image.FORMAT_RGBA8)
	Look.night = Look.late()
	_paint_glade(kit, img)
	Look.night = false
	kit._layer(self, img, Vector2.ZERO)
	_tex = {"shroom": _sprite_tex(SHROOM, {"K": PixelUi.INK, "R": Color("#e5484d"), "r": Color("#b8363b"), "W": Color("#fffaf0"), "w": Color("#e2d6c0")}), "bush": _bush_tex(kit), "basket": _basket_tex(kit)}
	_field = Control.new()
	add_child(_field)
	_field.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_field.draw.connect(_draw_field)
	_field.gui_input.connect(_on_field_input)
	var man: Control = kit._alive(self, func(ci: Control) -> void:
		var hop := roundf(absf(sin((_t - _done_at) * 9.0)) * 4.0) * U if _state == "done" and _found.size() >= count and _t - _done_at < 1.4 else 0.0
		load("res://scripts/ui/critters.gd").person(ci, Vector2(_man().x * U, _man().y * U - hop), 45.0, _t, 1.0, false, false, load("res://scripts/ui/forest_pages.gd").my_look()))
	kit._dim_late(man)
	kit._title_board(self, tr("採蘑菇　記住蘑菇在哪裡"))
	var f: Array = load("res://scripts/ui/fishing_game.gd").foot(self, tr("看清楚……"), _on_btn)
	_msg = f[1]
	_btn = f[2]
	_btn.text = tr("不採了")
	load("res://scripts/ui/sign_board.gd").key(_btn, Ui.PANEL)


func _man() -> Vector2i:
	return Vector2i(_w / 2 - 14, _h - 72 - ceili(Ui.safe_insets(self).y / U))


## 第 k 叢站的地方（格）：每一排左右錯開，不排成方格子
func _spot_px(k: int) -> Vector2i:
	var top := int(_h * 0.23) + 34
	var gap := mini(56, (_man().y - 40 - top) / 2)
	var row := k / COLS
	return Vector2i(24 + k % COLS * 43 + (3 if row % 2 else -1), top + row * gap + (k * 5 % 4) + (_man().y - 40 - top - gap * 2) / 2)


func _paint_glade(kit: RefCounted, img: Image) -> void:
	var hz := int(_h * 0.23)
	kit._sky(img, 0, hz, Color("#7fc4ec"), Color("#e6f5fa"))
	kit._hills(img, hz - 12, 5.0, 0.05, 1.0, hz, Color("#9fc98a"))
	kit._ground(img, hz, Color("#86b862"), 5)
	kit._tufts(img, hz + 8, Look.c(Color("#86b862")), 60, 12)
	for i in 15:  # 後面一整排樹，圍住這塊空地
		kit._pine(img, i * 13 - 1, hz + 2 + i * 7 % 5, Look.snowy(), 2)
	for i in 6:
		kit._pine(img, [2, 16, 31, 150, 165, 179][i], hz + 13 + i * 5 % 6, Look.snowy(), 2)


func _bush_tex(kit: RefCounted) -> ImageTexture:
	var img := Image.create(38, 28, false, Image.FORMAT_RGBA8)
	var g := Color({"winter": "5f8f6a", "autumn": "c67a34", "spring": "6fa04e"}.get(Look.season(), "5f8f3a"))
	var puffs := [[9, 17, 7.5], [28, 17, 7.5], [19, 12, 9.0], [19, 19, 7.5]]
	for q: Array in puffs:
		kit._disc(img, q[0], q[1], q[2] + 1.0, PixelUi.INK)
	for q: Array in puffs:
		kit._disc(img, q[0], q[1], q[2], g.darkened(0.22))
	for q: Array in puffs:
		kit._disc(img, q[0] - 1.0, q[1] - 1.5, q[2] * 0.8, g)
	for q: Array in puffs.slice(0, 3):
		if Look.snowy():  # 雪蓋在每一團的上半，邊緣一格一格垂下來
			for x in range(-7, 8):
				var up := sqrt(maxf(0.0, q[2] * q[2] - x * x))
				if up > 1.0:
					kit._r(img, int(q[0]) + x, roundi(q[1] - up), 1, maxi(1, roundi(up * 0.62) + x * x % 3 - 1), Color("#ffffff") if x < 4 else Color("#dbe7f0"))
		else:
			kit._disc(img, q[0] - 1.0, q[1] - 4.0, q[2] * 0.45, g.lightened(0.22))
	for i in 12:  # 零星的葉子
		var at := Vector2i(6 + i * 17 % 27, 9 + i * 11 % 14)
		if not (Look.snowy() and at.y < 17) and img.get_pixelv(at).a > 0.0 and img.get_pixelv(at) != PixelUi.INK:
			kit._r(img, at.x, at.y, 2, 1, Color("#f3a9c4") if Look.season() == "spring" else g.darkened(0.36))
	return ImageTexture.create_from_image(img)


func _basket_tex(kit: RefCounted) -> ImageTexture:
	var img := Image.create(28, 12, false, Image.FORMAT_RGBA8)
	for y in 12:
		var x := y / 4
		kit._r(img, x, y, 28 - x * 2, 1, PixelUi.INK)
		if y < 11 and y > 0:
			for i in range(x + 1, 27 - x):
				img.set_pixel(i, y, Color("#e0b47a") if y < 3 else Color("#c8935a") if (i / 3 + y / 2) % 2 else Color("#a87443"))
	return ImageTexture.create_from_image(img)


func _sprite_tex(rows: Array, pal: Dictionary) -> ImageTexture:
	var img := Image.create(String(rows[0]).length(), rows.size(), false, Image.FORMAT_RGBA8)
	for y in rows.size():
		for x in String(rows[y]).length():
			if pal.has(rows[y][x]):
				img.set_pixel(x, y, pal[rows[y][x]])
	return ImageTexture.create_from_image(img)


## 圖的底邊中間放在 at（格）
func _stand(key: String, at: Vector2, tint := Color.WHITE) -> void:
	var t: Texture2D = _tex[key]
	_field.draw_texture_rect(t, Rect2(Vector2(roundf(at.x) - t.get_width() / 2, roundf(at.y) - t.get_height()) * U, t.get_size() * U), false, tint)


func _draw_field_px() -> void:
	var f := _field
	var dim := Color(0.62, 0.66, 0.88) if Look.late() else Color.WHITE
	for k in COLS * ROWS:
		var at := Vector2(_spot_px(k))
		for q: Array in [[13, 0], [16, 1], [13, 2]]:  # 腳下的影子
			f.draw_rect(Rect2(Vector2(at.x - q[0], at.y - 2 + q[1]) * U, Vector2(q[0] * 2, 1) * U), Color(0.15, 0.12, 0.2, 0.22))
		var mine := k in _spots
		if mine and not k in _found and _state != "pick":  # 記住的時候、結束後沒採到的
			_stand("shroom", at - Vector2(0, roundf(absf(sin(_t * 5.0 + k))) if _state == "done" else 0.0))
			if _state == "show" or _state == "done":
				continue
		if _open_at.has(k):
			_leaves(at, _t - float(_open_at[k]), k)
			if k == _wrong:
				for i in 7:
					for q: Vector2 in [Vector2(i - 3, i - 3), Vector2(i - 3, 3 - i)]:
						f.draw_rect(Rect2((at + Vector2(-1, -9) + q * 2) * U, Vector2(3, 3) * U), PixelUi.INK)
				for i in 7:
					for q: Vector2 in [Vector2(i - 3, i - 3), Vector2(i - 3, 3 - i)]:
						f.draw_rect(Rect2((at + Vector2(-1, -9) + q * 2) * U, Vector2(2, 2) * U), Color("#e5484d"))
			continue
		var y := 0.0
		if mine and _state == "pick":  # 時間到，草叢落下來蓋住
			var p := clampf((_t - _pick_at) / 0.22, 0.0, 1.0)
			if p < 1.0:
				_stand("shroom", at)
			y = -26.0 * (1.0 - p * p)
		_stand("bush", at + Vector2(0, y), dim)
	var bk := Vector2(_man() + Vector2i(30, 1))
	var n := 0
	for k in _found:
		var p := clampf((_t - float(_open_at[k])) / 0.45, 0.0, 1.0)
		var home := bk + Vector2(-8 + n % 3 * 8 + n / 3 * 4, -7 - n / 3 * 6)
		if p < 1.0:
			_stand("shroom", Vector2(_spot_px(k)).lerp(home, p) - Vector2(0, sin(p * PI) * 22.0))
		else:
			_stand("shroom", home)
		n += 1
	_stand("basket", bk, dim)


## 點開時葉子往四邊飛
func _leaves(at: Vector2, since: float, k: int) -> void:
	if since > 0.6:
		return
	var g := Color({"winter": "f4f9fc", "autumn": "e08a3c", "spring": "f3a9c4"}.get(Look.season(), "8dbf5a"))
	for i in 12:
		var a := TAU * i / 12.0 + k
		var d := 6.0 + since * (26.0 + i % 3 * 10.0)
		var q := (at + Vector2(cos(a) * d, -11 + sin(a) * d * 0.7 + since * since * 40.0)).round()
		_field.draw_rect(Rect2(q * U, Vector2(2 + i % 2, 2) * U), g if i % 2 else g.darkened(0.25))


func _draw_field() -> void:
	if PixelUi.on():
		_draw_field_px()
		return
	var f := _field
	var grass := StyleBoxFlat.new()
	grass.anti_aliasing = false  # 像素風：不要平滑邊緣
	grass.bg_color = Color("#8dbf5a")
	grass.set_corner_radius_all(24)
	f.draw_style_box(grass, Rect2(Vector2.ZERO, f.size))
	for k in COLS * ROWS:
		var r := _cell_rect(k)
		var c := r.get_center()
		var s := minf(r.size.x, r.size.y)
		var show := _state == "show" or k in _found or (_state == "done" and k in _spots)
		if show and k in _spots:
			# 小蘑菇：白色菇柄＋紅色菇傘＋白點
			f.draw_rect(Rect2(c + Vector2(-s * 0.1, -s * 0.02), Vector2(s * 0.2, s * 0.26)), Color("#fff4dc"))
			f.draw_circle(c + Vector2(0, -s * 0.04), s * 0.26, Color("#d9534f"))
			f.draw_rect(Rect2(c + Vector2(-s * 0.3, -s * 0.04), Vector2(s * 0.6, s * 0.08)), Color("#8dbf5a") if k in _found else Color("#6fa344"))
			for p in [Vector2(-0.12, -0.14), Vector2(0.1, -0.2), Vector2(0.02, -0.08)]:
				f.draw_circle(c + p * s, s * 0.04, Color("#fff4dc"))
			if not k in _found and _state == "done":
				f.draw_arc(c, s * 0.4, 0, TAU, 24, Color(1, 1, 1, 0.8), 3)
		else:
			# 草叢
			var g := Color("#5f8f3a")
			for j in 3:
				var x := c.x + (j - 1) * s * 0.16
				f.draw_colored_polygon(PackedVector2Array([Vector2(x - s * 0.08, c.y + s * 0.18), Vector2(x, c.y - s * 0.16), Vector2(x + s * 0.08, c.y + s * 0.18)]), g)
		if k == _wrong:
			f.draw_line(c + Vector2(-s * 0.2, -s * 0.2), c + Vector2(s * 0.2, s * 0.2), Ui.DANGER, 6)
			f.draw_line(c + Vector2(s * 0.2, -s * 0.2), c + Vector2(-s * 0.2, s * 0.2), Ui.DANGER, 6)
