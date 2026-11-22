extends RefCounted
## 原型 A 解題器：深度優先搜尋 + 失敗狀態記憶
##
## 狀態只需要「剩餘方塊的位元集合」：每種顏色已滑出的數量 = 總數 − 剩餘數，
## 暫存區內該色數量 = 已滑出數 mod 3，所以暫存區內容完全由位元集合決定。
## 每一步一定移除一個方塊，所以任何解的步數都等於方塊數（也就是最短解）。

const ABoard = preload("res://scripts/proto_a/a_board.gd")
const BUFFER_SIZE := ABoard.BUFFER_SIZE
const MATCH := ABoard.MATCH

var n := 0
var num_colors := 0
var colors := PackedInt32Array()
var pmask := PackedInt64Array()

var nodes := 0
var aborted := false
var _limit := 2000000
var _dead := {}
var _memo := {}
var _path: Array[int] = []
var _counts := PackedInt32Array()


func setup(level: Dictionary) -> void:
	var b := ABoard.new()
	b.load_level(level)
	n = b.block_count()
	num_colors = b.num_colors
	colors = b.color
	pmask = b.path_mask


func _full() -> int:
	return (1 << n) - 1


func _reset_counts() -> void:
	_counts = PackedInt32Array()
	_counts.resize(num_colors)


## 找一組解；超過節點上限視為「太難」
func solve(limit: int = 2000000) -> Dictionary:
	_limit = limit
	nodes = 0
	aborted = false
	_dead = {}
	_path = []
	_reset_counts()
	var ok := _dfs(_full(), 0)
	return {
		"solvable": ok,
		"aborted": aborted and not ok,
		"nodes": nodes,
		"solution": _path.duplicate() if ok else [],
	}


func _dfs(mask: int, size: int) -> bool:
	if mask == 0:
		return true
	if _dead.has(mask):
		return false
	nodes += 1
	if nodes > _limit:
		aborted = true
		return false
	# 先試「會湊成三消」的移動，再試其他
	for pass_i in 2:
		for i in n:
			var bit := 1 << i
			if (mask & bit) == 0 or (mask & pmask[i]) != 0:
				continue
			var c := colors[i]
			var old := _counts[c]
			var clears := old == MATCH - 1
			if (pass_i == 0) != clears:
				continue
			var nm := mask & ~bit
			var ns := size - old if clears else size + 1
			if nm != 0 and ns >= BUFFER_SIZE:
				continue
			_counts[c] = 0 if clears else old + 1
			_path.append(i)
			if _dfs(nm, ns):
				return true
			_path.pop_back()
			_counts[c] = old
			if aborted:
				return false
	_dead[mask] = true
	return false


## 窮舉所有可到達狀態，計算陷阱數（還沒輸、但已經不可能贏的狀態）
func analyze(limit: int = 200000) -> Dictionary:
	_limit = limit
	_memo = {}
	aborted = false
	_reset_counts()
	var win := _eval(_full(), 0)
	var traps := 0
	for k in _memo:
		if not _memo[k]:
			traps += 1
	return {"winnable": win, "states": _memo.size(), "traps": traps, "complete": not aborted}


func _eval(mask: int, size: int) -> bool:
	if mask == 0:
		return true
	if _memo.has(mask):
		return _memo[mask]
	if _memo.size() >= _limit:
		aborted = true
		return true
	var win := false
	for i in n:
		var bit := 1 << i
		if (mask & bit) == 0 or (mask & pmask[i]) != 0:
			continue
		var c := colors[i]
		var old := _counts[c]
		var clears := old == MATCH - 1
		var nm := mask & ~bit
		var ns := size - old if clears else size + 1
		if nm != 0 and ns >= BUFFER_SIZE:
			continue
		_counts[c] = 0 if clears else old + 1
		if _eval(nm, ns):
			win = true
		_counts[c] = old
	_memo[mask] = win
	return win


## 沿著解的路徑，每一步平均有幾個「能滑出」的方塊（不管顏色）
func avg_choices(solution: Array) -> float:
	if solution.is_empty():
		return 0.0
	var mask := _full()
	var total := 0
	for i in solution:
		for j in n:
			if (mask & (1 << j)) != 0 and (mask & pmask[j]) == 0:
				total += 1
		mask &= ~(1 << int(i))
	return float(total) / solution.size()


## 隨機玩家：每步從「能滑出」的方塊中隨機點一個（不會故意撞牆）
func random_win_rate(runs: int, seed_value: int) -> float:
	return _playout_rate(runs, seed_value, false)


## 貪婪玩家：能湊三消就先消，其次選暫存區已有的顏色，最後才隨機（比較像真人的「直覺玩法」）
func greedy_win_rate(runs: int, seed_value: int) -> float:
	return _playout_rate(runs, seed_value, true)


func _playout_rate(runs: int, seed_value: int, greedy: bool) -> float:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var wins := 0
	var cand := PackedInt32Array()
	for r in runs:
		var mask := _full()
		var size := 0
		_reset_counts()
		while mask != 0:
			cand.clear()
			for i in n:
				if (mask & (1 << i)) != 0 and (mask & pmask[i]) == 0:
					cand.append(i)
			if cand.is_empty():
				break
			if greedy:
				var best := PackedInt32Array()
				var best_rank := -1
				for i in cand:
					var rank := _counts[colors[i]]  # 2 = 會消除，1 = 暫存區已有同色，0 = 新顏色
					if rank > best_rank:
						best_rank = rank
						best.clear()
					if rank == best_rank:
						best.append(i)
				cand = best
			var pick := cand[rng.randi_range(0, cand.size() - 1)]
			var c := colors[pick]
			if _counts[c] == MATCH - 1:
				size -= _counts[c]
				_counts[c] = 0
			else:
				_counts[c] += 1
				size += 1
			mask &= ~(1 << pick)
			if mask != 0 and size >= BUFFER_SIZE:
				break
		if mask == 0:
			wins += 1
	return float(wins) / runs
