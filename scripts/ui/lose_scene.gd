extends "res://scripts/ui/end_scene.gd"
## 失敗的滿版場景（2026-12-30）：天黑了，營火只剩煙，拼到一半的圖放在旁邊，主角坐在木頭上。

const CampFire = preload("res://scripts/ui/camp_fire.gd")
const NIGHT := Color(0.34, 0.4, 0.66)   # 整片風景乘上這個顏色就是晚上
const DIM := Color(0.8, 0.82, 0.96)     # 站在前面的人和東西只暗一點，看得清楚

var _clock := 0.0


## info：title、note、rows（圖，沒有就空陣列）、lit（已經拼好的格子）、left（剩幾塊）、boss
func make(g: Control, info: Dictionary, btns: Array) -> Control:
	var look := look_of(g)
	var root := _stage(g)
	var sw := g.size.x
	var keys := _keys(btns)
	root.add_child(keys)
	var y := g.size.y - Ui.safe_insets(g).y - 44.0 - keys.get_combined_minimum_size().y
	keys.position = Vector2((sw - 540) * 0.5, y)
	y = _note(root, String(info["note"]), y - 20.0)
	var foot := floorf(y / U) * U - 16.0
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_paint_view(img, look, int((foot - 120.0) / U) - 47)
	var bg := _layer(root, img, Vector2.ZERO)
	bg.modulate = NIGHT
	root.move_child(bg, 0)
	root.move_child(_layer(root, _night_sky(int((foot - 120.0) / U) - 40), Vector2.ZERO), 1)
	_title_board(root, String(info["title"]))
	var rows: Array = info["rows"]
	var fire_x := sw * 0.5
	if not rows.is_empty():
		var cols := String(rows[0]).length()
		var high := (_oy + 48) * U
		var px := floorf(minf((foot - 24.0 - high) / rows.size(), 372.0 / cols) / U) * U
		var pic: Control = PictureView.make(rows, px)
		pic.unit = U
		pic.framed = true
		pic.progressive = true
		pic.lit = info["lit"]
		pic.modulate = DIM
		pic.position = (Vector2(44, foot - 24.0 - rows.size() * px) / U).floor() * U
		root.add_child(pic)
		fire_x = 584.0
		if int(info["left"]) > 0:
			var tag := _hang_tag(root, Ui.label(tr("剩 %d 塊") % int(info["left"]), 30, INK))
			tag.position = Vector2(pic.position.x + (cols * px - tag.size.x) * 0.5, pic.position.y - tag.size.y - 28.0)
	_camp(root, fire_x, foot, _guests(String(info["boss"])))
	return root


## 星星和月亮，只畫在天空
func _night_sky(hz: int) -> Image:
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for i in 46:
		var c := Color("#fff6d8") if i % 4 == 0 else Color("#b9c6ee")
		var x := rng.randi_range(2, W - 4)
		var sy := rng.randi_range(4, maxi(8, hz - 14))
		_r(img, x, sy, 1, 1, c)
		if i % 9 == 0:
			_r(img, x - 1, sy, 3, 1, c)
			_r(img, x, sy - 1, 1, 3, c)
	var m := Vector2i(W - 30, _oy + 56)
	for dy in range(-9, 10):
		for dx in range(-9, 10):
			if dx * dx + dy * dy <= 84 and (dx + 5) * (dx + 5) + (dy + 3) * (dy + 3) > 66:
				img.set_pixel(m.x + dx, m.y + dy, Color("#ffeeb0"))
	return img


## 主角坐在木頭上，熄掉的營火，旁邊陪著一隻動物
func _camp(root: Control, fx: float, foot: float, kinds: Array) -> void:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	c.modulate = DIM
	root.add_child(c)
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	c.draw.connect(func() -> void:
		PS.draw_at(c, "logs", Vector2(fx - 92.0, foot - 24.0), U, false, {}, INK)
		Critters.person(c, Vector2(fx - 92.0, foot - 32.0), 30.0, _clock, 1.0, false, false, who, -1.0, "sit")
		Critters.draw_extra(c, String(kinds[0]), Vector2(fx + 84.0, foot - 24.0), 40.0, _clock, -1.0, false)
		for k in 9:  # 一縷煙，越高越散越淡
			var ph := fmod(_clock * 0.16 + k / 9.0, 1.0)
			var at := Vector2(floorf(fx / U) + roundi(sin(ph * 7.0 + _clock * 0.6) * (1.0 + ph * 4.0)), floorf(foot / U) - 7 - int(ph * 52.0))
			var n := 2 + int(ph * 4.0)
			c.draw_rect(Rect2(at * U, Vector2(n, maxi(2, n - 1)) * U), Color(0.86, 0.88, 0.96, 0.75 * (1.0 - ph))))
	var fire: Control = CampFire.new()
	fire.size = Vector2(80, 84)
	fire.position = (Vector2(fx - 40.0, foot - 80.0) / U).floor() * U
	fire._lv = 0.0
	fire._goal = 0.0
	root.add_child(fire)
	var ti := Timer.new()
	ti.wait_time = 0.1
	ti.autostart = true
	ti.timeout.connect(func() -> void:
		_clock += 0.1
		c.queue_redraw())
	root.add_child(ti)
