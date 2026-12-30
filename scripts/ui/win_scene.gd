extends "res://scripts/ui/end_scene.gd"
## 主線過關的滿版場景（2026-12-30 開發者同意做）：拼好的圖做成大畫立在那一區的風景裡，主角和小夥伴站在前面看。
## 頭目關由認輸的頭目來看畫。

const StarRow = preload("res://scripts/ui/star_row.gd")
const FRIENDS := ["squirrel", "rabbit"]  # 還沒有寵物時來看畫的

var _clock := 0.0


## info：title、rows（圖）、stars、total、gold、note（最多兩三行）、medal、boss（頭目種類，沒有就空字串）
func make(g: Control, info: Dictionary, btns: Array) -> Control:
	var look := look_of(g)
	var root := _stage(g)
	var sw := g.size.x
	var keys := _keys(btns)
	root.add_child(keys)
	var y := g.size.y - Ui.safe_insets(g).y - 44.0 - keys.get_combined_minimum_size().y
	keys.position = Vector2((sw - 540) * 0.5, y)
	y -= 20.0
	var note := String(info["note"])
	if note != "":
		var l := Ui.label(Ui.no_orphan(note), 26, INK)
		var f := l.get_theme_font("font")
		var tw := minf(600.0, f.get_multiline_string_size(l.text, HORIZONTAL_ALIGNMENT_CENTER, -1, 26).x + 96.0)  # 留寬一點，不然會多折一行壓到按鍵
		var th := f.get_multiline_string_size(l.text, HORIZONTAL_ALIGNMENT_CENTER, tw - 88.0, 26).y + 26.0
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		l.add_theme_stylebox_override("normal", PixelUi.box(PixelUi.CREAM, "plain", 0))
		l.set_meta("note", true)
		root.add_child(l)
		l.size = Vector2(tw, th)
		l.set_deferred("size", Vector2(tw, th))  # 自動換行的字第一次會用寬度 0 算高度，等寬度定了再設一次
		y -= th
		l.position = Vector2((sw - tw) * 0.5, y)
		y -= 16.0
	var foot := floorf(y / U) * U - 12.0  # 大家站的地方
	var stars_y := (_oy + 38) * U
	# 畫：上面留星星的位置，下面留腳架和金幣
	var rows: Array = info["rows"]
	var cols := String(rows[0]).length()
	var low := foot - 104.0
	var high := stars_y + 64.0 + 40.0
	var px := floorf(minf((low - high) / rows.size(), 460.0 / cols))
	var pic: Control = PictureView.make(rows, px)
	pic.framed = true
	var ps := Vector2(cols, rows.size()) * px
	pic.position = Vector2(floorf((sw - ps.x) * 0.5), floorf(high + (low - high - ps.y) * 0.6))
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_paint_view(img, look, int((foot - 120.0) / U) - 47)
	# 兩根木樁撐著畫
	for x: float in [pic.position.x + ps.x * 0.24, pic.position.x + ps.x * 0.76]:
		var cx := int(x / U)
		var top := int(pic.position.y / U) - 6
		var fy := int(foot / U) - 6
		_r(img, cx - 5, fy, 12, 2, Color(0.2, 0.12, 0.05, 1.0).lerp(img.get_pixel(clampi(cx, 0, W - 1), clampi(fy, 0, H - 1)), 0.7))
		_box(img, cx - 2, top, 5, fy - top + 1, Color("#a8703f"))
	root.move_child(_layer(root, img, Vector2.ZERO), 0)
	root.add_child(pic)
	pic.reveal = 0.0
	pic.create_tween().tween_method(pic.set_reveal, 0.0, 1.0, 0.6).set_delay(0.15)
	if info["medal"]:
		WinCard.hang_medal(pic)
	_title_board(root, String(info["title"]))
	var sr: Control = StarRow.make(int(info["stars"]), 64.0, int(info["total"]))
	root.add_child(sr)
	sr.size = sr.get_combined_minimum_size()
	sr.position = Vector2((sw - sr.size.x) * 0.5, maxf(stars_y, pic.position.y - 40.0 - 64.0))
	sr.animate(0.7)
	_crowd(root, foot, String(info["boss"]))
	if int(info["gold"]) > 0:
		var cr := WinCard.reward("coin", "+%s" % Scoring.comma(int(info["gold"])))
		var tag := PanelContainer.new()
		var sb: StyleBox = PixelUi.box(PixelUi.CREAM, "plain", 0)
		sb.content_margin_left = 20
		sb.content_margin_right = 24
		sb.content_margin_top = 4
		sb.content_margin_bottom = 8
		tag.add_theme_stylebox_override("panel", sb)
		tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tag.add_child(cr)
		root.add_child(tag)
		tag.size = tag.get_combined_minimum_size()
		tag.position = Vector2((sw - tag.size.x) * 0.5, pic.position.y + ps.y + 28.0)
	return root


## 左邊主角，右邊頭目或寵物（最多兩隻）
func _crowd(root: Control, foot: float, boss: String) -> void:
	var kinds: Array = [boss] if boss != "" else []
	if kinds.is_empty():
		for id: String in Products.active_pets(Products.shop(SaveData.store)):
			if kinds.size() < 2 and CabinView.PET_KIND.has(id):
				kinds.append(CabinView.PET_KIND[id])
		for k: String in FRIENDS:
			if kinds.size() < 2 and not k in kinds:
				kinds.append(k)
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	c.set_meta("crowd", kinds)
	root.add_child(c)
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	var w := W * U
	var spots := [Vector2(w - 116.0, foot - 4.0)] if kinds.size() == 1 else [Vector2(w - 158.0, foot), Vector2(w - 64.0, foot - 20.0)]
	c.draw.connect(func() -> void:
		Critters.person(c, Vector2(108, foot), 30.0, _clock, 1.0, false, false, who)
		for i in range(kinds.size() - 1, -1, -1):
			var hop := maxf(0.0, sin(_clock * 5.0 + i * 1.7)) * 8.0 if _clock < 3.0 else 0.0
			Critters.draw_extra(c, String(kinds[i]), spots[i] - Vector2(0, floorf(hop / U) * U), 50.0 if boss != "" else 40.0, _clock, -1.0, false))
	var ti := Timer.new()
	ti.wait_time = 0.1
	ti.autostart = true
	ti.timeout.connect(func() -> void:
		_clock += 0.1
		c.queue_redraw())
	root.add_child(ti)
