extends "res://scripts/ui/end_scene.gd"
## 失敗的滿版場景（2026-12-30）：天黑了，營火只剩煙，拼到一半的圖放在旁邊，主角坐在木頭上。

const NIGHT := Color(0.34, 0.4, 0.66)   # 整片風景乘上這個顏色就是晚上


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
	var rows: Array = info["rows"]
	_plan(rows, foot, 46, 220.0)
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_paint_view(img, look, _horizon - 47)
	var pic: Control = null if rows.is_empty() else _side_pic(root, rows, img)
	var bg := _layer(root, img, Vector2.ZERO)
	bg.modulate = NIGHT
	root.move_child(bg, 0)
	root.move_child(_layer(root, _night_sky(_horizon - 40), Vector2.ZERO), 1)
	_title_board(root, String(info["title"]))
	var fire_x := sw * 0.5
	if pic:
		pic.progressive = true
		pic.lit = info["lit"]
		pic.modulate = DIM
		fire_x = sw * 0.5 if _stacked else 584.0
		if int(info["left"]) > 0:
			_over_pic(pic, _hang_tag(root, Ui.label(tr("剩 %d 塊") % int(info["left"]), 30, INK)))
	_camp(root, fire_x, foot, _guests(String(info["boss"])), false)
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
	var m := Vector2i(W - (13 if _stacked else 30), _oy + (46 if _stacked else 56))
	for dy in range(-9, 10):
		for dx in range(-9, 10):
			if dx * dx + dy * dy <= 84 and (dx + 5) * (dx + 5) + (dy + 3) * (dy + 3) > 66:
				img.set_pixel(m.x + dx, m.y + dy, Color("#ffeeb0"))
	return img
