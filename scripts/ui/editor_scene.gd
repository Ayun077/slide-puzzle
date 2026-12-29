extends "res://scripts/ui/trek_sign.gd"
## 畫自己的關卡的滿版場景（2026-12-29）：草地上的畫架夾著一張方格紙，下面是顏料盒、難度木牌、橘色箭頭。原本是米色底加按鈕排。
## 每種顏色要是 3 的倍數：用過的顏色下面有三個點，紅點＝還差幾格。這裡只負責畫和按鍵，塗色、檢查、存檔都在 editor_a.gd。

const PAL_COLS := 8
const POT := Vector2i(21, 23)  # 一格顏料佔多大（格）
const GRID := Color("#dbe8ee")
const PAPER := Color("#fffdf6")

var cell := 60.0       # 紙上一格多大（像素）
var _corner := Vector2i.ZERO  # 紙的左上角（格）
var _tray := 0         # 顏料盒的上緣（格）
var _left := 0         # 內容從哪裡開始：網頁寬螢幕時置中
var _pots := {}        # 顏色 -> 按鍵
var _used := {}
var _brush := ""
var _wipe: Button
var _undo: Button
var _msg: Label
var _sum: Label


func easel(ed) -> void:
	_size({"floor": 0})
	_left = maxi(0, (W - 180) / 2)
	var low := _bottom()
	_tray = low - 134
	var c := clampi(mini((_tray - _oy - 35) / ACustom.MAX_H, 20), 8, 20)
	cell = c * U
	_corner = Vector2i(W / 2 - c * ACustom.MAX_W / 2, _tray - c * ACustom.MAX_H - 1)
	_frame()
	ed._name_edit = _title(ed)
	ed._canvas = _sheet_of(ed, c)
	_paints(ed)
	var y := _tray + 53
	_sum = _text("", 26, _left + 12, y + 4, 38, "ink")
	_msg = _text("", 24, _left + 50, y + 4, 118, "ink")
	y += 20
	var i := 0
	for key: String in ACustom.DIFFICULTY_NAMES:
		var b := Ui.button(_tr(String(ACustom.DIFFICULTY_NAMES[key])), Vector2.ZERO)
		b.add_theme_font_size_override("font_size", 28)
		b.pressed.connect(ed._set_difficulty.bind(key))
		_put(b, _left + 8 + i * 56, y, 52, 22)
		Ui.fit_button(b, 16, true)
		ed._diff_btns[key] = b
		i += 1
	var go := _hot(_left + 6, y + 25, 168, 30, ed._save_and_play)
	var img := Image.create(168, 30, false, Image.FORMAT_RGBA8)
	_slab(img, 1, 1, 166, 28, true)
	_picture(img, go)
	go.set_meta("go", true)
	_on_key(go, _tr("儲存並試玩"), 36, 1, 25, 168)


## 上面的木牌：板上貼一張可以改的名條，右邊是清空
func _title(ed) -> LineEdit:
	var head: Array = PageDeco.head_row(ed._back)
	var row: HBoxContainer = head[0]
	row.position = Vector2(_left * U + 24, 40 + _oy * U)
	row.size = Vector2(180 * U - 48, 76)
	_view.add_child(row)
	var e := LineEdit.new()
	e.max_length = 12
	e.alignment = HORIZONTAL_ALIGNMENT_CENTER
	e.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	e.placeholder_text = _tr("作品名稱")
	e.add_theme_font_size_override("font_size", 28)
	e.add_theme_color_override("font_color", INK)
	for s: String in ["normal", "focus"]:
		var sb := _tag_box(PAPER)
		sb.border_color = INK if s == "normal" else Ui.ACCENT
		sb.set_content_margin_all(4)
		sb.content_margin_top = 0
		sb.content_margin_bottom = 0
		e.add_theme_stylebox_override(s, sb)
	head[1].add_child(e)
	var wipe := PageDeco.wood_key(_tr("清空"), ed._clear_canvas)
	wipe.add_theme_font_size_override("font_size", 28)
	wipe.custom_minimum_size.x = 132  # 有些語言的「原圖」比較長
	Ui.fit_button(wipe, 14, true)
	row.add_child(wipe)
	_wipe = wipe
	return e


## 右上角那顆現在是「清空」還是「原圖」
func wipe_key(word: String) -> void:
	var s := _tr(word)
	if _wipe.text != s:
		_wipe.text = s
		Ui._fit_button_now(_wipe, 14)


# ================= 紙 =================

func _sheet_of(ed, c: int) -> Control:
	var p := Control.new()
	_put(p, _corner.x, _corner.y, c * ACustom.MAX_W, c * ACustom.MAX_H)
	p.draw.connect(func() -> void: _draw_sheet(p, ed.rows))
	p.gui_input.connect(ed._canvas_input)
	return p


func _draw_sheet(p: Control, rows: Array) -> void:
	for x in range(1, ACustom.MAX_W):
		p.draw_rect(Rect2(x * cell, 0, U, p.size.y), GRID)
	for y in range(1, ACustom.MAX_H):
		p.draw_rect(Rect2(0, y * cell, p.size.x, U), GRID)
	for y in ACustom.MAX_H:
		for x in ACustom.MAX_W:
			var ch := String(rows[y])[x]
			if ch != ".":
				_brick(p, Rect2(x * cell + U, y * cell + U, cell - U, cell - U), Color(String(APictures.COLORS[ch])))


