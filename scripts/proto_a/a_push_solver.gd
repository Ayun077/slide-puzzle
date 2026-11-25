extends RefCounted
## 推動模式解題器：深度優先搜尋 + 走過的狀態不再走
##
## 方塊位置會被推動改變，狀態 = 整個盤面格子 + 暫存區。
## 每一步先用 peek_exit() 預覽會不會有方塊離開，依「能三消 > 接在同色後面 > 新顏色 > 只推不出」排序，
## 再實際點下去、遞迴、撤銷（不複製盤面）。max_taps 限制解的長度（只推不出的步數會讓局面無限繞圈）。

const PushBoard = preload("res://scripts/proto_a/a_push_board.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")

var nodes := 0
var aborted := false
var _limit := 100000
var _seen := {}
var _path: Array[int] = []
var _max_taps := 0


## 從盤面目前的狀態找一組解（不會改變盤面）
func solve(board: PushBoard, limit: int = 100000, max_taps: int = 0) -> Dictionary:
	_limit = limit
	nodes = 0
	aborted = false
	_seen = {}
	_path = []
	var b: PushBoard = board.clone()
	b.history = []
	# 沒指定就用關卡本身的步數上限；都沒有就用 方塊數 × 2
	_max_taps = max_taps if max_taps > 0 else (b.tap_limit if b.tap_limit > 0 else b.remaining() * 2 + b.taps)
	b.tap_limit = 0
	var ok := _dfs(b)
	return {"solvable": ok, "aborted": aborted and not ok, "nodes": nodes, "solution": _path.duplicate() if ok else []}


## 每個可點方塊的優先度：3 = 會三消，2 = 接在暫存區最右邊同色後面，1 = 新顏色，0 = 只推不出
static func rank(b: PushBoard, i: int) -> int:
	var e := b.peek_exit(i)
	if e < 0:
		return 0
	var r := ABoard.run_of(b.buffer, b.color[e], b.buffer_rule)
	if r == ABoard.MATCH - 1:
		return 3
	return 2 if r > 0 else 1


func _dfs(b: PushBoard) -> bool:
	if b.state == ABoard.State.WON:
		return b.buffer.is_empty()  # 解題器以完美過關（暫存區消光）為目標
	if b.state != ABoard.State.PLAYING or b.taps >= _max_taps:
		return false
	# 剩下的步數連「每步出一塊」都不夠 → 剪枝
	if b.taps + b.remaining() > _max_taps:
		return false
	var k := b.key() + "#" + str(b.taps)
	if _seen.has(k):
		return false
	_seen[k] = true
	nodes += 1
	if nodes > _limit:
		aborted = true
		return false
	var order := []
	for i in b.block_count():
		if b.is_alive(i):
			order.append([rank(b, i), i])
	order.sort_custom(func(x, y): return x[0] > y[0] or (x[0] == y[0] and x[1] < y[1]))
	for o in order:
		var i: int = o[1]
		b.tap(i)
		_path.append(i)
		if _dfs(b):
			return true
		_path.pop_back()
		b.undo()
		if aborted:
			return false
	return false


## 模擬玩家過關率（每局都從關卡初始狀態開始）
## greedy = true：照 rank 選最好的（同分隨機）；false：完全隨機點
static func win_rate(level: Dictionary, runs: int, seed_value: int, greedy: bool, max_taps: int = 300) -> float:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var b := PushBoard.new()
	b.load_level(level)
	var wins := 0
	for r in runs:
		b.reset()
		var t := 0
		while b.state == ABoard.State.PLAYING and t < max_taps:
			t += 1
			var best: Array[int] = []
			var best_rank := -1
			for i in b.block_count():
				if not b.is_alive(i):
					continue
				var rk := rank(b, i) if greedy else 0
				if rk > best_rank:
					best_rank = rk
					best.clear()
				if rk == best_rank:
					best.append(i)
			b.tap(best[rng.randi_range(0, best.size() - 1)])
			b.history.clear()
		if b.perfect():
			wins += 1
	return float(wins) / runs
