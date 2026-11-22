extends SceneTree
## 產生主線關卡並輸出難度報告
##   godot --headless --path . --script res://tools/build_levels.gd -- a
##   godot --headless --path . --script res://tools/build_levels.gd -- b
## 會覆寫 levels/<a|b>/level_###.json 與 docs/reports/proto_<a|b>_levels.md

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const PGen = preload("res://scripts/proto_a/a_picture_gen.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const BBot = preload("res://scripts/proto_b/b_bot.gd")

const LEVELS := 20
const CANDIDATES := 4
const A_RANDOM_RUNS := 1000
const A_QUICK_RUNS := 300
const A_TANGLES := [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]
const A_RULE := "line"     # 2026-11-22 試玩回饋：暫存區改成「最右邊連續 3 個同色才消」
const A_BUFFERS := [3, 4]  # 預定解法的暫存區上限：越高越需要精打細算
const A_SEEDS := 6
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

## 每 10 關一組的節奏：第 8 關加難、第 9 關喘息、第 10 關困難
static func a_rhythm(level_no: int) -> String:
	match level_no % 10:
		8: return "加難"
		9: return "喘息"
		0: return "困難"
	return "一般"


## 貪婪玩家過關率的目標，再依節奏加減。
## 2026-11-22 試玩回饋「前十關太簡單」：第 10 關要有舊版第 20 關（約 15%）的難度，
## 所以第 1～10 關由 0.80 降到 0.30，第 11～20 關由 0.30 降到 0.12。
static func a_target(level_no: int) -> float:
	var base: float
	if level_no <= 10:
		base = 0.80 - 0.50 * float(level_no - 1) / 9.0
	else:
		base = 0.30 - 0.18 * float(level_no - 11) / 9.0
	match a_rhythm(level_no):
		"加難": base -= 0.12
		"喘息": base += 0.15
		"困難": base -= 0.15
	return clampf(base, 0.05, 1.0)


func _build_a() -> void:
	print("== 原型 A：依像素圖生成 %d 關（每關 %d 個候選）==" % [LEVELS, A_TANGLES.size() * A_BUFFERS.size() * A_SEEDS])
	var rows := []
	for i in LEVELS:
		var level_no := i + 1
		var pic: Dictionary = APictures.PICTURES[i]
		var target := a_target(level_no)
		var best := {}
		var best_diff := 9.0
		for tangle in A_TANGLES:
			for mb in A_BUFFERS:
				for k in A_SEEDS:
					var seed_value: int = 300000 + level_no * 10000 + int(tangle * 10) * 100 + int(mb) * 10 + k
					var d := PGen.generate(pic, {"tangle": tangle, "max_buffer": mb, "rule": A_RULE}, seed_value)
					if d.is_empty():
						continue
					var s := ASolver.new()
					s.setup(d)
					var diff := absf(s.greedy_win_rate(A_QUICK_RUNS, seed_value) - target)
					if diff < best_diff:
						best_diff = diff
						best = d
		assert(not best.is_empty(), "第 %d 關沒有候選" % level_no)
		var s := ASolver.new()
		s.setup(best)
		var sol := s.solve(2000000)
		assert(sol["solvable"], "第 %d 關解題器沒找到解" % level_no)
		var an := s.analyze(150000)
		best["id"] = level_no
		best["rhythm"] = a_rhythm(level_no)
		best["solution"] = best["construct_solution"]
		best.erase("construct_solution")
		best["metrics"] = {
			"steps": best["blocks"].size(),
			"target_greedy": snappedf(target, 0.01),
			"greedy_win_rate": s.greedy_win_rate(A_RANDOM_RUNS, 11),
			"random_win_rate": s.random_win_rate(A_RANDOM_RUNS, 12),
			"avg_choices": snappedf(s.avg_choices(best["solution"]), 0.01),
			"traps": an["traps"],
			"states": an["states"],
			"traps_complete": an["complete"],
			"solver_nodes": sol["nodes"],
		}
		_write_json("res://levels/a/level_%03d.json" % level_no, best)
		var m: Dictionary = best["metrics"]
		print("  %2d %-6s %-4s 目標 %.2f → 貪婪 %.3f 隨機 %.3f  tangle %.2f" % [level_no, pic["name"], best["rhythm"], target, m["greedy_win_rate"], m["random_win_rate"], best["params"]["tangle"]])
		rows.append("| %d | %s | %s | %d×%d | %d | %d | %.0f%% | %.1f%% | %.1f%% | %.2f | %s%d | %d |" % [
			level_no, pic["name"], best["rhythm"], best["width"], best["height"], best["colors"], m["steps"],
			target * 100.0, float(m["greedy_win_rate"]) * 100.0, float(m["random_win_rate"]) * 100.0,
			m["avg_choices"], "" if m["traps_complete"] else "≥", m["traps"], m["solver_nodes"]])
	var md := "# 原型 A 主線關卡難度報告\n\n"
	md += "由 `tools/build_levels.gd` 產生（像素圖生成器版本 %d）。每關的方塊排成一張像素圖，生成器只決定箭頭方向；\n" % PGen.VERSION
	md += "每關從 %d 個候選中挑「貪婪玩家過關率」最接近目標曲線的一個，全部 %d 關都經解題器驗證有解。\n\n" % [A_TANGLES.size() * A_BUFFERS.size() * A_SEEDS, LEVELS]
	md += "- **節奏**：每 10 關一組，第 8 關加難、第 9 關喘息、第 10 關困難\n"
	md += "- **暫存區規則**：依進入順序排成一排，最右邊連續 3 個同色才消除\n"
	md += "- **貪婪過關率**：能三消先消、其次接在暫存區最右邊的同色後面，玩 %d 次的過關比例（較接近真人直覺玩法）\n" % A_RANDOM_RUNS
	md += "- **隨機過關率**：每步從能滑出的方塊中隨機選\n"
	md += "- **平均可滑出**：沿著解，每一步有幾個方塊能滑出（越少越難）\n"
	md += "- **陷阱數**：還沒輸、但已不可能過關的可到達狀態數（≥ 表示超過窮舉上限）\n\n"
	md += "| 關 | 圖 | 節奏 | 盤面 | 顏色 | 方塊數 | 目標貪婪 | 貪婪過關率 | 隨機過關率 | 平均可滑出 | 陷阱數 | 解題節點 |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n"
	md += "\n".join(rows) + "\n"
	_write_text("res://docs/reports/proto_a_levels.md", md)
	print("原型 A 完成")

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
