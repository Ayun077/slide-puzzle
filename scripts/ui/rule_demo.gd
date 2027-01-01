extends Control
## 新方塊、新規則的示範（2027-01-01）：用真的盤面和真的規則演給玩家看，手指照 steps 一步一步點，演完重來。
## 示範盤面在 game_a.gd 的 INTRO_DEMO：steps 裡的數字＝點哪一塊，陣列＝這幾塊從上面掉下來（一開始不在盤面上）。

const ABoard = preload("res://scripts/proto_a/a_board.gd")
const ABoardView = preload("res://scripts/ui/a_board_view.gd")
const Ui = preload("res://scripts/ui/ui.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Hint = preload("res://scripts/ui/move_hint.gd")

const FIRST := 1.3    # 第一下
const EVERY := 1.4    # 每一下隔多久
const REST := 2.0     # 演完停多久再重來
const FLY := 0.65     # 滑進托盤要多久
const SLOT := 72.0
const GAP := 8.0
const PX := 4.0

var joy := -9.0       # 最近一次湊滿三個或達成目標的時間（旁邊的主角跟著跳）
var t := 0.0
var tray_y := 0.0
var _d := {}
var _steps: Array = []
var _next := 0
var _b: ABoard
var _v: ABoardView
var _top: Control
var _fly: Array = []   # {i, c, dir, from, slot, at}
var _fall := {}        # 方塊 → [從幾格外掉下來, 開始時間]
var _shake := [-1, 0.0]
var _shown: Array = [] # 托盤上現在看得到的
var _after: Array = [] # [時間, 托盤, 閃動的格子]


## area：可以用的範圍（托盤在最下面，盤面在托盤上面的中間）
func setup(data: Dictionary, area: Vector2, pal: Array[Color]) -> void:
	_d = data
	_steps = data["steps"]
	size = area
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	tray_y = area.y - SLOT
	_b = ABoard.new()
	_v = ABoardView.new()
	_start()
	var room := Vector2(area.x - 56.0, tray_y - 96.0)
	_v.setup(_b, room, pal)
	_v.cell = minf(160.0, floorf(minf(room.x / _b.width, room.y / _b.height) / 8.0) * 8.0)
	_v.custom_minimum_size = Vector2(_b.width, _b.height) * _v.cell
	_v.size = _v.custom_minimum_size
	_v.position = (Vector2((area.x - _v.size.x) * 0.5, 24.0 + (room.y - _v.size.y) * 0.5) / PX).floor() * PX
	_v.input_enabled = false
	_v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_v)
	_top = Control.new()
	_top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_top)
	_top.draw.connect(_paint)


func board_rect() -> Rect2:
	return Rect2(position + _v.position, _v.size)


func _start() -> void:
	_b.load_level(_d)
	t = 0.0
	joy = -9.0
	_next = 0
	_fly.clear()
	_fall.clear()
	_after.clear()
	_shown.clear()
	for s: Variant in _steps:
		if s is Array:
			for i: int in s:
				_b.alive &= ~(1 << i)
	for i in _b.block_count():  # 晚點才掉下來的會跟先在的同一格，格子先給看得到的
		if _b.is_alive(i):
			_b._grid[_b.pos[i].y * _b.width + _b.pos[i].x] = i


func _when(k: int) -> float:
	return FIRST + k * EVERY


func _process(d: float) -> void:
	t += d
	if t > _when(_steps.size() - 1) + REST:
		_start()
	while _next < _steps.size() and t >= _when(_next):
		_do(_steps[_next])
		_next += 1
	for k in range(_fly.size() - 1, -1, -1):
		if t > float(_fly[k]["at"]) + FLY:
			_fly.remove_at(k)
	while not _after.is_empty() and t >= float(_after[0][0]):
		_shown = _after.pop_front()[1]
	_v.offsets.clear()
	for i: int in _fall:
		var p := clampf((t - float(_fall[i][1])) / 0.3, 0.0, 1.0)
		if p < 1.0:
			_v.offsets[i] = (Vector2(0, -float(_fall[i][0]) * (1.0 - p * p) * _v.cell) / PX).round() * PX
	var s := t - float(_shake[1])
	_v.bump_block = int(_shake[0]) if s >= 0.0 and s < 0.35 else -1
	_v.bump_offset = Vector2(PX * 2.0 * (1 if int(s / 0.06) % 2 == 0 else -1), 0)
	_v.queue_redraw()
	_top.queue_redraw()


