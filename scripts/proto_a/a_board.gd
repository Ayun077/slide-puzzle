extends RefCounted
## 原型 A「箭頭 × 暫存區」的盤面規則（純資料，不依賴 Node）
##
## - 點一下方塊：路徑淨空 → 滑出盤面進入暫存區；被擋住 → 彈回並扣 1 顆愛心
## - 暫存區消除規則（關卡的 buffer_rule）：
##     "line"  依進入順序排成一排，最右邊連續 3 個同色才消除（主線第 1～20 關）
##     "side"  從哪邊滑出就從哪邊進：往左滑出的放到最左邊、其他方向放到最右邊；
##             只有剛放入那一端連續 3 個同色才消除（第 21 關起）
##     "group" 同色自動排在一起，湊到 3 個就消除（里程碑 1 的舊規則，預設值）
## - 勝利：盤面清空；失敗：暫存區滿 5 格、或愛心用完
##
## 特殊方塊（關卡 blocks 的第 5、6 欄：kind, param）：
##   KEY      鑰匙：一般方塊，滑出後打開同一組（param）的鎖
##   LOCK     鎖：同組的鑰匙全部滑出前點了不會動（不扣愛心）
##   QUESTION 問號：四周（上下左右）沒有空格時看不到顏色；規則上顏色照常
##   ROTATOR  轉向箭頭：每有一個方塊滑出，就順時針轉 90°。
##            目前方向 = (起始方向 + 已滑出的方塊數) mod 4，所以只由「哪些方塊還在」決定
##   RAINBOW  彩虹：滑出後直接消失，不進暫存區（救命用）

const DIRS: Array[Vector2i] = [Vector2i(0, -1), Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 0)]  # 上右下左
const BUFFER_SIZE := 5
const MATCH := 3
const MAX_HEARTS := 3
const MAX_BLOCKS := 60  # 位元集合用 64 位元整數，保留餘裕

enum State { PLAYING, WON, LOST }
enum Kind { NORMAL, KEY, LOCK, QUESTION, ROTATOR, RAINBOW }

var width := 6
var height := 8
var num_colors := 3
var buffer_rule := "group"
var pos: Array[Vector2i] = []
var color := PackedInt32Array()
var dir := PackedInt32Array()          # 起始方向（轉向箭頭會隨滑出數改變，見 current_dir）
var kind := PackedInt32Array()
var param := PackedInt32Array()
var path_mask := PackedInt64Array()    # path_mask[i]：位於方塊 i（起始方向）滑出路徑上的方塊位元
var path4 := PackedInt64Array()        # path4[i*4+d]：方塊 i 朝方向 d 的路徑位元（轉向箭頭用）
var lock_need := PackedInt64Array()    # lock_need[i]：鎖 i 需要先滑出的鑰匙位元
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
var _has_rotator := false


func load_level(d: Dictionary) -> void:
	width = int(d["width"])
	height = int(d["height"])
	num_colors = int(d["colors"])
	buffer_rule = String(d.get("buffer_rule", "group"))
	pos.clear()
	color = PackedInt32Array()
	dir = PackedInt32Array()
	kind = PackedInt32Array()
	param = PackedInt32Array()
	for b in d["blocks"]:
		pos.append(Vector2i(int(b[0]), int(b[1])))
		color.append(int(b[2]))
		dir.append(int(b[3]))
		kind.append(int(b[4]) if b.size() > 4 else Kind.NORMAL)
		param.append(int(b[5]) if b.size() > 5 else 0)
	assert(pos.size() <= MAX_BLOCKS)
	_grid = PackedInt32Array()
	_grid.resize(width * height)
	_grid.fill(-1)
	for i in pos.size():
		_grid[pos[i].y * width + pos[i].x] = i
	path_mask = compute_path_masks(width, height, pos, dir)
	path4 = PackedInt64Array()
	path4.resize(pos.size() * 4)
	for k in 4:
		var dk := PackedInt32Array()
		dk.resize(pos.size())
		dk.fill(k)
		var pm := compute_path_masks(width, height, pos, dk)
		for i in pos.size():
			path4[i * 4 + k] = pm[i]
	lock_need = PackedInt64Array()
	lock_need.resize(pos.size())
	_has_rotator = false
	for i in pos.size():
		if kind[i] == Kind.ROTATOR:
			_has_rotator = true
		if kind[i] == Kind.LOCK:
			for j in pos.size():
				if kind[j] == Kind.KEY and param[j] == param[i]:
					lock_need[i] |= 1 << j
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


static func popcount(m: int) -> int:
	var c := 0
	while m != 0:
		m &= m - 1
		c += 1
	return c


func block_count() -> int:
	return pos.size()


func remaining() -> int:
	return popcount(alive)


func has_rotator() -> bool:
	return _has_rotator


