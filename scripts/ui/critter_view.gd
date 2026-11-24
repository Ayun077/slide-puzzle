extends Control
const PixelFx = preload("res://scripts/ui/pixel_fx.gd")
## 動物頭像（訪客卡片、信件）：會眨眼、晃尾巴

const Critters = preload("res://scripts/ui/critters.gd")

var kind := "fox"
var walk := false
var _t := 0.0


func _ready() -> void:
	PixelFx.attach(self)


func _process(delta: float) -> void:
	_t += delta
	queue_redraw()


func _draw() -> void:
	var s := minf(size.x, size.y) * 0.36
	Critters.draw(self, kind, Vector2(size.x * 0.5, size.y * 0.94), s, _t, 1.0, walk)
