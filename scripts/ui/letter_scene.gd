extends "res://scripts/ui/intro_scene.gd"
## 收到信、瓶中信（2027-01-01，原本兩種都是同一塊說明牌子）：
## 信：信紙從地上的信封裡抽出來，寄信的動物跟著從信紙後面探頭，右上角貼著牠的小圖。
## 瓶中信：海邊沙灘上的瓶子，捲著的舊紙攤開來。

const SEAL := {"fox": "#e8803a", "squirrel": "#b8743c", "owl": "#7a6aa8", "rabbit": "#e08aa0", "hedgehog": "#6f9a58", "bear": "#4f8f86"}
const PAPER_W := 150  # 信紙寬（格）

var _sender := ""
var _born := 0
var _feet := 0


## o：{who, title, text, sign, gold（0 不顯示）, block（-1 沒有）, blocks（收集了幾塊）, fresh}、keep＝按鍵的動作
func open_letter(menu: Control, o: Dictionary, keep: Callable) -> Control:
	_sender = o["who"]
	var root := _backdrop_for(menu, false)
	var fresh: bool = o["fresh"]
	_title_board(root, o["title"])
	var env_y := _feet - 44  # 信封口的高度
	var back := Image.create(W, 48, false, Image.FORMAT_RGBA8)
	_env_back(back, Color(String(SEAL[_sender])))
	_layer(root, back, Vector2(0, env_y - 24) * U)
	var clip := Control.new()  # 信紙在信封底下的部分不能露出來
	clip.clip_contents = true
	clip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	clip.size = Vector2(W, env_y + 38) * U
	root.add_child(clip)
	var slip := Control.new()
	slip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	clip.add_child(slip)
	var body := _writing(slip, o["text"], o["sign"], Color("#4a3320"), PAPER_W - 22, 30)
	var ph := ceili(body.size.y / U) + 50
	var top := env_y + 12 - ph
	var tall := _body_rows(_sender)
	_alive(slip, func(ci: Control) -> void:  # 露出上半身，抽出來以後才探頭
		var out := clampf((_age() - 1.0) / 0.3, 0.0, 1.0) if fresh else 1.0
		var show := lerpf(-16.0, tall * 6.0 * 0.78, out)
		Critters.draw(ci, _sender, Vector2(40 * U, roundf((tall * 6.0 - show) / U) * U), 60.0, _clock, 1.0), 0.1)
	_layer(slip, _sheet_img(ph, String(o["who"]), int(body.get_meta("lines")), int(body.get_meta("pitch"))), Vector2((W - PAPER_W) / 2, 0) * U)
	var stamp := Control.new()  # 右上角小圖裡的動物
	stamp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	stamp.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	stamp.draw.connect(func() -> void:
		Critters.draw(stamp, _sender, Vector2((W + PAPER_W) / 2 - 19, 30) * U, 40.0 if _body_rows(_sender) < 18 else 30.0, 0.0, 1.0))
	slip.add_child(stamp)
	body.position = Vector2((W - PAPER_W) / 2 + 11, 36) * U
	slip.move_child(body, -1)
	slip.position.y = top * U
	var front := Image.create(W, 46, false, Image.FORMAT_RGBA8)
	_env_front(front, Color(String(SEAL[_sender])))
	_layer(root, front, Vector2(0, env_y) * U)
	var tags := HBoxContainer.new()  # 貼在信封上：金幣、木匠刻的方塊
	tags.add_theme_constant_override("separation", 14)
	root.add_child(tags)
	if int(o["gold"]) > 0:
		_hang_tag(tags, WinCard.reward("coin", "+%d" % int(o["gold"])))
	if int(o["block"]) >= 0:
		_hang_tag(tags, _carved(int(o["block"]), int(o["blocks"])))
	tags.size = tags.get_combined_minimum_size()
	tags.position = Vector2((W * U - tags.size.x) * 0.5, (env_y + 23) * U - tags.size.y * 0.5).round()
	if fresh:
		slip.position.y = (env_y + 4) * U
		tags.modulate.a = 0.0
		var tw := root.create_tween()
		tw.tween_interval(0.35)
		tw.tween_callback(func() -> void: Sfx.play("button", 0.8))
		tw.tween_method(func(y: float) -> void: slip.position.y = roundf(y / U) * U, (env_y + 4.0) * U, float(top * U), 0.55).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
		tw.tween_property(tags, "modulate:a", 1.0, 0.2)
	_button(root, root.tr("收進信箱"), keep)
	return root


