extends Control
## 道具示範（2026-12-26 開發者同意）：商店吊牌上的一小段動畫，用真的方塊和托盤演「按了會怎樣」，不寫字。
## 六塊裡只有右下那塊走得出去（跟真的規則一樣）。

const ABoardView = preload("res://scripts/ui/a_board_view.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Ui = preload("res://scripts/ui/ui.gd")

const B := 64.0     # 盤面一塊
const S := 56.0     # 托盤一格
const GAP := 8.0
const LOOP := {"hint": 4.2, "undo": 4.4, "slot": 4.8, "bump": 4.4}
const PRESS := {"hint": 0.9, "undo": 1.9, "slot": 0.9, "bump": 2.1}  # 什麼時候按下道具
## [顏色, 方向]；方向 0 上、1 右、2 下、3 左
const BOARD := [[0, 1], [3, 2], [0, 3], [3, 0], [0, 1], [1, 2]]
const LAST := 5     # 走得出去的那一塊

static var _seen := {}  # 連買時吊牌會重開，動畫接著演

var item := "hint"
var at := -1.0      # 檢查工具用：停在第幾秒
var _start := 0


func _init() -> void:
	custom_minimum_size = Vector2(440, 256)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


func _ready() -> void:
	var now := Time.get_ticks_msec()
	_start = int(_seen["start"]) if _seen.get("item", "") == item and now - int(_seen["now"]) < 400 else now


func _process(_d: float) -> void:
	_seen = {"item": item, "start": _start, "now": Time.get_ticks_msec()}
	queue_redraw()


## 從 a 秒到 b 秒，0 → 1（先快後慢）
static func _go(t: float, a: float, b: float) -> float:
	var x := clampf((t - a) / (b - a), 0.0, 1.0)
	return 1.0 - (1.0 - x) * (1.0 - x)


func _slot(k: int, n: float) -> Rect2:
	var x := (size.x - n * S - (n - 1.0) * GAP) / 2.0 + k * (S + GAP)
	return Rect2(Vector2(x, 196).snapped(Vector2(4, 4)), Vector2(S, S))


func _draw() -> void:
	var t: float = at if at >= 0.0 else fmod((Time.get_ticks_msec() - _start) / 1000.0, float(LOOP[item]))
	var press: float = PRESS[item]
	var o := Vector2(152, 24)
	ABoardView.draw_tray(self, Rect2(o, Vector2(B * 3, B * 2)), ABoardView.tray)
	# 道具鍵：跟關卡裡一樣，會壓下去
	var down: bool = t > press and t < press + 0.25
	draw_style_box(PixelUi.box(Color("#ffd98a") if down else Color("#fffaf0"), "paper", 2, down), Rect2(8, 40, 104, 100))
	PixelUi.draw_icon(self, {"hint": "bulb", "bump": "undo"}.get(item, item), Rect2(28, 52 + (8 if down else 0), 64, 64))
	if item == "bump":
		_draw_bump(t, o, press)
		return
	# 托盤
	var more := _go(t, press + 0.1, press + 0.4) if item == "slot" else 0.0
	var n := 5.0 + more
	var held := [0, 3, 0, 1, 1] if item == "slot" else [0, 3]
	var clear := 2.75  # 多一格之後湊滿三個
	var cleared := item == "slot" and t > clear + 0.35
	for k in 6 if more > 0.0 else 5:
		var r := _slot(k, n)
		if k == 5:
			r = r.grow(-floorf((1.0 - more) * 5.0) * 4.0)
		ABoardView.draw_slot(self, r, Ui.GOOD if k == 5 else Ui.PANEL)
		if k < held.size() and not (cleared and k >= 3):
			_held(_slot(k, n), held[k], item == "slot" and t > clear and k >= 3)
	# 會走的那一塊
	var home := Rect2(o + Vector2(B * 2, B), Vector2(B, B))
	var way := 0.0
	var into := held.size()
	match item:
		"hint":
			way = _go(t, 2.3, 2.75)
		"undo":
			way = _go(t, 0.5, 0.95) - _go(t, press + 0.15, press + 0.6)
		"slot":
			way = _go(t, 1.9, 2.35)
	for i in BOARD.size():
		if i != LAST:
			ABoardView.draw_block(self, Rect2(o + Vector2(i % 3, i / 3) * B, Vector2(B, B)), Ui.PALETTE[BOARD[i][0]], BOARD[i][1])
	var col: Color = Ui.PALETTE[BOARD[LAST][0]]
	if way <= 0.0:
		var lit := item == "hint" and t > press + 0.1 and fmod(t - press, 0.5) > 0.1
		ABoardView.draw_block(self, home, col, BOARD[LAST][1], lit)
	elif way >= 1.0:
		if not cleared:
			_held(_slot(into, n), BOARD[LAST][0], item == "slot" and t > clear)
	else:
		var goal := _slot(into, n).grow(-4)
		var side := B if way < 0.5 else S - 8.0
		var c := home.get_center().lerp(goal.get_center(), way)
		ABoardView.draw_block(self, Rect2((c - Vector2(side, side) / 2.0).snapped(Vector2(4, 4)), Vector2(side, side)), col, BOARD[LAST][1] if way < 0.5 else -1)


func _held(r: Rect2, c: int, flash: bool) -> void:
	ABoardView.draw_block(self, r.grow(-4), Ui.PALETTE[c], -1, flash)


## 關卡裡第一次點錯：右上那塊往左撞、少一顆愛心，按撤銷就回來
func _draw_bump(t: float, o: Vector2, press: float) -> void:
	for i in BOARD.size():
		if i != 2:
			ABoardView.draw_block(self, Rect2(o + Vector2(i % 3, i / 3) * B, Vector2(B, B)), Ui.PALETTE[BOARD[i][0]], BOARD[i][1])
	var push := maxf(0.0, 1.0 - absf(t - 0.8) / 0.12)
	ABoardView.draw_block(self, Rect2(o + Vector2(B * 2 - floorf(push * 4.0) * 4.0, 0), Vector2(B, B)), Ui.PALETTE[BOARD[2][0]], BOARD[2][1], t > 0.5 and t < 0.95)
	var gone := t > 0.8 and t < press + 0.15
	var pop := t >= press + 0.15 and t < press + 0.4
	for k in 3:
		var r := Rect2(Vector2(size.x / 2.0 - 108 + k * 76, 194), Vector2(64, 64))
		if k == 2 and pop:
			r.position.y -= 8
		draw_texture_rect(PixelUi.icon("heart"), r, false, Color(0.2, 0.12, 0.08, 0.3) if k == 2 and gone else Color.WHITE)
