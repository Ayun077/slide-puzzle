extends Control
## 方塊造型預覽：用指定造型畫三顆不同顏色的方塊（商店卡片用）

const ABoardView = preload("res://scripts/ui/a_board_view.gd")

var skin := "wood"


func _process(_d: float) -> void:
	if skin == "gem":
		queue_redraw()  # 寶石的閃光會動


func _draw() -> void:
	var s := minf(size.y * 0.62, size.x / 3.6)
	var cols := [Color("#e8735a"), Color("#f5c84c"), Color("#6baed6")]
	var gap := s * 0.18
	var total := s * 3 + gap * 2
	var x0 := (size.x - total) * 0.5
	for k in 3:
		var y := (size.y - s) * 0.5 + (s * 0.08 if k == 1 else 0.0)
		ABoardView.draw_block(self, Rect2(x0 + k * (s + gap), y, s, s), cols[k], [3, 0, 1][k], false, skin)
