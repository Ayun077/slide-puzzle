extends Control
## 關卡裡的連擊營火（2026-12-13 開發者：「露營元素偏少」）：平常小小的火，連擊越高火越大、火星越多，過關時火最大、失敗時熄火冒煙。
## 只有畫面效果，不影響規則。火焰的畫法（draw_flame）屋外營地的營火也用。

const PS = preload("res://scripts/ui/pixel_sprites.gd")
const INK := Color("#3a2414")
const U := 4               # 一格像素 = 4px
const MAX_LV := 5

var _lv := 1.0             # 目前的火勢（慢慢追上 _goal）
var _goal := 1.0
var _t := 0.0
var _burst := 0.0          # 剛升級時多噴一陣火星
var _frame := -1


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


## 火勢等級：沒有連擊 1、連擊 ×1 起一級一級往上、過關 5、失敗 0
static func level_of(streak: int, won: bool, lost: bool) -> int:
	if won:
		return MAX_LV
	if lost:
		return 0
	return clampi(1 + streak, 1, MAX_LV)


func set_state(streak: int, won: bool, lost: bool) -> void:
	var g := float(level_of(streak, won, lost))
	if g > _goal:
		_burst = 1.0
	_goal = g


func _process(delta: float) -> void:
	_t += delta
	_lv = move_toward(_lv, _goal, delta * 5.0)
	_burst = maxf(0.0, _burst - delta * 1.4)
	var f := int(_t * 12.0)  # 一秒 12 格就夠，不用每幀重畫
	if f != _frame:
		_frame = f
		queue_redraw()


func _draw() -> void:
	var sz := PS.size_of("firepit")
	var gx := int(size.x / U) >> 1
	var base := int(size.y / U) - 1
	PS.draw(self, "firepit", Vector2((gx - (sz.x >> 1)) * U, (base - sz.y) * U), U, false, {}, INK)
	var foot := Vector2i(gx, base - 3)
	if _lv < 0.5:  # 熄了：兩縷煙
		for k in 4:
			var ph := fmod(_t * 0.5 + k * 0.25, 1.0)
			draw_rect(Rect2((foot.x - 1 + roundi(sin(ph * 6.0 + k) * 1.5)) * U, (foot.y - 2 - int(ph * 13.0)) * U, U * 2, U), Color(0.55, 0.52, 0.5, 0.6 * (1.0 - ph)))
		return
	draw_flame(self, foot, U, _t, 2 + roundi(_lv * 0.9), 4 + roundi(_lv * 2.4))
	var n := int(_lv) - 1 + int(_burst * 6.0)
	for k in n:  # 火星往上飄
		var ph := fmod(_t * (0.8 + k * 0.07) + k * 0.37, 1.0)
		var x := foot.x + roundi(sin(k * 2.4 + ph * 4.0) * (3.0 + ph * 4.0))
		draw_rect(Rect2(x * U, (foot.y - 4 - int(ph * 15.0)) * U, U, U), Color(1.0, 0.75, 0.3, 1.0 - ph))


## 一叢像素火焰：foot = 火焰底部中間（格），half = 半寬、tall = 高（格）。外紅、中橘、內黃，頂端左右搖
static func draw_flame(ci: CanvasItem, foot: Vector2i, px: float, t: float, half: int, tall: int) -> void:
	var k := floorf(t * 9.0)
	for dx in range(-half, half + 1):
		var edge := 1.0 - pow(absf(dx) / float(half + 1), 1.5)
		var flick := 0.78 + 0.22 * sin(k * 1.7 + dx * 2.1) * cos(k * 0.9 + dx)
		var hh := maxi(1, roundi(tall * edge * flick))
		for i in hh:
			var f := (1.0 - float(i) / float(hh)) * edge
			var c := Color("#e5484d")
			if f > 0.62:
				c = Color("#ffe27a")
			elif f > 0.34:
				c = Color("#f5a03a")
			ci.draw_rect(Rect2((foot.x + dx) * px, (foot.y - i) * px, px, px), c)
