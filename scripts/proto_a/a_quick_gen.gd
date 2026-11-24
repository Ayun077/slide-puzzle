extends RefCounted
## 小盤面生成（2026-11-24，森林探險的步道／頭目關用）：沒有像素圖，方塊位置隨機，30 秒左右一關。
##
## 1. 一般盤面用 a_generator.gd；重力盤面用下面的「反向插入」：
##    倒過來看，滑出一塊（上方的往下掉）＝ 在某一列的某個高度插回一塊（上方的往上推）。
##    插回的方塊在插回後的盤面上必須能沿箭頭滑出；它滑出時，比它晚插回的方塊都已經走了，盤面剛好就是插回後的樣子，
##    所以照插回順序倒著玩一定能過關。
## 2. 暫存區用 group 規則（同色自動排在一起），解題器找一組解。
## 3. 用 a_features.gd 加裝特殊方塊（依解挑位置，加完再驗證一次）。
## 同樣的 spec 和種子一定產生同樣的關卡。
##
## spec：{w, h, colors, count（3 的倍數）, max_buffer, tangle, gravity, feats: {...a_features 的參數}}

const ABoard = preload("res://scripts/proto_a/a_board.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const AGen = preload("res://scripts/proto_a/a_generator.gd")
const AFeatures = preload("res://scripts/proto_a/a_features.gd")


static func make(spec: Dictionary, seed_value: int) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var w := int(spec.get("w", 5))
	var h := int(spec.get("h", 6))
	var n := int(spec.get("count", 12))
	var k := int(spec.get("colors", 3))
	var mb := int(spec.get("max_buffer", 3))
	var tangle := float(spec.get("tangle", 1.0))
	for attempt in 30:
		var d: Dictionary
		if bool(spec.get("gravity", false)):
			d = gravity_layout(w, h, n, k, mb, tangle, rng)
		else:
			d = AGen.generate({"width": w, "height": h, "colors": k, "count": n, "max_buffer": mb, "tangle": tangle}, rng.randi())
		if d.is_empty():
			continue
		d["buffer_rule"] = "group"
		var sv := ASolver.new()
		sv.setup(d)
		var r := sv.solve(150000)
		if not r["solvable"]:
			continue
		d["solution"] = r["solution"]
		var feats: Dictionary = spec.get("feats", {})
		if not feats.is_empty():
			d = AFeatures.decorate(d, feats, rng)
		d["spec"] = spec.duplicate(true)
		d["seed"] = seed_value
		return d
	return {}


## 重力盤面（反向插入）：回傳 {width, height, colors, blocks, gravity: true}；失敗回傳 {}
static func gravity_layout(w: int, h: int, n: int, k: int, max_buffer: int, tangle: float, rng: RandomNumberGenerator) -> Dictionary:
	var seq := AGen.color_sequence(n, k, max_buffer, rng)
	if seq.is_empty():
		return {}
	var stacks := []  # stacks[x]：這一列由下往上的方塊編號
	for x in w:
		stacks.append([])
	var dirs := PackedInt32Array()
	dirs.resize(n)
	for step in n:
		var cands := []
		var weights := PackedFloat32Array()
		var total := 0.0
		for x in w:
			var st: Array = stacks[x]
			if st.size() >= h:
				continue
			for kpos in st.size() + 1:
				var grid := _grid_after(stacks, x, kpos, w, h, step)
				var cell := Vector2i(x, h - 1 - kpos)
				for d in 4:
					if not _clear(grid, cell, d, w, h):
						continue
					# 擋住越多已放回方塊的位置越好（互相牽制）；矮的列優先，盤面比較平
					var wt := pow(1.0 + _aimed_at(grid, cell, w, h, dirs), tangle) * float(h - st.size())
					cands.append([x, kpos, d])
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
		stacks[int(p[0])].insert(int(p[1]), step)
		dirs[step] = int(p[2])
	var blocks := []
	for x in w:
		var st: Array = stacks[x]
		for idx in st.size():
			var id := int(st[idx])
			# 最後插回的方塊最先滑出：插回順序 step 對應滑出順序 n − 1 − step
			blocks.append([x, h - 1 - idx, int(seq[n - 1 - id]), dirs[id]])
	blocks.sort_custom(func(a: Array, b: Array) -> bool: return a[1] < b[1] or (a[1] == b[1] and a[0] < b[0]))
	return {"width": w, "height": h, "colors": k, "blocks": blocks, "gravity": true}


## 在第 x 列的第 kpos 層插入新方塊（編號 new_id）之後的盤面：格子 → 方塊編號
static func _grid_after(stacks: Array, x: int, kpos: int, w: int, h: int, new_id: int) -> Dictionary:
	var grid := {}
	for cx in w:
		var st: Array = (stacks[cx] as Array).duplicate()
		if cx == x:
			st.insert(kpos, new_id)
		for idx in st.size():
			grid[Vector2i(cx, h - 1 - idx)] = int(st[idx])
	return grid


static func _clear(grid: Dictionary, cell: Vector2i, d: int, w: int, h: int) -> bool:
	var step: Vector2i = ABoard.DIRS[d]
	var c := cell + step
	while c.x >= 0 and c.y >= 0 and c.x < w and c.y < h:
		if grid.has(c):
			return false
		c += step
	return true


## 四個方向上第一個碰到的方塊裡，有幾個的箭頭正對著這一格（被新方塊擋住）
static func _aimed_at(grid: Dictionary, cell: Vector2i, w: int, h: int, dirs: PackedInt32Array) -> int:
	var cnt := 0
	for d in 4:
		var step: Vector2i = ABoard.DIRS[d]
		var c := cell + step
		while c.x >= 0 and c.y >= 0 and c.x < w and c.y < h:
			if grid.has(c):
				if dirs[int(grid[c])] == (d + 2) % 4:
					cnt += 1
				break
			c += step
	return cnt
