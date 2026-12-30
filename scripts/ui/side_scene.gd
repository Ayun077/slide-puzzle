extends "res://scripts/ui/end_scene.gd"
## 每日、營火之夜、祭典、探險過關的滿版場景（2026-12-30）。四種各有自己的主角：
## day 日曆蓋章、night 很大的營火、fest 祭典攤位、tower 山路上打開的寶箱。


## info：kind、title、big（天空的大字）、rows、icon、amount、note、date（每日）、got（探險拿到的東西 [[id, 數量]]）、boss
func make(g: Control, info: Dictionary, btns: Array) -> Control:
	var kind := String(info["kind"])
	var look := look_of(g)
	var root := _stage(g)
	var sw := g.size.x
	var keys := _keys(btns)
	root.add_child(keys)
	var y := g.size.y - Ui.safe_insets(g).y - 44.0 - keys.get_combined_minimum_size().y
	keys.position = Vector2((sw - 540) * 0.5, y)
	y = _note(root, String(info["note"]), y - 20.0)
	var foot := floorf(y / U) * U - 16.0
	var rows: Array = info.get("rows", [])
	_plan(rows, foot, {"day": 60, "fest": 72, "night": 46}.get(kind, 0), {"day": 300.0, "fest": 320.0}.get(kind, 220.0))
	if kind == "tower":  # 長螢幕：寶箱往上搬，前面多一段山路
		foot = floorf((foot - maxf(0.0, foot - 860.0) * 0.4) / U) * U
		_horizon = int((foot - 120.0) / U)
	var hz := _horizon
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_paint_view(img, look, hz - 47)
	var gy := int(foot / U)
	var cx := (W / 2 if kind == "night" else 122) if _stacked else 146 * W / 180  # 道具的中間（格）
	var pic: Control = null if rows.is_empty() else _side_pic(root, rows, img)
	match kind:
		"day": _paint_calendar(img, cx, gy - 6, 14 if _stacked else 0)
		"fest":
			var id := look.trim_prefix("fest:")
			var f: Dictionary = FEST.get(id, FEST["sakura"])
			var col := Color("#e5484d")
			_stall(img, cx - 28, gy - 74, 56, 66, col)
			for k in 4:  # 檯面上的獎品
				_block(img, cx - 23 + k * 12, gy - 39, 9, Color(BLOCKS[k]))
			for x in W:  # 一串燈籠（畫成沒打勾的樣子，打勾是「這關過了」）
				_r(img, x, _oy + 36 + int(sin(x * PI / W) * 6.0), 1, 1, INK)
			for k in 5:
				var c := Vector2i(18 + k * (W - 36) / 4, _oy + 48 + [1, 4, 6, 4, 1][k])
				_glow(img, c.x, c.y, 16, Color("#ffd98a"))
				_lantern(img, c, 7, 8, Color("#ff5a4f"), false)
			if FEST.has(id):
				_petals(img, id)
		"tower":
			_paint_road(img, gy, hz)
			if H - gy > 110:
				for q: Array in [[9, 34], [W - 10, 28], [22, 52], [W - 24, 48]]:
					_pine(img, int(q[0]), gy + int(q[1]), look == "mountain" or Look.snowy(), 2)
			load("res://scripts/ui/relic_scene.gd")._chest(img, W / 2, gy - 10)
		"night":
			_glow(img, cx, gy - 14, 24, Color("#ffb35a"))
	root.move_child(_layer(root, img, Vector2.ZERO), 0)
	_title_board(root, String(info["title"]))
	if kind == "tower":
		_fly_out(root, info["got"], foot)
		_onlookers(root, foot, 108.0, sw - 100.0, String(info["boss"]))
		return root
	if String(info["big"]) != "":
		_say(root, String(info["big"]), 64, Rect2(0, (_oy + 34) * U, sw, 80), INK)
	if pic:
		pic.reveal = 0.0
		pic.create_tween().tween_method(pic.set_reveal, 0.0, 1.0, 0.6).set_delay(0.15)
		if String(info["icon"]) != "":
			_over_pic(pic, _hang_tag(root, WinCard.reward(String(info["icon"]), "+%s" % Scoring.comma(int(info["amount"])))), 0.5 if kind == "night" else 0.2)
	var px := float(cx * U)
	match kind:
		"night": _camp(root, px, foot, _guests(""), true)
		"day":
			_page(root, String(info["date"]), px, foot - 24.0 + (14 * U if _stacked else 0))
			_onlookers(root, foot, px - (250.0 if _stacked else 60.0), px + (150.0 if _stacked else 60.0), "")
		"fest": _onlookers(root, foot, px - (250.0 if _stacked else 54.0), px + (150.0 if _stacked else 58.0), "")
	return root