## 一塊積木：深色邊、左上亮、右下暗
func _brick(p: Control, r: Rect2, c: Color) -> void:
	p.draw_rect(r, INK)
	var q := r.grow(-U)
	p.draw_rect(q, c)
	p.draw_rect(Rect2(q.position, Vector2(q.size.x, U)), c.lightened(0.35))
	p.draw_rect(Rect2(q.position, Vector2(U, q.size.y)), c.lightened(0.35))
	p.draw_rect(Rect2(q.position.x, q.end.y - U, q.size.x, U), c.darkened(0.25))
	p.draw_rect(Rect2(q.end.x - U, q.position.y + U, U, q.size.y - U), c.darkened(0.25))


# ================= 顏料盒 =================

func _paints(ed) -> void:
	var i := 0
	for ch: String in APictures.COLORS.keys() + ["."]:
		var b := _touch(_left + 6 + i % PAL_COLS * POT.x, _tray + 3 + i / PAL_COLS * POT.y, POT.x, POT.y)
		b.draw.connect(_draw_pot.bind(b, ch))
		b.pressed.connect(ed._set_brush.bind(ch))
		_pots[ch] = b
		ed._palette_btns[ch] = b
		i += 1
	_undo = _touch(_left + 6 + i % PAL_COLS * POT.x, _tray + 3 + i / PAL_COLS * POT.y, POT.x, POT.y)  # 最後一格：退一步
	_undo.set_meta("undo", true)
	_undo.add_theme_stylebox_override("disabled", StyleBoxEmpty.new())
	_undo.draw.connect(func() -> void: _brick(_undo, Rect2(3 * U, 3 * U, 15 * U, 14 * U), Color("#fff3d6") if not _undo.disabled else Color("#b98d62")))
	_undo.pressed.connect(ed._undo)
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = "undo"
	ic.position = Vector2(3 * U + 7, 3 * U + 5)
	ic.size = Vector2(46, 46)
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_undo.add_child(ic)


func _draw_pot(b: Control, ch: String) -> void:
	var on := ch == _brush
	var r := Rect2(3 * U, (1 if on else 3) * U, 15 * U, 14 * U)  # 選中的浮起來＋橘框
	if on:
		b.draw_rect(r.grow(U * 2), INK)
		b.draw_rect(r.grow(U), Ui.ACCENT)
	if ch == ".":  # 橡皮擦
		_brick(b, r, Color("#f4f1ea"))
		b.draw_rect(Rect2(r.position + Vector2(U, 7 * U), Vector2(13, 6) * U), Color("#5b8fd6"))
		b.draw_rect(Rect2(r.position + Vector2(U, 7 * U), Vector2(13, 1) * U), INK)
		return
	_brick(b, r, Color(String(APictures.COLORS[ch])))
	var n := int(_used.get(ch, 0))
	if n == 0:
		return
	var full := 3 - ACustom.missing(n)
	for k in 3:
		var d := Rect2((2 + k * 6) * U, 18 * U, 5 * U, 5 * U)
		b.draw_rect(d, INK)
		b.draw_rect(d.grow(-U), PAPER if k < full else Ui.DANGER)


## 畫完一筆就更新：選中的顏色、每色還差幾格、能不能做成關卡
func refresh(brush: String, chk: Dictionary, can_undo: bool) -> void:
	_undo.disabled = not can_undo
	_undo.get_child(0).modulate.a = 1.0 if can_undo else 0.35
	_undo.queue_redraw()
	_brush = brush
	_used = chk["counts"]
	for ch: String in _pots:
		_pots[ch].queue_redraw()
	_sum.text = "%d / %d" % [chk["total"], ACustom.MAX_BLOCKS]
	if chk["ok"]:
		_msg.text = _tr("　✓ 可以做成關卡").strip_edges()
	elif int(chk["total"]) == 0:
		_msg.text = _tr("選顏色，在紙上塗")
	else:
		_msg.text = String(chk["problems"][0])
	_msg.add_theme_color_override("font_color", Ui.GOOD.darkened(0.25) if chk["ok"] else INK)
	for l: Label in [_sum, _msg]:
		Ui.fit_label(l, 14)


# ================= 背景 =================

func _paint(img: Image) -> void:
	_backdrop(img, _tray - 34, false)
	var h := _tray - _corner.y
	var pw := int(cell / U) * ACustom.MAX_W
	for s: int in [-1, 1]:  # 畫架的腳
		for y in range(_corner.y, H):
			var x := W / 2 + s * (6 + (y - _corner.y + 6) * (pw / 2 + 2) / (h + 40))
			_r(img, x - 3, y, 7, 1, INK)
			_r(img, x - 2, y, 5, 1, Color("#b87c48"))
			_r(img, x - 2, y, 1, 1, Color("#d9a368"))
	_r(img, _corner.x + 2, _corner.y + 2, pw + 3, h - 2, Color(0.23, 0.14, 0.08, 1))
	_box(img, _corner.x - 2, _corner.y - 2, pw + 5, h + 2, PAPER)
	_box(img, W / 2 - 9, _corner.y - 6, 18, 7, Color("#e0ad74"))  # 夾子
	_r(img, W / 2 - 8, _corner.y - 5, 16, 1, Color("#f2cb95"))
	# 顏料盒
	_box(img, _left + 3, _tray, 174, 51, Color("#a8703f"))
	_r(img, _left + 4, _tray + 1, 172, 1, Color("#c99762"))
	_r(img, _left + 4, _tray + 48, 172, 2, Color("#8b5a34"))
	# 寫狀態的紙條
	_box(img, _left + 8, _tray + 53, 164, 17, Color("#fffaf0"))