func _do(s: Variant) -> void:
	if s is Array:
		for i: int in s:
			_b.alive |= 1 << i
			_b._grid[_b.pos[i].y * _b.width + _b.pos[i].x] = i
			_fall[i] = [_b.pos[i].y + 1.5, t]
		return
	var r := _b.tap(int(s))
	if String(r["type"]) == "locked":
		_shake = [int(s), t]
		return
	if String(r["type"]) != "exit":
		return
	var n := 0
	var list := [r]
	if r.has("pair"):
		list.append(r["pair"])
	for e: Dictionary in list:
		var i := int(e["block"])
		_fly.append({"i": i, "c": int(e["color"]), "dir": int(e["dir"]), "from": _v.cell_rect(_b.pos[i]).get_center() + _v.position, "slot": int(e["slot"]), "at": t + n * 0.12})
		var land := t + n * 0.12 + FLY
		if int(e["slot"]) >= 0:
			_after.append([land, e["buffer_before"]])
		if bool(e["cleared"]):
			joy = land
			_after.append([land + 0.4, e["buffer_after"]])
		n += 1
	if not _b.goal.is_empty() and _b.goal_met():
		joy = t + FLY
	for f: Array in r.get("falls", []):
		_fall[int(f[0])] = [int(f[2].y) - int(f[1].y), t + 0.2]


func _slot(k: int) -> Rect2:
	return Rect2((size.x - 5.0 * SLOT - 4.0 * GAP) * 0.5 + k * (SLOT + GAP), tray_y, SLOT, SLOT)


func _paint() -> void:
	var flash: bool = joy >= 0.0 and t >= joy and t < joy + 0.4 and not _after.is_empty()
	for k in 5:
		ABoardView.draw_slot(_top, _slot(k), Ui.PANEL)
		if k < _shown.size():
			var c := int(_shown[k])
			var hot: bool = flash and _shown.count(c) >= 3
			_piece(_slot(k).grow(-4), c, -1, hot)
	if String(_b.goal.get("type", "")) == "collect":  # 右上角那一格：要收集的顏色
		var r := Rect2(_v.position + Vector2(_v.size.x + 28.0, -8.0), Vector2(64, 64))
		ABoardView.draw_slot(_top, r, Ui.ACCENT)
		_piece(r.grow(-8), int(_b.goal["color"]), -1, false)
	for f: Dictionary in _fly:
		var p := (t - float(f["at"])) / FLY
		if p < 0.0 or p > 1.0:
			p = clampf(p, 0.0, 1.0)
		var dir := Vector2(ABoard.DIRS[int(f["dir"])])
		var from: Vector2 = f["from"]
		var edge := _v.position + _v.size * 0.5 + dir * (_v.size * 0.5 + Vector2.ONE * _v.cell * 0.6)  # 先滑出盤面，再飛進托盤
		var out := Vector2(edge.x if dir.x != 0.0 else from.x, edge.y if dir.y != 0.0 else from.y)
		var side := _v.cell * 0.88
		if int(f["slot"]) < 0:  # 彩虹：滑出去就不見
			side *= 1.0 - maxf(0.0, p - 0.5) * 1.6
			_block(f, from.lerp(out, p), side)
			continue
		var goal := _slot(int(f["slot"])).get_center()
		var back := clampf((p - 0.45) / 0.55, 0.0, 1.0)
		side = lerpf(side, SLOT - 8.0, back)
		_block(f, from.lerp(out, p / 0.45) if p < 0.45 else out.lerp(goal, back * back * (3.0 - 2.0 * back)), side)
	_hand()


func _block(f: Dictionary, c: Vector2, side: float) -> void:
	side = roundf(side / 8.0) * 8.0
	var r := Rect2(((c - Vector2(side, side) * 0.5) / PX).round() * PX, Vector2(side, side))
	_piece(r, int(f["c"]), int(f["dir"]), false)
	if int(f["slot"]) < 0:
		ABoardView.draw_badge(_top, r, _b, int(f["i"]), _v.palette)


func _piece(r: Rect2, c: int, dir: int, hot: bool) -> void:
	var col := _v.palette[c % _v.palette.size()]
	ABoardView.draw_block(_top, r, col, dir, hot)
	ABoardView.draw_cb_mark(_top, r, col, c)


## 手指移到下一個要點的方塊、按下去
func _hand() -> void:
	var k := _next
	if k > 0 and t < _when(k - 1) + 0.2:
		k -= 1
	while k < _steps.size() and _steps[k] is Array:
		k += 1
	if k >= _steps.size():
		return
	var age := t - _when(k)
	if age < -1.0:
		return
	var i := int(_steps[k])
	var to := _v.position + _v.cell_rect(_b.pos[i]).get_center()
	var go := clampf((age + 1.0) / 0.6, 0.0, 1.0)
	to += Vector2(72, 88) * (1.0 - go) * (1.0 - go)
	var up := 0 if age > -0.18 else 4
	var at := (to / PX).round() * PX + Vector2(-4, up) * PX
	for y in Hint.HAND.size():
		for x in String(Hint.HAND[y]).length():
			var ch: String = Hint.HAND[y][x]
			if ch != ".":
				_top.draw_rect(Rect2(at + Vector2(x, y) * PX, Vector2(PX, PX)), {"#": Hint.INK, "o": Color("#fffaf0"), "s": Color("#e2d2b8")}[ch])
