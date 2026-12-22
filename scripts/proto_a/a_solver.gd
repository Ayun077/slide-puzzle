extends RefCounted
## 原型 A 解題器：深度優先搜尋 + 失敗狀態記憶
##
## 狀態 = 剩餘方塊位元集合 + 暫存區內容。
## - group 規則：暫存區可由位元集合推出（每色已滑出數 mod 3）
## - line／side 規則：暫存區的「順序」也會影響之後能不能消，必須記在狀態裡
## 特殊方塊也只由位元集合決定，不需要額外狀態：
## - 鎖：同組鑰匙都滑出（位元為 0）才能動
## - 轉向箭頭：方向 = (起始方向 + 已滑出數) mod 4，已滑出數 = n − popcount(位元集合)
## - 彩虹：滑出後不進暫存區
## - 問號：只影響玩家看不看得到顏色，解題器照常
## - 綁定（2026-11-24）：一步移除兩塊（點的那塊先進暫存區）；第一塊就塞滿暫存區算失敗
## - 炸彈：滑出後若有炸彈的引信 ≤ 已滑出數還在盤面 → 這步不合法
## - 變色龍：顏色 = (起始顏色 + 已滑出數) mod 顏色數
## - 重力：位置由位元集合決定（每列依原本上下順序往下疊），每個狀態算一次盤面
## 沒有綁定時每一步移除一個方塊，所以任何解的步數都等於方塊數（也就是最短解）。

const ABoard = preload("res://scripts/proto_a/a_board.gd")
const BUFFER_SIZE := ABoard.BUFFER_SIZE
const MATCH := ABoard.MATCH

var n := 0
var num_colors := 0
var rule := "group"
var capacity := BUFFER_SIZE  # 暫存區格數（提示時沿用目前盤面的容量）
var colors := PackedInt32Array()
var pmask := PackedInt64Array()   # 起始方向的路徑（相容舊程式）
var dirs := PackedInt32Array()
var kinds := PackedInt32Array()
var path4 := PackedInt64Array()
var lock_need := PackedInt64Array()
var params := PackedInt32Array()
var partner := PackedInt32Array()
var bombs: Array[int] = []
var gravity := false
var width := 0
var height := 0
var _cols := []                   # 重力：每列由下往上的方塊
var _g_mask := -1                 # 重力：_g_grid 對應的位元集合
var _g_grid := PackedInt32Array()
var _g_pos: Array[Vector2i] = []

var nodes := 0
var aborted := false
var _limit := 2000000
var _deadline := 0  # 毫秒時刻（hint_from 用）
var _rng := RandomNumberGenerator.new()
var _dead := {}   # 暫存區編碼 -> {位元集合: true}
var _memo := {}   # 暫存區編碼 -> {位元集合: 可勝?}
var _memo_size := 0
var _path: Array[int] = []


func setup(level: Dictionary) -> void:
	var b := ABoard.new()
	b.load_level(level)
	_copy(b)


func _copy(b: ABoard) -> void:
	n = b.block_count()
	num_colors = b.num_colors
	rule = b.buffer_rule
	capacity = b.capacity
	colors = b.color
	pmask = b.path_mask
	dirs = b.dir
	kinds = b.kind
	path4 = b.path4
	lock_need = b.lock_need
	params = b.param
	partner = b.partner
	bombs = []
	for i in n:
		if kinds[i] == ABoard.Kind.BOMB:
			bombs.append(i)
	gravity = b.gravity
	width = b.width
	height = b.height
	_g_mask = -1
	if gravity:
		_cols = ABoard.gravity_columns(width, b.home)
		_g_grid.resize(width * height)
		_g_pos.resize(n)


func _full() -> int:
	return (1 << n) - 1


static func _code(buf: Array[int]) -> int:
	var code := 0
	for c in buf:
		code = code * 9 + c + 1
	return code


## 方塊 i 在「已滑出 removed 個」時的方向
func _dir(i: int, removed: int) -> int:
	if kinds[i] == ABoard.Kind.ROTATOR:
		return (dirs[i] + removed) % 4
	return dirs[i]


