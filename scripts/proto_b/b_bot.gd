extends RefCounted
## 原型 B 自動遊玩機器人：用簡單評分 + 隨機雜訊模擬「普通玩家」
## 用它跑很多局來估計每關的過關率，再依過關率排出難度曲線。

const BBoard = preload("res://scripts/proto_b/b_board.gd")
const SHORTLIST := 4
const MAX_MOVES := 400
const DEFAULT_NOISE := 6.0  # 估過關率時用的雜訊（模擬一般玩家）


## 回傳 Vector2i(提供區索引, 格子索引)；沒有可走的回傳 (-1, -1)
static func choose(board: BBoard, rng: RandomNumberGenerator, noise: float = 1.0) -> Vector2i:
	var cands := []
	var empties := board.empty_cells()
	for oi in board.offers.size():
		var o := board.offers[oi]
		if o.is_empty():
			continue
		var tc := o[o.size() - 1]
		for c in empties:
			var h := 0.0
			for n in board.nbdir[c]:
				if n < 0:
					continue
				var s := board.stacks[n]
				if s.is_empty():
					h += 0.25
				elif s[s.size() - 1] == tc:
					h += 2.0 + BBoard.top_run(s)
				else:
					h -= 0.6
			cands.append([h + rng.randf() * noise, oi, c])
	if cands.is_empty():
		return Vector2i(-1, -1)
	cands.sort_custom(func(a, b): return a[0] > b[0])
	var best := Vector2i(-1, -1)
	var best_v := -INF
	for k in mini(SHORTLIST, cands.size()):
		var cd: Array = cands[k]
		var sim := board.simulate_place(int(cd[1]), int(cd[2]))
		var v: float = float(sim["gain"]) * 1.5 + float(sim["empties"]) * 0.8 + float(cd[0]) + rng.randf() * noise * 2.0
		if v > best_v:
			best_v = v
			best = Vector2i(int(cd[1]), int(cd[2]))
	return best


static func play(level: Dictionary, seed_value: int, noise: float = 1.0) -> Dictionary:
	var b := BBoard.new()
	b.load_level(level)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var moves := 0
	while b.state == BBoard.State.PLAYING and moves < MAX_MOVES:
		var mv := choose(b, rng, noise)
		if mv.x < 0:
			break
		b.place(mv.x, mv.y)
		moves += 1
	return {"won": b.state == BBoard.State.WON, "score": b.score, "moves": moves}


static func pass_rate(level: Dictionary, runs: int, seed_value: int, noise: float = 1.0) -> Dictionary:
	var wins := 0
	var total_score := 0
	var total_moves := 0
	var win_seed := -1
	for r in runs:
		var s := seed_value + r * 101
		var res := play(level, s, noise)
		if res["won"]:
			wins += 1
			if win_seed < 0:
				win_seed = s
		total_score += int(res["score"])
		total_moves += int(res["moves"])
	return {
		"pass_rate": float(wins) / runs,
		"avg_score": float(total_score) / runs,
		"avg_moves": float(total_moves) / runs,
		"win_seed": win_seed,
		"noise": noise,
	}
