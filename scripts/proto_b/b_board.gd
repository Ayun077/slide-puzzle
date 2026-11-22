extends RefCounted
## 原型 B「六角自動分類 × 重力」盤面規則（純資料，不依賴 Node）
##
## 座標：軸座標 (q, r)，平頂六角格。
## - 下方每次提供 3 疊；3 疊都放完才補新的 3 疊
## - 放下後：處理中的疊會把「頂端同色」的相鄰疊的頂端整段吸過來，可連鎖
## - 單一疊頂端同色達 10 片 → 消除，得分 = 片數
## - 每放 5 次，盤面朝預告的方向傾斜：所有疊沿該方向滑到擋住為止，再觸發一次自動分類
## - 達到目標分數 → 勝利；盤面沒有空格 → 失敗

const DIRS: Array[Vector2i] = [
	Vector2i(1, 0), Vector2i(1, -1), Vector2i(0, -1),
	Vector2i(-1, 0), Vector2i(-1, 1), Vector2i(0, 1),
]
const DIR_NAMES := ["右下", "右上", "上", "左上", "左下", "下"]
const CLEAR_COUNT := 10
const TILT_EVERY := 5
const OFFER_COUNT := 3
const SQRT3 := 1.7320508075688772

enum State { PLAYING, WON, LOST }

var radius := 3
var cells: Array[Vector2i] = []
var index := {}  # Vector2i -> int
var nbdir: Array[PackedInt32Array] = []  # nbdir[c][d]：方向 d 的鄰格，-1 = 沒有
var stacks: Array[PackedByteArray] = []
var offers: Array[PackedByteArray] = []
var num_colors := 4
var target := 100
var stack_min := 2
var stack_max := 6
var max_segments := 2
var prefill := 0
var level_seed := 0

var score := 0
var placed := 0
var next_tilt := 0
var state: int = State.PLAYING

var record := false  # 畫面層打開：記錄每個步驟與快照，用來播動畫
var events: Array = []

var _offer_rng := RandomNumberGenerator.new()
var _tilt_rng := RandomNumberGenerator.new()
var _tilt_order := {}


func load_level(d: Dictionary) -> void:
	radius = int(d.get("radius", 3))
	var holes := {}
	for h in d.get("holes", []):
		holes[Vector2i(int(h[0]), int(h[1]))] = true
	cells.clear()
	index.clear()
	for q in range(-radius, radius + 1):
		for r in range(maxi(-radius, -q - radius), mini(radius, -q + radius) + 1):
			var c := Vector2i(q, r)
			if holes.has(c):
				continue
			index[c] = cells.size()
			cells.append(c)
	nbdir.clear()
	for c in cells:
		var arr := PackedInt32Array()
		for d2 in 6:
			arr.append(int(index.get(c + DIRS[d2], -1)))
		nbdir.append(arr)
	num_colors = int(d.get("colors", 4))
	target = int(d.get("target", 100))
	stack_min = int(d.get("stack_min", 2))
	stack_max = int(d.get("stack_max", 6))
	max_segments = int(d.get("max_segments", 2))
	prefill = int(d.get("prefill", 0))
	level_seed = int(d.get("seed", 1))
	_tilt_order.clear()
	reset()


func reset() -> void:
	stacks.clear()
	for c in cells:
		stacks.append(PackedByteArray())
	score = 0
	placed = 0
	state = State.PLAYING
	events = []
	_offer_rng.seed = level_seed
	_tilt_rng.seed = level_seed * 7919 + 17
	# 開局預放的疊（同一關每次都一樣）
	for k in prefill:
		var empties := empty_cells()
		if empties.is_empty():
			break
		var cell := empties[_offer_rng.randi_range(0, empties.size() - 1)]
		stacks[cell] = _make_stack()
	var all: Array[int] = []
	for i in cells.size():
		all.append(i)
	var rec := record
	record = false
	_resolve(all)
	record = rec
	score = 0
	offers.clear()
	_refill()
	next_tilt = _tilt_rng.randi_range(0, 5)


# ---------- 查詢 ----------

static func top_run(s: PackedByteArray) -> int:
	var n := s.size()
	if n == 0:
		return 0
	var t := s[n - 1]
	var k := 1
	while k < n and s[n - 1 - k] == t:
		k += 1
	return k


static func cell_pixel(c: Vector2i) -> Vector2:
	return Vector2(1.5 * c.x, SQRT3 * (c.y + c.x * 0.5))


static func dir_vector(d: int) -> Vector2:
	return cell_pixel(DIRS[d]).normalized()


func empty_cells() -> Array[int]:
	var out: Array[int] = []
	for i in cells.size():
		if stacks[i].is_empty():
			out.append(i)
	return out


func empty_count() -> int:
	var n := 0
	for s in stacks:
		if s.is_empty():
			n += 1
	return n


func moves_until_tilt() -> int:
	return TILT_EVERY - placed % TILT_EVERY


func offers_left() -> int:
	var n := 0
	for o in offers:
		if not o.is_empty():
			n += 1
	return n


# ---------- 操作 ----------