func _color(i: int, removed: int) -> int:
	if kinds[i] == ABoard.Kind.CHAMELEON:
		return (colors[i] + removed) % num_colors
	return colors[i]


## 方塊 i 在這個狀態能不能滑出（綁定：兩塊的路都要通）
func can_go(i: int, mask: int, removed: int) -> bool:
	var bit := 1 << i
	if (mask & bit) == 0 or (mask & lock_need[i]) != 0:
		return false
	var j := partner[i]
	if gravity:
		_settle(mask)
		return _g_clear(i, j) and (j < 0 or _g_clear(j, i))
	if j < 0:
		return (mask & path4[i * 4 + _dir(i, removed)]) == 0
	var others := mask & ~(bit | (1 << j))
	return (others & path4[i * 4 + _dir(i, removed)]) == 0 and (others & path4[j * 4 + _dir(j, removed)]) == 0 and (mask & lock_need[j]) == 0


## 重力：算出這個狀態的盤面（同一個狀態只算一次）
func _settle(mask: int) -> void:
	if mask == _g_mask:
		return
	_g_mask = mask
	_g_grid.fill(-1)
	for x in width:
		var y := height - 1
		for i: int in _cols[x]:
			if (mask & (1 << i)) != 0:
				_g_pos[i] = Vector2i(x, y)
				_g_grid[y * width + x] = i
				y -= 1


## 重力盤面上方塊 i 沿箭頭的路是否淨空（skip = 綁定的另一塊）
func _g_clear(i: int, skip: int) -> bool:
	var step: Vector2i = ABoard.DIRS[_dir(i, n - ABoard.popcount(_g_mask))]
	var c: Vector2i = _g_pos[i] + step
	while c.x >= 0 and c.y >= 0 and c.x < width and c.y < height:
		var k := _g_grid[c.y * width + c.x]
		if k >= 0 and k != skip:
			return false
		c += step
	return true


## 點方塊 i 之後的 [位元集合, 暫存區]；不合法（擋住、暫存區滿、炸彈爆炸）回傳空陣列
func _move(i: int, mask: int, buf: Array[int]) -> Array:
	var removed := n - ABoard.popcount(mask)
	if not can_go(i, mask, removed):
		return []
	var nm := mask & ~(1 << i)
	var nb := _step_block(buf, i, removed)
	var j := partner[i]
	if j >= 0:
		if nb.size() >= capacity:
			return []
		nm &= ~(1 << j)
		nb = _step_block(nb, j, removed)
	if nm != 0:
		if nb.size() >= capacity:
			return []
		var after := n - ABoard.popcount(nm)
		for k in bombs:
			if (nm & (1 << k)) != 0 and params[k] <= after:
				return []
	return [nm, nb]


func _left(i: int, removed: int) -> bool:
	return rule == "side" and _dir(i, removed) == 3


## 方塊 i 滑出後的暫存區（不改動原陣列）
func _step_block(buf: Array[int], i: int, removed: int) -> Array[int]:
	var nb: Array[int] = buf.duplicate()
	if kinds[i] == ABoard.Kind.RAINBOW:
		return nb
	var c := _color(i, removed)
	var left := _left(i, removed)
	ABoard.buffer_push(nb, c, rule, left)
	var cs := ABoard.clear_slots(nb, c, rule, left)
	for k in range(cs.size() - 1, -1, -1):
		nb.remove_at(cs[k])
	return nb


## 滑出 i 的優先度：2 = 會三消或彩虹（不佔格），1 = 接在同色旁邊，0 = 其他
func _rank(buf: Array[int], i: int, removed: int) -> int:
	if kinds[i] == ABoard.Kind.RAINBOW:
		return 2
	return ABoard.run_of(buf, _color(i, removed), rule, _left(i, removed))


## 找一組解；超過節點上限視為「太難」
func solve(limit: int = 2000000) -> Dictionary:
	_limit = limit
	nodes = 0
	aborted = false
	_dead = {}
	_path = []
	var empty: Array[int] = []
	var ok := _dfs(_full(), empty)
	return {
		"solvable": ok,
		"aborted": aborted and not ok,
		"nodes": nodes,
		"solution": _path.duplicate() if ok else [],
	}


