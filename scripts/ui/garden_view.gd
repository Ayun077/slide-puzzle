extends Control
## 小菜圃的畫面（像素畫，1 格 = 4px）：背景只畫一次，作物、人物、星星每秒重畫 12 次。
## 點一塊地會送出 plot_tapped；長高、收成、播種的小動畫由 play_* 開始。

signal plot_tapped(i: int)

const Garden = preload("res://scripts/core/garden.gd")
const PixelOutdoor = preload("res://scripts/ui/pixel_outdoor.gd")
const PixelPerson = preload("res://scripts/ui/pixel_person.gd")
const PixelItems = preload("res://scripts/ui/pixel_items.gd")
const Critters = preload("res://scripts/ui/critters.gd")
const Art = preload("res://scripts/ui/garden_art.gd")
const PS = preload("res://scripts/ui/pixel_sprites.gd")
const Wood = preload("res://scripts/ui/pixel_woodcraft.gd")

const U := 4
const BED_W := 44
const BED_H := 21
const INK := Color("#3a2414")

var plots: Array = []
var season := "spring"
var snowy := false
var look := {}
var selected := -1
var _t := 0.0
var _frame := -1
var _bg: ImageTexture
var _gw := 0
var _gh := 0
var _grow_at := -9.0      # 剛長高的時間
var _grown: Array = []    # 哪幾塊剛長高
var _sow_at := -9.0
var _sow_i := -1
var _fly: Array = []      # 收成飛起來的作物 [{id, from, t}]


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	clip_contents = true
	mouse_filter = Control.MOUSE_FILTER_PASS
	resized.connect(_rebuild)
	_rebuild.call_deferred()


func _process(delta: float) -> void:
	_t += delta
	var f := int(_t * 12.0)
	if f != _frame:
		_frame = f
		queue_redraw()


func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		for i in Garden.PLOTS:
			var r := Rect2(bed(i).grow(2))
			r.position.y -= 20
			r.size.y += 26
			if r.has_point(e.position / U):
				plot_tapped.emit(i)
				accept_event()
				return


func bed(i: int) -> Rect2i:
	var gap := (_gw - BED_W * Garden.PLOTS) / (Garden.PLOTS + 1)
	return Rect2i(gap + i * (BED_W + gap), _gh - 33, BED_W, BED_H)


func play_grow(which: Array) -> void:
	_grown = which
	_grow_at = _t


func play_sow(i: int) -> void:
	_sow_i = i
	_sow_at = _t


func play_harvest(i: int, id: String) -> void:
	for x: int in _xs(i):
		_fly.append({"id": id, "x": x, "y": bed(i).position.y + 4, "t": _t + absf(x - bed(i).get_center().x) * 0.008})


## 一塊地種三株：三個腳底的 x
func _xs(i: int) -> Array:
	var b := bed(i)
	return [b.position.x + 8, b.position.x + 22, b.position.x + 36]


# ---------- 背景 ----------

const PALS := {
	"spring": {"top": "#7fb5e0", "bottom": "#fde4b8", "hill1": "#a8c98a", "hill2": "#8dbb72", "pine": "#6f9e62", "grass": "#8cc46a", "grass2": "#82ba60", "tuft": "#5f9e48"},
	"summer": {"top": "#5fb0ea", "bottom": "#dff4ff", "hill1": "#8fcf6e", "hill2": "#72b858", "pine": "#4f9444", "grass": "#7cc45c", "grass2": "#72b852", "tuft": "#4f9440"},
	"autumn": {"top": "#8fbfe0", "bottom": "#fbe0b0", "hill1": "#d9a35a", "hill2": "#c98a45", "pine": "#a3683a", "grass": "#b8b45a", "grass2": "#aaa650", "tuft": "#8c8a3c"},
	"winter": {"top": "#9fc0e0", "bottom": "#eef4fa", "hill1": "#dfe8f0", "hill2": "#eef3f8", "pine": "#5f8a6a", "grass": "#f2f6fa", "grass2": "#e6edf4", "tuft": "#c9d6e4"},
}


