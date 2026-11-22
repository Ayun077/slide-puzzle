extends RefCounted
## 原型 A 像素圖關卡生成器
##
## 方塊的位置與顏色由像素圖決定，生成器只決定「箭頭方向」。
## 做法和 a_generator.gd 一樣是反向生成：從空盤面開始，一次放回一個方塊，
## 放回的方塊在當下（只有已放回的方塊存在時）必須能沿箭頭滑出。照放回順序倒著玩一定能過關。
## 剪枝：還沒放回的方塊若已沒有任何淨空方向，之後只會更擠，直接回溯。
##
## 暫存區限制（預定解法中每一刻暫存區都 ≤ max_buffer）：
## - group 規則：已放回集合 P 對應正向遊玩的某一刻，暫存區格數 = Σ(該色已滑出數 mod 3)，由 P 直接算出。
## - line 規則（最右邊連續 3 個同色才消）：等同「反覆刪掉連續 3 個同色」，這個化簡結果和順序無關，
##   倒過來看也成立。所以反向放回時，把已放回方塊的顏色依放回順序用同一規則疊起來得到 R
##   （R 是「之後滑出的部分」化簡後剩下的段），正向那一刻的暫存區必須剛好跟 R 互補才能清空：
##   R 的每一段 r 個同色，正向暫存區裡就有 3 − r 個同色 → 暫存區格數 = Σ(3 − r)。
##   還沒放回的同色數量要夠補齊每一段，否則死路。
##
## 修改演算法時要升 VERSION，並保留舊版程式（每日挑戰依賴可重現性）。

const VERSION := 1
const ABoard = preload("res://scripts/proto_a/a_board.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")

const NODE_LIMIT := 4000   # 每次嘗試的回溯節點上限，超過就換一組亂數重來
const ATTEMPTS := 60


## 把像素圖轉成關卡骨架（尚無方向）：{width, height, colors, palette, cells:[[x,y,color]...], picture}
static func layout(pic: Dictionary) -> Dictionary:
	var sz := APictures.size_of(pic)
	var chars: Array[String] = []
	for ch in APictures.COLORS:  # 依 COLORS 的固定順序編號，結果與字串順序無關
		if APictures.counts(pic).has(ch):
			chars.append(ch)
	var palette := []
	for ch in chars:
		palette.append(APictures.COLORS[ch])
	var cells := []
	var rows: Array = pic["rows"]
	for y in sz.y:
		var row := String(rows[y])
		for x in sz.x:
			var ch := row[x]
			if ch != ".":
				cells.append([x, y, chars.find(ch)])
	return {
		"width": sz.x, "height": sz.y, "colors": chars.size(), "palette": palette, "cells": cells,
		"picture": {"id": pic["id"], "name": pic["name"], "rows": pic["rows"]},
	}


## params: tangle（越大越常讓方塊互相阻擋）、max_buffer（預定解法中暫存區上限）、rule（"group" / "line"）
static func generate(pic: Dictionary, params: Dictionary, seed_value: int) -> Dictionary:
	var base := layout(pic)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var g := _Gen.new()
	g.init(base, params)
	for attempt in ATTEMPTS:
		if g.run(rng):
			var blocks := []
			for i in g.n:
				blocks.append([g.pos[i].x, g.pos[i].y, g.col[i], g.dirs[i]])
			# 正向解 = 放回順序倒過來
			var sol := []
			for k in range(g.order.size() - 1, -1, -1):
				sol.append(g.order[k])
			return {
				"width": base["width"], "height": base["height"], "colors": base["colors"],
				"palette": base["palette"], "picture": base["picture"], "blocks": blocks, "buffer_rule": g.rule,
				"construct_solution": sol,
				"seed": seed_value, "generator": "picture", "generator_version": VERSION, "params": params.duplicate(),
			}
	return {}


