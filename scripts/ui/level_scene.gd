extends "res://scripts/ui/end_scene.gd"
## 選關卡片（2026-12-31，原本是說明視窗）：過關時那幅完成圖還立在那一區的風景裡，主角回來看，按「開始」再玩一次。
## 三星條件只在還沒拿滿時才寫。

const StarRow = preload("res://scripts/ui/star_row.gd")


## info：title、rows（圖）、look（哪一區）、stars、best（字）、note、medal
func make(g: Control, info: Dictionary, btns: Array) -> Control:
	var root := _stage(g)
	root.z_index = 40
	root.set_meta("scene", self)
	var sw := g.size.x
	var keys := _keys(btns)
	root.add_child(keys)
	var y := g.size.y - Ui.safe_insets(g).y - 44.0 - keys.get_combined_minimum_size().y
	keys.position = Vector2((sw - 540) * 0.5, y)
	y = _note(root, String(info["note"]), y - 20.0)
	var foot := floorf(y / U) * U - 12.0
	var stars_y := (_oy + 38) * U
	var rows: Array = info["rows"]
	var cols := String(rows[0]).length()
	var low := foot - 124.0
	var high := stars_y + 104.0
	var px := floorf(minf((low - high) / rows.size(), 460.0 / cols))
	var pic: Control = PictureView.make(rows, px)
	pic.as_board = true
	pic.framed = true
	var ps := Vector2(cols, rows.size()) * px
	pic.position = (Vector2((sw - ps.x) * 0.5, high + (low - high - ps.y) * 0.6) / U).floor() * U
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_outside(func() -> void: _paint_view(img, String(info["look"]), int((foot - 120.0) / U) - 47, int(pic.position.x / U) - 3))
	_stakes(img, pic.position.x, pic.position.x + ps.x, pic.position.y, int(foot / U) - 6)
	root.move_child(_layer(root, img, Vector2.ZERO), 0)
	root.add_child(pic)
	if info["medal"]:
		WinCard.hang_medal(pic, 0.2)
	_title_board(root, String(info["title"]))
	var sr: Control = StarRow.make(int(info["stars"]), 64.0)
	root.add_child(sr)
	sr.size = sr.get_combined_minimum_size()
	sr.position = Vector2((sw - sr.size.x) * 0.5, maxf(stars_y, pic.position.y - 104.0))
	if String(info["best"]) != "":
		var tag := _hang_tag(root, Ui.label(String(info["best"]), 26, INK))
		tag.position = Vector2((sw - tag.size.x) * 0.5, pic.position.y + ps.y + 28.0)
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	var pal := _friend("")
	_dim_late(_alive(root, func(ci: Control) -> void:
		var up := fmod(_clock, 3.0) < 1.2  # 過一陣子朝畫揮揮手
		Critters.person(ci, Vector2(108, foot), 30.0, _clock, 1.0, false, false, who, -1.0, "joy" if up else "", {"arms": (1 if fmod(_clock, 0.6) < 0.3 else 0) if up else 0, "frame": 0, "hop": 0})
		Critters.draw_extra(ci, pal, Vector2(W * U - 100.0, foot), 40.0, _clock, -1.0, false, 0)))
	return root
