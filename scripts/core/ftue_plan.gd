extends RefCounted
## 第 1 關新手引導的提示順序（純邏輯，不依賴 Node；2026-11-27）
##
## 原本提示照關卡內建的解（生成器組關卡時的順序）一步步亮，第 1 關剛好從兩塊棕色開始：
## 新手前兩下看不到消除，暫存區還一直被棕色佔著。改成：
## 前三下提示「一開始就能直接滑出、同一個顏色」的三塊 → 第三下就消除，馬上看懂規則；
## 之後接解題器從那個盤面重新找的解，保證照提示一路點下去一定過關。
## 找不到這樣的三塊（或剩下的盤面無解）就退回原本的解。

const ABoard = preload("res://scripts/proto_a/a_board.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")


static func teach_order(level: Dictionary) -> Array:
	var fallback: Array = level.get("solution", [])
	var base := ABoard.new()
	base.load_level(level)
	var n := base.block_count()
	# 一開始就能滑出的方塊，依顏色分組（編號由小到大，結果固定）
	var free_by_color := {}
	for i in n:
		if base.can_exit(i) and not base.is_hidden(i):
			var c := base.current_color(i)
			if not free_by_color.has(c):
				free_by_color[c] = []
			free_by_color[c].append(i)
	var colors := free_by_color.keys()
	colors.sort()
	for c in colors:
		var ids: Array = free_by_color[c]
		if ids.size() < 3:
			continue
		for a in ids.size():
			for b in range(a + 1, ids.size()):
				for d in range(b + 1, ids.size()):
					var first := [int(ids[a]), int(ids[b]), int(ids[d])]
					var rest := _rest_after(level, first)
					if not rest.is_empty() or _won_after(level, first):
						return first + rest
	return fallback


## 連擊教學（2026-12-18 開發者：「一開始沒教連擊」）：第一次消除之後馬上再點哪一塊，
## 會整串三塊一起滑出、直接再消一組（連擊 ×2），而且之後還是過得了關。中間有空格的串優先（順便教隔空也算）。
## 沒有這樣的一塊回傳 -1
static func train_lesson(level: Dictionary, order: Array) -> int:
	if order.size() < 3:
		return -1
	var bd := _play(level, order.slice(0, 3))
	if bd == null or bd.state != ABoard.State.PLAYING:
		return -1
	bd.train_exit = true
	var picks := []
	for i in bd.block_count():
		if not bd.tap_ok(i) or bd.is_hidden(i):
			continue
		var t := bd.train_of(i)
		if t.size() == 3:
			var far: Vector2i = bd.pos[int(t[2])] - bd.pos[i]
			picks.append([-(absi(far.x) + absi(far.y)), i])
	picks.sort()
	var sv := ASolver.new()
	sv.setup(level)
	for p in picks:
		bd.tap(int(p[1]))
		var ok := bd.buffer.is_empty() and (bd.state == ABoard.State.WON or bool(sv.solve_from(bd, 300000)["solvable"]))
		bd.undo()
		if ok:
			return int(p[1])
	return -1


## 依序點 first 三塊：每一塊都要直接滑出、第三下要把暫存區消光；成功就回傳之後的解，否則回傳 []
static func _rest_after(level: Dictionary, first: Array) -> Array:
	var bd := _play(level, first)
	if bd == null or bd.state != ABoard.State.PLAYING:
		return []
	var sv := ASolver.new()
	sv.setup(level)
	var r := sv.solve_from(bd, 300000)
	return r["solution"] if bool(r["solvable"]) else []


static func _won_after(level: Dictionary, first: Array) -> bool:
	var bd := _play(level, first)
	return bd != null and bd.state == ABoard.State.WON


static func _play(level: Dictionary, first: Array) -> ABoard:
	var bd := ABoard.new()
	bd.load_level(level)
	for i in first:
		var res := bd.tap(int(i))
		if String(res.get("type", "")) in ["bump", "locked", "none"]:
			return null
	if not bd.buffer.is_empty():
		return null  # 第三下沒有消掉
	return bd