func is_alive(i: int) -> bool:
	return i >= 0 and i < pos.size() and (alive & (1 << i)) != 0


func block_at(cell: Vector2i) -> int:
	if cell.x < 0 or cell.y < 0 or cell.x >= width or cell.y >= height:
		return -1
	var i := _grid[cell.y * width + cell.x]
	return i if is_alive(i) else -1


## 某個盤面狀態（alive 位元）下方塊 i 的方向
func dir_at(i: int, mask: int) -> int:
	if kind[i] == Kind.ROTATOR:
		return (dir[i] + pos.size() - popcount(mask)) % 4
	return dir[i]


func current_dir(i: int) -> int:
	return dir_at(i, alive)


func is_locked(i: int) -> bool:
	return kind[i] == Kind.LOCK and (alive & lock_need[i]) != 0


## 問號方塊：四周（盤面內）都還有方塊時看不到顏色
func is_hidden(i: int) -> bool:
	if kind[i] != Kind.QUESTION or not is_alive(i):
		return false
	for d in DIRS:
		var c := pos[i] + d
		if c.x < 0 or c.y < 0 or c.x >= width or c.y >= height:
			continue
		if block_at(c) < 0:
			return false
	return true


func can_exit(i: int) -> bool:
	return is_alive(i) and not is_locked(i) and (alive & path4[i * 4 + current_dir(i)]) == 0


func exitable() -> Array[int]:
	var out: Array[int] = []
	for i in pos.size():
		if can_exit(i):
			out.append(i)
	return out


## 沿目前箭頭方向第一個擋住的方塊；沒有則回傳 -1
func blocker_of(i: int) -> int:
	var step: Vector2i = DIRS[current_dir(i)]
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
	if is_locked(i):
		return {"type": "locked", "block": i}
	history.append(_snapshot())
	var b := blocker_of(i)
	if b >= 0:
		hearts -= 1
		bumps += 1
		if hearts <= 0:
			state = State.LOST
			lose_reason = "hearts"
		return {"type": "bump", "block": i, "blocker": b, "dir": current_dir(i)}
	var exit_dir := current_dir(i)
	alive &= ~(1 << i)
	moves += 1
	var c := color[i]
	var res := {"type": "exit", "block": i, "color": c, "dir": exit_dir, "slot": -1, "buffer_before": buffer.duplicate(),
		"cleared": false, "cleared_slots": [], "rainbow": kind[i] == Kind.RAINBOW, "rotated": _has_rotator}
	if kind[i] != Kind.RAINBOW:
		var left := buffer_rule == "side" and exit_dir == 3
		res["slot"] = buffer_push(buffer, c, buffer_rule, left)
		res["buffer_before"] = buffer.duplicate()
		var cleared_slots: Array[int] = clear_slots(buffer, c, buffer_rule, left)
		res["cleared_slots"] = cleared_slots
		res["cleared"] = not cleared_slots.is_empty()
		for k in range(cleared_slots.size() - 1, -1, -1):
			buffer.remove_at(cleared_slots[k])
	if alive == 0:
		state = State.WON
	elif buffer.size() >= capacity:
		state = State.LOST
		lose_reason = "buffer"
	return res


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
## line／side 放最右邊（side 且 left = true 時放最左邊）；group：排在同色旁邊
static func buffer_push(buf: Array[int], c: int, rule: String, left: bool = false) -> int:
	if rule == "side" and left:
		buf.insert(0, c)
		return 0
	var at := buf.size()
	if rule == "group":
		for k in range(buf.size() - 1, -1, -1):
			if buf[k] == c:
				at = k + 1
				break
	buf.insert(at, c)
	return at


## 剛放入顏色 c 之後，哪些格子會被消除（由小到大）；不消除回傳空陣列。
## line／side：只有剛放入那一端連續 3 個同色；group：任何 3 個同色（同色本來就排在一起）
static func clear_slots(buf: Array[int], c: int, rule: String, left: bool = false) -> Array[int]:
	var out: Array[int] = []
	var n := buf.size()
	if rule == "side" and left:
		if n >= MATCH and buf[0] == c and buf[1] == c and buf[2] == c:
			out = [0, 1, 2]
		return out
	if rule == "line" or rule == "side":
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


## 暫存區某一端連續同色 c 的數量（0～2），模擬玩家用來判斷「再一個就消」
static func run_of(buf: Array[int], c: int, rule: String, left: bool = false) -> int:
	if rule == "group":
		return buf.count(c)
	var r := 0
	if rule == "side" and left:
		for k in buf.size():
			if buf[k] != c:
				break
			r += 1
		return r
	for k in range(buf.size() - 1, -1, -1):
		if buf[k] != c:
			break
		r += 1
	return r


func to_level_blocks() -> Array:
	var out := []
	for i in pos.size():
		out.append([pos[i].x, pos[i].y, color[i], dir[i], kind[i], param[i]])
	return out
