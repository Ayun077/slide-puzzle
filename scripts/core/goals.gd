extends RefCounted
## 各玩法的過關目標（2026-11-25 開發者：「各系統換不同的過關目標」，不要每個系統都只是「再拆一盤方塊」）
##   主線、推動、每日挑戰：清空盤面（goal = {}）
##   營火之夜 lantern：盤面上有幾盞燈籠方塊（黑暗裡自己會發光），全部滑出去就過關
##   森林探險 path：清出一條山路（標記的那一行沒有方塊）就過關
##   季節祭典 collect：消除指定顏色 n 組就過關
## 盤面清空一定也算過關（a_board.gd），關卡本來就保證能清空，所以目標再怎麼選都不會卡關。
## 目標由關卡內容決定（同一關每次都一樣）。

const ABoard = preload("res://scripts/proto_a/a_board.gd")


static func _seed(level: Dictionary) -> int:
	return hash(JSON.stringify(level.get("blocks", [])))


## mode：night / tower / festival；其他回傳 {}
static func make(mode: String, level: Dictionary) -> Dictionary:
	var blocks: Array = level.get("blocks", [])
	if blocks.size() < 3:
		return {}
	match mode:
		"night":
			return _lantern(level)
		"tower":
			return _path(level)
		"festival":
			return _collect(level)
	return {}


## 燈籠：方塊數 / 6 盞（2～4 盞），彩虹方塊不當燈籠
static func _lantern(level: Dictionary) -> Dictionary:
	var blocks: Array = level["blocks"]
	var cand := []
	for i in blocks.size():
		var b: Array = blocks[i]
		if b.size() <= 4 or int(b[4]) != ABoard.Kind.RAINBOW:
			cand.append(i)
	var r := RandomNumberGenerator.new()
	r.seed = _seed(level)
	var n := mini(clampi(blocks.size() / 6, 2, 4), cand.size())
	var out := []
	for k in n:
		var j := r.randi_range(0, cand.size() - 1)
		out.append(cand[j])
		cand.remove_at(j)
	out.sort()
	return {"type": "lantern", "blocks": out}


## 山路：方塊最多的那一行（一樣多就挑靠中間的）
static func _path(level: Dictionary) -> Dictionary:
	var w := int(level["width"])
	var cnt := []
	cnt.resize(w)
	cnt.fill(0)
	for b in level["blocks"]:
		cnt[int(b[0])] += 1
	var best := 0
	for x in w:
		var mid := (w - 1) * 0.5
		if cnt[x] > cnt[best] or (cnt[x] == cnt[best] and absf(x - mid) < absf(best - mid)):
			best = x
	if int(cnt[best]) < 2:
		return {}
	return {"type": "path", "x": best}


## 收集：數量最多的顏色，消除 1～3 組（不超過那個顏色本來就有的組數）
static func _collect(level: Dictionary) -> Dictionary:
	var cnt := {}
	for b in level["blocks"]:
		if b.size() > 4 and int(b[4]) == ABoard.Kind.RAINBOW:
			continue
		cnt[int(b[2])] = int(cnt.get(int(b[2]), 0)) + 1
	if cnt.is_empty():
		return {}
	var best := -1
	for c in cnt:
		if best < 0 or int(cnt[c]) > int(cnt[best]) or (int(cnt[c]) == int(cnt[best]) and int(c) < best):
			best = int(c)
	var n := clampi(int(cnt[best]) / ABoard.MATCH, 1, 3)
	return {"type": "collect", "color": best, "n": n}
