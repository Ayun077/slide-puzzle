extends "res://scripts/proto_a/a_board.gd"
## 推動模式的盤面規則（純資料，不依賴 Node）。沿用 ABoard 的資料與暫存區規則，只改「點方塊」的結果：
##
## - 點方塊 A：沿箭頭方向沒有任何方塊 → A 滑出盤面進暫存區（和主線一樣）
## - 前方有方塊 B → A 滑到 B 旁邊並「推」：從 B 開始、沿同方向連在一起的那一串方塊整串前進 1 格，A 跟著前進到 B 原本的位置
##   - 這一串前方還有空格 → 整串移動，沒有方塊離開
##   - 這一串頂到盤面邊緣 → 最前面那塊被推出盤面進暫存區，其餘前進 1 格
## - 不會撞牆，所以不扣愛心。每關有步數上限（tap_limit），失敗：暫存區滿、或步數用完。勝利是盤面清空。
## 方塊位置會改變，所以 path_mask 在這個模式沒有用。

var taps := 0
var tap_limit := 0  # 0 = 不限步數


func reset() -> void:
	super.reset()
	taps = 0
	# 位置會被推動改變，重新從原始資料建立
	_restore_positions()


var _orig_pos: Array[Vector2i] = []


func load_level(d: Dictionary) -> void:
	_orig_pos = []
	tap_limit = int(d.get("tap_limit", 0))
	for b in d["blocks"]:
		_orig_pos.append(Vector2i(int(b[0]), int(b[1])))
	super.load_level(d)


func _restore_positions() -> void:
	if _orig_pos.size() != pos.size():
		return
	pos = _orig_pos.duplicate()
	_grid = PackedInt32Array()
	_grid.resize(width * height)
	_grid.fill(-1)
	for i in pos.size():
		_grid[pos[i].y * width + pos[i].x] = i


func _inside(c: Vector2i) -> bool:
	return c.x >= 0 and c.y >= 0 and c.x < width and c.y < height


func _cell(c: Vector2i) -> int:
	return _grid[c.y * width + c.x]


func _move(i: int, to: Vector2i) -> void:
	_grid[pos[i].y * width + pos[i].x] = -1
	pos[i] = to
	_grid[to.y * width + to.x] = i


func _remove(i: int) -> void:
	_grid[pos[i].y * width + pos[i].x] = -1
	alive &= ~(1 << i)


## 沿箭頭能不能直接滑出（前方沒有方塊）
func can_exit(i: int) -> bool:
	if not is_alive(i):
		return false
	var step: Vector2i = DIRS[dir[i]]
	var c: Vector2i = pos[i] + step
	while _inside(c):
		if _cell(c) >= 0:
			return false
		c += step
	return true


## 預覽：點 i 會讓哪個方塊離開（-1 = 沒有方塊離開），不改變盤面
func peek_exit(i: int) -> int:
	var step: Vector2i = DIRS[dir[i]]
	var c: Vector2i = pos[i] + step
	while _inside(c) and _cell(c) < 0:
		c += step
	if not _inside(c):
		return i
	var last := -1
	while _inside(c) and _cell(c) >= 0:
		last = _cell(c)
		c += step
	return last if not _inside(c) else -1


## 回傳 {type: "push", block, moves: [[方塊, 起點, 終點]...], exit: 離開的方塊或 -1, exit_dir,
##        color, slot, buffer_before, cleared, cleared_slots}
func tap(i: int) -> Dictionary:
	if state != State.PLAYING or not is_alive(i):
		return {"type": "none"}
	history.append(_snapshot())
	taps += 1
	moves += 1
	var d := dir[i]
	var step: Vector2i = DIRS[d]
	var moves_out := []
	var leaving := -1
	var c: Vector2i = pos[i] + step
	while _inside(c) and _cell(c) < 0:
		c += step
	if not _inside(c):
		# 前方淨空：A 自己滑出
		leaving = i
	else:
		var chain: Array[int] = []
		var q := c
		while _inside(q) and _cell(q) >= 0:
			chain.append(_cell(q))
			q += step
		var start := chain.size() - 1
		if not _inside(q):
			leaving = chain[chain.size() - 1]  # 頂到邊緣：最前面那塊被推出去
			start -= 1
		var leaving_pos := pos[leaving] if leaving >= 0 else Vector2i.ZERO
		if leaving >= 0:
			_remove(leaving)
		for k in range(start, -1, -1):
			var b := chain[k]
			moves_out.append([b, pos[b], pos[b] + step])
			_move(b, pos[b] + step)
		moves_out.append([i, pos[i], c])
		_move(i, c)
		if leaving >= 0:
			pos[leaving] = leaving_pos  # 動畫從它最後的位置滑出去
	var res := {"type": "push", "block": i, "moves": moves_out, "exit": leaving, "exit_dir": d, "cleared": false, "cleared_slots": []}
	if leaving >= 0:
		if leaving == i:
			_remove(i)
		var col := color[leaving]
		res["color"] = col
		res["slot"] = buffer_push(buffer, col, buffer_rule)
		res["buffer_before"] = buffer.duplicate()
		var cs := clear_slots(buffer, col, buffer_rule)
		for k in range(cs.size() - 1, -1, -1):
			buffer.remove_at(cs[k])
		res["cleared"] = not cs.is_empty()
		res["cleared_slots"] = cs
	if alive == 0 and buffer.is_empty():
		state = State.WON
	elif alive == 0:
		state = State.LOST  # 2026-11-25：暫存區也要消光才算過關
		lose_reason = "leftover"
	elif buffer.size() >= capacity:
		state = State.LOST
		lose_reason = "buffer"
	elif tap_limit > 0 and taps >= tap_limit:
		state = State.LOST
		lose_reason = "taps"
	return res


func _snapshot() -> Dictionary:
	var s := super._snapshot()
	s["pos"] = pos.duplicate()
	s["grid"] = _grid.duplicate()
	s["taps"] = taps
	return s


func undo() -> bool:
	if history.is_empty():
		return false
	var s: Dictionary = history[history.size() - 1]
	super.undo()
	pos = s["pos"]
	_grid = s["grid"]
	taps = s["taps"]
	return true


## 星數：步數 ≤ 標準步數 → 3 星；≤ 1.4 倍 → 2 星；其他 → 1 星
func push_stars(par: int) -> int:
	if state != State.WON:
		return 0
	if taps <= par:
		return 3
	if taps <= int(ceil(par * 1.4)):
		return 2
	return 1


## 給解題器用的狀態字串（盤面格子 + 暫存區 + 容量）
func key() -> String:
	var b := PackedByteArray()
	b.resize(_grid.size())
	for k in _grid.size():
		b[k] = _grid[k] + 1
	var s := b.hex_encode() + ":"
	for c in buffer:
		s += str(c)
	return s


func clone():
	var o = get_script().new()
	o.width = width
	o.height = height
	o.num_colors = num_colors
	o.buffer_rule = buffer_rule
	o.color = color
	o.dir = dir
	o.pos = pos.duplicate()
	o._orig_pos = _orig_pos
	o._grid = _grid.duplicate()
	o.alive = alive
	o.buffer = buffer.duplicate()
	o.capacity = capacity
	o.hearts = hearts
	o.state = state
	o.taps = taps
	o.tap_limit = tap_limit
	o.moves = moves
	return o