## o：{text, sign, bait}
func open_bottle(menu: Control, o: Dictionary, keep: Callable) -> Control:
	var root := _backdrop_for(menu, true)
	_title_board(root, root.tr("瓶中信"))
	var fx := _alive(root, _paint_shore, 0.1)
	_dim_late(fx)
	var clip := Control.new()
	clip.clip_contents = true
	clip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(clip)
	var body := _writing(clip, o["text"], o.get("sign", ""), Color("#5a4028"), PAPER_W - 34, 34)
	var ph := maxi(56, ceili(body.size.y / U) + 28)
	var top := maxi(_oy + 40, (_feet - 58 - ph + _oy + 34) / 2)
	clip.position = Vector2(0, top * U)
	_layer(clip, _old_paper(ph), Vector2((W - PAPER_W) / 2, 0) * U)
	body.position = Vector2((W - PAPER_W) / 2 + 17, 14) * U
	clip.move_child(body, -1)
	var rod := Image.create(PAPER_W + 6, 9, false, Image.FORMAT_RGBA8)
	_curl(rod)
	_layer(root, rod, Vector2((W - PAPER_W) / 2 - 3, top - 4) * U)
	var low := _layer(root, rod, Vector2.ZERO)
	var unroll := func(h: float) -> void:
		var hh := roundf(h)
		clip.size = Vector2(W, hh) * U
		low.position = Vector2((W - PAPER_W) / 2 - 3, top + hh - 5) * U
	unroll.call(6.0)
	var tw := root.create_tween()
	tw.tween_interval(0.35)
	tw.tween_callback(func() -> void: Sfx.play("button", 0.7))
	tw.tween_method(unroll, 6.0, float(ph), 0.6).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	if o["bait"]:
		var row := WinCard.reward("coin", "+1")
		var ic: Control = load("res://scripts/ui/item_icon.gd").make("bait_common", 48.0)
		row.get_child(0).free()
		row.add_child(ic)
		row.move_child(ic, 0)
		var tag := _hang_tag(root, row)
		tag.position = Vector2(W * U * 0.5 - tag.size.x * 0.5, _feet * U - tag.size.y).round()
	_button(root, root.tr("收下") if o["bait"] else root.tr("知道了"), keep)
	return root


func _age() -> float:
	return (Time.get_ticks_msec() - _born) / 1000.0


func _backdrop_for(menu: Control, shore: bool) -> Control:
	var root := _stage(menu)
	root.z_index = 40
	root.set_meta("scene", self)
	_born = Time.get_ticks_msec()
	_feet = H - 24 - 14 - ceili(Ui.safe_insets(menu).y / U)
	var full := Vector2i(W, H)
	W = ceili(W / ZOOM)
	H = ceili(H / ZOOM)
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_outside(func() -> void:
		if shore:
			_paint_beach(img)
		else:
			var hz := int(H * 0.62)
			_paint_view(img, "forest", hz - 47)
			_far_hills(img, hz))
	var world := Control.new()
	world.mouse_filter = Control.MOUSE_FILTER_IGNORE
	world.scale = Vector2(ZOOM, ZOOM)
	root.add_child(world)
	_layer(world, img, Vector2.ZERO)
	W = full.x
	H = full.y
	return root


func _button(root: Control, s: String, cb: Callable) -> void:
	var k := _keys([[s, cb, Ui.ACCENT]])
	k.position = Vector2((W * U - 540.0) * 0.5, (_feet + 9) * U)
	root.add_child(k)


