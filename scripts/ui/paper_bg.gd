extends Control
## 紙張背景：奶油底色＋固定種子的細小纖維點（程式繪製）

const Ui = preload("res://scripts/ui/ui.gd")


func _ready() -> void:
	resized.connect(queue_redraw)


func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), Ui.BG)
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261122
	var n := int(size.x * size.y / 900.0)
	for k in n:
		var p := Vector2(rng.randf() * size.x, rng.randf() * size.y)
		var c := Color(0.55, 0.4, 0.2, rng.randf_range(0.03, 0.08)) if rng.randf() < 0.7 else Color(1, 1, 1, rng.randf_range(0.15, 0.3))
		draw_rect(Rect2(p, Vector2(rng.randf_range(1.0, 3.0), rng.randf_range(1.0, 2.0))), c)
