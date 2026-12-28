extends Control
## 畫自己的關卡：在 8×10 畫布上塗色 → 選難度 → 產生關卡並試玩／儲存
## 規則提示：每種顏色的格數要是 3 的倍數（三消才能清空），總共 6～54 格。

const Ui = preload("res://scripts/ui/ui.gd")
const Session = preload("res://scripts/core/session.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const ACustom = preload("res://scripts/proto_a/a_custom.gd")

const CELL := 60.0

var rows: Array = []
var brush := "R"
var difficulty := "normal"
var _canvas: Control
var _status: RichTextLabel
var _name_edit: LineEdit
var _palette_btns := {}
var _diff_btns := {}
var _painting := false
var _erase_drag := false


func _ready() -> void:
	theme = Ui.theme()
	Ui.background(self)
	rows = ACustom.empty_canvas()
	var nm := tr("我的作品 %d") % (SaveData.store.data["custom"].size() + 1)
	if Session.edit_index >= 0 and Session.edit_index < SaveData.store.data["custom"].size():
		var e: Dictionary = SaveData.store.data["custom"][Session.edit_index]
		var d := ACustom.decode(String(e["code"]))
		if not d.is_empty():
			nm = d["name"]
			difficulty = d["difficulty"]
			_paste(d["rows"])
	_build(nm)
	_update()


## 把裁切過的圖放回 8×10 畫布正中央
func _paste(src: Array) -> void:
	var h := src.size()
	var w := String(src[0]).length()
	var ox := (ACustom.MAX_W - w) / 2
	var oy := (ACustom.MAX_H - h) / 2
	for y in h:
		var row := String(rows[oy + y])
		var s := String(src[y])
		rows[oy + y] = row.substr(0, ox) + s + row.substr(ox + w)


func _build(start_name: String) -> void:
	var ins := Ui.safe_insets(self)
	var vp := get_viewport_rect().size
	var top := 20.0 + ins.x
	var bar := HBoxContainer.new()
	bar.position = Vector2(24, top)
	bar.size = Vector2(vp.x - 48, 76)
	bar.add_theme_constant_override("separation", 12)
	add_child(bar)
	var Deco = load("res://scripts/ui/page_deco.gd")
	bar.add_child(Deco.wood_key("‹", _back))
	_name_edit = LineEdit.new()
	_name_edit.text = start_name
	_name_edit.max_length = 12
	_name_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_name_edit.add_theme_font_size_override("font_size", 28)
	_name_edit.placeholder_text = tr("作品名稱")
	bar.add_child(_name_edit)
	bar.add_child(Deco.wood_key(tr("清空"), _clear_canvas))

	_canvas = Control.new()
	_canvas.custom_minimum_size = Vector2(ACustom.MAX_W, ACustom.MAX_H) * CELL
	_canvas.size = _canvas.custom_minimum_size
	_canvas.position = Vector2((vp.x - _canvas.size.x) * 0.5, top + 92)
	_canvas.draw.connect(_draw_canvas)
	_canvas.gui_input.connect(_canvas_input)
	add_child(_canvas)

	# 調色盤：14 色 + 橡皮擦，兩排
	var pal := GridContainer.new()
	pal.columns = 8
	pal.add_theme_constant_override("h_separation", 8)
	pal.add_theme_constant_override("v_separation", 8)
	pal.position = Vector2(24, _canvas.position.y + _canvas.size.y + 14)
	add_child(pal)
	for ch in APictures.COLORS:
		pal.add_child(_palette_button(ch))
	pal.add_child(_palette_button("."))

	_status = RichTextLabel.new()
	_status.bbcode_enabled = true
	_status.fit_content = true
	_status.scroll_active = false
	_status.add_theme_font_size_override("normal_font_size", 24)
	_status.position = Vector2(28, pal.position.y + 150)
	_status.size = Vector2(vp.x - 56, 110)
	add_child(_status)

	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	row.position = Vector2(24, vp.y - 100 - ins.y)
	row.size = Vector2(vp.x - 48, 84)
	add_child(row)
	for key in ["easy", "normal", "hard"]:
		var b := Ui.button(tr(ACustom.DIFFICULTY_NAMES[key]), Vector2(130, 80))
		b.add_theme_font_size_override("font_size", 30)  # 要先指定，不然會拿預設的小字當基準
		Ui.fit_button(b, 18, true)  # 日文「むずかしい」會把右邊的主按鈕擠出畫面
		b.pressed.connect(_set_difficulty.bind(key))
		_diff_btns[key] = b
		row.add_child(b)
	var go := Ui.button(tr("儲存並試玩"), Vector2(0, 80), Ui.ACCENT)
	go.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	go.pressed.connect(_save_and_play)
	row.add_child(go)


func _palette_button(ch: String) -> Button:
	var b := Button.new()
	b.custom_minimum_size = Vector2(76, 64)
	b.text = tr("擦") if ch == "." else ""
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = Ui.PANEL if ch == "." else Color(String(APictures.COLORS[ch]))
	sb.set_corner_radius_all(12)
	b.add_theme_stylebox_override("normal", sb)
	b.add_theme_stylebox_override("hover", sb)
	b.add_theme_stylebox_override("pressed", sb)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.set_meta("face", sb.bg_color)
	b.pressed.connect(_set_brush.bind(ch))
	_palette_btns[ch] = b
	return b


func _set_brush(ch: String) -> void:
	brush = ch
	_update()


func _set_difficulty(key: String) -> void:
	difficulty = key
	_update()


func _clear_canvas() -> void:
	rows = ACustom.empty_canvas()
	_update()


func _canvas_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		_painting = e.pressed
		if e.pressed:
			# 在已經是同色的格子上按下 → 這一筆變成擦除，方便修改
			var c := _cell_at(e.position)
			_erase_drag = c.x >= 0 and String(rows[c.y])[c.x] == brush and brush != "."
			_paint(e.position)
	elif e is InputEventMouseMotion and _painting:
		_paint(e.position)


func _cell_at(p: Vector2) -> Vector2i:
	var c := Vector2i(floori(p.x / CELL), floori(p.y / CELL))
	if c.x < 0 or c.y < 0 or c.x >= ACustom.MAX_W or c.y >= ACustom.MAX_H:
		return Vector2i(-1, -1)
	return c


func _paint(p: Vector2) -> void:
	var c := _cell_at(p)
	if c.x < 0:
		return
	var ch := "." if _erase_drag else brush
	var r := String(rows[c.y])
	if r[c.x] == ch:
		return
	rows[c.y] = r.substr(0, c.x) + ch + r.substr(c.x + 1)
	_update()


func _draw_canvas() -> void:
	_canvas.draw_rect(Rect2(Vector2(-6, -6), _canvas.size + Vector2(12, 12)), Ui.BG2)
	for y in ACustom.MAX_H:
		var r := String(rows[y])
		for x in ACustom.MAX_W:
			var rect := Rect2(Vector2(x, y) * CELL, Vector2(CELL, CELL)).grow(-2)
			var ch := r[x]
			if ch == ".":
				_canvas.draw_rect(rect, Ui.PANEL.darkened(0.2))
			else:
				_canvas.draw_rect(rect, Color(String(APictures.COLORS[ch])))


func _update() -> void:
	for ch in _palette_btns:
		var b: Button = _palette_btns[ch]
		var sb := b.get_theme_stylebox("normal")
		if sb is StyleBoxFlat:
			(sb as StyleBoxFlat).set_border_width_all(5 if ch == brush else 0)
			(sb as StyleBoxFlat).border_color = Color.WHITE
		else:  # 像素模式：樣式已換成像素九宮格，選中的顏色用橘色外框
			var PU = load("res://scripts/ui/pixel_ui.gd")
			var on: bool = ch == brush   # 選中：按下去（沉下）＋橘色外框；其他是凸起的按鍵
			var px: StyleBox = PU.box(b.get_meta("face"), "plain", 2, on, Color("#d9541e") if on else PU.INK)
			for st in ["normal", "hover", "pressed"]:
				b.add_theme_stylebox_override(st, px)
	for key in _diff_btns:
		var b: Button = _diff_btns[key]
		var on: bool = key == difficulty
		load("res://scripts/ui/pixel_ui.gd").key(b, Ui.ACCENT if on else Ui.PANEL, "plain" if on else "paper")  # 選中＝橘色，跟其他頁一樣
	var chk := ACustom.check(ACustom.crop(rows))
	var parts := []
	for ch in APictures.COLORS:
		if chk["counts"].has(ch):
			var n := int(chk["counts"][ch])
			var m := ACustom.missing(n)
			var tag := "" if m == 0 else tr("[color=#%s]（差 %d）[/color]") % [Ui.DANGER.to_html(false), m]
			parts.append("[color=%s]■[/color]%d%s" % [APictures.COLORS[ch], n, tag])
	var head := tr("[color=#%s]共 %d 格（%d～%d）　每色要是 3 的倍數%s[/color]") % [
		(Ui.GOOD if chk["ok"] else Ui.DIM).to_html(false), chk["total"], ACustom.MIN_BLOCKS, ACustom.MAX_BLOCKS, tr("　✓ 可以做成關卡") if chk["ok"] else ""]
	_status.text = head + "\n" + (tr("　").join(parts) if not parts.is_empty() else tr("[color=#%s]點選顏色後在畫布上塗，按著拖曳可以連續塗；在同色格子上按下會變成擦除[/color]") % Ui.DIM.to_html(false))
	_canvas.queue_redraw()


func _save_and_play() -> void:
	var chk := ACustom.check(ACustom.crop(rows))
	if not chk["ok"]:
		Ui.toast(self, tr("；").join(chk["problems"]))
		return
	var nm := _name_edit.text.strip_edges()
	if nm == "":
		nm = tr("我的作品")
	Ui.toast(self, tr("關卡產生中…"), 1.0)
	await get_tree().process_frame
	await get_tree().process_frame
	var level := ACustom.make_level(rows, nm, difficulty)
	if level.is_empty():
		Ui.toast(self, tr("這張圖做不出有解的關卡，換個畫法試試"))
		return
	var code := ACustom.encode(rows, nm, difficulty)
	var list: Array = SaveData.store.data["custom"]
	var entry := {"name": nm, "code": code}
	var idx := Session.edit_index
	if idx >= 0 and idx < list.size():
		list[idx] = entry
	else:
		list.append(entry)
		idx = list.size() - 1
	SaveData.save_data()
	Session.edit_index = -1
	Session.custom = {"name": nm, "level": level, "index": idx}
	get_tree().change_scene_to_file("res://scenes/game_a.tscn")


func _back() -> void:
	Session.edit_index = -1
	Session.open_select = "custom"
	get_tree().change_scene_to_file("res://scenes/main_menu.tscn")
