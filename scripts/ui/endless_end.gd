extends "res://scripts/ui/end_scene.gd"
## 無限模式結束的滿版場景（2026-12-30 開發者要求結束畫面不要都用同一個面板）：
## 這一局的積木一排排疊起來，分數越高塔越高，人站在塔頂；沒破紀錄時，高處拉一條旗子繩當本週最佳，塔疊到幾成就是追到幾成。

const CX := 58  # 塔的中心（格）

var _base_y := 0
var _up := 0.0  # 疊到第幾排


## info：title、score（這局）、best（本週最佳）、record（有沒有破）、twist；big、small＝按鍵 [字, 動作]
func make(g: Control, info: Dictionary, big: Array, small: Array) -> Control:
	var root := _stage(g)
	_base_y = H - ceili(Ui.safe_insets(g).y / U) - 72
	var low := _base_y
	_base_y -= maxi(0, H - 330) * 2 / 5  # 長螢幕：塔往上搬，前面多一片草地
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_meadow(img, String(info["twist"]) == "fever")
	if low - _base_y > 12:
		for q: Array in [[9, 2], [W - 10, -4], [W - 26, 6]]:
			_pine(img, int(q[0]), low + int(q[1]), Look.snowy(), 2)
	_layer(root, img, Vector2.ZERO)
	_title_board(root, String(info["title"]))
	var y := _oy + 36
	if info["record"]:
		var md := WinCard.medal_box()
		md.position = Vector2(0, y * U)
		md.size = Vector2(g.size.x, 78)
		root.add_child(md)
		y += 20
	_say(root, Scoring.comma(int(info["score"])), 96, Rect2(0, y * U, g.size.x, 104), INK)
	# 塔最高只到分數下面，留人站的位置
	var room := maxi(4, (_base_y - y - 26 - 36) / TB)
	var n := mini(_floors(int(info["score"])), room)
	if info["record"]:
		n = maxi(n, room * 8 / 10)  # 破紀錄的塔一定要高，分數小也一樣
		var old := int(info["old"])
		if old > 0:  # 舊紀錄的旗子繩留在下面，箭頭寫高了幾分
			var on := clampi(roundi(n * float(old) / float(info["score"])), 2, n - 1)
			_mark(root, on, "")
			_gain(root, on, n, "+" + Scoring.comma(int(info["score"]) - old))
		else:  # 這週第一次玩：繩子就拉在塔頂，下次要追的就是它
			_mark(root, n, "")
	else:
		# 旗子繩固定拉在高處，塔照「這局是本週最佳的幾成」疊
		var bn := maxi(2, room)
		n = clampi(roundi(bn * float(info["score"]) / maxf(1.0, float(info["best"]))), 1, bn - 1)
		_mark(root, bn, String(info["best_text"]))
	_pile(root, n)
	var keys := _keys([[big[0], big[1], Ui.ACCENT], small])
	keys.position = Vector2((g.size.x - 540) * 0.5, (low + 14) * U)
	root.add_child(keys)
	return root


func _floors(score: int) -> int:
	return 2 + int(sqrt(float(score)) / 7.0)


func _meadow(img: Image, warm: bool) -> void:
	var hz := _base_y - 14
	_sky(img, 0, hz, Color("#5a5f9c") if warm else Color("#7fc4ec"), Color("#f6b48a") if warm else Color("#e6f5fa"))
	for q: Array in [[150, 98], [22, 112], [132, 146], [18, 160]]:
		_cloud(img, int(q[0]), _oy + int(q[1]), Color("#ffd9c0") if warm else Color("#ffffff"))
	_hills(img, hz - 16, 9.0, 0.04, 0.6, hz + 4, Color("#a07a6a") if warm else Color("#b4d6a6"))
	_hills(img, hz - 7, 6.0, 0.06, 2.4, hz + 4, Color("#8f7a5a") if warm else Color("#9fc98a"))
	_ground(img, hz, Color("#7f9a5a") if warm else Color("#86b862"), 13)
	for t: Array in [[10, 4], [24, 1], [W - 10, 5], [W - 28, 1], [W - 44, 3]]:
		_pine(img, int(t[0]), hz + int(t[1]), Look.snowy())
	_r(img, CX - TB * 2 - 5, _base_y - 1, TB * 4 + 12, 4, Look.c(Color("#6c9a4c") if not warm else Color("#64803f")))


