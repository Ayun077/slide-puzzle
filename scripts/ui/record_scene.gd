extends "res://scripts/ui/end_scene.gd"
## 拿到新唱片（2026-12-31，原本是一張說明視窗）：唱片從封套滑出來，飛到留聲機上開始播，主角和小動物跟著跳。
## 播的是這張唱片的試聽，收掉就停；按「就放這首」才真的換上。留聲機和音樂盒頁是同一台。場景放大 1.5 倍。

const ZOOM := 1.5
const SLIDE_AT := 0.9    # 唱片開始滑出封套
const FLY_AT := 1.4
const LAND_AT := 2.1   # 放上唱盤，音樂開始
const NOTE := ["...XX", "...XX", "...X.", "...X.", ".XXX.", "XXXX.", ".XX.."]

var _z := 0             # 桌面（格）
var _cx := 0
var _col: Color
var _id := ""
var _pal := ""
var _cover: ImageTexture
var _now := 0.0
var _last := 0
var _played := false


func make(menu: Control, id: String, use: Callable, close: Callable) -> Control:
	_id = id
	_col = Color(String(Records.find(id)["col"]))
	var root := _stage(menu)
	root.z_index = 40
	root.set_meta("record", id)
	var full := Vector2i(W, H)
	W = ceili(W / ZOOM)
	H = ceili(H / ZOOM)
	_cx = W / 2
	_z = int(H * 0.548)
	_pal = _friend("")
	var world := Control.new()
	world.mouse_filter = Control.MOUSE_FILTER_IGNORE
	world.scale = Vector2(ZOOM, ZOOM)
	root.add_child(world)
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_room(img)
	_layer(world, img, Vector2.ZERO)
	_cover = ImageTexture.create_from_image(_sleeve())
	_alive(world, _paint, 0.05)
	W = full.x
	H = full.y
	_title_board(root, root.tr("拿到新唱片！"))
	var k := U * ZOOM
	_say(root, root.tr(String(Records.find(id)["name"])), 34, Rect2((_cx - 31) * k, (_z + 5) * k, 62 * k, 14 * k), INK, false)
	var low := menu.size.y - Ui.safe_insets(menu).y - 216.0
	_note(root, root.tr("在音樂盒隨時可以換。"), low - 12.0)
	var keys := _keys([[root.tr("就放這首"), use, Ui.ACCENT], [root.tr("收起來"), close]])
	keys.position = Vector2((menu.size.x - 540.0) * 0.5, low)
	root.add_child(keys)
	root.tree_exiting.connect(func() -> void:
		if Sfx.preview_rec == id:
			Sfx.stop_preview())
	root.set_meta("scene", self)
	return root


## 小木屋裡：原木牆、木地板、放留聲機的桌子
func _room(img: Image) -> void:
	var fl := _z + 16
	for y in fl:
		var k := y % 15
		_r(img, 0, y, W, 1, Color("#c08a56") if k > 2 and k < 12 else (Color("#d8a670") if k <= 2 else (Color("#9a683c") if k < 14 else Color("#6e4529"))))
	_r(img, 0, fl - 3, W, 3, Color("#6e4529"))
	_r(img, 0, fl, W, H - fl, Color("#a8744a"))
	for y in range(fl + 8, H, 9):
		_r(img, 0, y, W, 1, Color("#8b5c38"))
		for x in range((y * 7) % 31, W, 37):
			_r(img, x, y - 8, 1, 8, Color("#8b5c38"))
	for y in range(-7, 8):  # 圓地毯
		var hw := int(sqrt(1.0 - pow(y / 7.6, 2.0)) * 54.0)
		for q: Array in [[0, Color("#8a3f36")], [2, Color("#d9634f")], [10, Color("#f2d9a0")], [14, Color("#d9634f")]]:
			var w := hw - int(q[0])
			if w > 0 and absi(y) < 8 - int(q[0]) / 3:
				_r(img, _cx - w, _z + 43 + y, w * 2, 1, q[1])
	for x: int in [_cx - 40, _cx + 34]:  # 桌腳
		_box(img, x, _z + 18, 6, 18, Color("#8a5a34"))
	_r(img, _cx - 40, _z + 37, 80, 2, Color("#7a4f30"))
	_box(img, _cx - 46, _z - 1, 92, 6, Color("#e0ad74"))
	_r(img, _cx - 45, _z, 90, 1, Color("#f5cf9d"))
	_box(img, _cx - 42, _z + 5, 84, 14, Color("#a8703f"))
	_box(img, _cx - 32, _z + 6, 64, 12, Color("#fff1d6"))  # 曲名牌
	gramophone(img, _cx - 30, _z + 1)
	_box(img, _cx + 24, _z - 20, 4, 8, Color("#b8842c"))  # 喇叭的管子接到箱子上
	for y in range(-4, 5):  # 還沒放唱片的唱盤
		var hw := int(sqrt(1.0 - pow(y / 4.6, 2.0)) * 21.0)
		_r(img, _cx - hw - 1, _z - 17 + y, hw * 2 + 2, 1, INK)
		if absi(y) < 4:
			_r(img, _cx - hw, _z - 17 + y, hw * 2, 1, Color("#9aa0ac") if y < 2 else Color("#737a88"))
	_r(img, _cx - 1, _z - 19, 2, 3, INK)


