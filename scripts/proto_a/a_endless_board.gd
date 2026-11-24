extends "res://scripts/proto_a/a_board.gd"
## 無限模式（2026-11-24）：方塊一直從上面掉下來。
##
## - 盤面 6×9、有重力、暫存區 group 規則（同色自動排在一起）、暫存區 6 格（重力下能點的方塊少，比主線多 1 格）、
##   愛心 3 顆，不能用道具
## - 不會卡死：沒有任何方塊能滑出時，最高那一列頂端的方塊自動轉成朝上（頂端往上一定走得出去）
## - 每滑出 interval() 次就從上面掉下一排新方塊（落在每一列的最上面）；某一列已經滿了還要往下掉 → 盤面滿了，失敗
## - 盤面清空不算過關：馬上再掉一排（獎勵分數）
## - 掉下來的方塊只由「這一週」和「第幾排」決定（和玩家怎麼玩無關），同一週所有人遇到的方塊完全相同，排行榜才公平
## - 顏色用「袋子」抽：每袋每色 3 個，所以總數一直是 3 的倍數，不會有永遠湊不齊的顏色
## - 越後面顏色越多、掉得越快，並開始出現炸彈、變色龍（偶爾有彩虹救命）
## - 方塊編號只能到 60（位元集合），所以每次掉新方塊時把盤面重新編號（變色龍、炸彈、轉向的狀態換算成新的起始值）
## 計分：每滑出一塊 1 分、每消一組 10 分、盤面清空 50 分。

const W := 6
const H := 9
const START_ROWS := 3
const CAPACITY := 6

var week := ""
var rows := 0          # 已經掉了幾排（決定難度和亂數）
var since := 0         # 上次掉落後滑出了幾次
var score := 0
var triples := 0
var exits := 0
var _bag: Array[int] = []
var _bag_colors := 0


## 開新的一局
func start_game(week_id: String) -> void:
	week = week_id
	rows = 0
	since = 0
	score = 0
	triples = 0
	exits = 0
	_bag = []
	_bag_colors = 0
	load_level({"width": W, "height": H, "colors": 3, "blocks": [], "gravity": true, "buffer_rule": "group"})
	capacity = CAPACITY
	for k in START_ROWS:
		spawn_row()


## 這一排之後要再滑出幾次才掉下一排
func interval() -> int:
	return maxi(2, 5 - floori(rows / 8.0))


## 第 n 排時的顏色數
static func colors_at(n: int) -> int:
	return 3 if n < 10 else (4 if n < 24 else 5)


func _rng(salt: String) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash("endless|%s|%d|%s" % [week, rows, salt])
	return r


func _draw_color(r: RandomNumberGenerator, k: int) -> int:
	if _bag.is_empty() or _bag_colors != k:
		_bag = []
		_bag_colors = k
		for c in k:
			for t in 3:
				_bag.append(c)
		for i in range(_bag.size() - 1, 0, -1):
			var j := r.randi_range(0, i)
			var tmp := _bag[i]
			_bag[i] = _bag[j]
			_bag[j] = tmp
	return _bag.pop_back()


func tap(i: int) -> Dictionary:
	var res := super.tap(i)
	if res["type"] != "exit":
		return res
	since += 1
	for e: Dictionary in [res, res.get("pair", {})]:
		if e.is_empty():
			continue
		exits += 1
		score += 1
		if bool(e["cleared"]):
			triples += 1
			score += 10
	if state == State.WON:
		state = State.PLAYING  # 清空不算結束：獎勵分數，馬上再掉一排
		score += 50
		res["board_clear"] = true
		since = interval()
	elif state == State.LOST and lose_reason == "leftover":
		state = State.PLAYING  # 盤面空了但暫存區還有方塊：不加分，馬上再掉一排接著玩
		lose_reason = ""
		since = interval()
	history.clear()  # 不能撤銷，不用留
	if not spawn_due():
		res["unstuck"] = ensure_move()
	return res


## 沒有任何方塊能滑出時，把最高那一列頂端的方塊轉成朝上。回傳被轉的方塊（沒轉 = -1）
func ensure_move() -> int:
	if state != State.PLAYING or alive == 0:
		return -1
	var top := -1
	for i in pos.size():
		if not is_alive(i):
			continue
		if can_exit(i):
			return -1
		if top < 0 or pos[i].y < pos[top].y or (pos[i].y == pos[top].y and pos[i].x < pos[top].x):
			top = i
	dir[top] = 0
	if kind[top] == Kind.ROTATOR:
		kind[top] = Kind.NORMAL
	return top


## 該掉新的一排了嗎
func spawn_due() -> bool:
	return state == State.PLAYING and since >= interval()


## 掉下一排：回傳新方塊的編號（重新編號後）；盤面滿了就失敗（lose_reason = "full"）
func spawn_row() -> Array[int]:
	var out: Array[int] = []
	var r := _rng("row")
	var k := colors_at(rows)
	var n := mini(W, 4 + floori(rows / 6.0))
	var cols: Array[int] = []
	for x in W:
		cols.append(x)
	for i in range(cols.size() - 1, 0, -1):
		var j := r.randi_range(0, i)
		var tmp := cols[i]
		cols[i] = cols[j]
		cols[j] = tmp
	cols = cols.slice(0, n)
	cols.sort()
	# 目前的方塊（換算成新的起始值：變色龍的顏色、炸彈剩下的引信、轉向的方向）
	var blocks := []
	var height_of := PackedInt32Array()
	height_of.resize(W)
	for i in pos.size():
		if not is_alive(i):
			continue
		var kd := kind[i]
		var pr := param[i]
		if kd == Kind.BOMB:
			pr = fuse_left(i)
		blocks.append([pos[i].x, pos[i].y, current_color(i), current_dir(i), kd, pr])
		height_of[pos[i].x] += 1
	var first_new := blocks.size()
	var full := false
	for x in cols:
		if height_of[x] >= H:
			full = true
			continue
		var d := 0  # 朝上 55%、左右各 17%、朝下 11%
		var roll := r.randf()
		if roll < 0.17:
			d = 1
		elif roll < 0.34:
			d = 3
		elif roll < 0.45:
			d = 2
		var kd := Kind.NORMAL
		var pr := 0
		var sp := r.randf()
		if rows >= 6 and sp < 0.08:
			kd = Kind.BOMB
			pr = 6 + r.randi_range(0, 3)
		elif rows >= 12 and sp < 0.2:
			kd = Kind.CHAMELEON
		elif sp > 0.97:
			kd = Kind.RAINBOW
		blocks.append([x, H - 1 - height_of[x], _draw_color(r, k), d, kd, pr])
		height_of[x] += 1
	rows += 1
	since = 0
	var keep_buf := buffer.duplicate()
	var keep := [hearts, bumps, moves, capacity]
	load_level({"width": W, "height": H, "colors": maxi(k, num_colors), "blocks": blocks, "gravity": true, "buffer_rule": "group"})
	buffer = keep_buf
	hearts = keep[0]
	bumps = keep[1]
	moves = keep[2]
	capacity = keep[3]
	for i in range(first_new, pos.size()):
		out.append(i)
	if full:
		state = State.LOST
		lose_reason = "full"
	else:
		ensure_move()
	return out


## 無限模式不能撤銷
func can_undo() -> bool:
	return false


## 最高的一列有幾塊（快滿時畫面提醒）
func tallest() -> int:
	var h := PackedInt32Array()
	h.resize(W)
	var m := 0
	for i in pos.size():
		if is_alive(i):
			h[pos[i].x] += 1
			m = maxi(m, h[pos[i].x])
	return m