## 積木從地上一排排疊到第 n 排，人跟著往上
func _pile(root: Control, n: int) -> void:
	var img := Image.create(TB * 4 + 5, n * TB + 1, false, Image.FORMAT_RGBA8)
	_stack(img, 2, n * TB, n)
	var tex := ImageTexture.create_from_image(img)
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	c.position = Vector2(CX - TB * 2 - 2, _base_y) * U
	root.add_child(c)
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	c.draw.connect(func() -> void:
		var k := floori(_up)
		if k > 0:
			var h := k * TB + 1
			c.draw_texture_rect_region(tex, Rect2(0, -k * TB * U, img.get_width() * U, h * U), Rect2(0, img.get_height() - h, img.get_width(), h))
		c.draw_set_transform(Vector2((TB * 2 + 2) * U, (-k * TB + 1) * U))
		Critters.person(c, Vector2.ZERO, 30.0, 0.0, 1.0, false, false, who)
		c.draw_set_transform(Vector2.ZERO))
	var t := c.create_tween()
	t.tween_method(func(v: float) -> void:
		_up = v
		c.queue_redraw(), 0.0, float(n), 0.09 * n).set_delay(0.3)
	c.set_meta("rows", n)


## 本週最佳：兩根桿子拉一條旗子繩，塔疊到繩子就追上了；字掛在繩子右邊
func _mark(root: Control, rows: int, text: String) -> void:
	var top := _base_y - rows * TB
	var img := Image.create(W, rows * TB + 8, false, Image.FORMAT_RGBA8)
	var foot := rows * TB + 4
	for x: int in [2, W - 6]:
		_r(img, x, 0, 4, foot, INK)
		_r(img, x + 1, 1, 2, foot - 2, Color("#c98d55"))
	var cols := [Color("#e5484d"), Color("#f2c14e"), Color("#4a8fe0"), Color("#4caf6a")]
	for x in range(6, W - 6):
		var t := (x - 6.0) / (W - 12.0)
		var y := 3 + roundi(20.0 * t * (1.0 - t))
		_r(img, x, y, 1, 1, INK)
		var k := (x - 9) % 13  # 每 13 格一面小三角旗
		if x >= 9 and k < 9 and x - k + 9 <= W - 6:
			_r(img, x, y + 1, 1, 9 - absi(k - 4) * 2, cols[(x - 9) / 13 % 4])
	_layer(root, img, Vector2(0, top) * U).set_meta("flag", rows)
	if text == "":
		return
	var l := _say(root, text, 26, Rect2(0, (top + 22) * U, 300, 44), INK, false)
	l.add_theme_stylebox_override("normal", PixelUi.box(PixelUi.CREAM, "plain", 0))
	l.size.x = minf(320.0, l.get_theme_font("font").get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, l.get_theme_font_size("font_size")).x + 28.0)
	l.position.x = (W - 10) * U - l.size.x


## 從舊紀錄的繩子往上量到塔頂的箭頭，塔疊好才出現
func _gain(root: Control, from: int, to: int, text: String) -> void:
	var h := (to - from) * TB
	var img := Image.create(13, h, false, Image.FORMAT_RGBA8)
	for k in 7:  # 箭頭：外圈深色、裡面紅色
		_r(img, 6 - k, k, k * 2 + 1, 1, INK)
		if k > 0 and k < 6:
			_r(img, 7 - k, k, k * 2 - 1, 1, Color("#e5484d"))
	_r(img, 4, 6, 5, h - 6, INK)
	_r(img, 5, 6, 3, h - 7, Color("#e5484d"))
	var box := Control.new()
	box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(box)
	var x := CX + TB * 2 + 10
	var top := _base_y - to * TB
	_layer(box, img, Vector2(x, top) * U)
	var l := _say(box, text, 44, Rect2((x + 17) * U, (top + h * 0.5) * U - 34.0, 300, 68), INK, false)
	l.add_theme_stylebox_override("normal", PixelUi.box(PixelUi.CREAM, "plain", 0))
	l.size.x = l.get_theme_font("font").get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, l.get_theme_font_size("font_size")).x + 36.0
	l.position.y = minf(l.position.y, (top + h) * U - l.size.y - 4.0)  # 只高一點點時不要壓到繩子
	l.set_meta("gain", text)
	box.modulate.a = 0.0
	box.create_tween().tween_property(box, "modulate:a", 1.0, 0.2).set_delay(0.3 + 0.09 * to)