func _dfs(mask: int, buf: Array[int]) -> bool:
	if mask == 0:
		return buf.is_empty()  # 暫存區也要消光才算過關
	var code := _code(buf)
	var dd: Dictionary = _dead.get(code, {})
	if dd.has(mask):
		return false
	nodes += 1
	if nodes > _limit:
		aborted = true
		return false
	var removed := n - ABoard.popcount(mask)
	# 先試「會湊成三消／彩虹」的移動，再試其他
	for pass_i in 2:
		for i in n:
			if not can_go(i, mask, removed):
				continue
			var good := _rank(buf, i, removed) == MATCH - 1
			if (pass_i == 0) != good:
				continue
			var mv := _move(i, mask, buf)
			if mv.is_empty():
				continue
			var nm: int = mv[0]
			var nb: Array[int] = mv[1]
			_path.append(i)
			if _dfs(nm, nb):
				return true
			_path.pop_back()
			if aborted:
				return false
	if not _dead.has(code):
		_dead[code] = {}
	_dead[code][mask] = true
	return false


## 從目前盤面（剩餘方塊、暫存區、容量）找一組解，給「提示」道具用
func solve_from(board: ABoard, limit: int = 300000) -> Dictionary:
	_copy(board)
	_limit = limit
	nodes = 0
	aborted = false
	_dead = {}
	_path = []
	var buf: Array[int] = board.buffer.duplicate()
	var ok := _dfs(board.alive, buf)
	return {"solvable": ok, "aborted": aborted and not ok, "nodes": nodes, "solution": _path.duplicate() if ok else []}


## 遊戲裡按「提示」用（2026-12-23）：整盤搜尋有些關要算好幾秒到幾十秒，畫面會卡住，所以分兩段、有時間上限：
## 1. known 裡的解法（上一次提示、關卡內建）從目前盤面還走得通就直接用
## 2. 沒有才搜尋：先消的先走、其餘隨機，走不通就換個開頭重來（一條路走到底很容易困在死路裡）；時間到就回報 aborted
func hint_from(board: ABoard, known: Array = [], budget_ms: int = 1000) -> Dictionary:
	_copy(board)
	var t0 := Time.get_ticks_msec()
	for sol: Array in known:
		var got := _follow(sol, board.alive, board.buffer)
		if not got.is_empty():
			return {"solvable": true, "aborted": false, "solution": got}
	_rng.seed = board.alive
	_dead = {}
	nodes = 0
	_deadline = t0 + budget_ms
	var ok := false
	var spare := 60
	while not ok:
		_path = []
		aborted = false
		_limit = nodes + spare
		spare = mini(spare + 20, 1500)
		ok = _dfs_luck(board.alive, board.buffer)
		if not ok and (not aborted or Time.get_ticks_msec() > _deadline):
			break  # 全部找過了（真的無解），或時間到
	_deadline = 0
	return {"solvable": ok, "aborted": aborted and not ok, "solution": _path.duplicate() if ok else []}


## 和 _dfs 一樣找解，但同樣好的步驟隨機挑、步數用完就換個開頭重來；走過的死路（_dead）一直記著
func _dfs_luck(mask: int, buf: Array[int]) -> bool:
	if mask == 0:
		return buf.is_empty()
	var code := _code(buf)
	if not _dead.has(code):
		_dead[code] = {}
	if _dead[code].has(mask):
		return false
	nodes += 1
	if nodes > _limit or Time.get_ticks_msec() > _deadline:
		aborted = true
		return false
	var removed := n - ABoard.popcount(mask)
	var moves := []
	for i in n:
		if can_go(i, mask, removed):
			moves.append([float(_rank(buf, i, removed)) + _rng.randf() * 1.4, i])
	moves.sort()
	for k in range(moves.size() - 1, -1, -1):
		var mv := _move(int(moves[k][1]), mask, buf)
		if mv.is_empty():
			continue
		_path.append(int(moves[k][1]))
		if _dfs_luck(mv[0], mv[1]):
			return true
		_path.pop_back()
		if aborted:
			return false
	_dead[code][mask] = true
	return false