## 封套：唱片自己的顏色，中間一個音符
func _sleeve() -> Image:
	var g := Image.create(38, 38, false, Image.FORMAT_RGBA8)
	_r(g, 0, 0, 38, 38, INK)
	_r(g, 1, 1, 36, 36, _col)
	_r(g, 1, 1, 36, 2, _col.lightened(0.35))
	_r(g, 1, 1, 2, 36, _col.lightened(0.35))
	_r(g, 1, 35, 36, 2, _col.darkened(0.25))
	_r(g, 35, 3, 2, 34, _col.darkened(0.25))
	for k in 3:
		_r(g, 3, 27 + k * 3, 32, 1, _col.darkened(0.14))
	PixelUi._disc(g, 18.5, 17.5, 13.0, _col.darkened(0.3))
	PixelUi._disc(g, 18.5, 17.5, 12.0, Color("#fff6e0"))
	for y in NOTE.size():
		for x in 5:
			if NOTE[y][x] == "X":
				_r(g, 11 + x * 2 + 2, 10 + y * 2, 2, 2, INK)
	return g


func _dot(ci: Control, x: float, y: float, w: float, h: float, c: Color) -> void:
	ci.draw_rect(Rect2(roundf(x) * U, roundf(y) * U, roundf(w) * U, roundf(h) * U), c)


## 唱片：ry 比 rx 小就是躺平的樣子；反光跟著轉
func _vinyl(ci: Control, at: Vector2, rx: float, ry: float, turn: float) -> void:
	var at2 := at.round()
	var n := roundi(ry)
	for y in range(-n, n + 1):
		var hw := roundi(sqrt(maxf(0.0, 1.0 - pow(y / (ry + 0.6), 2.0))) * rx)
		_dot(ci, at2.x - hw - 1, at2.y + y, hw * 2 + 2, 1, INK)
		if absi(y) < n:
			_dot(ci, at2.x - hw, at2.y + y, hw * 2, 1, Color("#33333f"))
	for s in 2:
		var a := turn + s * PI
		for q in range(int(rx * 0.45), int(rx * 0.9), 2):
			_dot(ci, at2.x + cos(a) * q, at2.y + sin(a) * q * ry / rx, 2, 1, Color("#6a6a7c"))
	var m := maxi(2, roundi(ry * 0.36))
	for y in range(-m, m + 1):
		var hw := roundi(sqrt(maxf(0.0, 1.0 - pow(y / (m + 0.6), 2.0))) * rx * 0.36)
		_dot(ci, at2.x - hw, at2.y + y, hw * 2, 1, _col)
	_dot(ci, at2.x - 1, at2.y - 1, 2, 2, INK)


func _paint(ci: Control) -> void:
	var ms := Time.get_ticks_msec()
	if _last > 0:
		_now += minf((ms - _last) / 1000.0, 0.25)
	_last = ms
	var t := _now
	var plate := Vector2(_cx, _z - 18)
	var home := Vector2(_cx, _z - 71)
	var drop := clampf(t / 0.35, 0.0, 1.0)  # 封套從上面掉到位置，彈一下
	var cov := home - Vector2(0, roundf((1.0 - drop) * 60.0) + (2.0 if t > 0.35 and t < 0.45 else 0.0))
	if t >= LAND_AT:
		if not _played:
			_played = true
			Sfx.preview_record(_id)
		_vinyl(ci, plate, 24.0, 5.0, t * 3.0)
	elif t > SLIDE_AT and t < FLY_AT:  # 從封套右邊滑出來
		var u := (t - SLIDE_AT) / (FLY_AT - SLIDE_AT)
		_vinyl(ci, cov + Vector2(28.0 * u * (2.0 - u), 0), 16.0, 16.0, t * 4.0)
	ci.draw_texture_rect(_cover, Rect2((cov - Vector2(19, 19)) * U, Vector2(38, 38) * U), false)
	if t >= FLY_AT and t < LAND_AT:  # 飛下來，邊飛邊躺平
		var u := (t - FLY_AT) / (LAND_AT - FLY_AT)
		var e := u * u * (3.0 - 2.0 * u)
		_vinyl(ci, (home + Vector2(28, 0)).lerp(plate, e) + Vector2(14.0 * sin(u * PI), 0), lerpf(16.0, 24.0, e), lerpf(16.0, 5.0, e), t * 4.0)
	# 主角和小動物：先看著，音樂一出來就左右搖
	var on := t > LAND_AT + 0.3 and not Sfx.preview_loading
	var beat := int(t / 0.45)
	var up := 2 if on and fmod(t, 0.45) < 0.2 else 0
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	Critters.person(ci, Vector2(_cx + 40, _z + 45) * U, 30.0, t, -1.0, false, false, who, -1.0, "joy" if on else "", {"arms": (1 + beat % 2) if on else 0, "frame": 1 if up > 0 else 0, "hop": up})
	Critters.draw_extra(ci, _pal, Vector2(_cx - 40, _z + 45) * U, 34.0, t, 1.0, false, 2 - up if on else 0)
	if on:  # 音符從喇叭口飄出來
		for k in 4:
			var ph := fmod((t - LAND_AT) * 0.4 + k * 0.25, 1.0)
			if (t - LAND_AT) * 0.4 + k * 0.25 < 1.0 and k > 0:
				continue
			var at := Vector2(_cx - 12 - ph * 36.0 + sin(ph * 9.0 + k) * 3.0, _z - 40 - ph * 46.0).round()
			for q: Array in [[Vector2(1, 1), INK], [Vector2.ZERO, _col.lightened(0.25) if k % 2 else Color("#fff6e0")]]:
				for y in NOTE.size():
					for x in 5:
						if NOTE[y][x] == "X":
							ci.draw_rect(Rect2((at + q[0] + Vector2(x, y)) * U, Vector2(U, U)), q[1])
