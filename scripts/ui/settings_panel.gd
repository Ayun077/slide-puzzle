extends VBoxContainer
## 主頁設定頁和關卡中的設定視窗共用的項目（2026-11-27 開發者：「設定請在關卡中也能調整」）：
## 音效、音樂（開關＋音量）、震動、方塊音色、色弱標記。改了就存檔並重畫自己。

const Ui = preload("res://scripts/ui/ui.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Products = preload("res://scripts/core/products.gd")
const ABoardView = preload("res://scripts/ui/a_board_view.gd")

signal changed  # 色弱標記等會影響畫面的設定改了（關卡要重畫盤面）

var compact := false  # 關卡中的小視窗：字小一點、按鈕矮一點
## 2026-12-08 開發者：方塊音色收進「更多設定」二級頁 → "main" 只有音效／音樂／震動／色弱標記，"sounds" 只有方塊音色
var mode := "main"


func _ready() -> void:
	add_theme_constant_override("separation", 14 if compact else 20)
	_build()


func _build() -> void:
	for c in get_children():
		remove_child(c)
		c.queue_free()
	var fs := 26 if compact else 28
	var bh := 68.0 if compact else 80.0
	var st: Dictionary = SaveData.store.data["settings"]
	if mode == "sounds":
		# 方塊音色：點一下就選用並試聽
		add_child(Ui.label(tr("方塊音色（點一下試聽）"), fs, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
		var sg := GridContainer.new()
		sg.columns = 2
		sg.add_theme_constant_override("h_separation", 16)
		sg.add_theme_constant_override("v_separation", 12)
		var styles: Array = Sfx.FREE_STYLES.duplicate()
		for sp in Products.SOUNDS:
			if Products.owns(SaveData.store, String(sp["id"])):
				styles.append(String(sp["style"]))  # 商店買的方塊音色組
		for style in styles:
			var sb := Ui.button(tr(Sfx.SLIDE_NAMES[style]), Vector2(0, bh - 4), Ui.ACCENT if style == Sfx.slide_style() else Ui.PANEL)
			sb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			sb.add_theme_font_size_override("font_size", 22 if compact else 24)
			sb.pressed.connect(_set_slide_sound.bind(style))
			sg.add_child(sb)
		add_child(sg)
		return
	for spec in [["音效", "sound"], ["音樂", "music"], ["震動", "vibration"]]:
		var row := HBoxContainer.new()
		var l := Ui.label(tr(spec[0]), fs, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(l)
		var on := bool(st.get(spec[1], true))
		var vkey: String = {"sound": "sfx_vol", "music": "music_vol"}.get(spec[1], "")
		if vkey != "":
			l.size_flags_horizontal = Control.SIZE_FILL
			l.custom_minimum_size.x = 90
			_add_volume(row, st, vkey, on)
		var b := Ui.button(tr("開") if on else tr("關"), Vector2(130 if compact else 150, bh), Ui.GOOD if on else Ui.PANEL)
		b.pressed.connect(_toggle.bind(spec[1]))
		row.add_child(b)
		add_child(row)
	# 色弱友善標記：在方塊左下角加上像素小符號
	var cbrow := HBoxContainer.new()
	var cbl := Ui.label(tr("色弱標記"), fs, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	cbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cbrow.add_child(cbl)
	var cbon := bool(st.get("colorblind", false))
	var cbbtn := Ui.button(tr("開") if cbon else tr("關"), Vector2(130 if compact else 150, bh - 4), Ui.GOOD if cbon else Ui.PANEL)
	cbbtn.pressed.connect(_toggle.bind("colorblind"))
	cbrow.add_child(cbbtn)
	add_child(cbrow)


## 音量滑桿（拖動時即時套用，放開時存檔；音效放開時試聽一聲）
func _add_volume(row: HBoxContainer, st: Dictionary, vkey: String, on: bool) -> void:
	var sl := HSlider.new()
	sl.min_value = 0
	sl.max_value = 100
	sl.step = 5
	sl.value = int(st.get(vkey, 100 if vkey == "sfx_vol" else 80))
	sl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sl.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	sl.custom_minimum_size = Vector2(0, 48)
	sl.editable = on
	var track := StyleBoxFlat.new()
	track.anti_aliasing = false  # 像素風：不要平滑邊緣
	track.bg_color = Ui.BG2
	track.set_corner_radius_all(8)
	track.content_margin_top = 7
	track.content_margin_bottom = 7
	sl.add_theme_stylebox_override("slider", track)
	var fill := track.duplicate()
	fill.bg_color = Ui.ACCENT if on else Ui.LINE
	sl.add_theme_stylebox_override("grabber_area", fill)
	sl.add_theme_stylebox_override("grabber_area_highlight", fill)
	if PixelUi.on():
		var ptrack := PixelUi.bar_box(Ui.BG2)
		var pfill := PixelUi.bar_box(Ui.ACCENT if on else Ui.LINE)
		sl.add_theme_stylebox_override("slider", ptrack)
		sl.add_theme_stylebox_override("grabber_area", pfill)
		sl.add_theme_stylebox_override("grabber_area_highlight", pfill)
		for ic in ["grabber", "grabber_highlight", "grabber_disabled"]:
			sl.add_theme_icon_override(ic, PixelUi.slider_knob())
		sl.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	sl.value_changed.connect(func(v: float): Sfx.set_volume(vkey, int(v)))
	sl.drag_ended.connect(func(_c: bool) -> void:
		SaveData.save_data()
		if vkey == "sfx_vol":
			Sfx.play("star"))
	row.add_child(sl)
	var pct := Ui.label("%d" % int(sl.value), 22, Ui.DIM)
	pct.custom_minimum_size.x = 56
	sl.value_changed.connect(func(v: float): pct.text = "%d" % int(v))
	row.add_child(pct)


func _toggle(key: String) -> void:
	var st: Dictionary = SaveData.store.data["settings"]
	var def := false if key == "colorblind" else true
	st[key] = not bool(st.get(key, def))
	ABoardView.colorblind = bool(st.get("colorblind", false))
	SaveData.save_data()
	Sfx.refresh_music()
	_build()
	changed.emit()


func _set_slide_sound(style: String) -> void:
	SaveData.store.data["settings"]["slide_sound"] = style
	SaveData.save_data()
	Sfx.preview_slide(style)
	_build()
