extends Control
## 森林探險小遊戲「採蘑菇」（2026-11-24，全螢幕遮罩）：
## 4×3 的草地上先亮出幾朵蘑菇（1.6 秒），蓋起來之後把它們一一點出來。點錯就結束。
## 每採到一朵 +1 果子，全部採到再 +2。蘑菇位置由 seed_text 決定（同一趟同一層相同）。

const Ui = preload("res://scripts/ui/ui.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")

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
	_spots = spots_for(seed_text, count)


## 哪幾格有蘑菇、幾顆果子：邏輯放在 expedition.gd（測試不用載入畫面）
static func spots_for(text: String, n: int) -> Array[int]:
	return load("res://scripts/core/expedition.gd").memory_spots(text, n, COLS * ROWS)


static func berries_for(found: int, n: int) -> int:
	return load("res://scripts/core/expedition.gd").memory_berries(found, n)


func _process(delta: float) -> void:
	_t += delta
	if _state == "show" and _t >= SHOW_SEC:
		_state = "pick"
		_msg.text = tr("把 %d 朵蘑菇找出來！") % count
	_field.queue_redraw()


func _cell_rect(k: int) -> Rect2:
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
			Sfx.play("clear", 1.0 + _found.size() * 0.1)
			if _found.size() >= count:
				_end(tr("全部採到了！"))
		else:
			_wrong = k
			Sfx.play("bump")
			_end(tr("那裡是空的……"))
		return


func _end(text: String) -> void:
	_state = "done"
	reward = berries_for(_found.size(), count)
	_msg.text = text + "\n" + tr("採到 %d 朵，換到 %d 顆果子") % [_found.size(), reward]
	_btn.text = tr("好")
	if reward > 0:
		Sfx.play("win")


func _on_btn() -> void:
	if _state != "done":
		_end(tr("先採到這裡就好"))
		return
	finished.emit()
	queue_free()


## 像素模式：像素草地、16×16 的蘑菇和草叢圖示、像素叉叉
func _draw_field_px() -> void:
	var f := _field
	f.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var u := PixelUi.U
	f.draw_style_box(PixelUi.box(Color("#8dbf5a"), "plain", 0), Rect2(Vector2.ZERO, f.size))
	var tuft := Color("#a6d06e")
	for k in 28:
		var p := Vector2(20 + fmod(k * 97.0, f.size.x - 40), 20 + fmod(k * 61.0, f.size.y - 40)).snapped(Vector2(u, u))
		f.draw_rect(Rect2(p, Vector2(u, u * 2)), tuft)
		f.draw_rect(Rect2(p + Vector2(u * 2, u), Vector2(u, u)), tuft)
	for k in COLS * ROWS:
		var r := _cell_rect(k)
		var c := r.get_center()
		var show := _state == "show" or k in _found or (_state == "done" and k in _spots)
		var ir := r.grow(-minf(r.size.x, r.size.y) * 0.18)
		PixelUi.draw_icon(f, "mushroom" if show and k in _spots else "bush", ir)
		if show and k in _spots and not k in _found and _state == "done":
			# 沒採到的：白色像素方框圈起來
			var q := Rect2((c - Vector2(ir.size.y, ir.size.y) * 0.5).snapped(Vector2(u, u)), Vector2(ir.size.y, ir.size.y).snapped(Vector2(u, u)))
			for e: Rect2 in [Rect2(q.position, Vector2(q.size.x, u)), Rect2(q.position + Vector2(0, q.size.y - u), Vector2(q.size.x, u)), Rect2(q.position, Vector2(u, q.size.y)), Rect2(q.position + Vector2(q.size.x - u, 0), Vector2(u, q.size.y))]:
				f.draw_rect(e, Color(1, 1, 1, 0.85))
		if k == _wrong:
			var o := c.snapped(Vector2(u, u)) - Vector2(u, u)
			for i in 9:
				for p: Vector2 in [Vector2(i - 4, i - 4), Vector2(i - 4, 4 - i)]:
					f.draw_rect(Rect2(o + p * u * 2 - Vector2(u, u), Vector2(u * 4, u * 4)), PixelUi.INK)
			for i in 9:
				for p: Vector2 in [Vector2(i - 4, i - 4), Vector2(i - 4, 4 - i)]:
					f.draw_rect(Rect2(o + p * u * 2, Vector2(u * 2, u * 2)), Ui.DANGER)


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
