extends "res://scripts/ui/end_scene.gd"
## 開場動畫（2026-12-31）：第一次玩第 1 關前演一次。背著帳篷走進營地 → 發現小屋旁的方塊 → 方塊飛起來拼成要拆的那張畫。
## 自己往下演，點一下跳到下一段。文字在 onboarding.gd 的 STORY。整個場景放大 1.5 倍，人和小屋才夠大。

const Onboarding = preload("res://scripts/core/onboarding.gd")
const ZOOM := 1.5
const BEATS := [0.0, 2.8, 6.0]  # 每一段開始的時間
const END := 9.4

var _root: Control
var _say_box: Label
var _beat := -1
var _done: Callable
var _foot := 0
var _pile: Array = []   # 每一塊：[顏色圖, 堆在地上的位置, 飛到畫裡的位置]（格）
var _heard := {}
var _now := 0.0       # 照真的時間走，手機掉格也不會演得比較久
var _last := 0


func play(g: Control, rows: Array, done: Callable) -> Control:
	_done = done
	W = ceili(g.size.x / U / ZOOM)
	H = ceili(g.size.y / U / ZOOM)
	var hz := int(H * 0.56)
	_foot = hz + 30
	_root = Control.new()
	_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_root.mouse_filter = Control.MOUSE_FILTER_STOP
	_root.z_index = 60
	g.add_child(_root)
	_root.set_meta("intro", self)
	var world := Control.new()
	world.mouse_filter = Control.MOUSE_FILTER_IGNORE
	world.scale = Vector2(ZOOM, ZOOM)
	_root.add_child(world)
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_paint_view(img, "workshop", hz - 47)
	_far_hills(img, hz)
	_layer(world, img, Vector2.ZERO).texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_heap(rows, hz)
	_alive(world, _paint, 0.05)
	_root.gui_input.connect(func(e: InputEvent) -> void:
		if e is InputEventMouseButton and e.pressed:
			skip())
	_go_beat(0)
	return _root


## 跳到下一段（點畫面、按返回鍵）
func skip() -> void:
	_now = float(BEATS[_beat + 1]) if _beat + 1 < BEATS.size() else END


## 遠處多畫幾座山和高處的雲，「山腳下」才看得出來。先畫在另一張，再只補到原本是天空的地方
func _far_hills(img: Image, hz: int) -> void:
	var sky := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_sky(sky, 0, hz, Color("#86c8ec"), Color("#dcf1f7"))
	var far := sky.duplicate() as Image
	_cloud(sky, 40, hz - 21)  # 原本兩朵低雲會糊在山前面，換掉
	_cloud(sky, W - 26, hz - 17)
	for q: Array in [[0.82, 62, 46], [0.12, 38, 34], [0.5, 48, 42]]:
		_mountain(far, int(W * float(q[0])), hz - int(q[1]), hz, int(q[2]))
	_cloud(far, 22, int(H * 0.13))
	_cloud(far, W - 20, int(H * 0.19))
	for y in hz:
		for x in W:
			if img.get_pixel(x, y) == sky.get_pixel(x, y):
				img.set_pixel(x, y, far.get_pixel(x, y))


## 方塊先疊成一堆（下寬上窄），再算出飛到畫裡的位置
func _heap(rows: Array, hz: int) -> void:
	var tex := {}
	var cols := String(rows[0]).length()
	var left := (W - cols * 8) / 2
	var top := hz - 26 - rows.size() * 8
	var goals := []
	for y in range(rows.size() - 1, -1, -1):
		for x in cols:
			var ch := String(rows[y])[x]
			if APictures.COLORS.has(ch) and ch != ".":
				goals.append([ch, Vector2(left + x * 8, top + y * 8)])
	var row := 0
	var wide := 7
	var k := 0
	for q: Array in goals:
		if not tex.has(q[0]):
			var b := Image.create(8, 8, false, Image.FORMAT_RGBA8)
			PixelUi._block(b, 0, 0, 8, Color(String(APictures.COLORS[q[0]])))
			tex[q[0]] = ImageTexture.create_from_image(b)
		_pile.append([tex[q[0]], Vector2(W - 28 + (k - wide * 0.5) * 7.0, _foot - 8 - row * 7).floor(), q[1]])
		k += 1
		if k >= wide:
			k = 0
			row += 1
			wide = maxi(2, wide - 1)


func _go_beat(i: int) -> void:
	_beat = i
	if is_instance_valid(_say_box):
		_say_box.queue_free()
	var w := W
	W = ceili(_root.size.x / U)
	var had := _root.get_child_count()
	_note(_root, _root.tr(String(Onboarding.STORY[i])), _root.size.y - 90.0)
	_say_box = _root.get_child(had)
	W = w