## 信上的字：靠左，署名靠右。一行佔整數格，信紙的橫線才對得上；太長就縮小，最小 22
func _writing(root: Control, text: String, sig: String, ink: Color, cells: int, fs: int) -> Control:
	var v := Control.new()
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(v)
	var l := Ui.label(Ui.no_orphan(text), fs, ink, HORIZONTAL_ALIGNMENT_LEFT)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(l)
	var pitch := 0
	while true:
		l.add_theme_font_size_override("font_size", fs)
		l.add_theme_constant_override("line_spacing", 0)
		pitch = ceili(fs * 1.45 / U)
		l.add_theme_constant_override("line_spacing", pitch * U - l.get_line_height())
		l.size = Vector2(cells * U, 40)
		if fs <= 22 or l.get_line_count() * pitch < _feet - _oy - 44 - 34 - 66:
			break
		fs -= 2
	var n := l.get_line_count()
	l.size = Vector2(cells * U, n * pitch * U)
	v.set_meta("lines", n)
	v.set_meta("pitch", pitch)
	var tall := n * pitch
	if sig != "":
		_say(v, sig, 24, Rect2(0, (tall + 2) * U, cells * U, 9 * U), ink, false).horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		tall += 11
	v.size = Vector2(cells, tall) * U
	return v


## 動物幾格高
func _body_rows(who: String) -> int:
	return (Critters.PixelPets.KINDS[who]["rows"] as Array).size()


## 信紙：每行字底下一條淡淡的橫線、右上角貼的小圖和水波印子
func _sheet_img(ph: int, who: String, lines: int, pitch: int) -> Image:
	var img := Image.create(PAPER_W, ph, false, Image.FORMAT_RGBA8)
	_box(img, 0, 0, PAPER_W, ph, Color("#fff6df"))
	_r(img, 1, 1, PAPER_W - 2, 1, Color("#fffdf4"))
	_r(img, PAPER_W - 3, 2, 2, ph - 3, Color("#ecdcb8"))
	for k in lines:
		_r(img, 9, 36 + (k + 1) * pitch - 1, PAPER_W - 18, 1, Color("#eedcb6"))
	var c := Color(String(SEAL[who]))
	var sx := PAPER_W - 32
	_r(img, sx, 6, 26, 28, Color("#ffffff"))
	for i in 13:  # 鋸齒邊
		if i % 2:
			_px(img, sx + i * 2, 6, Color("#cdb98e"))
			_px(img, sx + i * 2, 33, Color("#cdb98e"))
	for i in 14:
		if i % 2:
			_px(img, sx, 6 + i * 2, Color("#cdb98e"))
			_px(img, sx + 25, 6 + i * 2, Color("#cdb98e"))
	_r(img, sx + 2, 8, 22, 24, c.lerp(Color.WHITE, 0.55))
	_r(img, sx + 2, 25, 22, 7, c.lerp(Color.WHITE, 0.3))
	var ink := Color("#a89478")  # 水波印子
	for q in 3:
		for x in 26:
			_px(img, sx - 28 + x, 14 + q * 5 + int([0, 1, 1, 0, -1, -1][x / 2 % 6]), ink)
	return img


## 信封打開的蓋子（在信紙後面）
func _env_back(img: Image, c: Color) -> void:
	var x0 := 8
	var w := W - 16
	var pc := c.lerp(Color("#fff1d6"), 0.6).darkened(0.16)
	for y in 25:
		var inset := int((24 - y) * w * 0.5 / 27.0)
		_r(img, x0 + inset, y, w - inset * 2, 1, INK if y == 0 else pc)
		_r(img, x0 + inset, y, 4, 1, INK)
		_r(img, x0 + w - inset - 4, y, 4, 1, INK)
	_r(img, x0, 24, w, 24, pc.darkened(0.15))