func _rebuild() -> void:
	if size.x < U * 8 or size.y < U * 8:
		return
	_gw = ceili(size.x / U)
	_gh = ceili(size.y / U)
	var img := Image.create(_gw, _gh, false, Image.FORMAT_RGBA8)
	var pal := {}
	for k in PALS[season]:
		pal[k] = Color(String(PALS[season][k]))
	var p := PixelOutdoor.new()
	p.img = img
	p.w = _gw
	p.h = _gh
	p.hz = int(_gh * 0.4)
	p.anchors = {}
	p.lights = []
	p.o = {"pal": pal, "season": season, "snowy": season == "winter", "look": "autumn_s" if season == "autumn" else ""}
	p._sky(pal["top"], pal["bottom"])
	p._sun(int(_gw * 0.8), int(_gh * 0.14), 6)
	PS.blit(img, "cloud", int(_gw * 0.12), int(_gh * 0.08))
	PS.blit(img, "cloud", int(_gw * 0.5), int(_gh * 0.04), true)
	p._hills(pal)
	p._ground(pal)
	p._fence(0, _gw, p.hz + 9)
	PS.put(img, "scarecrow", int(_gw * 0.86), p.hz + 23, false, INK)
	Wood.sprite(img, Art.BARREL, int(_gw * 0.05), p.hz + 7, true)
	Wood.sprite(img, Art.CAN, int(_gw * 0.05) + 14, p.hz + 14, true)
	for i in Garden.PLOTS:
		_paint_bed(img, bed(i), i, pal["tuft"])
	_bg = ImageTexture.create_from_image(img)
	queue_redraw()


## 一塊地：木板圍起來、翻過的土有三道土堆
func _paint_bed(img: Image, b: Rect2i, s: int, tuft: Color) -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 70 + s
	img.fill_rect(b.grow(3), INK)
	img.fill_rect(b.grow(2), Wood.BARK)
	for x in range(b.position.x - 2, b.end.x + 2):  # 前後兩片木板
		img.set_pixel(x, b.position.y - 2, Wood.BARK_L)
		img.set_pixel(x, b.end.y, Wood.BARK_L if (x * 5) % 11 > 1 else Wood.BARK)
		for y in range(b.end.y + 1, b.end.y + 4):
			img.set_pixel(x, y, Wood.BARK_D if (x * 3 + y * 7) % 13 < 3 else Wood.BARK)
		img.set_pixel(x, b.end.y + 4, INK)
	for y in range(b.position.y, b.end.y):
		for x in range(b.position.x, b.end.x):
			var row := (y - b.position.y) % 7
			var c := Color("#7a5236")
			if row == 0:
				c = Color("#94684a")
			elif row >= 5:
				c = Color("#5e3d27")
			if r.randf() < 0.07:
				c = c.lightened(0.14) if row < 5 else c.darkened(0.15)
			if y == b.position.y:
				c = Color("#4a2f1e")
			img.set_pixel(x, y, c)
	for cx: int in [b.position.x - 2, b.end.x - 1]:  # 四角的木樁
		for y in range(b.end.y - 2, b.end.y + 5):
			for dx in 3:
				img.set_pixel(cx + dx, y, Wood.CUT if y == b.end.y - 2 else [Wood.BARK_L, Wood.FACE_D, Wood.BARK_D][dx])
	Wood.grass(img, b.position.x - 5, b.end.y + 6, 5, tuft, s)
	Wood.grass(img, b.end.x + 1, b.end.y + 6, 5, tuft, s + 5)


# ---------- 會動的 ----------

func _rc(x: float, y: float, w: float, h: float, c: Color) -> void:
	draw_rect(Rect2(floorf(x) * U, floorf(y) * U, w * U, h * U), c)


func _draw() -> void:
	if _bg == null:
		return
	draw_texture_rect(_bg, Rect2(0, 0, _gw * U, _gh * U), false)
	var fp := PixelPerson.force_px
	PixelPerson.force_px = U
	Critters.person(self, Vector2(_gw * 0.36 * U, (int(_gh * 0.4) + 24) * U), 40.0, _t, 1.0, false, _t - _grow_at < 2.0, look)
	PixelPerson.force_px = fp
	for i in plots.size():
		_draw_plot(i)
	_draw_fly()


