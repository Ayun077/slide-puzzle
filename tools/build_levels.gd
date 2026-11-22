extends SceneTree
## 產生主線關卡並輸出難度報告
##   godot --headless --path . --script res://tools/build_levels.gd -- a
##   godot --headless --path . --script res://tools/build_levels.gd -- b
## 會覆寫 levels/<a|b>/level_###.json 與 docs/reports/proto_<a|b>_levels.md

const AGen = preload("res://scripts/proto_a/a_generator.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const BBot = preload("res://scripts/proto_b/b_bot.gd")

const LEVELS := 20
const CANDIDATES := 4
const A_RANDOM_RUNS := 1000
const B_BOT_RUNS := 40

const RING := [[3, 0], [0, 3], [-3, 3], [-3, 0], [0, -3], [3, -3]]
const RING2 := [[3, 0], [0, 3], [-3, 3], [-3, 0], [0, -3], [3, -3], [3, -1], [-3, 1], [1, 2], [-1, -2], [2, 1], [-2, -1]]


func _init() -> void:
	var args := OS.get_cmdline_user_args()
	var which := "ab" if args.is_empty() else String(args[0])
	if "a" in which:
		_build_a()
	if "b" in which:
		_build_b()
	quit(0)


# ---------------- 原型 A ----------------

func _a_params(i: int) -> Dictionary:
	var t := float(i) / (LEVELS - 1)
	var size := Vector2i(6, 8) if i < 6 else (Vector2i(7, 9) if i < 13 else Vector2i(8, 10))
	return {
		"width": size.x,
		"height": size.y,
		"colors": 3 + int(round(t * 3.0)),
		"count": 3 * int(round(4.0 + t * 11.0)),
		"max_buffer": 2 if i < 3 else (3 if i < 10 else 4),
		"tangle": snappedf(0.5 + t * 2.0, 0.1),
	}


func _build_a() -> void:
	print("== 原型 A：生成 %d 關（每關 %d 個候選）==" % [LEVELS, CANDIDATES])
	var chosen := []
	for i in LEVELS:
		var params := _a_params(i)
		var best := {}
		var target_rate := 0.95 - 0.85 * float(i) / (LEVELS - 1)  # 貪婪玩家過關率的目標曲線
		for k in CANDIDATES:
			var seed_value := 100000 + i * 1000 + k
			var d := AGen.generate(params, seed_value)
			if d.is_empty():
				continue
			var s := ASolver.new()
			s.setup(d)
			var sol := s.solve(2000000)
			if not sol["solvable"]:
				print("  候選 %d-%d 無解或太難，捨棄" % [i + 1, k])
				continue
			var an := s.analyze(150000)
			d["solution"] = sol["solution"]
			d["metrics"] = {
				"steps": d["blocks"].size(),
				"avg_choices": snappedf(s.avg_choices(sol["solution"]), 0.01),
				"random_win_rate": s.random_win_rate(A_RANDOM_RUNS, seed_value),
				"greedy_win_rate": s.greedy_win_rate(A_RANDOM_RUNS, seed_value + 1),
				"traps": an["traps"],
				"states": an["states"],
				"traps_complete": an["complete"],
				"solver_nodes": sol["nodes"],
			}
			var diff := absf(float(d["metrics"]["greedy_win_rate"]) - target_rate)
			if best.is_empty() or diff < float(best["_diff"]):
				d["_diff"] = diff
				best = d
		assert(not best.is_empty(), "第 %d 關沒有合格候選" % (i + 1))
		best.erase("_diff")
		chosen.append(best)
		print("  tier %2d  %s  貪婪 %.3f 隨機 %.3f" % [i + 1, JSON.stringify(params), best["metrics"]["greedy_win_rate"], best["metrics"]["random_win_rate"]])
	# 難度分數：兩種模擬玩家的過關率加權（越低越難），由簡單排到困難
	chosen.sort_custom(func(a, b): return _a_ease(a) > _a_ease(b))
	var rows := []
	for i in chosen.size():
		var d: Dictionary = chosen[i]
		d["id"] = i + 1
		_write_json("res://levels/a/level_%03d.json" % (i + 1), d)
		var m: Dictionary = d["metrics"]
		rows.append("| %d | %d×%d | %d | %d | %d | %.2f | %.1f%% | %.1f%% | %s%d | %d |" % [
			i + 1, d["width"], d["height"], d["colors"], m["steps"], d["params"]["max_buffer"],
			m["avg_choices"], float(m["greedy_win_rate"]) * 100.0, float(m["random_win_rate"]) * 100.0,
			"" if m["traps_complete"] else "≥", m["traps"], m["solver_nodes"]])
	var md := "# 原型 A 主線關卡難度報告\n\n"
	md += "由 `tools/build_levels.gd` 產生（生成器版本 %d）。全部 %d 關都經解題器驗證有解。\n\n" % [AGen.VERSION, LEVELS]
	md += "- **步數**：解的步數（每步移除一個方塊，所以等於方塊數，也就是最短解）\n"
	md += "- **平均可滑出**：沿著解題器的解，每一步有幾個方塊能滑出（越少越難）\n"
	md += "- **隨機過關率**：每步從能滑出的方塊中隨機選，玩 %d 次的過關比例（越低越難）\n" % A_RANDOM_RUNS
	md += "- **貪婪過關率**：能三消先消、其次選暫存區已有的顏色，玩 %d 次的過關比例（較接近真人直覺玩法，用來排序）
" % A_RANDOM_RUNS
	md += "- **陷阱數**：還沒輸、但已不可能過關的可到達狀態數（≥ 表示超過窮舉上限，只算到上限）\n\n"
	md += "| 關 | 盤面 | 顏色 | 步數 | 預定暫存上限 | 平均可滑出 | 隨機過關率 | 陷阱數 | 解題節點 |\n|---|---|---|---|---|---|---|---|---|\n"
	md += "\n".join(rows) + "\n"
	_write_text("res://docs/reports/proto_a_levels.md", md)
	print("原型 A 完成")


func _a_ease(d: Dictionary) -> float:
	var m: Dictionary = d["metrics"]
	return float(m["greedy_win_rate"]) * 0.8 + float(m["random_win_rate"]) * 0.2 - d["blocks"].size() * 0.0001


# ---------------- 原型 B ----------------

func _b_params(i: int) -> Dictionary:
	# 前 2 關是教學關；之後集中在「會開始失敗」的參數區間（0.55～1.0），曲線才不會前半段全是 100%
	var t := 0.0 if i == 0 else (0.2 if i == 1 else 0.55 + 0.45 * float(i - 2) / (LEVELS - 3))
	var holes: Array = [] if t < 0.3 else (RING if t < 0.6 else RING2)
	return {
		"radius": 3,
		"holes": holes,
		"colors": 4 + int(round(t * 4.0)),
		"stack_min": 2 + int(round(t * 2.0)),
		"stack_max": 5 + int(round(t * 4.0)),
		"max_segments": 2 + int(round(t * 2.0)),
		"target": 10 * int(round(12.0 + t * 26.0)),
		"prefill": int(round(t * 4.0)),
	}


func _build_b() -> void:
	print("== 原型 B：產生 %d 關（每關 %d 個候選，機器人各玩 %d 局）==" % [LEVELS, CANDIDATES, B_BOT_RUNS])
	var chosen := []
	for i in LEVELS:
		var params := _b_params(i)
		var target_rate := 1.0 - 0.85 * float(i) / (LEVELS - 1)
		var best := {}
		for k in CANDIDATES + 2:
			var d := params.duplicate(true)
			d["seed"] = 200000 + i * 1000 + k
			var r := BBot.pass_rate(d, B_BOT_RUNS, 1, BBot.DEFAULT_NOISE)
			if int(r["win_seed"]) < 0:
				continue
			d["metrics"] = {
				"pass_rate": r["pass_rate"],
				"avg_score": snappedf(r["avg_score"], 0.1),
				"avg_moves": snappedf(r["avg_moves"], 0.1),
				"bot_runs": B_BOT_RUNS,
				"bot_noise": r["noise"],
			}
			d["proof_seed"] = r["win_seed"]  # 機器人用這個種子一定能過關（測試會重播）
			var diff := absf(float(r["pass_rate"]) - target_rate)
			if best.is_empty() or diff < float(best["_diff"]):
				d["_diff"] = diff
				best = d
		assert(not best.is_empty(), "第 %d 關沒有機器人能過的候選" % (i + 1))
		best.erase("_diff")
		chosen.append(best)
		print("  tier %2d  目標過關率 %.2f → %.2f" % [i + 1, target_rate, best["metrics"]["pass_rate"]])
	chosen.sort_custom(func(a, b):
		var ra: float = a["metrics"]["pass_rate"]
		var rb: float = b["metrics"]["pass_rate"]
		if absf(ra - rb) > 0.0001:
			return ra > rb
		return int(a["target"]) < int(b["target"]))
	var rows := []
	for i in chosen.size():
		var d: Dictionary = chosen[i]
		d["id"] = i + 1
		_write_json("res://levels/b/level_%03d.json" % (i + 1), d)
		var m: Dictionary = d["metrics"]
		rows.append("| %d | %d | %d | %d～%d | %d | %d | %.0f%% | %.1f | %.1f |" % [
			i + 1, 37 - d["holes"].size(), d["colors"], d["stack_min"], d["stack_max"], d["max_segments"],
			d["target"], float(m["pass_rate"]) * 100.0, m["avg_score"], m["avg_moves"]])
	var md := "# 原型 B 主線關卡難度報告\n\n"
	md += "由 `tools/build_levels.gd` 產生。每關由自動遊玩機器人（雜訊 %.1f，模擬一般玩家）玩 %d 局估計過關率，依過關率由高到低排序。\n" % [BBot.DEFAULT_NOISE, B_BOT_RUNS]
	md += "每關都至少有一局機器人過關，`proof_seed` 記錄該局種子，測試時會重播驗證。\n\n"
	md += "| 關 | 格數 | 顏色 | 每疊片數 | 最多色段 | 目標分 | 機器人過關率 | 平均得分 | 平均手數 |\n|---|---|---|---|---|---|---|---|---|\n"
	md += "\n".join(rows) + "\n"
	_write_text("res://docs/reports/proto_b_levels.md", md)
	print("原型 B 完成")


# ---------------- 工具 ----------------

func _write_json(path: String, d: Dictionary) -> void:
	_write_text(path, JSON.stringify(d, "\t", false))


func _write_text(path: String, text: String) -> void:
	var f := FileAccess.open(path, FileAccess.WRITE)
	assert(f != null, "無法寫入 " + path)
	f.store_string(text)
	f.close()
