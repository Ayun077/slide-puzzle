extends RefCounted
## 每日挑戰（純資料，不依賴 Node）
##
## - 同一天（UTC）全世界拿到完全相同的關卡：
##   種子 = FNV-1a 64(「daily-v{像素圖生成器版本}-{YYYY-MM-DD}」)，從種子決定今天的圖與箭頭
## - 每天難度相同（2026-11-22 開發者決定）：從 10 個候選中挑「貪婪玩家過關率」最接近 TARGET 的一個，
##   且必須在 TARGET ± TOLERANCE 內並經解題器驗證有解；不合格就把種子 +1（換圖）重試，最多 50 次
##   （所有玩家流程相同，結果仍一致；第 50 次不限範圍，確保一定有關卡）
## - 每日挑戰不能用道具，每天 3 次機會（SaveStore.DAILY_TRIES）
## - 計分（越大越好）：見 scoring.gd，剩餘愛心 × 1000 + (999 − 用時秒數)，時間分最低 0
##
## 生成器或這裡的演算法改版時要升 VERSION 並保留舊版，否則同一天的關卡會因更新而改變。

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const PGen = preload("res://scripts/proto_a/a_picture_gen.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const ACustom = preload("res://scripts/proto_a/a_custom.gd")
const Scoring = preload("res://scripts/core/scoring.gd")

const AFeatures = preload("res://scripts/proto_a/a_features.gd")
const Dates = preload("res://scripts/core/dates.gd")

## 2026-11-25（VERSION 2）：「今日規則」——每天（UTC 星期幾）主打一種特殊方塊，讓每日挑戰和主線不一樣；
## 星期日三種混在一起。特殊方塊用 AFeatures 依關卡的解加裝（加完仍有解）
const VERSION := 2
## 2026-11-29 主線加到 100 張圖：每日挑戰只從前 70 張挑（新舊版本同一天同一關；事先算好的 daily_table 也不用重算）
const PICS := 70
const RULES := [
	{"name": "大雜燴日", "desc": "炸彈、綁定、轉向箭頭各一些，全部混在一起", "feats": {"bombs": 1, "ties": 1, "rotators": 2}},
	{"name": "綁繩日", "desc": "綁在一起的兩塊會一起滑出，兩塊的路都要通", "feats": {"ties": 2}},
	{"name": "炸彈日", "desc": "炸彈上的數字歸零前，要讓它滑出去", "feats": {"bombs": 2}},
	{"name": "變色日", "desc": "變色龍每滑出一塊就換一次顏色，看準時機再點", "feats": {"chameleons": 3}},
	{"name": "轉向日", "desc": "轉向箭頭每滑出一塊就轉 90 度", "feats": {"rotators": 3}},
	{"name": "問號日", "desc": "被包圍的問號方塊看不到顏色，旁邊空出來才會揭曉", "feats": {"questions": 3}},
	{"name": "鑰匙日", "desc": "先讓鑰匙滑出，鎖才會打開", "feats": {"locks": 2}},
]


## 某天（UTC）的今日規則 {name, desc, feats}
static func rule_of(date: String) -> Dictionary:
	return RULES[Dates.weekday(date) % RULES.size()]
const TARGET_GREEDY := 0.15  # 2026-11-22 開發者要求再難一點（原 0.35）
const MAX_RETRY := 50
const CANDIDATES := [[0.0, 3], [0.75, 3], [1.5, 3], [2.25, 3], [3.0, 3], [0.0, 4], [0.75, 4], [1.5, 4], [2.25, 4], [3.0, 4]]  # [tangle, max_buffer]
const TOLERANCE := 0.10  # 過關率離目標超過這個範圍就換下一個種子（換圖），讓每天難度接近
const MIN_MS_PER_STEP := 300  # 防作弊：每一步至少 0.3 秒


static func seed_for(date: String) -> int:
	return absi(ACustom.fnv1a("daily-v%d-%s" % [PGen.VERSION, date])) % 2000000000


## 產生某天的每日挑戰；失敗（50 次都不合格）回傳空字典
## 2026-11-26：搜尋要跑幾百次生成器＋解題器（桌機約 9 秒，網頁版沒有執行緒會卡住畫面），
## 所以事先把每天搜尋的結果（第幾次重試、第幾個候選）算好放在 daily_table.gd；表裡有的日期直接組出關卡，
## 結果和搜尋完全相同（測試會比對）。表外的日期才現場搜尋。
static func make(date: String) -> Dictionary:
	var DT = load("res://scripts/core/daily_table.gd")
	var row: Array = DT.ROWS.get(date, [])
	if row.size() == 3:
		var lv := build(date, int(row[0]), int(row[1]), float(row[2]))
		if not lv.is_empty():
			return lv
	return search(date)


## 從頭搜尋今天的關卡（慢；工具 tools/daily_table.gd 用它產生表）
static func search(date: String) -> Dictionary:
	var f := find(date)
	if f.is_empty():
		return {}
	return build(date, int(f[0]), int(f[1]), float(f[2]))


## 搜尋：回傳 [重試次數, 候選編號, 貪婪過關率]，找不到回傳 []
static func find(date: String) -> Array:
	var base_seed := seed_for(date)
	for retry in MAX_RETRY:
		var s := base_seed + retry
		var pic: Dictionary = APictures.daily_pic(s % mini(PICS, APictures.PICTURES.size()))  # 2026-11-30：第 6 章換圖，每日沿用舊圖
		# 先依「貪婪過關率離目標多遠」排序候選，再依序用解題器驗證，第一個通過的就是今天的關卡
		var cands := []
		for k in CANDIDATES.size():
			var d := _gen(pic, s, k)
			if d.is_empty():
				continue
			var sv := ASolver.new()
			sv.setup(d)
			var rate := sv.greedy_win_rate(150, s * 8 + k)
			cands.append([absf(rate - TARGET_GREEDY), k, rate, d])
		cands.sort_custom(func(x, y): return x[0] < y[0] or (x[0] == y[0] and x[1] < y[1]))
		for c in cands:
			if c[0] > TOLERANCE and retry < MAX_RETRY - 1:
				break  # 這張圖今天做不到目標難度 → 換下一個種子
			var sv := ASolver.new()
			sv.setup(c[3])
			if sv.solve(200000)["solvable"]:
				return [retry, int(c[1]), float(c[2])]
	return []


static func _gen(pic: Dictionary, s: int, k: int) -> Dictionary:
	var c: Array = CANDIDATES[k]
	return PGen.generate(pic, {"tangle": c[0], "max_buffer": c[1], "rule": "line"}, s * 8 + k)


## 用搜尋結果組出當天的關卡（快：只跑一次生成器）
static func build(date: String, retry: int, k: int, rate: float) -> Dictionary:
	var s := seed_for(date) + retry
	var pic: Dictionary = APictures.daily_pic(s % mini(PICS, APictures.PICTURES.size()))  # 2026-11-30：第 6 章換圖，每日沿用舊圖
	var best := _gen(pic, s, k)
	if best.is_empty():
		return {}
	best["solution"] = best["construct_solution"]
	best.erase("construct_solution")
	var rule := rule_of(date)
	var rr := RandomNumberGenerator.new()
	rr.seed = s
	best = AFeatures.decorate(best, rule["feats"], rr)
	best["daily_rule"] = String(rule["name"])
	best["mode"] = "daily"
	best["date"] = date
	best["daily_version"] = VERSION
	best["daily_seed"] = s
	best["retry"] = retry
	best["greedy_win_rate"] = rate
	return best


## 盤面雜湊：用來比對「同一天產生的關卡完全相同」
static func level_hash(level: Dictionary) -> int:
	return ACustom.fnv1a(JSON.stringify([level["width"], level["height"], level["palette"], level["blocks"]]))


static func score(hearts: int, ms: int) -> int:
	return Scoring.score(hearts, ms)


## 成績合理性：時間不能比「最短步數 × 0.3 秒」還快
static func plausible(ms: int, steps: int) -> bool:
	return ms >= steps * MIN_MS_PER_STEP


## 分數拆回顯示用文字
static func describe(score_value: int) -> String:
	var sec := Scoring.seconds_of(score_value)
	var t: String = String(TranslationServer.translate("超過 999 秒"))
	if sec >= 0:
		t = String(TranslationServer.translate("%d 分 %02d 秒")) % [sec / 60, sec % 60]
	return String(TranslationServer.translate("%d 顆愛心 · %s")) % [Scoring.grade_of(score_value), t]
