extends RefCounted
## 連消改版試玩用的提示（2026-12-09）：開著串滑出／連鎖旗標時，原本的解題器不認得新規則
## （連鎖會自動滑出方塊，照舊解題器的下一步走可能反而走進死路），所以直接拿 ABoard 本身「點一下、撤銷」來搜尋，
## 規則一定和遊戲一樣。目標和解題器相同：盤面清空而且托盤消光。
## 搜尋會暫時改動傳進來的盤面，結束前全部撤銷回原狀（撤銷紀錄也一樣）。

const ABoard = preload("res://scripts/proto_a/a_board.gd")

var _b: ABoard
var _seen := {}
var _nodes := 0
var _max := 0
var _aborted := false


## 回傳 {solvable, aborted, solution: [第一步, ...]}（和 ASolver 一樣的格式）
func solve_from(b: ABoard, max_nodes: int = 20000) -> Dictionary:
	_b = b
	_seen = {}
	_nodes = 0
	_max = max_nodes
	_aborted = false
	var keep := [b.refunded, b.bumps]
	var path: Array[int] = []
	var ok := _dfs(path)
	b.refunded = keep[0]
	b.bumps = keep[1]
	return {"solvable": ok, "aborted": _aborted and not ok, "solution": path}


func _key() -> String:
	return "%d|%s|%d" % [_b.alive, str(_b.buffer), _b.collected]


func _dfs(path: Array[int]) -> bool:
	if _b.state == ABoard.State.WON:
		return _b.buffer.is_empty()
	if _b.state != ABoard.State.PLAYING:
		return false
	var k := _key()
	if _seen.has(k):
		return false
	_nodes += 1
	if _nodes > _max:
		_aborted = true
		return false
	# 先試會消除的、再試接得上托盤同色的
	var moves := []
	for i in _b.block_count():
		if not _b.tap_ok(i):
			continue
		var c := _b.current_color(i)
		var pri := ABoard.run_of(_b.buffer, c, _b.buffer_rule, _b.buffer_rule == "side" and _b.current_dir(i) == 3)
		moves.append([-pri, i])
	moves.sort()
	for m in moves:
		var i: int = m[1]
		_b.tap(i)
		path.append(i)
		var ok := _dfs(path)
		if ok:
			_b.undo()
			return true
		path.pop_back()
		_b.undo()
		if _aborted:
			return false
	_seen[k] = true
	return false
