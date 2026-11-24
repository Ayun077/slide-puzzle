extends Control
const PixelFx = preload("res://scripts/ui/pixel_fx.gd")
## 小張的人物頭像（留言板、朋友列表）

const Critters = preload("res://scripts/ui/critters.gd")

var look := {}
var _t := 0.0


func _ready() -> void:
	PixelFx.attach(self)


func _process(delta: float) -> void:
	_t += delta
	queue_redraw()


func _draw() -> void:
	var s := minf(size.x / 2.0, size.y / 4.4)
	Critters.person(self, Vector2(size.x * 0.5, size.y * 0.96), s, _t, 1.0, false, false, look)
