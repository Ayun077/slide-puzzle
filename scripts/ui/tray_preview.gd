extends Control
## 工具盤造型預覽（商店卡片）：小盤子裡放兩塊方塊＋三格暫存區

const ABoardView = preload("res://scripts/ui/a_board_view.gd")
const Ui = preload("res://scripts/ui/ui.gd")

var style := "tray_wood"


func _draw() -> void:
	var keep := ABoardView.tray
	ABoardView.tray = style
	var inner := Rect2(Vector2(26, 22), Vector2(size.x * 0.48, size.y - 44))
	ABoardView.draw_tray(self, inner, style)
	var c := inner.size.y * 0.42
	ABoardView.draw_block(self, Rect2(inner.position + Vector2(6, 6), Vector2(c, c)), Ui.PALETTE[0], 0)
	ABoardView.draw_block(self, Rect2(inner.position + Vector2(c + 12, inner.size.y - c - 6), Vector2(c, c)), Ui.PALETTE[4], 1)
	var sx := inner.end.x + 30
	var sw := (size.x - sx - 10) / 3.0
	for k in 3:
		var r := Rect2(Vector2(sx + k * sw, size.y * 0.5 - sw * 0.5 + 6), Vector2(sw - 6, sw - 6))
		ABoardView.draw_slot(self, r, Ui.PANEL)
		if k == 0:
			ABoardView.draw_block(self, r.grow(-5), Ui.PALETTE[2], -1)
	ABoardView.tray = keep
