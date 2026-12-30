extends Control
## 特效層（程式繪製的像素粒子）：三消爆開、方塊滑出揚起小粉塵、過關撒彩帶
## 粒子只用一般亂數做視覺效果，不影響遊戲邏輯（遊戲邏輯一律用帶種子的 RNG）。

var _parts: Array = []  # [pos, vel, life, max_life, color, size, rot, vrot, gravity]
var _rng := RandomNumberGenerator.new()


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)  # 只設錨點的話大小會停在 0，彩帶全擠在左上角（2026-12-27）
	_rng.randomize()


## 一團粒子往四周爆開
func burst(at: Vector2, color: Color, n: int = 14, speed: float = 420.0) -> void:
	for k in n:
		var a := _rng.randf() * TAU
		var v := Vector2(cos(a), sin(a)) * _rng.randf_range(speed * 0.35, speed)
		var c := color.lightened(_rng.randf_range(0.0, 0.35))
		_parts.append([at, v, 0.0, _rng.randf_range(0.35, 0.7), c, _rng.randf_range(7.0, 13.0), _rng.randf() * TAU, _rng.randf_range(-8.0, 8.0), 900.0])


## 小粉塵：往指定方向的反方向噴一點
func puff(at: Vector2, dir: Vector2, color: Color, n: int = 6) -> void:
	for k in n:
		var v := (-dir * _rng.randf_range(60.0, 160.0)) + Vector2(_rng.randf_range(-70, 70), _rng.randf_range(-70, 70))
		_parts.append([at, v, 0.0, _rng.randf_range(0.25, 0.45), Color(color.lightened(0.4), 0.8), _rng.randf_range(4.0, 7.0), 0.0, 0.0, 0.0])


## 過關彩帶：從畫面上方灑下
func confetti(n: int = 90) -> void:
	var cols := [Color("#e8735a"), Color("#f5c84c"), Color("#4fa89b"), Color("#8e7cc3"), Color("#6baed6"), Color("#8dbf5a"), Color("#e89ab8")]
	for k in n:
		var p := Vector2(_rng.randf() * size.x, _rng.randf_range(-size.y * 0.25, -10.0))
		var v := Vector2(_rng.randf_range(-90, 90), _rng.randf_range(120, 320))
		_parts.append([p, v, 0.0, _rng.randf_range(2.2, 3.4), cols[_rng.randi_range(0, cols.size() - 1)], _rng.randf_range(10.0, 18.0), _rng.randf() * TAU, _rng.randf_range(-6.0, 6.0), 160.0])


func _process(delta: float) -> void:
	if _parts.is_empty():
		return
	var alive := []
	for p in _parts:
		p[2] += delta
		if p[2] >= p[3]:
			continue
		p[1].y += p[8] * delta
		p[1] *= 0.985 if p[8] > 0 else 0.93
		p[0] += p[1] * delta
		p[6] += p[7] * delta
		alive.append(p)
	_parts = alive
	queue_redraw()


func _draw() -> void:
	for p in _parts:
		var t: float = p[2] / p[3]
		var c: Color = p[4]
		c.a *= clampf(1.0 - t * t, 0.0, 1.0)
		var s: float = p[5] * (1.0 - t * 0.4)
		if p[8] < 500.0 and p[8] > 0.0 and load("res://scripts/ui/pixel_ui.gd").on():  # 像素風的彩帶：對齊格子、不斜著轉，翻面時變扁
			c.a = 1.0 if t < 0.8 else 0.5
			draw_rect(Rect2((Vector2(p[0]) / 4.0).floor() * 4.0, Vector2(12, 12 if sin(p[6]) > 0.3 else (8 if sin(p[6]) > -0.4 else 4))), c)
			continue
		draw_set_transform(p[0], p[6], Vector2(1.0, 0.6 if p[8] < 500.0 and p[8] > 0.0 else 1.0))
		draw_rect(Rect2(Vector2(-s, -s) * 0.5, Vector2(s, s)), c)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