## 信封的口袋（在信紙前面）
func _env_front(img: Image, c: Color) -> void:
	var x0 := 8
	var w := W - 16
	var pc := c.lerp(Color("#fff1d6"), 0.6)
	for x in w:
		var d := mini(x, w - 1 - x)
		var t := mini(12, d * 12 / (w / 2) + 0)
		_r(img, x0 + x, t, 1, 44 - t, pc if d > 1 else pc.darkened(0.12))
		_px(img, x0 + x, t, INK)
		_px(img, x0 + x, t + 1, pc.lightened(0.35))
		var s := 43 - d * 26 / (w / 2)  # 下面兩道摺線
		_px(img, x0 + x, s, pc.darkened(0.2))
		_px(img, x0 + x, s + 1, pc.lightened(0.2))
	_r(img, x0, 0, 1, 44, INK)
	_r(img, x0 + w - 1, 0, 1, 44, INK)
	_r(img, x0, 42, w, 1, pc.darkened(0.2))
	_r(img, x0, 43, w, 1, INK)
	_r(img, x0 + 2, 44, w - 4, 2, Color(0.2, 0.12, 0.05, 0.2))


func _carved(k: int, n: int) -> Control:
	var row := WinCard.reward("coin", "%d／6" % n)
	row.get_child(0).free()
	var cb: Control = load("res://scripts/ui/carved_block.gd").new()
	cb.k = k
	cb.custom_minimum_size = Vector2(56, 56)
	row.add_child(cb)
	row.move_child(cb, 0)
	return row


# ================= 海邊 =================

func _paint_beach(img: Image) -> void:
	var hz := int(H * 0.4)
	var shore := int(H * 0.72)
	_sky(img, 0, hz, Color("#86c8ec"), Color("#fbe9c8"))
	_cloud(img, 28, hz - 30)
	_cloud(img, W - 20, hz - 16)
	for y in range(hz, H):
		for x in W:
			var line := shore + roundi(sin(x * 0.09) * 2.0 + sin(x * 0.21 + 1.0))
			var c: Color
			if y < line:
				var t := float(y - hz) / float(shore - hz) * 4.0
				t = floorf(t) + (1.0 if t - floorf(t) > (BAYER[x % 4 + (y % 4) * 4] + 0.5) / 16.0 else 0.0)
				c = Color("#3f8fc4").lerp(Color("#8fd6dc"), t / 5.0)
			elif y < line + 2:
				c = Color("#ffffff")
			elif y < line + 7:
				c = Color("#d8b884")
			else:
				c = Color("#f0d9a4")
			img.set_pixel(x, y, Look.n(c))
	_r(img, 0, hz, W, 1, Look.n(Color("#bfe6ee")))
	var r := RandomNumberGenerator.new()
	r.seed = 12
	for i in 34:  # 浪花
		var y := r.randi_range(hz + 3, shore - 6)
		_r(img, r.randi_range(0, W - 8), y, 2 + (y - hz) / 9, 1, Look.n(Color("#a9dfe8")))
	for i in 60:  # 沙粒、貝殼
		var p := Vector2i(r.randi_range(1, W - 3), r.randi_range(shore + 11, H - 2))
		_r(img, p.x, p.y, 2, 1, Look.n(Color("#dcc088") if i % 3 else Color("#fdf0cc")))
	for q: Array in [[0.5, 0.8, "#f3a9b4"], [0.62, 0.78, "#fff6e6"]]:
		var s := Vector2i(int(W * float(q[0])), int(H * float(q[1])))
		var c := Color(String(q[2]))
		_r(img, s.x, s.y, 5, 2, Look.n(c))
		_r(img, s.x + 1, s.y - 1, 3, 1, Look.n(c.lightened(0.3)))
		_r(img, s.x + 1, s.y + 2, 3, 1, Look.n(c.darkened(0.25)))