func _once(key: String, sound: String, pitch := 1.0) -> void:
	if not _heard.has(key):
		_heard[key] = true
		Sfx.play(sound, pitch)


func _paint(ci: Control) -> void:
	var ms := Time.get_ticks_msec()
	if _last > 0:
		_now += minf((ms - _last) / 1000.0, 0.25)  # 切出去再回來，從剛才那裡接著演
	_last = ms
	for i in BEATS.size():
		if _now >= float(BEATS[i]) and i > _beat:
			_go_beat(i)
	if _now >= END:
		_finish()
	var t := _now
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	var fly := t - float(BEATS[2])
	# 方塊：第二段有一塊自己跳兩下，第三段一塊一塊飛上去
	for i in _pile.size():
		var p: Vector2 = _pile[i][1]
		var e := t - float(BEATS[1]) - 0.5
		if fly > 0.0:
			var u := clampf((fly - i * 0.035) / 0.55, 0.0, 1.0)
			u = u * u * (3.0 - 2.0 * u)
			p = p.lerp(_pile[i][2], u) - Vector2(0, sin(u * PI) * 14.0)
		elif i == _pile.size() - 1 and e > 0.0 and e < 1.0:
			var j := fmod(e, 0.5) / 0.5
			p.y -= 28.0 * j * (1.0 - j)
			_once("hop%d" % int(e / 0.5), "button", 1.2 + 0.2 * int(e / 0.5))
		ci.draw_texture_rect(_pile[i][0], Rect2(p.floor() * U, Vector2(8, 8) * U), false)
	if fly > 0.0:
		_once("fly", "star", 1.0)
	if fly > 0.55 + _pile.size() * 0.035:
		_once("made", "star", 1.5)
	# 主角：走進來、嚇一跳、舉手歡呼
	var walk := clampf(t / 2.2, 0.0, 1.0)
	var at := Vector2(lerpf(-14.0, 44.0, walk), _foot) * U
	var joy := fly > 0.5 + _pile.size() * 0.035
	var shock := t - float(BEATS[1]) - 0.7
	var hop := 0
	if shock > 0.0 and shock < 0.3:
		hop = roundi(16.0 * shock / 0.3 * (1.0 - shock / 0.3))
	if joy:
		var j := fmod(fly, 0.6) / 0.45
		hop = roundi(20.0 * j * (1.0 - j)) if j < 1.0 else 0
	_gear(ci, at / U - Vector2(0, hop))
	Critters.person(ci, at, 30.0, t, 1.0, walk < 1.0, false, who, -1.0, "joy" if joy else "", {} if walk < 1.0 else {"arms": 3 if joy else 0, "frame": 1 if hop > 0 else 0, "hop": hop})
	if shock > 0.0 and shock < 1.1:  # 頭上冒出小紙牌
		var o := (at / U).floor() + Vector2(13, -44)
		for q: Array in [[-5, -3, 13, 17, INK], [-6, -2, 15, 15, INK], [-4, 14, 4, 2, INK], [-5, -2, 13, 15, Color("#fff4dc")], [-3, 13, 2, 2, Color("#fff4dc")],
				[0, 0, 3, 7, Color("#d9502e")], [0, 9, 3, 3, Color("#d9502e")]]:
			ci.draw_rect(Rect2((o + Vector2(q[0], q[1])) * U, Vector2(q[2], q[3]) * U), q[4])


## 背上捲起來的帳篷和背包（露在身體左邊）
func _gear(ci: Control, foot: Vector2) -> void:
	var o := foot.floor() + Vector2(-15, -21)
	for q: Array in [[0, 4, 9, 14, INK], [1, 5, 8, 12, Color("#5f8f58")], [1, 5, 1, 12, Color("#86b47a")], [2, 11, 7, 1, Color("#466f42")],
			[-2, -1, 13, 6, INK], [-1, 0, 11, 4, Color("#e58a3c")], [-1, 0, 11, 1, Color("#ffb46a")], [1, 0, 1, 4, Color("#9a5522")], [6, 0, 1, 4, Color("#9a5522")]]:
		ci.draw_rect(Rect2((o + Vector2(q[0], q[1])) * U, Vector2(q[2], q[3]) * U), q[4])


func _finish() -> void:
	if not _done.is_valid():
		return
	var cb := _done
	_done = Callable()
	_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cb.call()
	var tw := _root.create_tween()
	tw.tween_property(_root, "modulate:a", 0.0, 0.3)
	tw.tween_callback(_root.queue_free)
