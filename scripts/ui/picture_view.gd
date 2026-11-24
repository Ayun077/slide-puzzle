extends Control
## 顯示一張像素圖（縮圖、過關展示、圖鑑共用）

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const Ui = preload("res://scripts/ui/ui.gd")
const FrameSkin = preload("res://scripts/ui/frame_skin.gd")
const PixelPerson = preload("res://scripts/ui/pixel_person.gd")

var rows: Array = []
var px := 8.0           # 每格像素
var silhouette := false # 未解鎖：只畫剪影
var reveal := 1.0       # 0～1，由上往下逐列顯示（過關演出用）
var framed := false
var frame_style := ""   # 相框造型，空字串 = 玩家目前使用的     # 是否畫木框底（白色格子在奶油色卡片上才看得清楚）
var _fback: ImageTexture  # 像素模式的相框（框身、裝飾），大小或樣式變了才重畫
var _ffront: ImageTexture
var _fkey := ""
var _forg := Vector2.ZERO
var _fu := 3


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


## 像素模式（--pixel）：相框一格 u 像素畫在 Image 上，框寬 5 格（約 14px）
func _pixel_frame() -> void:
	var u := 3 if minf(size.x, size.y) >= 110.0 else 2
	var bw := 5
	var m := bw + 8  # 裝飾會超出框外（積雪、錨）
	var inner := Vector2i(ceili(size.x / u), ceili(size.y / u))
	var key := "%d|%d|%d|%s|%s" % [u, inner.x, inner.y, frame_style, FrameSkin.current]
	if key == _fkey and _fback != null:
		return
	_fkey = key
	_fu = u
	var r := Rect2i(m, m, inner.x, inner.y)
	var back := Image.create(inner.x + m * 2, inner.y + m * 2, false, Image.FORMAT_RGBA8)
	FrameSkin.paint_back_px(back, r, frame_style, bw)
	var front := Image.create(inner.x + m * 2, inner.y + m * 2, false, Image.FORMAT_RGBA8)
	FrameSkin.paint_front_px(front, r, frame_style, bw)
	_fback = ImageTexture.create_from_image(back)
	_ffront = ImageTexture.create_from_image(front)
	_forg = -Vector2(m * u, m * u) - (Vector2(inner * u) - size) * 0.5
	_forg = _forg.round()


func _draw() -> void:
	var pixel := framed and PixelPerson.enabled
	if pixel:
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_pixel_frame()
		draw_texture_rect(_fback, Rect2(_forg, Vector2(_fback.get_size()) * _fu), false)
	elif framed:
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
	if pixel:
		draw_texture_rect(_ffront, Rect2(_forg, Vector2(_ffront.get_size()) * _fu), false)
	elif framed:
		FrameSkin.draw_front(self, Rect2(Vector2.ZERO, size), frame_style)
