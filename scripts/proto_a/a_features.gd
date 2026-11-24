extends RefCounted
## 在已經有解的關卡上「加裝」特殊方塊（純資料）。依據關卡的解（滑出順序）挑位置，加完再用解題器重播驗證，
## 所以加完一定還有解：
## - 轉向箭頭：方塊 i 在解中第 t 個滑出、當時朝 d → 起始方向設為 (d − t) mod 4，滑出那一刻剛好朝 d
## - 鎖與鑰匙：挑解中較晚滑出的方塊當鎖、比它早滑出的當鑰匙
## - 問號：挑上下左右都被方塊包圍的位置（一開始看不到顏色）
## - 彩虹：照解模擬暫存區，挑「一起被消掉的三個」整組換成彩虹（不進暫存區，原本就會成組消失，不影響其他消除）
## - 變色龍（2026-11-24）：方塊 i 在解中第 t 個滑出、當時是顏色 c → 起始顏色設為 (c − t) mod 顏色數
## - 炸彈：挑解中較早滑出的方塊（前 45%，第 t 個），引信 = t + 1 + 0～2 步餘裕
## - 綁定：挑解中「緊接著滑出、位置相鄰」的兩塊綁在一起，解裡拿掉第二塊（點第一塊就兩塊一起走）。
##   第 t 步時第二塊的路上只可能有第一塊（綁定時不算擋路），暫存區進入順序也和原解相同，所以仍然有解
## 失敗（驗證不過）就換一組亂數重挑，最多 30 次；最後仍不行就少加一些。