func place(offer_idx: int, cell: int) -> bool:
	if state != State.PLAYING:
		return false
	if offer_idx < 0 or offer_idx >= offers.size() or offers[offer_idx].is_empty():
		return false
	if cell < 0 or cell >= cells.size() or not stacks[cell].is_empty():
		return false
	events = []
	stacks[cell] = offers[offer_idx]
	offers[offer_idx] = PackedByteArray()
	placed += 1
	_emit({"type": "place", "cell": cell, "offer": offer_idx})
	var q: Array[int] = [cell]
	_resolve(q)
	if placed % TILT_EVERY == 0:
		tilt(next_tilt)
		next_tilt = _tilt_rng.randi_range(0, 5)
	_check_end()
	return true


func _check_end() -> void:
	if score >= target:
		state = State.WON
		return
	if offers_left() == 0:
		_refill()
	if empty_count() == 0:
		state = State.LOST


func _refill() -> void:
	offers.clear()
	for k in OFFER_COUNT:
		offers.append(_make_stack())


func _make_stack() -> PackedByteArray:
	var size := _offer_rng.randi_range(stack_min, stack_max)
	var segs := _offer_rng.randi_range(1, mini(max_segments, size))
	var parts := PackedInt32Array()
	for k in segs:
		parts.append(1)
	for k in size - segs:
		parts[_offer_rng.randi_range(0, segs - 1)] += 1
	var out := PackedByteArray()
	var last := -1
	for k in segs:
		var c := _offer_rng.randi_range(0, num_colors - 1)
		if num_colors > 1:
			while c == last:
				c = _offer_rng.randi_range(0, num_colors - 1)
		last = c
		for m in parts[k]:
			out.append(c)
	return out


## 自動分類。queue 裡的格子依序處理：
##   頂端同色達 10 片 → 消除；否則把所有「頂端同色」的鄰疊頂端整段吸過來。
## 每次吸取都會讓盤面上的「色段數」減 1、消除會讓片數減少，所以一定會結束。
func _resolve(queue: Array[int]) -> void:
	var head := 0
	while head < queue.size():
		var c := queue[head]
		head += 1
		var s := stacks[c]
		if s.is_empty():
			continue
		var run := top_run(s)
		var t := s[s.size() - 1]
		if run >= CLEAR_COUNT:
			stacks[c] = s.slice(0, s.size() - run)
			score += run
			_emit({"type": "clear", "cell": c, "count": run, "color": t})
			queue.append(c)
			continue
		var pulled := false
		var nb := nbdir[c]
		for d2 in 6:
			var n := nb[d2]
			if n < 0:
				continue
			var ns := stacks[n]
			if ns.is_empty() or ns[ns.size() - 1] != t:
				continue
			var cnt := top_run(ns)
			stacks[n] = ns.slice(0, ns.size() - cnt)
			var dest := stacks[c].duplicate()
			for k in cnt:
				dest.append(t)
			stacks[c] = dest
			pulled = true
			_emit({"type": "move", "from": n, "to": c, "color": t, "count": cnt})
			queue.append(n)
		if pulled:
			queue.append(c)


func tilt(d: int) -> void:
	var moves := []
	for c in _order_for(d):
		if stacks[c].is_empty():
			continue
		var cur := c
		while true:
			var nxt := nbdir[cur][d]
			if nxt < 0 or not stacks[nxt].is_empty():
				break
			cur = nxt
		if cur != c:
			stacks[cur] = stacks[c]
			stacks[c] = PackedByteArray()
			moves.append([c, cur])
	_emit({"type": "tilt", "dir": d, "moves": moves})
	var q: Array[int] = []
	for i in cells.size():
		if not stacks[i].is_empty():
			q.append(i)
	_resolve(q)


## 傾斜時的處理順序：沿方向最前面的先滑
func _order_for(d: int) -> Array[int]:
	if _tilt_order.has(d):
		return _tilt_order[d]
	var v := dir_vector(d)
	var arr: Array[int] = []
	for i in cells.size():
		arr.append(i)
	arr.sort_custom(func(a: int, b: int) -> bool:
		var pa := cell_pixel(cells[a]).dot(v)
		var pb := cell_pixel(cells[b]).dot(v)
		if absf(pa - pb) > 0.001:
			return pa > pb
		return a < b)
	_tilt_order[d] = arr
	return arr


func _emit(ev: Dictionary) -> void:
	if not record:
		return
	ev["after"] = stacks.duplicate()
	ev["score"] = score
	events.append(ev)


## 給機器人用：試放一疊（不含傾斜），回傳得分與剩餘空格，然後還原
func simulate_place(offer_idx: int, cell: int) -> Dictionary:
	var backup := stacks.duplicate()
	var old_score := score
	var rec := record
	record = false
	stacks[cell] = offers[offer_idx]
	var q: Array[int] = [cell]
	_resolve(q)
	var out := {"gain": score - old_score, "empties": empty_count()}
	stacks = backup
	score = old_score
	record = rec
	return out


## 盤面雜湊（測試可重現性用）
func state_hash() -> int:
	var h := -3750763034362895579  # FNV-1a 64 位元偏移基數（0xcbf29ce484222325）
	for s in stacks:
		for b in s:
			h = (h ^ (b + 1)) * 0x100000001b3
		h = (h ^ 0xff) * 0x100000001b3
	return h
