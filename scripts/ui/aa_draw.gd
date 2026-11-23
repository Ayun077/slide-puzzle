extends RefCounted
## 抗鋸齒小工具（2026-11-24）：相容渲染器不支援 2D MSAA，多邊形填滿後沿邊描一圈同色抗鋸齒細線，邊緣就不會有階梯


static func poly(ci: CanvasItem, pts: PackedVector2Array, col: Color) -> void:
	if pts.size() < 3:
		return
	ci.draw_colored_polygon(pts, col)
	if col.a < 0.99:
		return  # 半透明的描邊會疊出一圈較深的顏色，跳過
	var edge := pts.duplicate()
	edge.append(pts[0])
	ci.draw_polyline(edge, col, 1.0, true)
