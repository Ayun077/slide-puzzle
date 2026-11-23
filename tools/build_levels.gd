extends SceneTree
## 產生主線關卡並輸出難度報告
##   godot --headless --path . --script res://tools/build_levels.gd -- a
##   godot --headless --path . --script res://tools/build_levels.gd -- b
##   godot --headless --path . --script res://tools/build_levels.gd -- p   （推動模式）
## 會覆寫 levels/<a|b>/level_###.json 與 docs/reports/proto_<a|b>_levels.md

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const PGen = preload("res://scripts/proto_a/a_picture_gen.gd")
const AFeatures = preload("res://scripts/proto_a/a_features.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const BBot = preload("res://scripts/proto_b/b_bot.gd")
const PushBoard = preload("res://scripts/proto_a/a_push_board.gd")
const PSolver = preload("res://scripts/proto_a/a_push_solver.gd")

const LEVELS := 20       # 原型 B 的關數
const A_LEVELS := 70     # 主線關數（第 21 關起：從哪邊進暫存區＋新方塊；第 41～70 關 = 湖邊、山頂、碼頭三章）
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
	if "a3" in which:
		_build_a(41, A_LEVELS)  # 只做第 41 關之後（新地圖區域）
	elif "a2" in which:
		_build_a(21, A_LEVELS)  # 只重做第 21 關之後
	elif "a" in which:
		_build_a(1, A_LEVELS)
	# 2026-11-23：主線 70 關全部過關後解鎖困難（h），困難全過再解鎖挑戰（x）。同一張圖、更難的關卡
	# 2026-11-23 開發者：挑戰難度先不做（x 的設定保留，之後要做再跑 -- x）
	if which.begins_with("h70"):
		_build_diff("h", 70)  # 只補第 70 關
	elif "h" in which:
		_build_diff("h")
	if "x" in which:
		_build_diff("x")
	if "b" in which:
		_build_b()
	if "p" in which:
		_build_p()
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
	elif level_no <= 20:
		base = 0.30 - 0.18 * float(level_no - 11) / 9.0
	elif level_no <= 30:
		base = 0.42 - 0.24 * float(level_no - 21) / 9.0  # 第 3 章（第 25 關起換成從哪邊進）
	elif level_no <= 40:
		base = 0.38 - 0.22 * float(level_no - 31) / 9.0
	else:
		# 第 5～7 章：每章開頭先放鬆一點，章內漸難
		base = 0.36 - 0.2 * float((level_no - 41) % 10) / 9.0 - 0.03 * float((level_no - 41) / 10)
	if a_intro(level_no) != "":
		base += 0.12  # 新元素第一次出現的關卡簡單一些
	match a_rhythm(level_no):
		"加難": base -= 0.12
		"喘息": base += 0.15
		"困難": base -= 0.15
	return clampf(base, 0.05, 1.0)


## 每關要加的新元素（2026-11-23 開發者要求：從第 5 關開始每 5 關登場一個新規則，之後的關卡繼續混合出現）
##   5 鎖與鑰匙、10 問號、15 彩虹、20 轉向箭頭、25 從哪邊進暫存區
const A_FEATURES := {
	5: {"locks": 1}, 6: {"locks": 1}, 7: {"locks": 1}, 8: {"locks": 2}, 9: {"locks": 1},
	10: {"questions": 2}, 11: {"questions": 2, "locks": 1}, 12: {"questions": 3}, 13: {"questions": 2, "locks": 1}, 14: {"questions": 3, "locks": 1},
	15: {"rainbow": true}, 16: {"rainbow": true, "locks": 1}, 17: {"questions": 3, "locks": 2}, 18: {"rainbow": true, "questions": 2, "locks": 2}, 19: {"rainbow": true, "questions": 2},
	20: {"rotators": 1}, 21: {"rotators": 1, "locks": 1}, 22: {"rotators": 2, "questions": 2}, 23: {"rotators": 2, "rainbow": true}, 24: {"rotators": 2, "locks": 2, "questions": 2},
	26: {"locks": 1}, 27: {"questions": 2}, 28: {"rotators": 1, "locks": 2}, 29: {"rainbow": true}, 30: {"locks": 2, "rotators": 2, "questions": 2},
	31: {"questions": 2, "rainbow": true}, 32: {"rotators": 2}, 33: {"locks": 2, "questions": 2}, 34: {"rotators": 2, "rainbow": true}, 35: {"locks": 2, "rotators": 1, "questions": 2},
	36: {"questions": 3, "rainbow": true}, 37: {"locks": 3, "rotators": 1}, 38: {"locks": 2, "rotators": 2, "questions": 2}, 39: {"rainbow": true, "questions": 2}, 40: {"rainbow": true, "rotators": 2, "questions": 3, "locks": 2},
	# 第 5 章 湖邊
	41: {"locks": 1}, 42: {"questions": 2}, 43: {"rainbow": true}, 44: {"rotators": 1}, 45: {"locks": 2, "questions": 2},
	46: {"rotators": 2}, 47: {"rainbow": true, "locks": 1}, 48: {"questions": 3, "rotators": 1}, 49: {"rainbow": true}, 50: {"locks": 2, "rotators": 2, "questions": 2},
	# 第 6 章 山頂
	51: {"questions": 2}, 52: {"locks": 2}, 53: {"rotators": 2}, 54: {"rainbow": true, "questions": 2}, 55: {"locks": 2, "rotators": 1},
	56: {"questions": 3, "rainbow": true}, 57: {"locks": 3}, 58: {"rotators": 2, "questions": 2, "locks": 1}, 59: {"rainbow": true, "rotators": 1}, 60: {"locks": 2, "rotators": 2, "questions": 3},
	# 第 7 章 海邊碼頭
	61: {"rotators": 1, "questions": 2}, 62: {"locks": 2, "rainbow": true}, 63: {"questions": 3}, 64: {"rotators": 2, "locks": 1}, 65: {"rainbow": true, "questions": 2, "locks": 1},
	66: {"rotators": 2, "questions": 2}, 67: {"locks": 3, "rainbow": true}, 68: {"rotators": 2, "locks": 2, "questions": 2}, 69: {"rainbow": true, "questions": 2}, 70: {"rainbow": true, "rotators": 2, "questions": 3, "locks": 2},
}
const A_SIDE_FROM := 25  # 這一關起暫存區改為「從哪邊滑出就從哪邊進」


static func a_features(level_no: int) -> Dictionary:
	return A_FEATURES.get(level_no, {})


## 新元素第一次出現的關卡（遊戲會在開局顯示教學卡）
static func a_intro(level_no: int) -> String:
	match level_no:
		5: return "lock"
		10: return "question"
		15: return "rainbow"
		20: return "rotator"
		25: return "side"
	return ""

## 有新元素的關卡：用一排規則生成 →（第 25 關起）換成「從哪邊進」規則讓解題器找解 → 依解加裝新方塊 → 挑難度最接近目標的
func _make_advanced(pic: Dictionary, level_no: int, target: float) -> Dictionary:
	var best := {}
	var best_diff := 9.0
	var feats := a_features(level_no)
	for tangle in [0.5, 1.5, 2.5]:
		for mb in [3, 4]:
			for k in 2:
				var seed_value: int = 700000 + level_no * 10000 + int(tangle * 10) * 100 + mb * 10 + k
				var d := PGen.generate(pic, {"tangle": tangle, "max_buffer": mb, "rule": "line"}, seed_value)
				if d.is_empty():
					continue
				if level_no >= A_SIDE_FROM:
					d["buffer_rule"] = "side"
					d.erase("construct_solution")
					var s := ASolver.new()
					s.setup(d)
					var sol := s.solve(60000)
					if not sol["solvable"]:
						continue
					d["solution"] = sol["solution"]
				else:
					d["solution"] = d["construct_solution"]
					d.erase("construct_solution")
				if not feats.is_empty():
					var rng := RandomNumberGenerator.new()
					rng.seed = seed_value
					d = AFeatures.decorate(d, feats, rng)
				var s2 := ASolver.new()
				s2.setup(d)
				if not s2.replay_ok(d["solution"]):
					continue
				var diff := absf(s2.greedy_win_rate(A_QUICK_RUNS, seed_value) - target)
				if diff < best_diff:
					best_diff = diff
					best = d
	return best


func _build_a(from: int, to: int) -> void:
	print("== 原型 A：依像素圖生成第 %d～%d 關 ==" % [from, to])
	for level_no in range(from, to + 1):
		var i := level_no - 1
		var pic: Dictionary = APictures.PICTURES[i]
		var target := a_target(level_no)
		var best := {}
		var best_diff := 9.0
		if level_no >= A_SIDE_FROM or not a_features(level_no).is_empty():
			best = _make_advanced(pic, level_no, target)
			assert(not best.is_empty(), "第 %d 關沒有候選" % level_no)
			_finish_a(best, pic, level_no, target)
			continue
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
		best["solution"] = best["construct_solution"]
		best.erase("construct_solution")
		_finish_a(best, pic, level_no, target)
	_write_a_report()


## 補上關卡資訊與難度指標，寫入關卡檔
func _finish_a(best: Dictionary, pic: Dictionary, level_no: int, target: float) -> void:
		var s := ASolver.new()
		s.setup(best)
		var sol := s.solve(2000000)
		assert(sol["solvable"] and s.replay_ok(best["solution"]), "第 %d 關解題器驗證失敗" % level_no)
		var an := s.analyze(60000)
		best["id"] = level_no
		best["rhythm"] = a_rhythm(level_no)
		best["chapter"] = (level_no - 1) / 10 + 1
		best["intro"] = a_intro(level_no)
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
		print("  %2d %-6s %-4s %-5s 目標 %.2f → 貪婪 %.3f 隨機 %.3f  %s" % [level_no, pic["name"], best["rhythm"], best["buffer_rule"], target, m["greedy_win_rate"], m["random_win_rate"], JSON.stringify(best.get("features", {}))])


## 依目前所有關卡檔重寫難度報告
func _write_a_report() -> void:
	var rows := []
	for level_no in range(1, A_LEVELS + 1):
		var best: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://levels/a/level_%03d.json" % level_no))
		var m: Dictionary = best["metrics"]
		var pic_name: String = best["picture"]["name"]
		var feats := []
		for k in best.get("features", {}):
			feats.append("%s×%s" % [k, str(best["features"][k])])
		rows.append("| %d | %s | %s | %s | %s | %d×%d | %d | %d | %.0f%% | %.1f%% | %.1f%% | %.2f | %s%d |" % [
			level_no, pic_name, best["rhythm"], best["buffer_rule"], " ".join(feats) if not feats.is_empty() else "—", best["width"], best["height"], best["colors"], m["steps"],
			float(m["target_greedy"]) * 100.0, float(m["greedy_win_rate"]) * 100.0, float(m["random_win_rate"]) * 100.0,
			m["avg_choices"], "" if m["traps_complete"] else "≥", m["traps"]])
	var md := "# 原型 A 主線關卡難度報告\n\n"
	md += "由 `tools/build_levels.gd` 產生（像素圖生成器版本 %d）。每關的方塊排成一張像素圖，生成器只決定箭頭方向；\n" % PGen.VERSION
	md += "每關從多個候選中挑「貪婪玩家過關率」最接近目標曲線的一個，全部 %d 關都經解題器驗證有解。\n" % A_LEVELS
	md += "新元素從第 5 關起每 5 關登場一個：5 鎖與鑰匙、10 問號、15 彩虹、20 轉向箭頭、25 從哪邊滑出就從哪邊進（side），之後的關卡繼續混合出現。\n\n"
	md += "- **節奏**：每 10 關一組，第 8 關加難、第 9 關喘息、第 10 關困難\n"
	md += "- **暫存區規則**：依進入順序排成一排，最右邊連續 3 個同色才消除\n"
	md += "- **貪婪過關率**：能三消先消、其次接在暫存區最右邊的同色後面，玩 %d 次的過關比例（較接近真人直覺玩法）\n" % A_RANDOM_RUNS
	md += "- **隨機過關率**：每步從能滑出的方塊中隨機選\n"
	md += "- **平均可滑出**：沿著解，每一步有幾個方塊能滑出（越少越難）\n"
	md += "- **陷阱數**：還沒輸、但已不可能過關的可到達狀態數（≥ 表示超過窮舉上限）\n\n"
	md += "| 關 | 圖 | 節奏 | 暫存區 | 新元素 | 盤面 | 顏色 | 方塊數 | 目標貪婪 | 貪婪過關率 | 隨機過關率 | 平均可滑出 | 陷阱數 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n"
	md += "\n".join(rows) + "\n"
	_write_text("res://docs/reports/proto_a_levels.md", md)
	print("原型 A 完成")

# ---------------- 推動模式 ----------------

## 推動模式用的圖（由小到大），與主線同一批圖庫
const P_PICTURES := ["heart_balloon", "fish", "mushroom", "apple", "ice_cream", "watermelon", "house", "sailboat", "cactus", "hot_air_balloon"]
const P_CANDIDATES := 8
const P_NODE_LIMIT := 3000


## 推動模式目標（貪婪玩家過關率），同樣套用每 10 關的節奏
static func p_target(level_no: int) -> float:
	var base := 0.65 - 0.45 * float(level_no - 1) / 9.0
	match a_rhythm(level_no):
		"加難": base -= 0.1
		"喘息": base += 0.15
		"困難": base -= 0.12
	return clampf(base, 0.05, 1.0)


func _build_p() -> void:
	print("== 推動模式：生成 %d 關（每關 %d 個有解候選）==" % [P_PICTURES.size(), P_CANDIDATES])
	var rows := []
	for li in P_PICTURES.size():
		var level_no := li + 1
		var pic: Dictionary = {}
		for p in APictures.PICTURES:
			if p["id"] == P_PICTURES[li]:
				pic = p
		var base := PGen.layout(pic)
		var target := p_target(level_no)
		var slack := 6 - int(4.0 * li / (P_PICTURES.size() - 1))  # 步數上限 = 標準解 + 寬限（6 → 2）
		var best := {}
		var best_diff := 9.0
		var found := 0
		var seed_value := 500000 + level_no * 1000
		while found < P_CANDIDATES and seed_value < 500000 + level_no * 1000 + 400:
			seed_value += 1
			var rng := RandomNumberGenerator.new()
			rng.seed = seed_value
			var blocks := []
			for c in base["cells"]:
				blocks.append([int(c[0]), int(c[1]), int(c[2]), rng.randi_range(0, 3)])
			var lv := {
				"mode": "push", "width": base["width"], "height": base["height"], "colors": base["colors"],
				"palette": base["palette"], "picture": base["picture"], "blocks": blocks, "buffer_rule": "line",
				"seed": seed_value,
			}
			var b := PushBoard.new()
			b.load_level(lv)
			var r := PSolver.new().solve(b, P_NODE_LIMIT, base["cells"].size() + 10)
			if not r["solvable"]:
				continue
			found += 1
			lv["solution"] = r["solution"]
			lv["par"] = r["solution"].size()
			lv["tap_limit"] = lv["par"] + slack
			var g := PSolver.win_rate(lv, 60, seed_value, true)
			var diff := absf(g - target)
			if diff < best_diff:
				best_diff = diff
				best = lv
		assert(not best.is_empty(), "推動模式第 %d 關沒有有解的候選" % level_no)
		best["id"] = level_no
		best["rhythm"] = a_rhythm(level_no)
		best["metrics"] = {
			"target_greedy": snappedf(target, 0.01),
			"greedy_win_rate": PSolver.win_rate(best, 300, 11, true),
			"random_win_rate": PSolver.win_rate(best, 300, 12, false),
		}
		_write_json("res://levels/p/level_%03d.json" % level_no, best)
		var m: Dictionary = best["metrics"]
		print("  %2d %-6s %-4s %d 格 標準 %d 步／上限 %d　目標 %.2f → 貪婪 %.3f 隨機 %.3f" % [level_no, pic["name"], best["rhythm"], base["cells"].size(), best["par"], best["tap_limit"], target, m["greedy_win_rate"], m["random_win_rate"]])
		rows.append("| %d | %s | %s | %d | %d | %d | %.0f%% | %.1f%% | %.1f%% |" % [level_no, pic["name"], best["rhythm"], base["cells"].size(), best["par"], best["tap_limit"], target * 100.0, float(m["greedy_win_rate"]) * 100.0, float(m["random_win_rate"]) * 100.0])
	var md := "# 推動模式關卡難度報告\n\n"
	md += "由 	ools/build_levels.gd -- p 產生。箭頭方向隨機，每關由推動模式解題器找出標準解（步數上限內），\n"
	md += "從 %d 個有解候選中挑貪婪玩家過關率最接近目標的一個。步數上限 = 標準解步數 + 寬限。\n\n" % P_CANDIDATES
	md += "| 關 | 圖 | 節奏 | 方塊數 | 標準步數 | 步數上限 | 目標貪婪 | 貪婪過關率 | 隨機過關率 |\n|---|---|---|---|---|---|---|---|---|\n"
	md += "\n".join(rows) + "\n"
	_write_text("res://docs/reports/push_levels.md", md)
	print("推動模式完成")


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


# ---------------- 困難／挑戰難度（2026-11-23） ----------------

## 難度設定：目標貪婪過關率乘上倍率、加更多特殊方塊、預定解法的暫存區上限
const DIFF := {
	"h": {"name": "困難", "target": 0.55, "add": {"locks": 1, "questions": 1}, "buffers": [3, 4], "seed": 900000},
	"x": {"name": "挑戰", "target": 0.3, "add": {"locks": 2, "questions": 2, "rotators": 1}, "buffers": [3], "seed": 950000},
}


static func diff_features(mode: String, level_no: int) -> Dictionary:
	var f := a_features(level_no).duplicate()
	var add: Dictionary = DIFF[mode]["add"]
	for k in add:
		f[k] = int(f.get(k, 0)) + int(add[k])
	if mode == "x":
		f.erase("rainbow")  # 彩虹方塊是幫手，挑戰難度不給
	return f


func _build_diff(mode: String, from: int = 1) -> void:
	var cfg: Dictionary = DIFF[mode]
	print("== %s難度：第 %d～%d 關 ==" % [cfg["name"], from, A_LEVELS])
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path("res://levels/%s" % mode))
	for level_no in range(from, A_LEVELS + 1):
		var pic: Dictionary = APictures.PICTURES[level_no - 1]
		var target := clampf(a_target(level_no) * float(cfg["target"]), 0.02, 1.0)
		var feats := diff_features(mode, level_no)
		var best := {}
		var best_diff := 9.0
		for tangle in [1.5, 2.5, 3.0]:
			for mb in cfg["buffers"]:
				for k in 2:
					var seed_value: int = int(cfg["seed"]) + level_no * 1000 + int(tangle * 10) * 10 + mb + k * 5
					var d := PGen.generate(pic, {"tangle": tangle, "max_buffer": mb, "rule": "line"}, seed_value)
					if d.is_empty():
						continue
					if level_no >= A_SIDE_FROM:
						d["buffer_rule"] = "side"
						d.erase("construct_solution")
						var s := ASolver.new()
						s.setup(d)
						var sol := s.solve(60000)
						if not sol["solvable"]:
							continue
						d["solution"] = sol["solution"]
					else:
						d["solution"] = d["construct_solution"]
						d.erase("construct_solution")
					var rng := RandomNumberGenerator.new()
					rng.seed = seed_value
					d = AFeatures.decorate(d, feats, rng)
					var s2 := ASolver.new()
					s2.setup(d)
					if not s2.replay_ok(d["solution"]):
						continue
					var diff := absf(s2.greedy_win_rate(A_QUICK_RUNS, seed_value) - target)
					if diff < best_diff:
						best_diff = diff
						best = d
		assert(not best.is_empty(), "%s 第 %d 關沒有候選" % [mode, level_no])
		var s3 := ASolver.new()
		s3.setup(best)
		var rate := s3.greedy_win_rate(A_RANDOM_RUNS, 11)
		best["id"] = level_no
		best["difficulty"] = mode
		best["chapter"] = (level_no - 1) / 10 + 1
		best["intro"] = ""
		best["metrics"] = {"steps": best["blocks"].size(), "target_greedy": snappedf(target, 0.01), "greedy_win_rate": rate}
		_write_json("res://levels/%s/level_%03d.json" % [mode, level_no], best)
		print("  %s %2d %-6s 目標 %.2f → 貪婪 %.3f  %s" % [mode, level_no, pic["name"], target, rate, JSON.stringify(feats)])