const ABoard = preload("res://scripts/proto_a/a_board.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const K := ABoard.Kind


## feats: {"locks": 組數, "questions": 個數, "rotators": 個數, "rainbow": 是否加一組彩虹,
##         "chameleons": 個數, "bombs": 個數, "ties": 組數（重力關不加綁定）}
## 回傳加裝後的關卡（不改動傳入的 d）；d 必須有 "solution"
static func decorate(d: Dictionary, feats: Dictionary, rng: RandomNumberGenerator) -> Dictionary:
	var want := feats.duplicate()
	for attempt in 30:
		var out := _try(d, want, rng)
		if not out.is_empty():
			return out
		# 每失敗 10 次就把要求降一點
		if attempt % 10 == 9:
			for key in ["locks", "rotators", "questions", "chameleons", "bombs", "ties"]:
				want[key] = maxi(0, int(want.get(key, 0)) - 1)
	return d.duplicate(true)


static func _try(d: Dictionary, feats: Dictionary, rng: RandomNumberGenerator) -> Dictionary:
	var out := d.duplicate(true)
	var blocks: Array = out["blocks"]
	var n := blocks.size()
	for b in blocks:
		while b.size() < 6:
			b.append(0)
	var sol: Array = out["solution"]
	var t_of := {}
	for t in sol.size():
		t_of[int(sol[t])] = t
	var free: Array[int] = []
	for i in n:
		if int(blocks[i][4]) == K.NORMAL:
			free.append(i)
	_shuffle(free, rng)

	# 彩虹：照解模擬，找一起被消掉的三個
	if bool(feats.get("rainbow", false)):
		var triples := _cleared_triples(out)
		if not triples.is_empty():
			var tri: Array = triples[rng.randi_range(0, triples.size() - 1)]
			for i in tri:
				blocks[int(i)][4] = K.RAINBOW
				free.erase(int(i))

	# 轉向箭頭
	for k in int(feats.get("rotators", 0)):
		if free.is_empty():
			break
		var i: int = free.pop_back()
		var t: int = t_of[i]
		blocks[i][3] = posmod(int(blocks[i][3]) - t, 4)
		blocks[i][4] = K.ROTATOR

	# 鎖與鑰匙：鎖在解的後半段，鑰匙比鎖早
	for g in int(feats.get("locks", 0)):
		var lock := -1
		for i in free:
			if t_of[i] >= n / 3:
				lock = i
				break
		if lock < 0:
			break
		free.erase(lock)
		var key := -1
		for i in free:
			if t_of[i] < t_of[lock]:
				key = i
				break
		if key < 0:
			break
		free.erase(key)
		blocks[lock][4] = K.LOCK
		blocks[lock][5] = g + 1
		blocks[key][4] = K.KEY
		blocks[key][5] = g + 1

	# 問號：四周都被方塊包圍的位置
	var occupied := {}
	for b in blocks:
		occupied[Vector2i(int(b[0]), int(b[1]))] = true
	var q := 0
	for i in free.duplicate():
		if q >= int(feats.get("questions", 0)):
			break
		var p := Vector2i(int(blocks[i][0]), int(blocks[i][1]))
		var closed := true
		for dv in ABoard.DIRS:
			var c: Vector2i = p + dv
			if c.x < 0 or c.y < 0 or c.x >= int(out["width"]) or c.y >= int(out["height"]):
				continue
			if not occupied.has(c):
				closed = false
				break
		if closed:
			blocks[i][4] = K.QUESTION
			free.erase(i)
			q += 1

	# 變色龍
	var k_colors := int(out["colors"])
	for c in int(feats.get("chameleons", 0)):
		if free.is_empty():
			break
		var i: int = free.pop_back()
		blocks[i][2] = posmod(int(blocks[i][2]) - int(t_of[i]), k_colors)
		blocks[i][4] = K.CHAMELEON

	# 炸彈：解的前 45% 裡、不是第一步的方塊（引信短一點才有壓力）
	var nbomb := int(feats.get("bombs", 0))
	for i in free.duplicate():
		if nbomb <= 0:
			break
		var t: int = t_of[i]
		if t < 2 or t > n * 0.45:
			continue
		blocks[i][4] = K.BOMB
		blocks[i][5] = t + 1 + rng.randi_range(0, 2)
		free.erase(i)
		nbomb -= 1

	# 綁定：解中相鄰兩步、位置上下左右相鄰的兩塊
	var new_sol := sol.duplicate()
	var nties := int(feats.get("ties", 0))
	if nties > 0 and not bool(out.get("gravity", false)):
		var is_free := {}
		for i in free:
			is_free[i] = true
		var ts := []
		for t in sol.size() - 1:
			var a := int(sol[t])
			var b := int(sol[t + 1])
			var pa := Vector2i(int(blocks[a][0]), int(blocks[a][1]))
			var pb := Vector2i(int(blocks[b][0]), int(blocks[b][1]))
			if is_free.has(a) and is_free.has(b) and absi(pa.x - pb.x) + absi(pa.y - pb.y) == 1:
				ts.append(t)
		_shuffle(ts, rng)
		var used := {}
		var g := 0
		for t: int in ts:
			if g >= nties:
				break
			if used.has(t) or used.has(t + 1) or used.has(t - 1):
				continue
			used[t] = true
			used[t + 1] = true
			var a := int(sol[t])
			var b := int(sol[t + 1])
			g += 1
			for i in [a, b]:
				blocks[i][4] = K.TIED
				blocks[i][5] = g
			new_sol = new_sol.filter(func(x: Variant) -> bool: return int(x) != b)

	var s := ASolver.new()
	s.setup(out)
	if not s.replay_ok(new_sol):
		return {}
	out["solution"] = new_sol
	out["features"] = feats.duplicate()
	return out


## 照關卡的解模擬暫存區，回傳每次被一起消掉的三個方塊編號
static func _cleared_triples(d: Dictionary) -> Array:
	var b := ABoard.new()
	b.load_level(d)
	var ids: Array[int] = []
	var out := []
	for i in d["solution"]:
		var left := b.buffer_rule == "side" and b.current_dir(int(i)) == 3
		var res := b.tap(int(i))
		if res["type"] != "exit" or res["rainbow"]:
			continue
		if left:
			ids.insert(0, int(i))
		else:
			ids.append(int(i))
		var cs: Array = res["cleared_slots"]
		if not cs.is_empty():
			var tri := []
			for k in range(cs.size() - 1, -1, -1):
				tri.append(ids[int(cs[k])])
				ids.remove_at(int(cs[k]))
			out.append(tri)
	return out


static func _shuffle(a: Array, rng: RandomNumberGenerator) -> void:
	for k in range(a.size() - 1, 0, -1):
		var j := rng.randi_range(0, k)
		var tmp = a[k]
		a[k] = a[j]
		a[j] = tmp