## 照 sol 的順序走（已經滑出的跳過）；走得完而且托盤消光就回傳剩下的步驟，否則空陣列
func _follow(sol: Array, mask: int, buf: Array[int]) -> Array:
	var out := []
	for v in sol:
		var i := int(v)
		if (mask & (1 << i)) == 0:
			continue
		var mv := _move(i, mask, buf)
		if mv.is_empty():
			return []
		out.append(i)
		mask = mv[0]
		buf = mv[1]
	return out if mask == 0 and buf.is_empty() else []


## 窮舉所有可到達狀態，計算陷阱數（還沒輸、但已經不可能贏的狀態）
func analyze(limit: int = 200000) -> Dictionary:
	_limit = limit
	_memo = {}
	_memo_size = 0
	aborted = false
	var empty: Array[int] = []
	var win := _eval(_full(), empty)
	var traps := 0
	for code in _memo:
		for k in _memo[code]:
			if not _memo[code][k]:
				traps += 1
	return {"winnable": win, "states": _memo_size, "traps": traps, "complete": not aborted}


func _eval(mask: int, buf: Array[int]) -> bool:
	if mask == 0:
		return buf.is_empty()
	var code := _code(buf)
	if not _memo.has(code):
		_memo[code] = {}
	var mm: Dictionary = _memo[code]
	if mm.has(mask):
		return mm[mask]
	if _memo_size >= _limit:
		aborted = true
		return true
	var win := false
	for i in n:
		var mv := _move(i, mask, buf)
		if mv.is_empty():
			continue
		if _eval(mv[0], mv[1]):
			win = true
	mm[mask] = win
	_memo_size += 1
	return win


## 依序走一組解，檢查每一步都能滑出、最後過關（生成器驗證用）
func replay_ok(solution: Array) -> bool:
	var mask := _full()
	var buf: Array[int] = []
	for i in solution:
		var mv := _move(int(i), mask, buf)
		if mv.is_empty():
			return false
		mask = mv[0]
		buf = mv[1]
	return mask == 0 and buf.is_empty()


## 沿著解的路徑，每一步平均有幾個「能滑出」的方塊（不管顏色）
func avg_choices(solution: Array) -> float:
	if solution.is_empty():
		return 0.0
	var mask := _full()
	var total := 0
	for i in solution:
		var removed := n - ABoard.popcount(mask)
		for j in n:
			if can_go(j, mask, removed):
				total += 1
		mask &= ~(1 << int(i))
		if partner[int(i)] >= 0:
			mask &= ~(1 << partner[int(i)])
	return float(total) / solution.size()


## 隨機玩家：每步從「能滑出」的方塊中隨機點一個（不會故意撞牆）
func random_win_rate(runs: int, seed_value: int) -> float:
	return _playout_rate(runs, seed_value, false)


## 貪婪玩家：能湊三消就先消，其次接在暫存區同色旁邊，最後才隨機（比較像真人的「直覺玩法」）
func greedy_win_rate(runs: int, seed_value: int) -> float:
	return _playout_rate(runs, seed_value, true)


func _playout_rate(runs: int, seed_value: int, greedy: bool) -> float:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var wins := 0
	var cand := PackedInt32Array()
	for r in runs:
		var mask := _full()
		var buf: Array[int] = []
		while mask != 0:
			var removed := n - ABoard.popcount(mask)
			cand.clear()
			for i in n:
				if can_go(i, mask, removed):
					cand.append(i)
			if cand.is_empty():
				break
			if greedy:
				var best := PackedInt32Array()
				var best_rank := -1
				for i in cand:
					var rank := _rank(buf, i, removed)
					if rank > best_rank:
						best_rank = rank
						best.clear()
					if rank == best_rank:
						best.append(i)
				cand = best
			var pick := cand[rng.randi_range(0, cand.size() - 1)]
			var mv := _move(pick, mask, buf)
			if mv.is_empty():
				break
			mask = mv[0]
			buf = mv[1]
		if mask == 0 and buf.is_empty():
			wins += 1
	return float(wins) / runs
