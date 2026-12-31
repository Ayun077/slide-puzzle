extends Control
## 顯示一張像素圖（縮圖、過關展示、圖鑑共用）

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const FrameSkin = preload("res://scripts/ui/frame_skin.gd")
const PixelPerson = preload("res://scripts/ui/pixel_person.gd")

var rows: Array = []
var px := 8.0           # 每格像素
var silhouette := false # 未解鎖：只畫剪影
var reveal := 1.0       # 0～1，由上往下逐列顯示（過關演出用）
var as_board := false  # 結束場景的大畫：直接用關卡盤面的木盤和積木畫法，跟玩的時候一模一樣（2026-12-30）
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
	if as_board and PixelPerson.enabled:
		_draw_board()
		return
	var pixel := framed and PixelPerson.enabled
	if pixel:
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_pixel_frame()
		draw_texture_rect(_fback, Rect2(_forg, Vector2(_fback.get_size()) * _fu), false)
	elif framed:
		FrameSkin.draw_back(self, Rect2(Vector2.ZERO, size), frame_style)
	if PixelPerson.enabled:
		_draw_cells()
		if pixel:
			draw_texture_rect(_ffront, Rect2(_forg, Vector2(_ffront.get_size()) * _fu), false)
		return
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
			draw_rect(r, col)
	for e in later:
		var t: float = e[2]
		var rr: Rect2 = e[0]
		draw_rect(rr.grow(px * 0.3 * (1.0 - t)), (e[1] as Color).lerp(Color.WHITE, 0.85 * (1.0 - t)))
	if pixel:
		draw_texture_rect(_ffront, Rect2(_forg, Vector2(_ffront.get_size()) * _fu), false)
	elif framed:
		FrameSkin.draw_front(self, Rect2(Vector2.ZERO, size), frame_style)


## 像素風的小圖：一格一塊小積木，左上亮、右下暗，中間不留細縫（2027-01-01，原本是平塗方塊加不到一格寬的縫）。
## 夠大時每一塊的邊長是 4 的倍數，跟畫面其他東西同一種像素；很小的縮圖一格就是一個像素
func _draw_cells() -> void:
	var s := floorf(px / 4.0) * 4.0 if px >= 8.0 else maxf(1.0, floorf(px))
	var cols := String(rows[0]).length() if not rows.is_empty() else 0
	var org := ((size - Vector2(cols, rows.size()) * s) * 0.5).round()
	if s >= 8.0:  # 對齊畫面的像素格
		var g := get_global_position()
		org = ((g + org) / 4.0).round() * 4.0 - g
	var now := Time.get_ticks_msec()
	var later := []
	for y in mini(ceili(rows.size() * reveal), rows.size()):
		var row := String(rows[y])
		for x in row.length():
			if row[x] == ".":
				continue
			var r := Rect2(org + Vector2(x, y) * s, Vector2(s, s))
			var col := Color("#cdb791") if silhouette else Color(String(APictures.COLORS.get(row[x], "#ff00ff")))
			if progressive:
				var key := Vector2i(x, y)
				if not lit.has(key):
					draw_rect(r, Color("#8a6238", 0.45) if framed else Color("#cdb791", 0.55))
					continue
				var age := float(now - int(lit[key])) / 1000.0
				if age < LIGHT_SEC:
					later.append([r, col, age / LIGHT_SEC])
					continue
			draw_rect(r, col)
			if s < 8.0:
				continue
			var far := Vector2(s - 4.0, s - 4.0)
			if s < 16.0:  # 三格以下的小塊：左上一點亮、右下一點暗就好，整條亮暗邊會像磚牆
				draw_rect(Rect2(r.position, Vector2(4, 4)), col.lightened(0.3 if s >= 12.0 else 0.16))
				draw_rect(Rect2(r.position + far, Vector2(4, 4)), col.darkened(0.2 if s >= 12.0 else 0.12))
				continue
			draw_rect(Rect2(r.position + Vector2(0, far.y), Vector2(s, 4)), col.darkened(0.22))
			draw_rect(Rect2(r.position + Vector2(far.x, 0), Vector2(4, s)), col.darkened(0.22))
			draw_rect(Rect2(r.position, Vector2(s - 4.0, 4)), col.lightened(0.25))
			draw_rect(Rect2(r.position, Vector2(4, s - 4.0)), col.lightened(0.25))
	for e in later:
		var t: float = e[2]
		draw_rect((e[0] as Rect2).grow(roundf(s * 0.3 * (1.0 - t))), (e[1] as Color).lerp(Color.WHITE, 0.85 * (1.0 - t)))


## 盤面的木盤＋積木（沒有箭頭）。買了別的相框就換成那個相框
func _draw_board() -> void:
	var BV = load("res://scripts/ui/a_board_view.gd")
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var own := FrameSkin.current != "frame_wood"
	if own:
		_pixel_frame()
		draw_texture_rect(_fback, Rect2(_forg, Vector2(_fback.get_size()) * _fu), false)
	else:
		BV.draw_tray(self, Rect2(Vector2.ZERO, size))
	var n := maxf(1.0, floorf((px - 2.0) / 16.0)) * 16.0  # 積木是 16 格的小圖，要整數倍放大
	for y in rows.size():
		var row := String(rows[y])
		for x in row.length():
			var c := (Vector2(x, y) + Vector2(0.5, 0.5)) * px
			var on: bool = row[x] != "." and y < ceili(rows.size() * reveal)
			var r := Rect2(c - Vector2(n, n) * 0.5, Vector2(n, n))
			if on and (not progressive or lit.has(Vector2i(x, y))):
				BV.draw_block(self, r, Color(String(APictures.COLORS.get(row[x], "#ff00ff"))), -1)
				continue
			if on:  # 還沒拆到的：凹下去的影子
				draw_rect(r.grow(-4.0), Color(0.3, 0.18, 0.08, 0.28))
			load("res://scripts/ui/pixel_board.gd").draw_dot(self, c, BV.tray_dot())
	if own:
		draw_texture_rect(_ffront, Rect2(_forg, Vector2(_ffront.get_size()) * _fu), false)
