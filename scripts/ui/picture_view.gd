extends Control
## 顯示一張像素圖（縮圖、過關展示、圖鑑共用）

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const FrameSkin = preload("res://scripts/ui/frame_skin.gd")
const PixelPerson = preload("res://scripts/ui/pixel_person.gd")

var rows: Array = []
var px := 8.0           # 每格像素
var silhouette := false # 未解鎖：只畫剪影
var reveal := 1.0       # 0～1，由上往下逐列顯示（過關演出用）
var unit := 0  # 大於 0：方塊和框都用這麼大的像素畫（結束場景用 4），px 要是它的倍數
var framed := false
var frame_style := ""   # 相框造型，空字串 = 玩家目前使用的     # 是否畫木框底（白色格子在奶油色卡片上才看得清楚）
var _fback: ImageTexture  # 像素模式的相框（框身、裝飾），大小或樣式變了才重畫
var _ffront: ImageTexture
var _fkey := ""
var _forg := Vector2.ZERO
var _fu := 3


## 邊拆邊亮（2026-11-25 開發者選的玩法調整）：關卡左上角的縮圖一開始是剪影，
## 每拆掉一塊方塊，圖上對應的那一格就亮起來（閃白、放大一下），拆完整張圖就出現。
var progressive := false
var lit := {}            # Vector2i(格) → 亮起的時間（毫秒）
const LIGHT_SEC := 0.45


## 設定哪些格已經亮了（撤銷時會變少）；新亮的格子記下時間做動畫
func set_lit(cells: Array) -> void:
	var now := Time.get_ticks_msec()
	var next := {}
	var fresh := false
	for c in cells:
		if lit.has(c):
			next[c] = lit[c]
		else:
			next[c] = now
			fresh = true
	lit = next
	if fresh:
		set_process(true)
	queue_redraw()


func _ready() -> void:
	set_process(false)  # 只有格子正在亮的時候才每格重畫（圖鑑一次有幾十張縮圖）
	if not lit.is_empty() and progressive:
		set_process(true)


func _process(_d: float) -> void:
	var now := Time.get_ticks_msec()
	var busy := false
	for c in lit:
		if now - int(lit[c]) < int(LIGHT_SEC * 1000.0):
			busy = true
			break
	queue_redraw()
	if not busy:
		set_process(false)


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
## 有亮邊暗邊的像素方塊，跟盤面的積木同一種（2026-12-30 開發者：結束畫面的圖「好像都沒像素」）
func _chunk(r: Rect2, col: Color) -> void:
	var u := float(unit)
	var a := r.position
	var n := r.size.x
	draw_rect(r, col.darkened(0.45))
	draw_rect(Rect2(a + Vector2(u, u), Vector2(n - u * 2, n - u * 2)), col)
	draw_rect(Rect2(a + Vector2(u, u), Vector2(n - u * 2, u)), col.lightened(0.35))
	draw_rect(Rect2(a + Vector2(u, u), Vector2(u, n - u * 2)), col.lightened(0.35))
	draw_rect(Rect2(a + Vector2(u, n - u * 2), Vector2(n - u * 2, u)), col.darkened(0.22))
	draw_rect(Rect2(a + Vector2(n - u * 2, u * 2), Vector2(u, n - u * 3)), col.darkened(0.22))


func _pixel_frame() -> void:
	var u := unit if unit > 0 else (3 if minf(size.x, size.y) >= 110.0 else 2)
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
	var now := Time.get_ticks_msec()
	var later := []  # 正在閃的格子最後畫，放大時才不會被旁邊的格子蓋住
	for y in mini(shown, rows.size()):
		var row := String(rows[y])
		for x in row.length():
			var ch := row[x]
			if ch == ".":
				continue
			var col := Color("#cdb791") if silhouette else Color(String(APictures.COLORS.get(ch, "#ff00ff")))
			var r := Rect2(Vector2(x, y) * px + Vector2(gap, gap) * 0.5, Vector2(px - gap, px - gap))
			if progressive:
				var key := Vector2i(x, y)
				if not lit.has(key):
					draw_rect(r, Color("#8a6238", 0.45) if framed else Color("#cdb791", 0.55))  # 還沒拆到：淡淡的剪影
					continue
				var age := float(now - int(lit[key])) / 1000.0
				if age < LIGHT_SEC:
					later.append([r, col, age / LIGHT_SEC])
					continue
			if unit > 0:
				_chunk(Rect2(Vector2(x, y) * px, Vector2(px, px)), col)
			else:
				draw_rect(r, col)
	for e in later:
		var t: float = e[2]
		var rr: Rect2 = e[0]
		draw_rect(rr.grow(px * 0.3 * (1.0 - t)), (e[1] as Color).lerp(Color.WHITE, 0.85 * (1.0 - t)))
	if pixel:
		draw_texture_rect(_ffront, Rect2(_forg, Vector2(_ffront.get_size()) * _fu), false)
	elif framed:
		FrameSkin.draw_front(self, Rect2(Vector2.ZERO, size), frame_style)
