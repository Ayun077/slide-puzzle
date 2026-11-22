extends RefCounted
## 原型 A「箭頭 × 暫存區」的盤面規則（純資料，不依賴 Node）
##
## - 點一下方塊：路徑淨空 → 滑出盤面進入暫存區；被擋住 → 彈回並扣 1 顆愛心
## - 暫存區湊到 3 個同色 → 自動消除
## - 勝利：盤面清空；失敗：暫存區滿 5 格、或愛心用完

const DIRS: Array[Vector2i] = [Vector2i(0, -1), Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 0)]  # 上右下左
const BUFFER_SIZE := 5
const MATCH := 3
const MAX_HEARTS := 3
const MAX_BLOCKS := 60  # 位元集合用 64 位元整數，保留餘裕

enum State { PLAYING, WON, LOST }

var width := 6
var height := 8
var num_colors := 3
var pos: Array[Vector2i] = []
var color := PackedInt32Array()
var dir := PackedInt32Array()
var path_mask := PackedInt64Array()  # path_mask[i]：位於方塊 i 滑出路徑上的方塊位元
var alive := 0
var buffer: Array[int] = []
var hearts := MAX_HEARTS
var bumps := 0
var moves := 0
var state: int = State.PLAYING
var lose_reason := ""
var history: Array = []  # 每一步之前的狀態快照（撤銷用）
var _grid := PackedInt32Array()


func load_level(d: Dictionary) -> void:
	width = int(d["width"])
	height = int(d["height"])
	num_colors = int(d["colors"])
	pos.clear()
	color = PackedInt32Array()
	dir = PackedInt32Array()
	for b in d["blocks"]:
		pos.append(Vector2i(int(b[0]), int(b[1])))
		color.append(int(b[2]))
		dir.append(int(b[3]))
	assert(pos.size() <= MAX_BLOCKS)
	_grid = PackedInt32Array()
	_grid.resize(width * height)
	_grid.fill(-1)
	for i in pos.size():
		_grid[pos[i].y * width + pos[i].x] = i
	path_mask = compute_path_masks(width, height, pos, dir)
	reset()


func reset() -> void:
	alive = (1 << pos.size()) - 1
	buffer.clear()
	hearts = MAX_HEARTS
	bumps = 0
	moves = 0
	state = State.PLAYING
	lose_reason = ""
	history.clear()


static func compute_path_masks(w: int, h: int, p: Array[Vector2i], d: PackedInt32Array) -> PackedInt64Array:
	var grid := {}
	for i in p.size():
		grid[p[i]] = i
	var out := PackedInt64Array()
	out.resize(p.size())
	for i in p.size():
		var m := 0
		var step: Vector2i = DIRS[d[i]]
		var c: Vector2i = p[i] + step
		while c.x >= 0 and c.y >= 0 and c.x < w and c.y < h:
			if grid.has(c):
				m |= 1 << int(grid[c])
			c += step
		out[i] = m
	return out


func block_count() -> int:
	return pos.size()


func remaining() -> int:
	var c := 0
	var m := alive
	while m != 0:
		m &= m - 1
		c += 1
	return c


func is_alive(i: int) -> bool:
	return i >= 0 and i < pos.size() and (alive & (1 << i)) != 0


func block_at(cell: Vector2i) -> int:
	if cell.x < 0 or cell.y < 0 or cell.x >= width or cell.y >= height:
		return -1
	var i := _grid[cell.y * width + cell.x]
	return i if is_alive(i) else -1


func can_exit(i: int) -> bool:
	return is_alive(i) and (alive & path_mask[i]) == 0


func exitable() -> Array[int]:
	var out: Array[int] = []
	for i in pos.size():
		if can_exit(i):
			out.append(i)
	return out


## 沿箭頭方向第一個擋住的方塊；沒有則回傳 -1
func blocker_of(i: int) -> int:
	var step: Vector2i = DIRS[dir[i]]
	var c: Vector2i = pos[i] + step
	while c.x >= 0 and c.y >= 0 and c.x < width and c.y < height:
		var j := block_at(c)
		if j >= 0:
			return j
		c += step
	return -1


func tap(i: int) -> Dictionary:
	if state != State.PLAYING or not is_alive(i):
		return {"type": "none"}
	history.append(_snapshot())
	var b := blocker_of(i)
	if b >= 0:
		hearts -= 1
		bumps += 1
		if hearts <= 0:
			state = State.LOST
			lose_reason = "hearts"
		return {"type": "bump", "block": i, "blocker": b}
	alive &= ~(1 << i)
	moves += 1
	var c := color[i]
	var slot := _insert_buffer(c)
	var before := buffer.duplicate()
	var cleared := false
	if buffer.count(c) >= MATCH:
		for k in MATCH:
			buffer.erase(c)
		cleared = true
	if alive == 0:
		state = State.WON
	elif buffer.size() >= BUFFER_SIZE:
		state = State.LOST
		lose_reason = "buffer"
	return {"type": "exit", "block": i, "color": c, "slot": slot, "buffer_before": before, "cleared": cleared}


func can_undo() -> bool:
	return not history.is_empty()


## 撤銷上一步（包含撞牆扣掉的愛心、以及導致失敗的那一步）
func undo() -> bool:
	if history.is_empty():
		return false
	var s: Dictionary = history.pop_back()
	alive = s["alive"]
	buffer = s["buffer"]
	hearts = s["hearts"]
	bumps = s["bumps"]
	moves = s["moves"]
	state = s["state"]
	lose_reason = s["lose_reason"]
	return true


func _snapshot() -> Dictionary:
	return {"alive": alive, "buffer": buffer.duplicate(), "hearts": hearts, "bumps": bumps, "moves": moves, "state": state, "lose_reason": lose_reason}


## 同色排在一起（顯示用），回傳插入位置
func _insert_buffer(c: int) -> int:
	var at := buffer.size()
	for k in range(buffer.size() - 1, -1, -1):
		if buffer[k] == c:
			at = k + 1
			break
	buffer.insert(at, c)
	return at


func to_level_blocks() -> Array:
	var out := []
	for i in pos.size():
		out.append([pos[i].x, pos[i].y, color[i], dir[i]])
	return out