class _Gen:
	var w := 0
	var h := 0
	var n := 0
	var k := 0
	var pos: Array[Vector2i] = []
	var col := PackedInt32Array()
	var total := PackedInt32Array()     # 每色總數
	var grid := PackedInt32Array()      # 格子 → 方塊編號（-1 = 空）
	var tangle := 1.0
	var max_buffer := 3
	var rule := "group"

	var placed := PackedByteArray()
	var placed_cnt := PackedInt32Array()  # 每色已放回數
	var dirs := PackedInt32Array()
	var order: Array[int] = []
	var rline: Array[int] = []            # line 規則：已放回顏色化簡後剩下的段
	var nodes := 0
	var rng: RandomNumberGenerator

	func init(base: Dictionary, params: Dictionary) -> void:
		w = int(base["width"])
		h = int(base["height"])
		k = int(base["colors"])
		tangle = float(params.get("tangle", 1.0))
		max_buffer = int(params.get("max_buffer", 3))
		rule = String(params.get("rule", "group"))
		grid = PackedInt32Array()
		grid.resize(w * h)
		grid.fill(-1)
		total = PackedInt32Array()
		total.resize(k)
		for c in base["cells"]:
			var i := pos.size()
			pos.append(Vector2i(int(c[0]), int(c[1])))
			col.append(int(c[2]))
			total[int(c[2])] += 1
			grid[int(c[1]) * w + int(c[0])] = i
		n = pos.size()

	func run(r: RandomNumberGenerator) -> bool:
		rng = r
		placed = PackedByteArray()
		placed.resize(n)
		placed_cnt = PackedInt32Array()
		placed_cnt.resize(k)
		dirs = PackedInt32Array()
		dirs.resize(n)
		order = []
		rline = []
		nodes = 0
		return _dfs()

	## 沿方向 d 從 i 出發：路徑被已放回的方塊擋住回傳 -1，否則回傳路徑上「還沒放回」的方塊數
	func _path(i: int, d: int) -> int:
		var step: Vector2i = ABoard.DIRS[d]
		var c := pos[i] + step
		var later := 0
		while c.x >= 0 and c.y >= 0 and c.x < w and c.y < h:
			var j := grid[c.y * w + c.x]
			if j >= 0:
				if placed[j]:
					return -1
				later += 1
			c += step
		return later

	## 放回顏色 c 之後，正向那一刻的暫存區是否合法（≤ max_buffer 且之後補得齊）
	func _buffer_ok_after(c: int) -> bool:
		if rule != "line":
			var s := 0
			for x in k:
				s += (total[x] - placed_cnt[x]) % 3
			return s <= max_buffer
		var nr: Array[int] = rline.duplicate()
		ABoard.buffer_push(nr, c, "line")
		var cs := ABoard.clear_slots(nr, c, "line")
		if not cs.is_empty():
			nr.resize(nr.size() - 3)
		var size := 0
		var needed := PackedInt32Array()
		needed.resize(k)
		var q := 0
		while q < nr.size():
			var x := nr[q]
			var r := 0
			while q < nr.size() and nr[q] == x:
				r += 1
				q += 1
			size += 3 - r
			needed[x] += 3 - r
		if size > max_buffer:
			return false
		for x in k:
			if needed[x] > total[x] - placed_cnt[x]:
				return false
		rline = nr
		return true

	func _dfs() -> bool:
		if order.size() == n:
			return rline.is_empty()
		nodes += 1
		if nodes > NODE_LIMIT:
			return false
		# 收集候選 (方塊, 方向, 權重)，同時剪枝：任何未放回的方塊沒有淨空方向 → 死路
		var cand_i := PackedInt32Array()
		var cand_d := PackedInt32Array()
		var cand_w := PackedFloat32Array()
		for i in n:
			if placed[i]:
				continue
			var free := 0
			var first := cand_i.size()
			for d in 4:
				var later := _path(i, d)
				if later < 0:
					continue
				free += 1
				cand_i.append(i)
				cand_d.append(d)
				# 路徑上還沒放回的方塊越多 → 正向遊玩時它被擋得越久（互相糾纏）
				cand_w.append(pow(1.0 + later, tangle))
			if free == 0:
				return false
			# 越受限（淨空方向越少）的方塊越該早點放回，否則之後會被封死
			for q in range(first, cand_i.size()):
				cand_w[q] *= 4.0 / float(free * free)
		# 依權重不放回抽樣，逐一嘗試
		var left := cand_i.size()
		var used := PackedByteArray()
		used.resize(left)
		var tried_cells := {}
		while left > 0:
			var tot := 0.0
			for q in cand_i.size():
				if not used[q]:
					tot += cand_w[q]
			var r := rng.randf() * tot
			var pick := -1
			for q in cand_i.size():
				if used[q]:
					continue
				pick = q
				r -= cand_w[q]
				if r <= 0.0:
					break
			used[pick] = 1
			left -= 1
			var i := cand_i[pick]
			if tried_cells.has(i):
				continue  # 同一方塊換方向不影響之後的可行性，只試一次
			tried_cells[i] = true
			placed[i] = 1
			placed_cnt[col[i]] += 1
			var saved := rline
			if _buffer_ok_after(col[i]):
				dirs[i] = cand_d[pick]
				order.append(i)
				if _dfs():
					return true
				order.pop_back()
			rline = saved
			placed[i] = 0
			placed_cnt[col[i]] -= 1
			if nodes > NODE_LIMIT:
				return false
		return false
