extends Control
## 顯示一張像素圖（縮圖、過關展示、圖鑑共用）

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const Ui = preload("res://scripts/ui/ui.gd")
const FrameSkin = preload("res://scripts/ui/frame_skin.gd")

var rows: Array = []
var px := 8.0           # 每格像素
var silhouette := false # 未解鎖：只畫剪影
var reveal := 1.0       # 0～1，由上往下逐列顯示（過關演出用）
var framed := false
var frame_style := ""   # 相框造型，空字串 = 玩家目前使用的     # 是否畫木框底（白色格子在奶油色卡片上才看得清楚）


static func make(pic_rows: Array, cell_px: float, sil: bool = false) -> Control:
	var v: Control = load("res://scripts/ui/picture_view.gd").new()
	v.rows = pic_rows
	v.px = cell_px
	v.silhouette = sil
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if not pic_rows.is_empty():
		v.custom_minimum_size = Vector2(String(pic_rows[0]).length(), pic_rows.size()) * cell_px
		v.size = v.custom_minimum_size
	return v


func set_reveal(v: float) -> void:
	reveal = v
	queue_redraw()


func _draw() -> void:
	if framed:
		FrameSkin.draw_back(self, Rect2(Vector2.ZERO, size), frame_style)
	var gap := maxf(1.0, px * 0.08)
	var shown := ceili(rows.size() * reveal)
	for y in mini(shown, rows.size()):
		var row := String(rows[y])
		for x in row.length():
			var ch := row[x]
			if ch == ".":
				continue
			var col := Color("#cdb791") if silhouette else Color(String(APictures.COLORS.get(ch, "#ff00ff")))
			draw_rect(Rect2(Vector2(x, y) * px + Vector2(gap, gap) * 0.5, Vector2(px - gap, px - gap)), col)
	if framed:
		FrameSkin.draw_front(self, Rect2(Vector2.ZERO, size), frame_style)
