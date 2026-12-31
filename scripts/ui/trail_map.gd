extends ScrollContainer
## 森林探險的山路地圖（2026-12-16 開發者選定的方案 B）：從山腳往上爬 15 層，上下拖動可以先看後面的路。
## 這裡只負責畫地圖、捲動、人物走路；點了哪一個地點用 picked 通知 expedition_page.gd。
## 看得到的範圍到下一個頭目為止（Exp.seen_to），再上去用雲蓋住。

signal picked(floor_no: int, idx: int)

const Exp = preload("res://scripts/core/expedition.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const PixelSprites = preload("res://scripts/ui/pixel_sprites.gd")
const PageDeco = preload("res://scripts/ui/page_deco.gd")
const Ui = preload("res://scripts/ui/ui.gd")
const Critters = preload("res://scripts/ui/critters.gd")
const Look = preload("res://scripts/ui/season_look.gd")

const U := 4.0              # 一顆像素多大
const GAP := 168.0          # 兩層之間的高度
const TOP := 300.0          # 山頂那一層上面留給天空
const BASE := 232.0         # 第 1 層到最下面
const CAMP := 52.0          # 出發營地離最下面多遠
const WORLD_H := TOP + GAP * 14.0 + BASE + GAP
const NEAR := 112.0         # 眼前這一層的按鍵
const FAR := 84.0           # 其他層
const PERSON := 30.0        # 人物大小
const BAYER := [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
## 由上到下：雪地 → 岩石 → 樹林
const GROUND := ["#f2f7fa", "#e3ecf1", "#c9d3d8", "#b4bfbf", "#a5b39a", "#95b179", "#86b862", "#7cb05a", "#72a552"]

static var _tex := {}

var run := {}
var look := {}
var sel := 0                # 眼前這一層選中第幾個（-1 = 沒有）
var touchable := true       # 出發前只能看、不能點
var _world: Control
var _person: Control
var _lamp: Control   # 晚上：主角身邊的燈光，墊在按鍵下面
var _bugs: Control   # 晚上：飄來飄去的螢火蟲
var _foot := Vector2.ZERO
var walking := false
var _time := 0.0


func setup(a_run: Dictionary, a_look: Dictionary, can_touch: bool) -> void:
	run = a_run
	look = a_look
	touchable = can_touch
	sel = 0 if can_touch else -1


func _ready() -> void:
	horizontal_scroll_mode = SCROLL_MODE_DISABLED
	vertical_scroll_mode = SCROLL_MODE_SHOW_NEVER
	_world = Control.new()
	_world.custom_minimum_size = Vector2(0, WORLD_H)
	_world.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_world.mouse_filter = Control.MOUSE_FILTER_PASS
	_world.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_world.texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
	_world.draw.connect(_draw_world)
	add_child(_world)
	if Look.late():
		_lamp = Control.new()
		_lamp.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_lamp.draw.connect(func() -> void: _shine(_lamp, Vector2(0, -20), 1.0))
		_world.add_child(_lamp)
		_bugs = Control.new()
		_bugs.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_bugs.draw.connect(_draw_bugs)
		_world.add_child(_bugs)
	_person = Control.new()
	_person.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_person.draw.connect(func() -> void:
		var face := 1.0
		if walking and _goal.x < _foot.x - 4.0:
			face = -1.0
		Critters.person(_person, Vector2.ZERO, PERSON, _time, face, walking, false, look))
	_world.resized.connect(_layout)
	resized.connect(func() -> void: center_on(_here().y))
	set_process(_lamp != null)


# ================= 位置 =================

## 第 f 層第 k 個地點的中心（世界座標），n = 這一層有幾個
func spot(f: int, k: int, n: int) -> Vector2:
	var w := _world.size.x
	var fx := 0.5
	if n == 2:
		fx = [0.3, 0.7][k]
	elif n >= 3:
		fx = [0.2, 0.5, 0.8][k]
	var lift := 22.0 if n >= 3 and k == 1 else 0.0
	return Vector2(roundf(w * fx / U) * U, WORLD_H - BASE - (f - 1) * GAP - lift)


## 人物腳下的位置：還沒出發在營地，之後站在走過的那個地點
func _here() -> Vector2:
	var f := int(run.get("floor", 0))
	if f <= 0:
		return Vector2(roundf(_world.size.x * 0.5 / U) * U, WORLD_H - CAMP)
	var n := Exp.layer(run, f).size()
	var k := Exp.picked(run, f)
	return spot(f, clampi(k, 0, n - 1), n) + Vector2(0, 36) if k >= 0 else Vector2(_world.size.x * 0.5, WORLD_H - BASE - (f - 1) * GAP + 36)


## 捲到讓這個高度落在畫面偏下的地方
func center_on(y: float) -> void:
	set_deferred("scroll_vertical", int(y - size.y * 0.82))


# ================= 地點按鍵 =================

func _layout() -> void:
	if _world.size.x < 1.0:
		return
	for c in _world.get_children():
		if c != _person and c != _lamp and c != _bugs:
			c.queue_free()
	_foot = _here()
	_place()
	var cur := int(run.get("floor", 0)) + 1
	if run.has("seed"):
		for f in range(maxi(1, cur - 3), Exp.seen_to(run) + 1):
			var nodes := Exp.layer(run, f)
			for k in nodes.size():
				if f == cur - 1 and Exp.picked(run, f) in [k, -1]:
					continue  # 人物正站在這裡
				_world.add_child(_node_button(f, k, nodes, cur))
	if _person.get_parent() == null:
		_world.add_child(_person)
	_world.move_child(_person, -1)
	if _bugs != null:
		_bugs.size = _world.size  # 大小是零的話，捲上去之後整層會被略過不畫
		_world.move_child(_bugs, -1)
	_person.queue_redraw()
	_world.queue_redraw()
	center_on(_foot.y)


func _node_button(f: int, k: int, nodes: Array, cur: int) -> Control:
	var now := f == cur and touchable
	var done := f < cur
	var went := done and Exp.picked(run, f) == k
	var s := NEAR if now else FAR
	var b := Button.new()
	b.size = Vector2(s, s)
	b.position = spot(f, k, nodes.size()) - Vector2(s, s) * 0.5
	var face := PixelUi.PAPER if now else (Color("#a9c48d") if went else Color("#dccfb2"))
	PixelUi.key(b, face)
	var icon := PageDeco.node_icon("memory" if String(nodes[k].get("game", "")) == "memory" else String(nodes[k]["type"]), 84.0 if now else 60.0)
	icon.position = (Vector2(s, s - 8.0) - icon.custom_minimum_size) * 0.5
	icon.size = icon.custom_minimum_size
	b.add_child(icon)
	if Look.late() and not now:  # 晚上：遠的站牌暗一點，眼前能選的最亮
		b.modulate = Color(0.72, 0.75, 0.94)
	if done and not went:
		b.modulate.a = 0.5
	if done or not touchable:
		b.mouse_filter = Control.MOUSE_FILTER_IGNORE
	else:
		b.pressed.connect(func() -> void:
			if walking:
				return
			if f == cur:
				sel = k
				_world.queue_redraw()
			picked.emit(f, k))
	return b


# ================= 走路 =================

var _goal := Vector2.ZERO


## 走到選中的地點，走完才呼叫 then
func walk(k: int, then: Callable) -> void:
	var f := int(run["floor"]) + 1
	_goal = spot(f, k, Exp.layer(run, f).size()) + Vector2(0, 44)
	walking = true
	set_process(true)
	var tw := create_tween()
	tw.tween_property(self, "_foot", _goal, 0.5)
	tw.tween_callback(func() -> void:
		walking = false
		set_process(_lamp != null)
		_place()
		_person.queue_redraw()
		then.call())


func _process(delta: float) -> void:
	_time += delta
	_place()
	_person.queue_redraw()
	if _bugs != null:
		_bugs.queue_redraw()


func _place() -> void:
	_person.position = _foot
	if _lamp != null:
		_lamp.position = _foot.snapped(Vector2(U, U))


# ================= 畫地圖 =================

func _draw_world() -> void:
	Look.night = Look.late()
	_draw_all()
	Look.night = false


func _draw_all() -> void:
	var w := _world.size.x
	_world.draw_texture_rect(_ground(), Rect2(0, 0, w, WORLD_H), true)
	_draw_summit(w)
	_draw_scenery(w)
	_draw_paths(w)
	if int(run.get("floor", 0)) == 0:
		PixelSprites.draw_at(_world, "tent", Vector2(w * 0.5 + 150, WORLD_H - CAMP + 8), 6.0, false, {}, PixelUi.INK)
	_draw_clouds(w)
	var cur := int(run.get("floor", 0)) + 1
	if Look.night and run.has("seed") and touchable:
		var near := Exp.layer(run, cur).size()
		for k in near:
			_shine(_world, spot(cur, k, near), 0.8)
	for f in [5, 10, 15]:
		_flag(f, cur)
	if touchable and sel >= 0 and run.has("seed"):
		var nodes := Exp.layer(run, cur)
		var c := spot(cur, clampi(sel, 0, nodes.size() - 1), nodes.size())
		var r := Rect2(c - Vector2(NEAR, NEAR) * 0.5, Vector2(NEAR, NEAR))
		_world.draw_rect(r.grow(12), Color("#fff1a8"))
		_world.draw_rect(r.grow(8), Color("#e8823a"))


## 地面：由下往上從樹林、岩石到雪地，相鄰兩色用網點混
static func _ground() -> ImageTexture:
	var key := "ground|%s|%s" % [Look.season(), Look.night]
	if not _tex.has(key):
		var h := int(WORLD_H / U)
		var img := Image.create(4, h, false, Image.FORMAT_RGBA8)
		for y in h:
			var t := float(y) / h * (GROUND.size() - 1)
			var k := int(t)
			for x in 4:
				var up := 1 if t - k > (BAYER[x + (y % 4) * 4] + 0.5) / 16.0 else 0
				img.set_pixel(x, y, Look.c(Color(String(GROUND[mini(k + up, GROUND.size() - 1)]))))
		img.resize(int(4 * U), int(h * U), Image.INTERPOLATE_NEAREST)
		_tex[key] = ImageTexture.create_from_image(img)
	return _tex[key]


## 山頂：兩旁露出天空，山越往上越窄
func _draw_summit(w: float) -> void:
	var peak := 148.0
	for i in 90:
		var y := i * U
		var col := (Look.NIGHT_SKY[0] if Look.night else Color("#8ecbee")).lerp(Look.NIGHT_SKY[1] if Look.night else Color("#dff1f8"), floorf(i / 10.0) / 9.0)
		var half := (y - peak) * 1.75 + float([0, 6, 2, 9][i % 4])
		if y < peak:
			_world.draw_rect(Rect2(0, y, w, U), col)
			continue
		var side := snappedf(w * 0.5 - half, U)
		if side <= 0.0:
			break
		_world.draw_rect(Rect2(0, y, side, U), col)
		_world.draw_rect(Rect2(w - side, y, side, U), col)
	if not Look.night:
		return
	var r := RandomNumberGenerator.new()
	r.seed = 7
	for i in 90:  # 星星只在山的兩旁
		var at := Vector2(r.randf_range(0.0, w), r.randf_range(0.0, 360.0)).snapped(Vector2(U, U))
		if at.y < peak - 12.0 or absf(at.x - w * 0.5) > (at.y - peak) * 1.75 + 24.0:
			_world.draw_rect(Rect2(at, Vector2(U, U)), Color("#fff6d0") if i % 3 else Color("#b9c8ec"))
	var moon := Vector2(w - 92.0, 220.0).snapped(Vector2(U, U))
	for y in range(-9, 10):
		for x in range(-9, 10):
			if Vector2(x, y).length() <= 9.2 and Vector2(x - 5, y + 3).length() > 8.2:
				_world.draw_rect(Rect2(moon + Vector2(x, y) * U, Vector2(U, U)), Color("#fff4c8"))


## 兩旁的樹和石頭（固定種子，避開地點）
func _draw_scenery(w: float) -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 15
	var items := []
	var y := 430.0
	while y < WORLD_H + 20.0:
		for side in 2:
			var x := r.randf_range(4.0, w * 0.1)
			items.append([w - x if side == 1 else x, y + r.randf_range(-20.0, 20.0)])
		y += 62.0
	for k in 46:  # 地上的小草、小石頭
		var p := Vector2(r.randf_range(0.12, 0.88) * w, r.randf_range(430.0, WORLD_H - 20.0)).snapped(Vector2(U, U))
		var c := Look.n(Color("#b9c8d2") if p.y < WORLD_H * 0.34 else (Color("#8d9a92") if p.y < WORLD_H * 0.6 else Look.day(Color("#5f9446"))))
		_world.draw_rect(Rect2(p, Vector2(U, U)), c)
		_world.draw_rect(Rect2(p + Vector2(U * 2, 0), Vector2(U, U)), c)
		_world.draw_rect(Rect2(p + Vector2(U, U), Vector2(U, U)), c)
	if Look.night:  # 晚上路的兩旁多一排暗的樹影，路才看得出是從林子裡穿過去的
		for it: Array in items.duplicate():
			_tree_at(Vector2(float(it[0]) + (-26.0 if float(it[0]) < w * 0.5 else 26.0), float(it[1]) - 30.0), Look.n(Color(0.62, 0.66, 0.78)))
	for it in items:
		_tree_at(Vector2(float(it[0]), float(it[1])), Look.n(Color.WHITE))


func _tree_at(at: Vector2, tint: Color) -> void:
	var kind := "snowpine"
	if at.y > WORLD_H * 0.62:
		kind = "snowpine" if Look.snowy() else "pine"
	elif at.y > WORLD_H * 0.36:
		kind = "rock"
	var t := _scenery(kind)
	_world.draw_texture_rect(t, Rect2((at - Vector2(t.get_width() * 0.5, t.get_height())).snapped(Vector2(U, U)), t.get_size()), false, tint)


static func _scenery(kind: String) -> ImageTexture:
	if _tex.has(kind):
		return _tex[kind]
	var img := Image.create(21, 19, false, Image.FORMAT_RGBA8)
	if kind == "rock":
		for y in range(9, 19):
			for x in range(19 - y, y + 2):
				img.set_pixel(x, y, Color("#8b97a0") if x < 10 else Color("#6f7d88"))
	else:
		for y in range(16, 19):
			img.set_pixel(10, y, Color("#6e4529"))
			img.set_pixel(11, y, Color("#5a3822"))
		for y in 16:
			var hw := 1 + y % 5 + floori(y / 5.0) * 2
			for x in range(10 - hw, 11 + hw):
				var c := Color("#3f7a4a") if x <= 10 else Color("#2f5f3a")
				if kind == "snowpine" and (y % 5 < 2 or y == 15):
					c = Color("#ffffff") if x <= 10 else Color("#d5e2ea")
				img.set_pixel(clampi(x, 0, 20), y, c)
	img.resize(int(21 * U), int(19 * U), Image.INTERPOLATE_NEAREST)
	_tex[kind] = ImageTexture.create_from_image(img)
	return _tex[kind]


## 路：走過的是實的、眼前能走的中等、更上面的淡
func _draw_paths(w: float) -> void:
	if not run.has("seed"):
		return
	var cur := int(run.get("floor", 0)) + 1
	var from := [Vector2(w * 0.5, WORLD_H - CAMP)]
	if cur > 1:
		from = [_here() - Vector2(0, 36)]
	for f in range(cur, Exp.seen_to(run) + 1):
		var n := Exp.layer(run, f).size()
		var to := []
		for k in n:
			to.append(spot(f, k, n))
		for a in from:
			for k in n:
				var hot: bool = f == cur and (k == sel or not touchable)
				_dots(a, to[k], 12.0 if hot else 8.0, 1.0 if hot else (0.75 if f == cur else 0.5))
		from = to
	for f in range(maxi(2, cur - 3), cur):  # 走過的路
		var a := Exp.picked(run, f - 1)
		var b := Exp.picked(run, f)
		if a >= 0 and b >= 0:
			_dots(spot(f - 1, a, Exp.layer(run, f - 1).size()), spot(f, b, Exp.layer(run, f).size()), 12.0, 1.0)


func _dots(a: Vector2, b: Vector2, s: float, alpha: float) -> void:
	var n := int(a.distance_to(b) / 22.0)
	var ink := Color("#9a7a50") if Look.snowy() and not Look.night else Color(1.0, 0.96, 0.86)  # 白點在雪地上看不到
	for i in range(1, n):
		var p := a.lerp(b, float(i) / n).snapped(Vector2(U, U)) - Vector2(s, s) * 0.5
		_world.draw_rect(Rect2(p + Vector2(0, U), Vector2(s, s)), Color(0.2, 0.15, 0.08, 0.28 * alpha))
		_world.draw_rect(Rect2(p, Vector2(s, s)), Color(ink, alpha))


## 還看不到的高度：一層層的雲
func _draw_clouds(w: float) -> void:
	var first := Exp.seen_to(run) + 1 if run.has("seed") else 1
	for f in range(first, Exp.FLOORS + 1):
		if f % 5 == 0:
			continue
		var y := WORLD_H - BASE - (f - 1) * GAP
		for k in 3:
			var x := w * (0.16 + 0.34 * k) + (40.0 if f % 2 == 0 else -20.0)
			_cloud(Vector2(x, y + (14.0 if k == 1 else -8.0)).snapped(Vector2(U, U)))


func _cloud(c: Vector2) -> void:
	for part in [[-88, 0, 176, 28], [-64, -20, 128, 20], [-40, -36, 64, 16], [-76, 28, 152, 8]]:
		var col := Color(1, 1, 1, 0.9) if part[1] < 28 else Color("#cfdde6", 0.9)
		if Look.night:
			col = Color("#a3addb", 0.94) if part[1] < -20 else Color("#8791c4", 0.94) if part[1] < 28 else Color("#626ca3", 0.94)
		_world.draw_rect(Rect2(c + Vector2(part[0], part[1]), Vector2(part[2], part[3])), col)


## 一圈暖色的燈光：越近越亮，交界用網點
func _shine(c: Control, at: Vector2, power: float) -> void:
	if not _tex.has("shine"):
		var img := Image.create(64, 44, false, Image.FORMAT_RGBA8)
		for y in 44:
			for x in 64:
				var t := (1.0 - Vector2((x - 31.5) / 32.0, (y - 21.5) / 22.0).length()) * 4.0
				if t > 0.0:
					var k := floorf(t) + (1.0 if t - floorf(t) > (BAYER[x % 4 + (y % 4) * 4] + 0.5) / 16.0 else 0.0)
					img.set_pixel(x, y, Color(1.0, 0.78, 0.46, k * 0.13))
		_tex["shine"] = ImageTexture.create_from_image(img)
	var full := Vector2(64, 44)
	c.draw_texture_rect(_tex["shine"], Rect2((at - full * U * 0.5).snapped(Vector2(U, U)), full * U), false, Color(1, 1, 1, power))


## 螢火蟲：只飄在樹林那一段，一明一暗；冬天、雪地和岩石上沒有
func _draw_bugs() -> void:
	if Look.snowy():
		return
	var w := _world.size.x
	for i in 26:
		var on := sin(_time * (1.3 + i % 4 * 0.35) + i * 2.1)
		if on < -0.2:
			continue
		var home := Vector2(fmod(i * 173.0, w), WORLD_H * 0.64 + fmod(i * 397.0, WORLD_H * 0.35))
		var at := (home + Vector2(sin(_time * 0.5 + i) * 34.0, cos(_time * 0.7 + i * 1.7) * 20.0)).snapped(Vector2(U, U))
		_bugs.draw_rect(Rect2(at - Vector2(U, 0), Vector2(U * 3, U)), Color(0.9, 1.0, 0.5, 0.25))
		_bugs.draw_rect(Rect2(at - Vector2(0, U), Vector2(U, U * 3)), Color(0.9, 1.0, 0.5, 0.25))
		_bugs.draw_rect(Rect2(at, Vector2(U, U)), Color("#f4ff9a") if on > 0.4 else Color("#c9d86a"))


## 頭目的旗子和層數：整座山都看得到，知道還有多遠
func _flag(f: int, cur: int) -> void:
	var c := spot(f, 0, 1)
	if not run.has("seed") or f > Exp.seen_to(run):
		_world.draw_style_box(PixelUi.box(Color("#dccfb2"), "paper"), Rect2(c - Vector2(FAR, FAR) * 0.5, Vector2(FAR, FAR)))
		var ic: Dictionary = PageDeco.NODE_ICONS["boss"]
		for y in 10:
			for x in 10:
				var ch := String(ic["rows"][y])[x]
				if ch != ".":
					_world.draw_rect(Rect2(c + Vector2(x - 5, y - 5) * 5.0, Vector2(5, 5)), Color(String(ic["pal"][ch])))
	var p := c + Vector2((NEAR if f == cur else FAR) * 0.5 + 22.0, 36.0)
	_world.draw_rect(Rect2(p + Vector2(0, -76), Vector2(6, 80)), PixelUi.INK)
	var col := Color("#5baa5a") if f < cur else (Color("#e8a92e") if f == Exp.FLOORS else Color("#d9534f"))
	_world.draw_rect(Rect2(p + Vector2(6, -76), Vector2(64, 40)), PixelUi.INK)
	_world.draw_rect(Rect2(p + Vector2(6, -72), Vector2(60, 32)), col)
	var font := Ui.font()
	_world.draw_string(font, p + Vector2(6, -46), str(f), HORIZONTAL_ALIGNMENT_CENTER, 60, 26, PixelUi.CREAM)