func _draw_plot(i: int) -> void:
	var p: Dictionary = plots[i]
	var b := bed(i)
	var crop := String(p.get("crop", ""))
	if crop == "":
		if i == selected:  # 選到的空地：四個角一閃一閃，上面一支小工具
			var c := Color("#fff3b0") if int(_t * 3.0) % 2 == 0 else Color("#f5c84c")
			for sx: int in [0, 1]:
				for sy: int in [0, 1]:
					var x := b.position.x + sx * (b.size.x - 1)
					var y := b.position.y + 1 + sy * (b.size.y - 2)
					_rc(x - sx * 5, y, 6, 1, c)
					_rc(x, y - sy * 4, 1, 5, c)
			_blit(Art.texture("trowel"), b.get_center().x, b.position.y + 16 + int(round(sin(_t * 3.0))))
		return
	var stage := Garden.look(p)
	var since := _t - _grow_at
	var hop := 0
	if i in _grown and since < 0.6:
		hop = int(sin(since / 0.6 * PI) * 3.0)
	var tex: ImageTexture = Art.plant(crop, stage)
	var foot := b.position.y + 14
	for k in 3:
		var x: int = _xs(i)[k]
		var sway := 1 if stage >= 2 and int(_t * 1.5 + x * 0.13) % 4 == 0 else 0
		_plant(tex, x, foot + (k % 2) * 2 - hop, sway)
	if i == _sow_i and _t - _sow_at < 0.5:  # 種子掉進土裡
		var q := (_t - _sow_at) / 0.5
		for k in 6:
			_rc(b.position.x + 5 + k * 7, foot - 14 + q * 12.0 + k % 3, 1, 1, Color("#f3dfae"))
	if stage == 3:
		for k in 3:
			var ph := fmod(_t * 0.7 + k * 0.37 + i * 0.2, 1.0)
			if ph < 0.45:
				_spark(_xs(i)[k] + [-5, 4, 0][k], foot - 17 + k * 3, ph / 0.45)
	elif i in _grown and since < 1.2:
		for k in 5:
			_rc(b.position.x + 5 + k * 9, foot - 8 - since * 10.0 - k % 2 * 3, 1, 2, Color(0.75, 0.95, 0.5, 1.0 - since / 1.2))
	_draw_tag(b, p)


## 作物整株：上半截跟著風歪一格，腳不動
func _plant(tex: ImageTexture, cx: int, foot: int, sway: int) -> void:
	var s := tex.get_size()
	var top := int(s.y * 0.5)
	var x := cx - int(s.x / 2.0)
	draw_texture_rect_region(tex, Rect2((x + sway) * U, (foot - s.y) * U, s.x * U, top * U), Rect2(0, 0, s.x, top))
	draw_texture_rect_region(tex, Rect2(x * U, (foot - s.y + top) * U, s.x * U, (s.y - top) * U), Rect2(0, top, s.x, s.y - top))


func _blit(tex: ImageTexture, cx: int, foot: int) -> void:
	var s := tex.get_size()
	draw_texture_rect(tex, Rect2((cx - int(s.x / 2.0)) * U, (foot - s.y) * U, s.x * U, s.y * U), false)


func _spark(x: int, y: int, q: float) -> void:
	var c := Color("#fff6c0", 1.0 - absf(q - 0.5) * 1.4)
	_rc(x, y - 1, 1, 3, c)
	_rc(x - 1, y, 3, 1, c)


## 插在前面的小木牌：幾格 = 要過幾關，亮的 = 已經過了幾關；熟了整排變金色
func _draw_tag(b: Rect2i, p: Dictionary) -> void:
	var need := int(Garden.find(String(p["crop"]))["need"])
	var got := mini(int(p["grow"]), need)
	var w := need * 5 + 3
	var x := b.get_center().x - w / 2
	var y := b.end.y - 1
	_rc(x - 1, y - 1, w + 2, 9, INK)
	_rc(x, y, w, 7, Wood.FACE)
	_rc(x, y, w, 1, Wood.FACE_L)
	_rc(x, y + 6, w, 1, Wood.FACE_D)
	for k in need:
		_rc(x + 2 + k * 5, y + 2, 4, 3, INK)
		var c := Color("#c9a273")
		if k < got:
			c = Color("#f5c84c") if got >= need else Color("#6fc04f")
		_rc(x + 2 + k * 5, y + 2, 4, 3, c)
		_rc(x + 2 + k * 5, y + 4, 4, 1, c.darkened(0.2))


func _draw_fly() -> void:
	var keep: Array = []
	for f: Dictionary in _fly:
		var q := (_t - float(f["t"])) / 0.9
		if q < 1.0:
			keep.append(f)
		if q < 0.0 or q >= 1.0:
			continue
		var tex: ImageTexture = PixelItems.texture(String(f["id"]), false)
		var y := float(f["y"]) - sin(minf(q * 1.3, 1.0) * PI * 0.5) * 26.0
		draw_texture_rect(tex, Rect2((int(f["x"]) - 9) * U, (int(y) - 9) * U, 18 * U, 18 * U), false, Color(1, 1, 1, clampf((1.0 - q) * 3.0, 0.0, 1.0)))
	_fly = keep
