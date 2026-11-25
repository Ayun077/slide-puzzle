extends Control
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 一排星星（程式繪製）：拿到的是金色實心＋描邊＋亮點，沒拿到的是淡色空心。
## animate() 讓星星一顆顆彈出來並播放上升音階（結算畫面用）。

const GOLD := Color("#f5c33b")
const GOLD_EDGE := Color("#c98a1a")
const EMPTY := Color("#f6eddc")
const EMPTY_EDGE := Color("#cdb48c")

var total := 3
var got := 0
var star_size := 40.0
var gap := 8.0
var _scale: Array = [1.0, 1.0, 1.0]  # 每顆星目前的縮放（動畫用）


static func make(n_got: int, size_px: float, n_total: int = 3) -> Control:
	var s = load("res://scripts/ui/star_row.gd").new()
	s.got = n_got
	s.total = n_total
	s.star_size = size_px
	s.gap = size_px * 0.18
	s._scale = []
	for k in n_total:
		s._scale.append(1.0)
	s.custom_minimum_size = Vector2(n_total * size_px + (n_total - 1) * s.gap, size_px)
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return s


## 拿到的星星依序從 0 彈到 1.25 再回 1，每顆配一個上升的音，最後再一個高音收尾（共四聲）
func animate(delay: float = 0.5) -> void:
	for k in got:
		_scale[k] = 0.0
	queue_redraw()
	for k in got:
		var tw := create_tween()
		tw.tween_interval(delay + k * 0.28)
		tw.tween_callback(Sfx.play.bind("star", [1.0, 1.25, 1.5][k % 3]))
		tw.tween_method(_set_scale.bind(k), 0.0, 1.25, 0.14).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		tw.tween_method(_set_scale.bind(k), 1.25, 1.0, 0.12)
	# 2026-11-23 開發者要求完成音效四聲：星星的 Do、Mi、Sol 之後再補一個高八度的 Do 收尾
	if got > 0:
		var fin := create_tween()
		fin.tween_interval(delay + got * 0.28 + 0.06)
		fin.tween_callback(Sfx.play.bind("star", 2.0))


func _set_scale(v: float, k: int) -> void:
	_scale[k] = v
	queue_redraw()


func _draw() -> void:
	var w := total * star_size + (total - 1) * gap
	var x0 := (size.x - w) * 0.5
	var r := star_size * 0.5
	var PixelUi = load("res://scripts/ui/pixel_ui.gd")
	if PixelUi.on():
		_draw_pixel(PixelUi, x0)
		return
	for k in total:
		var c := Vector2(x0 + k * (star_size + gap) + r, size.y * 0.5)
		if k < got:
			var s: float = _scale[k]
			if s <= 0.01:
				_star(c, r * 0.92, EMPTY_EDGE)
				_star(c, r * 0.92 * 0.74, EMPTY)
				continue
			_star(c, r * s, GOLD_EDGE)
			_star(c, r * s * 0.78, GOLD)
			draw_circle(c + Vector2(-r * 0.18, -r * 0.2) * s, r * 0.13 * s, Color(1, 1, 1, 0.75), true, -1.0, false)
		else:
			_star(c, r * 0.92, EMPTY_EDGE)
			_star(c, r * 0.92 * 0.74, EMPTY)


func _star(c: Vector2, r: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for k in 10:
		var a := -PI / 2 + k * PI / 5
		pts.append(c + Vector2(cos(a), sin(a)) * (r if k % 2 == 0 else r * 0.48))
	AADraw.poly(self,pts, col)


## 像素模式：像素星星圖示（整數倍放大），沒拿到的換成淡色；彈出動畫時照比例縮放
func _draw_pixel(PixelUi, x0: float) -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var full: Texture2D = PixelUi.icon("star")
	var empty: Texture2D = PixelUi.icon_tinted("star", EMPTY, EMPTY_EDGE)
	var base := maxf(16.0, roundf(star_size / 16.0) * 16.0)
	for k in total:
		var c := Vector2(x0 + k * (star_size + gap) + star_size * 0.5, size.y * 0.5)
		var s: float = _scale[k] if k < got else 1.0
		var tex := full if (k < got and s > 0.01) else empty
		var sz := base * (s if (k < got and s > 0.01) else 1.0)
		draw_texture_rect(tex, Rect2((c - Vector2(sz, sz) * 0.5).floor(), Vector2(sz, sz).floor()), false)