## 斜插在沙裡的空瓶子、旁邊的軟木塞，和看信的主角
func _paint_shore(ci: Control) -> void:
	var px := func(x: int, y: int, w: int, h: int, c: Color) -> void:
		ci.draw_rect(Rect2(Vector2(x, y) * U, Vector2(w, h) * U), c)
	var g := Color("#7cc4b8")
	var x0 := 20
	var y0 := _feet - 46
	for y in 46:  # 每往下兩格往左一格
		var hw := 5 if y < 13 else mini(11, 5 + (y - 13))
		var cx := x0 + 16 - y / 4
		if y < 3:
			hw = 6
		px.call(cx - hw, y0 + y, hw * 2, 1, INK)
		if y == 0:
			continue
		px.call(cx - hw + 1, y0 + y, hw * 2 - 2, 1, g if y != 3 else g.darkened(0.2))
		px.call(cx + hw - 3, y0 + y, 2, 1, g.darkened(0.18))
		if y > 3 and y % 13 != 0:
			px.call(cx - hw + 2, y0 + y, 2 if y > 18 else 1, 1, Color("#dff5ee"))
	for q: Array in [[-6, 0, 38], [-9, 1, 44], [-8, 3, 42]]:  # 堆在瓶底的沙
		px.call(x0 + int(q[0]), _feet - 5 + int(q[1]), int(q[2]), 2, (Color("#e6cb92") if int(q[1]) else Color("#f7e6ba")) * (Color(0.6, 0.64, 0.8) if Look.late() else Color.WHITE))
	px.call(x0 + 38, _feet - 7, 9, 7, INK)
	px.call(x0 + 39, _feet - 6, 7, 5, Color("#c9925a"))
	px.call(x0 + 39, _feet - 6, 7, 1, Color("#e0b27c"))
	px.call(x0 + 41, _feet - 4, 2, 1, Color("#a06c3c"))
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	Critters.person(ci, Vector2(W - 32, _feet) * U, 45.0, _clock, -1.0, false, false, who)


## 泡過水的舊紙：邊緣缺角、有水印
func _old_paper(ph: int) -> Image:
	var img := Image.create(PAPER_W, ph, false, Image.FORMAT_RGBA8)
	var r := RandomNumberGenerator.new()
	r.seed = 5
	var l := 1
	var e := 1
	for y in ph:
		if y % 3 == 0:
			l = clampi(l + r.randi_range(-1, 1), 0, 3)
			e = clampi(e + r.randi_range(-1, 1), 0, 3)
		_r(img, l, y, PAPER_W - l - e, 1, INK)
		_r(img, l + 1, y, PAPER_W - l - e - 2, 1, Color("#f3dfb0"))
		_r(img, l + 1, y, 2, 1, Color("#dcc08a"))
		_r(img, PAPER_W - e - 4, y, 3, 1, Color("#dcc08a"))
	for q: Array in [[20, ph - 10, 9], [PAPER_W - 24, 8, 8]]:  # 水印：一圈深、中間淡
		for y in range(-int(q[2]), int(q[2]) + 1):
			for x in range(-int(q[2]) - 4, int(q[2]) + 5):
				var d := Vector2(x * 0.75, y).length()
				var p := Vector2i(int(q[0]) + x, int(q[1]) + y)
				if d <= int(q[2]) and p.y >= 0 and p.y < ph and p.x > 5 and p.x < PAPER_W - 6:
					img.set_pixelv(p, Color("#e8d09c") if d > int(q[2]) - 1.4 else Color("#efd8a4"))
	return img


## 還捲著的那一截
func _curl(img: Image) -> void:
	var w := img.get_width()
	_box(img, 0, 0, w, 9, Color("#e9cf98"))
	_r(img, 2, 2, w - 4, 1, Color("#fbeec8"))
	_r(img, 1, 6, w - 2, 2, Color("#c8a56a"))
	for x: int in [1, w - 5]:
		_r(img, x, 2, 4, 5, Color("#c8a56a"))
		_r(img, x + 1, 3, 2, 3, INK)
