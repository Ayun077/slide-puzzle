extends SceneTree
## 產生主線關卡並輸出難度報告
##   godot --headless --path . --script res://tools/build_levels.gd -- a
##   godot --headless --path . --script res://tools/build_levels.gd -- b
##   godot --headless --path . --script res://tools/build_levels.gd -- p   （推動模式）
##   godot --headless --path . --script res://tools/build_levels.gd -- a=5-14   （只做第 5～14 關、不寫報告；可多開幾個並行）
##   godot --headless --path . --script res://tools/build_levels.gd -- areport  （依現有關卡檔重寫報告）
## 會覆寫 levels/<a|b>/level_###.json 與 docs/reports/proto_<a|b>_levels.md

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const PGen = preload("res://scripts/proto_a/a_picture_gen.gd")
const AFeatures = preload("res://scripts/proto_a/a_features.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const SmartPlay = preload("res://scripts/core/smart_play.gd")
const ChapterBoss = preload("res://scripts/core/chapter_boss.gd")
const PushBoard = preload("res://scripts/proto_a/a_push_board.gd")
const PSolver = preload("res://scripts/proto_a/a_push_solver.gd")

const A_LEVELS := 100    # 主線關數（第 21 關起：從哪邊進暫存區＋新方塊；第 41～70 關 = 湖邊、山頂、碼頭；第 71～100 關 = 花園、夜空、城堡（2026-11-29））
const A_RANDOM_RUNS := 1000
const A_QUICK_RUNS := 300
const A_TANGLES := [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]
const A_RULE := "line"     # 2026-11-22 試玩回饋：暫存區改成「最右邊連續 3 個同色才消」
const A_BUFFERS := [3, 4]  # 預定解法的暫存區上限：越高越需要精打細算
const A_SEEDS := 6
## 2026-11-27 開發者：「改用聰明玩家的過關率當難度標準重新挑關卡」
## 聰明玩家（scripts/core/smart_play.gd）會往前想一步，舊標準（貪婪玩家）挑出的關卡它約七成都能過 → 太好破。
## 現在挑關看聰明玩家過關率（頭目關用加裝頭目技能後的版本量），候選加倍；第 1～4 關是教學關，不重做。
const A_SMART_QUICK := 60    # 挑候選時每個玩幾次
const A_SMART_RUNS := 300    # 寫進關卡檔的指標玩幾次
const A_SMART_FROM := 5
var more_seeds := 0  # -- al= 模式：每關多試種子的倍數（alx= 更多）



func _init() -> void:
	var args := OS.get_cmdline_user_args()
	var which := "ab" if args.is_empty() else String(args[0])
	if which.begins_with("al=") or which.begins_with("alx="):  # 2026-12-01：只重挑指定的關（逗號分隔），每關多試種子，例如 -- al=5,6,18；alx= 試更多
		more_seeds = 8 if which.begins_with("alx=") else 3
		for part in which.substr(which.find("=") + 1).split(","):
			_build_a(int(part), int(part), false)
	elif which.begins_with("ab=") or which.begins_with("hb="):  # 2026-12-06：只重產指定的關（逗號分隔，不多試種子），例如 -- ab=33,41；-- ab=list 列出配色調整會改到的關
		var lst := which.substr(3)
		if lst == "list":
			print(",".join(balanced_levels()))
		else:
			for part in lst.split(","):
				if which.begins_with("ab="):
					_build_a(int(part), int(part), false)
				else:
					_build_diff("h", int(part), int(part))
	elif which.begins_with("a="):
		var r := which.substr(2).split("-")
		_build_a(int(r[0]), int(r[1]), false)
	elif which == "areport":
		_write_a_report()
	elif "a3" in which:
		_build_a(41, A_LEVELS)  # 只做第 41 關之後（新地圖區域）
	elif "a2" in which:
		_build_a(21, A_LEVELS)  # 只重做第 21 關之後
	elif "a" in which:
		_build_a(A_SMART_FROM, A_LEVELS)
	# 2026-11-23：主線 70 關全部過關後解鎖困難（h），困難全過再解鎖挑戰（x）。同一張圖、更難的關卡
	# 2026-11-23 開發者：挑戰難度先不做（x 的設定保留，之後要做再跑 -- x）
	if which.begins_with("h="):  # 2026-11-27：困難分段並行，例如 -- h=1-12
		var hr := which.substr(2).split("-")
		_build_diff("h", int(hr[0]), int(hr[1]))
	elif which.begins_with("h70"):
		_build_diff("h", 70)  # 只補第 70 關
	elif "h" in which and not which.begins_with("hb="):
		_build_diff("h")
	if "x" in which and not which.begins_with("a"):
		_build_diff("x")
	if "p" in which and not which.begins_with("a"):
		_build_p()
	quit(0)


# ---------------- 原型 A ----------------

## 主線（簡單、困難）用的圖：第 5 關起用配色調整版（2026-12-06 檢查：主色太多的關暫存區沒東西可算）；
## 第 1～4 關是教學關，照原圖
static func level_pic(level_no: int) -> Dictionary:
	var pic: Dictionary = APictures.PICTURES[level_no - 1]
	return APictures.main_pic(pic) if level_no >= A_SMART_FROM else pic


## 配色調整會改到的主線關（-- ab／-- hb 只重產這些）
static func balanced_levels() -> Array[int]:
	var out: Array[int] = []
	for n in range(A_SMART_FROM, A_LEVELS + 1):
		if level_pic(n) != APictures.PICTURES[n - 1]:
			out.append(n)
	return out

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
		# 第 8～10 章（2026-11-29）：每章再難一點會整章貼到下限，所以章與章之間的加難停在第 8 章
		base = 0.36 - 0.2 * float((level_no - 41) % 10) / 9.0 - 0.03 * float(mini((level_no - 41) / 10, 3))
	if a_intro(level_no) != "":
		base += 0.12  # 新元素第一次出現的關卡簡單一些
	match a_rhythm(level_no):
		"加難": base -= 0.12
		"喘息": base += 0.15
		"困難": base -= 0.15
	return clampf(base, 0.05, 1.0)


## 聰明玩家過關率的目標：由貪婪目標換算（保留每章、每 10 關的節奏），落在 25%～95%
## 2026-11-27 開發者試玩：「65 關很簡單、70 關難度剛好」→ 第 65 關（小頭目，倒數秒數跟第 70 關一樣）目標調到接近第 70 關
## 2026-11-27 開發者：「第 20 關過難」（轉向箭頭第一次出現＋頭目變色方塊＋60 塊，聰明玩家 31%）→ 目標調到 60%
const A_SMART_OVERRIDE := {20: 0.60, 65: 0.30}
## 連隨手玩（有同色就點）的人也要過得去的關：挑關時一併看貪婪玩家過關率
## 2026-12-24 開發者：「調第 6 關」→ 聰明玩家 82% 看起來剛好，隨手玩卻只有 1.4%（第 5 關 51%、第 7 關 76%），新玩家會在這裡突然卡死
## 2026-12-24 開發者：「先調緩第 8、11、13、14 關的難度」→ 隨手玩原本 6%、9%、14%、1%，第 7 關（76%）之後像撞牆；目標 30～40%
const A_GREEDY_OVERRIDE := {6: 0.55, 8: 0.38, 11: 0.36, 13: 0.35, 14: 0.34}
const A_GOOD_ENOUGH := 0.08  # 聰明＋貪婪兩個差距加起來
## 沒改目標、但候選太難／太簡單的關多試幾個種子
const A_MORE_SEEDS := [51, 71, 72, 74, 77, 79]  # 2026-12-01 改版重產後偏離目標的關（船錨太簡單；重力區雪山、帳篷、營火、雪人、登山背包太難）多試種子


## 2026-12-01 開發者：主線難度以「卡一下、想通、過關」為主 → 聰明玩家過關率壓進 A_BAND：
## 不再有一眼就過（> 0.85）或撞牆（< 0.3）的關；原本的節奏（章內漸難、第 8 加難、第 9 喘息、第 10 頭目）照比例保留
const A_BAND := Vector2(0.38, 0.80)


static func a_smart_target(level_no: int) -> float:
	var raw: float
	if A_SMART_OVERRIDE.has(level_no):
		raw = float(A_SMART_OVERRIDE[level_no])
	else:
		raw = clampf(0.2 + 1.5 * a_target(level_no), 0.25, 0.95)
	return lerpf(A_BAND.x, A_BAND.y, clampf((raw - 0.25) / 0.70, 0.0, 1.0))


## 這個候選給聰明玩家玩的過關率（頭目關先加裝頭目技能，跟遊戲裡一樣）
static func smart_rate(d: Dictionary, level_no: int, runs: int, seed_value: int) -> float:
	var lv := d
	if ChapterBoss.is_boss("a", level_no):
		lv = ChapterBoss.prepare(d, level_no)
	var sp := SmartPlay.new()
	sp.setup(lv)
	return float(sp.win_rate(runs, seed_value)["win"])


## 每關要加的新元素（2026-11-23 開發者要求：從第 5 關開始每 5 關登場一個新規則，之後的關卡繼續混合出現）
##   5 鎖與鑰匙、10 問號、15 彩虹、20 轉向箭頭、25 從哪邊進暫存區
const A_FEATURES := {
	5: {"locks": 1}, 6: {"locks": 1}, 7: {"locks": 1}, 8: {"locks": 2}, 9: {"locks": 1},
	10: {"questions": 2}, 11: {"questions": 2, "locks": 1}, 12: {"questions": 3}, 13: {"questions": 2, "locks": 1}, 14: {"questions": 3, "locks": 1},
	15: {"rainbow": true}, 16: {"rainbow": true, "locks": 1}, 17: {"questions": 3, "locks": 2}, 18: {"rainbow": true, "questions": 2, "locks": 2}, 19: {"rainbow": true, "questions": 2},
	20: {"rotators": 1}, 21: {"rotators": 1, "locks": 1}, 22: {"rotators": 2, "questions": 2}, 23: {"rotators": 2, "rainbow": true}, 24: {"rotators": 2, "locks": 2, "questions": 2},
	26: {"locks": 1}, 27: {"questions": 2}, 28: {"rotators": 1, "locks": 2}, 29: {"rainbow": true}, 30: {"locks": 2, "rotators": 2, "questions": 2},
	# 第 4 章主角：炸彈（2026-11-30 LEVEL_VARIETY_PLAN）
	31: {"bombs": 1}, 32: {"bombs": 2}, 33: {"bombs": 1, "locks": 1}, 34: {"bombs": 2, "questions": 2}, 35: {"bombs": 1, "rotators": 1},
	36: {"bombs": 2, "rainbow": true}, 37: {"bombs": 2, "locks": 1, "questions": 2}, 38: {"bombs": 2, "rotators": 1, "locks": 1}, 39: {"bombs": 1}, 40: {"bombs": 1, "locks": 1, "questions": 2},
	# 第 5 章 湖邊
	# 第 5 章主角：綁定
	41: {"ties": 1}, 42: {"ties": 2}, 43: {"ties": 1, "locks": 1}, 44: {"ties": 2, "questions": 2}, 45: {"ties": 1, "rotators": 1},
	46: {"ties": 2, "rainbow": true}, 47: {"ties": 2, "bombs": 1}, 48: {"ties": 2, "locks": 1, "questions": 2}, 49: {"ties": 1}, 50: {"ties": 1, "bombs": 1, "questions": 2},
	# 第 6 章 山頂
	# 第 6 章（2026-11-30 開發者：「重力＋新畫圖」）：重力是主角（圖上標 "gravity"），前幾關只有重力，之後才少量混舊元素
	51: {}, 52: {}, 53: {"locks": 1}, 54: {}, 55: {"questions": 2},
	56: {"rainbow": true}, 57: {"locks": 1, "questions": 2}, 58: {"rotators": 1}, 59: {}, 60: {"locks": 1, "questions": 2},
	# 第 7 章 海邊碼頭
	61: {"rotators": 1, "questions": 2}, 62: {"locks": 2, "rainbow": true}, 63: {"questions": 3}, 64: {"rotators": 2, "locks": 1}, 65: {"rainbow": true, "questions": 2, "locks": 1},
	66: {"rotators": 2, "questions": 2}, 67: {"locks": 3, "rainbow": true}, 68: {"rotators": 2, "locks": 2, "questions": 2}, 69: {"rainbow": true, "questions": 2}, 70: {"rainbow": true, "rotators": 2, "questions": 3, "locks": 2},
	# 第 8 章 花園
	71: {"locks": 1, "questions": 2}, 72: {"rainbow": true}, 73: {"rotators": 2, "locks": 1}, 74: {"questions": 3, "rainbow": true}, 75: {"locks": 2, "rotators": 1},
	76: {"questions": 2, "rotators": 1}, 77: {"locks": 3, "questions": 2}, 78: {"rainbow": true, "rotators": 2, "locks": 1}, 79: {"questions": 2}, 80: {"locks": 2, "rotators": 2, "questions": 2},
	# 第 9 章 夜空
	81: {"rotators": 1, "rainbow": true}, 82: {"questions": 3, "locks": 1}, 83: {"locks": 2, "rotators": 2}, 84: {"rainbow": true, "questions": 2}, 85: {"rotators": 2, "questions": 2, "locks": 1},
	86: {"locks": 2, "rainbow": true}, 87: {"questions": 3, "rotators": 1}, 88: {"locks": 3, "rotators": 2, "questions": 2}, 89: {"rainbow": true, "locks": 1}, 90: {"rotators": 2, "questions": 3, "locks": 2},
	# 第 10 章 城堡
	91: {"questions": 2, "locks": 2}, 92: {"rotators": 2, "rainbow": true}, 93: {"locks": 2, "questions": 3}, 94: {"rainbow": true, "rotators": 1, "locks": 1}, 95: {"questions": 2, "rotators": 2, "locks": 1},
	96: {"locks": 3, "rainbow": true}, 97: {"rotators": 2, "questions": 3}, 98: {"locks": 3, "rotators": 2, "questions": 2}, 99: {"rainbow": true, "questions": 2}, 100: {"rainbow": true, "rotators": 2, "questions": 3, "locks": 3},
}
const A_SIDE_FROM := 25  # 這一關起暫存區改為「從哪邊滑出就從哪邊進」


static func a_features(level_no: int) -> Dictionary:
	return A_FEATURES.get(old_level(level_no), {})


## 2026-12-01 改版（一個主題 20 關）：圖片依主題重排，A_FEATURES／a_intro 仍用「原本的關卡編號」寫，
## 這裡把新編號換回原本那張圖所在的編號（變種跟著圖走：炸彈章到第 41 關、綁定第 61 關、重力第 71 關）
const OLD_CH := [0, 1, 2, 7, 3, 6, 4, 5, 8, 9]


static func old_level(level_no: int) -> int:
	if level_no < 1 or level_no > OLD_CH.size() * 10:
		return level_no
	return int(OLD_CH[(level_no - 1) / 10]) * 10 + (level_no - 1) % 10 + 1


## 新元素第一次出現的關卡（遊戲會在開局顯示教學卡）
static func a_intro(level_no: int) -> String:
	match old_level(level_no):
		5: return "lock"
		10: return "question"
		15: return "rainbow"
		20: return "rotator"
		25: return "side"
		31: return "bomb"
		41: return "tie"
		51: return "gravity"
	return ""

## 有新元素的關卡：用一排規則生成 →（第 25 關起）換成「從哪邊進」規則讓解題器找解 → 依解加裝新方塊 → 挑難度最接近目標的
func _make_advanced(pic: Dictionary, level_no: int, target: float) -> Dictionary:
	var best := {}
	var best_diff := 9.0
	var feats := a_features(level_no)
	for tangle in [0.5, 1.5, 2.5, 3.0]:
		for mb in [3, 4]:
			for k in (20 * maxi(1, more_seeds / 3) if more_seeds > 0 or A_SMART_OVERRIDE.has(level_no) or A_GREEDY_OVERRIDE.has(level_no) or level_no in A_MORE_SEEDS else 5):  # 有指定目標的關多試幾個種子（前 5 個種子不變）
				var seed_value: int = 700000 + level_no * 10000 + int(tangle * 10) * 100 + mb * 10 + k
				var d := PGen.generate(pic, {"tangle": tangle, "max_buffer": mb, "rule": "line"}, seed_value)
				if d.is_empty():
					continue
				if pic.get("gravity", false):
					d["gravity"] = true  # 重力章（2026-11-30）：像素圖本身在重力下不會變形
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
				var greedy_diff := 0.0
				if A_GREEDY_OVERRIDE.has(level_no):
					greedy_diff = absf(s2.greedy_win_rate(A_QUICK_RUNS, seed_value) - float(A_GREEDY_OVERRIDE[level_no]))
					if greedy_diff > 0.15:  # 貪婪玩家算得快，先篩掉差太多的，不必再跑慢的聰明玩家
						continue
				# 指定貪婪目標的關剩不多，直接用寫進關卡檔的同一把尺（300 次、種子 11），免得挑到的跟最後量到的差太多
				var both := A_GREEDY_OVERRIDE.has(level_no)
				# 2026-12-24：大盤面算滿 300 次要一分半，先玩 20 次篩掉差太多的；挑到夠接近目標就停（種子順序固定，重跑結果一樣）
				if both and absf(smart_rate(d, level_no, 20, 11) - target) > 0.2:
					continue
				var diff := absf(smart_rate(d, level_no, A_SMART_RUNS if both else A_SMART_QUICK, 11 if both else seed_value) - target) + greedy_diff
				if diff < best_diff:
					# 2026-12-16：_finish_a 會用同樣的上限重解一次，解不出來的候選直接跳過（不然整關產生失敗）
					var s3 := ASolver.new()
					s3.setup(d)
					if not s3.solve(2000000)["solvable"]:
						continue
					best_diff = diff
					best = d
					if both:
						print("    候選 種子 %d 離目標 %.3f" % [seed_value, diff])
						if diff <= A_GOOD_ENOUGH:
							return best
	return best


func _build_a(from: int, to: int, report: bool = true) -> void:
	print("== 原型 A：依像素圖生成第 %d～%d 關 ==" % [from, to])
	for level_no in range(from, to + 1):
		var i := level_no - 1
		var pic: Dictionary = level_pic(level_no)
		var target := a_smart_target(level_no)
		var best := {}
		var best_diff := 9.0
		if level_no >= A_SIDE_FROM or not a_features(level_no).is_empty():
			best = _make_advanced(pic, level_no, target)
			assert(not best.is_empty(), "第 %d 關沒有候選" % level_no)
			_finish_a(best, pic, level_no, target)
			continue
		for tangle in A_TANGLES:
			for mb in A_BUFFERS:
				for k in (A_SEEDS * more_seeds if more_seeds > 0 else A_SEEDS):
					var seed_value: int = 300000 + level_no * 10000 + int(tangle * 10) * 100 + int(mb) * 10 + k
					var d := PGen.generate(pic, {"tangle": tangle, "max_buffer": mb, "rule": A_RULE}, seed_value)
					if d.is_empty():
						continue
					d["solution"] = d["construct_solution"]
					var diff := absf(smart_rate(d, level_no, A_SMART_QUICK, seed_value) - target)
					if diff < best_diff:
						best_diff = diff
						best = d
		assert(not best.is_empty(), "第 %d 關沒有候選" % level_no)
		best["solution"] = best["construct_solution"]
		best.erase("construct_solution")
		_finish_a(best, pic, level_no, target)
	if report:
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
			"target_greedy": snappedf(a_target(level_no), 0.01),
			"greedy_win_rate": s.greedy_win_rate(A_RANDOM_RUNS, 11),
			"target_smart": snappedf(target, 0.01),
			"smart_win_rate": snappedf(smart_rate(best, level_no, A_SMART_RUNS, 11), 0.001),
			"random_win_rate": s.random_win_rate(A_RANDOM_RUNS, 12),
			"avg_choices": snappedf(s.avg_choices(best["solution"]), 0.01),
			"traps": an["traps"],
			"states": an["states"],
			"traps_complete": an["complete"],
			"solver_nodes": sol["nodes"],
		}
		_write_json("res://levels/a/level_%03d.json" % level_no, best)
		var m: Dictionary = best["metrics"]
		print("  %2d %-6s %-4s %-5s 目標聰明 %.2f → 聰明 %.3f 貪婪 %.3f 隨機 %.3f  %s" % [level_no, pic["name"], best["rhythm"], best["buffer_rule"], target, m["smart_win_rate"], m["greedy_win_rate"], m["random_win_rate"], JSON.stringify(best.get("features", {}))])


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
		var smart_s := "%.0f%% | %.0f%%" % [float(m["target_smart"]) * 100.0, float(m["smart_win_rate"]) * 100.0] if m.has("smart_win_rate") else "— | —"
		rows.append("| %d | %s | %s | %s | %s | %d×%d | %d | %d | %s | %.0f%% | %.1f%% | %.1f%% | %.2f | %s%d |" % [
			level_no, pic_name, best["rhythm"], best["buffer_rule"], " ".join(feats) if not feats.is_empty() else "—", best["width"], best["height"], best["colors"], m["steps"], smart_s,
			float(m["target_greedy"]) * 100.0, float(m["greedy_win_rate"]) * 100.0, float(m["random_win_rate"]) * 100.0,
			m["avg_choices"], "" if m["traps_complete"] else "≥", m["traps"]])
	var md := "# 原型 A 主線關卡難度報告\n\n"
	md += "由 `tools/build_levels.gd` 產生（像素圖生成器版本 %d）。每關的方塊排成一張像素圖，生成器只決定箭頭方向；\n" % PGen.VERSION
	md += "每關從多個候選中挑「聰明玩家過關率」最接近目標曲線的一個（第 %d 關起；之前是教學關，沿用舊的貪婪標準），全部 %d 關都經解題器驗證有解。\n" % [A_SMART_FROM, A_LEVELS]
	md += "新元素從第 5 關起每 5 關登場一個：5 鎖與鑰匙、10 問號、15 彩虹、20 轉向箭頭、25 從哪邊滑出就從哪邊進（side），之後的關卡繼續混合出現。\n\n"
	md += "- **節奏**：每 10 關一組，第 8 關加難、第 9 關喘息、第 10 關困難\n"
	md += "- **托盤規則**：依進入順序排成一排，最右邊連續 3 個同色才消除\n"
	md += "- **貪婪過關率**：能三消先消、其次接在托盤最右邊的同色後面，玩 %d 次的過關比例（較接近真人直覺玩法）\n" % A_RANDOM_RUNS
	md += "- **聰明過關率**：`scripts/core/smart_play.gd` 往前想一步的玩家（能消先消、接同色、不開新色、看能滑出的同色），玩 %d 次；頭目關含頭目技能\n" % A_SMART_RUNS
	md += "- **隨機過關率**：每步從能滑出的方塊中隨機選\n"
	md += "- **平均可滑出**：沿著解，每一步有幾個方塊能滑出（越少越難）\n"
	md += "- **陷阱數**：還沒輸、但已不可能過關的可到達狀態數（≥ 表示超過窮舉上限）\n\n"
	md += "| 關 | 圖 | 節奏 | 托盤 | 新元素 | 盤面 | 顏色 | 方塊數 | 目標聰明 | 聰明過關率 | 目標貪婪 | 貪婪過關率 | 隨機過關率 | 平均可滑出 | 陷阱數 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n"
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
## 2026-11-27 開發者：「著手製作困難關卡」→ 困難改用聰明玩家過關率當標準（跟簡單同一把尺）：
## 目標 = 簡單的聰明目標 × smart（0.5），所以每一關的困難版都瞄準比簡單版難一倍左右，候選也比以前多。
const DIFF := {
	"h": {"name": "困難", "target": 0.55, "smart": 0.5, "add": {"locks": 1, "questions": 1}, "buffers": [3, 4], "smart_buffers": [2, 3], "seed": 900000},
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


func _build_diff(mode: String, from: int = 1, to: int = A_LEVELS) -> void:
	var cfg: Dictionary = DIFF[mode]
	var use_smart := cfg.has("smart")
	print("== %s難度：第 %d～%d 關 ==" % [cfg["name"], from, to])
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path("res://levels/%s" % mode))
	for level_no in range(from, to + 1):
		var pic: Dictionary = level_pic(level_no)
		var target := clampf(a_target(level_no) * float(cfg["target"]), 0.02, 1.0)
		var easy_rate := 1.0
		if use_smart:
			target = clampf(a_smart_target(level_no) * float(cfg["smart"]), 0.05, 0.9)
			var easy_lv: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://levels/a/level_%03d.json" % level_no))
			easy_rate = float(easy_lv["metrics"].get("smart_win_rate", 1.0))
		var feats := diff_features(mode, level_no)
		var best := {}
		var best_diff := 9.0
		# 第一輪 6 個種子；聰明玩家版找不到合適候選（全是 0%、100% 或比簡單容易）時，第二輪換更多糾纏度、再試 24 個種子
		for pass_k: Array in ([[0, 6, [1.5, 2.5, 3.0]], [6, 30, [0.5, 1.0, 1.5, 2.0, 2.5, 3.0]]] if use_smart else [[0, 2, [1.5, 2.5, 3.0]]]):
			if int(pass_k[0]) > 0 and best_diff < 1.0:
				break
			for tangle in pass_k[2]:
				for mb in cfg.get("smart_buffers", cfg["buffers"]) if use_smart else cfg["buffers"]:
					for k in range(int(pass_k[0]), int(pass_k[1])):
						var seed_value: int = int(cfg["seed"]) + level_no * 1000 + int(tangle * 10) * 10 + mb + k * 5
						var d := PGen.generate(pic, {"tangle": tangle, "max_buffer": mb, "rule": "line"}, seed_value)
						if d.is_empty():
							continue
						if pic.get("gravity", false):
							d["gravity"] = true  # 重力章（2026-11-30）
						# 2026-11-27 開發者：困難一律「從哪邊滑出就從哪邊進」（簡單第 1～24 關才是排隊規則）
						if level_no >= A_SIDE_FROM or mode == "h":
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
						var rate_q: float = smart_rate(d, -1, A_SMART_QUICK, seed_value) if use_smart else s2.greedy_win_rate(A_QUICK_RUNS, seed_value)
						var diff := absf(rate_q - target)
						# 小盤面的聰明玩家幾乎只有 0% 或 100%：先排除「聰明玩家完全過不了」與「比簡單版容易」的候選，都沒有才退而求其次
						if use_smart and rate_q < 0.03:
							diff += 1.0
						if use_smart and rate_q > easy_rate:
							diff += 1.0
						if use_smart and rate_q > 0.95:  # 困難不該是「聰明玩家必過」
							diff += 1.0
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
		var smart := -1.0
		if use_smart:
			smart = snappedf(smart_rate(best, -1, A_SMART_RUNS, 11), 0.001)
			best["metrics"].erase("target_greedy")
			best["metrics"]["target_smart"] = snappedf(target, 0.01)
			best["metrics"]["smart_win_rate"] = smart
		_write_json("res://levels/%s/level_%03d.json" % [mode, level_no], best)
		print("  %s %2d %-6s 目標 %.2f → 聰明 %.3f 貪婪 %.3f  %s" % [mode, level_no, pic["name"], target, smart, rate, JSON.stringify(feats)])
