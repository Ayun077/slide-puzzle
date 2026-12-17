extends RefCounted
## 季節通行證（純邏輯）：2026-11-25 改成兩週一期（週一開始、隔週日結束），玩關卡、完成委託累積經驗，每 50 點升一級、共 15 級。
## 免費線：金幣與道具；付費線（儲值 pass）：更多金幣、道具，第 14 級是當季限定相框（同一季的幾期都送同一個框，已經有就換 1500 金幣），
## 第 15 級是通行證限定的傳說家具（CabinItems.PASS_REWARDS 每期輪流一件，已經有就換 1500 金幣）。
## 2026-11-25 開發者：兩週一期後調低經驗需求，每級 60（原本 100）。
## 2026-11-27 開發者：「通行證改成共有 15 級」→ 15 級、每級 50 經驗（滿級 750，原本 10×60 = 600）；
## 付費線第 14 級是當季相框、第 15 級是傳說家具（永遠是最後兩級）。
## 存檔 data["pass"] = {season: 期別 "p<n>", xp, premium, free: [已領的級數], paid: [...]}；換期時歸零。

const Seasons = preload("res://scripts/core/seasons.gd")
const Products = preload("res://scripts/core/products.gd")

const TIERS := 15
const XP_PER_TIER := 100  # 2026-11-28 改成一個月一期，經驗需求跟著加倍（滿級 1500）
## 經驗來源（2026-12-18 調順為輕度玩家 2～3 週可滿級）
const XP_STAR := 10       # 主線／推動模式過關：每顆星
const XP_DAILY := 40      # 每日挑戰（每天第一次）
const XP_NIGHT := 45      # 營火夜晚關卡
const XP_VISITOR := 80    # 完成訪客委託
const XP_FESTIVAL := 60   # 季節祭典關卡
const XP_TOWER := 25      # 森林探險：每爬一層
## 期別：2026-11-28 開發者：「通行證改一個月」→ 每個月一期（1 日開始、月底結束），期別 "m<年*12+月-1>"

const FREE := [
	{"gold": 100}, {"hint": 1}, {"gold": 150}, {"undo": 1}, {"gold": 200},
	{"slot": 1}, {"gold": 250}, {"hint": 2, "undo": 2}, {"gold": 300}, {"hint": 1, "slot": 1},
	{"gold": 350}, {"undo": 2}, {"gold": 400}, {"hint": 2, "slot": 2}, {"gold": 600},
]
const PAID := [
	{"gold": 300}, {"hint": 3}, {"gold": 400}, {"undo": 3}, {"gold": 1000},
	{"slot": 3}, {"gold": 600}, {"hint": 3, "undo": 3, "slot": 3}, {"gold": 700}, {"hint": 2, "undo": 2},
	{"gold": 800}, {"slot": 3}, {"gold": 1200}, {"frame": "season"}, {"furniture": "pass"},
]


## 主線類關卡過關的經驗：只算比之前最好成績多拿到的星星（重玩不能刷經驗，2026-11-27）
static func star_xp(prev_stars: int, stars: int) -> int:
	return XP_STAR * maxi(0, stars - prev_stars)


static func _day(date: String) -> int:
	return int(Time.get_unix_time_from_datetime_string(date + "T00:00:00") / 86400)


## 第幾期（年*12 + 月 - 1）
static func period_index(date: String) -> int:
	var p := date.split("-")
	return int(p[0]) * 12 + int(p[1]) - 1


static func period_id(date: String) -> String:
	return "m%d" % period_index(date)


## 這一期的最後一天（下個月 1 日的前一天）
static func period_end(date: String) -> String:
	var nxt := period_index(date) + 1
	var first := "%04d-%02d-01" % [nxt / 12, nxt % 12 + 1]
	return Time.get_date_string_from_unix_time((_day(first) - 1) * 86400)


## 這一期還剩幾天（含今天）
static func days_left(date: String) -> int:
	return _day(period_end(date)) - _day(date) + 1


## 確認存檔是這一期的；換期就重來（付費線也只對那一期有效）
static func ensure(store, date: String) -> Dictionary:
	var p: Dictionary = store.data["pass"]
	var sid := period_id(date)
	var old := String(p.get("season", ""))
	if old != "" and not old.begins_with("m"):
		p["season"] = sid  # 舊存檔是「每季一張」或「兩週一期」的期別：進度和付費線直接沿用到這一期，不歸零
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


## 第 k 級（0 起算）的獎勵；付費線第 14 級換成這一季的相框、第 15 級換成這一期的傳說家具
static func reward(track: String, k: int, date: String) -> Dictionary:
	var r: Dictionary = (FREE if track == "free" else PAID)[k].duplicate()
	if r.get("frame", "") == "season":
		r["frame"] = "frame_" + Seasons.season_of(date)
	if r.get("furniture", "") == "pass":
		r["furniture"] = legend_of(date)
	return r


## 這一期付費線第 15 級送的傳說家具
static func legend_of(date: String) -> String:
	var list: Array = load("res://scripts/core/cabin_items.gd").PASS_REWARDS
	return String(list[posmod(period_index(date), list.size())])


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
		elif key == "furniture":
			if store.owns(String(r[key])):
				store.add_gold(1500)  # 已經有這件家具
			else:
				store.data["cabin"].append(String(r[key]))
		else:
			store.add_item(key, int(r[key]))
	return r