## 主角和一隻動物站在道具前面
func _onlookers(root: Control, foot: float, px: float, ax: float, boss: String) -> void:
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	var pal := String(_guests(boss)[0])
	_alive(root, func(ci: Control) -> void:
		var hop := maxf(0.0, sin(_clock * 5.0)) * 8.0 if _clock < 3.0 else 0.0
		Critters.person(ci, Vector2(px, foot + 8.0), 30.0, _clock, 1.0, false, false, who)
		Critters.draw_extra(ci, pal, Vector2(ax, foot + 8.0 - floorf(hop / U) * U), 40.0, _clock, -1.0, false))


## 立在地上的大日曆：兩根木樁、紅色頁首、白紙
func _paint_calendar(img: Image, cx: int, foot: int, low: int = 0) -> void:
	for x: int in [cx - 17, cx + 13]:
		_box(img, x, foot - 74 + low, 5, 74 - low, Color("#a8703f"))
	foot += low
	_box(img, cx - 26, foot - 80, 52, 60, Color("#fffaf0"))
	_r(img, cx - 25, foot - 79, 50, 17, Color("#e5484d"))
	_r(img, cx - 25, foot - 79, 50, 1, Color("#f79a94"))
	_r(img, cx - 25, foot - 63, 50, 1, Color("#b8363b"))
	_r(img, cx - 25, foot - 23, 50, 2, Color("#e0d3b8"))
	for x: int in [cx - 15, cx + 11]:
		_box(img, x, foot - 84, 4, 9, Color("#8a919c"))


## 日曆上的字和今天的章：章從上面蓋下來
func _page(root: Control, date: String, cx: float, foot: float) -> void:
	var d := date.split("-")
	_say(root, "%d / %d" % [int(d[1]), int(d[2])], 36, Rect2(cx - 100, foot - 76 * U, 200, 48), Color("#fffaf0"), false)
	var st := TextureRect.new()
	st.texture = PixelUi.icon_scaled("stamp", 128)
	st.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	st.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(st)
	st.size = Vector2(128, 128)
	st.position = (Vector2(cx - 64.0, foot - 59.0 * U) / U).floor() * U
	st.set_meta("today_stamp", true)
	st.modulate.a = 0.0
	var end := st.position
	st.position.y -= 120.0
	var tw := st.create_tween()
	tw.tween_interval(0.8)
	tw.tween_property(st, "modulate:a", 1.0, 0.05)
	tw.tween_property(st, "position", end, 0.16).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_callback(func() -> void: Sfx.play("tap"))


## 往遠處走的山路
func _paint_road(img: Image, gy: int, hz: int) -> void:
	for y in range(hz + 3, H):
		var t := float(y - hz) / float(gy - hz)
		var hw := int(3.0 + 26.0 * t)
		var mid := W / 2 + int(sin(t * 3.0) * 14.0 * maxf(0.0, 1.0 - t))
		_r(img, mid - hw - 1, y, hw * 2 + 2, 1, Color("#b8935c"))
		_r(img, mid - hw, y, hw * 2, 1, Color("#dcbc84"))


## 一件東西：圖、名字。珍貴的底紙換顏色（圖示本身的圓角光框不是像素風，不用）
func _find(id: String, count: int, big: int) -> Control:
	var Col = load("res://scripts/core/collection.gd")
	var kind: String = Col.kind_of(id)
	var rare: int = Col.rarity(kind, id)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 4)
	var box := PanelContainer.new()
	var Icon = load("res://scripts/ui/item_icon.gd")
	box.add_theme_stylebox_override("panel", StyleBoxEmpty.new() if rare == 0 else PixelUi.box(Color(Icon.RARITY_COL[rare]).lerp(PixelUi.CREAM, 0.45), "plain", 0))
	box.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	box.add_child(Icon.make(id, big))
	v.add_child(box)
	v.add_child(Ui.label(tr(String(Col.name_of(kind, id))) + (" ×%d" % count if count > 1 else ""), 30 if big > 104 else 24, INK))
	return v


## 寶箱裡跳出來的東西，飄在天空，一件一個牌子
func _fly_out(root: Control, got: Array, foot: float) -> void:
	var n := got.size()
	if n == 0:
		return
	var per := 2 if n == 4 else mini(n, 3)
	var top := (_oy + 48) * U
	var from := Vector2(W * U * 0.5, foot - 260.0)
	for i in n:
		var tag := _hang_tag(root, _find(String(got[i][0]), int(got[i][1]), 144 if H > 360 else 104))
		var row := i / per
		var many := mini(per, n - row * per)
		var step := minf(230.0, (W * U - 24.0) / many)
		var at := Vector2(W * U * 0.5 + (i % per - (many - 1) * 0.5) * step - tag.size.x * 0.5, top + row * (tag.size.y + 20.0) + (0.0 if n > 3 else maxf(0.0, (from.y - top - tag.size.y) * 0.45)))
		tag.position = from - tag.size * 0.5
		tag.modulate.a = 0.0
		var tw := tag.create_tween()
		tw.tween_interval(0.35 + i * 0.18)
		tw.tween_property(tag, "modulate:a", 1.0, 0.08)
		tw.parallel().tween_property(tag, "position", at.floor(), 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
