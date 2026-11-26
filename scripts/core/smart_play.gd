extends RefCounted
## 比較聰明的自動玩家（純邏輯，不依賴 Node；2026-11-27 開發者：「寫一個比較聰明的自動玩家」）
##
## 用來檢查關卡有沒有「萬能攻略」：如果一套簡單的人類直覺規則就能幾乎每關都過，關卡就太好破。
## 只看「現在能滑出的方塊」和暫存區（不做完整搜尋），跟真人一樣只往前想一兩步：
##   1. 能消除就先消（+100）
##   2. 接在暫存區同色後面（每多一個同色 +30）
##   3. 不要開新顏色：暫存區顏色越多、開新色扣越多；暫存區快滿時開新色扣很重
##   4. 盤面上「現在就能滑出」的同色越多越好（湊得到 3 個才開）
##   5. 滑走後會讓更多方塊變成能滑出（+4／塊）
##   6. 往前看一步：滑完後下一步有沒有辦法消除（+12）
## 同分時用帶種子的亂數挑。勝利 = 盤面清空且暫存區消光（和解題器一樣）。

const ABoard = preload("res://scripts/proto_a/a_board.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")

var sv: ASolver


func setup(level: Dictionary) -> void:
	sv = ASolver.new()
	sv.setup(level)


## 玩 runs 次：{win: 消光過關比例, clear: 盤面清空比例}
func win_rate(runs: int, seed_value: int, lookahead: bool = true) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var wins := 0
	var clears := 0
	for r in runs:
		var res := play_once(rng, lookahead)
		if res[0] == 0:
			clears += 1
			if (res[1] as Array).is_empty():
				wins += 1
	return {"win": float(wins) / runs, "clear": float(clears) / runs}


## 玩一次：回傳 [最後的位元集合, 最後的暫存區]
func play_once(rng: RandomNumberGenerator, lookahead: bool) -> Array:
	var mask := sv._full()
	var buf: Array[int] = []
	while mask != 0:
		var removed := sv.n - ABoard.popcount(mask)
		var free := _free(mask, removed)
		if free.is_empty():
			break
		var best := -INF
		var picks: Array = []
		for i in free:
			var mv := sv._move(i, mask, buf)
			if mv.is_empty():
				continue  # 這步會直接輸（暫存區塞滿、炸彈）
			var s := _score(i, mask, buf, removed, free, mv, lookahead)
			if s > best + 0.001:
				best = s
				picks = [mv]
			elif s > best - 0.001:
				picks.append(mv)
		if picks.is_empty():
			break
		var mv2: Array = picks[rng.randi_range(0, picks.size() - 1)]
		mask = int(mv2[0])
		buf = mv2[1]
	return [mask, buf]


func _free(mask: int, removed: int) -> Array[int]:
	var out: Array[int] = []
	for i in sv.n:
		if sv.can_go(i, mask, removed):
			out.append(i)
	return out


func _score(i: int, mask: int, buf: Array[int], removed: int, free: Array[int], mv: Array, lookahead: bool) -> float:
	var nb: Array = mv[1]
	var nm := int(mv[0])
	if nm == 0:
		return 1000.0 if nb.is_empty() else 500.0
	var s := 0.0
	var grew := nb.size() - buf.size()
	if grew < 0:
		s += 100.0  # 有消除
	if sv.kinds[i] == ABoard.Kind.RAINBOW:
		s += 20.0
	else:
		var c := sv._color(i, removed)
		var run := ABoard.run_of(buf, c, sv.rule, sv._left(i, removed))
		s += 30.0 * run
		if run == 0 and grew >= 0:
			var kinds_in := {}
			for b in buf:
				kinds_in[b] = true
			s -= 10.0 * kinds_in.size()
			if nb.size() >= sv.capacity - 1:
				s -= 60.0  # 快滿了還開新色
			# 現在能滑出的同色（不含自己）
			var same := 0
			for j in free:
				if j != i and sv._color(j, removed) == c:
					same += 1
			s += 8.0 * mini(same, 2)
	var after := sv.n - ABoard.popcount(nm)
	var nfree := _free(nm, after)
	s += 4.0 * maxf(0.0, nfree.size() - (free.size() - 1))
	if lookahead and grew >= 0:
		for j in nfree:
			var m2 := sv._move(j, nm, nb)
			if not m2.is_empty() and (m2[1] as Array).size() < nb.size() + 1:
				s += 12.0
				break
	return s
