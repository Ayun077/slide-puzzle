extends RefCounted
## 原型 A「箭頭 × 暫存區」的盤面規則（純資料，不依賴 Node）
##
## - 點一下方塊：路徑淨空 → 滑出盤面進入暫存區；被擋住 → 彈回並扣 1 顆愛心
## - 暫存區消除規則（關卡的 buffer_rule）：
##     "line"  依進入順序排成一排，最右邊連續 3 個同色才消除（主線關卡）
##     "group" 同色自動排在一起，湊到 3 個就消除（里程碑 1 的舊規則，預設值）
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
var buffer_rule := "group"
var pos: Array[Vector2i] = []
var color := PackedInt32Array()
var dir := PackedInt32Array()
var path_mask := PackedInt64Array()  # path_mask[i]：位於方塊 i 滑出路徑上的方塊位元
var alive := 0
var buffer: Array[int] = []
var capacity := BUFFER_SIZE       # 暫存區格數（道具「暫存區 +1 格」可以在本次挑戰加 1）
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
	buffer_rule = String(d.get("buffer_rule", "group"))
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
	capacity = BUFFER_SIZE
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
	var slot := buffer_push(buffer, c, buffer_rule)
	var before := buffer.duplicate()
	var cleared_slots: Array[int] = clear_slots(buffer, c, buffer_rule)
	var cleared := not cleared_slots.is_empty()
	if cleared:
		for k in range(cleared_slots.size() - 1, -1, -1):
			buffer.remove_at(cleared_slots[k])
	if alive == 0:
		state = State.WON
	elif buffer.size() >= capacity:
		state = State.LOST
		lose_reason = "buffer"
	return {"type": "exit", "block": i, "color": c, "slot": slot, "buffer_before": before, "cleared": cleared, "cleared_slots": cleared_slots}


## 道具「暫存區 +1 格」：每次挑戰限用一次。若剛好因暫存區滿而失敗，會回到遊戲中
func expand_buffer() -> bool:
	if capacity > BUFFER_SIZE:
		return false
	capacity += 1
	if state == State.LOST and lose_reason == "buffer" and buffer.size() < capacity:
		state = State.PLAYING
		lose_reason = ""
	return true


## 星數：過關時剩幾顆愛心（撞牆 0／1／2 次 → 3／2／1 星）
func stars() -> int:
	return hearts if state == State.WON else 0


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


## 把顏色 c 放進暫存區，回傳放入的位置。
## line：放在最右邊；group：排在同色旁邊
static func buffer_push(buf: Array[int], c: int, rule: String) -> int:
	var at := buf.size()
	if rule != "line":
		for k in range(buf.size() - 1, -1, -1):
			if buf[k] == c:
				at = k + 1
				break
	buf.insert(at, c)
	return at


## 剛放入顏色 c 之後，哪些格子會被消除（由小到大）；不消除回傳空陣列。
## line：只有最右邊連續 3 個同色；group：任何 3 個同色（同色本來就排在一起）
static func clear_slots(buf: Array[int], c: int, rule: String) -> Array[int]:
	var out: Array[int] = []
	var n := buf.size()
	if rule == "line":
		if n >= MATCH and buf[n - 1] == c and buf[n - 2] == c and buf[n - 3] == c:
			out = [n - 3, n - 2, n - 1]
		return out
	for k in n:
		if buf[k] == c:
			out.append(k)
	if out.size() < MATCH:
		out.clear()
	else:
		out = out.slice(0, MATCH)
	return out


## 暫存區最右邊連續同色 c 的數量（0～2），模擬玩家用來判斷「再一個就消」
static func run_of(buf: Array[int], c: int, rule: String) -> int:
	if rule != "line":
		return buf.count(c)
	var r := 0
	for k in range(buf.size() - 1, -1, -1):
		if buf[k] != c:
			break
		r += 1
	return r


func to_level_blocks() -> Array:
	var out := []
	for i in pos.size():
		out.append([pos[i].x, pos[i].y, color[i], dir[i]])
	return out
