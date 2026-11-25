extends RefCounted
## 抗鋸齒小工具（2026-11-24）：原本多邊形填滿後沿邊描一圈同色抗鋸齒細線，邊緣就不會有階梯。
## 2026-11-25 開發者要求全面關掉抗鋸齒（像素風），改成只填滿、不描邊。


static func poly(ci: CanvasItem, pts: PackedVector2Array, col: Color) -> void:
	if pts.size() < 3:
		return
	ci.draw_colored_polygon(pts, col)
