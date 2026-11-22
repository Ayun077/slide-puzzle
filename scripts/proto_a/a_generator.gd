extends RefCounted
## 原型 A 關卡生成器（反向生成）
##
## 1. 先決定「玩家的滑出順序」對應的顏色序列，保證照這個順序玩時暫存區不會超過 max_buffer。
## 2. 從空盤面開始，依「倒過來的順序」一次放回一個方塊；
##    放回的方塊在當下（只有已放回的方塊存在時）必須能沿箭頭滑出。
## 照放回順序倒著玩就一定能過關，所以每關必定有解（解題器會再驗證一次）。
##
## 修改演算法時要升 VERSION，並保留舊版程式（每日挑戰依賴可重現性）。

const VERSION := 1
const ABoard = preload("res://scripts/proto_a/a_board.gd")

## params:
##   width, height  盤面大小
##   colors         顏色數
##   count          方塊數（3 的倍數，≤ 60）
##   max_buffer     預定解法中暫存區最多同時放幾格（2～4，越大越容易讓隨機玩家塞爆）
##   tangle         互相阻擋的傾向（0 = 隨機擺放，越大越常把方塊擺在別人的路徑上）
static func generate(params: Dictionary, seed_value: int) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	for attempt in 50:
		var d := _try(params, rng)
		if not d.is_empty():
			d["seed"] = seed_value
			d["generator_version"] = VERSION
			d["params"] = params.duplicate()
			return d
	return {}


static func _try(params: Dictionary, rng: RandomNumberGenerator) -> Dictionary:
	var w := int(params["width"])
	var h := int(params["height"])
	var k := int(params["colors"])
	var n := int(params["count"])
	var max_buffer := int(params.get("max_buffer", 3))
	var tangle := float(params.get("tangle", 1.0))
	assert(n % 3 == 0 and n <= ABoard.MAX_BLOCKS and n <= w * h)

	var seq := color_sequence(n, k, max_buffer, rng)
	if seq.is_empty():
		return {}

	var occupied := {}
	var cover := PackedInt32Array()
	cover.resize(w * h)
	var placed := []  # [x, y, dir]，依放回順序
	for step in n:
		var cands := []
		var weights := PackedFloat32Array()
		var total := 0.0
		for y in h:
			for x in w:
				var cell := Vector2i(x, y)
				if occupied.has(cell):
					continue
				for d in 4:
					if _path_clear(cell, d, w, h, occupied):
						var wt := pow(1.0 + cover[y * w + x], tangle)
						# 越早放回的方塊越晚被滑出，內圈格子要趁早填，否則之後路徑會被封死
						var depth := mini(mini(x, w - 1 - x), mini(y, h - 1 - y))
						wt *= pow(1.0 + depth, 3.0 * (1.0 - float(step) / n))
						cands.append([x, y, d])
						weights.append(wt)
						total += wt
		if cands.is_empty():
			return {}
		var r := rng.randf() * total
		var pick := cands.size() - 1
		for ci in cands.size():
			r -= weights[ci]
			if r <= 0.0:
				pick = ci
				break
		var p: Array = cands[pick]
		var pc := Vector2i(int(p[0]), int(p[1]))
		occupied[pc] = true
		placed.append(p)
		# 這個方塊之後會經過的格子：之後放在那裡的方塊會擋住它
		var step_v: Vector2i = ABoard.DIRS[int(p[2])]
		var c := pc + step_v
		while c.x >= 0 and c.y >= 0 and c.x < w and c.y < h:
			cover[c.y * w + c.x] += 1
			c += step_v

	var blocks := []
	for step in n:
		var p: Array = placed[step]
		# 最後放回的方塊最先被滑出
		blocks.append([int(p[0]), int(p[1]), int(seq[n - 1 - step]), int(p[2])])
	blocks.sort_custom(func(a, b): return a[1] < b[1] or (a[1] == b[1] and a[0] < b[0]))
	return {"width": w, "height": h, "colors": k, "blocks": blocks}


static func _path_clear(cell: Vector2i, d: int, w: int, h: int, occupied: Dictionary) -> bool:
	var step: Vector2i = ABoard.DIRS[d]
	var c := cell + step
	while c.x >= 0 and c.y >= 0 and c.x < w and c.y < h:
		if occupied.has(c):
			return false
		c += step
	return true


## 產生滑出順序的顏色序列：每色數量是 3 的倍數，照順序玩時暫存區始終 ≤ max_buffer
static func color_sequence(n: int, k: int, max_buffer: int, rng: RandomNumberGenerator) -> Array:
	var triples := n / 3
	k = mini(k, triples)
	for attempt in 300:
		var quota := PackedInt32Array()
		quota.resize(k)
		for c in k:
			quota[c] = 3
		for t in triples - k:
			quota[rng.randi_range(0, k - 1)] += 3
		var counts := PackedInt32Array()
		counts.resize(k)
		var size := 0
		var seq := []
		var ok := true
		for step in n:
			var opts: Array[int] = []
			for c in k:
				if quota[c] <= 0:
					continue
				var ns := size - counts[c] if counts[c] == 2 else size + 1
				if ns > max_buffer:
					continue
				# 走完這步若暫存區已到上限，必須還有某色湊成 2 個可以接著消，否則會走進死路
				if ns == max_buffer and counts[c] != 2:
					var has_pair := counts[c] == 1
					for c2 in k:
						if c2 != c and counts[c2] == 2:
							has_pair = true
					if not has_pair:
						continue
				opts.append(c)
			if opts.is_empty():
				ok = false
				break
			var pc := opts[rng.randi_range(0, opts.size() - 1)]
			if counts[pc] == 2:
				size -= 2
				counts[pc] = 0
			else:
				counts[pc] += 1
				size += 1
			quota[pc] -= 1
			seq.append(pc)
		if ok:
			return seq
	return []
