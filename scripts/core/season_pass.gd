extends RefCounted
## 季節通行證（純邏輯）：每季一張，玩關卡、完成委託累積經驗，每 100 點升一級、共 10 級。
## 免費線：金幣與道具；付費線（儲值 pass）：更多金幣、道具，第 10 級是這一季限定的相框。
## 存檔 data["pass"] = {season, xp, premium, free: [已領的級數], paid: [...]}；換季時歸零。

const Seasons = preload("res://scripts/core/seasons.gd")
const Products = preload("res://scripts/core/products.gd")

const TIERS := 10
const XP_PER_TIER := 100
## 經驗來源
const XP_STAR := 5        # 主線／推動模式過關：每顆星
const XP_DAILY := 20      # 每日挑戰（每天第一次）
const XP_NIGHT := 30      # 營火夜晚關卡
const XP_VISITOR := 60    # 完成訪客委託
const XP_FESTIVAL := 40   # 季節祭典關卡（一般關卡的兩倍左右）
const XP_TOWER := 15      # 森林探險：每爬一層

const FREE := [
	{"gold": 100}, {"hint": 1}, {"gold": 150}, {"undo": 1}, {"gold": 200},
	{"slot": 1}, {"gold": 250}, {"hint": 2, "undo": 2}, {"gold": 300}, {"gold": 500},
]
const PAID := [
	{"gold": 300}, {"hint": 3}, {"gold": 400}, {"undo": 3}, {"gold": 1000},
	{"slot": 3}, {"gold": 600}, {"hint": 3, "undo": 3, "slot": 3}, {"gold": 1500}, {"frame": "season"},
]


## 確認存檔是這一季的；換季就重來（付費線也只對那一季有效）
static func ensure(store, date: String) -> Dictionary:
	var p: Dictionary = store.data["pass"]
	var sid := Seasons.season_id(date)
	if String(p.get("season", "")) != sid:
		p["season"] = sid
		p["xp"] = 0
		p["premium"] = false
		p["free"] = []
		p["paid"] = []
	return p


static func level(store) -> int:
	return mini(TIERS, int(store.data["pass"]["xp"]) / XP_PER_TIER)


static func add_xp(store, date: String, n: int) -> void:
	var p := ensure(store, date)
	p["xp"] = mini(TIERS * XP_PER_TIER, int(p["xp"]) + n)


## 第 k 級（0 起算）的獎勵；付費線第 10 級換成這一季的相框
static func reward(track: String, k: int, date: String) -> Dictionary:
	var r: Dictionary = (FREE if track == "free" else PAID)[k].duplicate()
	if r.get("frame", "") == "season":
		r["frame"] = "frame_" + Seasons.season_of(date)
	return r


static func can_claim(store, date: String, track: String, k: int) -> bool:
	var p := ensure(store, date)
	if k < 0 or k >= TIERS or k >= level(store) or k in p[track]:
		return false
	return track == "free" or bool(p["premium"])


static func claim(store, date: String, track: String, k: int) -> Dictionary:
	if not can_claim(store, date, track, k):
		return {}
	var r := reward(track, k, date)
	store.data["pass"][track].append(k)
	for key in r:
		if key == "gold":
			store.add_gold(int(r[key]))
		elif key == "frame":
			if not Products.give(store, String(r[key])):
				store.add_gold(1500)  # 已經有這個相框
		else:
			store.add_item(key, int(r[key]))
	return r
